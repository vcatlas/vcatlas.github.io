import { getAllEntries, getMapData } from '../data.js';
import {
  esc, normalize, statusBadge, exampleBadge, breadcrumb, entryCard, emptyState,
  imageFigure, sourcesList, favButton, entryUrl, timeTag, STATUTS, debounce,
  doneButton, progressBar, TRACKED, catTabs, spoilerHidden, spoilerBadge
} from '../ui.js';
import { isDone, pushRecent } from '../store.js';
import { adSlot } from '../ads.js';
import { notFoundView } from './pages.js';

// ---------------------------------------------------------------------------
// Vue d'ensemble
export async function encyclopediaView() {
  const { cats, all } = await getAllEntries();
  const tiles = cats
    .map((c) => {
      const list = all.filter((e) => e.categorie === c.id);
      const count = (s) => list.filter((e) => e.statut === s && !e.exemple).length;
      const real = list.filter((e) => !e.exemple).length;
      return `<li class="card cat-card">
        <h2 class="card__title"><a class="card__link" href="/encyclopedie/${esc(c.id)}"><span aria-hidden="true">${esc(c.icone)}</span> ${esc(c.nom)}</a></h2>
        <p class="card__text">${esc(c.description)}</p>
        <p class="cat-card__stats">
          ${real ? `<span>${real} fiche${real > 1 ? 's' : ''}</span>` : '<span>Aucune fiche pour l\'instant (modèle disponible)</span>'}
          ${count('confirme') ? `<span class="status status--confirme">${count('confirme')} confirmée${count('confirme') > 1 ? 's' : ''}</span>` : ''}
          ${count('a-verifier') ? `<span class="status status--a-verifier">${count('a-verifier')} à vérifier</span>` : ''}
          ${count('a-completer') ? `<span class="status status--a-completer">${count('a-completer')} à compléter</span>` : ''}
        </p>
      </li>`;
    })
    .join('');

  return {
    title: 'Encyclopédie',
    description: 'Personnages, lieux, véhicules, armes, activités, missions et guides de GTA 6, avec sources et statut éditorial.',
    html: `<div class="container stack-lg">
      ${breadcrumb([{ label: 'Accueil', href: '/' }, { label: 'Encyclopédie' }])}
      ${catTabs(cats, '')}
      <header class="page-head">
        <h1>Encyclopédie</h1>
        <p class="page-head__lead">Toutes les fiches de VC Atlas, classées par catégorie. Les fiches non confirmées sont signalées comme telles.</p>
      </header>
      <ul class="card-grid" role="list">${tiles}</ul>
    </div>`
  };
}

