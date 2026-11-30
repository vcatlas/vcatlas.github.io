// Données personnelles enregistrées localement (localStorage), sans compte :
//  - favoris      : clés « fiche:<categorie>/<id> » ou « lieu:<id> »
//  - progression  : mêmes clés, éléments marqués « fait »
//  - repères      : repères personnels posés sur la carte
//  - récents      : dernières fiches consultées
// Tout peut être exporté / importé en JSON depuis « Mon carnet ».

const KEYS = {
  favoris: 'vcc:favoris:v1',
  fait: 'vcc:fait:v1',
  reperes: 'vcc:reperes:v1',
  recents: 'vcc:recents:v1'
};
const memory = {};
let storageOk = true;

function readRaw(name) {
  try {
    const raw = localStorage.getItem(KEYS[name]);
    const val = raw ? JSON.parse(raw) : [];
    return Array.isArray(val) ? val : [];
  } catch {
    storageOk = false;
    return memory[name] || [];
  }
}
function writeRaw(name, list, { silent = false } = {}) {
  memory[name] = list;
  try {
    localStorage.setItem(KEYS[name], JSON.stringify(list));
  } catch {
    storageOk = false;
  }
  if (!silent) document.dispatchEvent(new CustomEvent('donnees:change', { detail: { name } }));
}
const strings = (name) => readRaw(name).filter((k) => typeof k === 'string');

export const isStorageAvailable = () => {
  readRaw('favoris');
  return storageOk;
};

// --- Favoris -------------------------------------------------------------
export const getFavorites = () => strings('favoris');
export const isFavorite = (key) => getFavorites().includes(key);
export function toggleFavorite(key) {
  const list = getFavorites();
  const i = list.indexOf(key);
  if (i === -1) list.unshift(key);
  else list.splice(i, 1);
  writeRaw('favoris', list);
  return i === -1;
}
export const removeFavorite = (key) => writeRaw('favoris', getFavorites().filter((k) => k !== key));

// --- Progression ----------------------------------------------------------
export const getDone = () => strings('fait');
export const isDone = (key) => getDone().includes(key);
export function toggleDone(key) {
  const list = getDone();
  const i = list.indexOf(key);
  if (i === -1) list.push(key);
  else list.splice(i, 1);
  writeRaw('fait', list);
  return i === -1;
}

/** Élément du répertoire « trouvé » : clé « rep:<id> », ou un de ses lieux marqué fait (anciennes versions). */
export function isFound(itemId, done = new Set(getDone())) {
  if (done.has(`rep:${itemId}`) || done.has(`lieu:${itemId}`)) return true;
  for (const k of done) if (k.startsWith(`lieu:${itemId}~`)) return true;
  return false;
}

/**
 * Fixe l'état « trouvé » d'un élément du répertoire, sans bascule : appuyer deux fois
 * sur « Trouvé » ne compte qu'une fois. « Pas trouvé » efface aussi les anciennes clés.
 */
export function setFound(itemId, on) {
  const list = getDone().filter((k) => !(k === `rep:${itemId}` || k === `lieu:${itemId}` || k.startsWith(`lieu:${itemId}~`)));
  if (on) list.push(`rep:${itemId}`);
  writeRaw('fait', list);
  return on;
}

// --- Photos des repères (IndexedDB : trop lourdes pour localStorage) ------------
let dbPromise = null;
function photoDb() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('IndexedDB indisponible'));
      const req = indexedDB.open('vc-atlas', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('photos');
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    }).catch((err) => {
      dbPromise = null;
      throw err;
    });
  }
  return dbPromise;
}
async function photoTx(mode, fn) {
  const db = await photoDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('photos', mode);
    const req = fn(tx.objectStore('photos'));
    tx.oncomplete = () => resolve(req?.result);
    tx.onerror = () => reject(tx.error);
  });
}
export const getPinPhoto = (id) => photoTx('readonly', (s) => s.get(id)).catch(() => null);
export const setPinPhoto = (id, blob) => photoTx('readwrite', (s) => s.put(blob, id));
export const deletePinPhoto = (id) => photoTx('readwrite', (s) => s.delete(id)).catch(() => {});
const clearPinPhotos = () => photoTx('readwrite', (s) => s.clear()).catch(() => {});

