// Point d'entrée : routeur, gestion de la navigation, favoris, état réseau.
import { SITE } from './config.js';
import { setMeta } from './seo.js';
import { getFavorites, toggleFavorite, toggleDone, setFound, isFound } from './store.js';
import { refreshFavButtons, spinner } from './ui.js';
import { enterView, stamp } from './motion.js';
import { sectionArt } from './illustrations.js';
import { initQuickSearch, syncQuickSearch } from './quicksearch.js';
import { initFx } from './fx.js';
import './install.js';
import { countView } from './stats.js';
import { homeView } from './views/home.js';
import { encyclopediaView, categoryView, entryView } from './views/encyclopedia.js';
import { mapView } from './views/map.js';
import { searchView } from './views/search.js';
import { favoritesView } from './views/favorites.js';
import { collectionsView } from './views/collections.js';
import { progressionView } from './views/progression.js';
import { decouvertesView } from './views/decouvertes.js';
import { newsView } from './views/news.js';
import { aboutView, privacyView, notFoundView, errorView } from './views/pages.js';

const routes = [
  // Barre à 5 onglets : Atlas, Collections, Progression, Découvertes, Profil.
  { re: /^\/$/, view: homeView, nav: 'atlas' },
  { re: /^\/carte$/, view: mapView, nav: 'atlas' },
  { re: /^\/collections$/, view: collectionsView, nav: 'collections' },
  { re: /^\/progression$/, view: progressionView, nav: 'progression' },
  { re: /^\/decouvertes$/, view: decouvertesView, nav: 'decouvertes' },
  { re: /^\/encyclopedie$/, view: encyclopediaView, nav: 'decouvertes' },
  { re: /^\/encyclopedie\/guides$/, view: categoryView, nav: 'decouvertes', fixed: ['guides'] },
  { re: /^\/encyclopedie\/([a-z0-9-]+)$/, view: categoryView, nav: 'decouvertes' },
  { re: /^\/encyclopedie\/guides\/([a-z0-9-]+)$/, view: entryView, nav: 'decouvertes', fixed: ['guides'] },
  { re: /^\/encyclopedie\/([a-z0-9-]+)\/([a-z0-9-]+)$/, view: entryView, nav: 'decouvertes' },
  { re: /^\/actualites$/, view: newsView, nav: 'decouvertes' },
  { re: /^\/recherche$/, view: searchView, nav: '' },
  { re: /^\/profil$/, view: favoritesView, nav: 'profil' },
  { re: /^\/favoris$/, view: favoritesView, nav: 'profil' },
  { re: /^\/a-propos$/, view: aboutView, nav: '' },
  { re: /^\/confidentialite$/, view: privacyView, nav: '' }
];

const main = document.getElementById('contenu');
const announcer = document.querySelector('[data-route-announcer]');
let cleanup = null;
let renderId = 0;
let firstRender = true;

export function navigate(url, { replace = false } = {}) {
  if (replace) history.replaceState(null, '', url);
  else history.pushState(null, '', url);
  render();
}

function currentPath() {
  let p = location.pathname;
  try {
    p = decodeURIComponent(p);
  } catch {
    /* URL mal formée : traitée comme introuvable */
  }
  if (p.length > 1) p = p.replace(/\/+$/, '');
  return p || '/';
}

