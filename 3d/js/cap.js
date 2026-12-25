// PROTOTYPE - NOT FOR PRODUCTION
// Le cap : ce qui est en cours et quand cela finit, la prochaine grande étape, et le rêve de Pip (trois achats comparés sur une copie de la partie). Calcul pur.
(function (root) {
  'use strict';
  const PL = { M: 'Mars', G: 'Ganymède', D: 'la station solaire' };
  /** Tout ce qui avance tout seul, le plus proche d'abord : [{n, d, ic, left secondes, part 0 à 1}]. */
  function running(E) {
    const S = E.S, D = E.DATA, L = [], add = (n, d, ic, t, T) => { if (T > 0 && t < T) L.push({ n, d, ic, left: T - t, part: t / T }); };
    if (S.rs) { const r = D.research.find(x => x.id === S.rs.id); if (r) add(r.n, 'Recherche', 'flask', S.rs.p, r.sec); }
    for (const k of E.PLANETS) { const P = S[k]; if (!P) continue; if (P.ra) add(D[k].ship[P.ra.i].n, 'Assemblage de la fusée', 'rocket', P.ra.p, D[k].ship[P.ra.i].min * 60); if (P.ph === 'trip') add(`Arrivée : ${PL[k]}`, 'Voyage', 'rocket', P.tp, D[k].trip); if (P.pj) add(D[k].projects[P.gr].n, `Grand chantier · ${PL[k]}`, 'cube', P.pj.p, E.projectTime(k)); }
    for (const k of ['E', ...E.PLANETS]) { const i = E.city.bigNow(k); if (i >= 0) { const T = E.city.bigTime() / (E.city.X[k].build || 1); add(E.city.bigName(k, i), 'Grand projet de la ville', 'column', E.city.bigPart(k, i) * T, T); } }
    const x = S.x, G = E.stars; if (x.on) { for (const s of G.A.stars) if (G.going(s.id)) add(s.n, 'Vaisseau en route', 'sat', x.st[s.id].a, G.tripTime(s.id)); if (x.hp >= 0) add(G.A.hole.steps[x.h][0], G.A.hole.n, 'moon', x.hp, G.holeTime()); }
    if (S.far.ex && !E.far.back()) add(E.far.REG[S.far.ex.r].L[E.far.got(S.far.ex.r)].n, 'Expédition', 'globe', S.far.ex.t, S.far.ex.T);
    return L.sort((a, b) => a.left - b.left);
  }
  /** La prochaine grande étape du voyage : {n, d, ic, part}. */
  function horizon(E) {
    const S = E.S, o = (n, d, ic, part = 0) => ({ n, d, ic, part: Math.max(0, Math.min(1, part)) }), log = (a, b) => Math.log10(Math.max(1, a)) / Math.log10(b);
    if (!S.x.on) {
      if (!S.pres && !S.dir) return o('Votre première levée de fonds', 'Un campus tout neuf, et un premier modèle qui parle.', 'chat', log(S.money, E.TUNE.seriesA));
      for (const k of E.PLANETS) { const P = S[k]; if (!P) { if (k === 'M') return o('Le ciel', S.agi ? 'Une fusée se prépare. Mars n\'est plus si loin.' : 'Franchissez le point de non-retour, et levez les yeux.', 'rocket', S.agi ? 0.9 : S.dir ? 0.5 : 0.2); continue; } if (P.ph === 'rk' || P.ph === 'trip') return o(k === 'M' ? 'Poser le pied sur Mars' : k === 'G' ? 'Plonger sous la glace de Ganymède' : 'Rejoindre la station solaire', 'Cinq pièces à assembler, puis le grand voyage.', 'rocket', P.ph === 'trip' ? 1 : P.rk / 5); }
      const k = E.PLANETS.find(q => S[q] && S[q].gr < 10); if (k) return o({ M: 'Mars, chez nous', G: 'Dégeler Ganymède', D: 'Refermer la sphère de Dyson' }[k], `Encore ${10 - S[k].gr} grand${S[k].gr < 9 ? 's' : ''} chantier${S[k].gr < 9 ? 's' : ''}.`, 'star', S[k].gr / 10);
      return o('Quelque chose se réveille', 'Votre superintelligence a presque fini de grandir.', 'asi', 0.9);
    }
    const G = E.stars, full = Object.keys(G.A.groups).filter(G.full).length; if (G.tamed()) return o('Allumer un univers', 'La porte est ouverte. Elle vous attend, sans se presser.', 'spark', 1);
    if (G.holeOpen()) return o('Apprivoiser le trou noir', `Étape ${S.x.h + 1} sur ${G.A.hole.steps.length}.`, 'moon', S.x.h / G.A.hole.steps.length); return o('Relier les quatre constellations', `${full} sur 4 pour l'instant.`, 'star', full / 4);
  }
  /**
   * Le rêve de Pip : sur une copie de la partie, essaie chaque achat visible du monde affiché et garde les n meilleurs : le plus gros gain parmi ceux vite remboursés, sinon le plus vite remboursé.
   * @param {object} E moteur en cours @param {() => object} copy fabrique un moteur vide
   * @returns {{kind:'line'|'up', id:string, n:string, q:number, cost:number, plus:number, pay:number, wait:number}[]} plus : part de revenu gagnée ; pay, wait : secondes
   */
  function dream(E, copy, n = 3) {
    const k = E.here(), save = E.save(), C = copy(), open = () => C.load(JSON.parse(save)); if (!open()) return []; const base = C.rate(k, false), cash = E.cash(k), out = [], note = (o, r) => { const gain = r - base; if (gain > 0) out.push({ ...o, plus: base > 0 ? gain / base : 1, pay: o.cost / gain, wait: Math.max(0, o.cost - cash) / Math.max(base, 1e-9) }); };
    for (const l0 of C.world(k).lines) { const l = C.line(l0.id); if (!C.avail(l) || C.lock(l)) continue; const lv = C.level(l), t = E.DATA.milestones.find(m => m > lv), st = C.st(k); for (const q of new Set([1, 10, t && t - lv <= 60 ? t - lv : 1])) { const cost = C.cost(l, q); st.lv[l.id] = lv + q; note({ kind: 'line', id: l.id, n: l.n, q, cost }, C.rate(k, false)); st.lv[l.id] = lv; } }
    for (const u of E.upgradesOpen(k).slice(0, 8)) { open(); C.st(k)[k === 'E' ? 'money' : 'mc'] = u.cost * 2; if (C.upgrade(u.id)) note({ kind: 'up', id: u.id, n: u.n, q: 1, cost: u.cost }, C.rate(k, false)); }
    const seen = new Set(); const quick = o => o.wait + o.pay < E.TUNE.dreamWithin; return out.sort((a, b) => quick(b) - quick(a) || (quick(a) ? b.plus - a.plus : a.wait + a.pay - b.wait - b.pay)).filter(o => !seen.has(o.id) && seen.add(o.id)).slice(0, n);
  }
  const API = { running, horizon, dream }; if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.Cap = API;
})(typeof window !== 'undefined' ? window : globalThis);
