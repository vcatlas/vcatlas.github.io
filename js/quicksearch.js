// Barre de recherche flottante, en bas de l'écran, sur toutes les pages
// (sauf la carte et la page Recherche, qui ont déjà leur propre champ).
// Résultats instantanés pendant la frappe. Une flèche permet de la replier ;
// le choix est mémorisé sur l'appareil.
import { esc, normalize } from './ui.js';
import { buildIndex, score } from './views/search.js';

const KEY = 'vcc:qs:replie';
const readCollapsed = () => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };
const saveCollapsed = (v) => { try { localStorage.setItem(KEY, v ? '1' : '0'); } catch { /* rien */ } };

const ICON_SEARCH = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
const ICON_DOWN = '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20"><path d="m6 9 6 6 6-6"/></svg>';
const ICON_UP = '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18"><path d="m6 15 6-6 6 6"/></svg>';

let index = null;
let indexPromise = null;
const loadIndex = () => (indexPromise ||= buildIndex().then((r) => (index = r.items)).catch(() => (indexPromise = null)));

export function initQuickSearch(navigate) {
  const box = document.createElement('div');
  box.className = 'qs';
  box.innerHTML = `
    <div class="qs__panel" id="qs-results" role="listbox" aria-label="Résultats" hidden></div>
    <form class="qs__bar" role="search" action="/recherche" method="get">
      <span class="qs__icon">${ICON_SEARCH}</span>
      <label class="visually-hidden" for="qs-input">Rechercher dans VC Atlas</label>
      <input id="qs-input" name="q" type="search" placeholder="Infernus, OVNI, panthère, banque…" autocomplete="off" enterkeyhint="search"
        role="combobox" aria-autocomplete="list" aria-controls="qs-results" aria-expanded="false">
      <button type="button" class="qs__toggle" data-qs-hide aria-label="Masquer la barre de recherche">${ICON_DOWN}</button>
    </form>
    <button type="button" class="qs__tab" data-qs-show aria-label="Afficher la barre de recherche">${ICON_SEARCH}${ICON_UP}</button>`;
  document.body.appendChild(box);

  const form = box.querySelector('form');
  const input = box.querySelector('input');
  const panel = box.querySelector('.qs__panel');
  let results = [];
  let active = -1;

  function setCollapsed(v, focus = false) {
    box.classList.toggle('is-collapsed', v);
    box.querySelector('[data-qs-show]').tabIndex = v ? 0 : -1;
    form.inert = v;
    saveCollapsed(v);
    closePanel();
    if (focus) (v ? box.querySelector('[data-qs-show]') : input).focus();
  }

  function closePanel() {
    panel.hidden = true;
    input.setAttribute('aria-expanded', 'false');
    input.removeAttribute('aria-activedescendant');
    active = -1;
  }

  function renderResults() {
    const q = input.value.trim();
    if (!q) { closePanel(); return; }
    if (!index) {
      panel.innerHTML = '<p class="qs__hint">Chargement…</p>';
      panel.hidden = false;
      loadIndex().then(renderResults);
      return;
    }
    const terms = normalize(q).split(/\s+/).filter(Boolean);
    results = index.map((it) => ({ it, s: score(it, terms) })).filter((r) => r.s > 0).sort((a, b) => b.s - a.s).slice(0, 7).map((r) => r.it);
    active = -1;
    panel.innerHTML = results.length
      ? `${results.map((r, i) => `<a class="qs__item" id="qs-opt-${i}" role="option" href="${esc(r.url)}">
          <span class="qs__title">${esc(r.titre)}</span><span class="qs__kind">${esc(r.kindLabel)}</span></a>`).join('')}
        <a class="qs__all" href="/recherche?q=${encodeURIComponent(q)}">Tous les résultats pour « ${esc(q)} »</a>`
      : `<p class="qs__hint">Rien trouvé pour « ${esc(q)} ». Essaie un autre mot (nom, lieu, type).</p>`;
    panel.hidden = false;
    input.setAttribute('aria-expanded', 'true');
  }

  function highlight(i) {
    const opts = panel.querySelectorAll('.qs__item');
    if (!opts.length) return;
    active = (i + opts.length) % opts.length;
    opts.forEach((o, k) => o.classList.toggle('is-active', k === active));
    input.setAttribute('aria-activedescendant', opts[active].id);
  }

  function go(url) {
    closePanel();
    input.value = '';
    input.blur();
    navigate(url);
  }

  let t = 0;
  input.addEventListener('input', () => { clearTimeout(t); t = setTimeout(renderResults, 90); });
  input.addEventListener('focus', () => { loadIndex(); if (input.value.trim()) renderResults(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); highlight(active + 1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); highlight(active - 1); }
    else if (e.key === 'Escape') { closePanel(); }
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (active >= 0 && results[active]) go(results[active].url);
    else if (q) go(`/recherche?q=${encodeURIComponent(q)}`);
  });
  panel.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a) return;
    e.preventDefault();
    go(a.getAttribute('href'));
  });
  document.addEventListener('pointerdown', (e) => { if (!box.contains(e.target)) closePanel(); });
  box.querySelector('[data-qs-hide]').addEventListener('click', () => setCollapsed(true, true));
  box.querySelector('[data-qs-show]').addEventListener('click', () => {
    if (box.classList.contains('is-mini')) { setMini(false); input.focus(); return; }
    setCollapsed(false, true);
  });

  // En faisant défiler vers le bas, la barre se replie en petite loupe pour libérer l'écran ;
  // elle revient dès qu'on remonte. Ce repli-là n'est pas mémorisé.
  function setMini(v) {
    if (box.classList.contains('is-mini') === v) return;
    box.classList.toggle('is-mini', v);
    if (!box.classList.contains('is-collapsed')) {
      form.inert = v;
      box.querySelector('[data-qs-show]').tabIndex = v ? 0 : -1;
    }
  }
  let lastY = window.scrollY;
  let raf = 0;
  window.addEventListener('scroll', () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      const y = window.scrollY;
      const busy = document.activeElement === input || !panel.hidden;
      if (!busy && y > lastY + 6 && y > 140) setMini(true);
      else if (y < lastY - 6 || y < 140) setMini(false);
      lastY = y;
    });
  }, { passive: true });

  setCollapsed(readCollapsed());
  // Préchargement discret de l'index, pour des résultats dès la première lettre.
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1500));
  idle(() => loadIndex(), { timeout: 4000 });
  return box;
}

/** Affiche ou masque la barre selon la page. */
export function syncQuickSearch(path) {
  const hide = path === '/carte' || path === '/recherche';
  document.body.classList.toggle('has-qs', !hide);
  const box = document.querySelector('.qs');
  if (box) box.hidden = hide;
}
