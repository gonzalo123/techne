import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { build } from "esbuild";

const { metafile } = await build({
  entryPoints: ["scripts/editor.js"],
  bundle: true,
  minify: true,
  format: "esm",
  outfile: "vendor/codemirror/editor.js",
  metafile: true,
});
const packages = new Set(
  Object.keys(metafile.inputs)
    .map((path) => path.match(/^node_modules\/(?:@[^/]+\/)?[^/]+/)?.[0])
    .filter(Boolean),
);
const notices = await Promise.all(
  [...packages]
    .sort()
    .map(
      async (path) => path + "\n" + (await readFile(path + "/LICENSE", "utf8")),
    ),
);
await writeFile("vendor/codemirror/LICENSES.txt", notices.join("\n\n"));
await mkdir("vendor/fonts", { recursive: true });
for (const family of ["ibm-plex-mono", "ibm-plex-sans"]) {
  const root = "node_modules/@fontsource/" + family;
  await copyFile(root + "/LICENSE", "vendor/fonts/" + family + "-LICENSE.txt");
  for (const weight of [400, 600]) {
    const file = family + "-latin-" + weight + "-normal.woff2";
    await copyFile(root + "/files/" + file, "vendor/fonts/" + file);
  }
}
await mkdir("vendor/pyodide", { recursive: true });
for (const name of [
  "pyodide.mjs",
  "pyodide.asm.js",
  "pyodide.asm.wasm",
  "python_stdlib.zip",
  "pyodide-lock.json",
]) {
  await copyFile("node_modules/pyodide/" + name, "vendor/pyodide/" + name);
}
