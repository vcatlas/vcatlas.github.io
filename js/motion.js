// Motion design : apparitions en cascade, barres qui se remplissent, anneau animé,
// « tampon » quand on coche un élément. Tout est coupé si l'utilisateur
// demande moins d'animations (réglage du système).
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const EASE = 'cubic-bezier(.2,.8,.2,1)';
const SPRING = 'cubic-bezier(.34,1.56,.64,1)';

/** Fait apparaître les enfants des listes marquées [data-stagger], l'un après l'autre. */
export function staggerIn(root = document, { max = 24 } = {}) {
  if (reduce.matches) return;
  root.querySelectorAll('[data-stagger]').forEach((list) => {
    [...list.children].slice(0, max).forEach((el, i) => {
      el.animate(
        [{ opacity: 0, transform: 'translateY(14px) scale(.98)' }, { opacity: 1, transform: 'none' }],
        { duration: 420, delay: 40 + i * 35, easing: EASE, fill: 'backwards' }
      );
    });
  });
}

/** Les barres de progression partent de zéro. */
export function fillBars(root = document) {
  if (reduce.matches) return;
  root.querySelectorAll('.progress__track > span').forEach((bar, i) => {
    const w = bar.style.width;
    if (!w || w === '0%') return;
    bar.animate([{ width: '0%' }, { width: w }], { duration: 900, delay: 120 + i * 50, easing: EASE, fill: 'backwards' });
  });
}

/** Anneau de progression : le pourcentage monte de 0 à sa valeur. */
export function spinRing(root = document) {
  const ring = root.querySelector('.prog-ring');
  if (!ring || reduce.matches) return;
  const target = Number(getComputedStyle(ring).getPropertyValue('--p')) || 0;
  const num = ring.querySelector('[data-ring-num]');
  const t0 = performance.now();
  const step = (t) => {
    const p = Math.min(1, (t - t0) / 1100);
    const v = target * (1 - (1 - p) ** 3);
    ring.style.setProperty('--p', v.toFixed(1));
    if (num) num.textContent = Math.round(v);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** Petit « tampon » sur le bouton coché, et sur la carte de collection qui le contient. */
export function stamp(btn, on) {
  if (reduce.matches || !btn) return;
  btn.animate([{ transform: 'scale(1)' }, { transform: 'scale(.82)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], { duration: 420, easing: SPRING });
  if (!on) return;
  const r = btn.getBoundingClientRect();
  const burst = document.createElement('span');
  burst.className = 'stamp-burst';
  burst.setAttribute('aria-hidden', 'true');
  burst.style.left = `${r.left + r.width / 2}px`;
  burst.style.top = `${r.top + r.height / 2}px`;
  for (let i = 0; i < 8; i++) {
    const s = document.createElement('i');
    s.style.setProperty('--a', `${i * 45}deg`);
    burst.appendChild(s);
  }
  document.body.appendChild(burst);
  setTimeout(() => burst.remove(), 700);
}

/** Animation commune après l'affichage d'une page. */
export function enterView(root) {
  staggerIn(root);
  fillBars(root);
  spinRing(root);
}

export const prefersReducedMotion = () => reduce.matches;
