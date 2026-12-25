// PROTOTYPE - NOT FOR PRODUCTION
// Les robots compagnons qui trottent en ville, et les styles de couleur de la ville. Image seulement.
(function () {
  'use strict';
  const { dispose } = K3, C = new THREE.Color(), H = {};
  /** Styles : chacun transforme les couleurs au moment de dessiner. */
  const STYLE = {
    '': null,
    pastel: c => { c.getHSL(H); c.setHSL(H.h, H.s * 0.62, 0.42 + H.l * 0.55); },
    bois: c => { c.getHSL(H); c.setHSL(0.075 + (H.h - 0.075) * 0.12, 0.28 + H.s * 0.22, H.l * 0.92); },
    neon: c => { c.getHSL(H); const l = H.l; if (H.s < 0.25) c.setHSL(0.7, 0.42, l * 0.42); else c.setHSL((H.h * 0.55 + 0.5) % 1, 1, 0.24 + l * 0.42); },
    glace: c => { c.getHSL(H); c.setHSL(0.54 + (H.h - 0.54) * 0.16, 0.3 + H.s * 0.25, 0.3 + H.l * 0.66); },
    or: c => { c.getHSL(H); c.setHSL(0.115 + (H.h - 0.115) * 0.08, 0.55 + H.s * 0.25, 0.1 + H.l * 0.72); },
  };
  /** Dessine un robot : col sa couleur, f sa forme (0 rond, 1 carré, 2 haut), h son chapeau. */
  function robot(k, b) {
    const [f, h] = b.f, w = f === 1 ? 0.95 : 0.8; if (f === 0) k.ball(0.55, 0, 0.72, 0, b.col, { sy: 0.95 }); else k.box(w, f === 2 ? 1.15 : 0.85, 0.7, 0, 0.3, 0, b.col); const y = f === 2 ? 1.5 : 1.2; k.box(0.86, 0.6, 0.66, 0, y, 0, '#f4f6fa'); k.box(0.7, 0.4, 0.05, 0, y + 0.1, 0.34, '#1c2440', { flat: true }); for (const s of [-1, 1]) { k.ball(0.075, s * 0.17, y + 0.31, 0.38, '#7ff0ff', { g: 'glow', det: 0 }); k.cyl(0.14, 0.24, s * 0.24, 0, 0, '#3a4260', { seg: 6 }); k.box(0.14, 0.5, 0.16, s * (w / 2 + 0.1), 0.5, 0, '#c9d2e2', { rz: s * 0.2 }); }
    const t = y + 0.6; if (h === 0) { k.cyl(0.03, 0.34, 0, t, 0, '#8a94a8', { seg: 4 }); k.ball(0.1, 0, t + 0.4, 0, '#ff5a4a', { g: 'glow', det: 0 }); } else if (h === 1) { k.cyl(0.48, 0.06, 0, t, 0, '#2a2f45', { seg: 10 }); k.cyl(0.3, 0.42, 0, t, 0, '#2a2f45', { seg: 10 }); } else if (h === 2) { k.cyl(0.36, 0.2, 0, t, 0, '#ffffff', { seg: 8 }); k.ball(0.4, 0, t + 0.36, 0, '#ffffff', { sy: 0.7 }); } else if (h === 3) k.cone(0.36, 0.7, 0, t, 0, '#e8573f', { seg: 8 }); else if (h === 4) { for (const s of [-1, 1]) k.cone(0.15, 0.32, s * 0.26, t, 0, b.col, { seg: 4 }); } else { k.ring(0.32, 0.07, 0, t + 0.2, 0, '#ffd84a', { g: 'glow' }); }
  }
  /** @param {{root:object, walker:(j:number)=>object|null, bots:()=>object[]}} io */
  window.createParade = function (io) {
    let list = [], key = '';
    function step(dt, t) {
      const B = io.bots(), q = B.map(b => b.id).join(); if (q !== key || list.some(o => !o.g.parent)) { for (const o of list) dispose(o.g); key = q; list = B.map((b, i) => { const k = new Kit(i + 3); robot(k, b); const g = k.mesh(); g.scale.setScalar(1.15); io.root.add(g); return { g, i, x: null }; }); }
      for (const o of list) { const p = io.walker(o.i * 5 + 2); o.g.visible = !!p; if (!p) continue; if (o.x === null || Math.hypot(p.x - o.x, p.z - o.z) > 9) { o.x = p.x; o.z = p.z; o.a = 0; } const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz); if (d > 1.3) { const v = Math.min(1, (d - 1.3) * 2.5 * dt); o.x += dx * v; o.z += dz * v; o.a = Math.atan2(dx, dz); } o.g.position.set(o.x, Math.abs(Math.sin(t * 7 + o.i)) * 0.14, o.z); o.g.rotation.y = o.a; o.g.rotation.z = Math.sin(t * 7 + o.i) * 0.07; }
    }
    return { step, clear() { key = '?'; }, at: i => list[i] && list[i].g.visible && [list[i].x, 1.4, list[i].z] };
  };
  window.Parade = { STYLE, robot };
})();
