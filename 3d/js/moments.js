// PROTOTYPE - NOT FOR PRODUCTION
// Ce qui se montre et s'envoie : défi d'ami par lien, concours du jour, mémoire de robot, album souvenir, rapport d'activité.
// Rien ne part tout seul : le joueur appuie toujours sur Partager. Règles dans js/bureau.js.
(function () {
  'use strict';
  const ALBUM = 'idle-ia-3d-album';
  /** @param {object} u outils de js/ui.js ; u.Pu : js/pupitre.js */
  window.createMoments = function (u) {
    const { E, world, $, esc, icon, val, fmt, hours, ask, toast, A, Pu, store } = u, D = E.desk, Y = () => E.S.y, p = t => `<p>${esc(t)}</p>`, FACES = ['pip', 'bou', 'cha', 'nui'], NOTES = [262, 330, 392, 523];
    let day = null, memo = null, want = null, wait = 0, tCheck = 0, slide = 0;
    const base = () => (/^https?:$/.test(location.protocol) ? location.origin + location.pathname.replace(/index\.html$/, '') : 'https://starlyner-boop.github.io/idle-ia/3d/');
    /** Ouvre la feuille de partage du téléphone, ou copie le texte. */
    async function send(text, url) { if (navigator.share && matchMedia('(pointer: coarse)').matches) { try { await navigator.share({ text, url }); return; } catch (e) { if (e.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(`${text}\n${url}`); toast('Copié. Collez-le où vous voulez.'); } catch (e) { ask({ title: 'À copier', body: `<textarea rows="5" readonly aria-label="Texte à copier">${esc(`${text}\n${url}`)}</textarea>`, buttons: [{ t: 'Fermer' }] }); } }

    // ---------- défi d'ami : tout tient dans le lien, rien n'est envoyé à un serveur
    const link = (seed, n) => `${base()}#defi=${seed}-${n}-${encodeURIComponent(Y().name || '')}`;
    function challenge(seed, n) { send(`J'ai étiqueté ${n} image${n > 1 ? 's' : ''} en 20 secondes dans Idle IA 3D. Tu fais mieux ?`, link(seed, n)); }
    function read(hash) { const m = /^#defi=(\d{1,9})-(\d{1,2})-([^&]*)$/.exec(hash || ''); if (!m || +m[2] > 60) return null; let n = ''; try { n = decodeURIComponent(m[3]).replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g, '').slice(0, 20); } catch (e) { /* nom illisible */ } return { seed: +m[1], n: +m[2], who: n }; }
    function open() { const d = read(location.hash); if (!d) return; history.replaceState(null, '', location.pathname + location.search); ask({ title: 'Un défi pour vous', text: `${d.who || 'Quelqu\'un'} a étiqueté ${d.n} image${d.n > 1 ? 's' : ''} en 20 secondes. Vous aurez exactement les mêmes images, dans le même ordre.`, buttons: [{ t: 'Plus tard', cls: 'ghost' }, { t: 'Relever le défi', fn: () => Pu.openQuiz(d.seed, d.n) }] }); }

    // ---------- concours du jour : quinze images, les mêmes pour tout le monde
    const today = () => window.CITY_DAY(), dayName = d => { const [, m, j] = d.split('-'); return `${j}/${m}`; };
    function openDay() { const q = Y().dayQuiz; if (q.d === today()) { dayResult(0); return; } ask({ id: 'day', title: `Concours du ${dayName(today())}`, body: '<div class="quiz"><p class="q"></p><div class="pic" aria-hidden="true"></div><p class="score"></p><div class="duo"><button class="btn ghost" data-act="dq" data-id="0">Non</button><button class="btn" data-act="dq" data-id="1">Oui</button></div></div>', buttons: [{ t: 'Reprendre plus tard', cls: 'ghost', fn: () => { day = null; } }] }); day = { L: D.quiz(D.daySeed(today()), 15), m: '' }; showDay(); }
    function showDay() { const q = day.L[day.m.length]; $('.quiz .q').textContent = q.q; const el = $('.quiz .pic'); el.textContent = q.pic; el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); $('.quiz .score').textContent = `Image ${day.m.length + 1} sur 15 · pas de chronomètre`; }
    function replyDay(v) { if (!day) return; const good = day.L[day.m.length].yes === v; A.sfx(good ? 'cash' : 'cd'); day.m += good ? '1' : '0'; if (day.m.length < 15) { showDay(); return; } const m = day.m; day = null; u.closeDialog(-1); const g = D.dayDone(today(), m); u.save(); dayResult(g); }
    const grid = m => [m.slice(0, 5), m.slice(5, 10), m.slice(10)].map(l => [...l].map(c => (c === '1' ? '🟩' : '🟥')).join('')).join('\n'), good = m => [...m].filter(c => c === '1').length;
    function dayResult(gain) { const q = Y().dayQuiz, n = good(q.m); ask({ title: `Concours du ${dayName(q.d)}`, body: `<p class="bigscore">${n} / 15</p><pre class="grid" aria-label="${n} bonnes réponses sur 15">${grid(q.m)}</pre>${gain ? p(`Vous gagnez ${val(gain, E.here())}. Nouvelles images demain.`) : p('Nouvelles images demain.')}`, buttons: [{ t: 'Fermer', cls: 'ghost' }, { t: 'Partager', fn: () => send(`Idle IA 3D · concours du ${dayName(q.d)}\n${grid(q.m)}\n${n} / 15`, base()) }] }); }

    // ---------- mémoire de robot : répéter la mélodie
    function openMemo() { ask({ id: 'memo', title: 'Mémoire de robot', body: `<div class="memo"><p class="score">Écoutez, puis répétez.</p><div class="pads">${FACES.map((id, i) => `<button data-act="pad" data-id="${i}" style="--c:${D.BOT[id].col}" aria-label="${esc(D.BOT[id].n)}">${Pu.face(D.BOT[id], true)}</button>`).join('')}</div></div>`, buttons: [{ t: 'Arrêter', cls: 'ghost', fn: () => { memo = null; } }] }); memo = { seq: [], at: 0, show: 0, t: 0.9, seed: (Date.now() & 0xffff) + 1 }; grow(); }
    function grow() { memo.seed = (memo.seed * 16807) % 2147483647; memo.seq.push(memo.seed % 4); memo.show = 0; memo.at = 0; memo.t = 0.9; const s = $('.memo .score'); if (s) s.textContent = memo.seq.length > 1 ? `Bravo ! ${memo.seq.length} notes maintenant.` : 'Écoutez, puis répétez.'; }
    function flash(i, ok = true) { const b = document.querySelectorAll('.pads button')[i]; if (!b) return; A.note(ok ? NOTES[i] : 98, ok ? 0.35 : 0.7); b.classList.remove('go'); void b.offsetWidth; b.classList.add('go'); }
    function pad(i) { if (!memo || memo.show < memo.seq.length) return; const right = memo.seq[memo.at] === i; flash(i, right); if (!right) { const n = memo.seq.length - 1; memo = null; const r = D.memoDone(n); u.closeDialog(-1); u.save(); ask({ title: r.record ? 'Nouveau record !' : 'Terminé !', body: `<p class="bigscore">${n}</p>${p(n > 1 ? 'mélodies répétées sans faute.' : 'mélodie répétée sans faute.')}${r.gain ? p(`Vous gagnez ${val(r.gain, E.here())}.`) : ''}`, buttons: [{ t: 'Fermer', cls: 'ghost' }, { t: 'Rejouer', fn: openMemo }] }); return; } if (++memo.at >= memo.seq.length) grow(); }

    // ---------- album : une photo prise toute seule aux grands moments, gardée sur l'appareil
    const album = () => { try { const a = JSON.parse(store.get(ALBUM)); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
    async function snap(m) { const blob = await world.photo(); if (!blob) return; const L = album().filter(x => x.id !== m.id); L.push({ id: m.id, d: new Date().toISOString().slice(0, 10), img: await Pu.small(blob, 420), lv: Object.values(E.S.lv).reduce((a, b) => a + b, 0) }); if (store.set(ALBUM, JSON.stringify(L.slice(-20)))) toast(`Photo ajoutée à l'album : ${m.n}`, '#ffb020'); }
    const MOM = Object.fromEntries(D.B.moments.map(m => [m.id, m]));
    function albumHtml() { const L = album().filter(x => MOM[x.id]); return `<section class="card"><h2>Album souvenir <small>${L.length} / ${D.B.moments.length}</small></h2><p>Une photo est prise à chaque grand moment. Elles restent sur cet appareil.</p>${L.length ? `<div class="album">${L.map(x => `<button data-act="souvenir" data-id="${esc(x.id)}"><img src="${esc(x.img)}" alt=""><b>${esc(MOM[x.id].n)}</b><small>${new Date(x.d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })}</small></button>`).join('')}</div>` : ''}</section>`; }
    async function souvenir(id) { const x = album().find(q => q.id === id), m = MOM[id]; if (!x || !m) return; const photo = await (await fetch(x.img)).blob(); Pu.makeCard({ photo, title: m.n, sub: m.t, stats: [['Date', new Date(x.d).toLocaleDateString('fr-FR')], ['Niveaux', String(x.lv)], ['Reventes', String(E.S.pres)]], text: `${m.n} dans Idle IA 3D` }); }

    // ---------- avant / après : la plus vieille photo de l'album, à côté de la ville d'aujourd'hui
    const first = () => album().filter(x => MOM[x.id]).sort((a, b) => (a.d < b.d ? -1 : a.d > b.d ? 1 : a.lv - b.lv))[0];
    const before = () => { const x = first(); return x ? '<section class="card"><h2>Avant, après</h2><p>Votre première photo à côté de la ville d\'aujourd\'hui, sur une seule carte.</p><button class="btn wide" data-act="avant">Voir le chemin parcouru</button></section>' : ''; };
    async function openBefore() { const x = first(); if (!x) return; const photo = await (await fetch(x.img)).blob(), photo2 = await world.photo(), d = Math.max(0, Math.round((Date.now() - new Date(x.d)) / 864e5)), lv = Object.values(E.S.lv).reduce((a, b) => a + b, 0); if (photo2) Pu.makeCard({ photo, photo2, tags: ['Avant', 'Aujourd\'hui'], title: d ? `${d} jour${d > 1 ? 's' : ''} de travaux` : 'Une seule journée', sub: `D'un petit garage à ${u.isleName(E.here(), 0)}. Personne n'a vu passer le temps.`, stats: [['Niveaux avant', String(x.lv)], ['Niveaux après', String(lv)], ['Tâches', fmt(E.S.gardes)]], text: 'Avant, après, dans Idle IA 3D' }); }

    // ---------- rapport d'activité : la partie racontée en quatre pages
    function slides() {
      const S = E.S, best = E.world('E').lines.reduce((a, l) => ((S.lv[l.id] || 0) > (S.lv[a.id] || 0) ? l : a)), who = D.profile(), n = (x, w) => `<p class="bigscore">${x}</p><p class="mid">${w}</p>`, days = Math.max(1, Math.ceil((Date.now() - S.t0) / 864e5));
      return [
        n(fmt(S.gardes), `tâches terminées en ${days} jour${days > 1 ? 's' : ''}. Vos robots demandent si c'est beaucoup. Oui.`),
        n(esc(E.line(best.id).n), `est votre activité préférée, avec ${fmt(S.lv[best.id] || 0)} niveaux.`),
        n(S.c.fr.length, `habitant${S.c.fr.length > 1 ? 's' : ''} aidé${S.c.fr.length > 1 ? 's' : ''}, ${S.c.cat.w} catastrophe${S.c.cat.w > 1 ? 's' : ''} repoussée${S.c.cat.w > 1 ? 's' : ''}, ${Y().cn} contrat${Y().cn > 1 ? 's' : ''} livré${Y().cn > 1 ? 's' : ''}.`),
        `<p class="mid">Vous êtes</p><p class="bigscore">${esc(who.n)}</p><p class="mid">${esc(who.t)}</p>`,
      ];
    }
    function report(i = 0) { slide = i; const L = slides(), end = i === L.length - 1; ask({ title: `Rapport d'activité · ${i + 1} / ${L.length}`, body: `<div class="slide">${L[i]}</div>`, buttons: [{ t: 'Fermer', cls: 'ghost' }, end ? { t: 'En faire une carte', fn: () => { const w = D.profile(), S = E.S; Pu.makeCard({ title: w.n, sub: w.t, stats: [['Tâches', fmt(S.gardes)], ['Habitants aidés', String(S.c.fr.length)], ['Contrats', String(Y().cn)]], text: `Je suis « ${w.n} » dans Idle IA 3D. Et toi ?` }); } } : { t: 'Suivant', fn: () => report(i + 1) }] }); }

    const games = () => { const q = Y().dayQuiz, done = q.d === today(), w = D.memoLeft(); return `<section class="card"><h2>Concours du jour</h2><p>Quinze images, sans chronomètre. Les mêmes pour tout le monde, un seul essai par jour.</p>${done ? `<pre class="grid">${grid(q.m)}</pre>` : ''}<button class="btn wide" data-act="dayquiz">${done ? 'Voir et partager mon résultat' : 'Participer'}</button></section><section class="card"><h2>Mémoire de robot</h2><p>Quatre robots chantent. Répétez leur mélodie, une note de plus à chaque fois.</p><dl class="figs"><div><dt>Votre record</dt><dd>${Y().memo.best}</dd></div><div><dt>Récompense</dt><dd>${w > 0 ? `dans ${Math.ceil(w / 60)} min` : 'prête'}</dd></div></dl><button class="btn wide" data-act="memo">Jouer</button></section>`; };
    const share = () => `<section class="card"><h2>Rapport d'activité</h2><p>Votre partie racontée en quatre pages, avec votre portrait de patron.</p><button class="btn wide" data-act="report">Lire mon rapport</button></section>${albumHtml()}`;

    /** Chaque image : la mélodie, et la photo souvenir quand l'écran est libre. */
    function step(dt) {
      if (memo) { if (!$('.memo')) memo = null; else if (memo.show < memo.seq.length && (memo.t -= dt) <= 0) { flash(memo.seq[memo.show++]); memo.t = Math.max(0.28, 0.62 - memo.seq.length * 0.025); } }
      if ((tCheck += dt) < 1) return; tCheck = 0; if (!want && !u.demo) { want = D.moment(); wait = 3; } if (want && u.free() && (wait -= 1) <= 0) { const m = want; want = null; snap(m); }
    }
    return { before, games, share, step, open, read, challenge, act: { dayquiz: openDay, dq: v => replyDay(v === '1'), memo: openMemo, pad: i => pad(+i), souvenir, avant: openBefore, report: () => report() }, get memo() { return memo; }, get day() { return day; }, get playing() { return !!(memo || day); } };
  };
})();
