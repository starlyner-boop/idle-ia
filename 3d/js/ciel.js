// PROTOTYPE - NOT FOR PRODUCTION
// Ce qui passe dans le ciel de temps en temps : soucoupes qui enlèvent une vache, une voiture ou un passant
// (sur Terre, après l'AGI), étoiles filantes, comètes et petites fusées. Purement décoratif, sans effet sur la partie.
(function () {
  'use strict';
  const { dispose } = K3, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t), lerp = (a, b, t) => a + (b - a) * t, PI = Math.PI;
  const LAST = { ufo: 12, star: 1.1, comet: 16, rocket: 11 }, HOVER = 12.5, BIG = 1.75;
  const beamMat = new THREE.MeshBasicMaterial({ color: '#8dffcf', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });

  function saucer() {
    const k = new Kit(3); k.ao = false; k.cyl(2.5, 0.35, 0, 0, 0, '#a3b4d3', { top: 0.72, seg: 18 }); k.cyl(1.5, 0.35, 0, -0.35, 0, '#7f8fb0', { top: 1.66, seg: 18 }); k.ball(1.05, 0, 0.42, 0, '#8ce0f4', { g: 'glass', sy: 0.95 }); k.ball(0.34, 0, 0.62, 0, '#7ed957'); k.ball(0.09, -0.14, 0.72, 0.29, '#10241a', { det: 0 }); k.ball(0.09, 0.14, 0.72, 0.29, '#10241a', { det: 0 }); k.ring(2.42, 0.07, 0, 0.02, 0, '#c8ffe6', { g: 'glow' }); k.ring(1.12, 0.05, 0, 0.36, 0, '#8ce0f4', { g: 'glow' }); k.cyl(1.25, 0.06, 0, -0.42, 0, '#c8ffe6', { g: 'glow', seg: 14 });
    k.part(0, 0.02, 0, p => { for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; p.ball(0.2, Math.cos(a) * 2.3, 0, Math.sin(a) * 2.3, i % 2 ? '#ffe066' : '#ff9a4a', { g: 'glow', det: 0 }); } }, (o, t) => { o.rotation.y = t * 2.2; });
    return k.mesh();
  }
  const VICTIM = {
    cow(k) { k.box(1.5, 0.75, 0.75, 0, 0.55, 0, '#fff6e6'); k.box(0.5, 0.4, 0.78, -0.25, 0.82, 0, '#2a2f3a', { flat: true }); k.box(0.3, 0.3, 0.78, 0.45, 0.6, 0, '#2a2f3a', { flat: true }); k.box(0.5, 0.5, 0.5, 0.95, 0.95, 0, '#fff6e6'); k.box(0.2, 0.26, 0.42, 1.22, 0.97, 0, '#f2a0b4'); for (const a of [-1, 1]) { k.cone(0.07, 0.2, 0.9, 1.43, a * 0.18, '#d9c9a0', { seg: 5 }); for (const b of [-1, 1]) k.box(0.18, 0.56, 0.18, a * 0.58, 0, b * 0.24, '#fff6e6'); } k.ball(0.17, -0.3, 0.52, 0, '#f2a0b4', { det: 0 }); },
    car(k) { k.box(1.9, 0.42, 0.95, 0, 0.2, 0, '#e8573f'); k.box(1, 0.4, 0.85, -0.08, 0.62, 0, '#bfe6ff'); for (const a of [-1, 1]) for (const b of [-1, 1]) k.cyl(0.22, 0.14, a * 0.58, 0.22, b * 0.44 - 0.07, '#2a2f3a', { rx: PI / 2, seg: 8 }); for (const b of [-1, 1]) k.ball(0.09, 0.95, 0.42, b * 0.3, '#fff2c4', { g: 'glow', det: 0 }); },
    man(k) { for (const a of [-1, 1]) { k.box(0.2, 0.55, 0.22, a * 0.14, 0, 0, '#3b4a6b'); k.box(0.15, 0.6, 0.18, a * 0.42, 0.95, 0, '#ffb23e', { rz: a * -0.6 }); } k.box(0.55, 0.65, 0.32, 0, 0.55, 0, '#ffb23e'); k.ball(0.27, 0, 1.45, 0, '#f3c9a0'); k.dome(0.28, 0, 1.5, 0, '#5a3b28'); },
  };

  /** @param {{root:object, sky:object, sparks:object, sfx:(k:string)=>void, still:boolean}} io still : l'appareil demande moins d'animations */
  window.createCiel = function (io) {
    let now = null, wait = 3, first = true, seed = Date.now() % 2147483646 + 1; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, pick = L => L[Math.floor(rnd() * L.length)];
    function clear() { if (!now) return; for (const o of now.all) dispose(o); now = null; }
    /** Endroit où la soucoupe s'arrête : un pré vide si possible, sinon une rue du bord, plutôt devant. */
    function spot(c) {
      const H = Plan.PITCH / 2, at = (x, z) => c.map.blocks.some(b => Math.abs(b[0] - x) < 1 && Math.abs(b[1] - z) < 1), L = c.map.free.map(f => [f[0], f[1], 0]);
      for (const [x, z] of c.map.blocks) { if (!at(x, z + 2 * H)) L.push([x + (rnd() - 0.5) * 8, z + H, 1]); if (!at(x + 2 * H, z)) L.push([x + H, z + (rnd() - 0.5) * 8, 1]); }
      const open = L.filter(p => !c.map.outer.some(o => Math.hypot(o.x - p[0], o.z - p[1]) < 6.5)); const front = p => p[0] * Math.sin(c.az) + p[1] * Math.cos(c.az); return [0, 0, 0].map(() => pick(open.length ? open : L)).sort((a, b) => front(b) - front(a))[0];
    }
    /** Lance un passage : ufo, star, comet ou rocket. `who` choisit la prise : cow, car ou man. */
    function go(type, c, who) {
      clear(); const s = rnd() < 0.5 ? -1 : 1, n = { type, t: 0, s, all: [], cues: {} }, own = (o, to) => { n.all.push(o); to.add(o); return o; };
      if (type === 'ufo') {
        const [x, z, road] = spot(c); n.who = who || (road ? pick(['car', 'man', 'car']) : pick(['cow', 'cow', 'man'])); n.x = x; n.z = z; n.cx = Math.cos(c.az) * s; n.cz = -Math.sin(c.az) * s;
        const k = new Kit(8); k.ao = false; VICTIM[n.who](k); n.prey = own(k.mesh(), io.root); n.prey.position.set(x, 0.07, z); n.prey.rotation.y = c.az + (n.who === 'man' ? 0 : -0.35);
        n.ship = own(saucer(), io.root); n.ship.scale.setScalar(BIG); n.beam = own(new THREE.Mesh(new THREE.CylinderGeometry(1.9, 3.3, HOVER - 0.8, 20, 1, true), beamMat), io.root); n.beam.position.set(x, (HOVER - 0.8) / 2, z); n.disc = own(new THREE.Mesh(new THREE.CircleGeometry(3.3, 20).rotateX(-PI / 2), beamMat), io.root); n.disc.position.set(x, 0.12, z);
      } else {
        const k = new Kit(8); k.ao = false; n.x = (rnd() * 60 + 5) * -s; n.y = -8 - rnd() * 14; n.a = type === 'star' ? 0.35 + rnd() * 0.4 : 0.1 + rnd() * 0.18;
        if (type === 'star') { k.cyl(0.22, 11, 0, -11, 0, '#dfe9ff', { g: 'glow', top: 1, seg: 5 }); k.ball(0.34, 0, 0, 0, '#ffffff', { g: 'glow', det: 0 }); }
        else if (type === 'comet') { k.cone(1, 20, 0, 0, 0, '#7fb8f0', { g: 'glass', seg: 8 }); k.cone(0.55, 13, 0, 0, 0, '#bfe0ff', { g: 'glass', seg: 8 }); k.ball(1, 0, 0, 0, '#eaf6ff', { g: 'glow' }); }
        else { SHIPS.M(k, 5); k.cone(0.8, 5, 0, 0.4, 0, '#ffb04a', { g: 'glow', seg: 8, rx: PI }); k.cone(0.4, 3, 0, 0.3, 0.05, '#fff2b0', { g: 'glow', seg: 8, rx: PI }); n.x = (rnd() - 0.5) * 70; }
        n.o = own(k.mesh(), io.sky); for (const m of n.o.children) m.castShadow = false;
      }
      now = n; move(n, 0, c); return n;
    }
    function cue(n, name, at, f) { if (n.t >= at && !n.cues[name]) { n.cues[name] = 1; f(); } }
    function move(n, time) {
      const q = n.t / LAST[n.type];
      if (n.type === 'ufo') {
        const inn = ease(clamp(q / 0.25, 0, 1)), out = clamp((q - 0.74) / 0.26, 0, 1), o2 = out * out, d = -(1 - inn) * 46 + o2 * 70, y = HOVER + (1 - inn) * 14 + o2 * 34 + Math.sin(time * 2.4) * 0.18 * inn;
        n.ship.position.set(n.x + n.cx * d, y, n.z + n.cz * d); n.ship.rotation.z = -n.s * ((1 - inn) * 0.35 + o2 * 0.5); for (const a of n.ship.userData.anims) a.f(a.o, time, 1);
        const on = clamp((q - 0.29) / 0.04, 0, 1) * clamp((0.73 - q) / 0.04, 0, 1); n.beam.visible = n.disc.visible = on > 0; beamMat.opacity = on * (0.24 + 0.05 * Math.sin(time * 9)); n.beam.scale.set(on, 1, on); n.disc.scale.setScalar(Math.max(0.001, on));
        const u = clamp((q - 0.38) / 0.28, 0, 1), up = u * u * (1.6 - 0.6 * u), p = n.prey, scale = (n.who === 'car' ? 1.4 : 1.75) * lerp(1, 0.3, clamp((u - 0.45) / 0.55, 0, 1)) * clamp(n.t * 4, 0.01, 1); p.visible = u < 1; p.position.y = 0.07 + up * (HOVER - 2) + (u ? 0 : Math.abs(Math.sin(time * 5)) * 0.12 * on); p.scale.setScalar(scale); p.rotation.x = Math.sin(u * 9) * 0.35 * u; p.rotation.z = u * 2.2;
        if (n.who === 'cow') cue(n, 'moo', LAST.ufo * 0.33, () => io.sfx('moo')); cue(n, 'abduct', LAST.ufo * 0.38, () => io.sfx('abduct')); cue(n, 'gone', LAST.ufo * 0.66, () => io.sparks.emit(n.x, HOVER - 1, n.z, 18, ['#c8ffe6', '#ffffff', '#8dffcf'], 'pop', 0.22, 1)); cue(n, 'taken', LAST.ufo * 0.67, () => io.taken && io.taken(n.who));
      } else if (n.type === 'rocket') { n.o.position.set(n.x, -78 + q * q * 90 + q * 8, -72); n.o.scale.setScalar(0.75); n.o.rotation.y = time; }
      else { const L = (n.type === 'star' ? 62 : 110) * q, dx = Math.cos(n.a) * n.s, dy = -Math.sin(n.a); n.o.position.set(n.x + dx * L - (n.type === 'comet' ? 25 * n.s : 0), n.y + dy * L, -88); n.o.rotation.z = Math.atan2(dy, dx) + (n.type === 'star' ? -PI / 2 : PI / 2); const f = Math.sin(clamp(q, 0, 1) * PI); n.o.scale.set(n.type === 'star' ? f : Math.min(1, f * 3), Math.max(0.01, n.type === 'star' ? f : Math.min(1, f * 3)), n.type === 'star' ? f : Math.min(1, f * 3)); }
    }
    /** Avance d'une image. c : { k monde, agi, map, az, night 0..1, calm }. */
    function step(dt, time, c) {
      if (now) { now.t += dt; if (now.t >= LAST[now.type]) { clear(); wait = c.calm ? 2.5 + rnd() * 3.5 : 6 + rnd() * 9; } else move(now, time); return; }
      if (io.still || (wait -= dt) > 0) return; const ufo = c.k === 'E' && c.agi, L = { E: ['rocket', 'rocket'], M: ['rocket', 'rocket'], G: [], D: [] }[c.k].slice(); if (c.night > 0.5) L.push('star', 'star', 'star', 'comet'); if (ufo) L.push('ufo', 'ufo', 'ufo');
      go(ufo && first ? 'ufo' : pick(L), c); if (ufo) first = false;
    }
    return { step, clear, go, get now() { return now; } };
  };
  window.createCiel.saucer = saucer;
})();
