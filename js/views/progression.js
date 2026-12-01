// Progression (« 100 % Club ») : compteurs par collection, dernières trouvailles et badges VC Atlas.
// Le pourcentage global ne compte que les fiches du répertoire, dont le total est connu.
import { getRepertoire, getAllEntries, getMapData } from '../data.js';
import { esc, progressBar, TRACKED } from '../ui.js';
import { getDone, isFound, getPins, getFavorites } from '../store.js';
import { GROUPS, itemsOfGroup } from '../collections-data.js';
import { staggerIn, fillBars } from '../motion.js';
import { sketchIcon, bannerArt } from '../illustrations.js';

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
    let achTab = 'encours';
    box.addEventListener('click', (e) => {
      const t = e.target.closest('[data-ach]');
      if (!t || t.dataset.ach === achTab) return;
      achTab = t.dataset.ach;
      draw();
      staggerIn(box.querySelector('.ach-section'));
      fillBars(box.querySelector('.ach-section'));
    });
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

      const grp = (id) => groups.find((x) => x.g.id === id) || { n: 0, list: [] };
      const badge = (icone, nom, texte, cur, max) => ({ icone, nom, texte, cur: Math.min(cur, max), max, ok: max > 0 && cur >= max });
      const badges = [
        badge('boussole', 'Premier pas', 'Trouve un premier élément.', found.length, 1),
        badge('cartepliee', 'Explorateur', 'Trouve 10 éléments.', found.length, 10),
        badge('trophee', 'Collectionneur', 'Trouve 50 éléments.', found.length, 50),
        badge('repere', 'Arpenteur', 'Visite 10 lieux de la carte.', visited, 10),
        badge('voiture', 'Garage complet', 'Trouve tous les véhicules du Garage.', grp('garage').n, grp('garage').list.length),
        badge('reptile', 'Naturaliste', 'Observe toute la Faune.', grp('faune').n, grp('faune').list.length),
        badge('arme', 'Armurier', 'Complète l’Arsenal.', grp('arsenal').n, grp('arsenal').list.length),
        badge('ovni', 'Chasseur de secrets', 'Trouve le Skunk Ape et l’OVNI.', Number(isFound('skunk-ape', done)) + Number(isFound('ovni', done)), 2),
        badge('carnet', 'Cartographe', 'Pose 5 repères personnels.', getPins().length, 5)
      ];
      const nBadges = badges.filter((b) => b.ok).length;
      const ach = (b) => `<li class="ach${b.ok ? ' is-ok' : ''}">
            <span class="ach__icon" aria-hidden="true">${sketchIcon(b.icone)}</span>
            <span class="ach__body">
              <span class="ach__name">${esc(b.nom)}</span>
              <span class="ach__text">${esc(b.texte)}</span>
              <span class="progress__track ach__bar" role="progressbar" aria-label="${esc(b.nom)}" aria-valuemin="0" aria-valuemax="${b.max}" aria-valuenow="${b.cur}"><span style="width:${b.max ? Math.round((b.cur / b.max) * 100) : 0}%"></span></span>
            </span>
            <span class="ach__count">${b.ok ? 'Obtenu ✓' : `${b.cur} / ${b.max}`}</span>
          </li>`;
      box.innerHTML = `<div class="stack-lg">
        <section class="card prog-hero" aria-labelledby="prog-global">
          <div class="prog-ring" style="--p:${pct}" role="img" aria-label="${pct} % du répertoire trouvé"><span><b data-ring-num>${pct}</b><small>%</small></span></div>
          <div>
            <h2 id="prog-global">${found.length} / ${items.length} trouvés</h2>
            <p class="muted">${found.length ? (found.length === items.length ? 'Répertoire complet. Respect.' : `Il te reste ${items.length - found.length} éléments à trouver.`) : 'Reprends ton exploration : coche ce que tu trouves sur la carte ou dans Collections.'}</p>
            <p class="small muted">${nBadges} badge${nBadges > 1 ? 's' : ''} · ${visited} lieu${visited > 1 ? 'x' : ''} visité${visited > 1 ? 's' : ''} · ${getFavorites().length} favori${getFavorites().length > 1 ? 's' : ''}</p>
            <p><a class="btn btn--primary btn--small" href="/collections">Ouvrir les collections</a> <a class="btn btn--ghost btn--small" href="/carte">Reprendre l'exploration</a></p>
          </div>
        </section>

        <section aria-labelledby="prog-coll" class="stack-md">
          <h2 id="prog-coll">Par collection</h2>
          <ul class="prog-groups" role="list" data-stagger>${groups.map(({ g, list, n }) => `<li class="card prog-group" style="--c:${g.theme[0]};--g1:${g.theme[0]};--g2:${g.theme[1]}"><span class="prog-group__art${g.cover ? ' has-cover' : ''}" aria-hidden="true"${g.cover ? ` style="--cover:url(${g.cover})"` : ''}>${g.cover ? '' : bannerArt(g.id)}</span>
            <a href="/collections?c=${g.id}" class="prog-group__link">${esc(g.nom)}</a>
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

        <section aria-labelledby="prog-badges" class="stack-md ach-section">
          <div class="ach-head">
            <h2 id="prog-badges" class="ach-title">Succès VC Atlas <span>${nBadges} / ${badges.length}</span></h2>
            <div class="seg" role="group" aria-label="Filtrer les succès">
              <button type="button" class="seg__btn" data-ach="encours" aria-pressed="${achTab === 'encours'}">En cours</button>
              <button type="button" class="seg__btn" data-ach="obtenus" aria-pressed="${achTab === 'obtenus'}">Obtenus</button>
            </div>
          </div>
          ${(() => {
            const list = badges.filter((x) => (achTab === 'obtenus' ? x.ok : !x.ok));
            return list.length
              ? `<ul class="ach-list" role="list" data-stagger>${list.map(ach).join('')}</ul>`
              : `<p class="muted">${achTab === 'obtenus' ? 'Aucun succès pour l’instant. Coche ta première trouvaille pour débloquer « Premier pas ».' : 'Tous les succès sont obtenus. Respect.'}</p>`;
          })()}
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
