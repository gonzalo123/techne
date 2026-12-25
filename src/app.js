import { editorShortcuts } from "./ui/editor-tools.js";
import { catalog, loadExercise } from "./exercises/repository.js";
import { read, save, saveDraft, progress } from "./storage/progress.js";
import { Executor } from "./runtime/executor.js";
import { setupConsole } from "./ui/console.js";
import { createEditor } from "./ui/editor.js";
import { lang, translate as t, initLanguages, setLanguage } from "./ui/i18n.js";
import { element, showStatement } from "./ui/exercise.js";
import { renderFeedback } from "./ui/feedback.js";
import { renderCatalog } from "./ui/catalog.js";
import { icon } from "./ui/icons.js";
import { initLayout } from "./ui/layout.js";

const $ = (selector) => document.querySelector(selector);
const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
const shortcut = isMac ? "⌘ ↵" : "Ctrl ↵";
let entries,
  current,
  entry,
  result,
  solution,
  busy = false;
let status = "loading",
  saved = true,
  position = { line: 1, col: 1 },
  started;
let repl;
const executor = new Executor((state) => {
  status = state;
  if (state === "running") started = performance.now();
  renderStatus();
});

function renderStatus() {
  $("#runtime").textContent = t(status);
  $("#runtime").className = status;
  $("#saved span").textContent = t(saved ? "saved" : "unsaved");
  $("#cursor").textContent = t("cursor", position);
  $("#run span").textContent = t(busy ? "running" : "run");
}

function updateCode(code) {
  repl.sourceChanged(code);
  saved = saveDraft(entry, code);
  if (result && result.status !== "stale" && !busy) {
    result = { status: "stale" };
    renderFeedback(result, goTo);
  }
  renderStatus();
}
let editor;

function goTo(line) {
  if ($(".expanded")) $("#expand").click();
  editor.goTo(line);
}

function showTab(answer) {
  solution = answer;
  $("#task").setAttribute("aria-pressed", String(!solution));
  $("#answer").setAttribute("aria-pressed", String(solution));
  showStatement(entry, current, solution);
}

function render() {
  renderCatalog(entries, current, select);
  showTab(solution);
  renderFeedback(result, goTo);
  renderStatus();
  $("#prev").disabled = current === 0;
  $("#next").disabled = current === entries.length - 1;
  document.title = entry.title[lang] + " · Téchne";
}

let selection = 0;
async function select(index) {
  if (index < 0 || index >= entries.length) return;
  const token = ++selection;
  closeCatalog();
  let data;
  try {
    data = await loadExercise(entries[index]);
  } catch (error) {
    console.error(error);
    if (token === selection) $("#statement").textContent = t("loadError");
    return;
  }
  if (token !== selection) return;
  repl.reset();
  current = index;
  const url = new URL(location.href);
  if (url.searchParams.has("exercise")) {
    url.searchParams.set("exercise", data.id);
    history.replaceState(null, "", url);
  }
  entry = data;
  solution = false;
  result = null;
  if ($(".expanded")) $("#expand").click();
  saved = save("current", entry.id);
  editor ??= createEditor($("#editor"), updateCode, (line, col) => {
    position = { line, col };
    renderStatus();
  });

  editor.load(progress(entry).code ?? entry.starter);
  $("#filename").textContent =
    (entry.id.split("-").slice(1).join("_") || entry.id) + ".py";
  $("#reset").disabled = false;
  $("#run").disabled = busy;
  render();
}

async function run() {
  if (busy || !entry || $("#modal").open) return;
  repl.results();
  busy = true;
  $("#run").disabled = true;
  const submitted = entry;
  const source = editor.code();
  result = { status: "running" };
  renderFeedback(result, goTo);
  renderStatus();
  const response = await executor.run({
    source,
    tests: entry.tests,
    rules: entry.rules,
  });
  busy = false;
  $("#run").disabled = false;
  if (submitted === entry) {
    result = source === editor.code() ? response : { status: "stale" };
    const checks = [
      ...(result.functional?.checks ?? []),
      ...(result.design?.checks ?? []),
    ];
    editor.markIssues([result.error, ...checks.filter((c) => !c.passed)]);
    if (result.functional)
      result.duration = Math.max(1, Math.round(performance.now() - started));
    if (result.functional?.passed && result.design.passed) {
      saved = saveDraft(entry, source, true);
      renderCatalog(entries, current, select);
    }
    renderFeedback(result, goTo);
  }
  renderStatus();
}

function closeCatalog() {
  $("#choices").hidden = true;
  $("#catalog").setAttribute("aria-expanded", "false");
}

function dialog(reset) {
  const modal = $("#modal");
  modal.returnValue = "";
  $("#modal h2").textContent = t(reset ? "resetTitle" : "shortcuts");
  $("#message").replaceChildren();
  if (reset) $("#message").textContent = t("resetText");
  else
    for (const [key, label] of [[shortcut, "run"], ...editorShortcuts]) {
      const row = element("p", t(label));
      row.prepend(element("kbd", key));
      $("#message").append(row);
    }
  $("#modal .secondary").hidden = !reset;
  $("#modal .secondary").textContent = t("cancel");
  $("#modal .primary").textContent = t(reset ? "reset" : "close");
  modal.onclose = () => {
    if (reset && modal.returnValue === "ok") {
      result = null;
      repl.reset();
      editor.load(entry.starter);
      updateCode(entry.starter);
      renderFeedback(null, goTo);
    }
  };
  modal.showModal();
}

async function main() {
  await initLanguages();
  repl = setupConsole(() => ({
    source: editor.code(),
    filename: $("#filename").textContent,
  }));
  setLanguage(lang);
  initLayout();
  for (const i of document.querySelectorAll("[data-icon]"))
    i.append(icon(i.dataset.icon));
  $("#run kbd").textContent = shortcut;
  executor.start();
  entries = await catalog();
  const requested =
    new URL(location.href).searchParams.get("exercise") ?? read("current");
  await select(
    Math.max(
      0,
      entries.findIndex((e) => e.id === requested),
    ),
  );
  $("#catalog").onclick = () => {
    $("#choices").hidden = !$("#choices").hidden;
    $("#catalog").setAttribute("aria-expanded", String(!$("#choices").hidden));
  };
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".menu")) closeCatalog();
  });
  $("#prev").onclick = () => select(current - 1);
  $("#next").onclick = () => select(current + 1);
  $(".find-code").onclick = editor.find;
  $("#run").onclick = run;
  $("#task").onclick = () => showTab(false);
  $("#answer").onclick = () => showTab(true);
  $("#reset").onclick = () => dialog(true);
  $("#help").onclick = () => dialog(false);
  for (const node of document.querySelectorAll("[data-lang]")) {
    node.onclick = () => {
      setLanguage(node.dataset.lang);
      editor.localize();
      render();
    };
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeCatalog();
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      run();
    }
  });
}

main().catch((error) => {
  console.error(error);
  $("#statement").textContent = t("loadError");
});
