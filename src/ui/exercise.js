import { lang, translate as t } from "./i18n.js";

export function element(tag, text = "", className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

// The exercise format supports headings, paragraphs, lists and inline code.
export function markdown(text) {
  const fragment = document.createDocumentFragment();
  let list;
  for (const line of text.trim().split("\n")) {
    if (!line.trim()) continue;
    const tag = line.startsWith("## ")
      ? "h2"
      : line.startsWith("- ")
        ? "li"
        : "p";
    const block = element(tag);
    if (tag === "li") {
      if (!list) {
        list = element("ol");
        fragment.append(list);
      }
      list.append(block);
    } else {
      list = null;
      fragment.append(block);
    }
    line
      .replace(/^(## |- )/, "")
      .split("\x60")
      .forEach((part, i) => block.append(i % 2 ? element("code", part) : part));
  }
  return fragment;
}

export function exerciseImage(entry) {
  const icon =
    { SRP: "invoice", OCP: "discount", DIP: "mail" }[entry.principle] ??
    "invoice";
  return new URL(
    entry.illustration
      ? "../../exercises/" + entry.id + "/" + entry.illustration
      : "../../styles/" + icon + ".svg",
    import.meta.url,
  );
}

export function showStatement(entry, index, solution) {
  const body = document.querySelector("#statement");
  body.replaceChildren();
  const head = element("div", "", "exercise-heading");
  const title = element("div");
  title.append(
    element(
      "div",
      t("number") + " " + String(index + 1).padStart(2, "0"),
      "eyebrow",
    ),
    element("h1", entry.title[lang]),
  );
  const picture = element("img");
  picture.alt = "";
  picture.src = exerciseImage(entry);
  head.append(title, picture);
  body.append(head);
  const meta = element("div", "", "meta");
  const principle = element("span", entry.principle, "tag");
  const duration = element("span", entry.estimatedMinutes + " min", "duration");
  meta.append(principle, element("span", t(entry.principle)), duration);
  body.append(meta);
  if (solution) {
    body.append(
      element("h2", t("reference")),
      markdown(entry.explanation[lang]),
      element("pre", entry.solution),
    );
    const copy = element("button", t("copy"), "secondary");
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText(entry.solution);
        copy.textContent = t("copied");
      } catch {
        copy.textContent = t("copyManually");
      }
    };
    body.append(copy);
  } else {
    const preview = element("details", "", "test-preview");
    preview.append(
      element("summary", t("showTests")),
      element("p", t("testsHelp")),
      element("pre", entry.tests.split(/^def design_/m, 1)[0].trim()),
    );
    body.append(preview, markdown(entry.statement[lang]));
    const complexity = entry.rules.find(
      (rule) => rule.id === "complexity.max_cyclomatic",
    );
    if (complexity) body.append(element("p", t("limit", complexity), "limit"));
  }
  body.scrollTop = 0;
}