// ---------------------------------------------------------------------------
// Liste d'une catégorie, avec filtres
export async function categoryView({ params, query }) {
  const [catId] = params;
  const { cats, all } = await getAllEntries().catch((err) => {
    throw err;
  });
  const cat = cats.find((c) => c.id === catId);
  if (!cat) return notFoundView('Cette catégorie n\'existe pas.');

  const entries = all.filter((e) => e.categorie === catId);
  const q0 = query.get('q') || '';
  const s0 = query.get('statut') || '';
  const t0 = query.get('tri') === 'maj' ? 'maj' : 'titre';
  const isGuides = catId === 'guides';
  const tracked = TRACKED.includes(catId);
  const trackable = entries.filter((e) => !e.exemple);

  const html = `<div class="container stack-lg">
    ${breadcrumb(isGuides
      ? [{ label: 'Accueil', href: '/' }, { label: 'Guides et astuces' }]
      : [{ label: 'Accueil', href: '/' }, { label: 'Encyclopédie', href: '/encyclopedie' }, { label: cat.nom }])}
    ${catTabs(cats, cat.id)}
    <header class="page-head">
      <h1><span aria-hidden="true">${esc(cat.icone)}</span> ${esc(cat.nom)}</h1>
      <p class="page-head__lead">${esc(cat.description)}</p>
    </header>

    <form class="filters" data-filters role="search" aria-label="Filtrer les ${esc(cat.nom.toLowerCase())}">
      <div class="field">
        <label for="f-q">Filtrer par mot-clé</label>
        <input id="f-q" name="q" type="search" value="${esc(q0)}" autocomplete="off">
      </div>
      <div class="field">
        <label for="f-statut">Statut</label>
        <select id="f-statut" name="statut">
          <option value="">Tous les statuts</option>
          ${Object.entries(STATUTS).map(([k, v]) => `<option value="${k}"${k === s0 ? ' selected' : ''}>${v.label}</option>`).join('')}
        </select>
      </div>
      <div class="field">
        <label for="f-tri">Trier par</label>
        <select id="f-tri" name="tri">
          <option value="titre"${t0 === 'titre' ? ' selected' : ''}>Titre (A → Z)</option>
          <option value="maj"${t0 === 'maj' ? ' selected' : ''}>Dernière mise à jour</option>
        </select>
      </div>
      ${tracked ? '<label class="switch"><input type="checkbox" name="cacher"> Masquer ce qui est fait</label>' : ''}
    </form>
    ${tracked ? '<div data-progress></div>' : ''}
    <p class="results-count" data-count role="status" aria-live="polite"></p>
    <div class="card-grid" data-list></div>
    ${adSlot('liste')}
  </div>`;

  function mount(root) {
    const form = root.querySelector('[data-filters]');
    const listEl = root.querySelector('[data-list]');
    const countEl = root.querySelector('[data-count]');
    form.addEventListener('submit', (e) => e.preventDefault());

    function update() {
      const fd = new FormData(form);
      const q = normalize(fd.get('q'));
      const statut = fd.get('statut');
      const tri = fd.get('tri');
      const cacher = fd.get('cacher') === 'on';
      updateProgress();
      let list = entries.filter((e) => {
        if (cacher && isDone(`fiche:${e.ref}`)) return false;
        if (statut && e.statut !== statut) return false;
        if (!q) return true;
        return normalize([e.titre, e.resume, ...(e.tags || [])].join(' ')).includes(q);
      });
      list = list.sort((a, b) =>
        tri === 'maj'
          ? (b.maj || '').localeCompare(a.maj || '') || a.titre.localeCompare(b.titre, 'fr')
          : Number(a.exemple) - Number(b.exemple) || a.titre.localeCompare(b.titre, 'fr')
      );
      countEl.textContent = `${list.length} fiche${list.length > 1 ? 's' : ''} affichée${list.length > 1 ? 's' : ''} sur ${entries.length}`;
      listEl.innerHTML = list.length
        ? list.map((e) => entryCard(e, cat, { headingLevel: 2 })).join('')
        : emptyState({
            titre: 'Aucune fiche ne correspond',
            texte: 'Essaie un autre mot-clé ou retire le filtre de statut.',
            actions: '<button type="button" class="btn btn--ghost" data-reset>Réinitialiser les filtres</button>'
          });

      const params = new URLSearchParams();
      if (fd.get('q')) params.set('q', fd.get('q'));
      if (statut) params.set('statut', statut);
      if (tri === 'maj') params.set('tri', 'maj');
      const qs = params.toString();
      history.replaceState(null, '', location.pathname + (qs ? `?${qs}` : ''));
    }
    const deb = debounce(update, 150);
    form.addEventListener('input', (e) => (e.target.name === 'q' ? deb() : update()));
    form.addEventListener('change', update);
    function updateProgress() {
      const progress = root.querySelector('[data-progress]');
      if (!progress) return;
      const n = trackable.filter((e) => isDone(`fiche:${e.ref}`)).length;
      progress.innerHTML = progressBar(n, trackable.length, `Ma progression — ${cat.nom.toLowerCase()}`);
    }
    // Sans filtre « masquer », on ne redessine pas la liste (le focus reste sur le bouton).
    const onData = () => (form.cacher?.checked ? update() : updateProgress());
    document.addEventListener('donnees:change', onData);
    listEl.addEventListener('click', (e) => {
      if (e.target.closest('[data-reset]')) {
        form.reset();
        form.q.value = '';
        form.statut.value = '';
        update();
        form.q.focus();
      }
    });
    update();
    return () => document.removeEventListener('donnees:change', onData);
  }

  return {
    title: cat.nom,
    description: `${cat.nom} de GTA 6 : ${cat.description} Fiches sourcées avec statut éditorial.`,
    html,
    mount
  };
}

