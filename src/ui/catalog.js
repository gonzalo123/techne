import { progress } from "../storage/progress.js";
import { element } from "./exercise.js";
import { lang } from "./i18n.js";

export function renderCatalog(entries, current, select) {
  const menu = document.querySelector("#choices");
  const segments = document.querySelector("#segments");
  menu.replaceChildren();
  segments.replaceChildren();
  let done = 0;
  for (const [index, entry] of entries.entries()) {
    const solved = progress(entry).solved;
    if (solved) done++;
    const option = element("button");
    option.append(
      element("b", solved ? "✓" : String(index + 1).padStart(2, "0")),
      entry.title[lang],
      element("small", entry.principle),
    );
    option.setAttribute("aria-current", String(index === current));
    option.onclick = () => select(index);
    menu.append(option);
    segments.append(element("span", "", solved ? "done" : ""));
  }
  document.querySelector("#score").textContent = done + "/" + entries.length;
}
