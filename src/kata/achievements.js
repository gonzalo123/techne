// Derive evidence from the session so export, import and restore need no extra storage.
export function achievements(history, total) {
  const earned = {};
  const completed = new Set();
  let red, green, baseline;
  for (const [to, entry] of history.entries()) {
    const { state, step, tests, source, structure } = entry;
    const previous = history[to - 1];
    if (state === "step" || state === "restore" || step !== previous?.step) {
      red = green = undefined;
      baseline =
        state === "step" &&
        previous?.step === step - 1 &&
        ["green", "refactor"].includes(previous.state) &&
        previous.source === source &&
        previous.tests === tests
          ? to
          : undefined;
      continue;
    }
    if (baseline !== undefined && source !== history[baseline].source)
      baseline = undefined;
    if (!["red", "green", "refactor"].includes(state)) continue;
    if (baseline !== undefined && tests !== history[baseline].tests)
      earned.first ??= { from: baseline, to };
    baseline = undefined;
    if (state === "red") {
      earned.red ??= { from: to - 1, to };
      red = to;
      green = undefined;
      continue;
    }
    if (
      red !== undefined &&
      tests === history[red].tests &&
      source !== history[red].source
    )
      earned.green ??= { from: red, to };
    if (
      state === "refactor" &&
      green !== undefined &&
      tests === history[green].tests &&
      structure &&
      history[green].structure &&
      structure !== history[green].structure &&
      source !== history[green].source
    )
      earned.refactor ??= { from: green, to };
    completed.add(step);
    if (completed.size === total) earned.complete ??= { from: to - 1, to };
    red = undefined;
    green = to;
  }
  return earned;
}
