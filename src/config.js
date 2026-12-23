export const timeoutMs = 5000;
export const localRuntime = new URL("../vendor/pyodide/", import.meta.url).href;
export const runtimeSources = [
  "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/",
  localRuntime,
];
