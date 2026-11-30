// Mise à jour des balises de titre, description, URL canonique et aperçu de partage.
import { SITE } from './config.js';

function setMetaTag(attr, key, value) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
}

export function setMeta({ title, description, noindex = false, image } = {}) {
  const fullTitle = title ? `${title} · ${SITE.nom}` : `${SITE.nom} · ${SITE.slogan}`;
  const desc = description || SITE.description;
  const base = SITE.url || location.origin;
  const url = base + location.pathname;
  const img = (image && image.startsWith('http') ? image : base + (image || SITE.imagePartage));

  document.title = fullTitle;
  setMetaTag('name', 'description', desc);
  setMetaTag('name', 'robots', noindex ? 'noindex, follow' : 'index, follow');
  setMetaTag('property', 'og:title', fullTitle);
  setMetaTag('property', 'og:description', desc);
  setMetaTag('property', 'og:url', url);
  setMetaTag('property', 'og:image', img);

  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.rel = 'canonical';
    document.head.appendChild(link);
  }
  link.href = url;
  return fullTitle;
}
