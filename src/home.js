import { catalog as katas } from "./kata/repository.js";
import { catalog as exercises } from "./exercises/repository.js";
import { resume } from "./kata/session.js";
import { achievements } from "./kata/achievements.js";
import { read, progress } from "./storage/progress.js";
import { exerciseImage, element } from "./ui/exercise.js";
import { icon } from "./ui/icons.js";
import { initLanguages, lang, setLanguage, translate as t } from "./ui/i18n.js";

const $ = (selector) => document.querySelector(selector);
let filter = "all";
let catalog = [];

function kataItem(entry) {
  const session = resume(entry);
  const started =
    session.history.length > 1 ||
    session.tests !== entry.tests ||
    session.source !== entry.source ||
    session.notes.some(Boolean) ||
    !!session.constraint;
  const total = entry.steps.length;
  const completed = achievements(session.history, total).complete;
  return {
    entry,
    kind: "kata",
    title: entry.title,
    started,
    image: entry.illustration
      ? "./katas/" + entry.id + "/" + entry.illustration
      : "./styles/calculator.svg",
    href: "./kata.html?kata=" + encodeURIComponent(entry.id),
    label: "TDD",
    detail: t("steps", { n: total }),
    status: completed
      ? t("done")
      : started
        ? t("step", { n: session.step + 1, total })
        : "",
    description: entry.summary?.[lang] ?? entry.steps[0].title[lang],
  };
}

function exerciseItem(entry) {
  const saved = progress(entry);
  const started = typeof saved.code === "string";
  return {
    entry,
    kind: "exercise",
    title: entry.title[lang],
    started,
    image: exerciseImage(entry),
    href: "./refactor.html?exercise=" + encodeURIComponent(entry.id),
    label: entry.principle,
    detail: entry.estimatedMinutes + " min",
    status: saved.solved ? t("done") : started ? t("inProgress") : "",
    description: entry.summary?.[lang] ?? t(entry.principle),
  };
}

function card(item) {
  const link = element("a", "", "practice");
  link.href = item.href;
  const image = element("img");
  image.src = item.image;
  image.alt = "";
  const meta = element("div", "", "details");
  meta.append(
    element("b", item.label, item.kind),
    element("span", item.status || item.detail, item.status ? "active" : ""),
  );
  const head = element("div", "", "card-head");
  head.append(image, meta, icon("arrow"));
  link.append(head, element("h3", item.title), element("p", item.description));
  return link;
}

function render() {
  document.title = t("homeTitle");
  if (!catalog.length) return;
  const [lessons, tasks] = catalog;
  const items = [...lessons.map(kataItem), ...tasks.map(exerciseItem)];
  const last = read("lastPractice");
  const current =
    items.find(
      (item) =>
        item.started && item.kind === last?.kind && item.entry.id === last?.id,
    ) ?? items.find((item) => item.started);
  const start = $("#start");
  start.href = (current ?? items[0]).href;
  start.querySelector("span").textContent = current
    ? t("resumePractice") + " · " + current.title
    : t("begin");
  for (const button of document.querySelectorAll("[data-filter]")) {
    button.setAttribute(
      "aria-pressed",
      String(button.dataset.filter === filter),
    );
  }
  $("#library").replaceChildren(
    ...items
      .filter((item) => filter === "all" || item.kind === filter)
      .map(card),
  );
}

function menu(open) {
  $("#menu").setAttribute("aria-expanded", String(open));
  $("#navigation").classList.toggle("open", open);
}

function information(type) {
  menu(false);
  $("#heading").textContent = t(type);
  const guide = $("#guide");
  guide.replaceChildren();
  if (type === "why") {
    for (const text of t("manifesto").split("\n\n"))
      guide.append(element("p", text));
  } else {
    guide.append(element("p", t("howIntro")));
    for (const [phase, key] of [
      ["red", "howRed"],
      ["green", "howGreen"],
      ["refactor", "howRefactor"],
    ]) {
      const row = element("section", "", phase);
      row.append(element("h3", t(phase)), element("p", t(key)));
      guide.append(row);
    }
    guide.append(element("p", t("howEnd")), element("strong", t("noSetup")));
  }
  $("#info").showModal();
  $("#info").scrollTop = 0;
}

function setupMonitor() {
  const hero = $(".hero");
  const art = $(".art");
  const motion = matchMedia(
    "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)",
  );
  function reset() {
    art.style.removeProperty("--x");
    art.style.removeProperty("--y");
  }
  hero.addEventListener("pointermove", (event) => {
    if (!motion.matches || event.pointerType !== "mouse") return;
    const rect = hero.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    art.style.setProperty("--x", x * 6 + "px");
    art.style.setProperty("--y", y * 4 + "px");
  });
  hero.addEventListener("pointerleave", reset);
  motion.addEventListener("change", reset);
}

async function main() {
  setupMonitor();
  await initLanguages();
  setLanguage(lang, { persist: false });
  for (const i of document.querySelectorAll("[data-icon]"))
    i.append(icon(i.dataset.icon));
  for (const button of document.querySelectorAll("[data-lang]")) {
    button.onclick = () => {
      setLanguage(button.dataset.lang);
      render();
    };
  }
  for (const button of document.querySelectorAll("[data-filter]")) {
    button.onclick = () => {
      filter = button.dataset.filter;
      render();
    };
  }
  $("#menu").onclick = () => {
    const opening = !$("#navigation").classList.contains("open");
    menu(opening);
    if (opening) $("#navigation a").focus();
  };
  $("#info").onclose = () => {
    if ($("#menu").offsetWidth) $("#menu").focus();
  };
  document.addEventListener("click", (event) => {
    if (!event.target.closest("#menu")) menu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && $("#navigation").classList.contains("open")) {
      menu(false);
      $("#menu").focus();
    }
  });
  $("#how").onclick = () => information("how");
  $("#why").onclick = () => information("why");
  $("#close").onclick = () => $("#info").close();
  catalog = await Promise.all([katas(), exercises()]);
  render();
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      setLanguage(read("lang") === "en" ? "en" : "es", { persist: false });
      render();
    }
  });
}
if (!new URLSearchParams(location.search).has("kata"))
  main().catch((error) => {
    console.error(error);
    $("#library").textContent = t("loadError");
  });
