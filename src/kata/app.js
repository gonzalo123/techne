import { rememberPractice } from "../storage/progress.js";
import { editorShortcuts } from "../ui/editor-tools.js";
import { loadKata } from "./repository.js";
import { Executor } from "../runtime/executor.js";
import { setupConsole } from "../ui/console.js";
import { createEditor } from "../ui/editor.js";
import {
  lang,
  initLanguages,
  setLanguage,
  translate as t,
} from "../ui/i18n.js";
import { element, markdown } from "../ui/exercise.js";
import { icon } from "../ui/icons.js";
import { initLayout } from "../ui/layout.js";
import {
  fresh,
  persist,
  resume,
  validate,
  snapshot,
  record,
} from "./session.js";
import { setupTimer } from "./timer.js";
import { feedback } from "./feedback.js";
import { showHistory, download } from "./history.js";
import { renderAchievements } from "./achievement-view.js";

const $ = (selector) => document.querySelector(selector);
const all = (selector) => document.querySelectorAll(selector);
const shortcut = /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ ↵" : "Ctrl ↵";
let session,
  kata,
  contract,
  timer,
  result,
  busy = false,
  runtime = "loading",
  revision = 0;
const editors = {};
let repl;
const executor = new Executor((state) => {
  runtime = state;
  $("#runtime").className = state;
  $("#runtime").textContent = t(state);
});

function save(edited = false) {
  const saved = persist(session);
  if (saved && edited) rememberPractice("kata", kata.id);
  $("#saved span").textContent = t(saved ? "saved" : "unsaved");
}

function initEditors() {
  for (const key of ["tests", "source"]) {
    const parent = $("#" + key);
    const file = parent.closest(".file");
    const filename = (key === "source" ? "" : "test_") + kata.module + ".py";
    file.querySelector(".filebar span").textContent = filename;
    file.querySelector(".find-code").onclick = () => editors[key].find();
    const button = file.querySelector(".zoom");
    button.onclick = () => {
      const active = file.classList.toggle("zoomed");
      button.dataset.label = active ? "unzoom" : "zoom";
      button.title = t(button.dataset.label);
      button.setAttribute("aria-label", button.title);
      button.replaceChildren(icon(active ? "shrink" : "expand"));
      for (const view of Object.values(editors)) view.refresh();
    };
    editors[key] = createEditor(
      parent,
      (code) => {
        timer.firstEdit();
        session[key] = code;
        if (key === "source") repl.sourceChanged(code);
        editors[key === "tests" ? "source" : "tests"].markIssues();
        revision++;
        if (result && result.status !== "stale" && !busy) {
          result = { status: "stale" };
          renderResult();
        }
        save(true);
      },
      (line, col) => ($("#cursor").textContent = t("cursor", { line, col })),
      filename,
    );
  }
}

function jump(key, n) {
  const zoomed = $(".zoomed");
  if (zoomed && !zoomed.contains($("#" + key)))
    zoomed.querySelector(".zoom").click();
  if ($(".expanded")) $("#expand").click();
  editors[key].goTo(n);
}

function showNotes(active) {
  $("#notes").setAttribute("aria-pressed", String(active));
  $("#task").setAttribute("aria-pressed", String(!active));
  $("#statement").hidden = active;
  $("#notebook").hidden = !active;
  if (active) {
    const notebook = $("#notebook");
    notebook.replaceChildren();
    for (let i = session.step; i >= 0; i--) notebook.append(note(i));
    notebook.scrollTop = 0;
  }
}

function note(i) {
  const block = element("section", "", "note");
  const step = kata.steps[i];
  const title = element(
    "h3",
    String(i + 1).padStart(2, "0") + " / " + step.title[lang],
  );
  const input = element("textarea");
  input.value = session.notes[i];
  input.placeholder = t("note");
  input.setAttribute("aria-label", step.title[lang]);
  input.oninput = () => {
    session.notes[i] = input.value;
    save(true);
  };
  block.append(title, element("p", step.question[lang]), input);
  return block;
}

