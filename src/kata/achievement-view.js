import { element } from "../ui/exercise.js";
import { translate as t } from "../ui/i18n.js";
import { icon } from "../ui/icons.js";
import { achievements } from "./achievements.js";

const ids = ["red", "green", "refactor", "first", "complete"];
const $ = (selector) => document.querySelector(selector);

function suggestion(session, earned) {
  const last = session.history.at(-1);
  if (session.phase === "refactor" || session.phase === "green")
    return "refactor";
  if (last.state === "red" && last.tests === session.tests) return "green";
  if (
    last.state === "step" &&
    ["green", "refactor"].includes(session.history.at(-2)?.state) &&
    !earned.first
  )
    return "first";
  if (!earned.red) return "red";
  return "complete";
}

function milestone(id, evidence, review) {
  const item = element("li");
  const mark = element("span", "", "medal");
  const details = element("div");
  details.append(
    element("strong", t("award_" + id)),
    element("p", t("goal_" + id)),
  );
  item.append(mark, details);
  if (evidence) {
    item.className = "earned";
    mark.append(icon("check"));
    const jump = element("button", t("viewChange"), "secondary");
    jump.setAttribute("aria-label", t("viewChange") + " · " + t("award_" + id));
    jump.onclick = () =>
      review({
        ...evidence,
        title: t("award_" + id),
        question: t("discuss_" + id),
      });
    item.append(jump);
  } else {
    mark.textContent = String(ids.indexOf(id) + 1).padStart(2, "0");
    item.append(element("small", t("pendingAward")));
  }
  return item;
}

export function achievementBoard(history, total, recordedAt, review) {
  const earned = achievements(history, total);
  const count = Object.keys(earned).length + "/" + ids.length;
  const recent = ids.filter((id) => earned[id] && earned[id].to === recordedAt);
  const dialog = $("#achievementsDialog");
  function populate() {
    dialog.querySelector("b").textContent = count;
    dialog
      .querySelector("ol")
      .replaceChildren(...ids.map((id) => milestone(id, earned[id], review)));
  }
  if (dialog.open) populate();
  function open() {
    populate();
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  return { earned, count, recent, open };
}

export function renderAchievements(session, kata, result, openHistory) {
  const { earned, count, recent, open } = achievementBoard(
    session.history,
    kata.steps.length,
    result?.recordedAt,
    (evidence) => {
      $("#achievementsDialog").close();
      openHistory(evidence);
    },
  );
  const goal = suggestion(session, earned);
  const unlocked = recent.length > 0;
  const reviewing =
    earned[goal] ||
    (goal === "refactor" &&
      result?.state !== "green" &&
      session.phase !== "refactor");
  const summary = $("#achievements");
  summary.classList.toggle("earned", unlocked);
  $("#achievementCount").textContent =
    t(
      recent.length > 1
        ? "awardsUnlocked"
        : unlocked
          ? "awardUnlocked"
          : "achievements",
    ) +
    " · " +
    count;
  $("#achievementTitle").textContent = unlocked
    ? recent.map((id) => t("award_" + id)).join(" · ")
    : reviewing
      ? t("reviewAwards")
      : t("award_" + goal);
  $("#achievementGoal").textContent =
    unlocked || reviewing ? "" : t("goal_" + goal);
  $("#retroAchievements").textContent = t("awardsShort") + " · " + count;
  $("#retroAchievements").onclick = summary.onclick = open;
}
