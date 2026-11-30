import { getAllEntries, getMapData, getNews, getCommunityPlaces, getRepertoire } from '../data.js';
import { esc, normalize, breadcrumb, statusBadge, exampleBadge, emptyState, entryUrl, formatDate, STATUTS, debounce } from '../ui.js';

/** Construit un index de recherche unique : fiches, lieux de la carte, actualités. */
export async function buildIndex() {
  const [{ cats, all }, map, news, rep] = await Promise.all([getAllEntries(), getMapData(), getNews(), getRepertoire().catch(() => ({ categories: [], items: [] }))]);
  const repCatById = new Map((rep.categories || []).map((c) => [c.id, c]));
  const community = map.fond?.type === 'tuiles'
    ? await getCommunityPlaces().catch(() => ({ types: [], lieux: [] }))
    : { types: [], lieux: [] };
  const curatedGtadb = new Set(map.marqueurs.map((m) => m.gtadb).filter(Boolean));
  const catById = new Map(cats.map((c) => [c.id, c]));
  const typeById = new Map([...map.types, ...community.types].map((t) => [t.id, t]));
  const items = [
    ...all.map((e) => ({
      kind: e.categorie,
      kindLabel: catById.get(e.categorie)?.singulier || e.categorie,
      titre: e.titre,
      texte: e.resume,
      statut: e.statut,
      exemple: e.exemple,
      url: entryUrl(e.ref),
      hay: normalize([e.titre, e.resume, ...(e.description || []), ...(e.tags || [])].join(' ')),
      titleHay: normalize(e.titre)
    })),
    ...map.marqueurs.map((m) => ({
      kind: 'carte',
      kindLabel: `Carte · ${typeById.get(m.type)?.singulier || m.type}`,
      titre: m.titre,
      texte: m.description,
      statut: m.statut,
      exemple: m.exemple,
      url: `/carte?lieu=${encodeURIComponent(m.id)}`,
      hay: normalize([m.titre, m.description].join(' ')),
      titleHay: normalize(m.titre)
    })),
    ...community.lieux.filter((l) => !curatedGtadb.has(l.gtadb)).map((l) => ({
      kind: 'carte',
      kindLabel: `Carte · ${typeById.get(l.type)?.singulier || 'Lieu'} · communauté`,
      titre: l.titre,
      texte: l.zone,
      statut: l.statut,
      exemple: false,
      url: `/carte?lieu=${encodeURIComponent(l.id)}`,
      hay: normalize(`${l.titre} ${l.zone}`),
      titleHay: normalize(l.titre),
      communautaire: true
    })),
    ...(rep.items || []).map((i) => ({
      kind: 'repertoire',
      kindLabel: `Répertoire · ${repCatById.get(i.categorie)?.singulier || 'Fiche'}`,
      titre: i.titre,
      texte: i.sousTitre,
      statut: i.statut,
      exemple: false,
      url: `/carte?lieu=${encodeURIComponent(i.id)}`,
      hay: normalize([i.titre, i.sousTitre, repCatById.get(i.categorie)?.nom, ...(i.infos || []).map((x) => x.valeur), ...(i.lieux || []).map((l) => l.note), ...(i.methode || []), ...(i.conseils || [])].join(' ')),
      titleHay: normalize(i.titre)
    })),
    ...news.map((n) => ({
      kind: 'actualites',
      kindLabel: `Actualité · ${formatDate(n.date)}`,
      titre: n.titre,
      texte: n.resume,
      statut: n.statut,
      exemple: false,
      url: `/actualites#${encodeURIComponent(n.id)}`,
      hay: normalize([n.titre, n.resume].join(' ')),
      titleHay: normalize(n.titre)
    }))
  ];
  return { cats, items };
}

export function score(item, terms) {
  let s = 0;
  for (const t of terms) {
    if (!item.hay.includes(t)) return 0;
    s += item.titleHay.includes(t) ? (item.titleHay.startsWith(t) ? 6 : 4) : 1;
  }
  return s - (item.exemple ? 2 : 0) - (item.communautaire ? 0.5 : 0);
}

