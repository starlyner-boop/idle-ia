// PROTOTYPE - NOT FOR PRODUCTION
// Confort de jeu : premiers pas guidés par Pip, visite guidée de la ville, radio, taille du texte, jeu hors connexion.
(function () {
  'use strict';
  /** Premiers pas : [cible à montrer, phrase, condition pour montrer, condition remplie]. */
  const STEPS = [
    ['[data-act=run][data-id=ann]', 'Touchez ici pour lancer une tâche. Quand la barre est pleine, vous encaissez.', () => true, S => S.money >= 4 || S.lv.ann > 1],
    ['[data-act=buy][data-id=ann]', 'Avec cet argent, achetez un niveau. Il rapportera plus.', S => S.money >= 4 || S.lv.ann > 1, S => S.lv.ann >= 3],
    ['[data-act=buy][data-id=ann]', 'Visez le niveau 10 : l\'équipe s\'agrandit, la ville aussi.', () => true, S => S.lv.ann >= 10],
    ['#goal [data-act=goal]', 'Objectif atteint ! Encaissez votre récompense.', () => true, S => S.y.goals.length >= 1],
    ['[data-act=buy][data-id=dev]', 'Et si on embauchait un développeur ?', () => true, S => S.lv.dev >= 1],
    ['#tShop', 'La Boutique vend l\'automatisation : l\'équipe travaillera sans vous.', S => S.money >= 2000, S => S.up.some(u => /-a$/.test(u))],
  ];
  const QUIPS = {
    ann: 'Ici, on regarde des images de chats huit heures par jour. Personne ne se plaint.', dev: 'Le café coule, le code aussi. Dans cet ordre.', ds: 'Ils ont un graphique pour tout, même pour le nombre de graphiques.', spc: 'La porte est fermée. Sur la porte, il est écrit : « On réfléchit ».', llm: 'Il parle beaucoup, et il a presque toujours raison.', ast: 'Posez-lui une question. Il en posera deux.', agt: 'Il a réservé ses propres vacances. On ne sait pas trop où.', mm: 'Il lit, il écoute, il regarde. Il aime surtout les couchers de soleil.', frt: 'Le bâtiment vibre un peu. C\'est normal, il pense.',
    dfk: 'Toutes les fenêtres sont fausses. La porte aussi. Entrez quand même.', srv: 'Souriez. Non, vraiment, souriez, ça leur fait plaisir.', job: 'Les machines travaillent. Les gens ont repris le jardinage.', drn: 'Ils volent en formation. Celui du fond est toujours en retard.', asi: 'Elle connaît la fin de cette phrase. Elle nous laisse la dire.',
  }, REST = ['Vu d\'ici, on comprend pourquoi tout le monde veut habiter là.', 'Quelqu\'un a laissé la lumière. Ou alors, c\'est pour nous.', 'Rien ne bouge, et pourtant tout avance.', 'Le plan prévoyait trois étages. Le plan a été dépassé.', 'Il paraît que la cantine est excellente.'];
  const RADIO = [['', 'suit le voyage'], ['L', 'Lofi du garage'], ['E', 'Conquête'], ['M', 'Exploration'], ['G', 'Sous la glace'], ['D', 'Essaim']];

  /** @param {object} u outils de js/ui.js */
  window.createConfort = function (u) {
    const { E, world, $, esc, A, Pu, prefs, setMode } = u, D = E.desk; let tip = null, tour = null, tTip = 0, lit = null;

    // ---------- premiers pas : une bulle qui montre quoi toucher, sans jamais bloquer
    function guide(dt) {
      if ((tTip += dt) < 0.15) return; tTip = 0; const S = E.S, y = S.y; if (y.gd >= STEPS.length) { hide(); return; } if (S.gardes > 400 || S.pres || S.M) { y.gd = STEPS.length; hide(); return; }
      const [q, t, show, done] = STEPS[y.gd]; if (done(S)) { y.gd++; if (y.gd > 1) A.sfx('lvl'); hide(); return; }
      const el = u.free() && show(S) ? $(q) : null, r = el && el.getBoundingClientRect(), box = $('#scroll').getBoundingClientRect(); if (!r || !r.width || (!el.closest('nav') && (r.bottom < box.top + 20 || r.top > box.bottom - 10))) { hide(); return; }
      if (!tip) { tip = document.createElement('div'); tip.id = 'tip'; tip.setAttribute('role', 'status'); tip.innerHTML = `${Pu.face(D.BOT.pip, true)}<span></span>`; document.body.append(tip); } if (lit !== el) { if (lit) lit.classList.remove('lit'); lit = el; el.classList.add('lit'); } const s = tip.lastChild; if (s.textContent !== t) s.textContent = t;
      const w = tip.offsetWidth, h = tip.offsetHeight, x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)); tip.style.transform = `translate(${x}px,${Math.max(8, r.top - h - 12)}px)`; tip.style.setProperty('--x', `${Math.max(18, Math.min(w - 18, r.left + r.width / 2 - x))}px`);
    }
    function hide() { if (tip) { tip.remove(); tip = null; } if (lit) { lit.classList.remove('lit'); lit = null; } }

    // ---------- visite guidée : la caméra passe d'un bâtiment à l'autre, Pip commente
    function openTour() { const L = E.world(E.here()).lines.map(l => E.line(l.id)).filter(l => E.level(l) && world.plotAt(l.id)); if (!L.length) return; const v = world.view; tour = { L, i: -1, t: 0, was: [v.ox, v.oz, v.gzoom] }; setMode('tour'); }
    function closeTour() { if (!tour) return; const v = world.view; [v.ox, v.oz, v.gzoom] = tour.was; tour = null; setMode(''); }
    function stepTour(dt) { if (!tour || (tour.t -= dt) > 0) return; tour.i++; const l = tour.L[tour.i % tour.L.length], at = world.plotAt(l.id); tour.t = 7; if (!at) return; world.look(at[0], at[1], 0.36); $('#tourT').textContent = l.n; $('#tourP').textContent = QUIPS[l.id] || REST[tour.i % REST.length]; }

    // ---------- réglages
    const SIZES = [[1, 'normal'], [1.15, 'grand'], [1.3, 'très grand']], label = (L, v) => (L.find(x => x[0] === v) || L[0])[1], next = (L, v) => L[(L.findIndex(x => x[0] === v) + 1) % L.length][0];
    function apply() { document.documentElement.style.setProperty('--z', prefs.text || 1); A.radio = prefs.radio || ''; }
    const settings = () => `<button class="set" data-act="pref" data-id="radio"><span>Radio</span><b>${label(RADIO, prefs.radio || '')}</b></button><button class="set" data-act="pref" data-id="text"><span>Taille du texte</span><b>${label(SIZES, prefs.text || 1)}</b></button>`;
    /** Vrai si ce réglage est géré ici. */
    function pref(id) { if (id === 'radio') prefs.radio = next(RADIO, prefs.radio || ''); else if (id === 'text') prefs.text = next(SIZES, prefs.text || 1); else return false; apply(); return true; }

    /** Garde les fichiers du jeu sur l'appareil, pour jouer sans connexion une fois la page visitée. */
    async function offline() { if (!('serviceWorker' in navigator) || !(location.protocol === 'https:' || new URLSearchParams(location.search).has('horsligne'))) return; try { await navigator.serviceWorker.register('sw.js'); const r = await navigator.serviceWorker.ready; r.active.postMessage([location.pathname, ...performance.getEntriesByType('resource').map(x => x.name).filter(x => x.startsWith(location.origin) && !/version\.json/.test(x))]); } catch (e) { /* refusé : le jeu marche en ligne */ } }
    const card = () => '<section class="card"><h2>Visite guidée</h2><p>Pip vous emmène d\'un bâtiment à l\'autre. À regarder, ou à montrer.</p><button class="btn wide" data-act="tour">Commencer la visite</button></section>';
    return { step(dt) { guide(dt); stepTour(dt); }, apply, settings, pref, offline, card, act: { tour: openTour, touroff: closeTour }, get touring() { return !!tour; }, STEPS };
  };
})();
