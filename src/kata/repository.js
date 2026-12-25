const root = new URL("../../katas/", import.meta.url);
async function readFile(file) {
  const res = await fetch(new URL(file, root));
  if (!res.ok) throw new Error(file + " " + res.status);
  return res.text();
}

export async function catalog() {
  const ids = JSON.parse(await readFile("catalog.json"));
  return Promise.all(
    ids.map(async (id) => JSON.parse(await readFile(id + "/kata.json"))),
  );
}

export async function loadKata(
  selected = new URL(location.href).searchParams.get("kata"),
) {
  const catalogEntries = await catalog();
  const index = Math.max(
    0,
    catalogEntries.findIndex((k) => k.id === selected),
  );
  const kata = catalogEntries[index];
  // Contracts come only from the published catalog. Never take code from a session export.
  const contract = await readFile(kata.id + "/contract.py");
  return { catalog: catalogEntries, index, kata, contract };
}