function render() {
  const { step } = session;
  const current = kata.steps[step];
  $("#progressLabel").textContent = t("step", {
    n: step + 1,
    total: kata.steps.length,
  });
  $("#segments").replaceChildren(
    ...kata.steps.map((_, i) =>
      element("span", "", i === step ? "current" : i < step ? "done" : ""),
    ),
  );
  $("#brief").replaceChildren(
    element("h2", current.title[lang]),
    markdown(current.brief[lang]),
    element("pre", current.example),
  );
  $("#hint div").replaceChildren(markdown(current.hint[lang]));
  if (current.test) $("#hint div").append(element("pre", current.test));
  $("#question").textContent = current.question[lang];
  $("#constraint").hidden = !session.constraint;
  $("#constraint").textContent = session.constraint;
  $("#runtime").textContent = t(runtime);
  $("#session").setAttribute("aria-label", t("session"));
  $("#history").setAttribute("aria-label", t("history"));
  $("#cursor").textContent = "";
  $("#rule").placeholder = t("ruleExample");
  showNotes(!$("#notebook").hidden);
  timer.paint();
  renderResult();
  save();
}

function renderResult() {
  const step = kata.steps[session.step];
  const last = session.step === kata.steps.length - 1;
  const label = last ? "finish" : step.pause ? "pause" : "nextStep";
  const ready = result?.state === "green" || result?.status === "refactorIntro";
  $("#hint").hidden = ready;
  $(".discussion").hidden = !ready;
  $("#advance").classList.toggle("secondary", ready);
  $("#advance").textContent = t(ready || last ? label : "reveal");
  renderAchievements(session, kata, result, openHistory);
  $("#advance").disabled = busy;
  $("#run").disabled = busy;
  $("#run span").textContent = t(busy ? "running" : "runTests");
  for (const phase of all("#phases li"))
    phase.setAttribute(
      "aria-current",
      String(phase.className === session.phase),
    );
  feedback(session, kata, result, jump, () => {
    session.phase = "refactor";
    result = { status: "refactorIntro" };
    save();
    renderResult();
  });
}

function load() {
  repl.reset();
  revision++;
  const last = session.history.at(-1);
  result =
    ["start", "step"].includes(last.state) &&
    last.tests === session.tests &&
    last.source === session.source
      ? null
      : { status: "resumeKata" };
  for (const [key, editor] of Object.entries(editors))
    editor.load(session[key]);
  $(".zoomed .zoom")?.click();
  showNotes(false);
  $("#hint").open = false;
  $("#statement").scrollTop = 0;
  render();
}

async function run() {
  if (!session || busy || $("dialog[open]")) return;
  const submitted = revision;
  timer.firstEdit();
  repl.results();
  busy = true;
  result = { status: "running" };
  renderResult();
  const response = await executor.run({
    mode: "kata",
    contract,
    module_name: kata.module,
    function: kata.function,
    step: session.step,
    source: session.source,
    tests: session.tests,
  });
  busy = false;
  if (revision !== submitted) result = { status: "stale" };
  else {
    result = response;
    const issues = [result.error, ...(result.checks ?? [])];
    for (const [file, editor] of Object.entries(editors)) {
      editor.markIssues(
        issues.filter((issue) => issue?.file === file && !issue.passed),
      );
    }
    result.direct =
      result.state === "green" &&
      session.step > 0 &&
      session.phase === "red" &&
      !session.history.some(
        (h) => h.step === session.step && h.state === "red",
      ) &&
      session.history.findLast(
        (h) => h.step === session.step && h.state === "step",
      )?.source === session.source;
    result.recordedAt = record(session, result);
    save(true);
  }
  renderResult();
}

function nextStep() {
  repl.results();
  session.step++;
  session.phase = "red";
  snapshot(session, "step");
  revision++;
  result = null;
  showNotes(false);
  $("#hint").open = false;
  $("#statement").scrollTop = 0;
  render();
}

function advance() {
  const last = session.step === kata.steps.length - 1;
  if (
    !last &&
    result?.state !== "green" &&
    result?.status !== "refactorIntro" &&
    !confirm(t("skip"))
  )
    return;
  if (!kata.steps[session.step].pause && !last) return nextStep();
  const review = $("#review");
  review.replaceChildren();
  for (let i = last ? 0 : Math.max(0, session.step - 1); i <= session.step; i++)
    review.append(note(i));
  if (last) review.append(element("p", t("finishPrompt"), "finalQuestion"));
  $("#continue").textContent = t(last ? "close" : "nextStep");
  $("#continue").onclick = () => {
    $("#retro").close();
    if (!last) nextStep();
  };
  $("#retro").showModal();
  review.scrollTop = 0;
}

