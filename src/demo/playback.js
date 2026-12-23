import { fresh, record, snapshot } from "../kata/session.js";
import { story } from "./story.js";

// Only replay the visible prefix. A prediction never executes the next example.
export function createPlayback(kata, contract, executor) {
  const results = new Map();

  function submission({ step, source, tests }) {
    return {
      mode: "kata",
      contract,
      module_name: kata.module,
      function: kata.function,
      step,
      source,
      tests,
    };
  }

  return async function replay(index) {
    const scenes = story
      .slice(0, index + 1)
      .filter((scene) => scene.phase !== "predict");
    const missing = scenes.filter((scene) => !results.has(scene));
    if (missing.length) {
      const batch = await executor.run({
        mode: "demo",
        scenes: missing.map(submission),
      });
      if (batch.error) return batch;
      for (const [i, response] of batch.entries()) {
        if (response.error) return response;
        results.set(missing[i], response);
      }
    }

    const session = fresh({ ...kata, source: story[0].source });
    let recordedAt;
    for (const scene of scenes) {
      if (scene.step !== session.step) {
        session.step = scene.step;
        session.phase = "red";
        snapshot(session, "step");
      }
      const { tests, source, phase } = scene;
      Object.assign(session, { tests, source, phase });
      recordedAt = record(session, results.get(scene));
    }
    const result = results.get(story[index]);
    return {
      history: session.history,
      result,
      recordedAt: result && recordedAt,
    };
  };
}
