// PROTOTYPE - NOT FOR PRODUCTION
// Les 44 bâtiments. Chaque fonction reçoit (k, v, c) : le kit, la taille visuelle de 1 à 7 et la couleur de l'activité.
// Un terrain fait 6 × 6, le bâtiment tient dans ±2,8. Les pièces mobiles ne tournent que pendant une tâche (a = activité).
(function () {
  'use strict';
  const PI = Math.PI, sin = Math.sin, cos = Math.cos;
  const W = '#f5efe4', S = '#cfd6dd', D = '#2b3648', M = '#8792a3', GLD = '#ffd873', WARM = '#ffdf9c', CY = '#7fe9ff', RED = '#ff4a3d', GRN = '#63e08a';
  const each = (n, f) => { for (let i = 0; i < n; i++) f(i, i / n * PI * 2); };
  const spinY = s => (o, t, a) => { o.rotation.y += s * (0.15 + a) * 0.016; };
  const bob = (h = 0.15, s = 2) => (o, t) => { o.position.y = o.userData.home.y + sin(t * s) * h; };
  /** Mât avec feu clignotant. */
  const mast = (k, x, y, z, h, col = RED) => { k.cyl(0.05, h, x, y, z, M, { seg: 5 }); k.part(x, y + h, z, p => p.ball(0.11, 0, 0, 0, col, { g: 'glow', det: 0 }), (o, t) => o.scale.setScalar(sin(t * 3 + x) > 0 ? 1 : 0.35)); };
  const legs = (k, r, h, n, col, y = 0) => each(n, (i, a) => k.cyl(0.09, h, cos(a) * r, y, sin(a) * r, col, { seg: 5 }));
  /** Tapis roulant dont les objets défilent. */
  function belt(k, x, z, len, item, gap = 1.2) {
    k.box(len, 0.42, 0.9, x, 0.18, z, D); k.box(len + 0.1, 0.08, 1, x, 0.6, z, M);
    const n = Math.round(len / gap); k.part(x, 0.68, z, p => { for (let i = 0; i < n; i++) item(p, (i - n / 2) * gap, i); }, (o, t, a) => { o.userData.s = ((o.userData.s || 0) + a * 0.02) % gap; o.position.x = o.userData.home.x + o.userData.s; });
    for (const s of [-1, 1]) k.box(0.7, 1.15, 1.15, x + s * len / 2, 0.15, z, S);
  }
  const rack = (k, x, z, h, col, ry = 0) => { k.box(0.8, h, 0.9, x, 0.2, z, D, { ry }); for (let y = 0.45; y < h; y += 0.3) k.pane(0.6, 0.09, x + sin(ry) * 0.46, y + 0.1, z + cos(ry) * 0.46, ry, k.rnd() < 0.7 ? col : GRN); };
  const tank = (k, r, h, x, y, z, col, band) => { k.cyl(r, h, x, y, z, col); k.dome(r, x, y + h, z, col, { sy: 0.45 }); k.cyl(r * 1.04, 0.16, x, y + h * 0.55, z, band); };
  const tree = (k, x, y, z, s = 1, col = '#4f9d5d') => { k.cyl(0.09 * s, 0.4 * s, x, y, z, '#7a5a3c', { seg: 5 }); k.cone(0.45 * s, 0.9 * s, x, y + 0.3 * s, z, col, { seg: 7 }); k.cone(0.34 * s, 0.7 * s, x, y + 0.75 * s, z, col, { seg: 7 }); };
  const face = (p, r, col, mood) => { p.cyl(r, 0.22, 0, 0, 0, col, { rx: PI / 2, seg: 18, g: 'glow' }); for (const s of [-1, 1]) p.ball(r * 0.13, s * r * 0.36, r * 0.2, 0.25, D, { det: 0 }); p.box(r * 0.7, r * 0.1, 0.08, 0, -r * 0.4, 0.24, D); for (const s of [-1, 1]) p.box(r * 0.26, r * 0.1, 0.08, s * r * 0.42, -r * (mood ? 0.32 : 0.48), 0.24, D, { rz: s * (mood ? 0.6 : -0.6) }); };

  const B = {
    // ================= TERRE : équipe data
    ann(k, v, c) {
      const h = 1.5 + v * 0.3; k.tower(4.4, h, 2, 0, 0.15, -1.6, W, { roof: c });
      k.box(1.5, 0.95, 0.16, -0.9, h + 0.35, -0.75, c); k.cone(0.67, 0.6, -0.15, h + 0.83, -0.75, c, { rz: -PI / 2, seg: 4, rx: PI / 4 }); k.pane(0.26, 0.26, -1.35, h + 0.83, -0.66, 0, '#ffffff');
      belt(k, 0, 1.5, 4.2, (p, x, i) => { p.box(0.75, 0.06, 0.62, x, 0, 0, '#ffffff'); p.box(0.45, 0.05, 0.36, x, 0.05, 0, [c, GLD, '#ff8a7a', '#8ab8ff'][i % 4]); });
      k.box(0.2, 1.7, 0.2, 0, 0.15, 0.7, M); k.box(0.24, 0.2, 1, 0, 1.75, 1.1, M); k.part(0, 1.2, 1.5, p => { p.box(0.5, 0.18, 0.5, 0, 0, 0, c); p.cyl(0.08, 0.6, 0, 0.1, 0, M, { seg: 6 }); }, (o, t, a) => { o.position.y = 1.2 - Math.max(0, sin(t * 5)) * 0.35 * a; });
      if (v >= 3) k.tower(1.5, h + 1.6, 1.5, 1.9, 0.15, -1.7, '#e6f2ef', { roof: c }); if (v >= 5) k.tower(1.5, h + 2.8, 1.5, -1.9, 0.15, -1.7, '#e6f2ef', { roof: c }); if (v >= 6) mast(k, -1.9, h + 3, -1.7, 1.2);
    },
    dev(k, v, c) {
      const f = 1 + Math.min(3, Math.floor(v / 2)); each(f, i => { k.tower(4 - i * 0.5, 1.2, 2.9 - i * 0.35, (i % 2) * 0.35, 0.15 + i * 1.34, -0.8, i % 2 ? '#dff0e2' : W, { roof: c }); });
      const y = 0.3 + f * 1.34; k.box(2.7, 0.14, 1.6, 0, y, -0.4, S); k.box(2.7, 1.75, 0.14, 0, y + 0.08, -1.2, D, { rx: -0.22 });
      k.pane(2.4, 1.45, 0, y + 1, -1.27 + 0.02, 0, '#12243a', { rx: -0.22, g: 'solid', flat: true }); // l'écran
      k.part(0, y + 1, -1.2, p => { [['#ff8ac2', 0.7, -0.6], [c, 1.1, -0.1], [CY, 0.9, -0.45], [GLD, 1.3, 0.05], [c, 0.6, -0.65]].forEach(([col, w, x], i) => p.box(w, 0.12, 0.04, x, 0.42 - i * 0.24, 0.02, col, { g: 'glow' })); }, (o, t, a) => { o.rotation.x = -0.22; o.scale.x = a > 0.1 ? 0.55 + 0.45 * Math.abs(sin(t * 1.7)) : 1; });
      k.box(3.4, 0.1, 1.3, 0, 0.15, 1.9, '#d9c3a0'); each(3, i => { k.cyl(0.34, 0.07, -1.2 + i * 1.2, 0.7, 1.9, W); k.cyl(0.05, 0.5, -1.2 + i * 1.2, 0.2, 1.9, M, { seg: 5 }); });
      if (v >= 4) { tree(k, -2.4, 0.15, 1.6, 1); tree(k, 2.4, 0.15, 1.6, 1.1); } if (v >= 6) mast(k, 1.4, y, -1.6, 1.8, GRN);
    },
    ds(k, v, c) {
      k.box(5.2, 0.3, 4.2, 0, 0.15, -0.3, S); const n = 4 + Math.min(2, Math.floor(v / 3)), w = 4.6 / n;
      each(n, i => { const h = (0.9 + i * 0.55) * (0.8 + v * 0.17); k.part(-2.3 + w * (i + 0.5), 0.45, -0.7, p => { p.tower(w * 0.78, h, 1.7, 0, 0, 0, i % 2 ? c : '#5a9bf0', { roof: '#e4eefc', win: '#e8f6ff', bare: 1 }); }, (o, t, a) => { o.scale.y = 1 + a * 0.13 * sin(t * 2.4 + i * 1.3); }); });
      each(n - 1, i => { const h0 = (0.9 + i * 0.55) * (0.8 + v * 0.17) + 1.5, h1 = (0.9 + (i + 1) * 0.55) * (0.8 + v * 0.17) + 1.5, x = -2.3 + w * (i + 1); k.box(Math.hypot(w, h1 - h0), 0.09, 0.09, x, (h0 + h1) / 2, -0.7, GLD, { rz: Math.atan2(h1 - h0, w), g: 'glow' }); k.ball(0.15, x - w / 2, h0, -0.7, '#fff', { g: 'glow', det: 0 }); });
      k.tower(1.4, 0.9, 1, -1.6, 0.45, 1.3, W, { roof: c }); k.tower(1.4, 0.9, 1, 1.6, 0.45, 1.3, W, { roof: c });
    },
    spc(k, v, c, id) {
      const h = 1.6 + v * 0.32; k.tower(4.2, h, 2.6, 0, 0.15, -0.9, W, { roof: c, win: id === 'res' ? '#ffb7d2' : WARM });
      const y = h + 0.3;
      if (id === 'mle') { k.part(0, y + 0.95, -0.9, p => { p.cyl(0.85, 0.4, 0, -0.2, 0, c, { rx: PI / 2, seg: 16 }); each(8, (i, a) => p.box(0.34, 0.34, 0.36, cos(a) * 0.95, sin(a) * 0.95 - 0.17, 0, c)); p.cyl(0.3, 0.46, 0, 0, 0.02, D, { rx: PI / 2 }); }, (o, t, a) => { o.rotation.z += (0.1 + a) * 0.04; }); k.part(1.25, y + 0.55, -0.7, p => { p.cyl(0.45, 0.35, 0, 0, 0, GLD, { rx: PI / 2 }); each(6, (i, a) => p.box(0.22, 0.22, 0.32, cos(a) * 0.52, sin(a) * 0.52 - 0.1, 0.16, GLD)); }, (o, t, a) => { o.rotation.z -= (0.1 + a) * 0.075; }); }
      else if (id === 'ops') { each(3, i => { k.box(1, 1.3, 1.3, -1.25 + i * 1.25, y - 0.1, -0.9, D); each(4, r => k.pane(0.75, 0.12, -1.25 + i * 1.25, y + 0.15 + r * 0.28, -0.24, 0, (i + r) % 3 ? CY : GRN)); }); k.part(0, y + 1.5, -0.9, p => { p.ring(0.7, 0.07, 0, 0, 0, c, { g: 'glow' }); }, (o, t, a) => { o.position.y = y + 1.5 + sin(t * 2) * 0.2; o.scale.setScalar(1 + a * 0.25 * sin(t * 4)); }); }
      else { k.cyl(1.05, 1.5, 0, y - 0.1, -0.9, '#dff6ff', { top: 0.3, g: 'glass' }); k.cyl(0.85, 0.75, 0, y - 0.05, -0.9, c, { top: 0.66, g: 'glow' }); k.cyl(0.32, 0.7, 0, y + 1.35, -0.9, '#dff6ff', { g: 'glass' }); k.ring(0.36, 0.07, 0, y + 2.05, -0.9, W); k.part(0, y + 0.6, -0.9, p => each(5, i => p.ball(0.12, (i - 2) * 0.17, 0, (i % 2) * 0.2 - 0.1, '#ffd0e2', { g: 'glow', det: 0 })), (o, t, a) => { o.position.y = y + 0.5 + ((t * (0.2 + a)) % 1) * 1.7; }); }
      each(1 + Math.floor(v / 2), i => rack(k, -2.1 + i * 1.05, 1.7, 1.25, c)); if (v >= 5) { k.tower(1.3, h + 1.7, 1.3, 2.05, 0.15, -1.9, '#eee9fb', { roof: c }); mast(k, 2.05, h + 1.9, -1.9, 1); }
    },
    // ================= TERRE : labo de modèles
    llm(k, v, c) {
      const h = 2.6 + v * 0.65; k.tower(2.6, h, 2.4, -0.7, 0.15, -0.9, '#eaf2fc', { roof: c }); k.tower(1.8, h * 0.6, 2, 1.7, 0.15, -1, W, { roof: c });
      k.part(0.5, h + 1.15, -0.3, p => { p.box(3.3, 1.5, 0.4, 0, -0.6, 0, c, { g: 'glow' }); p.cone(0.42, 0.75, -0.9, -0.5, 0, c, { rz: PI, seg: 4, g: 'glow' }); each(3, i => p.ball(0.2, -0.75 + i * 0.75, 0.15, 0.24, '#ffffff', { g: 'glow' })); }, (o, t, a) => { bob(0.1, 1.6)(o, t); o.scale.setScalar(1 + a * 0.05 * sin(t * 5)); });
      k.box(3.8, 0.35, 1.2, 0, 0.15, 1.8, D); k.part(0, 0.55, 1.8, p => each(5, i => p.box(0.55, 0.12, 0.6, -1.5 + i * 0.75, 0, 0, i % 2 ? CY : '#ffffff', { g: 'glow' })), (o, t, a) => { o.scale.x = a > 0.05 ? 0.2 + 0.8 * ((t * 0.5) % 1) : 1; o.position.x = (o.scale.x - 1) * 1.6; });
      if (v >= 4) mast(k, -1.4, h + 0.3, -1.5, 1.6, CY);
    },
    ast(k, v, c) {
      const r = 2 + v * 0.07; k.cyl(r + 0.4, 0.3, 0, 0.15, -0.3, S, { seg: 20 }); k.cyl(r, 1.3 + v * 0.18, 0, 0.45, -0.3, W, { seg: 20 }); const y = 1.75 + v * 0.18;
      each(14, (i, a) => k.pane(0.5, 0.8, cos(a) * (r + 0.02), 1.15, -0.3 + sin(a) * (r + 0.02), PI / 2 - a, WARM)); k.cyl(r + 0.25, 0.2, 0, y, -0.3, c, { seg: 20 }); if (v >= 3) { k.cyl(r * 0.7, 0.9, 0, y + 0.2, -0.3, '#e0f5f3', { seg: 20 }); k.cyl(r * 0.75, 0.16, 0, y + 1.1, -0.3, c, { seg: 20 }); }
      const top = y + (v >= 3 ? 2.6 : 1.6); k.part(0, top, -0.3, p => { for (const [x, yy, z] of [[1, 0, 0], [-1, 0, 0], [0, 1.25, 0], [0, -1.25, 0], [0, 0, 1], [0, 0, -1]]) { const L = 1.15; p.cone(0.3, L * (yy ? 1.25 : 1), 0, 0, 0, c, { seg: 4, g: 'glow', rz: x ? -x * PI / 2 : yy < 0 ? PI : 0, rx: z ? z * PI / 2 : 0 }); } p.ball(0.42, 0, 0, 0, '#ffffff', { g: 'glow' }); }, (o, t, a) => { bob(0.16, 1.4)(o, t); o.rotation.y = t * (0.5 + a * 2); });
      each(Math.min(6, v), (i, a) => k.part(0, top, -0.3, p => p.ball(0.13, 1.9, 0, 0, '#fff', { g: 'glow', det: 0 }), (o, t, ac) => { o.rotation.y = a + t * (0.6 + ac); o.rotation.z = 0.5 * sin(a); }));
    },
    agt(k, v, c) {
      k.tower(4.8, 1.7 + v * 0.22, 2, 0, 0.15, -1.7, W, { roof: c }); each(3, i => k.box(1.3, 0.55, 1.9, -1.6 + i * 1.6, 1.95 + v * 0.22, -1.7, i % 2 ? c : '#ffd9ad', { rz: 0.18 }));
      const n = 1 + Math.floor(v / 2.5), sc = 0.8 + v * 0.05;
      each(n, i => { const x = n === 1 ? 0 : -1.8 + i * 3.6 / (n - 1);
        k.part(x, 0.15, 1.2, p => { p.box(0.95 * sc, 0.95 * sc, 0.7 * sc, 0, 0.75 * sc, 0, c); p.box(0.85 * sc, 0.62 * sc, 0.65 * sc, 0, 1.8 * sc, 0, '#fff4e4'); for (const s of [-1, 1]) { p.box(0.15, 0.17, 0.06, s * 0.2 * sc, 2.03 * sc, 0.34 * sc, D); p.box(0.28 * sc, 0.75 * sc, 0.32 * sc, s * 0.24 * sc, 0, 0, D); } p.cyl(0.035, 0.32, 0, 2.4 * sc, 0, M, { seg: 5 }); p.ball(0.1, 0, 2.75 * sc, 0, CY, { g: 'glow', det: 0 }); p.box(0.42 * sc, 0.2, 0.05, 0, 1.25 * sc, 0.37 * sc, CY, { g: 'glow' }); }, (o, t, a) => { o.position.y = 0.15 + Math.abs(sin(t * 5 + i)) * 0.22 * a; o.rotation.y = sin(t * 0.8 + i * 2) * 0.35; });
        for (const s of [-1, 1]) k.part(x + s * 0.65 * sc, 0.15 + 1.6 * sc, 1.2, p => { p.box(0.22 * sc, 0.85 * sc, 0.26 * sc, 0, -0.8 * sc, 0, '#fff4e4'); p.ball(0.17 * sc, 0, -0.85 * sc, 0, c, { det: 0 }); }, (o, t, a) => { o.rotation.x = -(0.3 + a * (0.9 + 0.7 * sin(t * 6 + s * 1.5 + i))); }); });
    },
    mm(k, v, c) {
      k.cyl(2.5, 0.4, 0, 0.15, -0.2, S, { seg: 18 }); k.cyl(1.7, 1.2 + v * 0.3, 0, 0.5, -0.2, W, { top: 0.72, seg: 14 }); const y = 2.9 + v * 0.3, R = 1.45 + v * 0.07; each(8, (i, a) => k.pane(0.4, 0.55, cos(a) * 1.62, 1.1, -0.2 + sin(a) * 1.62, PI / 2 - a, '#e4c4ff'));
      k.part(0, y, -0.2, p => { p.ball(R, 0, 0, 0, '#ffffff', { det: 2 }); p.cyl(R * 0.6, 0.18, 0, 0, R * 0.8, c, { rx: PI / 2, seg: 18, g: 'glow' }); p.cyl(R * 0.28, 0.12, 0, 0, R * 0.95, '#160c22', { rx: PI / 2, seg: 14 }); p.ball(R * 0.11, R * 0.2, R * 0.22, R * 1.02, '#fff', { g: 'glow', det: 0 }); }, (o, t, a) => { o.rotation.y = sin(t * (0.5 + a)) * 0.75; o.rotation.x = 0.12 + sin(t * 0.9) * 0.18; });
      k.part(0, y, -0.2, p => p.ring(R * 1.32, 0.09, 0, 0, 0, c, { rx: 0.35 }), spinY(0.7)); if (v >= 4) { rack(k, -2, 1.7, 1.4, c); rack(k, 2, 1.7, 1.4, c); } if (v >= 6) { k.tower(1.1, 3.6, 1.1, -2.1, 0.15, -1.9, '#f0e5fa', { roof: c }); k.tower(1.1, 4.4, 1.1, 2.1, 0.15, -1.9, '#f0e5fa', { roof: c }); }
    },
    frt(k, v, c) {
      const h = 2.6 + v * 0.75; k.box(5.6, 1, 4.4, 0, 0.15, -0.4, D); each(8, i => k.pane(0.42, 0.42, -2.35 + i * 0.67, 0.65, 1.82, 0, i % 3 ? c : '#fff'));
      each(4, i => { const x = -2 + i * 1.33; k.cyl(0.52, 0.22, x, 1.15, 1.05, M); k.part(x, 1.4, 1.05, p => { p.box(0.9, 0.05, 0.16, 0, 0, 0, '#dfe5ec'); p.box(0.16, 0.05, 0.9, 0, 0, 0, '#dfe5ec'); }, (o, t, a) => { o.rotation.y += 0.02 + a * 0.35; }); });
      k.cyl(1.3, h, 0, 1.15, -1.1, '#fbeef4', { top: 0.6, seg: 8 }); k.cyl(0.62, h + 0.4, 0, 1.15, -1.1, c, { seg: 8, g: 'glow' });
      each(3 + Math.floor(v / 2), i => k.part(0, 1.9 + i * (h / 4.5), -1.1, p => p.ring(1.65 - i * 0.12, 0.11, 0, 0, 0, i % 2 ? '#ffffff' : c, { g: 'glow' }), (o, t, a) => { o.position.y = o.userData.home.y + sin(t * 1.3 + i) * 0.18; o.scale.setScalar(1 + a * 0.12 * sin(t * 4 - i)); }));
      k.part(0, h + 2.3, -1.1, p => { p.ball(0.8, -0.32, 0, 0, '#ff9cc4', { det: 1, sx: 0.75, sz: 1.15 }); p.ball(0.8, 0.32, 0, 0, '#ff7fb2', { det: 1, sx: 0.75, sz: 1.15 }); }, (o, t, a) => { bob(0.15, 1.3)(o, t); o.rotation.y = t * 0.4; o.scale.setScalar(1 + a * 0.08 * sin(t * 6)); });
    },
    // ================= TERRE : l'avènement de l'IA
    dfk(k, v, c) {
      k.tower(5, 1.6 + v * 0.35, 2.4, 0, 0.15, -1.3, '#3a2c4c', { roof: c, win: '#e9a2ff', lit: 0.4 }); const y = 3.4 + v * 0.35; for (const s of [-1, 1]) k.box(0.16, 1.4, 0.16, s * 1, y - 1.5, -0.9, M);
      k.part(0, y + 0.3, -0.7, p => { face(p, 1.35, '#ffd8b8', true); p.part(0, 0, -0.02, q => face(q, 1.35, c, false), o => { o.rotation.y = PI; }); }, (o, t, a) => { const f = (t * (0.15 + a * 0.35)) % 1; o.rotation.y = (f < 0.8 ? 0 : (f - 0.8) * 5 * PI) + (Math.floor(t * (0.15 + a * 0.35)) % 2) * PI; });
      each(3, i => k.part(-1.7 + i * 1.7, 0.95, 1.7, p => { p.box(1.3, 0.9, 0.12, 0, -0.35, 0, D); p.pane(1.1, 0.7, 0, 0.1, 0.07, 0, [c, '#ff5ea8', '#7a5cff'][i]); }, (o, t, a) => { o.position.x = o.userData.home.x + (a > 0.1 && sin(t * 13 + i * 3) > 0.75 ? 0.1 : 0); }));
    },
    srv(k, v, c) {
      const h = 3.6 + v * 0.6; k.cyl(2.3, 0.7, 0, 0.15, -0.3, '#3b4858', { seg: 10 }); k.cyl(0.95, h, 0, 0.8, -0.3, '#55667a', { top: 0.6, seg: 10 }); k.cyl(1.6, 0.9, 0, h + 0.6, -0.3, '#3b4858', { top: 0.8, seg: 10 }); k.cyl(1.52, 0.35, 0, h + 0.9, -0.3, '#ff6a5c', { seg: 10, g: 'glow', top: 0.95 });
      mast(k, 0, h + 1.5, -0.3, 1.2); k.part(0, h + 1.05, -0.3, p => p.cyl(1.7, 5.5, 0, 0, 0.6, '#ff7d6e', { rx: PI / 2 + 0.62, top: 0.02, g: 'glass', seg: 12 }), (o, t, a) => { o.rotation.y = t * (0.35 + a * 0.6); o.scale.y = 1; });
      each(Math.min(6, 2 + Math.floor(v / 1.5)), (i, a) => { const x = cos(a + 0.5) * 2.35, z = -0.3 + sin(a + 0.5) * 2.35; k.cyl(0.07, 1.8, x, 0.15, z, M, { seg: 5 }); k.part(x, 2, z, p => { p.box(0.34, 0.32, 0.72, 0, -0.1, 0.12, S); p.ball(0.12, 0, 0.06, 0.5, RED, { g: 'glow', det: 0 }); }, (o, t) => { o.rotation.y = PI / 2 - a - 0.5 + sin(t * 0.9 + i) * 0.8; o.rotation.x = 0.3; }); });
    },
    job(k, v, c) {
      k.box(5.2, 1.6 + v * 0.15, 2.5, 0, 0.15, -1.2, '#4a3a40'); each(4, i => k.box(1.25, 0.7, 2.4, -1.95 + i * 1.3, 1.55 + v * 0.15, -1.2, i % 2 ? '#6a4a4c' : '#7d5552', { rz: 0.3 })); each(5, i => k.pane(0.7, 0.35, -2 + i, 1.05, 0.07, 0, '#ff8a4c'));
      each(1 + Math.floor(v / 2), i => { const x = -2.1 + i * 1.1, h = 3.4 + v * 0.25 + (i % 2) * 0.6; k.cyl(0.34, h, x, 0.15, -2.1, '#8c5a50', { top: 0.75, seg: 9 }); k.cyl(0.3, 0.25, x, h - 0.4, -2.1, W, { seg: 9 }); k.part(x, h + 0.4, -2.1, p => p.ball(0.4, 0, 0, 0, '#8d8a94', { det: 0 }), (o, t, a) => { const f = (t * 0.45 + i * 0.37) % 1; o.position.y = h + 0.3 + f * 2.2; o.scale.setScalar(a > 0.05 ? (0.4 + f) * (1 - f * f) : 0.001); }); });
      belt(k, 0, 1.5, 4.4, (p, x) => { p.box(0.5, 0.5, 0.42, x, 0, 0, c); p.box(0.42, 0.32, 0.38, x, 0.55, 0, S); p.box(0.3, 0.08, 0.04, x, 0.68, 0.2, RED, { g: 'glow' }); });
    },
    drn(k, v, c) {
      k.cyl(2.6, 0.35, 0, 0.15, -0.2, '#46503a', { seg: 8 }); k.ring(1.7, 0.09, 0, 0.55, -0.2, '#e8f29a', { g: 'glow' }); k.box(1.3, 0.05, 0.25, 0, 0.5, -0.2, '#e8f29a', { g: 'glow' }); k.box(0.25, 0.05, 1.3, 0, 0.5, -0.2, '#e8f29a', { g: 'glow' }); k.tower(1.2, 2 + v * 0.3, 1.2, -2, 0.15, -2, '#5d6b49', { roof: c }); mast(k, -2, 2.3 + v * 0.3, -2, 1.1);
      each(3 + v, (i, a) => k.part(0, 2.2 + (i % 4) * 0.75, -0.2, p => { const x = 1.2 + (i % 3) * 0.55; p.box(0.42, 0.18, 0.5, x, 0, 0, c); p.box(0.95, 0.05, 0.1, x, 0.12, 0.2, D); p.box(0.95, 0.05, 0.1, x, 0.12, -0.2, D); for (const s of [-1, 1]) for (const q of [-1, 1]) p.cyl(0.2, 0.03, x + s * 0.45, 0.19, q * 0.22, '#e6ebf0', { seg: 7 }); p.ball(0.08, x, -0.02, 0.27, RED, { g: 'glow', det: 0 }); }, (o, t, ac) => { o.rotation.y = a + t * (0.25 + ac * 0.8) * (i % 2 ? 1 : -1); o.position.y = o.userData.home.y + sin(t * 2 + i) * 0.25; }));
    },
    asi(k, v, c) {
      k.cyl(2.7, 0.5, 0, 0.15, 0, '#1b1420', { seg: 6 }); k.cyl(2.2, 0.4, 0, 0.6, 0, '#2b1f30', { seg: 6 }); each(6, (i, a) => { k.box(0.35, 1.2 + v * 0.3, 0.35, cos(a) * 2.3, 0.6, sin(a) * 2.3, '#2b1f30', { ry: -a }); k.ball(0.17, cos(a) * 2.3, 2 + v * 0.3, sin(a) * 2.3, c, { g: 'glow', det: 0 }); });
      const y = 4.4 + v * 0.35, R = 1.1 + v * 0.1; k.cyl(0.3, y, 0, 0.9, 0, c, { g: 'glow', top: 0.2, seg: 6 }); k.part(0, y, 0, p => { p.ball(R, 0, 0, 0, '#140c18', { det: 1 }); p.ball(R * 0.72, 0, 0, R * 0.42, c, { g: 'glow', det: 2 }); p.ball(R * 0.26, 0, 0, R * 1.08, '#ffffff', { g: 'glow' }); }, (o, t, a) => { bob(0.2, 1)(o, t); o.rotation.y = sin(t * 0.6) * 0.9; });
      each(3, i => k.part(0, y, 0, p => { p.ring(R * (1.5 + i * 0.4), 0.09, 0, 0, 0, i === 1 ? '#fff' : c, { g: 'glow' }); p.ball(0.18, R * (1.5 + i * 0.4), 0, 0, '#fff', { g: 'glow', det: 0 }); }, (o, t, a) => { o.rotation.set(0.5 + i * 0.9 + t * 0.2, t * (0.5 + i * 0.25 + a), i); bob(0.2, 1)(o, t); }));
    },
    // ================= MARS
    hab(k, v, c) {
      const r = 1.7 + v * 0.13; k.cyl(r + 0.25, 0.4, 0, 0.1, 0, S, { seg: 18 }); k.tower(0.9, 1 + v * 0.06, 0.9, -0.5, 0.5, -0.4, W, { roof: c }); k.tower(0.7, 0.7, 0.7, 0.65, 0.5, -0.1, W, { roof: c, bare: 1 }); tree(k, 0.2, 0.5, 0.8, 0.7); tree(k, -0.8, 0.5, 0.7, 0.55); k.glassDome(r, 0, 0.5, 0, '#bfe6ff');
      k.box(0.9, 0.75, 1, 0, 0.1, r + 0.4, W); k.pane(0.5, 0.5, 0, 0.45, r + 0.92, 0, WARM); if (v >= 3) { k.cyl(0.95, 0.35, -2, 0.1, 1.7, S); k.glassDome(0.85, -2, 0.42, 1.7, '#ffd9b8'); } if (v >= 5) { k.cyl(0.95, 0.35, 2, 0.1, 1.7, S); k.glassDome(0.85, 2, 0.42, 1.7, '#ffd9b8'); } mast(k, 1.9, 0.1, -1.9, 2 + v * 0.2, c);
    },
    ser(k, v, c) {
      const n = 2 + Math.floor(v / 2.4); each(n, i => { const x = (i - (n - 1) / 2) * 5 / n, w = 4.4 / n; k.box(w, 0.35, 4.4, x, 0.1, 0, '#7a4a30'); each(6, j => { const p = k.rnd(); k.ball(w * 0.22, x + (j % 2 ? 1 : -1) * w * 0.2, 0.6, -1.8 + j * 0.72, p < 0.3 ? '#ff7b54' : p < 0.6 ? '#7ed957' : c, { det: 0 }); }); k.pane(w * 0.6, 0.12, x, 1.15 + w * 0.2, 0, 0, '#ffb3f0', { rx: -PI / 2 }); k.cyl(w / 2, 4.3, x, 0.45, -2.15, '#c8ffd9', { rx: PI / 2, seg: 12, g: 'glass' }); each(4, j => k.ring(w / 2, 0.05, x, 0.45, -2.1 + j * 1.42, W, { arc: PI, up: true })); });
      k.part(0, 1.7 + 1 / n, 0, p => p.box(5, 0.09, 0.14, 0, 0, 0, '#ff9df0', { g: 'glow' }), (o, t, a) => { o.position.z = sin(t * 0.9) * 1.9 * (a > 0.05 ? 1 : 0); });
    },
    ice(k, v, c) { drill(k, v, c, '#d8f4ff'); },
    sol(k, v, c) {
      const n = Math.min(9, 2 + v); each(n, i => { const x = -1.8 + (i % 3) * 1.8, z = -1.8 + Math.floor(i / 3) * 1.8; k.cyl(0.07, 0.95, x, 0.1, z, M, { seg: 5 }); k.part(x, 1.05, z, p => { p.box(1.55, 0.07, 1.2, 0, 0, 0, '#1d3f86'); each(3, j => p.box(0.03, 0.02, 1.2, -0.5 + j * 0.5, 0.07, 0, '#9cc4ff', { g: 'glow' })); p.box(1.6, 0.04, 0.06, 0, 0.06, 0, '#9cc4ff', { g: 'glow' }); }, (o, t, a) => { o.rotation.z = sin(t * 0.35) * 0.45; o.rotation.x = 0.35; }); });
      k.box(1, 0.8, 0.7, 2.1, 0.1, 2.3, c); k.pane(0.5, 0.3, 2.1, 0.6, 2.67, 0, '#fff');
    },
    rov(k, v, c) {
      k.box(2.4, 1.3 + v * 0.12, 1.7, -1.5, 0.1, -1.8, W); k.box(2.5, 0.15, 1.8, -1.5, 1.4 + v * 0.12, -1.8, c); k.pane(1.4, 0.9, -1.5, 0.6, -0.94, 0, WARM); each(3 + v, i => k.ball(0.28 + k.rnd() * 0.45, 1.5 + (k.rnd() - 0.5) * 1.6, 0.25, -1.7 + (k.rnd() - 0.5) * 1.3, i % 3 ? '#8e4a28' : '#d98a4c', { det: 0 }));
      each(1 + Math.floor(v / 2.5), (i, a) => k.part(0, 0.1, 0.9, p => { p.box(1.25, 0.42, 0.85, 1.7, 0.36, 0, c); p.box(0.55, 0.42, 0.7, 1.95, 0.75, 0, '#fff2df'); p.box(0.05, 0.22, 0.5, 2.24, 0.85, 0, CY, { g: 'glow' }); each(6, j => p.cyl(0.24, 0.2, 1.25 + (j % 3) * 0.45, 0.24, j < 3 ? 0.35 : -0.55, D, { rx: PI / 2, seg: 8 })); }, (o, t, ac) => { o.userData.r = (o.userData.r || a) + (0.1 + ac) * 0.012; o.rotation.y = o.userData.r; o.scale.set(0.95, 1, 0.8); }));
    },
    oxy(k, v, c) {
      each(3, i => tank(k, 0.72, 1.7 + v * 0.22, -1.75 + i * 1.75, 0.1, -1.4, W, c)); k.box(5, 0.16, 0.16, 0, 1.1, -0.55, M); each(3, i => k.box(0.16, 1.05, 0.16, -1.75 + i * 1.75, 0.1, -0.55, M)); k.box(3, 0.9 + v * 0.1, 1.5, -0.7, 0.1, 1.3, '#d9efec'); each(3, i => k.pane(0.6, 0.4, -1.6 + i * 0.9, 0.65, 2.06, 0, CY));
      k.part(1.9, 0.6, 1.4, p => { p.cyl(0.75, 0.3, 0, 0, 0, c); each(3, (i, a) => p.box(1.2, 0.08, 0.25, 0, 0.34, 0, W, { ry: a / 2 })); }, (o, t, a) => { o.rotation.y += 0.01 + a * 0.2; }); k.cyl(0.85, 0.5, 1.9, 0.1, 1.4, D); if (v >= 5) tank(k, 0.5, 3.4, 2.4, 0.1, -0.2, W, c);
    },
    fue(k, v, c) {
      each(3 + Math.floor(v / 3), i => { const h = 2 + (i % 3) * 0.8 + v * 0.22, x = -2 + i * 0.95; k.cyl(0.38, h, x, 0.1, -1.5, i % 2 ? S : W, { seg: 10 }); k.cyl(0.42, 0.14, x, h * 0.6, -1.5, c, { seg: 10 }); }); each(2, i => k.ball(0.95, -1.4 + i * 2.2, 1.1, 1.1, W, { det: 2 })); each(2, i => { k.cyl(0.97, 0.14, -1.4 + i * 2.2, 1.03, 1.1, c, { seg: 14 }); legs(k, 0.01, 0.6, 1, M); k.cyl(0.5, 0.5, -1.4 + i * 2.2, 0.1, 1.1, M, { seg: 6 }); });
      k.cyl(0.12, 4 + v * 0.25, 2.3, 0.1, -1.8, M, { seg: 6 }); k.part(2.3, 4.2 + v * 0.25, -1.8, p => { p.cone(0.38, 1.1, 0, 0, 0, '#ff7a2a', { g: 'glow', seg: 6 }); p.cone(0.2, 0.7, 0, 0, 0, '#ffe27a', { g: 'glow', seg: 6 }); }, (o, t, a) => { o.scale.set(1, (0.35 + a) * (0.85 + 0.25 * sin(t * 17)), 1); }); k.box(5, 0.13, 0.13, 0, 0.7, -0.3, M);
    },
    imp(k, v, c) {
      const H = 3 + v * 0.22; for (const x of [-2.3, 2.3]) for (const z of [-1.9, 1.7]) k.box(0.22, H, 0.22, x, 0.1, z, c); for (const x of [-2.3, 2.3]) k.box(0.24, 0.24, 3.8, x, H, -0.1, c); const lay = 3 + v;
      each(lay, i => k.ring(1.35 - i * i * 0.012, 0.16, 0, 0.3 + i * 0.26, -0.1, i % 2 ? '#c98a5c' : '#b87748')); k.cyl(1.7, 0.2, 0, 0.1, -0.1, S, { seg: 18 }); const y = 0.5 + lay * 0.26;
      k.part(0, H, -0.1, p => p.box(4.8, 0.2, 0.3, 0, 0, 0, W), (o, t, a) => { o.position.z = -0.1 + sin(t * 1.6) * 1.35 * Math.min(1, a * 2); }); k.part(0, y, -0.1, p => { p.box(0.5, 0.5, 0.5, 0, 0.35, 0, D); p.cone(0.18, 0.4, 0, 0.38, 0, '#ffb066', { rx: PI, g: 'glow', seg: 6 }); p.cyl(0.07, H - y - 0.6, 0, 0.85, 0, M, { seg: 5 }); }, (o, t, a) => { const q = Math.min(1, a * 2); o.position.x = cos(t * 1.6) * 1.35 * q; o.position.z = -0.1 + sin(t * 1.6) * 1.35 * q; });
    },
    dcm(k, v, c) {
      k.box(5.2, 0.25, 4, 0, 0.1, -0.2, D); const n = Math.min(8, 2 + v); each(n, i => rack(k, -1.95 + (i % 4) * 1.3, i < 4 ? 0.7 : -1.2, 1.7 + v * 0.12, i % 2 ? CY : c)); for (const s of [-1, 1]) k.part(s * 2.75, 2.1, -0.4, p => { p.box(0.08, 2.4, 2.8, 0, -1, 0, W); each(5, i => p.box(0.1, 0.07, 2.6, 0, -0.75 + i * 0.45, 0, '#ff9c7a', { g: 'glow' })); }, (o, t, a) => { o.rotation.z = -s * 0.25; });
      k.part(0, 2.9 + v * 0.12, -2, p => { p.dome(0.95, 0, 0, 0, W, { rx: PI + 0.7, sy: 0.4 }); p.cyl(0.05, 0.9, 0, 0, 0, M, { rx: 0.7, seg: 5 }); }, spinY(0.5)); k.cyl(0.12, 2.9 + v * 0.12, 0, 0.1, -2, M, { seg: 6 });
    },
    ter(k, v, c) { terra(k, v, c, '#8a3f22', '#3a8fd0'); },
    // ================= GANYMÈDE
    gdo(k, v, c) {
      const r = 1.75 + v * 0.13; k.cyl(r + 0.3, 0.55, 0, 0.1, 0, '#dfeaf2', { seg: 6 }); k.tower(1, 1 + v * 0.07, 1, 0, 0.6, -0.3, W, { roof: '#ff9d5c', win: '#ffc27a' }); k.box(0.7, 0.55, 0.7, -0.9, 0.6, 0.4, '#ff9d5c'); k.box(0.7, 0.55, 0.7, 0.95, 0.6, 0.3, '#ff9d5c'); k.ball(0.22, 0, 0.85, 1, '#ffca7a', { g: 'glow' }); k.glassDome(r, 0, 0.6, 0, c, { frame: '#ffffff' });
      each(Math.min(5, 1 + Math.floor(v / 1.5)), (i, a) => { const x = cos(a + 0.8) * 2.55, z = sin(a + 0.8) * 2.4; k.cyl(0.5, 0.5, x, 0.1, z, '#dfeaf2', { seg: 6 }); k.dome(0.5, x, 0.6, z, '#ffb27a', { sy: 0.7 }); }); mast(k, 2.1, 0.1, -2.1, 2.4, '#fff');
    },
    gfo(k, v, c) { drill(k, v, c, '#e9fbff', true); },
    gfu(k, v, c) {
      k.cyl(2.3, 0.5, 0, 0.1, 0.3, '#6d7f92', { seg: 14 }); k.part(0, 0.62, 0.3, p => p.cyl(2, 0.05, 0, 0, 0, '#57d3f2', { seg: 14, g: 'glow' }), (o, t, a) => { o.scale.setScalar(1 + 0.02 * sin(t * 3) * a); }); each(4 + v, (i, a) => k.part(cos(a) * 1.1, 0.7, 0.3 + sin(a) * 1.1, p => p.box(0.55, 0.42, 0.5, 0, -0.1, 0, '#f2fcff', { ry: a }), (o, t, ac) => { const f = (t * 0.18 + i * 0.23) % 1; o.scale.setScalar(ac > 0.05 ? 1.1 - f : 0.8); o.position.y = 0.7 - f * 0.1; }));
      each(3, i => { const x = -1.7 + i * 1.7; k.cyl(0.28, 2.3 + v * 0.2, x, 0.1, -2, '#556472', { seg: 8 }); k.box(0.4, 0.25, 1.5, x, 2.2 + v * 0.2, -1.4, '#556472'); k.part(x, 2.1 + v * 0.2, -0.75, p => p.cone(0.4, 0.8, 0, 0, 0, c, { rx: PI, g: 'glow', seg: 8 }), (o, t, a) => { o.scale.y = 0.4 + a * (1 + 0.2 * sin(t * 14 + i)); }); });
    },
    gre(k, v, c) {
      k.cyl(2.5, 0.4, 0, 0.1, 0, '#4a5568', { seg: 8 }); const y = 1.7, R = 1.55 + v * 0.05; k.ring(R, 0.5, 0, y, 0, '#e8eef4'); each(8, (i, a) => k.box(0.42, 1.35, 1.35, cos(a) * R, y - 0.68, sin(a) * R, '#5b6b82', { ry: -a + PI / 2 })); k.part(0, y, 0, p => p.ring(R, 0.62, 0, 0, 0, c, { g: 'glass' }), (o, t, a) => { o.scale.setScalar(1 + a * 0.05 * sin(t * 9)); });
      k.cyl(0.45, 2.6 + v * 0.25, 0, 0.4, 0, '#ffffff', { seg: 8 }); k.part(0, 3.4 + v * 0.25, 0, p => p.ball(0.62, 0, 0, 0, c, { g: 'glow', det: 1 }), (o, t, a) => { o.scale.setScalar(0.7 + a * 0.5 + 0.1 * sin(t * 8)); }); each(2, i => k.part(0, y, 0, p => p.ball(0.24, R, 0, 0, '#ffffff', { g: 'glow', det: 0 }), (o, t, a) => { o.rotation.y = i * PI + t * (0.6 + a * 6); }));
    },
    gpu(k, v, c) {
      each(4, i => { const h = 1.7 + v * 0.22 + (i % 2) * 0.5, x = -1.9 + i * 1.27; k.cyl(0.5, h, x, 0.4, -0.9, '#d8f6ff', { g: 'glass' }); k.part(x, 0.42, -0.9, p => p.cyl(0.4, h * 0.85, 0, 0, 0, i < 2 ? '#8fb5a0' : c, { g: 'glow' }), (o, t, a) => { o.scale.y = 0.75 + 0.25 * sin(t * 1.4 + i * 1.2) * a; }); k.cyl(0.6, 0.35, x, 0.1, -0.9, '#5b6b82'); k.cyl(0.6, 0.2, x, h + 0.4, -0.9, '#e8eef4'); });
      k.box(5, 0.16, 0.16, 0, 0.5, 0.1, M); k.box(4.6, 0.55, 1.4, 0, 0.1, 1.6, '#e8eef4'); k.pane(4.2, 1.1, 0, 0.67, 1.6, 0, '#6fe0ff', { rx: -PI / 2 }); if (v >= 5) { k.tower(1.4, 3.8, 1.2, 1.8, 0.1, -2.2, '#e8eef4', { roof: c, win: CY }); }
    },
    gci(k, v, c) { const n = Math.min(5, 1 + Math.ceil(v / 1.6)), P = [[0, -0.3], [-1.75, -1.4], [1.75, -1.4], [-1.75, 1.4], [1.75, 1.4]]; each(n, i => { const r = i ? 0.85 : 1.25, h = (i ? 1.9 : 2.8) + v * 0.2; tank(k, r, h, P[i][0], 0.1, P[i][1], i % 2 ? '#dbe6f0' : '#eef4f8', c); each(5, j => k.box(0.16, 0.14, 0.05, P[i][0], 0.5 + j * h * 0.17, P[i][1] + r + 0.01, j < 3 ? '#6fe0ff' : D, j < 3 ? { g: 'glow' } : {})); }); k.part(2.4, 0.5, 0, p => { p.ring(0.42, 0.08, 0, 0, 0, '#ff9d5c', { rx: PI / 2 }); p.box(0.8, 0.07, 0.07, 0, -0.03, 0, '#ff9d5c'); }, (o, t, a) => { o.rotation.z += a * 0.06; }); },
    gca(k, v, c) {
      const L = 5.4, ang = 0.42 + v * 0.015; k.box(1.4, 0.9, 2, -2.1, 0.1, 0, '#5b6b82'); each(4, i => k.box(0.2, 0.6 + i * 0.68, 1.1, -1.2 + i * 1.2, 0.1, 0, '#5b6b82')); for (const s of [-1, 1]) k.box(L, 0.2, 0.2, 0, 1.45, s * 0.42, '#e8eef4', { rz: ang }); each(5 + Math.floor(v / 2), i => { const q = -0.45 + i / (4 + Math.floor(v / 2)) * 0.9; k.ring(0.72, 0.11, q * L * cos(ang), 1.6 + q * L * sin(ang), 0, c, { rz: ang + PI / 2, g: 'glow' }); });
      k.part(0, 1.6, 0, p => p.box(0.8, 0.45, 0.45, 0, -0.2, 0, '#dff8ff', { g: 'glow' }), (o, t, a) => { const f = a > 0.05 ? (t * 0.7) % 1 : 0.02, q = -0.46 + f * f * 2.6; o.rotation.z = ang; o.position.x = q * L * cos(ang); o.position.y = 1.6 + q * L * sin(ang); o.scale.setScalar(f > 0.93 ? 0.01 : 1); });
    },
    gcg(k, v, c) { k.cyl(2.5, 0.35, 0, 0.1, 0, '#5b6b82', { seg: 8 }); k.ring(2, 0.08, 0, 0.5, 0, '#ffd27a', { g: 'glow' }); const s = 0.8 + v * 0.05; k.part(0, 0.5, 0, p => { tanker(p, 5, s); p.cone(0.5 * s, 1.1, 0, 0.15, 0, '#8fe4ff', { rx: PI, g: 'glow', seg: 8 }); }, (o, t, a) => { o.position.y = 0.6 + (a > 0.05 ? 1.1 + sin(t * 0.8) * 0.9 : 0); o.rotation.y = t * 0.15; }); each(Math.floor(v / 2), (i, a) => { k.tower(0.9, 1.4, 0.9, cos(a + 0.8) * 2.5, 0.1, sin(a + 0.8) * 2.4, '#e8eef4', { roof: c, bare: 1 }); }); },
    gas(k, v, c) { k.cyl(2.2, 0.5, 0, 0.1, 0, '#5b6b82', { seg: 6 }); k.cyl(1.4, 1.2 + v * 0.1, 0, 0.6, 0, '#e8eef4', { top: 0.5, seg: 6 }); each(6, (i, a) => k.pane(0.5, 0.35, cos(a + PI / 6) * 1.12, 1, sin(a + PI / 6) * 1.12, PI / 2 - a - PI / 6, WARM)); k.cyl(0.09, 40, 0, 1, 0, '#cfe6ff', { g: 'glow', seg: 5 }); each(1 + Math.floor(v / 3), i => k.part(0, 2, 0, p => { p.cyl(0.55, 1, 0, 0, 0, c, { seg: 8 }); p.cyl(0.57, 0.3, 0, 0.35, 0, '#fff3c4', { g: 'glow', seg: 8 }); p.cone(0.55, 0.45, 0, 1, 0, W, { seg: 8 }); }, (o, t, a) => { o.position.y = 2 + ((t * (0.04 + a * 0.13) + i * 0.4) % 1) * 17; })); },
    gte(k, v, c) { terra(k, v, c, '#9fb8c8', '#58c7e8'); },
    // ================= STATION SSA
    dmo(k, v, c) { k.cyl(0.75, 2.6 + v * 0.1, 0, 0.3, 0, W, { seg: 10 }); k.cone(0.75, 0.6, 0, 2.9 + v * 0.1, 0, c, { seg: 10 }); each(5, (i, a) => k.pane(0.3, 0.3, cos(a) * 0.76, 2.5, sin(a) * 0.76, PI / 2 - a, WARM)); each(1 + Math.floor(v / 3), i => k.part(0, 1.4 + i * 0.95, 0, p => { p.ring(2.15 - i * 0.35, 0.34, 0, 0, 0, W); each(12, (j, a) => p.box(0.2, 0.2, 0.2, cos(a) * (2.48 - i * 0.35), -0.1, sin(a) * (2.48 - i * 0.35), '#ffcf7a', { g: 'glow', ry: -a })); each(4, (j, a) => p.box(2 - i * 0.35, 0.14, 0.14, cos(a) * 1, -0.07, sin(a) * 1, M, { ry: -a })); }, (o, t, a) => { o.rotation.y = t * (0.25 + a * 0.6) * (i % 2 ? -1 : 1); })); },
    dfo(k, v, c) { k.box(2, 1.3, 1.6, -1.6, 0.3, 1, '#4d4152'); k.pane(1.1, 0.7, -1.6, 0.95, 1.82, 0, '#ff8a3c'); k.cyl(0.35, 1.8 + v * 0.15, -2.1, 1.5, 0.7, '#6a5a70', { seg: 8 }); k.part(0.6, 2.3, -0.6, p => { p.ball(1.35 + v * 0.08, 0, 0, 0, '#7a6a5c', { det: 1, sx: 1.2, sy: 0.85 }); each(6, (i, a) => p.ball(0.28, cos(a) * 1.35, sin(a * 2) * 0.5, sin(a) * 1.15, i % 2 ? '#ff9a3c' : '#5a4c42', { det: 0, g: i % 2 ? 'glow' : undefined })); }, spinY(0.4)); for (const s of [-1, 1]) k.part(0.6 + s * 1.9, 0.3, -0.6, p => { p.box(0.2, 2.1, 0.3, 0, 0, 0, c); p.box(0.7, 0.2, 0.3, -s * 0.3, 2, 0, c); }, (o, t, a) => { o.rotation.z = s * 0.06 * sin(t * 2) * a; }); k.part(0.6, 0.6, 0.5, p => p.cyl(0.09, 2.6, 0, 0, 0, '#ffb04a', { rz: PI / 2 - 0.2, g: 'glow', seg: 5 }), (o, t, a) => { o.scale.setScalar(a > 0.05 ? 0.8 + 0.2 * sin(t * 11) : 0.01); }); },
    dme(k, v, c) { k.dome(2.4, 0, 0.3, -0.2, '#8f8375', { sy: 0.5 }); each(6, (i, a) => k.cyl(0.4 + k.rnd() * 0.2, 0.06, cos(a) * 1.6, 1.02, -0.2 + sin(a) * 1.6, '#6e6458', { seg: 9 })); k.part(0, 1.3, -0.2, p => { each(3, (i, a) => p.box(0.16, 2.6 + v * 0.15, 0.16, cos(a) * 0.6, 0, sin(a) * 0.6, c, { rx: -sin(a) * 0.2, rz: cos(a) * 0.2 })); }); k.part(0, 1.4, -0.2, p => { p.cone(0.36, 0.9, 0, 0.2, 0, '#e8eef4', { rx: PI, seg: 6 }); p.cyl(0.16, 2 + v * 0.15, 0, 0.1, 0, '#e8eef4', { seg: 6 }); }, (o, t, a) => { o.rotation.y += a * 0.25; o.position.y = 1.4 + sin(t * 2) * 0.2 * a; }); each(1 + Math.floor(v / 3), (i, a) => { k.box(0.8, 0.5, 0.7, cos(a + 0.7) * 2.3, 0.3, sin(a + 0.7) * 2.1, c); k.pane(0.4, 0.2, cos(a + 0.7) * 2.3, 0.6, sin(a + 0.7) * 2.1 + 0.36, 0, WARM); }); },
    dsi(k, v, c) { k.box(5, 0.5, 3.6, 0, 0.3, 0, '#3c3a58'); each(Math.min(7, 2 + v), i => { const x = -2 + (i % 4) * 1.32, z = i < 4 ? -0.7 : 0.9, h = 1.4 + v * 0.18 + (i % 3) * 0.4; k.cyl(0.45, 0.25, x, 0.8, z, M, { seg: 6 }); k.part(x, 1, z, p => { p.cyl(0.36, h, 0, 0, 0, c, { seg: 6 }); p.cone(0.36, 0.45, 0, h, 0, '#d0dcff', { seg: 6 }); p.cyl(0.4, 0.09, 0, h * 0.4, 0, '#bcd0ff', { g: 'glow', seg: 6 }); }, (o, t, a) => { o.rotation.y = t * 0.6 * a; o.scale.y = a > 0.05 ? 0.7 + 0.3 * ((t * 0.25 + i * 0.3) % 1) : 1; }); }); },
    dpa(k, v, c) { k.box(2, 1.5 + v * 0.1, 2.2, -1.7, 0.3, 0, W); k.box(2.1, 0.2, 2.3, -1.7, 1.8 + v * 0.1, 0, c); k.pane(1.2, 0.5, -1.7, 1.1, 1.12, 0, CY); k.part(-0.6, 1.1, 0, p => { p.box(3.4, 0.07, 1.8, 1.7, 0, 0, '#1d3f86'); each(6, i => p.box(0.04, 0.03, 1.8, 0.3 + i * 0.56, 0.07, 0, '#a6c8ff', { g: 'glow' })); }, (o, t, a) => { o.scale.x = a > 0.05 ? 0.1 + 0.95 * ((t * 0.4) % 1) : 1; }); each(2, i => k.box(0.15, 0.8, 0.15, 0.7 + i * 1.7, 0.3, 0, M)); each(v, i => k.box(1.5, 0.1, 1.1, 1.7, 0.3 + i * 0.16, -1.9, '#2f57a8')); },
    dre(k, v, c) { k.box(1.6, 1, 1.2, 0, 0.3, 0, '#4d4152'); k.pane(0.9, 0.4, 0, 0.85, 0.61, 0, WARM); mast(k, 0, 1.3, 0, 1.6, GRN); each(2 + Math.floor(v / 1.7), (i, a) => k.part(0, 1.3 + (i % 3) * 0.75, 0, p => { p.box(0.6, 0.5, 1.1, 2.1, 0, 0, c); p.box(0.44, 0.24, 0.1, 2.1, 0.2, 0.56, CY, { g: 'glow' }); p.cone(0.24, 0.8, 2.1, 0.25, -0.5, '#ffb46a', { rx: -PI / 2, g: 'glow', seg: 6 }); p.box(1.4, 0.04, 0.5, 2.1, 0.22, -0.1, '#e9d9ff'); }, (o, t, ac) => { o.rotation.y = -(a + t * (0.2 + ac * 0.6)); })); },
    dsa(k, v, c) { k.cyl(1.4, 0.4, 0, 0.3, 0, '#4d4152', { seg: 8 }); each(1 + Math.floor(v / 2), (i, a) => k.part(cos(a) * (i ? 1.5 : 0), 2 + i * 0.8, sin(a) * (i ? 1.4 : 0), p => { p.box(0.55, 0.75, 0.55, 0, -0.35, 0, GLD); p.dome(0.35, 0, 0.42, 0, W, { sy: 0.5 }); for (const s of [-1, 1]) { p.box(1.5, 0.05, 0.85, s * 1.1, 0, 0, '#1d3f86', { rx: 0.4 }); p.box(1.5, 0.06, 0.05, s * 1.1, 0.02, 0, '#a6c8ff', { rx: 0.4, g: 'glow' }); } }, (o, t, ac) => { bob(0.2, 1.1 + i * 0.2)(o, t); o.rotation.y = i + t * 0.25; })); },
    dla(k, v, c) { k.cyl(1.9, 0.6, 0, 0.3, 0.4, '#4d4152', { seg: 8 }); each(1 + Math.floor(v / 2.5), i => { const x = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 1.5; k.part(x, 1.5, 0.4, p => { p.cyl(0.42, 1.7, 0, 0, 0, W, { seg: 8, top: 0.7 }); p.ring(0.36, 0.08, 0, 1.7, 0, c, { g: 'glow' }); p.cyl(0.1, 26, 0, 1.6, 0, c, { g: 'glow', seg: 5 }); }, (o, t, a) => { o.rotation.x = -0.5; o.rotation.z = -x * 0.05 + 0.1 * sin(t * 0.4 + i); o.children[1].scale.set(1, a > 0.05 ? 1 : 0.1, 1); }); k.box(0.7, 0.9, 0.7, x, 0.8, 0.4, D); }); },
    dmi(k, v, c) { k.cyl(1.6, 0.4, 0, 0.3, 0, '#4d4152', { seg: 8 }); k.cyl(0.25, 1.9, 0, 0.7, 0, M, { seg: 6 }); const R = 1.7 + v * 0.12; k.part(0, 2.9, 0, p => { p.cyl(R, 0.14, 0, 0, 0, '#ffffff', { seg: 6, rx: PI / 2 }); p.cyl(R * 0.92, 0.05, 0, 0, 0.13, '#ffe9b0', { seg: 6, rx: PI / 2, g: 'glow' }); p.ring(R, 0.1, 0, 0, 0.1, c, { rx: PI / 2 }); }, (o, t, a) => { o.rotation.x = -0.5 + 0.12 * sin(t * 0.7); o.rotation.y = 0.4 * sin(t * 0.4); }); each(Math.floor(v / 2), (i, a) => k.part(cos(a) * 2.3, 1.3, 1.3 + sin(a) * 0.5, p => p.cyl(0.55, 0.08, 0, 0, 0, '#ffe9b0', { seg: 6, rx: PI / 2 - 0.4, g: 'glow' }), bob(0.15, 1.5))); },
    dys(k, v, c) { k.cyl(2, 0.5, 0, 0.3, 0, '#4d4152', { seg: 8 }); k.cyl(0.2, 1.4, 0, 0.8, 0, M, { seg: 6 }); const y = 3.4, R = 1.2; k.part(0, y, 0, p => p.ball(R * 0.62, 0, 0, 0, '#ffd34d', { g: 'glow', det: 2 }), (o, t, a) => { o.scale.setScalar(1 + 0.06 * sin(t * 4) * a); }); each(3 + Math.floor(v / 2), i => k.part(0, y, 0, p => { p.ring(R + i * 0.16, 0.05, 0, 0, 0, c); each(7, (j, a) => p.box(0.36, 0.06, 0.36, cos(a) * (R + i * 0.16), 0, sin(a) * (R + i * 0.16), '#2f57a8', { ry: -a })); }, (o, t, a) => { o.rotation.set(i * 1.05, t * (0.3 + a * 0.8) * (i % 2 ? 1 : -1), i * 0.7); })); },
  };

  function drill(k, v, c, ice, laser) {
    const H = 3.2 + v * 0.35; k.cyl(1.9, 0.3, 0, 0.1, 0, '#5b6272', { seg: 10 }); k.cyl(0.8, 0.12, 0, 0.36, 0, '#1a2430'); each(4, (i, a0) => { const a = a0 + PI / 4; k.box(0.2, H, 0.2, cos(a) * 0.75, 0.3, sin(a) * 0.75, c, { rx: -sin(a) * 0.2, rz: cos(a) * 0.2 }); }); each(3, i => k.ring(1.05 - i * 0.18, 0.06, 0, 0.9 + i * H * 0.28, 0, W)); k.box(1, 0.35, 1, 0, H + 0.15, 0, W);
    k.part(0, 0.9, 0, p => { p.cyl(0.16, H - 0.6, 0, 0.2, 0, M, { seg: 6 }); p.cone(0.42, 0.9, 0, 0.35, 0, laser ? '#ff9d5c' : S, { rx: PI, seg: 6, g: laser ? 'glow' : undefined }); }, (o, t, a) => { o.rotation.y += a * 0.3; o.position.y = 0.9 + sin(t * 2.2) * 0.28 * a; });
    each(3 + v, (i, a) => k.box(0.4 + k.rnd() * 0.4, 0.35 + k.rnd() * 0.5, 0.4 + k.rnd() * 0.3, cos(a) * 2.35, 0.1, sin(a) * 2.35, ice, { ry: a * 3 })); k.box(1.1, 0.9, 0.9, -1.7, 0.1, 1.7, W); k.pane(0.6, 0.35, -1.7, 0.65, 2.16, 0, WARM); if (v >= 4) tank(k, 0.55, 1.5, 1.9, 0.1, -1.7, W, c);
  }
  function terra(k, v, c, ground, sea) {
    k.cyl(2.4, 0.4, 0, 0.1, 0, S, { seg: 12 }); each(4, (i, a) => { const x = cos(a + 0.78) * 1.9, z = sin(a + 0.78) * 1.9; k.cyl(0.42, 1.8 + v * 0.25, x, 0.4, z, W, { top: 0.6, seg: 8 }); k.part(x, 2.6 + v * 0.25, z, p => p.ball(0.42, 0, 0, 0, '#c9f5d2', { det: 0 }), (o, t, ac) => { const f = (t * 0.4 + i * 0.25) % 1; o.position.y = 2.3 + v * 0.25 + f * 2; o.scale.setScalar(ac > 0.05 ? (0.4 + f) * (1 - f * f) : 0.001); }); });
    k.cyl(0.5, 1.4, 0, 0.4, 0, M, { seg: 8 }); const R = 1.15 + v * 0.05, green = v / 7; k.part(0, 3, 0, p => { p.ball(R, 0, 0, 0, ground, { det: 2 }); let s = 3; const r = () => (s = s * 16807 % 2147483647) / 2147483647; each(16, i => { const u = r() * 2 - 1, a = r() * 6.28, q = Math.sqrt(1 - u * u); p.ball(R * 0.34, cos(a) * q * R * 0.8, u * R * 0.8, sin(a) * q * R * 0.8, r() < green ? c : r() < 0.5 ? sea : ground, { det: 1 }); }); }, (o, t, a) => { o.rotation.y = t * (0.2 + a * 0.5); bob(0.1, 1.2)(o, t); });
    k.part(0, 3, 0, p => p.ring(R * 1.35, 0.06, 0, 0, 0, '#9dffc0', { g: 'glow' }), (o, t, a) => { o.rotation.x = t * 0.7; o.scale.setScalar(1 + a * 0.06 * sin(t * 5)); });
  }

  // ---------- vaisseaux, dessinés par étapes (0 à 5) sur leur pas de tir
  function rocket(p, n) {
    if (n >= 1) each(3, (i, a) => { p.cone(0.36, 0.7, cos(a) * 0.45, 0.1, sin(a) * 0.45, '#4a5568', { seg: 8 }); p.box(0.14, 1.5, 0.95, cos(a) * 1.05, 0.2, sin(a) * 1.05, '#e0563a', { ry: -a + PI / 2 }); });
    if (n >= 2) { p.cyl(0.95, 2.6, 0, 0.7, 0, '#fbf6ec', { seg: 14 }); p.cyl(0.97, 0.3, 0, 1.3, 0, '#e0563a', { seg: 14 }); }
    if (n >= 3) { p.cyl(0.95, 1.4, 0, 3.3, 0, '#e8edf2', { seg: 14 }); each(4, (i, a) => p.ball(0.24, cos(a + 0.78) * 0.9, 4, sin(a + 0.78) * 0.9, CY, { g: 'glow' })); }
    if (n >= 4) { p.cyl(0.95, 0.8, 0, 4.7, 0, '#e0563a', { top: 0.72, seg: 14 }); p.cone(0.68, 1.3, 0, 5.5, 0, '#e0563a', { seg: 14 }); }
    if (n >= 5) { p.cyl(0.05, 0.7, 0, 6.6, 0, M, { seg: 5 }); p.ball(0.12, 0, 7.4, 0, GRN, { g: 'glow', det: 0 }); }
  }
  function tanker(p, n, s = 1) {
    if (n >= 1) { p.cyl(0.8 * s, 0.6 * s, 0, 0.3 * s, 0, '#4a5568', { seg: 10, top: 0.8 }); p.cyl(0.5 * s, 2.8 * s, 0, 0.8 * s, 0, '#e8eef4', { seg: 10 }); }
    if (n >= 2) p.ring(0.95 * s, 0.13 * s, 0, 1 * s, 0, '#c86bff', { g: 'glow' });
    if (n >= 3) { p.cone(0.75 * s, 1 * s, 0, 3.6 * s, 0, '#e0703a', { seg: 10 }); p.cyl(0.75 * s, 0.35 * s, 0, 3.3 * s, 0, '#e8eef4', { seg: 10 }); }
    if (n >= 4) each(4, (i, a) => { p.ball(0.62 * s, cos(a) * 1 * s, 2.1 * s, sin(a) * 1 * s, '#7fd0f0', { det: 1, sy: 1.25 }); p.ring(0.6 * s, 0.05 * s, cos(a) * 1 * s, 2.1 * s, sin(a) * 1 * s, W); });
    if (n >= 5) each(3, (i, a) => p.box(0.12 * s, 1.1 * s, 0.7 * s, cos(a + 0.5) * 1 * s, 0.1, sin(a + 0.5) * 1 * s, '#e0703a', { ry: -a - 0.5 + PI / 2 }));
  }
  function station(p, n) {
    if (n >= 1) { p.cyl(0.8, 2.6, 0, 1, 0, W, { seg: 10 }); p.cone(0.8, 0.7, 0, 3.6, 0, '#ffb02e', { seg: 10 }); }
    if (n >= 2) { p.ring(2.1, 0.32, 0, 2.3, 0, '#e8edf2'); each(4, (i, a) => p.box(1.6, 0.15, 0.15, cos(a) * 1.2, 2.23, sin(a) * 1.2, M, { ry: -a })); each(10, (i, a) => p.box(0.2, 0.2, 0.2, cos(a) * 2.4, 2.2, sin(a) * 2.4, '#ffcf7a', { g: 'glow' })); }
    if (n >= 3) p.ball(0.6, 0, 4.9, 0, '#ffe066', { g: 'glow' });
    if (n >= 4) for (const s of [-1, 1]) p.box(2.6, 0.06, 1.2, s * 2.9, 3.5, 0, '#1d3f86', { rx: 0.3 });
    if (n >= 5) each(4, (i, a) => p.cone(0.36, 0.9, cos(a) * 0.6, 0.1, sin(a) * 0.6, '#4a5568', { seg: 7 }));
  }
  window.BUILDINGS = B; window.SHIPS = { M: rocket, G: tanker, D: station }; window.PROPS = { tree, mast, tank };
})();
