// Configuration centrale de l'application.
// Modifiez ce fichier pour changer le nom, l'URL publique ou activer la publicité.

export const SITE = {
  nom: 'VC Atlas',
  slogan: 'Carte et wiki non officiels de GTA 6',
  description:
    'Carte interactive, encyclopédie, guides et actualités de GTA 6 en français. Chaque information est sourcée et marquée « vérifié », « à confirmer », « théorie » ou « à compléter ».',
  // URL publique sans barre finale (ex. « https://vc-compagnon.fr »). Laissez vide en local.
  url: 'https://vcatlas.github.io',
  imagePartage: '/assets/og-image.png',
  // Service worker (hors-ligne). Désactivez-le si vous déboguez des problèmes de cache.
  horsLigne: true
};

// Pas de publicité dans VC Atlas : les photos en jeu (GTABase) et les images du jeu
// ne sont tolérées que si l'appli ne rapporte pas d'argent. Voir docs/PUBLICITE.md.
