import { read, save } from "../storage/progress.js";

const strings = {};
export let lang = read("lang") === "en" ? "en" : "es";

export async function initLanguages() {
  await Promise.all(
    ["es", "en"].map(async (code) => {
      const response = await fetch(
        new URL("../../locales/" + code + ".json", import.meta.url),
        { cache: "no-cache" },
      );
      strings[code] = await response.json();
    }),
  );
}

export function translate(key, params = {}) {
  return (strings[lang]?.[key] ?? key).replace(
    /\{(\w+)\}/g,
    (_, name) => params[name] ?? "",
  );
}

export function setLanguage(code, { persist = true } = {}) {
  lang = code;
  if (persist) save("lang", lang);
  document.documentElement.lang = lang;
  for (const node of document.querySelectorAll("[data-t]"))
    node.textContent = translate(node.dataset.t);
  for (const node of document.querySelectorAll("[data-label]")) {
    node.title = translate(node.dataset.label);
    node.setAttribute("aria-label", node.title);
  }
  for (const node of document.querySelectorAll("[data-lang]")) {
    node.setAttribute("aria-pressed", String(node.dataset.lang === lang));
  }
}
