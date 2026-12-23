import { read, save } from "../storage/progress.js";

const key = (data) => "kata:" + data.id + ":v" + data.version;
const phases = ["red", "green", "refactor"];
const states = [
  "start",
  "weak",
  "invalid",
  "error",
  "red",
  "green",
  "counterexample",
  "regression",
  "refactor",
  "restore",
  "draft",
  "step",
  "timeout",
  "worker",
  "unavailable",
];

function files(value, kata) {
  return (
    typeof value.source === "string" &&
    typeof value.tests === "string" &&
    Number.isInteger(value.step) &&
    value.step >= 0 &&
    value.step < kata.steps.length &&
    phases.includes(value.phase)
  );
}

export function validate(data, kata) {
  if (
    !data ||
    data.id !== kata.id ||
    data.version !== kata.version ||
    !files(data, kata) ||
    !Array.isArray(data.notes) ||
    data.notes.length !== kata.steps.length ||
    !data.notes.every((v) => typeof v === "string") ||
    !Array.isArray(data.history) ||
    !data.history.length ||
    !data.history.every(
      (h) =>
        files(h, kata) &&
        states.includes(h.state) &&
        Number.isFinite(h.at) &&
        (h.structure === undefined || typeof h.structure === "string") &&
        (!h.metrics ||
          ["branches", "tests", "lines"].every((k) =>
            Number.isInteger(h.metrics[k]),
          )),
    ) ||
    !Number.isFinite(data.elapsed) ||
    !Number.isInteger(data.turn) ||
    data.turn < 0 ||
    data.turn > 180 ||
    !Number.isFinite(data.lastTurn) ||
    typeof data.constraint !== "string"
  ) {
    throw new Error("Invalid session");
  }
  return data;
}

export const persist = (data) => save(key(data), data);
export function resume(kata) {
  try {
    return validate(read(key(kata)), kata);
  } catch {
    return fresh(kata);
  }
}

export function fresh(kata) {
  const session = {
    id: kata.id,
    version: kata.version,
    step: 0,
    phase: "red",
    source: kata.source,
    tests: kata.tests,
    notes: kata.steps.map(() => ""),
    elapsed: 0,
    turn: 0,
    lastTurn: 0,
    constraint: "",
    history: [],
  };
  snapshot(session, "start");
  return session;
}

export function snapshot(session, state, metrics, structure) {
  const { step, phase, tests, source, elapsed } = session;
  const previous = session.history.at(-1);
  if (
    previous?.tests === tests &&
    previous.source === source &&
    previous.step === step &&
    previous.state === state
  ) {
    // Older sessions can gain a fingerprint when the same files are run again.
    previous.structure ??= structure;
    return;
  }
  session.history.push({
    step,
    phase,
    tests,
    source,
    at: elapsed,
    state,
    metrics,
    structure,
  });
  return session.history.length - 1;
}

export function record(session, result) {
  let state = result.state ?? result.error.kind;
  if (state === "green") {
    if (session.phase === "refactor") state = "refactor";
    else session.phase = "green";
  } else if (state === "red") session.phase = "red";
  return snapshot(session, state, result.metrics, result.structure);
}

export function restore(session, item) {
  if (
    session.tests !== session.history.at(-1).tests ||
    session.source !== session.history.at(-1).source
  )
    snapshot(session, "draft");
  const { step, phase, tests, source } = item;
  Object.assign(session, { step, phase, tests, source });
  snapshot(session, "restore");
}

export function clock(seconds) {
  return [
    Math.floor(seconds / 3600),
    Math.floor(seconds / 60) % 60,
    seconds % 60,
  ]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}
