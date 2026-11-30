// Illustrations originales de VC Atlas (vectorielles, dessinées pour l'appli).
// Elles remplacent les émojis tant qu'une capture n'est pas disponible.
// Chaque dessin tient dans un cadre 120 × 90 : un soleil, un sol et le sujet.

const S = {
  // ---- Véhicules ----
  voiture: `<path class="il-body" d="M6 66c0-5 3-8 9-9l24-5c7-6 15-12 28-13h12c9 0 15 4 21 10l11 3c5 1 8 4 8 9v4c0 2-1 3-3 3H9c-2 0-3-1-3-3z"/>
    <path class="il-glass" d="M46 51c6-5 12-8 20-8h5v9H46zM76 43h3c5 0 9 3 12 9H76z"/>
    <circle class="il-wheel" cx="32" cy="68" r="9"/><circle class="il-hub" cx="32" cy="68" r="3.5"/>
    <circle class="il-wheel" cx="92" cy="68" r="9"/><circle class="il-hub" cx="92" cy="68" r="3.5"/>`,
  bateau: `<path class="il-body" d="M8 58h96l-10 14H22z"/>
    <path class="il-glass" d="M38 46h34l10 12H30z"/>
    <path class="il-accent" d="M14 62h84"/>
    <path class="il-water" d="M4 76c8-4 14-4 22 0s14 4 22 0 14-4 22 0 14 4 22 0 14-4 22 0"/>`,
  // ---- Faune ----
  reptile: `<path class="il-body" d="M6 64c10-2 18-8 30-9 8-1 14 2 22 2 10 0 16-6 28-6 8 0 14 3 22 2 4 0 6 2 6 4s-3 3-8 3H86c-4 0-8 2-14 3-10 2-22 4-36 4H12c-4 0-6-1-6-3z"/>
    <path class="il-body" d="M28 66l-5 12h7l5-11zM44 67l-3 11h7l3-11zM72 64l3 13h7l-3-13zM86 63l5 13h7l-5-13z"/>
    <path class="il-body" d="M36 57l4-6 4 6 4-6 4 6 4-6 4 6 4-6 4 6z"/>
    <circle class="il-eye" cx="104" cy="58" r="1.8"/>`,
  felin: `<path class="il-body" d="M18 50c6-6 18-8 34-8h28c6 0 10-6 16-8l4-6 3 6 3-2v8c3 3 4 7 2 10l-8 2c-2 4-6 6-10 6l2 18h-6l-4-14H46l-4 14h-6l2-16c-6-2-10 0-14 4-2 2-8 6-14 4 4-2 8-4 10-8 2-6 0-10-2-12z"/>
    <circle class="il-eye" cx="99" cy="42" r="1.8"/>`,
  canide: `<path class="il-body" d="M14 46c10 2 20 6 34 6h30l8-12 4-10 4 8 4-8 2 12c4 2 6 6 4 8l-12 4-2 4v20h-6l-2-14H52l-4 14h-6l2-16c-8-2-14-6-22-8-6-2-10-6-8-8z"/>
    <path class="il-accent" d="M10 46c6-4 12-2 16 2-6 2-12 2-16-2z"/>
    <circle class="il-eye" cx="96" cy="42" r="1.8"/>`,
  cerf: `<path class="il-body" d="M30 46h44l10-8 4-6h6l2 6-6 6-6 6v24h-6l-2-16H44l-4 16h-6l2-18c-6-2-8-6-6-10z"/>
    <path class="il-line" d="M90 32l-6-12 -6 4M90 32l2-14 6 6M84 20l-4-6M96 24l4-6"/>
    <circle class="il-eye" cx="95" cy="38" r="1.6"/>`,
  oiseau: `<path class="il-body" d="M28 52c6-10 20-14 34-10l18-12c6-4 14-2 18 2l-12 2 6 4c-4 6-10 8-16 8 0 10-8 18-20 20-10 2-20 0-28-6l-10 4 4-8c2-2 4-3 6-4z"/>
    <path class="il-accent" d="M44 50c8-2 16 0 22 6-10 2-18 0-22-6z"/>
    <circle class="il-eye" cx="88" cy="34" r="1.8"/>`,
  marin: `<path class="il-body" d="M10 52c14-14 40-18 62-14 12 2 22 8 30 14l10-8-2 12 6 10-12-6c-8 6-20 10-34 10-24 0-46-6-60-18z"/>
    <path class="il-accent" d="M22 58c14 6 32 8 48 6"/>
    <path class="il-line" d="M56 40l-6-12 12 10"/>
    <circle class="il-eye" cx="24" cy="52" r="1.8"/>
    <path class="il-water" d="M4 80c8-4 14-4 22 0s14 4 22 0 14-4 22 0 14 4 22 0 14-4 22 0"/>`,
  serpent: `<path class="il-body-line" d="M14 70c10 0 14-10 24-10s14 10 24 10 14-10 24-10 12 6 18 4c4-2 4-8 0-10"/>
    <circle class="il-eye" cx="102" cy="55" r="1.8"/>`,
  mammifere: `<path class="il-body" d="M20 54c0-12 14-20 34-20 16 0 30 4 38 12l8 2 8 6-6 6c-4 2-8 2-12 0l-2 18h-6l-2-12H50l-2 12h-6l-2-14c-8-2-14-4-18-8z"/>
    <circle class="il-eye" cx="100" cy="50" r="1.8"/>`,
  // ---- Armes, secrets, braquages ----
  arme: `<path class="il-body" d="M18 40h70l6-6h8v10l-6 2v6H60l-6 6-6 18H32l6-18c0-4-2-6-6-6H18z"/>
    <circle class="il-accent-fill" cx="50" cy="48" r="5"/>
    <path class="il-line" d="M24 46h22"/>`,
  ovni: `<ellipse class="il-glass" cx="60" cy="36" rx="18" ry="14"/>
    <ellipse class="il-body" cx="60" cy="44" rx="42" ry="10"/>
    <circle class="il-accent-fill" cx="36" cy="44" r="2.5"/><circle class="il-accent-fill" cx="60" cy="47" r="2.5"/><circle class="il-accent-fill" cx="84" cy="44" r="2.5"/>
    <path class="il-beam" d="M46 54h28l14 26H32z"/>`,
  empreinte: `<path class="il-body" d="M46 80c-10 0-14-8-12-18 2-12 4-24 14-28 10-4 18 2 18 12 0 8-6 12-6 20 0 8-4 14-14 14z"/>
    <circle class="il-body" cx="44" cy="22" r="5"/><circle class="il-body" cx="56" cy="18" r="5"/><circle class="il-body" cx="67" cy="22" r="4.5"/><circle class="il-body" cx="75" cy="30" r="4"/><circle class="il-body" cx="78" cy="40" r="3.5"/>`,
  coffre: `<rect class="il-body" x="26" y="40" width="68" height="36" rx="4"/>
    <path class="il-glass" d="M26 40c0-14 14-22 34-22s34 8 34 22z"/>
    <path class="il-accent" d="M26 48h68"/>
    <rect class="il-accent-fill" x="54" y="44" width="12" height="14" rx="2"/>`,
  coffrefort: `<rect class="il-body" x="24" y="18" width="72" height="60" rx="6"/>
    <circle class="il-glass" cx="60" cy="48" r="18"/>
    <circle class="il-hub" cx="60" cy="48" r="5"/>
    <path class="il-line" d="M60 30v-4M60 70v-4M42 48h-4M82 48h-4M47 35l-3-3M76 64l-3-3"/>`,
  diamant: `<path class="il-body" d="M36 30h48l14 16-38 34-38-34z"/>
    <path class="il-glass" d="M36 30l10 16h28l10-16M22 46h76M46 46l14 34 14-34"/>`,
  avion: `<path class="il-body" d="M8 50l20-4h30l24-20h10l-12 22h24c6 0 8 2 8 4s-2 4-8 4H72l12 22H74L50 56H28l-20-2z"/>
    <path class="il-accent" d="M30 50h40"/>`,
  bombe: `<rect class="il-body" x="44" y="30" width="32" height="48" rx="8"/>
    <rect class="il-glass" x="52" y="20" width="16" height="12" rx="3"/>
    <path class="il-accent" d="M44 46h32M44 60h32"/>
    <path class="il-spray" d="M72 20c8-6 18-6 26 0M76 14c6-4 14-4 20 0"/>`,
  carte: `<rect class="il-glass" x="40" y="18" width="40" height="58" rx="5" transform="rotate(-10 60 47)"/>
    <rect class="il-body" x="44" y="16" width="40" height="58" rx="5" transform="rotate(8 64 45)"/>
    <path class="il-accent" d="M56 34l6 10 10-4-6 12" transform="rotate(8 64 45)"/>`,
  flamant: `<path class="il-body" d="M58 46c-12 0-20-6-20-12s8-10 18-8c8 2 12 8 22 6l-6 8c-2 4-6 6-14 6z"/>
    <path class="il-body-line" d="M76 30c4-8 2-16-4-18-4-2-8 2-6 6M58 46v32M58 60l8 8"/>
    <path class="il-accent" d="M72 12l-6 4"/>`,
  statue: `<rect class="il-body" x="38" y="66" width="44" height="12" rx="2"/>
    <path class="il-glass" d="M48 66V42c0-8 4-14 12-14s12 6 12 14v24z"/>
    <circle class="il-body" cx="60" cy="20" r="8"/>`,
  note: `<path class="il-body-line" d="M46 66V24l36-8v42"/>
    <ellipse class="il-body" cx="40" cy="66" rx="8" ry="6"/><ellipse class="il-body" cx="76" cy="58" rx="8" ry="6"/>`,
  montre: `<rect class="il-glass" x="50" y="10" width="20" height="70" rx="6"/>
    <circle class="il-body" cx="60" cy="45" r="20"/>
    <circle class="il-hub" cx="60" cy="45" r="15"/>
    <path class="il-line" d="M60 45V36M60 45l7 4"/>`,
  manette: `<path class="il-body" d="M30 36h60c10 0 16 10 16 24 0 10-8 14-14 8l-8-8H36l-8 8c-6 6-14 2-14-8 0-14 6-24 16-24z"/>
    <path class="il-line" d="M34 48h12M40 42v12"/>
    <circle class="il-accent-fill" cx="80" cy="46" r="3"/><circle class="il-accent-fill" cx="88" cy="52" r="3"/>`,
  code: `<rect class="il-body" x="22" y="20" width="76" height="54" rx="6"/>
    <path class="il-accent" d="M40 40l-8 7 8 7M80 40l8 7-8 7M54 58l12-22"/>`,
  plongee: `<circle class="il-body" cx="60" cy="42" r="24"/>
    <circle class="il-glass" cx="60" cy="42" r="12"/>
    <rect class="il-body" x="44" y="64" width="32" height="10" rx="3"/>
    <circle class="il-accent-fill" cx="94" cy="22" r="3"/><circle class="il-accent-fill" cx="100" cy="12" r="2"/>`,
  oeil: `<path class="il-body" d="M16 46c12-16 28-24 44-24s32 8 44 24c-12 16-28 24-44 24S28 62 16 46z"/>
    <circle class="il-glass" cx="60" cy="46" r="14"/><circle class="il-hub" cx="60" cy="46" r="6"/>`,
  affiche: `<rect class="il-body" x="34" y="12" width="52" height="66" rx="3"/>
    <circle class="il-glass" cx="60" cy="36" r="11"/>
    <path class="il-accent" d="M44 58h32M48 66h24"/>`,
  livre: `<path class="il-body" d="M20 24c14-4 28-2 40 6v48c-12-8-26-10-40-6z"/>
    <path class="il-glass" d="M100 24c-14-4-28-2-40 6v48c12-8 26-10 40-6z"/>`,
  masque: `<path class="il-body" d="M24 30c24-8 48-8 72 0 0 26-14 44-36 44S24 56 24 30z"/>
    <path class="il-sun-hole" d="M38 40c4-4 12-4 16 2-6 4-12 2-16-2zM82 40c-4-4-12-4-16 2 6 4 12 2 16-2z"/>
    <path class="il-accent" d="M48 58c8 4 16 4 24 0"/>`,
  palmier: `<path class="il-body-line" d="M60 80c0-20 2-36 8-50"/>
    <path class="il-body" d="M68 30c-10-8-24-8-34 2 12-4 22-2 32 2zM68 30c-2-12-12-20-26-20 12 4 20 10 24 20zM68 30c6-12 18-16 30-12-12 2-20 6-26 14zM68 30c12-2 24 4 30 14-10-6-20-8-28-10z"/>`
};

