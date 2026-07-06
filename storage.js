// localStorage-based storage (pengganti window.storage Claude)
const _mem = {};

function lsKey(key) { return `kuis-quran__${key}`; }

export function getStorage(key) {
  try {
    const raw = localStorage.getItem(lsKey(key));
    if (raw) return JSON.parse(raw);
  } catch {}
  return _mem[key] ?? null;
}

export function setStorage(key, val) {
  _mem[key] = val;
  try { localStorage.setItem(lsKey(key), JSON.stringify(val)); } catch {}
}

export function removeStorage(key) {
  delete _mem[key];
  try { localStorage.removeItem(lsKey(key)); } catch {}
}

function mKey(noSurat, id) { return `mastery-${noSurat}-${id}`; }
function spKey(noSurat) { return `suratprog-${noSurat}`; }

export function getMastery(noSurat, id) {
  return getStorage(mKey(noSurat, id)) || { correct: 0, wrong: 0, streak: 0, lastSeen: 0 };
}
export function saveMastery(noSurat, id, data) {
  setStorage(mKey(noSurat, id), data);
}
export function getSuratProgress(noSurat) {
  return getStorage(spKey(noSurat));
}
export function saveSuratProgress(noSurat, data) {
  setStorage(spKey(noSurat), data);
}
export function resetSuratProgress(noSurat, kosakata) {
  for (const item of kosakata) {
    setStorage(mKey(noSurat, item.id), { correct: 0, wrong: 0, streak: 0, lastSeen: 0 });
  }
  setStorage(spKey(noSurat), { mastered: 0, seen: 0, total: kosakata.length, completions: 0 });
}
