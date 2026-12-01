// Accueil façon écran de téléphone : la ville la nuit, puis tes collections
// en grandes icônes d'appli (une touche = la collection), et les dernières nouvelles.
import { getNews, getRepertoire } from '../data.js';
import { esc, timeTag } from '../ui.js';
import { getDone, isFound } from '../store.js';
import { GROUPS, itemsOfGroup } from '../collections-data.js';
import { bannerArt } from '../illustrations.js';
import { mountInstall } from '../install.js';

export async function homeView() {
  const [rep, news] = await Promise.all([getRepertoire(), getNews()]);
  const items = rep.items || [];
  const groups = GROUPS.map((g) => ({ g, list: itemsOfGroup(g, items) }));

  const html = `<div class="container feed">
    <section class="cityhero" aria-label="Leonida la nuit">
      <div class="cityhero__img" aria-hidden="true"></div>
      <div class="cityhero__txt">
        <p class="cityhero__kick">Ce soir à Leonida</p>
        <h1 class="cityhero__title">Qu'est-ce que tu chasses&nbsp;?</h1>
      </div>
    </section>
    <nav class="apps" aria-label="Carte et collections">
      <a class="apps__map" href="/carte">
        <span class="apps__map-txt"><strong>Carte de Leonida</strong><small>Tous les lieux, et où trouver chaque cible</small></span>
        <span class="apps__map-go" aria-hidden="true">Ouvrir</span>
      </a>
      <ul class="apps__grid" role="list" data-apps></ul>
    </nav>
    <aside class="install" data-install hidden aria-label="Installer l'application"></aside>
    <section class="quick" aria-labelledby="quick-titre">
      <h2 id="quick-titre" class="feed-list__title">Les plus demandés</h2>
      <ul class="quick__list" role="list">
        <li><a class="quick__item" href="/carte?lieu=codes-de-triche"><strong>Codes de triche</strong><small>Argent, armes, santé : les combinaisons</small></a></li>
        <li><a class="quick__item" href="/carte?lieu=truffade-thrax-andrew-node"><strong>La voiture la plus rapide</strong><small>Truffade Thrax : où la voler</small></a></li>
        <li><a class="quick__item" href="/encyclopedie/guides/armes-gratuites-debut"><strong>Armes gratuites</strong><small>Bien s'équiper dès le chapitre 1</small></a></li>
        <li><a class="quick__item" href="/encyclopedie/guides/voler-des-voitures"><strong>Voler et revendre</strong><small>Outils, Randy, commandes</small></a></li>
        <li><a class="quick__item" href="/carte?lieu=ovni"><strong>L'OVNI</strong><small>Le secret le plus cherché</small></a></li>
        <li><a class="quick__item" href="/encyclopedie/guides/bien-demarrer"><strong>Bien démarrer</strong><small>Les bons réflexes à Leonida</small></a></li>
      </ul>
    </section>
    <section class="feed-news" aria-labelledby="news-titre">
      <h2 id="news-titre" class="feed-list__title">Quoi de neuf à Leonida</h2>
      <ul class="feed-news__list" role="list">${news.slice(0, 3).map((n) => `<li><a href="/actualites#${esc(n.id)}"><span class="feed-news__date">${timeTag(n.date)}</span><span class="feed-news__t">${esc(n.titre)}</span></a></li>`).join('')}</ul>
      <p class="feed-news__more"><a href="/decouvertes">Guides, secrets et wiki</a></p>
    </section>
  </div>`;

  function mount(root) {
    function draw() {
      const done = new Set(getDone());
      root.querySelector('[data-apps]').innerHTML = groups.map(({ g, list }) => {
        const n = list.filter((i) => isFound(i.id, done)).length;
        const complete = list.length && n === list.length;
        const style = `--g1:${g.theme[0]};--g2:${g.theme[1]}${g.cover ? `;--cover:url(${g.cover})` : ''}`;
        return `<li><a class="app${g.cover ? ' has-cover' : ''}${complete ? ' is-complete' : ''}" data-tilt="12" href="/collections?c=${g.id}" style="${style}">
          <span class="app__icon" aria-hidden="true">${g.cover ? '' : bannerArt(g.id)}${complete ? '<span class="app__check">✓</span>' : ''}</span>
          <span class="app__name">${esc(g.nom)}</span>
          <span class="app__n">${list.length ? `${n}/${list.length}` : 'Bientôt'}</span>
        </a></li>`;
      }).join('');
    }

    draw();
    const stopInstall = mountInstall(root);
    document.addEventListener('donnees:change', draw);
    return () => { stopInstall(); document.removeEventListener('donnees:change', draw); };
  }

  return {
    title: null,
    description: 'VC Atlas, le compagnon non officiel de GTA 6 : carte de Leonida, véhicules, animaux et secrets à collectionner, avec suivi de ta progression.',
    html,
    mount
  };
}
