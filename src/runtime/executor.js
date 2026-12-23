import { runtimeSources, timeoutMs } from "../config.js";

export class Executor {
  constructor(onState, limit = timeoutMs, sources = runtimeSources) {
    this.onState = onState;
    this.limit = limit;
    this.sources = sources;
    this.source = 0;
  }

  start() {
    this.onState("loading");
    const worker = new Worker(new URL("./worker.js", import.meta.url));
    this.worker = worker;
    this.ready = false;
    const fail = (message) => {
      if (worker !== this.worker) return;
      console.warn("Python worker", message);
      if (this.ready) return this.finish({ error: { kind: "worker" } });
      this.dispose();
      if (this.source + 1 < this.sources.length) {
        this.source++;
        this.start();
      } else {
        this.onState("unavailable");
        this.resolve?.({ error: { kind: "unavailable" } });
        this.resolve = null;
      }
    };
    worker.onerror = (event) => fail(event.message);
    worker.onmessage = ({ data }) => {
      if (worker !== this.worker) return;
      if (data.error) return fail(data.error);
      if (data.ready) {
        clearTimeout(this.timer);
        this.ready = true;
        this.onState("ready");
        if (this.resolve) this.execute();
      } else if (data.result && this.resolve) {
        this.finish(data.result);
      }
    };
    this.timer = setTimeout(
      () => fail("Initialization timed out"),
      this.source + 1 < this.sources.length ? 12000 : 45000,
    );
    worker.postMessage({ indexURL: this.sources[this.source] });
  }

  run(payload) {
    if (this.resolve) throw new Error("Already running");
    return new Promise((resolve) => {
      this.resolve = resolve;
      this.payload = payload;
      if (this.ready) this.execute();
      else if (!this.worker) this.start();
    });
  }

  execute() {
    this.onState("running");
    this.timer = setTimeout(
      () => this.finish({ error: { kind: "timeout" } }),
      this.limit,
    );
    this.worker.postMessage(this.payload);
  }

  dispose() {
    clearTimeout(this.timer);
    this.worker?.terminate();
    this.worker = null;
    this.ready = false;
  }

  finish(result) {
    this.dispose();
    this.resolve(result);
    this.resolve = null;
    this.payload = null;
    // Never reuse a Python interpreter after executing a submission.
    this.start();
  }
}
