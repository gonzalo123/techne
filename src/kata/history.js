import { clock, restore } from "./session.js";
import { lang, translate as t } from "../ui/i18n.js";
import { element } from "../ui/exercise.js";

// Line-based longest common subsequence. Bound memory for large pasted files.
export function changes(before, after) {
  const a = before.split("\n"),
    b = after.split("\n");
  if (a.length * b.length > 250000)
    return [
      ["-", before],
      ["+", after],
    ];
  const rows = Array.from(
    { length: a.length + 1 },
    () => new Uint32Array(b.length + 1),
  );
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      rows[i][j] =
        a[i] === b[j]
          ? 1 + rows[i + 1][j + 1]
          : Math.max(rows[i + 1][j], rows[i][j + 1]);
  const result = [];
  let i = 0,
    j = 0;
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) {
      result.push([" ", a[i++]]);
      j++;
    } else if (
      j === b.length ||
      (i < a.length && rows[i + 1][j] >= rows[i][j + 1])
    ) {
      result.push(["-", a[i++]]);
    } else result.push(["+", b[j++]]);
  }
  return result;
}

export function renderChanges(before, after) {
  const pre = element("pre");
  for (const [op, line] of changes(before, after))
    pre.append(
      element(
        "span",
        op + " " + line + "\n",
        op === "+" ? "added" : op === "-" ? "deleted" : "",
      ),
    );
  return pre;
}

export function showHistory(session, kata, onRestore, evidence) {
  const dialog = document.querySelector("#historyDialog");
  const list = dialog.querySelector("nav"),
    from = dialog.querySelector("select");
  const entries = session.history;
  let index = evidence?.to ?? entries.length - 1;
  list.replaceChildren();
  from.replaceChildren();
  function show() {
    const a = entries[Number(from.value)],
      b = entries[index];
    const code = dialog.querySelector(".comparison");
    code.replaceChildren();
    for (const [key, file] of [
      ["tests", "test_" + kata.module + ".py"],
      ["source", kata.module + ".py"],
    ]) {
      code.append(element("h3", file));
      code.append(renderChanges(a[key], b[key]));
    }
    const step = kata.steps[b.step];
    const highlighted =
      evidence?.to === index && evidence.from === Number(from.value);
    code.append(
      element("h3", highlighted ? evidence.title : step.title[lang]),
      element("p", highlighted ? evidence.question : step.question[lang]),
      element("p", session.notes[b.step], "memo"),
    );
    code.scrollTop = 0;
    for (const button of list.children)
      button.setAttribute(
        "aria-current",
        String(Number(button.value) === index),
      );
  }
  entries.forEach((item, i) => {
    const label =
      "#" + (i + 1) + " · " + clock(item.at) + " · " + t("event_" + item.state);
    from.add(new Option(label, i));
    const button = element("button");
    button.append(
      element("span", label, item.state),
      element("small", kata.steps[item.step].title[lang]),
    );
    button.value = i;
    button.onclick = () => {
      index = i;
      from.value = Math.max(0, i - 1);
      show();
    };
    list.prepend(button);
  });
  from.value = evidence?.from ?? Math.max(0, index - 1);
  from.onchange = show;
  dialog.querySelector("#restore").onclick = () => {
    restore(session, entries[index]);
    dialog.close();
    onRestore();
  };
  show();
  dialog.showModal();
  list
    .querySelector('[aria-current="true"]')
    .scrollIntoView({ block: "nearest", inline: "nearest" });
}

export function download(session) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(session, null, 2)], { type: "application/json" }),
  );
  const link = element("a");
  link.download =
    "techne-" +
    session.id +
    "-" +
    new Date().toISOString().replaceAll(":", "-") +
    ".json";
  link.href = url;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
