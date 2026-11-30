// Accueil en « fil » : tes collections en stories (anneau = progression),
// puis une prochaine cible par collection, comme des publications.
import { getNews, getRepertoire } from '../data.js';
import { esc, timeTag, foundControl } from '../ui.js';
import { getDone, isFound } from '../store.js';
import { GROUPS, itemsOfGroup } from '../collections-data.js';
import { illustration, bannerArt, coverArt } from '../illustrations.js';

const FEED_GROUPS = ['garage', 'faune', 'decouvertes', 'arsenal', 'braquages'];

export async function homeView() {
  const [rep, news] = await Promise.all([getRepertoire(), getNews()]);
  const items = rep.items || [];
  const groups = GROUPS.map((g) => ({ g, list: itemsOfGroup(g, items) })).filter((x) => x.list.length);

  const html = `<div class="container feed">
    <section class="cityhero" aria-label="Leonida la nuit">
      <div class="cityhero__img" aria-hidden="true"></div>
      <div class="cityhero__txt">
        <p class="cityhero__kick">Ce soir à Leonida</p>
        <h1 class="cityhero__title">Qu'est-ce que tu chasses&nbsp;?</h1>
        <div class="feed-top" data-feed-top></div>
      </div>
    </section>
    <nav class="stories" aria-label="Tes collections"><ul role="list" data-stories></ul></nav>
    <section class="feed-list" aria-labelledby="feed-titre">
      <h2 id="feed-titre" class="feed-list__title">Tes prochaines cibles</h2>
      <div data-feed></div>
    </section>
    <section class="feed-news" aria-labelledby="news-titre">
      <h2 id="news-titre" class="feed-list__title">Quoi de neuf à Leonida</h2>
      <ul class="feed-news__list" role="list">${news.slice(0, 3).map((n) => `<li><a href="/actualites#${esc(n.id)}"><span class="feed-news__date">${timeTag(n.date)}</span><span class="feed-news__t">${esc(n.titre)}</span></a></li>`).join('')}</ul>
      <p class="feed-news__more"><a href="/decouvertes">Guides, secrets et wiki</a></p>
    </section>
  </div>`;

  function mount(root) {
    // La cible affichée reste la même quand tu coches « Trouvé » : elle ne saute pas au suivant.
    const picked = new Map();

    function draw() {
      const done = new Set(getDone());
      const nFound = items.filter((i) => isFound(i.id, done)).length;
      root.querySelector('[data-feed-top]').innerHTML = `<p class="feed-top__count"><strong>${nFound}</strong> trouvé${nFound > 1 ? 's' : ''} sur ${items.length}</p>
        <a class="feed-top__map" href="/carte">Ouvrir la carte</a>`;

      root.querySelector('[data-stories]').innerHTML = groups.map(({ g, list }) => {
        const n = list.filter((i) => isFound(i.id, done)).length;
        const pct = Math.round((n / list.length) * 100);
        return `<li><a data-tilt="10" class="story${n === list.length ? ' is-complete' : ''}" href="/collections?c=${g.id}" style="--g1:${g.theme[0]};--g2:${g.theme[1]};--p:${pct}">
          <span class="story__ring" aria-hidden="true"><span class="story__face">${bannerArt(g.id)}</span></span>
          <span class="story__name">${esc(g.nom)}</span>
          <span class="story__n">${n}/${list.length}</span>
        </a></li>`;
      }).join('');

      const posts = FEED_GROUPS.map((id) => groups.find((x) => x.g.id === id)).filter(Boolean).map(({ g, list }) => {
        let it = picked.has(g.id) && list.find((x) => x.id === picked.get(g.id));
        if (!it) it = list.find((x) => !isFound(x.id, done));
        if (!it) return '';
        picked.set(g.id, it.id);
        const where = (it.lieux || []).find((l) => l.zone)?.zone || '';
        return `<article class="post" data-tilt="5" style="--g1:${g.theme[0]};--g2:${g.theme[1]}${g.cover ? `;--cover:url(${g.cover})` : ''}">
          <header class="post__head">
            <span class="post__avatar" aria-hidden="true">${bannerArt(g.id)}</span>
            <span><strong>${esc(g.nom)}</strong>${where ? `<small>${esc(where)}</small>` : ''}</span>
          </header>
          <a class="post__pic" href="/carte?lieu=${encodeURIComponent(it.id)}" tabindex="-1" aria-hidden="true">${g.cover ? coverArt(g.id) : illustration(it)}</a>
          <h3 class="post__title"><a href="/carte?lieu=${encodeURIComponent(it.id)}">${esc(it.titre)}</a></h3>
          ${it.sousTitre ? `<p class="post__sub">${esc(it.sousTitre)}</p>` : ''}
          <div class="post__act">${foundControl(it.id, it.titre)}<a class="post__map" href="/carte?lieu=${encodeURIComponent(it.id)}">Voir sur la carte</a></div>
        </article>`;
      }).join('');
      root.querySelector('[data-feed]').innerHTML = posts || '<p class="muted">Tout est trouvé. Leonida n\'a plus de secrets pour toi.</p>';
    }

    draw();
    document.addEventListener('donnees:change', draw);
    return () => document.removeEventListener('donnees:change', draw);
  }

  return {
    title: null,
    description: 'VC Atlas, le compagnon non officiel de GTA 6 : carte de Leonida, véhicules, animaux et secrets à collectionner, avec suivi de ta progression.',
    html,
    mount
  };
}
