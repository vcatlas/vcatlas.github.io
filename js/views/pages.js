import { esc, breadcrumb } from '../ui.js';
import { STATS } from '../config.js';

export function notFoundView(message = 'La page demandée n\'existe pas ou a été déplacée.') {
  return {
    title: 'Page introuvable',
    description: 'Cette page est introuvable sur VC Atlas.',
    noindex: true,
    html: `<div class="container">
      <div class="error-page">
        <p class="error-page__code" aria-hidden="true">404</p>
        <h1>Page introuvable</h1>
        <p>${esc(message)}</p>
        <form class="hero-search hero-search--inline" role="search" action="/recherche" data-search-form>
          <label for="recherche-404" class="visually-hidden">Rechercher dans VC Atlas</label>
          <input id="recherche-404" name="q" type="search" placeholder="Rechercher…">
          <button type="submit" class="btn btn--primary">Rechercher</button>
        </form>
        <p class="error-page__links"><a href="/">Accueil</a> · <a href="/carte">Carte</a> · <a href="/encyclopedie">Encyclopédie</a></p>
      </div>
    </div>`
  };
}

export function errorView(err) {
  const offline = err && err.offline;
  return {
    title: offline ? 'Hors connexion' : 'Erreur de chargement',
    noindex: true,
    html: `<div class="container">
      <div class="error-page" role="alert">
        <p class="error-page__code" aria-hidden="true">${offline ? '⚡' : '!'}</p>
        <h1>${offline ? 'Contenu indisponible hors connexion' : 'Le contenu n\'a pas pu être chargé'}</h1>
        <p>${esc(err?.message || 'Une erreur inattendue s\'est produite.')}</p>
        <p><button type="button" class="btn btn--primary" onclick="location.reload()">Réessayer</button> <a class="btn btn--ghost" href="/">Retour à l'accueil</a></p>
      </div>
    </div>`
  };
}

export function aboutView() {
  return {
    title: 'À propos et sources',
    description: 'Ce qu\'est VC Atlas, comment les informations sont vérifiées, et la politique concernant les images et contenus protégés.',
    html: `<div class="container stack-lg">
      ${breadcrumb([{ label: 'Accueil', href: '/' }, { label: 'À propos' }])}
      <article class="prose prose--page">
        <h1>À propos de VC Atlas</h1>
        <p>VC Atlas est une application <strong>non officielle</strong> pour Grand Theft Auto VI, réalisée par des fans. Elle n'est ni affiliée, ni approuvée par Rockstar Games ou Take-Two Interactive. Grand Theft Auto, GTA, Vice City, Leonida et les noms associés sont des marques ou des créations de leurs propriétaires respectifs, cités ici à titre d'information.</p>

        <h2>Comment les informations sont classées</h2>
        <ul>
          <li><strong>Vérifié</strong> : issu d'une source officielle (site de Rockstar Games, communiqué de Take-Two), d'un guide publié après la sortie ou d'une observation en jeu vérifiable, cité et daté dans la fiche.</li>
          <li><strong>À confirmer</strong> : signalement relayé par la presse ou la communauté, plausible mais non recoupé, ou susceptible d'avoir changé.</li>
          <li><strong>Théorie</strong> : hypothèse de joueurs, présentée comme telle et jamais comme un fait.</li>
          <li><strong>À compléter</strong> : fiche partielle. Les fiches « Exemple » sont des modèles sans information sur le jeu.</li>
        </ul>
        <p>Les rumeurs ne sont jamais présentées comme des faits. Chaque actualité indique sa date et sa source lorsqu'elles sont connues.</p>

        <h2 id="carte">La carte</h2>
        <p>Le fond de carte et plus de 1 200 lieux proviennent de la <strong>carte communautaire <a href="https://map.gtadb.org" rel="noopener" target="_blank">gtadb.org</a></strong>, réalisée par des joueurs et publiée sous licence <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener" target="_blank">Creative Commons Attribution 4.0</a> (« GTA VI Landmarks Data » et « GTA VI Map Tiles », gtadb.org et contributeurs). VC Atlas les a modifiés : seuls les lieux nommés sont conservés, les catégories et régions ont été attribuées par nos soins, les coordonnées converties, et seuls les niveaux de zoom 0 à 4 sont inclus.</p>
        <p>Ce n'est pas la carte officielle de Rockstar Games : les positions sont proches mais pas toujours exactes, et certains noms sont provisoires (statut « à confirmer »). Les lieux de la « Sélection VC Atlas » sont rédigés et sourcés par nos soins ; un marqueur en pointillés indique une position approximative. Tes repères personnels se placent où tu veux.</p>

        <h2>Images et contenus protégés</h2>
        <h3>Partenaire : GTABase</h3>
        <p>Les photos en jeu des véhicules, armes, animaux et personnages proviennent de <strong><a href="https://www.gtabase.com/fr/gta-6/" rel="noopener" target="_blank">GTABase</a></strong>, premier partenaire de VC Atlas, qui nous a autorisés à les reprendre. Chaque photo porte la mention « Photo : GTABase » et renvoie à la page d'origine. Les textes de VC Atlas restent rédigés par nos soins.</p>
        <p>Aucun logo officiel n'est intégré. Les images d'ambiance des collections sont des créations VC Atlas ou des photos libres de droits (Pexels). Une image ne doit être ajoutée que si tu en détiens les droits, si sa licence autorise la réutilisation, ou avec l'autorisation de son auteur, et toujours avec son crédit et sa source. Les emplacements sans image autorisée indiquent « Image à fournir ».</p>

        <h2>Corriger ou compléter</h2>
        <p>Les contenus sont de simples fichiers JSON, décrits dans le guide <a href="/encyclopedie/guides/contribuer">Ajouter ou corriger une fiche</a>.</p>
      </article>
    </div>`
  };
}