// Mot-clé → dessin (le premier qui correspond l'emporte).
const RULES = [
  [/squalo|bateau|yacht|jetski/, 'bateau'],
  [/crocodile|alligator|caiman|iguane/, 'reptile'],
  [/python|serpent/, 'serpent'],
  [/panthere|lynx|tigre|puma/, 'felin'],
  [/renard|coyote|caniche|loup/, 'canide'],
  [/cerf|biche/, 'cerf'],
  [/aigle|canard|goeland|dindon|oiseau|pelican/, 'oiseau'],
  [/orque|requin|raie|lamantin|dauphin|baleine/, 'marin'],
  [/sanglier|ours|raton|loutre/, 'mammifere'],
  [/ovni/, 'ovni'],
  [/skunk|bigfoot/, 'empreinte'],
  [/tresor/, 'coffre'],
  [/strangers|freaks/, 'masque'],
  [/no-flusher|tags|fresques/, 'bombe'],
  [/cartes-a-collectionner/, 'carte'],
  [/flamant/, 'flamant'],
  [/waink|sculpture|monument|curiosite/, 'statue'],
  [/playlist/, 'note'],
  [/montre/, 'montre'],
  [/jeux|golf/, 'manette'],
  [/triche/, 'code'],
  [/sous-marin/, 'plongee'],
  [/meditation/, 'oeil'],
  [/disparu/, 'affiche'],
  [/magazine|livre/, 'livre'],
  [/peewee|panneau/, 'affiche'],
  [/banque|receleur/, 'coffrefort'],
  [/bijouterie/, 'diamant'],
  [/avion|helico/, 'avion'],
  [/operations-de-gangs|labos/, 'coffre']
];
const BY_CAT = { 'vehicules-rares': 'voiture', 'armes-uniques': 'arme', animaux: 'mammifere', collections: 'carte', quetes: 'palmier', braquages: 'coffrefort' };

export function illustrationKey(item) {
  const hay = String(item.id || '');
  for (const [re, key] of RULES) if (re.test(hay)) return key;
  return BY_CAT[item.categorie] || 'palmier';
}

/** Vignette illustrée : ciel dégradé, soleil, sol et sujet. */
export function illustration(item, { label = '' } = {}) {
  const key = illustrationKey(item);
  return `<svg class="il il--${key}" viewBox="0 0 120 90" preserveAspectRatio="xMidYMax slice" role="img" aria-label="${label || 'Illustration'}" focusable="false">
    <circle class="il-sun" cx="92" cy="26" r="16"/>
    <path class="il-ground" d="M0 78h120v12H0z"/>
    <g class="il-subject">${S[key]}</g>
  </svg>`;
}

/** Grande illustration d'en-tête pour une collection. */
export function bannerArt(groupId) {
  const key = { garage: 'voiture', faune: 'felin', arsenal: 'arme', decouvertes: 'ovni', braquages: 'coffrefort', dressing: 'montre' }[groupId] || 'palmier';
  return `<svg class="il il--banner il--${key}" viewBox="0 0 120 90" aria-hidden="true" focusable="false">
    <g class="il-subject">${S[key]}</g>
  </svg>`;
}
