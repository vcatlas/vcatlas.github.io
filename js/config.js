// Configuration centrale de l'application.
// Modifiez ce fichier pour changer le nom ou l'URL publique.

export const SITE = {
  nom: 'VC Atlas',
  slogan: 'Carte, secrets et 100 % de GTA 6',
  description:
    'Le compagnon mobile de GTA 6 : carte interactive de Leonida, voitures rares, armes uniques, animaux, codes de triche et secrets, avec ta progression vers le 100 %. Gratuit, sans compte, en français.',
  // URL publique sans barre finale (ex. « https://vc-compagnon.fr »). Laissez vide en local.
  url: 'https://vcatlas.github.io',
  imagePartage: '/assets/og-image.jpg',
  // Service worker (hors-ligne). Désactivez-le si vous déboguez des problèmes de cache.
  horsLigne: true
};

// Pas de publicité dans VC Atlas : les photos en jeu (GTABase) et les images du jeu
// ne sont tolérées que si l'appli ne rapporte pas d'argent. Voir docs/PUBLICITE.md.

// Compteur de visites anonyme (GoatCounter, sans cookie). Mets ici le code choisi
// à l'inscription sur goatcounter.com (ex. 'vcatlas' pour vcatlas.goatcounter.com).
// Vide = compteur éteint. Si tu l'allumes, la page Confidentialité l'explique déjà.
export const STATS = {
  goatcounter: ''
};
