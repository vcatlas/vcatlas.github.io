// Regroupement des fiches du répertoire en collections (Garage, Faune…), partagé par
// les pages Collections et Progression.

const DRESSING = ['montres-de-luxe', 'panneaux-peewees'];

export const GROUPS = [
  { id: 'garage', theme: ['#ff6a3d', '#d6246e'], nom: 'Garage', icone: '🏎️', couleur: '#e11d48', texte: 'Voitures rares, commandes de Randy, restaurations de Wyman, bateaux.', cats: ['vehicules-rares'] },
  { id: 'faune', theme: ['#22c58b', '#0e7c86'], nom: 'Faune', icone: '🐾', couleur: '#16a34a', texte: 'Spécimens uniques, variantes et espèces à étudier pour le carnet.', cats: ['animaux'] },
  { id: 'arsenal', theme: ['#f5a524', '#c2410c'], nom: 'Arsenal', icone: '🔫', couleur: '#d97706', texte: 'Armes uniques et variantes à récupérer.', cats: ['armes-uniques'] },
  { id: 'decouvertes', theme: ['#9b5cff', '#3b2ab8'], nom: 'Découvertes', icone: '🧩', couleur: '#8b5cf6', texte: 'Collections, secrets, easter eggs et missions annexes.', cats: ['collections', 'quetes'], sauf: DRESSING },
  { id: 'braquages', theme: ['#14c8b4', '#0b5f8a'], nom: 'Braquages', icone: '💰', couleur: '#0d9488', texte: 'Banques, planques de gangs et receleurs.', cats: ['braquages'] },
  { id: 'dressing', theme: ['#ff5fa2', '#a3368f'], nom: 'Dressing', icone: '👕', couleur: '#54b7b0', texte: 'Tenues, montres et accessoires. Seuls les objets vérifiés sont listés.', ids: DRESSING }
];

export function itemsOfGroup(group, items) {
  if (group.ids) return items.filter((i) => group.ids.includes(i.id));
  return items.filter((i) => group.cats.includes(i.categorie) && !(group.sauf || []).includes(i.id));
}
