/* CappyPunchCode – odczyt karty z obrazu: znaczniki, homografia, próbkowanie pól. Bez ekranu, działa też w Node.
   Homografia, próbkowanie dwuliniowe i suma narastająca pochodzą z CappyScanCheck (MIT, CappySoft.pl); znaczniki i pasek ID są inne. */
(function (g) {
  'use strict';
  const PC = g.PC = g.PC || {}, K = PC.KARTA, O = PC.ODCZYT = {};

  O.szary = d => { const n = d.length / 4, o = new Uint8Array(n); for (let i = 0, j = 0; i < n; i++, j += 4) o[i] = (d[j] * 77 + d[j + 1] * 150 + d[j + 2] * 29) >> 8; return o; };

  /* suma narastająca i lekkie wygładzenie 3 × 3 */
  const suma = (G, W, H) => { const I = new Float64Array((W + 1) * (H + 1)); for (let y = 0; y < H; y++) { let s = 0; for (let x = 0; x < W; x++) { s += G[y * W + x]; I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + s; } } return I; };
  const okno = (I, W, H, x, y, r) => { const a = Math.max(0, y - r), b = Math.min(H, y + r + 1), c = Math.max(0, x - r), d = Math.min(W, x + r + 1), w = W + 1; return (I[b * w + d] - I[a * w + d] - I[b * w + c] + I[a * w + c]) / ((b - a) * (d - c)); };
  const progowanie = (I, W, H, r, prog) => { const B = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const m = okno(I, W, H, x, y, r); if (okno(I, W, H, x, y, 1) < Math.min(m - prog, m * .86)) B[y * W + x] = 1; } return B; };

  /* spójne ciemne obszary z momentami: pozwalają ocenić „kwadratowość” niezależnie od obrotu */
  const obszary = (B, W, H) => {
    const st = new Int32Array(W * H), w = [];
    for (let i = 0; i < B.length; i++) {
      if (B[i] !== 1) continue;
      let n = 0, sp = 0, sx = 0, sy = 0, xx = 0, yy = 0, xy = 0; st[sp++] = i; B[i] = 2;
      while (sp) {
        const p = st[--sp], x = p % W, y = (p - x) / W; n++; sx += x; sy += y; xx += x * x; yy += y * y; xy += x * y;
        if (x > 0 && B[p - 1] === 1) { B[p - 1] = 2; st[sp++] = p - 1; } if (x < W - 1 && B[p + 1] === 1) { B[p + 1] = 2; st[sp++] = p + 1; }
        if (y > 0 && B[p - W] === 1) { B[p - W] = 2; st[sp++] = p - W; } if (y < H - 1 && B[p + W] === 1) { B[p + W] = 2; st[sp++] = p + W; }
      }
      const x = sx / n, y = sy / n; w.push({ n, x, y, vx: xx / n - x * x, vy: yy / n - y * y, c: xy / n - x * y });
    }
    return w;
  };
  /* kandydat: pełna, zwarta plama. Dla kwadratu n / (6·(vx + vy)) = 1 przy każdym obrocie, dla kwadratu z dziurką 0,77 */
  const kandydaci = (B, W, H) => obszary(B, W, H).filter(p => {
    if (p.n < W * H * .0004 || p.n > W * H * .03) return false;
    const s = p.vx + p.vy, d = Math.sqrt((p.vx - p.vy) ** 2 + 4 * p.c * p.c), zw = p.n / (6 * s);
    return zw > .6 && zw < 1.2 && (s + d) / Math.max(.1, s - d) < 4;
  }).sort((a, b) => b.n - a.n).slice(0, 18);

  /* przekształcenie płaszczyzny z czterech par punktów (DLT, eliminacja Gaussa) */
  O.homo = (P, Q) => {
    const A = []; P.forEach(([x, y], i) => { const [u, v] = Q[i]; A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v]); });
    for (let i = 0; i < 8; i++) {
      let m = i; for (let j = i + 1; j < 8; j++) if (Math.abs(A[j][i]) > Math.abs(A[m][i])) m = j;
      [A[i], A[m]] = [A[m], A[i]]; if (Math.abs(A[i][i]) < 1e-12) return null;
      for (let j = 0; j < 8; j++) if (j !== i) { const f = A[j][i] / A[i][i]; if (f) for (let k = i; k < 9; k++) A[j][k] -= f * A[i][k]; }
    }
    const h = A.map((r, i) => r[8] / r[i]);
    return (x, y) => { const w = h[6] * x + h[7] * y + 1; return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w]; };
  };
  const px = (G, W, H, x, y) => { x = Math.min(W - 1.01, Math.max(0, x)); y = Math.min(H - 1.01, Math.max(0, y)); const a = x | 0, b = y | 0, u = x - a, v = y - b, i = b * W + a; return (G[i] * (1 - u) + G[i + 1] * u) * (1 - v) + (G[i + W] * (1 - u) + G[i + W + 1] * u) * v; };
  const med = a => { a.sort((x, y) => x - y); const n = a.length; return n & 1 ? a[n >> 1] : (a[n / 2 - 1] + a[n / 2]) / 2; };
  const kolo = (r, n) => { const o = [[0, 0]]; for (let i = 1; i <= n; i++) for (let j = 0; j < i * 6; j++) { const a = j * Math.PI / (i * 3); o.push([Math.cos(a) * r * i / n, Math.sin(a) * r * i / n]); } return o; };
  const POLE = kolo(3.5, 3), KWADRAT = kolo(2.4, 2), KIER = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]];

  /* sprawdza przypuszczenie „te cztery plamy to rogi karty”: obwódka znacznika ciemna, dookoła papier, środek jasny tylko w lewym górnym */
  const zgodnosc = (G, W, H, f) => {
    let gorszy = 1; const sr = [];
    for (const [x, y] of K.rogi) {
      const cz = KIER.map(([i, j]) => px(G, W, H, ...f(x + i * 4.7, y + j * 4.7))), bi = KIER.map(([i, j]) => px(G, W, H, ...f(x + i * 9.2, y + j * 9.2)));
      const c = med(cz.slice()), b = med(bi.slice()); if (b - c < 22) return null;
      const p = (b + c) / 2; if (cz.filter(v => v > p).length > 1 || bi.filter(v => v < p).length > 2) return null;
      gorszy = Math.min(gorszy, (b - c) / b); sr.push((px(G, W, H, ...f(x, y)) - c) / (b - c));
    }
    if (sr[0] < .3 || Math.max(sr[1], sr[2], sr[3]) > sr[0] - .2) return null;
    return gorszy;
  };
  /* dokładny środek znacznika z położenia czterech krawędzi: cień przechodzący przez róg przesuwa środek plamy, a krawędzi nie */
  const doprecyzuj = (G, W, H, f) => {
    let blad = 0; /* o ile mm krawędzie odbiegają od wymiarów znacznika: prawdziwe rogi mają wynik bliski 0 */
    const brzeg = (x, y, i, j) => med([-4, 0, 4].map(b => { let naj = -1, s = 7, p = null; for (let t = 4.6; t <= 9.4; t += .3) { const v = px(G, W, H, ...f(x + i * t + j * b, y + j * t + i * b)); if (p != null && v - p > naj) { naj = v - p; s = t - .15; } p = v; } blad += Math.abs(s - 7) / 48; return s; }));
    const h = O.homo(K.rogi, K.rogi.map(([x, y]) => f(x + (brzeg(x, y, 1, 0) - brzeg(x, y, -1, 0)) / 2, y + (brzeg(x, y, 0, 1) - brzeg(x, y, 0, -1)) / 2)));
    return { f: h || f, blad };
  };
  const MAX_BLAD = .52;
  const czworka = (Z, G, W, H) => {
    const n = Z.length, kom = [];
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) for (let d = c + 1; d < n; d++) {
      const q = [Z[a], Z[b], Z[c], Z[d]]; if (q[0].n > 5 * q[3].n) continue; /* Z jest posortowane malejąco */
      const sx = (q[0].x + q[1].x + q[2].x + q[3].x) / 4, sy = (q[0].y + q[1].y + q[2].y + q[3].y) / 4;
      q.sort((u, v) => Math.atan2(u.y - sy, u.x - sx) - Math.atan2(v.y - sy, v.x - sx));
      let ok = true, pole = 0; for (let i = 0; i < 4 && ok; i++) { const A = q[i], B = q[(i + 1) % 4], C = q[(i + 2) % 4]; if ((B.x - A.x) * (C.y - B.y) - (B.y - A.y) * (C.x - B.x) <= 0) ok = false; pole += A.x * B.y - B.x * A.y; }
      /* pole znacznika do pola czworokąta: na karcie 196 / (172 · 214) = 0,0053 */
      if (!ok) continue; const st = (q[0].n + q[1].n + q[2].n + q[3].n) / 4 / (pole / 2); if (st > .0025 && st < .011) kom.push([pole, q]);
    }
    kom.sort((a, b) => b[0] - a[0]);
    let naj = null; for (const [pole, q] of kom.slice(0, 400)) for (let o = 0; o < 4; o++) {
      const r = [0, 1, 2, 3].map(i => q[(i + o) % 4]), f = O.homo(K.rogi, r.map(p => [p.x, p.y])); if (!f) continue;
      const z = zgodnosc(G, W, H, f); if (z == null) continue;
      const d = doprecyzuj(G, W, H, f); if (d.blad < MAX_BLAD && (!naj || d.blad < naj.blad)) naj = { ...d, pole: pole / 2, rogi: r.map(p => [p.x, p.y]) };
    }
    return naj;
  };
  /* szuka karty na szarym obrazie; okno progowania musi być większe od znacznika, więc zależy od wielkości obrazu */
  O.znajdz = (G, W, H) => {
    const I = suma(G, W, H), m = Math.min(W, H); let ile = 0;
    for (const [r, p] of [[Math.max(15, Math.round(m / 11)), 12], [15, 12], [Math.round(m / 6), 20]]) { const Z = kandydaci(progowanie(I, W, H, r, p), W, H); ile = Math.max(ile, Z.length); if (Z.length > 3) { const c = czworka(Z, G, W, H); if (c) return c; } }
    return { f: null, kandydaci: ile };
  };

  /* próg Otsu na ciemnościach pól; prawie pusta albo prawie pełna karta dostaje próg stały */
  O.prog = v => {
    const s = v.slice().sort((a, b) => a - b), n = s.length; let suma = 0; s.forEach(x => { suma += x; }); let l = 0, best = 0, t = .35, roz = 0;
    for (let i = 0; i < n - 1; i++) { l += s[i]; const a = i + 1, b = n - a, ma = l / a, mb = (suma - l) / b, w = a * b * (mb - ma) ** 2; if (w > best) { best = w; t = (ma + mb) / 2; roz = mb - ma; } }
    return roz < .22 ? .35 : Math.min(.45, Math.max(.2, t));
  };
  /* biel liczona osobno dla każdego punktu z najbliższego papieru, więc krawędź cienia w środku pola nie udaje ołówka */
  const wagi = (punkty, papier) => punkty.map(([a, b]) => { const w = papier.map(([c, d]) => 1 / ((a - c) ** 2 + (b - d) ** 2) ** 1.5), s = w.reduce((x, y) => x + y, 0); return w.map(x => x / s); });
  const ciemnosc = (G, W, H, f, x, y, punkty, papier, wg) => {
    const P = papier.map(([a, b]) => px(G, W, H, ...f(x + a, y + b))), m = med(P.slice()), Q = P.map(v => Math.max(v, m * .55)); let s = 0; /* zabrudzony punkt papieru nie zaniża bieli */
    punkty.forEach(([a, b], i) => { let biel = 0; wg[i].forEach((w, j) => { biel += w * Q[j]; }); s += px(G, W, H, ...f(x + a, y + b)) / Math.max(12, biel); });
    return Math.min(1, Math.max(0, 1 - s / punkty.length));
  };
  const PAPIER = [[-8.5, -6.5], [8.5, -6.5], [-8.5, 6.5], [8.5, 6.5], [-7.6, 0], [7.6, 0], [0, -6.5], [0, 6.5]], PAP_ID = [[-1.5, -4.6], [1.5, -4.6], [-1.5, 4.6], [1.5, 4.6]], WP = wagi(POLE, PAPIER), WI = wagi(KWADRAT, PAP_ID);
  O.probkuj = (G, W, H, f, czulosc = 0) => {
    const v = []; for (let w = 0; w < K.wier; w++) for (let k = 0; k < K.kol; k++) v.push(ciemnosc(G, W, H, f, ...PC.srodek(w, k), POLE, PAPIER, WP));
    const t = Math.min(.6, Math.max(.12, O.prog(v) + czulosc)), rows = [], confidence = [];
    for (let w = 0; w < K.wier; w++) { let b = 0; const c = []; for (let k = 0; k < K.kol; k++) { const d = v[w * K.kol + k]; if (d > t) b |= 128 >> k; c.push(Math.round(Math.min(1, Math.abs(d - t)) * 1000) / 1000); } rows.push(b); confidence.push(c); }
    const id = PC.zId([0, 1, 2, 3, 4, 5].map(i => ciemnosc(G, W, H, f, ...PC.srodekId(i), KWADRAT, PAP_ID, WI) > .5 ? 1 : 0));
    return { ...id, rows, confidence, prog: t };
  };
  O.NIEPEWNE = .15;

  /* cała ścieżka dla jednego obrazu: karta albo wskazówka, co poprawić */
  O.czytaj = (G, W, H, czulosc) => {
    const z = O.znajdz(G, W, H);
    if (z.f) { const maly = z.pole < W * H * .1; return { karta: O.probkuj(G, W, H, z.f, czulosc), f: z.f, rogi: z.rogi, wskazowka: maly ? 'blizej' : '' }; }
    let s = 0; for (let i = 0; i < G.length; i += 37) s += G[i]; s /= G.length / 37;
    return { karta: null, wskazowka: s < 45 ? 'ciemno' : z.kandydaci ? 'cala' : 'pokaz' };
  };
  /* trzy kolejne takie same odczyty */
  O.stabilizator = (ile = 3) => { let k = '', n = 0; return c => { if (!c) { k = ''; n = 0; return 0; } const q = c.mode + c.taskNo + ':' + c.rows.join(); n = q === k ? n + 1 : 1; k = q; return Math.min(1, n / ile); }; };

  /* wyprostowany obraz siatki, 5 px na mm: 680 × 1040 */
  O.wyprostuj = (D, W, H, f, sk = 5) => { const w = K.kol * K.dx * sk, h = K.wier * K.dy * sk, o = new Uint8ClampedArray(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const [u, v] = f(K.x0 + (x + .5) / sk, K.y0 + (y + .5) / sk), cx = Math.min(W - 1.01, Math.max(0, u)), cy = Math.min(H - 1.01, Math.max(0, v)), a = cx | 0, b = cy | 0, p = cx - a, q = cy - b, i = (b * W + a) * 4, j = (y * w + x) * 4; for (let c = 0; c < 3; c++) o[j + c] = (D[i + c] * (1 - p) + D[i + 4 + c] * p) * (1 - q) + (D[i + W * 4 + c] * (1 - p) + D[i + W * 4 + 4 + c] * p) * q; o[j + 3] = 255; } return { w, h, d: o }; };
  if (typeof module !== 'undefined' && module.exports) module.exports = PC;
})(typeof window !== 'undefined' ? window : globalThis);
