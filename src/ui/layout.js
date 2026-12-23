import { translate as t } from "./i18n.js";
import { icon } from "./icons.js";

export function initLayout() {
  const main = document.querySelector("main");
  const workspace = document.querySelector(".workspace");
  const expand = document.querySelector("#expand");
  function resize(handle, parent, variable, vertical) {
    function apply(value) {
      const percentage = Math.min(
        vertical ? 60 : 75,
        Math.max(vertical ? 26 : 15, value),
      );
      parent.style.setProperty(variable, percentage + "%");
      handle.setAttribute("aria-valuenow", Math.round(percentage));
    }
    handle.onpointerdown = (e) => {
      handle.setPointerCapture(e.pointerId);
      handle.onpointermove = (event) => {
        const rect = parent.getBoundingClientRect();
        apply(
          100 *
            (vertical
              ? (event.clientX - rect.left) / rect.width
              : (rect.bottom - event.clientY) / rect.height),
        );
      };
    };
    handle.onlostpointercapture = () => (handle.onpointermove = null);
    handle.ondblclick = () => parent.style.removeProperty(variable);
    handle.onkeydown = (event) => {
      if (!event.key.startsWith("Arrow")) return;
      event.preventDefault();
      const rect = parent.getBoundingClientRect();
      const bar = handle.getBoundingClientRect();
      const value = vertical
        ? (bar.x - rect.x) / rect.width
        : (rect.bottom - bar.y) / rect.height;
      apply(
        100 * value + (["ArrowRight", "ArrowUp"].includes(event.key) ? 3 : -3),
      );
    };
  }
  resize(document.querySelector("#vertical"), main, "--lesson", true);
  resize(document.querySelector("#horizontal"), workspace, "--console", false);
  expand.onclick = () => {
    const active = workspace.classList.toggle("expanded");
    expand.dataset.label = active ? "shrink" : "expand";
    expand.title = t(expand.dataset.label);
    expand.setAttribute("aria-label", expand.title);
    expand.replaceChildren(icon(expand.dataset.label));
  };
}
