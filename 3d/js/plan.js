// PROTOTYPE - NOT FOR PRODUCTION
// Le plan des îles : quel business occupe quelles cases, où vivent les habitants, et le contour de la côte.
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

  // ---------- archipel : des îles de 5 × 5 quartiers, posées sur une grille ; la première entoure les business
  const SIDE = 2, STEP = 7, ISLES = [[0, 0], [0, -1], [-1, 0], [1, 0], [1, -1], [-1, -1], [0, -2], [1, -2], [-1, -2], [0, -3], [1, -3], [-1, -3], [2, -1], [-2, -1], [2, -2], [-2, -2]];
  const centre = i => [ISLES[i][0] * STEP * PITCH, (ISLES[i][1] * STEP - 1) * PITCH];
  /** Nom d'une rue : son milieu, en demi-quartiers, et son sens (v = 1 : le long de z). */
  const edge = (x, z, v) => Math.round(x / PITCH * 2) + '_' + Math.round(z / PITCH * 2) + '_' + (v ? 1 : 0);
  const MON = [[1, 1], [-1, 1], [-2, 1], [-2, 0]]; // îlots des monuments, de part et d'autre du pas de tir
  /** Emplacements des monuments déjà gagnés (16 au plus). */
  const monumentCells = n => MON.flatMap(([c, r]) => CELLS.map(([a, d]) => [c * PITCH + a, r * PITCH + d])).slice(0, n);

  /**
   * Plan complet d'un monde.
   * @param {{id:string, slot:number, lv:number}[]} list business visibles @param {number[]} steps niveaux d'agrandissement
   * @param {{margin?:number, wild?:number, lots?:number, lines?:number, paved?:number, monuments?:number, sites?:(isle:number, count:number)=>object[]}} o marge de côte, irrégularité, lieux de vie apportés par les quartiers quand tout est au maximum, nombre de business du monde, lieux qu'il faut dans un îlot pour qu'il ait ses rues, monuments gagnés, grands lieux de chaque île
   * @returns {object} biz, blocks, inner, outer (chacun avec son île l.i), quarters, free, outline (île du centre), isles [{i, x, z, outline, marks, parent}], links [{a, b, x, z, v}], loops (îlots dont on peut faire le tour), cut (rues supprimées), box
   */
  function plan(list, steps, o = {}) {
    const top = Math.max(0, ...list.map(b => b.slot)), blocks = SLOTS.slice(0, top + 1).map(([c, r]) => [c * PITCH, r * PITCH]), used = new Set(), key = (x, z) => x.toFixed(1) + ',' + z.toFixed(1), bkey = (c, r) => c + '_' + r, sitesOf = o.sites || (() => []), margin = o.margin === undefined ? 1.8 : o.margin;
    const biz = list.map(b => { const [x, z] = blocks[b.slot], n = cellsAt(b.lv, steps), cells = CELLS.slice(0, n).map(([a, c]) => [x + a, z + c]); for (const c of cells) used.add(key(...c)); return { id: b.id, slot: b.slot, x, z, n, cells }; });
    const owned = list.filter(b => b.lv > 0).length, extra = biz.reduce((s, b) => s + b.n - 1, 0), spare = blocks.flatMap(([x, z]) => CELLS.map(([a, c]) => [x + a, z + c])).filter(c => !used.has(key(...c)));
    const lot = ([x, z]) => ({ x, z, h: hash(x, z) }), rank = (a, b) => a.h - b.h;
    // dans les îlots : les cases que les business n'ont pas encore prises
    const mid = spare.map(lot).sort(rank), nIn = Math.min(mid.length, 1 + Math.ceil(owned * 1.2)), inner = mid.slice(0, nIn), free = mid.slice(nIn).map(l => [l.x, l.z]);
    // combien de lieux de vie, et donc combien d'îles : une île pleine en fait sortir une autre
    const nOut = 1 + Math.floor(owned / 2) + extra + Math.round(list.reduce((s, b) => s + crowd(b.lv), 0) * (o.lots || 0) / (o.lines || SLOTS.length)), mons = monumentCells(o.monuments || 0), monB = new Set(mons.map(c => key(...c)));
    const area1 = m => m.w * m.h, room = (i, n) => 4 * (25 - (i ? 0 : blocks.length + 1) - sitesOf(i, n).reduce((s, m) => s + area1(m), 0)) - (i ? 0 : mons.length), total = n => { let s = 0; for (let i = 0; i < n; i++) s += room(i, n); return s; };
    let count = 1; while (count < ISLES.length && nOut > total(count)) count++;
    const isles = [], outer = [], quarters = [], cut = new Set(), front = Math.max(...blocks.map(b => b[1])); let left = nOut;
    for (let i = 0; i < count; i++) {
      const [cx, cz] = centre(i), home = new Set([...(i ? [] : [...SLOTS.slice(0, top + 1), PLAZA].map(b => bkey(b[0], b[1] + 1)))]), marks = sitesOf(i, count).map(m => ({ ...m, x: cx + (m.i + (m.w - 1) / 2) * PITCH, z: cz + (m.j + (m.h - 1) / 2) * PITCH, id: i + m.kind + m.i + m.j }));
      for (const m of marks) for (let a = m.i; a < m.i + m.w; a++) for (let b = m.j; b < m.j + m.h; b++) { home.add(bkey(a, b)); if (a > m.i) cut.add(edge(cx + (a - 0.5) * PITCH, cz + b * PITCH, 1)); if (b > m.j) cut.add(edge(cx + a * PITCH, cz + (b - 0.5) * PITCH, 0)); }
      const [px, pz] = i ? [cx * 0.98, cz + 20] : [0, 0], cand = [], open = []; // les quartiers d'une nouvelle île poussent depuis son entrée
      for (let a = -SIDE; a <= SIDE; a++) for (let b = -SIDE; b <= SIDE; b++) { if (home.has(bkey(a, b))) continue; const bx = cx + a * PITCH, bz = cz + b * PITCH; open.push([bx, bz]); for (const [u, w] of CELLS) { const l = lot([bx + u, bz + w]); if (!i && monB.has(key(l.x, l.z))) continue; const near = i ? Math.hypot(l.x - px, l.z - pz) : Math.min(...blocks.map(q => Math.hypot(q[0] - l.x, q[1] - l.z))); l.i = i; l.b = [bx, bz]; l.d = near + l.h * (i ? 9 : 3) + (!i && l.z > front + PITCH / 2 ? 5 : 0); cand.push(l); } }
      cand.sort((a, b) => a.d - b.d); const mine = cand.slice(0, left); left -= mine.length; outer.push(...mine);
      const whole = count > 1, full = new Map(); for (const l of [...mine, ...(i ? [] : mons.map(([x, z]) => ({ x, z, b: [Math.round(x / PITCH) * PITCH, Math.round(z / PITCH) * PITCH] })))]) { const q = key(...l.b); if (!full.has(q)) full.set(q, []); full.get(q).push(l); }
      // un îlot assez rempli reçoit ses rues ; ses cases encore vides sont plantées d'arbres
      const paved = open.filter(b => whole || (full.get(key(...b)) || []).length >= (o.paved || 3)); quarters.push(...paved); for (const [x, z] of paved) { const L = full.get(key(x, z)) || []; for (const [a, c] of CELLS) if (!L.some(l => Math.abs(l.x - x - a) < 1 && Math.abs(l.z - z - c) < 1)) free.push([x + a, z + c]); }
      const rects = whole ? Array.from({ length: 25 }, (_, q) => [cx + (q % 5 - 2) * PITCH, cz + (Math.floor(q / 5) - 2) * PITCH, PITCH / 2 + 0.8]) : [...[...blocks, ...paved].map(([x, z]) => [x, z, PITCH / 2 + 0.8]), ...[...mine, ...mons.map(([x, z]) => ({ x, z }))].map(l => [l.x, l.z, CELL / 2 + 0.3])];
      const parent = i ? ISLES.findIndex((p, j) => j < i && Math.abs(p[0] - ISLES[i][0]) + Math.abs(p[1] - ISLES[i][1]) === 1) : -1; isles.push({ i, x: cx, z: cz, marks, parent, rects, outline: outline(rects, whole ? [[cx, cz]] : blocks, margin, o.wild || 0) });
    }
    const links = []; for (let a = 0; a < count; a++) for (let b = a + 1; b < count; b++) { const dx = ISLES[b][0] - ISLES[a][0], dz = ISLES[b][1] - ISLES[a][1]; if (Math.abs(dx) + Math.abs(dz) === 1) links.push({ a, b, dx, dz, x: (isles[a].x + isles[b].x) / 2, z: (isles[a].z + isles[b].z) / 2, v: dz !== 0 }); }
    const loops = [...blocks, ...quarters].filter(([x, z]) => [[-1, 0, 1], [1, 0, 1], [0, -1, 0], [0, 1, 0]].every(([a, b, v]) => !cut.has(edge(x + a * PITCH / 2, z + b * PITCH / 2, v))));
    const R = isles.flatMap(s => s.rects), box = { x0: Math.min(...R.map(r => r[0] - r[2])), x1: Math.max(...R.map(r => r[0] + r[2])), z0: Math.min(...R.map(r => r[1] - r[2])), z1: Math.max(...R.map(r => r[1] + r[2])) };
    return { biz, blocks, inner, outer, quarters, free, owned, extra, box, isles, links, loops, cut, monuments: mons, outline: isles[0].outline };
  }
  /** Surface totale des îles. */
  const land = p => p.isles.reduce((s, q) => s + area(q.outline), 0);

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
  const pub = { PITCH, HALF, CELL, SLOTS, CELLS, PLAZA, MARKS, SIDE, ISLES, cellsAt, crowd, plan, area, land, edge, centre, monumentCells, inside, hourAt, lightAt }; if (typeof module !== 'undefined' && module.exports) module.exports = pub; else root.Plan = pub;
})(typeof window !== 'undefined' ? window : globalThis);
