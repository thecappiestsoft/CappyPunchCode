/* CappyPunchCode – plansza 8 × 8 w pikselach: ogród na wyspie, animacje Kapi, ślady, para nad źródłem. */
(function (g) {
  'use strict';
  const PC = g.PC, T = 32, B = 22, W = T * 8 + 2 * B, SK = 3, los = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
  const spokojnie = () => PC.spokojnie();
  const kw = (c, x, y, w, h, k) => { c.fillStyle = k; c.fillRect(Math.round(x), Math.round(y), w, h); };
  const elp = (c, cx, cy, rx, ry, k) => { c.fillStyle = k; for (let y = -ry; y <= ry; y++) { const s = Math.round(rx * Math.sqrt(Math.max(0, 1 - y * y / (ry * ry + .5)))); c.fillRect(Math.round(cx - s), Math.round(cy + y), 2 * s, 1); } };

  function zywoplot(c, x, y, n, dol) {
    elp(c, x + 16, y + 29, 14, 3, 'rgba(20,40,30,.28)'); kw(c, x + 2, y + 4, 28, 25, '#14402f'); kw(c, x + 4, y + 2, 24, 28, '#14402f'); kw(c, x + 3, y + 5, 26, 21, '#24684a'); kw(c, x + 5, y + 3, 22, 24, '#24684a');
    for (let i = 0; i < 16; i++) { const a = x + 4 + los(n * 31 + i) * 22, b = y + 4 + los(n * 17 + i * 3) * 19; kw(c, a, b, 3, 2, i % 3 ? '#358a5c' : '#4fa871'); }
    if (los(n) > .45) for (let i = 0; i < 3; i++) { const a = x + 7 + los(n * 5 + i) * 16, b = y + 7 + los(n * 9 + i) * 14; kw(c, a, b, 3, 3, '#c8412b'); kw(c, a, b, 1, 1, '#ff9c80'); }
  }
  function zrodlo(c, x, y) {
    elp(c, x + 16, y + 18, 15, 12, '#4d5470'); for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; elp(c, x + 16 + Math.cos(a) * 13, y + 18 + Math.sin(a) * 10, 3, 2, i % 2 ? '#9aa2bd' : '#7b84a3'); }
    elp(c, x + 16, y + 18, 11, 8, '#39a0b8'); elp(c, x + 16, y + 19, 9, 6, '#58c3d2'); kw(c, x + 10, y + 16, 5, 1, '#c9f3f4'); kw(c, x + 18, y + 21, 4, 1, '#c9f3f4');
  }
  function rzecz(c, x, y, kind, dy) {
    elp(c, x + 16, y + 27, 8, 2, 'rgba(20,40,30,.25)'); y += dy;
    if (kind === 'carrot') { kw(c, x + 15, y + 5, 2, 6, '#3f8f3a'); kw(c, x + 11, y + 6, 3, 2, '#58b04a'); kw(c, x + 12, y + 8, 3, 2, '#3f8f3a'); kw(c, x + 18, y + 6, 3, 2, '#58b04a'); kw(c, x + 17, y + 8, 3, 2, '#3f8f3a'); [[10, 11, 12], [10, 12, 12], [10, 13, 12], [11, 14, 10], [11, 15, 10], [11, 16, 10], [12, 17, 8], [12, 18, 8], [13, 19, 6], [13, 20, 6], [14, 21, 4], [15, 22, 2], [15, 23, 2]].forEach(([a, b, w]) => { kw(c, x + a - 1, y + b, w + 2, 1, '#8c3a10'); kw(c, x + a, y + b, w, 1, '#f47b20'); kw(c, x + a + 1, y + b, 2, 1, '#ffb066'); }); kw(c, x + 16, y + 14, 4, 1, '#c95a10'); kw(c, x + 14, y + 17, 3, 1, '#c95a10'); }
    else { elp(c, x + 16, y + 16, 10, 9, '#173f22'); elp(c, x + 16, y + 16, 9, 8, '#4fa84f'); [-6, -2, 2, 6].forEach(d => { for (let j = -7; j < 8; j++) { const s = Math.sqrt(1 - j * j / 70); kw(c, x + 16 + d * s, y + 16 + j, 1 + (j & 1), 1, '#256b34'); } }); kw(c, x + 11, y + 11, 3, 2, '#b6e39b'); kw(c, x + 15, y + 5, 2, 3, '#6b4a22'); }
  }
  /* nieruchome tło: woda, brzeg, trawa, żywopłot, źródło */
  function tlo(task) {
    const k = document.createElement('canvas'); k.width = k.height = W; const c = k.getContext('2d'); kw(c, 0, 0, W, W, '#2b4c8c'); for (let i = 0; i < 90; i++) kw(c, los(i) * W, los(i + 300) * W, 4 + los(i * 2) * 6, 1, i % 2 ? '#3a62a8' : '#254278');
    kw(c, B - 8, B - 6, W - 2 * B + 16, W - 2 * B + 15, '#173061'); kw(c, B - 6, B - 8, W - 2 * B + 12, W - 2 * B + 18, '#173061'); kw(c, B - 6, B - 6, W - 2 * B + 12, W - 2 * B + 13, '#b98a4a'); kw(c, B - 6, B - 6, W - 2 * B + 12, W - 2 * B + 9, '#ecd194'); kw(c, B - 2, B - 2, T * 8 + 4, T * 8 + 4, '#5c9a4a');
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const X = B + x * T, Y = B + y * T, n = y * 8 + x; kw(c, X, Y, T, T, (x + y) % 2 ? '#9ccb68' : '#8cbf5b'); for (let i = 0; i < 5; i++) kw(c, X + 2 + los(n * 7 + i) * 27, Y + 2 + los(n * 13 + i) * 27, 1, 2, '#78ab4b'); if (los(n * 3 + 1) > .86) { const a = X + 6 + los(n) * 18, b = Y + 6 + los(n + 9) * 18, q = los(n + 5) > .5 ? '#fff3d0' : '#f7b8c4'; kw(c, a - 1, b, 3, 1, q); kw(c, a, b - 1, 1, 3, q); kw(c, a, b, 1, 1, '#f3b52f'); } }
    if (task.goal.kind === 'reach') zrodlo(c, B + task.goal.x * T, B + task.goal.y * T);
    task.board.walls.slice().sort((a, b) => a[1] - b[1]).forEach(([x, y]) => zywoplot(c, B + x * T, B + y * T, y * 8 + x + 1));
    return k;
  }
  function rysuj(c, S, t) {
    const { task } = S; c.imageSmoothingEnabled = false; c.drawImage(S.tlo, 0, 0);
    /* fale przy brzegu */
    for (let i = 0; i < 14; i++) { const f = (t / 2600 + los(i)) % 1, a = los(i + 40) * W, m = i % 4, q = 4 + los(i + 8) * 7, x = m < 2 ? a : m === 2 ? q : W - q - 6, y = m < 2 ? (m ? q : W - q) : a; if (f < .6) kw(c, x + f * 6, y, 5, 1, 'rgba(200,225,255,' + (.5 - Math.abs(f - .3)) + ')'); }
    /* ślady łapek pokazują przebytą drogę */
    S.slady.forEach(([x, y, d], i) => { const X = B + x * T + 16, Y = B + y * T + 18, pion = d === 'N' || d === 'S'; c.globalAlpha = .55; [-1, 1].forEach(z => { const a = X + (pion ? z * 4 : z * 5), b = Y + (pion ? z * 4 : z * 3); kw(c, a - 1, b - 1, 3, 3, '#6b5a2a'); }); c.globalAlpha = 1; });
    if (task.goal.kind === 'reach') { const X = B + task.goal.x * T, Y = B + task.goal.y * T; for (let i = 0; i < 4; i++) { const f = (t / 2400 + i / 4) % 1; c.globalAlpha = .65 * (1 - f); elp(c, X + 9 + i * 5 + Math.sin(t / 400 + i * 2) * 2, Y + 14 - f * 22, 2 + Math.round(f * 3), 2 + Math.round(f * 2), '#ffffff'); c.globalAlpha = 1; } }
    task.board.items.forEach((p, i) => { if (S.brak.has(i)) return; rzecz(c, B + p.x * T, B + p.y * T, p.kind, Math.round(Math.sin(t / 420 + p.x * 1.3 + p.y))); });
    /* Kapi */
    const { x, y } = S, px = B + x * T, py = B + y * T, stan = S.stan;
    const wys = -S.dy, cien = Math.max(7, Math.round(12 - wys * .5)); elp(c, px + S.dx + 16, py + 27, cien, 3, 'rgba(20,40,30,.32)'); PC.rysujKapi(c, px + S.dx, py - 2 + S.dy, T, { kier: stan === 'smutny' || stan === 'radosc' ? 'S' : S.dir, stan, t, faza: S.faza, f: S.f, sx: S.sx, sy: S.sy });
    if (stan === 'smutny') { const a = px + 16 + Math.sin(t / 300) * 9, b = py - 5; kw(c, a, b, 3, 3, '#5b4a86'); kw(c, px + 16 - Math.sin(t / 300) * 9, b - 3, 2, 2, '#8d7cc0'); }
    S.iskry = S.iskry.filter(q => t - q.t < q.zyc); S.iskry.forEach(q => { const f = (t - q.t) / q.zyc, a = q.x + q.vx * f, b = q.y + q.vy * f + 26 * f * f * q.g; c.globalAlpha = 1 - f * f; if (q.serce) { kw(c, a, b, 2, 2, q.k); kw(c, a + 3, b, 2, 2, q.k); kw(c, a, b + 1, 5, 2, q.k); kw(c, a + 1, b + 3, 3, 1, q.k); kw(c, a + 2, b + 4, 1, 1, q.k); } else kw(c, a, b, q.w, q.w, q.k); c.globalAlpha = 1; });
  }
  const nowy = task => ({ task, tlo: tlo(task), x: task.start.x, y: task.start.y, dir: task.start.dir, stan: 'stoi', dx: 0, dy: 0, f: 0, faza: 0, sx: 1, sy: 1, brak: new Set(), slady: [], iskry: [] });

  PC.plansza = (el, task) => {
    el.width = el.height = W * SK; const c = el.getContext('2d'); let S = nowy(task), akcja = null, zywa = true, t = 0;
    const iskry = (x, y, n, o = {}) => { if (spokojnie()) return; for (let i = 0; i < n; i++) S.iskry.push({ t, zyc: 500 + los(i + t) * 500, x, y, vx: (los(i * 3 + t) - .5) * 50, vy: -14 - los(i * 5 + t) * 26, g: o.g == null ? 1 : o.g, w: 2, k: (o.k || ['#f3b52f', '#fff3d0', '#f47b20'])[i % (o.k ? o.k.length : 3)], serce: o.serce }); };
    const koniecAkcji = () => { const a = akcja; akcja = null; if (a) a.koniec(); };
    const klatka = teraz => {
      if (!zywa) return; t = teraz; if (!el.isConnected) { zywa = false; koniecAkcji(); return; }
      if (akcja) { akcja.t0 = akcja.t0 || t; const f = Math.min(1, (t - akcja.t0) / akcja.ms); akcja.rob(f); if (f >= 1) koniecAkcji(); }
      if (S.stan === 'radosc' && !spokojnie() && Math.random() < .07) iskry(B + S.x * T + 6 + Math.random() * 20, B + S.y * T + 2, 1, { serce: 1, g: 0, k: ['#c8412b', '#f3b52f', '#fff'] });
      c.setTransform(SK, 0, 0, SK, 0, 0); rysuj(c, S, spokojnie() ? 900 : t); requestAnimationFrame(klatka);
    };
    requestAnimationFrame(klatka);
    const graj = (ms, rob) => new Promise(z => { akcja = { ms: spokojnie() ? 1 : Math.max(1, ms), rob, koniec: z }; });
    return {
      reset: () => { koniecAkcji(); S = { ...nowy(task), tlo: S.tlo }; },
      zamknij: () => { zywa = false; koniecAkcji(); },
      nastroj: n => { S.stan = n; S.dx = S.dy = 0; S.sx = S.sy = 1; if (n === 'radosc' && !spokojnie()) iskry(B + S.x * T + 16, B + S.y * T + 8, 16); },
      stan: () => ({ x: S.x, y: S.y, dir: S.dir, stan: S.stan, brak: S.brak.size }),
      /* o.pierwszy i o.ostatni: rozpęd i hamowanie tylko na końcach marszu, między polami krok się nie urywa */
      zdarzenie: async (e, v, o = {}) => {
        if (e.t === 'move') { const x0 = S.x, y0 = S.y; S.slady.push([x0, y0, S.dir]); if (S.slady.length > 160) S.slady.shift(); S.stan = 'idzie'; const f0 = S.faza, a = o.pierwszy !== false, z = o.ostatni !== false, r = a && z ? q => q * q * (3 - 2 * q) : a ? q => q * q * (2 - q) : z ? q => q + q * q - q * q * q : q => q; await graj((a || z ? 620 : 500) / v, f => { const d = r(f); S.x = x0 + (e.x - x0) * d; S.y = y0 + (e.y - y0) * d; S.faza = f0 + d * 2.4; }); if (z) { S.stan = 'stoi'; S.faza = 0; } }
        else if (e.t === 'turn') { /* przysiad, obrót w lekkim podskoku, ugięcie przy lądowaniu */ let raz = false; await graj(380 / v, f => { if (f < .22) { const u = Math.sin(f / .22 * Math.PI / 2); S.sy = 1 - .1 * u; S.sx = 1 + .07 * u; } else if (f < .72) { const u = (f - .22) / .5; if (u >= .5 && !raz) { raz = true; S.dir = e.dir; } S.dy = -4 * u * (1 - u) * 7; S.sx = 1 - .28 * Math.sin(u * Math.PI); S.sy = 1 + .06 * Math.sin(u * Math.PI); } else { const u = Math.sin((f - .72) / .28 * Math.PI); S.dy = 0; S.sy = 1 - .09 * u; S.sx = 1 + .07 * u; } }); S.dir = e.dir; S.dy = 0; S.sx = S.sy = 1; }
        else if (e.t === 'take') { S.stan = 'zbiera'; let wzial = false; await graj(720 / v, f => { S.f = f; if (f > .55 && !wzial) { wzial = true; if (e.i >= 0) { S.brak.add(e.i); iskry(B + S.x * T + 16, B + S.y * T + 18, 10); } } }); S.stan = 'stoi'; }
        else if (e.t === 'bump') { const [a, b] = PC.RUCH[S.dir]; S.stan = 'idzie'; const f0 = S.faza; let raz = false; await graj(620 / v, f => { /* rozbieg, zderzenie ze spłaszczeniem i odbicie, które wygasa */ const q = f < .4 ? 11 * (f / .4) ** 2 : 11 * (1 - (f - .4) / .6) ** 2 * Math.cos((f - .4) / .6 * 5), u = Math.max(0, 1 - Math.abs(f - .44) / .14); if (f < .4) S.faza = f0 + f * 2.4; else S.stan = 'stoi'; S.dx = a * q; S.dy = b * q; S.sx = 1 + (a ? -.2 : .14) * u; S.sy = 1 + (a ? .1 : -.16) * u; if (f > .4 && !raz) { raz = true; iskry(B + (S.x + a * .5) * T + 16, B + (S.y + b * .5) * T + 14, 8, { k: ['#fff', '#f3b52f'] }); } }); S.dx = S.dy = 0; S.sx = S.sy = 1; S.stan = 'stoi'; }
        else if (e.t === 'loop') await graj(200 / v, () => { });
      }
    };
  };
  PC.miniaturaPlanszy = (el, task) => { const k = document.createElement('canvas'); k.width = k.height = W; rysuj(k.getContext('2d'), nowy(task), 900); el.width = el.height = W; el.getContext('2d').drawImage(k, 0, 0); };
  PC.los = los;
})(window);
