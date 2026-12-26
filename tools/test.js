/* node tools/test.js – homografia, parser, maszyna wirtualna z 12 zadaniami, pliki, odczyt 160 sztucznych zdjęć */
'use strict';
const PC = require('../js/rdzen.js'); require('../js/zadania.js'); require('../js/odczyt.js'); const syn = require('./synteza.js'), O = PC.ODCZYT, { fork } = require('child_process');

/* część zdjęć w osobnym procesie: node tools/test.js czesc numer ile-procesów */
const RODZ = ['flamaster', 'olowek', 'dziurka', 'niedbale'], N = +process.env.ZDJECIA || 160, ZIARNO = +process.env.ZIARNO || 500;
if (process.argv[2] === 'czesc') {
  const w = {}, czasy = [], op = []; let dobre = 0, falsz = 0, brak = 0, poprawki = 0, ciche = 0;
  for (let i = +process.argv[3]; i < N; i += +process.argv[4]) {
    const r = syn.los(ZIARNO + i), rodzaj = RODZ[i % 4], z = PC.ZADANIA[i % 12], pion = i % 3 === 2, gest = i % 5 === 4 ? Array.from({ length: 16 }, () => r() * 256 | 0) : i % 20 === 7 ? Array(16).fill(0) : i % 5 === 3 ? z.blad : z.wzor, karta = { mode: z.mode, taskNo: z.no, rows: gest };
    const o = { W: pion ? 640 : 640, H: pion ? 853 : 480, pochyl: 30 * (i % 8) / 7, os: r() * 6.28, obrot: (r() - .5) * 30 + (i % 16 === 5 ? 180 : i % 16 === 9 ? 90 : 0), wypeln: .8 + r() * .17, cien: .35 * r(), brzeg: (i >> 2) % 3 === 1 ? .2 + .25 * r() : 0, jasn: .65 + .33 * r(), szum: 8 + 22 * r(), rozm: i % 3 && 1, tlo: [.15, .45, .75][i % 3], beczka: (r() - .5) * .06 };
    const s = syn(karta, rodzaj, o, r), t0 = performance.now(), q = O.czytaj(s.G, s.W, s.H); czasy.push(performance.now() - t0); w[rodzaj] = w[rodzaj] || [0, 0]; w[rodzaj][1]++;
    if (!q.karta) { brak++; op.push(`  nie znaleziono: ${i} ${rodzaj} pochylenie ${o.pochyl.toFixed(0)}° ${q.wskazowka}`); continue; }
    let zle = 0; for (let y = 0; y < 16; y++) for (let k = 0; k < 8; k++) { const a = PC.bit(gest[y], k), b = PC.bit(q.karta.rows[y], k); if (a !== b) { zle++; if (b) falsz++; if (q.karta.confidence[y][k] >= O.NIEPEWNE) ciche++; } }
    if (!zle && q.karta.mode === z.mode && q.karta.taskNo === z.no) { dobre++; w[rodzaj][0]++; } else { poprawki += zle; op.push(`  inny odczyt: ${i} ${rodzaj} pochylenie ${o.pochyl.toFixed(0)}°, pól: ${zle}, id ${q.karta.mode}${q.karta.taskNo}, próg ${q.karta.prog.toFixed(2)}`); }
  }
  process.send({ w, czasy, op, dobre, falsz, brak, poprawki, ciche }, () => process.exit(0)); return;
}
let ile = 0, bad = 0; const ok = (c, n) => { ile++; if (!c) { bad++; console.log('  BŁĄD ' + n); } }, dzial = n => console.log(n);

