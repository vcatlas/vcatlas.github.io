// Regroupement des fiches du répertoire en collections (Garage, Faune…), partagé par
// les pages Collections et Progression.

const DRESSING = ['montres-de-luxe', 'panneaux-peewees'];

export const GROUPS = [
  { id: 'garage', cover: '/assets/ambiance/garage.jpg', theme: ['#ff3ea5', '#ff8a3d'], nom: 'Garage', icone: '🏎️', couleur: '#e11d48', texte: 'Voitures rares, commandes de Randy, restaurations de Wyman, bateaux.', cats: ['vehicules-rares'] },
  { id: 'faune', cover: '/assets/ambiance/faune.jpg', theme: ['#19e3d6', '#2fbf71'], nom: 'Faune', icone: '🐾', couleur: '#16a34a', texte: 'Spécimens uniques, variantes et espèces à étudier pour le carnet.', cats: ['animaux'] },
  { id: 'arsenal', cover: '/assets/ambiance/arsenal.jpg', theme: ['#ffb347', '#ff5b3d'], nom: 'Arsenal', icone: '🔫', couleur: '#d97706', texte: 'Armes uniques et variantes à récupérer.', cats: ['armes-uniques'] },
  { id: 'decouvertes', cover: '/assets/ambiance/decouvertes.jpg', theme: ['#9b5cff', '#ff3ea5'], nom: 'Découvertes', icone: '🧩', couleur: '#8b5cf6', texte: 'Collections, secrets, easter eggs et missions annexes.', cats: ['collections', 'quetes'], sauf: DRESSING },
  { id: 'braquages', cover: '/assets/ambiance/braquages.jpg', theme: ['#19e3d6', '#3d7bff'], nom: 'Braquages', icone: '💰', couleur: '#0d9488', texte: 'Banques, planques de gangs et receleurs.', cats: ['braquages'] },
  { id: 'dressing', cover: '/assets/ambiance/dressing.jpg', theme: ['#ff7ad9', '#9b5cff'], nom: 'Dressing', icone: '👕', couleur: '#54b7b0', texte: 'Tenues, montres et accessoires. Seuls les objets vérifiés sont listés.', ids: DRESSING }
];

export function itemsOfGroup(group, items) {
  if (group.ids) return items.filter((i) => group.ids.includes(i.id));
  return items.filter((i) => group.cats.includes(i.categorie) && !(group.sauf || []).includes(i.id));
}
