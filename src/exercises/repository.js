const root = new URL("../../exercises/", import.meta.url);

async function fetchFile(path) {
  const response = await fetch(new URL(path, root));
  if (!response.ok) throw new Error(path + ": " + response.status);
  return response.text();
}

export async function catalog() {
  const { exercises } = JSON.parse(await fetchFile("catalog.json"));
  return Promise.all(
    exercises.map(async (id) =>
      JSON.parse(await fetchFile(id + "/exercise.json")),
    ),
  );
}

export async function loadExercise(entry) {
  const file = (path) => fetchFile(entry.id + "/" + path);
  const bilingual = async (paths) => ({
    es: await file(paths.es),
    en: await file(paths.en),
  });
  const [starter, tests, statement, solution, explanation] = await Promise.all([
    file(entry.starter),
    file(entry.tests),
    bilingual(entry.statement),
    file(entry.solution.code),
    bilingual(entry.solution.explanation),
  ]);
  return { ...entry, starter, tests, statement, solution, explanation };
}
