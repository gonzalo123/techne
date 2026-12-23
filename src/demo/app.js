import { createEditor } from "../ui/editor.js";
import {
  initLanguages,
  lang,
  setLanguage,
  translate as t,
} from "../ui/i18n.js";
import { element } from "../ui/exercise.js";
import { icon } from "../ui/icons.js";
import { loadKata } from "../kata/repository.js";
import { renderChanges } from "../kata/history.js";
import { achievementBoard } from "../kata/achievement-view.js";
import { createPlayback } from "./playback.js";
import { Executor } from "../runtime/executor.js";
import { localRuntime, timeoutMs } from "../config.js";
import { story, beforeRefactor, afterRefactor } from "./story.js";

const $ = (selector) => document.querySelector(selector);
const last = story.length - 1;
const viewers = {};
let index = 0,
  automatic = false,
  timer,
  vote,
  result,
  busy = false;
let kata,
  replay,
  playback,
  runtime = "loading";
const executor = new Executor(
  (state) => {
    runtime = state;
    $("#runtime").className = state;
    $("#runtime").textContent = t(state);
  },
  timeoutMs,
  [localRuntime],
);

function schedule() {
  clearTimeout(timer);
  if (automatic && !busy && index < last) {
    timer = setTimeout(
      () => show(index + 1),
      story[index].phase === "predict" ? 14000 : 8500,
    );
  }
}

function play(active) {
  automatic = active;
  $("#auto").textContent = t(active ? "demoPause" : "demoPlay");
  $("#auto").setAttribute("aria-pressed", String(active));
  schedule();
}

function controls() {
  const scene = story[index];
  $("#counter").textContent =
    String(index + 1).padStart(2, "0") +
    " / " +
    String(story.length).padStart(2, "0");
  $("#back").disabled = busy || index === 0;
  $("#next").disabled = busy;
  $("#next").textContent = t(
    index === last
      ? "demoReplay"
      : scene.phase === "predict"
        ? "demoCheck"
        : "demoNext",
  );
  $("#auto").disabled = busy && index === last;
  $("#timeline").replaceChildren(
    ...story.map((item, i) => {
      const button = element("button");
      button.title = i + 1 + " · " + item[lang][0];
      button.setAttribute("aria-label", button.title);
      button.setAttribute("aria-current", String(i === index));
      button.disabled = busy;
      button.className = i < index ? "done" : "";
      button.onclick = () => manual(i);
      return button;
    }),
  );
}

function draw() {
  const scene = story[index];
  const [title, description, question] = scene[lang];
  $("h1").textContent = title;
  $("#brief p").textContent = description;
  $("#brief pre").textContent =
    scene.step === 2 ? 'add("1,2") → 3' : kata.steps[scene.step].example;
  $(".discussion p").textContent = question;
  $("#compare").hidden = scene.phase !== "refactor" && index !== last;
  $("#compare").disabled = !playback?.history;
  drawAwards();
  $("#requirement").textContent = kata.steps[scene.step].title[lang];
  $("#runtime").textContent = t(runtime);
  for (const node of document.querySelectorAll("#phases li")) {
    node.setAttribute("aria-current", String(node.className === scene.phase));
  }
  controls();
  report();
}

function compare(file, before, after, title, question) {
  play(false);
  $("#diffTitle").textContent = title;
  $("#diff h3").textContent = file;
  $("#diff .comparison").replaceChildren(renderChanges(before, after));
  $("#diff p").textContent = question;
  $("#diff").showModal();
}

function drawAwards() {
  const button = $("#achievements");
  const count = $("#achievementCount");
  const title = $("#achievementTitle");
  button.disabled = !playback?.history;
  if (button.disabled) {
    button.classList.remove("earned");
    count.textContent = t("demoAwards");
    title.textContent = t(busy ? "running" : "demoRetry");
    return;
  }
  const { history, recordedAt } = playback;
  const board = achievementBoard(
    history,
    kata.steps.length,
    recordedAt,
    ({ from, to, title, question }) => {
      const key =
        history[from].tests === history[to].tests ? "source" : "tests";
      const file = (key === "tests" ? "test_" : "") + kata.module + ".py";
      compare(file, history[from][key], history[to][key], title, question);
    },
  );
  const unlocked = board.recent.length > 0;
  button.classList.toggle("earned", unlocked);
  count.textContent =
    t(index === last ? "retro" : unlocked ? "awardUnlocked" : "demoAwards") +
    " · " +
    board.count;
  title.textContent =
    index === last
      ? t("demoReview")
      : unlocked
        ? board.recent.map((id) => t("award_" + id)).join(" · ")
        : t("demoBrowse");
  button.onclick = () => {
    play(false);
    board.open();
  };
}

