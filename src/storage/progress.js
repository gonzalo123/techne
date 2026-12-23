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
export const saveDraft = (entry, code, solved = false) =>
  save(key(entry), { code, solved: solved || !!progress(entry).solved });
