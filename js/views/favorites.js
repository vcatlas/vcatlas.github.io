import { getAllEntries, getMapData, getRepertoire } from '../data.js';
import {
  getFavorites, removeFavorite, getDone, getPins, isStorageAvailable, exportData, importData, clearAll, isFound
} from '../store.js';
import { esc, breadcrumb, statusBadge, exampleBadge, emptyState, entryUrl, SPOILERS, getSpoilerPref, setSpoilerPref } from '../ui.js';
import { SITE } from '../config.js';

export async function favoritesView() {
  const [{ cats, byRef }, map, rep] = await Promise.all([getAllEntries(), getMapData(), getRepertoire().catch(() => ({ items: [], categories: [] }))]);
  const repById = new Map((rep.items || []).map((i) => [i.id, i]));
  const repCatById = new Map((rep.categories || []).map((c) => [c.id, c]));
  const repEntry = (key, id) => {
    const it = repById.get(id.split('~')[0]);
    return it && { key, titre: it.titre, kind: repCatById.get(it.categorie)?.singulier || 'Répertoire', url: `/carte?lieu=${encodeURIComponent(id)}`, statut: it.statut, exemple: false, groupe: 'repertoire' };
  };
  const catById = new Map(cats.map((c) => [c.id, c]));
  const markerById = new Map(map.marqueurs.map((m) => [m.id, m]));
  const typeById = new Map(map.types.map((t) => [t.id, t]));

  function resolve(key) {
    if (key.startsWith('fiche:')) {
      const e = byRef.get(key.slice(6));
      return e && { key, titre: e.titre, kind: catById.get(e.categorie)?.singulier || '', url: entryUrl(e.ref), statut: e.statut, exemple: e.exemple, groupe: 'fiches' };
    }
    if (key.startsWith('rep:')) return repEntry(key, key.slice(4));
    if (key.startsWith('lieu:')) {
      const id = key.slice(5);
      if (repById.has(id.split('~')[0])) return repEntry(key, id);
      const m = markerById.get(id);
      if (m) return { key, titre: m.titre, kind: typeById.get(m.type)?.singulier || '', url: `/carte?lieu=${encodeURIComponent(m.id)}`, statut: m.statut, exemple: m.exemple, groupe: 'lieux' };
      const p = getPins().find((x) => x.id === id);
      return p && { key, titre: p.titre, kind: 'Repère personnel', url: '/carte', statut: null, exemple: false, groupe: 'lieux' };
    }
    return null;
  }

  const html = `<div class="container stack-lg">
    <header class="page-head">
      <h1>Profil</h1>
      <p class="page-head__lead">Tes favoris, tes repères, tes réglages et ta sauvegarde. Tout reste sur cet appareil, sans compte : exporte une sauvegarde pour changer de téléphone.</p>
    </header>
    ${isStorageAvailable() ? '' : '<p class="notice notice--warn">Le stockage local est indisponible (navigation privée ou réglages du navigateur) : tes données seront perdues à la fermeture de la page.</p>'}
    <div data-carnet></div>

    <section class="card" id="reglages" aria-labelledby="reglages-titre">
      <h2 id="reglages-titre">Réglages</h2>
      <fieldset class="settings-group">
        <legend>Spoilers affichés sans clic</legend>
        ${Object.entries(SPOILERS).map(([k, v]) => `<label class="radio-row"><input type="radio" name="spoilers" value="${k}"${k === getSpoilerPref() ? ' checked' : ''}> ${esc(v.label)}${k === 'aucun' ? ' : tout ce qui révèle quelque chose est masqué' : k === 'leger' ? ' (conseillé) : les fins et rebondissements restent masqués' : ' : tout est affiché'}</label>`).join('')}
      </fieldset>
      <div class="settings-row"><span>Thème</span><span class="settings-row__btns"><button type="button" class="btn btn--ghost btn--small" data-set-theme="dark">Sombre</button><button type="button" class="btn btn--ghost btn--small" data-set-theme="light">Clair</button></span></div>
      <div class="settings-row"><span>Langue</span><span class="muted">Français · anglais prévu</span></div>
      <p class="small" data-settings-status role="status" aria-live="polite"></p>
    </section>

    <section class="card backup" aria-labelledby="backup-titre">
      <h2 id="backup-titre">Sauvegarde</h2>
      <p class="muted">Exporte un fichier JSON pour garder tes données ou les importer sur un autre appareil. L'import fusionne avec ce qui existe déjà.</p>
      <div class="backup__actions">
        <button type="button" class="btn btn--primary btn--small" data-export>Exporter mes données</button>
        <label class="btn btn--ghost btn--small file-btn">Importer une sauvegarde<input type="file" accept="application/json,.json" data-import class="visually-hidden"></label>
        <button type="button" class="btn btn--danger btn--small" data-clear>Tout effacer</button>
      </div>
      <p class="small" data-backup-status role="status" aria-live="polite"></p>
      <p class="small muted">Les captures ajoutées aux repères ne sont pas incluses dans la sauvegarde.</p>
    </section>

    <section class="card" aria-labelledby="apropos-titre">
      <h2 id="apropos-titre">À propos</h2>
      <p class="small">${esc(SITE.nom)} est un projet indépendant, non affilié à Rockstar Games ni à Take-Two Interactive.</p>
      <ul class="link-list"><li><a href="/a-propos">Sources et méthode</a></li><li><a href="/confidentialite">Confidentialité</a></li><li><a href="/encyclopedie/guides/contribuer">Signaler une erreur</a></li></ul>
    </section>
  </div>`;

  function mount(root) {
    const box = root.querySelector('[data-carnet]');
    const status = root.querySelector('[data-backup-status]');

    function draw() {
      const favs = getFavorites().map(resolve);
      const valid = favs.filter(Boolean);
      const missing = getFavorites().filter((k, i) => !favs[i]);
      const done = new Set(getDone());
      const nFound = [...repById.keys()].filter((id) => isFound(id, done)).length;
      const pins = getPins();

      const group = (g, titre) => {
        const list = valid.filter((v) => v.groupe === g);
        if (!list.length) return '';
        return `<section aria-labelledby="fav-${g}"><h3 id="fav-${g}">${titre} <span class="muted">(${list.length})</span></h3>
          <ul class="fav-list" role="list">${list
            .map(
              (v) => `<li class="fav-item">
                <div><a href="${v.url}" class="fav-item__title">${esc(v.titre)}</a>
                <p class="small muted">${esc(v.kind)} ${v.statut ? statusBadge(v.statut) : ''}${exampleBadge(v.exemple)}${done.has(v.key) ? ' <span class="status status--confirme">✓ Fait</span>' : ''}</p></div>
                <button type="button" class="btn btn--ghost btn--small" data-remove="${esc(v.key)}">Retirer<span class="visually-hidden"> ${esc(v.titre)} des favoris</span></button>
              </li>`
            )
            .join('')}</ul></section>`;
      };

      box.innerHTML = `<div class="carnet-grid">
        <section class="card" aria-labelledby="prog-titre">
          <h2 id="prog-titre">Ma progression</h2>
          <p class="muted">${nFound} élément${nFound > 1 ? 's' : ''} trouvé${nFound > 1 ? 's' : ''} sur ${repById.size}.</p>
          <p><a class="btn btn--primary btn--small" href="/progression">Voir ma progression</a></p>
        </section>
        <section class="card" aria-labelledby="pins-titre">
          <h2 id="pins-titre">Mes repères <span class="muted">(${pins.length})</span></h2>
          ${pins.length
            ? `<ul class="link-list">${pins.map((p) => `<li><a href="/carte?lieu=${encodeURIComponent(p.id)}">${esc(p.titre)}</a>${p.note ? ` <span class="small muted">— ${esc(p.note.slice(0, 60))}${p.note.length > 60 ? '…' : ''}</span>` : ''}</li>`).join('')}</ul>`
            : '<p class="muted">Aucun repère. Sur la carte, utilise « Ajouter un repère » pour noter un lieu qui t\'intéresse.</p>'}
          <p><a class="btn btn--ghost btn--small" href="/carte">Ouvrir la carte</a></p>
        </section>
      </div>
      <section aria-labelledby="favs-titre" class="stack-md">
        <h2 id="favs-titre">Mes favoris</h2>
        ${valid.length
          ? `${group('repertoire', 'Répertoire')}${group('lieux', 'Lieux')}${group('fiches', 'Fiches')}`
          : emptyState({
              titre: 'Aucun favori pour l\'instant',
              texte: 'Utilise le bouton étoile sur une fiche ou un lieu de la carte pour le retrouver ici.',
              actions: '<a class="btn btn--primary" href="/carte">Explorer la carte</a> <a class="btn btn--ghost" href="/encyclopedie">Parcourir l\'encyclopédie</a>'
            })}
        ${missing.length ? `<p class="notice notice--warn">${missing.length} favori${missing.length > 1 ? 's renvoient' : ' renvoie'} vers un contenu qui n'existe plus. <button type="button" class="btn btn--small btn--ghost" data-clean>Les retirer</button></p>` : ''}
      </section>`;
      box.dataset.missing = JSON.stringify(missing);
    }

    root.querySelector('#reglages').addEventListener('change', (e) => {
      if (e.target.name !== 'spoilers') return;
      setSpoilerPref(e.target.value);
      root.querySelector('[data-settings-status]').textContent = 'Réglage enregistré.';
    });
    root.addEventListener('click', (e) => {
      const th = e.target.closest('[data-set-theme]');
      if (th) {
        const cur = document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';
        if (cur !== th.dataset.setTheme) document.querySelector('[data-theme-toggle]')?.click();
        return;
      }
      const rm = e.target.closest('[data-remove]');
      if (rm) {
        removeFavorite(rm.dataset.remove);
        root.querySelector('#favs-titre')?.setAttribute('tabindex', '-1');
        root.querySelector('#favs-titre')?.focus();
        return;
      }
      if (e.target.closest('[data-clean]')) JSON.parse(box.dataset.missing || '[]').forEach(removeFavorite);
      if (e.target.closest('[data-export]')) {
        const blob = new Blob([JSON.stringify(exportData(), null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `vc-atlas-sauvegarde-${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
        status.textContent = 'Sauvegarde téléchargée.';
      }
      if (e.target.closest('[data-clear]') && confirm('Effacer tous tes favoris, ta progression et tes repères ? Cette action est définitive (exporte une sauvegarde avant si besoin).')) {
        clearAll();
        status.textContent = 'Toutes tes données ont été effacées.';
      }
    });
    root.querySelector('[data-import]').addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      e.target.value = '';
      if (!file) return;
      try {
        if (file.size > 1_000_000) throw new Error('Fichier trop volumineux.');
        const r = importData(JSON.parse(await file.text()));
        status.textContent = `Sauvegarde importée : ${r.favoris} favori(s), ${r.fait} élément(s) fait(s), ${r.reperes} nouveau(x) repère(s).`;
      } catch (err) {
        status.textContent = `Import impossible : ${err instanceof SyntaxError ? 'le fichier n\'est pas un JSON valide.' : err.message}`;
      }
    });

    const onChange = () => draw();
    document.addEventListener('donnees:change', onChange);
    draw();
    return () => document.removeEventListener('donnees:change', onChange);
  }

  return {
    title: 'Profil',
    description: 'Tes favoris, tes repères, tes réglages et ta sauvegarde, enregistrés sur cet appareil.',
    noindex: true,
    html,
    mount
  };
}
