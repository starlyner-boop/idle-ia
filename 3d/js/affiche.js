// PROTOTYPE - NOT FOR PRODUCTION
// Images à partager : une carte 1080 × 1350 avec la photo de la ville, un titre et trois chiffres. Aucune donnée personnelle, sauf le nom d'entreprise choisi par le joueur.
(function () {
  'use strict';
  const F = 'system-ui,-apple-system,"Segoe UI",Roboto,sans-serif';
  /** Emblèmes d'entreprise, dessinés dans un carré de 24. */
  const LOGOS = ['M12 2 22 12 12 22 2 12Z', 'M12 2 21 7V17L12 22 3 17V7Z', 'M12 2a10 10 0 1 0 0 20 7 7 0 0 1 0-20Z', 'M13 2 4 14h7l-1 8 9-12h-7Z', 'M3 21V9l9-7 9 7v12h-6v-7H9v7Z', 'M12 21C5 16 2 12 2 8a5 5 0 0 1 10-2 5 5 0 0 1 10 2c0 4-3 8-10 13Z', 'M12 2l3 7 7 .6-5.4 4.6L18.300 21 12 17.200 5.700 21l1.700-6.800L2 9.600 9 9Z', 'M2 6h9v5H2Zm11 0h9v5h-9ZM2 13h5v5H2Zm7 0h13v5H9Z', 'M12 2v6l5-3-2 6h7l-6 3 5 5-7-1-2 6-2-6-7 1 5-5-6-3h7L7 5l5 3Z', 'M4 4h7v7H4Zm9 9h7v7h-7ZM13 4h7v7h-7ZM4 13h7v7H4Z', 'M12 3c5 0 9 4 9 9h-5a4 4 0 0 0-8 0H3c0-5 4-9 9-9Zm-4 12h8v6H8Z', 'M2 12c3-7 17-7 20 0-3 7-17 7-20 0Zm10-4a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z'];
  function fit(x, t, w, size, weight) { let s = size; do x.font = `${weight} ${s}px ${F}`; while (x.measureText(t).width > w && (s -= 3) > 20); return s; }
  function lines(x, t, w, max) { const out = []; let l = ''; for (const m of t.split(' ')) { if (l && x.measureText(l + ' ' + m).width > w) { out.push(l); l = m; } else l = l ? l + ' ' + m : m; } out.push(l); if (out.length > max) { out.length = max; out[max - 1] += '…'; } return out; }
  /**
   * @param {{photo:Blob|null, photo2?:Blob, tags?:string[], pic?:string, title:string, sub:string, stats:string[][], name:string, logo:number, col:string, link:string}} c
   * @returns {Promise<Blob>}
   */
  async function card(c) {
    const W = 1080, H = 1350, el = document.createElement('canvas'); el.width = W; el.height = H; const x = el.getContext('2d'), PH = 830; x.fillStyle = '#10142b'; x.fillRect(0, 0, W, H);
    if (c.photo) { const b = await createImageBitmap(c.photo), half = c.photo2 ? W / 2 : W, k = Math.max(half / b.width, PH / b.height), w = b.width * k, h = b.height * k; x.drawImage(b, (half - w) / 2, (PH - h) / 2, w, h); x.fillStyle = '#10142b'; x.fillRect(0, PH, W, H - PH); }
    if (c.photo2) { const b = await createImageBitmap(c.photo2), k = Math.max(W / 2 / b.width, PH / b.height), w = W / 2 / k, h = PH / k; x.drawImage(b, (b.width - w) / 2, (b.height - h) / 2, w, h, W / 2, 0, W / 2, PH); x.fillStyle = '#fff'; x.fillRect(W / 2 - 5, 0, 10, PH); x.font = `700 38px ${F}`; (c.tags || []).forEach((t, i) => { const tw = x.measureText(t).width; x.fillStyle = '#10142bd9'; x.beginPath(); x.roundRect(W / 2 * i + 34, PH - 104, tw + 48, 70, 35); x.fill(); x.fillStyle = '#fff'; x.fillText(t, W / 2 * i + 58, PH - 56); }); }
    if (c.pic) { x.fillStyle = '#10142bcc'; x.beginPath(); x.arc(W / 2, PH / 2 + 30, 250, 0, 7); x.fill(); x.font = `270px ${F}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#fff'; x.fillText(c.pic, W / 2, PH / 2 + 46); x.textAlign = 'left'; x.textBaseline = 'alphabetic'; }
    x.fillStyle = c.col; x.fillRect(0, PH, W, 14); x.save(); x.translate(64, 60); x.fillStyle = '#10142bd9'; x.font = `700 40px ${F}`; const nw = x.measureText(c.name).width; x.beginPath(); x.roundRect(-20, -16, nw + 116, 84, 42); x.fill(); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.fillText(c.name, 72, 28); x.scale(2.1, 2.1); x.fillStyle = c.col; x.fill(new Path2D(LOGOS[c.logo] || LOGOS[0]), 'evenodd'); x.restore();
    x.textBaseline = 'alphabetic'; x.fillStyle = '#fff'; fit(x, c.title, W - 128, 78, 800); x.fillText(c.title, 64, PH + 116); x.font = `400 36px ${F}`; x.fillStyle = '#b9c1e8'; lines(x, c.sub, W - 128, 2).forEach((l, i) => x.fillText(l, 64, PH + 176 + i * 46));
    c.stats.slice(0, 3).forEach(([n, v], i) => { const w = (W - 128 - 40) / 3, px = 64 + i * (w + 20); x.fillStyle = '#1c2246'; x.beginPath(); x.roundRect(px, PH + 262, w, 138, 22); x.fill(); x.fillStyle = '#fff'; fit(x, v, w - 40, 46, 800); x.fillText(v, px + 20, PH + 322); x.fillStyle = '#b9c1e8'; fit(x, n, w - 40, 27, 400); x.fillText(n, px + 20, PH + 368); });
    x.fillStyle = c.col; x.font = `700 32px ${F}`; x.fillText('Idle IA 3D', 64, H - 42); x.fillStyle = '#b9c1e8'; x.font = `400 28px ${F}`; x.textAlign = 'right'; x.fillText(c.link, W - 64, H - 42); return new Promise(ok => el.toBlob(ok, 'image/png'));
  }
  window.Affiche = { card, LOGOS };
})();