async function render() {
  const id = ++renderId;
  if (cleanup) {
    try { cleanup(); } catch { /* rien */ }
    cleanup = null;
  }
  const path = currentPath();
  const query = new URLSearchParams(location.search);
  let route = null;
  let params = [];
  for (const r of routes) {
    const m = path.match(r.re);
    if (m) {
      route = r;
      params = [...(r.fixed || []), ...m.slice(1)];
      break;
    }
  }

  // Indicateur de chargement si la vue tarde (évite un clignotement).
  const loadingTimer = setTimeout(() => {
    if (id === renderId) {
      main.setAttribute('aria-busy', 'true');
      main.innerHTML = spinner();
    }
  }, 150);

  let result;
  try {
    result = route ? await route.view({ params, query, navigate }) : notFoundView();
  } catch (err) {
    console.error(err);
    result = errorView(err);
  }
  clearTimeout(loadingTimer);
  if (id !== renderId) return; // une navigation plus récente a eu lieu

  const swap = () => { main.innerHTML = result.html; };
  if (!firstRender && document.startViewTransition && !reduceMotion.matches) await document.startViewTransition(swap).updateCallbackDone;
  else swap();
  main.dataset.section = route ? route.nav || 'atlas' : 'atlas';
  document.body.dataset.section = main.dataset.section;
  document.body.dataset.page = path === '/' ? 'accueil' : '';
  main.querySelectorAll('.page-head').forEach((h) => {
    if (!h.querySelector('.page-head__art')) h.insertAdjacentHTML('beforeend', `<div class="page-head__art" aria-hidden="true">${sectionArt(path, main.dataset.section)}</div>`);
  });
  main.removeAttribute('aria-busy');
  const title = setMeta(result);
  countView(route ? path : '/404');
  updateNav(route ? route.nav : '');
  closeMobileNav();
  syncHeaderSearch(path, query);
  syncQuickSearch(path);
  refreshFavButtons(main);
  try {
    cleanup = result.mount ? result.mount(main) || null : null;
  } catch (err) {
    console.error(err);
  }
  if (path !== '/carte') enterView(main);

  if (!firstRender) {
    if (!location.hash) window.scrollTo(0, 0);
    const h1 = main.querySelector('h1');
    if (h1) {
      h1.setAttribute('tabindex', '-1');
      h1.focus({ preventScroll: true });
    }
    announcer.textContent = title;
  }
  if (location.hash) {
    const target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
  }
  firstRender = false;
}

function updateNav(key) {
  document.querySelectorAll('[data-nav]').forEach((a) => {
    if (a.dataset.nav === key || (key && a.dataset.navAlso === key)) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

function syncHeaderSearch(path, query) {
  const input = document.getElementById('recherche-globale');
  if (input && document.activeElement !== input) input.value = path === '/recherche' ? query.get('q') || '' : '';
}

// --- Liens internes : navigation sans rechargement -------------------------
document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest('a[href]');
  if (!a || a.target || a.hasAttribute('download') || a.origin !== location.origin) return;
  if (/\.[a-z0-9]{2,5}$/i.test(a.pathname)) return; // fichiers (images, docs…)
  if (a.pathname === location.pathname && a.search === location.search && a.hash) return; // ancre locale
  e.preventDefault();
  if (a.href !== location.href) navigate(a.pathname + a.search + a.hash);
});
window.addEventListener('popstate', render);
initQuickSearch(navigate);
initFx();

// --- Formulaires de recherche ---------------------------------------------
document.addEventListener('submit', (e) => {
  const form = e.target.closest('[data-search-form]');
  if (!form) return;
  e.preventDefault();
  const q = (new FormData(form).get('q') || '').toString().trim();
  navigate(q ? `/recherche?q=${encodeURIComponent(q)}` : '/recherche');
});

// --- Favoris ----------------------------------------------------------------
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-fav]');
  if (!btn) return;
  e.preventDefault();
  const added = toggleFavorite(btn.dataset.fav);
  buzz();
  const nom = btn.dataset.favName || 'Élément';
  announcer.textContent = added ? `${nom} ajouté aux favoris` : `${nom} retiré des favoris`;
});
// --- Trouvé / Pas trouvé (répertoire) --------------------------------------
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-found], [data-found-toggle]');
  if (!btn) return;
  e.preventDefault();
  const id = btn.dataset.found || btn.dataset.foundToggle;
  const want = btn.dataset.found ? btn.dataset.foundVal === '1' : !isFound(id);
  if (want === isFound(id) && btn.dataset.found) return; // déjà dans cet état : rien ne change
  setFound(id, want);
  stamp(btn, want);
  buzz(want ? [10, 40, 18] : 8);
  const nom = btn.dataset.foundName || 'Élément';
  announcer.textContent = want ? `${nom} marqué comme trouvé` : `${nom} marqué comme pas trouvé`;
});
// --- Progression (« fait ») -------------------------------------------------
document.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-done]');
  if (!btn) return;
  e.preventDefault();
  const done = toggleDone(btn.dataset.done);
  stamp(btn, done);
  buzz(done ? [10, 40, 18] : 8);
  const nom = btn.dataset.doneName || 'Élément';
  announcer.textContent = done ? `${nom} marqué comme fait` : `${nom} marqué comme à faire`;
});
// --- Raccourci « / » pour la recherche ----------------------------------
document.addEventListener('keydown', (e) => {
  if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey) return;
  const t = e.target;
  if (t.closest('input, textarea, select, [contenteditable="true"], [data-map]')) return;
  e.preventDefault();
  const qs = document.getElementById('qs-input');
  const qsOk = qs && !qs.closest('.qs').hidden && !qs.closest('.is-collapsed');
  const input = main.querySelector('input[type="search"]') || (qsOk ? qs : document.getElementById('recherche-globale'));
  if (getComputedStyle(input).display !== 'none') input.focus();
});
function updateFavCount() {
  const n = getFavorites().length;
  document.querySelectorAll('[data-fav-count]').forEach((el) => {
    el.hidden = n === 0;
    el.textContent = String(n);
    el.setAttribute('aria-label', `${n} favori${n > 1 ? 's' : ''}`);
  });
}
document.addEventListener('donnees:change', () => {
  updateFavCount();
  refreshFavButtons();
});
updateFavCount();

