// Progression (« 100 % Club ») : compteurs par collection, dernières trouvailles et badges VC Atlas.
// Le pourcentage global ne compte que les fiches du répertoire, dont le total est connu.
import { getRepertoire, getAllEntries, getMapData } from '../data.js';
import { esc, progressBar, TRACKED } from '../ui.js';
import { getDone, isFound, getPins, getFavorites } from '../store.js';
import { GROUPS, itemsOfGroup } from '../collections-data.js';

export async function progressionView() {
  const [rep, { cats, all }, map] = await Promise.all([getRepertoire(), getAllEntries(), getMapData()]);
  const items = rep.items || [];
  const byId = new Map(items.map((i) => [i.id, i]));
  const catById = new Map(cats.map((c) => [c.id, c]));

  const html = `<div class="container stack-lg">
    <header class="page-head">
      <h1>Progression</h1>
      <p class="page-head__lead">Ce que tu as trouvé, ce qu'il te reste, et tes badges. Les badges sont ceux de VC Atlas, pas des trophées du jeu.</p>
    </header>
    <div data-prog></div>
  </div>`;

  function mount(root) {
    const box = root.querySelector('[data-prog]');
    function draw() {
      const done = new Set(getDone());
      const found = items.filter((i) => isFound(i.id, done));
      const pct = items.length ? Math.round((found.length / items.length) * 100) : 0;
      const groups = GROUPS.map((g) => {
        const list = itemsOfGroup(g, items);
        return { g, list, n: list.filter((i) => isFound(i.id, done)).length };
      }).filter((x) => x.list.length);

      const realMarkers = map.marqueurs.filter((m) => !m.exemple);
      const visited = realMarkers.filter((m) => done.has(`lieu:${m.id}`)).length;
      const tracked = TRACKED.map((c) => {
        const list = all.filter((e) => e.categorie === c && !e.exemple);
        return list.length ? progressBar(list.filter((e) => done.has(`fiche:${e.ref}`)).length, list.length, catById.get(c)?.nom || c) : '';
      }).join('');

      // Dernières trouvailles : ordre d'ajout dans la liste « fait ».
      const recents = [...done].filter((k) => k.startsWith('rep:')).reverse().map((k) => byId.get(k.slice(4))).filter(Boolean).slice(0, 6);

      const complete = (id) => groups.find((x) => x.g.id === id && x.n === x.list.length);
      const badges = [
        { icone: '🧭', nom: 'Premier pas', texte: 'Trouver un premier élément.', ok: found.length >= 1 },
        { icone: '🗺️', nom: 'Explorateur', texte: 'Trouver 10 éléments.', ok: found.length >= 10 },
        { icone: '🏅', nom: 'Collectionneur', texte: 'Trouver 50 éléments.', ok: found.length >= 50 },
        { icone: '📍', nom: 'Arpenteur', texte: 'Visiter 10 lieux de la carte.', ok: visited >= 10 },
        { icone: '🏎️', nom: 'Garage complet', texte: 'Tout le Garage.', ok: !!complete('garage') },
        { icone: '🐾', nom: 'Naturaliste', texte: 'Toute la Faune.', ok: !!complete('faune') },
        { icone: '🔫', nom: 'Armurier', texte: 'Tout l\'Arsenal.', ok: !!complete('arsenal') },
        { icone: '🛸', nom: 'Chasseur de secrets', texte: 'Le Skunk Ape et l\'OVNI.', ok: isFound('skunk-ape', done) && isFound('ovni', done) },
        { icone: '📌', nom: 'Cartographe', texte: 'Poser 5 repères personnels.', ok: getPins().length >= 5 }
      ];
      const nBadges = badges.filter((b) => b.ok).length;

      box.innerHTML = `<div class="stack-lg">
        <section class="card prog-hero" aria-labelledby="prog-global">
          <div class="prog-ring" style="--p:${pct}" role="img" aria-label="${pct} % du répertoire trouvé"><span>${pct}<small>%</small></span></div>
          <div>
            <h2 id="prog-global">${found.length} / ${items.length} trouvés</h2>
            <p class="muted">${found.length ? (found.length === items.length ? 'Répertoire complet. Respect.' : `Il te reste ${items.length - found.length} éléments à trouver.`) : 'Reprends ton exploration : coche ce que tu trouves sur la carte ou dans Collections.'}</p>
            <p class="small muted">${nBadges} badge${nBadges > 1 ? 's' : ''} · ${visited} lieu${visited > 1 ? 'x' : ''} visité${visited > 1 ? 's' : ''} · ${getFavorites().length} favori${getFavorites().length > 1 ? 's' : ''}</p>
            <p><a class="btn btn--primary btn--small" href="/collections">Ouvrir les collections</a> <a class="btn btn--ghost btn--small" href="/carte">Reprendre l'exploration</a></p>
          </div>
        </section>

        <section aria-labelledby="prog-coll" class="stack-md">
          <h2 id="prog-coll">Par collection</h2>
          <ul class="prog-groups" role="list">${groups.map(({ g, list, n }) => `<li class="card prog-group" style="--c:${g.couleur}">
            <a href="/collections?c=${g.id}" class="prog-group__link"><span aria-hidden="true">${g.icone}</span> ${esc(g.nom)}</a>
            ${progressBar(n, list.length, g.nom)}
            ${n === list.length ? '<p class="small prog-group__done">Collection complète ✓</p>' : `<p class="small muted">Plus que ${list.length - n}</p>`}
          </li>`).join('')}</ul>
        </section>

        <div class="carnet-grid">
          <section class="card" aria-labelledby="prog-recents">
            <h2 id="prog-recents">Dernières trouvailles</h2>
            ${recents.length ? `<ul class="link-list">${recents.map((i) => `<li><a href="/carte?lieu=${encodeURIComponent(i.id)}">${esc(i.titre)}</a> <span class="small muted">· ${esc(i.rarete || '')}</span></li>`).join('')}</ul>` : '<p class="muted">Rien pour l\'instant. Ajouté à ta collection : ce message apparaîtra ici.</p>'}
          </section>
          <section class="card" aria-labelledby="prog-autres">
            <h2 id="prog-autres">Carte et missions</h2>
            <div class="progress-stack">${progressBar(visited, realMarkers.length, 'Lieux visités (sélection VC Atlas)')}${tracked}</div>
          </section>
        </div>

        <section aria-labelledby="prog-badges" class="stack-md">
          <h2 id="prog-badges">Badges VC Atlas <span class="muted">(${nBadges} / ${badges.length})</span></h2>
          <ul class="badge-grid" role="list">${badges.map((b) => `<li class="badge-tile${b.ok ? ' is-ok' : ''}">
            <span class="badge-tile__icon" aria-hidden="true">${b.ok ? b.icone : '🔒'}</span>
            <span class="badge-tile__name">${esc(b.nom)}</span>
            <span class="badge-tile__text small">${esc(b.texte)}</span>
            <span class="visually-hidden">${b.ok ? 'Obtenu' : 'Pas encore obtenu'}</span>
          </li>`).join('')}</ul>
        </section>
      </div>`;
    }
    document.addEventListener('donnees:change', draw);
    draw();
    return () => document.removeEventListener('donnees:change', draw);
  }

  return {
    title: 'Progression',
    description: 'Ta progression dans GTA 6 avec VC Atlas : éléments trouvés par collection, dernières trouvailles et badges.',
    noindex: true,
    html,
    mount
  };
}
