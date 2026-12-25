// PROTOTYPE - NOT FOR PRODUCTION
// Les trajets de l'archipel : circuit des trains, routes des ponts, vols, tour en mer. Calcul pur, sans image.
// Repère : x vers la droite, z vers l'avant ; un angle de 0 regarde vers +x.
(function (root) {
  'use strict';
  const Plan = typeof module !== 'undefined' && module.exports ? require('./plan.js') : root.Plan, P = Plan.PITCH;

  /** Chemin fermé dans l'espace, parcouru à la distance s. pts : [x, z, y?]. */
  class Path {
    constructor(pts) { this.p = pts; this.c = [0]; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; this.c.push(this.c[i] + Math.hypot(b[0] - a[0], b[1] - a[1], (b[2] || 0) - (a[2] || 0))); } this.L = this.c[pts.length]; }
    /** Position et direction à la distance s, écrites dans o : x, y, z, ry, pitch. */
    at(s, o) {
      s = ((s % this.L) + this.L) % this.L; let a = 0, b = this.c.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (this.c[m] <= s) a = m; else b = m; }
      const p = this.p[a], q = this.p[(a + 1) % this.p.length], d = this.c[a + 1] - this.c[a] || 1, t = (s - this.c[a]) / d, dx = q[0] - p[0], dz = q[1] - p[1], dy = (q[2] || 0) - (p[2] || 0);
      o.x = p[0] + dx * t; o.z = p[1] + dz * t; o.y = (p[2] || 0) + dy * t; o.ry = Math.atan2(-dz, dx); o.pitch = Math.atan2(dy, Math.hypot(dx, dz)); return o;
    }
    /** Distance du point du chemin le plus proche de (x, z). */
    near(x, z) { let best = 1e9, s = 0; for (let i = 0; i < this.p.length; i++) { const a = this.p[i], b = this.p[(i + 1) % this.p.length], dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / l2)), d = Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z); if (d < best - 1e-9) { best = d; s = this.c[i] + t * (this.c[i + 1] - this.c[i]); } } return s; }
  }
  /** Arrondit les angles d'un chemin fermé fait de lignes droites. */
  function round(pts, r) {
    const out = [], n = pts.length; for (let i = 0; i < n; i++) { const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], u = Math.hypot(a[0] - b[0], a[1] - b[1]), v = Math.hypot(c[0] - b[0], c[1] - b[1]), q = Math.min(r, u / 2.05, v / 2.05), A = [b[0] + (a[0] - b[0]) / u * q, b[1] + (a[1] - b[1]) / u * q], C = [b[0] + (c[0] - b[0]) / v * q, b[1] + (c[1] - b[1]) / v * q]; for (let k = 0; k <= 5; k++) { const t = k / 5; out.push([0, 1].map(j => (1 - t) * (1 - t) * A[j] + 2 * t * (1 - t) * b[j] + t * t * C[j])); } } return out;
  }
  /** Horaire d'une ligne avec arrêts : renvoie {T durée du tour, at(t) distance, stop(t) arrêt en cours ou -1}. */
  function timetable(L, stops, v, dwell) {
    const S = stops.slice().sort((a, b) => a - b), n = S.length; if (!n) return { T: L / v, at: t => t * v, stop: () => -1 };
    const seg = S.map((s, i) => (i ? s - S[i - 1] : s - S[n - 1] + L)), T = L / v + n * dwell, find = t => { t = ((t % T) + T) % T; for (let i = 0; i < n; i++) { const d = seg[i] / v; if (t < d) return [i, t / d]; t -= d; if (t < dwell) return [i, 1]; t -= dwell; } return [n - 1, 1]; };
    return { T, at: t => { const [i, u] = find(t), e = u - Math.sin(u * 2 * Math.PI) / (2 * Math.PI) * 0.85; return S[i] - seg[i] * (1 - e); }, stop: t => { const [i, u] = find(t); return u === 1 ? i : -1; } };
  }

  const box = s => ({ l: s.x - 2.5 * P, r: s.x + 2.5 * P, t: s.z - 2.5 * P, b: s.z + 1.5 * P }), inIsle = (p, x, z, m = 0.1) => p.isles.some(s => Math.abs(x - s.x) < 2.5 * P + m && Math.abs(z - s.z) < 2.5 * P + m);
  /**
   * Circuit des trains : une boucle par île, réunies en un seul tour par les viaducs qui suivent les liens entre îles.
   * @returns {{segs:{x:number,z:number,v:boolean,sea:boolean}[], corners:number[][], stops:number[][]}} null s'il n'y a qu'une île
   */
  function rails(p) {
    if (p.isles.length < 2) return null; const E = new Map(), k = (x, z) => Math.round(x / P * 2) + ',' + Math.round(z / P * 2);
    const edge = (a, b) => { const A = k(...a), B = k(...b); if (E.get(B + '>' + A)) E.delete(B + '>' + A); else E.set(A + '>' + B, { a, b, A, B }); };
    const loop = (l, t, r, b) => { const C = [[l, t], [r, t], [r, b], [l, b]]; C.forEach((c, i) => { const d = C[(i + 1) % 4], n = Math.round(Math.hypot(d[0] - c[0], d[1] - c[1]) / P), at = q => [c[0] + (d[0] - c[0]) * q / n, c[1] + (d[1] - c[1]) * q / n]; for (let q = 0; q < n; q++) edge(at(q), at(q + 1)); }); };
    for (const s of p.isles) { const b = box(s); loop(b.l, b.t, b.r, b.b); }
    for (const s of p.isles) if (s.parent >= 0) { const q = p.isles[s.parent], A = box(s), B = box(q); if (Math.abs(s.z - q.z) > 1) { const [N, S] = s.z < q.z ? [A, B] : [B, A]; loop(N.r - P, N.b, N.r, S.t); } else { const [W, D] = s.x < q.x ? [A, B] : [B, A]; loop(W.r, W.b - P, D.l, W.b); } }
    const from = new Map([...E.values()].map(e => [e.A, e])), first = E.values().next().value, corners = [], segs = []; let e = first, n = 0; do { const f = from.get(e.B); segs.push({ x: (e.a[0] + e.b[0]) / 2, z: (e.a[1] + e.b[1]) / 2, v: Math.abs(e.a[0] - e.b[0]) < 1, sea: !inIsle(p, (e.a[0] + e.b[0]) / 2, (e.a[1] + e.b[1]) / 2) }); if (Math.abs((e.b[0] - e.a[0]) * (f.b[1] - f.a[1]) - (e.b[1] - e.a[1]) * (f.b[0] - f.a[0])) > 1) corners.push(e.b); e = f; n++; } while (e !== first && n < 5000);
    const stops = p.isles.flatMap(s => { const g = s.marks.find(m => m.kind === 'gare'); return [[g.x, s.z + 1.5 * P], [s.x, s.z - 2.5 * P]]; });
    return { segs, corners, stops, whole: n === E.size };
  }
  /** Décale un chemin à angles droits vers sa droite, pour que les deux sens d'une rue ne se touchent pas. */
  function lane(pts, d) { const n = pts.length; return pts.map((b, i) => { const a = pts[(i + n - 1) % n], c = pts[(i + 1) % n], N = (p, q) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; }, u = N(a, b), v = N(b, c), same = Math.abs(u[0] - v[0]) + Math.abs(u[1] - v[1]) < 0.01; return [b[0] + (same ? u[0] : u[0] + v[0]) * d, b[1] + (same ? u[1] : u[1] + v[1]) * d]; }); }
  /** Un pont par lien, et la tournée des voitures qui l'empruntent : {x, z, v, road}. */
  function bridges(p) {
    return p.links.map(l => {
      const A = p.isles[l.a], B = p.isles[l.b];
      if (l.v) { const [N, S] = A.z < B.z ? [A, B] : [B, A], X = N.x + P / 2, n = N.z + 2.5 * P, s = S.z - 2.5 * P; return { x: X, z: (n + s) / 2, v: true, road: [[X, s + P], [X - P, s + P], [X - P, s], [X, s], [X, n - P], [X + P, n - P], [X + P, n], [X, n]] }; }
      const [W, D] = A.x < B.x ? [A, B] : [B, A], Z = W.z - P / 2, w = W.x + 2.5 * P, d = D.x - 2.5 * P; return { x: (w + d) / 2, z: Z, v: false, road: [[d, Z], [d, Z + 2 * P], [d + P, Z + 2 * P], [d + P, Z + P], [d, Z + P], [d, Z], [w - P, Z], [w - P, Z + P], [w, Z + P], [w, Z]] };
    });
  }
  /** Tournée des avions : chaque piste, l'une après l'autre ; null sans aéroport. Points [x, z, y] ; stops : milieu des pistes. */
  function flights(p) {
    const A = p.isles.flatMap(s => s.marks.filter(m => m.kind === 'aero').map(m => [m.x - 2.9, m.z])); if (!A.length) return null; const pts = [];
    for (const [x, z] of A) pts.push([x, z - 74, 21], [x, z - 42, 9], [x, z - 17, 0.35], [x, z, 0.3], [x, z + 14, 0.35], [x, z + 32, 7], [x, z + 62, 22]);
    return { pts, stops: A };
  }
  /** Tour de l'archipel à la distance m des côtes. */
  function coast(p, m) { const b = p.box; return round([[b.x0 - m, b.z0 - m], [b.x1 + m, b.z0 - m], [b.x1 + m, b.z1 + m], [b.x0 - m, b.z1 + m]], 24); }
  const pub = { Path, round, timetable, rails, lane, bridges, flights, coast, inIsle }; if (typeof module !== 'undefined' && module.exports) module.exports = pub; else root.Trajets = pub;
})(typeof window !== 'undefined' ? window : globalThis);
