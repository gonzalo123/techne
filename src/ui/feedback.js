import { timeoutMs } from "../config.js";
import { lang, translate as t } from "./i18n.js";
import { element } from "./exercise.js";
import { icon } from "./icons.js";

export function renderFeedback(result, goTo) {
  const panel = document.querySelector("#feedback");
  const timing = document.querySelector("#timing");
  panel.replaceChildren();
  document
    .querySelector(".workspace")
    .classList.toggle("evaluated", !!result?.functional);
  panel.scrollTop = 0;
  timing.textContent = result?.duration ? result.duration + " ms" : "";

  function line(n) {
    const link = element("button", "L" + n, "line-link");
    link.onclick = () => goTo(n);
    return link;
  }

  if (result?.error) {
    const { kind, message, line: n } = result.error;
    const alert = element("div", "", "alert");
    if (n) alert.append(line(n));
    alert.append(t(kind, { seconds: timeoutMs / 1000 }));
    if (message) alert.append(element("pre", message));
    panel.append(alert);
  } else {
    const columns = element("div", "", "columns");
    for (const key of ["functional", "design"]) {
      const group = result?.[key];
      const section = element("section", "", "category");
      const heading = element("h3", t(key));
      heading.prepend(icon(key));
      const status = group ? (group.passed ? "passed" : "failed") : "pending";
      heading.append(element("span", t(status), "badge " + status));
      section.append(heading);
      columns.append(section);
      if (!group) continue;
      function row(passed, text, n, error) {
        const node = element("div", "", passed ? "check" : "check problem");
        node.append(icon(passed ? "check" : "fail"));
        const body = element("div");
        if (n) body.append(line(n));
        body.append(text);
        if (error && error !== "AssertionError")
          body.append(element("pre", error));
        node.append(body);
        section.append(node);
      }
      if (group.static_checked && !group.findings.length)
        row(true, t("staticPassed"));
      for (const issue of group.findings ?? [])
        row(false, t(issue.rule, issue.params), issue.line);
      for (const check of group.checks)
        row(check.passed, check.label[lang], check.line, check.error);
    }
    panel.append(columns);
    if (!result?.functional) {
      const prompt = element("p", t(result?.status ?? "empty"), "prompt");
      prompt.prepend(element("span", "❯ "));
      prompt.append(element("b"));
      panel.append(prompt);
    } else if (result.functional.passed && result.design.passed) {
      timing.textContent = "✓ " + t("complete") + " · " + timing.textContent;
    }
  }
  if (result?.output) panel.append(element("pre", result.output, "stdout"));
}
