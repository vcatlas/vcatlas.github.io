import { getAllEntries, getNews, getHome, getMapData, getCommunityPlaces, getRepertoire } from '../data.js';
import { esc, statusBadge, entryUrl, timeTag, entryCard, progressBar, TRACKED } from '../ui.js';
import { getRecent, getDone, getFavorites, getPins } from '../store.js';
import { adSlot } from '../ads.js';
import { sketchIcon, catArt } from '../illustrations.js';

export async function homeView() {
  const [{ cats, all, byRef }, news, home, map] = await Promise.all([getAllEntries(), getNews(), getHome(), getMapData()]);
  const community = map.fond?.type === 'tuiles' ? await getCommunityPlaces().catch(() => ({ lieux: [], types: [] })) : { lieux: [], types: [] };
  const curatedGtadb = new Set(map.marqueurs.map((m) => m.gtadb).filter(Boolean));
  const nLieux = map.marqueurs.filter((m) => !m.exemple).length + community.lieux.filter((l) => !curatedGtadb.has(l.gtadb)).length;
  const nFiches = all.filter((e) => !e.exemple).length;
  const fmt = (n) => n.toLocaleString('fr-FR');
  // Raccourcis vers la carte filtrée sur une catégorie.
  const repertoire = await getRepertoire();
  const repShortcuts = (repertoire.categories || []).map((c) => {
    const n = repertoire.items.filter((i) => i.categorie === c.id).length;
    return `<li><a class="shortcut shortcut--rep" href="/carte?type=${encodeURIComponent(c.id)}" style="--c:${esc(c.couleur)}">
        <span class="shortcut__icon" aria-hidden="true">${esc(c.icone || c.symbole)}</span>
        <span class="shortcut__name">${esc(c.nom)}</span>
        <span class="shortcut__n">${n} fiche${n > 1 ? 's' : ''}</span>
      </a></li>`;
  }).join('');
  const repTotal = (repertoire.items || []).length;
  const repCount = (catIds) => (repertoire.items || []).filter((i) => catIds.includes(i.categorie)).length;
  const SHORTCUTS = ['armes', 'planque', 'garage', 'carburant'];
  const typeById = new Map(community.types.map((t) => [t.id, t]));
  const shortcuts = SHORTCUTS.map((id) => typeById.get(id)).filter(Boolean)
    .map((t) => {
      const n = community.lieux.filter((l) => l.type === t.id).length;
      return `<li><a class="shortcut" href="/carte?type=${encodeURIComponent(t.id)}" style="--c:${esc(t.couleur)}">
        <span class="shortcut__icon" aria-hidden="true">${esc(t.symbole)}</span>
        <span class="shortcut__name">${esc(t.nom)}</span>
        <span class="shortcut__n">${n} lieu${n > 1 ? 'x' : ''}</span>
      </a></li>`;
    }).join('');
  const catById = new Map(cats.map((c) => [c.id, c]));
  const guides = all.filter((e) => e.categorie === 'guides' && !e.exemple).slice(0, 4);
  const regions = map.regions || [];

  const catCards = cats
    .map((c) => {
      const n = all.filter((e) => e.categorie === c.id && !e.exemple).length;
      return `<li><a class="cat-tile" href="/encyclopedie/${esc(c.id)}">
        <span class="cat-tile__icon cat-tile__icon--art" aria-hidden="true">${catArt(c.id)}</span>
        <span class="cat-tile__name">${esc(c.nom)}</span>
        <span class="cat-tile__count">${n ? `${n} fiche${n > 1 ? 's' : ''}` : 'En cours de rédaction'}</span>
      </a></li>`;
    })
    .join('');

  const reperes = home.reperes
    .map(
      (r) => `<div class="fact">
        <dt>${esc(r.libelle)}</dt>
        <dd><span>${esc(r.valeur)}</span> ${statusBadge(r.statut)}${r.lien ? ` <a href="${entryUrl(r.lien)}" class="fact__link">Détails<span class="visually-hidden"> : ${esc(r.libelle)}</span></a>` : ''}</dd>
      </div>`
    )
    .join('');

  const regionCards = regions
    .map((r) => {
      const n = map.marqueurs.filter((m) => m.region === r.id && !m.exemple).length;
      return `<li class="region-card" style="--rc:${esc(r.couleur || '#0b6e75')}">
        <h3 class="region-card__name"><a href="${r.fiche ? entryUrl(r.fiche) : '/carte'}">${esc(r.nom)}</a></h3>
        <p class="region-card__text">${esc(r.accroche || '')}</p>
        <p class="region-card__links"><a href="/carte?region=${encodeURIComponent(r.id)}">Sur la carte<span class="visually-hidden"> : ${esc(r.nom)}</span></a> <span class="muted small">· ${n} lieu${n > 1 ? 'x' : ''}</span></p>
      </li>`;
    })
    .join('');

  const newsItems = news
    .slice(0, 4)
    .map(
      (n) => `<li class="news-mini">
        <p class="news-mini__date">${timeTag(n.date)} ${statusBadge(n.statut)}</p>
        <h3 class="news-mini__title"><a href="/actualites#${esc(n.id)}">${esc(n.titre)}</a></h3>
        ${n.sources?.length ? `<p class="muted small">Source : ${esc(n.sources.map((s) => s.nom).join(', '))}</p>` : ''}
      </li>`
    )
    .join('');

  const html = `
  <section class="hero" aria-labelledby="hero-titre">
    <div class="container hero__inner">
      <p class="hero__eyebrow"><span class="live-dot" aria-hidden="true"></span> ${esc(home.statutJeu || 'GTA 6')}</p>
      <h1 id="hero-titre">Tu cherches quelque chose dans <span class="neon-text">Leonida</span> ?</h1>
      <p class="hero__lead">Tu le retrouves dans VC Atlas. Véhicules rares, faune, secrets, braquages : la carte, les collections et ta progression, avec la source de chaque information.</p>
      <p class="hero__motto" aria-hidden="true">Explore · Découvre · Collectionne</p>
      <ul class="hero__stats" role="list">
        <li><strong data-count="${nLieux}">${fmt(nLieux)}</strong> lieux sur la carte</li>
        <li><strong data-count="${(map.regions || []).length}">${(map.regions || []).length}</strong> régions</li>
        <li><strong data-count="${nFiches + repTotal}">${nFiches + repTotal}</strong> fiches sourcées</li>
      </ul>
      <form class="hero-search" role="search" action="/recherche" method="get" data-search-form>
        <label for="recherche-accueil" class="visually-hidden">Rechercher un lieu, un personnage, une activité</label>
        <input id="recherche-accueil" name="q" type="search" placeholder="Vice City, Lucia, pêche, airboat…" autocomplete="off" enterkeyhint="search">
        <button type="submit" class="btn btn--sun">Rechercher</button>
      </form>
      <p class="hero__kbd small">Astuce : appuie sur <kbd>/</kbd> pour rechercher depuis n'importe quelle page.</p>
      <div class="hero__actions">
        <a class="btn btn--light" href="/carte">Reprendre l'exploration</a>
        <a class="btn btn--outline-light" href="/collections">Collections</a>
        <a class="btn btn--outline-light" href="/progression">Ma progression</a>
      </div>
    </div>
    <svg class="hero__skyline" aria-hidden="true" viewBox="0 0 1440 150" preserveAspectRatio="xMidYMax slice">
      <g class="sky-clouds"><ellipse cx="260" cy="30" rx="120" ry="7"/><ellipse cx="330" cy="40" rx="80" ry="5"/><ellipse cx="980" cy="22" rx="150" ry="6"/><ellipse cx="1080" cy="34" rx="90" ry="5"/></g>
      <g class="sky-far"><rect x="430" y="96" width="40" height="54"/><rect x="476" y="80" width="28" height="70"/><rect x="510" y="102" width="48" height="48"/><rect x="1050" y="90" width="36" height="60"/><rect x="1092" y="104" width="54" height="46"/><rect x="1152" y="84" width="26" height="66"/><rect x="1184" y="110" width="44" height="40"/></g>
      <g class="sky-city">
        <rect x="560" y="70" width="34" height="80"/><rect x="600" y="48" width="26" height="102"/><rect x="606" y="36" width="14" height="14"/>
        <rect x="632" y="80" width="40" height="70"/><rect x="678" y="30" width="30" height="120"/><path d="M678 30 l15 -18 15 18z"/>
        <rect x="714" y="62" width="44" height="88"/><rect x="764" y="44" width="24" height="106"/><rect x="794" y="74" width="38" height="76"/>
        <rect x="838" y="56" width="28" height="94"/><rect x="872" y="86" width="46" height="64"/><rect x="924" y="66" width="30" height="84"/>
        <rect x="960" y="92" width="52" height="58"/><rect x="1018" y="78" width="26" height="72"/>
      </g>
      <g class="sky-win"><rect x="583" y="78" width="4" height="5" style="--d:2.0999999999999996s"/><rect x="574" y="90" width="4" height="5" style="--d:3.5s"/><rect x="574" y="102" width="4" height="5" style="--d:5.6s"/><rect x="565" y="114" width="4" height="5" style="--d:0.7s"/><rect x="565" y="126" width="4" height="5" style="--d:2.8s"/><rect x="583" y="126" width="4" height="5" style="--d:4.199999999999999s"/><rect x="583" y="138" width="4" height="5" style="--d:0s"/><rect x="614" y="56" width="4" height="5" style="--d:1.4s"/><rect x="605" y="80" width="4" height="5" style="--d:3.5s"/><rect x="605" y="92" width="4" height="5" style="--d:4.8999999999999995s"/><rect x="614" y="104" width="4" height="5" style="--d:0.7s"/><rect x="614" y="116" width="4" height="5" style="--d:2.0999999999999996s"/><rect x="605" y="140" width="4" height="5" style="--d:4.199999999999999s"/><rect x="637" y="88" width="4" height="5" style="--d:5.6s"/><rect x="664" y="88" width="4" height="5" style="--d:1.4s"/><rect x="646" y="100" width="4" height="5" style="--d:2.8s"/><rect x="637" y="112" width="4" height="5" style="--d:4.8999999999999995s"/><rect x="655" y="112" width="4" height="5" style="--d:0s"/><rect x="646" y="124" width="4" height="5" style="--d:2.0999999999999996s"/><rect x="664" y="124" width="4" height="5" style="--d:3.5s"/><rect x="655" y="136" width="4" height="5" style="--d:5.6s"/><rect x="683" y="38" width="4" height="5" style="--d:0.7s"/><rect x="683" y="50" width="4" height="5" style="--d:2.8s"/><rect x="701" y="50" width="4" height="5" style="--d:4.199999999999999s"/><rect x="701" y="62" width="4" height="5" style="--d:0s"/><rect x="692" y="74" width="4" height="5" style="--d:1.4s"/><rect x="692" y="86" width="4" height="5" style="--d:3.5s"/><rect x="683" y="98" width="4" height="5" style="--d:4.8999999999999995s"/><rect x="683" y="110" width="4" height="5" style="--d:0.7s"/><rect x="701" y="110" width="4" height="5" style="--d:2.0999999999999996s"/><rect x="701" y="122" width="4" height="5" style="--d:4.199999999999999s"/><rect x="692" y="134" width="4" height="5" style="--d:5.6s"/><rect x="728" y="70" width="4" height="5" style="--d:1.4s"/><rect x="746" y="70" width="4" height="5" style="--d:2.8s"/><rect x="737" y="82" width="4" height="5" style="--d:4.8999999999999995s"/><rect x="719" y="94" width="4" height="5" style="--d:0s"/><rect x="746" y="94" width="4" height="5" style="--d:2.0999999999999996s"/><rect x="728" y="106" width="4" height="5" style="--d:3.5s"/><rect x="719" y="118" width="4" height="5" style="--d:5.6s"/><rect x="737" y="118" width="4" height="5" style="--d:0.7s"/><rect x="728" y="130" width="4" height="5" style="--d:2.8s"/><rect x="746" y="130" width="4" height="5" style="--d:4.199999999999999s"/><rect x="737" y="142" width="4" height="5" style="--d:0s"/><rect x="769" y="52" width="4" height="5" style="--d:1.4s"/><rect x="778" y="64" width="4" height="5" style="--d:3.5s"/><rect x="778" y="76" width="4" height="5" style="--d:4.8999999999999995s"/><rect x="769" y="100" width="4" height="5" style="--d:0.7s"/><rect x="769" y="112" width="4" height="5" style="--d:2.0999999999999996s"/><rect x="778" y="124" width="4" height="5" style="--d:4.199999999999999s"/><rect x="778" y="136" width="4" height="5" style="--d:5.6s"/><rect x="817" y="82" width="4" height="5" style="--d:1.4s"/><rect x="808" y="94" width="4" height="5" style="--d:2.8s"/><rect x="808" y="106" width="4" height="5" style="--d:4.8999999999999995s"/><rect x="799" y="118" width="4" height="5" style="--d:0s"/><rect x="799" y="130" width="4" height="5" style="--d:2.0999999999999996s"/><rect x="817" y="130" width="4" height="5" style="--d:3.5s"/><rect x="817" y="142" width="4" height="5" style="--d:5.6s"/><rect x="852" y="64" width="4" height="5" style="--d:0.7s"/><rect x="843" y="88" width="4" height="5" style="--d:2.8s"/><rect x="843" y="100" width="4" height="5" style="--d:4.199999999999999s"/><rect x="852" y="112" width="4" height="5" style="--d:0s"/><rect x="852" y="124" width="4" height="5" style="--d:1.4s"/><rect x="877" y="94" width="4" height="5" style="--d:3.5s"/><rect x="895" y="94" width="4" height="5" style="--d:4.8999999999999995s"/><rect x="886" y="106" width="4" height="5" style="--d:0.7s"/><rect x="904" y="106" width="4" height="5" style="--d:2.0999999999999996s"/><rect x="895" y="118" width="4" height="5" style="--d:4.199999999999999s"/><rect x="877" y="130" width="4" height="5" style="--d:5.6s"/><rect x="904" y="130" width="4" height="5" style="--d:1.4s"/><rect x="886" y="142" width="4" height="5" style="--d:2.8s"/><rect x="929" y="74" width="4" height="5" style="--d:4.8999999999999995s"/><rect x="947" y="74" width="4" height="5" style="--d:0s"/><rect x="947" y="86" width="4" height="5" style="--d:2.0999999999999996s"/><rect x="938" y="98" width="4" height="5" style="--d:3.5s"/><rect x="938" y="110" width="4" height="5" style="--d:5.6s"/><rect x="929" y="122" width="4" height="5" style="--d:0.7s"/><rect x="929" y="134" width="4" height="5" style="--d:2.8s"/><rect x="947" y="134" width="4" height="5" style="--d:4.199999999999999s"/><rect x="983" y="100" width="4" height="5" style="--d:0s"/><rect x="1001" y="100" width="4" height="5" style="--d:1.4s"/><rect x="983" y="112" width="4" height="5" style="--d:3.5s"/><rect x="1001" y="112" width="4" height="5" style="--d:4.8999999999999995s"/><rect x="983" y="124" width="4" height="5" style="--d:0.7s"/><rect x="1001" y="124" width="4" height="5" style="--d:2.0999999999999996s"/><rect x="983" y="136" width="4" height="5" style="--d:4.199999999999999s"/><rect x="1001" y="136" width="4" height="5" style="--d:5.6s"/><rect x="1023" y="98" width="4" height="5" style="--d:1.4s"/><rect x="1023" y="110" width="4" height="5" style="--d:2.8s"/><rect x="1032" y="122" width="4" height="5" style="--d:4.8999999999999995s"/><rect x="1032" y="134" width="4" height="5" style="--d:0s"/></g>
      <path class="sky-water" d="M0 132 C240 120 480 142 720 132 C960 122 1200 142 1440 130 V150 H0Z"/>
      <g class="sky-shine"><rect x="1080" y="136" width="120" height="2" rx="1"/><rect x="1100" y="141" width="80" height="2" rx="1"/><rect x="1115" y="146" width="50" height="2" rx="1"/><rect x="560" y="138" width="60" height="1.5" rx="1"/><rect x="760" y="143" width="90" height="1.5" rx="1"/></g>
      <g class="sky-palm" style="transform-origin:126px 150px"><path d="M120 150 C124 110 128 80 140 52 L146 54 C136 82 134 112 132 150Z"/><path d="M142 52 C120 40 96 42 74 58 C98 50 118 52 138 60Z M142 52 C130 30 112 22 90 22 C112 30 126 40 136 56Z M142 52 C150 30 168 20 192 22 C170 30 156 40 146 56Z M142 52 C166 42 190 46 210 62 C188 54 166 54 146 60Z M142 52 C146 34 142 18 132 6 C140 22 140 36 138 54Z"/></g>
      <g class="sky-palm sky-palm--b" style="transform-origin:237px 150px"><path d="M232 150 C234 122 238 100 248 80 L253 82 C245 102 243 124 242 150Z"/><path d="M250 80 C234 70 214 72 198 84 C216 78 232 80 246 86Z M250 80 C242 62 226 56 210 58 C226 62 238 70 246 84Z M250 80 C258 62 272 56 290 58 C274 64 262 70 254 84Z M250 80 C268 72 286 76 300 88 C284 82 268 82 254 86Z"/></g>
      <g class="sky-palm sky-palm--c" style="transform-origin:1305px 150px"><path d="M1300 150 C1302 112 1306 84 1318 58 L1324 60 C1314 86 1312 114 1310 150Z"/><path d="M1320 58 C1298 46 1276 48 1256 62 C1278 56 1298 58 1316 66Z M1320 58 C1308 36 1290 28 1270 30 C1290 36 1304 46 1314 62Z M1320 58 C1330 36 1348 28 1368 30 C1348 38 1334 48 1324 62Z M1320 58 C1344 48 1366 52 1384 66 C1364 60 1344 60 1324 66Z M1320 58 C1324 40 1320 24 1310 12 C1318 28 1318 42 1316 60Z"/></g>
    </svg>
  </section>

  <div class="container stack-lg">
    <section aria-labelledby="acces-titre" class="quick-access">
      <h2 id="acces-titre" class="quick-access__title">Accès rapide</h2>
      <ul class="quick-grid" role="list" data-stagger>
        <li><a class="quick-card" href="/collections?c=garage" style="--g1:#ff6a3d;--g2:#d6246e"><span class="quick-card__art" aria-hidden="true">${sketchIcon('voiture')}</span><span class="quick-card__kicker">Véhicules</span><span class="quick-card__name">Garage</span><span class="quick-card__n">${repCount(['vehicules-rares'])} fiches</span></a></li>
        <li><a class="quick-card" href="/collections?c=faune" style="--g1:#22c58b;--g2:#0e7c86"><span class="quick-card__art" aria-hidden="true">${sketchIcon('reptile')}</span><span class="quick-card__kicker">Animaux</span><span class="quick-card__name">Faune</span><span class="quick-card__n">${repCount(['animaux'])} fiches</span></a></li>
        <li><a class="quick-card" href="/decouvertes" style="--g1:#9b5cff;--g2:#3b2ab8"><span class="quick-card__art" aria-hidden="true">${sketchIcon('ovni')}</span><span class="quick-card__kicker">Secrets</span><span class="quick-card__name">Découvertes</span><span class="quick-card__n">${repCount(['quetes', 'collections'])} fiches</span></a></li>
        <li><a class="quick-card" href="/progression" style="--g1:#f5b43a;--g2:#d9581f"><span class="quick-card__art" aria-hidden="true">${sketchIcon('trophee')}</span><span class="quick-card__kicker">À cocher</span><span class="quick-card__name">Progression</span><span class="quick-card__n">${repTotal} éléments</span></a></li>
      </ul>
    </section>
    <div data-resume></div>

    ${shortcuts || repShortcuts ? `<section aria-labelledby="vite-titre" class="reveal">
      <div class="section-head">
        <h2 id="vite-titre">Sur la carte</h2>
        <a href="/carte" class="section-head__link">Toute la carte</a>
      </div>
      <ul class="shortcut-grid" role="list">${repShortcuts}${shortcuts}</ul>
    </section>` : ''}

    <section aria-labelledby="reperes-titre" class="reveal">
      <div class="section-head">
        <h2 id="reperes-titre">L'essentiel</h2>
        <span class="muted small">Données vérifiées au ${esc(home.misAJour ? home.misAJour.split('-').reverse().join('/') : '')}</span>
      </div>
      <dl class="facts">${reperes}</dl>
    </section>

    ${regions.length ? `<section aria-labelledby="regions-titre" class="reveal">
      <div class="section-head">
        <h2 id="regions-titre">Les six régions de Leonida</h2>
        <a href="/encyclopedie/lieux" class="section-head__link">Tous les lieux</a>
      </div>
      <ul class="region-grid" role="list">${regionCards}</ul>
    </section>` : ''}

    <section aria-labelledby="cats-titre" class="reveal">
      <div class="section-head">
        <h2 id="cats-titre">Encyclopédie</h2>
        <a href="/encyclopedie" class="section-head__link">Vue d'ensemble</a>
      </div>
      <ul class="cat-grid" role="list">
        <li><a class="cat-tile cat-tile--map" href="/carte">
          <span class="cat-tile__icon cat-tile__icon--art" aria-hidden="true">${sketchIcon('cartepliee')}</span>
          <span class="cat-tile__name">Carte interactive</span>
          <span class="cat-tile__count">${fmt(nLieux)} lieux · tes repères</span>
        </a></li>
        ${catCards}
      </ul>
    </section>

    ${adSlot('accueil')}

    <div class="two-col reveal">
      <section aria-labelledby="news-titre">
        <div class="section-head">
          <h2 id="news-titre">Dernières actualités</h2>
          <a href="/actualites" class="section-head__link">Toutes les actualités</a>
        </div>
        <ul class="news-mini-list" role="list">${newsItems}</ul>
      </section>
      <section aria-labelledby="guides-titre">
        <div class="section-head">
          <h2 id="guides-titre">Guides</h2>
          <a href="/encyclopedie/guides" class="section-head__link">Tous les guides</a>
        </div>
        <div class="card-grid card-grid--tight">${guides.map((g) => entryCard(g, catById.get('guides'))).join('')}</div>
      </section>
    </div>

    <aside class="notice notice--info" aria-labelledby="fiabilite-titre">
      <h2 id="fiabilite-titre" class="notice__title">Comment lire VC Atlas</h2>
      <p>${statusBadge('confirme')} vient d'une source officielle ou d'un guide publié, cité et daté sur la fiche. ${statusBadge('a-verifier')} est un signalement pas encore recoupé. ${statusBadge('theorie')} reste une hypothèse. ${statusBadge('a-completer')} signale une fiche partielle. Un marqueur en pointillés indique une position approximative. <a href="/encyclopedie/guides/statuts-editoriaux">En savoir plus</a></p>
    </aside>
  </div>`;

  /** Bloc « Reprendre » : récents et progression, uniquement s'il y a des données. */
  function mount(root) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Chiffres qui défilent dans le bandeau.
    if (!reduce) {
      root.querySelectorAll('[data-count]').forEach((el) => {
        const target = Number(el.dataset.count);
        if (!(target > 9)) return;
        const t0 = performance.now();
        const step = (t) => {
          const p = Math.min(1, (t - t0) / 1100);
          el.textContent = fmt(Math.round(target * (1 - (1 - p) ** 3)));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    }
    // Parallaxe légère du coucher de soleil.
    let onScroll = null;
    const hero = root.querySelector('.hero');
    if (!reduce && hero) {
      let raf = 0;
      onScroll = () => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          const y = Math.min(window.scrollY, 600);
          hero.style.setProperty('--py', y.toFixed(0));
        });
      };
      window.addEventListener('scroll', onScroll, { passive: true });
    }
    // Apparition douce des sections au défilement.
    let io = null;
    if (!reduce && 'IntersectionObserver' in window) {
      io = new IntersectionObserver((entries) => entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      }), { rootMargin: '0px 0px -8% 0px' });
      root.querySelectorAll('.reveal').forEach((el) => io.observe(el));
    } else root.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));

    const box = root.querySelector('[data-resume]');
    const draw = () => {
      const recent = getRecent().map((r) => byRef.get(r)).filter(Boolean).slice(0, 4);
      const done = new Set(getDone());
      const nFav = getFavorites().length;
      const nPins = getPins().length;
      if (!recent.length && !done.size && !nFav && !nPins) {
        box.innerHTML = '';
        return;
      }
      const realMarkers = map.marqueurs.filter((m) => !m.exemple);
      const tracked = all.filter((e) => TRACKED.includes(e.categorie) && !e.exemple);
      box.innerHTML = `<section class="resume" aria-labelledby="resume-titre">
        <div class="section-head"><h2 id="resume-titre">Reprendre</h2><a class="section-head__link" href="/profil">Profil</a></div>
        <div class="resume__grid">
          <div class="card">
            ${progressBar(realMarkers.filter((m) => done.has(`lieu:${m.id}`)).length, realMarkers.length, 'Lieux visités')}
            ${progressBar(tracked.filter((e) => done.has(`fiche:${e.ref}`)).length, tracked.length, 'Activités et missions faites')}
            <p class="small muted">${nFav} favori${nFav > 1 ? 's' : ''} · ${nPins} repère${nPins > 1 ? 's' : ''} personnel${nPins > 1 ? 's' : ''}</p>
          </div>
          ${recent.length ? `<div class="card"><h3 class="card__title">Consultés récemment</h3><ul class="link-list">${recent.map((e) => `<li><a href="${entryUrl(e.ref)}">${esc(e.titre)}</a> <span class="small muted">· ${esc(catById.get(e.categorie)?.singulier || '')}</span></li>`).join('')}</ul></div>` : ''}
        </div>
      </section>`;
    };
    draw();
    document.addEventListener('donnees:change', draw);
    return () => { document.removeEventListener('donnees:change', draw); io?.disconnect(); if (onScroll) window.removeEventListener('scroll', onScroll); };
  }

  return {
    title: null,
    description:
      'VC Atlas, la carte et le wiki non officiels de GTA 6 en français : carte de Leonida, personnages, activités, guides et actualités sourcées, avec suivi de progression.',
    html,
    mount
  };
}
