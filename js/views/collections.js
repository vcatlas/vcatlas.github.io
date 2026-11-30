// Collections : une grille par famille (Garage, Faune, Arsenal…), avec recherche,
// filtre trouvé / à trouver / favoris et lien vers la carte.
import { getRepertoire } from '../data.js';
import { esc, normalize, statusBadge, spoilerBadge, doneButton, favButton, progressBar, emptyState, debounce } from '../ui.js';
import { getDone, isFound, isFavorite } from '../store.js';
import { GROUPS, itemsOfGroup } from '../collections-data.js';
import { staggerIn, fillBars } from '../motion.js';

const VUE_KEY = 'vcc:coll:vue';
const readVue = () => { try { return localStorage.getItem(VUE_KEY) === 'liste' ? 'liste' : 'cartes'; } catch { return 'cartes'; } };

export async function collectionsView({ query }) {
  const rep = await getRepertoire();
  const items = rep.items || [];
  const catById = new Map((rep.categories || []).map((c) => [c.id, c]));
  const g0 = GROUPS.find((g) => g.id === query.get('c')) || GROUPS[0];

  const tabs = GROUPS.map((g) => {
    const n = itemsOfGroup(g, items).length;
    return `<li><a href="/collections?c=${g.id}" data-group="${g.id}"${g.id === g0.id ? ' aria-current="page"' : ''} style="--c:${g.couleur}"><span aria-hidden="true">${g.icone}</span> ${esc(g.nom)} <span class="coll-tabs__n">${n}</span></a></li>`;
  }).join('');

  const html = `<div class="container stack-lg">
    <header class="page-head">
      <h1>Collections</h1>
      <p class="page-head__lead">Tout ce qu'on peut trouver, voler, étudier ou débloquer dans Leonida. Coche ce que tu as trouvé : ta progression reste sur cet appareil.</p>
    </header>
    <nav class="coll-tabs" aria-label="Collections"><ul>${tabs}</ul></nav>
    <section class="stack-md" aria-labelledby="coll-titre">
      <div class="coll-head">
        <div>
          <h2 id="coll-titre" data-coll-title></h2>
          <p class="muted" data-coll-text></p>
        </div>
        <div class="coll-head__bar" data-coll-bar></div>
      </div>
      <form class="filters coll-filters" role="search" data-coll-form aria-label="Filtrer la collection">
        <div class="field field--grow"><label for="c-q">Rechercher</label><input id="c-q" name="q" type="search" placeholder="Nom, lieu, mot-clé…" autocomplete="off" enterkeyhint="search"></div>
        <div class="field"><label for="c-etat">Afficher</label>
          <select id="c-etat" name="etat">
            <option value="">Tout</option><option value="trouve">Trouvés</option><option value="reste">À trouver</option><option value="favori">Favoris</option>
          </select></div>
        <div class="seg" role="group" aria-label="Affichage">
          <button type="button" class="seg__btn" data-vue="cartes" aria-pressed="false">Cartes</button>
          <button type="button" class="seg__btn" data-vue="liste" aria-pressed="false">Liste</button>
        </div>
      </form>
      <p class="results-count" data-coll-count role="status" aria-live="polite"></p>
      <ul class="coll-grid" role="list" data-coll-grid data-stagger></ul>
    </section>
  </div>`;

  function mount(root) {
    let group = g0;
    const form = root.querySelector('[data-coll-form]');
    const grid = root.querySelector('[data-coll-grid]');

    function card(it, done, i) {
      const cat = catById.get(it.categorie) || {};
      const found = isFound(it.id, done);
      const nLieux = (it.lieux || []).filter((l) => l.x != null).length;
      return `<li class="coll-card${found ? ' is-found' : ''}" style="--c:${esc(cat.couleur || group.couleur)}">
        <a class="coll-card__link" href="/carte?lieu=${encodeURIComponent(it.id)}">
          <span class="coll-card__art" aria-hidden="true">
            <span class="coll-card__no">#${String(i + 1).padStart(3, '0')}</span>
            <span class="coll-card__icon">${esc(cat.icone || cat.symbole || '•')}</span>
            <span class="coll-card__stamp">✓ Trouvé</span>
          </span>
          <span class="coll-card__body">
            <span class="coll-card__title">${esc(it.titre)}</span>
            ${it.sousTitre ? `<span class="coll-card__sub">${esc(it.sousTitre)}</span>` : ''}
            <span class="coll-card__meta">${it.rarete ? `<span class="coll-card__type">${esc(it.rarete)}</span>` : ''}${statusBadge(it.statut)}${spoilerBadge(it.spoiler)}</span>
            <span class="coll-card__where small muted">${nLieux ? `📍 ${nLieux} lieu${nLieux > 1 ? 'x' : ''} sur la carte` : 'Indications dans la fiche'}</span>
          </span>
        </a>
        <span class="coll-card__btns">${doneButton(`rep:${it.id}`, it.titre, { compact: true, on: 'Trouvé', off: 'Marquer comme trouvé' })}${favButton(`rep:${it.id}`, it.titre, { compact: true })}</span>
      </li>`;
    }

    let vue = readVue();
    function setVue(v) {
      vue = v;
      grid.classList.toggle('coll-grid--liste', v === 'liste');
      root.querySelectorAll('[data-vue]').forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.vue === v)));
      try { localStorage.setItem(VUE_KEY, v); } catch { /* rien */ }
    }
    setVue(vue);

    function draw(animate = false) {
      const done = new Set(getDone());
      const list = itemsOfGroup(group, items);
      const nFound = list.filter((i) => isFound(i.id, done)).length;
      root.querySelector('[data-coll-title]').textContent = `${group.icone} ${group.nom}`;
      root.querySelector('[data-coll-text]').textContent = group.texte;
      root.querySelector('[data-coll-bar]').innerHTML = list.length ? progressBar(nFound, list.length, `${group.nom} : trouvés`) : '';

      const fd = new FormData(form);
      const terms = normalize(String(fd.get('q') || '')).split(/\s+/).filter(Boolean);
      const etat = fd.get('etat');
      const shown = list.filter((it) => {
        if (etat === 'trouve' && !isFound(it.id, done)) return false;
        if (etat === 'reste' && isFound(it.id, done)) return false;
        if (etat === 'favori' && !isFavorite(`rep:${it.id}`)) return false;
        if (!terms.length) return true;
        const hay = normalize([it.titre, it.sousTitre, it.rarete, ...(it.lieux || []).map((l) => l.note), ...(it.infos || []).map((x) => x.valeur)].join(' '));
        return terms.every((t) => hay.includes(t));
      });
      root.querySelector('[data-coll-count]').textContent = list.length ? `${shown.length} fiche${shown.length > 1 ? 's' : ''} · ${nFound} / ${list.length} trouvée${nFound > 1 ? 's' : ''}` : '';
      grid.innerHTML = shown.length
        ? shown.map((it) => card(it, done, list.indexOf(it))).join('')
        : `<li>${emptyState(list.length
          ? { titre: 'Rien ici', texte: 'Aucune fiche ne correspond à ces filtres. Essaie « Tout » ou un autre mot-clé.' }
          : { titre: 'Bientôt dans ton dressing', texte: 'Aucune tenue n\'est encore listée avec une source fiable. On préfère attendre que d\'inventer.' })}</li>`;
      if (animate) { staggerIn(root); fillBars(root.querySelector('[data-coll-bar]')); }
    }

    root.querySelector('.coll-tabs').addEventListener('click', (e) => {
      const a = e.target.closest('[data-group]');
      if (!a) return;
      e.preventDefault();
      group = GROUPS.find((g) => g.id === a.dataset.group) || GROUPS[0];
      root.querySelectorAll('[data-group]').forEach((x) => (x.dataset.group === group.id ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')));
      history.replaceState(null, '', `/collections?c=${group.id}`);
      draw(true);
    });
    form.addEventListener('submit', (e) => e.preventDefault());
    form.addEventListener('click', (e) => {
      const v = e.target.closest('[data-vue]');
      if (!v) return;
      setVue(v.dataset.vue);
      staggerIn(root);
    });
    form.addEventListener('input', debounce(() => draw(), 150));
    form.addEventListener('change', () => draw(true));
    const onData = () => draw();
    document.addEventListener('donnees:change', onData);
    draw();
    return () => document.removeEventListener('donnees:change', onData);
  }

  return {
    title: 'Collections',
    description: 'Collections de GTA 6 : véhicules rares, faune, armes uniques, secrets et braquages, avec suivi de ce que tu as trouvé.',
    html,
    mount
  };
}
