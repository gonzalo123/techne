import { localRuntime, timeoutMs } from "../config.js";
import { Executor } from "../runtime/executor.js";
import { translate as t } from "./i18n.js";
import { consoleInput } from "./console-input.js";

function mount() {
  document.querySelector("#expand").insertAdjacentHTML(
    "beforebegin",
    `
    <div id="replTools" hidden>
      <button id="replLoad" data-label="replLoadHint"><i data-icon="file"></i><span data-t="replLoad"></span></button>
      <button id="replClear" data-label="replClear"><i data-icon="eraser"></i></button>
      <button id="replReset" data-label="replReset"><i data-icon="reset"></i></button>
    </div>`,
  );
  document.querySelector("#console").insertAdjacentHTML(
    "beforeend",
    `
    <div id="repl" role="tabpanel" aria-labelledby="replTab" hidden>
      <div id="replScroll" tabindex="0">
        <div id="replIntro">
          <p data-t="replIntro"></p>
          <p data-t="replKeys"></p>
        </div>
        <div id="replLog" role="log"></div>
      </div>
      <div id="replPrompt">
        <span aria-hidden="true">&gt;&gt;&gt;</span>
        <div id="replInput"></div>
        <span id="replStatus" role="status"></span>
        <button id="replSend" data-label="replSend"><i data-icon="enter"></i></button>
        <button id="replStop" data-label="replStop" hidden><i data-icon="stop"></i></button>
      </div>
    </div>`,
  );
}

export function setupConsole(getFile) {
  mount();
  const $ = (selector) => document.querySelector(selector);
  const panel = $("#repl");
  const log = $("#replLog");
  const tab = $("#replTab");
  const executor = new Executor(status, timeoutMs, [localRuntime], {
    interactive: true,
  });
  let input;
  let busy = false;
  let loadedSource;

  function sourceChanged(code) {
    const stale = loadedSource !== undefined && loadedSource !== code;
    const label = $("#replLoad span");
    label.dataset.t = stale ? "replRefresh" : "replLoad";
    label.textContent = t(label.dataset.t);
    $("#replLoad").classList.toggle("outdated", stale);
  }

  function forgetCopy() {
    loadedSource = undefined;
    sourceChanged();
  }

  function status(state) {
    const label = $("#replStatus");
    if (state === "loading") forgetCopy();
    label.dataset.t =
      { ready: "", unavailable: "event_unavailable" }[state] ?? state;
    label.textContent = t(label.dataset.t);
  }

  function show(active) {
    for (const button of [tab, $("#resultsTab")]) {
      const current = (button === tab) === active;
      button.setAttribute("aria-selected", String(current));
      button.tabIndex = current ? 0 : -1;
    }
    $("#feedback").hidden = $("#summary, #timing").hidden = active;
    panel.hidden = $("#replTools").hidden = !active;
    if (active && !input) {
      input = consoleInput($("#replInput"), () => run(), clear);
      executor.start();
    }
  }

  function clear() {
    log.replaceChildren();
    $("#replIntro").hidden = false;
  }

  function append(text, type) {
    if (!text) return;
    $("#replIntro").hidden = true;
    const line = document.createElement("pre");
    line.className = "repl-" + type;
    line.textContent = text.replace(/\n$/, "");
    log.append(line);
    if (log.childElementCount > 150) log.firstChild.remove();
    $("#replScroll").scrollTop = $("#replScroll").scrollHeight;
  }

  function setBusy(value) {
    busy = value;
    $("#replLoad").disabled = $("#replSend").hidden = value;
    $("#replStop").hidden = !value;
  }

  async function run(file) {
    if (busy) return;
    input.focus();
    const source = file ? file.source : input.text();
    if (!file && !source.trim()) return;
    setBusy(true);
    const result = await executor.run(file ?? { source });
    if (result.cancelled) return;
    setBusy(false);
    if (result.incomplete) {
      if (input.text() === source) input.newline();
      return;
    }
    if (file) {
      if (!result.error && !result.exception) {
        loadedSource = source;
        sourceChanged(getFile().source);
      }
      append(t("replFile", { filename: file.filename }), "file");
    } else {
      input.remember(source);
      if (input.text() === source) input.clear();
      append(source, "command");
    }
    append(result.output, "output");
    append(result.exception, "error");
    if (result.error)
      append(t(result.error.kind, { seconds: timeoutMs / 1000 }), "error");
  }

  function reset() {
    executor.close();
    setBusy(false);
    forgetCopy();
    input?.destroy();
    input = null;
    clear();
    const firstLoad = tab.disabled;
    tab.disabled = false;
    show(false);
    if (
      firstLoad &&
      new URL(location.href).searchParams.get("panel") === "console"
    ) {
      tab.click();
      $("#console").scrollIntoView({ block: "nearest" });
    }
  }

  tab.onclick = () => {
    show(true);
    input.focus();
  };
  $("#resultsTab").onclick = () => show(false);
  $("#consoleTabs").onkeydown = (event) => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    if (tab.disabled) return;
    show(panel.hidden);
    (panel.hidden ? $("#resultsTab") : tab).focus();
  };
  panel.onkeydown = (event) => event.stopPropagation();
  $("#replLoad").onclick = () => run(getFile());
  $("#replSend").onclick = () => run();
  $("#replClear").onclick = () => {
    clear();
    input.focus();
  };
  $("#replReset").onclick = () => {
    reset();
    tab.click();
  };
  $("#replStop").onclick = () => {
    executor.close();
    setBusy(false);
    input.clear();
    append(t("replStopped"), "error");
    executor.start();
    input.focus();
  };
  return { reset, sourceChanged, results: () => show(false) };
}