export function privacyView() {
  return {
    title: 'Confidentialité',
    description: 'Données enregistrées par VC Atlas : favoris, progression et repères, uniquement dans ton navigateur.',
    html: `<div class="container stack-lg">
      ${breadcrumb([{ label: 'Accueil', href: '/' }, { label: 'Confidentialité' }])}
      <article class="prose prose--page">
        <h1>Confidentialité</h1>
        <p class="muted">Dernière mise à jour : 1er décembre 2026. Cette politique s'applique au site vcatlas.github.io et à l'application Android VC Atlas (com.vcatlas.app), qui affiche le même contenu.</p>
        <h2>En résumé</h2>
        ${STATS.goatcounter ? `<p><strong>VC Atlas ne collecte aucune donnée personnelle.</strong> Pas de compte, pas de publicité, pas de cookie. Seul un compteur de visites anonyme nous dit combien de pages sont vues (détails plus bas). Tes favoris, ta progression et tes repères ne quittent jamais ton appareil.</p>` : `<p><strong>VC Atlas ne collecte aucune donnée personnelle.</strong> Pas de compte, pas de publicité, pas de mesure d'audience, pas de cookie de suivi. Rien de ce que tu fais dans l'appli n'est envoyé à nous ni à un tiers.</p>`}
        <h2>Ce que VC Atlas enregistre</h2>
        <ul>
          <li><strong>Tes favoris, ta progression, tes repères personnels et tes dernières fiches consultées</strong>, uniquement dans le stockage local de ton navigateur (localStorage). Rien n'est envoyé à un serveur.</li>
          <li><strong>Les captures que tu ajoutes à tes repères</strong>, réduites puis rangées dans la base locale de ton navigateur (IndexedDB). Elles ne quittent jamais ton appareil et ne sont pas incluses dans la sauvegarde.</li>
          <li><strong>Tes réglages</strong> (thème, niveau de spoilers), dans le stockage local.</li>
          <li><strong>Une copie des pages consultées</strong>, dans le cache de ton navigateur, pour permettre la consultation hors connexion.</li>
        </ul>
        <p>Ces données ne quittent pas ton appareil : nous n'y avons pas accès. VC Atlas n'utilise ni compte utilisateur, ni publicité, ni cookie${STATS.goatcounter ? '' : ', ni outil de mesure d’audience'}.</p>${STATS.goatcounter ? `
        <h2>Compteur de visites anonyme</h2>
        <p>Pour savoir quelles pages servent et d’où viennent les visiteurs, VC Atlas utilise <a href="https://www.goatcounter.com" rel="noopener" target="_blank">GoatCounter</a>, un compteur sans cookie. À chaque page vue, il reçoit : l’adresse de la page, son titre, le site d’où tu arrives (par exemple TikTok ou Google), la taille de l’écran, le navigateur et le pays déduit de la connexion. Il ne garde ni ton adresse IP, ni aucun identifiant, et ne peut pas te suivre d’un site à l’autre. Les chiffres ne sont vus qu’en total (ex. « 120 visites aujourd’hui »), jamais par personne. Voir la <a href="https://www.goatcounter.com/help/privacy" rel="noopener" target="_blank">politique de GoatCounter</a>.</p>` : ''}
        <h2>Ce que le serveur voit</h2>
        <p>Le site est hébergé par GitHub Pages. Comme pour tout site web, l'hébergeur reçoit les informations techniques nécessaires pour afficher les pages (adresse IP, type de navigateur). VC Atlas ne les consulte pas et ne les exploite pas. Voir la <a href="https://docs.github.com/fr/site-policy/privacy-policies/github-general-privacy-statement" rel="noopener" target="_blank">déclaration de confidentialité de GitHub</a>.</p>
        <h2>Enfants</h2>
        <p>VC Atlas parle d'un jeu déconseillé aux moins de 18 ans et ne s'adresse pas aux enfants.</p>
        <h2>Effacer tes données</h2>
        <p>Tu peux exporter ou effacer toutes tes données depuis <a href="/profil">Profil</a>, ou effacer les données du site dans les réglages de ton navigateur.</p>
        <h2>Liens externes</h2>
        <p>Les sources citées renvoient vers des sites tiers, soumis à leurs propres politiques de confidentialité.</p>
        <h2>Changements et contact</h2>
        <p>Si cette politique change, la date en haut de page sera mise à jour. Pour toute question, ouvre un message sur <a href="https://github.com/vcatlas/vcatlas.github.io/issues" rel="noopener" target="_blank">la page de suivi du projet</a> ou écris à l'adresse indiquée sur la fiche Google Play de VC Atlas.</p>
      </article>
    </div>`
  };
}
