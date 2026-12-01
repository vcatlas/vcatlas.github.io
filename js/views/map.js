import { getMapData, getAllEntries, getTiles, getCommunityPlaces, getRepertoire } from '../data.js';
import { createMap } from '../map/map-engine.js';
import {
  esc, normalize, statusBadge, exampleBadge, favButton, doneButton, progressBar, entryUrl, debounce, refreshFavButtons,
  formatDate, spoilerBadge, spoilerWrap, foundControl
} from '../ui.js';
import {
  isFavorite, isDone, getPins, getDone, addPin, updatePin, removePin, getPinPhoto, setPinPhoto, deletePinPhoto, shrinkImage
} from '../store.js';

import { illustration } from '../illustrations.js';
import { GROUPS } from '../collections-data.js';

const themeOf = (it) => {
  const g = GROUPS.find((x) => (x.cats || []).includes(it.categorie)) || GROUPS[0];
  return `--g1:${g.theme[0]};--g2:${g.theme[1]}`;
};

// Étapes cochées dans « Comment l'obtenir » (le temps de la session).
const STEPS_KEY = (id) => `vcc:etapes:${id}`;
const readSteps = (id) => { try { return JSON.parse(sessionStorage.getItem(STEPS_KEY(id)) || '[]'); } catch { return []; } };
const writeSteps = (id, list) => { try { sessionStorage.setItem(STEPS_KEY(id), JSON.stringify(list)); } catch { /* rien */ } };

// Position et filtres de la carte gardés pendant la session (retour depuis une fiche).
const VIEW_KEY = 'vcc:carte:vue';
const readView = () => { try { return JSON.parse(sessionStorage.getItem(VIEW_KEY)) || null; } catch { return null; } };
const saveView = (v) => { try { sessionStorage.setItem(VIEW_KEY, JSON.stringify(v)); } catch { /* rien */ } };

