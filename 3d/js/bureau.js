// PROTOTYPE - NOT FOR PRODUCTION
// Les règles du Carnet : objectifs, contrats, percées de recherche, robots, concours d'annotation. Calcul pur ; état dans S.y.
(function (root) {
  'use strict';
  const fresh = () => ({ goals: [], ct: null, of: [], cn: 0, br: 0, quiz: { best: 0, at: 0, n: 0 }, name: '', logo: 0, team: [], met: [], style: '', won: [], mus: 0, gd: 0, vu: [] });

  /** @param {{B:object, TUNE:object, S:()=>object, e:()=>object, now:()=>number, random:()=>number, emit:Function, give:(k:string,sec:number)=>number, research:()=>object|null}} io e : le moteur lui-même, une fois créé */
  function createBureau(io) {
    const { B, TUNE, emit } = io, Y = () => io.S().y, W = ['E', 'M', 'G', 'D'], sum = o => Object.values(o).reduce((a, b) => a + b, 0), GOAL = Object.fromEntries(B.goals.map(g => [g.id, g])), BOT = Object.fromEntries(B.bots.map(b => [b.id, b])), RUN = Object.fromEntries(B.runs.map(r => [r.id, r])), X = { mul: 1, spd: 1, cargo: 1, quiz: 1, research: 1 };

    // ---------- carnet de route
    const M = {
      lv: (S, x) => S.lv[x] || 0, up: S => S.up.length, levels: S => sum(S.lv), spec: S => +!!S.spec, dir: S => +!!S.dir, agi: S => +!!S.agi, rs: S => +!!(S.rs || S.rd.length), rd: S => S.rd.length, pres: S => S.pres, fus: S => S.fus, mg: S => S.mg.length, mon: S => S.mon.length,
      friends: S => S.c.fr.length, isles: S => Math.max(...Object.values(S.seen)), best: S => Math.max(...W.flatMap(k => (k === 'E' ? Object.values(S.lv) : S[k] ? Object.values(S[k].lv) : [0]))), big: S => W.reduce((n, k) => n + S.c.big[k].filter(p => p !== null && p !== undefined).length, 0), bigDone: S => W.reduce((n, k) => n + S.c.big[k].filter(p => p === -1).length, 0),
      quiz: S => S.y.quiz.best, contracts: S => S.y.cn,
      trade: S => Object.keys(S.c.tr).length, cats: S => S.c.cat.w, talks: S => (S.c.ia.end ? 4 : S.c.ia.s), ship: (S, k) => (S[k] ? (S[k].ph === 'rk' ? S[k].rk : 5) : 0), open: (S, k) => +!!(S[k] && !['rk', 'trip'].includes(S[k].ph)), gr: (S, k) => (S[k] ? S[k].gr : 0),
      stars: S => (S.x.uni ? 12 : Object.values(S.x.st).filter(q => q.a === -1).length), sphere: S => (S.x.uni ? 999 : Math.max(0, ...Object.values(S.x.st).map(q => q.lv))), groups: S => (S.x.uni ? 4 : io.e().stars.LINKS.length && Object.keys(io.e().stars.A.groups).filter(io.e().stars.full).length), hole: S => (S.x.uni ? 5 : S.x.h), uni: S => S.x.uni,
    };
    const value = g => { const [f, x] = g.m.split(':'); return Math.min(g.v, M[f](io.S(), x)); };
    /** Les n prochains objectifs non encaissés : [{...objectif, at, ok}]. */
    const goals = (n = 3) => B.goals.filter(g => !Y().goals.includes(g.id)).slice(0, n).map(g => ({ ...g, at: value(g), ok: value(g) >= g.v }));
    function claim(id) { const g = GOAL[id]; if (!g || Y().goals.includes(id) || !goals(3).some(x => x.id === id && x.ok)) return 0; Y().goals.push(id); const gain = io.give(io.e().here(), g.r * 60); emit('goal', { g, gain }); return gain; }

    // ---------- robots : gagnés en jouant, jamais au hasard ; trois à la fois accompagnent le joueur
    function refresh() { const y = Y(); for (const k in X) X[k] = 1; for (const id of y.team) for (const k in BOT[id].x) X[k] += BOT[id].x[k]; for (const id of y.won) X.mul *= 1 + RUN[id].x; X.mul *= 1 + TUNE.museumBonus * y.mus; /* défis et musée : écrans retirés, bonus gagnés gardés */ }
    const metBot = id => Y().met.includes(id);
    function meet() { for (const b of B.bots) if (!metBot(b.id) && value(b) >= b.v) { const y = Y(); y.met.push(b.id); if (y.team.length < 3) y.team.push(b.id); refresh(); emit('bot', { b }); return; } }
    function team(id) { const y = Y(), i = y.team.indexOf(id); if (!metBot(id)) return false; if (i >= 0) y.team.splice(i, 1); else if (y.team.length >= 3) return false; else y.team.push(id); refresh(); return true; }

    // ---------- style de la ville : se débloque avec les objectifs
    const styleOpen = id => { const s = B.styles.find(x => x.id === id); return !!s && Y().goals.length >= s.v; };
    function style(id) { if (!styleOpen(id)) return false; Y().style = id; emit('style', { id }); return true; }
    /** Une fois par seconde. */
    function check() { meet(); }

    // ---------- contrats : trois propositions, une seule en cours ; rien n'expire
    function offers() {
      const y = Y(); if (y.ct || y.of.length) return y.of; const J = B.jobs.filter(j => (j.isles || 1) <= Math.max(...Object.values(io.S().seen))), c0 = Math.floor(io.random() * B.clients.length), j0 = Math.floor(io.random() * J.length);
      y.of = [0, 1, 2].map(s => { const j = J[(j0 + s) % J.length]; return { c: B.clients[(c0 + s * 3) % B.clients.length].id, k: j.k, z: s, g: j.g[s], n: 0 }; }); return y.of;
    }
    const jobText = o => { const j = B.jobs.find(x => x.k === o.k); return j.t.replace('{n}', o.g).replace('{s}', o.g > 1 ? 's' : ''); }, client = o => B.clients.find(c => c.id === o.c);
    function sign(i) { const y = Y(), o = offers()[i]; if (y.ct || !o) return false; y.ct = o; y.of = []; emit('contract', { o }); return true; }
    function quit() { const y = Y(); if (!y.ct) return false; y.ct = null; offers(); return true; }
    function deliver() { const y = Y(), o = y.ct; if (!o || o.n < o.g) return 0; y.ct = null; y.cn++; const gain = io.give(io.e().here(), B.sizes[o.z].r * 60); offers(); emit('delivered', { o, gain, c: client(o) }); return gain; }
    /** Une action du joueur : fait avancer le contrat en cours. */
    function did(what, n = 1) { const o = Y().ct; if (o && o.k === what && o.n < o.g) { o.n = Math.min(o.g, o.n + n); if (o.n >= o.g) emit('contractReady', { o, c: client(o) }); } }

    // ---------- percées : jouer fait avancer la recherche plus vite que l'attente
    const breakOpen = () => !!io.S().rs || io.S().rd.length > 0, breakReady = () => breakOpen() && Y().br >= TUNE.breakEvery;
    function breakthrough() { const r = io.research(), S = io.S(); if (!breakReady()) return 0; Y().br = 0; if (!r) { const gain = io.give(io.e().here(), TUNE.breakGain * X.research); emit('breakGain', { gain }); return gain; } const s = Math.min(r.sec - S.rs.p, Math.max(TUNE.breakMin, r.sec * TUNE.breakPart * X.research)); S.rs.p += s; emit('breakthrough', { r, sec: s }); return s; }

    // ---------- concours d'annotation : vrai ou faux, contre la montre
    /** Suite de n images pour cette graine, identique partout : [{pic, q, yes}]. Une question sur cinq images. */
    function quiz(seed, n = 60) {
      let s = seed | 0; const r = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; const out = []; let q = null, prev = '';
      for (let i = 0; i < n; i++) { if (i % 5 === 0) { let a; do a = B.ask[Math.floor(r() * B.ask.length)]; while (q && a === q); q = a; } const yes = r() < 0.5, L = B.pics.filter(p => p[1].includes(q[0]) === yes && p[0] !== prev), p = L[Math.floor(r() * L.length)]; prev = p[0]; out.push({ pic: p[0], q: q[1], yes }); } return out;
    }
    const quizLeft = () => Math.max(0, TUNE.quizEvery - Math.max(0, io.now() - Y().quiz.at) / 1000);
    /** Termine une partie ; récompense une fois toutes les quizEvery secondes. */
    function quizDone(score) { const y = Y(), q = y.quiz, sc = Math.max(0, Math.min(60, Math.floor(score) || 0)), record = sc > q.best; q.best = Math.max(q.best, sc); q.n++; let gain = 0; if (sc > 0 && quizLeft() <= 0) { q.at = io.now(); gain = io.give(io.e().here(), sc * TUNE.quizSeconds * X.quiz); } emit('quiz', { score: sc, record, gain }); return { gain, record }; }

    function tick(dt) { if (breakOpen()) Y().br = Math.min(TUNE.breakEvery, Y().br + dt); }
    function load(d) {
      const b = fresh(); b.vu = null; /* ancienne partie : tout ce qui est mérité s'ouvre sans annonce */ if (!d || typeof d !== 'object') return b; const num = v => (typeof v === 'number' && isFinite(v) && v > 0 ? v : 0), ct = o => (o && B.jobs.some(j => j.k === o.k) && B.clients.some(c => c.id === o.c) && B.sizes[o.z] && num(o.g) ? { c: o.c, k: o.k, z: o.z, g: num(o.g), n: num(o.n) } : null);
      b.goals = Array.isArray(d.goals) ? [...new Set(d.goals)].filter(id => GOAL[id]) : []; b.ct = ct(d.ct); b.of = b.ct || !Array.isArray(d.of) ? [] : d.of.map(ct).filter(Boolean).slice(0, 3); if (b.of.length < 3) b.of = []; b.cn = num(d.cn); b.br = num(d.br);
      if (d.quiz && typeof d.quiz === 'object') b.quiz = { best: Math.min(60, num(d.quiz.best)), at: Math.min(io.now(), num(d.quiz.at)), n: num(d.quiz.n) }; b.name = typeof d.name === 'string' ? d.name.slice(0, 20) : ''; b.logo = num(d.logo) % 12;
      const list = (v, ok) => (Array.isArray(v) ? [...new Set(v)].filter(ok) : []); b.met = list(d.met, id => BOT[id]); b.team = list(d.team, id => b.met.includes(id)).slice(0, 3); b.won = list(d.won, id => RUN[id]); b.style = B.styles.some(s => s.id === d.style) ? d.style : ''; b.gd = Math.min(99, Math.floor(num(d.gd))); b.mus = Math.min(17, Math.floor(num(d.mus))); b.vu = Array.isArray(d.vu) ? list(d.vu, id => typeof id === 'string') : null; return b;
    }
    /** Nom de l'entreprise, choisi par le joueur. */
    function rename(n, logo) { Y().name = String(n || '').replace(/\s+/g, ' ').trim().slice(0, 20); if (logo !== undefined) Y().logo = Math.max(0, Math.floor(+logo || 0)) % 12; }
    return { X, BOT, RUN, refresh, metBot, team, styleOpen, style, check, B, goals, value, claim, offers, jobText, client, sign, quit, deliver, did, breakReady, breakthrough, quiz, quizLeft, quizDone, rename, tick, load };
  }
  const API = { createBureau, fresh }; if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.Bureau = API;
})(typeof window !== 'undefined' ? window : globalThis);
