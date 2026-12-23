import { record } from "../../src/kata/session.js";
import { test, expect } from "@playwright/test";
import { achievements } from "../../src/kata/achievements.js";

const start = { state: "start", step: 0, tests: "", source: "pass" };
const red = { ...start, state: "red", tests: "A" };
const green = { ...red, state: "green", source: "zero", structure: "a" };
const refactor = {
  ...green,
  state: "refactor",
  source: "simpler",
  structure: "b",
};
const step = { ...green, step: 1, state: "step" };
const second = { ...step, tests: "AB", state: "red" };

test("only useful failures count and the first matching green keeps its evidence", () => {
  const invalid = [
    "weak",
    "error",
    "invalid",
    "timeout",
    "regression",
    "counterexample",
  ].map((state) => ({ ...red, state }));
  expect(achievements([start, ...invalid, green], 2)).toEqual({});
  expect(achievements([start, red, invalid[1], green, red, green], 2)).toEqual({
    red: { from: 0, to: 1 },
    green: { from: 1, to: 3 },
  });
  for (const change of [{ tests: "B" }, { step: 1 }, { source: red.source }])
    expect(
      achievements([start, red, { ...green, ...change }], 3).green,
    ).toBeUndefined();
  expect(
    achievements([start, red, { ...red, state: "restore" }, green], 2).green,
  ).toBeUndefined();
});

test("refactoring needs a green baseline, unchanged tests and a different AST", () => {
  expect(achievements([start, green, refactor], 2).refactor).toEqual({
    from: 1,
    to: 2,
  });
  for (const change of [
    { structure: "a" },
    { structure: undefined },
    { tests: "B" },
    { step: 1 },
  ])
    expect(
      achievements([start, green, { ...refactor, ...change }], 3).refactor,
    ).toBeUndefined();
  expect(achievements([start, refactor], 2)).toEqual({});
});

test("test first also works when a new behaviour is already green", () => {
  const history = [start, green, step];
  expect(achievements([...history, second], 2)).toEqual({
    red: { from: 2, to: 3 },
    first: { from: 2, to: 3 },
  });
  expect(achievements([...history, { ...second, state: "green" }], 2)).toEqual({
    first: { from: 2, to: 3 },
    complete: { from: 2, to: 3 },
  });
  expect(
    achievements([...history, { ...second, source: "changed" }], 2).first,
  ).toBeUndefined();
  expect(
    achievements([...history, { ...second, state: "green", tests: "A" }], 2)
      .first,
  ).toBeUndefined();
  expect(
    achievements([start, step, { ...second, state: "green" }], 2).complete,
  ).toBeUndefined();
});

test("re-running an old green records the missing fingerprint without duplicating history", () => {
  const legacy = { ...green, phase: "green", structure: undefined };
  const session = { ...legacy, history: [start, legacy] };
  record(session, green);
  expect(session.history).toHaveLength(2);
  expect(achievements([...session.history, refactor], 2).refactor).toEqual({
    from: 1,
    to: 2,
  });
});
