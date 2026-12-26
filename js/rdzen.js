/* CappyPunchCode – karta, język Kapi (parser i maszyna wirtualna), krosno i sprawdzanie celu.
   Bez ekranu, działa też w Node. Wymiary karty w milimetrach, punkt (0, 0) to lewy górny róg kartki A4. */
(function (g) {
  'use strict';
  const PC = g.PC = g.PC || {};

  /* --- układ karty A4 --- */
  const K = PC.KARTA = {
    w: 210, h: 297, margines: 12, naglowek: 45,
    znak: 14, dziurka: 5,                               /* znacznik narożny i biały środek lewego górnego */
    rogi: [[19, 64], [191, 64], [191, 278], [19, 278]], /* środki znaczników, od lewego górnego zgodnie z zegarem */
    kol: 8, wier: 16, dx: 17, dy: 13, x0: 37, y0: 71, r: 5,
    id: { n: 6, bok: 6, x: 33, y: 60.5, dx: 8.5 }
  };
  PC.srodek = (w, k) => [K.x0 + (k + .5) * K.dx, K.y0 + (w + .5) * K.dy];
  PC.srodekId = i => [K.id.x + i * K.id.dx, K.id.y];
  /* pasek ID: kwadrat 0 = tryb, kwadraty 1–5 = numer zadania, od najmłodszego bitu */
  PC.bityId = (mode, no) => [mode === 'loom' ? 1 : 0, ...[0, 1, 2, 3, 4].map(i => no >> i & 1)];
  PC.zId = b => ({ mode: b[0] ? 'loom' : 'kapi', taskNo: b.slice(1).reduce((s, x, i) => s + (x << i), 0) });

  const bit = PC.bit = (wiersz, k) => wiersz >> (7 - k) & 1;
  PC.jedynki = b => { let n = 0; for (; b; b >>= 1) n += b & 1; return n; };
  PC.pustaKarta = (mode = 'kapi', taskNo = 0) => ({ mode, taskNo, rows: Array(16).fill(0), confidence: Array.from({ length: 16 }, () => Array(8).fill(1)), source: 'manual' });
  PC.uzyte = rows => rows.filter(Boolean).length;

  /* --- język --- */
  const OPS = PC.OPS = ['NOP', 'FWD', 'LEFT', 'RIGHT', 'TAKE', 'LOOP', 'END', 'STOP'];
  PC.MAX_KROKOW = 500; PC.MAX_PETLI = 4;
  PC.koduj = (op, arg = 0) => { const b = OPS.indexOf(op) << 5 | (arg & 15) << 1; return b | PC.jedynki(b) & 1; };
  /* 'FWD 3; LEFT; TAKE' -> 16 wierszy karty */
  PC.zTekstu = s => { const r = s.split(';').map(x => x.trim()).filter(Boolean).map(x => { const [o, a] = x.split(/\s+/); if (!OPS.includes(o)) throw new Error('nieznana instrukcja ' + o); return PC.koduj(o, +a || 0); }); if (r.length > 16) throw new Error('za długi program'); while (r.length < 16) r.push(0); return r; };
  PC.dekoduj = b => ({ op: OPS[b >> 5], arg: b >> 1 & 15 });

  PC.parser = rows => {
    const instrs = [], errors = [], stos = [], para = {};
    rows.forEach((b, row) => {
      const { op, arg } = PC.dekoduj(b); instrs.push({ row, op, arg });
      if (PC.jedynki(b) & 1) errors.push({ row, code: 'PARITY' });
      if (op === 'LOOP') { stos.push(row); if (stos.length > PC.MAX_PETLI) errors.push({ row, code: 'LOOP_TOO_DEEP' }); }
      if (op === 'END') { if (!stos.length) errors.push({ row, code: 'END_WITHOUT_LOOP' }); else { const s = stos.pop(); para[s] = row; para[row] = s; } }
    });
    stos.forEach(row => errors.push({ row, code: 'LOOP_UNCLOSED' }));
    errors.sort((a, b) => a.row - b.row);
    return { instrs, errors, para };
  };

  /* --- maszyna wirtualna --- */
  const DIRS = PC.DIRS = ['N', 'E', 'S', 'W'], RUCH = PC.RUCH = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
  PC.sciana = (board, x, y) => x < 0 || y < 0 || x >= board.size || y >= board.size || board.walls.some(w => w[0] === x && w[1] === y);
  PC.maszyna = (program, task) => {
    const board = task.board, zebrane = new Set(), I = program.instrs;
    const s = { pc: 0, x: task.start.x, y: task.start.y, dir: task.start.dir, loopStack: [], steps: 0, collected: 0, status: 'running' };
    if (program.errors.length) throw new Error('program z błędem nie startuje');
    const pomin = () => { while (s.pc < I.length && I[s.pc].op === 'NOP') s.pc++; if (s.pc >= I.length && s.status === 'running') s.status = 'done'; };
    const stan = () => ({ ...s, loopStack: s.loopStack.map(p => ({ ...p })) });
    pomin();
    return {
      stan, zebrane,
      /* jedna instrukcja; zwraca wiersz i zdarzenia do animacji */
      krok() {
        const ev = []; if (s.status !== 'running') return { row: -1, ev, stan: stan() };
        if (s.steps >= PC.MAX_KROKOW) { s.status = 'tooManySteps'; return { row: s.pc, ev, stan: stan() }; }
        const { op, arg, row } = I[s.pc]; s.steps++; let dalej = s.pc + 1;
        if (op === 'FWD') {
          for (let n = arg || 1; n > 0; n--) {
            const [dx, dy] = RUCH[s.dir], x = s.x + dx, y = s.y + dy;
            if (PC.sciana(board, x, y)) { ev.push({ t: 'bump', x, y }); s.status = 'hitWall'; break; }
            s.x = x; s.y = y; ev.push({ t: 'move', x, y });
          }
        } else if (op === 'LEFT' || op === 'RIGHT') {
          const z = op === 'LEFT' ? 3 : 1;
          for (let n = arg || 1; n > 0; n--) { s.dir = DIRS[(DIRS.indexOf(s.dir) + z) % 4]; ev.push({ t: 'turn', dir: s.dir }); }
        } else if (op === 'TAKE') {
          const i = board.items.findIndex((p, j) => p.x === s.x && p.y === s.y && !zebrane.has(j));
          if (i >= 0) { zebrane.add(i); s.collected++; } ev.push({ t: 'take', i });
        } else if (op === 'LOOP') {
          if (arg) s.loopStack.push({ start: s.pc, left: arg }); else dalej = program.para[s.pc] + 1;
          ev.push({ t: 'loop', left: arg });
        } else if (op === 'END') {
          const p = s.loopStack[s.loopStack.length - 1]; if (--p.left > 0) dalej = p.start + 1; else s.loopStack.pop();
          ev.push({ t: 'loop', left: p.left });
        } else if (op === 'STOP') s.status = 'stopped';
        if (s.status === 'running') { s.pc = dalej; pomin(); }
        return { row, ev, stan: stan() };
      }
    };
  };
  PC.uruchom = (rows, task) => { const p = PC.parser(rows); if (p.errors.length) return { errors: p.errors }; const m = PC.maszyna(p, task); while (m.stan().status === 'running') m.krok(); return { errors: [], stan: m.stan(), ok: PC.cel(task, m.stan()) }; };

  /* cel: „reach” liczy się na koniec programu, nie po drodze */
  PC.cel = (task, st) => {
    if (st.status !== 'done' && st.status !== 'stopped') return false;
    return task.goal.kind === 'reach' ? st.x === task.goal.x && st.y === task.goal.y : st.collected === task.board.items.length;
  };

  /* --- krosno --- */
  PC.powiel = (rows, rx, ry) => { const m = []; for (let y = 0; y < 16 * ry; y++) { const w = []; for (let x = 0; x < 8 * rx; x++) w.push(bit(rows[y % 16], x % 8)); m.push(w); } return m; };
  PC.roznice = (rows, wzor) => { const o = []; rows.forEach((b, w) => { for (let k = 0; k < 8; k++) if (bit(b, k) !== bit(wzor[w], k)) o.push([w, k]); }); return o; };

  /* --- pliki .cappypunch.json --- */
  const calk = (x, a, b) => Number.isInteger(x) && x >= a && x <= b, tryb = m => m === 'kapi' || m === 'loom', kolor = c => typeof c === 'string' && /^#[0-9a-f]{6}$/i.test(c);
  const napis = (x, d) => typeof x === 'string' && x.trim() ? x.trim().slice(0, 80) : d;
  PC.czytajKarte = c => {
    if (!c || !tryb(c.mode) || !calk(c.taskNo, 0, 31) || !Array.isArray(c.rows) || c.rows.length !== 16 || !c.rows.every(r => calk(r, 0, 255))) return null;
    const conf = Array.isArray(c.confidence) && c.confidence.length === 16 && c.confidence.every(w => Array.isArray(w) && w.length === 8 && w.every(v => typeof v === 'number' && v >= 0 && v <= 1));
    return { mode: c.mode, taskNo: c.taskNo, rows: c.rows.slice(), confidence: conf ? c.confidence.map(w => w.slice()) : PC.pustaKarta().confidence, source: ['camera', 'photo', 'manual'].includes(c.source) ? c.source : 'manual' };
  };
  PC.czytajZadanie = z => {
    if (!z || !tryb(z.mode) || typeof z.id !== 'string' || !/^[\w-]{1,40}$/.test(z.id) || !z.title || !z.goal) return null;
    const pl = napis(z.title.pl, napis(z.title.en, z.id)), o = { id: z.id, mode: z.mode, no: calk(z.no, 1, 31) ? z.no : 0, title: { pl, en: napis(z.title.en, pl) } }, pole = p => p && calk(p.x, 0, 7) && calk(p.y, 0, 7);
    if (calk(z.maxRows, 1, 16)) o.maxRows = z.maxRows;
    if (z.mode === 'loom') {
      if (z.goal.kind !== 'pattern' || !Array.isArray(z.goal.rows) || z.goal.rows.length !== 16 || !z.goal.rows.every(r => calk(r, 0, 255))) return null;
      const l = z.loom || {}; o.goal = { kind: 'pattern', rows: z.goal.rows.slice() };
      o.loom = { repeatX: calk(l.repeatX, 1, 6) ? l.repeatX : 3, repeatY: calk(l.repeatY, 1, 4) ? l.repeatY : 2, warp: kolor(l.warp) ? l.warp : '#f4ead2', weft: kolor(l.weft) ? l.weft : '#c8412b' }; return o;
    }
    const b = z.board, s = z.start; if (!b || b.size !== 8 || !Array.isArray(b.walls) || !Array.isArray(b.items) || b.items.length > 64 || !pole(s) || !DIRS.includes(s.dir)) return null;
    if (!b.walls.every(w => Array.isArray(w) && calk(w[0], 0, 7) && calk(w[1], 0, 7)) || !b.items.every(p => pole(p) && ['carrot', 'melon'].includes(p.kind))) return null;
    o.board = { size: 8, walls: b.walls.map(w => [w[0], w[1]]), items: b.items.map(p => ({ x: p.x, y: p.y, kind: p.kind })) }; o.start = { x: s.x, y: s.y, dir: s.dir };
    if (PC.sciana(o.board, s.x, s.y)) return null;
    if (z.goal.kind === 'reach' && pole(z.goal)) o.goal = { kind: 'reach', x: z.goal.x, y: z.goal.y }; else if (z.goal.kind === 'collectAll' && b.items.length) o.goal = { kind: 'collectAll' }; else return null;
    return o;
  };
  PC.czytajPlik = tekst => {
    let d; try { d = JSON.parse(tekst); } catch (e) { return { blad: 'json' }; }
    if (!d || d.version !== 1 || !Array.isArray(d.cards) || !Array.isArray(d.tasks)) return { blad: 'format' };
    const cards = d.cards.slice(0, 500).map(PC.czytajKarte), tasks = d.tasks.slice(0, 62).map(PC.czytajZadanie);
    return { cards: cards.filter(Boolean), tasks: tasks.filter(Boolean), pominiete: [...cards, ...tasks].filter(x => !x).length };
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = PC;
})(typeof window !== 'undefined' ? window : globalThis);
