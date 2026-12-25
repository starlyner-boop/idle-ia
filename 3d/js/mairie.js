// PROTOTYPE - NOT FOR PRODUCTION
// Les écrans de la vie en ville : onglet Ville (mairie, chantiers, commerce, habitants), journal, catastrophes, Iris et les fins.
// Les règles sont dans js/ville.js, les textes dans js/recits.js.
(function () {
  'use strict';
  /** @param {object} u outils de js/ui.js : E, world, $, esc, icon, val, hours, ask, toast, row, isleName, A, save, free (rien d'autre à l'écran), closeDialog, showCity */
  window.createMairie = function (u) {
    const { E, world, $, esc, icon, val, hours, ask, toast, row, isleName, A } = u, R = RECITS, C = E.city, S = () => E.S.c, pct = x => `${Math.round(x * 100)} %`, NAME = { E: 'Terre', M: 'Mars', G: 'Ganymède', D: 'Station' }, here = () => E.here();
    let sub = 'lois', irisT = 0, called = false, passT = 0, hiT = 0;
    const p = t => `<p>${esc(t)}</p>`, wait = s => (s >= 3600 ? hours(s) : `${Math.max(1, Math.ceil(s / 60))} min`), poor = (k, c) => toast(`Il manque ${val(c - E.cash(k), k)}`), num = x => String(x).replace('.', ',');

    // ---------- onglet Ville
    function top() { // ce qui se passe en ce moment
      const f = C.fest(), c = S(); let h = '';
      if (C.awake()) { const e = C.ending(), ready = C.talkReady(); h += `<article class="step iris" style="--c:${e ? e.col : '#8fd6ff'}"><span class="orb" aria-hidden="true"></span><div class="t"><h3>${e ? esc(e.n) : 'Iris'}</h3><p>${e ? esc(e.gift) + '.' : ready ? 'Elle voudrait vous parler.' : c.ia.s ? 'Elle réfléchit. Elle reviendra vers vous.' : 'Quelque chose vient de s\'allumer dans les serveurs.'}</p></div>${ready || e ? `<button class="btn wide" data-act="iris">${e ? 'Relire la fin' : 'Lui parler'}</button>` : ''}</article>`; }
      if (f) { const n = C.festCount(), won = E.S.mon.includes(f.mon); h += `<article class="step" style="--c:${f.col}"><span class="tile">${icon('star')}</span><div class="t"><h3>${esc(f.n)}</h3><p>${esc(f.d)}</p></div><span class="bar"><i style="transform:scaleX(${Math.min(1, n / tune.festGoal)})"></i></span><p class="wide-p">${won ? `Monument gagné. Les ${esc(f.tok[1])} rapportent encore des gains.` : `${n} / ${tune.festGoal} ${esc(f.tok[1])} pour gagner le monument « ${esc(DATA.monuments.find(m => m.id === f.mon).n)} »`}</p></article>`; }
      if (c.ab >= tune.trapAfter && c.ufo < 3 && here() === 'E') { const cost = C.trapCost(), q = C.trapPart(); h += `<article class="step" style="--c:#2fbf8f"><span class="tile">${icon('sat')}</span><div class="t"><h3>${c.ufo ? 'Piège à soucoupes' : `${c.ab} enlèvements, ça suffit`}</h3><p>${c.ufo === 2 ? 'Le piège est armé. Au prochain passage, touchez la soucoupe !' : c.ufo ? 'Construction en cours sur la côte.' : `Un piège à rayon tracteur, prêt en ${wait(tune.trapMinutes * 60)}. Et la prochaine soucoupe est à vous.`}</p></div>${c.ufo ? `<span class="bar"><i style="transform:scaleX(${q.toFixed(3)})"></i></span>` : `<button class="btn wide${E.cash('E') >= cost ? '' : ' off'}" data-act="trap">Construire · ${val(cost, 'E')}</button>`}</article>`; }
      return h;
    }
    function lois() {
      const k = here(), n = world.map.isles.length; if (!C.lawsOpen()) return `<p class="empty">La mairie ouvre après ${tune.lawTasks} tâches terminées (${Math.min(tune.lawTasks, Math.floor(E.S.gardes))} pour l'instant). Vous pourrez alors voter une loi par île.</p>`;
      return `<p class="lead">Une loi par île. Chacune a un avantage, un inconvénient, et se voit dans les rues. On revote toutes les ${wait(tune.lawEvery)}.</p>` + Array.from({ length: n }, (_, i) => { const l = C.LAW[C.lawOf(k, i)], w = C.lawWait(k, i); return `<article class="row ok" style="--c:${l ? l.col : 'var(--line)'}"><span class="tile">${icon(l ? l.ic : 'column')}</span><button class="t" data-act="seeisle" data-id="${i}"><b>${esc(isleName(k, i))}</b><small>${l ? `${l.n} : ${l.plus.toLowerCase()}, ${l.moins}` : 'Aucune loi votée'}</small></button>${w > 0 ? `<small class="when">dans ${wait(w)}</small>` : `<button class="btn small${l ? ' ghost' : ''}" data-act="laws" data-id="${i}">${l ? 'Changer' : 'Voter'}</button>`}</article>`; }).join('');
    }
    function chantiers() {
      const k = here(), n = world.map.isles.length, cur = C.bigNow(k), c = S(); if (!C.bigOpen()) return '<p class="empty">Les grands projets s\'ouvrent avec votre Série A. Chaque île aura le sien, construit sous vos yeux pendant plusieurs jours.</p>'; let h = `<p class="lead">Un grand projet par île, un seul chantier à la fois. Durée : ${tune.bigHours} h, même application fermée. Chacun ajoute ${pct(tune.bigBonus)} aux gains de ce monde, pour toujours.</p>`;
      if (cur >= 0) { const L = Object.keys(R.goods).filter(g => g !== k && c.g[g] > 0); h += L.length ? `<div class="chips">${L.map(g => `<button class="btn small" data-act="supply" data-id="${g}">Livrer 1 ${esc(R.goods[g].one)} (${c.g[g]})</button>`).join('')}</div><p class="lead">Une caisse venue d'un autre monde fait gagner ${num(tune.crateHours)} h au chantier.</p>` : C.pairs().length ? '<p class="lead">Les caisses du commerce accélèrent ce chantier.</p>' : ''; }
      return h + Array.from({ length: n }, (_, i) => { const q = C.bigPart(k, i), cost = C.bigCost(k), left = Math.max(0, (1 - q) * C.bigTime() / C.X[k].build), b = R.bigs[C.bigKind(k, i)]; return `<article class="row ok big" style="--c:${q >= 1 ? '#ffb020' : '#4a90d9'}"><span class="tile">${icon(q >= 1 ? 'star' : 'cube')}</span><button class="t" data-act="${q >= 0 ? 'seebig' : 'seeisle'}" data-id="${i}"><b>${esc(C.bigName(k, i))}</b><small>${q >= 1 ? 'Terminé' : q >= 0 ? `${Math.floor(q * 100)} % · encore ${wait(left)}` : esc(b.d)}</small>${q >= 0 && q < 1 ? `<span class="bar"><i style="transform:scaleX(${q.toFixed(3)})"></i></span>` : ''}</button>${q >= 1 ? `<span class="tick">${icon('check')}</span>` : q < 0 && cur < 0 ? `<button class="btn small${E.cash(k) >= cost ? '' : ' off'}" data-act="big" data-id="${i}">${val(cost, k)}</button>` : ''}</article>`; }).join('');
    }
    function commerce() {
      const P = C.pairs(), c = S(), k = here(); if (!P.length) return '<p class="empty">Le commerce commence avec votre deuxième monde. La glace de Ganymède, le métal de Mars et l\'énergie de la station feront avancer vos grands projets.</p>';
      let h = `<p class="lead">Chaque route relie deux mondes : ${pct(tune.tradeBonus)} de gains en plus des deux côtés par niveau, et des caisses toutes les ${wait(tune.tradeEvery)}.</p><div class="goods">${Object.keys(R.goods).filter(g => E.open(g)).map(g => `<div style="--c:${R.goods[g].col}"><span class="tile">${icon(R.goods[g].ic)}</span><b>${c.g[g]}</b><small>${esc(R.goods[g].n)}</small>${g !== k && c.g[g] ? `<button class="btn small ghost" data-act="sell" data-id="${g}">Vendre</button>` : ''}</div>`).join('')}</div>`;
      return h + P.map(q => { const r = c.tr[q], n = C.landed(q), cost = C.tradeCost(q), full = r && r.lv >= tune.tradeMax, a = R.goods[q[0]], b = R.goods[q[1]]; return `<article class="row ok" style="--c:${b.col}"><span class="tile">${icon('rocket')}</span><span class="t"><b>${NAME[q[0]]} ↔ ${NAME[q[1]]}</b><small>${r ? `Niveau ${r.lv} · ${n ? `${n} arrivage${n > 1 ? 's' : ''} à quai` : 'cargo en route'}` : `${a.n} contre ${b.n.toLowerCase()}`}</small></span><span class="duo">${n ? `<button class="btn small" data-act="unload" data-id="${q}">Décharger</button>` : ''}${full ? '' : `<button class="btn small${n ? ' ghost' : ''}${E.cash(q[0]) >= cost ? '' : ' off'}" data-act="trade" data-id="${q}">${r ? 'Agrandir' : 'Ouvrir'}<br>${val(cost, q[0])}</button>`}</span></article>`; }).join('');
    }
    function habitants() {
      const c = S(); let h = `<p class="lead">Touchez un passant dans la rue. Ceux qui ont une bulle « ! » ont quelque chose à vous demander.</p>`;
      h += '<h2>Vos promesses</h2>' + (c.ask.length ? c.ask.map(a => { const r = C.resident(a.id), w = C.wish(a); return `<article class="row ok" style="--c:${r.col}"><span class="face" aria-hidden="true">${r.face}</span><span class="t"><b>${esc(r.name)}</b><small>${esc(w.do)}${w.g > 1 ? ` · ${a.n} / ${w.g}` : ''}</small></span>${w.id === 'parc' ? `<button class="btn small${E.cash(r.k) >= C.parkCost(r.k) ? '' : ' off'}" data-act="park" data-id="${a.id}">${val(C.parkCost(r.k), r.k)}</button>` : `<button class="btn small ghost" data-act="forget" data-id="${a.id}">Oublier</button>`}</article>`; }).join('') : '<p class="empty">Aucune pour l\'instant.</p>');
      return h + `<h2>Vos connaissances <small>${c.fr.length}</small></h2>` + (c.fr.length ? c.fr.slice().reverse().map(f => { const r = C.resident(f.id); return `<article class="row ok" style="--c:${r.col}"><span class="face" aria-hidden="true">${r.face}</span><button class="t" data-act="person" data-id="${f.id}"><b>${esc(r.name)}</b><small>${esc(r.job)} · ${NAME[r.k]}</small></button></article>`; }).join('') : '<p class="empty">Aidez un habitant : il se souviendra de vous, et vous le recroiserez.</p>');
    }
    const SUB = { lois: ['Mairie', lois], chantiers: ['Chantiers', chantiers], commerce: ['Commerce', commerce], habitants: ['Habitants', habitants] };
    function render() { return top() + `<div class="seg" role="tablist">${Object.keys(SUB).map(id => `<button role="tab" aria-selected="${sub === id}" data-act="city" data-id="${id}">${SUB[id][0]}</button>`).join('')}</div>${SUB[sub][1]()}<button class="btn ghost wide" data-act="paper">Lire le journal du jour</button>`; }
    /** Quelque chose attend le joueur dans l'onglet. */
    const dot = () => { const k = here(); return C.talkReady() || C.pairs().some(q => C.landed(q) >= C.hold(q)) || (C.lawsOpen() && !C.lawOf(k, 0)) || (C.trapOpen() && k === 'E' && E.cash('E') >= C.trapCost()); };

    // ---------- habitants
    function person(id) {
      const r = C.resident(id), a = C.asked(id), g = r.friend ? C.greet(id) : null, cost = C.parkCost(r.k), head = `<div class="who" style="--c:${r.col}"><span class="face">${r.face}</span><div><b>${esc(r.job.charAt(0).toUpperCase() + r.job.slice(1))}</b><small>${esc(r.mood.charAt(0).toUpperCase() + r.mood.slice(1))}</small></div></div>`, say = t => `<blockquote>${esc(t)}</blockquote>`;
      if (g) { if (g.gain) A.sfx('cash'); ask({ title: r.name, body: head + say(g.line) + (g.gain ? p(`${r.first} vous offre ${val(g.gain, r.k)}.`) : ''), buttons: [{ t: 'À bientôt' }] }); return; }
      if (a) { ask({ title: r.name, body: head + say('Vous n\'avez pas oublié ma demande ?') + p(`Votre promesse : ${C.wish(a).do.toLowerCase()}.`), buttons: a.w === 'parc' ? [{ t: 'Pas encore', cls: 'ghost' }, { t: `Offrir le parc · ${val(cost, r.k)}`, fn: () => offer(id) }] : [{ t: 'C\'est en cours' }] }); return; }
      ask({ title: r.name, body: head + say(r.wish.t) + p(`Pour l'aider : ${r.wish.do.toLowerCase()}. Vous gagnerez ${wait(tune.askSeconds)} de gains, et une connaissance de plus.`), buttons: [{ t: 'Une autre fois', cls: 'ghost' }, r.wish.id === 'parc' ? { t: `Offrir le parc · ${val(cost, r.k)}`, fn: () => { if (promise(id)) offer(id); } } : { t: 'C\'est promis', fn: () => promise(id) }] });
    }
    function promise(id) { if (C.accept(id)) return true; toast(`Vous avez déjà ${tune.askMax} promesses en cours. Tenez-en une d'abord.`); return false; }
    const offer = id => { const k = C.resident(id).k; if (!C.park(id)) poor(k, C.parkCost(k)); };
    /** Pour chaque passant affiché : 0 rien, 1 a une demande, 2 déjà aidé. */
    const crowd = () => { const k = here(); return Array.from({ length: tune.walkers }, (_, j) => { const id = C.passer(k, j); return S().fr.some(f => f.id === id) ? 2 : j % 4 === 1 && !C.asked(id) && S().ask.length < tune.askMax ? 1 : 0; }); };

    // ---------- lois
    function openLaws(i) { const k = here(), cur = C.lawOf(k, i); ask({ title: isleName(k, i), text: 'Quelle loi pour cette île ?', body: R.laws.filter(l => l.on.includes(k)).map(l => `<button class="opt" data-act="vote" data-id="${i}:${l.id}" style="--c:${l.col}"${l.id === cur ? ' disabled' : ''}><span class="tile">${icon(l.ic)}</span><span class="t"><b>${esc(l.n)}</b><small>${esc(l.see)}</small><em class="plus">${esc(l.plus)}</em><em class="moins">${esc(l.moins.charAt(0).toUpperCase() + l.moins.slice(1))}</em></span></button>`).join(''), buttons: [{ t: 'Plus tard', cls: 'ghost' }] }); }

    // ---------- journal
    const paperNo = () => Math.max(1, Math.round((Date.now() - E.S.t0) / 864e5) + 1);
    /** Ouvre le journal. r : résultat d'une absence (gains compris), ou null ; buttons : ceux de la boîte. */
    async function openPaper(r, extra, buttons, since) {
      const k = here(), fr = S().fr, today = window.CITY_DAY ? window.CITY_DAY() : new Date().toLocaleDateString('sv'), f = Journal.front({ R, k, today, no: paperNo(), away: r, log: S().log, since: since || Date.now() - 864e5, fest: C.fest(), weather: world.meteo.name, isle: isleName(k, 0), friend: fr.length ? C.resident(fr[fr.length - 1].id) : null, val });
      ask({ title: f.paper, id: 'paper', body: `<article class="paper"><p class="date"><span>${esc(f.date)}</span><span>N° ${f.no}</span></p><h3>${esc(f.title)}</h3><figure><img alt="Photo de la ville" hidden><figcaption>${esc(f.caption)}</figcaption></figure><p class="chapo">${esc(f.sub)}</p>${extra ? `<p class="gains">${extra}</p>` : ''}<div class="cols">${f.items.map(([t, b]) => `<div><b>${esc(t)}</b><p>${esc(b)}</p></div>`).join('')}</div></article>`, buttons });
      for (let i = 0; i < 40 && !document.querySelector('.paper img'); i++) await new Promise(ok => setTimeout(ok, 100)); const img = document.querySelector('.paper img'); if (!img || !world.map) return; const blob = await world.photo(); if (!blob || !img.isConnected) return; img.onload = () => URL.revokeObjectURL(img.src); img.src = URL.createObjectURL(blob); img.hidden = false;
    }

    // ---------- catastrophes
    function catBar() {
      const el = $('#cat'), q = C.cat; el.hidden = !q; if (!q) return; if (el._id !== q.d.id) { el._id = q.d.id; el.style.setProperty('--c', q.d.col); el.innerHTML = `<div class="t"><b>${esc(q.d.n)}</b><span class="bar"><i></i></span><small></small></div><button class="btn" data-act="defend">${esc(q.d.act)}</button><i class="time"></i>`; }
      el.querySelector('.bar i').style.transform = `scaleX(${Math.max(0, q.hp / q.max)})`; el.querySelector('.time').style.transform = `scaleX(${Math.max(0, q.left / q.T)})`; el.querySelector('small').textContent = 'Touchez l\'écran pour défendre la ville';
    }

    // ---------- Iris
    function say(t, sec = 8) { const el = $('#iris'); el.querySelector('span:last-child').textContent = t; el.hidden = false; irisT = sec; }
    function openIris() {
      if (S().ia.end) { showEnd(S().ia.end); return; } const t = C.talkReady() && C.talk(); if (!t) return; $('#iris').hidden = true; called = false; A.sfx('ach');
      ask({ title: 'Iris', id: 'iris', body: `<div class="talk"><span class="orb" aria-hidden="true"></span>${t.lines.map(p).join('')}</div>`, buttons: [...t.answers.map((a, i) => ({ t: a, cls: t.deal ? '' : i ? 'ghost' : '', fn: () => { if (!t.deal) reply(i); else ask({ title: a, text: 'Ce choix est définitif. Votre ville, elle, continue dans les deux cas.', buttons: [{ t: 'Attendre encore', cls: 'ghost' }, { t: 'C\'est décidé', fn: () => reply(i) }] }, true); } })), ...(t.deal ? [{ t: 'Laisse-moi réfléchir', cls: 'ghost' }] : [])] });
    }
    function reply(i) { const r = C.answer(i); if (!r) return; u.save(); if (r.line) ask({ title: 'Iris', body: `<div class="talk"><span class="orb" aria-hidden="true"></span>${p(r.line)}</div>`, buttons: [{ t: 'À plus tard' }] }, true); }
    function showEnd(id) { const e = C.ending(id), f = C.facts(); ask({ title: e.n, id: 'end', body: `<div class="end" style="--c:${e.col}">${e.lines.map(p).join('')}<p class="big">${esc(e.gift)}</p><dl class="figs">${[['Durée de la partie', f.years], ['Tâches terminées', f.tasks], ['Îles', f.isles], ['Monuments', E.S.mon.length], ['Habitants aidés', f.friends], ['Catastrophes repoussées', S().cat.w]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>`, buttons: [{ t: 'Continuer à jouer' }] }); }
    const remark = (about, x) => { const t = C.remark(about, x); if (t) setTimeout(() => say(t), 1600); };

    // ---------- ce que le moteur raconte
    /** Traite un évènement de la vie en ville ; renvoie faux s'il ne la concerne pas. */
    function on(type, d) {
      switch (type) {
        case 'law': A.sfx('ach'); world.sync(E); world.goIsle(d.i); toast(`${d.law.n} : ${d.law.see}`, d.law.col); remark('law', d.law.n); break;
        case 'trade': A.sfx('launch'); world.sync(E); toast(d.lv > 1 ? `Route agrandie : niveau ${d.lv}` : `Route ouverte : ${NAME[d.p[0]]} ↔ ${NAME[d.p[1]]}`, '#ffb020'); break;
        case 'unload': A.sfx('cash'); toast(`À quai : ${[...d.p].map(k => `${d.n} ${R.goods[k].one.replace('caisse', d.n > 1 ? 'caisses' : 'caisse')}`).join(' et ')}`, '#ffb020'); break;
        case 'sold': A.sfx('cash'); toast(`Caisse vendue : +${val(d.gain, d.k)}`, R.goods[d.good].col); break;
        case 'bigStart': A.sfx('pres'); world.sync(E); world.goBig(d.i); toast(`Le chantier commence : ${d.n}`, '#4a90d9'); break;
        case 'supply': A.sfx('lvl'); world.sync(E); toast(`Livraison au chantier : ${num(tune.crateHours)} h de gagnée${tune.crateHours > 1 ? 's' : ''}`, R.goods[d.good].col); break;
        case 'bigDone': A.sfx('pres'); world.sync(E); if (d.k === here()) { world.goBig(d.i); world.confetti(160); } toast(`Terminé : ${d.n}. Gains +${pct(tune.bigBonus)}`, '#ffb020'); remark('big', d.n); break;
        case 'ask': A.sfx('buy'); toast(`Promis à ${d.r.first} : ${d.r.wish.do.toLowerCase()}`, d.r.col); break;
        case 'park': world.sync(E); toast('Un petit parc de plus au bord de l\'eau', '#3fa45a'); break;
        case 'thanks': A.sfx('ach'); ask({ title: d.r.name, body: `<div class="who" style="--c:${d.r.col}"><span class="face">${d.r.face}</span><div><b>Promesse tenue</b><small>+${val(d.gain, d.r.k)}</small></div></div><blockquote>${esc(d.w.ok)}</blockquote>`, buttons: [{ t: 'Avec plaisir' }] }); remark('friend', d.r.first); break;
        case 'token': { A.sfx('cash'); world.confetti(40); world.token(null); toast(d.n <= tune.festGoal ? `${d.f.tok[0].charAt(0).toUpperCase() + d.f.tok[0].slice(1)} ${d.n} / ${tune.festGoal} : +${val(d.gain, here())}` : `+${val(d.gain, here())}`, d.f.col); if (d.n === tune.festGoal) remark('fest'); break; }
        case 'cat': A.sfx('abduct'); world.startCat(d.cat.d.id); catBar(); break;
        case 'hit': A.sfx('shot'); world.hitCat(Math.max(0, d.cat.hp / d.cat.max)); catBar(); break;
        case 'catEnd': world.endCat(d.won); catBar(); A.sfx(d.won ? 'pres' : 'lvl'); toast(d.won ? d.cat.d.win : d.cat.d.out, d.cat.d.col); setTimeout(() => { toast(`Rien de perdu : la ville se reconstruit plus belle, gains ×${num(d.won ? tune.catWin : tune.catOut)}`, '#ffb020'); world.sync(E); }, 1800); if (d.won) remark('cat'); break;
        case 'enough': A.sfx('moo'); ask({ title: 'Trop, c\'est trop', text: `${d.n} enlèvements. Les vaches ne sortent plus sans casque. Vos ingénieurs ont dessiné un piège à rayon tracteur : construisez-le, et la prochaine soucoupe sera à vous.`, buttons: [{ t: 'Plus tard', cls: 'ghost' }, { t: 'Voir le piège', fn: () => { sub = 'lois'; u.showCity(); } }] }); break;
        case 'trap': A.sfx('buy'); world.sync(E); toast('Le piège se construit sur la côte', '#2fbf8f'); break;
        case 'trapReady': A.sfx('ach'); toast('Le piège est armé : touchez la prochaine soucoupe !', '#2fbf8f'); passT = 8; break;
        case 'captured': A.sfx('abduct'); world.capture(); world.confetti(120); setTimeout(() => { ask({ title: 'Soucoupe capturée !', text: 'Elle est à vous. Montez à bord avec le bouton Véhicules, sur tous vos mondes. Et pendant une catastrophe, ses tirs comptent double.', buttons: [{ t: 'Plus tard', cls: 'ghost' }, { t: 'Monter à bord', fn: () => u.board('ufo') }] }); remark('ufo'); }, 6500); break;
        case 'iris': if (u.free()) say(d.t); break;
        case 'ending': A.sfx('pres'); u.dropDialogs(); world.sync(E); world.finale(d.id); u.save(); setTimeout(() => showEnd(d.id), 11500); break;
        default: return false;
      } return true;
    }
    /** Une fois par seconde : objets de fête, soucoupe à attraper, Iris qui appelle. */
    function watch() {
      const f = C.fest(), free = u.free(); if (C.cat && !world.cat) world.startCat(C.cat.d.id); catBar(); if (free && f && C.tokenReady() && !world.tokenOn) world.token(f.id); if (!f && world.tokenOn) world.token(null);
      if (S().ufo === 2 && here() === 'E' && free) { if (world.passing === 'ufo') { if (!hiT) { hiT = 1; toast('La voilà ! Touchez la soucoupe', '#2fbf8f'); } } else { hiT = 0; if ((passT -= 1) <= 0) { passT = 14; world.pass('ufo'); } } }
      if (irisT > 0 && (irisT -= 1) <= 0) $('#iris').hidden = true; if (free && C.talkReady() && !called) { called = true; say('Tu as un moment ? Touche-moi, j\'aimerais te parler.', 20); } if (!C.talkReady()) called = false;
    }
    const act = {
      city: id => { sub = id; document.querySelector('#scroll').scrollTop = 0; }, laws: i => openLaws(+i), vote: s => { const [i, id] = s.split(':'); u.closeDialog(-1); C.vote(here(), +i, id); u.save(); }, big: i => { const k = here(); if (!C.bigStart(k, +i)) poor(k, C.bigCost(k)); u.save(); }, seebig: i => world.goBig(+i), supply: g => C.supply(here(), g),
      trade: q => { if (!C.trade(q)) poor(q[0], C.tradeCost(q)); }, unload: q => C.unload(q), sell: g => C.sell(g), person: id => person(+id), park: id => offer(+id), forget: id => C.forget(+id), trap: () => { if (!C.trap()) poor('E', C.trapCost()); }, defend: () => C.hit(), iris: openIris, paper: () => openPaper(null, '', [{ t: 'Refermer' }]),
    };
    return { say, render, dot, on, watch, act, crowd, openPaper, person: j => person(C.passer(here(), j)), big: i => { const k = here(), q = C.bigPart(k, i); return [C.bigName(k, i), q >= 1 ? `Terminé · +${pct(tune.bigBonus)} de gains` : `En chantier · ${Math.floor(q * 100)} %`, 'cube']; }, ufo: () => { if (S().ufo !== 2) return false; return C.capture(); }, set sub(v) { sub = v; }, catBar };
  };
})();
