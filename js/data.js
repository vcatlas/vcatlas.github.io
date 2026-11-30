// Chargement des contenus JSON, avec cache mémoire et délai maximal.

const cache = new Map();

export class DataError extends Error {
  constructor(message, { offline = false } = {}) {
    super(message);
    this.offline = offline;
  }
}

export function getJSON(url, { timeout = 10000 } = {}) {
  if (cache.has(url)) return cache.get(url);
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  const p = fetch(url, { signal: ctrl.signal })
    .then((res) => {
      if (!res.ok) throw new DataError(`Le fichier ${url} est introuvable (erreur ${res.status}).`);
      return res.json().catch(() => {
        throw new DataError(`Le fichier ${url} contient une erreur de format JSON.`);
      });
    })
    .catch((err) => {
      cache.delete(url);
      if (err instanceof DataError) throw err;
      const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
      throw new DataError(
        offline
          ? 'Tu sembles hors connexion et ce contenu n\'a pas encore été enregistré sur cet appareil.'
          : 'Le contenu n\'a pas pu être chargé. Vérifie ta connexion puis réessaie.',
        { offline }
      );
    })
    .finally(() => clearTimeout(timer));
  cache.set(url, p);
  return p;
}

export function clearDataCache() {
  cache.clear();
}

export const getCategories = () => getJSON('/data/categories.json');
export const getNews = () =>
  getJSON('/data/actualites.json').then((list) => [...list].sort((a, b) => b.date.localeCompare(a.date)));
export const getMapData = () => getJSON('/data/carte/marqueurs.json');
export const getHome = () => getJSON('/data/accueil.json');
export const getTiles = () => getJSON('/data/carte/tuiles.json');

/** Lieux de la carte communautaire gtadb.org (CC BY 4.0), normalisés. */
/** Répertoire : véhicules rares, armes uniques, collections, animaux (positions déjà calculées). */
export async function getRepertoire() {
  try {
    return await getJSON('/data/repertoire.json');
  } catch {
    return { categories: [], items: [], credits: {} };
  }
}

export async function getCommunityPlaces() {
  const raw = await getJSON('/data/carte/lieux-communautaires.json');
  const lieux = raw.lieux.map(([id, titre, zone, x, y, type, region, nomConfirme]) => ({
    id: `g-${id}`,
    gtadb: id,
    titre,
    zone,
    x,
    y,
    type,
    region,
    statut: nomConfirme ? 'confirme' : 'a-verifier',
    communautaire: true
  }));
  return { source: raw.source, types: raw.types, lieux };
}

export async function getCategory(id) {
  const cats = await getCategories();
  return cats.find((c) => c.id === id) || null;
}

export async function getEntries(catId) {
  const list = await getJSON(`/data/encyclopedie/${catId}.json`);
  return list.map((e) => ({ ...e, categorie: catId, ref: `${catId}/${e.id}` }));
}

/** Toutes les fiches, indexées par référence « categorie/id ». */
export async function getAllEntries() {
  const cats = await getCategories();
  const lists = await Promise.all(cats.map((c) => getEntries(c.id)));
  const all = lists.flat();
  const byRef = new Map(all.map((e) => [e.ref, e]));
  return { cats, all, byRef };
}
