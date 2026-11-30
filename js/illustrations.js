// Illustrations originales de VC Atlas, style « croquis de carnet de terrain » :
// trait d'encre tremblé et doublé, hachures, une touche de surligneur.
// Elles remplacent les émojis tant qu'une capture n'est pas disponible.
// Cadre 160 × 120, sol vers y = 100. Classes : ink (trait), thin (hachures,
// pattes du fond), wash (surligneur), dot (aplat d'encre).

const S = {
  // ================= Véhicules =================
  voiture: `
    <path class="wash" d="M18 84c4-10 24-14 44-16 10-8 22-14 40-14 16 0 26 6 34 14 8 2 14 6 14 14v4H18z"/>
    <path class="ink" d="M14 86c0-8 6-12 16-13l30-4c10-9 24-15 42-15 14 0 24 5 32 13l12 3c6 2 9 6 9 12v4c0 2-1 3-3 3h-8"/>
    <path class="ink" d="M14 86v3c0 2 1 3 3 3h9M58 92h46"/>
    <path class="ink" d="M60 69c10-7 22-11 36-11h6l-2 13H58zM106 58c8 0 14 4 18 12l-22 1z"/>
    <path class="ink" d="M84 71l-2 19M30 80h18M122 78h16"/>
    <path class="thin" d="M66 76l6-6M72 76l6-6M110 76l5-5M116 76l5-5"/>
    <circle class="ink" cx="42" cy="91" r="11"/><circle class="ink" cx="42" cy="91" r="5"/>
    <circle class="ink" cx="118" cy="91" r="11"/><circle class="ink" cx="118" cy="91" r="5"/>
    <path class="thin" d="M42 80v6M42 96v6M31 91h6M47 91h6M118 80v6M118 96v6M107 91h6M123 91h6"/>
    <path class="thin" d="M150 82l6-1M150 86l7 0"/>`,
  bateau: `
    <path class="wash" d="M20 78h120l-14 18H36z"/>
    <path class="ink" d="M14 76h132l-16 20c-2 2-4 3-7 3H38c-4 0-7-2-9-5z"/>
    <path class="ink" d="M48 76l10-18h40c8 0 14 6 18 18M62 60l-4 16M94 60l2 16"/>
    <path class="ink" d="M104 58l6-16M110 42h10"/>
    <path class="thin" d="M24 84h112M30 90h100"/>
    <path class="ink" d="M4 104c10-4 18-4 26 0s16 4 24 0 16-4 24 0 16 4 24 0 16-4 24 0 16 4 24 0"/>
    <path class="thin" d="M140 96c6 2 10 6 14 4M144 92c5 0 8 2 12 0"/>`,

  // ================= Faune =================
  reptile: `
    <path class="wash" d="M40 66c20-6 50-8 76-8 10-2 18 0 30 6l-4 8c-30 4-70 6-100 2z"/>
    <path class="ink" d="M6 74c14-6 30-11 52-14 20-3 40-4 56-4 3-5 9-7 13-3 9 1 18 4 25 8 2 1 2 3 0 4"/>
    <path class="ink" d="M152 65c-2 3-6 4-10 4H120c-8 5-18 8-32 8H60c-18 0-36-1-54-3"/>
    <path class="ink" d="M150 67l-30 1"/>
    <path class="ink" d="M146 65l2 3 2-3M140 65l2 3 2-3M134 66l2 3 2-3M128 66l2 3 2-3"/>
    <circle class="dot" cx="123" cy="54" r="1.8"/><path class="ink" d="M119 52c2-3 6-4 9-1"/>
    <path class="dot" d="M149 60l2 1-2 1z"/>
    <path class="ink" d="M46 61l3-4 3 4M56 60l3-4 3 4M66 59l3-4 3 4M76 58l3-4 3 4M86 57l3-4 3 4M96 57l3-4 3 4M106 57l3-3 3 3"/>
    <path class="thin" d="M50 66q4-3 8 0M62 65q4-3 8 0M74 64q4-3 8 0M86 64q4-3 8 0M98 63q4-3 8 0M56 70q4-3 8 0M68 70q4-3 8 0M80 69q4-3 8 0M92 69q4-3 8 0"/>
    <path class="ink" d="M104 76c2 6 2 12-2 16M102 92l-5 2M102 92l0 4M102 92l5 2"/>
    <path class="ink" d="M62 77c-2 6-6 11-10 14M52 91l-5 1M52 91l-1 4M52 91l4 3"/>
    <path class="thin" d="M92 76c1 5 0 9-3 12M48 75c-2 4-4 8-7 10"/>
    <path class="thin" d="M6 74c-2 1-3 2-2 3"/>`,
  felin: `
    <path class="wash" d="M44 58c16-6 40-6 58-4 8-6 12-12 18-14l14 8-4 8c-10 4-14 12-16 18-20 4-44 4-62-2z"/>
    <path class="ink" d="M42 58C30 60 20 68 14 60c-3-5 1-10 6-8"/>
    <path class="ink" d="M42 58c12-6 32-7 52-5 8 0 14-4 18-10 2-5 7-7 12-6l2-6 4 6c6 1 10 5 12 9 1 3-1 5-4 5-2 3-8 4-12 3-4 4-8 9-10 14"/>
    <path class="ink" d="M116 68c1 9 2 17 4 24h7M110 92h6l-2-22"/>
    <path class="ink" d="M104 71c-16 4-34 4-48 0"/>
    <path class="ink" d="M56 71c-2 8 0 15 4 21h7M52 92h6c-4-8-8-16-10-24-2-4-4-7-6-10"/>
    <path class="thin" d="M96 72c0 7 1 14 3 20h5M44 70c0 8 2 15 4 22h5"/>
    <path class="ink" d="M126 46c2-1 4-1 5 1"/><circle class="dot" cx="128" cy="46" r="1.4"/>
    <path class="dot" d="M139 50l2 1-2 1z"/>
    <path class="thin" d="M138 53l10 1M137 55l9 3M137 51l10-2"/>
    <path class="thin" d="M70 58l-4 6M80 58l-4 7M90 58l-4 7M64 62l-3 5"/>`,
  canide: `
    <path class="wash" d="M14 72c10-12 20-14 30-12 16-4 36-4 54-4 6-6 10-14 16-16l14 8c-4 6-10 10-16 14-4 6-4 10-6 14-22 4-50 2-72-2z"/>
    <path class="ink" d="M44 60C32 56 18 60 10 74c10 3 24 1 34-8"/>
    <path class="thin" d="M16 70l8-2M14 74l10-1M22 64l6 0"/>
    <path class="ink" d="M44 60c16-4 34-5 52-4 6-5 10-12 14-16l-2-12 8 8 4-6 2 10c4 2 10 5 16 8 2 1 1 3-1 4l-12 2c-4 4-10 7-14 10-2 4-4 8-4 12"/>
    <path class="ink" d="M110 74c1 6 1 12 2 18h7M104 92h6l-1-18"/>
    <path class="ink" d="M102 74c-16 3-34 3-48 0"/>
    <path class="ink" d="M54 74c-2 6 0 12 2 18h7M48 92h6c-3-6-5-12-6-20"/>
    <path class="thin" d="M94 76c0 5 1 11 2 16h5M42 74c0 6 1 12 2 18h5"/>
    <circle class="dot" cx="122" cy="44" r="1.5"/><path class="dot" d="M141 48l2 1-2 2z"/>
    <path class="thin" d="M116 36l2 6M120 34l1 6M108 54l4 4M112 54l4 4"/>`,
  cerf: `
    <path class="wash" d="M34 52c20-4 46-4 66-2 6-4 8-10 12-14l12 2-2 8c-6 4-10 10-12 16-22 4-52 4-74-2z"/>
    <path class="ink" d="M36 52c-6-2-10 0-12 4 4 1 8 0 12-2"/>
    <path class="ink" d="M36 52c20-5 44-5 64-3 6-4 9-9 11-14l2-6c3 0 6 1 8 3l3-4 1 6c4 2 8 4 10 7 1 2-1 4-3 4l-10 1c-4 3-8 8-10 14"/>
    <path class="ink" d="M116 30c-4-8-12-12-18-14M108 22l-4-8M102 18l-8-4M120 28c2-8 8-14 14-16M128 18l4-8M132 14l8-2"/>
    <path class="ink" d="M108 60c0 12 1 22 2 32h6M104 92h6l-2-28"/>
    <path class="ink" d="M100 64c-18 4-40 4-58 0"/>
    <path class="ink" d="M44 64c-2 10-2 20 0 28h6M38 92h6c-2-10-2-20-2-30"/>
    <path class="thin" d="M96 66c0 9 0 18 1 26h5M32 60c0 10 1 22 2 32h5"/>
    <circle class="dot" cx="124" cy="38" r="1.5"/><circle class="dot" cx="137" cy="42" r="1.4"/>
    <path class="thin" d="M60 56l-3 5M70 55l-3 5M80 55l-3 5"/>`,
  oiseau: `
    <path class="wash" d="M44 64c8-14 26-20 44-16 10-4 18-12 28-14l8 6c-4 10-12 16-22 18-6 12-20 20-40 18z"/>
    <path class="ink" d="M40 66c6-14 22-22 40-20 8-1 14-6 20-12 4-6 12-8 18-4 3 2 5 4 6 6l12 2-11 4c-1 6-6 10-12 12-4 12-14 22-30 24-14 2-28-2-38-10"/>
    <path class="ink" d="M40 66L16 74l8-6-14-2 22-2"/>
    <path class="ink" d="M58 58c12-4 26-2 34 6-10 4-26 4-34-6z"/>
    <path class="thin" d="M62 60l6 4M70 58l6 5M78 58l5 5M84 60l4 4"/>
    <circle class="dot" cx="118" cy="38" r="1.7"/>
    <path class="ink" d="M78 88l-2 10M86 88l2 10M72 100h10M84 100h10"/>
    <path class="ink" d="M40 100h80"/>`,
  marin: `
    <path class="wash" d="M18 66c20-16 52-22 84-18 16 2 30 8 40 14l-8 8c-30 10-80 10-116-4z"/>
    <path class="ink" d="M12 66c18-16 50-24 84-20 18 2 34 10 44 18l12-10-4 14 8 12-14-8c-12 8-30 14-52 14-28 0-56-6-78-20z"/>
    <path class="ink" d="M70 46l-6-24 18 22"/>
    <path class="ink" d="M24 72c10 8 30 12 50 12"/>
    <path class="wash-white" d="M30 66c4-4 10-4 14 0-4 3-10 3-14 0z"/>
    <path class="ink" d="M30 66c4-4 10-4 14 0-4 3-10 3-14 0z"/>
    <path class="ink" d="M58 74c6 2 12 2 18 0"/>
    <circle class="dot" cx="26" cy="62" r="1.6"/>
    <path class="ink" d="M6 104c10-4 18-4 26 0s16 4 24 0 16-4 24 0 16 4 24 0 16-4 24 0 16 4 24 0"/>
    <path class="thin" d="M40 96c8-2 14-2 20 0M96 96c8-2 14-2 20 0"/>`,
  serpent: `
    <path class="wash" d="M30 90c20 6 60 6 80 0-10-12-60-12-80 0z"/>
    <path class="ink" d="M24 88c0-12 24-16 50-16s48 4 48 14-22 14-48 14-50-2-50-12z"/>
    <path class="ink" d="M36 86c0-6 18-8 38-8s36 2 36 8"/>
    <path class="ink" d="M110 84c6-10 6-22-2-30-6-6-6-14 2-18 6-3 14-1 18 4"/>
    <path class="ink" d="M100 82c4-8 4-18-2-26-8-8-6-20 6-24 10-3 22 0 26 8 2 4 0 8-4 8"/>
    <path class="ink" d="M130 38l10 2M140 40l4-3M140 40l4 2"/>
    <circle class="dot" cx="124" cy="34" r="1.6"/>
    <path class="thin" d="M44 92l4-4M56 94l4-4M68 94l4-4M80 94l4-4M92 92l4-4M106 66l5-3M104 56l5-2M108 44l5-1"/>`,
  mammifere: `
    <path class="wash" d="M30 76c0-16 12-30 30-32 18-2 34 2 44 8 6-4 12-4 16 0 6 4 12 6 16 10l-14 6c-4 2-8 6-10 10-24 6-56 6-82-2z"/>
    <path class="ink" d="M26 76c-2-18 12-32 32-34 18-2 34 2 44 8 4-4 10-6 16-4 6 2 10 6 14 8 3 2 3 6 0 7l-6 1c-4 2-8 4-12 4-2 4-4 8-4 14"/>
    <circle class="ink" cx="114" cy="46" r="4"/>
    <path class="ink" d="M110 80v18h14l-2-14"/>
    <path class="ink" d="M108 82c-20 4-44 4-62 0"/>
    <path class="ink" d="M46 82l-2 16h14l1-12"/>
    <path class="ink" d="M26 76c0 8 6 16 14 22h4"/>
    <path class="thin" d="M98 86v12h7M34 88v10h6"/>
    <circle class="dot" cx="124" cy="54" r="1.6"/><path class="dot" d="M136 57l3 1-2 3z"/>
    <path class="thin" d="M62 46l-2 5M72 44l-2 5M82 44l-2 5M92 46l-2 5M56 52l-2 4M100 52l-2 4"/>
    <path class="ink" d="M20 102h120"/>`,

  // ================= Armes, secrets, braquages =================
  arme: `
    <path class="wash" d="M30 48h86l6-6h10v14H86l-8 6-8 24H48l8-24c0-4-4-6-8-6H30z"/>
    <path class="ink" d="M24 46h92l6-6h12v16h-8v4H86l-8 8-8 24H46l8-24c0-4-4-8-8-8H24z"/>
    <path class="ink" d="M24 46v8M60 54c0 6 6 10 12 8M66 54c0 4 2 6 6 6"/>
    <circle class="ink" cx="72" cy="56" r="8"/>
    <path class="thin" d="M30 50h24M54 86l4-14M60 86l4-14M66 86l3-10"/>
    <path class="ink" d="M120 40v-6h6"/>`,
  ovni: `
    <path class="beam" d="M60 66h40l22 34H38z"/>
    <path class="thin" d="M50 80l-4 6M60 72l-8 14M70 70l-8 18M80 70l-6 22M90 70l-4 24M100 72l-2 20M108 78l-2 12"/>
    <path class="wash" d="M56 46c0-12 10-20 24-20s24 8 24 20z"/>
    <path class="ink" d="M54 46c0-14 12-22 26-22s26 8 26 22"/>
    <path class="ink" d="M24 54c0-6 26-10 56-10s56 4 56 10-26 12-56 12-56-6-56-12z"/>
    <path class="ink" d="M36 56c10 3 26 5 44 5s34-2 44-5"/>
    <circle class="dot" cx="44" cy="56" r="2.4"/><circle class="dot" cx="62" cy="59" r="2.4"/><circle class="dot" cx="80" cy="60" r="2.4"/><circle class="dot" cx="98" cy="59" r="2.4"/><circle class="dot" cx="116" cy="56" r="2.4"/>
    <path class="thin" d="M66 34c4-4 10-6 14-6M140 20l4 4M146 14l2 4M18 28l4-2"/>`,
  empreinte: `
    <path class="wash" d="M62 104c-14 0-20-12-16-28 3-14 6-28 18-32 12-4 22 4 22 16 0 10-6 14-6 24 0 10-6 20-18 20z"/>
    <path class="ink" d="M60 106c-16 0-22-14-18-30 3-16 8-32 22-36 14-4 26 4 26 18 0 10-8 16-8 26 0 12-8 22-22 22z"/>
    <path class="ink" d="M50 30c-6 0-8-6-6-10 2-4 8-4 10 0 2 5-1 10-4 10zM64 22c-6 0-7-6-5-10 2-3 8-3 9 1 1 5-1 9-4 9zM78 24c-4 0-6-4-5-8 2-3 6-3 8 0 1 4 0 8-3 8zM88 32c-4 0-5-3-4-6 2-3 5-3 7 0 1 3-1 6-3 6zM94 42c-3 0-4-3-3-5 1-2 4-2 5 0 1 2 0 5-2 5z"/>
    <path class="thin" d="M54 60l8-6M52 70l10-8M50 80l12-9M52 90l12-9M56 98l10-8"/>
    <path class="thin" d="M110 90c6-6 14-8 22-6M116 100c4-4 10-6 16-4"/>`,
  coffre: `
    <path class="wash" d="M34 58h92v40H34z"/>
    <path class="ink" d="M30 56h100v44H30z"/>
    <path class="ink" d="M30 56c0-18 22-28 50-28s50 10 50 28"/>
    <path class="ink" d="M30 66h100M44 56c0-14 16-22 36-22M116 56c0-14-16-22-36-22"/>
    <path class="ink" d="M72 60h16v18H72z"/><circle class="dot" cx="80" cy="67" r="2"/>
    <path class="thin" d="M36 74l10 10M36 84l10 10M114 74l10 10M114 84l10 10"/>
    <path class="thin" d="M84 22l2-8M96 26l6-6M70 24l-4-6"/>`,
  coffrefort: `
    <path class="wash" d="M32 22h96v76H32z"/>
    <path class="ink" d="M28 18h104v84H28z"/>
    <path class="ink" d="M36 26h88v68H36z"/>
    <circle class="ink" cx="80" cy="60" r="22"/><circle class="ink" cx="80" cy="60" r="7"/>
    <path class="ink" d="M80 38v-4M80 86v-4M58 60h-4M106 60h-4M65 45l-3-3M98 78l-3-3M95 45l3-3M62 78l3-3"/>
    <path class="ink" d="M124 40h6v10h-6M124 70h6v10h-6"/>
    <path class="thin" d="M40 30l12 12M40 40l8 8M112 82l8 8M104 84l6 6"/>`,
  diamant: `
    <path class="wash" d="M46 40h68l18 20-52 44-52-44z"/>
    <path class="ink" d="M44 36h72l20 22-56 48-56-48z"/>
    <path class="ink" d="M24 58h112M44 36l14 22 22-22 22 22 14-22M58 58l22 48 22-48"/>
    <path class="thin" d="M52 62l20 30M60 62l16 26M88 62l-8 18"/>
    <path class="ink" d="M130 20l2 8M126 24h8M24 24l2 6M22 27h6"/>`,
  avion: `
    <path class="wash" d="M20 62h96c10 0 24 2 30 6-6 4-20 6-30 6H20z"/>
    <path class="ink" d="M14 66l12-20h8l8 14h70c14 0 30 2 36 8-6 6-22 8-36 8H40l-24-2z"/>
    <path class="ink" d="M70 60l20-28h10l-8 28M76 76l14 22h10l-6-22"/>
    <path class="ink" d="M120 62c6 0 12 2 16 6"/>
    <path class="ink" d="M50 66h56"/>
    <circle class="ink" cx="58" cy="66" r="0.5"/><circle class="ink" cx="70" cy="66" r="0.5"/><circle class="ink" cx="82" cy="66" r="0.5"/><circle class="ink" cx="94" cy="66" r="0.5"/>
    <path class="thin" d="M8 40c10 0 18-4 26-2M10 92c12 0 20-2 30 0M120 30c8 0 14-2 20 0"/>`,

  // ================= Collections =================
  bombe: `
    <path class="wash" d="M60 40h34v58H60z"/>
    <path class="ink" d="M56 44c0-6 4-10 10-10h22c6 0 10 4 10 10v56H56z"/>
    <path class="ink" d="M68 34v-8h18v8M72 26v-6h10v6"/>
    <path class="ink" d="M56 56h42M56 86h42"/>
    <path class="thin" d="M62 62l10 18M70 62l10 18M80 62l10 18"/>
    <path class="thin" d="M88 20c10-6 22-6 32 0M92 12c8-4 18-4 26 0M96 26c6-2 14-2 20 0"/>
    <path class="ink" d="M20 100c6-8 14-14 24-14"/>`,
  carte: `
    <path class="wash" d="M56 22h48v72H56z" transform="rotate(8 80 58)"/>
    <path class="ink" d="M40 26h48v72H40z" transform="rotate(-10 64 62)"/>
    <path class="ink" d="M58 20h50v74H58z" transform="rotate(8 83 57)"/>
    <path class="ink" d="M70 34h28v26H70zM70 68h26M70 76h20" transform="rotate(8 83 57)"/>
    <path class="thin" d="M74 40l10 14M80 38l12 16" transform="rotate(8 83 57)"/>`,
  flamant: `
    <path class="wash" d="M52 54c0-10 14-16 28-12 10 2 16 10 26 8-4 10-14 16-28 16-14 0-26-4-26-12z"/>
    <path class="ink" d="M50 56c0-10 14-18 30-14 10 3 16 10 26 8-4 10-14 18-30 18-14 0-26-4-26-12z"/>
    <path class="ink" d="M104 50c6-10 8-22 2-30-4-6-12-4-12 2 0 4 4 6 8 4"/>
    <path class="ink" d="M94 22l-8 6 4 2"/><circle class="dot" cx="99" cy="21" r="1.3"/>
    <path class="ink" d="M76 68v34M80 68v18l10 8"/>
    <path class="thin" d="M60 52l12 4M64 48l12 4M68 58l12 2"/>
    <path class="ink" d="M40 104h60"/>`,
  statue: `
    <path class="wash" d="M58 84c0-12 10-18 22-18s22 6 22 18z"/>
    <path class="ink" d="M54 86c0-14 12-22 26-22s26 8 26 22z"/>
    <path class="ink" d="M74 64v-6M86 64v-6"/>
    <circle class="ink" cx="80" cy="44" r="14"/>
    <path class="ink" d="M66 40c2-10 10-14 18-12 6 2 10 6 10 12"/>
    <path class="thin" d="M70 36l4-6M76 32l4-5M84 32l3-4M90 36l3-4"/>
    <circle class="dot" cx="75" cy="45" r="1.4"/><circle class="dot" cx="86" cy="45" r="1.4"/>
    <path class="ink" d="M60 86h40v6H60zM52 92h56v12H52z"/>
    <path class="thin" d="M58 96l8 6M70 96l8 6M82 96l8 6M94 96l8 6"/>`,
  note: `
    <path class="wash" d="M60 30l46-10v18l-46 10z"/>
    <path class="ink" d="M58 86V30l50-12v58"/>
    <path class="ink" d="M58 44l50-12"/>
    <path class="ink" d="M58 86c0 6-6 10-12 10s-10-3-10-7c0-5 6-9 12-9 4 0 7 2 10 6zM108 76c0 6-6 10-12 10s-10-3-10-7c0-5 6-9 12-9 4 0 7 2 10 6z"/>
    <path class="thin" d="M124 30c6 4 8 10 6 16M132 24c8 6 10 16 6 24"/>`,
  montre: `
    <path class="ink" d="M68 12h24l4 26H64zM64 82h32l-4 26H68z"/>
    <path class="wash" d="M56 60a24 24 0 1 0 48 0 24 24 0 1 0-48 0"/>
    <circle class="ink" cx="80" cy="60" r="26"/><circle class="ink" cx="80" cy="60" r="20"/>
    <path class="ink" d="M80 60V46M80 60l9 5M106 56h4v8h-4"/>
    <path class="thin" d="M80 42v3M80 75v3M62 60h3M95 60h3M70 22h20M70 98h20"/>`,
  manette: `
    <path class="wash" d="M40 48h80c12 0 18 12 18 28 0 10-10 16-18 8l-10-10H50L40 84c-8 8-18 2-18-8 0-16 6-28 18-28z"/>
    <path class="ink" d="M38 44h84c14 0 20 14 20 30 0 12-12 18-20 10l-12-12H50L38 84c-8 8-20 2-20-10 0-16 6-30 20-30z"/>
    <path class="ink" d="M40 60h16M48 52v16"/>
    <circle class="ink" cx="106" cy="56" r="4"/><circle class="ink" cx="116" cy="64" r="4"/><circle class="ink" cx="96" cy="64" r="4"/><circle class="ink" cx="106" cy="72" r="4"/>
    <path class="thin" d="M70 62h8M82 62h8"/>`,
  code: `
    <path class="wash" d="M30 26h100v66H30z"/>
    <path class="ink" d="M26 22h108v74H26zM26 34h108"/>
    <circle class="dot" cx="34" cy="28" r="2"/><circle class="dot" cx="42" cy="28" r="2"/>
    <path class="ink" d="M50 50l-12 12 12 12M110 50l12 12-12 12M88 46l-16 32"/>
    <path class="thin" d="M40 86h30M76 86h12"/>`,
  plongee: `
    <path class="wash" d="M50 56a30 30 0 1 0 60 0 30 30 0 1 0-60 0"/>
    <circle class="ink" cx="80" cy="56" r="32"/>
    <circle class="ink" cx="80" cy="56" r="16"/><path class="thin" d="M70 50l8 8M74 46l10 10"/>
    <path class="ink" d="M56 84h48v14H56z"/>
    <circle class="ink" cx="48" cy="56" r="5"/><circle class="ink" cx="112" cy="56" r="5"/>
    <circle class="ink" cx="128" cy="30" r="4"/><circle class="ink" cx="136" cy="18" r="3"/><circle class="ink" cx="132" cy="8" r="2"/>`,
  oeil: `
    <path class="wash" d="M24 60c14-18 34-28 56-28s42 10 56 28c-14 18-34 28-56 28S38 78 24 60z"/>
    <path class="ink" d="M20 60c14-20 36-30 60-30s46 10 60 30c-14 20-36 30-60 30S34 80 20 60z"/>
    <circle class="ink" cx="80" cy="60" r="18"/><circle class="dot" cx="80" cy="60" r="8"/>
    <path class="thin" d="M40 30l4 8M60 20l2 8M80 16v8M100 20l-2 8M120 30l-4 8"/>`,
  affiche: `
    <path class="wash" d="M42 20h76v84H42z"/>
    <path class="ink" d="M38 16h84v92H38z"/>
    <circle class="ink" cx="80" cy="46" r="14"/><path class="ink" d="M58 82c4-12 12-18 22-18s18 6 22 18"/>
    <path class="ink" d="M50 94h60M60 102h40"/>
    <circle class="dot" cx="44" cy="22" r="2"/><circle class="dot" cx="116" cy="22" r="2"/>`,
  livre: `
    <path class="wash" d="M24 30c18-6 38-4 56 6v62c-18-10-38-12-56-6z"/>
    <path class="ink" d="M20 28c20-6 42-4 60 8v64c-18-12-40-14-60-8zM140 28c-20-6-42-4-60 8v64c18-12 40-14 60-8z"/>
    <path class="thin" d="M30 44c14-4 28-2 40 4M30 54c14-4 28-2 40 4M30 64c14-4 28-2 40 4M90 48c12-6 26-8 40-4M90 58c12-6 26-8 40-4"/>`,
  masque: `
    <path class="wash" d="M30 36c34-12 66-12 100 0 0 34-20 62-50 62S30 70 30 36z"/>
    <path class="ink" d="M26 34c36-14 72-14 108 0 0 38-22 66-54 66S26 72 26 34z"/>
    <path class="dot" d="M44 50c6-6 16-6 22 2-8 6-16 4-22-2zM116 50c-6-6-16-6-22 2 8 6 16 4 22-2z"/>
    <path class="ink" d="M60 78c12 6 28 6 40 0"/>
    <path class="thin" d="M36 60l8 6M124 60l-8 6"/>`,
  palmier: `
    <path class="ink" d="M78 104c0-24 2-44 10-62M86 104c0-24 0-42 6-60"/>
    <path class="thin" d="M78 92h8M79 80h7M80 68h7M82 56h7"/>
    <path class="wash" d="M90 42c-14-10-32-10-46 2 16-6 30-4 44 2zM92 40c6-14 22-20 38-14-14 2-26 8-34 18z"/>
    <path class="ink" d="M90 42c-14-10-32-10-46 2 16-6 30-4 44 2M90 42c-2-14-14-24-32-24 16 4 26 12 30 24M92 40c6-14 22-20 38-14-14 2-26 8-34 18M92 42c16-2 30 6 36 18-12-8-24-12-34-14"/>
    <path class="ink" d="M20 104c20-6 40-8 60-6s40 6 60 4"/>`,
  trophee: `
    <path class="wash" d="M60 26h40v18c0 14-8 22-20 22s-20-8-20-22z"/>
    <path class="ink" d="M56 22h48v22c0 16-10 26-24 26S56 60 56 44z"/>
    <path class="ink" d="M56 28H42c0 14 6 20 16 20M104 28h14c0 14-6 20-16 20"/>
    <path class="ink" d="M74 70v10h12V70M62 80h36v8H62zM54 88h52v12H54z"/>
    <path class="ink" d="M80 32l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>
    <path class="thin" d="M62 92l6 6M72 92l6 6M82 92l6 6M92 92l6 6M128 24l4-4M132 32h6M30 24l-4-4"/>`,
  boussole: `
    <path class="wash" d="M52 58a28 28 0 1 0 56 0 28 28 0 1 0-56 0"/>
    <circle class="ink" cx="80" cy="58" r="36"/><circle class="ink" cx="80" cy="58" r="29"/>
    <path class="dot" d="M80 32l7 26H73z"/><path class="ink" d="M80 84l7-26H73z"/>
    <circle class="ink" cx="80" cy="58" r="3"/>
    <path class="ink" d="M80 14v6M76 10l8 0M80 96v4M116 58h4M40 58h4"/>
    <path class="thin" d="M100 36l3-3M57 81l3-3M100 80l3 3M57 35l3 3"/>`,
  loupe: `
    <path class="wash" d="M50 52a22 22 0 1 0 44 0 22 22 0 1 0-44 0"/>
    <circle class="ink" cx="72" cy="52" r="26"/><circle class="ink" cx="72" cy="52" r="20"/>
    <path class="ink" d="M90 72l24 24c3 3 8-2 5-5L95 67"/>
    <path class="thin" d="M60 40c4-4 10-6 14-5M58 48c2-4 5-6 8-7"/>
    <path class="thin" d="M112 96l6-6M116 100l6-6"/>`,
  carnet: `
    <path class="wash" d="M50 22h58v76H50z"/>
    <path class="ink" d="M46 18h64v84H46z"/>
    <path class="ink" d="M42 28h8M42 40h8M42 52h8M42 64h8M42 76h8M42 88h8"/>
    <path class="thin" d="M60 34h38M60 44h38M60 54h30M60 64h38M60 74h24"/>
    <path class="ink" d="M120 30l10 4-30 66-8 4 0-9z"/><path class="thin" d="M100 96l8 3"/>`,
  repere: `
    <path class="wash" d="M80 92c-10-16-22-28-22-42a22 22 0 1 1 44 0c0 14-12 26-22 42z"/>
    <path class="ink" d="M80 96c-12-18-26-30-26-46a26 26 0 1 1 52 0c0 16-14 28-26 46z"/>
    <circle class="ink" cx="80" cy="50" r="9"/>
    <path class="ink" d="M52 100c6-4 16-6 28-6s22 2 28 6"/>
    <path class="thin" d="M62 30l4 4M58 40l4 3"/>`,
  cartepliee: `
    <path class="wash" d="M62 22l36 8v70l-36-8z"/>
    <path class="ink" d="M26 30l36-8 36 8 36-8v70l-36 8-36-8-36 8z"/>
    <path class="ink" d="M62 22v70M98 30v70"/>
    <path class="thin" d="M36 80c8-10 14-4 22-12s16-20 26-14 14 10 22 2 12-18 20-20" stroke-dasharray="3 4"/>
    <path class="ink" d="M118 34l8 8M126 34l-8 8"/>
    <circle class="ink" cx="38" cy="82" r="3"/>`
};

