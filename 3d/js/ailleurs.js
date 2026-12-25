// PROTOTYPE - NOT FOR PRODUCTION
// Expéditions et peuples voisins : du neuf pendant les longues étapes, toujours annoncé d'avance, jamais tiré au sort. Calcul pur ; état dans S.far.
(function (root) {
  'use strict';
  const fresh = () => ({ ob: {}, ex: null, ep: 0, lv: 0, said: 0 });
  /** @param {{T:object, TUNE:object, S:()=>object, e:()=>object, emit:Function}} io */
  function createAilleurs(io) {
    const { T, TUNE, emit } = io, F = () => io.S().far, REG = Object.fromEntries(T.regions.map(r => [r.id, r])), X = { mul: 1, star: 1 }, sum = o => Object.values(o).reduce((a, b) => a + b, 0), MAX = T.voisins.length * 4;
    function refresh() { const n = sum(F().ob), full = T.regions.filter(r => got(r.id) >= r.L.length).length; X.mul = (1 + TUNE.findBonus * n) * (1 + TUNE.regionBonus * full); X.star = 1 + TUNE.friendBonus * F().ep; }
    const got = id => F().ob[id] || 0;

    // ---------- expéditions : une à la fois, l'objet cherché est montré avant le départ
    const OPEN = { levels: (S, v) => S.pres > 0 || !!S.M || sum(S.lv) >= +v, open: (S, k) => !!(S[k] && !['rk', 'trip'].includes(S[k].ph)), galaxy: S => !!S.x.on, hole: S => S.x.uni > 0 || io.e().stars.holeOpen(), uni: (S, n) => S.x.uni >= +n };
    const open = id => { const [f, v] = REG[id].m.split(':'); return OPEN[f](io.S(), v); }, any = () => open('ter');
    /** Durée de la prochaine expédition vers cette région, en secondes. */
    const time = id => TUNE.tripMinutes * 60 * REG[id].x * (1 + got(id) * TUNE.tripStep);
    /** Destinations possibles, la région la plus lointaine d'abord : [{r, o, i, sec}]. */
    const trips = () => T.regions.filter(r => open(r.id) && got(r.id) < r.L.length).reverse().map(r => ({ r, i: got(r.id), o: r.L[got(r.id)], sec: time(r.id) }));
    function go(id) { if (F().ex || !REG[id] || !open(id) || got(id) >= REG[id].L.length) return false; F().ex = { r: id, t: 0, T: time(id) }; emit('trip0', { r: REG[id], o: REG[id].L[got(id)] }); return true; }
    const left = () => (F().ex ? Math.max(0, F().ex.T - F().ex.t) : 0), back = () => !!F().ex && F().ex.t >= F().ex.T;
    /** Ouvre la caisse rapportée ; renvoie l'objet, ou null. */
    function unpack() { if (!back()) return null; const r = REG[F().ex.r], i = got(r.id), o = r.L[i]; F().ob[r.id] = i + 1; F().ex = null; refresh(); emit('found', { r, o, i, full: i + 1 >= r.L.length }); return { r, o, i, full: i + 1 >= r.L.length }; }
    const total = () => T.regions.reduce((n, r) => n + r.L.length, 0), count = () => sum(F().ob);

    // ---------- voisins : dans les univers suivants, chaque palier de niveaux de sphères amène un épisode
    const levels = () => sum(Object.fromEntries(Object.entries(io.S().x.st).map(([k, q]) => [k, q.lv])));
    const cap = () => (io.S().x.uni ? Math.min(MAX, 24 * io.S().x.uni) : 0);
    const every = () => Math.round(TUNE.friendEvery * (io.S().x.uni > 1 ? TUNE.friendLate : 1));
    /** Prochain épisode : {v voisin, n numéro 0 à 3, at, need}, ou null. */
    function next() { const n = F().ep; if (n >= cap()) return null; return { v: T.voisins[n % T.voisins.length], n: Math.floor(n / T.voisins.length), at: Math.max(0, levels() - F().lv), need: every() }; }
    const knock = () => { const q = next(); return !!q && q.at >= q.need; };
    /** Reçoit le voisin qui attend à la porte. */
    function welcome() { if (!knock()) return null; const q = next(), f = F(); f.ep++; f.lv += q.need; refresh(); emit('neighbour', { v: q.v, n: q.n }); return q; }

    function tick(s) { const x = F().ex; if (!x || x.t >= x.T) return; x.t += s; if (x.t >= x.T) emit('tripBack', { r: REG[x.r], o: REG[x.r].L[got(x.r)] }); }
    /** Les niveaux repartent de zéro à chaque univers : le compteur des voisins aussi. */
    function check() { if (F().said !== io.S().x.uni) { F().said = io.S().x.uni; F().lv = 0; } }
    function load(d) {
      const b = fresh(); if (!d || typeof d !== 'object') return b; const num = v => (typeof v === 'number' && isFinite(v) && v > 0 ? v : 0); for (const r of T.regions) { const n = Math.min(r.L.length, Math.floor(num(d.ob && d.ob[r.id]))); if (n) b.ob[r.id] = n; }
      if (d.ex && REG[d.ex.r] && num(d.ex.T) && (b.ob[d.ex.r] || 0) < REG[d.ex.r].L.length) b.ex = { r: d.ex.r, t: num(d.ex.t), T: num(d.ex.T) }; b.ep = Math.min(MAX, Math.floor(num(d.ep))); b.lv = num(d.lv); b.said = Math.floor(num(d.said)); return b;
    }
    return { T, REG, X, refresh, got, open, any, trips, go, left, back, unpack, total, count, next, knock, welcome, cap, MAX, tick, check, load };
  }
  const API = { createAilleurs, fresh }; if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.Ailleurs = API;
})(typeof window !== 'undefined' ? window : globalThis);
