// Petites briques d'interface partagées (HTML sous forme de chaînes échappées).
import { isFavorite, isDone, isFound } from './store.js';

/** Catégories dont on peut suivre la progression. */
export const TRACKED = ['activites', 'missions'];

/** Bouton « Marquer comme fait » (progression locale). */
export function doneButton(key, nom, { compact = false, on: labelOn = 'Fait', off: labelOff = 'Marquer comme fait' } = {}) {
  const on = isDone(key);
  return `<button type="button" class="done-btn${compact ? ' done-btn--compact' : ''}" data-done="${esc(key)}" data-done-name="${esc(nom)}" data-label-on="${esc(labelOn)}" data-label-off="${esc(labelOff)}" aria-pressed="${on}">
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.6 2.6L16.5 9"/></svg>
    <span class="${compact ? 'visually-hidden' : 'done-btn__label'}">${on ? esc(labelOn) : esc(labelOff)}</span>
  </button>`;
}

/**
 * Statut d'un élément du répertoire. Grand format : deux choix explicites « Trouvé » / « Pas trouvé ».
 * Format compact : un seul bouton qui bascule, toujours aligné sur l'état réel.
 */
export function foundControl(itemId, nom, { compact = false } = {}) {
  const on = isFound(itemId);
  if (compact) {
    return `<button type="button" class="done-btn done-btn--compact" data-found-toggle="${esc(itemId)}" data-found-name="${esc(nom)}" aria-pressed="${on}">
      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.6 2.6L16.5 9"/></svg>
      <span class="visually-hidden">${on ? 'Trouvé' : 'Marquer comme trouvé'} : ${esc(nom)}</span></button>`;
  }
  return `<div class="found-seg" role="group" aria-label="As-tu trouvé ${esc(nom)} ?">
    <button type="button" class="found-seg__btn found-seg__btn--yes" data-found="${esc(itemId)}" data-found-val="1" data-found-name="${esc(nom)}" aria-pressed="${on}">✓ Trouvé</button>
    <button type="button" class="found-seg__btn found-seg__btn--no" data-found="${esc(itemId)}" data-found-val="0" data-found-name="${esc(nom)}" aria-pressed="${!on}">Pas trouvé</button>
  </div>`;
}