function openHistory(evidence) {
  showHistory(
    session,
    kata,
    () => {
      $("#retro").close();
      load();
    },
    evidence,
  );
}

function setupDialogs() {
  for (const button of all("[data-close]")) {
    button.setAttribute("aria-label", t("close"));
    button.onclick = () => button.closest("dialog").close();
  }
  $("#retro").onclose = () => showNotes(!$("#notebook").hidden);
  $("#history").onclick = () => openHistory();
  $("#versions").onclick = () => {
    $("#retro").close();
    $("#history").click();
  };
  $("#session").onclick = () => {
    $("#minutes").value = session.turn;
    $("#rule").value = session.constraint;
    $("#importError").textContent = "";
    $("#settings").showModal();
  };
  $("#apply").onclick = () => {
    if (!$("#minutes").reportValidity()) return;
    session.turn = $("#minutes").valueAsNumber;
    session.lastTurn = session.elapsed;
    session.constraint = $("#rule").value.trim();
    timer.start();
    $("#settings").close();
    render();
  };
  for (const button of all("[data-export]"))
    button.onclick = () => download(session);
  function replace(data) {
    if (!confirm(t("resetKata"))) return;
    timer.pause();
    session = data;
    timer.reset();
    $("#settings").close();
    load();
  }
  $("#restart").onclick = () => replace(fresh(kata));
  $("#import").onclick = () => $("#upload").click();
  $("#upload").onchange = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      if (file.size > 3_000_000) throw new Error();
      const data = validate(JSON.parse(await file.text()), kata);
      replace(data);
    } catch {
      $("#importError").textContent = t("badSession");
    }
  };
  function info(title, text) {
    $("#info h2").textContent = t(title);
    $("#infoBody").textContent = text;
    $("#info").showModal();
  }
  $("#principles").onclick = () => info("principles", t("manifesto"));
  $("#help").onclick = () =>
    info(
      "shortcuts",
      [[shortcut, "runTests"], ...editorShortcuts]
        .map(([keys, label]) => keys + "   " + t(label))
        .join("\n") +
        "\n\n" +
        t("guide", { module: kata.module, fn: kata.function }),
    );
}

async function main() {
  await initLanguages();
  repl = setupConsole(() => ({
    source: editors.source.code(),
    filename: kata.module + ".py",
  }));
  setLanguage(lang);
  const loaded = await loadKata();
  kata = loaded.kata;
  contract = loaded.contract;
  document.title = kata.title + " · Téchne";
  $("h1").textContent = kata.title;
  if (kata.illustration)
    $(".heading img").src = new URL(
      "../../katas/" + kata.id + "/" + kata.illustration,
      import.meta.url,
    );
  $(".eyebrow").textContent =
    "// KATA " + String(loaded.index + 1).padStart(2, "0");
  for (const entry of loaded.catalog) {
    const link = element("a", entry.title);
    link.href = "./kata.html?kata=" + encodeURIComponent(entry.id);
    link.setAttribute("aria-current", String(entry.id === kata.id));
    $("#kataLinks").append(link);
  }
  session = resume(kata);
  initLayout();
  for (const i of all("[data-icon]")) i.append(icon(i.dataset.icon));
  $("#run kbd").textContent = shortcut;
  timer = setupTimer(() => session, save);
  initEditors();
  setupDialogs();
  $("#run").onclick = run;
  $("#task").onclick = () => showNotes(false);
  $("#notes").onclick = () => showNotes(true);
  $("#write").onclick = () => {
    showNotes(true);
    $("#notebook textarea").focus();
  };
  $("#advance").onclick = advance;
  function menu(open) {
    $("#choices").hidden = !open;
    $("#catalog").setAttribute("aria-expanded", String(open));
  }
  document.addEventListener("click", (event) =>
    menu(!!event.target.closest("#catalog") && $("#choices").hidden),
  );
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") menu(false);
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      run();
    }
  });
  for (const node of all("[data-lang]"))
    node.onclick = () => {
      setLanguage(node.dataset.lang);
      for (const editor of Object.values(editors)) editor.localize();
      for (const button of all("[data-close]"))
        button.setAttribute("aria-label", t("close"));
      render();
    };
  load();
  executor.start();
}

main().catch((error) => {
  console.error(error);
  $("#statement").textContent = t("loadError");
});
