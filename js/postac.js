/* CappyPunchCode – Kapi w pikselach 32 × 32. Klatki powstają z kilku kształtów i automatycznego konturu, bez plików graficznych. */
(function (g) {
  'use strict';
  const PC = g.PC = g.PC || {}, N = 32;
  PC.PALETA = ['', '#2b1a14', '#b0763f', '#cf9a5f', '#8a5830', '#e3bd86', '#ffffff', '#1b1220', '#ff8f1f', '#ffc978', '#4f9e3c', '#e0806a', '#6fc3ee', '#7c2740'];
  const pamiec = {};
  /* kier: N, E, S, W; stan: stoi, idzie, zbiera, smutny, radosc; k: numer klatki 0–3 */
  PC.klatka = (kier, stan = 'stoi', k = 0) => {
    const kl = kier + stan + k; if (pamiec[kl]) return pamiec[kl];
    const B = new Uint8Array(N * N), p = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < N && y < N) B[y * N + x] = c; };
    const el = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.02) p(x, y, c); };
    const pr = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, c); };
    const owoc = (x, y) => { el(x, y, 2.6, 2.4, 8); p(x - 1, y - 1, 9); p(x, y - 1, 9); p(x + 1, y - 3, 10); p(x + 2, y - 4, 10); p(x + 2, y - 3, 10); };
    const chod = stan === 'idzie', skok = stan === 'radosc' ? [0, 2, 3, 1][k] : 0;
    if ((kier === 'E' || kier === 'W') && stan !== 'smutny') {
      const u = chod && k % 2 ? 1 : 0, y0 = u - skok, sch = stan === 'zbiera' ? [0, 3, 5, 3][k] : 0, F = chod ? [[2, -2, -1, 1], [0, 0, 0, 0], [-2, 2, 1, -1], [0, 0, 0, 0]][k] : [0, 0, 0, 0], G = chod && k % 2 ? [1, 0, 0, 1] : [0, 0, 0, 0];
      const noga = (x, i, c) => pr(x + F[i], 23 - skok - G[i], 3, 6, c);
      noga(7, 0, 4); noga(19, 1, 4);                         /* dalsze nogi */
      el(12, 18 + y0, 9.5, 7, 2); el(12, 15 + y0, 7, 3, 3); el(12, 23 + y0, 7, 2, 4);
      noga(4, 2, 2); noga(16, 3, 2);
      const h = y0 + sch; pr(17, 9 + h, 9, 11, 2); pr(18, 8 + h, 7, 1, 2); pr(26, 11 + h, 3, 8, 5); pr(25, 10 + h, 3, 10, 5); pr(18, 9 + h, 7, 2, 3); pr(17, 19 + h, 7, 1, 4);
      p(28, 12 + h, 1); p(28, 13 + h, 1); pr(26, 17 + h, 3, 1, 1);
      if (stan === 'radosc') { p(22, 13 + h, 7); p(23, 12 + h, 7); p(24, 13 + h, 7); } else { pr(22, 12 + h, 2, 3, 7); p(23, 12 + h, 6); }
      p(24, 16 + h, 11); p(23, 16 + h, 11); pr(16, 7 + h, 3, 3, 4); p(17, 8 + h, 5); owoc(22, 5 + h);
    } else {
      const tyl = kier === 'N' && stan !== 'smutny', sm = stan === 'smutny', u = chod && k % 2 ? 1 : 0, y0 = (sm ? 2 : u) - skok, z = chod ? [1, 0, -1, 0][k] : 0, s = stan === 'zbiera' ? [0, 2, 3, 2][k] : 0;
      if (sm) { el(16, 22 + y0, 10, 6, 2); el(16, 23 + y0, 6, 4, 5); pr(5, 26 + y0, 6, 3, 4); pr(21, 26 + y0, 6, 3, 4); }
      else { el(16, 21 + y0, 9, 6.5, 2); if (!tyl) el(16, 22 + y0, 5.5, 4.5, 5); else { el(16, 19 + y0, 6, 3, 3); pr(15, 25 + y0, 2, 2, 4); } pr(9, 25 - skok - (z > 0 ? 1 : 0), 4, 4, 4); pr(19, 25 - skok - (z < 0 ? 1 : 0), 4, 4, 4); }
      const h = y0 + s + (sm ? 1 : 0); pr(7, 9 + h, 18, 10, 2); pr(8, 8 + h, 16, 12, 2); pr(9, 8 + h, 14, 2, 3); pr(6, 6 + h, 4, 4, 4); pr(22, 6 + h, 4, 4, 4); if (!tyl) { pr(7, 7 + h, 2, 2, 5); pr(23, 7 + h, 2, 2, 5); }
      if (!tyl) {
        pr(11, 13 + h, 10, 7, 5); pr(12, 12 + h, 8, 1, 5); pr(13, 13 + h, 2, 1, 1); pr(17, 13 + h, 2, 1, 1);
        if (stan === 'radosc') { [[8, 0], [21, 0]].forEach(([x]) => { p(x, 13 + h, 7); p(x + 1, 12 + h, 7); p(x + 2, 13 + h, 7); }); pr(13, 16 + h, 6, 1, 1); pr(14, 17 + h, 4, 2, 13); }
        else if (sm) { pr(8, 13 + h, 3, 1, 7); pr(21, 13 + h, 3, 1, 7); p(8, 12 + h, 4); p(10, 11 + h, 1); p(9, 11 + h, 1); p(21, 11 + h, 1); p(22, 11 + h, 1); pr(14, 17 + h, 4, 1, 1); p(13, 18 + h, 1); p(18, 18 + h, 1); if (k % 2) { p(26, 11 + h, 12); pr(25, 12 + h, 2, 2, 12); } else { p(26, 13 + h, 12); pr(25, 14 + h, 2, 2, 12); } }
        else { if (stan === 'mruga') { pr(8, 13 + h, 2, 1, 7); pr(22, 13 + h, 2, 1, 7); } else { pr(9, 11 + h, 2, 3, 7); pr(21, 11 + h, 2, 3, 7); p(9, 11 + h, 6); p(21, 11 + h, 6); } p(13, 16 + h, 1); p(18, 16 + h, 1); pr(14, 17 + h, 4, 1, 1); }
        p(9, 16 + h, 11); p(22, 16 + h, 11);
      } else { pr(8, 20 + h, 16, 1, 4); pr(10, 11 + h, 12, 1, 3); }
      owoc(16, 5 + h);
    }
    const O = B.slice(); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!B[y * N + x] && ((x && B[y * N + x - 1]) || (x < N - 1 && B[y * N + x + 1]) || (y && B[y * N + x - N]) || (y < N - 1 && B[y * N + x + N]))) O[y * N + x] = 1;
    if (kier === 'W' && stan !== 'smutny') for (let y = 0; y < N; y++) O.subarray(y * N, y * N + N).reverse();
    return pamiec[kl] = O;
  };
  const plotna = {};
  PC.duszek = (kier, stan, k) => { const kl = kier + stan + k; if (plotna[kl]) return plotna[kl]; const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); PC.klatka(kier, stan, k).forEach((v, i) => { if (v) { x.fillStyle = PC.PALETA[v]; x.fillRect(i % N, i / N | 0, 1, 1); } }); return plotna[kl] = c; };
  /* ten sam rysunek jako SVG: na wydruk (szarości) i do ikon */
  PC.duszekSvg = (x, y, bok, szary, kier = 'S', stan = 'stoi') => {
    const B = PC.klatka(kier, stan, 0), q = bok / N, S = ['', '#111', '#bdbdbd', '#d8d8d8', '#8f8f8f', '#efefef', '#fff', '#111', '#9a9a9a', '#eee', '#555', '#aaa', '#ccc', '#444']; let o = '';
    for (let j = 0; j < N; j++) for (let i = 0; i < N;) { const v = B[j * N + i]; let n = 1; while (i + n < N && B[j * N + i + n] === v) n++; if (v) o += `<rect x="${(x + i * q).toFixed(3)}" y="${(y + j * q).toFixed(3)}" width="${(n * q + .02).toFixed(3)}" height="${(q + .02).toFixed(3)}" fill="${(szary ? S : PC.PALETA)[v]}"/>`; i += n; }
    return o;
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = PC;
})(typeof window !== 'undefined' ? window : globalThis);
