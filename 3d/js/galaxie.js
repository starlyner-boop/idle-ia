// PROTOTYPE - NOT FOR PRODUCTION
// Les règles de la galaxie, ouverte par la sphère de Dyson : vaisseaux, sphères, liens, constellations, trou noir, nouvel univers.
// Calcul pur, sans image. Tout est rangé dans S.x ; la monnaie est l'énergie, en soleils.
(function (root) {
  'use strict';
  /** État de départ. st : pour chaque étoile { a : secondes de voyage, -1 arrivée ; lv ; f : découverte choisie, 0 ou 1, -1 à choisir }. h : étape du trou noir, hp : secondes du chantier, -1 aucun. */
  const fresh = () => ({ on: 0, e: 0, tot: 0, life: 0, st: {}, ln: [], h: 0, hp: -1, uni: 0, ec: 0, sp: 0, laws: [], ta: 0, t: 0, said: [], th: '', thd: [], end: 0 });

  /** @param {{A:object, TUNE:object, S:()=>object, emit:Function, mono:()=>number}} io mono : part apportée par les quatre mondes (1 au départ) */
  function createGalaxie(io) {
    const { A, TUNE, emit } = io, X = () => io.S().x, IDX = Object.fromEntries(A.stars.map((s, i) => [s.id, i])), LAW = Object.fromEntries(A.laws.map(l => [l.id, l])), G = Object.keys(A.groups), of = g => A.stars.filter(s => s.g === g).map(s => s.id);
    /** Liens possibles : les trois côtés de chaque constellation. « alp-bar » */
    const LINKS = G.flatMap(g => { const [a, b, c] = of(g); return [[a, b], [b, c], [a, c]].map(p => p.join('-')); });
    const has = id => X().laws.includes(id), law = k => A.laws.reduce((m, l) => (l.k === k && has(l.id) ? m * l.x : m), 1);
    const here = id => !!X().st[id] && X().st[id].a === -1, going = id => !!X().st[id] && X().st[id].a >= 0, level = id => (here(id) ? X().st[id].lv : 0);
    /** Produit des découvertes choisies pour cet effet. */
    const found = kind => A.stars.reduce((m, s) => { const q = X().st[s.id]; if (!q || q.a !== -1 || q.f < 0) return m; const c = s.find[2 + q.f]; return c[1] === kind ? m * c[2] : m; }, 1);
    const linked = p => X().ln.includes(p), full = g => LINKS.filter(p => of(g).includes(p.slice(0, 3))).every(linked);
    const THEME = Object.fromEntries(A.themes.map(t => [t.id, t])), T = k => { const t = THEME[X().th]; return t && t.x[k] !== undefined ? t.x[k] : 1; }, grow = () => TUNE.starGrow + (THEME[X().th] && THEME[X().th].x.grow || 0);
    /** Trois univers possibles pour la prochaine renaissance, ceux qu'on n'a pas finis d'abord. */
    const offers = () => { const x = X(), L = A.themes.filter(t => !x.thd.includes(t.id) && t.id !== x.th), all = [...L, ...A.themes.filter(t => !L.includes(t) && t.id !== x.th)]; return [0, 1, 2].map(i => all[(L.length > 3 ? x.uni * 2 + i : i) % (L.length > 3 ? L.length : all.length)]); };
    /** Chaque univers coûte plus cher que le précédent, jusqu'au cinquième. */
    const hard = () => TUNE.uniCost ** Math.min(4, X().uni);
    const tier = lv => (T('tier') > 1 ? T('tier') : 2) ** TUNE.starTiers.filter(m => lv >= m).length, nextTier = lv => TUNE.starTiers.find(m => m > lv) || 0;

    // ---------- énergie
    const sunRate = () => TUNE.sunRate * io.mono() * T('sun');
    const everyX = () => found('all') * law('all') * (1 + TUNE.uniX * X().uni) * (io.more ? io.more() : 1);
    function starRate(id, lv = level(id)) {
      if (!lv) return 0; const s = A.stars[IDX[id]], q = X().st[id], own = q && q.f >= 0 && s.find[2 + q.f][1] === 'star' ? s.find[2 + q.f][2] : 1;
      const links = X().ln.filter(p => p.includes(id)).length; return T('all') * (IDX[id] < 3 ? T('near') : IDX[id] > 8 ? T('far') : 1) * TUNE.starRate * TUNE.starRateX ** IDX[id] * lv * tier(lv) * own * (1 + TUNE.linkX * law('link') * T('link') * links) * (full(s.g) ? TUNE.groupX : 1);
    }
    /** Énergie par seconde de tout le réseau. */
    const rate = () => (X().on ? (sunRate() + A.stars.reduce((n, s) => n + starRate(s.id), 0)) * everyX() : 0);
    const homeX = () => (X().on ? found('home') * law('home') * TUNE.starHome ** A.stars.filter(s => level(s.id) >= TUNE.starTiers[0]).length : 1);
    function earn(n) { const x = X(); x.e += n; x.tot += n; x.life += n; }

    // ---------- vaisseaux et sphères
    const shipCost = id => T('ship') * TUNE.starShip * TUNE.starShipX ** IDX[id];
    const tripTime = id => T('trip') * TUNE.starTrip * 60 * (1 + IDX[id] * TUNE.starTripX) / found('speed') / law('speed');
    /** Peut-on viser cette étoile ? Elles s'ouvrent dans l'ordre, trois à la fois. */
    const seen = id => X().on && (!!X().st[id] || A.stars.filter(s => !X().st[s.id]).slice(0, TUNE.starSee).some(s => s.id === id));
    const docks = () => THEME[X().th] && THEME[X().th].x.docks || 1 + Math.floor(A.stars.filter(s => here(s.id)).length / TUNE.starDock), flying = () => A.stars.filter(s => going(s.id)).length;
    function send(id) { const x = X(), c = shipCost(id); if (IDX[id] === undefined || !seen(id) || x.st[id] || flying() >= docks() || x.e < c) return false; x.e -= c; x.st[id] = { a: 0, lv: 0, f: -1 }; emit('starSend', { id }); return true; }
    function cost(id, n = 1) { const c = hard() * TUNE.starLevel * TUNE.starShipX ** IDX[id] * found('cost') * law('cost') * grow() ** level(id); return c * (grow() ** n - 1) / (grow() - 1); }
    /** Nombre de niveaux pour q : '1', '10', '100', 'next' ou 'max'. */
    function quantity(id, q) { const lv = level(id); if (q === 'next') { const t = nextTier(lv); return t ? t - lv : 25; } if (q !== 'max') return +q || 1; const r = grow(); return Math.max(1, Math.floor(Math.log(1 + X().e * (r - 1) / cost(id, 1)) / Math.log(r))); }
    function build(id, n = 1) { const x = X(), c = here(id) ? cost(id, n) : Infinity; if (!(n >= 1) || x.e < c) return false; const was = x.st[id].lv; x.e -= c; x.st[id].lv += n; emit('starBuild', { id, was, lv: was + n, first: !was, tier: tier(was + n) > tier(was) }); return true; }
    /** Choisit i (0 ou 1) devant la découverte de l'étoile. */
    function find(id, i) { const q = X().st[id]; if (!here(id) || q.f >= 0 || (i !== 0 && i !== 1)) return null; q.f = i; const c = A.stars[IDX[id]].find[2 + i]; emit('starFind', { id, i }); return c[3]; }
    const toFind = () => A.stars.filter(s => here(s.id) && X().st[s.id].f < 0).map(s => s.id);

    // ---------- liens et constellations
    const canLink = p => LINKS.includes(p) && !linked(p) && p.split('-').every(id => level(id) >= TUNE.linkLevel);
    const linkCost = p => TUNE.linkCost * p.split('-').reduce((n, id) => n + TUNE.starLevel * TUNE.starShipX ** IDX[id], 0);
    function link(p) { const x = X(); if (!canLink(p) || x.e < linkCost(p)) return false; x.e -= linkCost(p); x.ln.push(p); const g = A.stars[IDX[p.slice(0, 3)]].g; emit('starLink', { p, group: full(g) ? g : '' }); return true; }

    // ---------- trou noir et nouvel univers
    const holeOpen = () => G.every(full), holeCost = () => hard() * TUNE.holeCost * TUNE.starShipX ** (A.stars.length - 1) * TUNE.holeCostX ** X().h, holeTime = (i = X().h) => A.hole.steps[Math.min(i, 4)][2] * 60 * TUNE.holeTime / law('hole');
    const tamed = () => X().h >= A.hole.steps.length;
    function hole() { const x = X(); if (!holeOpen() || tamed() || x.hp >= 0 || x.e < holeCost()) return false; x.e -= holeCost(); x.hp = 0; emit('holeStart', { i: x.h }); return true; }
    const shards = () => (tamed() ? TUNE.shards + Math.floor(X().uni / 2) + (io.S().c.ia.end ? 1 : 0) : 0), shardsFree = () => X().ec - X().sp;
    /** Allume un nouvel univers ; th : thème choisi parmi A.themes, vide pour un univers ordinaire. */
    function rebirth(th = '') {
      const x = X(), n = shards(); if (!n) return 0; const b = fresh(); Object.assign(b, { on: 1, life: x.life, uni: x.uni + 1, ec: x.ec + n, sp: x.sp, laws: x.laws, said: x.said, t: x.t, th: THEME[th] ? th : '', thd: x.th && !x.thd.includes(x.th) ? [...x.thd, x.th] : x.thd, end: x.end }); io.S().x = b; seed(); emit('universe', { n: b.uni, shards: n }); return n;
    }
    function seed() { const x = X(); if (has('sou')) x.e = Math.max(x.e, sunRate() * everyX() * 3600); if (has('gar')) for (const id of of('nid')) x.st[id] = x.st[id] || { a: -1, lv: 1, f: -1 }; }
    function buyLaw(id) { const l = LAW[id], x = X(); if (!l || has(id) || shardsFree() < l.cost) return false; x.sp += l.cost; x.laws.push(id); seed(); emit('starLaw', { law: l }); return true; }

    // ---------- comète à toucher, temps
    const cometLeft = () => Math.max(0, TUNE.starComet - X().ta);
    function comet() { if (cometLeft() > 0) return 0; X().ta = 0; const g = rate() * TUNE.starCometS; earn(g); emit('comet', { gain: g }); return g; }
    function move(s) { // voyages et chantiers, sans limite de durée
      const x = X(); for (const id in x.st) { const q = x.st[id]; if (q.a < 0) continue; q.a += s; if (q.a >= tripTime(id)) { q.a = -1; q.lv = 1; emit('starArrive', { id }); } }
      if (x.hp >= 0) { x.hp += s; if (x.hp >= holeTime()) { x.hp = -1; x.h++; emit('holeDone', { i: x.h - 1, tamed: tamed() }); } }
    }
    function tick(dt) { const x = X(); if (!x.on) return; x.t += dt; x.ta += dt; earn(rate() * dt); move(dt); }
    /** Absence : énergie pendant paid secondes, voyages et chantiers pendant s secondes. */
    function away(s, paid, adv = s) { if (!X().on) return 0; const g = rate() * paid * TUNE.starAway; earn(g); X().ta += s; move(adv); return g; }
    function check() { const x = X(); if (io.S().sing && !x.on) { x.on = 1; emit('galaxy'); } if (!x.end && tamed() && x.uni >= TUNE.endUni - 1) { x.end = 1; emit('lastDoor'); } }

    /** Relit l'état d'une sauvegarde ; tout ce qui est illisible reprend sa valeur de départ. */
    function load(d) {
      const b = fresh(); if (!d || typeof d !== 'object') return b; const num = v => (typeof v === 'number' && isFinite(v) && v > 0 ? v : 0), list = (v, ok) => (Array.isArray(v) ? [...new Set(v)].filter(ok) : []);
      for (const k of ['e', 'tot', 'life', 'ec', 'sp', 'ta', 't']) b[k] = num(d[k]); b.on = d.on ? 1 : 0; b.uni = Math.floor(num(d.uni)); b.h = Math.min(A.hole.steps.length, Math.floor(num(d.h))); b.hp = typeof d.hp === 'number' && d.hp >= 0 && b.h < A.hole.steps.length ? num(d.hp) : -1;
      for (const id in IDX) { const q = d.st && d.st[id]; if (q && typeof q === 'object') b.st[id] = { a: q.a === -1 ? -1 : num(q.a), lv: q.a === -1 ? Math.max(1, Math.floor(num(q.lv))) : 0, f: q.f === 0 || q.f === 1 ? q.f : -1 }; }
      b.ln = list(d.ln, p => LINKS.includes(p)); b.laws = list(d.laws, id => LAW[id]); b.th = THEME[d.th] ? d.th : ''; b.thd = list(d.thd, id => THEME[id]); b.end = d.end ? 1 : 0; b.said = list(d.said, s => typeof s === 'string').slice(0, 40); b.sp = Math.max(b.sp, b.laws.reduce((n, id) => n + LAW[id].cost, 0)); return b;
    }
    /** Phrase d'Iris au premier passage de cette étape ; vide ensuite. */
    function once(id) { const x = X(); if (x.said.includes(id)) return ''; x.said.push(id); return typeof A.iris[id] === 'string' ? A.iris[id] : ''; }
    return { THEME, offers, get theme() { return THEME[X().th] || null; }, A, LINKS, IDX, of, has, here, going, level, found, linked, full, nextTier, sunRate, starRate, rate, homeX, earn, shipCost, tripTime, seen, docks, flying, send, cost, quantity, build, find, toFind, canLink, linkCost, link, holeOpen, holeCost, holeTime, tamed, hole, shards, shardsFree, rebirth, buyLaw, cometLeft, comet, tick, away, check, load, once };
  }
  const API = { createGalaxie, fresh }; if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.Galaxie = API;
})(typeof window !== 'undefined' ? window : globalThis);
