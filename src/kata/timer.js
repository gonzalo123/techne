import { clock } from "./session.js";
import { translate as t } from "../ui/i18n.js";

export function setupTimer(current, save) {
  const toggle = document.querySelector("#toggle");
  let since = null,
    armed = true;
  function paint() {
    const session = current();
    document.querySelector("#elapsed").textContent = clock(session.elapsed);
    toggle.title = t(since === null ? "startClock" : "stopClock");
    toggle.setAttribute("aria-label", toggle.title);
    toggle.textContent = since === null ? "▶" : "Ⅱ";
    const remaining = session.turn * 60 - (session.elapsed - session.lastTurn);
    document.querySelector("#swap").hidden = !session.turn || remaining > 0;
    document.querySelector("#turnTime").textContent = session.turn
      ? t("nextTurn") + " " + clock(Math.max(0, remaining))
      : "";
  }
  function tick() {
    if (since === null) return;
    const delta = Math.floor((Date.now() - since) / 1000);
    if (delta > 0) {
      current().elapsed += delta;
      since += delta * 1000;
      paint();
      if (current().elapsed % 10 === 0) save();
    }
  }
  function pause() {
    tick();
    since = null;
    paint();
    save();
  }
  function start() {
    armed = false;
    if (since === null) since = Date.now();
    paint();
  }
  toggle.onclick = () => (since === null ? start() : pause());
  document.querySelector("#swap button").onclick = () => {
    current().lastTurn = current().elapsed;
    start();
    save();
  };
  setInterval(tick, 250);
  window.addEventListener("pagehide", pause);
  return {
    paint,
    start,
    pause,
    firstEdit() {
      if (armed) start();
    },
    reset() {
      armed = true;
    },
  };
}