// Mot-clé (identifiant de la fiche) → dessin. Le premier qui correspond l'emporte.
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
  [/disparu|peewee|panneau/, 'affiche'],
  [/magazine|livre/, 'livre'],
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

// Filtres « trait tremblé », ajoutés une seule fois dans la page.
function ensureDefs() {
  if (typeof document === 'undefined' || document.getElementById('vc-sketch-defs')) return;
  const box = document.createElement('div');
  box.innerHTML = `<svg id="vc-sketch-defs" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
    <filter id="vc-rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="2.4"/></filter>
    <filter id="vc-rough2" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="2" seed="11"/><feDisplacementMap in="SourceGraphic" scale="3"/></filter>
  </svg>`;
  document.body.appendChild(box.firstElementChild);
}

function sketch(key, cls, label) {
  ensureDefs();
  const art = S[key] || S.palmier;
  return `<svg class="il ${cls} il--${key}" viewBox="8 10 144 100" preserveAspectRatio="xMidYMid meet"${label ? ` role="img" aria-label="${label}"` : ' aria-hidden="true"'} focusable="false">
    <g class="il-subject">
      <g class="il-pass il-pass--1">${art}</g>
      <g class="il-pass il-pass--2" aria-hidden="true">${art.replace(/class="wash[^"]*"/g, 'class="none"')}</g>
    </g>
  </svg>`;
}

