// PROTOTYPE - NOT FOR PRODUCTION
// La carte de la galaxie en 3D : étoiles et leurs sphères, liens, vaisseaux, trou noir, comète. Une scène à part, légère (moins de 80 objets dessinés).
(function () {
  'use strict';
  const PI = Math.PI, SUN = [8.2, 9.2], O = new THREE.Object3D(), V = new THREE.Vector3(), clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  /** Halo rond, dégradé du blanc vers rien. */
  function halo() { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.18, 'rgba(255,255,255,.62)'); g.addColorStop(0.45, 'rgba(255,255,255,.16)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }

  /** @param {{gal:object, still:boolean, pick:(id:string)=>void, comet:()=>void}} io gal : règles (js/galaxie.js) ; pick : étoile, « sun » ou « hole » touché */
  window.createCarte = function (io) {
    const G = io.gal, A = G.A, s = new THREE.Scene(), tex = halo(), view = { x: 8, z: 8, gx: 8, gz: 8, zoom: 1, gzoom: 1, az: 0.35, gaz: 0.35, dist: 40 }, cam = new THREE.PerspectiveCamera(34, 1, 0.5, 400); s.background = new THREE.Color('#050717'); const tint = () => { s.background.set('#050717'); if (G.theme) s.background.lerp(new THREE.Color(G.theme.col), 0.13); }; tint();
    const add = (g, m, x = 0, y = 0, z = 0, to = s) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); to.add(o); return o; }, basic = (c, o) => new THREE.MeshBasicMaterial({ color: c, ...o }), glow = (c, size, op, x, y, z) => { const o = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: c, transparent: true, opacity: op, depthWrite: false, blending: THREE.AdditiveBlending })); o.scale.setScalar(size); o.position.set(x, y, z); s.add(o); return o; };
    s.add(new THREE.HemisphereLight('#aab8ff', '#1a1030', 1.6)); const lamp = new THREE.DirectionalLight('#fff0d8', 2.4); lamp.position.set(6, 14, 10); s.add(lamp);

    // ---------- bras de la galaxie et ciel lointain
    const arms = new THREE.Group(); s.add(arms); { const n = 5200, P = [], C = [], c = new THREE.Color(), pal = ['#ffd9a8', '#cdb6ff', '#7fa6ff', '#ff9bc4', '#ffffff']; for (let i = 0; i < n; i++) { const r = 2.6 + 34 * Math.pow(Math.random(), 0.75), a = r * 0.17 + (i % 4) * PI / 2 + (Math.random() - 0.5) * (0.9 - r * 0.008), w = Math.random() - 0.5; P.push(Math.cos(a) * r + w * 2.4, (Math.random() - 0.5) * (2.6 - r * 0.05) - 1.2, Math.sin(a) * r + (Math.random() - 0.5) * 2.4); c.set(pal[r < 9 ? (i % 3 ? 0 : 4) : i % 5]).multiplyScalar(0.35 + Math.random() * 0.65); C.push(c.r, c.g, c.b); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); arms.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 0.42, map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))); }
    { const P = []; for (let i = 0; i < 700; i++) { const a = Math.random() * 2 * PI, y = Math.random() * 2 - 1, q = Math.sqrt(1 - y * y); P.push(Math.cos(a) * q * 180, y * 180, Math.sin(a) * q * 180); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); s.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#cfd8ff', size: 1.5, sizeAttenuation: false, transparent: true, opacity: 0.7 }))); }
    glow('#ff9a5a', 22, 0.22, 0, -1, 0); glow('#7a5cff', 30, 0.14, -14, -3, 4); glow('#3f8fff', 28, 0.13, 13, -3, -9);

    // ---------- étoiles et sphères : des panneaux en hexagone qui se referment avec les niveaux
    const ball = new THREE.IcosahedronGeometry(1, 3), hex = new THREE.CircleGeometry(0.16, 6), N = 110, gold = new THREE.MeshLambertMaterial({ color: '#ffcf6a', emissive: '#7a4a10', side: THREE.DoubleSide }), pos = {}, D = {};
    function star(id, x, z, r, col) {
      const g = new THREE.Group(); g.position.set(x, 0, z); s.add(g); const body = add(ball, basic(col), 0, 0, 0, g); body.scale.setScalar(r * 0.62); const h = glow(col, r * 4.6, 0.75, x, 0, z), shell = new THREE.InstancedMesh(hex, gold, N); shell.frustumCulled = false; g.add(shell);
      const ring = add(new THREE.TorusGeometry(r * 1.42, 0.035, 5, 48), basic('#ffffff', { transparent: true, opacity: 0.85 }), 0, 0, 0, g); ring.rotation.x = PI / 2; ring.visible = false; pos[id] = [x, z]; D[id] = { g, body, h, shell, ring, r, n: -1 };
    }
    star('sun', SUN[0], SUN[1], 1.05, '#ffe08a'); for (const q of A.stars) star(q.id, q.at[0], q.at[1], Math.min(1.7, 0.75 + q.r * 0.32), q.col);
    /** Pose n panneaux sur la sphère de l'étoile, répartis en spirale. */
    function cover(d, n) { if (d.n === n) return; d.n = n; const R = d.r * 1.12, sc = d.r * 1.18; for (let i = 0; i < N; i++) { const y = 1 - (i + 0.5) * 2 / N, q = Math.sqrt(1 - y * y), a = i * 2.39996, on = (i * 61) % N < n; O.position.set(Math.cos(a) * q * R, y * R, Math.sin(a) * q * R); O.lookAt(0, 0, 0); O.scale.setScalar(on ? sc : 0); O.updateMatrix(); d.shell.setMatrixAt(i, O.matrix); } O.rotation.set(0, 0, 0); O.scale.setScalar(1); d.shell.instanceMatrix.needsUpdate = true; }

    // ---------- liens : un trait et trois perles de lumière
    const beam = new THREE.CylinderGeometry(0.045, 0.045, 1, 5, 1, true).rotateX(PI / 2), pearls = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.13, 1), basic('#ffffff'), G.LINKS.length * 3); pearls.frustumCulled = false; s.add(pearls);
    const links = G.LINKS.map(p => { const [a, b] = p.split('-'), g = A.groups[A.stars[G.IDX[a]].g], [x0, z0] = pos[a], [x1, z1] = pos[b], m = add(beam, basic(g.col, { transparent: true, opacity: 0.1, depthWrite: false }), (x0 + x1) / 2, 0, (z0 + z1) / 2); m.lookAt(x1, 0, z1); m.scale.set(1, 1, Math.hypot(x1 - x0, z1 - z0)); return { p, m, a: [x0, z0], b: [x1, z1] }; });

    // ---------- trou noir : une nuit ronde, son disque, et ce que l'on construit autour
    const hole = new THREE.Group(); s.add(hole); add(new THREE.SphereGeometry(1.5, 28, 18), basic('#000000'), 0, 0, 0, hole); const rim = glow('#ffd2a0', 5.4, 0.6, 0, 0, 0); rim.renderOrder = -1;
    const U = { t: { value: 0 }, k: { value: 0.35 } }, disc = add(new THREE.RingGeometry(1.9, 5.2, 72, 1), new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 p;uniform float t,k;void main(){float r=length(p),a=atan(p.y,p.x),f=(r-1.9)/3.3;float w=.5+.5*sin(a*3.+r*5.-t*2.2/(.4+f));w*=.6+.4*sin(a*7.-r*9.+t*1.3);vec3 c=mix(vec3(1.,.93,.75),vec3(1.,.36,.12),smoothstep(0.,.7,f));gl_FragColor=vec4(c*(.35+w)*k*2.2,(1.-smoothstep(.35,1.,f))*smoothstep(0.,.06,f));}' }), 0, 0, 0, hole); disc.rotation.x = -PI / 2;
    const step = Array.from({ length: 5 }, () => { const g = new THREE.Group(); g.visible = false; hole.add(g); return g; }), metal = new THREE.MeshLambertMaterial({ color: '#c9d4ea', emissive: '#22304f' }), each = (n, f) => { for (let i = 0; i < n; i++) f(i, i / n * 2 * PI); };
    each(6, (i, a) => { const o = add(new THREE.BoxGeometry(1.1, 0.16, 0.42), metal, Math.cos(a) * 5.7, 0, Math.sin(a) * 5.7, step[0]); o.rotation.y = -a; add(new THREE.BoxGeometry(0.16, 0.5, 0.16), basic('#7fe0ff'), Math.cos(a) * 6, 0.3, Math.sin(a) * 6, step[0]); });
    { const m = new THREE.InstancedMesh(new THREE.BoxGeometry(0.34, 0.5, 0.05), new THREE.MeshLambertMaterial({ color: '#eaf4ff', emissive: '#5a7ab8' }), 40); each(40, (i, a) => { O.position.set(Math.cos(a) * 6.8, Math.sin(a * 4) * 0.35, Math.sin(a) * 6.8); O.lookAt(0, 0, 0); O.updateMatrix(); m.setMatrixAt(i, O.matrix); }); O.rotation.set(0, 0, 0); step[1].add(m); }
    each(16, (i, a) => { const x = Math.cos(a) * 3.6, z = Math.sin(a) * 3.6, o = add(beam, basic('#ffe6a0'), x / 2, 2.3, z / 2, step[2]); o.lookAt(0, 4.6, 0); o.scale.set(0.5, 0.5, Math.hypot(3.6, 4.6)); });
    { const g = step[3]; g.position.y = 4.6; add(new THREE.TorusGeometry(1, 0.1, 6, 40), metal, 0, 0, 0, g); add(new THREE.BoxGeometry(0.08, 0.8, 0.06), basic('#ffd166'), 0, 0.34, 0, g).name = 'm'; add(new THREE.BoxGeometry(0.55, 0.08, 0.06), basic('#ffd166'), 0.24, 0, 0, g); }
    { const g = step[4]; for (const x of [-0.62, 0.62]) add(new THREE.BoxGeometry(0.16, 2.6, 0.2), metal, x, 1.3, 6, g); add(new THREE.BoxGeometry(1.4, 0.16, 0.2), metal, 0, 2.6, 6, g); add(new THREE.PlaneGeometry(1.1, 2.5), basic('#fff3cf'), 0, 1.3, 5.98, g); add(new THREE.SphereGeometry(0.07, 8, 6), basic('#c98a2a'), 0.4, 1.25, 6.05, g); }

    // ---------- vaisseaux, comète, naissance d'un univers
    const hull = new THREE.ConeGeometry(0.16, 0.62, 7).rotateX(PI / 2), sail = new THREE.CircleGeometry(0.52, 6), ships = Array.from({ length: 5 }, () => { const g = new THREE.Group(); add(hull, metal, 0, 0, 0, g); add(sail, new THREE.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: 0.8, side: THREE.DoubleSide }), 0, 0, 0.45, g); g.visible = false; s.add(g); return g; });
    const comet = glow('#bfe9ff', 1.7, 0.95, 0, 3, 0), tail = Array.from({ length: 7 }, (_, i) => glow('#8fd0ff', 1.3 - i * 0.14, 0.4 - i * 0.05, 0, 3, 0)); let bang = 0, sel = '', t = 0, W = 1, H = 1, moved = false;
    const screen = (x, y, z) => { V.set(x, y, z).project(cam); return [(V.x + 1) / 2 * W, (1 - V.y) / 2 * H, V.z]; };

    function sync() {
      tint();
      const x = G; for (const id in D) { const d = D[id], sun = id === 'sun', lv = sun ? 999 : G.level(id), seen = sun || G.seen(id); cover(d, sun ? N : lv ? Math.max(4, Math.round(N * Math.min(1, lv / 100))) : 0); d.body.material.color.set(sun ? '#ffe08a' : A.stars[G.IDX[id]].col).multiplyScalar(lv ? 1.15 : seen ? 0.8 : 0.32); d.h.material.opacity = lv ? 0.8 : seen ? 0.42 : 0.1; d.ring.visible = id === sel; }
      for (const l of links) { const on = x.linked(l.p); l.on = on; l.m.material.opacity = on ? 0.85 : x.canLink(l.p) ? 0.28 : 0.05; }
    }
    function frame(dt, R, aspect, w, h, S) {
      t += dt; W = w; H = h; const X = S.x, e = 1 - Math.exp(-dt * 4); for (const [a, b] of [['x', 'gx'], ['z', 'gz'], ['zoom', 'gzoom'], ['az', 'gaz']]) view[a] += (view[b] - view[a]) * e;
      const wide = clamp(aspect, 0.55, 2), dist = 40 * view.zoom / Math.sqrt(wide), el = 0.86, az = view.az + (io.still ? 0 : Math.sin(t * 0.09) * 0.05); view.dist = dist; if (cam.aspect !== aspect) { cam.aspect = aspect; cam.updateProjectionMatrix(); }
      cam.position.set(view.x + Math.sin(az) * Math.cos(el) * dist, Math.sin(el) * dist, view.z + Math.cos(az) * Math.cos(el) * dist); cam.lookAt(view.x, 0, view.z);
      if (!io.still) arms.rotation.y = -t * 0.004; for (const id in D) { D[id].shell.rotation.y = t * 0.12; D[id].h.scale.setScalar(D[id].r * 4.6 * (1 + (io.still ? 0 : 0.05 * Math.sin(t * 1.4 + D[id].r * 9)))); if (id === sel) D[id].ring.rotation.z = t; }
      links.forEach((l, i) => { for (let j = 0; j < 3; j++) { const f = (t * 0.16 + j / 3 + i * 0.13) % 1; O.position.set(l.a[0] + (l.b[0] - l.a[0]) * f, 0, l.a[1] + (l.b[1] - l.a[1]) * f); O.scale.setScalar(l.on ? 1 : 0); O.updateMatrix(); pearls.setMatrixAt(i * 3 + j, O.matrix); } }); O.scale.setScalar(1); pearls.instanceMatrix.needsUpdate = true;
      let n = 0; for (const q of A.stars) if (G.going(q.id) && n < ships.length) { const f = clamp(X.st[q.id].a / G.tripTime(q.id), 0, 1), [x1, z1] = pos[q.id], g = ships[n++]; g.visible = true; g.position.set(SUN[0] + (x1 - SUN[0]) * f, Math.sin(f * PI) * 4.5, SUN[1] + (z1 - SUN[1]) * f); g.lookAt(x1, Math.sin(Math.min(1, f + 0.05) * PI) * 4.5, z1); } for (; n < ships.length; n++) ships[n].visible = false;
      U.t.value = t; U.k.value = (G.tamed() ? 1 : 0.32 + X.h * 0.1) * (0.94 + 0.06 * Math.sin(t)); step.forEach((g, i) => { const part = X.h > i ? 1 : X.h === i && X.hp >= 0 ? 0.25 + 0.75 * X.hp / G.holeTime(i) : 0; g.visible = part > 0; if (part) g.scale.setScalar(part); }); step[0].rotation.y = t * 0.05; step[1].rotation.y = -t * 0.08; step[2].rotation.y = t * 0.1; step[3].children[1].rotation.z = -t * 0.3; step[3].rotation.y = az;
      const on = G.cometLeft() <= 0 && X.on, f = (t * 0.045) % 1; comet.visible = on; tail.forEach((o, i) => { o.visible = on; const q = f - (i + 1) * 0.004; o.position.set(view.x - 13 + 26 * q, 3 + Math.sin(q * 9), view.z - 5 + Math.cos(q * 5) * 4); }); comet.position.set(view.x - 13 + 26 * f, 3 + Math.sin(f * 9), view.z - 5 + Math.cos(f * 5) * 4);
      if (bang > 0) { bang = Math.max(0, bang - dt / 4); const q = 1 - bang * bang * bang; arms.scale.setScalar(Math.max(0.01, q)); } R.setClearColor('#050717'); R.clear(); R.render(s, cam);
    }
    /** Touché à (x, y) dans l'image. */
    function tap(x, y) {
      if (comet.visible) { const q = screen(comet.position.x, comet.position.y, comet.position.z); if (Math.hypot(q[0] - x, q[1] - y) < 34) { io.comet(); return; } }
      let best = '', bd = 34; for (const id of [...Object.keys(D), 'hole']) { if (id !== 'sun' && id !== 'hole' && !G.seen(id)) continue; const [px, pz] = pos[id] || [0, 0], q = screen(px, 0, pz), d = Math.hypot(q[0] - x, q[1] - y) - (id === 'hole' ? 14 : 0); if (d < bd) { bd = d; best = id; } } if (best) io.pick(best);
    }
    function focus(id, zoom) { const p = pos[id] || [0, 0]; sel = id; view.gx = p[0]; view.gz = p[1] + 1; if (zoom) view.gzoom = zoom; sync(); }
    return { frame, sync, tap, focus, bang() { bang = 1; }, get comet() { return comet.visible ? screen(comet.position.x, comet.position.y, comet.position.z) : null; },
      drag(dx, dy) { const k = view.dist / H * 0.62, a = view.az, x = -dx * k, z = -dy * k * 1.3; view.gx = clamp(view.gx + x * Math.cos(a) + z * Math.sin(a), -22, 20); view.gz = clamp(view.gz - x * Math.sin(a) + z * Math.cos(a), -19, 17); }, zoom(k) { view.gzoom = clamp(view.gzoom * k, 0.4, 2.3); }, turn(a) { view.gaz += a; },
      /** Étoiles visibles, avec leur place dans l'image : [{id, x, y}]. */
      names: () => [...A.stars.filter(q => G.seen(q.id)).map(q => q.id), 'sun', 'hole'].map(id => { const [x, z] = pos[id] || [0, 0], q = screen(x, -(D[id] ? D[id].r : 2.2) - 0.7, z); return { id, x: q[0], y: q[1] }; }).filter(q => q.x > 0 && q.x < W && q.y > 60 && q.y < H - 10),
      dispose() { s.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); tex.dispose(); } };
  };
})();
