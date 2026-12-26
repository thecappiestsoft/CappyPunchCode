/* Sztuczne „zdjęcia” wydrukowanej karty: kamera otworkowa, pochylenie do 30°, obrót, cień, szum, rozmycie, różne zaczernienie.
   To nie są prawdziwe zdjęcia. Obraz powstaje z wymiarów karty, bez udziału kodu, który ją odczytuje. */
'use strict';
const PC = require('../js/rdzen.js'), K = PC.KARTA;
const los = z => () => { z |= 0; z = z + 0x6D2B79F5 | 0; let t = Math.imul(z ^ z >>> 15, 1 | z); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const SK = 5;
/* papier: 1 = biel, 0 = czerń */
function papier(karta, rodzaj, r) {
  const w = K.w * SK, h = K.h * SK, P = new Float32Array(w * h).fill(1), T = .1;
  const plama = (x, y, a, b, v, mnoz) => { for (let j = Math.max(0, Math.round((y - b) * SK)); j < Math.min(h, (y + b) * SK); j++) for (let i = Math.max(0, Math.round((x - a) * SK)); i < Math.min(w, (x + a) * SK); i++) P[j * w + i] = mnoz ? P[j * w + i] * v : v; };
  K.rogi.forEach(([x, y], i) => { plama(x, y, 7, 7, T); if (!i) plama(x, y, 2.5, 2.5, 1); });
  PC.bityId(karta.mode, karta.taskNo).forEach((b, i) => { const [x, y] = PC.srodekId(i); plama(x, y, 3, 3, T); if (!b) plama(x, y, 2.7, 2.7, 1); });
  /* rysunek zadania w nagłówku: plansza (ciemny prostokąt z kratką) albo rysunek splotu */
  const zad = PC.ZADANIA && PC.ZADANIA.find(q => q.mode === karta.mode && q.no === karta.taskNo);
  if (zad && zad.board) { plama(185, 23.5, 11, 11, .1); for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) plama(175.4 + a * 2.75, 13.9 + b * 2.75, 1.25, 1.25, zad.board.walls.some(q => q[0] === a && q[1] === b) ? .33 : 1); zad.board.items.forEach(p => { plama(175.4 + p.x * 2.75, 13.9 + p.y * 2.75, .8, .8, .3); }); }
  if (zad && zad.mode === 'loom') for (let a = 0; a < 8; a++) for (let b = 0; b < 16; b++) plama(181.7 + a * 1.4, 13.2 + b * 1.4, .7, .7, PC.bit(zad.goal.rows[b], a) ? .1 : .95);
  plama(23, 23, 7, 9, .55);
  /* napisy w nagłówku, numery wierszy, podpisy kolumn */
  for (let i = 0; i < 170; i++) plama(36 + r() * 130, 14 + r() * 38, .9, .5, .2); for (let i = 0; i < 16; i++) plama(31, PC.srodek(i, 0)[1], 1, 1.2, .3); for (let i = 0; i < 8; i++) plama(PC.srodek(0, i)[0], 68, 1, 1, .3);
  for (let y = 0; y < 16; y++) for (let k = 0; k < 8; k++) {
    const [cx, cy] = PC.srodek(y, k), pelne = PC.bit(karta.rows[y], k), R = 5;
    /* flamaster: ciemny i równy; ołówek: jaśniejszy, w kreski, z prześwitami; dziurka: mniejsze koło na ciemnym tle; niedbale: przesunięte i niepełne */
    const v = { flamaster: .12, olowek: .3 + r() * .22, dziurka: .16, niedbale: .15 + r() * .25 }[rodzaj], q = { flamaster: 4.8, olowek: 4.6, dziurka: 3, niedbale: 4 + r() * 1.4 }[rodzaj], dx = (r() - .5) * (rodzaj === 'niedbale' ? 2.4 : 1), dy = (r() - .5) * (rodzaj === 'niedbale' ? 2.4 : 1), kat = r() * 3;
    const guma = !pelne && r() < .06 ? .9 : 1; /* ślad po gumce */
    for (let j = Math.round((cy - 6.4) * SK); j < (cy + 6.4) * SK; j++) for (let i = Math.round((cx - 6.6) * SK); i < (cx + 6.6) * SK; i++) {
      const x = (i + .5) / SK - cx, z = (j + .5) / SK - cy, d = Math.hypot(x, z), n = j * w + i; if (Math.abs(d - R) < .17) P[n] = .25;
      if (pelne && Math.hypot(x - dx, z - dy) < q) { let t = v; if (rodzaj === 'olowek') t += .16 * (Math.sin((x * Math.cos(kat) + z * Math.sin(kat)) * 7) > .3) + r() * .1; if (rodzaj === 'niedbale' && r() < .08) t = .8; P[n] = Math.min(P[n], t); } else if (d < 4.4 && guma < 1) P[n] *= guma;
    }
  }
  return { P, w, h };
}
/* o: {W, H, pochyl, os, obrot, wypeln, cien, brzeg, jasn, szum, rozm, tlo, beczka} */
module.exports = (karta, rodzaj, o, r) => {
  const { P, w, h } = papier(karta, rodzaj, r), { W, H } = o, a = o.pochyl * Math.PI / 180, os = o.os, z = o.obrot * Math.PI / 180;
  /* obrót o kąt a wokół osi leżącej w płaszczyźnie kartki, potem obrót w płaszczyźnie obrazu; odległość 2,2 wysokości kartki */
  const ux = Math.cos(os), uy = Math.sin(os), D = 650, rzut = (X, Y) => { const il = X * ux + Y * uy, px = X - il * ux, py = Y - il * uy, C = Math.cos(a), S = Math.sin(a), x1 = il * ux + px * C, y1 = il * uy + py * C, z1 = (ux * Y - uy * X) * S, x = x1 * Math.cos(z) - y1 * Math.sin(z), y = x1 * Math.sin(z) + y1 * Math.cos(z), k = D / (D + z1); return [x * k, y * k]; };
  const N = [[-105, -148.5], [105, -148.5], [105, 148.5], [-105, 148.5]].map(p => rzut(...p)), sr = o.wypeln * Math.min(W / (Math.max(...N.map(p => p[0])) - Math.min(...N.map(p => p[0]))), H / (Math.max(...N.map(p => p[1])) - Math.min(...N.map(p => p[1])))), mx = (Math.max(...N.map(p => p[0])) + Math.min(...N.map(p => p[0]))) / 2, my = (Math.max(...N.map(p => p[1])) + Math.min(...N.map(p => p[1]))) / 2;
  const na = (x, y) => { const [X, Y] = rzut(x - 105, y - 148.5); return [(X - mx) * sr + W / 2, (Y - my) * sr + H / 2]; };
  /* odwrotność liczona osobno: macierz 3 × 3 z czterech rogów i jej dopełnienia */
  const M = macierz([[0, 0], [210, 0], [210, 297], [0, 297]].map(p => [p, na(...p)])), I = odwroc(M), G = new Float32Array(W * H), f1 = r() * 6, kb = r() * 6.28;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const u0 = (x - W / 2) / W, v0 = (y - H / 2) / W, q = 1 + o.beczka * (u0 * u0 + v0 * v0); let s = 0;
    for (const [i, j] of [[-.25, -.25], [.25, .25]]) { const X = W / 2 + u0 * q * W + i, Y = H / 2 + v0 * q * W + j, t = I[6] * X + I[7] * Y + I[8], m = (I[0] * X + I[1] * Y + I[2]) / t, n = (I[3] * X + I[4] * Y + I[5]) / t; s += m < 0 || n < 0 || m >= 210 || n >= 297 ? o.tlo : P[Math.min(h - 1, n * SK | 0) * w + Math.min(w - 1, m * SK | 0)]; }
    let l = o.jasn - o.cien * (.5 + .5 * Math.sin(f1 + x / W * 2.6 + y / H * 1.7)); if (o.brzeg && (x - W / 2) * Math.cos(kb) + (y - H / 2) * Math.sin(kb) > 0) l *= 1 - o.brzeg; /* ostra krawędź cienia, np. od ręki */
    G[y * W + x] = s / 2 * l;
  }
  let A = G; for (let k = 0; k < o.rozm; k++) { const B = A.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const n = y * W + x; B[n] = (A[n] * 4 + (A[n - 1] + A[n + 1] + A[n - W] + A[n + W]) * 2 + A[n - W - 1] + A[n - W + 1] + A[n + W - 1] + A[n + W + 1]) / 16; } A = B; }
  const wy = new Uint8Array(W * H); for (let n = 0; n < wy.length; n++) wy[n] = Math.max(0, Math.min(255, A[n] * 255 + (r() + r() + r() - 1.5) * o.szum)); return { G: wy, W, H, na };
};
function macierz(par) { const A = []; par.forEach(([[x, y], [u, v]]) => A.push([x, y, 1, 0, 0, 0, -u * x, -u * y, u], [0, 0, 0, x, y, 1, -v * x, -v * y, v])); for (let i = 0; i < 8; i++) { let m = i; for (let j = i; j < 8; j++) if (Math.abs(A[j][i]) > Math.abs(A[m][i])) m = j; [A[i], A[m]] = [A[m], A[i]]; for (let j = 0; j < 8; j++) if (j !== i) { const f = A[j][i] / A[i][i]; for (let k = i; k < 9; k++) A[j][k] -= f * A[i][k]; } } return [...A.map((q, i) => q[8] / q[i]), 1]; }
function odwroc(m) { const [a, b, c, d, e, f, g, h, i] = m; return [e * i - f * h, c * h - b * i, b * f - c * e, f * g - d * i, a * i - c * g, c * d - a * f, d * h - e * g, b * g - a * h, a * e - b * d]; }
module.exports.los = los; module.exports.papier = papier; module.exports.SK = SK;
