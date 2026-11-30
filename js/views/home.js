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
  <div class="container stack-lg home-top">
    <header class="page-head home-head">
      <p class="home-head__status"><span class="live-dot" aria-hidden="true"></span> ${esc(home.statutJeu || 'GTA 6')}</p>
      <h1>Atlas de Leonida</h1>
      <ul class="home-head__stats" role="list">
        <li><strong data-count="${nLieux}">${fmt(nLieux)}</strong> lieux</li>
        <li><strong data-count="${(map.regions || []).length}">${(map.regions || []).length}</strong> régions</li>
        <li><strong data-count="${nFiches + repTotal}">${nFiches + repTotal}</strong> fiches</li>
      </ul>
    </header>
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
