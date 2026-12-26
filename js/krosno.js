/* CappyPunchCode – krosno: nici, czółenko, tkanina rząd po rzędzie, rysunek splotu, zapis do PNG. */
(function (g) {
  'use strict';
  const PC = g.PC, spokojnie = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mix = (a, b, t) => { const f = (s, i) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16); return '#' + [0, 1, 2].map(i => Math.round(f(a, i) + (f(b, i) - f(a, i)) * t).toString(16).padStart(2, '0')).join(''); };
  /* jeden fragment splotu; pion = nić osnowy na wierzchu */
  const kafel = (s, wierzch, spod, pion) => {
    const k = document.createElement('canvas'); k.width = k.height = s; const c = k.getContext('2d'); if (!pion) { c.translate(s / 2, s / 2); c.rotate(-Math.PI / 2); c.translate(-s / 2, -s / 2); }
    c.fillStyle = mix(spod, '#0d0a18', .72); c.fillRect(0, 0, s, s);
    const nic = (kol, cien) => { const m = s * .07, w = s - 2 * m, q = c.createLinearGradient(m, 0, m + w, 0); q.addColorStop(0, mix(kol, '#0d0a18', .45 + cien)); q.addColorStop(.35, mix(kol, '#ffffff', cien ? 0 : .22)); q.addColorStop(.65, mix(kol, '#0d0a18', cien)); q.addColorStop(1, mix(kol, '#0d0a18', .5 + cien)); return [m, w, q]; };
    /* nić pod spodem: widać ją tylko przy brzegach */
    c.save(); c.translate(s / 2, s / 2); c.rotate(Math.PI / 2); c.translate(-s / 2, -s / 2); { const [m, w, q] = nic(spod, .3); c.fillStyle = q; c.fillRect(m, 0, w, s); } c.restore();
    const [m, w, q] = nic(wierzch, 0); c.fillStyle = 'rgba(8,5,20,.35)'; c.fillRect(m - s * .05, 0, w + s * .13, s); c.fillStyle = q; c.fillRect(m, 0, w, s);
    c.strokeStyle = mix(wierzch, '#0d0a18', .35); c.globalAlpha = .5; c.lineWidth = Math.max(1, s * .05); for (let y = -s; y < s * 2; y += s / 3) { c.beginPath(); c.moveTo(m, y + w * .5); c.lineTo(m + w, y); c.stroke(); } c.globalAlpha = 1;
    const l = c.createLinearGradient(0, 0, 0, s); l.addColorStop(0, 'rgba(8,5,20,.42)'); l.addColorStop(.25, 'rgba(255,255,255,.1)'); l.addColorStop(.5, 'rgba(255,255,255,.2)'); l.addColorStop(.75, 'rgba(255,255,255,0)'); l.addColorStop(1, 'rgba(8,5,20,.42)'); c.fillStyle = l; c.fillRect(m, 0, w, s); return k;
  };
  const kafle = (s, l) => [kafel(s, l.weft, l.warp, false), kafel(s, l.warp, l.weft, true)];
  const tkanina = (c, M, s, K, x0, y0, ile = M.length) => { for (let y = 0; y < ile; y++) for (let x = 0; x < M[0].length; x++) c.drawImage(K[M[y][x]], x0 + x * s, y0 + y * s); };

  /* obraz samej tkaniny: miniatury, cel zadania, PNG */
  PC.tkanina = (el, rows, l, s = 16) => { const M = PC.powiel(rows, l.repeatX, l.repeatY); el.width = M[0].length * s; el.height = M.length * s; tkanina(el.getContext('2d'), M, s, kafle(s, l), 0, 0); return el; };
  /* klasyczny rysunek splotu: czarne = osnowa na wierzchu; „inne” to pola różne od wzoru */
  PC.splot = (el, rows, inne = [], akt = -1) => { const s = 14, c = el.getContext('2d'); el.width = 8 * s + 2; el.height = 16 * s + 2; c.fillStyle = '#231a2e'; c.fillRect(0, 0, el.width, el.height); for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) { c.fillStyle = PC.bit(rows[y], x) ? '#231a2e' : '#fff'; c.fillRect(1 + x * s + .5, 1 + y * s + .5, s - 1, s - 1); } inne.forEach(([y, x]) => { c.strokeStyle = '#fff'; c.lineWidth = 5; const r = () => c.strokeRect(1 + x * s + 1.5, 1 + y * s + 1.5, s - 3, s - 3); r(); c.strokeStyle = '#d0301b'; c.lineWidth = 3; r(); }); if (akt >= 0) { c.strokeStyle = '#f3b52f'; c.lineWidth = 3; c.strokeRect(1.5, 1 + akt * s, 8 * s - 1, s); } };

  PC.krosno = (el, rows, l) => {
    const s = 20, nx = 8 * l.repeatX, ny = 16 * l.repeatY, bok = 26, gora = 84, W = nx * s + 2 * bok, H = ny * s + gora + 26, M = PC.powiel(rows, l.repeatX, l.repeatY), K = kafle(s, l); el.width = W; el.height = H; const c = el.getContext('2d');
    let gotowe = 0, akcja = null, zywe = true, nastroj = 'stoi', t = 0, kx = 0;
    const got = document.createElement('canvas'); got.width = nx * s; got.height = ny * s; const gc = got.getContext('2d');
    const rysuj = () => {
      const p = akcja ? akcja.f : 0, wPrawo = gotowe % 2 === 0, y = gora + gotowe * s; c.fillStyle = '#141b3d'; c.fillRect(0, 0, W, H);
      /* osnowa czeka na wątek; podniesione nici są jaśniejsze i przesunięte */
      for (let x = 0; x < nx; x++) { const gX = bok + x * s, w = gotowe < ny && akcja && M[gotowe][x] ? Math.sin(Math.min(1, p * 1.15) * Math.PI) : 0; c.fillStyle = mix(l.warp, '#0d0a18', .45 - .45 * w); c.fillRect(gX + s * .32, gora - 30, s * .36, H - gora + 12); c.fillStyle = 'rgba(255,255,255,' + (.1 + .3 * w) + ')'; c.fillRect(gX + s * .38, gora - 30, s * .1, H - gora + 12); }
      if (gotowe) c.drawImage(got, 0, 0, nx * s, gotowe * s, bok, gora, nx * s, gotowe * s);
      if (akcja && gotowe < ny) {
        const q = Math.min(1, p / .85), a = wPrawo ? 0 : 1 - q, n = q * nx; c.save(); c.beginPath(); c.rect(bok + a * nx * s, y, n * s, s); c.clip(); for (let x = 0; x < nx; x++) c.drawImage(K[M[gotowe][x]], bok + x * s, y); c.restore();
        const cx = bok + (wPrawo ? q : 1 - q) * nx * s; kx = cx; c.save(); c.translate(cx, y + s / 2); if (!wPrawo) c.scale(-1, 1); c.fillStyle = 'rgba(8,5,20,.4)'; c.beginPath(); c.ellipse(0, 7, 34, 9, 0, 0, 7); c.fill(); c.fillStyle = '#8a5830'; c.beginPath(); c.moveTo(40, 0); c.quadraticCurveTo(18, -13, -14, -12); c.quadraticCurveTo(-34, -8, -38, 0); c.quadraticCurveTo(-34, 8, -14, 12); c.quadraticCurveTo(18, 13, 40, 0); c.fill(); c.strokeStyle = '#2b1a14'; c.lineWidth = 2.5; c.stroke(); c.fillStyle = '#2b1a14'; c.fillRect(-20, -6, 34, 12); c.fillStyle = l.weft; for (let i = 0; i < 7; i++) c.fillRect(-18 + i * 4.4, -5, 3.4, 10); c.restore();
      }
      /* górna belka z nicielnicami, a na niej Kapi biegnie za czółenkiem */
      c.fillStyle = '#5f3a1e'; c.fillRect(6, gora - 38, W - 12, 18); c.fillStyle = '#a86e3c'; c.fillRect(6, gora - 38, W - 12, 5); c.fillStyle = '#3d2412'; for (let x = 0; x < nx; x++) c.fillRect(bok + x * s + s * .42, gora - 28, s * .16, 8);
      c.fillStyle = '#5f3a1e'; c.fillRect(4, gora - 38, 12, H - gora + 32); c.fillRect(W - 16, gora - 38, 12, H - gora + 32); c.fillStyle = '#a86e3c'; c.fillRect(4, gora - 38, 4, H - gora + 32); c.fillRect(W - 16, gora - 38, 4, H - gora + 32);
      c.imageSmoothingEnabled = false; const bieg = akcja && nastroj === 'stoi', kier = nastroj !== 'stoi' ? 'S' : bieg ? (wPrawo ? 'E' : 'W') : 'S', st = nastroj !== 'stoi' ? nastroj : bieg ? 'idzie' : t % 3200 < 140 ? 'mruga' : 'stoi', kl = st === 'radosc' ? Math.floor(t / 140) % 4 : st === 'idzie' ? Math.floor(t / 90) % 4 : st === 'smutny' ? Math.floor(t / 500) % 2 : 0; if (!kx) kx = bok; c.drawImage(PC.duszek(kier, st, kl), Math.max(4, Math.min(W - 60, kx - 28)), gora - 38 - 52, 56, 56); c.imageSmoothingEnabled = true;
    };
    const koniec = () => { const a = akcja; akcja = null; if (a) a.z(); };
    const klatka = n => { if (!zywe) return; t = n; if (!el.isConnected) { zywe = false; return koniec(); } if (akcja) { akcja.t0 = akcja.t0 || t; akcja.f = Math.min(1, (t - akcja.t0) / akcja.ms); if (akcja.f >= 1) { tkanina1(gotowe); gotowe++; koniec(); } } rysuj(); requestAnimationFrame(klatka); };
    const tkanina1 = y => { for (let x = 0; x < nx; x++) gc.drawImage(K[M[y][x]], x * s, y * s); };
    requestAnimationFrame(klatka);
    return { ny, gotowe: () => gotowe, rzad: v => gotowe >= ny ? Promise.resolve() : new Promise(z => { akcja = { ms: spokojnie() ? 1 : 520 / v, f: 0, z }; }), reset: () => { koniec(); gotowe = 0; kx = 0; nastroj = 'stoi'; }, zamknij: () => { zywe = false; koniec(); }, nastroj: n => { nastroj = n; } };
  };
})(window);
