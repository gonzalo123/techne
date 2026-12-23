import { lang, translate as t } from "../ui/i18n.js";
import { element } from "../ui/exercise.js";
import { timeoutMs } from "../config.js";

export function feedback(session, kata, result, jump, refactor) {
  const panel = document.querySelector("#feedback");
  const heading = document.querySelector("#summary");
  panel.replaceChildren();
  panel.scrollTop = 0;
  heading.textContent = "";
  const state = result?.state;
  if (!state) {
    const text =
      result?.error?.kind ??
      result?.status ??
      (session.step ? "nextIntro" : "practiceIntro");
    panel.append(
      element(
        "p",
        text === "practiceIntro" && kata.intro
          ? kata.intro[lang]
          : t(text, { seconds: timeoutMs / 1000, module: kata.module }),
        "prompt",
      ),
    );
    return;
  }
  const { metrics, checks, protected: protectedSteps, example } = result;
  const green = state === "green";
  const message =
    green && session.phase === "refactor"
      ? "clean"
      : result.direct
        ? "direct"
        : state;
  const row = element("div", "", "resultAction");
  row.append(
    element(
      "p",
      t("result_" + message, {
        n: protectedSteps.indexOf(false) + 1,
        module: kata.module,
      }),
      green ? "green" : state === "red" ? "red" : "warning",
    ),
  );
  if (green && session.phase !== "refactor") {
    const button = element("button", t("refactor"), "secondary");
    button.onclick = refactor;
    row.append(button);
  }
  panel.append(row);
  heading.textContent = t("summary", {
    total: checks.length,
    passed: checks.filter((c) => c.passed).length,
  });
  function location(item) {
    const link = element(
      "button",
      (item.file === "tests" ? "test_" : "") +
        kata.module +
        ".py" +
        " · L" +
        item.line,
      "line-link",
    );
    link.onclick = () => jump(item.file, item.line);
    return link;
  }
  if (result.error) {
    const alert = element("div", result.error.message, "detail red");
    if (result.error.line) alert.prepend(location(result.error));
    panel.append(alert);
  }
  if (example && ["counterexample", "regression", "red"].includes(state)) {
    panel.append(
      element(
        "pre",
        kata.function +
          "(" +
          JSON.stringify(example.input) +
          ")  " +
          t("expected", example),
      ),
    );
  }
  for (const name of result.invalid ?? []) panel.append(element("pre", name));
  const tests = element("div", "", "checks");
  for (const check of checks) {
    const line = element(
      "div",
      (check.passed ? "✓ " : "× ") + check.name,
      check.passed ? "green" : "red",
    );
    if (check.line) line.append(location(check));
    if (!check.passed) line.append(element("span", check.message));
    tests.append(line);
  }
  panel.append(tests);
  if (result.output) panel.append(element("pre", result.output, "stdout"));
  if (green) {
    const previous = session.history.findLast(
      (h) =>
        h.step === session.step - 1 &&
        h.metrics &&
        ["green", "refactor"].includes(h.state),
    );
    if (previous) {
      const delta = {};
      for (const key of Object.keys(metrics)) {
        const value = metrics[key] - previous.metrics[key];
        delta[key] = (value > 0 ? "+" : "") + value;
      }
      panel.append(element("p", t("delta", delta), "metrics"));
    } else
      panel.append(
        element(
          "p",
          t("metrics", metrics).replace(/^1 tests /, "1 test "),
          "metrics",
        ),
      );
  }
}