/** Barre de progression accessible. */
export function progressBar(done, total, label) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return `<div class="progress">
    <div class="progress__head"><span>${esc(label)}</span><span class="progress__num">${done} / ${total}</span></div>
    <div class="progress__track" role="progressbar" aria-label="${esc(label)}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${done}" aria-valuetext="${done} sur ${total}, ${pct} %"><span style="width:${pct}%"></span></div>
  </div>`;
}

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const normalize = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[’']/g, "'")
    .toLowerCase()
    .trim();

// Niveaux de fiabilité (cahier de conception : vérifié / signalement / théorie).
export const STATUTS = {
  'confirme': { label: 'Vérifié', aide: 'Information vérifiée : source officielle ou guide publié après la sortie, cité dans la fiche.' },
  'a-verifier': { label: 'À confirmer', aide: 'Signalement non recoupé, ou information susceptible d\'avoir évolué.' },
  'a-completer': { label: 'À compléter', aide: 'Fiche partielle, contenu à enrichir.' },
  'theorie': { label: 'Théorie', aide: 'Hypothèse de joueurs, non prouvée.' }
};

// --- Spoilers ------------------------------------------------------------------
export const SPOILERS = {
  aucun: { label: 'Sans spoiler', rang: 0 },
  leger: { label: 'Spoiler léger', rang: 1 },
  complet: { label: 'Spoiler complet', rang: 2 }
};
const SPOILER_KEY = 'vcc:spoilers';
/** Niveau maximal affiché sans clic : « aucun », « leger » (défaut) ou « complet ». */
export function getSpoilerPref() {
  try {
    const v = localStorage.getItem(SPOILER_KEY);
    return SPOILERS[v] ? v : 'leger';
  } catch {
    return 'leger';
  }
}
export function setSpoilerPref(v) {
  try { localStorage.setItem(SPOILER_KEY, SPOILERS[v] ? v : 'leger'); } catch { /* navigation privée */ }
}
/** Le contenu de ce niveau doit-il être masqué derrière un clic ? */
export const spoilerHidden = (level) => (SPOILERS[level]?.rang || 0) > SPOILERS[getSpoilerPref()].rang;
export function spoilerBadge(level) {
  if (!level || level === 'aucun') return '';
  return `<span class="status status--spoiler status--spoiler-${esc(level)}">${esc(SPOILERS[level]?.label || 'Spoiler')}</span>`;
}
/** Enveloppe un contenu dans un volet « afficher » si le réglage le demande. */
export function spoilerWrap(level, html) {
  if (!spoilerHidden(level)) return html;
  return `<details class="spoiler"><summary>Afficher (${esc(SPOILERS[level].label.toLowerCase())})</summary>${html}</details>`;
}

export function statusBadge(statut) {
  const s = STATUTS[statut] || STATUTS['a-completer'];
  return `<span class="status status--${esc(statut)}" title="${esc(s.aide)}"><span class="status__dot" aria-hidden="true"></span>${esc(s.label)}</span>`;
}

export function exampleBadge(isExample) {
  return isExample ? '<span class="status status--exemple" title="Contenu de démonstration, sans information sur le jeu.">Exemple</span>' : '';
}

const dateFmt = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
export function formatDate(iso) {
  if (!iso) return '';
  const d = new Date(`${iso}T12:00:00`);
  return Number.isNaN(d.getTime()) ? esc(iso) : dateFmt.format(d);
}
export function timeTag(iso) {
  return iso ? `<time datetime="${esc(iso)}">${formatDate(iso)}</time>` : '';
}

export function entryUrl(ref) {
  return `/encyclopedie/${ref}`;
}

export function favButton(key, nom, { compact = false } = {}) {
  const on = isFavorite(key);
  return `<button type="button" class="fav-btn${compact ? ' fav-btn--compact' : ''}" data-fav="${esc(key)}" data-fav-name="${esc(nom)}" aria-pressed="${on}">
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg>
    <span class="${compact ? 'visually-hidden' : 'fav-btn__label'}">${on ? 'Retirer des favoris' : 'Ajouter aux favoris'}</span>
    ${compact ? '' : ''}
  </button>`;
}

/** Met à jour tous les boutons favoris affichés pour une clé. */
export function refreshFavButtons(root = document) {
  root.querySelectorAll('[data-fav]').forEach((btn) => {
    const on = isFavorite(btn.dataset.fav);
    btn.setAttribute('aria-pressed', String(on));
    const label = btn.querySelector('span');
    if (label) label.textContent = on ? 'Retirer des favoris' : 'Ajouter aux favoris';
  });
  root.querySelectorAll('[data-found]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(isFound(btn.dataset.found) === (btn.dataset.foundVal === '1')));
  });
  root.querySelectorAll('[data-found-toggle]').forEach((btn) => {
    const on = isFound(btn.dataset.foundToggle);
    btn.setAttribute('aria-pressed', String(on));
    const label = btn.querySelector('span');
    if (label) label.textContent = `${on ? 'Trouvé' : 'Marquer comme trouvé'} : ${btn.dataset.foundName || ''}`;
  });
  root.querySelectorAll('[data-done]').forEach((btn) => {
    const on = isDone(btn.dataset.done);
    btn.setAttribute('aria-pressed', String(on));
    const label = btn.querySelector('span');
    if (label) label.textContent = on ? btn.dataset.labelOn || 'Fait' : btn.dataset.labelOff || 'Marquer comme fait';
  });
}

export function breadcrumb(items) {
  return `<nav class="breadcrumb" aria-label="Fil d'Ariane"><ol>${items
    .map((it, i) =>
      i === items.length - 1
        ? `<li><span aria-current="page">${esc(it.label)}</span></li>`
        : `<li><a href="${esc(it.href)}">${esc(it.label)}</a></li>`
    )
    .join('')}</ol></nav>`;
}

