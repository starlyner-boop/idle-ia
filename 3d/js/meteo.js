// PROTOTYPE - NOT FOR PRODUCTION
// La météo : pluie, orage et neige sur la Terre, tempêtes de sable sur Mars, neige et aurores sur Ganymède. Rien dans l'espace.
// Le temps qu'il fait dépend de l'heure réelle, par créneaux : il est donc le même pour tous et ne change pas la partie.
(function () {
  'use strict';
  const PI = Math.PI, hash = (a, b) => { const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); };
  const LIST = { E: [['clair', 6], ['pluie', 2], ['orage', 1], ['neige', 1]], M: [['clair', 7], ['sable', 3]], G: [['clair', 3], ['neige', 4], ['aurore', 5]], D: [['clair', 1]] }, NAMES = { pluie: 'Pluie', orage: 'Orage', neige: 'Neige', sable: 'Tempête de sable', aurore: 'Aurore' }, DARK = { pluie: 0.35, orage: 0.6, neige: 0.2, sable: 0.3 };
  /** Temps du monde w à la seconde sec : {kind, f force de 0 à 1}. slot : durée d'un créneau en secondes. */
  function weatherAt(w, sec, slot) { const n = Math.floor(sec / slot), t = sec - n * slot, L = LIST[w]; let r = hash(n % 9973, w.charCodeAt(0)) * L.reduce((s, x) => s + x[1], 0); const kind = L.find(x => (r -= x[1]) <= 0) || L[0]; return { kind: kind[0], f: kind[0] === 'clair' ? 0 : Math.min(1, t / 12, (slot - t) / 12) }; }

  /** @param {{scene:object, sky:object, still:boolean, slot:()=>number}} io still : l'appareil demande moins d'animations */
  function createMeteo(io) {
    let now = 'clair', f = 0, flash = 0, next = 6, forced = null; const G = new THREE.Group(); G.visible = false; io.scene.add(G); let drops = null, aurora = null;
    const S = 60, H = 44, kinds = {
      pluie: { n: 900, col: '#cfe6f5', a: 0.5, len: [0.12, 1.5], v: 46, dx: 0.1 }, orage: { n: 1300, col: '#bcd6ee', a: 0.6, len: [0.3, 1.8], v: 56, dx: 0.22 }, neige: { n: 1100, col: '#ffffff', a: 0.95, dots: 3.2, v: 4.2, dx: 0.25 }, sable: { n: 1000, col: '#ffd0a0', a: 0.55, len: [2.4, 0.12], v: 0.6, dx: 34 },
    };
    function build(kind) {
      if (drops) { G.remove(drops); drops.geometry.dispose(); drops.material.dispose(); drops = null; } const K = kinds[kind]; if (!K) return; const p = [], R = Math.random;
      for (let i = 0; i < K.n; i++) { const x = (R() - 0.5) * 2 * S, y = R() * H, z = (R() - 0.5) * 2 * S; for (const [a, b] of [[0, 0], [2 * S, 0], [0, H], [2 * S, H]]) { if (b && kind === 'sable') continue; if (a && kind !== 'sable') continue; p.push(x - a, y + b, z); if (!K.dots) p.push(x - a + K.len[0], y + b + K.len[1], z); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); drops = K.dots ? new THREE.Points(g, new THREE.PointsMaterial({ color: K.col, size: K.dots, sizeAttenuation: false, transparent: true, depthWrite: false })) : new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: K.col, transparent: true, depthWrite: false })); drops.frustumCulled = false; drops.renderOrder = 4; G.add(drops);
    }
    function lights() { // rideaux de lumière, loin derrière la base
      aurora = new THREE.Group(); const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { t: { value: 0 }, f: { value: 0 } }, vertexShader: 'uniform float t;varying vec2 u;void main(){u=uv;vec3 p=position;p.z+=sin(p.x*.07+t*.35)*7.+sin(p.x*.17-t*.22)*3.;p.y+=sin(p.x*.05+t*.2)*3.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}', fragmentShader: 'uniform float t,f;varying vec2 u;void main(){float b=pow(1.-u.y,1.6)*smoothstep(0.,.1,u.y),s=.55+.45*sin(u.x*70.+sin(u.x*19.+t*.5)*3.+t*.6),e=smoothstep(0.,.16,u.x)*smoothstep(1.,.84,u.x);vec3 c=mix(vec3(.25,1.,.65),vec3(.62,.35,1.),smoothstep(.1,.85,u.y));gl_FragColor=vec4(c*b*(.35+.65*s)*e*f*.75,1.);}' });
      for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.PlaneGeometry(130, 26, 90, 1), mat); m.position.set((i - 1) * 16, -4 + i * 7, -74 - i * 7); m.rotation.y = (i - 1) * 0.16; aurora.add(m); } aurora.userData.mat = mat; io.sky.add(aurora);
    }
    /** Avance d'une image. c : {w monde, sec secondes, view caméra, dist recul, calmSky : vrai si le ciel vient d'être refait}. Renvoie l'assombrissement (0 à 1) et l'éclair. */
    function step(dt, time, c) {
      const q = forced ? { kind: forced, f: 1 } : weatherAt(c.w, c.sec, io.slot()); if (c.snow && (q.kind === 'pluie' || q.kind === 'orage')) q.kind = 'neige'; // l'hiver, il neige au lieu de pleuvoir
      if (q.kind !== now) { now = q.kind; build(now); }
      f += (q.f - f) * Math.min(1, dt * 2); const K = kinds[now]; G.visible = !!K && f > 0.02;
      if (aurora && (now !== 'aurore' || aurora.parent !== io.sky)) { for (const m of aurora.children) m.geometry.dispose(); if (aurora.parent) aurora.parent.remove(aurora); aurora = null; } if (now === 'aurore') { if (!aurora) lights(); const u = aurora.userData.mat.uniforms; u.t.value = io.still ? 0 : time; u.f.value = f; }
      if (G.visible) { const s = Math.max(0.5, Math.min(4, c.dist / 70)); G.position.set(c.view.tx, -3, c.view.tz); G.scale.setScalar(s); drops.material.opacity = K.a * f; if (!io.still) { if (now === 'sable') drops.position.set((time * K.dx / s) % (2 * S), Math.sin(time) * 0.6, 0); else drops.position.set(Math.sin(time * 0.5) * (now === 'neige' ? 2 : 0), -((time * K.v / s) % H), 0); } }
      flash = Math.max(0, flash - dt * 3.2); if (now === 'orage' && !io.still && f > 0.8 && (next -= dt) < 0) { next = 7 + Math.random() * 9; flash = 1; if (io.thunder) io.thunder(); } // jamais plus d'un éclair toutes les 7 secondes
      return { dark: (DARK[now] || 0) * f, flash };
    }
    return { step, get kind() { return now; }, get name() { return f > 0.3 ? NAMES[now] || '' : ''; }, force(k) { forced = k || null; } };
  }
  const pub = { createMeteo, weatherAt, NAMES, LIST }; if (typeof module !== 'undefined' && module.exports) module.exports = pub; else window.Meteo = pub;
})();
