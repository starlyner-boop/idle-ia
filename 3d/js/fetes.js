// PROTOTYPE - NOT FOR PRODUCTION
// Ce qui se fête : feux d'artifice, inauguration d'une île, et les évènements en ville (concert, match, marathon, montgolfières).
// Seulement l'image : les bonus sont dans js/engine.js.
(function () {
  'use strict';
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, P = Plan.PITCH, COL = ['#ff5a8a', '#ffd166', '#5ee0ff', '#6fe08a', '#ff8a5c', '#a87bff'], { Fleet } = Reseau;
  const balloon = k => { k.ball(2, 0, 4.6, 0, '#ffffff', { sy: 1.15 }); k.cone(1.35, 1.9, 0, 3.6, 0, '#ffffff', { rx: PI, seg: 10 }); k.ring(1.75, 0.13, 0, 4.1, 0, '#fff2c4'); k.box(0.8, 0.6, 0.8, 0, 0.6, 0, '#a9794f'); for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(0.04, 1.1, 0.04, a * 0.36, 1.1, b * 0.36, '#5b4630'); k.ball(0.22, 0, 1.7, 0, '#ffb04a', { g: 'glow', det: 0 }); };
  const runner = k => { k.box(0.22, 0.32, 0.26, 0, 0.3, 0, '#ffffff'); k.box(0.36, 0.3, 0.12, 0, 0, 0, '#3b4a6b', { flat: true }); k.ball(0.15, 0.03, 0.78, 0, '#f3c9a0', { det: 0 }); };
  const blimp = k => { k.ball(2, 0, 0, 0, '#ffffff', { sx: 2.1 }); k.ball(2.02, 0, 0, 0, '#ff5a8a', { sx: 0.55 }); k.box(1.8, 0.7, 0.9, 0.3, -2.5, 0, '#2b3648'); for (const a of [0, PI / 2, PI, -PI / 2]) k.box(1.3, 1.5, 0.12, -3.8, 0.4 * cos(a), 0.4 * sin(a), '#ffd166', { rx: a }); k.box(1.4, 0.3, 0.95, 0.4, -2.2, 0, '#ffe9b0', { g: 'glow' }); };
  const beam = k => k.cyl(0.35, 34, 0, 0, 0, '#ffffff', { g: 'glass', top: 8, seg: 12 });

  /** @param {{root:object, sparks:object, still:boolean, sfx:(k:string)=>void}} io */
  window.createFetes = function (io) {
    let now = null, party = null; const rnd = Math.random, mats = COL.map(c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }));
    /** Une fusée de feu d'artifice qui éclate en (x, y, z). */
    function burst(x, y, z, big = 1) { const c = COL[Math.floor(rnd() * 6)]; io.sparks.emit(x, y, z, io.still ? 12 : 34, [c, c, '#ffffff'], 'star', 0.36 * big, big); }
    const find = (map, kind) => { for (const s of map.isles) for (const m of s.marks) if (m.kind === kind) return m; return null; };
    function stop() { if (now) { for (const f of now.F) { K3.dispose(f.g || f); } now = null; } }
    /** Lance un évènement en ville : concert, match, marathon ou ballons. map : plan du monde. */
    function start(type, map) {
      stop(); const n = { type, t: 0, F: [], fire: 0.6 }, s0 = map.isles[0], b = map.box; n.R = Math.min(110, Math.max(b.x1 - b.x0, b.z1 - b.z0) / 2); n.cx = s0.x; n.cz = s0.z;
      if (type === 'ballons') { n.N = Math.min(16, 6 + map.isles.length); n.F.push(n.f = new Fleet(io.root, 'ballon', n.N, balloon, COL)); }
      else if (type === 'marathon') { n.N = 70; n.F.push(n.f = new Fleet(io.root, 'coureur', n.N, runner, COL)); n.path = new Trajets.Path(Trajets.round([[s0.x - 1.5 * P, s0.z - 1.5 * P], [s0.x + 1.5 * P, s0.z - 1.5 * P], [s0.x + 1.5 * P, s0.z + 1.5 * P], [s0.x - 1.5 * P, s0.z + 1.5 * P]], 1)); }
      else if (type === 'match') { const m = find(map, 'stade') || s0; n.x = m.x; n.z = m.z; n.F.push(n.f = new Fleet(io.root, 'dirigeable', 1, blimp)); }
      else { const m = find(map, 'scene') || { x: s0.x, z: s0.z + 2 * P }; n.x = m.x; n.z = m.z; if (!geoBeam) { const k = new Kit(1); beam(k); geoBeam = k.mesh().children[0].geometry; geoBeam.userData.shared = true; } for (let i = 0; i < 6; i++) { const q = new THREE.Mesh(geoBeam, mats[i]); q.position.set(m.x + (i - 2.5) * 1.6, 0.4, m.z); io.root.add(q); n.F.push(q); } }
      now = n; return n;
    }
    let geoBeam = null;
    /** Feux d'artifice pendant sec secondes au-dessus de (x, z). */
    function celebrate(x, z, sec) { party = { x, z, t: sec, next: 0 }; }
    function step(dt, time) {
      if (party) { party.t -= dt; if ((party.next -= dt) < 0) { party.next = io.still ? 1.2 : 0.3 + rnd() * 0.35; burst(party.x + (rnd() - 0.5) * 46, 17 + rnd() * 12, party.z + (rnd() - 0.5) * 34, 1.25); } if (party.t <= 0) party = null; }
      if (!now) return; const n = now, f = n.f; n.t += dt;
      if (n.type === 'ballons') { for (let i = 0; i < n.N; i++) { const a = i * 2.4 + time * 0.015, r = 18 + (i / n.N) * n.R * 0.95; f.set(i, n.cx + cos(a) * r, Math.min(1, n.t / 7) * (17 + (i % 5) * 3.4) + sin(time * 0.5 + i) * 0.7 - (1 - Math.min(1, n.t / 7)) * 2, n.cz + sin(a) * r, i, 0, 1.25); } f.done(); }
      else if (n.type === 'marathon') { const o = {}; for (let i = 0; i < n.N; i++) { n.path.at(n.t * (3.2 + (i % 7) * 0.05) - i * 0.5 + 60, o); const u = ((i * 7) % 5 - 2) * 0.24; f.set(i, o.x + sin(o.ry) * u, 0.08 + Math.abs(sin(time * 9 + i)) * 0.13, o.z + cos(o.ry) * u, o.ry, 0, 1.35); } f.done(); }
      else if (n.type === 'match') { const a = time * 0.16; f.set(0, n.x + cos(a) * 24, 20 + sin(time * 0.6) * 0.6, n.z + sin(a) * 24, -a - PI / 2, 0, 1.3); f.done(); }
      else n.F.forEach((q, i) => { q.rotation.set(sin(time * 0.8 + i * 1.1) * 0.45, 0, cos(time * 0.65 + i * 0.9) * 0.5); });
      if ((n.type === 'match' || n.type === 'concert') && (n.fire -= dt) < 0) { n.fire = io.still ? 4 : 1.3 + rnd() * 1.6; burst(n.x + (rnd() - 0.5) * 20, 15 + rnd() * 7, n.z + (rnd() - 0.5) * 14); }
    }
    return { start, stop, step, burst, celebrate, clear() { stop(); party = null; }, get now() { return now && now.type; }, get partying() { return !!party; } };
  };
})();
