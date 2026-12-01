// « Installer l'appli » : propose d'ajouter VC Atlas à l'écran d'accueil.
// - Android / Chrome / Edge : vrai bouton d'installation (événement beforeinstallprompt).
// - iPhone / iPad (Safari) : rappel du geste Partager → « Sur l'écran d'accueil ».
// Rien ne s'affiche si l'appli est déjà installée ou si la personne a fermé l'encart.
const KEY = 'vcc:install:ferme';
let deferred = null;

const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);
const dismissed = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferred = e;
  document.dispatchEvent(new CustomEvent('install:ready'));
});
window.addEventListener('appinstalled', () => {
  deferred = null;
  document.querySelectorAll('[data-install]').forEach((el) => (el.hidden = true));
});

/** Remplit l'encart [data-install] d'une page, et le tient à jour. Renvoie une fonction de nettoyage. */
export function mountInstall(root) {
  const box = root.querySelector('[data-install]');
  if (!box) return () => {};
  function draw() {
    if (installed() || dismissed() || (!deferred && !isIos())) { box.hidden = true; return; }
    box.hidden = false;
    box.innerHTML = `<div class="install__txt"><strong>Installe VC Atlas</strong>
        <small>${deferred ? 'Une icône sur ton écran d\'accueil, en plein écran, même hors connexion.' : 'Touche <b>Partager</b> puis <b>Sur l\'écran d\'accueil</b> pour l\'avoir comme une vraie appli.'}</small></div>
      ${deferred ? '<button type="button" class="install__btn" data-install-go>Installer</button>' : ''}
      <button type="button" class="install__close" data-install-close aria-label="Fermer">✕</button>`;
  }
  box.addEventListener('click', async (e) => {
    if (e.target.closest('[data-install-close]')) {
      try { localStorage.setItem(KEY, '1'); } catch { /* rien */ }
      box.hidden = true;
    } else if (e.target.closest('[data-install-go]') && deferred) {
      deferred.prompt();
      await deferred.userChoice.catch(() => {});
      deferred = null;
      draw();
    }
  });
  document.addEventListener('install:ready', draw);
  draw();
  return () => document.removeEventListener('install:ready', draw);
}
