// A classic worker allows Pyodide to load its WebAssembly glue with importScripts.
self.onmessage = async ({ data }) => {
  try {
    const { initialize } = await import("./pyodide.js" + self.location.search);
    const evaluate = await initialize(data.indexURL, data.interactive);
    self.onmessage = ({ data }) => {
      try {
        // A timeline jump can replay several fixed demo scenes in one worker.
        const result =
          data.mode === "demo" ? data.scenes.map(evaluate) : evaluate(data);
        self.postMessage({ result });
      } catch (error) {
        self.postMessage({
          error: String(error?.message ?? error?.name ?? error),
        });
      }
    };
    self.postMessage({ ready: true });
  } catch (error) {
    self.postMessage({ error: String(error?.message ?? error?.name ?? error) });
  }
};
