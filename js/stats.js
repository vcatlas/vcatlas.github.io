// Compteur de visites anonyme (GoatCounter), sans cookie ni donnée personnelle.
// Reste éteint tant que STATS.goatcounter est vide dans config.js.
// On envoie seulement : la page vue, le titre, le site d'où vient la visite
// (TikTok, Google…) et la taille d'écran. Rien n'est stocké sur l'appareil.
import { STATS } from './config.js';

const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
let first = true;

export function countView(path) {
  if (!STATS.goatcounter || local) return;
  if (navigator.webdriver) return; // robots et captures automatiques
  try {
    const u = new URL(`https://${STATS.goatcounter}.goatcounter.com/count`);
    u.searchParams.set('p', path);
    u.searchParams.set('t', document.title);
    if (first) {
      // Provenance (ex. ?utm_source=tiktok) et site d'origine, seulement à l'arrivée.
      if (location.search) u.searchParams.set('q', location.search);
      if (document.referrer && !document.referrer.startsWith(location.origin)) u.searchParams.set('r', document.referrer);
      u.searchParams.set('s', `${screen.width},${screen.height},${devicePixelRatio || 1}`);
    }
    u.searchParams.set('rnd', Math.random().toString(36).slice(2));
    first = false;
    const img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.src = u.href;
  } catch { /* le compteur ne doit jamais gêner l'appli */ }
}
