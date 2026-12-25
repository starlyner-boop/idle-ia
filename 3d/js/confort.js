// PROTOTYPE - NOT FOR PRODUCTION
// Confort de jeu : premiers pas guidés par Pip, annonce des nouveautés, taille du texte, jeu hors connexion.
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
  /** @param {object} u outils de js/ui.js */
  window.createConfort = function (u) {
    const { E, world, $, esc, A, Pu, prefs, setMode } = u, D = E.desk; let tip = null, tTip = 0, lit = null, say = null, sayT = 0;

    // ---------- premiers pas : une bulle qui montre quoi toucher, sans jamais bloquer
    /** Annonce une rubrique qui vient de s'ouvrir : Pip la montre du doigt, jusqu'à ce qu'on la touche ou pendant quelques secondes. */
    function news(o) { say = o; sayT = 14; A.sfx('ach'); }
    document.addEventListener('click', ev => { if (say && ev.target.closest(say.at)) { say = null; hide(); } }, true);
    function guide(dt) {
      if ((tTip += dt) < 0.15) return; const gone = tTip; tTip = 0; const S = E.S, y = S.y; if (say) { const el = u.free() ? $(say.at) : null; if (el && el.getBoundingClientRect().width) { point(el, say.t); sayT -= gone; } else hide(); if (sayT <= 0) { say = null; hide(); } return; } if (y.gd >= STEPS.length) { hide(); return; } if (S.gardes > 400 || S.pres || S.M) { y.gd = STEPS.length; hide(); return; }
      const [q, t, show, done] = STEPS[y.gd]; if (done(S)) { y.gd++; if (y.gd > 1) A.sfx('lvl'); hide(); return; }
      const el = u.free() && show(S) ? $(q) : null, r = el && el.getBoundingClientRect(), box = $('#scroll').getBoundingClientRect(); if (!r || !r.width || (!el.closest('nav') && (r.bottom < box.top + 20 || r.top > box.bottom - 10))) { hide(); return; } point(el, t);
    }
    /** Bulle au-dessus de l'élément el, qui s'éclaire. */
    function point(el, t) {
      const r = el.getBoundingClientRect(); if (!tip) { tip = document.createElement('div'); tip.id = 'tip'; tip.setAttribute('role', 'status'); tip.innerHTML = `${Pu.face(D.BOT.pip, true)}<span></span>`; document.body.append(tip); } if (lit !== el) { if (lit) lit.classList.remove('lit'); lit = el; el.classList.add('lit'); } const s = tip.lastChild; if (s.textContent !== t) s.textContent = t;
      const w = tip.offsetWidth, h = tip.offsetHeight, x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)); tip.style.transform = `translate(${x}px,${Math.max(8, r.top - h - 12)}px)`; tip.style.setProperty('--x', `${Math.max(18, Math.min(w - 18, r.left + r.width / 2 - x))}px`);
    }
    function hide() { if (tip) { tip.remove(); tip = null; } if (lit) { lit.classList.remove('lit'); lit = null; } }

    // ---------- réglages
    const SIZES = [[1, 'normal'], [1.15, 'grand'], [1.3, 'très grand']], label = (L, v) => (L.find(x => x[0] === v) || L[0])[1], next = (L, v) => L[(L.findIndex(x => x[0] === v) + 1) % L.length][0];
    function apply() { document.documentElement.style.setProperty('--z', prefs.text || 1); }
    const settings = () => `<button class="set" data-act="pref" data-id="text"><span>Taille du texte</span><b>${label(SIZES, prefs.text || 1)}</b></button>`;
    /** Vrai si ce réglage est géré ici. */
    function pref(id) { if (id === 'text') prefs.text = next(SIZES, prefs.text || 1); else return false; apply(); return true; }

    /** Garde les fichiers du jeu sur l'appareil, pour jouer sans connexion une fois la page visitée. */
    async function offline() { if (!('serviceWorker' in navigator) || !(location.protocol === 'https:' || new URLSearchParams(location.search).has('horsligne'))) return; try { await navigator.serviceWorker.register('sw.js'); const r = await navigator.serviceWorker.ready; r.active.postMessage([location.pathname, ...performance.getEntriesByType('resource').map(x => x.name).filter(x => x.startsWith(location.origin) && !/version\.json/.test(x))]); } catch (e) { /* refusé : le jeu marche en ligne */ } }
    return { step: guide, news, apply, settings, pref, offline, act: {}, STEPS };
  };
})();