/** Vignette illustrée d'une fiche. */
export function illustration(item, { label = '' } = {}) {
  return sketch(illustrationKey(item), 'il--card', label);
}

/** Grande illustration d'en-tête pour une collection (trait blanc sur le dégradé). */
export function bannerArt(groupId) {
  const key = { garage: 'voiture', faune: 'reptile', arsenal: 'arme', decouvertes: 'ovni', braquages: 'coffrefort', dressing: 'montre' }[groupId] || 'palmier';
  return sketch(key, 'il--banner', '');
}

/** Petit croquis seul (icônes de badges, tuiles…). */
export function sketchIcon(key, cls = 'il--icon') {
  return sketch(key, cls, '');
}

const SECTION_ART = { atlas: 'cartepliee', collections: 'carte', progression: 'trophee', decouvertes: 'loupe', profil: 'carnet' };
const PATH_ART = [['/recherche', 'loupe'], ['/encyclopedie', 'livre'], ['/actualites', 'affiche'], ['/a-propos', 'boussole'], ['/confidentialite', 'carnet']];
/** Croquis d'en-tête d'une page, selon l'adresse et l'onglet. */
export function sectionArt(path, nav) {
  const hit = PATH_ART.find(([p]) => path.startsWith(p));
  return sketch(hit ? hit[1] : SECTION_ART[nav] || 'boussole', 'il--banner', '');
}

