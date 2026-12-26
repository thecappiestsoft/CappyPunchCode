/* CappyPunchCode – Kapi w pikselach 32 × 32. Klatki powstają z kilku kształtów i automatycznego konturu, bez plików graficznych. */
(function (g) {
  'use strict';
  const PC = g.PC = g.PC || {}, N = 32;
  PC.PALETA = ['', '#2b1a14', '#b0763f', '#cf9a5f', '#8a5830', '#e3bd86', '#ffffff', '#1b1220', '#ff8f1f', '#ffc978', '#4f9e3c', '#e0806a', '#6fc3ee', '#7c2740', '#4a2a1a'];
  const pamiec = {};
  /* kier: N, E, S, W; stan i liczba klatek k: idzie 12 (jeden pełny krok), stoi 4 (oddech), mruga 4, zbiera 6, smutny 4, radosc 1 */
  const KLATEK = PC.KLATEK = { idzie: 12, stoi: 4, mruga: 4, zbiera: 6, smutny: 4, radosc: 1, glowa: 1 };
  /* jedna noga w fazie f (0–1): do .6 stoi na ziemi i cofa się razem z podłożem, potem unosi się i sięga do przodu */
  const noga = f => { f = ((f % 1) + 1) % 1; if (f < .6) return { x: 4 - 8 * f / .6, y: 0, kol: 0 }; const q = (f - .6) / .4; return { x: -4 + 8 * q * q * (3 - 2 * q), y: Math.sin(q * Math.PI) * 2.6, kol: Math.sin(q * Math.PI) * 1.6 }; };
  PC.klatka = (kier, stan = 'stoi', k = 0) => {
    const kl = kier + stan + k; if (pamiec[kl]) return pamiec[kl];
    const B = new Uint8Array(N * N), p = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < N && y < N) B[y * N + x] = c; };
    const el = (cx, cy, rx, ry, c) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1.02) p(x, y, c); };
    const pr = (x, y, w, h, c) => { x = Math.round(x); y = Math.round(y); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p(x + i, y + j, c); };
    const owoc = (x, y) => { x = Math.round(x); y = Math.round(y); el(x, y, 2.6, 2.4, 8); p(x - 1, y - 1, 9); p(x, y - 1, 9); p(x + 1, y - 3, 10); p(x + 2, y - 4, 10); p(x + 2, y - 3, 10); };
    const f = k / KLATEK[stan], chod = stan === 'idzie', fala = (x, o) => Math.round(Math.sin((x - o) * 2 * Math.PI) * .99);
    /* tułów opada dwa razy na krok; głowa robi to chwilę później, a pomarańcza jeszcze później */
    const cialo = chod ? (fala(f * 2, 0) > 0 ? 1 : 0) : 0, glowa = chod ? (fala(f * 2, .22) > 0 ? 1 : 0) : 0, owY = chod ? (fala(f * 2, .42) > 0 ? 1 : 0) : 0, oddech = (stan === 'stoi' || stan === 'mruga') && (k === 1 || k === 2) ? 1 : 0, wdech = (stan === 'stoi' || stan === 'mruga') && (k === 2 || k === 3) ? 1 : 0;
    if ((kier === 'E' || kier === 'W') && stan !== 'smutny') {
      const y0 = cialo, sch = stan === 'zbiera' ? [1, 3, 6, 6, 5, 2][k] : 0, zuj = stan === 'zbiera' && k === 4 ? 1 : 0, h = glowa + sch - wdech;
      const n = (x, faza, c) => { const q = chod ? noga(f + faza) : { x: 0, y: 0, kol: 0 }, dl = 9; for (let j = 0; j <= dl; j++) { const t = j / dl, y = 19 + y0 + j * (9 - y0 - Math.round(q.y)) / dl; pr(x + q.x * t + q.kol * Math.sin(t * Math.PI), y, 4, 1, j > dl - 3 ? 14 : c); } pr(x + q.x, 28 - Math.round(q.y), 4 + (q.y < .5 ? 1 : 0), 1, 14); };
      if (stan !== 'glowa') {
      n(7, .5, 4); n(16, .75, 4);
      el(10, 18 + y0 - oddech * .5, 9, 6.6 + oddech * .5, 2); el(9, 14 + y0 - oddech, 6, 2, 3); el(10, 23 + y0, 7, 2, 4);
      n(5, 0, 2); n(13, .25, 2); }
      /* długa, klockowata głowa: płaskie czoło, tępo ścięty, ciemniejszy pysk, oko i ucho wysoko z tyłu */
      pr(13, 11 + h, 5, stan === 'glowa' ? 7 : 9 - Math.min(3, sch), 2); pr(15, 9 + h, 15, 9, 2); pr(16, 8 + h, 9, 1, 2); pr(17, 18 + h, 12, 1, 4); pr(16, 9 + h, 9, 1, 3);
      pr(25, 10 + h, 5, 8, 4); pr(24, 12 + h, 1, 6, 4); pr(25, 9 + h, 4, 1, 4); pr(28, 11 + h, 1, 2, 1); pr(24, 16 + h, 6, 1 + zuj, 1);
      if (stan === 'radosc' || zuj) { p(19, 12 + h, 7); p(20, 11 + h, 7); p(21, 12 + h, 7); } else if (stan === 'mruga') pr(19, 12 + h, 3, 1, 7); else { pr(20, 11 + h, 2, 2, 7); p(20, 11 + h, 6); }
      const ucho = chod && glowa !== cialo ? 1 : 0; p(21, 15 + h, 11); p(22, 15 + h, 11); pr(14 - ucho, 7 + h, 3, 3, 4); p(15 - ucho, 8 + h, 5); owoc(20 - (chod && owY !== glowa ? 1 : 0), 5 + sch - wdech + owY);
    } else {
      const tyl = kier === 'N' && stan !== 'smutny', sm = stan === 'smutny', wes = sm ? [0, 1, 1, 0][k] : 0;
      /* na wprost: ciężar przechodzi z nogi na nogę, głowa i pomarańcza podążają z opóźnieniem */
      const kol = o => chod ? Math.round(Math.sin((f - o) * 2 * Math.PI) * 1.2) : 0, bx = kol(0), hx = kol(.1), ox = kol(.2), y0 = sm ? 2 : cialo, h = (sm ? 2 + wes : glowa + (stan === 'zbiera' ? [1, 2, 4, 4, 3, 1][k] : 0) - wdech), L = chod ? Math.max(0, Math.sin(f * 2 * Math.PI)) * 3 : 0, P = chod ? Math.max(0, -Math.sin(f * 2 * Math.PI)) * 3 : 0;
      if (sm) { el(16, 23 + y0, 11, 5, 2); pr(4, 26 + y0, 6, 3, 14); pr(22, 26 + y0, 6, 3, 14); }
      else { el(15.5 + bx, 21 + y0 - oddech * .5, 10, 6.5 + oddech * .5, 2); if (tyl) el(15.5 + bx, 18 + y0 - oddech, 7, 3, 3); pr(8, 23 - P, 4, 3, 4); pr(20, 23 - L, 4, 3, 4); pr(8, 26 - P, 4, 3, 14); pr(20, 26 - L, 4, 3, 14); }
      const X = hx; if (tyl) { pr(10 + X, 7 + h, 12, 8, 2); pr(11 + X, 7 + h, 10, 1, 3); pr(10 + X, 15 + h, 12, 1, 4); pr(8 + X, 6 + h, 3, 3, 4); pr(21 + X, 6 + h, 3, 3, 4); pr(15 + bx, 25 + y0, 2, 1, 4); }
      else {
        /* wąskie czoło, a pod nim długi, szeroki pysk z nozdrzami */
        pr(10 + X, 7 + h, 12, 6, 2); pr(9 + X, 9 + h, 14, 5, 2); pr(11 + X, 7 + h, 10, 1, 3); pr(14 + X, 8 + h, 4, 6, 3); pr(8 + X, 6 + h, 3, 3, 4); pr(21 + X, 6 + h, 3, 3, 4); p(9 + X, 7 + h, 5); p(22 + X, 7 + h, 5);
        pr(8 + X, 14 + h, 16, 9, 1); pr(9 + X, 23 + h, 14, 1, 1); pr(9 + X, 13 + h, 14, 10, 2); pr(9 + X, 17 + h, 14, 5, 4); pr(10 + X, 16 + h, 12, 7, 4); pr(12 + X, 15 + h, 8, 1, 4); pr(12 + X, 17 + h, 2, 1, 1); pr(18 + X, 17 + h, 2, 1, 1); p(13 + X, 18 + h, 1); p(18 + X, 18 + h, 1);
        if (stan === 'radosc') { [9, 20].forEach(x => { p(x, 11 + h, 7); p(x + 1, 10 + h, 7); p(x + 2, 11 + h, 7); }); p(11, 19 + h, 1); p(20, 19 + h, 1); pr(12, 20 + h, 8, 1, 1); pr(13, 21 + h, 6, 1, 13); }
        else if (sm) { pr(9, 11 + h, 3, 1, 7); pr(20, 11 + h, 3, 1, 7); p(11, 9 + h, 1); p(10, 10 + h, 1); p(20, 9 + h, 1); p(21, 10 + h, 1); pr(13, 20 + h, 6, 1, 1); p(12, 21 + h, 1); p(19, 21 + h, 1); const l = 8 + k * 2; p(25, l + h, 12); pr(24, l + 1 + h, 2, 2, 12); }
        else { if (stan === 'mruga') { pr(10, 11 + h, 2, 1, 7); pr(20, 11 + h, 2, 1, 7); } else [10, 20].forEach(x => { pr(x + X, 10 + h, 2, 2, 7); p(x + X, 10 + h, 6); }); p(11 + X, 20 + h, 1); p(20 + X, 20 + h, 1); pr(12 + X, 21 + h, 8, 1, 1); }
        p(10 + X, 14 + h, 11); p(21 + X, 14 + h, 11);
      }
      owoc(16 + ox, 4 + h - glowa + owY);
    }
    const O = B.slice(); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!B[y * N + x] && ((x && B[y * N + x - 1]) || (x < N - 1 && B[y * N + x + 1]) || (y && B[y * N + x - N]) || (y < N - 1 && B[y * N + x + N]))) O[y * N + x] = 1;
    if (kier === 'W' && stan !== 'smutny') for (let y = 0; y < N; y++) O.subarray(y * N, y * N + N).reverse();
    return pamiec[kl] = O;
  };
  const plotna = {};
  PC.duszek = (kier, stan, k) => { const kl = kier + stan + k; if (plotna[kl]) return plotna[kl]; const c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); PC.klatka(kier, stan, k).forEach((v, i) => { if (v) { x.fillStyle = PC.PALETA[v]; x.fillRect(i % N, i / N | 0, 1, 1); } }); return plotna[kl] = c; };
  /* rysuje Kapi na płótnie. o: kier, stan, t (ms), faza (liczba pełnych kroków), f (postęp zbierania 0–1), sx i sy (ugięcie). (x, y) to lewy górny róg klatki; ugięcie nie odrywa stóp od ziemi */
  PC.rysujKapi = (c, x, y, bok, o) => {
    const { t } = o; let stan = o.stan, k = 0, sx = o.sx || 1, sy = o.sy || 1, dy = 0, kier = o.kier;
    if (stan === 'idzie') k = Math.floor((((o.faza % 1) + 1) % 1) * 12) % 12;
    else if (stan === 'zbiera') k = Math.min(5, Math.floor(o.f * 6));
    else if (stan === 'smutny') { k = Math.floor(t / 420) % 4; sy *= 1 - .025 * (1 + Math.sin(t / 420)); }
    else if (stan === 'radosc') { /* przysiad, wybicie, lot, miękkie lądowanie */ const q = t % 760 / 760; kier = 'S'; if (q < .2) { const u = Math.sin(q / .2 * Math.PI / 2); sy *= 1 - .16 * u; sx *= 1 + .12 * u; } else if (q < .75) { const u = (q - .2) / .55; dy = -4 * u * (1 - u) * bok * .34; const v = Math.abs(1 - 2 * u); sy *= 1 + .12 * v - .04; sx *= 1 - .08 * v + .03; } else { const u = Math.sin((q - .75) / .25 * Math.PI); sy *= 1 - .14 * u; sx *= 1 + .1 * u; } }
    else { k = Math.floor(t / 520) % 4; if (t % 3700 < 130) stan = 'mruga'; }
    const w = bok * sx, h = bok * sy, spod = y + bok * 29.5 / N + dy; c.drawImage(PC.duszek(kier, stan, k), x + (bok - w) / 2, spod - h * 29.5 / N, w, h); return dy;
  };
  /* ten sam rysunek jako SVG: na wydruk (szarości) i do ikon */
  PC.duszekSvg = (x, y, bok, szary, kier = 'S', stan = 'stoi', kl = 0) => {
    const B = PC.klatka(kier, stan, kl), q = bok / N, S = ['', '#111', '#bdbdbd', '#d8d8d8', '#8f8f8f', '#efefef', '#fff', '#111', '#9a9a9a', '#eee', '#555', '#aaa', '#ccc', '#444', '#5a5a5a']; let o = '';
    for (let j = 0; j < N; j++) for (let i = 0; i < N;) { const v = B[j * N + i]; let n = 1; while (i + n < N && B[j * N + i + n] === v) n++; if (v) o += `<rect x="${(x + i * q).toFixed(3)}" y="${(y + j * q).toFixed(3)}" width="${(n * q + .02).toFixed(3)}" height="${(q + .02).toFixed(3)}" fill="${(szary ? S : PC.PALETA)[v]}"/>`; i += n; }
    return o;
  };
  /* sama głowa z klatki animacji, 20 × 20 pikseli: logo i ikona */
  PC.GLOWA = 20; PC.glowaKapi = () => { const B = PC.klatka('E', 'glowa', 0), o = []; for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) { const v = B[y * N + x + 12]; if (v) o.push([x, y, PC.PALETA[v]]); } return o; };
  if (typeof module !== 'undefined' && module.exports) module.exports = PC;
})(typeof window !== 'undefined' ? window : globalThis);
