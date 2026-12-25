// PROTOTYPE - NOT FOR PRODUCTION
// L'interface : panneau, fiches, boîtes de dialogue, réglages, sauvegarde et boucle de jeu.
(function () {
  'use strict';
  const $ = s => document.querySelector(s), { createEngine, makeFormat, hours, seconds } = IdleEngine, Q = new URLSearchParams(location.search), A = gameAudio;
  const KEY = 'idle-ia-3d-v1', OLD_KEY = 'idle-ia-v1', PREF_KEY = 'idle-ia-3d-prefs', KNOWN_KEY = 'idle-ia-3d-deja', demo = Q.has('scene'), manual = Q.get('manual') === '1';
  const store = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } }, del(k) { try { localStorage.removeItem(k); } catch (e) { /* stockage refusé */ } } };
  const coarse = matchMedia('(pointer: coarse)').matches, prefs = Object.assign({ eco: coarse, sound: true, music: true, gfx: 'auto', sleep: true, sci: false, perMin: false, rest: true, live: false }, JSON.parse(store.get(PREF_KEY) || '{}'));
  const savePrefs = () => { if (!demo) store.set(PREF_KEY, JSON.stringify(prefs)); };
  const fmt = makeFormat(DATA.suffixes); fmt.scientific(prefs.sci);
  let seed = +(Q.get('seed') || CONFIG.seed) || 1; if (!Q.has('seed') && !demo) seed = (Date.now() & 0x7fffffff) || 1;
  const rng = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), plural = (n, w) => `${fmt(n)} ${w}${n > 1 ? 's' : ''}`;
  const E = createEngine(DATA, { random: rng, emit: on, tune, today: cityDay, night: () => { const h = hour(); return h < 6 || h >= 18; }, busy: () => !cityFree() }), P = k => E.st(k), unit = k => E.world(k).unit, val = (n, k) => `${fmt(n)}\u00a0${unit(k)}`;
  /** Date du calendrier des fêtes, « 2026-12-25 » ; ?jour=10-31 la remplace pour les vérifications. */
  function cityDay() { const d = new Date().toLocaleDateString('sv'); return Q.has('jour') ? d.slice(0, 5) + Q.get('jour') : d; }
  window.CITY_DAY = cityDay;
  /** Rien d'autre n'occupe l'écran : la ville peut proposer quelque chose. */
  function cityFree() { return !(current || queue.length || cine || voyageOf || mode || calm || document.hidden || (world && world.opening)); }
  /** Heure du monde : fixe dans les scènes de démonstration (?heure=0 à 24), sinon calée sur la création de la partie. */
  function hour() { if (mode === 'photo' && shotHour !== null) return shotHour % 24; if (Q.has('heure')) return +Q.get('heure') % 24; if (demo) return { terre: 10, or: 15, nuit: 22, lancement: 21 }[Q.get('scene')] || 12; return Plan.hourAt(Date.now(), E.S.t0, tune.dayMinutes); }
  let mode = '', shotHour = null, shotSky = null, cityId = null; // mode : '', 'ride' (à bord) ou 'photo'
  let world; try { world = createWorld($('#view'), { pick, touch, tune, hour, seconds: () => Date.now() / 1000, tidy: () => mode === 'photo', weather: () => (mode === 'photo' && shotSky ? shotSky : Q.get('meteo') || (demo ? 'clair' : null)), spot: s => showSpot(s), cargo: () => { if (E.takeCargo(world.crate)) world.cargo(null); }, crowd: () => (M ? M.crowd() : []), taken: () => E.city.abducted(), hit: () => E.city.hit(), token: () => E.city.token(), ufo: () => M.ufo(), sfx: s => A.sfx(s), sky: d => { document.documentElement.dataset.sky = d ? 'dark' : 'light'; }, grew: (l, n) => { A.sfx('ach'); toast(`${l.n} s'agrandit : ${n} cases`, l.col); } }); } catch (e) { document.body.classList.add('ready'); $('#list').innerHTML = '<p class="empty">Ce navigateur ne peut pas afficher la 3D (WebGL est absent ou désactivé). Essayez un autre navigateur ou activez l\'accélération graphique.</p>'; throw e; }
  const M = createMairie({ E, world, $, esc, icon: n => icon(n), val, hours, ask, toast, row: o => row(o), isleName: (k, i) => isleName(k, i), A, save: () => save(), free: cityFree, closeDialog: i => closeDialog(i), dropDialogs: () => dropDialogs(), board: id => board(id), showCity: () => setTab('city') });
  const Ga = createOrbite({ E, world, $, esc, icon: n => icon(n), fmt, hours, seconds, ask, toast, A, row: o => row(o), save: () => save(), mode: () => mode, setMode: m => setMode(m), dirty: () => { dirty = true; }, closeDialog: i => closeDialog(i), say: t => M.say(t), later: fn => setTimeout(fn, 900), company: () => Pu.company(), endCard: () => Pu.makeCard({ title: 'J\'ai vu la fin', sub: 'Trois univers, trois trous noirs apprivoisés, et un chat bien étiqueté.', stats: [['Univers', String(E.S.x.uni + 1)], ['Tâches', fmt(E.S.gardes)], ['Robots', String(E.S.y.met.length)]], text: 'J\'ai vu la fin d\'Idle IA 3D.' }) });
  const Pu = createPupitre({ E, world, $, esc, icon: n => icon(n), val, hours, ask, toast, A, isleName: (k, i) => isleName(k, i), save: () => save(), closeDialog: i => closeDialog(i), row: o => row(o), mo: () => Mo, cf: () => Cf, es: () => Es });
  const Mo = createMoments({ E, world, $, esc, icon: n => icon(n), val, fmt, hours, ask, toast, A, Pu, store, demo, isleName: (k, i) => isleName(k, i), free: cityFree, save: () => save(), closeDialog: i => closeDialog(i) });
  const Cf = createConfort({ E, world, $, esc, A, Pu, prefs, free: cityFree, setMode: m => setMode(m) });
  const Es = createEscale({ E, world, $, esc, icon: n => icon(n), val, fmt, hours, seconds, ask, toast, A, Pu, prefs, demo, free: cityFree, busy: () => Pu.playing || Mo.playing || !!E.pend || !!E.city.cat, save: () => { save(); cloudSave(); }, closeDialog: i => closeDialog(i), calm: () => { calm = true; idle = 0; document.body.classList.add('calm'); }, copy: () => createEngine(DATA, { random: () => 0.5, emit() {}, tune, today: cityDay }) });
  let tab = 'play', shopTab = 'up', dirty = true, listKey = '', idle = 0, calm = false, wide = false, cine = null, voyageOf = null, sel = null, selT = 0, press = false, mute = false;

  // ---------- boîtes de dialogue (une à la fois, dans l'ordre)
  const queue = []; let current = null; const dlg = $('#dlg');
  /** Ajoute une boîte : {title, body (HTML), text, buttons:[{t, cls, fn, keep}]}. */
  function ask(d, first) { if (first) queue.unshift(d); else queue.push(d); nextDialog(); }
  function dropDialogs() { queue.length = 0; if (current) { current = null; dlg.close(); } }
  function nextDialog() {
    if (current || cine || !queue.length) return; current = queue.shift(); wake();
    $('#dlgT').textContent = fr(current.title); const b = $('#dlgB'); b.innerHTML = nb(current.body || ''); if (current.text) { const p = document.createElement('p'); p.textContent = fr(current.text); b.prepend(p); }
    $('#dlgA').innerHTML = (current.buttons || [{ t: 'Continuer' }]).map((x, i) => `<button class="btn ${x.cls || ''}" data-dlg="${i}">${esc(x.t)}</button>`).join('');
    if (!dlg.open) dlg.showModal(); const all = dlg.querySelectorAll('#dlgA .btn'); if (all.length) all[all.length - 1].focus({ preventScroll: true }); dlg.scrollTop = 0;
  }
  function closeDialog(i) { const d = current; if (!d) return; current = null; dlg.close(); const b = d.buttons && d.buttons[i]; if (b && b.fn) b.fn(); dirty = true; setTimeout(nextDialog, 120); }
  dlg.addEventListener('cancel', ev => { ev.preventDefault(); if (current) { const i = (current.buttons || []).findIndex(b => b.cls === 'ghost'); closeDialog(i < 0 ? (current.buttons || [0]).length - 1 : i); } });
  const tell = ([title, text, t], fn) => ask({ title, text, buttons: [{ t, fn }] });

  const fr = t => t.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');

  // ---------- petits messages
  function toast(t, col) { const d = document.createElement('div'); d.className = 'toast'; if (col) d.style.setProperty('--c', col); d.textContent = fr(t); const box = $('#toasts'), same = t.startsWith('Il ') && [...box.children].find(x => x.textContent.startsWith('Il ')); if (same) same.remove(); box.append(d); while (box.children.length > 3) box.firstChild.remove(); setTimeout(() => d.classList.add('out'), 3200); setTimeout(() => d.remove(), 3600); }
  const floats = Array.from({ length: 14 }, () => { const d = document.createElement('b'); $('#floats').append(d); return d; }), lastFloat = {}; let fi = 0;
  function float(l, g, dur) {
    if (l.w !== E.here() || document.hidden || cine || voyageOf || E.city.cat) return; const t = performance.now(), every = dur < 1.4 ? 3600 + (l.id.charCodeAt(1) % 9) * 180 : 1400; if (t - (lastFloat[l.id] || 0) < every * 0.95) return;
    const p = world.screen(l.id); if (!p) return; lastFloat[l.id] = t; const d = floats[fi++ % floats.length]; d.textContent = '+' + fmt(dur < 1.4 ? g / dur : g) + (dur < 1.4 ? '/s' : ''); d.style.left = p[0] + 'px'; d.style.top = p[1] + 'px'; d.style.setProperty('--c', l.col); d.classList.remove('go'); void d.offsetWidth; d.classList.add('go');
  }

  // ---------- ce que le moteur raconte
  function on(type, d = {}) {
    if (mute) return;
    if (type !== 'paid') dirty = true; if (M && (M.on(type, d) || Ga.on(type, d) || Pu.on(type, d) || Es.on(type, d))) return;
    switch (type) {
      case 'paid': if (!E.auto(d.line)) A.sfx('cash'); float(d.line, d.gain, d.dur); break;
      case 'bought': {
        const l = d.line; A.sfx(d.tier || d.first || d.fast ? 'lvl' : 'buy'); if (d.first) toast(`${l.n} : touchez le bâtiment pour lancer une tâche`, l.col); else if (d.fast) toast(`Palier ${DATA.speedMilestones.filter(m => d.lv >= m).pop()} : ${l.n} 2× plus rapide (×${d.speed})`, l.col); else if (d.tier) toast(`Palier ${DATA.milestones[d.staff - 2]} : ${d.staff} ${l.u}`, l.col);
        world.sync(E); world.bump(l.id); break;
      }
      case 'locked': toast(d.why === 'mars' ? `Embargo : ouvre au grade ${d.grade} sur Mars` : `Terminez d'abord la recherche « ${DATA.research.find(r => r.id === 'r8').n} »`); break;
      case 'chooseSpec': openSpec(); break;
      case 'upgraded': A.sfx('buy'); toast(`${d.up.n} : ${effect(d.up).toLowerCase()}`); if (d.up.line !== 'all') world.bump(d.up.line); break;
      case 'boughtAll': toast(d.n ? `${plural(d.n, 'amélioration')} achetée${d.n > 1 ? 's' : ''}` : 'Aucune amélioration abordable pour l\'instant'); if (d.n) A.sfx('lvl'); break;
      case 'spec': toast(`Nouvelle équipe : ${DATA.earth.specs[d.id].pl}. Recrutez le premier !`); break;
      case 'story': {
        const s = STORY[d.id]; if (d.id.startsWith('mission')) A.sfx('ach'); else { A.sfx('pres'); world.confetti(120); }
        tell(s, d.id === 'missionG' || d.id === 'missionD' ? () => E.travel('mars') : null); break;
      }
      case 'reset': A.sfx('pres'); world.sync(E); world.confetti(140); tab = 'play';
        if (d.kind === 'prestige') { toast(`${estab()} : +${Math.round(E.repFree() * tune.repBonus * 100)} % sur tous les gains`); if (E.S.pres === 1) { tell(STORY.reputation(E.repFree())); const c = STORY.club; ask({ title: c[0], text: c[1], buttons: [{ t: 'Plus tard', cls: 'ghost' }, { t: c[2], fn: () => { shopTab = 'club'; setTab('shop'); } }] }); } }
        else if (d.kind === 'merge') toast(`Conglomérat : ${plural(E.S.parts, 'part')}, gains ×${1 + E.S.parts}`); else toast(`${DATA[d.k].txt.pn} : +${Math.round(E.ppFree(d.k) * tune.ppBonus * 100)} % ${DATA[d.k].txt.of}`); setTab('play'); break;
      case 'perk': A.sfx('lvl'); toast(`${d.perk.n} : ${d.perk.d.toLowerCase()}`, d.perk.col); break;
      case 'hired': A.sfx('lvl'); toast(`${d.manager.n} rejoint l'équipe : gains ×${tune.managerX}`); break;
      case 'researchStart': A.sfx('buy'); toast(`Recherche lancée : ${d.r.n}`); break;
      case 'researchDone': A.sfx('ach'); toast(`Recherche terminée : ${d.r.n}`); break;
      case 'shipStep': A.sfx('buy'); toast(`Assemblage lancé : ${DATA[d.k].ship[d.i].n.toLowerCase()}`); break;
      case 'shipDone': A.sfx('ach'); toast(d.i < 4 ? `${STORY.ship[d.k].v} : ${DATA[d.k].ship[d.i].n.toLowerCase()} en place` : STORY.ship[d.k].ready); break;
      case 'launch': takeOff(d.k); break;
      case 'project': A.sfx('buy'); toast(`Grand chantier lancé : ${DATA[d.k].projects[d.i].n}`); break;
      case 'travel': closeVoyage(); if (mode) ACT[mode + 'off'](); $('#spot').hidden = true; if (d.arrival) { A.sfx('pres'); setTimeout(() => world.confetti(120), 300); } sel = null; shopTab = 'up'; curtain(() => { applyMood(); world.sync(E); }); break;
      case 'grade': {
        A.sfx('pres'); world.confetti(160); const D = DATA[d.k], g = d.grade, r = { g, rank: D.grades[g], project: D.projects[g - 1].n, line: D.lines[Math.min(9, g)].n, x: fmt(2 ** g), unlocked: Object.keys(DATA.earth.embargo).filter(id => DATA.earth.embargo[id] === g).map(id => E.line(id).n) }, s = STORY.grade[d.k](r);
        if (s) tell(s, d.k === 'M' && g >= 10 ? () => E.travel('earth') : null); else toast(`${D.name} : grade ${r.rank}, dernier chantier terminé !`); break;
      }
      case 'event': eventBanner(d && d.e ? d : null); break;
      case 'eventTaken': A.sfx('lvl'); toast(d.gain ? `${d.e.n} : +${val(d.gain, 'E')}` : `${d.e.n} : ${d.e.d.toLowerCase()}`, d.e.col); break;
      case 'dilemma': ask({ title: d.title, text: d.text, buttons: d.choices.map((t, i) => ({ t, cls: i ? '' : 'ghost', fn: () => { const r = E.decide(d.id, i); A.sfx('lvl'); toast(`${t} : ${typeof r === 'string' ? r : '+' + val(r.cash, 'E')}`); } })) }); break;
      case 'cargo': A.sfx('cash'); world.confetti(50); toast(`${{ train: 'Cargaison du train', plane: 'Cargaison de l\'avion', boat: 'Cargaison du bateau' }[d.kind]} : +${val(d.gain, d.k)}`, '#ffb020'); break;
      case 'city': cityId = d.e.id; A.sfx('ach'); world.festival(cityId); toast(`${d.e.n} : gains ×${String(tune.cityX).replace('.', ',')} pendant ${hours(tune.citySeconds)}`, d.e.col); break;
      case 'monument': A.sfx('ach'); world.sync(E); toast(d.list.length > 1 ? `${d.list.length} monuments élevés devant la ville : +${Math.round(d.list.length * tune.monumentBonus * 100)} % de gains` : `Monument élevé : ${d.list[0].n}, +${Math.round(tune.monumentBonus * 100)} % de gains`, '#ffb020'); break;
      case 'daily': A.sfx('ach'); world.confetti(80); toast(`Défi réussi : +${val(d.gain, 'E')} et gains ×2 pendant 5 min`, '#ffb020'); break;
      case 'achievement': A.sfx('ach'); if (d.list.length > 2) toast(`${d.list.length} succès débloqués`, '#ffb020'); else for (const a of d.list) toast(`Succès : ${a.n}`, '#ffb020'); break;
      case 'singularity': singularity(d.time); break;
    }
  }
  const estab = () => DATA.earth.estab[Math.min(E.S.pres, DATA.earth.estab.length - 1)];
  function singularity(t) {
    A.sfx('pres'); world.confetti(200);
    ask({ title: 'Singularité', body: `<div class="sing"><p>Votre superintelligence vient de dépasser l'intelligence humaine.</p><p>Elle n'a plus besoin de vous. Mais elle se souviendra de qui l'a créée.</p><p class="big">L'essaim de Dyson enveloppe le Soleil : l'énergie est illimitée. Atteinte en ${hours(t)} depuis la fondation de votre première startup.</p></div>`, buttons: [{ t: 'Continuer à jouer' }] });
  }

  // ---------- évènement à saisir
  function eventBanner(d) { const el = $('#event'); el.hidden = !d; if (!d) return; el.style.setProperty('--c', d.e.col); el.innerHTML = `<span class="tile">${icon(d.e.ic)}</span><span class="t"><b>${esc(d.e.n)}</b><small>${esc(d.gain ? `Encaissez ${val(d.gain, 'E')}` : d.e.d)}</small></span><button class="btn small" data-act="event">Saisir</button><i class="time"></i>`; }

  // ---------- liste des activités
  const effect = u => (u.kind === 'auto' ? `Tâches automatiques · ${lineName(u.line)}` : u.kind === 'boost' ? 'Débloque le bouton Boost' : u.kind === 'spd' ? `Tâches ${u.x}× plus rapides · ${lineName(u.line)}` : u.line === 'all' ? `Tous les gains ×${u.x}` : `Gains ×${u.x} · ${lineName(u.line)}`), lineName = id => E.line(id).n;
  let cards = {};
  function missionOf(k) { for (const m of k === 'E' ? ['M'] : k === 'M' ? ['G', 'D'] : []) if (E.S[m] && E.S[m].ph !== E.PHASE[m]) return m; return null; }
  function specials(k) { // cartes « grande étape » au-dessus de la liste
    const S = E.S, out = [], m = missionOf(k), step = (key, col, ic, title, text, btn, act, ok, id = '') => out.push(`<article class="step" data-step="${key}" style="--c:${col}"><span class="tile">${icon(ic)}</span><div class="t"><h3>${title}</h3><p>${text}</p></div><button class="btn wide${ok ? '' : ' off'}" data-act="${act}" data-id="${id}">${btn}</button>${/^(project|ship|trip)$/.test(key) ? '<span class="bar"><i></i></span>' : ''}</article>`);
    if (k === 'E') {
      if (S.lv.ds >= tune.specLevel && !S.spec) step('spec', '#7a5cff', 'flask', 'Ouvrir une équipe spécialisée', 'Recherche, ingénierie ou infrastructure : le choix vaut jusqu\'à la revente.', 'Choisir la spécialité', 'spec', true);
      if (S.lv.spc > 0 && !S.dir) step('seriesA', '#2a7de1', 'chat', 'Lever une Série A', 'Un campus tout neuf et votre premier modèle de langage.', `Signer · ${val(tune.seriesA, 'E')}`, 'seriesA', E.canSeriesA());
      if (S.lv.frt > 0 && S.dir && !S.agi) step('noReturn', '#c62828', 'mask', 'Franchir le point de non-retour', E.researched('r5') ? 'Il ouvre les technologies interdites. Personne ne reviendra en arrière.' : `Terminez d'abord la recherche « ${DATA.research.find(r => r.id === 'r5').n} ».`, `Franchir · ${val(tune.noReturn, 'E')}`, 'noReturn', E.canNoReturn());
      if (S.agi && S.M && !S.M.done) out.push(`<p class="note">${icon('lock')}<span>Embargo mondial : gains terrestres divisés par 20. Montez en grade sur Mars pour les relancer (actuellement ${E.earthX() < 1 ? '÷' + fmt(1 / E.earthX()) : '×' + fmt(E.earthX())}).</span></p>`);
    } else {
      const X = S[k], D = DATA[k]; if (X.gr < 10) { const c = E.projectCost(k); step('project', D.lines[Math.min(9, X.gr + 1)].col, X.pj ? 'cube' : 'star', `Grand chantier : ${esc(D.projects[X.gr].n)}`, `Grade ${X.gr}/10 · ${esc(D.grades[X.gr])}. ${X.gr < 9 ? `Débloque : ${esc(D.lines[X.gr + 1].n)}.` : 'Le dernier chantier.'} Durée : ${hours(E.projectTime(k))}.`, X.pj ? 'En cours' : `Lancer · ${val(c, k)}`, 'project', !X.pj && X.mc >= c, k); } else out.push(`<p class="note">${icon('check')}<span>${esc(D.grades[10])} : tous les grands chantiers sont terminés.</span></p>`);
    }
    if (m) {
      const X = S[m], D = DATA[m], T = STORY.ship[m];
      if (X.ph === 'trip') step('trip', D.lines[0].col, 'rocket', `En route vers ${T.to}`, 'Le voyage continue même application fermée.', 'Regarder le voyage', 'voyage', true, m);
      else if (X.rk >= 5) step('ship', '#e8573f', 'rocket', T.n, T.ready, T.go, 'launch', true, m);
      else { const c = E.shipCost(m), s = D.ship[X.rk]; step('ship', '#e8573f', 'rocket', `${T.n} <span class="pips">${D.ship.map((_, i) => `<i class="${i < X.rk ? 'ok' : i === X.rk ? 'cur' : ''}"></i>`).join('')}</span>`, `Étape ${X.rk + 1} sur 5 : ${esc(s.n)}. Assemblage : ${hours(s.min * 60)}.`, X.ra ? 'Assemblage en cours' : `Assembler · ${val(c, E.FROM[m])}`, 'ship', !X.ra && E.cash(E.FROM[m]) >= c, m); }
    }
    return out.join('');
  }
  /** Ordre de la liste : la prochaine activité à construire, celles que l'on possède (la plus avancée d'abord), puis le reste. */
  function order(L) { const own = L.filter(l => E.level(l)).reverse(), todo = L.filter(l => !E.level(l)), nx = todo.find(l => !E.lock(l)); return [...(nx ? [nx] : []), ...own, ...todo.filter(l => l !== nx)]; }
  function renderList() {
    const k = E.here(), L = E.world(k).lines.map(l => E.line(l.id)).filter(E.avail), sp = specials(k), key = k + '|' + E.S.spec + '|' + L.map(l => l.id + (E.level(l) ? 1 : 0) + (E.lock(l) || '')).join() + '|' + sp;
    if (key === listKey) return; if (press) return; listKey = key; cards = {};
    $('#list').innerHTML = `<div id="steps">${sp}</div>` + order(L).map(l => { const lk = E.lock(l), own = E.level(l) > 0; return `<article class="line${own ? '' : ' new'}${lk ? ' locked' : ''}" data-line="${l.id}" style="--c:${l.col}"><button class="run" data-act="run" data-id="${l.id}" aria-label="Lancer une tâche : ${esc(l.n)}"><span class="tile">${icon(l.ic)}<span class="lv"></span></span><span class="t"><span class="name">${esc(l.n)}</span><span class="bar"><i></i><span class="gain"></span><span class="left"></span></span><small class="info"></small></span></button><button class="buy" data-act="buy" data-id="${l.id}"><b class="n"></b><span class="cost"></span></button></article>`; }).join('');
    for (const el of document.querySelectorAll('[data-line]')) { const q = s => el.querySelector(s); cards[el.dataset.line] = { el, lv: q('.lv'), bar: q('.bar i'), gain: q('.gain'), left: q('.left'), info: q('.info'), buy: q('.buy'), n: q('.buy .n'), cost: q('.cost') }; }
    updateList();
  }
  const put = (el, v) => { if (el._v !== v) { el._v = v; el.textContent = v; } }, cls = (el, c, v) => { if (el['_' + c] !== v) { el['_' + c] = v; el.classList.toggle(c, v); } };
  function nextTier(lv) { return DATA.milestones.find(m => m > lv) || null; }
  function updateList() {
    for (const id in cards) {
      const c = cards[id], l = E.line(id), lv = E.level(l), lk = E.lock(l), d = E.duration(l), g = E.gain(l), au = E.auto(l), n = E.quantity(l), cost = E.cost(l, n);
      put(c.lv, lv ? fmt(lv) : ''); put(c.gain, lv ? (prefs.perMin ? `${fmt(g / d * 60)} ${unit(l.w)}/min` : val(g, l.w)) : ''); const nx = nextTier(lv);
      put(c.info, !lv ? 'Pas encore construit' : `${fmt(E.staff(lv))} ${E.staff(lv) > 1 ? l.u : 'en poste'}${nx ? ` · palier ${fmt(nx)}` : ''}${au ? ' · auto' : ''}${E.S.mg.includes(id) ? ' · manager' : ''}`);
      put(c.n, lk ? 'Bloqué' : lv ? `+${fmt(n)}` : 'Construire'); put(c.cost, lk === 'mars' ? `grade ${DATA.earth.embargo[id]} · Mars` : lk ? 'recherche requise' : val(cost, l.w)); cls(c.buy, 'off', !!lk || E.cash(l.w) < cost);
    }
  }
  function updateBars() {
    for (const id in cards) { const c = cards[id], l = E.line(id), S = P(l.w), lv = E.level(l), d = lv ? E.duration(l) : 1, runs = lv && S.run[id], p = S.p[id] || 0, fast = E.auto(l) && d < 0.25; const v = runs ? (fast ? 1 : Math.min(1, p / d)) : 0; if (c._p !== v) { c._p = v; c.bar.style.transform = `scaleX(${v})`; } put(c.left, !lv ? '' : !runs ? 'Lancer' : fast ? 'en continu' : seconds(Math.max(0, d - p))); cls(c.el, 'idle', lv > 0 && !runs); }
    for (const el of document.querySelectorAll('[data-step]')) { const s = el.dataset.step, k = E.here(), m = missionOf(k); let v = 0; if (!/^(project|ship|trip)$/.test(s)) continue; if (s === 'project') v = E.projectProgress(k); else if (s === 'ship' && E.S[m] && E.S[m].ra) v = E.S[m].ra.p / (DATA[m].ship[E.S[m].ra.i].min * 60); else if (s === 'trip' && m) v = E.S[m].tp / DATA[m].trip; el.querySelector('.bar i').style.transform = `scaleX(${Math.min(1, v)})`; const b = el.querySelector('.btn'), left = s === 'project' && E.S[k].pj ? E.projectTime(k) * (1 - v) : s === 'ship' && E.S[m] && E.S[m].ra ? DATA[m].ship[E.S[m].ra.i].min * 60 * (1 - v) : null; if (left !== null) put(b, `En cours · ${left < 60 ? seconds(left) : hours(left)}`); }
  }

  // ---------- boutique et carrière : pages redessinées seulement quand leur contenu change
  const pages = {}, nb = h => h.replace(/ ([:;?!»%])(?=[^<>]*<)/g, '\u00a0$1').replace(/« (?=[^<>]*<)/g, '«\u00a0'); function page(sel, html) { html = nb(html); if (pages[sel] === html || press) return; pages[sel] = html; const el = $(sel), open = [...el.querySelectorAll('details[open]')].map(d => d.id); el.innerHTML = html; for (const id of open) { const d = el.querySelector('#' + id); if (d) d.open = true; } }
  const row = (o) => `<article class="row${o.ok ? ' ok' : ''}${o.done ? ' done' : ''}" style="--c:${o.col || 'var(--accent)'}"><span class="tile">${icon(o.ic || 'star')}</span><span class="t"><b>${esc(o.n)}</b><small>${esc(o.d)}</small>${o.bar != null ? `<span class="bar"><i style="transform:scaleX(${o.bar})"></i></span>` : ''}</span>${o.done ? `<span class="tick">${icon('check')}</span>` : o.btn ? `<button class="btn small${o.ok ? '' : ' off'}" data-act="${o.act}" data-id="${o.id}">${esc(o.btn)}</button>` : ''}</article>`;
  function renderShop() {
    const k = E.here(), S = E.S; if (k !== 'E' && shopTab === 'research') shopTab = 'up'; const seg = [['up', 'Améliorations'], ...(k === 'E' ? [['research', 'Recherche']] : []), ['club', k === 'E' ? 'Club' : DATA[k].txt.club]];
    let h = `<div class="seg" role="tablist">${seg.map(([id, n]) => `<button role="tab" aria-selected="${shopTab === id}" data-act="shop" data-id="${id}">${n}</button>`).join('')}</div>`;
    if (shopTab === 'up') {
      const L = E.upgradesOpen(k), own = P(k).up; if (E.canBuyAll(k)) h += '<button class="btn wide" data-act="buyall">Tout acheter</button>';
      h += L.length ? L.slice(0, 24).map(u => { const l = u.line === 'all' ? null : E.line(u.line); return row({ n: u.n, d: effect(u), ic: u.kind === 'auto' ? 'auto' : u.kind === 'spd' ? 'fast' : u.kind === 'boost' ? 'bolt' : l ? l.ic : 'spark', col: l && l.col, ok: E.cash(k) >= u.cost, btn: val(u.cost, k), act: 'upgrade', id: u.id }); }).join('') : '<p class="empty">Tout est acheté pour l\'instant. De nouvelles améliorations arrivent avec les prochaines activités.</p>';
      if (L.length > 24) h += `<p class="empty">${L.length - 24} autres améliorations à venir.</p>`;
      if (own.length) h += `<details id="owned"><summary>Acquises (${own.length})</summary>${E.world(k).ups.filter(u => own.includes(u.id)).map(u => row({ n: u.n, d: effect(u), ic: 'check', done: true })).join('')}</details>`;
    } else if (shopTab === 'research') {
      h += '<p class="lead">Une recherche à la fois. Elle avance en temps réel, même application fermée. Les découvertes sont gardées pour toujours.</p>'; const nx = E.researchNext();
      h += DATA.research.map(r => { const done = E.researched(r.id), cur = S.rs && S.rs.id === r.id, is = nx && nx.id === r.id; return row({ n: r.n, d: cur ? `${r.d} · encore ${hours(Math.max(0, r.sec - S.rs.p) + 59)}` : `${r.d} · ${hours(r.sec)}`, ic: 'flask', col: '#7a5cff', done, bar: cur ? Math.min(1, S.rs.p / r.sec).toFixed(3) : null, ok: is && !S.rs, btn: is && !cur ? 'Lancer' : '', act: 'research', id: r.id }); }).join('');
    } else if (k === 'E') {
      h += `<p class="lead">Atouts payés en points de réputation, gardés même après une revente. Un point dépensé ne donne plus son bonus de ${Math.round(tune.repBonus * 100)} %.</p><p class="wallet">Points disponibles <b>${fmt(E.repFree())}</b></p>`;
      h += DATA.club.map(u => row({ n: u.n, d: u.d, ic: u.ic, col: u.col, done: E.hasClub(u.id), ok: E.repFree() >= u.cost, btn: `${fmt(u.cost)} pts`, act: 'club', id: u.id })).join('') + '<h2>Managers</h2><p class="lead">Un responsable par équipe : ses gains sont multipliés par 3. Gardés jusqu\'à une fusion.</p>';
      h += DATA.managers.map(m => { const l = E.line(m.line); return row({ n: `${m.n} · ${m.role}`, d: `« ${m.q} » ${l.n} ×${tune.managerX}`, ic: 'man', col: l.col, done: S.mg.includes(m.line), ok: E.repFree() >= m.cost, btn: `${fmt(m.cost)} pts`, act: 'hire', id: m.line }); }).join('');
    } else {
      const T = DATA[k].txt; h += `<p class="lead">${esc(T.cl)}</p><p class="wallet">${esc(T.pn)} <b>${fmt(E.ppFree(k))}</b></p>` + DATA[k].perks.map(u => row({ n: u.n, d: u.d, ic: u.ic, col: u.col, done: E.hasPerk(k, u.id), ok: E.ppFree(k) >= u.cost, btn: `${fmt(u.cost)} pts`, act: 'perk', id: u.id })).join('');
    }
    page('#shop', h);
  }
  const stat = ([n, v]) => `<div><dt>${esc(n)}</dt><dd>${esc(v)}</dd></div>`, figs = L => `<dl class="figs">${L.map(stat).join('')}</dl>`;
  function chart() { // revenu moyen par minute, échelle logarithmique
    const H = E.S.hist.filter(h => h[1] > 0).slice(-180); if (H.length < 3) return '<p class="empty">La courbe apparaît après quelques minutes de jeu.</p>'; const lo = Math.log10(Math.min(...H.map(h => h[1]))), hi = Math.max(lo + 0.5, Math.log10(Math.max(...H.map(h => h[1])))), x = i => (i / (H.length - 1) * 300).toFixed(1), y = v => (84 - (Math.log10(v) - lo) / (hi - lo) * 76).toFixed(1), pts = H.map((h, i) => `${x(i)},${y(h[1])}`).join(' ');
    return `<figure class="chart"><svg viewBox="0 0 300 90" preserveAspectRatio="none" role="img" aria-label="Revenu par seconde, de ${fmt(H[0][1])} à ${fmt(H[H.length - 1][1])} euros"><polygon points="0,90 ${pts} 300,90"/><polyline points="${pts}"/></svg><figcaption><span>${val(H[0][1], 'E')}/s</span><span>maintenant ${val(H[H.length - 1][1], 'E')}/s</span></figcaption></figure>`;
  }
  function renderCareer() {
    const k = E.here(), S = E.S; let h = '';
    if (k === 'E') {
      const g = E.repGain(), fr = E.repFree();
      h += `<section class="card"><h2>Revendre la startup</h2><p>Repartez de zéro avec une réputation qui augmente tous vos gains, pour toujours.</p>${figs([['Réputation', fmt(fr)], ['À gagner', '+' + fmt(g)], ['Bonus ensuite', `+${fmt(Math.round((fr + g) * tune.repBonus * 100))} %`]])}<p class="next">Prochain point à ${val(E.repNextAt(), 'E')} gagnés avec cette startup (actuellement ${val(S.total, 'E')}).</p><button class="btn wide${g ? '' : ' off'}" data-act="prestige">Revendre et refonder</button></section>`;
      if (S.pres > 0 || S.parts > 0) { const pg = E.partsGain(), ok = E.researched('r6'); h += `<section class="card"><h2>Fusionner en conglomérat</h2><p>Chaque part multiplie les gains et accélère les tâches de 10 %. Réputation, Club et managers repartent de zéro.</p>${figs([['Parts', fmt(S.parts)], ['À gagner', '+' + fmt(pg)], ['Multiplicateur', `×${fmt(1 + S.parts + pg)}`]])}<p class="next">${ok ? `Prochaine part à ${fmt(100 * (pg + 1) ** 3)} points de réputation gagnés (actuellement ${fmt(S.rep)}).` : `Nécessite la recherche « ${esc(DATA.research.find(r => r.id === 'r6').n)} ».`}</p><button class="btn wide${E.canMerge() ? '' : ' off'}" data-act="merge">Fusionner</button></section>`; }
      const D = E.dailyInfo(); h += `<section class="card"><h2>Défi du jour</h2><p>${esc(D.n)} : ${fmt(D.v)} / ${fmt(D.goal)}</p><span class="bar"><i style="transform:scaleX(${(D.v / D.goal).toFixed(3)})"></i></span><button class="btn wide${D.done && !D.claimed ? '' : ' off'}" data-act="daily">${D.claimed ? 'Récompense encaissée, à demain' : 'Encaisser 15 min de gains et ×2 pendant 5 min'}</button></section>`;
      h += `<h2>Revenus</h2>${chart()}` + figs([['Startup', estab()], ['Gagné avec cette startup', val(S.total, 'E')], ['Gagné en carrière', val(S.life, 'E')], ['Revenu automatique', `${val(E.rate('E', true), 'E')}/s`], ['Tâches effectuées', fmt(S.gardes)], ['Améliorations', `${S.up.length} / ${DATA.earth.ups.length}`], ['Coffre hors ligne', hours(E.vault())], ['Reventes', fmt(S.pres)], ...(S.best ? [['Singularité atteinte en', hours(S.best)]] : [])]);
      if (S.runs.length) h += `<h2>Historique des reventes</h2><div class="scroll"><table><tr><th>Date</th><th>Durée</th><th>Gagné</th><th>Points</th></tr>${S.runs.slice(-10).reverse().map(r => `<tr><td>${new Date(r.t).toLocaleDateString('fr-FR')}</td><td>${hours(r.d)}</td><td>${val(r.tot, 'E')}</td><td>+${fmt(r.g)}</td></tr>`).join('')}</table></div>`;
    } else {
      const T = DATA[k].txt, X = S[k], g = E.ppGain(k), fr = E.ppFree(k); h += `<section class="card"><h2>${esc(T.pt)}</h2><p>${esc(T.pd)}</p>${figs([[T.pn, fmt(fr)], ['À gagner', '+' + fmt(g)], ['Bonus ensuite', `+${fmt(Math.round((fr + g) * tune.ppBonus * 100))} %`]])}<p class="next">Prochain point à ${val(E.ppNextAt(k), k)} produits au total (actuellement ${val(X.life, k)}).</p><button class="btn wide${g ? '' : ' off'}" data-act="planet">${esc(T.btn)}</button></section>`;
      h += figs([['Grade', `${X.gr}/10 · ${DATA[k].grades[X.gr]}`], ['Produit ici', val(X.tot, k)], ['Produit en carrière', val(X.life, k)], ['Revenu automatique', `${val(E.rate(k, true), k)}/s`], ['Améliorations', `${X.up.length} / ${DATA[k].ups.length}`], ['Bonus sur Terre', `×${fmt(2 ** X.gr)}`], ...(k === 'D' ? [['Soleil couvert', `${(E.sunCover() * 100).toFixed(1).replace('.', ',')} %`]] : [])]);
    }
    const L = E.world(k).lines.map(l => E.line(l.id)).filter(l => E.level(l) > 0); h += `<h2>Détail des activités</h2><div class="scroll"><table><tr><th>${k === 'E' ? 'Équipe' : esc(DATA[k].txt.col)}</th><th>Niv.</th><th>Par tâche</th><th>Durée</th><th>${unit(k)}/s</th></tr>${L.map(l => `<tr><td>${esc(l.n)}</td><td>${fmt(E.level(l))}</td><td>${fmt(E.gain(l))}</td><td>${seconds(E.duration(l))}</td><td>${fmt(E.gain(l) / E.duration(l))}</td></tr>`).join('')}</table></div>`;
    const Ac = DATA.achievements.filter(a => E.achOf(a.id) === k), got = Ac.filter(a => S.ach.includes(a.id)).length; h += `<h2>Succès <small>${got} / ${Ac.length} · +${Math.round(got * tune.achBonus * 100)} % de gains</small></h2><ul class="achs">${Ac.map(a => `<li class="${S.ach.includes(a.id) ? 'got' : ''}">${icon(S.ach.includes(a.id) ? 'star' : 'lock')}<span><b>${esc(a.n)}</b><small>${esc(a.d)}</small></span></li>`).join('')}</ul>`;
    h += archipel(k); page('#career', h);
  }
  const renderGalaxy = () => page('#galaxy', Ga.render());
  const renderDesk = () => page('#desk', Pu.render());
  const renderCity = () => page('#city', M.render());

  // ---------- archipel : îles, album, vue à bord, photo
  const isleName = (k, i) => E.isleName(k, i) || Cites.name(k, i);
  function archipel(k) {
    const n = E.S.seen[k], M = DATA.monuments, got = E.S.mon, A1 = Cites.album(k), seenA = A1.filter(a => n > a.isle); let h = '';
    if (n > 1) h += `<h2>Vos îles <small>${n} / ${Cites.count(k)}</small></h2>` + Array.from({ length: Math.min(n, world.map.isles.length) }, (_, i) => `<article class="row ok isle"><button class="t" data-act="seeisle" data-id="${i}"><b>${esc(isleName(k, i))}</b><small>${esc(Cites.sites(k, i, n).filter(m => m.kind !== 'gare' && m.kind !== 'aero').map(m => Cites.siteName(k, m.kind)).join(', ') || (i ? 'Quartiers' : 'Vos business et vos monuments'))}</small></button><button class="btn small ghost" data-act="rename" data-id="${i}">Renommer</button></article>`).join('');
    h += `<h2>Album des monuments <small>${got.length} / ${M.length} · +${Math.round(got.length * tune.monumentBonus * 100)} % de gains</small></h2><ul class="achs">${M.map(m => `<li class="${got.includes(m.id) ? 'got' : ''}">${icon(got.includes(m.id) ? 'column' : 'lock')}<span><b>${esc(m.n)}</b><small>${esc(m.d)}</small></span></li>`).join('')}</ul>`;
    return h + `<h2>Grands lieux <small>${seenA.length} / ${A1.length}</small></h2><ul class="achs">${A1.map(a => `<li class="${n > a.isle ? 'got' : ''}">${icon(n > a.isle ? 'isle' : 'lock')}<span><b>${n > a.isle ? esc(a.n) : 'À découvrir'}</b><small>${a.isle ? `Dès l'île n° ${a.isle + 1}` : 'Île du centre'}</small></span></li>`).join('')}</ul>`;
  }
  const NEWS = { 2: k => `Un pont la relie à la ville, et ${{ E: 'le métro aérien', M: 'le train sous tube', G: 'la télécabine', D: 'la capsule' }[k]} fait le tour des deux îles.`, 3: k => `Chaque île a maintenant ${{ E: 'son aéroport', M: 'son astroport', G: 'sa base aérienne', D: 'son pont d\'envol' }[k]}.`, 4: k => ({ E: 'Elle ouvre le port : cargos, ferries et voiliers.', M: 'Elle ouvre le relais des convois des sables.', G: 'Elle ouvre le port des glaces et ses brise-glace.', D: 'Elle ouvre le quai de fret et ses remorqueurs.' }[k]) };
  /** Boîte pour nommer l'île i ; fresh : elle vient d'apparaître. */
  function christen(i, fresh) {
    const k = E.here(), base = Cites.name(k, i), done = () => { const v = $('#christen input').value.trim(); E.nameIsle(k, i, v === base ? '' : v); save(); if (fresh) toast(`Bienvenue sur ${isleName(k, i)}`); };
    ask({ title: fresh ? 'Une nouvelle île !' : 'Renommer l\'île', text: fresh ? `${NEWS[i + 1] ? NEWS[i + 1](k) + ' ' : ''}Comment s'appelle-t-elle ?` : 'Laissez vide pour reprendre le nom d\'origine.', body: `<form id="christen"><input type="text" maxlength="${E.NAME_MAX}" value="${esc(isleName(k, i))}" aria-label="Nom de l'île" autocomplete="off"></form>`, buttons: [...(fresh ? [] : [{ t: 'Annuler', cls: 'ghost' }]), { t: fresh ? 'Baptiser' : 'Enregistrer', fn: done }] });
  }
  /** Fête les îles apparues depuis la dernière fois ; s'il y en a plusieurs, seulement la dernière. */
  function watchIsles() {
    if (cine || voyageOf || mode || current || queue.length || world.opening || !world.map) return; const k = E.here(), n = world.map.isles.length; if (n <= E.S.seen[k]) return; E.isles(k, n); if (demo && !Q.has('fete')) return;
    wake(); sel = null; toast(`${Cites.name(k, n - 1)} sort ${{ E: 'de l\'eau', M: 'de la poussière', G: 'de la glace', D: 'du chantier' }[k]} !`, '#ffb020'); world.inaugurate(n - 1, () => { if (E.here() === k && !cine) christen(n - 1, true); }); save();
  }
  /** Cargaisons à toucher et décor des évènements en ville, une fois par seconde. */
  function watchCity() {
    const fx = E.FX.some(f => f.id === 'city'); if (fx && cityId && !world.party) world.festival(cityId); else if (!fx && world.party) { world.festival(null); cityId = null; }
    if (!world.crate && !E.cargoLeft() && E.S.seen[E.here()] > 1 && !world.opening) { const L = ['train', 'plane', 'boat'].filter(t => world.vehicles(t)); if (L.length) world.cargo(L[Math.floor(rng() * L.length)]); }
  }
  let spotT = 0; const vehicleName = t => (t === 'ufo' ? 'Votre soucoupe' : Reseau.NAMES[t][E.here()]);
  /** Étiquette de ce que l'on vient de toucher : véhicule, grand lieu, monument ou île. */
  function showSpot(s) {
    const el = $('#spot'), k = E.here(); if (!s || mode || calm) { el.hidden = true; return; } if (s.type === 'walker') { el.hidden = true; M.person(s.j); return; } sel = null; updatePlaque(); const m = s.type === 'monument' && DATA.monuments.find(x => x.id === s.id), [n, d, ic] = s.type === 'big' ? M.big(s.isle) : m ? [m.n, `${m.d} · +${Math.round(tune.monumentBonus * 100)} % de gains`, 'column'] : s.type === 'vehicle' ? [vehicleName(s.kind), 'En service', 'ride'] : s.type === 'site' ? [Cites.siteName(k, s.kind), isleName(k, s.isle), 'isle'] : [isleName(k, s.isle), `Île n° ${s.isle + 1}`, 'isle'];
    el.innerHTML = `<span class="tile">${icon(ic)}</span><span class="t"><b>${esc(n)}</b><small>${esc(d)}</small></span>${s.type === 'vehicle' ? `<button class="btn small" data-act="ride" data-id="${s.kind}:${s.i}">Monter à bord</button>` : ''}`; el.hidden = false; spotT = 6;
  }
  function setMode(m) { mode = m; for (const c of ['ride', 'photo', 'gal', 'tour']) document.body.classList.toggle(c, m === c); $('#spot').hidden = true; sel = null; wake(); }
  const rideKinds = () => ['car', 'train', 'plane', 'boat', 'ufo'].filter(t => world.vehicles(t));
  /** Monte dans un véhicule : « train:2 », « car » ou rien (le plus intéressant du moment). */
  function board(id) {
    const L = rideKinds(); if (!L.length) { toast('Aucun véhicule ici pour l\'instant : la capsule arrive avec la 2e île'); return; } const [t, i] = String(id || '').split(':'), kind = L.includes(t) ? t : L.includes('train') ? 'train' : L[0];
    if (!world.ride(kind, +i || 0)) return; E.did('ride'); if (mode !== 'ride') { closeVoyage(); setMode('ride'); } $('#rideT').textContent = vehicleName(kind); $('#rideK').innerHTML = L.length > 1 ? L.map(x => `<button data-act="ride" data-id="${x}" aria-selected="${x === kind}">${esc(vehicleName(x))}</button>`).join('') : ''; $('#rideK').hidden = L.length < 2;
  }
  function openPhoto() { setMode('photo'); shotHour = null; shotSky = null; $('#photoH').hidden = !world.cycle; $('#photoH input').value = world.hour; skyLabel(); }
  const skies = () => Meteo.LIST[E.here()].map(x => x[0]), skyLabel = () => { $('#photoW').hidden = skies().length < 2; $('#photoW').textContent = shotSky && shotSky !== 'clair' ? Meteo.NAMES[shotSky] : shotSky ? 'Temps clair' : 'Météo auto'; };
  async function shoot() {
    const f = $('#flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); A.sfx('shot'); const blob = await world.photo(); if (!blob) { toast('La photo n\'a pas pu être enregistrée'); return; } E.S.photos++; E.did('photo');
    const name = `idle-ia-${new Date().toLocaleString('sv').replace(/[: ]/g, '-')}.png`, file = new File([blob], name, { type: 'image/png' }); if (matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 20000); toast('Photo enregistrée');
  }
  $('#photoH input').addEventListener('input', ev => { shotHour = +ev.target.value; world.light(); });
  /** Noms des îles au-dessus d'elles, quand la vue est assez reculée ; un nom qui en couvrirait un autre attend que l'on s'approche. */
  const tags = []; function drawNames() {
    if (mode === 'gal') { const L = world.carte.names(), box = $('#names'); while (tags.length < L.length) { const d = document.createElement('span'); box.append(d); tags.push(d); } tags.forEach((d, i) => { const p = L[i]; if (d.hidden !== !p) d.hidden = !p; if (p) { put(d, Ga.names(p.id)); d.style.transform = `translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%)`; } }); return; }
    const on = world.map && world.map.isles.length > 1 && world.view.zoom > 1.3 && !mode && !cine && !voyageOf && !calm, L = on ? world.isles() : [], box = $('#names'); while (tags.length < L.length) { const d = document.createElement('span'); box.append(d); tags.push(d); }
    const kept = []; tags.forEach((d, i) => { let p = L[i]; if (p) { const w = isleName(E.here(), i).length * 3.9 + 12; if (kept.some(q => Math.abs(q[0] - p[0]) < q[2] + w && Math.abs(q[1] - p[1]) < 24)) p = null; else kept.push([p[0], p[1], w]); } if (d.hidden !== !p) d.hidden = !p; if (p) { put(d, isleName(E.here(), i)); d.style.transform = `translate(${p[0].toFixed(1)}px,${p[1].toFixed(1)}px) translate(-50%,-50%)`; } });
  }

  // ---------- bandeau du haut, fiche du bâtiment touché
  const QTY = [['1', '×1'], ['10', '×10'], ['100', '×100'], ['next', 'Palier'], ['max', 'Max']];
  function updateHud() {
    const k = E.here(), r = E.rate(k, true); $('#galaxyB').hidden = !E.S.x.on; cls($('#galaxyB'), 'dot', Ga.dot()); if (mode === 'gal') { const [a, b, c, d] = Ga.hud(); put($('#money'), a); put($('#unit'), b); put($('#rate'), c); put($('#place'), d); $('#rep').hidden = true; $('#clock').hidden = true; for (const q of document.querySelectorAll('#qty button')) cls(q, 'on', q.dataset.id === E.S.qty); return; } put($('#money'), fmt(E.cash(k))); put($('#unit'), unit(k)); put($('#rate'), r > 0 ? `${val(r, k)}/s` : 'Touchez un bâtiment'); const hh = world.hour, sky = world.meteo.name; $('#clock').hidden = !world.cycle && !sky; put($('#clock'), [world.cycle ? `${String(Math.floor(hh)).padStart(2, '0')}:${String(Math.floor(hh * 6 % 6) * 10).padStart(2, '0')}` : '', sky].filter(Boolean).join(' · ')); $('#ride').hidden = !rideKinds().length;
    put($('#place'), k === 'E' ? estab() : `${DATA[k].name} · ${DATA[k].grades[E.S[k].gr]}`); const rep = k === 'E' ? E.repFree() : E.ppFree(k); $('#rep').hidden = !rep; put($('#repN'), rep ? `${fmt(rep)} pts` : '');
    $('#travel').hidden = !(E.S.M && E.S.M.ph === 'mars'); $('#boost').hidden = !E.boostOwned(); for (const b of document.querySelectorAll('#qty button')) cls(b, 'on', b.dataset.id === E.S.qty); put($('#per'), prefs.perMin ? '/min' : '/tâche');
    const fx = E.FX.map(f => `<span style="--c:${f.col}">${esc(f.n)} <b>${f.k === 'auto' ? 'auto' : '×' + String(f.x).replace('.', ',')}</b> ${Math.ceil(f.left)} s</span>`).join(''); if ($('#fx')._h !== fx) $('#fx').innerHTML = $('#fx')._h = fx;
    const up = E.upgradesOpen(k).some(u => E.cash(k) >= u.cost), rs = k === 'E' && !E.S.rs && !!E.researchNext(); cls($('#tShop'), 'dot', up || rs); cls($('#tCity'), 'dot', M.dot()); cls($('#tDesk'), 'dot', !!Pu.dot()); cls($('#tCareer'), 'dot', (k === 'E' ? E.repGain() > Math.max(4, E.S.rep * 0.5) : E.ppGain(k) > 0) || (k === 'E' && E.dailyInfo().done && !E.dailyInfo().claimed));
    put($('#playN'), { E: 'Startup', M: 'Colonie', G: 'Base', D: 'Station' }[k]); updatePlaque();
  }
  function updatePlaque() {
    const el = $('#plaque'); if (!sel || !E.avail(E.line(sel)) || E.line(sel).w !== E.here()) { el.hidden = true; return; } el.hidden = false;
    const l = E.line(sel), lv = E.level(l), lk = E.lock(l), n = E.quantity(l), c = E.cost(l, n); el.style.setProperty('--c', l.col); if (el._id !== sel + l.ic) { el._id = sel + l.ic; el.innerHTML = `<span class="tile">${icon(l.ic)}</span><span class="t"><b></b><small></small></span><button class="buy" data-act="buy"><b></b><span></span></button>`; } const b = el.querySelector('.buy'); b.dataset.id = sel;
    put(el.querySelector('.t b'), l.n); put(el.querySelector('.t small'), lv ? `Niv. ${fmt(lv)} · ${val(E.gain(l), l.w)} en ${seconds(E.duration(l))}` : 'À construire'); put(b.querySelector('b'), lk ? 'Bloqué' : lv ? `+${fmt(n)}` : 'Construire'); put(b.querySelector('span'), lk ? '' : val(c, l.w)); cls(b, 'off', !!lk || E.cash(l.w) < c);
  }
  function pick(id) { if (calm || mode) return; $('#spot').hidden = true; const l = E.line(id); sel = id; selT = 7; if (E.level(l)) { if (E.run(id)) A.sfx('buy'); else world.focus(id); } updatePlaque(); const c = cards[id]; if (c && tab === 'play' && !wide) { const box = $('#scroll'), a = c.el.getBoundingClientRect(), b = box.getBoundingClientRect(); if (a.top < b.top || a.bottom > b.bottom) box.scrollBy({ top: a.top - b.top - 40, behavior: 'smooth' }); c.el.classList.remove('flash'); void c.el.offsetWidth; c.el.classList.add('flash'); } }

  // ---------- actions
  function setTab(t) { tab = t; for (const [id, n] of [['#list', 'play'], ['#shop', 'shop'], ['#city', 'city'], ['#desk', 'desk'], ['#career', 'career']]) $(id).hidden = t !== n; $('#bar').hidden = t !== 'play'; $('#goal').hidden = t !== 'play'; for (const b of document.querySelectorAll('nav button')) b.setAttribute('aria-current', b.dataset.id === t ? 'page' : 'false'); $('#scroll').scrollTop = 0; dirty = true; refresh(); }
  function openSpec() { ask({ title: 'Ouvrir une équipe spécialisée', text: 'Vos data scientists restent en poste. Choisissez la spécialité de la nouvelle équipe : le choix vaut jusqu\'à la revente de la startup.', body: Object.entries(DATA.earth.specs).map(([id, s]) => `<button class="opt" data-act="setspec" data-id="${id}" style="--c:${s.col}"><span class="tile">${icon(s.ic)}</span><span class="t"><b>${s.full}</b><small>${s.d}</small><em>${s.fx}</em></span></button>`).join(''), buttons: [{ t: 'Plus tard', cls: 'ghost' }] }); }
  function openTravel() {
    const S = E.S, k = E.here(), L = [['earth', 'E', 'Terre', 'globe', '#2a7de1', `${estab()} · votre empire d'IA`], ['mars', 'M', 'Mars', 'dome', '#e0703a'], ['gan', 'G', 'Ganymède', 'drop', '#3fb6d8'], ['ssa', 'D', 'Station SSA', 'sat', '#ffb02e']].filter(d => d[1] === 'E' || S[d[1]]);
    ask({ title: 'Voyage', text: 'Choisissez votre destination.', body: L.map(([loc, w, n, ic, col, t]) => { const ok = E.open(w), cur = w === k; return `<button class="opt" data-act="goto" data-id="${loc}" style="--c:${col}"${cur || !ok ? ' disabled' : ''}><span class="tile">${icon(ic)}</span><span class="t"><b>${n}</b><small>${esc(t || (ok ? `Grade ${S[w].gr}/10 · ${DATA[w].grades[S[w].gr]}` : 'Pas encore atteinte'))}</small>${cur ? '<em>Vous êtes ici</em>' : ''}</span></button>`; }).join(''), buttons: [{ t: 'Rester ici', cls: 'ghost' }] });
  }
  const GFX = { auto: 'automatiques', high: 'complets', light: 'légers' }, sw = (id, n, v) => `<button class="set" data-act="pref" data-id="${id}"><span>${n}</span><b>${v}</b></button>`, yes = v => (v ? 'oui' : 'non');
  const settingsBody = () => sw('sound', 'Sons', yes(prefs.sound)) + sw('music', 'Musique', yes(prefs.music)) + Cf.settings() + sw('gfx', 'Graphismes', GFX[prefs.gfx]) + sw('eco', 'Économie de batterie', yes(prefs.eco)) + sw('sleep', 'Mode contemplation après 30 s', yes(prefs.sleep)) + sw('rest', 'Conseil de pause', yes(prefs.rest)) + sw('live', 'Mode direct', yes(prefs.live)) + sw('cats', 'Catastrophes', E.S.c.calm ? 'non' : 'oui') + sw('sci', 'Grands nombres', prefs.sci ? '1,2e15' : '1,2 Bn') + (C ? `<button class="set" data-act="account"><span>Compte</span><b class="cut">${C.user ? esc(C.user.email) : store.get(KNOWN_KEY) ? 'se connecter' : 'créer ou se connecter'}</b></button>` : '') + '<button class="set" data-act="backup"><span>Exporter ou importer la partie</span></button>' + (kept().length ? `<button class="set" data-act="kept"><span>Parties remplacées</span><b>${kept().length}</b></button>` : '') + '<button class="set" data-act="tuto"><span>Revoir le tutoriel</span></button><button class="set danger" data-act="wipe"><span>Effacer toute la progression</span></button>' + `<p class="foot">Partie sauvegardée sur cet appareil${C && C.user ? ' et sur votre compte' : ''}. Version ${esc(window.BUILD)}.</p>`;
  const openSettings = () => ask({ id: 'settings', title: 'Paramètres', body: settingsBody(), buttons: [{ t: 'Fermer', cls: 'ghost' }] });
  function openBackup() { ask({ title: 'Exporter ou importer', text: 'Copiez ce texte pour garder votre partie ailleurs, ou collez-en un autre puis importez-le. Une partie d\'Idle IA (l\'ancienne version) fonctionne aussi.', body: `<textarea id="saveText" rows="5" spellcheck="false" aria-label="Texte de la sauvegarde">${esc(btoa(unescape(encodeURIComponent(E.save()))))}</textarea>`, buttons: [{ t: 'Fermer', cls: 'ghost' }, { t: 'Copier', fn: () => { const t = $('#saveText').value; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Partie copiée'), () => toast('Copie refusée par le navigateur : sélectionnez le texte à la main')); } }, { t: 'Importer', fn: () => importSave($('#saveText').value.trim()) }] }); }
  function importSave(t) {
    let d = null; try { d = JSON.parse(t[0] === '{' ? t : decodeURIComponent(escape(atob(t)))); } catch (e) { /* illisible */ } const back = E.save();
    if (!d || !E.load(d)) { toast('Ce texte n\'est pas une partie lisible. Rien n\'a changé.'); return; } const S = E.S, sum = `${val(S.money, 'E')}, ${plural(S.rep, 'point')} de réputation, ${plural(S.pres, 'revente')}`; E.load(JSON.parse(back));
    ask({ title: 'Remplacer votre partie ?', text: `La partie importée : ${sum}. Votre partie actuelle ira dans les réglages, sous « Parties remplacées ».`, buttons: [{ t: 'Annuler', cls: 'ghost' }, { t: 'Remplacer', fn: () => { keep(JSON.parse(back)); E.load(d); resume(); save(); toast('Partie importée'); } }] });
  }
  const tutorial = short => (short ? DATA.tuto.slice(0, 1) : DATA.tuto).forEach(([title, text], i) => ask({ title, text: text.replace('Touchez une équipe', 'Touchez un bâtiment ou sa ligne'), buttons: [...(!i && C && !C.user && E.S.life < 1 ? [{ t: 'J\'ai déjà un compte', cls: 'ghost plain', fn: () => openAccount('in', true) }] : []), { t: !short && i < DATA.tuto.length - 1 ? 'Suivant' : 'Jouer' }] }));
  function applyGfx() { const cheap = Q.get('render') === 'cheap'; world.quality(!cheap && prefs.gfx !== 'light', prefs.eco && prefs.gfx !== 'high'); slow = 0; }
  const ACT = {
    ...M.act, ...Ga.act, ...Pu.act, ...Mo.act, ...Cf.act, ...Es.act,
    run: id => { if (!E.level(E.line(id))) { ACT.buy(id); return; } if (E.run(id)) A.sfx('buy'); }, buy: id => { const l = E.line(id); if (!E.buy(id) && !E.lock(l)) { A.sfx('cd'); toast(`Il manque ${val(E.cost(l, E.quantity(l)) - E.cash(l.w), l.w)}`); } if (sel === id) selT = 7; },
    upgrade: id => { if (!E.upgrade(id)) toast('Pas encore assez pour cette amélioration'); }, buyall: () => E.buyAll(E.here()), research: () => E.research(), club: id => { if (!E.buyClub(id)) toast('Pas assez de points de réputation'); }, hire: id => { if (!E.hire(id)) toast('Pas assez de points de réputation'); }, perk: id => { if (!E.buyPerk(E.here(), id)) toast('Pas assez de points'); },
    spec: openSpec, setspec: id => { closeDialog(-1); E.chooseSpec(id); }, seriesA: () => E.seriesA() || toast(`Il faut ${val(tune.seriesA, 'E')}`), noReturn: () => { if (!E.noReturn()) toast(E.researched('r5') ? `Il faut ${val(tune.noReturn, 'E')}` : 'Une recherche manque encore'); },
    project: k => { if (!E.S[k].pj && !E.project(k)) toast(`Il faut ${val(E.projectCost(k), k)}`); }, ship: k => { if (!E.S[k].ra && !E.shipStep(k)) toast(`Il faut ${val(E.shipCost(k), E.FROM[k])}`); }, launch: k => E.launch(k), voyage: k => openVoyage(k), closevoyage: () => closeVoyage(), skip: () => world.skip(),
    prestige: () => { const g = E.repGain(); if (!g) { toast(`Il faut avoir gagné ${val(E.repNextAt(), 'E')}`); return; } ask({ title: `Nouvelle aventure : ${DATA.earth.estab[Math.min(E.S.pres + 1, 5)]}`, text: `Vous gagnez ${plural(g, 'point')} de réputation (bonus total +${fmt(Math.round((E.repFree() + g) * tune.repBonus * 100))} % sur tous les gains). Budget, équipes, modèles, améliorations et spécialisation repartent de zéro.`, buttons: [{ t: 'Continuer ici', cls: 'ghost' }, { t: 'Revendre et refonder', fn: () => { E.prestige(); save(); } }] }); },
    merge: () => { if (!E.canMerge()) return; const g = E.partsGain(); ask({ title: 'Fusionner en conglomérat ?', text: `Vous gagnez ${plural(g, 'part')} du conglomérat. Chaque part multiplie les gains et la réputation gagnée (×${1 + E.S.parts + g} au total) et accélère les tâches de 10 %. Réputation, achats du Club et managers repartent de zéro. Succès, recherche et records sont gardés.`, buttons: [{ t: 'Pas encore', cls: 'ghost' }, { t: 'Fusionner', fn: () => { E.merge(); save(); } }] }); },
    planet: () => { const k = E.here(), g = E.ppGain(k), T = DATA[k].txt; if (!g) { toast(`Il faut avoir produit ${val(E.ppNextAt(k), k)}`); return; } ask({ title: T.pt, text: `${T.pm} Vous gagnez ${plural(g, 'point')} (${T.pn.toLowerCase()}) : bonus total +${fmt(Math.round((E.ppFree(k) + g) * tune.ppBonus * 100))} % ${T.of}. ${T.rs}`, buttons: [{ t: 'Pas encore', cls: 'ghost' }, { t: T.btn, fn: () => { E.planetPrestige(k); save(); } }] }); },
    daily: () => E.claimDaily(), event: () => E.takeEvent(), tab: id => { if (wide) setWide(false); setTab(id); }, shop: id => { shopTab = id; renderShop(); }, qty: id => { E.S.qty = id; updateList(); updateHud(); }, per: () => { prefs.perMin = !prefs.perMin; savePrefs(); updateList(); updateHud(); },
    ride: board, ridenext: () => { const r = world.riding; if (r) board(`${r.kind}:${r.i + 1}`); }, rideoff: () => { world.ride(null); setMode(''); }, photo: openPhoto, photooff: () => { setMode(''); world.light(); }, shoot: () => shoot(), photosky: () => { const L = skies(); shotSky = L[(L.indexOf(shotSky) + 1) % L.length]; skyLabel(); },
    rename: i => christen(+i), seeisle: i => { world.goIsle(+i); if (innerWidth < 900) $('#scroll').scrollTop = 0; },
    travel: openTravel, goto: loc => { closeDialog(-1); E.travel(loc); }, settings: openSettings, wide: () => setWide(!wide), boost: () => boost(),
    pref: id => { if (Cf.pref(id)) { /* fait */ } else if (id === 'gfx') { prefs.gfx = { auto: 'high', high: 'light', light: 'auto' }[prefs.gfx]; applyGfx(); } else if (id === 'eco') { prefs.eco = !prefs.eco; applyGfx(); } else if (id === 'cats') E.S.c.calm = E.S.c.calm ? 0 : 1; else prefs[id] = !prefs[id]; A.sound = prefs.sound; A.music = prefs.music; document.body.classList.toggle('live', !!prefs.live); fmt.scientific(prefs.sci); savePrefs(); if (current && current.id === 'settings') $('#dlgB').innerHTML = settingsBody(); dirty = true; listKey = ''; },
    account: () => { closeDialog(-1); openAccount(); }, accmode: id => { const m = $('#acc [name=email]').value; closeDialog(-1); openAccount(id, true, m); }, cloudsave: () => { closeDialog(-1); hold = false; sync(true); }, signout: () => { closeDialog(-1); signOut(); }, unaccount: () => { closeDialog(-1); removeAccount(); },
    backup: () => { closeDialog(-1); openBackup(); }, kept: () => { closeDialog(-1); openKept(); }, takeback: id => { closeDialog(-1); takeBack(+id); }, tuto: () => { closeDialog(-1); tutorial(); }, wipe: () => { closeDialog(-1); ask({ title: 'Effacer toute la progression ?', text: 'Budget, équipes, modèles, réputation et statistiques de cette version seront supprimés de cet appareil' + (C && C.user ? ' et de votre compte' : '') + '. Cette action est définitive.', buttons: [{ t: 'Annuler', cls: 'ghost' }, { t: 'Tout effacer', cls: 'danger', fn: () => { E.reset(); save(); if (mode) ACT[mode + 'off'](); resume(); tutorial(true); } }] }); },
  };
  document.addEventListener('click', ev => { const d = ev.target.closest('[data-dlg]'); if (d) { closeDialog(+d.dataset.dlg); return; } const b = ev.target.closest('[data-act]'); if (!b || b.disabled) return; ACT[b.dataset.act](b.dataset.id); dirty = true; refresh(); });
  function setWide(v) { wide = v; document.body.classList.toggle('wide', v); $('#expand').setAttribute('aria-pressed', v); }
  function boost() { if (E.tap()) { const b = $('#boost'); b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); } }
  addEventListener('keydown', ev => { wake(); A.unlock(); if (dlg.open) return; if (ev.code === 'Space' && !/BUTTON|TEXTAREA|SUMMARY/.test(document.activeElement.tagName)) { ev.preventDefault(); boost(); } else if (ev.key === 'Escape') { if (cine) world.skip(); else if (voyageOf) closeVoyage(); else if (mode) ACT[mode + 'off'](); else if (wide) setWide(false); } });
  function touch() { wake(); }
  let tTouch = 0;
  /** Images par seconde utiles en ce moment : beaucoup quand on touche ou que l'écran s'anime, peu quand on regarde. */
  function pace() { if (!prefs.eco) return 0; if (Pu.playing || Mo.playing) return 60; if (dlg.open) return 12; if (cine || voyageOf || mode === 'ride' || mode === 'tour' || world.opening || E.city.cat || performance.now() - tTouch < 2500) return 60; return calm ? 20 : 30; }
  function wake() { idle = 0; tTouch = performance.now(); if (calm) { calm = false; document.body.classList.remove('calm'); } }
  addEventListener('pointerdown', ev => { A.unlock(); if (calm) { ev.preventDefault(); ev.stopPropagation(); setTimeout(wake, 250); return; } wake(); press = true; }, { capture: true }); for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => setTimeout(() => { press = false; }, 60), { capture: true });

  // ---------- décollage et voyage
  function takeOff(k) { if (mode) ACT[mode + 'off'](); setTab('play'); closeVoyage(); cine = k; sel = null; document.body.classList.add('cine'); const c = $('#count'); let n = 3; const beat = () => { if (!cine) return; if (n > 0) { c.textContent = n--; A.sfx('cd'); c.classList.remove('go'); void c.offsetWidth; c.classList.add('go'); setTimeout(beat, 900); } else { c.textContent = ''; A.sfx('go'); A.sfx('launch'); } }; beat(); world.launch(k, () => { cine = null; c.textContent = ''; document.body.classList.remove('cine'); save(); if (E.S[k].ph === 'trip') openVoyage(k); nextDialog(); }); }
  function openVoyage(k) { if (!E.S[k] || E.S[k].ph !== 'trip') return; voyageOf = k; sel = null; document.body.classList.add('trip'); $('#tripT').textContent = `En route vers ${STORY.ship[k].to}`; world.voyage(k, () => E.S[k].tp / DATA[k].trip); }
  function closeVoyage() { if (!voyageOf) return; voyageOf = null; document.body.classList.remove('trip'); world.voyage(null); }
  function curtain(fn) { const c = $('#curtain'); if (demo) { fn(); return; } c.classList.add('on'); setTimeout(() => { fn(); setTimeout(() => c.classList.remove('on'), 80); }, 260); }
  function applyMood() { const k = E.here(), S = E.S, m = mode === 'gal' ? 'X' : k === 'E' ? (S.agi ? 'night' : S.dir ? 'gold' : 'day') : k; if (document.documentElement.dataset.mood !== m) { document.documentElement.dataset.mood = m; document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--sky').trim(); } A.theme(mode === 'gal' ? 'D' : k); }

  // ---------- sauvegarde et boucle
  function save() { if (demo) return; if (!store.set(KEY, E.save()) && !save.warned) { save.warned = true; toast('Le navigateur refuse d\'enregistrer : exportez votre partie depuis les paramètres'); } }

  // ---------- compte et partie en ligne
  const C = !demo && CONFIG.online && CONFIG.online.url ? IdleCloud.createCloud({ ...CONFIG.online, store, fetch: (...a) => fetch(...a), id: () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => b.toString(16).padStart(2, '0')).join(''), lock: navigator.locks ? f => navigator.locks.request('idle-ia-3d-compte', f) : null }) : null;
  let busy = false, hold = false, tCloud = 0, hideT = 0;
  const cloudError = (e, loud) => { if (!e.code) throw e; if (loud || e.code === 'session') toast(e.message); };
  /** Résumé d'une partie, pour choisir entre deux. */
  const brief = d => { const far = [['D', 'Station SSA'], ['G', 'Ganymède'], ['M', 'Mars']].find(([k]) => d[k] && d[k].ph === E.PHASE[k]), n = v => fmt(+v || 0); return [`${n(d.money)} €`, d.rep ? `${n(d.rep)} pts de réputation` : '', d.pres ? `${n(d.pres)} revente${d.pres > 1 ? 's' : ''}` : '', far ? `${far[1]} grade ${+d[far[0]].gr || 0}/10` : ''].filter(Boolean).join(' · '); };
  const when = t => new Date(t).toLocaleString('fr-FR', { weekday: 'long', hour: '2-digit', minute: '2-digit' });
  /** Remplace la partie de cet appareil par celle du compte. */
  function adopt(row) {
    const back = JSON.parse(E.save()); if (!E.load(row.data)) { hold = true; toast('La partie du compte est illisible. Celle de cet appareil est gardée.'); return; }
    keep(back); C.adopt(row.rev); dropDialogs(); const gone = Math.max(0, (Date.now() - E.S.last) / 1000), r = gone > 1 ? E.away(gone) : null; E.check(); save(); resume(); toast('Partie de votre compte chargée'); if (gone > 60) welcomeBack(r);
  }
  const kept = () => IdleCloud.readKept(store.get(KEY + '-avant')), keep = data => store.set(KEY + '-avant', JSON.stringify(IdleCloud.keepOld(kept(), data, Date.now(), tune.keptGames)));
  /** Parties remplacées sur cet appareil, avec un bouton pour les reprendre. */
  function openKept() { const L = kept(); ask({ title: 'Parties remplacées', text: 'Touchez une partie pour la reprendre. Celle en cours prendra sa place ici.', body: L.map((x, i) => `<button class="set" data-act="takeback" data-id="${i}"><span>${esc(brief(x.data))}</span><b>${esc(when(x.at))}</b></button>`).join(''), buttons: [{ t: 'Fermer', cls: 'ghost' }] }); }
  function takeBack(i) {
    const x = kept()[i]; if (!x) return;
    ask({ title: 'Reprendre cette partie ?', text: `${brief(x.data)}. Votre partie en cours sera mise de côté${C && C.user ? ', et celle de votre compte sera remplacée' : ''}.`, buttons: [{ t: 'Annuler', cls: 'ghost' }, { t: 'Reprendre', fn: () => { const now = JSON.parse(E.save()); if (!E.load(x.data)) { toast('Cette partie est illisible. Rien n\'a changé.'); return; } const rest = kept().filter(y => y.at !== x.at); store.set(KEY + '-avant', JSON.stringify(IdleCloud.keepOld(rest, now, Date.now(), tune.keptGames))); E.S.last = Date.now(); save(); resume(); toast('Partie reprise'); cloudSave(); } }] });
  }
  async function upload(force) { save(); return C.push(E.S, { force }); }
  /** Compare la partie d'ici et celle du compte, puis envoie, charge ou demande. */
  async function sync(loud) {
    if (!C || !C.user || busy || hold || cine) return; busy = true; const mine = { last: E.S.last, life: E.S.life }; let again = false;
    try {
      const row = await C.pull(), what = IdleCloud.decide(row, { device: C.device, rev: C.user.rev }, mine);
      if (what === 'push') { if (row) C.adopt(row.rev); again = !await upload(); if (loud && !again) toast('Partie enregistrée sur votre compte'); }
      else if (what === 'load') adopt(row);
      else {
        hold = true; ask({ title: 'Quelle partie garder ?', text: 'Celle de cet appareil et celle de votre compte sont différentes. L\'autre restera dans les réglages, sous « Parties remplacées ».', body: `<dl class="two"><div><dt>Cet appareil</dt><dd>${esc(brief(E.S))}</dd></div><div><dt>Votre compte</dt><dd>${esc(brief(row.data))}<small>Enregistrée ${esc(when(row.updated_at))}</small></dd></div></dl>`, buttons: [{ t: 'Plus tard', cls: 'ghost' }, { t: 'Garder cet appareil', fn: async () => { hold = false; keep(row.data); try { await upload(true); toast('Partie enregistrée sur votre compte'); } catch (e) { cloudError(e, true); } } }, { t: 'Garder le compte', fn: () => { hold = false; adopt(row); } }] }, true);
      }
    } catch (e) { cloudError(e, loud); } finally { busy = false; } if (again) sync(loud);
  }
  async function cloudSave() { if (!C || !C.user || busy || hold || cine) return; busy = true; let ok = true; try { ok = await upload(); } catch (e) { cloudError(e); } finally { busy = false; } if (!ok) sync(); }
  function leave() { save(); if (!C || !C.user || hold || busy || Date.now() - hideT < 2000) return; hideT = Date.now(); C.push(E.S, { keepalive: true }).catch(() => {}); }
  /** Fenêtre du compte. Sans mode : connexion si cet appareil a déjà servi à se connecter, sinon création. */
  function openAccount(mode, first, mail = '') {
    const u = C.user; if (u) store.set(KNOWN_KEY, '1'); mode = mode || (store.get(KNOWN_KEY) ? 'in' : 'up');
    if (u) { ask({ title: 'Votre compte', text: `Connecté${prefs.live ? '' : ` avec ${u.email}`}. ${u.at ? `Dernier enregistrement en ligne : ${when(u.at)}.` : 'Partie pas encore enregistrée en ligne.'}`, body: '<button class="set" data-act="cloudsave"><span>Enregistrer maintenant</span></button><button class="set" data-act="signout"><span>Se déconnecter</span></button><button class="set danger" data-act="unaccount"><span>Supprimer le compte</span></button>', buttons: [{ t: 'Fermer', cls: 'ghost' }] }, first); return; }
    const up = mode === 'up'; ask({ title: up ? 'Créer un compte' : 'Se connecter', text: up ? 'Votre partie sera gardée en ligne et vous suivra sur tous vos appareils. Notez bien le mot de passe : il ne peut pas encore être récupéré.' : 'Retrouvez votre partie sur tous vos appareils.', body: `<form id="acc" data-mode="${mode}"><label>E-mail<input type="email" name="email" required maxlength="200" autocomplete="email" inputmode="email" value="${esc(mail)}"></label><label>Mot de passe<input type="password" name="password" required minlength="${up ? 8 : 1}" maxlength="72" autocomplete="${up ? 'new' : 'current'}-password">${up ? '<small>8 caractères au moins</small>' : ''}</label><p class="err" role="alert" hidden></p><button class="btn wide">${up ? 'Créer le compte' : 'Se connecter'}</button><button type="button" class="link" data-act="accmode" data-id="${up ? 'in' : 'up'}">${up ? 'J\'ai déjà un compte' : 'Créer un compte'}</button></form>`, buttons: [{ t: 'Jouer sans compte', cls: 'ghost' }] }, first);
  }
  document.addEventListener('submit', async ev => {
    if (ev.target.id === 'christen' || ev.target.id === 'brand') { ev.preventDefault(); closeDialog(current.buttons.length - 1); return; }
    if (ev.target.id !== 'acc') return; ev.preventDefault(); const f = ev.target, up = f.dataset.mode === 'up', b = f.querySelector('.btn'), err = f.querySelector('.err'); if (b.disabled) return; b.disabled = true; err.hidden = true; const mail = f.email.value.trim();
    try { const ok = await (up ? C.signUp(mail, f.password.value) : C.signIn(mail, f.password.value)); if (!ok) { closeDialog(-1); ask({ title: 'Confirmez votre adresse', text: `Un e-mail vient de partir vers ${mail}. Ouvrez le lien qu'il contient, puis revenez vous connecter.` }, true); return; } if (f.isConnected) closeDialog(-1); store.set(KNOWN_KEY, '1'); toast(up ? 'Compte créé' : 'Connexion réussie'); hold = false; save(); sync(true); } catch (e) { if (!e.code) throw e; err.textContent = fr(e.message); err.hidden = false; b.disabled = false; }
  });
  function signOut() { ask({ title: 'Se déconnecter ?', text: 'Votre partie reste sur cet appareil et sur votre compte, mais elle ne sera plus enregistrée en ligne.', buttons: [{ t: 'Annuler', cls: 'ghost' }, { t: 'Se déconnecter', fn: async () => { if (!hold) await cloudSave(); await C.signOut(); hold = false; toast('Déconnexion faite'); } }] }); }
  function removeAccount() { ask({ title: 'Supprimer le compte ?', text: 'Le compte et sa partie en ligne seront effacés pour toujours. La partie de cet appareil est gardée.', buttons: [{ t: 'Annuler', cls: 'ghost' }, { t: 'Supprimer', cls: 'danger', fn: async () => { try { await C.remove(); toast('Compte supprimé'); } catch (e) { cloudError(e, true); } } }] }); }

  function refresh() { applyMood(); if (mode === 'gal') { renderGalaxy(); updateHud(); return; } renderList(); updateList(); updateHud(); if (tab === 'shop') renderShop(); if (tab === 'career') renderCareer(); if (tab === 'city') renderCity(); if (tab === 'desk') renderDesk(); if (tab === 'play') page('#goal', Pu.strip()); }
  function resume() { listKey = ''; sel = null; closeVoyage(); eventBanner(null); world.sync(E); refresh(); }
  function welcomeBack(r) {
    const g = r.gains.E || 0, any = Object.values(r.gains).some(v => v > 0); if (!any) return; const more = [['M', 'Sur Mars, la colonie a produit'], ['G', 'Sur Ganymède, la base a extrait'], ['D', 'La station a produit']].filter(([k]) => r.gains[k] > 0).map(([k, t]) => ` ${t} ${val(r.gains[k], k)}.`).join(''), dbl = g > 0 && E.canDouble();
    const away = `Vos équipes ont travaillé ${hours(r.paid)}${g > 0 ? ` et rapporté <b>${val(g, 'E')}</b>` : ''} (coffre : ${hours(E.vault())} au plus).${more}`;
    M.openPaper(r, fr(away), dbl ? [{ t: 'Encaisser', cls: 'ghost' }, { t: 'Doubler ×2', fn: () => { E.doubleAway(g); A.sfx('ach'); world.confetti(60); toast(`+${val(g, 'E')} supplémentaires`); } }] : [{ t: 'Encaisser' }], Date.now() - r.sec * 1000 - 432e5);
  }
  let galT = 0, last = performance.now(), wall = Date.now(), tUi = 0, tSec = 0, tSave = 0, slow = 0, seen = 0;
  function step(dt) {
    if (!cine) E.tick(dt); tSec += dt; tSave += dt; if (tSec >= 1) { tSec = 0; E.check(); if (!cine) world.sync(E); watchIsles(); watchCity(); M.watch(); Ga.watch(); if (!demo && E.S.gardes >= 5) E.desk.stamp(cityDay()); if (tab !== 'shop' || mode === 'gal') dirty = true; if (mode === 'ride' && !world.riding) setMode(''); if (tab === 'career') dirty = true; } if (tSave >= 10) { tSave = 0; save(); } if ((tCloud += dt) >= tune.cloudEvery) { tCloud = 0; cloudSave(); }
    if (sel && (selT -= dt) <= 0) sel = null; if (spotT > 0 && (spotT -= dt) <= 0) $('#spot').hidden = true;
    if (prefs.sleep && !manual && !demo && !dlg.open && !cine && !voyageOf && !mode && !world.opening && (idle += dt) > tune.sleepAfter && !calm) { calm = true; document.body.classList.add('calm'); }
  }
  let tRaf = 0;
  function frame(t) {
    requestAnimationFrame(frame); const beat = Math.min(0.5, (t - tRaf) / 1000), hz = pace(); tRaf = t; if (hz && t - last < 1000 / hz - 5 && !manual) { watch(beat); return; } const real = (Date.now() - wall) / 1000; wall = Date.now(); let dt = Math.max(0, (t - last) / 1000); last = t; if (manual) return;
    if (real > 600) Es.home(); if (real > 60) { const r = E.away(real); E.check(); welcomeBack(r); dt = 0; dirty = true; } draw(dt); watch(beat);
  }
  function draw(dt) {
    step(dt); Pu.step(dt); Mo.step(dt); Es.step(dt); if (!demo || Cf.touring) Cf.step(dt); updateBars(); tUi += dt; if (dirty && !press) { dirty = false; if (!cine) world.sync(E); refresh(); tUi = 0; } else if (tUi > 0.12) { tUi = 0; if (mode === 'gal') { updateHud(); if ((galT = (galT + 1) % 4) === 0) renderGalaxy(); } else { renderList(); updateList(); updateHud(); if (tab === 'shop') renderShop(); } }
    const p = E.pend; if (p) $('#event .time').style.transform = `scaleX(${p.left / p.T})`; $('#boost').style.setProperty('--b', (E.boost - 1) / tune.boostMax); put($('#boostN'), E.boost > 1.05 ? `×${E.boost.toFixed(1).replace('.', ',')}` : 'Boost');
    if (voyageOf && E.S[voyageOf]) { const X = E.S[voyageOf], T = DATA[voyageOf].trip; $('#tripBar').style.transform = `scaleX(${Math.min(1, X.tp / T)})`; const l = Math.max(0, T - X.tp); put($('#tripL'), `Arrivée dans ${l < 60 ? seconds(l) : hours(l + 59)}`); }
    world.frame(dt, calm); drawNames();
  }
  function watch(dt) { if (prefs.gfx !== 'auto' || !world.high || dt > 0.5 || document.hidden) return; seen += dt; if (seen < 4) return; slow = Math.max(0, slow + (dt > 1 / 28 ? dt : -dt * 0.7)); if (slow > 3) { world.quality(false); toast('Graphismes allégés pour garder un jeu fluide'); } }
  document.addEventListener('visibilitychange', () => { A.pause(document.hidden); if (document.hidden) leave(); else { seen = 0; if (!current || current.title !== 'Quelle partie garder ?') { hold = false; sync(); } } }); addEventListener('pagehide', leave);

  // ---------- démarrage
  function boot() {
    A.sound = prefs.sound; A.music = prefs.music; $('#qty').innerHTML = QTY.map(([id, n]) => `<button data-act="qty" data-id="${id}">${n}</button>`).join(''); let fresh = true;
    if (demo) { mute = true; window.DEMO(E, Q.get('scene'), +Q.get('niveau') || 0); for (let i = 0; i < 13; i++) E.check(); mute = false; if (Q.has('nu')) document.body.classList.add('cine', 'nu'); } // ?nu : la scène seule, sans interface
    else {
      const read = k => { try { return JSON.parse(store.get(k)); } catch (e) { return null; } }, mine = read(KEY), old = mine ? null : read(OLD_KEY);
      if (mine ? E.load(mine) : old && E.load(old)) { fresh = E.S.life < 1; const gone = (Date.now() - E.S.last) / 1000; if (old) ask({ title: 'Votre partie est là', text: 'Votre progression d\'Idle IA a été reprise dans cette version 3D. L\'ancienne sauvegarde n\'a pas été modifiée.', buttons: [{ t: 'Continuer' }] }); if (gone > 60) welcomeBack(E.away(gone)); else if (gone > 0) E.tick(gone); } else if (store.get(KEY)) { store.set(KEY + '-illisible', store.get(KEY)); toast('Sauvegarde illisible : une copie est gardée, nouvelle partie'); }
    }
    document.body.classList.toggle('live', !!prefs.live); Cf.apply(); applyGfx(); applyMood(); world.sync(E); if (demo) { mute = true; E.isles(E.here(), world.map.isles.length - (Q.has('fete') ? 1 : 0)); E.check(); world.sync(E); mute = false; if (Q.has('evenement')) E.cityEvent(Q.get('evenement')); } setTab('play'); if (demo && ['lancement', 'voyage'].includes(Q.get('scene'))) { if (Q.get('scene') === 'voyage') openVoyage('M'); else E.launch('M'); } else if (Q.get('tab')) { if (Q.get('sub')) shopTab = Q.get('sub'); setTab(Q.get('tab')); }
    if (demo && Q.has('zoom')) world.view.gzoom = world.view.zoom = +Q.get('zoom') || world.view.full; if (demo && Q.has('ile')) world.goIsle(+Q.get('ile')); if (demo && Q.has('bord')) board(Q.get('bord')); if (demo && Q.has('photo')) openPhoto(); if (demo && Q.has('galaxie')) { E.S.x.said.push('open'); Ga.act.galaxy(); if (Q.get('galaxie')) Ga.act.orbit(Q.get('galaxie')); refresh(); }
    if (!demo && fresh) tutorial(true); if (!demo) setTimeout(Cf.offline, 4000); if (!demo) Mo.open(); addEventListener('hashchange', () => Mo.open()); sync(); document.body.classList.add('ready'); if (manual) draw(0); requestAnimationFrame(frame);
  }
  /** Prises pour les vérifications automatiques. */
  window.game = { get mode() { return mode; }, get scene() { return cine ? 'launch' : voyageOf ? 'trip' : current ? 'dialog' : tab; }, get state() { return E.S; }, engine: E, world, press: a => { const [act, ...rest] = String(a).split(':'), id = rest.length ? rest.join(':') : undefined; if (act === 'choose') closeDialog(+id); else if (act === 'ok') closeDialog((current && current.buttons ? current.buttons.length : 1) - 1); else ACT[act](id); dirty = true; }, hold() {}, step: s => { for (let r = s; r > 0; r -= 0.05) draw(Math.min(0.05, r)); }, get dialog() { return current && current.title; } };
  boot();
})();
