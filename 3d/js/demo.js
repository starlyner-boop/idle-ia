// PROTOTYPE - NOT FOR PRODUCTION
// Parties toutes prêtes pour les captures et les vérifications : index.html?scene=terre|or|nuit|mars|gan|ssa|fin|lancement|voyage
// Une page ouverte ainsi n'enregistre jamais rien.
window.DEMO = function (E, scene, all) {
  'use strict';
  const D = E.DATA, S = E.S, set = (o, L, n) => L.forEach((l, i) => { const v = n[i]; if (v) o.lv[l.id] = v; }), autos = k => E.world(k).ups.filter(u => u.kind === 'auto' || u.kind === 'boost').map(u => u.id);
  const planet = (k, gr, lv) => { if (!S[k]) { S.agi = S.dir = true; E.startMission(k); } const P = S[k]; P.ph = E.PHASE[k]; P.gr = gr; P.done = gr >= 10; set(P, D[k].lines, lv); P.up = autos(k); P.mc = 1e12; P.life = P.tot = 5e12; };
  S.gardes = 40; S.life = 1e4; S.ach = D.achievements.slice(0, 6).map(a => a.id);
  const earth = { terre: [[12, 6, 3, 0], 340], or: [[160, 130, 90, 60, 45, 30, 14, 6, 2], 4e8], nuit: [[420, 380, 300, 260, 220, 180, 140, 110, 90, 60, 30, 12, 4, 0], 6e23] };
  const id = earth[scene] ? scene : 'nuit'; if (id !== 'terre') { S.spec = 'ops'; S.dir = true; S.up = autos('E').concat(D.earth.ups.filter(u => u.kind === 'mul').slice(0, 12).map(u => u.id)); S.rep = 240; S.pres = 2; S.life = 1e15; S.total = 1e13; S.rd = ['r1', 'r2']; } else S.up = ['ann-a'];
  set(S, D.earth.lines, earth[id][0]); S.money = earth[id][1];
  if (id === 'nuit') { S.agi = true; S.rd = D.research.map(r => r.id); E.startMission('M'); S.M.rk = 3; S.M.ra = { i: 3, p: 1200 }; }
  if (scene === 'lancement') { S.M.rk = 5; S.M.ra = null; } if (scene === 'voyage') { S.M.rk = 5; S.M.ra = null; S.M.ph = 'trip'; S.M.tp = 620; }
  if (['mars', 'gan', 'ssa', 'fin'].includes(scene)) { planet('M', scene === 'mars' ? 7 : 10, [220, 160, 120, 95, 70, 40, 22, 8, 0, 0].map((v, i) => (scene === 'mars' ? v : v + 60 - i * 3))); S.M.loc = 'mars'; if (scene === 'mars') S.M.pj = { p: 5000 }; }
  if (['gan', 'ssa', 'fin'].includes(scene)) { planet('G', scene === 'gan' ? 8 : 10, [210, 150, 110, 80, 60, 40, 24, 12, 5, 2]); S.M.loc = 'gan'; }
  if (['ssa', 'fin'].includes(scene)) { planet('D', scene === 'fin' ? 10 : 6, [200, 140, 100, 70, 50, 30, 12, 9, 6, 3]); S.M.loc = 'ssa'; S.sing = 1; }
  if (all) for (const l of E.world(E.here()).lines) E.st(E.here()).lv[l.id] = all; // ?niveau=400 : tous les business du monde affiché à ce niveau
  if (new URLSearchParams(location.search).has('vie')) { // ?vie : une ville déjà vivante, avec lois, parcs, chantiers et amis
    const c = S.c, L = ['verte', 'marche', 'bus', 'savante', 'nuit']; for (const k of ['E', 'M', 'G', 'D']) { c.law[k] = Array.from({ length: 16 }, (_, i) => (k === 'G' || k === 'D' ? L[i % 4] : L[i % 5])); c.lawAt[k] = c.law[k].map(() => 0); c.big[k] = [-1, -1, -1, -1, -1, 9e4]; c.park[k] = 4; c.beau[k] = 5; c.g[k] = 3; } c.fr = [8, 12, 20, 9, 14, 11].map(id => ({ id, m: 0, t: 0 })); c.ask = [{ id: 16, w: 'emploi', n: 12 }]; c.ufo = 3; if (S.M && S.M.ph === 'mars') c.tr = { EM: { lv: 2, a: 9e5 } }; S.gardes = 2400; E.city.clear(); }
  if (new URLSearchParams(location.search).has('galaxie')) { // ?galaxie : une galaxie à moitié conquise (&plein : tout, trou noir compris)
    const all = new URLSearchParams(location.search).has('plein'), x = S.x; x.on = 1; x.e = 4e9; E.stars.A.stars.slice(0, all ? 12 : 6).forEach((s, i) => { x.st[s.id] = { a: -1, lv: all ? 140 : [120, 80, 60, 30, 26, 12][i], f: i === 5 && !all ? -1 : i % 2 }; }); if (!all) x.st.veg = { a: 900, lv: 0, f: -1 }; x.ln = E.stars.LINKS.slice(0, all ? 12 : 4); x.h = all ? 5 : 0; x.ta = 1e4; if (all) { x.uni = 1; x.ec = 4; } }
  for (const k of ['E', 'M', 'G', 'D']) if (S[k] || k === 'E') for (const l of E.world(k).lines) { const P = E.st(k); if (P.lv[l.id] && E.auto(l)) { P.run[l.id] = true; P.p[l.id] = E.duration(E.line(l.id)) * ((l.id.charCodeAt(1) * 7) % 10) / 10; } }
};
