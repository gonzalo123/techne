const root = new URL("../../core/", import.meta.url);
const files = [
  "__init__.py",
  "models.py",
  "kata.py",
  "runner.py",
  "evaluator.py",
  "rules/__init__.py",
  "rules/srp.py",
  "rules/ocp.py",
  "rules/dip.py",
  "rules/complexity.py",
];

async function loadFile(path) {
  const response = await fetch(new URL(path, root));
  if (!response.ok) throw new Error(path + ": " + response.status);
  return [path, await response.text()];
}

export async function initialize(indexURL) {
  const { loadPyodide } = await import(indexURL + "pyodide.mjs");
  const [py, modules] = await Promise.all([
    loadPyodide({ indexURL, jsglobals: {} }),
    Promise.all(files.map(loadFile)),
  ]);
  const dir = py.FS.cwd() + "/core/";
  py.FS.mkdirTree(dir + "rules");
  for (const [path, text] of modules) py.FS.writeFile(dir + path, text);
  py.runPython(
    "import json\nfrom core.evaluator import evaluate\nfrom core.kata import practice",
  );
  return (payload) => {
    const { mode, ...inputs } = payload;
    const fn = mode === "kata" ? "practice" : "evaluate";
    py.globals.set("_payload", JSON.stringify(inputs));
    return JSON.parse(
      py.runPython(`json.dumps(${fn}(**json.loads(_payload)))`),
    );
  };
}
