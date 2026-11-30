import { getNews } from '../data.js';
import { esc, breadcrumb, statusBadge, timeTag, entryUrl, emptyState } from '../ui.js';

export async function newsView() {
  const news = await getNews();
  const items = news
    .map(
      (n) => `<li><article class="card news-card" id="${esc(n.id)}" aria-labelledby="t-${esc(n.id)}">
        <p class="news-card__meta">${timeTag(n.date)} ${statusBadge(n.statut)}</p>
        <h2 class="card__title" id="t-${esc(n.id)}">${esc(n.titre)}</h2>
        <p>${esc(n.resume)}</p>
        <p class="small">
          ${n.sources?.length
            ? `Source${n.sources.length > 1 ? 's' : ''} : ${n.sources.map((s) => `<a href="${esc(s.url)}" rel="noopener" target="_blank">${esc(s.nom)}<span class="visually-hidden"> (nouvel onglet)</span></a>`).join(', ')}`
            : '<span class="muted">Source non renseignée</span>'}
          ${n.lien ? ` · <a href="${entryUrl(n.lien)}">Fiche associée</a>` : ''}
        </p>
      </article></li>`
    )
    .join('');

  return {
    title: 'Actualités',
    description: 'Annonces officielles et repères sur GTA 6, datés et sourcés.',
    html: `<div class="container stack-lg">
      ${breadcrumb([{ label: 'Accueil', href: '/' }, { label: 'Actualités' }])}
      <header class="page-head">
        <h1>Actualités</h1>
        <p class="page-head__lead">Annonces datées et sourcées, de la plus récente à la plus ancienne. Les informations non recoupées sont marquées « à confirmer ».</p>
      </header>
      ${news.length ? `<ol class="news-list" role="list">${items}</ol>` : emptyState({ titre: 'Aucune actualité', texte: 'Les annonces apparaîtront ici dès qu\'elles seront ajoutées.' })}
    </div>`
  };
}