dzial('Homografia');
{ const r = syn.los(1); let max = 0; for (let p = 0; p < 50; p++) { const h = [1.5 + r(), .4 * (r() - .5), 40 * r(), .4 * (r() - .5), 1.5 + r(), 30 * r(), 6e-4 * (r() - .5), 6e-4 * (r() - .5)], f = (x, y) => { const w = h[6] * x + h[7] * y + 1; return [(h[0] * x + h[1] * y + h[2]) / w, (h[3] * x + h[4] * y + h[5]) / w]; }, q = O.homo(PC.KARTA.rogi, PC.KARTA.rogi.map(a => f(...a))); for (let i = 0; i < 20; i++) { const x = r() * 210, y = r() * 297, a = f(x, y), b = q(x, y); max = Math.max(max, Math.hypot(a[0] - b[0], a[1] - b[1])); } } ok(max < .5, 'błąd homografii ' + max); console.log('  50 przekształceń po 20 punktów, największy błąd ' + max.toExponential(1) + ' px'); }
{ const K = PC.KARTA, [x, y] = PC.srodek(15, 7); ok(K.x0 + 136 + 4 < 184 && x + K.r < 184 && y + K.r < 285 && K.rogi[2][1] + 7 <= 285, 'siatka i znaczniki w marginesach'); ok(PC.srodekId(0)[0] - 3 > 26 && PC.srodekId(5)[0] + 3 < 184, 'pasek ID obok znacznika'); for (const m of ['kapi', 'loom']) for (let n = 0; n < 32; n++) { const z = PC.zId(PC.bityId(m, n)); ok(z.mode === m && z.taskNo === n, 'pasek ID ' + m + n); } }

dzial('Parser');
{ PC.OPS.forEach((op, i) => { for (let a = 0; a < 16; a++) { const b = PC.koduj(op, a), d = PC.dekoduj(b); ok(d.op === op && d.arg === a && b >> 5 === i && PC.jedynki(b) % 2 === 0, `kod ${op} ${a}`); } });
  const kody = s => PC.parser(typeof s === 'string' ? PC.zTekstu(s) : s).errors.map(e => e.row + ':' + e.code).join();
  ok(kody('') === '', 'pusta karta bez błędów'); for (let k = 0; k < 8; k++) { const q = PC.zTekstu('FWD 3; TAKE'); q[1] ^= 1 << k; ok(kody(q).includes('1:PARITY'), 'przekłamane pole ' + k); }
  ok(kody('LOOP 2; LOOP 3; FWD; END; END') === '', 'pętla w pętli'); ok(kody('LOOP 2; FWD') === '0:LOOP_UNCLOSED', 'niedomknięta'); ok(kody('LOOP 2; LOOP 2; END') === '0:LOOP_UNCLOSED', 'niedomknięta zewnętrzna'); ok(kody('FWD; END') === '1:END_WITHOUT_LOOP', 'KONIEC bez pętli');
  ok(kody('LOOP 1; LOOP 1; LOOP 1; LOOP 1; END; END; END; END') === '', 'cztery poziomy'); ok(kody('LOOP 1; LOOP 1; LOOP 1; LOOP 1; LOOP 1; END; END; END; END; END') === '4:LOOP_TOO_DEEP', 'pięć poziomów'); }

