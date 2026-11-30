// Effets de relief et de mouvement de VC Atlas :
//  - cartes qui s'inclinent sous le doigt ou la souris (data-tilt), avec un reflet ;
//  - léger effet de profondeur quand on penche le téléphone (gyroscope) ;
//  - onde lumineuse au toucher des boutons ;
//  - écran d'ouverture (une fois par session) : la ville, puis le néon qui s'allume ;
//  - parallaxe de l'image de la ville à l'accueil.
// Tout est coupé si le système demande moins d'animations.
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;

function tilt() {
  let active = null;
  const reset = (el) => { el.style.removeProperty('--rx'); el.style.removeProperty('--ry'); el.classList.remove('is-tilting'); };
  document.addEventListener('pointermove', (e) => {
    if (reduce.matches) return;
    const el = e.target.closest('[data-tilt]');
    if (active && active !== el) reset(active);
    active = el;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    const max = Number(el.dataset.tilt) || 6;
    el.style.setProperty('--rx', `${(-y * max).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(x * max).toFixed(2)}deg`);
    el.style.setProperty('--mx', `${((x + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${((y + 0.5) * 100).toFixed(1)}%`);
    el.classList.add('is-tilting');
  }, { passive: true });
  const end = () => { if (active) reset(active); active = null; };
  document.addEventListener('pointerleave', end);
  document.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') end(); });
  document.addEventListener('pointercancel', end);
}

function gyro() {
  if (!('DeviceOrientationEvent' in window)) return;
  let raf = 0;
  let gx = 0;
  let gy = 0;
  window.addEventListener('deviceorientation', (e) => {
    if (reduce.matches || e.gamma == null) return;
    gx = Math.max(-1, Math.min(1, e.gamma / 30));
    gy = Math.max(-1, Math.min(1, (e.beta - 45) / 30));
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      root.style.setProperty('--gx', gx.toFixed(3));
      root.style.setProperty('--gy', gy.toFixed(3));
    });
  }, { passive: true });
}

function ripple() {
  document.addEventListener('pointerdown', (e) => {
    if (reduce.matches) return;
    const el = e.target.closest('.btn, .found-btn, .post__map, .story, .qs__tab, .seg__btn, .coll-tabs a');
    if (!el) return;
    const r = el.getBoundingClientRect();
    const s = document.createElement('span');
    s.className = 'fx-ripple';
    s.setAttribute('aria-hidden', 'true');
    const d = Math.max(r.width, r.height) * 2.2;
    s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    el.style.overflow = 'hidden';
    el.appendChild(s);
    setTimeout(() => s.remove(), 650);
  }, { passive: true });
}

function splash() {
  if (reduce.matches) return;
  try { if (sessionStorage.getItem('vcc:splash')) return; sessionStorage.setItem('vcc:splash', '1'); } catch { return; }
  const el = document.createElement('div');
  el.className = 'fx-splash';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="fx-splash__city"></div><p class="fx-splash__logo">vc atlas</p><p class="fx-splash__sub">Leonida, la nuit</p>';
  document.body.appendChild(el);
  el.addEventListener('click', () => el.classList.add('is-out'));
  setTimeout(() => el.classList.add('is-out'), 1700);
  setTimeout(() => el.remove(), 2400);
}

function parallax() {
  let raf = 0;
  window.addEventListener('scroll', () => {
    if (reduce.matches || raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      root.style.setProperty('--sy', Math.min(window.scrollY, 900).toFixed(0));
    });
  }, { passive: true });
}

export function initFx() {
  tilt();
  gyro();
  ripple();
  parallax();
  splash();
}
