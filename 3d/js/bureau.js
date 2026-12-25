// PROTOTYPE - NOT FOR PRODUCTION
// Les règles du Bureau : carnet de route, contrats, percées de recherche, concours d'annotation. Calcul pur ; état dans S.y.
(function (root) {
  'use strict';
  const fresh = () => ({ goals: [], ct: null, of: [], cn: 0, br: 0, quiz: { best: 0, at: 0, n: 0 }, name: '', logo: 0, team: [], met: [], style: '', run: '', won: [], day: { d: '', n: 0, got: 0 }, cap: 0, caps: 0, dayQuiz: { d: '', m: '' }, memo: { best: 0, at: 0 }, mom: [], mus: 0, night: '', fore: {}, gd: 0 });

  /** @param {{B:object, TUNE:object, S:()=>object, e:()=>object, now:()=>number, random:()=>number, emit:Function, give:(k:string,sec:number)=>number, research:()=>object|null}} io e : le moteur lui-même, une fois créé */
  function createBureau(io) {
    const { B, TUNE, emit } = io, Y = () => io.S().y, W = ['E', 'M', 'G', 'D'], sum = o => Object.values(o).reduce((a, b) => a + b, 0), GOAL = Object.fromEntries(B.goals.map(g => [g.id, g])), BOT = Object.fromEntries(B.bots.map(b => [b.id, b])), RUN = Object.fromEntries(B.runs.map(r => [r.id, r])), X = { mul: 1, spd: 1, cargo: 1, quiz: 1, research: 1 };

    // ---------- carnet de route
    const M = {
      lv: (S, x) => S.lv[x] || 0, up: S => S.up.length, levels: S => sum(S.lv), spec: S => +!!S.spec, dir: S => +!!S.dir, agi: S => +!!S.agi, rs: S => +!!(S.rs || S.rd.length), rd: S => S.rd.length, pres: S => S.pres, fus: S => S.fus, mg: S => S.mg.length, mon: S => S.mon.length,
      law: S => W.reduce((n, k) => n + S.c.law[k].filter(Boolean).length, 0), friends: S => S.c.fr.length, isles: S => Math.max(...Object.values(S.seen)), best: S => Math.max(...W.flatMap(k => (k === 'E' ? Object.values(S.lv) : S[k] ? Object.values(S[k].lv) : [0]))), big: S => W.reduce((n, k) => n + S.c.big[k].filter(p => p !== null && p !== undefined).length, 0), bigDone: S => W.reduce((n, k) => n + S.c.big[k].filter(p => p === -1).length, 0),
      quiz: S => S.y.quiz.best, contracts: S => S.y.cn,
      trade: S => Object.keys(S.c.tr).length, cats: S => S.c.cat.w, talks: S => (S.c.ia.end ? 4 : S.c.ia.s), ship: (S, k) => (S[k] ? (S[k].ph === 'rk' ? S[k].rk : 5) : 0), open: (S, k) => +!!(S[k] && !['rk', 'trip'].includes(S[k].ph)), gr: (S, k) => (S[k] ? S[k].gr : 0),
      stars: S => (S.x.uni ? 12 : Object.values(S.x.st).filter(q => q.a === -1).length), sphere: S => (S.x.uni ? 999 : Math.max(0, ...Object.values(S.x.st).map(q => q.lv))), groups: S => (S.x.uni ? 4 : io.e().stars.LINKS.length && Object.keys(io.e().stars.A.groups).filter(io.e().stars.full).length), hole: S => (S.x.uni ? 5 : S.x.h), uni: S => S.x.uni,
    };
    const value = g => { const [f, x] = g.m.split(':'); return Math.min(g.v, M[f](io.S(), x)); };
    /** Les n prochains objectifs non encaissés : [{...objectif, at, ok}]. */
    const goals = (n = 3) => B.goals.filter(g => !Y().goals.includes(g.id)).slice(0, n).map(g => ({ ...g, at: value(g), ok: value(g) >= g.v }));
    function claim(id) { const g = GOAL[id]; if (!g || Y().goals.includes(id) || !goals(3).some(x => x.id === id && x.ok)) return 0; Y().goals.push(id); const gain = io.give(io.e().here(), g.r * 60); emit('goal', { g, gain }); return gain; }

    // ---------- robots : gagnés en jouant, jamais au hasard ; trois à la fois accompagnent le joueur
    function refresh() { const y = Y(); for (const k in X) X[k] = 1; for (const id of y.team) for (const k in BOT[id].x) X[k] += BOT[id].x[k]; for (const id of y.won) X.mul *= 1 + RUN[id].x; X.mul *= 1 + TUNE.museumBonus * y.mus; }
    const metBot = id => Y().met.includes(id);
    function meet() { for (const b of B.bots) if (!metBot(b.id) && value(b) >= b.v) { const y = Y(); y.met.push(b.id); if (y.team.length < 3) y.team.push(b.id); refresh(); emit('bot', { b }); return; } }
    function team(id) { const y = Y(), i = y.team.indexOf(id); if (!metBot(id)) return false; if (i >= 0) y.team.splice(i, 1); else if (y.team.length >= 3) return false; else y.team.push(id); refresh(); return true; }

    // ---------- styles, défis de départ, tampons du jour, capsule
    const styleOpen = id => { const s = B.styles.find(x => x.id === id); return !!s && Y().goals.length >= s.v; };
    function style(id) { if (!styleOpen(id)) return false; Y().style = id; emit('style', { id }); return true; }
    const runsOpen = () => io.S().pres >= TUNE.runsAfter;
    /** Revend la startup et commence le défi id. */
    function startRun(id) { if (!RUN[id] || Y().run || Y().won.includes(id) || !runsOpen() || io.e().repGain() < 1) return false; io.e().prestige(); Y().run = id; emit('run0', { r: RUN[id] }); return true; }
    function stopRun() { if (!Y().run) return false; Y().run = ''; return true; }
    const is = id => Y().run === id;
    /** Le jour de jeu est tamponné ; un jour manqué ne retire rien. */
    function stamp(d) { const q = Y().day; if (q.d === d) return false; q.d = d; q.n++; emit('stamp', { n: q.n }); return true; }
    const stampReady = () => Math.floor(Y().day.n / 7) > Y().day.got;
    function gift() { if (!stampReady()) return 0; const q = Y().day; q.got++; const gain = io.give(io.e().here(), TUNE.giftMinutes * 60); emit('gift', { n: q.got, gain }); return gain; }
    function bury() { if (Y().cap) return false; Y().cap = io.now(); emit('buried'); return true; }
    const capLeft = () => (Y().cap ? Math.max(0, Y().cap + TUNE.capsuleDays * 864e5 - io.now()) / 1000 : 0);
    function dig() { if (!Y().cap || capLeft() > 0) return 0; Y().cap = 0; Y().caps++; const gain = io.give(io.e().here(), TUNE.giftMinutes * 60); emit('dug', { gain }); return gain; }
    /** Musée : objectifs encaissés, contrats livrés et concours font entrer de nouvelles pièces. */
    const curiosity = () => Y().goals.length + Y().cn + Math.min(10, Y().quiz.n), museumOpen = () => Math.min(B.museum.length, Math.floor(curiosity() / TUNE.museumEvery));
    function visit() { const y = Y(); if (y.mus >= museumOpen()) return null; const m = B.museum[y.mus++]; refresh(); return m; }
    /** Équipe de nuit, choisie une fois pour toutes, modifiable à tout moment. */
    const nightOpen = () => io.S().pres > 0 || io.S().fus > 0;
    function night(id) { if (!nightOpen() || !B.nights.some(n => n.id === id)) return false; Y().night = Y().night === id ? '' : id; return true; }
    const nightX = () => ({ vault: nightOpen() && Y().night === 'coffre' ? 1.5 : 1, work: nightOpen() && Y().night === 'labo' ? 1.25 : 1, crates: nightOpen() && Y().night === 'quai' ? 6 : 0 });
    /** Contremaîtres : un robot achète des niveaux avec une part de la bourse d'un monde. Ouverts par le grade 3 sur Mars. */
    const foreOpen = () => !!io.S().fus || !!(io.S().M && io.S().M.gr >= TUNE.foreGrade);
    function foreman(k) { if (!foreOpen() || !W.includes(k)) return 0; const L = [0, 0.1, 0.3], i = L.indexOf(Y().fore[k] || 0); return (Y().fore[k] = L[(i + 1) % 3]); }
    /** Une fois par seconde. */
    function check() { meet(); const r = RUN[Y().run]; if (r && io.S().total >= r.goal) { Y().won.push(r.id); Y().run = ''; refresh(); emit('runWon', { r }); } }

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

    /** Graine du concours du jour : la même pour tout le monde. */
    const daySeed = d => [...d].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 7) >>> 0;
    /** Note le concours du jour, une seule fois ; m : « 1 » bonne réponse, « 0 » mauvaise. */
    function dayDone(d, m) { const q = Y().dayQuiz; if (q.d === d || !/^[01]{15}$/.test(m)) return 0; q.d = d; q.m = m; return io.give(io.e().here(), Math.max(1, [...m].filter(c => c === '1').length) * TUNE.daySeconds * X.quiz); }
    const memoLeft = () => Math.max(0, TUNE.quizEvery - Math.max(0, io.now() - Y().memo.at) / 1000);
    function memoDone(n) { const q = Y().memo, sc = Math.max(0, Math.min(99, Math.floor(n) || 0)), record = sc > q.best; q.best = Math.max(q.best, sc); let gain = 0; if (sc > 0 && memoLeft() <= 0) { q.at = io.now(); gain = io.give(io.e().here(), sc * TUNE.memoSeconds * X.quiz); } return { gain, record }; }
    /** Moment à photographier, ou null. Si plusieurs sont passés à la fois (ancienne partie), seul le dernier compte. */
    function moment() { const y = Y(), L = B.moments.filter(m => !y.mom.includes(m.id) && value(m) >= m.v); if (!L.length) return null; y.mom.push(...L.map(m => m.id)); return L[L.length - 1]; }
    /** Portrait du joueur : ce qu'il a le plus fait, comparé à une partie ordinaire. */
    const profile = () => B.profiles.reduce((a, q) => (M[q.m.split(':')[0]](io.S()) / q.v > M[a.m.split(':')[0]](io.S()) / a.v ? q : a));

    let tFore = 0;
    function tick(dt) { if ((tFore += dt) >= 5) { tFore = 0; if (foreOpen()) for (const k of W) if (Y().fore[k]) io.e().foreman(k, Y().fore[k]); } if (breakOpen()) Y().br = Math.min(TUNE.breakEvery, Y().br + dt); }
    function load(d) {
      const b = fresh(); if (!d || typeof d !== 'object') return b; const num = v => (typeof v === 'number' && isFinite(v) && v > 0 ? v : 0), ct = o => (o && B.jobs.some(j => j.k === o.k) && B.clients.some(c => c.id === o.c) && B.sizes[o.z] && num(o.g) ? { c: o.c, k: o.k, z: o.z, g: num(o.g), n: num(o.n) } : null);
      b.goals = Array.isArray(d.goals) ? [...new Set(d.goals)].filter(id => GOAL[id]) : []; b.ct = ct(d.ct); b.of = b.ct || !Array.isArray(d.of) ? [] : d.of.map(ct).filter(Boolean).slice(0, 3); if (b.of.length < 3) b.of = []; b.cn = num(d.cn); b.br = num(d.br);
      if (d.quiz && typeof d.quiz === 'object') b.quiz = { best: Math.min(60, num(d.quiz.best)), at: Math.min(io.now(), num(d.quiz.at)), n: num(d.quiz.n) }; b.name = typeof d.name === 'string' ? d.name.slice(0, 20) : ''; b.logo = num(d.logo) % 12;
      const list = (v, ok) => (Array.isArray(v) ? [...new Set(v)].filter(ok) : []); b.met = list(d.met, id => BOT[id]); b.team = list(d.team, id => b.met.includes(id)).slice(0, 3); b.won = list(d.won, id => RUN[id]); b.run = RUN[d.run] ? d.run : ''; b.style = B.styles.some(s => s.id === d.style) ? d.style : ''; b.cap = Math.min(io.now(), num(d.cap)); b.caps = num(d.caps); b.gd = Math.min(99, Math.floor(num(d.gd))); b.mus = Math.min(B.museum.length, Math.floor(num(d.mus))); b.night = B.nights.some(n => n.id === d.night) ? d.night : ''; if (d.fore && typeof d.fore === 'object') for (const k of W) if (d.fore[k] === 0.1 || d.fore[k] === 0.3) b.fore[k] = d.fore[k]; b.mom = list(d.mom, id => B.moments.some(m => m.id === id)); if (d.memo && typeof d.memo === 'object') b.memo = { best: Math.min(99, num(d.memo.best)), at: Math.min(io.now(), num(d.memo.at)) }; if (d.dayQuiz && /^[01]{15}$/.test(d.dayQuiz.m)) b.dayQuiz = { d: String(d.dayQuiz.d || '').slice(0, 10), m: d.dayQuiz.m };
      if (d.day && typeof d.day === 'object') b.day = { d: String(d.day.d || '').slice(0, 10), n: num(d.day.n), got: num(d.day.got) }; return b;
    }
    /** Nom de l'entreprise, choisi par le joueur. */
    function rename(n, logo) { Y().name = String(n || '').replace(/\s+/g, ' ').trim().slice(0, 20); if (logo !== undefined) Y().logo = Math.max(0, Math.floor(+logo || 0)) % 12; }
    return { curiosity, museumOpen, visit, nightOpen, night, nightX, foreOpen, foreman, daySeed, dayDone, memoLeft, memoDone, moment, profile, X, BOT, RUN, refresh, metBot, team, styleOpen, style, runsOpen, startRun, stopRun, is, stamp, stampReady, gift, bury, capLeft, dig, check, B, goals, value, claim, offers, jobText, client, sign, quit, deliver, did, breakReady, breakthrough, quiz, quizLeft, quizDone, rename, tick, load };
  }
  const API = { createBureau, fresh }; if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.Bureau = API;
})(typeof window !== 'undefined' ? window : globalThis);
