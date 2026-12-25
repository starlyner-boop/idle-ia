// PROTOTYPE - NOT FOR PRODUCTION
// Écrans : voyages (expéditions, voisins), prochain cap, conseil de Pip, pause conseillée. Règles dans js/ailleurs.js et js/cap.js.
(function () {
  'use strict';
  /** @param {object} u outils de js/ui.js */
  window.createEscale = function (u) {
    const { E, world, $, esc, icon, val, fmt, hours, seconds, ask, toast, A, Pu, prefs } = u, F = E.far, p = t => `<p>${esc(t)}</p>`, wait = s => (s < 60 ? seconds(s) : hours(s + 59)), bar = v => `<span class="bar"><i style="transform:scaleX(${Math.min(1, Math.max(0, v)).toFixed(3)})"></i></span>`, pct = v => `${String(Math.round(v * 1000) / 10).replace('.', ',')} %`;
    let active = 0, told = false, dreams = [], tWait = 0;
    /** Heure du rendez-vous, écrite comme on la dirait. */
    function clock(sec) { const d = new Date(Date.now() + sec * 1000), day = Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5); return `${day === 0 ? 'vers' : day === 1 ? 'demain vers' : `dans ${day} jours, vers`} ${d.toLocaleTimeString('fr-FR', { hour: 'numeric', minute: '2-digit' }).replace(':', '\u00a0h\u00a0')}`; }

    // ---------- voyages
    function trips() {
      const x = E.S.far.ex, n = F.count(), q = F.next(); 
      let h = '<p class="lead">Une équipe part, et rapporte l\'objet annoncé. Jamais de hasard. Elle continue quand le jeu est fermé.</p>';
      if (q) h += F.knock() ? `<article class="step" style="--c:#c9a6ff"><span class="tile"><span class="face">${q.v.ic}</span></span><div class="t"><h3>On sonne à la porte</h3><p>${esc(q.v.n)} ${q.n ? 'reviennent vous voir' : 'viennent se présenter'}.</p></div><button class="btn wide" data-act="welcome">Ouvrir</button></article>` : `<article class="row"><span class="tile">${icon('chat')}</span><span class="t"><b>Prochaine visite : ${esc(q.v.n)}</b><small>${Math.floor(q.at)} / ${q.need} niveaux de sphères</small>${bar(q.at / q.need)}</span></article>`;
      if (x) { const r = F.REG[x.r], o = r.L[F.got(x.r)], b = F.back(); h += `<article class="step" style="--c:${r.col}"><span class="tile"><span class="face">${o.ic}</span></span><div class="t"><h3>${esc(o.n)}</h3><p>${b ? 'L\'équipe est rentrée. La caisse attend sur le quai.' : `${esc(r.n)} · retour ${clock(F.left())}.`}</p></div>${b ? '<button class="btn wide" data-act="unpack">Ouvrir la caisse</button>' : bar(x.t / x.T)}</article>`; }
      else h += F.trips().map(t => `<button class="opt" data-act="go" data-id="${t.r.id}" style="--c:${t.r.col}"><span class="face shade">${t.o.ic}</span><span class="t"><b>${esc(t.o.n)}</b><small>${esc(t.r.n)} · ${t.i + 1} sur ${t.r.L.length} · ${wait(t.sec)}</small></span></button>`).join('') || '<p class="empty">Tout ce qui était à trouver ici est trouvé. D\'autres régions s\'ouvriront plus loin.</p>';
      if (n) h += `<h2>Trouvailles <small>${n} / ${F.total()} · gains +${pct(F.X.mul - 1)}</small></h2>` + F.T.regions.filter(r => F.got(r.id)).reverse().map(r => { const g = F.got(r.id); return `<section class="card"><h2>${esc(r.n)} <small>${g} / ${r.L.length}</small></h2><div class="finds">${r.L.map((o, i) => (i < g ? `<button data-act="find" data-id="${r.id}:${i}" aria-label="${esc(o.n)}">${o.ic}</button>` : '<i></i>')).join('')}</div>${g < r.L.length ? `<p class="next">Collection complète : gains +${pct(tune.regionBonus)}</p>` : ''}</section>`; }).join('');
      const ep = E.S.far.ep; if (ep) h += `<h2>Peuples voisins <small>${ep} / ${F.MAX} · énergie +${pct(F.X.star - 1)}</small></h2><div class="finds big">${F.T.voisins.map((v, i) => { const k = Math.floor(ep / 12) + (i < ep % 12 ? 1 : 0); return k ? `<button data-act="friend" data-id="${i}"><span>${v.ic}</span><small>${esc(v.n)}</small></button>` : ''; }).join('')}</div>`; return h;
    }
    const big = ic => `<p class="bigscore">${ic}</p>`;
    function showFind(r, o, i, fresh) { ask({ title: o.n, body: big(o.ic) + p(o.t) + (fresh ? p(`Gains +${pct(tune.findBonus)} pour toujours.${i + 1 >= r.L.length ? ` Collection « ${r.n} » complète : +${pct(tune.regionBonus)} de plus !` : ''}`) : ''), buttons: [{ t: 'Envoyer une carte postale', cls: 'ghost', fn: () => Pu.makeCard({ title: o.n, sub: o.t, pic: o.ic, col: r.col, stats: [['Trouvé', r.n], ['Collection', `${F.got(r.id)} / ${r.L.length}`], ['Trouvailles', `${F.count()} / ${F.total()}`]], text: `${o.n} : ${o.t}` }) }, { t: fresh ? 'Ranger dans la vitrine' : 'Fermer' }] }); }
    function showFriend(v, n, fresh) { const [t, d] = v.ep[n], last = fresh ? n : Math.floor(E.S.far.ep / 12) + (F.T.voisins.indexOf(v) < E.S.far.ep % 12 ? 1 : 0) - 1; ask({ title: `${v.n} : ${t.charAt(0).toLowerCase() + t.slice(1)}`, body: big(v.ic) + p(d) + (fresh ? p(`Énergie des étoiles +${pct(tune.friendBonus)}.`) : ''), buttons: [...(!fresh && last > 0 ? [{ t: 'Épisode suivant', cls: 'ghost', fn: () => showFriend(v, (n + 1) % (last + 1), false) }] : []), { t: fresh ? 'À bientôt' : 'Fermer' }] }); }

    // ---------- la suite : ce qui finit bientôt, et ce qui attend au loin
    function next() { const L = Cap.running(E).slice(0, 3), z = Cap.horizon(E); return `<section class="card cap"><h2>La suite</h2>${L.map(o => `<div class="soon"><span class="tile">${icon(o.ic)}</span><span class="t"><b>${esc(o.n)}</b><small>${esc(o.d)} · ${o.left < 5400 ? `dans ${wait(o.left)}` : clock(o.left)}</small>${bar(o.part)}</span></div>`).join('')}<div class="soon far"><span class="tile">${icon(z.ic)}</span><span class="t"><small>À l'horizon</small><b>${esc(z.n)}</b><small>${esc(z.d)}</small>${bar(z.part)}</span></div>${E.S.pres > 0 ? '<button class="btn ghost wide" data-act="dream">Demander conseil à Pip</button>' : ''}</section>`; }
    function openDream() {
      const k = E.here(); dreams = Cap.dream(E, u.copy); ask({ id: 'dream', title: 'Le rêve de Pip', body: `<div class="who">${Pu.face(E.desk.BOT.pip, true)}<div>${p(dreams.length ? 'J\'ai fait une sieste et j\'ai essayé tous les achats. Voilà les trois meilleurs.' : 'J\'ai rêvé d\'un très grand café. Rien d\'utile cette fois.')}</div></div>` + dreams.map((o, i) => `<button class="opt${o.wait > 0 ? ' soft' : ''}" data-act="dreamdo" data-id="${i}"><span class="t"><b>${esc(o.n)}${o.kind === 'line' ? ` +${o.q}` : ''}</b><small>${val(o.cost, k)} · ${o.wait > 0 ? `possible dans ${wait(o.wait)}` : `remboursé en ${wait(o.pay)}`}</small><em class="plus">Revenus +${pct(Math.min(99, o.plus))}</em></span></button>`).join(''), buttons: [{ t: 'Merci, Pip' }] });
    }
    function doDream(i) { const o = dreams[+i]; if (!o || o.wait > 0) { toast('Pas encore assez. Pip note l\'idée.'); return; } u.closeDialog(-1); if (o.kind === 'up') E.upgrade(o.id); else { const q = E.S.qty; let n = o.q; while (n > 0) { const s = n >= 10 ? 10 : 1; E.S.qty = String(s); if (!E.buy(o.id)) break; n -= s; } E.S.qty = q; } }

    // ---------- pause conseillée : une seule fois par séance, avec ce qui se passera en l'absence du joueur
    function rest() { const L = Cap.running(E).slice(0, 3), v = E.vault(), k = E.here(), r = E.rate(k, true); ask({ title: 'Un bon endroit pour s\'arrêter', body: p(`Vous jouez depuis ${hours(active)}. Tout continue sans vous, et rien ne se perd.`) + `<ul class="later">${r > 0 ? `<li>Vos équipes travaillent encore ${hours(v)} : environ ${val(r * v, k)}.</li>` : ''}${L.map(o => `<li><b>${esc(o.n)}</b> ${clock(o.left)}</li>`).join('')}</ul>`, buttons: [{ t: 'Encore un peu', cls: 'ghost' }, { t: 'À plus tard', fn: () => { u.save(); u.calm(); } }] }); }

    function on(type, d) {
      switch (type) {
        case 'trip0': A.sfx('launch'); toast(`En route : ${d.r.n}`, d.r.col); break;
        case 'tripBack': A.sfx('ach'); toast(`L'expédition est rentrée avec ${d.o.n.charAt(0).toLowerCase() + d.o.n.slice(1)}`, d.r.col); break;
        case 'found': A.sfx(d.full ? 'pres' : 'ach'); world.confetti(d.full ? 160 : 60); break;
        case 'neighbour': A.sfx('ach'); world.confetti(60); break;
        default: return false;
      } return true;
    }
    /** Chaque image : temps de la séance, puis la proposition de pause quand l'écran est libre. */
    function step(dt) { if (u.demo) return; active += dt; if (told || prefs.rest === false || active < tune.restAfter * 60 || (tWait += dt) < 1) return; tWait = 0; if (u.free() && !u.busy()) { told = true; rest(); } }
    const act = { go: id => F.go(id), unpack: () => { const q = F.unpack(); if (q) { showFind(q.r, q.o, q.i, true); u.save(); } }, find: s => { const [r, i] = s.split(':'); showFind(F.REG[r], F.REG[r].L[+i], +i); }, welcome: () => { const q = F.welcome(); if (q) { showFriend(q.v, q.n, true); u.save(); } }, friend: i => showFriend(F.T.voisins[+i], 0), dream: openDream, dreamdo: doDream };
    return { trips, next, on, step, act, clock, rest, dot: () => F.back() || F.knock() || (F.any() && !E.S.far.ex && F.trips().length > 0), home() { active = 0; told = false; }, get active() { return active; } };
  };
})();
