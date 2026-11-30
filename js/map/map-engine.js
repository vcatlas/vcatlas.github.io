// Moteur de carte minimal, sans dépendance : déplacement, zoom (molette, pincement,
// double-clic, clavier) sur une image de fond, avec des marqueurs HTML.
// Les coordonnées des marqueurs sont exprimées dans le repère de l'image de fond
// (0..largeur, 0..hauteur), voir docs/CARTE.md.

const clampN = (v, min, max) => Math.min(max, Math.max(min, v));

/**
 * @param {object} opts
 * @param {number} opts.width, opts.height  taille du monde (unités = pixels du niveau 0)
 * @param {string} [opts.background]        image unique (mode simple)
 * @param {object} [opts.tiles]             mode tuiles : { url: '.../{z}/{z},{y},{x}.jpg',
 *        min, max, size: 256, available: { [z]: ['y,x', ...] } }
 * @param {number} [opts.maxZoomFactor]     zoom maximal par rapport au cadrage initial
 * @param {function} [opts.onZoom]          appelé à chaque changement d'échelle
 * @param {function} [opts.onView]          appelé (throttlé) avec la zone visible
 */
export function createMap(viewport, { width, height, background, tiles, fitBounds, maxZoomFactor = 8, onZoom, onView } = {}) {
  viewport.classList.add('map-viewport');
  viewport.innerHTML = `<div class="map-stage" style="width:${width}px;height:${height}px">
      ${tiles
        ? '<div class="map-tiles map-tiles--base"></div><div class="map-tiles map-tiles--detail"></div>'
        : `<img class="map-bg" src="${background}" alt="" width="${width}" height="${height}" draggable="false" decoding="async">`}
      <div class="map-layer"></div>
    </div>`;
  const stage = viewport.querySelector('.map-stage');
  const layer = viewport.querySelector('.map-layer');
  const bg = viewport.querySelector('.map-bg');

  let s = 1, tx = 0, ty = 0, fitS = 1, minS = 0.2, maxS = 6;
  let interacted = false; // l'utilisateur a-t-il déplacé ou zoomé la carte ?
  let raf = 0;

  const size = () => ({ w: viewport.clientWidth, h: viewport.clientHeight });

  // --- Tuiles ---------------------------------------------------------------
  const available = tiles ? Object.fromEntries(Object.entries(tiles.available || {}).map(([z, list]) => [z, new Set(list)])) : null;
  const baseEl = viewport.querySelector('.map-tiles--base');
  const detailEl = viewport.querySelector('.map-tiles--detail');
  const tileEls = new Map();
  let currentZ = -1;
  const tileUrl = (z, y, x) => tiles.url.replace(/\{z\}/g, z).replace('{y}', y).replace('{x}', x);
  function tileImg(z, y, x) {
    const span = tiles.size / 2 ** z;
    const img = document.createElement('img');
    img.alt = '';
    img.draggable = false;
    img.decoding = 'async';
    img.className = 'map-tile';
    img.style.cssText = `left:${x * span}px;top:${y * span}px;width:${span + 0.02 * span}px;height:${span + 0.02 * span}px`;
    img.onerror = () => img.remove();
    img.src = tileUrl(z, y, x);
    return img;
  }
  function drawBase() {
    const z = tiles.min;
    const n = (width / tiles.size) * 2 ** z;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (!available || !available[z] || available[z].has(`${y},${x}`)) baseEl.appendChild(tileImg(z, y, x));
    }
  }
  function updateTiles() {
    if (!tiles) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const z = clampN(Math.ceil(Math.log2(Math.max(s * dpr, 1e-6))), tiles.min, tiles.max);
    if (z !== currentZ) {
      detailEl.innerHTML = '';
      tileEls.clear();
      currentZ = z;
    }
    if (z === tiles.min) return;
    const { w, h } = size();
    const span = tiles.size / 2 ** z;
    const n = (width / tiles.size) * 2 ** z;
    const x0 = clampN(Math.floor(-tx / s / span) - 1, 0, n - 1), x1 = clampN(Math.floor((w - tx) / s / span) + 1, 0, n - 1);
    const y0 = clampN(Math.floor(-ty / s / span) - 1, 0, n - 1), y1 = clampN(Math.floor((h - ty) / s / span) + 1, 0, n - 1);
    const wanted = new Set();
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const key = `${y},${x}`;
      if (available && available[z] && !available[z].has(key)) continue;
      wanted.add(key);
      if (!tileEls.has(key)) {
        const img = tileImg(z, y, x);
        tileEls.set(key, img);
        detailEl.appendChild(img);
      }
    }
    // On libère les tuiles très éloignées pour limiter la mémoire.
    if (tileEls.size > 400) {
      for (const [key, img] of tileEls) if (!wanted.has(key)) { img.remove(); tileEls.delete(key); }
    }
  }

  let viewTimer = 0;
  function emitView() {
    if (!onView) return;
    clearTimeout(viewTimer);
    viewTimer = setTimeout(() => {
      const { w, h } = size();
      onView({ scale: s, fit: fitS, x0: -tx / s, y0: -ty / s, x1: (w - tx) / s, y1: (h - ty) / s });
    }, 60);
  }

  // Netteté : pendant un geste, la scène est une couche GPU (fluide) ; à l'arrêt,
  // on la rend « normale » pour que le navigateur la redessine à la bonne résolution
  // (sinon il étire l'image calculée au départ et tout devient flou en zoomant).
  let crispTimer = 0;
  function apply() {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      stage.style.willChange = 'transform';
      stage.style.transform = `translate(${tx}px, ${ty}px) scale(${s})`;
      clearTimeout(crispTimer);
      crispTimer = setTimeout(() => { stage.style.willChange = 'auto'; }, 180);
      stage.style.setProperty('--inv', String(1 / s));
      viewport.classList.toggle('show-labels', s >= fitS * 1.6);
      onZoom && onZoom({ scale: s, fit: fitS, min: minS, max: maxS });
      updateTiles();
      emitView();
    });
  }

  function clampPan() {
    const { w, h } = size();
    const mw = width * s, mh = height * s, m = 60;
    tx = mw + 2 * m <= w ? (w - mw) / 2 : clampN(tx, w - mw - m, m);
    ty = mh + 2 * m <= h ? (h - mh) / 2 : clampN(ty, h - mh - m, m);
  }

  function animate() {
    stage.classList.add('is-animating');
    clearTimeout(animate.t);
    animate.t = setTimeout(() => stage.classList.remove('is-animating'), 320);
  }

  // Zone cadrée par défaut (ex. la terre ferme plutôt que tout l'océan).
  const [bx0, by0, bx1, by1] = fitBounds || [0, 0, width, height];
  function computeScales() {
    const { w, h } = size();
    fitS = Math.min(w / (bx1 - bx0), h / (by1 - by0)) * (fitBounds ? 0.96 : 1);
    minS = Math.min(fitS * 0.9, Math.min(w / width, h / height));
    maxS = fitS * maxZoomFactor;
  }
  function fit({ animated = false } = {}) {
    interacted = false;
    const { w, h } = size();
    if (!w || !h) return;
    computeScales();
    s = fitS;
    tx = w / 2 - ((bx0 + bx1) / 2) * s;
    ty = h / 2 - ((by0 + by1) / 2) * s;
    clampPan();
    if (animated) animate();
    apply();
  }

  function zoomAt(factor, cx, cy, { animated = false } = {}) {
    interacted = true;
    const ns = clampN(s * factor, minS, maxS);
    const k = ns / s;
    tx = cx - (cx - tx) * k;
    ty = cy - (cy - ty) * k;
    s = ns;
    clampPan();
    if (animated) animate();
    apply();
  }

  function zoomBy(factor) {
    const { w, h } = size();
    zoomAt(factor, w / 2, h / 2, { animated: true });
  }

  function panBy(dx, dy, { animated = false } = {}) {
    interacted = true;
    tx += dx;
    ty += dy;
    clampPan();
    if (animated) animate();
    apply();
  }

  function centerOn(x, y, { zoom, animated = true, offsetX = 0, offsetY = 0 } = {}) {
    interacted = true;
    const { w, h } = size();
    if (zoom) s = clampN(Math.max(s, fitS * zoom), minS, maxS);
    tx = w / 2 + Math.min(offsetX, w / 4) - x * s;
    ty = h / 2 + Math.max(offsetY, -h / 3) - y * s;
    clampPan();
    if (animated) animate();
    apply();
  }

  /** Restaure une vue précise (centre + échelle), par exemple au retour sur la carte. */
  function setView(x, y, scale) {
    if (!Number.isFinite(scale)) return;
    interacted = true;
    const { w, h } = size();
    s = clampN(scale, minS, maxS);
    tx = w / 2 - x * s;
    ty = h / 2 - y * s;
    clampPan();
    apply();
  }

  /** Le point (x, y) est-il visible avec une marge ? */
  function isVisible(x, y, margin = 40) {
    const { w, h } = size();
    const px = x * s + tx, py = y * s + ty;
    return px > margin && px < w - margin && py > margin && py < h - margin;
  }

  // --- Pointeurs : glisser et pincer -----------------------------------------
  const pointers = new Map();
  let moved = 0;
  let captured = false;
  let suppressClick = false;
  let lastPinch = null;

  function onDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) {
      moved = 0;
      captured = false;
    }
    if (pointers.size === 2) lastPinch = null;
  }

  function onMove(e) {
    const prev = pointers.get(e.pointerId);
    if (!prev) return;
    const cur = { x: e.clientX, y: e.clientY };
    pointers.set(e.pointerId, cur);
    if (pointers.size === 1) {
      const dx = cur.x - prev.x, dy = cur.y - prev.y;
      moved += Math.abs(dx) + Math.abs(dy);
      if (moved > 5) {
        if (!captured) {
          try { viewport.setPointerCapture(e.pointerId); } catch { /* rien */ }
          captured = true;
          viewport.classList.add('is-dragging');
        }
        panBy(dx, dy);
      }
    } else if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      const rect = viewport.getBoundingClientRect();
      const mid = { x: (a.x + b.x) / 2 - rect.left, y: (a.y + b.y) / 2 - rect.top };
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (lastPinch) {
        tx += mid.x - lastPinch.mid.x;
        ty += mid.y - lastPinch.mid.y;
        zoomAt(dist / lastPinch.dist, mid.x, mid.y);
      }
      lastPinch = { mid, dist };
      moved = 99;
    }
  }

  function onUp(e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.delete(e.pointerId);
    if (pointers.size < 2) lastPinch = null;
    if (pointers.size === 0) {
      viewport.classList.remove('is-dragging');
      if (moved > 5) suppressClick = true;
      setTimeout(() => (suppressClick = false), 0);
    }
  }

  function onClickCapture(e) {
    if (suppressClick) {
      e.stopPropagation();
      e.preventDefault();
      suppressClick = false;
    }
  }

  function onWheel(e) {
    e.preventDefault();
    const rect = viewport.getBoundingClientRect();
    const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
    zoomAt(Math.exp(-delta * 0.0018), e.clientX - rect.left, e.clientY - rect.top);
  }

  function onDblClick(e) {
    if (e.target.closest('button')) return;
    const rect = viewport.getBoundingClientRect();
    zoomAt(e.shiftKey ? 1 / 1.8 : 1.8, e.clientX - rect.left, e.clientY - rect.top, { animated: true });
  }

  function onKey(e) {
    if (e.target !== viewport) return;
    const step = 80;
    const map = {
      ArrowLeft: () => panBy(step, 0, { animated: true }),
      ArrowRight: () => panBy(-step, 0, { animated: true }),
      ArrowUp: () => panBy(0, step, { animated: true }),
      ArrowDown: () => panBy(0, -step, { animated: true }),
      '+': () => zoomBy(1.4),
      '=': () => zoomBy(1.4),
      '-': () => zoomBy(1 / 1.4),
      '0': () => fit({ animated: true })
    };
    const fn = map[e.key];
    if (fn) {
      e.preventDefault();
      fn();
    }
  }

  // Garde le centre visible lors d'un redimensionnement.
  let lastSize = size();
  const ro = new ResizeObserver(() => {
    const cur = size();
    if (!cur.w || !cur.h) return;
    const wasFit = !interacted;
    const cx = (lastSize.w / 2 - tx) / s, cy = (lastSize.h / 2 - ty) / s;
    lastSize = cur;
    const old = s;
    computeScales();
    if (wasFit) return fit();
    s = clampN(old, minS, maxS);
    centerOn(cx, cy, { animated: false });
  });

  viewport.addEventListener('pointerdown', onDown);
  viewport.addEventListener('pointermove', onMove);
  viewport.addEventListener('pointerup', onUp);
  viewport.addEventListener('pointercancel', onUp);
  viewport.addEventListener('click', onClickCapture, true);
  viewport.addEventListener('wheel', onWheel, { passive: false });
  viewport.addEventListener('dblclick', onDblClick);
  viewport.addEventListener('keydown', onKey);
  ro.observe(viewport);
  if (tiles) drawBase();
  fit();
  if (bg) bg.addEventListener('error', () => viewport.classList.add('bg-error'));

  /** Convertit un point de l'écran en coordonnées du fond de carte. */
  function toWorld(clientX, clientY) {
    const rect = viewport.getBoundingClientRect();
    return { x: (clientX - rect.left - tx) / s, y: (clientY - rect.top - ty) / s };
  }
  function center() {
    const { w, h } = size();
    return { x: (w / 2 - tx) / s, y: (h / 2 - ty) / s };
  }

  return {
    layer,
    toWorld,
    center,
    fit,
    zoomBy,
    centerOn,
    setView,
    isVisible,
    get scale() { return s; },
    get fitScale() { return fitS; },
    destroy() {
      ro.disconnect();
      cancelAnimationFrame(raf);
      clearTimeout(viewTimer); clearTimeout(crispTimer);
    }
  };
}