dzial('Maszyna wirtualna i zadania');
{ const Z = PC.ZADANIA, T = (d = {}) => ({ board: { size: 8, walls: [], items: [{ x: 1, y: 0, kind: 'carrot' }] }, start: { x: 0, y: 0, dir: 'E' }, goal: { kind: 'collectAll' }, ...d }), u = (s, t = T()) => PC.uruchom(PC.zTekstu(s), t).stan;
  ok(Z.length === 12 && Z.filter(z => z.mode === 'kapi').length === 8, '12 zadań: 8 + 4'); ok(new Set(Z.map(z => z.mode + z.no)).size === 12 && Z.every(z => z.no >= 1 && z.no <= 31), 'numery zadań');
  Z.forEach(z => { ok(z.title.pl && z.title.en && z.opis.includes('|'), z.id + ': teksty'); ok(!!PC.czytajZadanie(JSON.parse(JSON.stringify(z))), z.id + ': przechodzi przez plik');
    if (z.mode === 'loom') { ok(!PC.roznice(z.wzor, z.goal.rows).length && PC.roznice(z.blad, z.goal.rows).length === 1, z.id + ': wzór i karta z błędem'); ok(new Set(z.goal.rows).size > 1, z.id + ': wzór niepusty'); return; }
    const a = PC.uruchom(z.wzor, z), b = PC.uruchom(z.blad, z); ok(a.ok && !a.errors.length, `${z.id}: program wzorcowy rozwiązuje zadanie (${a.stan && a.stan.status})`); ok(PC.uzyte(z.wzor) <= z.maxRows, z.id + ': wzór mieści się w limicie wierszy'); ok(!b.errors.length && !b.ok, z.id + ': karta z błędem startuje, ale nie rozwiązuje'); const p = PC.parser(PC.przeklam(z.wzor)).errors; ok(p.some(e => e.code === 'PARITY'), z.id + ': przekłamanie wykryte');
    ok(z.board.items.every(i => !PC.sciana(z.board, i.x, i.y)) && !PC.sciana(z.board, z.start.x, z.start.y), z.id + ': nic nie stoi w ścianie');
    console.log(`  ${z.id}: ${PC.uzyte(z.wzor)} wierszy, ${a.stan.steps} kroków`); });
  ok(u('FWD 0').x === 1, 'NAPRZÓD 0 = 1 krok'); ok(u('LEFT').dir === 'N' && u('RIGHT').dir === 'S' && u('LEFT 2').dir === 'W' && u('RIGHT 5').dir === 'S', 'obroty'); ok(u('FWD 9').status === 'hitWall' && u('FWD 9').x === 7, 'ściana na brzegu'); ok(u('LOOP 0; FWD 9; END; FWD 1').x === 1, 'POWTÓRZ 0 pomija blok'); ok(u('LOOP 3; LOOP 2; FWD; END; END').x === 6, 'pętle zagnieżdżone');
  ok(u('LOOP 15; LOOP 15; LOOP 15; RIGHT; END; END; END').status === 'tooManySteps', 'limit kroków'); ok(u('LOOP 15; LOOP 15; LOOP 15; RIGHT; END; END; END').steps === 500, 'dokładnie 500 kroków'); { const s = u('FWD; STOP; FWD'); ok(s.status === 'stopped' && s.x === 1, 'STOP'); } ok(u('FWD; TAKE; TAKE').collected === 1, 'zbiera raz');
  const zr = T({ goal: { kind: 'reach', x: 3, y: 0 } }); ok(PC.uruchom(PC.zTekstu('FWD 3'), zr).ok && !PC.uruchom(PC.zTekstu('FWD 5'), zr).ok, 'cel liczy się na końcu programu'); ok(PC.uruchom(PC.zTekstu('FWD; TAKE; FWD 9'), T()).ok === false, 'uderzenie w ścianę nie zalicza zadania'); ok(PC.uruchom([1, ...Array(15).fill(0)], T()).errors.length === 1, 'program z błędem nie startuje'); }
{ const m = PC.powiel(PC.ZADANIA[9].wzor, 3, 2); ok(m.length === 32 && m[0].length === 24 && m[17][9] === m[1][1], 'powielanie raportu'); }

dzial('Pliki');
{ const c = PC.pustaKarta('loom', 3), t = JSON.stringify({ version: 1, cards: [c, { mode: 'x' }, { ...c, rows: [1] }], tasks: [PC.ZADANIA[0], { id: '<b>', mode: 'kapi' }] }), p = PC.czytajPlik(t); ok(p.cards.length === 1 && p.tasks.length === 1 && p.pominiete === 3, 'dobre wpisy zostają, złe odpadają'); ok(PC.czytajPlik('{').blad === 'json' && PC.czytajPlik('{"version":2}').blad === 'format' && PC.czytajPlik('null').blad === 'format', 'zły plik'); }

