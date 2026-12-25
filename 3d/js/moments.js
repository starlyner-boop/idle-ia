// PROTOTYPE - NOT FOR PRODUCTION
// Le défi d'ami : un lien qui contient la graine du concours et le score à battre.
// Rien ne part tout seul : le joueur appuie toujours sur Partager. Règles dans js/bureau.js.
(function () {
  'use strict';
  /** @param {object} u outils de js/ui.js ; u.Pu : js/pupitre.js */
  window.createMoments = function (u) {
    const { E, esc, ask, toast, Pu } = u, Y = () => E.S.y;
    const base = () => (/^https?:$/.test(location.protocol) ? location.origin + location.pathname.replace(/index\.html$/, '') : 'https://starlyner-boop.github.io/idle-ia/3d/');
    /** Ouvre la feuille de partage du téléphone, ou copie le texte. */
    async function send(text, url) { if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(`${text}\n${url}`); toast('Copié. Collez-le où vous voulez.'); } catch (e) { ask({ title: 'À copier', body: `<textarea rows="5" readonly aria-label="Texte à copier">${esc(`${text}\n${url}`)}</textarea>`, buttons: [{ t: 'Fermer' }] }); } }

    // ---------- défi d'ami : tout tient dans le lien, rien n'est envoyé à un serveur
    const link = (seed, n) => `${base()}#defi=${seed}-${n}-${encodeURIComponent(Y().name || '')}`;
    function challenge(seed, n) { send(`J'ai étiqueté ${n} image${n > 1 ? 's' : ''} en 20 secondes dans Idle IA 3D. Tu fais mieux ?`, link(seed, n)); }
    function read(hash) { const m = /^#defi=(\d{1,9})-(\d{1,2})-([^&]*)$/.exec(hash || ''); if (!m || +m[2] > 60) return null; let n = ''; try { n = decodeURIComponent(m[3]).replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, '').slice(0, 20); } catch (e) { /* nom illisible */ } return { seed: +m[1], n: +m[2], who: n }; }
    function open() { const d = read(location.hash); if (!d) return; history.replaceState(null, '', location.pathname + location.search); ask({ title: 'Un défi pour vous', text: `${d.who || 'Quelqu\'un'} a étiqueté ${d.n} image${d.n > 1 ? 's' : ''} en 20 secondes. Vous aurez exactement les mêmes images, dans le même ordre.`, buttons: [{ t: 'Plus tard', cls: 'ghost' }, { t: 'Relever le défi', fn: () => Pu.openQuiz(d.seed, d.n) }] }); }

    return { open, read, challenge, act: {} };
  };
})();