// ---------------------------------------------------------------------------
// Fiche détaillée
export async function entryView({ params }) {
  const [catId, id] = params;
  const [{ cats, byRef }, map] = await Promise.all([getAllEntries(), getMapData()]);
  const cat = cats.find((c) => c.id === catId);
  const entry = byRef.get(`${catId}/${id}`);
  if (!cat || !entry) return notFoundView('Cette fiche n\'existe pas ou a été déplacée.');

  const catById = new Map(cats.map((c) => [c.id, c]));
  const linked = (entry.liens || []).map((ref) => byRef.get(ref)).filter(Boolean);
  const backlinks = [...byRef.values()].filter((e) => e.ref !== entry.ref && (e.liens || []).includes(entry.ref) && !linked.includes(e));
  const markers = map.marqueurs.filter((m) => m.fiche === entry.ref);
  const isGuides = catId === 'guides';

  const paragraphs = (entry.description || []).map((p) => `<p>${esc(p)}</p>`).join('');
  // Ancien format : spoiler: true = spoiler complet. Le réglage du profil décide s'il est masqué.
  const spoilerLevel = entry.spoiler === true ? 'complet' : entry.spoiler || 'aucun';
  const body = spoilerHidden(spoilerLevel)
    ? `${spoilerBadge(spoilerLevel)}<details class="spoiler"><summary>Afficher le contenu (contient des révélations sur l'histoire)</summary><div class="prose">${paragraphs}</div></details>`
    : `<div class="prose">${paragraphs}</div>`;

  const relatedList = (list) =>
    `<ul class="link-list">${list
      .map((e) => `<li><a href="${entryUrl(e.ref)}">${esc(e.titre)}</a> <span class="muted small">· ${esc(catById.get(e.categorie)?.singulier || '')}</span> ${statusBadge(e.statut)}</li>`)
      .join('')}</ul>`;

  const html = `<div class="container stack-lg">
    ${breadcrumb(isGuides
      ? [{ label: 'Accueil', href: '/' }, { label: 'Guides et astuces', href: '/encyclopedie/guides' }, { label: entry.titre }]
      : [{ label: 'Accueil', href: '/' }, { label: 'Encyclopédie', href: '/encyclopedie' }, { label: cat.nom, href: `/encyclopedie/${cat.id}` }, { label: entry.titre }])}
    ${catTabs(cats, cat.id)}

    <article class="entry" aria-labelledby="entry-titre">
      <header class="entry__head">
        <p class="entry__cat"><span aria-hidden="true">${esc(cat.icone)}</span> ${esc(cat.singulier)}</p>
        <h1 id="entry-titre">${esc(entry.titre)}</h1>
        <div class="entry__badges">${statusBadge(entry.statut)}${exampleBadge(entry.exemple)}</div>
        <p class="entry__lead">${esc(entry.resume || '')}</p>
        <div class="entry__actions">
          ${TRACKED.includes(catId) && !entry.exemple ? doneButton(`fiche:${entry.ref}`, entry.titre) : ''}
          ${favButton(`fiche:${entry.ref}`, entry.titre)}
          ${markers.length ? `<a class="btn btn--primary" href="/carte?lieu=${encodeURIComponent(markers[0].id)}">Voir sur la carte</a>` : ''}
        </div>
      </header>

      ${entry.exemple ? '<p class="notice notice--example"><strong>Fiche d\'exemple.</strong> Elle sert de modèle et ne contient aucune information sur le jeu.</p>' : ''}
      ${entry.statut === 'a-verifier' ? '<p class="notice notice--warn"><strong>À confirmer.</strong> Certaines informations de cette fiche n\'ont pas été recoupées avec une source officielle ou ont pu évoluer.</p>' : ''}

      <div class="entry__layout">
        <div class="entry__main">
          ${body}
          <section aria-labelledby="sources-titre" class="entry__section">
            <h2 id="sources-titre">Sources</h2>
            ${sourcesList(entry.sources)}
          </section>
          ${linked.length ? `<section aria-labelledby="liens-titre" class="entry__section"><h2 id="liens-titre">Fiches liées</h2>${relatedList(linked)}</section>` : ''}
          ${backlinks.length ? `<section aria-labelledby="retro-titre" class="entry__section"><h2 id="retro-titre">Mentionné dans</h2>${relatedList(backlinks)}</section>` : ''}
        </div>
        <aside class="entry__side" aria-label="Informations sur la fiche">
          ${imageFigure(entry.image, entry.titre)}
          <dl class="meta-list">
            <div><dt>Catégorie</dt><dd><a href="/encyclopedie/${esc(cat.id)}">${esc(cat.nom)}</a></dd></div>
            <div><dt>Statut</dt><dd>${statusBadge(entry.statut)}</dd></div>
            ${entry.maj ? `<div><dt>Mise à jour</dt><dd>${timeTag(entry.maj)}</dd></div>` : ''}
            ${entry.tags?.length ? `<div><dt>Mots-clés</dt><dd>${entry.tags.map((t) => `<a class="tag" href="/recherche?q=${encodeURIComponent(t)}">${esc(t)}</a>`).join(' ')}</dd></div>` : ''}
          </dl>
          <p class="small muted">Une erreur ? <a href="/encyclopedie/guides/contribuer">Proposer une correction</a>.</p>
        </aside>
      </div>
    </article>
    ${adSlot('fiche')}
  </div>`;

  return {
    title: entry.titre,
    description: `${entry.resume || entry.titre} — ${cat.singulier} de GTA 6 sur VC Atlas (${STATUTS[entry.statut]?.label.toLowerCase() || ''}).`,
    noindex: Boolean(entry.exemple),
    image: entry.image?.src || undefined,
    html,
    mount: () => {
      if (!entry.exemple) pushRecent(entry.ref);
    }
  };
}
