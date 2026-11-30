// Emplacements publicitaires — désactivés par défaut.
//
// - ADS.enabled === false : adSlot() ne renvoie rien, aucun espace n'est réservé,
//   aucun script tiers n'est chargé.
// - Aperçu de mise en page : ajoutez « ?apercu-pub=1 » à l'URL pour voir les emplacements
//   sous forme de cadres vides (rien n'est chargé).
// - ADS.enabled === true : le script de la régie n'est injecté qu'après consentement
//   si ADS.requireConsent est true. Voir docs/PUBLICITE.md.
import { ADS } from './config.js';
import { esc } from './ui.js';

const preview = () => new URLSearchParams(location.search).has('apercu-pub');

export function adSlot(name) {
  if (!ADS.enabled && !preview()) return '';
  if (!ADS.enabled) {
    return `<aside class="ad-slot ad-slot--preview" aria-label="Emplacement publicitaire (aperçu)">
      <p class="ad-slot__label">Emplacement publicitaire « ${esc(name)} » — aperçu, désactivé</p>
    </aside>`;
  }
  return `<aside class="ad-slot" aria-label="Publicité" data-ad-slot="${esc(name)}">
    <p class="ad-slot__label">Publicité</p>
    <div class="ad-slot__body"></div>
  </aside>`;
}

function hasConsent() {
  if (!ADS.requireConsent) return true;
  // À renseigner par votre outil de gestion du consentement (CMP).
  return Boolean(window.vccConsent && window.vccConsent.ads === true);
}

let scriptPromise = null;
function loadProviderScript() {
  if (scriptPromise) return scriptPromise;
  if (ADS.provider !== 'adsense' || !ADS.client) return Promise.reject(new Error('Régie non configurée'));
  scriptPromise = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.async = true;
    s.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADS.client)}`;
    s.crossOrigin = 'anonymous';
    s.onload = resolve;
    s.onerror = () => reject(new Error('Script publicitaire bloqué ou indisponible'));
    document.head.appendChild(s);
  });
  return scriptPromise;
}

/** Remplit les emplacements présents dans `root`. Ne bloque jamais l'application. */
export function fillAds(root) {
  if (!ADS.enabled) return;
  const slots = root.querySelectorAll('[data-ad-slot]');
  if (!slots.length) return;
  if (!hasConsent()) {
    slots.forEach((el) => el.remove());
    return;
  }
  loadProviderScript()
    .then(() => {
      slots.forEach((el) => {
        const unit = ADS.slots[el.dataset.adSlot];
        const body = el.querySelector('.ad-slot__body');
        if (!unit || !body) return el.remove();
        body.innerHTML = `<ins class="adsbygoogle" style="display:block" data-ad-client="${esc(ADS.client)}" data-ad-slot="${esc(unit)}" data-ad-format="auto" data-full-width-responsive="true"></ins>`;
        try {
          (window.adsbygoogle = window.adsbygoogle || []).push({});
        } catch {
          el.remove();
        }
      });
    })
    .catch(() => slots.forEach((el) => el.remove()));
}
