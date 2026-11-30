// Collections : une page par famille (Garage, Faune, Arsenal…), chacune avec sa couleur,
// son bandeau illustré, une « prochaine cible » mise en avant, puis la grille de cartes.
import { getRepertoire } from '../data.js';
import { esc, normalize, statusBadge, spoilerBadge, foundControl, favButton, emptyState, debounce } from '../ui.js';
import { getDone, isFound, isFavorite } from '../store.js';
import { GROUPS, itemsOfGroup } from '../collections-data.js';
import { staggerIn, fillBars } from '../motion.js';
import { illustration, bannerArt, coverArt } from '../illustrations.js';

const VUE_KEY = 'vcc:coll:vue';
const readVue = () => { try { return localStorage.getItem(VUE_KEY) === 'liste' ? 'liste' : 'cartes'; } catch { return 'cartes'; } };
const themeStyle = (g) => `--g1:${g.theme[0]};--g2:${g.theme[1]};--c:${g.theme[0]}${g.cover ? `;--cover:url(${g.cover})` : ''}`;

/** Vignette : la capture si elle existe, sinon l'illustration VC Atlas. */
function visual(it) {
  const photo = it.photo || (it.lieux || []).find((l) => l.photo)?.photo;
  return photo
    ? `<img src="${esc(photo.src || photo)}" alt="" loading="lazy" decoding="async">`
    : illustration(it, { label: '' });
}

