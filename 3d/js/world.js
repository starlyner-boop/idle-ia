// PROTOTYPE - NOT FOR PRODUCTION
// Le décor 3D : une maquette par monde, la caméra, la lumière, les décollages et le voyage.
// Il ne décide de rien : il lit la partie avec sync() et prévient l'interface quand on touche un bâtiment.
(function () {
  'use strict';
  const { MAT, dispose, planet, Sparks } = K3, PI = Math.PI, V = new THREE.Vector3(), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const PLACE = {
    E: { ann: [-4, 4], dev: [4, 4], ds: [-4, -4], spc: [4, -4], llm: [-12, 4], ast: [12, 4], agt: [-12, -4], mm: [12, -4], frt: [0, -12], dfk: [-12, -12], srv: [12, -12], job: [-12, -20], drn: [12, -20], asi: [0, -20.5] },
    round: [[0, 3], [-7.6, 4.4], [7.6, 4.4], [-4.2, -4.4], [4.4, -4.6], [-12.2, -3.2], [12.2, -3.4], [-9, -11.4], [9.4, -11.4], [0, -13]],
  };
  // ciel (haut, milieu, bas), lumière du soleil, lumière du ciel, force des lampes
  const MOOD = {
    day: { bloom: 0.12, sky: ['#6fc3e6', '#bfe6ee', '#f3f4e2'], sun: '#fff1d6', sunI: 3, up: '#dff4ff', down: '#b7c79a', hemi: 1.9, glow: 0.95, dir: [14, 24, 13] },
    gold: { bloom: 0.4, sky: ['#5fa6d8', '#ffd3a1', '#ffeccd'], sun: '#ffe3bd', sunI: 3, up: '#ffe9d0', down: '#a9a07c', hemi: 1.7, glow: 1.1, dir: [20, 17, 11] },
    night: { bloom: 1, sky: ['#0b0f2b', '#38204f', '#9c3348'], sun: '#8f9cff', sunI: 1.25, up: '#6a6bb0', down: '#4c2a3c', hemi: 1.35, glow: 1.75, dir: [-14, 22, 12] },
    M: { bloom: 0.7, sky: ['#2c1426', '#8d4452', '#f0b98c'], sun: '#ffe4c4', sunI: 2.9, up: '#ffd9c4', down: '#8a4a3a', hemi: 1.6, glow: 1.35, dir: [16, 18, 12] },
    G: { bloom: 0.9, sky: ['#040a18', '#0e2748', '#3a719b'], sun: '#e8f4ff', sunI: 2.8, up: '#a9cdf0', down: '#46607e', hemi: 1.9, glow: 1.5, dir: [-16, 20, 12] },
    D: { bloom: 1, sky: ['#050308', '#170b20', '#42201c'], sun: '#ffdca8', sunI: 3, up: '#8f7bb0', down: '#5a3420', hemi: 1.75, glow: 1.5, dir: [15, 15, -5] },
  };
  const VIS = [1, 10, 25, 50, 100, 200, 400], visual = lv => VIS.filter(v => lv >= v).length;

  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{pick:(id:string)=>void, touch:()=>void, tune:object}} io
   */
  function createWorld(canvas, io) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    R.toneMapping = THREE.NoToneMapping; R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.autoUpdate = false;
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 1, 400), hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight();
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.05; sun.shadow.bias = -0.0006; scene.add(hemi, sun, sun.target);
    const root = new THREE.Group(), sky = new THREE.Group(), sparks = new Sparks(); scene.add(root, sky, sparks.m);
    let comp = null, bloom = null, high = false, wide = 0, W = 1, H = 1, k = null, moodK = null, plots = {}, extras = [], state = null, frameN = 0, time = 0, flight = null, trip = null, cover = null, pad = null, padKey = '';
    const view = { az: 0.5, el: 0.6, zoom: 1, tx: 0, ty: 1, tz: 0, r: 12, h: 8, gaz: 0.5, gel: 0.6, gzoom: 1, gx: 0, gy: 1, gz: 0, gr: 12, gh: 8, punch: 0 };

    // ---------- ciel et lumière
    function gradient(cols) { const c = document.createElement('canvas'); c.width = 4; c.height = 256; const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 256); cols.forEach((x, i) => l.addColorStop([0, 0.52, 1][i], x)); g.fillStyle = l; g.fillRect(0, 0, 4, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
    function setMood(m) {
      if (moodK === m) return; moodK = m; const d = MOOD[m]; if (scene.background && scene.background.dispose) scene.background.dispose(); scene.background = gradient(d.sky);
      sun.color.set(d.sun); sun.intensity = d.sunI; hemi.color.set(d.up); hemi.groundColor.set(d.down); hemi.intensity = d.hemi; MAT.glow.color.setScalar(d.glow); if (bloom) bloom.strength = io.tune.bloom * d.bloom; buildSky(m);
    }
    function stars(n, r = 170) { const p = []; for (let i = 0; i < n; i++) { const a = Math.random() * 2 * PI, y = Math.random() * 1.5 - 0.5, q = Math.sqrt(Math.max(0, 1 - y * y)); p.push(Math.cos(a) * q * r, y * r, Math.sin(a) * q * r); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); return new THREE.Points(g, new THREE.PointsMaterial({ color: '#ffffff', size: 1.7, sizeAttenuation: false, transparent: true, opacity: 0.85 })); }
    const JUP = ['#f3e0c0', '#d9a066', '#f0d9b4', '#b5651d', '#f3e0c0', '#c98a52', '#8a4a2a', '#d9a066', '#f3e0c0', '#b5651d', '#ead0a6'];
    const COLOR = {
      earth: (x, y, z) => { const n = Math.sin(x * 4 + 1) * Math.cos(z * 3.4) + Math.sin(y * 5 + x * 2.2); return Math.abs(y) > 0.88 ? '#f4fbff' : n > 0.45 ? '#5da65a' : n > 0.32 ? '#d8c48a' : '#2f7fc4'; },
      mars: (x, y, z) => { const n = Math.sin(x * 5 + 2) * Math.cos(z * 4) + Math.sin(y * 6 + z * 3); return y > 0.93 ? '#f6e9e0' : n > 0.6 ? '#8a3a20' : n < -0.7 ? '#e08a50' : '#c1542a'; },
      gan: (x, y, z) => { const n = Math.sin(x * 6) * Math.cos(z * 5 + 1) + Math.sin(y * 5 - x * 3); return Math.abs(y) > 0.86 ? '#f2f9fd' : n > 0.5 ? '#6e6658' : n < -0.6 ? '#c9d6de' : '#9c9484'; },
      jup: (x, y, z) => (((x - 0.35) / 0.24) ** 2 + ((y + 0.33) / 0.12) ** 2 < 1 && z > 0 ? '#c9472f' : JUP[clamp(Math.floor((y + Math.sin(x * 5) * 0.03 + 1) / 2 * JUP.length), 0, JUP.length - 1)]),
      sun: (x, y, z) => { const n = Math.sin(x * 9 + y * 4) * Math.cos(z * 8) + Math.sin(y * 11 + z * 5); return n > 0.9 ? '#fff6c8' : n < -0.9 ? '#ff8a1e' : '#ffc53d'; },
      moon: (x, y, z) => (Math.sin(x * 9) * Math.cos(z * 8 + y * 6) > 0.45 ? '#b8bdd6' : '#dfe3f2'),
    };
    let skyAnim = [];
    function buildSky(m) {
      while (sky.children.length) dispose(sky.children[0]); skyAnim = []; cover = null;
      const put = (o, x, y, z, f) => { o.position.set(x, y, z); sky.add(o); if (f) skyAnim.push(t => f(o, t)); return o; };
      if (m === 'day' || m === 'gold') for (let i = 0; i < 7; i++) { const c = new Kit(i + 3); c.ao = false; for (let j = 0; j < 5; j++) c.ball(1.6 + c.rnd() * 1.5, (j - 2) * 1.9, c.rnd() * 0.8, c.rnd() * 1.4, m === 'day' ? '#ffffff' : '#fff0dc', { sy: 0.55, flat: true }); const g = c.mesh(); g.children[0].castShadow = false; g.children[0].receiveShadow = false; const z = -30 - i * 9, x0 = i * 23; put(g, 0, -20 + (i % 3) * 5, z, (o, t) => { o.position.x = ((x0 + t * (0.5 + i * 0.08)) % 150) - 75; }); }
      if (m === 'night') { put(stars(500), 0, 0, 0); put(planet(7, COLOR.moon, 3), 30, -22, -95); }
      if (m === 'M') { put(stars(120), 0, 0, 0).material.opacity = 0.4; put(planet(2.6, COLOR.earth, 6), 24, -11, -85, (o, t) => { o.rotation.y = t * 0.2; }); put(planet(1.5, COLOR.moon, 2), 33, -4, -90); }
      if (m === 'G') { put(stars(700), 0, 0, 0); put(planet(25, COLOR.jup, 14, true), 17, -9, -105, (o, t) => { o.rotation.y = t * 0.02; o.rotation.z = 0.12; }).material.color.setScalar(0.92); put(planet(2, COLOR.moon, 2), -22, 2, -90); }
      if (m === 'D') {
        put(stars(900), 0, 0, 0); const s = put(planet(18, COLOR.sun, 12, true), 7, -6, -92, (o, t) => { o.rotation.y = t * 0.04; }); s.material.color.setScalar(1.25);
        const n = 900, im = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.24, 1.24, 0.12, 6).rotateX(PI / 2), new THREE.MeshLambertMaterial({ color: '#3a5fae', emissive: '#16264e' }), n), o = new THREE.Object3D(); // collecteurs de l'essaim
        for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, a = i * 2.39996, q = Math.sqrt(1 - y * y); o.position.set(Math.cos(a) * q * 20, y * 20, Math.sin(a) * q * 20); o.lookAt(0, 0, 0); o.updateMatrix(); im.setMatrixAt(((i * 557) % n), o.matrix); }
        im.count = 0; cover = put(im, 7, -6, -92, (q, t) => { q.rotation.y = t * 0.05; q.rotation.z = 0.2; });
      }
    }

    // ---------- socles des mondes
    const cityLevel = e => { const L = e.DATA.earth.lines, own = L.filter(l => e.S.lv[l.id] > 0).length; return Math.min(42, Math.floor(own * 1.6 + (e.S.dir ? 3 : 0) + (e.S.agi ? 4 : 0) + Math.max(0, Math.log10(e.S.total + 1) / 3))); };
    const era = e => (e.S.agi ? 2 : e.S.dir ? 1 : 0);
    const EB = [{ x: 8, z0: -8 }, { x: 16, z0: -16 }, { x: 16, z0: -24.5 }];
    function shapeSlab(kit, pts, layers) { // îlot en couches, posé sous y = 0
      const arr = []; let y0 = 0;
      for (const [h, s0, s1, col] of layers) { const n = pts.length; arr.length = 0; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], c = pts.c; const P = (p, s, y) => [c[0] + (p[0] - c[0]) * s, y, c[1] + (p[1] - c[1]) * s], A = P(a, s0, y0), B = P(b, s0, y0), C = P(a, s1, y0 - h), D = P(b, s1, y0 - h); arr.push(...[c[0], y0, c[1]], ...B, ...A, ...A, ...B, ...C, ...B, ...D, ...C); } kit.add(arr.slice(), 0, 0, 0, 1, 1, 1, col); y0 -= h; }
    }
    const rounded = (x0, x1, z0, z1, r) => { const p = []; for (const [cx, cz, a0] of [[x1 - r, z1 - r, 0], [x0 + r, z1 - r, PI / 2], [x0 + r, z0 + r, PI], [x1 - r, z0 + r, 1.5 * PI]]) for (let i = 0; i <= 5; i++) { const a = a0 + i / 5 * PI / 2; p.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r]); } p.c = [(x0 + x1) / 2, (z0 + z1) / 2]; return p; };
    const blob = (rx, rz, cz, seed) => { const q = new Kit(seed), p = []; for (let i = 0; i < 44; i++) { const a = i / 44 * 2 * PI, f = 1 + (q.rnd() - 0.5) * 0.09 + 0.04 * Math.sin(a * 3); p.push([Math.cos(a) * rx * f, cz + Math.sin(a) * rz * f]); } p.c = [0, cz]; return p; };

    function groundEarth(e) {
      const E = era(e), b = EB[E], g = new Kit(5), night = E === 2, grass = night ? '#4a5a52' : E ? '#9cbf6c' : '#8fcb78', road = night ? '#2b2d3d' : '#6d7684', line = night ? '#ff6a78' : '#ffffff';
      shapeSlab(g, rounded(-b.x - 5.6, b.x + 5.6, b.z0 - 5.6, 8 + 4.6, 4), [[0.5, 1, 1, grass], [1.1, 0.985, 0.95, '#a9794f'], [1.6, 0.93, 0.8, '#7d5a48'], [1.6, 0.76, 0.5, '#5f4a48']]);
      const zc = (8 + b.z0) / 2, zl = 8 - b.z0, strip = (w, d, x, z) => g.box(w, 0.06, d, x, 0, z, road, { flat: true }), dash = (x, z, v) => { for (let q = -v.n; q <= v.n; q++) g.box(v.x ? 0.8 : 0.1, 0.02, v.x ? 0.1 : 0.8, x + (v.x ? q * 2 : 0), 0.06, z + (v.x ? 0 : q * 2), line, { flat: true }); };
      for (const s of [-1, 1]) { strip(1.5, zl + 1.5, s * b.x, zc); dash(s * b.x, zc, { n: Math.floor(zl / 4) }); } strip(b.x * 2, 1.5, 0, 8); strip(b.x * 2, 1.5, 0, b.z0); dash(0, 8, { x: 1, n: Math.floor(b.x / 2) }); dash(0, b.z0, { x: 1, n: Math.floor(b.x / 2) });
      strip(1.2, 16, 0, 0); strip(b.x * 2, 1.2, 0, 0); if (E) { for (const s of [-1, 1]) strip(1.2, zl, s * 8, zc); strip(b.x * 2, 1.2, 0, -8); } if (E > 1) strip(b.x * 2, 1.2, 0, -16);
      // lampadaires et arbres au bord des rues
      for (let i = -b.x + 4; i < b.x; i += 4) { g.cyl(0.05, 1.5, i, 0, 9.2, '#5b6470', { seg: 5 }); g.ball(0.16, i, 1.55, 9.2, night ? '#ff9aa6' : '#fff2c4', { g: 'glow', det: 0 }); }
      for (let i = 0; i < b.x * 1.6; i++) PROPS.tree(g, -b.x - 3.6 + g.rnd() * (b.x * 2 + 7.2), 0, 10.1 + g.rnd() * 1.6, 0.8 + g.rnd() * 0.7, night ? '#3d5a4c' : i % 4 ? '#5aa35c' : '#7fb84e');
      return g;
    }
    function suburb(e) { // la ville grandit avec la partie : maisons, puis immeubles, puis gratte-ciel
      const E = era(e), b = EB[E], lv = cityLevel(e), g = new Kit(11), spots = [], zl = 8 - b.z0, wall = ['#f7ead2', '#f2d3bd', '#dfe9ec', '#f5e3a9', '#e6d7ee'], wallN = ['#454a68', '#524560', '#3b4c66', '#5a4250'], roof = ['#d9694a', '#4b7ea6', '#c98f3c', '#7a9a58'];
      for (let x = -b.x - 2.8; x <= b.x + 2.9; x += 2.7) spots.push([x, b.z0 - 2.9]); for (let z = 6.2; z > b.z0 - 1; z -= 2.7) spots.push([-b.x - 2.9, z], [b.x + 2.9, z]);
      const order = spots.map((s, i) => [s, (i * 37) % spots.length]).sort((a, c) => a[1] - c[1]).map(a => a[0]), n = Math.round(order.length * Math.min(1, 0.12 + lv / 30));
      order.forEach(([x, z], i) => {
        const back = z < b.z0 - 1; if (i >= n) { for (let j = 0; j < 2; j++) PROPS.tree(g, x + (g.rnd() - 0.5) * 1.6, 0, z + (g.rnd() - 0.5) * 1.6, 0.8 + g.rnd() * 0.6, E > 1 ? '#3d5a4c' : j ? '#5aa35c' : '#7fb84e'); return; }
        const rank = lv / 6 - g.rnd() * 2.2, col = E > 1 ? wallN[i % 4] : wall[i % 5];
        if (rank < 1.2) { g.box(1.6, 0.95, 1.4, x, 0, z, col); g.cyl(1.25, 0.8, x, 0.95, z, roof[i % 4], { top: 0.02, seg: 4, ry: PI / 4 }); g.pane(0.3, 0.36, x - 0.35, 0.5, z + 0.71, 0, '#ffe0a0'); g.box(0.3, 0.6, 0.05, x + 0.35, 0, z + 0.7, '#7a5a3c'); }
        else { const h = (1.4 + rank * (back ? 1.15 : 0.6)) * (0.8 + g.rnd() * 0.4); g.tower(1.7, h, 1.7, x, 0, z, col, { win: E > 1 ? ['#ffc36b', '#ff7f8e', '#8fdcff'][i % 3] : '#ffe9b8', lit: E > 1 ? 0.55 : 0.75, step: 0.7 }); if (h > 6) PROPS.mast(g, x, h + 0.1, z, 1.1); }
      }); return g;
    }
    function groundRock(which) {
      const g = new Kit(which === 'M' ? 21 : 33), ice = which === 'G', a = ice ? '#cfe2ee' : '#cf6f45';
      shapeSlab(g, blob(18.5, 14.8, -4.2, ice ? 9 : 4), [[0.6, 1, 1, a], [1.4, 0.985, 0.93, ice ? '#9ebfd6' : '#a9522c'], [2, 0.9, 0.74, ice ? '#6f97b8' : '#84391f'], [2.2, 0.7, 0.34, ice ? '#4d7496' : '#5e2a1c']]);
      for (let i = 0; i < 90; i++) { const t = g.rnd() * 2 * PI, q = 0.35 + 0.6 * Math.sqrt(g.rnd()), x = Math.cos(t) * 17.6 * q, z = -4.2 + Math.sin(t) * 14 * q; if (PLACE.round.some(p => Math.hypot(p[0] - x, p[1] - z) < 3.9)) continue; const s = 0.2 + g.rnd() * 0.6; if (ice && g.rnd() < 0.55) g.cone(s * 0.55, s * 2.8, x, -0.05, z, i % 3 ? '#e9f7ff' : '#a7dcf5', { seg: 5, rz: (g.rnd() - 0.5) * 0.7 }); else g.ball(s, x, s * 0.25, z, ice ? '#b4cddd' : i % 3 ? '#a9522c' : '#e09a62', { det: 0, sy: 0.75 }); }
      for (let i = 0; i < 9; i++) { const t = i * 0.7, x = Math.cos(t) * 15.2, z = -4.2 + Math.sin(t) * 12; if (!PLACE.round.some(p => Math.hypot(p[0] - x, p[1] - z) < 4.4)) g.ring(0.9 + g.rnd() * 0.5, 0.2, x, 0, z, ice ? '#e4f1f8' : '#b8622f'); }
      return g;
    }
    function tracks(e, key) { // liaisons entre installations ouvertes
      const g = new Kit(3), S = e.S[key], P = PLACE.round, col = { M: '#8f4030', G: '#7fa6c2', D: '#6a6478' }[key];
      for (let i = 1; i <= Math.min(9, S.gr); i++) { const a = P[i], j = i < 3 ? 0 : i < 5 ? 0 : i === 5 || i === 7 ? 3 : i === 6 || i === 8 ? 4 : 3, b = P[j], dx = a[0] - b[0], dz = a[1] - b[1], L = Math.hypot(dx, dz), ry = -Math.atan2(dz, dx); if (key === 'D') { for (const s of [-0.5, 0.5]) g.box(L, 0.16, 0.16, (a[0] + b[0]) / 2 + s * Math.sin(ry) * -1, -0.5, (a[1] + b[1]) / 2 + s * Math.cos(ry), '#a7a1b8', { ry }); for (let q = 0.5; q < L; q += 1) g.box(0.1, 0.1, 1, b[0] + dx * q / L, -0.48, b[1] + dz * q / L, '#a7a1b8', { ry }); } else { g.box(L, 0.05, 1, (a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, col, { ry, flat: true }); for (let q = 0.6; q < L; q += 1.6) g.ball(0.1, b[0] + dx * q / L, 0.14, b[1] + dz * q / L, key === 'G' ? '#aef0ff' : '#ffcf8a', { g: 'glow', det: 0 }); } }
      return g;
    }

    // ---------- terrains et bâtiments
    const where = l => (l.w === 'E' ? PLACE.E[l.id] : PLACE.round[state.world(l.w).lines.findIndex(x => x.id === l.id)]);
    function addPlot(l) {
      const [x, z] = where(l), g = new THREE.Group(); g.position.set(x, 0, z); root.add(g);
      const base = new Kit(2); if (l.w === 'D') { base.cyl(3.5, 0.5, 0, -0.42, 0, '#77708c', { seg: 6, ry: PI / 6 }); base.cyl(3.55, 0.12, 0, -0.2, 0, '#ffcf7a', { seg: 6, ry: PI / 6, g: 'glow' }); } else base.box(6, 0.15, 6, 0, 0, 0, { E: '#e3dccd', M: '#ecc4a0', G: '#e6f0f6' }[l.w]);
      base.box(5, 0.14, 0.3, 0, 0.1, 2.72, '#1d2533'); const bm = base.mesh(); g.add(bm);
      const bar = new Kit(2); bar.box(1, 0.17, 0.32, 0.5, 0.12, 0, l.col, { g: 'glow' }); const fill = bar.mesh(); fill.position.set(-2.5, 0, 2.72); fill.scale.x = 0.001; g.add(fill);
      const mk = new Kit(2); mk.ball(0.34, 0, 0, 0, '#ffffff', { g: 'glow', det: 0, sy: 1.3 }); mk.ball(0.26, 0, 0, 0, l.col, { g: 'glow', det: 0, sy: 2 }); const mark = mk.mesh(); g.add(mark);
      const hit = new THREE.Mesh(new THREE.BoxGeometry(6.6, 6, 6.6), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = 3; hit.userData.id = l.id; g.add(hit);
      return (plots[l.id] = { id: l.id, g, fill, mark, hit, col: l.col, v: -1, body: null, pop: 9, act: 0, h: 3 });
    }
    function buildBody(p, l, v, quiet) {
      if (p.body) dispose(p.body); const kit = new Kit(l.id.charCodeAt(0) + l.id.charCodeAt(1) + v);
      if (v) BUILDINGS[l.id](kit, v, l.col, state.S.spec); else { for (const a of [-1, 1]) for (const b of [-1, 1]) { kit.box(0.14, 0.75, 0.14, a * 2.5, 0.1, b * 2.2, '#ffffff'); kit.box(0.16, 0.2, 0.16, a * 2.5, 0.55, b * 2.2, l.col, { g: 'glow' }); } for (const a of [-1, 1]) { kit.box(5, 0.06, 0.06, 0, 0.6, a * 2.2, l.col, { flat: true }); kit.box(0.06, 0.06, 4.4, a * 2.5, 0.6, 0, l.col, { flat: true }); } kit.box(0.1, 1, 0.1, 0, 0.1, 0, '#8a7a66'); kit.box(1.7, 0.9, 0.12, 0, 0.95, 0, '#ffffff'); kit.box(0.55, 0.14, 0.05, 0, 1.33, 0.08, l.col, { g: 'glow' }); kit.box(0.14, 0.55, 0.05, 0, 1.12, 0.08, l.col, { g: 'glow' }); }
      p.body = kit.mesh(); p.g.add(p.body); p.v = v; p.spec = state.S.spec; const box = new THREE.Box3().setFromObject(p.body); p.h = v ? clamp(box.max.y, 2, 9) : 2; p.hit.scale.y = p.h / 6; p.hit.position.y = p.h / 2; if (!quiet) p.pop = 0;
    }

    // ---------- circulation
    let cars = null;
    function traffic(e) {
      if (cars) { root.remove(cars.m); cars.m.geometry.dispose(); cars = null; } if (k !== 'E') return; const b = EB[era(e)], n = Math.min(26, 2 + Math.floor(cityLevel(e) * 0.6));
      const kit = new Kit(1); kit.ao = false; kit.box(1, 0.3, 0.5, 0, 0.12, 0, '#ffffff', { flat: true }); kit.box(0.5, 0.25, 0.44, -0.05, 0.42, 0, '#cfe4f2', { flat: true }); const g = kit.mesh().children[0].geometry, m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }), n), cols = ['#e8573f', '#ffc94a', '#4a90d9', '#ffffff', '#6fc28a', '#b77be0'], c = new THREE.Color();
      for (let i = 0; i < n; i++) m.setColorAt(i, c.set(cols[i % 6])); m.frustumCulled = false; m.castShadow = true; root.add(m); cars = { m, n, x: b.x, z0: b.z0, air: era(e) > 0 };
    }
    const O = new THREE.Object3D();
    function drive(t) {
      if (!cars) return; const { x, z0, n } = cars, a = 2 * x, b = 8 - z0, T = 2 * (a + b);
      for (let i = 0; i < n; i++) {
        const dir = i % 2 ? 1 : -1, off = dir * 0.36, fly = cars.air && i % 5 === 4; let d = ((i * T / n * 1.618 + dir * t * (1.8 + (i % 3) * 0.4)) % T + T) % T, px, pz, ry;
        if (d < a) { px = -x + d; pz = 8 + off; ry = 0; } else if ((d -= a) < b) { px = x + off; pz = 8 - d; ry = PI / 2; } else if ((d -= b) < a) { px = x - d; pz = z0 - off; ry = PI; } else { d -= a; px = -x - off; pz = z0 + d; ry = -PI / 2; }
        O.position.set(px, fly ? 4.6 + (i % 3) + Math.sin(t + i) * 0.3 : 0.06, pz); O.rotation.set(0, ry + (dir < 0 ? PI : 0), 0); O.updateMatrix(); cars.m.setMatrixAt(i, O.matrix);
      } cars.m.instanceMatrix.needsUpdate = true;
    }

    // ---------- pas de tir
    const mission = e => (k === 'E' ? (e.S.M && e.S.M.ph === 'rk' ? 'M' : null) : k === 'M' ? (e.S.D && e.S.D.ph === 'rk' ? 'D' : e.S.G && e.S.G.ph === 'rk' ? 'G' : null) : null);
    function syncPad(e) {
      const m = mission(e), key = m ? `${k}${m}${e.S[m].rk}${e.S[m].ra ? 'a' : ''}` : ''; if (key === padKey || flight) return; const grew = key && padKey.slice(0, 2) === key.slice(0, 2); padKey = key; if (pad) dispose(pad.g); pad = null; if (!m) return;
      const g = new THREE.Group(), z = k === 'E' ? 17.5 : 14.5, b = new Kit(4), P = e.S[m]; shapeSlab(b, Object.assign(Array.from({ length: 8 }, (_, i) => [Math.cos(i * PI / 4) * 3.8, Math.sin(i * PI / 4) * 3.8]), { c: [0, 0] }), [[0.4, 1, 1, '#aeb6c0'], [1, 0.96, 0.7, '#7a8290']]); b.ring(2.7, 0.08, 0, 0.03, 0, '#ffd166', { g: 'glow' }); b.box(2, 0.14, 3, 0, 0, -4.6, '#8a929e');
      b.box(0.5, 6.6, 0.5, -2.3, 0, 0, '#d9694a'); for (let i = 1; i < 6; i++) b.box(1.3, 0.12, 0.2, -1.6, i * 1.15, 0, '#d9694a'); if (P.ra) { b.box(0.35, 7.6, 0.35, 2.7, 0, -0.6, '#ffc94a'); b.box(3.6, 0.3, 0.3, 1.2, 7.4, -0.6, '#ffc94a'); b.part(0.2, 7.4, -0.6, q => { q.box(0.05, 1.6, 0.05, 0, -1.6, 0, '#333'); q.box(0.9, 0.5, 0.9, 0, -2.1, 0, '#e8edf2'); }, (o, t) => { o.rotation.z = Math.sin(t * 1.3) * 0.16; }); }
      const s = new Kit(6); s.ao = false; SHIPS[m](s, P.rk); const ship = s.mesh(); g.add(b.mesh(), ship); g.position.set(0, 0, z); root.add(g); pad = { g, ship, z, m }; if (grew) sparks.emit(0, 2, z, 40, ['#ffd166', '#ffffff', '#ff8a5c'], 'pop', 0.2, 1);
    }

    // ---------- cadrage
    function frameView(e, snap) {
      let x = 0, z0, z1, top = 5; const m = mission(e);
      if (k === 'E') { const b = EB[era(e)]; x = b.x + (era(e) ? 2.2 : 3.6); z0 = b.z0 - 1; z1 = 9.5; } else { const n = Math.min(10, e.S[k].gr + 1), P = PLACE.round.slice(0, n); x = Math.max(6.5, ...P.map(p => Math.abs(p[0]) + 3.6)); z0 = Math.min(-2, ...P.map(p => p[1] - 3.4)); z1 = 8.5; top = k === 'D' || k === 'G' ? 9 : 6; }
      if (m) z1 = k === 'E' ? 20 : 17; view.gx = 0; view.gz = (z0 + z1) / 2; view.gy = k === 'E' ? 1.6 : top / 2 - 1; view.gr = Math.hypot(x, (z1 - z0) / 2) * 0.93; view.gh = (z1 - z0) / 2 * 0.62 + top / 2 + 1.4; view.gel = k === 'D' ? 0.36 : k === 'G' ? 0.38 : k === 'M' ? 0.5 : 0.6;
      if (snap) { view.gaz = view.az = 0.48; view.gzoom = view.zoom = 1; Object.assign(view, { tx: view.gx, ty: view.gy, tz: view.gz, r: view.gr * 1.5, h: view.gh * 1.5, el: view.gel + 0.25 }); }
    }

    /** Recalcule ce qui a changé dans la partie. */
    function sync(e) {
      state = e; const kk = e.here(), eraN = kk === 'E' ? era(e) : e.S[kk].gr, moved = kk !== k;
      if (moved) { for (const id in plots) delete plots[id]; for (const c of [...root.children]) dispose(c); extras = []; k = kk; cars = null; pad = null; padKey = ''; root.userData = {}; }
      setMood(kk === 'E' ? ['day', 'gold', 'night'][eraN] : kk);
      const U = root.userData, swap = (name, key, make) => { if (U[name + 'K'] === key) return; if (U[name]) dispose(U[name]); U[name + 'K'] = key; U[name] = make().mesh(); root.add(U[name]); };
      if (kk === 'E') { swap('ground', 'E' + eraN, () => groundEarth(e)); const lv = cityLevel(e); swap('city', `${eraN}_${lv}`, () => suburb(e)); swap('park', e.S.spec ? 'no' : 'park', () => { const g = new Kit(8), [x, z] = PLACE.E.spc; if (!e.S.spec) { g.cyl(1.5, 0.08, x + 0.4, 0, z + 0.2, '#7fc9e0', { seg: 10 }); g.cyl(1.75, 0.05, x + 0.4, 0, z + 0.2, '#e3dccd', { seg: 10 }); for (const [a, b, h] of [[-2, -1.8, 1.4], [1.9, -2, 1.1], [-2.1, 1.7, 1], [2.3, 1.9, 1.3], [-0.2, -2.3, 0.9]]) PROPS.tree(g, x + a, 0, z + b, h, b > 0 ? '#7fb84e' : '#5aa35c'); } else g.box(0.01, 0.01, 0.01, x, -0.2, z, '#888'); return g; }); if (U.car !== `${eraN}_${lv}`) { U.car = `${eraN}_${lv}`; traffic(e); } }
      else { if (kk !== 'D') swap('ground', kk, () => groundRock(kk)); swap('tracks', kk + eraN, () => tracks(e, kk)); }
      for (const l0 of e.world(kk).lines) {
        const l = e.line(l0.id); if (!e.avail(l)) { if (plots[l.id]) { dispose(plots[l.id].g); delete plots[l.id]; } continue; }
        const isNew = !plots[l.id], p = plots[l.id] || addPlot(l), v = visual(e.level(l)); if (p.v !== v || (l.id === 'spc' && p.spec !== e.S.spec)) { const up = !isNew && v > p.v; buildBody(p, l, v, moved); if (up && !moved) burst(l.id, v > 1); }
      }
      syncPad(e); const key = kk + eraN + (mission(e) || ''); if (!flight && U.viewK !== key) { frameView(e, moved); U.viewK = key; const R0 = kk === 'E' ? 30 : 24; Object.assign(sun.shadow.camera, { left: -R0, right: R0, top: R0, bottom: -R0, near: 1, far: 90 }); sun.shadow.camera.updateProjectionMatrix(); }
      if (cover) cover.count = Math.round(900 * e.sunCover());
    }
    function burst(id, big) { const p = plots[id]; if (!p) return; const { x, z } = p.g.position; sparks.emit(x, 0.4, z, big ? 26 : 14, ['#ffffff', '#e8dcc4', '#cfc6b4'], 'dust', 0.4, 2.8); if (big) sparks.emit(x, p.h, z, 34, [p.col, '#ffffff', '#ffd166'], 'pop', 0.24, 1); view.punch = big ? 1 : 0.4; }
    /** Petite secousse du bâtiment à l'achat d'un niveau. */
    function bump(id) { const p = plots[id]; if (p) { p.pop = Math.max(0.25, Math.min(p.pop, 0.25)); const { x, z } = p.g.position; sparks.emit(x, 0.5, z, 5, [p.col, '#ffffff'], 'dust', 0.26, 2.4); } }
    function confetti(n) { if (!reduce) for (let i = 0; i < 4; i++) sparks.emit((i - 1.5) * view.gr * 0.45, 7, view.gz, Math.min(60, n / 3), ['#ff5a8a', '#5ee0ff', '#ffd166', '#6fe08a', '#a87bff'], 'pop', 0.34, 3); }

    // ---------- décollage et voyage
    /** Joue le décollage du vaisseau m, puis appelle done. */
    function launch(m, done) { if (!pad || pad.m !== m) { done(); return; } flight = { t: 0, m, done }; Object.assign(view, { gx: 0, gz: pad.z, gy: 4.5, gr: 7.5, gh: 7.5, gzoom: 1, gel: 0.24 }); }
    function fly(dt) {
      const f = flight, T = io.tune.launchSeconds; f.t += dt; const go = Math.max(0, f.t - 3), y = 0.35 * go ** 2.35; pad.ship.position.set(f.t > 1.5 && go < 1 ? Math.sin(f.t * 60) * 0.03 : 0, y, 0);
      if (f.t > 2) { sparks.emit(0, 0.4 + y, pad.z, go ? 5 : 2, ['#ffe27a', '#ff8a2a', '#ffffff'], 'fire', 0.5, 0.5); if (y < 14) sparks.emit(0, 0.3, pad.z, 3, ['#ffffff', '#d8d4cc', '#b9b4ae'], 'smoke', 0.9, 2.4); }
      if (f.t >= T) endFlight();
    }
    function endFlight() { if (!flight) return; const d = flight.done; flight = null; root.userData.viewK = ''; padKey = '?'; if (state) sync(state); d(); }
    const DEST = { M: ['earth', 'mars'], G: ['mars', 'gan'], D: ['mars', 'sun'] };
    /** Ouvre (m = 'M', 'G', 'D') ou ferme (null) la vue du voyage ; progress() donne l'avancement de 0 à 1. */
    function voyage(m, progress) {
      if (trip) { trip.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); }); trip = null; MAT.glow.color.setScalar(MOOD[moodK].glow); } if (!m) return;
      const s = new THREE.Scene(); s.background = gradient(['#04060f', '#0d1230', '#1d1238']); const l = new THREE.DirectionalLight('#fff1dc', 3); l.position.set(-6, 5, 9); s.add(l, new THREE.HemisphereLight('#8a97d8', '#241a34', 1.1), stars(900));
      const q = new Kit(9); q.ao = false; SHIPS[m](q, 5); const ship = q.mesh(), hold = new THREE.Group(); ship.position.y = -3; hold.add(ship); hold.rotation.set(0.15, 0, -PI / 2 + 0.28); s.add(hold);
      const from = planet(9, COLOR[DEST[m][0]], 9), to = planet(DEST[m][1] === 'sun' ? 13 : 9, COLOR[DEST[m][1]], 9, DEST[m][1] === 'sun'); s.add(from, to); if (m === 'G') { const j = planet(26, COLOR.jup, 12); j.position.set(40, 10, -95); s.add(j); trip = { j }; }
      const n = 90, st = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.03, 0.03), new THREE.MeshBasicMaterial({ color: '#cfe0ff', transparent: true, opacity: 0.55 }), n), P = Array.from({ length: n }, () => ({ x: Math.random() * 60 - 30, y: Math.random() * 26 - 13, z: -Math.random() * 26 + 6, v: 10 + Math.random() * 26 })); st.frustumCulled = false; s.add(st); MAT.glow.color.setScalar(1.5);
      trip = { ...trip, scene: s, ship, hold, from, to, st, P, progress, sp: new Sparks(140) }; s.add(trip.sp.m);
    }
    function tripFrame(dt) {
      const f = clamp(trip.progress(), 0, 1), a = 1 - Math.min(1, f / 0.25), b = clamp((f - 0.55) / 0.45, 0, 1); trip.from.position.set(-15 - 60 * (1 - a), -9 - 5 * (1 - a), -30 - 60 * (1 - a)); trip.to.position.set(46 - 32 * b, 14 - 8 * b, -110 + 76 * b); trip.from.rotation.y += dt * 0.05; trip.to.rotation.y += dt * 0.05;
      trip.hold.position.set(Math.sin(time * 0.6) * 0.5, Math.sin(time * 0.9) * 0.35, 0); trip.ship.rotation.y = time * 0.25; trip.sp.emit(trip.hold.position.x - 3.5, trip.hold.position.y - 1, 0, 2, ['#ffe27a', '#ff8a2a', '#8fe4ff'], 'dust', 0.32, 0.35); for (const s of trip.sp.a) if (s.life > 0 && !s.t) { s.vx = -14; s.t = 1; } else if (s.life <= 0) s.t = 0; trip.sp.step(dt);
      trip.P.forEach((p, i) => { p.x -= p.v * dt; if (p.x < -32) p.x = 32; O.position.set(p.x, p.y, p.z); O.rotation.set(0, 0, 0); O.scale.set(p.v * 0.09, 1, 1); O.updateMatrix(); trip.st.setMatrixAt(i, O.matrix); }); O.scale.set(1, 1, 1); trip.st.instanceMatrix.needsUpdate = true;
      cam.position.set(Math.sin(time * 0.13) * 3, 1.5, Math.max(19, 32 / cam.aspect)); cam.lookAt(0, 0, 0); R.render(trip.scene, cam);
    }

    // ---------- image par image
    function frame(dt, calm) {
      time += dt; frameN++; dt = Math.min(dt, 0.1); if (trip) { tripFrame(dt); return; } if (!state) return;
      const e = state, ease = 1 - Math.exp(-dt * 3.2);
      for (const id in plots) {
        const p = plots[id], l = e.line(id), P = e.st(l.w), lv = e.level(l), running = lv > 0 && !!P.run[id], d = running ? e.duration(l) : 1; p.act += ((running ? 1 : 0) - p.act) * Math.min(1, dt * 5);
        if (p.body) { for (const a of p.body.userData.anims) a.f(a.o, time, p.act); p.pop += dt; const q = Math.exp(-p.pop * 5.5) * Math.cos(p.pop * 15), s = p.pop > 1.4 ? 1 : 1 - 0.32 * q; p.body.scale.set(2 - s > 1 ? 1 + (1 - s) * 0.35 : 1 - (s - 1) * 0.35, s, 2 - s > 1 ? 1 + (1 - s) * 0.35 : 1 - (s - 1) * 0.35); }
        p.fill.scale.x = Math.max(0.001, 5 * (lv ? (e.auto(l) && d < 0.25 ? 1 : Math.min(1, (P.p[id] || 0) / d)) : 0));
        const ask = lv > 0 && !running; p.mark.visible = ask; if (ask) { p.mark.position.y = p.h + 0.9 + Math.sin(time * 4) * 0.22; p.mark.rotation.y = time * 2; }
      }
      for (const n of ['city', 'ground']) if (root.userData[n]) for (const a of root.userData[n].userData.anims) a.f(a.o, time, 1); if (pad) for (const c of pad.g.children) for (const a of c.userData.anims) a.f(a.o, time, 1);
      drive(time); for (const f of skyAnim) f(time); if (flight) fly(dt); sparks.step(dt);
      const v = view, sway = reduce ? 0 : io.tune.cameraSway; if (calm && !reduce) v.gaz += dt * 0.05; for (const [a, b] of [['az', 'gaz'], ['el', 'gel'], ['zoom', 'gzoom'], ['tx', 'gx'], ['ty', 'gy'], ['tz', 'gz'], ['r', 'gr'], ['h', 'gh']]) v[a] += (v[b] - v[a]) * ease; v.punch *= Math.exp(-dt * 6);
      const az = v.az + Math.sin(time * 0.12) * sway, el = clamp(v.el, 0.12, 1.35), tan = Math.tan(cam.fov * PI / 360), dist = Math.max(v.r / (tan * cam.aspect), v.h / tan) * v.zoom * (1 - v.punch * 0.02);
      let ty = v.ty; if (flight) ty += Math.min(60, Math.max(0, pad.ship.position.y - 1) * 0.8); cam.position.set(v.tx + Math.sin(az) * Math.cos(el) * dist, ty + Math.sin(el) * dist, v.tz + Math.cos(az) * Math.cos(el) * dist); cam.lookAt(v.tx, ty, v.tz);
      const near = Math.max(1, dist - 45), far = dist + 210; if (Math.abs(near - cam.near) > 2) { cam.near = near; cam.far = far; cam.updateProjectionMatrix(); }
      sky.rotation.y = az * 0.82; sky.position.set(v.tx, 0, v.tz);
      const md = MOOD[moodK].dir; sun.target.position.set(0, 0, v.gz); sun.position.set(md[0] * 1.6, md[1] * 1.6, v.gz + md[2] * 1.6); if (high && frameN % 3 === 0) R.shadowMap.needsUpdate = true;
      if (comp) comp.render(); else R.render(scene, cam);
    }

    // ---------- gestes
    const ray = new THREE.Raycaster(), pts = new Map(); let moved = 0, pinch = 0;
    canvas.addEventListener('pointerdown', ev => { canvas.setPointerCapture(ev.pointerId); pts.set(ev.pointerId, [ev.clientX, ev.clientY]); moved = 0; pinch = 0; io.touch(); });
    canvas.addEventListener('pointermove', ev => {
      const o = pts.get(ev.pointerId); if (!o) return; const dx = ev.clientX - o[0], dy = ev.clientY - o[1]; moved += Math.abs(dx) + Math.abs(dy); pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
      if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) view.gzoom = clamp(view.gzoom * pinch / d, 0.4, 1.5); pinch = d; } else if (moved > 6) { view.gaz -= dx * 0.008; view.gel = clamp(view.gel + dy * 0.006, 0.18, 1.3); }
    });
    const lift = ev => { if (ev.type === 'pointerup' && moved < 8 && pts.size === 1 && !trip && !flight) { const id = at(ev.clientX, ev.clientY); if (id) io.pick(id); } pts.delete(ev.pointerId); pinch = 0; };
    canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift); canvas.addEventListener('wheel', ev => { ev.preventDefault(); io.touch(); view.gzoom = clamp(view.gzoom * (1 + ev.deltaY * 0.001), 0.4, 1.5); }, { passive: false });
    function at(cx, cy) { const b = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((cx - b.left) / b.width * 2 - 1, 1 - (cy - b.top) / b.height * 2), cam); const h = ray.intersectObjects(Object.values(plots).map(p => p.hit))[0]; return h ? h.object.userData.id : null; }
    /** Position à l'écran (dans le canevas) du haut d'un bâtiment, ou null s'il est hors champ. */
    function screen(id) { const p = plots[id]; if (!p || trip || flight) return null; V.set(p.g.position.x, p.h + 0.4, p.g.position.z).project(cam); return V.z > 1 || Math.abs(V.x) > 1 || Math.abs(V.y) > 1 ? null : [(V.x + 1) / 2 * W, (1 - V.y) / 2 * H]; }

    function quality(q) { high = q; R.shadowMap.enabled = q; R.shadowMap.needsUpdate = q; sun.castShadow = q; for (const m of Object.values(MAT)) m.needsUpdate = true; if (comp) { comp.dispose(); comp = null; } if (q) { const rt = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, samples: 4 }); comp = new THREE.EffectComposer(R, rt); comp.addPass(new THREE.RenderPass(scene, cam)); bloom = new THREE.UnrealBloomPass(new THREE.Vector2(8, 8), io.tune.bloom, 0.55, 1); bloom.strength = io.tune.bloom * (moodK ? MOOD[moodK].bloom : 1); comp.addPass(bloom); comp.addPass(new THREE.OutputPass()); } resize(true); }
    function resize(force) { const b = canvas.parentElement.getBoundingClientRect(), w = Math.max(1, Math.round(b.width)), h = Math.max(1, Math.round(b.height)); if (!force && w === W && h === H) return; W = w; H = h; const pr = Math.min(devicePixelRatio || 1, high ? 2 : 1.25); R.setPixelRatio(pr); R.setSize(w, h, false); if (comp) { comp.setPixelRatio(pr); comp.setSize(w, h); } cam.aspect = w / h; cam.updateProjectionMatrix(); }
    new ResizeObserver(() => resize()).observe(canvas.parentElement);
    function focus(id) { const p = plots[id]; if (p) p.pop = Math.min(p.pop, 0.3); }
    return { sync, frame, quality, resize, bump, confetti, launch, skip: endFlight, voyage, screen, focus, view, get flying() { return !!flight; }, get tripping() { return !!trip; }, info: () => R.info.render, get high() { return high; } };
  }
  window.createWorld = createWorld;
})();