function report() {
  const panel = $("#feedback"),
    summary = $("#summary");
  panel.replaceChildren();
  summary.textContent = "";
  panel.scrollTop = 0;
  if (busy) {
    panel.append(element("p", t("running"), "prompt"));
    return;
  }
  if (story[index].phase === "predict" && playback?.history) {
    const poll = element("div", "", "poll");
    poll.append(element("p", t(vote ? "demoChoose" : "demoVote")));
    for (const choice of ["red", "green"]) {
      const option = element("button", t(choice), choice);
      option.setAttribute("aria-pressed", String(vote === choice));
      option.onclick = () => {
        play(false);
        vote = choice;
        report();
      };
      poll.append(option);
    }
    panel.append(poll);
    return;
  }
  if (!result || result.error) {
    const retry = element("button", t("demoRetry"), "secondary");
    retry.onclick = () => manual(index);
    panel.append(
      element(
        "span",
        result?.error?.message ||
          t(result?.error?.kind ?? "worker", { seconds: timeoutMs / 1000 }),
      ),
      retry,
    );
    return;
  }
  const { checks, example } = result;
  const passed = checks.filter((check) => check.passed).length;
  summary.textContent = t("summary", { passed, total: checks.length });
  summary.className = passed === checks.length ? "green" : "red";
  const list = element("div", "", "checks");
  for (const check of checks) {
    list.append(
      element(
        "span",
        (check.passed ? "✓ " : "× ") + check.name,
        check.passed ? "green" : "red",
      ),
    );
  }
  panel.append(list);
  if (example) {
    const actual = example.actual;
    panel.append(
      element(
        "pre",
        "add(" +
          JSON.stringify(example.input) +
          ")  ·  " +
          t("expected", { expected: example.expected, actual }),
        "red",
      ),
    );
  } else if (index === last) {
    panel.append(
      element(
        "p",
        t(vote ? (vote === "green" ? "demoHit" : "demoMiss") : "demoSame"),
        "green",
      ),
    );
  } else if (story[index].phase === "refactor") {
    panel.append(element("p", t("demoRefactor"), "refactor"));
  }
}

async function show(next) {
  if (busy || next < 0 || next > last) return;
  clearTimeout(timer);
  index = next;
  if (index !== last) vote = null;
  const scene = story[index];
  if (index === last) play(false);
  for (const [key, editor] of Object.entries(viewers)) {
    editor.load(scene[key], scene.focus[0] === key ? scene.focus[1] : 1);
    $("#" + key).parentElement.classList.toggle(
      "changed",
      scene.focus[0] === key,
    );
  }
  $("#statement").scrollTop = 0;
  busy = true;
  result = playback = null;
  draw();
  try {
    playback = await replay(index);
    result = playback.error ? playback : playback.result;
  } catch (error) {
    console.error(error);
  } finally {
    busy = false;
  }
  if (!playback?.history) play(false);
  draw();
  schedule();
}

function manual(next) {
  play(false);
  return show(next);
}

function togglePlayback() {
  if (index === last && busy) return;
  if (index === last) {
    show(0);
    play(true);
  } else play(!automatic);
}

function setup() {
  $("#back").onclick = () => manual(index - 1);
  $("#next").onclick = () => manual(index === last ? 0 : index + 1);
  $("#auto").onclick = togglePlayback;
  $("#full").hidden = !document.fullscreenEnabled;
  $("#full").onclick = () =>
    document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen();
  $("#compare").onclick = () =>
    compare(
      "calculator.py",
      beforeRefactor,
      afterRefactor,
      t("demoRefactorTitle"),
      t("demoDiscussion"),
    );
  for (const button of document.querySelectorAll("dialog [data-label=close]"))
    button.onclick = () => button.closest("dialog").close();
  for (const button of document.querySelectorAll("[data-lang]")) {
    button.onclick = () => {
      setLanguage(button.dataset.lang, { persist: false });
      play(automatic);
      draw();
    };
  }
  document.addEventListener("keydown", (event) => {
    if (
      event.altKey ||
      event.metaKey ||
      event.ctrlKey ||
      event.repeat ||
      $("dialog[open]")
    )
      return;
    if (event.key === "ArrowLeft") manual(index - 1);
    else if (event.key === "ArrowRight") manual(index + 1);
    else if (event.code === "Space") togglePlayback();
    else return;
    event.preventDefault();
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) play(false);
  });
}

async function main() {
  await initLanguages();
  setLanguage(lang, { persist: false });
  const loaded = await loadKata("string-calculator");
  kata = loaded.kata;
  replay = createPlayback(kata, loaded.contract, executor);
  for (const tag of document.querySelectorAll("[data-icon]"))
    tag.append(icon(tag.dataset.icon));
  for (const key of ["tests", "source"]) {
    const file = key === "tests" ? "test_calculator.py" : "calculator.py";
    viewers[key] = createEditor(
      $("#" + key),
      () => {},
      () => {},
      file,
      true,
    );
  }
  setup();
  play(new URLSearchParams(location.search).get("play") === "1");
  await show(0);
}

main().catch((error) => {
  console.error(error);
  $("#feedback").textContent = t("loadError");
});