(async () => {
  dzial('Odczyt sztucznych zdjęć (to nie są prawdziwe zdjęcia)');
  const ILE = 6, cz = await Promise.all(Array.from({ length: ILE }, (_, i) => new Promise(z => { let m = null; const p = fork(__filename, ['czesc', i, ILE]); p.on('message', x => { m = x; }); p.on('exit', () => z(m)); })));
  ok(cz.every(Boolean), 'wszystkie procesy skończyły'); const c2 = cz.filter(Boolean), s = k => c2.reduce((x, c) => x + c[k], 0), dobre = s('dobre'), falsz = s('falsz'), czasy = c2.flatMap(c => c.czasy); c2.forEach(c => c.op.forEach(x => console.log(x)));
  console.log(`  bez poprawek: ${dobre}/${N}, nieznalezione: ${s('brak')}, pola do poprawki: ${s('poprawki')} (bez ostrzeżenia ${s('ciche')}), puste odczytane jako pełne: ${falsz}`);
  console.log('  ' + RODZ.map(k => k + ' ' + [0, 1].map(j => c2.reduce((x, c) => x + (c.w[k] ? c.w[k][j] : 0), 0)).join('/')).join(', '));
  ok(czasy.length === N, 'wszystkie zdjęcia sprawdzone'); ok(dobre / N >= .95, 'co najmniej 95% bez poprawek'); ok(falsz / N < .1, 'mniej niż 1 fałszywe pole na 10 kart'); { /* czas mierzony osobno, gdy nic innego nie liczy */ const r = syn.los(3), z = PC.ZADANIA[7], s = syn({ mode: 'kapi', taskNo: 8, rows: z.wzor }, 'flamaster', { W: 640, H: 480, pochyl: 12, os: 1, obrot: 8, wypeln: .9, cien: .2, brzeg: 0, jasn: .9, szum: 12, rozm: 1, tlo: .4, beczka: 0 }, r), c = []; for (let i = 0; i < 40; i++) { const t0 = performance.now(); O.czytaj(s.G, 640, 480); c.push(performance.now() - t0); } c.sort((a, b) => a - b); console.log(`  czas analizy klatki 640 × 480: mediana ${c[20].toFixed(1)} ms`); ok(c[20] < 50, 'klatka poniżej 50 ms'); }
  const r = syn.los(9), tlo = new Uint8Array(640 * 480).map(() => 90 + r() * 90); ok(!O.czytaj(tlo, 640, 480).karta, 'szum to nie karta'); ok(O.czytaj(new Uint8Array(640 * 480).fill(20), 640, 480).wskazowka === 'ciemno', 'zbyt ciemno');
  { /* zasłonięty róg: karta ma zostać odrzucona, a nie zgadnięta z rysunku w nagłówku */ let zle = 0; for (let i = 0; i < 48; i++) { const z = PC.ZADANIA[i % 12], q = syn.los(70 + i), s = syn({ mode: z.mode, taskNo: z.no, rows: z.wzor }, 'flamaster', { W: 640, H: 853, pochyl: i % 5 * 5, os: q() * 6, obrot: 0, wypeln: .92, cien: .2, brzeg: 0, jasn: .9, szum: 12, rozm: 1, tlo: .4, beczka: 0 }, q), [x, y] = PC.KARTA.rogi[i >> 2 & 3], [u, v] = s.na(x, y); for (let b = -32; b < 33; b++) for (let c = -32; c < 33; c++) { const m = Math.round(v) + b, n = Math.round(u) + c; if (m >= 0 && n >= 0 && m < 853 && n < 640) s.G[m * 640 + n] = 175; } if (O.czytaj(s.G, 640, 853).karta) zle++; } ok(!zle, 'zasłonięty róg odrzucony, przyjętych: ' + zle); }
  const krata = new Uint8Array(640 * 480).map((_, i) => ((i % 640 >> 5) + (i / 640 >> 5)) % 2 ? 220 : 40); ok(!O.czytaj(krata, 640, 480).karta, 'szachownica to nie karta');
  const st = O.stabilizator(), c = PC.pustaKarta(), d = { ...c, taskNo: 2 }; ok(st(c) < 1 && st(c) < 1 && st(d) < 1 && st(d) < 1 && st(d) === 1 && st(null) === 0, 'trzy takie same klatki'); 
  console.log(bad ? `BŁĘDY: ${bad} z ${ile}` : `Wszystko w porządku: ${ile} sprawdzeń`); process.exit(bad ? 1 : 0);
})();
