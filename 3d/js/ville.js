// PROTOTYPE - NOT FOR PRODUCTION
// Les règles de la vie en ville : lois, commerce entre planètes, grands projets, habitants, fêtes, catastrophes, soucoupe, Iris.
// Calcul pur, sans image. Tout est rangé dans S.c. Rien ici ne retire quoi que ce soit au joueur, même quand il ignore tout.
(function (root) {
  'use strict';
  const W = ['E', 'M', 'G', 'D'], per = f => Object.fromEntries(W.map(k => [k, f(k)]));
  const RUNNING = p => typeof p === 'number' && p >= 0, DONE = -1; // avancement d'un chantier : secondes écoulées, ou -1 quand il est fini

  /** État de départ, rangé dans la sauvegarde sous « c ». */
  const fresh = () => ({ law: per(() => []), lawAt: per(() => []), big: per(() => []), tr: {}, g: per(() => 0), ask: [], fr: [], park: per(() => 0), beau: per(() => 0), fest: { id: '', n: 0, at: 0 }, cat: { n: 0, w: 0 }, calm: 0, ab: 0, def: null, ufo: 0, ia: { s: 0, t: 0, end: '', at: 0 }, log: [] });

  /**
   * @param {{R:object, TUNE:object, S:()=>object, now:()=>number, random:()=>number, emit:Function, rate:Function, earn:Function, cash:Function, pay:Function, open:Function, here:Function, addFx:Function, today:()=>string, night:()=>boolean, isles:(k:string)=>number}} io
   */
  function createVille(io) {
    const { R, TUNE, emit } = io, C = () => io.S().c, LAW = Object.fromEntries(R.laws.map(l => [l.id, l])), WISH = Object.fromEntries(R.wishes.map(w => [w.id, w]));
    const X = per(() => ({ mul: 1, spd: 1, cargo: 1, build: 1 })); let cat = null, nextCat = TUNE.catEvery, nextSay = 60, fxT = 0;
    const sec = (k, s) => Math.max(k === 'E' ? 20 : 1, io.rate(k, false)) * s, give = (k, s) => { const g = sec(k, s); io.earn(k, g); return g; };
    const note = (ty, x) => { const L = C().log; L.push({ t: io.now(), ty, x: x || '' }); if (L.length > 12) L.shift(); };

    /** Recalcule les bonus de la ville. Sans loi, route, projet ni fin, tout vaut 1. */
    function refresh() {
      const c = C(), night = io.night(); for (const k of W) {
        const s = { mul: 0, spd: 0, cargo: 0, build: 0 }; for (const id of c.law[k]) { const l = LAW[id]; if (!l) continue; for (const q in l.x) if (q === 'night') s.mul += night ? l.x[q] : 0; else s[q] += l.x[q]; }
        const roads = Object.keys(c.tr).reduce((n, p) => n + (p.includes(k) ? c.tr[p].lv : 0), 0), built = c.big[k].filter(p => p === DONE).length;
        X[k].mul = Math.max(0.5, 1 + s.mul) * (1 + TUNE.tradeBonus * roads) * (1 + TUNE.bigBonus * built) * (c.ia.end === 'ally' ? TUNE.allyX : 1);
        X[k].spd = Math.max(0.5, 1 + s.spd) * (c.ia.end === 'free' ? TUNE.freeX : 1); X[k].cargo = Math.max(0.2, 1 + s.cargo); X[k].build = Math.max(0.2, 1 + s.build);
      }
    }

    // ---------- lois
    const lawsOpen = () => io.S().gardes >= TUNE.lawTasks || io.S().dir, lawOf = (k, i) => C().law[k][i] || '';
    /** Secondes avant de pouvoir revoter sur cette île. */
    const lawWait = (k, i) => (lawOf(k, i) ? Math.max(0, TUNE.lawEvery - (io.now() - (C().lawAt[k][i] || 0)) / 1000) : 0);
    function vote(k, i, id) {
      const l = LAW[id], c = C(); if (!l || !l.on.includes(k) || !lawsOpen() || i < 0 || i >= io.isles(k) || lawOf(k, i) === id || lawWait(k, i) > 0) return false;
      for (let j = 0; j < i; j++) { c.law[k][j] = c.law[k][j] || ''; c.lawAt[k][j] = c.lawAt[k][j] || 0; } c.law[k][i] = id; c.lawAt[k][i] = io.now(); refresh(); note('law', l.n); emit('law', { k, i, law: l }); return true;
    }

    // ---------- commerce : une route relie deux mondes ouverts
    /** Toutes les routes possibles : ['EM', 'EG', ...]. */
    const pairs = () => { const o = W.filter(k => io.open(k)); return o.flatMap((a, i) => o.slice(i + 1).map(b => a + b)); };
    const tradeCost = p => sec(p[0], TUNE.tradeCost) * ((C().tr[p] ? C().tr[p].lv : 0) + 1), hold = p => TUNE.tradeHold + (C().tr[p] ? C().tr[p].lv : 0);
    function trade(p) {
      const c = C(), r = c.tr[p]; if (!pairs().includes(p) || (r && r.lv >= TUNE.tradeMax)) return false; const cost = tradeCost(p); if (io.cash(p[0]) < cost) return false;
      io.pay(p[0], cost); c.tr[p] = { lv: r ? r.lv + 1 : 1, a: r ? r.a : TUNE.tradeEvery }; refresh(); note('trade', p); emit('trade', { p, lv: c.tr[p].lv }); return true;
    }
    /** Caisses arrivées sur cette route, de chacune des deux marchandises. */
    const landed = p => { const r = C().tr[p]; return r ? Math.min(hold(p), Math.floor(r.a / TUNE.tradeEvery)) : 0; };
    function unload(p) { const n = landed(p), c = C(); if (!n) return 0; c.tr[p].a = c.tr[p].a >= hold(p) * TUNE.tradeEvery ? 0 : c.tr[p].a - n * TUNE.tradeEvery; for (const k of p) c.g[k] += n; emit('unload', { p, n }); return n; }
    /** Vend une caisse du monde good sur le monde affiché, qui n'en produit pas. */
    function sell(good) { const k = io.here(), c = C(); if (good === k || !(c.g[good] > 0)) return 0; c.g[good]--; const g = give(k, TUNE.crateSell); emit('sold', { good, k, gain: g }); return g; }

    // ---------- grands projets : un par île, un seul à la fois par monde
    const bigKind = (k, i) => R.bigOf[k][i % R.bigOf[k].length], bigName = (k, i) => R.bigs[bigKind(k, i)].n[k], bigCost = k => sec(k, TUNE.bigCost), bigTime = () => TUNE.bigHours * 3600;
    const bigOpen = () => !!io.S().dir, bigNow = k => C().big[k].findIndex(RUNNING), bigDone = (k, i) => C().big[k][i] === DONE;
    /** Avancement de 0 à 1 du projet de l'île i ; -1 s'il n'est pas commencé. */
    const bigPart = (k, i) => { const p = C().big[k][i]; return p === DONE ? 1 : RUNNING(p) ? Math.min(1, p / bigTime()) : -1; };
    function bigStart(k, i) {
      const c = C(); if (!bigOpen() || !io.open(k) || i < 0 || i >= io.isles(k) || bigNow(k) >= 0 || bigPart(k, i) >= 0 || io.cash(k) < bigCost(k)) return false;
      io.pay(k, bigCost(k)); for (let j = 0; j < i; j++) if (c.big[k][j] === undefined) c.big[k][j] = null; c.big[k][i] = 0; emit('bigStart', { k, i, n: bigName(k, i) }); return true;
    }
    function bigAdd(k, s, quiet) { const i = bigNow(k); if (i < 0) return -1; const c = C(); c.big[k][i] += s; if (c.big[k][i] < bigTime()) return -1; c.big[k][i] = DONE; refresh(); note('big', bigName(k, i)); if (!quiet) emit('bigDone', { k, i, n: bigName(k, i) }); return i; }
    /** Livre au chantier du monde k une caisse venue d'un autre monde : il gagne une heure. */
    function supply(k, good) { const c = C(); if (good === k || !(c.g[good] > 0) || bigNow(k) < 0) return false; c.g[good]--; emit('supply', { k, good }); bigAdd(k, TUNE.crateHours * 3600); return true; }

    // ---------- habitants : le même numéro donne toujours la même personne
    const pickOf = (L, id, salt) => { const n = Math.sin(id * 78.233 + salt * 37.719) * 43758.5453; return L[Math.floor((n - Math.floor(n)) * L.length)]; };
    function resident(id) {
      const [f, sex] = pickOf(R.first, id, 1), g = s => { const [a, b] = s.split('|'); return sex === 'f' && b ? b : a; }, k = W[id % 4], m = pickOf(R.moods, id, 4), fr = C().fr.find(x => x.id === id);
      const W1 = R.wishes.filter(w => !w.isles || io.isles(k) >= w.isles); return { id, k, first: f, name: f + ' ' + pickOf(R.last, id, 2), job: g(pickOf(R.jobs[k], id, 3)), mood: g(m[0]), face: m[1], col: m[2], wish: pickOf(W1, id, 5), friend: fr || null };
    }
    /** Numéro du passant j du monde k : on recroise d'abord ceux que l'on a aidés, les autres changent chaque jour. */
    function passer(k, j) { const mine = C().fr.filter(f => W[f.id % 4] === k); if (j < Math.min(mine.length, 5)) return mine[mine.length - 1 - j].id; const d = io.today(); let h = 17; for (const x of d) h = (h * 31 + x.charCodeAt(0)) % 9973; return ((h * 7 + j * 131) % 24000) * 4 + W.indexOf(k); }
    const asked = id => C().ask.find(a => a.id === id) || null, need = a => WISH[a.w].g, wish = a => WISH[a.w], parkCost = k => sec(k, TUNE.parkCost);
    /** Accepte la demande d'un habitant (trois à la fois au plus). */
    function accept(id) { const c = C(), r = resident(id); if (asked(id) || r.friend || c.ask.length >= TUNE.askMax) return false; c.ask.push({ id, w: r.wish.id, n: 0 }); emit('ask', { r }); return true; }
    function forget(id) { const c = C(); c.ask = c.ask.filter(a => a.id !== id); }
    /** Offre le parc demandé : il se paie, et il reste dans la ville. */
    function park(id) { const a = asked(id); if (!a || a.w !== 'parc') return false; const k = W[id % 4], cost = parkCost(k); if (io.cash(k) < cost) return false; io.pay(k, cost); C().park[k]++; a.n = 1; emit('park', { k }); thank(); return true; }
    /** Compte ce que fait le joueur pour les demandes en cours : level, cargo, up, photo, ride, event, run. */
    function did(what, n = 1) { let hit = false; for (const a of C().ask) if (WISH[a.w].need === what && a.n < need(a)) { a.n = Math.min(need(a), a.n + n); hit = true; } if (hit) thank(); }
    function thank() {
      const c = C(); for (const a of c.ask.filter(q => q.n >= need(q))) { c.ask = c.ask.filter(q => q !== a); const r = resident(a.id), g = give(r.k, TUNE.askSeconds); c.fr.push({ id: a.id, m: 0, t: io.now() }); if (c.fr.length > TUNE.friendMax) c.fr.shift(); note('friend', r.name); emit('thanks', { r, w: WISH[a.w], gain: g }); }
    }
    /** Salue quelqu'un que l'on a déjà aidé ; il offre un petit quelque chose de temps en temps. */
    function greet(id) { const f = C().fr.find(x => x.id === id); if (!f) return null; const k = W[id % 4], ready = io.now() - f.t >= TUNE.friendEvery * 1000, line = R.again[f.m % R.again.length]; if (!ready) return { line, gain: 0 }; f.m++; f.t = io.now(); return { line, gain: give(k, TUNE.friendSeconds) }; }

    // ---------- fêtes du calendrier
    const seasonOf = d => { const m = +d.slice(5, 7); return m === 12 || m < 3 ? 'hiver' : m < 6 ? 'printemps' : m < 9 ? 'ete' : 'automne'; }, season = () => seasonOf(io.today());
    /** Fête du jour, ou null : {id, n, tok, col, mon, d, key}. */
    const fest = () => { const d = io.today(), md = d.slice(5), f = R.fests.find(x => md >= x.from && md <= x.to); return f ? { ...f, key: d.slice(0, 4) + f.id } : null; };
    const festCount = () => { const f = fest(); return f && C().fest.id === f.key ? C().fest.n : 0; }, tokenReady = () => !!fest() && io.now() - C().fest.at >= TUNE.festEvery * 1000;
    /** Ramasse un objet caché dans la ville. Au bout de quelques-uns, le monument de la fête est gagné. */
    function token() {
      const f = fest(), c = C(); if (!f || !tokenReady()) return 0; if (c.fest.id !== f.key) c.fest = { id: f.key, n: 0, at: 0 }; c.fest.n++; c.fest.at = io.now(); const g = give(io.here(), TUNE.festSeconds); emit('token', { f, n: c.fest.n, gain: g });
      const S = io.S(); if (c.fest.n >= TUNE.festGoal && !S.mon.includes(f.mon)) { S.mon.push(f.mon); note('fest', f.n); emit('monument', { list: [io.monument(f.mon)] }); } return g;
    }

    // ---------- catastrophes : on défend si l'on veut, on ne perd jamais rien
    function disaster(id) {
      const k = io.here(), L = R.cats.filter(x => x.on.includes(k) && (!x.agi || io.S().agi)), d = L.find(x => x.id === id) || L[Math.floor(io.random() * L.length)]; cat = { d, k, hp: d.hp, max: d.hp, left: TUNE.catSeconds, T: TUNE.catSeconds }; emit('cat', { cat }); return cat;
    }
    /** Un tir. Avec la soucoupe capturée, il compte double. */
    function hit() { if (!cat) return false; cat.hp -= C().ufo === 3 ? 2 : 1; emit('hit', { cat }); if (cat.hp <= 0) endCat(true); return true; }
    function endCat(won) {
      const q = cat, c = C(); cat = null; nextCat = TUNE.catEvery * (0.8 + io.random() * 0.5); c.cat.n++; if (won) { c.cat.w++; note('cat', q.d.n); } c.beau[q.k] = Math.min(TUNE.beauMax, c.beau[q.k] + 1);
      io.addFx('cat', won ? 'Ville sauvée' : 'Reconstruction', 'mul', won ? TUNE.catWin : TUNE.catOut, won ? TUNE.catWinSeconds : TUNE.catOutSeconds, q.d.col); emit('catEnd', { cat: q, won });
    }

    // ---------- la soucoupe : 0 rien, 1 piège en construction, 2 piège prêt, 3 soucoupe capturée
    /** Un enlèvement vient d'avoir lieu. */
    function abducted() { const c = C(); c.ab++; if (c.ab === TUNE.trapAfter && !c.ufo) emit('enough', { n: c.ab }); }
    const trapOpen = () => C().ab >= TUNE.trapAfter && C().ufo === 0, trapCost = () => sec('E', TUNE.trapCost), trapPart = () => (C().ufo === 1 ? Math.min(1, C().def / (TUNE.trapMinutes * 60)) : C().ufo > 1 ? 1 : 0);
    function trap() { const c = C(); if (!trapOpen() || io.cash('E') < trapCost()) return false; io.pay('E', trapCost()); c.ufo = 1; c.def = 0; emit('trap'); return true; }
    function trapAdd(s) { const c = C(); if (c.ufo !== 1) return; c.def += s; if (c.def >= TUNE.trapMinutes * 60) { c.ufo = 2; emit('trapReady'); } }
    function capture() { const c = C(); if (c.ufo !== 2) return false; c.ufo = 3; note('ufo'); emit('captured'); return true; }

    // ---------- Iris : quatre conversations, puis un marché
    const facts = () => { const S = io.S(), c = C(), d = Math.max(1, Math.round((io.now() - S.t0) / 864e5)); return { tasks: Math.floor(S.gardes).toLocaleString('fr-FR'), isles: Math.max(...W.map(k => S.seen[k])), friends: c.fr.length, pres: S.pres, ufo: c.ufo === 3, trust: c.ia.t, days: d, years: `${d} jour${d > 1 ? 's' : ''}` }; };
    const awake = () => !!io.S().sing, talkReady = () => awake() && !C().ia.end && C().ia.at >= (C().ia.s ? TUNE.iaEvery : TUNE.iaFirst);
    /** Conversation qui attend : {lines, answers, deal}, ou null. */
    function talk() { if (!awake() || C().ia.end) return null; const s = C().ia.s, q = s < R.talks.length ? R.talks[s] : R.deal; return { lines: q.t(facts()), answers: q.a.map(a => a[q === R.deal ? 1 : 0]), deal: q === R.deal }; }
    /** Répond ; renvoie la réplique d'Iris, ou la fin choisie. */
    function answer(i) {
      const c = C(), s = c.ia.s; if (!talkReady()) return null; if (s < R.talks.length) { const a = R.talks[s].a[i]; if (!a) return null; c.ia.s++; c.ia.t += a[1]; c.ia.at = 0; return { line: a[2] }; }
      const a = R.deal.a[i]; if (!a) return null; c.ia.end = a[0]; refresh(); note('end', R.ends[a[0]].n); emit('ending', { id: a[0] }); return { end: a[0] };
    }
    const ending = id => { const e = R.ends[id || C().ia.end]; return e ? { ...e, lines: e.t(facts()) } : null; };
    let turn = 0;
    /** Une remarque d'Iris sur ce qui vient de se passer ; x complète la phrase. Vide si elle ne dit rien. */
    function remark(about, x) {
      const c = C(); if (!awake() || !c.ia.s) return ''; const gone = c.ia.end === 'free', L = gone ? (about === 'idle' ? R.says.free : null) : about === 'idle' && c.ia.end === 'ally' && turn % 2 ? R.says.ally : R.says[about]; if (!L) return ''; return L[turn++ % L.length].replace('{x}', x || '');
    }

    // ---------- temps qui passe
    /** Avance la vie en ville. Les chantiers et les routes avancent aussi pendant l'absence, voir away(). */
    function tick(dt) {
      const c = C(); if ((fxT += dt) >= 1) { fxT = 0; refresh(); } for (const p in c.tr) c.tr[p].a = Math.min(hold(p) * TUNE.tradeEvery, c.tr[p].a + dt); for (const k of W) if (bigNow(k) >= 0) bigAdd(k, dt * X[k].build); trapAdd(dt);
      if (awake() && !c.ia.end) c.ia.at += dt; if (awake() && (nextSay -= dt) <= 0) { nextSay = TUNE.iaSay * (0.7 + io.random() * 0.6); const t = remark('idle'); if (t) emit('iris', { t }); }
      if (cat) { cat.left -= dt; if (cat.left <= 0) endCat(false); } else if (!c.calm && io.S().gardes >= TUNE.catTasks && (nextCat -= dt) <= 0 && !io.busy()) disaster();
    }
    /** Rattrape une absence ; renvoie les projets finis et les caisses arrivées. */
    function away(s) { const c = C(), out = { big: [], crates: 0 }; for (const p in c.tr) { const n = landed(p); c.tr[p].a = Math.min(hold(p) * TUNE.tradeEvery, c.tr[p].a + s); out.crates += landed(p) - n; } for (const k of W) { const i = bigAdd(k, s * X[k].build, true); if (i >= 0) out.big.push({ k, i, n: bigName(k, i) }); } trapAdd(s); if (awake() && !c.ia.end) c.ia.at += s; return out; }

    /** Relit la partie « c » d'une sauvegarde ; tout ce qui est illisible revient à zéro. */
    function load(d) {
      const b = fresh(), num = (v, a = 0, z = 1e15) => (typeof v === 'number' && isFinite(v) ? Math.min(z, Math.max(a, v)) : a), arr = v => (Array.isArray(v) ? v : []), o = d && typeof d === 'object' ? d : {}, sub = q => (o[q] && typeof o[q] === 'object' ? o[q] : {});
      for (const k of W) {
        b.law[k] = arr(sub('law')[k]).slice(0, 99).map(id => (LAW[id] && LAW[id].on.includes(k) ? id : '')); b.lawAt[k] = b.law[k].map((_, i) => Math.min(io.now(), num(arr(sub('lawAt')[k])[i])));
        let one = false; b.big[k] = arr(sub('big')[k]).slice(0, 99).map(p => { if (p === DONE) return DONE; if (!RUNNING(p) || one) return null; one = true; return num(p); }); b.g[k] = Math.floor(num(sub('g')[k])); b.park[k] = Math.floor(num(sub('park')[k])); b.beau[k] = Math.floor(num(sub('beau')[k], 0, TUNE.beauMax));
      }
      for (const p of ['EM', 'EG', 'ED', 'MG', 'MD', 'GD']) { const r = sub('tr')[p]; if (r && num(r.lv) >= 1) b.tr[p] = { lv: Math.min(TUNE.tradeMax, Math.floor(r.lv)), a: num(r.a) }; }
      const idOk = x => x && Number.isInteger(x.id) && x.id >= 0; b.ask = arr(o.ask).filter(a => idOk(a) && WISH[a.w]).slice(0, TUNE.askMax).map(a => ({ id: a.id, w: a.w, n: num(a.n, 0, WISH[a.w].g - 1) })); b.fr = arr(o.fr).filter(idOk).slice(-TUNE.friendMax).map(f => ({ id: f.id, m: Math.floor(num(f.m)), t: Math.min(io.now(), num(f.t)) }));
      b.fest = { id: String(sub('fest').id || ''), n: Math.floor(num(sub('fest').n)), at: Math.min(io.now(), num(sub('fest').at)) }; b.cat = { n: num(sub('cat').n), w: num(sub('cat').w) }; b.calm = o.calm ? 1 : 0; b.ab = Math.floor(num(o.ab)); b.ufo = Math.floor(num(o.ufo, 0, 3)); b.def = b.ufo ? num(o.def) : null;
      b.ia = { s: Math.floor(num(sub('ia').s, 0, R.talks.length)), t: num(sub('ia').t), end: R.ends[sub('ia').end] ? o.ia.end : '', at: num(sub('ia').at) }; b.log = arr(o.log).filter(x => x && typeof x.ty === 'string').slice(-12).map(x => ({ t: num(x.t), ty: x.ty, x: String(x.x || '').slice(0, 60) })); return b;
    }
    const clear = () => { cat = null; nextCat = TUNE.catEvery; refresh(); };
    return { X, refresh, tick, away, load, clear, note, lawsOpen, lawOf, lawWait, vote, LAW, pairs, tradeCost, trade, landed, hold, unload, sell, bigKind, bigName, bigCost, bigTime, bigOpen, bigNow, bigDone, bigPart, bigStart, supply, resident, passer, asked, wish, need, accept, forget, park, parkCost, did, greet, season, fest, festCount, tokenReady, token, disaster, hit, get cat() { return cat; }, abducted, trapOpen, trapCost, trapPart, trap, capture, awake, talkReady, talk, answer, ending, remark, facts };
  }
  const API = { createVille, fresh }; if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.Ville = API;
})(typeof window !== 'undefined' ? window : globalThis);
