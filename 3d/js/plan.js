// PROTOTYPE - NOT FOR PRODUCTION
// Le plan d'une île : quel business occupe quelles cases, où vivent les habitants, et le contour de la côte.
// Calcul pur, sans image : chaque business a son îlot de 2 × 2 cases, garde sa place pour toujours, et s'y étend sans gêner les autres.
(function (root) {
  'use strict';
  const PITCH = 13.8, HALF = 3.1, CELL = 6; // distance entre deux îlots, du centre d'un îlot à celui d'une case, côté d'une case
  const SLOTS = [[0, 0], [1, 0], [0, -1], [1, -1], [-1, 0], [-1, -1], [0, -2], [1, -2], [-1, -2], [2, 0], [2, -1], [2, -2], [0, -3], [1, -3]];
  const CELLS = [[-HALF, HALF], [HALF, HALF], [HALF, -HALF], [-HALF, -HALF]]; // ordre de conquête : devant, à côté, derrière, puis tout l'îlot
  /** Nombre de cases occupées à ce niveau ; steps = niveaux des 2e, 3e et 4e cases. */
  const cellsAt = (lv, steps) => (lv > 0 ? 1 + steps.filter(s => lv >= s).length : 1);
  // Quartiers : chaque palier d'un business amène des habitants, de plus en plus nombreux. Au niveau 400 il a donné toute sa part.
  const MARKS = [10, 25, 50, 100, 150, 200, 250, 300, 400], CROWD = [1, 2, 3, 4, 6, 8, 10, 13, 18], ALL = CROWD.reduce((a, b) => a + b, 0);
  /** Part de ses quartiers (0 à 1) qu'un business de ce niveau a fait construire. */
  const crowd = lv => MARKS.reduce((s, m, i) => s + (lv >= m ? CROWD[i] : 0), 0) / ALL;
  const PLAZA = [0, 1]; // îlot gardé libre devant la ville : le pas de tir
  const hash = (x, z) => { const n = Math.sin(x * 12.9898 + z * 78.233) * 43758.5453; return n - Math.floor(n); };

  /**
   * Plan complet d'une île.
   * @param {{id:string, slot:number, lv:number}[]} list business visibles @param {number[]} steps niveaux d'agrandissement @param {{margin?:number, wild?:number, lots?:number, lines?:number, paved?:number}} o marge de côte, irrégularité, lieux de vie apportés par les quartiers quand tout est au maximum, nombre de business du monde, lieux qu'il faut dans un îlot pour qu'il ait ses rues
   * @returns {{biz:object[], blocks:number[][], inner:object[], outer:object[], quarters:number[][], free:number[][], outline:number[][], box:object}}
   */
  function plan(list, steps, o = {}) {
    const top = Math.max(0, ...list.map(b => b.slot)), blocks = SLOTS.slice(0, top + 1).map(([c, r]) => [c * PITCH, r * PITCH]), used = new Set(), key = (x, z) => x.toFixed(1) + ',' + z.toFixed(1);
    const biz = list.map(b => { const [x, z] = blocks[b.slot], n = cellsAt(b.lv, steps), cells = CELLS.slice(0, n).map(([a, c]) => [x + a, z + c]); for (const c of cells) used.add(key(...c)); return { id: b.id, slot: b.slot, x, z, n, cells }; });
    const owned = list.filter(b => b.lv > 0).length, extra = biz.reduce((s, b) => s + b.n - 1, 0), spare = blocks.flatMap(([x, z]) => CELLS.map(([a, c]) => [x + a, z + c])).filter(c => !used.has(key(...c)));
    const lot = ([x, z]) => ({ x, z, h: hash(x, z) }), rank = (a, b) => a.h - b.h;
    // dans les îlots : les cases que les business n'ont pas encore prises
    const mid = spare.map(lot).sort(rank), nIn = Math.min(mid.length, 1 + Math.ceil(owned * 1.2)), inner = mid.slice(0, nIn), free = mid.slice(nIn).map(l => [l.x, l.z]);
    // autour : un lieu de vie de plus à chaque agrandissement, au plus près de la ville
    const nOut = 1 + Math.floor(owned / 2) + extra + Math.round(list.reduce((s, b) => s + crowd(b.lv), 0) * (o.lots || 0) / (o.lines || SLOTS.length)), reach = Math.ceil(Math.sqrt(nOut) / 2.6) + 3, cand = [], seen = new Set([...blocks, PLAZA.map(v => v * PITCH)].map(b => key(...b))), front = Math.max(...blocks.map(b => b[1]));
    for (let c = -1 - reach; c <= 2 + reach; c++) for (let r = -3 - reach; r <= reach; r++) { const bx = c * PITCH, bz = r * PITCH; if (seen.has(key(bx, bz))) continue; for (const [a, d] of CELLS) { const l = lot([bx + a, bz + d]), near = Math.min(...blocks.map(b => Math.hypot(b[0] - l.x, b[1] - l.z))); l.b = [bx, bz]; l.d = near + l.h * 3 + (l.z > front + PITCH / 2 ? 5 : 0); cand.push(l); } }
    const outer = cand.sort((a, b) => a.d - b.d).slice(0, nOut), full = new Map(); for (const l of outer) { const q = key(...l.b); if (!full.has(q)) full.set(q, []); full.get(q).push(l); }
    // un îlot assez rempli reçoit ses rues ; ses cases encore vides sont plantées d'arbres
    const quarters = []; for (const L of full.values()) if (L.length >= (o.paved || 3)) { const [x, z] = L[0].b; quarters.push([x, z]); for (const [a, c] of CELLS) if (!L.some(l => Math.abs(l.x - x - a) < 1 && Math.abs(l.z - z - c) < 1)) free.push([x + a, z + c]); }
    const rects = [...[...blocks, ...quarters].map(([x, z]) => [x, z, PITCH / 2 + 0.8]), ...outer.map(l => [l.x, l.z, CELL / 2 + 0.3])], box = { x0: Math.min(...rects.map(r => r[0] - r[2])), x1: Math.max(...rects.map(r => r[0] + r[2])), z0: Math.min(...rects.map(r => r[1] - r[2])), z1: Math.max(...rects.map(r => r[1] + r[2])) };
    return { biz, blocks, inner, outer, quarters, free, owned, extra, box, outline: outline(rects, blocks, o.margin === undefined ? 1.8 : o.margin, o.wild || 0) };
  }

  /** Côte arrondie qui contient tous les rectangles [x, z, demi-côté]. */
  function outline(rects, blocks, margin, wild) {
    const N = Math.min(360, Math.max(120, Math.round(Math.sqrt(rects.length) * 13))), cx = blocks.reduce((s, b) => s + b[0], 0) / blocks.length, cz = blocks.reduce((s, b) => s + b[1], 0) / blocks.length, r = [], order = rects.map(([x, z, h]) => [x, z, h, Math.hypot(x - cx, z - cz) + h * 1.42]).sort((a, b) => b[3] - a[3]); // du plus loin au plus près : on s'arrête dès que le reste ne peut plus dépasser
    for (let i = 0; i < N; i++) {
      const a = i / N * 2 * Math.PI, dx = Math.cos(a), dz = Math.sin(a); let far = 0;
      for (const [x, z, h, m] of order) { if (m <= far) break; let t0 = 0, t1 = Infinity; for (const [d, p] of [[dx, x - cx], [dz, z - cz]]) { if (Math.abs(d) < 1e-9) { if (Math.abs(p) > h) t1 = -1; continue; } const u = (p - h) / d, v = (p + h) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); } if (t1 >= t0) far = Math.max(far, t1); }
      r.push(far);
    }
    const at = i => r[(i + N) % N], big = r.map((_, i) => Math.max(at(i - 3), at(i - 2), at(i - 1), at(i), at(i + 1), at(i + 2), at(i + 3))), b = i => big[(i + N) % N];
    const pts = r.map((_, i) => { const a = i / N * 2 * Math.PI, q = (b(i - 3) + b(i - 2) + b(i - 1) + b(i) + b(i + 1) + b(i + 2) + b(i + 3)) / 7 + margin + wild * (0.5 + 0.5 * Math.sin(a * 5 + 1) * Math.cos(a * 3)); return [cx + Math.cos(a) * q, cz + Math.sin(a) * q]; });
    pts.c = [cx, cz]; return pts;
  }
  const area = p => Math.abs(p.reduce((s, a, i) => { const b = p[(i + 1) % p.length]; return s + a[0] * b[1] - b[0] * a[1]; }, 0)) / 2;
  const inside = (p, x, z) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > z) !== (p[j][1] > z) && x < (p[j][0] - p[i][0]) * (z - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };

  // ---------- heure du monde
  /** Heure du jeu (0 à 24) : une partie commence à 8 h ; un jour dure dayMinutes minutes réelles. */
  const hourAt = (ms, start, dayMinutes) => (((8 + (ms - start) / (dayMinutes * 60000) * 24) % 24) + 24) % 24;
  /** Mélange des ambiances à cette heure : [ambiance, ambiance suivante, 0..1]. */
  const KEYS = [[0, 'night'], [5, 'night'], [6.2, 'dusk'], [7.8, 'day'], [16.4, 'day'], [18, 'dusk'], [19.3, 'night'], [24, 'night']];
  function lightAt(h) { let i = 0; while (h >= KEYS[i + 1][0] && i < KEYS.length - 2) i++; const [a, m] = KEYS[i], [b, n] = KEYS[i + 1], t = Math.min(1, Math.max(0, (h - a) / (b - a))); return [m, n, t * t * (3 - 2 * t)]; }
  const pub = { PITCH, HALF, CELL, SLOTS, CELLS, PLAZA, MARKS, cellsAt, crowd, plan, area, inside, hourAt, lightAt }; if (typeof module !== 'undefined' && module.exports) module.exports = pub; else root.Plan = pub;
})(typeof window !== 'undefined' ? window : globalThis);
