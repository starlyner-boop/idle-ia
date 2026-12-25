// PROTOTYPE - NOT FOR PRODUCTION
// Boîte à outils 3D : on assemble des volumes simples, le kit les fond en 3 maillages au plus
// (matière, lumière, verre). Un bâtiment coûte ainsi très peu à dessiner, même sur téléphone.
(function () {
  'use strict';
  const V = new THREE.Vector3(), Q = new THREE.Quaternion(), E = new THREE.Euler(), M4 = new THREE.Matrix4(), SC = new THREE.Vector3(), COL = new THREE.Color();
  const cache = {};
  const geo = (key, make) => (cache[key] = cache[key] || (g => (g.index ? g.toNonIndexed() : g).getAttribute('position').array)(make()));

  const MAT = {
    solid: new THREE.MeshLambertMaterial({ vertexColors: true }),
    glow: new THREE.MeshBasicMaterial({ vertexColors: true }),
    glass: new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide }),
  };

  class Kit {
    /** @param {number} seed graine des petites variations de couleur et des fenêtres allumées */
    constructor(seed = 1) { this.L = { solid: { p: [], c: [] }, glow: { p: [], c: [] }, glass: { p: [], c: [] } }; this.parts = []; this.seed = seed * 7919 + 13; this.ao = true; this.o = null; this.lite = false; }
    /** Déplace, agrandit (s) et tourne (q quarts de tour) tout ce qui est dessiné ensuite ; sans argument : retour au centre. */
    at(x, z, s = 1, q = 0) { this.o = x === undefined ? null : { x, z, s, q, c: [1, 0, -1, 0][q], n: [0, 1, 0, -1][q] }; return this; }
    rnd() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }
    add(arr, x, y, z, sx, sy, sz, col, o = {}) {
      E.set(o.rx || 0, o.ry || 0, o.rz || 0); M4.compose(V.set(x, y, z), Q.setFromEuler(E), SC.set(sx, sy, sz));
      const L = this.L[o.g || 'solid'], solid = !o.g, T = this.o; COL.set((Kit.hue && Kit.hue[col]) || col); if (Kit.tint && !o.g) Kit.tint(COL); // Kit.hue : couleurs de la saison ; Kit.tint : style choisi par le joueur
      const j = solid && !o.flat ? 0.96 + this.rnd() * 0.08 : 1, r = COL.r * j, g = COL.g * j, b = COL.b * j;
      for (let i = 0; i < arr.length; i += 3) {
        V.set(arr[i], arr[i + 1], arr[i + 2]).applyMatrix4(M4); if (T) V.set((V.x * T.c + V.z * T.n) * T.s + T.x, V.y * T.s, (V.z * T.c - V.x * T.n) * T.s + T.z); L.p.push(V.x, V.y, V.z);
        const a = solid && this.ao ? 0.74 + 0.26 * Math.min(1, Math.max(0, V.y / 1.4)) : 1; // pied des murs assombri
        L.c.push(r * a, g * a, b * a);
      }
      return this;
    }
    /** Boîte posée sur y. */
    box(w, h, d, x, y, z, col, o) { if (this.lite) return this.add(geo('box5', () => { const g = new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0).toNonIndexed(), a = Array.from(g.getAttribute('position').array); a.splice(54, 18); /* sans le dessous, jamais vu */ return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(a, 3)); }), x, y, z, w, h, d, col, o); return this.add(geo('box', () => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)), x, y, z, w, h, d, col, o); }
    /** Cylindre posé sur y ; o.top = rayon du haut par rapport au bas, o.seg = nombre de côtés. */
    cyl(r, h, x, y, z, col, o = {}) { const s = this.lite ? Math.min(o.seg || 12, 8) : o.seg || 12, t = o.top === undefined ? 1 : o.top; if (this.lite && t < 0.03) return this.add(geo('k' + s, () => new THREE.ConeGeometry(1, 1, s, 1, true).translate(0, 0.5, 0)), x, y, z, r, h, r, col, o); return this.add(geo(`c${s}_${t}`, () => new THREE.CylinderGeometry(t, 1, 1, s).translate(0, 0.5, 0)), x, y, z, r, h, r, col, o); }
    cone(r, h, x, y, z, col, o = {}) { return this.cyl(r, h, x, y, z, col, { ...o, top: 0.001 }); }
    /** Boule centrée sur y. */
    ball(r, x, y, z, col, o = {}) { const d = this.lite ? 0 : o.det === undefined ? 1 : o.det; return this.add(geo('i' + d, () => new THREE.IcosahedronGeometry(1, d)), x, y, z, r * (o.sx || 1), r * (o.sy || 1), r * (o.sz || 1), col, o); }
    /** Demi-sphère posée sur y. */
    dome(r, x, y, z, col, o = {}) { if (this.lite) return this.add(geo('dome8', () => new THREE.SphereGeometry(1, 8, 3, 0, Math.PI * 2, 0, Math.PI / 2)), x, y, z, r, r * (o.sy || 1), r, col, o); return this.add(geo('dome', () => new THREE.SphereGeometry(1, 14, 6, 0, Math.PI * 2, 0, Math.PI / 2)), x, y, z, r, r * (o.sy || 1), r, col, o); }
    /** Anneau couché ; o.up le dresse en arche. */
    ring(R, r, x, y, z, col, o = {}) { const k = Math.round(r / R * 100) / 100, n = this.lite ? 12 : 22, m = this.lite ? 3 : 6; return this.add(geo('t' + n + k + (o.arc || '') + (o.up ? 'u' : ''), () => { const g = new THREE.TorusGeometry(1, k, m, n, o.arc || Math.PI * 2); return o.up ? g : g.rotateX(Math.PI / 2); }), x, y, z, R, R, R, col, o); }
    /** Panneau mince face à la direction ry. */
    pane(w, h, x, y, z, ry, col, o = {}) { return this.add(geo('pane', () => new THREE.PlaneGeometry(1, 1)), x, y, z, w, h, 1, col, { g: 'glow', ...o, ry }); }
    /** Fenêtres sur les quatre faces d'un volume. */
    windows(w, h, d, x, y, z, col, o = {}) {
      const step = o.step || 0.62, rows = Math.max(1, Math.floor((h - 0.3) / step)), lit = o.lit === undefined ? 0.7 : o.lit;
      for (const [len, off, ry] of [[w, d / 2, 0], [d, w / 2, Math.PI / 2], [w, d / 2, Math.PI], [d, w / 2, -Math.PI / 2]]) {
        const cols = Math.max(1, Math.floor((len - 0.2) / 0.55)), sx = Math.cos(ry), sz = -Math.sin(ry), nx = Math.sin(ry), nz = Math.cos(ry);
        if (this.lite) { for (let r = 0; r < rows; r++) for (const s of [-1, 1]) { const on = this.rnd() < lit; this.pane(len * 0.4, 0.3, x + sx * s * len * 0.22 + nx * (off + 0.02), y + 0.42 + r * step, z + sz * s * len * 0.22 + nz * (off + 0.02), ry, on ? col : '#26344a', on ? {} : { g: 'solid', flat: true }); } continue; }
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          const u = (c - (cols - 1) / 2) * (len / cols), on = this.rnd() < lit;
          this.pane(0.3, 0.32, x + sx * u + nx * (off + 0.012), y + 0.42 + r * step, z + sz * u + nz * (off + 0.012), ry, on ? col : '#26344a', on ? {} : { g: 'solid', flat: true });
        }
      }
      return this;
    }
    /** Immeuble : volume, fenêtres et toit débordant. */
    tower(w, h, d, x, y, z, col, o = {}) {
      this.box(w, h, d, x, y, z, col); this.windows(w, h, d, x, y, z, o.win || '#ffe0a0', o);
      this.box(w + 0.16, 0.14, d + 0.16, x, y + h, z, o.roof || '#e8e2d6'); if (h > 2.4 && !o.bare) this.box(0.5, 0.3, 0.4, x + w * 0.2, y + h + 0.14, z - d * 0.15, '#9aa4b2'); return this;
    }
    /** Coupole de verre et ses armatures. */
    glassDome(r, x, y, z, tint, o = {}) {
      this.dome(r, x, y, z, tint, { g: 'glass', sy: o.sy || 0.9 }); this.ring(r, 0.05 * r > 0.09 ? 0.09 : 0.05 * r, x, y + 0.05, z, o.frame || '#eef3f6');
      const n = this.lite ? 4 : 6; for (let i = 0; i < n / 2; i++) this.ring(r * 0.995, r * 0.02, x, y, z, o.frame || '#eef3f6', { ry: i * Math.PI / (n / 2), arc: Math.PI, up: true });
      return this;
    }
    /** Pièce mobile : build(kit) la dessine autour de (0,0,0), anim(objet, t, activité 0..1) la bouge. */
    part(x, y, z, build, anim) { const k = new Kit(this.seed % 997); k.ao = false; k.lite = this.lite; build(k); if (this.lite) { this.weld(k, x, y, z); return this; } this.parts.push({ k, x, y, z, anim, o: this.o }); return this; }
    /** Fond un autre kit dans celui-ci, posé en (x, y, z). */
    weld(k, x, y, z) { const T = this.o || { x: 0, z: 0, s: 1, c: 1, n: 0 }; for (const g in k.L) { const p = k.L[g].p; for (let i = 0; i < p.length; i += 3) { const a = p[i] + x, b = p[i + 2] + z; this.L[g].p.push((a * T.c + b * T.n) * T.s + T.x, (p[i + 1] + y) * T.s, (b * T.c - a * T.n) * T.s + T.z); } for (const c of k.L[g].c) this.L[g].c.push(c); } }
    /** Assemble le tout. Les animations sont dans group.userData.anims. */
    mesh() {
      const G = new THREE.Group(); G.userData.anims = [];
      for (const n of ['solid', 'glow', 'glass']) {
        const L = this.L[n]; if (!L.p.length) continue; const b = new THREE.BufferGeometry();
        b.setAttribute('position', new THREE.Float32BufferAttribute(L.p, 3)); b.setAttribute('color', new THREE.Float32BufferAttribute(L.c, 3)); b.computeVertexNormals();
        const m = new THREE.Mesh(b, MAT[n]); m.castShadow = n === 'solid'; m.receiveShadow = n === 'solid'; if (n === 'glass') m.renderOrder = 2; G.add(m);
      }
      for (const p of this.parts) { const o = p.k.mesh(); o.position.set(p.x, p.y, p.z); o.userData.home = o.position.clone(); if (p.o) { const h = new THREE.Group(); h.position.set(p.o.x, 0, p.o.z); h.scale.setScalar(p.o.s); h.rotation.y = p.o.q * Math.PI / 2; h.add(o); G.add(h); } else G.add(o); G.userData.anims.push(...o.userData.anims); if (p.anim) G.userData.anims.push({ o, f: p.anim }); }
      return G;
    }
  }
  /** Libère les géométries d'un groupe retiré de la scène. */
  function dispose(o) { o.traverse(m => { if (m.isInstancedMesh) m.dispose(); if (m.geometry && !m.geometry.userData.shared) m.geometry.dispose(); }); if (o.parent) o.parent.remove(o); }

  /** Astre à facettes : color(x, y, z) donne la couleur d'un point de la sphère unité. */
  function planet(r, color, det = 5, basic = false) {
    let g = new THREE.IcosahedronGeometry(1, det); if (g.index) g = g.toNonIndexed();
    const p = g.getAttribute('position'), c = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i += 3) {
      V.set(0, 0, 0); for (let j = 0; j < 3; j++) V.add(SC.fromBufferAttribute(p, i + j)); V.normalize(); COL.set(color(V.x, V.y, V.z));
      for (let j = 0; j < 3; j++) { c[(i + j) * 3] = COL.r; c[(i + j) * 3 + 1] = COL.g; c[(i + j) * 3 + 2] = COL.b; }
    }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3));
    const m = new THREE.Mesh(g, basic ? new THREE.MeshBasicMaterial({ vertexColors: true }) : new THREE.MeshLambertMaterial({ vertexColors: true })); m.scale.setScalar(r); return m;
  }

  /** Particules : poussière, confettis, fumée. Un seul maillage pour toutes. */
  class Sparks {
    constructor(n = 320) {
      this.n = n; this.i = 0; this.a = Array.from({ length: n }, () => ({ life: 0 }));
      this.m = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial(), n); this.m.frustumCulled = false;
      for (let i = 0; i < n; i++) { this.m.setColorAt(i, COL.set('#fff')); this.m.setMatrixAt(i, M4.makeScale(0, 0, 0)); }
    }
    /** kind : 'dust' (retombe et s'étale), 'pop' (confettis), 'smoke' (gonfle et monte), 'fire'. */
    emit(x, y, z, n, cols, kind = 'pop', size = 0.2, spread = 1) {
      for (let k = 0; k < n; k++) {
        const s = this.a[this.i], a = Math.random() * 6.283, r = Math.random(), up = kind === 'pop' ? 7 + 6 * Math.random() : kind === 'dust' ? 1.5 * Math.random() : kind === 'fire' ? -9 - 5 * Math.random() : 0.6 + Math.random();
        const h = kind === 'dust' ? 3 + 3 * r : kind === 'pop' ? 3.5 * r : kind === 'fire' ? 1.2 * r : 2.4 * r;
        Object.assign(s, { x: x + Math.cos(a) * spread * r, y, z: z + Math.sin(a) * spread * r, vx: Math.cos(a) * h, vy: up, vz: Math.sin(a) * h, g: kind === 'pop' ? -14 : 0, drag: kind === 'dust' || kind === 'smoke' ? 2.2 : 0.4, size: size * (0.6 + Math.random() * 0.8), grow: kind === 'smoke' ? 1.6 : 0, max: 0.6 + Math.random() * (kind === 'smoke' ? 1.8 : 0.9), rot: Math.random() * 6 });
        if (kind === 'star') { const u = Math.random() * 2 - 1, q = Math.sqrt(1 - u * u), w = 7 + Math.random() * 2; Object.assign(s, { x, y, z, vx: Math.cos(a) * q * w * spread, vy: u * w * spread, vz: Math.sin(a) * q * w * spread, g: -3.4, drag: 1.5, max: 1.1 + Math.random() * 0.7 }); } // feu d'artifice
        s.life = s.max; this.m.setColorAt(this.i, COL.set(cols[Math.floor(Math.random() * cols.length)])); this.i = (this.i + 1) % this.n;
      }
      this.m.instanceColor.needsUpdate = true;
    }
    step(dt) {
      for (let i = 0; i < this.n; i++) {
        const s = this.a[i]; if (s.life <= 0) { if (!s.off) { this.m.setMatrixAt(i, M4.makeScale(0, 0, 0)); s.off = 1; } continue; }
        s.off = 0; s.life -= dt; const d = Math.exp(-s.drag * dt); s.vx *= d; s.vz *= d; s.vy = s.vy * d + s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.rot += dt * 5;
        const q = s.size * (s.grow ? 1 + s.grow * (1 - s.life / s.max) * 2 : 1) * Math.min(1, s.life / s.max * 2.5);
        M4.compose(V.set(s.x, s.y, s.z), Q.setFromEuler(E.set(s.rot, s.rot * 0.7, 0)), SC.set(q, q, q)); this.m.setMatrixAt(i, M4);
      }
      this.m.instanceMatrix.needsUpdate = true;
    }
  }
  window.Kit = Kit; window.K3 = { MAT, dispose, planet, Sparks };
})();