const CAT_ART = { personnages: 'masque', lieux: 'palmier', vehicules: 'voiture', armes: 'arme', activites: 'manette', missions: 'cartepliee', guides: 'livre' };
/** Croquis d'une catégorie de l'encyclopédie. */
export function catArt(catId) {
  return sketch(CAT_ART[catId] || 'livre', 'il--icon', '');
}

// Contours néon tracés à la main sur les images d'ambiance (coordonnées de l'image 1024 × 768).
// L'image reste telle quelle ; seul le sujet est souligné d'un trait lumineux.
const COVER_OUTLINES = {
  garage: { path: 'M167 522 L171 462 L192 409 L260 370 L350 344 L415 329 L472 305 L553 295 L642 300 L715 321 L780 333 L829 344 L841 389 L829 486 L805 506 L683 503 L650 535 L593 548 L553 535 L472 535 L325 535 L211 528 Z' },
  faune: { path: 'M296 426 L341 377 L407 366 L488 390 L537 407 L585 439 L626 480 L663 537 L650 605 L618 618 L537 582 L407 561 L398 520 L350 488 L301 463 Z' },
  decouvertes: { lights: [[208, 475, 20], [358, 488, 20], [672, 467, 12]] }
};

/** Calque néon posé sur l'image d'ambiance d'une collection (vide si aucun tracé). */
export function coverArt(groupId) {
  const o = COVER_OUTLINES[groupId];
  if (!o) return '';
  const body = o.path
    ? `<path class="cover-ol__glow" d="${o.path}" pathLength="1"/><path class="cover-ol__line" d="${o.path}" pathLength="1"/>`
    : o.lights.map(([x, y, r], i) => `<circle class="cover-ol__light${i === 2 ? ' is-red' : ''}" cx="${x}" cy="${y}" r="${r}" style="--d:${i * 0.35}s"/>`).join('');
  return `<svg class="cover-ol" viewBox="0 0 1024 768" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${body}</svg>`;
}
