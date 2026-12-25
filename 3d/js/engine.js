// PROTOTYPE - NOT FOR PRODUCTION
// Idle IA 3D : le moteur. Aucune image, aucun son, aucun accès à la page : il calcule et émet des évènements.
// Un seul code pour les quatre mondes : E (Terre), M (Mars), G (Ganymède), D (station SSA / Dyson).
// L'état garde la forme des sauvegardes d'Idle IA, ce qui permet de les relire directement.
(function (root) {
  'use strict';

  const PLANETS = ['M', 'G', 'D'];
  const PHASE = { M: 'mars', G: 'gan', D: 'ssa' };
  const FROM = { M: 'E', G: 'M', D: 'M' };            // monde qui finance le voyage
  const NEXT_PLANETS = { E: ['G', 'D'], M: ['G', 'D'], G: ['D'], D: [] };
  const LOC_KEY = { earth: 'E', mars: 'M', gan: 'G', ssa: 'D' };

  /**
   * Crée une partie.
   * @param {object} DATA contenu de data.js
   * @param {{now?:()=>number, random?:()=>number, emit?:(type:string, data?:object)=>void, tune?:object}} io horloge, hasard, sortie des évènements, réglages (config.js)
   */
  function createEngine(DATA, io = {}) {
    const now = io.now || Date.now, random = io.random || Math.random, emitOut = io.emit || (() => {}), TUNE = io.tune || root.tune;
    let hush = false; const emit = (type, d) => { if (!hush) emitOut(type, d); }; // hush : achats des contremaîtres, sans bruit
    const LINE = {}, UP = {}, BYLINE = {};
    for (const k of ['E', ...PLANETS]) {
      const W = world(k);
      for (const l of W.lines) LINE[l.id] = Object.assign(l, { w: k });
      for (const u of W.ups) {
        UP[u.id] = Object.assign(u, { w: k });
        if (u.kind === 'mul' || u.kind === 'spd') (BYLINE[k + u.line] = BYLINE[k + u.line] || []).push(u);
      }
    }
    function world(k) { return k === 'E' ? DATA.earth : DATA[k]; }
    const VILLE = root.Ville || require('./ville.js'), city = VILLE.createVille({ R: root.RECITS || require('./recits.js'), TUNE, now, random, emit, S: () => S, rate: (k, a) => rate(k, a), earn: (k, g) => earn(k, g), cash: k => cash(k), pay: (k, c) => pay(k, c), open: k => open(k), here: () => here(), addFx: (...a) => addFx(...a), today: () => (io.today && io.today()) || dateKey(), night: io.night || (() => false), busy: io.busy || (() => false), isles: k => S.seen[k], monument: id => DATA.monuments.find(m => m.id === id) });

    const GAL = root.Galaxie || require('./galaxie.js'), stars = GAL.createGalaxie({ A: root.ASTRES || require('./astres.js'), TUNE, emit, S: () => S, mono: () => 1 + TUNE.monumentBonus * S.mon.length, more: () => far.X.star });
    const LOIN = root.Ailleurs || require('./ailleurs.js'), far = LOIN.createAilleurs({ T: root.TROUVAILLES || require('./trouvailles.js'), TUNE, emit, S: () => S, e: () => API });
    const BUR = root.Bureau || require('./bureau.js'), desk = BUR.createBureau({ B: root.CARNET || require('./carnet.js'), TUNE, S: () => S, e: () => API, now, random, emit, give: (k, sec) => { const g = Math.max(k === 'E' ? 20 : 1, rate(k, false)) * sec; earn(k, g); return g; }, research: () => (S.rs ? DATA.research.find(r => r.id === S.rs.id) : null) });
    const did = (w, n) => { if (hush) return; city.did(w, n); desk.did(w, n); };
    let S = fresh(), FX = [], pend = null, nextEv = 40, nextCity = TUNE.cityEvery * 0.4, tapR = 0, boostM = 1;

    function fresh() {
      const t = now();
      return { v: 1, money: 0, total: 0, life: 0, rep: 0, pres: 0,
        lv: Object.fromEntries(DATA.earth.lines.map((l, i) => [l.id, i ? 0 : 1])),
        p: {}, run: {}, up: [], spec: null, dir: false, agi: false, gardes: 0, t0: t, last: t, qty: '1', spent: 0, pu: [],
        ach: [], r0: t, sing: 0, day: null, best: 0, dbl: '', mg: [], rd: [], rs: null, parts: 0, fus: 0,
        hist: [], runs: [], M: null, G: null, D: null,
        mon: [], seen: { E: 1, M: 1, G: 1, D: 1 }, names: { E: [], M: [], G: [], D: [] }, cg: 0, photos: 0, c: VILLE.fresh(), x: GAL.fresh(), y: BUR.fresh(), far: LOIN.fresh() }; // monuments, îles déjà inaugurées, noms donnés, dernière cargaison
    }
    const freshPlanet = (k, base) => ({ ph: 'rk', base, rk: 0, ra: null, tp: 0,
      lv: Object.fromEntries(DATA[k].lines.map(l => [l.id, 0])), p: {}, run: {}, up: [], mc: 0, tot: 0, life: 0,
      gr: 0, pj: null, ms: null, done: false, pp: 0, sp: 0, np: 0, pu: [], ...(k === 'M' ? { loc: 'earth' } : {}) });

    // ---------- accès communs aux quatre mondes
    /** État du monde k (la Terre est à la racine de la sauvegarde). */
    const st = k => (k === 'E' ? S : S[k]);
    const cash = k => (k === 'E' ? S.money : S[k] ? S[k].mc : 0);
    const pay = (k, c) => { if (k === 'E') S.money -= c; else S[k].mc -= c; };
    function earn(k, g) {
      if (k === 'E') { S.money += g; S.total += g; S.life += g; }
      else { const P = S[k]; P.mc += g; P.tot += g; P.life += g; }
    }
    const open = k => k === 'E' || !!(S[k] && S[k].ph === PHASE[k]);
    /** Monde affiché. */
    const here = () => { const k = LOC_KEY[S.M && S.M.ph === 'mars' ? S.M.loc : 'earth'] || 'E'; return open(k) ? k : 'E'; };
    const setCache = {};
    function owned(k) {
      const a = st(k).up, c = setCache[k];
      if (c && c.a === a && c.n === a.length) return c.s;
      return (setCache[k] = { a, n: a.length, s: new Set(a) }).s;
    }
    const has = id => { const u = UP[id]; return !!u && !!st(u.w) && owned(u.w).has(id); };
    const level = l => st(l.w).lv[l.id] || 0;
    const staff = lv => 1 + DATA.milestones.filter(m => lv >= m).length;
    const speedX = lv => 2 ** DATA.speedMilestones.filter(m => lv >= m).length;
    const researched = id => S.rd.includes(id);
    function researchX(kind) {
      let m = kind === 'vault' ? 0 : 1;
      for (const r of DATA.research) if (r.kind === kind && researched(r.id)) m = kind === 'vault' ? m + r.x : m * r.x;
      return m;
    }
    const spec = () => DATA.earth.specs[S.spec] || null;
    const perk = k => S.spec === k && S.lv.spc > 0;
    /** Fiche d'une activité ; l'équipe spécialisée prend les valeurs de la spécialité choisie. */
    function line(id) {
      const l = LINE[id];
      if (id !== 'spc') return l;
      const s = spec();
      return s ? { ...l, n: s.n, pl: s.pl, u: s.pl, r: s.r, t: s.t, col: s.col, ic: s.ic } : l;
    }
    function avail(l) {
      if (l.w !== 'E') return !!S[l.w] && world(l.w).lines.indexOf(LINE[l.id]) <= S[l.w].gr;
      return l.id === 'spc' ? !!S.spec : l.g === 't1' || S.dir;
    }
    /** Pourquoi une activité disponible ne peut pas être achetée : null, 'mars' ou 'research'. */
    function lock(l) {
      if (l.w !== 'E') return null;
      const g = DATA.earth.embargo[l.id];
      if (g && S.agi && (!S.M || S.M.gr < g)) return 'mars';
      return l.id === 'asi' && !researched('r8') ? 'research' : null;
    }

    // ---------- multiplicateurs
    const achOf = id => (id.startsWith('mx') ? 'M' : id.startsWith('gx') ? 'G' : id.startsWith('dx') ? 'D' : 'E');
    const achCount = k => S.ach.reduce((n, a) => n + (achOf(a) === k ? 1 : 0), 0);
    const repFree = () => Math.max(0, S.rep - (S.spent || 0));
    const hasClub = id => S.pu.includes(id);
    const ppFree = k => (S[k] ? Math.max(0, S[k].pp - S[k].sp) : 0);
    const hasPerk = (k, id) => !!S[k] && S[k].pu.includes(id);
    const perkX = (k, kind) => DATA[k].perks.reduce((m, u) => (u.kind === kind && hasPerk(k, u.id) ? m * u.x : m), 1);
    const gradesX = k => NEXT_PLANETS[k].reduce((m, p) => m * (S[p] ? 2 ** S[p].gr : 1), 1);
    /** Effet des autres mondes sur les gains terrestres (embargo compris). */
    const earthX = () => stars.homeX() * (S.M ? (S.agi && !S.M.done ? TUNE.embargo : 1) * 2 ** S.M.gr : 1) * gradesX('E');
    const fxX = kind => FX.reduce((m, f) => (f.k === kind ? m * f.x : m), 1);

    function gainX(l) {
      const k = l.w; let m;
      if (k === 'E') {
        m = earthX() * (1 + TUNE.repBonus * repFree()) * (1 + TUNE.achBonus * achCount('E')) * (1 + S.parts) * researchX('mul');
        if (S.mg.includes(l.id)) m *= TUNE.managerX;
        for (const u of DATA.club) if (u.kind === 'mul' && hasClub(u.id)) m *= u.x;
        for (const u of BYLINE.Eall) if (owned('E').has(u.id)) m *= u.x;
        if (l.id === 'frt' && perk('res')) m *= 3;
        if (l.id === 'agt' && perk('mle')) m *= 3;
      } else {
        m = TUNE.gradeX ** S[k].gr * gradesX(k) * stars.homeX() * (1 + TUNE.ppBonus * ppFree(k)) * perkX(k, 'mul') * (1 + TUNE.achBonus * achCount(k));
      }
      for (const u of BYLINE[k + l.id]) if (u.kind === 'mul' && owned(k).has(u.id)) m *= u.x;
      return m * (1 + TUNE.monumentBonus * S.mon.length) * city.X[k].mul * desk.X.mul * far.X.mul * (k === 'E' && desk.is('dix') ? 0.1 : 1) * fxX('mul');
    }
    function speed(l) {
      const k = l.w; let m = boostM * speedX(level(l));
      if (k === 'E') {
        m *= (1 + Math.min(TUNE.repSpeedMax, TUNE.repSpeed * repFree())) * (1 + 0.1 * S.parts) * researchX('spd');
        for (const u of DATA.club) if (u.kind === 'spd' && hasClub(u.id)) m *= u.x;
        if (perk('ops')) m *= 1.25;
      } else m *= perkX(k, 'spd');
      for (const u of BYLINE[k + l.id]) if (u.kind === 'spd' && owned(k).has(u.id)) m *= u.x;
      return m * city.X[k].spd * desk.X.spd * (k === 'E' && desk.is('lent') ? 0.5 : 1) * fxX('spd');
    }
    const autoBought = l => has((l.w === 'E' ? '' : l.w) + l.id + '-a');
    const auto = l => (autoBought(l) && !(l.w === 'E' && desk.is('main'))) || FX.some(f => f.k === 'auto');
    /** Gain d'une tâche, et sa durée en secondes. */
    const gain = l => l.r * level(l) * staff(level(l)) * gainX(l);
    const duration = l => l.t / speed(l);
    /** Revenu par seconde du monde k ; autoOnly ne compte que les activités automatisées. */
    function rate(k, autoOnly) {
      if (!open(k)) return 0;
      let s = 0;
      for (const l0 of world(k).lines) { const l = line(l0.id); if (level(l) && avail(l) && (!autoOnly || autoBought(l))) s += gain(l) / duration(l); }
      return s;
    }

    // ---------- achats
    function quantity(l) {
      const lv = level(l);
      if (S.qty === 'max') return Math.max(1, Math.floor(Math.log(1 + cash(l.w) * (l.k - 1) / (l.c * l.k ** lv * (l.w === 'E' && desk.is('cher') ? 3 : 1))) / Math.log(l.k)));
      if (S.qty === 'next') return lv ? (DATA.milestones.find(m => m > lv) || Math.ceil((lv + 1) / 100) * 100) - lv : 1;
      return +S.qty;
    }
    const cost = (l, n) => (l.w === 'E' && desk.is('cher') ? 3 : 1) * l.c * l.k ** level(l) * (l.k ** n - 1) / (l.k - 1);
    /** Achète des niveaux ; renvoie vrai si l'achat est fait. */
    function buy(id) {
      const l = line(id); if (!l || !st(l.w) || !avail(l)) return false; if (l.w === 'E' && desk.is('petit') && !level(l) && DATA.earth.lines.filter(q => S.lv[q.id] > 0).length >= 5) { emit('refused', { why: 'petit' }); return false; }
      const why = lock(l); if (why) { emit('locked', { line: l, why, grade: DATA.earth.embargo[id] }); return false; }
      const n = quantity(l), c = cost(l, n); if (cash(l.w) < c) return false;
      const was = level(l); pay(l.w, c); st(l.w).lv[id] = was + n;
      if (l.w === 'E') dayInc('l', n); did('level', n);
      const lv = was + n, tier = staff(lv) > staff(was), fast = speedX(lv) > speedX(was);
      if (tier || !was) st(l.w).ms = id;
      emit('bought', { line: l, was, lv, first: !was, tier, fast, staff: staff(lv), speed: speedX(lv) });
      if (id === 'ds' && lv >= TUNE.specLevel && was < TUNE.specLevel && !S.spec) emit('chooseSpec');
      return true;
    }
    /** Lance une tâche à la main. */
    function run(id) {
      const l = line(id); if (!l || !st(l.w) || !avail(l) || !level(l)) return false;
      const P = st(l.w); if (P.run[id]) return false;
      P.run[id] = true; P.p[id] = P.p[id] || 0; emit('run', { line: l }); did('run'); return true;
    }
    function upVisible(u) {
      if (u.w !== 'E') return avail(LINE[u.line]);
      return u.line === 'all' || (avail(LINE[u.line]) && !lock(LINE[u.line]));
    }
    const upgradesOpen = k => (k === 'E' && desk.is('sobre') ? [] : world(k).ups.filter(u => !owned(k).has(u.id) && upVisible(u))).sort((a, b) => a.cost - b.cost);
    function takeUpgrade(u) { pay(u.w, u.cost); st(u.w).up.push(u.id); if (u.kind === 'auto') st(u.w).run[u.line] = true; }
    function upgrade(id) {
      const u = UP[id]; if (!u || !st(u.w) || has(id) || (u.w === 'E' && desk.is('sobre')) || !upVisible(u) || cash(u.w) < u.cost) return false;
      takeUpgrade(u); if (u.w === 'E') dayInc('u'); emit('upgraded', { up: u }); did('up'); return true;
    }
    const canBuyAll = k => (k === 'E' ? hasClub('p-all') : hasPerk(k, k.toLowerCase() + 'k-all'));
    function buyAll(k) {
      if (!canBuyAll(k)) return 0; let n = 0;
      for (const u of upgradesOpen(k)) if (cash(k) >= u.cost) { takeUpgrade(u); n++; }
      if (n && k === 'E') dayInc('u', n);
      emit('boughtAll', { n }); if (n) did('up', n); return n;
    }
    function chooseSpec(id) { if (S.spec || S.lv.ds < TUNE.specLevel || !DATA.earth.specs[id]) return false; S.spec = id; emit('spec', { id }); return true; }
    const canSeriesA = () => !S.dir && S.lv.spc > 0 && S.money >= TUNE.seriesA;
    function seriesA() { if (!canSeriesA()) return false; S.money -= TUNE.seriesA; S.dir = true; S.lv.llm = Math.max(1, S.lv.llm); emit('story', { id: 'seriesA' }); return true; }
    const canNoReturn = () => S.dir && !S.agi && S.lv.frt > 0 && S.money >= TUNE.noReturn && researched('r5');
    function noReturn() {
      if (!canNoReturn()) return false;
      S.money -= TUNE.noReturn; S.agi = true; S.lv.dfk = Math.max(1, S.lv.dfk); emit('story', { id: 'noReturn' }); startMission('M'); return true;
    }

    // ---------- réputation, conglomérat, club, managers, recherche
    const repGain = () => (S.total < TUNE.repFloor ? 0 : Math.floor(Math.log10(S.total / TUNE.repFloor) ** 2 * researchX('rep')));
    const repNextAt = () => TUNE.repFloor * 10 ** Math.sqrt((repGain() + 1) / researchX('rep'));
    const KEEP_ALWAYS = ['M', 'G', 'D', 'rd', 'rs', 'hist', 'runs', 'best', 'day', 'dbl', 'ach', 'life', 'gardes', 't0', 'qty', 'sing', 'mon', 'seen', 'names', 'cg', 'photos', 'c', 'x', 'y', 'far'];
    function restart(keep, extra) {
      const b = fresh(); for (const k of [...KEEP_ALWAYS, ...keep]) b[k] = S[k];
      S = Object.assign(b, extra); FX = []; pend = null; city.clear(); emit('event', null);
    }
    /** Revend la startup : la Terre repart de zéro contre de la réputation. */
    function prestige() {
      const g = repGain(); if (g < 1) return 0;
      S.runs.push({ t: now(), d: (now() - S.r0) / 1000, tot: S.total, g }); if (S.runs.length > 30) S.runs.shift();
      restart(['mg', 'parts', 'fus', 'spent', 'pu'], { rep: S.rep + g, pres: S.pres + 1 });
      emit('reset', { kind: 'prestige', gain: g }); return g;
    }
    const partsGain = () => Math.floor(Math.cbrt(S.rep / 100));
    const canMerge = () => partsGain() >= 1 && researched('r6');
    function merge() {
      if (!canMerge()) return 0; const g = partsGain();
      restart(['pres'], { parts: S.parts + g, fus: S.fus + 1 }); emit('reset', { kind: 'merge', gain: g }); return g;
    }
    function buyClub(id) { const u = DATA.club.find(x => x.id === id); if (!u || hasClub(id) || repFree() < u.cost) return false; S.spent += u.cost; S.pu.push(id); emit('perk', { perk: u }); return true; }
    function hire(id) { const m = DATA.managers.find(x => x.line === id); if (!m || S.mg.includes(id) || repFree() < m.cost) return false; S.spent += m.cost; S.mg.push(id); emit('hired', { manager: m }); return true; }
    const vault = () => TUNE.offlineBase + (DATA.club.reduce((h, u) => h + (u.kind === 'vault' && hasClub(u.id) ? u.x : 0), 0) + researchX('vault')) * 3600;
    const researchNext = () => DATA.research.find(r => !researched(r.id)) || null;
    function research() { const r = researchNext(); if (!r || S.rs) return false; S.rs = { id: r.id, p: 0 }; emit('researchStart', { r }); return true; }

    // ---------- voyages, grands chantiers et prestige des planètes
    const projectCost = (k, g = S[k].gr) => { const L = DATA[k].lines; return (g < 9 ? L[g + 1].c * 5 : L[9].c * 30) * (DATA[k].projectCostGrowth * TUNE['workCost' + k]) ** g; };
    const projectTime = (k, g = S[k].gr) => DATA[k].projects[g].min * 60 * DATA[k].projectTime * TUNE.workTime * perkX(k, 'pj');
    const shipCost = (k, i = S[k].rk) => S[k].base * DATA[k].ship[i].cost;
    function startMission(k) {
      if (S[k]) return false;
      S[k] = freshPlanet(k, k === 'M' ? Math.max(1e12, rate('E', false)) : Math.max(1e9, rate('M', false)));
      emit('story', { id: 'mission' + k }); return true;
    }
    function shipStep(k) {
      const P = S[k]; if (!P || P.ph !== 'rk' || P.ra || P.rk >= 5) return false;
      const c = shipCost(k); if (cash(FROM[k]) < c) return false;
      pay(FROM[k], c); P.ra = { i: P.rk, p: 0 }; emit('shipStep', { k, i: P.rk }); return true;
    }
    function launch(k) { const P = S[k]; if (!P || P.ph !== 'rk' || P.rk < 5) return false; P.ph = 'trip'; P.tp = 0; emit('launch', { k }); return true; }
    function project(k) {
      const P = S[k]; if (!P || !open(k) || P.pj || P.gr >= 10 || P.mc < projectCost(k)) return false;
      pay(k, projectCost(k)); P.pj = { p: 0 }; emit('project', { k, i: P.gr }); return true;
    }
    const projectProgress = k => (S[k] && S[k].pj ? Math.min(1, S[k].pj.p / projectTime(k)) : 0);
    /** Part du Soleil couverte par l'essaim, de 0 à 1. */
    const sunCover = () => (!S.D ? 0 : S.D.done ? 1 : Math.min(1, (S.D.gr + projectProgress('D')) / 10));
    const ppGain = k => { const P = S[k]; return !P || P.life < TUNE.ppFloor ? 0 : Math.max(0, Math.floor(Math.log2(P.life / TUNE.ppFloor)) + 1 - P.pp); };
    const ppNextAt = k => TUNE.ppFloor * 2 ** (S[k].pp + ppGain(k));
    function planetPrestige(k) {
      const g = ppGain(k), P = S[k]; if (g < 1 || !open(k)) return 0;
      P.pp += g; P.np++;
      P.lv = Object.fromEntries(DATA[k].lines.map((l, i) => [l.id, i ? 0 : 1])); P.p = {}; P.run = {};
      P.up = hasPerk(k, k.toLowerCase() + 'k-keep') ? P.up.filter(id => /-a$|boost/.test(id)) : [];
      P.mc = 0; P.tot = 0; P.ms = null; emit('reset', { kind: 'planet', k, gain: g }); return g;
    }
    function buyPerk(k, id) { const u = DATA[k].perks.find(x => x.id === id), P = S[k]; if (!u || !P || hasPerk(k, id) || ppFree(k) < u.cost) return false; P.sp += u.cost; P.pu.push(id); emit('perk', { perk: u }); return true; }
    function travel(loc) { const k = LOC_KEY[loc]; if (!S.M || !k || !open(k)) return false; const was = here(); S.M.loc = loc; if (was !== here()) emit('travel', { from: was, to: here() }); return true; }

    function arrive(k) { const P = S[k]; P.ph = PHASE[k]; const first = DATA[k].lines[0].id; P.lv[first] = Math.max(1, P.lv[first]); const from = here(); S.M.loc = DATA[k].loc; emit('travel', { from, to: k, arrival: true }); emit('story', { id: 'arrive' + k }); }
    function grade(k) { const P = S[k]; P.pj = null; P.gr++; if (P.gr >= 10) P.done = true; emit('grade', { k, grade: P.gr }); }
    function planetTick(k, dt) {
      const P = S[k]; if (!P) return;
      if (P.ph === 'rk') { if (!P.ra) return; P.ra.p += dt; if (P.ra.p >= DATA[k].ship[P.ra.i].min * 60) { P.rk = P.ra.i + 1; P.ra = null; emit('shipDone', { k, i: P.rk - 1 }); } }
      else if (P.ph === 'trip') { P.tp += dt; if (P.tp >= DATA[k].trip) arrive(k); }
      else { if (P.pj) { P.pj.p += dt; if (P.pj.p >= projectTime(k)) grade(k); } work(k, dt); }
    }
    function work(k, dt) {
      const P = st(k);
      for (const l0 of world(k).lines) {
        const id = l0.id; if (!P.lv[id]) continue;
        const l = line(id); if (!avail(l)) continue;
        const A = auto(l); if (A) P.run[id] = true; if (!P.run[id]) continue;
        const d = duration(l); P.p[id] = (P.p[id] || 0) + dt;
        if (P.p[id] < d) continue;
        const n = A ? Math.floor(P.p[id] / d) : 1, g = gain(l) * n;
        earn(k, g); desk.did('task', n); if (k === 'E') S.gardes += n;
        P.p[id] = A ? P.p[id] - n * d : 0; if (!A) P.run[id] = false;
        emit('paid', { line: l, gain: g, dur: d });
      }
    }

    // ---------- évènements, défi du jour, succès
    const dateKey = () => new Date(now()).toLocaleDateString('sv');
    function daily() {
      const t = dateKey();
      if (!S.day || S.day.d !== t) { let h = 0; for (const c of t) h = (h * 31 + c.charCodeAt(0)) | 0; S.day = { d: t, q: Math.abs(h) % DATA.daily.length, g0: S.gardes, l: 0, u: 0, e: 0, ok: 0 }; }
      return S.day;
    }
    function dayInc(k, n = 1) { const D = daily(); D[k] = (D[k] || 0) + n; }
    function dailyInfo() { const D = daily(), q = DATA.daily[D.q], v = Math.min(q.goal, q.k === 't' ? S.gardes - D.g0 : D[q.k] || 0); return { n: q.n, goal: q.goal, v, done: v >= q.goal, claimed: !!D.ok }; }
    const windfall = sec => { const g = Math.max(20, rate('E', false)) * sec; earn('E', g); return g; };
    const addFx = (id, n, k, x, left, col) => { FX = FX.filter(f => f.id !== id); FX.push({ id, n, k, x, left, col }); };
    function claimDaily() { if (dailyInfo().claimed || !dailyInfo().done) return 0; daily().ok = 1; const g = windfall(TUNE.dailySeconds); addFx('day', 'Défi du jour', 'mul', 2, 300, '#ffb020'); emit('daily', { gain: g }); return g; }
    function spawnEvent(id) {
      let e = DATA.events.find(x => x.id === id);
      if (!e) { let r = random() * DATA.events.reduce((s, x) => s + x.w, 0); e = DATA.events.find(x => (r -= x.w) <= 0) || DATA.events[0]; }
      const T = e.k === 'dil' ? 25 : 15; pend = { e, left: T, T };
      emit('event', { e, gain: e.k === 'cash' ? Math.max(20, rate('E', false)) * e.x : 0 });
    }
    function takeEvent() {
      if (!pend) return false; const e = pend.e; pend = null; dayInc('e'); emit('event', null); did('event');
      if (e.k === 'dil') { emit('dilemma', { id: e.id, ...DATA.dilemmas[e.id] }); return true; }
      if (e.k === 'cash') emit('eventTaken', { e, gain: windfall(e.x) });
      else { addFx(e.id, e.n, e.k, e.x, e.s, e.col); emit('eventTaken', { e }); }
      return true;
    }
    const DILEMMA = {
      d1: [() => { addFx('d1', 'Silence acheté', 'spd', 3, 60, '#c62828'); return 'Tâches 3× plus rapides pendant 60 s'; }, () => rep1()],
      d2: [() => ({ cash: windfall(600) }), () => { addFx('d2', 'Équipe fière', 'mul', 2, 120, '#7c8c2a'); return 'Gains ×2 pendant 2 min'; }],
      d3: [() => { addFx('d3', 'Cadence forcée', 'spd', 2, 90, '#9c27b0'); return 'Tâches 2× plus rapides pendant 90 s'; }, () => rep1()],
      d4: [() => ({ cash: windfall(300) }), () => { addFx('d4', 'Confiance des utilisateurs', 'mul', 3, 60, '#5f7d95'); return 'Gains ×3 pendant 60 s'; }],
    };
    const rep1 = () => { S.rep += 1; return '+1 point de réputation'; };
    /** Applique le choix i du dilemme ; renvoie un texte, ou {cash} quand il rapporte de l'argent. */
    const decide = (id, i) => DILEMMA[id][i]();
    // ---------- archipel : îles, monuments, cargaisons, évènements en ville
    /** Signale que le monde k compte n îles ; renvoie combien n'ont pas encore été inaugurées. */
    function isles(k, n) { const more = n - S.seen[k]; if (more > 0) S.seen[k] = n; return Math.max(0, more); }
    const NAME_MAX = 24;
    /** Donne un nom à l'île i du monde k ; vide : elle reprend son nom d'origine. */
    function nameIsle(k, i, name) { S.names[k][i] = String(name || '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX); for (let j = 0; j < i; j++) S.names[k][j] = S.names[k][j] || ''; }
    const isleName = (k, i) => S.names[k][i] || '';
    const cargoLeft = () => Math.max(0, TUNE.cargoEvery - Math.max(0, now() - S.cg) / 1000);
    const CARGO = { train: 'cargoTrain', plane: 'cargoPlane', boat: 'cargoBoat' };
    /** Encaisse la cargaison d'un train, d'un avion ou d'un bateau : quelques secondes de gains du monde affiché. */
    function takeCargo(kind) { const k = here(); if (!CARGO[kind] || S.seen[k] < 2 || cargoLeft() > 0) return 0; S.cg = now(); const g = Math.max(k === 'E' ? 20 : 1, rate(k, false)) * TUNE[CARGO[kind]] * city.X[k].cargo * desk.X.cargo; earn(k, g); emit('cargo', { kind, k, gain: g }); did('cargo'); return g; }
    function cityEvent(id) { const e = DATA.cityEvents.find(x => x.id === id) || DATA.cityEvents[Math.floor(random() * DATA.cityEvents.length)]; addFx('city', e.n, 'mul', TUNE.cityX, TUNE.citySeconds, e.col); emit('city', { e }); return e; }
    const MON = {
      fondateur: () => DATA.earth.lines.filter(l => S.lv[l.id] > 0).length >= 4, arc: () => S.pres >= 1, eveil: () => !!S.agi, mars: () => open('M'), glace: () => open('G'), soleil: () => open('D'),
      archipel: () => Math.max(...Object.values(S.seen)) >= 2, colosse: () => anyLv(250), cerveau: () => S.rd.length >= 8, pyramide: () => S.life >= 1e9, records: () => S.ach.length >= 30, rose: () => Math.max(...Object.values(S.seen)) >= 5,
    };
    const FEST = Object.fromEntries(DATA.monuments.filter(m => m.fest).map(m => [m.id, () => false])); // ceux-là se gagnent pendant les fêtes
    Object.assign(MON, FEST);
    function eventTick(dt) {
      if (S.seen[here()] > 1 && (nextCity -= dt) <= 0) { nextCity = TUNE.cityEvery * (0.75 + random() * 0.5); cityEvent(); }
      for (const f of FX) f.left -= dt; if (FX.some(f => f.left <= 0)) FX = FX.filter(f => f.left > 0);
      if (pend) { pend.left -= dt; if (pend.left <= 0) { pend = null; emit('event', null); } return; }
      if (S.gardes < 5) return; nextEv -= dt;
      if (nextEv <= 0) { nextEv = TUNE.eventMin + random() * TUNE.eventSpread; spawnEvent(); }
    }

    const anyLv = n => Object.values(S.lv).some(v => v >= n), big = () => ['g6', 'g7', 'g8', 'g9', 'g10', 'g11', 'g12', 'g13'].filter(has).length;
    const pl = (k, f) => !!S[k] && !!f(S[k]), allAuto = k => pl(k, P => DATA[k].lines.every(l => P.up.includes(k + l.id + '-a')));
    const ACH = {
      a1: () => S.lv.ann >= 25, a2: () => S.lv.dev > 0, a3: () => S.lv.spc > 0, a4: () => anyLv(100), a5: () => S.dir, a6: () => S.lv.frt > 0, a7: () => !!S.agi,
      a8: () => S.lv.asi > 0, a9: () => S.total >= 1e6, a10: () => S.total >= 1e9, a11: () => S.total >= 1e12, a12: () => S.total >= 1e15,
      a13: () => S.up.length >= 25, a14: () => S.up.length >= 75, a15: () => boostM >= 2.9, a16: () => S.gardes >= 1e4, a17: () => S.pres >= 1, a18: () => S.pres >= 5,
      a19: () => S.pu.length > 0, a20: () => anyLv(500), a21: () => anyLv(1000), a22: () => big() >= 4, a23: () => big() >= 8, a24: () => S.total >= 1e30, a25: () => S.total >= 1e40,
      a26: () => S.mg.length >= 14, a27: () => S.fus >= 3, a28: () => S.parts >= 10, a29: () => S.rd.length >= DATA.research.length, a30: () => S.pres >= 25,
      mx1: () => pl('M', P => P.ph !== 'rk'), mx2: () => open('M'), mx3: () => pl('M', P => P.gr >= 5), mx4: () => pl('M', P => P.done),
      gx1: () => !!S.G, gx2: () => pl('G', P => P.ph !== 'rk'), gx3: () => open('G'), gx4: () => pl('G', P => P.lv.gfo > 0), gx5: () => pl('G', P => P.lv.gdo >= 100),
      gx6: () => has('G-boost'), gx7: () => pl('G', P => P.np >= 1), gx8: () => pl('G', P => P.np >= 10), gx9: () => pl('G', P => P.life >= 1e9), gx10: () => pl('G', P => P.life >= 1e18),
      gx11: () => pl('G', P => P.gr >= 6), gx12: () => pl('G', P => P.lv.gas > 0), gx13: () => pl('G', P => P.pp >= 20), gx14: () => allAuto('G'), gx15: () => pl('G', P => P.done),
      dx1: () => !!S.D, dx2: () => pl('D', P => P.ph !== 'rk'), dx3: () => open('D'), dx4: () => pl('D', P => P.lv.dsa > 0), dx5: () => pl('D', P => P.gr >= 1), dx6: () => pl('D', P => P.gr >= 5),
      dx7: () => pl('D', P => P.life >= 1e18), dx8: () => pl('D', P => P.gr >= 7), dx9: () => pl('D', P => P.pp >= 20), dx10: () => allAuto('D'), dx11: () => pl('D', P => P.lv.dys > 0), dx12: () => pl('D', P => P.done),
    };
    /** Contrôles lents, une fois par seconde : succès, recherche finie, chapitres de l'histoire. */
    function check() {
      if (S.rs) { const r = DATA.research.find(x => x.id === S.rs.id); if (S.rs.p >= r.sec) { S.rd.push(r.id); S.rs = null; emit('researchDone', { r }); } }
      if (S.agi && !S.M) startMission('M');
      if (S.lv.asi >= TUNE.waterCrisisLevel && S.M && S.M.done && !S.G) startMission('G');
      if (S.G && S.G.done && !S.D) startMission('D');
      if (S.D && S.D.done && !S.sing) { S.sing = 1; const t = (now() - S.t0) / 1000; S.best = S.best || t; emit('singularity', { time: t }); }
      stars.check(); desk.check(); far.check();
      const nw = DATA.achievements.filter(a => !S.ach.includes(a.id) && ACH[a.id]());
      if (nw.length) { for (const a of nw) S.ach.push(a.id); emit('achievement', { list: nw }); }
      const mon = DATA.monuments.filter(m => !S.mon.includes(m.id) && MON[m.id]());
      if (mon.length) { for (const m of mon) S.mon.push(m.id); emit('monument', { list: mon }); }
      histTick();
    }
    let hLife = null, hT = 0;
    function histTick() {
      if (hLife === null || S.life < hLife) { hLife = S.life; hT = now(); return; }
      if (now() - hT < 60000) return;
      S.hist.push([now(), Math.max(0, (S.life - hLife) / ((now() - hT) / 1000))]); hLife = S.life; hT = now(); if (S.hist.length > 360) S.hist.shift();
    }

    // ---------- temps qui passe
    const boostOwned = () => (here() === 'E' ? has('boost') : has(here() + '-boost'));
    function tap() { if (!boostOwned()) return false; tapR = Math.min(tapR + 1, 8); return true; }
    /** Avance la partie de dt secondes. */
    function tick(dt) {
      if (S.rs) S.rs.p += dt;
      tapR *= Math.exp(-dt); boostM = boostOwned() ? 1 + TUNE.boostMax * Math.min(1, tapR / TUNE.boostTaps) : 1;
      eventTick(dt); city.tick(dt); stars.tick(dt); desk.tick(dt); far.tick(dt); work('E', dt); for (const k of PLANETS) planetTick(k, dt);
    }
    /** Rattrape une absence : la recherche et les chantiers avancent sans limite, les gains jusqu'à la taille du coffre. */
    function away(sec) {
      sec = Math.max(0, sec); const nx = desk.nightX(), t = Math.min(sec, vault() * nx.vault), adv = sec * nx.work, out = { sec, paid: t, gains: {} };
      if (S.rs) S.rs.p += adv;
      out.city = city.away(sec); const r = {}; for (const k of ['E', ...PLANETS]) r[k] = rate(k, true);
      for (const k of PLANETS) { const P = S[k]; if (!P) continue; if (P.ph === 'rk') { if (P.ra) P.ra.p += adv; } else if (P.ph === 'trip') P.tp += adv; else if (P.pj) P.pj.p += adv; }
      for (const k of ['E', ...PLANETS]) if (r[k] > 0) { out.gains[k] = r[k] * t; earn(k, out.gains[k]); }
      const n = Math.min(nx.crates, Math.floor(sec / 3600)); if (n && r[here()] > 0) { out.crates = n; const g = r[here()] * TUNE.nightCrate * n; out.gains[here()] = (out.gains[here()] || 0) + g; earn(here(), g); }
      out.energy = stars.away(sec, t, adv); far.tick(sec); return out;
    }
    /** Achats d'un contremaître : la meilleure affaire du monde k, avec une part de sa bourse. */
    function foreman(k, share) {
      if (!st(k) || !open(k)) return 0; const q = S.qty; hush = true; let n = 0;
      try { let left = cash(k) * share; for (let i = 0; i < 6; i++) { S.qty = '1'; let b = null, v = 0; for (const l0 of world(k).lines) { const l = LINE[l0.id]; if (!avail(l) || lock(l) || !level(l)) continue; const c = cost(l, 1), w = gain(l) / duration(l) / level(l) / c; if (c <= left && w > v) { v = w; b = l; } } if (!b) break; if (cost(b, 10) <= left) S.qty = '10'; const c = cost(b, quantity(b)); if (!buy(b.id)) break; left -= c; n++; } } finally { hush = false; S.qty = q; } return n;
    }
    const canDouble = () => S.dbl !== dateKey();
    function doubleAway(g) { if (!canDouble()) return false; S.dbl = dateKey(); earn('E', g); return true; }

    // ---------- sauvegarde
    /** Relit une sauvegarde de cette version ou d'Idle IA ; renvoie faux si elle est illisible. */
    function load(d) {
      if (!d || typeof d !== 'object' || !d.lv || typeof d.lv !== 'object') return false;
      const b = fresh(), num = (v, x = 0) => (typeof v === 'number' && isFinite(v) ? v : x), arr = v => (Array.isArray(v) ? v : []);
      const lv = (o, L) => Object.fromEntries(L.map(l => [l.id, Math.max(0, Math.floor(num(o && o[l.id])))]));
      const keep = JSON.parse(JSON.stringify(d));
      for (const k of ['money', 'total', 'life', 'rep', 'pres', 'gardes', 'spent', 'best', 'parts', 'fus', 'sing']) b[k] = Math.max(0, num(keep[k]));
      for (const k of ['t0', 'last', 'r0']) b[k] = num(keep[k], b[k]);
      b.lv = lv(keep.lv, DATA.earth.lines); b.p = keep.p || {}; b.run = keep.run || {};
      b.up = arr(keep.up).filter(id => UP[id] && UP[id].w === 'E'); b.pu = arr(keep.pu);
      if (b.pu.includes('p-rspd')) { b.pu = b.pu.filter(x => x !== 'p-rspd'); b.spent = Math.max(0, b.spent - 100); }
      b.spec = DATA.earth.specs[keep.spec] ? keep.spec : null; b.dir = !!keep.dir; b.agi = !!keep.agi; b.ms = keep.ms || null;
      for (const k of ['ach', 'mg', 'rd', 'hist', 'runs']) b[k] = arr(keep[k]);
      b.ach = b.ach.filter(id => ACH[id]); b.day = keep.day || null; b.dbl = keep.dbl || '';
      b.rs = keep.rs && DATA.research.some(r => r.id === keep.rs.id) ? { id: keep.rs.id, p: num(keep.rs.p, Math.max(0, (now() - num(keep.rs.t0, now())) / 1000)) } : null;
      b.qty = ['1', '10', '100', 'next', 'max'].includes(keep.qty) ? keep.qty : '1'; b.life = Math.max(b.life, b.total);
      for (const k of PLANETS) {
        const P = keep[k]; if (!P || !['rk', 'trip', PHASE[k]].includes(P.ph)) { b[k] = null; continue; }
        const f = freshPlanet(k, num(P.base, 1e9)), g = Math.min(10, Math.max(0, Math.floor(num(P.gr))));
        b[k] = { ...f, ph: P.ph, rk: num(P.rk), ra: P.ra || null, tp: num(P.tp), lv: lv(P.lv, DATA[k].lines), p: P.p || {}, run: P.run || {}, up: arr(P.up).filter(id => UP[id] && UP[id].w === k),
          mc: num(P.mc), tot: num(P.tot), life: num(P.life, num(P.tot)), gr: g, pj: g < 10 && P.pj ? { p: num(P.pj.p) } : null, ms: P.ms || null, done: g >= 10, pp: num(P.pp), sp: num(P.sp), np: num(P.np), pu: arr(P.pu) };
        if (k === 'M') b.M.loc = LOC_KEY[P.loc] ? P.loc : 'earth';
      }
      if (!b.M) b.G = b.D = null;
      b.mon = [...new Set(arr(keep.mon))].filter(id => MON[id]); b.cg = Math.min(now(), Math.max(0, num(keep.cg))); b.photos = Math.max(0, num(keep.photos));
      for (const k of ['E', ...PLANETS]) { b.seen[k] = Math.min(99, Math.max(1, Math.floor(num(keep.seen && keep.seen[k], 1)))); b.names[k] = arr(keep.names && keep.names[k]).slice(0, 99).map(n => (typeof n === 'string' ? n.slice(0, NAME_MAX) : '')); }
      b.c = city.load(keep.c); b.x = stars.load(keep.x); b.y = desk.load(keep.y); b.far = far.load(keep.far);
      // l'ancien jeu oubliait la Singularité à chaque revente et la rejouait aussitôt
      if (b.D && b.D.done && b.best) b.sing = 1;
      S = b; FX = []; pend = null; hLife = null; city.clear(); desk.refresh(); far.refresh(); return true;
    }
    const save = () => { S.last = now(); return JSON.stringify(S); };

    const API = {
      foreman, did, desk, far, city, stars, DATA, TUNE, PLANETS, FROM, PHASE, LOC_KEY, get S() { return S; }, get FX() { return FX; }, get pend() { return pend; }, get boost() { return boostM; },
      world, st, cash, earn, open, here, has, level, staff, speedX, line, avail, lock, auto, autoBought, gain, duration, rate, quantity, cost, buy, run,
      upgradesOpen, upgrade, canBuyAll, buyAll, chooseSpec, canSeriesA, seriesA, canNoReturn, noReturn, researched, researchNext, research, vault,
      repGain, repNextAt, repFree, prestige, partsGain, canMerge, merge, hasClub, buyClub, hire, earthX, achCount, achOf,
      projectCost, projectTime, projectProgress, project, shipCost, shipStep, launch, startMission, sunCover, ppGain, ppNextAt, ppFree, hasPerk, buyPerk, planetPrestige, travel,
      isles, nameIsle, isleName, NAME_MAX, cargoLeft, takeCargo, cityEvent, dailyInfo, claimDaily, spawnEvent, takeEvent, decide, addFx, check, boostOwned, tap, tick, away, canDouble, doubleAway, load, save,
      reset() { S = fresh(); FX = []; pend = null; hLife = null; city.clear(); desk.refresh(); far.refresh(); },
    }; return API;
  }

  /** Nombres à la française : 1 234, 12,34 M, puis Md, Bn... ou notation scientifique. */
  function makeFormat(suffixes) {
    let sci = false;
    function fmt(n) {
      if (!isFinite(n)) return '∞';
      if (n < 100 && n % 1 >= 0.05) return n.toFixed(1).replace('.', ',');
      if (n < 1e6) return Math.floor(n).toLocaleString('fr-FR').replace(/\s/g, '\u202f');
      let e = Math.floor(Math.log10(n) / 3); if (+(n / 10 ** (e * 3)).toFixed(2) >= 1000) e++;
      if (sci || e - 2 >= suffixes.length) { const [m, x] = n.toExponential(2).split('e+'); return `${m.replace('.', ',')}e${x}`; }
      return (n / 10 ** (e * 3)).toFixed(2).replace('.', ',') + '\u00a0' + suffixes[e - 2];
    }
    fmt.scientific = v => { sci = !!v; };
    return fmt;
  }
  const hours = s => { const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60); return h ? `${h}\u00a0h\u00a0${String(m).padStart(2, '0')}` : `${m}\u00a0min`; };
  const seconds = d => (d < 1 ? d.toFixed(2).replace('.', ',') + '\u00a0s' : d < 60 ? d.toFixed(1).replace('.', ',') + '\u00a0s' : d < 3600 ? `${Math.floor(d / 60)}\u00a0min\u00a0${String(Math.floor(d % 60)).padStart(2, '0')}` : hours(d));

  const api = { createEngine, makeFormat, hours, seconds };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.IdleEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
