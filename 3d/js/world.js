// PROTOTYPE - NOT FOR PRODUCTION
// Le décor 3D : une maquette par monde, la caméra, la lumière, les décollages et le voyage.
// Il ne décide de rien : il lit la partie avec sync() et prévient l'interface quand on touche un bâtiment.
(function () {
  'use strict';
  const { MAT, dispose, planet, Sparks } = K3, PI = Math.PI, V = new THREE.Vector3(), clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  // ciel (haut, milieu, bas), lumière du soleil, lumière du ciel, force des lampes
  const MOOD = {
    day: { bloom: 0.12, sky: ['#6fc3e6', '#bfe6ee', '#f3f4e2'], sun: '#fff1d6', sunI: 3, up: '#dff4ff', down: '#b7c79a', hemi: 1.9, glow: 0.95 },
    dayDusk: { bloom: 0.5, sky: ['#6f7fc0', '#f2a58c', '#ffdca6'], sun: '#ffb27a', sunI: 2.5, up: '#e9b9c4', down: '#8f7f78', hemi: 1.5, glow: 1.2 },
    dayNight: { bloom: 0.85, sky: ['#0d1a3c', '#233a68', '#4a6388'], sun: '#a9bcff', sunI: 1.1, up: '#7d93d0', down: '#3c4a5e', hemi: 1.25, glow: 1.55 },
    gold: { bloom: 0.4, sky: ['#5fa6d8', '#ffd3a1', '#ffeccd'], sun: '#ffe3bd', sunI: 3, up: '#ffe9d0', down: '#a9a07c', hemi: 1.7, glow: 1.1 },
    goldDusk: { bloom: 0.6, sky: ['#5a5c9c', '#ee8a6a', '#ffcf8c'], sun: '#ff9f62', sunI: 2.6, up: '#e7a9ae', down: '#86706a', hemi: 1.5, glow: 1.3 },
    goldNight: { bloom: 0.95, sky: ['#0d1434', '#2b3264', '#5e527c'], sun: '#a4b0ff', sunI: 1.1, up: '#7f86c8', down: '#40405a', hemi: 1.25, glow: 1.65 },
    smog: { bloom: 0.5, sky: ['#4d4566', '#a0708a', '#e8b49a'], sun: '#ffd9c4', sunI: 2.5, up: '#d3b9d2', down: '#6d5763', hemi: 1.7, glow: 1.15 },
    smogDusk: { bloom: 0.8, sky: ['#2b2450', '#94405e', '#f08a5c'], sun: '#ff9a7a', sunI: 2.1, up: '#a97a9e', down: '#5c3a48', hemi: 1.45, glow: 1.45 },
    smogNight: { bloom: 1, sky: ['#0b0f2b', '#38204f', '#9c3348'], sun: '#8f9cff', sunI: 1.25, up: '#6a6bb0', down: '#4c2a3c', hemi: 1.35, glow: 1.75 },
    mars: { bloom: 0.45, sky: ['#7c4438', '#c9805a', '#f3cda2'], sun: '#ffe9cf', sunI: 3, up: '#ffdcc6', down: '#8a4a3a', hemi: 1.75, glow: 1.15 },
    marsDusk: { bloom: 0.75, sky: ['#2a2440', '#5f7396', '#b9a7a4'], sun: '#b9d4ff', sunI: 1.9, up: '#a7a9cc', down: '#6d4038', hemi: 1.45, glow: 1.4 }, // sur Mars, le couchant est bleu
    marsNight: { bloom: 1, sky: ['#0c0816', '#2c1226', '#6a2c30'], sun: '#b6b3ea', sunI: 1.05, up: '#8a78a8', down: '#4c2620', hemi: 1.25, glow: 1.65 },
    G: { bloom: 0.9, sky: ['#040a18', '#0e2748', '#3a719b'], sun: '#e8f4ff', sunI: 2.8, up: '#a9cdf0', down: '#46607e', hemi: 1.9, glow: 1.5, dir: [-16, 20, 12] },
    D: { bloom: 1, sky: ['#050308', '#170b20', '#42201c'], sun: '#ffdca8', sunI: 3, up: '#8f7bb0', down: '#5a3420', hemi: 1.75, glow: 1.5, dir: [15, 15, -5] },
  };
  const CYCLE = { day: { day: 'day', dusk: 'dayDusk', night: 'dayNight' }, gold: { day: 'gold', dusk: 'goldDusk', night: 'goldNight' }, night: { day: 'smog', dusk: 'smogDusk', night: 'smogNight' }, M: { day: 'mars', dusk: 'marsDusk', night: 'marsNight' } };
  const LAND = { // sols : herbe ou roche, couches de la falaise, rues, marquage
    E0: { top: '#8fcb78', side: ['#a9794f', '#7d5a48', '#5f4a48'], road: '#6d7684', line: '#ffffff', base: '#e3dccd' }, E1: { top: '#9cbf6c', side: ['#a9794f', '#7d5a48', '#5f4a48'], road: '#6d7684', line: '#ffffff', base: '#e3dccd' }, E2: { top: '#4f6257', side: ['#7d5f4c', '#5f4a48', '#4a3c44'], road: '#34374a', line: '#ff6a78', base: '#c9c2ba' },
    M: { top: '#cf6f45', side: ['#a9522c', '#84391f', '#5e2a1c'], road: '#93452f', lamp: '#ffcf8a', base: '#ecc4a0' }, G: { top: '#cfe2ee', side: ['#9ebfd6', '#6f97b8', '#4d7496'], road: '#86abc6', lamp: '#aef0ff', base: '#e6f0f6' }, D: { road: '#a7a1b8', lamp: '#ffcf7a', base: '#77708c' },
  };
  const VIS = [1, 10, 25, 50, 100, 200, 400], visual = lv => VIS.filter(v => lv >= v).length;

  /**
   * @param {HTMLCanvasElement} canvas
   * @param {{pick:(id:string)=>void, touch:()=>void, grew:(line:object, cells:number)=>void, sky:(dark:boolean)=>void, sfx:(sound:string)=>void, hour:()=>number, seconds:()=>number, tidy?:()=>boolean, weather:()=>string|null, spot:(what:object|null)=>void, cargo:()=>void, tune:object}} io
   */
  function createWorld(canvas, io) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: matchMedia('(pointer: coarse)').matches ? 'default' : 'high-performance' });
    R.toneMapping = THREE.NoToneMapping; R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.autoUpdate = false;
    const scene = new THREE.Scene(), far = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 1, 400), hemi = new THREE.HemisphereLight(), sun = new THREE.DirectionalLight();
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = 0.05; sun.shadow.bias = -0.0006; scene.add(hemi, sun, sun.target); const hemi2 = new THREE.HemisphereLight(), sun2 = new THREE.DirectionalLight(); // le ciel est une scène à part, dessinée derrière : rien ne peut passer devant les îles
    R.autoClear = false;
    const root = new THREE.Group(), sky = new THREE.Group(), sparks = new Sparks(); scene.add(root, sparks.m); far.add(sky, hemi2, sun2, sun2.target);
    let comp = null, bloom = null, high = false, wide = 0, W = 1, H1 = 1, k = null, moodK = null, plots = {}, map = null, state = null, dark = null, lightT = 9, stars0 = null, frameN = 0, time = 0, flight = null, trip = null, cover = null, pad = null, padKey = '', net = null, riding = null, opening = null, crate = null, air = { dark: 0, flash: 0 };
    const view = { ox: 0, oz: 0, az: 0.5, el: 0.6, zoom: 1, tx: 0, ty: 1, tz: 0, r: 12, h: 8, gaz: 0.5, gel: 0.6, gzoom: 1, gx: 0, gy: 1, gz: 0, gr: 12, gh: 8, punch: 0 };

    const fetes = createFetes({ root, sparks, still: reduce, sfx: io.sfx }), meteo = Meteo.createMeteo({ scene, sky, still: reduce, slot: () => io.tune.weatherSlot, thunder: () => io.sfx('thunder') });
    const ciel = createCiel({ root, sky, sparks, sfx: io.sfx, still: reduce, taken: () => io.taken && io.taken() }), scenery = calm => ({ k, map: map.home, calm, agi: !!state.S.agi, az: view.az, night: cur.night });

    // ---------- vie en ville : saisons, chantiers géants, passants, catastrophes, soucoupe (js/decor.js)
    const decor = Decor.createDecor({ root, sparks, sfx: io.sfx, still: reduce, tune: io.tune, fetes, crowd: () => (io.crowd ? io.crowd() : []), stamp: (...a) => stamp(...a) }); let season = ''; const parade = createParade({ root, walker: j => decor.walker(j), bots: () => (state ? state.S.y.team.map(id => state.desk.BOT[id]) : []) });
    /** Change les couleurs de la saison ; les modèles déjà dessinés sont refaits. */
    let style = '';
    function setSeason(s) { const st = state ? state.S.y.style : ''; if (st !== style) { style = st; Kit.tint = Parade.STYLE[st] || null; season = '?'; } if (s === season) return; season = s; for (const id in protos) { for (const m of protos[id]) m.geometry.dispose(); delete protos[id]; } }

    // ---------- ciel et lumière
    function gradient(cols, t) { let c = t && t.image; if (!t) { c = document.createElement('canvas'); c.width = 4; c.height = 256; t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; } const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 256); cols.forEach((x, i) => l.addColorStop([0, 0.52, 1][i], x)); g.fillStyle = l; g.fillRect(0, 0, 4, 256); t.needsUpdate = true; return t; }
    const GLOOM = { E: ['#8fa0b0', '#1c2438'], M: ['#c98a5a', '#4a2a24'] }, cur = { glow: 1, bloom: 1, dir: [14, 24, 13], night: 0, gloom: 0 }, A = new THREE.Color(), Bc = new THREE.Color(), mix = (a, b, t) => A.set(a).lerp(Bc.set(b), t);
    /** Règle le ciel et la lumière sur l'heure du monde ; Ganymède et la station gardent toujours la même. */
    function light() {
      const c = CYCLE[moodK], h = c ? io.hour() : 12, [m, n, t] = c ? Plan.lightAt(h) : [], a = MOOD[c ? c[m] : moodK], b = MOOD[c ? c[n] : moodK], q = t || 0, num = x => a[x] + (b[x] - a[x]) * q, w = { day: 0, dusk: 0.4, night: 1 };
      const grey = cur.gloom, dusk = GLOOM[k === 'M' ? 'M' : 'E'][w[m] > 0.7 ? 1 : 0] || '#888'; far.background = gradient(a.sky.map((x, i) => mix(x, b.sky[i], q).lerp(Bc.set(dusk), grey * 0.75).getStyle()), far.background); sun.color.copy(mix(a.sun, b.sun, q)); hemi.color.copy(mix(a.up, b.up, q)); hemi.groundColor.copy(mix(a.down, b.down, q)); hemi.intensity = num('hemi'); hemi.intensity *= 1 - 0.22 * grey; cur.glow = num('glow'); cur.bloom = num('bloom'); cur.hour = h; cur.night = c ? w[m] + (w[n] - w[m]) * q : 1;
      if (c) { const up = h >= 6 && h < 18, p = up ? (h - 6) / 12 : ((h + 6) % 24) / 12, s = Math.sin(p * PI); cur.dir = [Math.cos(p * PI) * 20, 9 + s * 15, 13]; sun.intensity = num('sunI') * clamp(0.4 + s * 3, 0.4, 1); cur.arc = [p, s, up]; } else { cur.dir = a.dir; sun.intensity = a.sunI; }
      sun.intensity *= 1 - 0.75 * grey; const off = decor.out; if (off) { cur.glow *= 1 - 0.95 * off; cur.bloom *= 1 - 0.6 * off; sun.intensity *= 1 - 0.8 * off; hemi.intensity *= 1 - 0.6 * off; } hemi2.copy(hemi); sun2.color.copy(sun.color); sun2.intensity = sun.intensity; sun2.position.set(...cur.dir);
      if (!trip) MAT.glow.color.setScalar(cur.glow); if (bloom) bloom.strength = io.tune.bloom * cur.bloom; if (stars0) stars0.material.opacity = c ? 0.9 * clamp(cur.night * 1.4 - 0.4, 0, 1) : 0.85;
      const d = cur.night > 0.55; if (d !== dark) { dark = d; io.sky(d); }
    }
    function setMood(m) { if (moodK === m) return; moodK = m; buildSky(m); light(); }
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
      ciel.clear(); while (sky.children.length) dispose(sky.children[0]); skyAnim = []; cover = null;
      const put = (o, x, y, z, f) => { o.position.set(x, y, z); sky.add(o); if (f) skyAnim.push(t => f(o, t)); return o; };
      stars0 = null; const arc = (o, isSun) => (_, t) => { const [p, s, up] = cur.arc || [0.5, 1, true]; o.visible = up === isSun; o.position.set(-46 + 92 * p, -37 + s * 25, -100); };
      if (CYCLE[m]) { stars0 = put(stars(500), 0, 0, 0); const s = planet(m === 'M' ? 3 : 4.5, () => (m === 'M' ? '#ffffff' : '#fff3c4'), 3, true); s.material.color.setScalar(1.35); put(s, 0, 0, 0, arc(s, true)); }
      if (m === 'day' || m === 'gold') for (let i = 0; i < 7; i++) { const c = new Kit(i + 3); c.ao = false; for (let j = 0; j < 5; j++) c.ball(1.6 + c.rnd() * 1.5, (j - 2) * 1.9, c.rnd() * 0.8, c.rnd() * 1.4, m === 'day' ? '#ffffff' : '#fff0dc', { sy: 0.55, flat: true }); const g = c.mesh(); g.children[0].castShadow = false; g.children[0].receiveShadow = false; const z = -30 - i * 9, x0 = i * 23; put(g, 0, -20 + (i % 3) * 5, z, (o, t) => { o.position.x = ((x0 + t * (0.5 + i * 0.08)) % 150) - 75; }); }
      if (CYCLE[m] && m !== 'M') { const o = planet(6, COLOR.moon, 3); put(o, 0, 0, 0, arc(o, false)); }
      if (m === 'M') { put(planet(2.6, COLOR.earth, 6), 24, -11, -85, (o, t) => { o.rotation.y = t * 0.2; }); put(planet(1.5, COLOR.moon, 2), 33, -4, -90); }
      if (m === 'G') { put(stars(700), 0, 0, 0); put(planet(25, COLOR.jup, 14, true), 17, -9, -105, (o, t) => { o.rotation.y = t * 0.02; o.rotation.z = 0.12; }).material.color.setScalar(0.92); put(planet(2, COLOR.moon, 2), -22, 2, -90); }
      if (m === 'D') {
        put(stars(900), 0, 0, 0); const s = put(planet(18, COLOR.sun, 12, true), 7, -6, -92, (o, t) => { o.rotation.y = t * 0.04; }); s.material.color.setScalar(1.25);
        const n = 900, im = new THREE.InstancedMesh(new THREE.CylinderGeometry(1.24, 1.24, 0.12, 6).rotateX(PI / 2), new THREE.MeshLambertMaterial({ color: '#3a5fae', emissive: '#16264e' }), n), o = new THREE.Object3D(); // collecteurs de l'essaim
        for (let i = 0; i < n; i++) { const y = 1 - 2 * (i + 0.5) / n, a = i * 2.39996, q = Math.sqrt(1 - y * y); o.position.set(Math.cos(a) * q * 20, y * 20, Math.sin(a) * q * 20); o.lookAt(0, 0, 0); o.updateMatrix(); im.setMatrixAt(((i * 557) % n), o.matrix); }
        im.count = 0; cover = put(im, 7, -6, -92, (q, t) => { q.rotation.y = t * 0.05; q.rotation.z = 0.2; });
      }
    }

    // ---------- socles des mondes
    const era = e => (e.S.agi ? 2 : e.S.dir ? 1 : 0), H = Plan.HALF, PI2 = Plan.PITCH;
    function shapeSlab(kit, pts, layers) { // îlot en couches, posé sous y = 0
      const arr = []; let y0 = 0;
      for (const [h, s0, s1, col] of layers) { const n = pts.length; arr.length = 0; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], c = pts.c; const P = (p, s, y) => [c[0] + (p[0] - c[0]) * s, y, c[1] + (p[1] - c[1]) * s], A = P(a, s0, y0), B = P(b, s0, y0), C = P(a, s1, y0 - h), D = P(b, s1, y0 - h); arr.push(...[c[0], y0, c[1]], ...B, ...A, ...A, ...B, ...C, ...B, ...D, ...C); } kit.add(arr.slice(), 0, 0, 0, 1, 1, 1, col); y0 -= h; }
    }
    const land = e => LAND[k === 'E' ? 'E' + era(e) : k], rnd2 = (x, z) => { const n = Math.sin(x * 41.7 + z * 17.3) * 9301.7; return n - Math.floor(n); };
    const protos = {}, UP = new THREE.Vector3(0, 1, 0), IM = new THREE.Matrix4(), IP = new THREE.Vector3(), IQ = new THREE.Quaternion(), IS = new THREE.Vector3(), IC = new THREE.Color();
    /** Dessine le même modèle à plusieurs endroits d'un coup. list : [x, z, angle, taille, hauteur, teinte] ; make(kit) ne sert qu'une fois par modèle. */
    function stamp(group, id, list, make) {
      if (!list.length) return; if (!protos[id]) { const q = new Kit(3); q.lite = true; make(q); protos[id] = q.mesh().children; for (const m of protos[id]) m.geometry.userData.shared = true; }
      for (const p of protos[id]) { const m = new THREE.InstancedMesh(p.geometry, p.material, list.length), solid = p.castShadow; list.forEach(([x, z, a = 0, t = 1, h = 1, c = 1], i) => { m.setMatrixAt(i, IM.compose(IP.set(x, 0, z), IQ.setFromAxisAngle(UP, a), IS.set(t, t * h, t))); if (solid) m.setColorAt(i, IC.setScalar(c)); }); m.castShadow = m.receiveShadow = solid; m.renderOrder = p.renderOrder; group.add(m); }
    }
    /** Rues autour des îlots donnés, sans doublon : f(x, z, longueur, vertical). */
    function streets(f, blocks = map.blocks, done = new Set()) { for (const [x, z] of blocks) for (const [a, b, v] of [[-1, 0, 1], [1, 0, 1], [0, -1, 0], [0, 1, 0]]) { const p = [x + a * PI2 / 2, z + b * PI2 / 2], q = p.map(n => n.toFixed(1)) + '_' + v; if (!done.has(q) && !map.cut.has(Plan.edge(p[0], p[1], v))) { done.add(q); f(p[0], p[1], PI2, !!v); } } return done; }
    function ground(e) { // l'île : falaise, rues, arbres ou rochers
      const g = new Kit(5), L = land(e), night = k === 'E' && era(e) === 2;
      if (k === 'D') { // la station n'a pas de sol : des poutres relient les plateformes
        const beam = (x, z, l, v) => { for (const s of [-0.5, 0.5]) g.box(v ? 0.18 : l, 0.18, v ? l : 0.18, x + (v ? s : 0), -0.75, z + (v ? 0 : s), L.road); for (let q = -l / 2 + 0.6; q < l / 2; q += 1.2) g.box(v ? 1 : 0.1, 0.1, v ? 0.1 : 1, x + (v ? 0 : q), -0.72, z + (v ? q : 0), L.road); };
        for (const [x, z] of map.blocks) { beam(x, z, PI2, true); beam(x, z, PI2, false); }
        const near = map.outer.slice(0, io.tune.cityDetail); for (const l of [...map.inner, ...near, ...map.monuments.map(([x, z]) => ({ x, z }))]) { g.box(5.6, 0.45, 5.6, l.x, -0.45, l.z, '#6a6480'); g.box(5.7, 0.08, 5.7, l.x, -0.2, l.z, L.lamp, { g: 'glow' }); }
        for (const l of near) { const b = map.blocks.reduce((a, c) => (Math.hypot(c[0] - l.x, c[1] - l.z) < Math.hypot(a[0] - l.x, a[1] - l.z) ? c : a)); const dx = b[0] - l.x, dz = b[1] - l.z; if (Math.abs(dx) > Math.abs(dz)) beam(l.x + dx / 2, l.z, Math.abs(dx), false); else beam(l.x, l.z + dz / 2, Math.abs(dz), true); }
        const G = g.mesh(), E1 = []; streets((x, z, l, v) => E1.push([x, z, v ? PI / 2 : 0]), [...map.quarters, ...map.siteBlocks]); stamp(G, 'dalle', map.siteBlocks, q => { q.box(13.9, 0.45, 13.9, 0, -0.47, 0, '#6a6480'); q.box(14, 0.08, 14, 0, -0.24, 0, L.lamp, { g: 'glow' }); }); stamp(G, 'poutre', E1, q => { for (const s of [-0.5, 0.5]) q.box(PI2, 0.18, 0.18, 0, -0.75, s, L.road); for (let i = -5.5; i < 6; i += 2.2) q.box(0.12, 0.1, 1, i, -0.72, 0, L.road); q.ball(0.13, 0, -0.5, 0, L.lamp, { g: 'glow' }); }); return G;
      }
      const foam = { E: '#d8f2f8', M: '#e8b98c', G: '#e4f7fc' }[k], Ys = Reseau.SEA[k]; for (const s of map.isles) { shapeSlab(g, s.outline, [[0.5, 1, 1, L.top], [1.2, 0.99, 0.96, L.side[0]], [1.9, 0.94, 0.8, L.side[1]], [2.2, 0.76, 0.42, L.side[2]]]); const c = s.outline.c, arr = []; s.outline.forEach((a, i) => { const b = s.outline[(i + 1) % s.outline.length]; arr.push(c[0], Ys + 0.03, c[1], c[0] + (b[0] - c[0]) * 0.925, Ys + 0.03, c[1] + (b[1] - c[1]) * 0.925, c[0] + (a[0] - c[0]) * 0.925, Ys + 0.03, c[1] + (a[1] - c[1]) * 0.925); }); g.add(arr, 0, 0, 0, 1, 1, 1, foam, { flat: true }); }
      const done = streets((x, z, l, v) => { g.box(v ? 1.4 : l + 1.4, v ? 0.06 : 0.055, v ? l + 1.4 : 1.4, x, 0, z, L.road, { flat: true }); for (let q = -5; q <= 5; q += 2) { const a = x + (v ? 0 : q), b = z + (v ? q : 0); if (L.line) g.box(v ? 0.1 : 0.8, 0.02, v ? 0.8 : 0.1, a, 0.06, b, L.line, { flat: true }); else if (q === -3 || q === 3) g.ball(0.11, a + (v ? 0.62 : 0), 0.14, b + (v ? 0 : 0.62), L.lamp, { g: 'glow', det: 0 }); } });
      if (k === 'E') for (const [x, z] of map.blocks) for (const s of [-1, 1]) { g.cyl(0.05, 1.5, x + s * 6.35, 0, z + 6.35, '#5b6470', { seg: 5 }); g.ball(0.16, x + s * 6.35, 1.55, z + 6.35, night ? '#ff9aa6' : '#fff2c4', { g: 'glow', det: 0 }); }
      // arbres ou rochers : partout où rien n'est construit
      const cell = {}, at = (x, z) => Math.round(x / PI2) + '_' + Math.round(z / PI2), put = (x, z, h) => (cell[at(x, z)] = cell[at(x, z)] || []).push([x, z, h]); for (const b of [...map.blocks, ...map.quarters, ...map.siteBlocks]) put(b[0], b[1], PI2 / 2); for (const l of map.outer) put(l.x, l.z, 3); put(Plan.PLAZA[0] * PI2, Plan.PLAZA[1] * PI2, 5.4);
      if (map.isles.length > 1) { const way = (x, z, v, l) => { for (let q = -l / 2; q <= l / 2; q += 1.5) put(x + (v ? 0 : q), z + (v ? q : 0), 0.9); }; for (const b of Trajets.bridges(map)) way(b.x, b.z, b.v, 2 * PI2); for (const s of Trajets.rails(map).segs) if (s.sea) way(s.x, s.z, s.v, PI2); } // rien ne pousse sur les ponts ni sous les viaducs
      const taken = (x, z, m) => { for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const b of cell[at(x + i * PI2, z + j * PI2)] || []) if (Math.abs(b[0] - x) < b[2] + m && Math.abs(b[1] - z) < b[2] + m) return true; return false; };
      const P = { a: [], b: [], c: [], d: [] }, col = night ? ['#3d5a4c', '#3d5a4c'] : ['#5aa35c', '#7fb84e'], one = (x, z) => { const r = rnd2(x, z), r2 = rnd2(z, x); if (k === 'E') P[r2 < 0.7 ? 'a' : 'b'].push([x, z, r * 6, 0.75 + r * 0.7]); else if (r2 < 0.14) P.c.push([x, z, 0, 0.7 + r * 0.5]); else if (k === 'G' && r < 0.55) P.d.push([x, z, r * 9, 0.6 + r2 * 0.9, 0.8 + r]); else P[r2 < 0.6 ? 'a' : 'b'].push([x, z, r * 9, 0.2 + r * 0.5]); };
      const dens = k === 'E' ? 0.62 : 0.5; for (const s of map.isles) { const T = s.outline, c = T.c, X = T.map(q => q[0]), Z = T.map(q => q[1]), i1 = Math.max(...X) / 1.7, j1 = Math.max(...Z) / 1.7; for (let i = Math.floor(Math.min(...X) / 1.7); i < i1; i++) for (let j = Math.floor(Math.min(...Z) / 1.7); j < j1; j++) { if (rnd2(i + 9, j) >= dens) continue; const r = rnd2(i, j), x = i * 1.7 + (r - 0.5), z = j * 1.7 + (rnd2(j, i) - 0.5); if (taken(x, z, 0.75)) continue; const m = Math.hypot(x - c[0], z - c[1]), f = (m + 2) / m; if (Plan.inside(T, c[0] + (x - c[0]) * f, c[1] + (z - c[1]) * f)) one(x, z); } }
      for (const [x, z] of map.free) for (let i = 0; i < 4; i++) one(x + (rnd2(x + i, z) - 0.5) * 4.6, z + (rnd2(z, x + i) - 0.5) * 4.6);
      const G = g.mesh(), E1 = [], id = k + (night ? 2 : 0);
      if (k === 'E') { stamp(G, id + 'arbre', P.a, q => PROPS.tree(q, 0, 0, 0, 1, col[0])); stamp(G, id + 'arbre2', P.b, q => PROPS.tree(q, 0, 0, 0, 1, col[1])); }
      else { stamp(G, id + 'roche', P.a, q => q.ball(1, 0, 0.3, 0, k === 'G' ? '#b4cddd' : '#a9522c', { sy: 0.75 })); stamp(G, id + 'roche2', P.b, q => q.ball(1, 0, 0.3, 0, k === 'G' ? '#b4cddd' : '#e09a62', { sy: 0.75 })); stamp(G, id + 'cratere', P.c, q => q.ring(1, 0.2, 0, 0, 0, k === 'G' ? '#e4f1f8' : '#b8622f')); stamp(G, id + 'glace', P.d, q => q.cone(0.32, 1.4, 0, -0.05, 0, '#d4eefa', { seg: 5 })); }
      const Q = [...map.quarters, ...map.siteBlocks]; if (Plan.inside(map.outline, Plan.PLAZA[0] * PI2, Plan.PLAZA[1] * PI2 + 7.5)) Q.push(Plan.PLAZA.map(v => v * PI2));
      streets((x, z, l, v) => E1.push([x, z, v ? PI / 2 : 0]), Q, done);
      stamp(G, id + 'rue' + (k === 'E' ? era(e) : ''), E1, q => { q.box(PI2 + 1.4, 0.05, 1.4, 0, 0, 0, L.road, { flat: true }); if (L.line) for (const i of [-4.6, 0, 4.6]) q.box(1.4, 0.02, 0.1, i, 0.05, 0, L.line, { flat: true }); q.cyl(0.05, 1.5, 3, 0, 0.62, '#5b6470', { seg: 4 }); q.ball(0.17, 3, 1.5, 0.62, L.lamp || (night ? '#ff9aa6' : '#fff2c4'), { g: 'glow' }); });
      return G;
    }
    /** Lieux de vie : ceux du centre en détail et animés, ceux des quartiers en version légère, dessinés par lots. */
    function living(e) {
      const g = new Kit(11), v = k === 'E' ? era(e) : 0, near = map.outer.slice(0, io.tune.cityDetail), rest = map.outer.slice(io.tune.cityDetail), c = map.outline.c, sets = {}, R1 = Math.max(40, ...rest.filter(l => !l.i).map(l => Math.hypot(l.x - c[0], l.z - c[1]))); for (const l of [...map.inner, ...near]) VIE.live(g, k, l, v); const G = g.mesh();
      for (const l of rest) { const dx = l.x - c[0], dz = l.z - c[1], d = Math.hypot(dx, dz), u = d / R1 + (l.h - 0.5) * 0.16, front = (dx * Math.sin(0.48) + dz * Math.cos(0.48)) / d, s = map.isles[l.i], row = Math.round((l.b[1] - s.z) / PI2), zone = l.i ? (rnd2(l.x + 3, l.z) < 0.16 ? 'mid' : Cites.zone(k, l.i)) : map.isles.length === 1 && u > 0.8 && d > 60 ? 'edge' : u < 0.62 || d < 60 ? 'core' : 'mid', t = VIE.far(k, l, v, zone, l.i ? row > 1 : front > 0.1 && d < 90); (sets[t.id] = sets[t.id] || { make: t.make, L: [] }).L.push([l.x, l.z, k === 'D' ? 0 : [0, 0, PI / 2, 0][Math.floor(l.h * 4001) % 4], 1, 0.88 + rnd2(l.z, l.x) * 0.3, 0.92 + rnd2(l.x, l.z) * 0.12]); }
      for (const id in sets) stamp(G, id, sets[id].L, q => { if (k === 'D') { q.box(5.6, 0.45, 5.6, 0, -0.45, 0, '#6a6480'); q.box(5.7, 0.08, 5.7, 0, -0.2, 0, LAND.D.lamp, { g: 'glow' }); } sets[id].make(q); });
      // la place devant la ville : un square tant qu'aucune fusée n'y est
      const [px, pz] = Plan.PLAZA.map(v => v * PI2); G.userData.plaza = null; if (Plan.inside(map.outline, px, pz + 7.5)) { const S = (G.userData.plaza = new THREE.Group()); G.add(S); for (const [i, [a, c]] of Plan.CELLS.entries()) { const l = { x: px + a, z: pz + c, h: 0.2 + i * 0.21 }, t = VIE.far(k, l, v, 'core', true); stamp(S, t.id, [[l.x, l.z]], sets[t.id] ? sets[t.id].make : q => { if (k === 'D') { q.box(5.6, 0.45, 5.6, 0, -0.45, 0, '#6a6480'); q.box(5.7, 0.08, 5.7, 0, -0.2, 0, LAND.D.lamp, { g: 'glow' }); } t.make(q); }); } }
      return G;
    }

    /** Grands lieux et monuments : gardés d'un agrandissement à l'autre, seuls les nouveaux sont construits. */
    function landmarks(e) {
      const U = root.userData, v = k === 'E' ? era(e) : 0, keep = new Set(), S = (U.sites = U.sites || new Map()), D = io.tune.siteDetail, lots = {}; if (U.lots) dispose(U.lots); U.lots = new THREE.Group(); root.add(U.lots);
      const want = (id, x, z, make) => { keep.add(id); if (S.has(id)) return; const g = make(); g.position.set(x, 0, z); root.add(g); S.set(id, g); };
      for (const s of map.isles) for (const m of s.marks) { if (s.i >= D && (m.kind === 'gare' || m.kind === 'aero')) { (lots[m.kind] = lots[m.kind] || { m, L: [] }).L.push([m.x, m.z]); continue; } want(`${v}${m.kind}${m.x.toFixed(0)}_${m.z.toFixed(0)}`, m.x, m.z, () => Sites.build(m.kind, k, v, m.w, m.h, s.i >= D)); }
      for (const n in lots) stamp(U.lots, 'lieu' + k + v + n, lots[n].L, q => Sites.paint(q, n, k, v, lots[n].m.w, lots[n].m.h));
      map.monuments.forEach(([x, z], i) => want('mon' + e.S.mon[i], x, z, () => Sites.monument(e.S.mon[i])));
      for (const [id, g] of S) if (!keep.has(id)) { dispose(g); S.delete(id); }
    }

    // ---------- terrains et bâtiments
    const steps = () => [io.tune.cell2, io.tune.cell3, io.tune.cell4];
    /** Business visibles : ceux que l'on possède, et le prochain à construire. */
    function shown(e) { const L = e.world(k).lines.map((l, slot) => ({ l: e.line(l.id), slot })).filter(x => e.avail(x.l)), next = L.find(x => !e.level(x.l) && !e.lock(x.l)); return L.filter(x => e.level(x.l) > 0 || x === next).map(x => ({ id: x.l.id, slot: x.slot, lv: e.level(x.l) })); }
    const MAIN = [null, [-H, H], [-H, H], [H, -H], [0, -0.7]]; // place du bâtiment principal selon le nombre de cases
    function addPlot(l, b) { const g = new THREE.Group(); g.position.set(b.x, 0, b.z); root.add(g); const mk = new Kit(2); mk.ball(0.34, 0, 0, 0, '#ffffff', { g: 'glow', det: 0, sy: 1.3 }); mk.ball(0.26, 0, 0, 0, l.col, { g: 'glow', det: 0, sy: 2 }); const mark = mk.mesh(); g.add(mark); return (plots[l.id] = { id: l.id, g, mark, col: l.col, v: -1, n: 0, body: null, base: null, hits: [], pop: 9, act: 0, h: 3 }); }
    function buildBase(p, l, n, e) { // le carré du business, d'un seul tenant, bordé de sa couleur
      if (p.base) { dispose(p.base); dispose(p.fill); p.hits.forEach(dispose); } p.n = n; [p.mx, p.mz] = MAIN[n]; const b = new Kit(2), col = land(e).base, R0 = [null, [[-H, H, 6, 6]], [[0, H, 12.2, 6]], [[0, H, 12.2, 6], [H, -H, 6, 6.4]], [[0, 0, 12.2, 12.2]]][n];
      for (const [x, z, w, d] of R0) { if (k === 'D') { b.box(w, 0.5, d, x, -0.38, z, col); b.box(w + 0.12, 0.12, d + 0.12, x, -0.2, z, '#ffcf7a', { g: 'glow' }); } b.box(w, 0.15, d, x, 0, z, col); }
      const E1 = [null, [[-H, 0.1, 6, 0], [-6.1, H, 0, 6], [-0.1, H, 0, 6]], [[0, 0.1, 12.2, 0], [-6.1, H, 0, 6], [6.1, H, 0, 6]], [[-H, 0.1, 6.1, 0], [H, -6.1, 6, 0], [0.1, -H, 0, 6.2], [-6.1, H, 0, 6], [6.1, 0, 0, 12.2]], [[0, -6.1, 12.2, 0], [-6.1, 0, 0, 12.2], [6.1, 0, 0, 12.2]]][n];
      for (const [x, z, w, d] of E1) b.box(w || 0.16, 0.24, d || 0.16, x, 0, z, l.col, { flat: true }); const wide = n > 1 ? 11.2 : 5, x0 = n > 1 ? -5.6 : -H - 2.5; b.box(wide, 0.14, 0.3, x0 + wide / 2, 0.1, H + 2.72, '#1d2533'); p.base = b.mesh(); p.g.add(p.base);
      const bar = new Kit(2); bar.box(1, 0.17, 0.32, 0.5, 0.12, 0, l.col, { g: 'glow' }); p.fill = bar.mesh(); p.fill.position.set(x0, 0, H + 2.72); p.fill.scale.x = 0.001; p.wide = wide; p.g.add(p.fill);
      p.hits = Plan.CELLS.slice(0, n).map(([x, z]) => { const h = new THREE.Mesh(new THREE.BoxGeometry(6.4, 6, 6.4), new THREE.MeshBasicMaterial({ visible: false })); h.position.set(x, 3, z); h.userData.id = l.id; p.g.add(h); return h; });
    }
    function compose(q, l, v, n) { // 1 case : le bâtiment ; 2 et 3 : une aile de plus ; 4 : un siège géant et son parvis
      const f = x => BUILDINGS[l.id](q, clamp(x, 1, 7), l.col, state.S.spec), W = '#f5efe4';
      if (n === 1) { q.at(-H, H); f(v); } else if (n === 2) { q.at(-H, H); f(v); q.at(H, H); f(v - 2); } else if (n === 3) { q.at(H, -H); f(v); q.at(-H, H); f(v - 2); q.at(H, H); f(v - 3); } else { q.at(0, -0.7, 1.8); f(v); }
      q.at(); if (n === 2 || n === 3) { q.box(1.6, 0.5, 0.9, 0, 0.95, H - 1.3, W); q.box(1.7, 0.1, 1, 0, 1.45, H - 1.3, l.col); q.pane(1.3, 0.22, 0, 1.2, H - 0.84, 0, '#ffe0a0'); } if (n === 3) { q.box(0.9, 0.5, 1.6, H + 1.4, 0.95, 0, W); q.box(1, 0.1, 1.7, H + 1.4, 1.45, 0, l.col); }
      if (n === 4) { for (const s of [-1, 1]) { if (k === 'E') { PROPS.tree(q, s * 5.5, 0.15, 5.1, 1); PROPS.tree(q, s * 5.6, 0.15, 3.6, 0.8); PROPS.tree(q, s * 5.6, 0.15, -5.6, 1.1); } else { q.cyl(0.45, 0.8, s * 5.5, 0.15, 5.1, W, { seg: 8 }); q.dome(0.45, s * 5.5, 0.95, 5.1, l.col); } q.cyl(0.05, 1.6, s * 2.6, 0.15, 5.3, '#5b6470', { seg: 5 }); q.ball(0.17, s * 2.6, 1.8, 5.3, '#fff2c4', { g: 'glow', det: 0 }); q.cyl(0.06, 3.4, s * 4, 0.15, 5.3, '#cfd6dd', { seg: 5 }); q.part(s * 4, 2.8, 5.3, o => o.box(1, 0.6, 0.05, 0.52, 0, 0, l.col), (o, t) => { o.rotation.y = Math.sin(t * 1.7 + s) * 0.35; }); } }
    }
    function buildBody(p, l, v, quiet) {
      if (p.body) dispose(p.body); const kit = new Kit(l.id.charCodeAt(0) + l.id.charCodeAt(1) + v);
      if (v) compose(kit, l, v, p.n); else { kit.at(-H, H); for (const a of [-1, 1]) for (const b of [-1, 1]) { kit.box(0.14, 0.75, 0.14, a * 2.5, 0.1, b * 2.2, '#ffffff'); kit.box(0.16, 0.2, 0.16, a * 2.5, 0.55, b * 2.2, l.col, { g: 'glow' }); } for (const a of [-1, 1]) { kit.box(5, 0.06, 0.06, 0, 0.6, a * 2.2, l.col, { flat: true }); kit.box(0.06, 0.06, 4.4, a * 2.5, 0.6, 0, l.col, { flat: true }); } kit.box(0.1, 1, 0.1, 0, 0.1, 0, '#8a7a66'); kit.box(1.7, 0.9, 0.12, 0, 0.95, 0, '#ffffff'); kit.box(0.55, 0.14, 0.05, 0, 1.33, 0.08, l.col, { g: 'glow' }); kit.box(0.14, 0.55, 0.05, 0, 1.12, 0.08, l.col, { g: 'glow' }); }
      p.body = kit.mesh(); p.g.add(p.body); p.v = v; p.spec = state.S.spec; const box = new THREE.Box3().setFromObject(p.body); p.h = v ? clamp(box.max.y, 2, p.n === 4 ? 15 : 9) : 2; for (const h of p.hits) { h.scale.y = p.h / 6; h.position.y = p.h / 2; } if (!quiet) p.pop = 0;
    }

    // ---------- circulation
    let cars = null;
    function traffic(e) {
      if (cars) { root.remove(cars.m); cars.m.geometry.dispose(); cars = null; } if (k === 'D') return; const n = Math.min(34, Math.round(map.blocks.length * (k === 'E' ? 1.2 + era(e) * 0.6 : 0.8)) + 1) + Math.min(110, Math.round(map.quarters.length * 0.5)); const roads = [...map.blocks, ...map.blocks, ...map.loops.slice(map.blocks.length).filter((_, i) => i % 2 === 0)];
      const kit = new Kit(1); kit.ao = false; kit.box(1, 0.3, 0.5, 0, 0.12, 0, '#ffffff', { flat: true }); kit.box(0.5, 0.25, 0.44, -0.05, 0.42, 0, '#cfe4f2', { flat: true }); const g = kit.mesh().children[0].geometry, m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }), n), cols = k === 'E' ? ['#e8573f', '#ffc94a', '#4a90d9', '#ffffff', '#6fc28a', '#b77be0'] : ['#ffffff', '#ff9350', '#ffd873'], c = new THREE.Color();
      for (let i = 0; i < n; i++) m.setColorAt(i, c.set(cols[i % cols.length])); m.frustumCulled = false; m.castShadow = true; root.add(m); cars = { m, n, roads, air: k === 'E' && era(e) > 0 };
    }
    const O = new THREE.Object3D();
    /** Place de la voiture i : chacune fait le tour d'un îlot, à droite, donc les rues partagées ont deux sens. */
    function carAt(i, t, out) {
      const B = cars.roads, q = PI2 / 2 - 0.36, a = 2 * q; { const [bx, bz] = B[i % B.length], fly = cars.air && i % 5 === 4; let d = (rnd2(i, 3) * 4 * a + t * (1.7 + (i % 3) * 0.35)) % (4 * a), px, pz, ry; if (d < a) { px = -q + d; pz = q; ry = 0; } else if ((d -= a) < a) { px = q; pz = q - d; ry = PI / 2; } else if ((d -= a) < a) { px = q - d; pz = -q; ry = PI; } else { d -= a; px = -q; pz = -q + d; ry = -PI / 2; }
        out.x = bx + px; out.y = fly ? 5.4 + (i % 3) + Math.sin(t + i) * 0.3 : 0.06; out.z = bz + pz; out.ry = ry; out.pitch = 0; out.h = 0.7; out.len = 1; return out; }
    }
    const PO = {};
    function drive(t) {
      if (!cars) return; for (let i = 0; i < cars.n; i++) { carAt(i, t, PO); O.position.set(PO.x, PO.y, PO.z); O.rotation.set(0, PO.ry, 0); O.updateMatrix(); cars.m.setMatrixAt(i, O.matrix); } cars.m.instanceMatrix.needsUpdate = true;
    }

    // ---------- pas de tir
    const mission = e => (k === 'E' ? (e.S.M && e.S.M.ph === 'rk' ? 'M' : null) : k === 'M' ? (e.S.D && e.S.D.ph === 'rk' ? 'D' : e.S.G && e.S.G.ph === 'rk' ? 'G' : null) : null);
    function syncPad(e) {
      const m = mission(e), key = m ? `${k}${m}${e.S[m].rk}${e.S[m].ra ? 'a' : ''}` : ''; if (key === padKey || flight) return; const grew = key && padKey.slice(0, 2) === key.slice(0, 2); padKey = key; if (pad) dispose(pad.g); pad = null; if (!m) return;
      const g = new THREE.Group(), x = Plan.PLAZA[0] * PI2, z = Plan.PLAZA[1] * PI2 + 0.6, b = new Kit(4), P = e.S[m]; shapeSlab(b, Object.assign(Array.from({ length: 8 }, (_, i) => [Math.cos(i * PI / 4) * 3.8, Math.sin(i * PI / 4) * 3.8]), { c: [0, 0] }), [[0.4, 1, 1, '#aeb6c0'], [1, 0.96, 0.7, '#7a8290']]); b.ring(2.7, 0.08, 0, 0.03, 0, '#ffd166', { g: 'glow' }); b.box(2, 0.14, 3, 0, 0, -4.6, '#8a929e');
      b.box(0.5, 6.6, 0.5, -2.3, 0, 0, '#d9694a'); for (let i = 1; i < 6; i++) b.box(1.3, 0.12, 0.2, -1.6, i * 1.15, 0, '#d9694a'); if (P.ra) { b.box(0.35, 7.6, 0.35, 2.7, 0, -0.6, '#ffc94a'); b.box(3.6, 0.3, 0.3, 1.2, 7.4, -0.6, '#ffc94a'); b.part(0.2, 7.4, -0.6, q => { q.box(0.05, 1.6, 0.05, 0, -1.6, 0, '#333'); q.box(0.9, 0.5, 0.9, 0, -2.1, 0, '#e8edf2'); }, (o, t) => { o.rotation.z = Math.sin(t * 1.3) * 0.16; }); }
      const s = new Kit(6); s.ao = false; SHIPS[m](s, P.rk); const ship = s.mesh(); g.add(b.mesh(), ship); g.position.set(x, 0, z); root.add(g); pad = { g, ship, x, z, m }; if (grew) sparks.emit(x, 2, z, 40, ['#ffd166', '#ffffff', '#ff8a5c'], 'pop', 0.2, 1);
    }

    // ---------- cadrage
    const AZ = 0.48;
    function frameView(e, snap) { // la vue se cale sur l'île ; quand elle devient très grande, sur le centre et ses premiers quartiers
      const ca = Math.cos(AZ), sa = Math.sin(AZ), c = map.outline.c, P = map.outline.map(([x, z]) => { const d = Math.hypot(x - c[0], z - c[1]), f = d < 46 ? 1 : (46 + (d - 46) * 0.07) / d; return [c[0] + (x - c[0]) * f, c[1] + (z - c[1]) * f]; }); if (pad) P.push([pad.x - 4, pad.z + 4], [pad.x + 4, pad.z + 4]); let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const [x, z] of P) { const u = x * ca - z * sa, v = x * sa + z * ca; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
      const u = (u0 + u1) / 2, v = (v0 + v1) / 2, sky = k === 'G' ? 7 : k === 'D' ? 8 : k === 'M' ? 4 : 3.4, el = { E: 0.62, M: 0.55, G: 0.44, D: 0.44 }[k], half = (v1 - v0) / 2 * Math.sin(el);
      Object.assign(view, { gx: u * ca + v * sa, gz: -u * sa + v * ca, gy: sky / 2, gr: (u1 - u0) / 2 + 0.4, gh: half + sky / 2 + 1, gel: el }); const all = map.isles.flatMap(s => [...s.outline]).concat(map.isles.map((_, i) => (e.city.bigPart(k, i) >= 0 ? decor.bigSpot(map, i) : null)).filter(Boolean)); view.far = Math.max(...[...P, ...all].map(([x, z]) => Math.hypot(x - view.gx, z - view.gz)));
      // recul qu'il faut pour voir toute l'île (1 = la vue normale)
      let wu = 0, wv = 0; for (const [x, z] of all) { wu = Math.max(wu, Math.abs((x - view.gx) * ca - (z - view.gz) * sa)); wv = Math.max(wv, Math.abs((x - view.gx) * sa + (z - view.gz) * ca)); } view.full = Math.max(1, wu / view.gr, (wv * Math.sin(el) + sky / 2) / view.gh);
      if (snap) { view.gaz = view.az = AZ; view.gzoom = view.zoom = 1; view.ox = view.oz = 0; Object.assign(view, { tx: view.gx, ty: view.gy, tz: view.gz, r: view.gr * 1.5, h: view.gh * 1.5, el: view.gel + 0.25 }); }
    }

    /** Recalcule ce qui a changé dans la partie. */
    function sync(e) {
      state = e; const kk = e.here(), moved = kk !== k || e.S.y.style !== style;
      setSeason(kk === 'E' ? e.city.season() : ''); Kit.hue = kk === 'E' ? Decor.HUE[season] : null;
      if (moved) { ciel.clear(); decor.clear(); for (const id in plots) delete plots[id]; fetes.clear(); riding = opening = crate = net = null; for (const c of [...root.children]) dispose(c); k = kk; cars = null; pad = null; padKey = ''; root.userData = {}; }
      const eraN = kk === 'E' ? era(e) : 0, U = root.userData, list = shown(e), S = steps(), key = eraN + list.map(b => b.id + Plan.cellsAt(b.lv, S) + Plan.MARKS.filter(m => b.lv >= m).length + (b.lv > 0 ? '' : '-')).join() + '|' + e.S.mon.length; setMood(kk === 'E' ? ['day', 'gold', 'night'][eraN] : kk);
      if (U.map !== key) {
        const had = !!U.map; U.map = key; map = Plan.plan(list, S, { ...(k === 'E' ? { margin: 2 } : { margin: 2.6, wild: 2 }), lots: io.tune.cityLots, lines: e.world(k).lines.length, paved: k === 'D' ? 1 : 3, monuments: e.S.mon.length, sites: (i, n) => Cites.sites(k, i, n) }); map.siteBlocks = map.isles.flatMap(s => s.marks.flatMap(m => Array.from({ length: m.w * m.h }, (_, q) => [s.x + (m.i + q % m.w) * PI2, s.z + (m.j + Math.floor(q / m.w)) * PI2]))); { const s = map.isles[0], near = l => Math.abs(l[0] - s.x) < 36 && Math.abs(l[1] - s.z) < 36; map.home = { ...map, free: map.free.filter(near) }; } decor.clear(); for (const n of ['ground', 'city']) if (U[n]) dispose(U[n]); U.ground = ground(e); if (!U.ground.isObject3D) U.ground = U.ground.mesh(); U.city = living(e); root.add(U.ground, U.city); landmarks(e); if (net) dispose(net.g); net = createReseau({ root, map, w: k, land: land(e), stamp, tune: io.tune }); U.grow = had && !moved ? 0 : 9; traffic(e); if (pad) { dispose(pad.g); pad = null; } padKey = '';
        for (const id in plots) if (!list.some(b => b.id === id)) { dispose(plots[id].g); delete plots[id]; }
      }
      for (const b of map.biz) {
        const l = e.line(b.id), isNew = !plots[l.id], p = plots[l.id] || addPlot(l, b), v = visual(e.level(l)), wider = p.n !== b.n || p.era !== eraN; const grew = !isNew && b.n > p.n; if (wider) { buildBase(p, l, b.n, e); p.era = eraN; }
        if (wider || p.v !== v || (l.id === 'spc' && p.spec !== e.S.spec)) { const up = !isNew && (v > p.v || grew), quiet = moved || !up; buildBody(p, l, v, quiet); if (up && !moved) burst(l.id, v > 1 || grew); if (grew && !moved) io.grew(l, b.n); }
      }
      syncPad(e); if (U.city.userData.plaza) U.city.userData.plaza.visible = !pad; const vk = key + (mission(e) || ''); if (!flight && U.viewK !== vk) { frameView(e, moved); U.viewK = vk; }
      if (cover) cover.count = Math.round(900 * e.sunCover());
      decor.build({ map, k, S: e.S, city: e.city, plan: key });
    }
    function burst(id, big) { const p = plots[id]; if (!p) return; const x = p.g.position.x + p.mx, z = p.g.position.z + p.mz; sparks.emit(x, 0.4, z, big ? 26 : 14, ['#ffffff', '#e8dcc4', '#cfc6b4'], 'dust', 0.4, 2.8); if (big) sparks.emit(x, p.h, z, 34, [p.col, '#ffffff', '#ffd166'], 'pop', 0.24, 1); view.punch = big ? 1 : 0.4; }
    /** Petite secousse du bâtiment à l'achat d'un niveau. */
    function bump(id) { const p = plots[id]; if (p) { p.pop = Math.max(0.25, Math.min(p.pop, 0.25)); const x = p.g.position.x + p.mx, z = p.g.position.z + p.mz; sparks.emit(x, 0.5, z, 5, [p.col, '#ffffff'], 'dust', 0.26, 2.4); } }
    function confetti(n) { if (!reduce) for (let i = 0; i < 4; i++) sparks.emit(view.gx + (i - 1.5) * view.gr * 0.45, 7, view.gz, Math.min(60, n / 3), ['#ff5a8a', '#5ee0ff', '#ffd166', '#6fe08a', '#a87bff'], 'pop', 0.34, 3); }

    // ---------- décollage et voyage
    /** Joue le décollage du vaisseau m, puis appelle done. */
    function launch(m, done) { riding = null; if (opening) endOpening(); if (!pad || pad.m !== m) { done(); return; } ciel.clear(); flight = { t: 0, m, done }; Object.assign(view, { gx: pad.x, gz: pad.z, gy: 4.5, gr: 7.5, gh: 7.5, gzoom: 1, gel: 0.24 }); }
    function fly(dt) {
      const f = flight, T = io.tune.launchSeconds; f.t += dt; const go = Math.max(0, f.t - 3), y = 0.35 * go ** 2.35; pad.ship.position.set(f.t > 1.5 && go < 1 ? Math.sin(f.t * 60) * 0.03 : 0, y, 0);
      if (f.t > 2) { sparks.emit(pad.x, 0.4 + y, pad.z, go ? 5 : 2, ['#ffe27a', '#ff8a2a', '#ffffff'], 'fire', 0.5, 0.5); if (y < 14) sparks.emit(pad.x, 0.3, pad.z, 3, ['#ffffff', '#d8d4cc', '#b9b4ae'], 'smoke', 0.9, 2.4); }
      if (f.t >= T) endFlight();
    }
    function endFlight() { if (!flight) return; const d = flight.done; flight = null; root.userData.viewK = ''; padKey = '?'; if (state) sync(state); d(); }
    const DEST = { M: ['earth', 'mars'], G: ['mars', 'gan'], D: ['mars', 'sun'] };
    /** Ouvre (m = 'M', 'G', 'D') ou ferme (null) la vue du voyage ; progress() donne l'avancement de 0 à 1. */
    function voyage(m, progress) {
      if (trip) { trip.scene.traverse(o => { if (o.geometry) o.geometry.dispose(); }); trip = null; MAT.glow.color.setScalar(cur.glow); } if (!m) return;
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
      if (cam.fov !== 30 || cam.near > 2) { cam.fov = 30; cam.near = 1; cam.far = 400; cam.updateProjectionMatrix(); } cam.position.set(Math.sin(time * 0.13) * 3, 1.5, Math.max(19, 32 / cam.aspect)); cam.lookAt(0, 0, 0); R.clear(); R.render(trip.scene, cam);
    }

    /** Ouvre (e : moteur) ou ferme (null) la carte de la galaxie. */
    let carte = null, starState = null;
    function galaxy(e, on) { if (carte) { carte.dispose(); carte = null; } if (!e) { root.userData.viewK = ''; return; } riding = null; starState = e; carte = createCarte({ gal: e.stars, still: reduce, ...on }); carte.sync(); }

    // ---------- image par image
    let wasCalm = false;
    function frame(dt, calm) { wasCalm = calm;
      time += dt; frameN++; dt = Math.min(dt, 0.1); if (carte) { carte.frame(dt, R, cam.aspect, W, H1, starState.S); return; } if (trip) { tripFrame(dt); return; } if (!state) return;
      const e = state, ease = 1 - Math.exp(-dt * 3.2);
      for (const id in plots) {
        const p = plots[id], l = e.line(id), P = e.st(l.w), lv = e.level(l), running = lv > 0 && !!P.run[id], d = running ? e.duration(l) : 1; p.act += ((running ? 1 : 0) - p.act) * Math.min(1, dt * 5);
        if (p.body) { for (const a of p.body.userData.anims) a.f(a.o, time, p.act); p.pop += dt; const q = Math.exp(-p.pop * 5.5) * Math.cos(p.pop * 15), s = p.pop > 1.4 ? 1 : 1 - 0.32 * q; p.body.scale.set(2 - s > 1 ? 1 + (1 - s) * 0.35 : 1 - (s - 1) * 0.35, s, 2 - s > 1 ? 1 + (1 - s) * 0.35 : 1 - (s - 1) * 0.35); }
        p.fill.scale.x = Math.max(0.001, p.wide * (lv ? (e.auto(l) && d < 0.25 ? 1 : Math.min(1, (P.p[id] || 0) / d)) : 0));
        const ask = lv > 0 && !running; p.mark.visible = ask; if (ask) { p.mark.position.x = p.mx; p.mark.position.z = p.mz; p.mark.position.y = p.h + 0.9 + Math.sin(time * 4) * 0.22; p.mark.rotation.y = time * 2; }
      }
      for (const n of ['city', 'ground']) if (root.userData[n]) for (const a of root.userData[n].userData.anims) a.f(a.o, time, 1); if (pad) for (const c of pad.g.children) for (const a of c.userData.anims) a.f(a.o, time, 1); if (root.userData.sites) for (const g of root.userData.sites.values()) for (const a of g.userData.anims) a.f(a.o, time, 1);
      const U = root.userData; if (U.grow < 1.6) { U.grow += dt; const q = 1 - Math.exp(-U.grow * 4), c = map.outline.c, s = 1 - 0.07 * (1 - q) * Math.min(1, 40 / (view.far || 40)); U.ground.scale.set(s, 1, s); U.ground.position.set(c[0] * (1 - s), 0, c[1] * (1 - s)); U.city.scale.y = 0.55 + 0.45 * (1 - Math.exp(-U.grow * 5) * Math.cos(U.grow * 13)); }
      meteo.force(io.weather ? io.weather() : null); air = meteo.step(dt, time, { w: k, sec: io.seconds(), view, dist: view.dist || 80, snow: k === 'E' && season === 'hiver' }); if (decor.out > 0 || cur.off) { cur.off = decor.out; lightT = 9; } if (Math.abs(air.dark - cur.gloom) > 0.004) { cur.gloom = air.dark; lightT = 9; }
      if ((lightT += dt) > 0.4) { lightT = 0; light(); } if (air.flash > 0) hemi.intensity = (cur.hemi || 1.5) + air.flash * 1.6; else cur.hemi = hemi.intensity;
      drive(time); net.step(time); fetes.step(dt, time); parade.step(dt, time); decor.step(dt, time, { S: e.S, city: e.city, night: cur.night, calm, riding, dist: view.dist }); if (opening) openStep(dt); crateStep(calm); for (const f of skyAnim) f(time); if (flight) fly(dt); else ciel.step(dt, time, scenery(calm)); sparks.step(dt);
      const v = view, sway = reduce ? 0 : io.tune.cameraSway; if (calm && !reduce) v.gaz += dt * 0.05; for (const [a, b] of [['az', 'gaz'], ['el', 'gel'], ['ty', 'gy'], ['r', 'gr'], ['h', 'gh']]) v[a] += (v[b] - v[a]) * ease; v.zoom += ((flight ? 1 : calm ? Math.max(v.gzoom, v.full || 1) : v.gzoom) - v.zoom) * (calm ? ease * 0.35 : ease); v.tx += (v.gx + (flight ? 0 : v.ox) - v.tx) * ease; v.tz += (v.gz + (flight ? 0 : v.oz) - v.tz) * ease; v.punch *= Math.exp(-dt * 6); v.dist = 0;
      const az = v.az + Math.sin(time * 0.12) * sway, el = clamp(v.el, 0.12, 1.35), tan = Math.tan(cam.fov * PI / 360), dist = Math.max(v.r / (tan * cam.aspect), v.h / tan) * v.zoom * (1 - v.punch * 0.02);
      let ty = v.ty; if (flight) ty += Math.min(60, Math.max(0, pad.ship.position.y - 1) * 0.8); cam.position.set(v.tx + Math.sin(az) * Math.cos(el) * dist, ty + Math.sin(el) * dist, v.tz + Math.cos(az) * Math.cos(el) * dist); cam.lookAt(v.tx, ty, v.tz);
      if (riding) { rideStep(dt); return; } if (cam.fov !== 30) { cam.fov = 30; cam.near = -1; }
      v.dist = dist; const reach = (v.far || 30) + 16, near = Math.max(1, dist - reach), sc = Math.max(0.85, dist / 88), end = Math.max(dist + 260 * sc, dist + reach + 90); if (Math.abs(near - cam.near) > 2 || Math.abs(end - cam.far) > 40) { cam.near = near; cam.far = end; cam.updateProjectionMatrix(); }
      sky.rotation.y = az * 0.82; sky.position.set(v.tx, 0, v.tz); sky.scale.setScalar(sc);
      shade(dist * tan * Math.max(1, cam.aspect) * 1.9, v.tx, v.tz); paint();
    }
    /** Les ombres ne couvrent que ce que l'on voit, sur size autour de (x, z) : elles restent nettes de près. */
    function shade(size, x, z) {
      const v = view, whole = (v.far || 30) + 5, S0 = Math.min(whole, Math.max(34, size)), sh = sun.shadow.camera, part = S0 < whole, cx = part ? x : v.gx, cz = part ? z : v.gz;
      if (Math.abs(sh.right - S0) > S0 * 0.12) { Object.assign(sh, { left: -S0, right: S0, top: S0, bottom: -S0, near: 1, far: 2 * S0 + 90 }); sh.updateProjectionMatrix(); sun.shadow.normalBias = 0.05 * Math.max(1, S0 / 50); }
      const md = cur.dir, ml = (S0 + 25) / Math.hypot(...md); sun.target.position.set(cx, 0, cz); sun.position.set(cx + md[0] * ml, md[1] * ml, cz + md[2] * ml); if (high && frameN % (pocket ? 8 : 3) === 0) R.shadowMap.needsUpdate = true;
    }
    /** Dessine le ciel, puis le monde devant. */
    let pocket = false; // téléphone et tablette : moins de points, halo seulement la nuit, ombres refaites moins souvent
    function paint() { if (comp) { if (pocket) bloom.enabled = cur.night > 0.12 || k !== 'E' || air.flash > 0; comp.render(); return; } R.clear(); R.render(far, cam); R.clearDepth(); R.render(scene, cam); }

    // ---------- monter à bord
    const RP = {}, eye = new THREE.Vector3(), aim = new THREE.Vector3();
    /** Position du véhicule (kind, i), ou null ; les voitures de quartier roulent même sans pont. */
    function vehicle(kind, i) { if (kind === 'ufo') return decor.ufo; if (!net) return null; if (net.count(kind)) return net.pose(kind, i); if (kind === 'car' && cars) return carAt(((i * 5) % cars.n + cars.n) % cars.n, time, RP); return null; }
    function rideStep(dt) {
      const p = vehicle(riding.kind, riding.i); if (!p) { riding = null; return; } const big = riding.kind === 'boat' ? 2.3 : riding.kind === 'plane' || riding.kind === 'ufo' ? 1.8 : riding.kind === 'train' ? 1.35 : 0.8, a = p.ry + riding.yaw, dx = Math.cos(a), dz = -Math.sin(a), back = 5.2 * big * riding.zoom, up = p.y + p.h + (riding.kind === 'car' ? 0.3 + riding.tilt * 4 : (1 + riding.tilt * 5) * big), near = riding.t ? 1 - Math.exp(-dt * 5) : 1; riding.t += dt;
      V.set(p.x - dx * back, up, p.z - dz * back); eye.lerp(V, near); V.set(p.x + dx * 9, p.y + p.h * 0.8 - riding.tilt * 4 + Math.sin(p.pitch || 0) * 6, p.z + dz * 9); aim.lerp(V, near); cam.position.copy(eye); cam.lookAt(aim);
      if (cam.fov !== 56) { cam.fov = 56; cam.near = 0.3; cam.far = 900; cam.updateProjectionMatrix(); } sky.rotation.y = 0; sky.scale.setScalar(1.4); sky.position.set(eye.x, 34, eye.z); view.dist = 60; shade(60, p.x, p.z); paint();
    }
    /** Suit un véhicule ; kind null pour redescendre. Renvoie faux si ce véhicule n'existe pas encore. */
    function ride(kind, i = 0) { if (!kind) { riding = null; view.ox = clamp(view.ox, -view.far, view.far); return true; } if (!vehicle(kind, i)) return false; riding = { kind, i, yaw: 0, tilt: 0.12, zoom: 1, t: 0 }; return true; }

    // ---------- inauguration d'une île, cargaisons
    /** Ruban coupé sur le pont, puis feu d'artifice et survol de la nouvelle île ; done à la fin. */
    function inaugurate(i, done) {
      const s = map.isles[i], l = map.links.find(q => q.b === i || q.a === i); if (!s || !l) { done(); return; } if (opening) endOpening(true); const b = Trajets.bridges(map)[map.links.indexOf(l)], d = [s.x - b.x, s.z - b.z], q = l.v ? [0, Math.sign(d[1]) * (PI2 - 1.2)] : [Math.sign(d[0]) * (PI2 - 1.2), 0], g = new THREE.Group(), post = new Kit(2); for (const a of [-1, 1]) { post.cyl(0.12, 1.7, a * 1.25, 0, 0, '#ffd166', { seg: 8 }); post.ball(0.2, a * 1.25, 1.75, 0, '#ffd166'); }
      const half = a => { const r = new Kit(3); r.ao = false; r.box(1.25, 0.34, 0.06, -a * 0.625, -0.17, 0, '#e8273f', { flat: true }); const m = r.mesh(); m.position.set(a * 1.25, 1.3, 0); return m; }, L = half(1), M = half(-1); g.add(post.mesh(), L, M); g.position.set(b.x + q[0], 0.05, b.z + q[1]); if (!l.v) g.rotation.y = PI / 2; root.add(g); opening = { t: 0, s, g, L, M, done, cut: false, f: null }; Object.assign(view, { ox: g.position.x - view.gx, oz: g.position.z - view.gz, gzoom: Math.min(view.gzoom, 0.34), gaz: AZ });
    }
    function openStep(dt) {
      const o = opening; o.t += dt; const u = clamp((o.t - 2.6) / 0.7, 0, 1); o.L.rotation.z = -u * 1.45; o.M.rotation.z = u * 1.45;
      if (o.t > 2.6 && !o.cut) { o.cut = true; io.sfx('pres'); sparks.emit(o.g.position.x, 1.6, o.g.position.z, 40, ['#e8273f', '#ffd166', '#ffffff'], 'pop', 0.16, 1); }
      if (o.t > 3.8 && !o.f) { Object.assign(view, { ox: o.s.x - view.gx, oz: o.s.z - view.gz, gzoom: 1.15 }); fetes.celebrate(o.s.x, o.s.z, 9); o.f = new Reseau.Fleet(root, 'voltige' + k, 5, Reseau.BODY['plane' + k]); }
      if (o.f) { const t = o.t - 5; for (let i = 0; i < 5; i++) { const x = o.s.x - 80 + t * 34 - Math.abs(i - 2) * 5, z = o.s.z + (i - 2) * 5; o.f.set(i, x, 15 + Math.abs(i - 2) * 0.4, z, 0, 0, 1.3); if (!reduce && frameN % 2 === 0 && t > 0 && t < 5) sparks.emit(x - 3, 15.5, z, 1, [['#ff5a8a', '#5ee0ff', '#ffd166', '#6fe08a', '#a87bff'][i]], 'smoke', 0.6, 0.1); } o.f.done(); }
      if (o.t > 10.5) endOpening();
    }
    function endOpening(quiet) { const o = opening; if (!o) return; opening = null; dispose(o.g); if (o.f) dispose(o.f.g); if (!quiet || o.done) o.done(); }
    /** Pose une cargaison à toucher sur le véhicule le plus proche de la vue ; kind null pour la retirer. */
    function cargo(kind) {
      if (crate) { dispose(crate.g); crate = null; } if (!kind || !net || !net.count(kind)) return false; let best = 1e9, i = 0; for (let j = 0; j < net.count(kind); j++) { const p = net.pose(kind, j), d = Math.hypot(p.x - view.tx, p.z - view.tz); if (d < best) { best = d; i = j; } }
      const q = new Kit(4); q.ao = false; q.box(1.1, 0.9, 1.1, 0, 0, 0, '#c98a4a'); for (const a of [-0.35, 0.35]) q.box(1.14, 0.94, 0.12, 0, -0.02, a, '#ffd166', { g: 'glow' }); q.cone(0.34, 0.7, 0, -0.35, 0, '#ffd166', { g: 'glow', rx: PI, seg: 6 }); crate = { g: q.mesh(), kind, i, y: 0 }; root.add(crate.g); return true;
    }
    function crateStep(calm) { if (!crate) return; const p = net.pose(crate.kind, crate.i); if (!p) { cargo(null); return; } crate.y = p.y + p.h + 1.6 + Math.sin(time * 3.4) * 0.25; crate.g.visible = !calm && !riding && !(io.tidy && io.tidy()); crate.g.position.set(p.x, crate.y, p.z); crate.g.rotation.y = time * 1.6; crate.g.scale.setScalar(Math.max(1, ((view.dist || 60) / 110) ** 0.8)); }

    // ---------- gestes
    const ray = new THREE.Raycaster(), pts = new Map(); let moved = 0, pinch = 0, slide = false;
    canvas.addEventListener('pointerdown', ev => { canvas.setPointerCapture(ev.pointerId); pts.set(ev.pointerId, [ev.clientX, ev.clientY]); moved = 0; pinch = 0; slide = ev.button === 2 || ev.shiftKey; io.touch(); });
    canvas.addEventListener('contextmenu', ev => ev.preventDefault());
    /** Fait glisser la vue sur l'île, de dx et dy pixels. */
    function pan(dx, dy) { const u = 2 * Math.tan(cam.fov * PI / 360) * (view.dist || 60) / H1, c = Math.cos(view.az), s = Math.sin(view.az), f = u / Math.max(0.35, Math.sin(view.el)), m = (view.far || 20) * 0.9; view.ox = clamp(view.ox - dx * u * c - dy * f * s, -m, m); view.oz = clamp(view.oz + dx * u * s - dy * f * c, -m, m); }
    canvas.addEventListener('pointermove', ev => {
      const o = pts.get(ev.pointerId); if (!o) return; const dx = ev.clientX - o[0], dy = ev.clientY - o[1]; moved += Math.abs(dx) + Math.abs(dy); pts.set(ev.pointerId, [ev.clientX, ev.clientY]);
      if (carte) { if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) carte.zoom(pinch / d); pinch = d; carte.drag(dx / 2, dy / 2); } else if (moved > 6) carte.drag(dx, dy); return; } if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) zoom(pinch / d); pinch = d; if (!riding) pan(dx / 2, dy / 2); } else if (riding) { riding.yaw -= dx * 0.007; riding.tilt = clamp(riding.tilt + dy * 0.004, -0.15, 1.6); } else if (slide) pan(dx, dy); else if (moved > 6) { view.gaz -= dx * 0.008; view.gel = clamp(view.gel + dy * 0.006, 0.18, 1.3); }
    });
    const lift = ev => { if (ev.type === 'pointerup' && moved < 8 && pts.size === 1 && carte) { const b = canvas.getBoundingClientRect(); carte.tap(ev.clientX - b.left, ev.clientY - b.top); } else if (ev.type === 'pointerup' && moved < 8 && pts.size === 1 && !trip && !flight && !riding) tapAt(ev.clientX, ev.clientY); pts.delete(ev.pointerId); pinch = 0; };
    canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift); canvas.addEventListener('wheel', ev => { ev.preventDefault(); io.touch(); zoom(1 + ev.deltaY * 0.001); }, { passive: false });
    function zoom(f) { if (carte) carte.zoom(f); else if (riding) riding.zoom = clamp(riding.zoom * f, 0.5, 4); else view.gzoom = clamp(view.gzoom * f, 0.12, Math.max(1.4, (view.full || 1) * 1.08)); }
    function at(cx, cy) { const b = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((cx - b.left) / b.width * 2 - 1, 1 - (cy - b.top) / b.height * 2), cam); const h = ray.intersectObjects(Object.values(plots).flatMap(p => p.hits))[0]; return h ? h.object.userData.id : null; }
    const toScreen = (x, y, z) => { V.set(x, y, z).project(cam); return V.z > 1 || Math.abs(V.x) > 1 || Math.abs(V.y) > 1 ? null : [(V.x + 1) / 2 * W, (1 - V.y) / 2 * H1]; };
    /** Ce que l'on a touché, dans l'ordre : une cargaison, un business, un véhicule, un grand lieu ou un monument. */
    function tapAt(cx, cy) {
      const b = canvas.getBoundingClientRect(), x = cx - b.left, y = cy - b.top, hit = (p, r) => p && Math.hypot(p[0] - x, p[1] - y) < r; if (crate && hit(toScreen(crate.g.position.x, crate.y + 0.3, crate.g.position.z), 34)) { io.cargo(); return; }
      if (decor.cat) { io.hit(); return; } const tk = decor.tokenPos(); if (tk && hit(toScreen(...tk), 34)) { io.token(); return; } if (ciel.now && ciel.now.type === 'ufo' && hit(toScreen(...ciel.now.ship.position.toArray()), 46) && io.ufo()) return;
      const who = decor.walkerAt(x, y, toScreen); if (who && who.mark) { io.spot({ type: 'walker', j: who.j }); return; }
      const id = at(cx, cy); if (id) { io.pick(id); return; } let best = null, bd = 22; for (const kind of ['plane', 'boat', 'train', 'car']) for (let i = 0; i < net.count(kind); i++) { const p = net.pose(kind, i), q = toScreen(p.x, p.y + p.h / 2, p.z), d = q ? Math.hypot(q[0] - x, q[1] - y) : 99; if (d < bd) { bd = d; best = { type: 'vehicle', kind, i }; } }
      if (decor.ufo && hit(toScreen(decor.ufo.x, decor.ufo.y, decor.ufo.z), 26)) best = { type: 'vehicle', kind: 'ufo', i: 0 }; if (who && (!best || who.d < bd)) best = { type: 'walker', j: who.j };
      if (best) { io.spot(best); return; } for (let i = 0; i < map.isles.length; i++) if (state.city.bigPart(k, i) >= 0) { const [bx, bz] = decor.bigSpot(map, i); if ([1, 5, 12, 22].some(h => hit(toScreen(bx, h, bz), 30))) { io.spot({ type: 'big', isle: i }); return; } }
      const o = ray.ray.origin, d = ray.ray.direction, t = (1.5 - o.y) / d.y, gx = o.x + d.x * t, gz = o.z + d.z * t; if (t < 0) { io.spot(null); return; }
      const m = map.monuments.findIndex(c => Math.abs(c[0] - gx) < 3.4 && Math.abs(c[1] - gz) < 3.6); if (m >= 0) { io.spot({ type: 'monument', id: state.S.mon[m] }); return; } for (const s of map.isles) { for (const q of s.marks) if (Math.abs(gx - q.x) < q.w * PI2 / 2 && Math.abs(gz - q.z) < q.h * PI2 / 2) { io.spot({ type: 'site', kind: q.kind, isle: s.i }); return; } if (map.isles.length > 1 && Math.abs(gx - s.x) < 36 && Math.abs(gz - s.z) < 36) { io.spot({ type: 'isle', isle: s.i }); return; } } io.spot(null);
    }
    /** Position à l'écran du haut de chaque île, pour y écrire son nom. */
    const isles = () => (carte || trip || flight || riding || !map ? [] : map.isles.map(s => toScreen(s.x, 15, s.z - 20)));
    /** Amène la vue sur l'île i. */
    function goIsle(i) { const s = map.isles[i]; if (s) Object.assign(view, { ox: s.x - view.gx, oz: s.z - view.gz, gzoom: 0.95 }); }
    /** Photo de ce qui est à l'écran, sans l'interface. */
    function photo() { paint(); return new Promise(done => canvas.toBlob(done, 'image/png')); }
    /** Position à l'écran (dans le canevas) du haut d'un bâtiment, ou null s'il est hors champ. */
    function screen(id) { const p = plots[id]; if (!p || carte || trip || flight || riding) return null; V.set(p.g.position.x + p.mx, p.h + 0.4, p.g.position.z + p.mz).project(cam); return V.z > 1 || Math.abs(V.x) > 1 || Math.abs(V.y) > 1 ? null : [(V.x + 1) / 2 * W, (1 - V.y) / 2 * H1]; }

    function quality(q, small) { high = q; pocket = !!small; R.shadowMap.enabled = q; R.shadowMap.needsUpdate = q; sun.castShadow = q; for (const m of Object.values(MAT)) m.needsUpdate = true; if (comp) { comp.dispose(); comp = null; } if (q) { const rt = new THREE.WebGLRenderTarget(8, 8, { type: THREE.HalfFloatType, samples: small ? 2 : 4 }); comp = new THREE.EffectComposer(R, rt); comp.addPass(new THREE.RenderPass(far, cam)); const front = new THREE.RenderPass(scene, cam); front.clear = false; front.clearDepth = true; comp.addPass(front); bloom = new THREE.UnrealBloomPass(new THREE.Vector2(8, 8), io.tune.bloom, 0.55, 1); bloom.strength = io.tune.bloom * cur.bloom; comp.addPass(bloom); comp.addPass(new THREE.OutputPass()); } resize(true); }
    function resize(force) { const b = canvas.parentElement.getBoundingClientRect(), w = Math.max(1, Math.round(b.width)), h = Math.max(1, Math.round(b.height)); if (!force && w === W && h === H1) return; W = w; H1 = h; const pr = Math.min(devicePixelRatio || 1, high ? (pocket ? 1.6 : 2) : 1.25); R.setPixelRatio(pr); R.setSize(w, h, false); if (comp) { comp.setPixelRatio(pr); comp.setSize(w, h); if (pocket) bloom.setSize(w * pr / 2, h * pr / 2); } cam.aspect = w / h; cam.updateProjectionMatrix(); }
    new ResizeObserver(() => { const w = W, h = H1; resize(); if (map && (w !== W || h !== H1)) frame(0, wasCalm); }).observe(canvas.parentElement); // redessine tout de suite : sinon l'écran clignote
    function focus(id) { const p = plots[id]; if (p) { p.pop = Math.min(p.pop, 0.3); if (view.gzoom < 0.8) { view.ox = p.g.position.x + p.mx - view.gx; view.oz = p.g.position.z + p.mz - view.gz; } } }
    /** Amène la vue sur (x, z) ; zoom facultatif. */
    const look = (x, z, zoom) => Object.assign(view, { ox: x - view.gx, oz: z - view.gz, ...(zoom ? { gzoom: zoom } : {}) });
    const goBig = i => { const p = map && map.isles[i] && decor.bigSpot(map, i); if (p) look(p[0], p[1] + 14, 0.95); }, startCat = id => { const [x, z] = decor.startCat(id); look(x, z, 0.72); view.gaz = AZ; };
    const people = () => decor, capture = () => { const n = ciel.now, p = n && n.type === 'ufo' ? n.ship.position : null; decor.capture(p); ciel.clear(); };
    const token = id => decor.token(id, view), tokenScreen = () => { const p = decor.tokenPos(); return p && toScreen(...p); }, walkerScreen = j => { const p = decor.walker(j); return p && toScreen(p.x, p.y + 1, p.z); };
    return { plotAt: id => { const p = plots[id]; return p ? [p.g.position.x + p.mx, p.g.position.z + p.mz] : null; }, galaxy, get carte() { return carte; }, look, goBig, startCat, hitCat: p => decor.hitCat(p), endCat: won => decor.endCat(won), get cat() { return decor.cat; }, get tokenOn() { return !!decor.tokenPos(); }, people, capture, finale: id => decor.finale(id), token, tokenScreen, walkerScreen, ufoScreen: () => (ciel.now && ciel.now.type === 'ufo' ? toScreen(...ciel.now.ship.position.toArray()) : null), get season() { return season; }, bot: i => { const p = parade.at(i); if (p) look(p[0], p[2], 0.3); }, ride, get riding() { return riding && { kind: riding.kind, i: riding.i }; }, vehicles: kind => (net && net.count(kind)) || (kind === 'car' && cars ? cars.n : kind === 'ufo' && decor.ufo ? 1 : 0), inaugurate, get opening() { return !!opening; }, cargo, get crate() { return crate && crate.kind; }, crateScreen: () => crate && toScreen(crate.g.position.x, crate.y + 0.3, crate.g.position.z), festival: type => (type ? fetes.start(type, map) : fetes.stop()), get party() { return fetes.now; }, meteo, isles, goIsle, photo, tapAt, sync, frame, quality, resize, bump, confetti, launch, skip: endFlight, voyage, screen, focus, view, light, pass: (type, who) => ciel.go(type, scenery(false), who), get passing() { return ciel.now && ciel.now.type; }, get map() { return map; }, get hour() { return cur.hour; }, get cycle() { return !!CYCLE[moodK]; }, get flying() { return !!flight; }, get tripping() { return !!trip; }, info: () => R.info.render, get high() { return high; } };
  }
  window.createWorld = createWorld;
})();