// --- Sensations « appli » : vibration légère, thème ------------------------
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
/** Petite vibration de confirmation (téléphones Android uniquement). */
function buzz(pattern = 8) {
  try { if (navigator.vibrate && !reduceMotion.matches) navigator.vibrate(pattern); } catch { /* rien */ }
}
const themeBtn = document.querySelector('[data-theme-toggle]');
const themeMeta = document.querySelector('meta[name="theme-color"]');
function applyTheme(t) {
  if (t === 'light') document.documentElement.dataset.theme = 'light';
  else delete document.documentElement.dataset.theme;
  themeBtn?.setAttribute('aria-label', t === 'light' ? 'Passer en thème sombre' : 'Passer en thème clair');
  themeMeta?.setAttribute('content', t === 'light' ? '#f7f1ea' : '#14213d');
}
applyTheme(document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');
themeBtn?.addEventListener('click', () => {
  const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  applyTheme(next);
  try { localStorage.setItem('vcc:theme', next); } catch { /* navigation privée */ }
  buzz();
});

// --- Menu mobile ------------------------------------------------------------
const toggle = document.querySelector('.nav-toggle');
const nav = document.getElementById('nav-principale');
function closeMobileNav() {
  toggle.setAttribute('aria-expanded', 'false');
  nav.classList.remove('is-open');
}
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('is-open', open);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && nav.classList.contains('is-open')) {
    closeMobileNav();
    toggle.focus();
  }
});

// --- État du réseau -------------------------------------------------------
const banner = document.querySelector('[data-network-banner]');
function updateNetwork(changed) {
  if (!navigator.onLine) {
    banner.hidden = false;
    banner.className = 'network-banner network-banner--offline';
    banner.textContent = 'Tu es hors connexion. Les pages déjà consultées restent disponibles.';
  } else if (changed) {
    banner.hidden = false;
    banner.className = 'network-banner network-banner--online';
    banner.textContent = 'Connexion rétablie.';
    setTimeout(() => { if (navigator.onLine) banner.hidden = true; }, 3000);
  } else {
    banner.hidden = true;
  }
}
window.addEventListener('online', () => updateNetwork(true));
window.addEventListener('offline', () => updateNetwork(true));
updateNetwork(false);

// --- Service worker (hors-ligne) ----------------------------------------------
if (SITE.horsLigne && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    // Quand une nouvelle version prend la main, on recharge une fois pour l'afficher tout de suite.
    const hadController = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloaded) return;
      reloaded = true;
      location.reload();
    });
    navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' })
      .then((reg) => {
        reg.update().catch(() => {});
        document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') reg.update().catch(() => {}); });
      })
      .catch(() => { /* facultatif */ });
  });
}

render();
