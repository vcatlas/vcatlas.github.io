// Découvertes : secrets et missions, guides, actualités et accès au wiki.
import { getRepertoire, getAllEntries, getNews } from '../data.js';
import { esc, statusBadge, spoilerBadge, entryCard, timeTag, formatDate, SPOILERS, getSpoilerPref } from '../ui.js';
import { illustration, catArt } from '../illustrations.js';

export async function decouvertesView() {
  const [rep, { cats, all }, news] = await Promise.all([getRepertoire(), getAllEntries(), getNews()]);
  const secrets = (rep.items || []).filter((i) => i.categorie === 'quetes');
  const catById = new Map(cats.map((c) => [c.id, c]));
  const guides = all.filter((e) => e.categorie === 'guides' && !e.exemple).slice(0, 6);
  const wikiCats = cats.filter((c) => c.id !== 'guides');

  const html = `<div class="container stack-lg">
    <header class="page-head">
      <h1>Découvertes</h1>
      <p class="page-head__lead">Secrets, missions annexes, guides et nouveautés vérifiées. Chaque fiche indique sa source et sa date de vérification.</p>
    </header>

    <p class="notice notice--info notice--tight small">Spoilers : tu vois actuellement jusqu'au niveau « ${esc(SPOILERS[getSpoilerPref()].label)} » sans clic. <a href="/profil#reglages">Changer dans le profil</a></p>

    <section aria-labelledby="dec-secrets" class="stack-md">
      <div class="section-head"><h2 id="dec-secrets">Secrets et missions</h2><a class="section-head__link" href="/carte?type=quetes">Sur la carte</a></div>
      <ul class="coll-grid coll-grid--secrets" role="list" data-stagger>${secrets.map((i) => `<li class="coll-card is-found">
        <a class="coll-card__link" href="/carte?lieu=${encodeURIComponent(i.id)}">
          <span class="coll-card__art" aria-hidden="true">${illustration(i)}</span>
          <span class="coll-card__body">
            <span class="coll-card__title">${esc(i.titre)}</span>
            <span class="coll-card__sub">${esc(i.sousTitre || '')}</span>
            <span class="coll-card__meta">${statusBadge(i.statut)}${spoilerBadge(i.spoiler)}</span>
            ${i.verifieLe ? `<span class="small muted">Vérifié le ${formatDate(i.verifieLe)}</span>` : ''}
          </span>
        </a></li>`).join('')}</ul>
    </section>

    <section aria-labelledby="dec-guides">
      <div class="section-head"><h2 id="dec-guides">Guides</h2><a class="section-head__link" href="/encyclopedie/guides">Tous les guides</a></div>
      <div class="card-grid card-grid--tight">${guides.map((g) => entryCard(g, catById.get('guides'))).join('')}</div>
    </section>

    <section aria-labelledby="dec-news">
      <div class="section-head"><h2 id="dec-news">Nouveautés</h2><a class="section-head__link" href="/actualites">Toutes les actualités</a></div>
      <ul class="news-mini-list" role="list">${news.slice(0, 4).map((n) => `<li class="news-mini">
        <p class="news-mini__date">${timeTag(n.date)} ${statusBadge(n.statut)}</p>
        <h3 class="news-mini__title"><a href="/actualites#${esc(n.id)}">${esc(n.titre)}</a></h3>
      </li>`).join('')}</ul>
    </section>

    <section aria-labelledby="dec-wiki">
      <div class="section-head"><h2 id="dec-wiki">Le wiki</h2><a class="section-head__link" href="/encyclopedie">Vue d'ensemble</a></div>
      <ul class="cat-grid" role="list">${wikiCats.map((c) => {
        const n = all.filter((e) => e.categorie === c.id && !e.exemple).length;
        return `<li><a class="cat-tile" href="/encyclopedie/${esc(c.id)}"><span class="cat-tile__icon cat-tile__icon--art" aria-hidden="true">${catArt(c.id)}</span><span class="cat-tile__name">${esc(c.nom)}</span><span class="cat-tile__count">${n} fiche${n > 1 ? 's' : ''}</span></a></li>`;
      }).join('')}</ul>
    </section>
  </div>`;

  return {
    title: 'Découvertes',
    description: 'Secrets, easter eggs, missions annexes, guides et actualités de GTA 6, sourcés et datés.',
    html
  };
}