const PERSO = { id: 'perso', nom: 'Mes repères', singulier: 'Repère personnel', couleur: '#1f4fa3', symbole: '★' };
const MAX_MARKERS = 260; // marqueurs dessinés simultanément (au zoom maximal)
const LIST_STEP = 80;
const METRES_PAR_UNITE = 32; // carte gtadb : 32 768 m de côté pour 1 024 unités
const fmtDist = (u) => { const m = u * METRES_PAR_UNITE; return m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1).replace('.', ',')} km`; };
const CLUSTER_CELL = 76; // taille (px écran) d'une case de regroupement
const CLUSTER_OFF_AT = 24;
// À l'arrivée, aucune catégorie n'est affichée (sauf vos repères) : on choisit ce qu'on cherche.
const DEFAULT_ON = new Set(['perso']);
// « Tous les lieux » n'inclut pas les lieux génériques (parkings, arrêts de bus…).
const ALL_EXCEPT = new Set(['autre']);

export async function mapView({ query }) {
  const [data, { byRef }] = await Promise.all([getMapData(), getAllEntries()]);
  const { fond, types, marqueurs, regions = [] } = data;
  const tiled = fond.type === 'tuiles';
  const [tiles, community] = tiled
    ? await Promise.all([getTiles(), getCommunityPlaces()])
    : [null, { types: [], lieux: [], source: null }];
  const rep = await getRepertoire();
  const repCats = rep.categories || [];
  const repById = new Map((rep.items || []).map((i) => [i.id, i]));
  // Un marqueur par lieu ; une fiche sans position reste visible dans la liste.
  const repPlaces = (rep.items || []).flatMap((it) => {
    const placed = it.lieux.map((l, j) => ({ l, j })).filter(({ l }) => Number.isFinite(l.x));
    const base = { itemId: it.id, titre: it.titre, type: it.categorie, statut: it.statut, repertoire: true };
    if (!placed.length) return [{ ...base, id: it.id, lieuIndex: -1, x: null, y: null, zone: it.lieux[0]?.note || '' }];
    return placed.map(({ l, j }) => ({ ...base, id: placed.length > 1 ? `${it.id}~${j + 1}` : it.id, lieuIndex: j, label: placed.length > 1 ? `${it.titre} · ${j + 1}` : it.titre, x: l.x, y: l.y, positionFictive: l.approx, zone: l.note }));
  });

  // Les lieux de la sélection VC Atlas masquent leur doublon communautaire.
  const curatedGtadb = new Set(marqueurs.map((m) => m.gtadb).filter(Boolean));
  const communityPlaces = community.lieux.filter((l) => !curatedGtadb.has(l.gtadb));
  const communityTypeIds = community.types.map((t) => t.id);
  const typeById = new Map([...repCats, ...types, ...community.types, PERSO].map((t) => [t.id, t]));
  const regionById = new Map(regions.map((r) => [r.id, r]));
  // Priorité d'affichage quand il y a trop de lieux : sélection, puis catégories utiles d'abord.
  const priority = (m) => (m.perso ? 0 : m.repertoire ? 0.5 : !m.communautaire ? 1 : 2 + communityTypeIds.indexOf(m.type));

  const initialId = query.get('lieu');
  const findStatic = (id) =>
    marqueurs.find((m) => m.id === id || (m.gtadb && `g-${m.gtadb}` === id)) || communityPlaces.find((m) => m.id === id) ||
    repPlaces.find((m) => m.id === id) || repPlaces.find((m) => m.itemId === id);
  const initial = findStatic(initialId);
  const hasFictive = fond.provisoire || marqueurs.some((m) => m.positionFictive && !m.exemple);

  const chip = (t, n) => `<label class="chip">
      <input type="checkbox" name="type" value="${esc(t.id)}"${DEFAULT_ON.has(t.id) ? ' checked' : ''}>
      <span class="chip__dot" style="--c:${esc(t.couleur)}" aria-hidden="true">${esc(t.symbole)}</span>
      ${esc(t.nom)} <span class="chip__count" ${t.id === 'perso' ? 'data-type-count="perso"' : ''}>${n ?? ''}</span>
    </label>`;
  const curatedChips = [...types, PERSO]
    .map((t) => {
      const n = t.id === 'perso' ? null : marqueurs.filter((m) => m.type === t.id).length;
      return n === 0 ? '' : chip(t, n);
    })
    .join('');
  const repCount = (id) => (rep.items || []).filter((i) => i.categorie === id).length;
  const repChips = repCats.map((c) => chip(c, repCount(c.id))).join('');
  const communityChips = community.types
    .map((t) => {
      const n = communityPlaces.filter((m) => m.type === t.id).length;
      return n ? chip(t, n) : '';
    })
    .join('');

  const html = `<div class="map-page" data-view="carte">
    <h1 class="visually-hidden">Carte interactive de Leonida</h1>
    ${fond.provisoire ? `<div class="map-page__notice" role="note">
      <strong>Fond de carte provisoire, non officiel.</strong> Les emplacements sont approximatifs (marqueurs en pointillés).
      <a href="/a-propos#carte">Pourquoi ?</a>
    </div>` : `<div class="map-page__notice map-page__notice--info" role="note">
      <strong>Carte communautaire, non officielle.</strong> Fond et ${communityPlaces.length} lieux issus de <a href="${esc(fond.source)}" rel="noopener" target="_blank">gtadb.org</a> (licence <a href="${esc(fond.licenceUrl)}" rel="noopener" target="_blank">CC BY 4.0</a>), relevés par des joueurs : positions proches mais pas toujours exactes.
      ${hasFictive ? 'Les marqueurs en pointillés sont approximatifs.' : ''} <a href="/a-propos#carte">En savoir plus</a>
    </div>`}
    <div class="map-switch" role="group" aria-label="Affichage">
      <button type="button" class="map-switch__btn" data-switch="carte" aria-pressed="true">🗺️ Carte</button>
      <button type="button" class="map-switch__btn" data-switch="liste" aria-pressed="false">☰ Liste <span class="map-switch__count" data-switch-count></span></button>
    </div>
    <div class="map-layout">
      <section class="map-side" aria-labelledby="map-side-titre">
        <h2 id="map-side-titre" class="map-side__title">Lieux et filtres</h2>
        <div data-map-progress></div>
        <form class="map-filters" data-map-filters role="search" aria-label="Filtrer les lieux de la carte">
          <div class="field">
            <label for="m-q">Rechercher un lieu</label>
            <input id="m-q" name="q" type="search" placeholder="Ex. : Jack of Hearts, marina, Ammu-Nation" autocomplete="off">
          </div>
          ${regions.length ? `<div class="field">
            <label for="m-region">Région</label>
            <select id="m-region" name="region">
              <option value="">Tout Leonida</option>
              ${regions.map((r) => `<option value="${esc(r.id)}">${esc(r.nom)}</option>`).join('')}
            </select>
          </div>` : ''}
          ${repChips ? `<fieldset class="chips chips--rep"><legend>Répertoire</legend>${repChips}</fieldset>` : ''}
          <fieldset class="chips">
            <legend>Sélection VC Atlas</legend>
            ${curatedChips}
          </fieldset>
          ${communityChips ? `<details class="map-community" open>
            <summary>Carte communautaire <span class="muted">(${communityPlaces.length} lieux)</span></summary>
            <div class="map-community__tools">
              <button type="button" class="link-btn" data-check="all">Tout cocher</button> ·
              <button type="button" class="link-btn" data-check="none">Tout décocher</button>
            </div>
            <fieldset class="chips"><legend class="visually-hidden">Catégories de la carte communautaire</legend>${communityChips}</fieldset>
          </details>` : ''}
          <div class="map-filters__row">
            <label class="switch"><input type="checkbox" name="favs"> Favoris uniquement</label>
            <label class="switch"><input type="checkbox" name="cacher"> Masquer les lieux faits</label>
            <label class="switch"><input type="checkbox" name="incertains" checked> Noms non confirmés</label>
            <label class="switch"><input type="checkbox" name="examples"> Exemples</label>
          </div>
        </form>
        <p class="results-count" data-map-count role="status" aria-live="polite"></p>
        <ul class="map-list" data-map-list role="list"></ul>
      </section>

      <div class="map-main">
        <div class="map-toolbar">
          <button type="button" class="btn btn--primary btn--small" data-add-pin aria-pressed="false">
            <span aria-hidden="true">＋</span> Ajouter un repère
          </button>
          <p class="map-toolbar__hint small" data-pin-hint hidden>Touche la carte pour placer ton repère, ou <button type="button" class="link-btn" data-pin-center>place-le au centre</button>. <button type="button" class="link-btn" data-pin-cancel>Annuler</button></p>
        </div>
        <div class="map-focus" data-map-focus hidden></div>
        <div class="map-quick" role="group" aria-label="Filtres rapides : afficher une seule catégorie">
          <button type="button" class="map-quick__btn map-quick__clear" data-quick="" aria-pressed="false" hidden>✕ Effacer</button>
          ${repCats.map((c) => `<button type="button" class="map-quick__btn map-quick__btn--rep" data-quick="${esc(c.id)}" aria-pressed="false"><span class="map-quick__dot" style="--c:${esc(c.couleur)}" aria-hidden="true">${esc(c.symbole)}</span> ${esc(c.nom)} <span class="map-quick__n">${repCount(c.id)}</span></button>`).join('')}
          <button type="button" class="map-quick__btn" data-quick="vc" aria-pressed="false"><span class="map-quick__dot" style="--c:#c0136f" aria-hidden="true">★</span> Sélection VC</button>
          ${community.types
            .map((t) => ({ t, n: communityPlaces.filter((m) => m.type === t.id).length }))
            .filter(({ n }) => n > 0)
            .map(({ t, n }) => `<button type="button" class="map-quick__btn" data-quick="${esc(t.id)}" aria-pressed="false"><span class="map-quick__dot" style="--c:${esc(t.couleur)}" aria-hidden="true">${esc(t.symbole)}</span> ${esc(t.nom)} <span class="map-quick__n">${n}</span></button>`)
            .join('')}
        </div>
        <div class="map-frame${tiled ? ' map-frame--tiles' : ''}">
          <div data-map tabindex="0" role="application" aria-roledescription="carte"
            aria-label="Carte interactive de Leonida${fond.provisoire ? ', fond provisoire non officiel' : ''}"
            aria-describedby="map-help"></div>
          <p class="map-zoom-hint" data-zoom-hint hidden></p>
          <div class="map-empty" data-map-empty>
            <div class="map-empty__card">
              <p class="map-empty__title">Que cherches-tu ?</p>
              <div class="map-empty__grid">
                ${repCats.map((c) => `<button type="button" class="map-empty__cat" data-quick="${esc(c.id)}" style="--c:${esc(c.couleur)}">
                  <span class="map-empty__icon" aria-hidden="true">${esc(c.icone || c.symbole)}</span>
                  <span class="map-empty__name">${esc(c.nom)}</span>
                  <span class="map-empty__n">${repCount(c.id)} fiches</span>
                </button>`).join('')}
              </div>
              <p class="map-empty__sub">Ou des lieux utiles :</p>
              <div class="map-empty__chips">
                ${['planque', 'armes', 'garage', 'carburant', 'repere'].map((id) => typeById.get(id)).filter(Boolean).map((t) => `<button type="button" class="map-quick__btn" data-quick="${esc(t.id)}"><span class="map-quick__dot" style="--c:${esc(t.couleur)}" aria-hidden="true">${esc(t.symbole)}</span> ${esc(t.nom)}</button>`).join('')}
                <button type="button" class="map-quick__btn" data-quick="vc"><span class="map-quick__dot" style="--c:#c0136f" aria-hidden="true">★</span> Sélection VC</button>
                <button type="button" class="map-quick__btn" data-quick="all">Tous les lieux</button>
              </div>
            </div>
          </div>
          <p class="map-measure" data-measure-info role="status" aria-live="polite" hidden></p>
          <div class="map-controls" role="group" aria-label="Contrôles de la carte">
            <button type="button" class="map-ctrl" data-zoom="in" aria-label="Zoomer">+</button>
            <button type="button" class="map-ctrl" data-zoom="out" aria-label="Dézoomer">−</button>
            <button type="button" class="map-ctrl" data-measure aria-pressed="false" aria-label="Mesurer une distance" title="Mesurer une distance">
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 17 17 3l4 4L7 21z"/><path d="m7 13 2 2M10 10l2 2M13 7l2 2"/></svg>
            </button>
            <button type="button" class="map-ctrl" data-fullscreen aria-pressed="false" aria-label="Carte en plein écran" title="Plein écran">
              <svg class="ico-enter" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg>
              <svg class="ico-exit" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5"/></svg>
            </button>
            <button type="button" class="map-ctrl" data-zoom="fit" aria-label="Recadrer la carte entière" title="Voir toute la carte">
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.2" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>
            </button>
          </div>
          ${tiled ? `<p class="map-credit">Carte : <a href="${esc(fond.source)}" rel="noopener" target="_blank">gtadb.org</a> et contributeurs · <a href="${esc(fond.licenceUrl)}" rel="noopener" target="_blank">CC BY 4.0</a> · modifiée</p>` : ''}
          <p class="map-fallback" data-map-fallback hidden>Le fond de carte n'a pas pu être chargé. Les lieux restent accessibles dans la liste.</p>
        </div>
        <p id="map-help" class="map-help small muted">Glisse pour te déplacer, molette ou pincement pour zoomer. Au clavier : focus sur la carte, flèches pour te déplacer, + et − pour zoomer, 0 pour recadrer, Tab pour parcourir les marqueurs affichés. Tes repères, favoris et lieux faits restent sur cet appareil.</p>
        <section class="map-detail" data-map-detail aria-live="polite" hidden></section>
      </div>
    </div>
  </div>`;

  function mount(root) {
    const viewport = root.querySelector('[data-map]');
    const form = root.querySelector('[data-map-filters]');
    const listEl = root.querySelector('[data-map-list]');
    const countEl = root.querySelector('[data-map-count]');
    const progressEl = root.querySelector('[data-map-progress]');
    const detail = root.querySelector('[data-map-detail]');
    const addBtn = root.querySelector('[data-add-pin]');
    const hint = root.querySelector('[data-pin-hint]');
    const zoomHint = root.querySelector('[data-zoom-hint]');
    let selected = null;
    let placing = false;
    let editing = false;
    let view = null;
    let filtered = [];
    // Arrivée depuis une recherche ou une collection : on n'affiche que cet élément.
    let focusItem = initial?.repertoire ? initial.itemId : null;
    let sheetExpanded = false;
    const isMobile = () => !window.matchMedia('(min-width: 900px)').matches;
    let listLimit = LIST_STEP;
    const markerEls = new Map();
    const page = root.querySelector(".map-page");
    /** Mobile : bascule entre la carte et la liste des lieux. */
    function setView(v) {
      page.dataset.view = v;
      root.querySelectorAll("[data-switch]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.switch === v)));
    }
    root.querySelectorAll("[data-switch]").forEach((b) => b.addEventListener("click", () => setView(b.dataset.switch)));

    const zoomIn = root.querySelector('[data-zoom="in"]');
    const zoomOut = root.querySelector('[data-zoom="out"]');
    const map = createMap(viewport, {
      width: fond.largeur,
      height: fond.hauteur,
      background: fond.src,
      tiles: tiled ? { url: tiles.url, min: tiles.min, max: tiles.max, size: tiles.size, available: tiles.disponibles } : null,
      fitBounds: tiled ? fond.cadrage : null,
      maxZoomFactor: tiled ? 2 ** tiles.max : 8, // zoom max calé sur la tuile la plus détaillée
      onZoom: ({ scale, min, max, fit }) => {
        zoomIn.disabled = scale >= max - 1e-6;
        zoomOut.disabled = scale <= min + 1e-6;
        viewport.classList.toggle('show-labels-community', scale >= fit * 9);
      },
      onView: (v) => {
        view = v;
        drawMarkers();
      }
    });
    viewport.querySelector(".map-bg")?.addEventListener('error', () => {
      root.querySelector('[data-map-fallback]').hidden = false;
    });

    // Un élément du répertoire trouvé (ou mis en favori) compte pour tous ses lieux.
    const doneOf = (m, done) => done.has(`lieu:${m.id}`) || (m.repertoire && done.has(`rep:${m.itemId}`));
    const favOf = (m) => isFavorite(`lieu:${m.id}`) || (m.repertoire && isFavorite(`rep:${m.itemId}`));

    function pinsAsPlaces() {
      return getPins().map((p) => ({
        id: p.id, titre: p.titre, type: 'perso', x: p.x, y: p.y, description: p.note, statut: null, perso: true, cree: p.cree
      }));
    }
    const allPlaces = () => [...repPlaces, ...marqueurs, ...communityPlaces, ...pinsAsPlaces()];
    const findPlace = (id) => findStatic(id) || pinsAsPlaces().find((m) => m.id === id);

    function filters() {
      const fd = new FormData(form);
      return {
        q: normalize(fd.get('q')),
        types: new Set(fd.getAll('type')),
        region: fd.get('region') || '',
        favs: fd.get('favs') === 'on',
        cacher: fd.get('cacher') === 'on',
        incertains: fd.get('incertains') === 'on',
        examples: fd.get('examples') === 'on'
      };
    }

    function computeFiltered() {
      if (focusItem) {
        filtered = allPlaces().filter((m) => m.repertoire && m.itemId === focusItem);
        return;
      }
      const f = filters();
      const done = new Set(getDone());
      filtered = allPlaces().filter(
        (m) =>
          f.types.has(m.type) &&
          (f.examples || !m.exemple) &&
          (f.incertains || !m.communautaire || m.statut === 'confirme') &&
          (!f.region || m.region === f.region || m.perso || m.repertoire) &&
          (!f.favs || favOf(m)) &&
          (!f.cacher || !doneOf(m, done)) &&
          (!f.q || normalize(`${m.titre} ${m.zone || ''}`).includes(f.q))
      );
    }

    function markerHtml(m) {
      const t = typeById.get(m.type) || { couleur: '#555', symbole: '?', singulier: m.type };
      const cls = ['map-marker', m.exemple && 'map-marker--example', m.positionFictive && 'map-marker--approx',
        m.perso && 'map-marker--perso', m.communautaire && 'map-marker--small'].filter(Boolean).join(' ');
      return `<button type="button" class="${cls}" data-marker="${esc(m.id)}"
        style="left:${Number(m.x)}px;top:${Number(m.y)}px;--c:${esc(t.couleur)}"
        aria-label="${esc(m.titre)}, ${esc(t.singulier)}${m.positionFictive ? ', position approximative' : ''}">
        <span class="map-marker__pin" aria-hidden="true">${esc(t.symbole)}</span>
        <span class="map-marker__label" aria-hidden="true">${esc(m.label || m.titre)}</span>
      </button>`;
    }

    /**
     * Regroupe les lieux communautaires proches à l'écran en bulles « +N » :
     * la carte reste lisible à tous les zooms. La sélection VC et tes repères
     * restent toujours visibles individuellement.
     */
    function clusterize(inView) {
      const k = view.scale;
      if (view.scale >= view.fit * CLUSTER_OFF_AT || inView.length <= 30) return { singles: inView, clusters: [] };
      const cells = new Map();
      const singles = [];
      for (const m of inView) {
        if (!m.communautaire || m === selected) { singles.push(m); continue; }
        const key = `${Math.floor((m.x * k) / CLUSTER_CELL)},${Math.floor((m.y * k) / CLUSTER_CELL)}`;
        const cell = cells.get(key);
        if (cell) cell.push(m); else cells.set(key, [m]);
      }
      const clusters = [];
      for (const [key, items] of cells) {
        if (items.length === 1) { singles.push(items[0]); continue; }
        const x = items.reduce((a, m) => a + m.x, 0) / items.length;
        const y = items.reduce((a, m) => a + m.y, 0) / items.length;
        // Couleur de la catégorie la plus représentée dans la bulle.
        const counts = new Map();
        for (const m of items) counts.set(m.type, (counts.get(m.type) || 0) + 1);
        const top = [...counts].sort((a, b) => b[1] - a[1])[0][0];
        clusters.push({ key, x, y, n: items.length, couleur: (typeById.get(top) || {}).couleur || '#555', mixte: counts.size > 1 });
      }
      return { singles, clusters };
    }

    const clusterEls = [];
    function drawClusters(clusters) {
      clusterEls.splice(0).forEach((el) => el.remove());
      const frag = document.createDocumentFragment();
      for (const c of clusters) {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = `map-cluster${c.mixte ? ' map-cluster--mixte' : ''}`;
        el.dataset.cluster = '';
        el.dataset.x = c.x;
        el.dataset.y = c.y;
        el.style.cssText = `left:${c.x}px;top:${c.y}px;--c:${c.couleur};--size:${Math.round(30 + Math.min(22, Math.log2(c.n) * 5))}px`;
        el.setAttribute('aria-label', `${c.n} lieux regroupés : zoomer sur cette zone`);
        el.innerHTML = `<span aria-hidden="true">${c.n}</span>`;
        clusterEls.push(el);
        frag.appendChild(el);
      }
      map.layer.prepend(frag); // sous les marqueurs individuels
    }

    /** Dessine seulement ce qui est visible : bulles de regroupement + marqueurs. */
    function drawMarkers() {
      if (!view) return;
      const mx = (view.x1 - view.x0) * 0.1, my = (view.y1 - view.y0) * 0.1;
      const inView = filtered.filter((m) => Number.isFinite(m.x) && m.x >= view.x0 - mx && m.x <= view.x1 + mx && m.y >= view.y0 - my && m.y <= view.y1 + my);
      const { singles, clusters } = clusterize(inView);
      let shown = singles;
      if (shown.length > MAX_MARKERS) shown = [...shown].sort((a, b) => priority(a) - priority(b)).slice(0, MAX_MARKERS);
      if (selected && Number.isFinite(selected.x) && !shown.includes(selected)) shown = [...shown, selected];
      drawClusters(clusters);
      const hidden = singles.length - Math.min(singles.length, MAX_MARKERS);
      zoomHint.hidden = hidden <= 0;
      zoomHint.textContent = hidden > 0 ? `${hidden} lieux de plus : zoome pour les afficher` : '';

      const wanted = new Set(shown.map((m) => m.id));
      for (const [id, el] of markerEls) {
        if (!wanted.has(id) && !el.contains(document.activeElement)) {
          el.remove();
          markerEls.delete(id);
        }
      }
      const frag = document.createDocumentFragment();
      const tmp = document.createElement('div');
      for (const m of shown) {
        if (markerEls.has(m.id)) continue;
        tmp.innerHTML = markerHtml(m);
        const el = tmp.firstElementChild;
        markerEls.set(m.id, el);
        frag.appendChild(el);
      }
      map.layer.appendChild(frag);
      decorateMarkers();
    }

    function decorateMarkers() {
      const done = new Set(getDone());
      for (const [id, el] of markerEls) {
        const m = repById.has(id.split('~')[0]) ? { id, repertoire: true, itemId: id.split('~')[0] } : { id };
        el.classList.toggle('is-fav', favOf(m));
        el.classList.toggle('is-done', doneOf(m, done));
        el.classList.toggle('is-selected', selected?.id === id);
      }
    }

    function redrawAllMarkers() {
      markerEls.forEach((el) => el.remove());
      markerEls.clear();
      drawMarkers();
    }

    function renderList() {
      const done = new Set(getDone());
      const sorted = [...filtered].sort((a, b) => priority(a) - priority(b) || a.titre.localeCompare(b.titre, 'fr'));
      const slice = sorted.slice(0, listLimit);
      countEl.textContent = `${filtered.length} lieu${filtered.length > 1 ? 'x' : ''} trouvé${filtered.length > 1 ? 's' : ''}`;
      const sc = root.querySelector("[data-switch-count]");
      if (sc) sc.textContent = `(${filtered.length})`;
      listEl.innerHTML = filtered.length
        ? slice
            .map((m) => {
              const t = typeById.get(m.type);
              const region = regionById.get(m.region);
              const isDoneM = doneOf(m, done);
              const where = m.communautaire || m.repertoire ? m.zone : region?.nom;
              return `<li><button type="button" class="map-list__item${selected?.id === m.id ? ' is-active' : ''}${isDoneM ? ' is-done' : ''}" data-select="${esc(m.id)}" aria-current="${selected?.id === m.id}">
                <span class="chip__dot" style="--c:${esc(t?.couleur || '#555')}" aria-hidden="true">${esc(t?.symbole || '?')}</span>
                <span class="map-list__text"><span class="map-list__name">${esc(m.titre)}${isFavorite(`lieu:${m.id}`) ? ' <span title="Favori">★</span><span class="visually-hidden">, favori</span>' : ''}${isDoneM ? ' <span class="map-list__done" aria-hidden="true">✓</span><span class="visually-hidden">, fait</span>' : ''}</span>
                <span class="map-list__type">${esc(t?.singulier || m.type)}${where ? ` · ${esc(where)}` : ''}${m.exemple ? ' · exemple' : ''}</span></span>
              </button></li>`;
            })
            .join('') +
          (sorted.length > listLimit
            ? `<li class="map-list__more"><button type="button" class="btn btn--ghost btn--small" data-more>Afficher ${Math.min(LIST_STEP, sorted.length - listLimit)} lieux de plus (${sorted.length - listLimit} restants)</button></li>`
            : '')
        : `<li class="map-list__empty"><p><strong>Aucun lieu ne correspond.</strong></p><p class="small">Modifie la recherche ou réactive des catégories.</p><button type="button" class="btn btn--ghost btn--small" data-reset>Réinitialiser les filtres</button></li>`;
    }

    function renderProgress() {
      const done = new Set(getDone());
      const real = [...marqueurs.filter((m) => !m.exemple), ...communityPlaces];
      progressEl.innerHTML = progressBar(real.filter((m) => done.has(`lieu:${m.id}`)).length, real.length, 'Lieux visités');
      const persoCount = root.querySelector('[data-type-count="perso"]');
      if (persoCount) persoCount.textContent = String(getPins().length);
    }

    // --- Filtres rapides (rangée au-dessus de la carte) ---------------------
    const typeInputs = () => [...form.querySelectorAll('input[name="type"]')];
    const curatedIds = new Set(types.map((t) => t.id));
    function quickApply(v) {
      focusItem = null;
      for (const i of typeInputs()) {
        i.checked = i.value === 'perso' || (v === 'all' ? !ALL_EXCEPT.has(i.value) && !repCats.some((c) => c.id === i.value) : v === 'vc' ? curatedIds.has(i.value) : i.value === v);
      }
      update();
    }
    function syncQuick() {
      const on = typeInputs().filter((i) => i.checked && i.value !== 'perso').map((i) => i.value);
      let active = null;
      if (!on.length) active = null;
      else if (on.length && on.every((id) => curatedIds.has(id)) && on.length === curatedIds.size) active = 'vc';
      else if (on.length === 1 && !curatedIds.has(on[0])) active = on[0];
      root.querySelectorAll('.map-quick [data-quick]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.quick === active)));
      const clear = root.querySelector('.map-quick__clear');
      if (clear) clear.hidden = !on.length;
      root.querySelector('[data-map-empty]').hidden = on.length > 0 || Boolean(selected);
    }
    root.querySelector('[data-map-focus]').addEventListener('click', (e) => {
      if (!e.target.closest('[data-focus-off]')) return;
      focusItem = null;
      update({ resetList: false });
    });
    root.querySelector("[data-map-empty]").addEventListener('click', (e) => {
      const b = e.target.closest('[data-quick]');
      if (b) quickApply(b.dataset.quick);
    });
    root.querySelector('.map-quick')?.addEventListener('click', (e) => {
      const b = e.target.closest('[data-quick]');
      if (!b) return;
      // Re-cliquer un filtre actif efface la sélection.
      quickApply(b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.quick);
    });

    function syncFocus() {
      const box = root.querySelector('[data-map-focus]');
      const it = focusItem && repById.get(focusItem);
      box.hidden = !it;
      root.querySelector('.map-quick')?.toggleAttribute('hidden', Boolean(it));
      if (it) box.innerHTML = `<span>Affiché seul : <strong>${esc(it.titre)}</strong></span><button type="button" class="btn btn--ghost btn--small" data-focus-off>Tout afficher</button>`;
    }
    function update({ resetList = true } = {}) {
      if (resetList) listLimit = LIST_STEP;
      computeFiltered();
      syncFocus();
      syncQuick();
      redrawAllMarkers();
      renderList();
      renderProgress();
    }

    function setUrl(m) {
      history.replaceState(null, '', m && !m.perso ? `/carte?lieu=${encodeURIComponent(m.id)}` : '/carte');
      document.title = m ? `${m.titre} · Carte · VC Atlas` : 'Carte interactive · VC Atlas';
    }

    function closeDetail({ refocus = true } = {}) {
      const id = selected?.id;
      selected = null;
      editing = false;
      detail.hidden = true;
      detail.innerHTML = '';
      setUrl(null);
      decorateMarkers();
      syncQuick();
      renderList();
      if (refocus && id) markerEls.get(id)?.focus({ preventScroll: true });
    }

    /** Les 5 lieux affichés les plus proches (moins de 3 km). */
    function nearbyHtml(m) {
      const near = filtered
        .filter((o) => o.id !== m.id)
        .map((o) => ({ o, d: Math.hypot(o.x - m.x, o.y - m.y) }))
        .filter(({ d }) => d * METRES_PAR_UNITE <= 3000)
        .sort((a, b) => a.d - b.d)
        .slice(0, 5);
      if (!near.length) return '';
      return `<div class="nearby"><h3 class="nearby__title">À proximité</h3><ul role="list">${near.map(({ o, d }) => {
        const t = typeById.get(o.type) || { couleur: '#555', symbole: '?' };
        return `<li><button type="button" class="nearby__item" data-select="${esc(o.id)}"><span class="chip__dot" style="--c:${esc(t.couleur)}" aria-hidden="true">${esc(t.symbole)}</span><span class="nearby__name">${esc(o.titre)}</span><span class="nearby__d">${fmtDist(d)}</span></button></li>`;
      }).join('')}</ul></div>`;
    }

    /** Fiche détaillée d'un élément du répertoire : photo, infos, sécurité, méthode, emplacements. */
    function repDetailHtml(m) {
      const it = repById.get(m.itemId);
      const cat = typeById.get(it.categorie) || {};
      const here = it.lieux[m.lieuIndex];
      const photoLieu = (here?.photo && here) || it.lieux.find((l) => l.photo);
      const others = repPlaces.filter((p) => p.itemId === it.id);
      const stepsDone = readSteps(it.id);
      const howTitle = it.categorie === 'animaux' ? "Comment l'observer" : it.categorie === 'quetes' ? 'Déroulé' : "Comment l'obtenir";
      const howto = it.methode?.length || it.conseils?.length ? `<section class="howto" aria-label="${howTitle}">
          <h3 class="howto__title">${howTitle}${it.methode?.length ? ` <span>${it.methode.length} étape${it.methode.length > 1 ? 's' : ''}</span>` : ''}</h3>
          ${it.methode?.length ? `<ol class="howto__steps">${it.methode.map((txt, i) => `<li class="howto__step${stepsDone.includes(i) ? ' is-done' : ''}">
              <button type="button" class="howto__check" data-step="${i}" aria-pressed="${stepsDone.includes(i)}"><span class="howto__num" aria-hidden="true">${i + 1}</span><span class="visually-hidden">Étape ${i + 1} faite</span></button>
              <p class="howto__text">${esc(txt)}</p></li>`).join('')}</ol>
            <p class="howto__hint">Touche un numéro pour cocher l'étape faite.</p>` : ''}
          ${it.conseils?.length ? `<div class="howto__tips">${it.conseils.map((txt) => `<p class="howto__tip"><strong>Astuce</strong> ${esc(txt)}</p>`).join('')}</div>` : ''}
        </section>` : '';
      return `<div class="map-detail__inner rep" style="${themeOf(it)}">
        <div class="map-detail__head">
          <p class="map-detail__type"><span class="chip__dot" style="--c:${esc(cat.couleur || '#555')}" aria-hidden="true">${esc(cat.symbole || '?')}</span> ${esc(cat.singulier || '')}</p>
          <button type="button" class="icon-btn" data-close aria-label="Fermer la fiche">✕</button>
        </div>
        <h2 class="map-detail__title" tabindex="-1">${esc(it.titre)}</h2>
        ${it.sousTitre ? `<p class="rep__sub">${esc(it.sousTitre)}</p>` : ''}
        ${here ? `<p class="rep__here">📍 ${esc(here.note)}${here.approx ? ' <span class="muted">(position approximative)</span>' : ''}</p>` : '<p class="rep__here">📍 Pas d’emplacement précis sur la carte : tout est dans la fiche ci-dessous.</p>'}
        <div class="rep__primary">${foundControl(it.id, it.titre)}${favButton(`rep:${it.id}`, it.titre, { compact: true })}</div>
        <button type="button" class="rep__expand" data-expand aria-expanded="false"><span>Voir la fiche</span><svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><path d="m6 15 6-6 6 6"/></svg></button>
        <div class="rep__more">
          ${it.photo
            ? `<figure class="rep__photo"><img src="${esc(it.photo.src)}" alt="${esc(it.titre)} en jeu" loading="lazy" decoding="async"><figcaption>Photo : ${it.photo.url ? `<a href="${esc(it.photo.url)}" rel="noopener" target="_blank">${esc(it.photo.credit)}</a>` : esc(it.photo.credit)}</figcaption></figure>`
            : photoLieu
            ? `<figure class="rep__photo"><img src="${esc(photoLieu.photo)}" alt="Vue en jeu du lieu : ${esc(photoLieu.lieuGtadb || '')}" loading="lazy" decoding="async"><figcaption>Lieu : ${esc((photoLieu.lieuGtadb || '').split(',')[0])} · photo gtadb.org, CC BY 4.0</figcaption></figure>`
            : `<div class="rep__nophoto rep__sketch" style="${themeOf(it)}">${illustration(it)}<small>Croquis VC Atlas · aucune capture pour l’instant</small></div>`}
          <p class="rep__badges">${it.rarete ? `<span class="rep__rarete" style="--c:${esc(cat.couleur || '#555')}">${esc(it.rarete)}</span> ` : ''}${statusBadge(it.statut)} ${spoilerBadge(it.spoiler)}</p>
          ${it.infos?.length ? `<dl class="rep__infos">${it.infos.map((i) => `<div><dt>${esc(i.label)}</dt><dd>${esc(i.valeur)}</dd></div>`).join('')}</dl>` : ''}
          ${it.securite ? `<p class="rep__secu"><strong>Sécurité :</strong> ${esc(it.securite)}</p>` : ''}
          ${spoilerWrap(it.spoiler, howto)}
          ${others.length > 1 ? `<h3 class="rep__h">Où le trouver (${others.length})</h3><ul class="rep__where" role="list">${others.map((p) => `<li><button type="button" class="nearby__item${p.id === m.id ? ' is-current' : ''}" data-select="${esc(p.id)}"${p.id === m.id ? ' aria-current="true"' : ''}><span class="chip__dot" style="--c:${esc(cat.couleur || '#555')}" aria-hidden="true">${esc(cat.symbole || '')}</span><span class="nearby__name">${esc(p.zone || p.titre)}</span></button></li>`).join('')}</ul>` : ''}
          <div class="map-detail__actions map-detail__actions--secondary">
            <button type="button" class="btn btn--ghost btn--small" data-share>Copier le lien</button>
          </div>
          <p class="small muted" data-share-status role="status" aria-live="polite"></p>
          ${it.verifieLe || it.sources?.length ? `<details class="rep__sources"><summary>Vérifié le ${it.verifieLe ? formatDate(it.verifieLe) : '—'}</summary>${(it.sources || []).map((src) => `<a href="${esc(src.url)}" rel="noopener" target="_blank">${esc(src.titre)}<span class="visually-hidden"> (nouvel onglet)</span></a>`).join(' · ')}</details>` : ''}
        </div>
      </div>`;
    }

    function renderDetail({ focus = false } = {}) {
      const m = selected;
      if (!m) return;
      if (m.repertoire) {
        detail.hidden = false;
        detail.innerHTML = repDetailHtml(m);
        detail.classList.toggle('is-peek', isMobile() && !sheetExpanded);
        detail.querySelector('[data-expand]')?.setAttribute('aria-expanded', String(sheetExpanded));
        if (focus) detail.querySelector('.map-detail__title').focus({ preventScroll: false });
        return;
      }
      detail.classList.remove('is-peek');
      const t = typeById.get(m.type);
      const region = regionById.get(m.region);
      const fiche = m.fiche ? byRef.get(m.fiche) : null;
      detail.hidden = false;

      if (m.perso && editing) {
        detail.innerHTML = `<div class="map-detail__inner">
          <h2 class="map-detail__title" tabindex="-1">Modifier le repère</h2>
          <form class="pin-form" data-pin-form>
            <div class="field"><label for="pin-titre">Nom</label><input id="pin-titre" name="titre" maxlength="80" required value="${esc(m.titre)}"></div>
            <div class="field"><label for="pin-note">Note (facultatif)</label><textarea id="pin-note" name="note" maxlength="500" rows="3">${esc(m.description || '')}</textarea></div>
            <div class="field"><label for="pin-photo">Capture d'écran (facultatif)</label><input id="pin-photo" name="photo" type="file" accept="image/*">
              <p class="small muted">Elle reste sur cet appareil, comme tes repères.</p>
              <label class="check small"><input type="checkbox" name="sansPhoto"> Retirer la photo actuelle</label></div>
            <div class="map-detail__actions">
              <button type="submit" class="btn btn--primary btn--small">Enregistrer</button>
              <button type="button" class="btn btn--ghost btn--small" data-edit-cancel>Annuler</button>
            </div>
          </form>
        </div>`;
        detail.querySelector('#pin-titre').focus();
        detail.querySelector('#pin-titre').select();
        return;
      }

      const where = m.communautaire ? m.zone : region?.nom;
      detail.innerHTML = `<div class="map-detail__inner">
        <div class="map-detail__head">
          <p class="map-detail__type"><span class="chip__dot" style="--c:${esc(t?.couleur || '#555')}" aria-hidden="true">${esc(t?.symbole || '?')}</span> ${esc(t?.singulier || m.type)}</p>
          <button type="button" class="icon-btn" data-close aria-label="Fermer la fiche du lieu">✕</button>
        </div>
        <h2 class="map-detail__title" tabindex="-1">${esc(m.titre)}</h2>
        ${where ? `<p class="small muted">${esc(where)}</p>` : ''}
        ${m.perso
          ? `<p class="small muted">Repère personnel${m.cree ? ` créé le ${esc(m.cree.split('-').reverse().join('/'))}` : ''}, visible uniquement sur cet appareil.</p>`
          : `<p>${statusBadge(m.statut)}${exampleBadge(m.exemple)}${m.communautaire ? ' <span class="status status--exemple" title="Relevé par la communauté gtadb.org">Communauté</span>' : ''}</p>`}
        ${m.perso ? '<figure class="rep__photo pin-photo" data-pin-photo hidden></figure>' : ''}
        ${m.description ? `<p class="map-detail__desc">${esc(m.description)}</p>` : ''}
        ${m.communautaire ? `<p class="small">${m.statut === 'confirme' ? 'Nom relevé en jeu ou dans les médias officiels' : 'Nom non confirmé (provisoire ou surnom de la communauté)'} — source : <a href="https://map.gtadb.org" rel="noopener" target="_blank">gtadb.org<span class="visually-hidden"> (nouvel onglet)</span></a>, CC BY 4.0.</p>` : ''}
        ${m.positionFictive ? '<p class="small notice notice--warn notice--tight">Position approximative : l\'emplacement exact reste à relever.</p>' : ''}
        ${m.sources?.length ? `<p class="small">Sources : ${m.sources.map((s) => `<a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.nom)}<span class="visually-hidden"> (nouvel onglet)</span></a>`).join(', ')}</p>` : ''}
        <div class="map-detail__actions">
          ${doneButton(`lieu:${m.id}`, m.titre)}
          ${favButton(`lieu:${m.id}`, m.titre)}
        </div>
        <div class="map-detail__actions map-detail__actions--secondary">
          ${fiche ? `<a class="btn btn--primary btn--small" href="${entryUrl(fiche.ref)}">Voir la fiche</a>` : ''}
          ${m.perso
            ? '<button type="button" class="btn btn--ghost btn--small" data-edit>Modifier</button><button type="button" class="btn btn--danger btn--small" data-delete>Supprimer</button>'
            : '<button type="button" class="btn btn--ghost btn--small" data-share>Copier le lien</button>'}
        </div>
        <p class="small muted" data-share-status role="status" aria-live="polite"></p>
        ${nearbyHtml(m)}
      </div>`;
      if (m.perso) showPinPhoto(m.id);
      if (focus) detail.querySelector('.map-detail__title').focus({ preventScroll: false });
    }

    let photoUrl = null;
    async function showPinPhoto(id) {
      const blob = await getPinPhoto(id);
      const fig = detail.querySelector('[data-pin-photo]');
      if (!blob || !fig || selected?.id !== id) return;
      if (photoUrl) URL.revokeObjectURL(photoUrl);
      photoUrl = URL.createObjectURL(blob);
      fig.innerHTML = `<img src="${photoUrl}" alt="Capture associée au repère ${esc(selected.titre)}"><figcaption>Ta capture · visible uniquement sur cet appareil</figcaption>`;
      fig.hidden = false;
    }

    function select(id, { fly = true, focus = true } = {}) {
      const m = findPlace(id);
      if (!m) return;
      const overlay = window.matchMedia('(min-width: 900px)').matches;
      if (focusItem && m.itemId !== focusItem) { focusItem = null; computeFiltered(); syncFocus(); redrawAllMarkers(); }
      selected = m;
      sheetExpanded = false;
      root.querySelector("[data-map-empty]").hidden = true;
      editing = false;
      if (fly && Number.isFinite(m.x)) map.centerOn(m.x, m.y, { zoom: m.communautaire ? 12 : m.repertoire ? 7 : 4, offsetX: overlay ? 170 : 0, offsetY: overlay ? 0 : -viewport.clientHeight * 0.25 });
      setUrl(m);
      renderDetail({ focus });
      drawMarkers();
      renderList();
    }

    // --- Plein écran ---------------------------------------------------------
    const frame = root.querySelector('.map-frame');
    const fsBtn = root.querySelector('[data-fullscreen]');
    function setFullscreen(on) {
      frame.classList.toggle('is-fullscreen', on);
      document.body.classList.toggle('map-fullscreen', on);
      fsBtn.setAttribute('aria-pressed', String(on));
      fsBtn.setAttribute('aria-label', on ? 'Quitter le plein écran' : 'Carte en plein écran');
      viewport.focus({ preventScroll: true });
    }
    fsBtn.addEventListener('click', () => setFullscreen(!frame.classList.contains('is-fullscreen')));
    const onKeyFs = (e) => {
      if (e.key !== 'Escape') return;
      if (measuring) { setMeasuring(false); e.preventDefault(); }
      else if (frame.classList.contains('is-fullscreen') && !selected) { setFullscreen(false); e.preventDefault(); }
    };
    document.addEventListener('keydown', onKeyFs);

    // --- Mesure de distance -------------------------------------------------
    const measureBtn = root.querySelector('[data-measure]');
    const measureInfo = root.querySelector('[data-measure-info]');
    const NS = 'http://www.w3.org/2000/svg';
    const measureSvg = document.createElementNS(NS, 'svg');
    measureSvg.setAttribute('class', 'map-measure-layer');
    measureSvg.setAttribute('viewBox', `0 0 ${fond.largeur} ${fond.hauteur}`);
    measureSvg.setAttribute('width', fond.largeur);
    measureSvg.setAttribute('height', fond.hauteur);
    measureSvg.setAttribute('aria-hidden', 'true');
    map.layer.appendChild(measureSvg);
    let measuring = false;
    let points = [];
    const STOP = ' <button type="button" class="link-btn" data-measure-stop>Terminer</button>';
    function drawMeasure() {
      measureSvg.innerHTML = '';
      map.layer.querySelectorAll('.map-measure-pt').forEach((el) => el.remove());
      if (points.length === 2) {
        const [a, b] = points;
        const line = document.createElementNS(NS, 'line');
        Object.entries({ x1: a.x, y1: a.y, x2: b.x, y2: b.y }).forEach(([k, v]) => line.setAttribute(k, v));
        line.setAttribute('vector-effect', 'non-scaling-stroke');
        measureSvg.appendChild(line);
      }
      points.forEach((p, i) => {
        const el = document.createElement('span');
        el.className = 'map-measure-pt';
        el.style.cssText = `left:${p.x}px;top:${p.y}px`;
        el.textContent = i === 0 ? 'A' : 'B';
        map.layer.appendChild(el);
      });
      measureInfo.hidden = !measuring;
      if (!points.length) measureInfo.innerHTML = 'Touche le point de départ sur la carte.' + STOP;
      else if (points.length === 1) measureInfo.innerHTML = "Touche le point d'arrivée." + STOP;
      else measureInfo.innerHTML = `Distance à vol d'oiseau : <strong>${fmtDist(Math.hypot(points[1].x - points[0].x, points[1].y - points[0].y))}</strong> · touche pour recommencer.` + STOP;
    }
    function setMeasuring(on) {
      measuring = on;
      if (on && placing) setPlacing(false);
      points = [];
      measureBtn.setAttribute('aria-pressed', String(on));
      viewport.classList.toggle('is-placing', on || placing);
      drawMeasure();
    }
    measureBtn.addEventListener('click', () => setMeasuring(!measuring));
    measureInfo.addEventListener('click', (e) => { if (e.target.closest('[data-measure-stop]')) setMeasuring(false); });
    viewport.addEventListener('click', (e) => {
      if (!measuring) return;
      e.stopPropagation();
      const p = map.toWorld(e.clientX, e.clientY);
      points = points.length >= 2 ? [p] : [...points, p];
      drawMeasure();
    }, true);

    // --- Ajout de repères ---------------------------------------------------
    function setPlacing(on) {
      if (on && measuring) setMeasuring(false);
      placing = on;
      addBtn.setAttribute('aria-pressed', String(on));
      hint.hidden = !on;
      viewport.classList.toggle('is-placing', on);
      if (on) hint.querySelector('[data-pin-center]').focus();
    }
    function createPinAt(x, y) {
      const pin = addPin({
        x: Math.min(fond.largeur, Math.max(0, x)),
        y: Math.min(fond.hauteur, Math.max(0, y)),
        titre: `Mon repère ${getPins().length + 1}`
      });
      setPlacing(false);
      const box = form.querySelector('input[name="type"][value="perso"]');
      if (box && !box.checked) box.checked = true;
      update({ resetList: false });
      selected = findPlace(pin.id);
      editing = true;
      drawMarkers();
      renderDetail();
    }
    addBtn.addEventListener('click', () => setPlacing(!placing));
    hint.addEventListener('click', (e) => {
      if (e.target.closest('[data-pin-cancel]')) {
        setPlacing(false);
        addBtn.focus();
      }
      if (e.target.closest('[data-pin-center]')) {
        const c = map.center();
        createPinAt(c.x, c.y);
      }
    });
    viewport.addEventListener('click', (e) => {
      if (!placing || e.target.closest('[data-marker]')) return;
      const p = map.toWorld(e.clientX, e.clientY);
      createPinAt(p.x, p.y);
    });

    // --- Interactions -------------------------------------------------------
    map.layer.addEventListener('click', (e) => {
      if (placing) return;
      const cl = e.target.closest('[data-cluster]');
      if (cl && view) {
        map.centerOn(Number(cl.dataset.x), Number(cl.dataset.y), { zoom: (view.scale * 2.5) / view.fit });
        return;
      }
      const btn = e.target.closest('[data-marker]');
      if (btn) select(btn.dataset.marker, { fly: false, focus: true });
    });
    map.layer.addEventListener('focusin', (e) => {
      const btn = e.target.closest('[data-marker]');
      if (!btn) return;
      const m = findPlace(btn.dataset.marker);
      if (m && !map.isVisible(m.x, m.y)) map.centerOn(m.x, m.y);
    });
    listEl.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-select]');
      if (btn) {
        select(btn.dataset.select);
        setView('carte');
      }
      if (e.target.closest('[data-more]')) {
        listLimit += LIST_STEP;
        renderList();
        listEl.querySelectorAll('[data-select]')[listLimit - LIST_STEP]?.focus();
      }
      if (e.target.closest('[data-reset]')) {
        form.reset();
        update();
      }
    });
    detail.addEventListener('click', async (e) => {
      if (e.target.closest('[data-close]')) return closeDetail();
      const ex = e.target.closest('[data-expand]');
      if (ex) {
        sheetExpanded = !sheetExpanded;
        detail.classList.toggle('is-peek', isMobile() && !sheetExpanded);
        ex.setAttribute('aria-expanded', String(sheetExpanded));
        ex.querySelector('span').textContent = sheetExpanded ? 'Réduire' : 'Voir la fiche';
        if (sheetExpanded) detail.scrollTop = 0;
        return;
      }
      const step = e.target.closest('[data-step]');
      if (step && selected?.repertoire) {
        const i = Number(step.dataset.step);
        const list = readSteps(selected.itemId);
        const on = !list.includes(i);
        writeSteps(selected.itemId, on ? [...list, i] : list.filter((x) => x !== i));
        step.setAttribute('aria-pressed', String(on));
        step.closest('.howto__step').classList.toggle('is-done', on);
        return;
      }
      const near = e.target.closest('[data-select]');
      if (near) return select(near.dataset.select);
      if (e.target.closest('[data-edit]')) {
        editing = true;
        return renderDetail();
      }
      if (e.target.closest('[data-edit-cancel]')) {
        editing = false;
        return renderDetail({ focus: true });
      }
      if (e.target.closest('[data-delete]') && selected?.perso) {
        if (!confirm(`Supprimer le repère « ${selected.titre} » ?`)) return;
        removePin(selected.id);
        closeDetail({ refocus: false });
        update({ resetList: false });
        addBtn.focus();
        return;
      }
      if (e.target.closest('[data-share]') && selected) {
        const url = `${location.origin}/carte?lieu=${encodeURIComponent(selected.id)}`;
        const status = detail.querySelector('[data-share-status]');
        try {
          await navigator.clipboard.writeText(url);
          status.textContent = 'Lien copié dans le presse-papiers.';
        } catch {
          status.textContent = `Lien : ${url}`;
        }
      }
    });
    detail.addEventListener('submit', async (e) => {
      const f = e.target.closest('[data-pin-form]');
      if (!f || !selected) return;
      e.preventDefault();
      const fd = new FormData(f);
      const file = fd.get('photo');
      try {
        if (fd.get('sansPhoto')) await deletePinPhoto(selected.id);
        else if (file && file.size) await setPinPhoto(selected.id, await shrinkImage(file));
      } catch {
        alert('La photo n\'a pas pu être enregistrée sur cet appareil.');
      }
      updatePin(selected.id, { titre: String(fd.get('titre')).trim(), note: String(fd.get('note')).trim() });
      editing = false;
      selected = findPlace(selected.id);
      update({ resetList: false });
      renderDetail({ focus: true });
    });
    root.querySelectorAll('[data-zoom]').forEach((b) =>
      b.addEventListener('click', () => {
        const z = b.dataset.zoom;
        if (z === 'in') map.zoomBy(1.6);
        else if (z === 'out') map.zoomBy(1 / 1.6);
        else map.fit({ animated: true });
      })
    );
    root.querySelectorAll('[data-check]').forEach((b) =>
      b.addEventListener('click', () => {
        const on = b.dataset.check === 'all';
        root.querySelectorAll('.map-community input[name="type"]').forEach((i) => (i.checked = on));
        update();
      })
    );
    form.addEventListener('submit', (e) => e.preventDefault());
    form.addEventListener('input', debounce(() => { focusItem = null; update(); }, 150));
    form.addEventListener('change', (e) => {
      if (e.target.name === 'q') return;
      focusItem = null;
      update();
      if (e.target.name === 'region') {
        const r = regionById.get(e.target.value);
        if (r && Number.isFinite(r.x)) map.centerOn(r.x, r.y, { zoom: 3 });
        else map.fit({ animated: true });
      }
    });

    const onKey = (e) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if (placing) {
        setPlacing(false);
        addBtn.focus();
      } else if (selected && !editing) closeDetail();
    };
    document.addEventListener('keydown', onKey);
    const onData = () => {
      computeFiltered();
      drawMarkers();
      renderList();
      renderProgress();
      refreshFavButtons(detail);
    };
    document.addEventListener('donnees:change', onData);

    if (initial && !typeInputs().some((i) => i.checked && i.value === initial.type)) {
      const box = typeInputs().find((i) => i.value === initial.type);
      if (box) box.checked = true;
    }
    const typeParam = query.get('type');
    if (typeParam && root.querySelector(`[data-quick="${CSS.escape(typeParam)}"]`)) {
      for (const i of typeInputs()) i.checked = i.value === typeParam || i.value === 'perso';
    }
    const regionParam = query.get('region');
    if (regionParam && regionById.has(regionParam) && form.region) form.region.value = regionParam;
    // Retour sur la carte sans lien précis : on reprend filtres et position de la session.
    const saved = !initial && !typeParam && !regionParam ? readView() : null;
    if (saved?.types) for (const i of typeInputs()) i.checked = saved.types.includes(i.value);
    update();
    const r0 = regionById.get(regionParam);
    if (initial) requestAnimationFrame(() => {
      if (isMobile()) {
        const head = document.querySelector('.site-header');
        const anchor = focusItem ? root.querySelector('[data-map-focus]') : frame;
        // On garde la place de la barre collante Carte / Liste, sinon elle masque le bandeau.
        const sw = root.querySelector('.map-switch');
        const top = anchor.getBoundingClientRect().top + window.scrollY - (head ? head.offsetHeight : 0) - (sw ? sw.offsetHeight + 10 : 0) - 6;
        window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
      }
      select(initial.id, { focus: false });
      // Fiche sans position (codes, regroupements…) : on ouvre directement le détail.
      if (!Number.isFinite(initial.x)) root.querySelector('[data-expand]')?.click();
    });
    else if (r0 && Number.isFinite(r0.x)) requestAnimationFrame(() => map.centerOn(r0.x, r0.y, { zoom: 3, animated: false }));
    else if (saved && Number.isFinite(saved.x)) requestAnimationFrame(() => map.setView(saved.x, saved.y, saved.s));

    return () => {
      const c = map.center();
      saveView({ x: c.x, y: c.y, s: map.scale, types: typeInputs().filter((i) => i.checked).map((i) => i.value) });
      if (photoUrl) URL.revokeObjectURL(photoUrl);
      map.destroy();
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('keydown', onKeyFs);
      document.body.classList.remove('map-fullscreen');
      document.removeEventListener('donnees:change', onData);
    };
  }

  return {
    title: initial ? `${initial.titre} · Carte` : 'Carte interactive',
    description: `Carte interactive de Leonida (GTA 6) : ${communityPlaces.length + marqueurs.length} lieux, filtres par région et catégorie, progression, favoris et repères personnels.`,
    html,
    mount
  };
}