export function emptyState({ titre, texte, actions = '' }) {
  return `<div class="empty-state">
    <svg aria-hidden="true" width="56" height="56" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><circle cx="28" cy="28" r="16"/><path d="m40 40 12 12M22 28h12"/></svg>
    <h2>${esc(titre)}</h2>
    <p>${texte}</p>
    ${actions ? `<div class="empty-state__actions">${actions}</div>` : ''}
  </div>`;
}

export function imageFigure(image, titre) {
  if (!image || !image.src) {
    return `<figure class="figure figure--placeholder">
      <div class="figure__placeholder" role="img" aria-label="Aucune image disponible pour ${esc(titre)}">
        <svg aria-hidden="true" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 17-5-5-8 7"/></svg>
        <span>Image à fournir</span>
      </div>
      <figcaption>Aucune image autorisée n'a encore été ajoutée. Voir le guide « Ajouter ou corriger une fiche ».</figcaption>
    </figure>`;
  }
  const credit = [image.credit && `Crédit : ${esc(image.credit)}`, image.licence && `Licence : ${esc(image.licence)}`]
    .filter(Boolean)
    .join(' · ');
  const source = image.source
    ? ` · <a href="${esc(image.source)}" rel="noopener" target="_blank">Source<span class="visually-hidden"> (nouvel onglet)</span></a>`
    : '';
  return `<figure class="figure">
    <img src="${esc(image.src)}" alt="${esc(image.alt || '')}" loading="lazy" decoding="async" width="${Number(image.largeur) || 1200}" height="${Number(image.hauteur) || 675}">
    <figcaption>${image.legende ? `${esc(image.legende)} — ` : ''}${credit}${source}</figcaption>
  </figure>`;
}

export function sourcesList(sources) {
  if (!sources || !sources.length) {
    return '<p class="muted">Aucune source externe : contenu propre à VC Atlas ou à compléter.</p>';
  }
  return `<ul class="sources">${sources
    .map(
      (s) => `<li><a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.titre || s.nom || s.url)}<span class="visually-hidden"> (nouvel onglet)</span></a>${s.date ? ` <span class="muted">— ${formatDate(s.date)}</span>` : ''}</li>`
    )
    .join('')}</ul>`;
}

export function entryCard(entry, cat, { headingLevel = 3 } = {}) {
  const h = `h${headingLevel}`;
  return `<article class="card entry-card">
    <div class="card__top">
      <span class="card__cat"><span aria-hidden="true">${esc(cat?.icone || '')}</span> ${esc(cat?.singulier || entry.categorie)}</span>
      <span class="card__btns">${TRACKED.includes(entry.categorie) && !entry.exemple ? doneButton(`fiche:${entry.ref}`, entry.titre, { compact: true }) : ''}${favButton(`fiche:${entry.ref}`, entry.titre, { compact: true })}</span>
    </div>
    <${h} class="card__title"><a href="${entryUrl(entry.ref)}" class="card__link">${esc(entry.titre)}</a></${h}>
    <p class="card__text">${esc(entry.resume || '')}</p>
    <div class="card__meta">${statusBadge(entry.statut)}${exampleBadge(entry.exemple)}</div>
  </article>`;
}

export function spinner(texte = 'Chargement…') {
  return `<div class="page-loading" role="status"><span class="spinner" aria-hidden="true"></span><span>${esc(texte)}</span></div>`;
}

export function debounce(fn, ms = 200) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}

/** Onglets de catégories (encyclopédie), défilables horizontalement sur mobile. */
export function catTabs(cats, activeId) {
  const items = [{ id: '', nom: 'Tout', icone: '✦', href: '/encyclopedie' }, ...cats.map((c) => ({ ...c, href: `/encyclopedie/${c.id}` }))];
  return `<nav class="cat-tabs" aria-label="Catégories de l'encyclopédie"><ul>${items
    .map((c) => `<li><a href="${esc(c.href)}"${c.id === activeId ? ' aria-current="page"' : ''}><span aria-hidden="true">${esc(c.icone)}</span> ${esc(c.nom)}</a></li>`)
    .join('')}</ul></nav>`;
}
