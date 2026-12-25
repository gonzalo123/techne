const prefix = "techne:v1:";

export function read(key) {
  try {
    return JSON.parse(localStorage.getItem(prefix + key));
  } catch {
    return null;
  }
}

export function save(key, value) {
  try {
    localStorage.setItem(prefix + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

const key = (entry) => entry.id + ":v" + entry.version;
export const progress = (entry) => read(key(entry)) ?? {};
export function rememberPractice(kind, id) {
  save("lastPractice", { kind, id });
}

export function saveDraft(entry, code, solved = false) {
  const saved = save(key(entry), {
    code,
    solved: solved || !!progress(entry).solved,
  });
  if (saved) rememberPractice("exercise", entry.id);
  return saved;
}
