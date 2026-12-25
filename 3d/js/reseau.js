// PROTOTYPE - NOT FOR PRODUCTION
// Le réseau de l'archipel : la mer, les ponts et leurs voitures, les rails et les trains, les avions, les bateaux.
// Chaque monde a sa version : métro aérien et avions sur la Terre, tubes et navettes sur Mars, télécabines et brise-glace sur Ganymède, capsules et remorqueurs sur la station.
// Les trajets sont calculés par js/trajets.js ; ici on dessine et on fait rouler.
(function () {
  'use strict';
  const PI = Math.PI, sin = Math.sin, cos = Math.cos, P = Plan.PITCH, Y = 2, SEA = { E: -2.5, M: -2.7, G: -2.5, D: -1.2 };
  const GLOW = { E: '#fff2c4', M: '#ffcf8a', G: '#aef0ff', D: '#ffcf7a' }, each = (n, f) => { for (let i = 0; i < n; i++) f(i, i / n * PI * 2); };
  const NAMES = { car: { E: 'Voiture', M: 'Rover', G: 'Motoneige' }, train: { E: 'Métro aérien', M: 'Train sous tube', G: 'Télécabine', D: 'Capsule' }, plane: { E: 'Avion', M: 'Navette', G: 'Hydravion', D: 'Navette' }, boat: { E: 'Cargo', M: 'Convoi des sables', G: 'Brise-glace', D: 'Remorqueur' } };

  // ---------- véhicules, dessinés vers +x, posés sur y = 0
  const BODY = {
    car(k) { k.box(1, 0.3, 0.5, 0, 0.12, 0, '#ffffff', { flat: true }); k.box(0.5, 0.25, 0.44, -0.05, 0.42, 0, '#cfe4f2', { flat: true }); },
    trainE(k) { k.box(2.5, 0.8, 0.92, 0, 0.14, 0, '#ffffff'); k.box(2.5, 0.2, 0.95, 0, 0.18, 0, '#e8573f', { flat: true }); k.box(2.2, 0.32, 0.96, 0, 0.5, 0, '#ffe9b0', { g: 'glow' }); k.box(2.4, 0.1, 0.8, 0, 0.94, 0, '#cfd6dd'); },
    headE(k) { BODY.trainE(k); k.ball(0.5, 1.2, 0.5, 0, '#e8573f', { sx: 0.8, sy: 0.8, sz: 0.92 }); for (const s of [-1, 1]) k.ball(0.09, 1.56, 0.4, s * 0.24, '#fff6d8', { g: 'glow', det: 0 }); },
    trainM(k) { k.cyl(0.42, 2.3, 1.15, 0.5, 0, '#f5e9da', { rz: PI / 2, seg: 10 }); k.box(1.9, 0.2, 0.88, 0, 0.44, 0, '#ffcf8a', { g: 'glow' }); },
    headM(k) { BODY.trainM(k); k.ball(0.42, 1.15, 0.5, 0, '#ff9350', { sx: 1.6 }); },
    trainG(k) { k.box(1.25, 1.05, 1.15, 0, 0.15, 0, '#ff7b54'); k.box(1.28, 0.42, 1.18, 0, 0.55, 0, '#dff6ff', { g: 'glow' }); k.box(1.1, 0.12, 1, 0, 1.2, 0, '#ffffff'); k.box(0.1, 1.5, 0.1, 0, 1.3, 0, '#5b6470'); k.box(0.6, 0.16, 0.2, 0, 2.7, 0, '#5b6470'); },
    trainD(k) { k.cyl(0.4, 1.3, 0.65, 0.5, 0, '#e8e4f0', { rz: PI / 2, seg: 10 }); for (const s of [-1, 1]) k.ball(0.4, s * 0.65, 0.5, 0, s > 0 ? '#8fe4ff' : '#ffb02e', { g: s > 0 ? 'glow' : undefined }); k.ring(0.43, 0.05, 0, 0.5, 0, '#ffcf7a', { up: true, ry: PI / 2, g: 'glow' }); },
    planeE(k) { k.cyl(0.42, 3.6, 1.8, 0.55, 0, '#ffffff', { rz: PI / 2, seg: 10 }); k.ball(0.42, 1.8, 0.55, 0, '#ffffff', { sx: 1.7 }); k.cone(0.42, 1.4, -1.8, 0.55, 0, '#ffffff', { rz: PI / 2, seg: 10 }); k.box(1.1, 0.1, 5.4, 0.1, 0.45, 0, '#e4eaf0'); k.box(0.7, 0.08, 2, -2.3, 0.7, 0, '#e4eaf0'); k.box(0.9, 1.1, 0.1, -2.5, 0.7, 0, '#e8573f', { rz: 0.25 }); for (const s of [-1, 1]) { k.cyl(0.2, 0.8, 0.9, 0.22, s * 1.35, '#e8573f', { rz: PI / 2, seg: 8 }); k.ball(0.09, 0.1, 0.5, s * 2.75, s > 0 ? '#6fe08a' : '#ff5a5a', { g: 'glow', det: 0 }); } k.box(2.8, 0.12, 0.88, 0.2, 0.66, 0, '#9fdcf5', { g: 'glow' }); },
    planeM(k) { k.cyl(0.5, 2.6, 1.3, 0.6, 0, '#f5e9da', { rz: PI / 2, seg: 10 }); k.ball(0.5, 1.3, 0.6, 0, '#2c4058', { sx: 1.5 }); k.box(1.9, 0.12, 3.6, -0.5, 0.35, 0, '#ff9350'); for (const s of [-1, 1]) { k.box(0.8, 0.9, 0.12, -1.1, 0.4, s * 1.6, '#f5e9da'); k.cyl(0.26, 0.5, -1.2, 0.6, s * 0.4, '#ffcf8a', { g: 'glow', rz: PI / 2, seg: 8 }); } },
    planeG(k) { BODY.planeE(k); for (const s of [-1, 1]) k.cyl(0.24, 2.4, 1.2, 0, s * 0.8, '#ff7b54', { rz: PI / 2, seg: 8 }); },
    planeD(k) { k.box(2.6, 0.7, 1, 0, 0.3, 0, '#e8e4f0'); k.ball(0.5, 1.3, 0.65, 0, '#8fe4ff', { g: 'glow' }); for (const s of [-1, 1]) { k.box(1.3, 0.08, 1.8, -0.2, 0.6, s * 1.5, '#2c4f8f'); k.ball(0.2, -1.4, 0.65, s * 0.3, '#ffb02e', { g: 'glow', det: 0 }); } },
    boatE(k) { k.box(11, 1.1, 3, -0.3, 0, 0, '#c93a2f'); k.box(1.8, 1.1, 2.1, 6, 0, 0, '#c93a2f'); k.box(11, 0.3, 3.05, -0.3, 1.1, 0, '#ffffff'); k.box(2, 2.4, 2.6, -4.4, 1.4, 0, '#ffffff'); k.box(2.05, 0.4, 2.65, -4.4, 2.9, 0, '#ffe9b0', { g: 'glow' }); k.cyl(0.4, 1.4, -4.9, 3.8, 0, '#e8573f', { seg: 8 }); for (let a = 0; a < 4; a++) for (let b = 0; b < 2; b++) for (let c = 0; c < 1 + ((a + b) % 3); c++) k.box(1.9, 0.75, 1.15, -2 + a * 2.05, 1.4 + c * 0.77, b * 1.3 - 0.65, ['#2a7de1', '#ffb23e', '#4a9d6a', '#e8573f', '#f5efe4'][(a * 2 + b + c) % 5]); },
    boatM(k) { k.box(8, 0.6, 3.4, 0, 1, 0, '#e07a45'); for (let i = 0; i < 6; i++) k.ball(0.75, i % 3 * 2.8 - 2.8, 0.75, i < 3 ? 1.6 : -1.6, '#3a2a28', { det: 0 }); k.box(2, 1.7, 2.6, 2.9, 1.6, 0, '#f5e9da'); k.box(2.05, 0.5, 2.65, 2.95, 2.4, 0, '#ffcf8a', { g: 'glow' }); for (let i = 0; i < 2; i++) k.cyl(1, 2.2, 1 - i * 2.4, 2.5, 0, '#f5e9da', { rz: PI / 2, seg: 10 }); },
    boatG(k) { k.box(8.4, 1.3, 2.9, -0.4, 0, 0, '#d8412f'); k.cone(1.45, 2.6, 3.7, 0.65, 0, '#d8412f', { rz: -PI / 2, seg: 4, rx: PI / 4 }); k.box(3.4, 1.7, 2.3, -1.4, 1.3, 0, '#ffffff'); k.box(3.45, 0.4, 2.35, -1.4, 2.2, 0, '#ffe9b0', { g: 'glow' }); k.box(1.6, 1, 2, -1.2, 3, 0, '#ffffff'); k.cyl(0.35, 1.2, -2.6, 3, 0, '#2b3648', { seg: 8 }); k.cyl(0.08, 2, -0.6, 4, 0, '#2b3648', { seg: 5 }); },
    boatD(k) { k.box(3.6, 1.6, 1.9, 0, 0.2, 0, '#ffb02e'); k.ball(0.9, 1.8, 1, 0, '#8fe4ff', { g: 'glow' }); for (const s of [-1, 1]) { k.cyl(0.35, 1.2, -1.2, 0.6, s * 1.25, '#5d5672', { rz: PI / 2, seg: 8 }); k.ball(0.3, -2.5, 0.65, s * 1.25, '#7fd0ff', { g: 'glow', det: 0 }); k.box(1.6, 0.14, 0.14, 2.6, 0.6, s * 0.7, '#5d5672'); } k.box(3, 1.6, 2.4, -5, 0.2, 0, '#d6d0e4'); k.box(1.2, 0.12, 0.12, -2.9, 0.9, 0, '#5d5672'); },
    sail(k) { k.box(2.4, 0.5, 0.9, 0, 0, 0, '#ffffff'); k.cone(0.45, 0.8, 1.2, 0.28, 0, '#ffffff', { rz: -PI / 2, seg: 4 }); k.cyl(0.05, 3.4, 0.1, 0.4, 0, '#8a6a45', { seg: 5 }); for (let i = 0; i < 5; i++) { k.box(1.5 - i * 0.29, 0.58, 0.05, -0.7 + i * 0.145, 0.75 + i * 0.58, 0.05, i % 2 ? '#ffffff' : '#ff8a5c', { flat: true }); k.box(0.8 - i * 0.15, 0.52, 0.05, 0.58 - i * 0.08, 0.65 + i * 0.52, -0.03, '#fff6e6', { flat: true }); } },
    ferry(k) { k.box(6, 0.9, 2.4, 0, 0, 0, '#2a5fa8'); k.box(5, 0.9, 2.1, -0.2, 0.9, 0, '#ffffff'); k.box(5.05, 0.35, 2.15, -0.2, 1.15, 0, '#ffe9b0', { g: 'glow' }); k.box(3, 0.7, 1.7, -0.4, 1.8, 0, '#ffffff'); k.cyl(0.32, 0.9, -1.2, 2.5, 0, '#ffb23e', { seg: 8 }); },
    floe(k) { k.cyl(1.6, 0.35, 0, -0.1, 0, '#eef8ff', { seg: 7, top: 0.9 }); k.cone(0.6, 0.8, 0.3, 0.2, 0.2, '#d4eefa', { seg: 5 }); },
    dune(k) { k.ball(2.4, 0, -0.5, 0, '#c9764c', { sy: 0.4, sx: 1.6, flat: true }); },
  };
  // ---------- ouvrages : rails et ponts, longs d'un quartier (rails) ou de deux (ponts), le long de x
  const via = (w, sea, L) => k => {
    const leg = (x, z, h, r = 0.13) => k.box(r * 2, h, r * 2, x, sea ? SEA[w] : 0, z, w === 'E' ? '#8a93a0' : w === 'M' ? '#d8b9a0' : w === 'G' ? '#7f97ab' : '#8d86a5', { flat: true }), up = sea ? -SEA[w] : 0;
    if (w === 'G') { leg(0, 0.95, 4.85 + up, 0.14); k.box(0.3, 0.2, 1.5, 0, 4.72, 0.3, '#ff7b54'); k.box(P, 0.06, 0.06, 0, 4.7, 0, '#2b3648', { flat: true }); return; }
    if (w === 'D') { k.box(P, 0.16, 0.5, 0, Y - 0.16, 0, '#a7a1b8', { flat: true }); k.box(P, 0.05, 0.12, 0, Y, 0, '#ffcf7a', { g: 'glow' }); if (!sea) leg(0, 0, Y - 0.16); return; }
    k.box(P + 0.6, 0.18, 1.3, 0, Y - 0.18, 0, w === 'M' ? '#e6cdb6' : '#b9c0c9', { flat: true }); for (const s of [-1, 1]) k.box(P + 0.6, 0.06, 0.07, 0, Y, s * 0.3, '#5b6470', { flat: true });
    for (const x of [-P / 4, P / 4]) { for (const s of [-1, 1]) leg(x, s * (sea ? 0.52 : 0.88), Y - 0.18 + up, sea ? 0.17 : 0.1); if (!sea) k.box(0.24, 0.16, 1.96, x, Y - 0.34, 0, w === 'M' ? '#d8b9a0' : '#8a93a0', { flat: true }); } // les piliers encadrent la rue, les voitures passent dessous
    if (w === 'M') { k.cyl(0.82, P, P / 2, Y + 0.5, 0, '#ffe0c4', { g: 'glass', rz: PI / 2, seg: 8 }); for (const x of [-P / 2, 0]) k.ring(0.84, 0.05, x, Y + 0.5, 0, '#ff9350', { up: true, ry: PI / 2 }); }
  };
  const stop = w => k => { const c = { E: ['#b9c0c9', '#d9694a'], M: ['#e6cdb6', '#ff9350'], G: ['#dfeaf2', '#6fa8cc'], D: ['#a7a1b8', '#ffb02e'] }[w]; k.box(5.4, 0.2, 1.3, 0, Y - 0.2, -1.35, c[0]); for (const x of [-2.4, 2.4]) { k.box(0.16, Y + 1.7, 0.16, x, 0, -1.8, c[0]); } k.box(5.8, 0.12, 1.9, 0, Y + 1.7, -1.3, c[1]); k.box(4.6, 0.08, 0.1, 0, Y + 1.55, -1.2, GLOW[w], { g: 'glow' }); k.box(1.6, Y, 0.7, 3.5, 0, -1.5, c[0]); };
  const bridge = (w, L) => k => {
    const S = SEA[w], n = 2 * P + 1.6; k.box(n, 0.16, 2.1, 0, -0.1, 0, L.road, { flat: true }); if (L.line) for (let x = -12; x <= 12; x += 2) k.box(0.8, 0.02, 0.1, x, 0.07, 0, L.line, { flat: true });
    const c = { E: '#d8412f', M: '#ff9350', G: '#ffffff', D: '#ffb02e' }[w]; for (const s of [-1, 1]) k.box(n, 0.3, 0.1, 0, 0.05, s * 1.05, c, { flat: true });
    if (w === 'D') { k.cyl(1.25, n, n / 2, 0.45, 0, '#cfeaff', { g: 'glass', rz: PI / 2, seg: 8 }); for (let i = 0; i < 7; i++) k.ring(1.27, 0.07, -n / 2 + i * n / 6, 0.45, 0, '#ffcf7a', { g: 'glow', up: true, ry: PI / 2 }); return; }
    if (w === 'M') { for (let i = -2; i <= 2; i++) { k.box(0.8, -S, 1.7, i * P * 0.44, S, 0, '#d8b9a0'); } for (let i = 0; i < 8; i++) for (const s of [-1, 1]) k.ball(0.13, -n / 2 + 1.6 + i * 3.7, 0.45, s * 1.05, GLOW.M, { g: 'glow' }); return; }
    const T = P * 0.52; for (const x of [-T, T]) { for (const s of [-1, 1]) { k.box(0.42, 6.4 - S, 0.34, x, S, s * 1.05, c); k.ball(0.2, x, 6.5, s * 1.05, w === 'E' ? '#ff9a8a' : GLOW.G, { g: 'glow' }); } for (const y of [2.8, 5.6]) k.box(0.32, 0.3, 2.3, x, y, 0, c); }
    const H = x => { const a = Math.abs(x); return a < T ? 1 + 4.9 * (a / T) ** 2 : 5.9 * (1 - (a - T) / (n / 2 - T)) + 0.3; }; for (const s of [-1, 1]) for (let i = 0; i < 14; i++) { const x0 = -n / 2 + i * n / 14, x1 = x0 + n / 14, a = H(x0), b = H(x1), m = (x0 + x1) / 2; k.box(Math.hypot(x1 - x0, b - a) + 0.05, 0.13, 0.13, m, (a + b) / 2, s * 1.05, c, { rz: Math.atan2(b - a, x1 - x0), flat: true }); k.box(0.05, (a + b) / 2, 0.05, m, 0, s * 1.05, c, { flat: true }); }
  };

  const O = new THREE.Object3D(), C = new THREE.Color(), geo = {};
  O.rotation.order = 'YXZ';
  /** Un modèle dessiné n fois, déplacé à chaque image. */
  class Fleet {
    constructor(root, id, n, make, tints) { if (!geo[id]) { const k = new Kit(5); k.ao = false; make(k); geo[id] = k.mesh().children; for (const m of geo[id]) m.geometry.userData.shared = true; } this.g = new THREE.Group(); this.n = n; this.m = geo[id].map(p => { const m = new THREE.InstancedMesh(p.geometry, p.material, n); m.castShadow = p.castShadow; m.renderOrder = p.renderOrder; m.frustumCulled = false; if (tints && p.castShadow) for (let i = 0; i < n; i++) m.setColorAt(i, C.set(tints[i % tints.length])); this.g.add(m); return m; }); root.add(this.g); }
    set(i, x, y, z, ry = 0, rz = 0, s = 1) { O.position.set(x, y, z); O.rotation.set(0, ry, rz); O.scale.setScalar(s); O.updateMatrix(); for (const m of this.m) m.setMatrixAt(i, O.matrix); }
    done() { for (const m of this.m) m.instanceMatrix.needsUpdate = true; }
  }

  /**
   * Construit le réseau d'une île ou d'un archipel.
   * @param {{root:object, map:object, w:string, land:object, stamp:Function, tune:object}} c groupe d'accueil, plan (js/plan.js), monde, couleurs du sol, dessin par lots, réglages
   * @returns {{g:object, step:(t:number)=>void, pose:(kind:string, i:number)=>object|null, count:(kind:string)=>number, water:object|null, rail:object|null}}
   */
  window.createReseau = function (c) {
    const { map, w, land: L, stamp, tune } = c, g = new THREE.Group(), many = map.isles.length > 1, S = SEA[w], F = {}, N = { car: 0, train: 0, plane: 0, boat: 0 }, Q = {}; c.root.add(g); let water = null, time = 0;
    const b = map.box, R = Math.hypot(b.x1 - b.x0, b.z1 - b.z0) / 2, mx = (b.x0 + b.x1) / 2, mz = (b.z0 + b.z1) / 2;
    // ---------- la mer (de poussière sur Mars), fondue sur les bords
    if (w !== 'D') {
      const r = R + 70, G = new THREE.CircleGeometry(r, 72).rotateX(-PI / 2), rings = new THREE.RingGeometry(0.01, r, 72, 10).rotateX(-PI / 2), p = rings.getAttribute('position'), col = new Float32Array(p.count * 4), A = C.set({ E: '#3f9fc4', M: '#b7673f', G: '#2b7596' }[w]).clone(), B = C.set({ E: '#7ccbe0', M: '#d99a6c', G: '#5fa9c4' }[w]).clone(); G.dispose();
      for (let i = 0; i < p.count; i++) { const f = Math.hypot(p.getX(i), p.getZ(i)) / r, a = Math.max(0, Math.min(1, (1 - f) / 0.34)); C.copy(A).lerp(B, f); col.set([C.r, C.g, C.b, Math.min(1, a * a * (3 - 2 * a) * 1.04)], i * 4); }
      rings.setAttribute('color', new THREE.BufferAttribute(col, 4)); water = new THREE.Mesh(rings, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false })); water.position.set(mx, S, mz); water.receiveShadow = true; water.renderOrder = -1; g.add(water);
      const seeds = [], rnd = (a, d) => { const n = sin(a * 127.1 + d * 311.7) * 43758.5; return n - Math.floor(n); }, off = (x, z) => !map.isles.some(s => Math.abs(x - s.x) < 2.5 * P + 5 && Math.abs(z - s.z) < 2.5 * P + 5); for (let i = 0; i < 90 + R; i++) { const a = rnd(i, 1) * 2 * PI, d = Math.sqrt(rnd(i, 2)) * (R + 44), x = mx + cos(a) * d, z = mz + sin(a) * d; if (off(x, z)) seeds.push([x, z, rnd(i, 3) * 0.5 - 0.25, 0.7 + rnd(i, 4) * 0.9]); }
      const sea = new THREE.Group(); sea.position.y = S; g.add(sea); if (w === 'G') stamp(sea, 'glacon', seeds.filter((_, i) => i % 2), BODY.floe); if (w === 'M') stamp(sea, 'dune', seeds.filter((_, i) => i % 2), BODY.dune); else { stamp(sea, 'ecume' + w, seeds.filter((_, i) => i % 2 === 0 || w === 'E'), k => { k.box(1.5, 0.03, 0.12, 0, 0.03, 0, '#e4f7fc', { flat: true }); k.box(0.8, 0.03, 0.1, 0.5, 0.03, 0.4, '#e4f7fc', { flat: true }); }); sea.userData.waves = true; } for (const m of sea.children) m.castShadow = w !== 'E' && m.castShadow; Q.sea = sea;
    }
    // ---------- ponts et voitures
    if (many) {
      const B = Trajets.bridges(map); stamp(g, 'pont' + w + (w === 'E' ? L.road : ''), B.map(q => [q.x, q.z, q.v ? PI / 2 : 0]), bridge(w, L));
      if (w !== 'D') { Q.roads = B.map(q => new Trajets.Path(Trajets.round(Trajets.lane(q.road, 0.38), 0.5))); N.car = B.length * 7; F.car = new Fleet(g, 'car', N.car, BODY.car, w === 'E' ? ['#e8573f', '#ffc94a', '#4a90d9', '#ffffff', '#6fc28a', '#b77be0'] : ['#ffffff', '#ff9350', '#ffd873']); }
      // ---------- rails, haltes, trains
      const r = Trajets.rails(map), at = q => [q.x, q.z, q.v ? PI / 2 : 0]; stamp(g, 'rail' + w, r.segs.filter(q => !q.sea).map(at), via(w, false, L)); stamp(g, 'railmer' + w, r.segs.filter(q => q.sea).map(at), via(w, true, L));
      Q.rail = new Trajets.Path(Trajets.round(r.corners, 1.6)); stamp(g, 'halte' + w, r.stops.filter((_, i) => i % 2).map(([x, z]) => [x, z, PI]), stop(w));
      if (w === 'G') { N.train = Math.min(90, Math.floor(Q.rail.L / 13)); Q.cars = 1; Q.time = Trajets.timetable(Q.rail.L, [], tune.trainSpeed * 0.45, 0); } else { N.train = Math.min(9, map.isles.length + (w === 'D' ? 3 : 0)); Q.cars = w === 'D' ? 2 : 4; Q.time = Trajets.timetable(Q.rail.L, r.stops.map(([x, z]) => Q.rail.near(x, z)), tune.trainSpeed, tune.trainStop); }
      if (w === 'E' || w === 'M') { F.head = new Fleet(g, 'head' + w, N.train, BODY['head' + w]); F.wagon = new Fleet(g, 'train' + w, N.train * (Q.cars - 1), BODY['train' + w]); } else F.wagon = new Fleet(g, 'train' + w, N.train * Q.cars, BODY['train' + w]); Q.gap = w === 'D' ? 1.9 : 2.75;
      // ---------- avions : dès la 3e île
      const f = Trajets.flights(map); if (f) { const curve = new THREE.CatmullRomCurve3(f.pts.map(([x, z, y]) => new THREE.Vector3(x, y, z)), true, 'centripetal'), n = f.pts.length * 26; Q.air = new Trajets.Path(curve.getSpacedPoints(n).slice(0, n).map(v => [v.x, v.z, Math.max(0.3, v.y)])); Q.fly = Trajets.timetable(Q.air.L, f.stops.map(([x, z]) => Q.air.near(x, z)), tune.planeSpeed, tune.trainStop * 1.4); N.plane = Math.min(8, f.stops.length); F.plane = new Fleet(g, 'plane' + w, N.plane, BODY['plane' + w]); }
      // ---------- bateaux : dès la 4e île
      const port = map.isles.map(s => s.marks.find(m => m.kind === 'port')).find(Boolean); if (port) { Q.route = new Trajets.Path(Trajets.coast(map, 9.5)); const s = Q.route.near(port.x, b.z1 + 9.5); N.boat = Math.min(5, 2 + Math.floor(map.isles.length / 4)); Q.sail = Trajets.timetable(Q.route.L, [s], tune.boatSpeed, tune.trainStop * 4); F.boat = new Fleet(g, 'boat' + w, N.boat, BODY['boat' + w]); if (w === 'E') { Q.out = new Trajets.Path(Trajets.coast(map, 21).reverse()); F.sail = new Fleet(g, 'sail', 9, BODY.sail); F.ferry = new Fleet(g, 'ferry', 2, BODY.ferry); } }
    }
    const o = {}, bank = (path, s) => { const a = path.at(s - 2, {}).ry, z = path.at(s + 2, {}).ry; let d = z - a; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; return d; };
    /** Position d'un véhicule : {x, y, z, ry, pitch, h hauteur, len longueur} ; kind : car, train, plane ou boat. */
    function pose(kind, i, t = time) {
      if (!N[kind]) return null; i = ((i % N[kind]) + N[kind]) % N[kind];
      if (kind === 'car') { const p = Q.roads[i % Q.roads.length], n = Math.floor(i / Q.roads.length); p.at(t * (3.1 + (n % 3) * 0.15) + n * p.L / 7, o); o.y = 0.06; o.h = 0.7; o.len = 1; return o; }
      if (kind === 'train') { Q.rail.at(Q.time.at(t + i * Q.time.T / N.train), o); o.y = Y + 0.02; o.h = w === 'G' ? 2.4 : 1; o.len = w === 'G' ? 1.2 : 2.6; return o; }
      if (kind === 'plane') { const s = Q.fly.at(t + i * Q.fly.T / N.plane); Q.air.at(s, o); o.roll = o.y > 3 ? Math.max(-0.5, Math.min(0.5, bank(Q.air, s) * 1.6)) : 0; o.h = 1.3; o.len = 4; return o; }
      Q.route.at(Q.sail.at(t + i * Q.sail.T / N.boat), o); o.y = S + sin(t * 0.9 + i) * 0.1; o.h = 4; o.len = 11; return o;
    }
    /** Avance tous les véhicules à l'instant t. */
    function step(t) {
      time = t; if (Q.sea && Q.sea.userData.waves) Q.sea.position.y = S + sin(t * 0.8) * 0.05;
      if (F.car) { for (let i = 0; i < N.car; i++) { pose('car', i); F.car.set(i, o.x, o.y, o.z, o.ry); } F.car.done(); }
      if (F.wagon) { for (let i = 0; i < N.train; i++) { const s = Q.time.at(t + i * Q.time.T / N.train); for (let j = 0; j < Q.cars; j++) { Q.rail.at(s - j * Q.gap, o); const y = Y + 0.03 + (w === 'G' ? sin(t * 1.4 + i) * 0.04 : 0); if (F.head) { if (j) F.wagon.set(i * (Q.cars - 1) + j - 1, o.x, y, o.z, o.ry); else F.head.set(i, o.x, y, o.z, o.ry); } else F.wagon.set(i * Q.cars + j, o.x, y, o.z, o.ry); } } F.wagon.done(); if (F.head) F.head.done(); }
      if (F.plane) { for (let i = 0; i < N.plane; i++) { pose('plane', i); O.rotation.x = 0; O.position.set(o.x, o.y, o.z); O.rotation.set(o.roll, o.ry, o.pitch); O.scale.setScalar(1.15); O.updateMatrix(); for (const m of F.plane.m) m.setMatrixAt(i, O.matrix); } F.plane.done(); }
      if (F.boat) { for (let i = 0; i < N.boat; i++) { pose('boat', i); F.boat.set(i, o.x, o.y, o.z, o.ry, sin(t * 0.7 + i) * 0.012); } F.boat.done(); }
      if (F.sail) { for (let i = 0; i < 9; i++) { Q.out.at(t * (1.1 + (i % 3) * 0.2) + i * Q.out.L / 9, o); F.sail.set(i, o.x + sin(i * 7) * 6, S, o.z + cos(i * 5) * 6, o.ry, sin(t * 1.1 + i) * 0.05, 1.3); } F.sail.done(); for (let i = 0; i < 2; i++) { Q.out.at(t * 2.6 + (i + 0.35) * Q.out.L / 2, o); F.ferry.set(i, o.x, S, o.z, o.ry, sin(t * 0.8 + i) * 0.015); } F.ferry.done(); }
    }
    return { g, step, pose, count: k => N[k] || 0, water, get rail() { return Q.rail || null; } };
  };
  window.Reseau = { NAMES, SEA, BODY, Fleet };
})();