export async function searchView({ query }) {
  const { cats, items } = await buildIndex();
  const q0 = query.get('q') || '';
  const type0 = query.get('type') || '';
  const statut0 = query.get('statut') || '';

  const typeOptions = [
    ...cats.map((c) => [c.id, c.nom]),
    ['repertoire', 'Répertoire (véhicules, armes, secrets…)'],
    ['carte', 'Lieux de la carte'],
    ['actualites', 'Actualités']
  ];

  const html = `<div class="container stack-lg">
    ${breadcrumb([{ label: 'Accueil', href: '/' }, { label: 'Recherche' }])}
    <header class="page-head"><h1>Recherche</h1></header>
    <form class="filters filters--search" role="search" data-search aria-label="Rechercher dans VC Atlas">
      <div class="field field--grow">
        <label for="s-q">Rechercher</label>
        <input id="s-q" name="q" type="search" value="${esc(q0)}" placeholder="Nom, lieu, mot-clé…" autocomplete="off" enterkeyhint="search">
      </div>
      <div class="field">
        <label for="s-type">Type</label>
        <select id="s-type" name="type">
          <option value="">Tout</option>
          ${typeOptions.map(([v, l]) => `<option value="${esc(v)}"${v === type0 ? ' selected' : ''}>${esc(l)}</option>`).join('')}
        </select>
      </div>
      <div class="field">
        <label for="s-statut">Statut</label>
        <select id="s-statut" name="statut">
          <option value="">Tous</option>
          ${Object.entries(STATUTS).map(([k, v]) => `<option value="${k}"${k === statut0 ? ' selected' : ''}>${v.label}</option>`).join('')}
        </select>
      </div>
    </form>
    <p class="results-count" data-count role="status" aria-live="polite"></p>
    <ol class="result-list" data-results role="list"></ol>
  </div>`;

  function mount(root) {
    const form = root.querySelector('[data-search]');
    const out = root.querySelector('[data-results]');
    const count = root.querySelector('[data-count]');
    form.addEventListener('submit', (e) => e.preventDefault());

    function update() {
      const fd = new FormData(form);
      const raw = String(fd.get('q') || '').trim();
      const type = fd.get('type');
      const statut = fd.get('statut');
      const terms = normalize(raw).split(/\s+/).filter(Boolean);

      let results = items.filter((it) => (!type || it.kind === type) && (!statut || it.statut === statut));
      if (terms.length) {
        results = results
          .map((it) => ({ it, s: score(it, terms) }))
          .filter((r) => r.s > 0)
          .sort((a, b) => b.s - a.s || a.it.titre.localeCompare(b.it.titre, 'fr'))
          .map((r) => r.it);
      } else if (!type && !statut) {
        results = [];
      }

      if (!terms.length && !type && !statut) {
        count.textContent = '';
        out.innerHTML = `<li>${emptyState({
          titre: 'Que cherches-tu ?',
          texte: 'Saisis un nom de lieu, de personnage ou un mot-clé. Exemples : <a href="/recherche?q=banshee">banshee</a>, <a href="/recherche?q=ovni">ovni</a>, <a href="/recherche?q=lucia">lucia</a>, <a href="/recherche?q=triche">triche</a>.'
        })}</li>`;
      } else if (!results.length) {
        count.textContent = 'Aucun résultat';
        out.innerHTML = `<li>${emptyState({
          titre: 'Aucun résultat',
          texte: `Rien ne correspond${raw ? ` à « ${esc(raw)} »` : ''} avec ces filtres. Vérifie l'orthographe, essaie un terme plus court ou élargis les filtres.`
        })}</li>`;
      } else {
        count.textContent = `${results.length} résultat${results.length > 1 ? 's' : ''}${raw ? ` pour « ${raw} »` : ''}`;
        out.innerHTML = results.slice(0, 120)
          .map(
            (r) => `<li class="result">
              <p class="result__kind">${esc(r.kindLabel)}</p>
              <h2 class="result__title"><a href="${r.url}">${esc(r.titre)}</a></h2>
              <p class="result__text">${esc(r.texte || '')}</p>
              <p class="result__meta">${statusBadge(r.statut)}${exampleBadge(r.exemple)}</p>
            </li>`
          )
          .join('') + (results.length > 120 ? `<li class="muted small">${results.length - 120} autres résultats : affine la recherche ou les filtres.</li>` : '');
      }

      const p = new URLSearchParams();
      if (raw) p.set('q', raw);
      if (type) p.set('type', type);
      if (statut) p.set('statut', statut);
      const qs = p.toString();
      history.replaceState(null, '', `/recherche${qs ? `?${qs}` : ''}`);
      const header = document.getElementById('recherche-globale');
      if (header && document.activeElement !== header) header.value = raw;
    }

    const deb = debounce(update, 180);
    form.addEventListener('input', (e) => (e.target.name === 'q' ? deb() : update()));
    form.addEventListener('change', update);
    update();
    const input = form.querySelector('#s-q');
    if (!q0) input.focus();
  }

  return {
    title: q0 ? `Recherche : ${q0}` : 'Recherche',
    description: 'Recherche parmi les fiches, les lieux de la carte et les actualités de VC Atlas.',
    noindex: true,
    html,
    mount
  };
}