/** Réduit une image choisie par l'utilisateur (1 280 px max, JPEG) avant de l'enregistrer. */
export async function shrinkImage(file, max = 1280) {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close?.();
  return new Promise((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error('Image illisible'))), 'image/jpeg', 0.82));
}

// --- Repères personnels --------------------------------------------------
export const getPins = () =>
  readRaw('reperes').filter((p) => p && typeof p.id === 'string' && Number.isFinite(p.x) && Number.isFinite(p.y));
export function addPin({ x, y, titre, note = '' }) {
  const pin = {
    id: `perso-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    x: Math.round(x),
    y: Math.round(y),
    titre: String(titre || 'Mon repère').slice(0, 80),
    note: String(note).slice(0, 500),
    cree: new Date().toISOString().slice(0, 10)
  };
  writeRaw('reperes', [...getPins(), pin]);
  return pin;
}
export function updatePin(id, patch) {
  writeRaw('reperes', getPins().map((p) => (p.id === id ? { ...p, ...patch, titre: String(patch.titre ?? p.titre).slice(0, 80) || 'Mon repère', note: String(patch.note ?? p.note).slice(0, 500) } : p)));
}
export function removePin(id) {
  deletePinPhoto(id);
  writeRaw('reperes', getPins().filter((p) => p.id !== id));
  writeRaw('favoris', getFavorites().filter((k) => k !== `lieu:${id}`), { silent: true });
  writeRaw('fait', getDone().filter((k) => k !== `lieu:${id}`));
}

// --- Récemment consultés -------------------------------------------------
export const getRecent = () => strings('recents');
export function pushRecent(ref) {
  writeRaw('recents', [ref, ...getRecent().filter((r) => r !== ref)].slice(0, 6), { silent: true });
}

// --- Sauvegarde ------------------------------------------------------------
export function exportData() {
  return {
    application: 'VC Atlas',
    version: 1,
    exporte: new Date().toISOString(),
    favoris: getFavorites(),
    fait: getDone(),
    reperes: getPins()
  };
}
/** Fusionne une sauvegarde avec les données existantes. Renvoie un résumé. */
export function importData(data) {
  if (!data || !['VC Atlas', 'VC Compagnon'].includes(data.application) || !Array.isArray(data.favoris)) {
    throw new Error('Ce fichier n\'est pas une sauvegarde VC Atlas valide.');
  }
  const merge = (a, b) => [...new Set([...a, ...b.filter((k) => typeof k === 'string')])];
  const favoris = merge(getFavorites(), data.favoris);
  const fait = merge(getDone(), Array.isArray(data.fait) ? data.fait : []);
  const existing = getPins();
  const ids = new Set(existing.map((p) => p.id));
  const newPins = (Array.isArray(data.reperes) ? data.reperes : []).filter(
    (p) => p && typeof p.id === 'string' && Number.isFinite(p.x) && Number.isFinite(p.y) && !ids.has(p.id)
  );
  writeRaw('favoris', favoris, { silent: true });
  writeRaw('fait', fait, { silent: true });
  writeRaw('reperes', [...existing, ...newPins]);
  return { favoris: favoris.length, fait: fait.length, reperes: newPins.length };
}
export function clearAll() {
  clearPinPhotos();
  writeRaw('favoris', [], { silent: true });
  writeRaw('fait', [], { silent: true });
  writeRaw('recents', [], { silent: true });
  writeRaw('reperes', []);
}

// Synchronisation entre onglets.
window.addEventListener('storage', (e) => {
  if (Object.values(KEYS).includes(e.key)) document.dispatchEvent(new CustomEvent('donnees:change', { detail: {} }));
});
