// PROTOTYPE - NOT FOR PRODUCTION
// Les écrans de la galaxie : étoiles, constellations, centre, lois de la physique. Règles dans js/galaxie.js, textes dans js/astres.js, image dans js/carte.js.
(function () {
  'use strict';
  /** @param {object} u outils de js/ui.js : E, world, $, esc, icon, fmt, hours, seconds, ask, toast, A, save, page, setMode, mode() */
  window.createOrbite = function (u) {
    const { E, world, $, esc, icon, fmt, hours, seconds, ask, toast, A } = u, G = E.stars, L = G.A, X = () => E.S.x, STAR = Object.fromEntries(L.stars.map(s => [s.id, s])), sol = n => `${fmt(n)}\u00a0☀\uFE0E`, wait = s => (s < 60 ? seconds(s) : hours(s + 59));
    let sub = 'etoiles', sel = 'alp', quiet = 0;
    const EFFECT = { star: x => `Cette étoile ×${x}`, all: x => `Toutes les étoiles +${Math.round((x - 1) * 100)} %`, speed: x => `Vaisseaux ${Math.round((x - 1) * 100)} % plus rapides`, home: x => `Gains des quatre mondes ×${String(x).replace('.', ',')}`, cost: x => `Sphères ${Math.round((1 - x) * 100)} % moins chères` };
    const p = t => `<p>${esc(t)}</p>`, orb = '<span class="orb" aria-hidden="true"></span>', iris = (title, lines, btn) => ask({ title, body: `<div class="talk">${orb}${lines.map(p).join('')}</div>`, buttons: [{ t: btn }] }), lack = c => toast(`Il manque ${sol(c - X().e)}`), bar = v => `<span class="bar"><i style="transform:scaleX(${Math.min(1, v).toFixed(3)})"></i></span>`;

    // ---------- pages
    function etoiles() {
      const x = X(), fly = G.flying(), free = G.docks() - fly; let h = (G.theme ? `<p class="note theme" style="--c:${G.theme.col}">${icon(G.theme.ic)}<span><b>${esc(G.theme.n)}</b><br>${esc(G.theme.d)}</span></p>` : '') + G.toFind().map(id => `<article class="step" style="--c:${STAR[id].col}"><span class="tile">${icon('star')}</span><div class="t"><h3>${esc(STAR[id].find[0])}</h3><p>Une découverte autour de ${esc(STAR[id].n)}. Que fait-on ?</p></div><button class="btn wide" data-act="starfind" data-id="${id}">Décider</button></article>`).join('');
      h += `<p class="lead">${fly ? `${fly} vaisseau${fly > 1 ? 'x' : ''} en route. ` : ''}${free > 0 ? `${free} quai${free > 1 ? 's libres' : ' libre'}.` : 'Tous les quais sont occupés.'} Un quai de plus toutes les ${tune.starDock} étoiles atteintes.</p>`;
      const seen = L.stars.filter(s => G.seen(s.id)), order = [...seen.filter(s => G.here(s.id)).reverse(), ...seen.filter(s => G.going(s.id)), ...seen.filter(s => !x.st[s.id])]; const first = order.find(s => !x.st[s.id]); if (first) { order.splice(order.indexOf(first), 1); order.unshift(first); }
      return h + order.map(s => { const lv = G.level(s.id), on = sel === s.id; let info, btn = '', extra = '';
        if (lv) { const n = G.quantity(s.id, E.S.qty), c = G.cost(s.id, n), nx = G.nextTier(lv); info = `${sol(G.starRate(s.id) * (G.rate() ? G.rate() / rawRate() : 1))}/s${nx ? ` · palier ${nx}` : ''}`; extra = bar(nx ? lv / nx : 1); btn = `<button class="btn small buyer${x.e >= c ? '' : ' off'}" data-act="starbuild" data-id="${s.id}"><b>+${fmt(n)}</b><br>${sol(c)}</button>`; }
        else if (G.going(s.id)) { const a = x.st[s.id].a, T = G.tripTime(s.id); info = `Arrivée dans ${wait(T - a)}`; extra = bar(a / T); }
        else { const c = G.shipCost(s.id); info = `${String(s.ly).replace('.', ',')} années-lumière · voyage ${wait(G.tripTime(s.id))}`; btn = `<button class="btn small${x.e >= c && free > 0 ? '' : ' off'}" data-act="starsend" data-id="${s.id}">Envoyer<br>${sol(c)}</button>`; }
        return `<article class="row ok astre${on ? ' on' : ''}" style="--c:${s.col}"><span class="tile">${lv ? `<b>${lv}</b>` : icon(G.going(s.id) ? 'rocket' : 'sat')}</span><button class="t" data-act="starsee" data-id="${s.id}"><b>${esc(s.n)}</b><small>${info}</small>${extra}</button>${btn}</article>`; }).join('');
    }
    const rawRate = () => G.sunRate() + L.stars.reduce((n, s) => n + G.starRate(s.id), 0);
    function liens() {
      return `<p class="lead">Reliez deux étoiles de la même constellation quand leurs sphères ont le niveau ${tune.linkLevel}. Chaque lien : +${Math.round(tune.linkX * 100)} % pour les deux. Constellation complète : ×${tune.groupX} pour les trois.</p>` + Object.entries(L.groups).map(([g, q]) => { const ids = G.of(g), P = G.LINKS.filter(l => ids.includes(l.slice(0, 3))), done = P.filter(G.linked).length; return `<section class="card group" style="--c:${q.col}"><h2>${esc(q.n)} <small>${done} / 3</small></h2>${P.map(l => { const [a, b] = l.split('-'), on = G.linked(l), can = G.canLink(l), c = G.linkCost(l); return `<div class="lien${on ? ' on' : ''}"><span>${esc(STAR[a].n)}<br>${esc(STAR[b].n)}</span>${on ? `<span class="tick">${icon('check')}</span>` : can ? `<button class="btn small${X().e >= c ? '' : ' off'}" data-act="starlink" data-id="${l}">Relier<br>${sol(c)}</button>` : `<small>${[a, b].map(id => `niv. ${G.level(id)}`).join(' et ')}</small>`}</div>`; }).join('')}</section>`; }).join('');
    }
    function centre() {
      const x = X(), H = L.hole; if (G.tamed()) return `<section class="card"><h2>La porte est ouverte</h2><p>Le trou noir est apprivoisé. Vous pouvez allumer un nouvel univers : les étoiles repartent de zéro, avec +${Math.round(tune.uniX * 100)} % d'énergie par univers et ${G.shards()} éclats à dépenser en lois de la physique. Vos quatre mondes, vos villes et Iris restent avec vous.</p><button class="btn wide" data-act="starbang">Allumer un nouvel univers</button></section>`;
      if (!G.holeOpen()) { const n = Object.keys(L.groups).filter(G.full).length; return `<section class="card"><h2>${esc(H.n)}</h2><p>Au centre de la galaxie, un trou noir quatre millions de fois plus lourd que le Soleil. Il regarde votre lumière. Reliez les quatre constellations pour pouvoir l'approcher.</p>${bar(n / 4)}<p class="next">${n} constellation${n > 1 ? 's' : ''} sur 4</p></section>`; }
      return `<p class="lead">Cinq étapes pour apprivoiser ${esc(H.n)}. Elles avancent même application fermée.</p>` + H.steps.map(([n, d], i) => { const cur = i === x.h, run = cur && x.hp >= 0, c = G.holeCost(); return `<article class="row ok" style="--c:#ff9a4a"><span class="tile">${icon(i < x.h ? 'check' : cur ? 'moon' : 'lock')}</span><span class="t"><b>${esc(n)}</b><small>${i > x.h ? 'Après l\'étape précédente' : run ? `Encore ${wait(G.holeTime() - x.hp)}` : esc(d)}</small>${run ? bar(x.hp / G.holeTime()) : ''}</span>${cur && !run ? `<button class="btn small${x.e >= c ? '' : ' off'}" data-act="starhole">${wait(G.holeTime())}<br>${sol(c)}</button>` : ''}</article>`; }).join('');
    }
    function lois() { return `<p class="lead">Gardées dans tous les univers. Chaque nouvel univers donne des éclats.</p><p class="wallet">Éclats disponibles <b>${G.shardsFree()}</b></p>` + L.laws.map(l => u.row({ n: l.n, d: l.d, ic: l.ic, col: l.col, done: G.has(l.id), ok: G.shardsFree() >= l.cost, btn: `${l.cost} éclat${l.cost > 1 ? 's' : ''}`, act: 'starlaw', id: l.id })).join(''); }
    const SUB = { etoiles: ['Étoiles', etoiles], liens: ['Liens', liens], centre: ['Centre', centre], lois: ['Lois', lois] };
    const dots = () => ({ etoiles: G.toFind().length > 0, liens: G.LINKS.some(l => G.canLink(l) && X().e >= G.linkCost(l)), centre: G.tamed() || (G.holeOpen() && X().hp < 0 && X().e >= G.holeCost()), lois: L.laws.some(l => !G.has(l.id) && G.shardsFree() >= l.cost) });
    function render() { const q = dots(); return `<div class="seg" role="tablist">${Object.keys(SUB).map(id => `<button role="tab" aria-selected="${sub === id}" data-act="orbit" data-id="${id}"${q[id] ? ' class="dot"' : ''}>${SUB[id][0]}</button>`).join('')}</div>${SUB[sub][1]()}`; }

    function open() { if (!X().on) return; u.setMode('gal'); world.galaxy(E, { pick: id => { if (id === 'hole') { sub = 'centre'; see('hole'); } else if (id === 'sun') { toast(`Le Soleil : ${sol(G.sunRate())}/s, le premier de tous`, '#ffd98a'); world.carte.focus('sun'); } else { sub = 'etoiles'; see(id); } u.dirty(); }, comet: () => G.comet() }); const next = L.stars.find(s => G.seen(s.id) && !G.here(s.id)) || L.stars[0]; see(next.id, 1); if (!X().said.includes('open')) { X().said.push('open'); iris(...L.iris.open, 'On y va'); } }
    function see(id, zoom) { sel = id; world.carte.focus(id, zoom); if (id !== 'hole') setTimeout(() => { const el = $('.astre.on'); if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 60); }
    function close() { u.setMode(''); world.galaxy(null); world.sync(E); }
    function decide(id) { const s = STAR[id], [t, d, a, b] = s.find; ask({ title: t, body: p(d) + [a, b].map((c, i) => `<button class="opt" data-act="starpick" data-id="${id}:${i}" style="--c:${s.col}"><span class="t"><b>${esc(c[0])}</b><em class="plus">${EFFECT[c[1]](c[2])}</em></span></button>`).join(''), buttons: [{ t: 'Plus tard', cls: 'ghost' }] }); }
    const says = id => { const t = G.once(id); if (t) u.say(t); };

    /** La vraie fin : trois lettres d'Iris, puis le générique. Le jeu continue après. */
    function ending(i = 0) { const F = L.fin; if (!F[i]) { credits(); return; } A.sfx('ach'); ask({ title: F[i][0], body: `<div class="talk">${orb}${F[i][1].map(p).join('')}</div>`, buttons: [{ t: i < F.length - 1 ? 'Continuer' : 'Merci, Iris', fn: () => ending(i + 1) }] }); }
    function credits() { const S = E.S, D = E.desk, bots = S.y.met.map(id => D.BOT[id]), n = (a, b) => `<p><b>${a}</b><br>${b}</p>`; A.sfx('pres'); world.confetti(200); ask({ title: 'Générique', body: `<div class="credits"><div>${n('Idle IA 3D', 'une histoire de garage')}${n(esc(u.company()), 'fondation et direction')}${bots.map(b => n(esc(b.n), esc(b.job))).join('')}${n(fmt(S.gardes), 'tâches terminées')}${n(S.c.fr.length, 'habitants aidés')}${n('Douze étoiles', 'lumière')}${n(esc(L.hole.n), 'dans son propre rôle')}${n('Iris', 'elle-même')}${n('Et vous', 'merci d\'avoir joué')}</div></div>`, buttons: [{ t: 'Fermer', cls: 'ghost' }, { t: 'Garder un souvenir', fn: () => u.endCard() }] }); }

    /** Évènements de la galaxie ; renvoie faux si celui-ci n'en est pas un. */
    function on(type, d) {
      const inside = u.mode() === 'gal'; if (inside && world.carte) setTimeout(() => world.carte && world.carte.sync(), 0);
      switch (type) {
        case 'galaxy': u.later(() => ask({ title: 'Les étoiles s\'ouvrent', text: 'Votre sphère de Dyson déborde d\'énergie. Une carte de la galaxie vient d\'apparaître à côté du bouton Voyage. Douze étoiles vous attendent.', buttons: [{ t: 'Plus tard', cls: 'ghost' }, { t: 'Voir la galaxie', fn: open }] })); break;
        case 'starSend': A.sfx('launch'); toast(`En route vers ${STAR[d.id].n}`, STAR[d.id].col); break;
        case 'starArrive': A.sfx('pres'); toast(`${STAR[d.id].n} atteinte. Une découverte vous attend.`, STAR[d.id].col); if (inside) world.carte.focus(d.id, 0.8); says('first'); break;
        case 'starFind': A.sfx('ach'); break;
        case 'starBuild': A.sfx(d.tier ? 'lvl' : 'buy'); if (d.tier) toast(`Sphère de ${STAR[d.id].n} : énergie ×2`, STAR[d.id].col); break;
        case 'starLink': { A.sfx('ach'); if (d.group) { const q = L.groups[d.group]; toast(`Constellation complète : ${q.n}, énergie ×${tune.groupX}`, q.col); A.sfx('pres'); u.say(L.iris.group.replace('{x}', q.n)); if (G.holeOpen()) setTimeout(() => says('all'), 9000); } else toast('Lien tissé', '#cfe4ff'); break; }
        case 'holeStart': A.sfx('launch'); toast(`${L.hole.steps[d.i][0]} : chantier lancé`, '#ff9a4a'); says('hole'); break;
        case 'holeDone': A.sfx('pres'); toast(`${L.hole.steps[d.i][0]} : terminé`, '#ff9a4a'); if (d.tamed) u.later(() => iris(...L.iris.done, 'Regarder encore un peu')); break;
        case 'universe': A.sfx('pres'); if (inside) { world.carte.bang(); $('#flash').classList.remove('go'); void $('#flash').offsetWidth; $('#flash').classList.add('go'); see('alp', 1); } sub = 'lois'; toast(`Univers n° ${d.n + 1} : ${d.shards} éclats à dépenser`, '#c9a6ff'); u.save(); break;
        case 'starLaw': A.sfx('lvl'); toast(`${d.law.n} : ${d.law.d.toLowerCase()}`, d.law.col); break;
        case 'lastDoor': u.later(ending); break;
        case 'comet': A.sfx('cash'); toast(`Comète attrapée : +${sol(d.gain)}`, '#bfe9ff'); break;
        default: return false;
      } return true;
    }
    /** Une fois par seconde, sur la carte : Iris commente de temps en temps. */
    function watch() { if (u.mode() !== 'gal') return; world.carte.sync(); if (++quiet > 150) { quiet = 0; const T = L.iris.late; u.say(T[Math.floor(X().t / 150) % T.length]); } }
    const names = id => (id === 'hole' ? L.hole.n : id === 'sun' ? 'Soleil' : STAR[id].n + (G.level(id) ? ` · ${G.level(id)}` : ''));
    const act = {
      galaxy: open, galoff: close, orbit: id => { sub = id; if (id === 'centre') world.carte.focus('hole', 1.1); }, starsee: id => see(id), starsend: id => { if (G.send(id)) see(id, 1); else if (G.flying() >= G.docks()) toast('Tous les quais sont occupés'); else lack(G.shipCost(id)); },
      starbuild: id => { const n = G.quantity(id, E.S.qty); if (!G.build(id, n)) lack(G.cost(id, n)); if (sel !== id) see(id); }, starfind: decide, starpick: v => { const [id, i] = v.split(':'); u.closeDialog(-1); const t = G.find(id, +i); if (t) ask({ title: STAR[id].find[0], text: t, buttons: [{ t: 'Continuer' }] }); u.save(); },
      starlink: l => { if (!G.link(l)) lack(G.linkCost(l)); }, starhole: () => { if (!G.hole()) lack(G.holeCost()); }, starlaw: id => { if (!G.buyLaw(id)) toast('Pas assez d\'éclats'); },
      starbang: () => { if (!G.tamed()) return; ask({ title: 'Quel univers allumer ?', body: p(`Les étoiles repartent de zéro. Vous gagnez ${G.shards()} éclats et +${Math.round(tune.uniX * 100)} % d'énergie pour toujours. Vos quatre mondes ne changent pas. Chaque univers a sa règle à lui.`) + G.offers().map(t => `<button class="opt" data-act="startheme" data-id="${t.id}" style="--c:${t.col}"><span class="tile">${icon(t.ic)}</span><span class="t"><b>${esc(t.n)}</b><small>${esc(t.d)}</small></span></button>`).join(''), buttons: [{ t: 'Pas encore', cls: 'ghost' }] }); }, startheme: id => { u.closeDialog(-1); G.rebirth(id); },
    };
    return { render, on, watch, act, names, sol, dot: () => X().on && Object.values(dots()).some(Boolean), hud: () => [fmt(X().e), 'soleils', `${sol(G.rate())}/s`, X().uni ? `Galaxie · univers n° ${X().uni + 1}` : 'La galaxie'], set sub(v) { sub = v; } };
  };
})();
