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

// Emplacements publicitaires — DÉSACTIVÉS par défaut.
// Tant que `enabled` vaut false, aucun script n'est chargé et aucun espace n'est réservé.
// Lisez docs/PUBLICITE.md avant d'activer quoi que ce soit.
export const ADS = {
  enabled: false,
  provider: 'adsense',
  // Identifiant éditeur AdSense, ex. « ca-pub-1234567890123456 ».
  client: '',
  // Identifiant d'unité publicitaire par emplacement.
  slots: {
    'accueil': '',
    'liste': '',
    'fiche': ''
  },
  // Si true, aucune publicité ne se charge sans consentement explicite
  // (voir window.vccConsent dans docs/PUBLICITE.md).
  requireConsent: true
};