export async function collectionsView({ query }) {
  const rep = await getRepertoire();
  const items = rep.items || [];
  const g0 = GROUPS.find((g) => g.id === query.get('c')) || GROUPS[0];

  const tabs = GROUPS.map((g) => {
    const n = itemsOfGroup(g, items).length;
    return `<li><a href="/collections?c=${g.id}" data-group="${g.id}"${g.id === g0.id ? ' aria-current="page"' : ''} style="${themeStyle(g)}">${esc(g.nom)} <span class="coll-tabs__n">${n}</span></a></li>`;
  }).join('');

  const html = `<div class="coll-page" data-coll-page style="${themeStyle(g0)}">
    <section class="coll-banner" aria-labelledby="coll-titre">
      <div class="coll-banner__ol" data-cover-ol aria-hidden="true"></div>
      <div class="container coll-banner__inner">
        <div class="coll-banner__text">
          <h1 class="coll-banner__kicker">Collections</h1>
          <h2 id="coll-titre" class="coll-banner__title" data-coll-title></h2>
          <p class="coll-banner__lead" data-coll-text></p>
          <div class="coll-banner__stats" data-coll-stats></div>
        </div>
        <div class="coll-banner__art" data-coll-art aria-hidden="true"></div>
      </div>
      <nav class="container coll-tabs" aria-label="Collections"><ul>${tabs}</ul></nav>
    </section>

    <div class="container stack-lg coll-body">
      <div data-coll-feature></div>
      <section class="stack-md" aria-label="Toutes les fiches">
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
    </div>
  </div>`;

  function mount(root) {
    let group = g0;
    const page = root.querySelector('[data-coll-page]');
    const form = root.querySelector('[data-coll-form]');
    const grid = root.querySelector('[data-coll-grid]');

    const where = (it) => {
      const nLieux = (it.lieux || []).filter((l) => l.x != null).length;
      return nLieux ? `${nLieux} lieu${nLieux > 1 ? 'x' : ''} sur la carte` : 'Indications dans la fiche';
    };

    function card(it, done, i) {
      const found = isFound(it.id, done);
      return `<li class="coll-card${found ? ' is-found' : ''}" data-tilt="8">
        <a class="coll-card__link" href="/carte?lieu=${encodeURIComponent(it.id)}">
          <span class="coll-card__art" aria-hidden="true">
            ${visual(it)}
            <span class="coll-card__no">#${String(i + 1).padStart(3, '0')}</span>
            <span class="coll-card__stamp">Trouvé</span>
          </span>
          <span class="coll-card__body">
            <span class="coll-card__title">${esc(it.titre)}</span>
            ${it.sousTitre ? `<span class="coll-card__sub">${esc(it.sousTitre)}</span>` : ''}
            <span class="coll-card__meta">${it.rarete ? `<span class="coll-card__type">${esc(it.rarete)}</span>` : ''}${statusBadge(it.statut)}${spoilerBadge(it.spoiler)}</span>
            <span class="coll-card__where">${where(it)}</span>
          </span>
        </a>
        <span class="coll-card__btns">${foundControl(it.id, it.titre, { compact: true })}${favButton(`rep:${it.id}`, it.titre, { compact: true })}</span>
      </li>`;
    }

    /** « Prochaine cible » : le premier élément pas encore trouvé, en grand. */
    // La « prochaine cible » reste la même tant qu'on ne change pas d'onglet :
    // cocher « Trouvé » ne fait pas sauter la carte vers l'élément suivant.
    let featureId = null;
    function feature(list, done) {
      let it = featureId && list.find((x) => x.id === featureId);
      if (!it) it = list.find((x) => !isFound(x.id, done));
      featureId = it ? it.id : null;
      if (!it) {
        return list.length ? `<section class="coll-feature coll-feature--done"><p class="coll-feature__kicker">Collection complète</p><p class="coll-feature__title">Tout est coché. Respect.</p></section>` : '';
      }
      return `<section class="coll-feature" aria-labelledby="feat-titre">
        <a class="coll-feature__art${group.cover ? ' has-cover' : ''}" href="/carte?lieu=${encodeURIComponent(it.id)}" tabindex="-1" aria-hidden="true">${group.cover ? coverArt(group.id) : visual(it)}</a>
        <div class="coll-feature__body">
          <p class="coll-feature__kicker">Prochaine cible</p>
          <h3 id="feat-titre" class="coll-feature__title">${esc(it.titre)}</h3>
          ${it.sousTitre ? `<p class="coll-feature__sub">${esc(it.sousTitre)}</p>` : ''}
          <p class="coll-feature__meta">${statusBadge(it.statut)}${spoilerBadge(it.spoiler)} <span>${where(it)}</span></p>
          <p class="coll-feature__actions"><a class="btn btn--theme" href="/carte?lieu=${encodeURIComponent(it.id)}">Voir sur la carte</a> ${foundControl(it.id, it.titre)}</p>
        </div>
      </section>`;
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
      const pct = list.length ? Math.round((nFound / list.length) * 100) : 0;
      page.setAttribute('style', themeStyle(group));
      root.querySelector('[data-coll-title]').textContent = group.nom;
      root.querySelector('[data-coll-text]').textContent = group.texte;
      root.querySelector('[data-coll-art]').innerHTML = bannerArt(group.id);
      root.querySelector('[data-cover-ol]').innerHTML = group.cover ? coverArt(group.id) : '';
      root.querySelector('[data-coll-stats]').innerHTML = list.length
        ? `<p class="coll-banner__count"><strong>${nFound}</strong> / ${list.length} trouvés</p>
           <div class="progress__track coll-banner__bar" role="progressbar" aria-label="${esc(group.nom)} : trouvés" aria-valuemin="0" aria-valuemax="${list.length}" aria-valuenow="${nFound}"><span style="width:${pct}%"></span></div>`
        : '';

      const fd = new FormData(form);
      const terms = normalize(String(fd.get('q') || '')).split(/\s+/).filter(Boolean);
      const etat = fd.get('etat');
      root.querySelector('[data-coll-feature]').innerHTML = !terms.length && !etat ? feature(list, done) : '';
      const shown = list.filter((it) => {
        if (etat === 'trouve' && !isFound(it.id, done)) return false;
        if (etat === 'reste' && isFound(it.id, done)) return false;
        if (etat === 'favori' && !isFavorite(`rep:${it.id}`)) return false;
        if (!terms.length) return true;
        const hay = normalize([it.titre, it.sousTitre, it.rarete, ...(it.lieux || []).map((l) => l.note), ...(it.infos || []).map((x) => x.valeur)].join(' '));
        return terms.every((t) => hay.includes(t));
      });
      root.querySelector('[data-coll-count]').textContent = list.length ? `${shown.length} fiche${shown.length > 1 ? 's' : ''}` : '';
      grid.innerHTML = shown.length
        ? shown.map((it) => card(it, done, list.indexOf(it))).join('')
        : `<li>${emptyState(list.length
          ? { titre: 'Rien ici', texte: 'Aucune fiche ne correspond à ces filtres. Essaie « Tout » ou un autre mot-clé.' }
          : { titre: 'Bientôt dans ton dressing', texte: 'Aucune tenue n\'est encore listée avec une source fiable. On préfère attendre que d\'inventer.' })}</li>`;
      if (animate) { staggerIn(root); fillBars(page); }
    }

    root.querySelector('.coll-tabs').addEventListener('click', (e) => {
      const a = e.target.closest('[data-group]');
      if (!a) return;
      e.preventDefault();
      group = GROUPS.find((g) => g.id === a.dataset.group) || GROUPS[0];
      featureId = null;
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
