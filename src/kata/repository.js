const root = new URL("../../katas/", import.meta.url);
async function readFile(file) {
  const res = await fetch(new URL(file, root));
  if (!res.ok) throw new Error(file + " " + res.status);
  return res.text();
}

export async function loadKata(
  selected = new URL(location.href).searchParams.get("kata"),
) {
  const ids = JSON.parse(await readFile("catalog.json"));
  const catalog = await Promise.all(
    ids.map(async (id) => JSON.parse(await readFile(id + "/kata.json"))),
  );
  const index = Math.max(
    0,
    catalog.findIndex((k) => k.id === selected),
  );
  const kata = catalog[index];
  // Contracts come only from the published catalog. Never take code from a session export.
  const contract = await readFile(ids[index] + "/contract.py");
  return { catalog, index, kata, contract };
}
