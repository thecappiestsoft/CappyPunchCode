/* CappyPunchCode – 12 zadań startowych. „wzor” to program wzorcowy, „blad” to ten sam program z jedną pomyłką (karta do debugowania). */
(function (g) {
  'use strict';
  const PC = g.PC = g.PC || {}, it = (kind, l) => l.map(([x, y]) => ({ x, y, kind })), ciag = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  const kapi = (no, pl, en, opis, d) => ({ id: 'kapi-' + no, no, mode: 'kapi', title: { pl, en }, opis, ...d, wzor: PC.zTekstu(d.wzor), blad: PC.zTekstu(d.blad) });
  const w = s => s.trim().split(/\s+/).map(x => parseInt(x, 2)), obr = (b, n) => { n = (n % 8 + 8) % 8; return (b >> n | b << 8 - n) & 255; };
  const loom = (no, pl, en, opis, rows, loom, blad) => { const z = rows.slice(); z[blad[0]] ^= 128 >> blad[1]; return { id: 'krosno-' + no, no, mode: 'loom', title: { pl, en }, opis, goal: { kind: 'pattern', rows }, loom, wzor: rows.slice(), blad: z }; };
  const serce = w('00000000 01100110 11111111 11111111 01111110 00111100 00011000 00000000');
  PC.ZADANIA = [
    kapi(1, 'Do ciepłego źródła', 'To the hot spring', 'Doprowadź Kapi do źródła.|Take Kapi to the spring.', {
      board: { size: 8, walls: [[2, 2], [3, 2], [5, 6], [6, 6], [0, 7]], items: [] }, start: { x: 1, y: 4, dir: 'E' }, goal: { kind: 'reach', x: 6, y: 4 }, maxRows: 1, wzor: 'FWD 5', blad: 'FWD 4' }),
    kapi(2, 'Za rogiem', 'Around the corner', 'Źródło jest za zakrętem.|The spring is around the corner.', {
      board: { size: 8, walls: [[2, 2], [3, 2], [2, 3], [3, 3], [2, 4], [3, 4], [6, 6], [7, 6]], items: [] }, start: { x: 1, y: 6, dir: 'E' }, goal: { kind: 'reach', x: 5, y: 2 }, maxRows: 3, wzor: 'FWD 4; LEFT; FWD 4', blad: 'FWD 4; RIGHT; FWD 4' }),
    kapi(3, 'Dwie marchewki', 'Two carrots', 'Zbierz obie marchewki.|Collect both carrots.', {
      board: { size: 8, walls: [[2, 3], [2, 4], [6, 1], [6, 2], [1, 6]], items: it('carrot', [[4, 1], [4, 5]]) }, start: { x: 1, y: 1, dir: 'E' }, goal: { kind: 'collectAll' }, maxRows: 5, wzor: 'FWD 3; TAKE; RIGHT; FWD 4; TAKE', blad: 'FWD 3; TAKE; RIGHT; FWD 3; TAKE' }),
    kapi(4, 'Przez żywopłot', 'Through the hedge', 'Znajdź drogę do źródła.|Find a way to the spring.', {
      board: { size: 8, walls: [[0, 3], [1, 3], [2, 3], [2, 2], [2, 1], [2, 0], [1, 5], [2, 5], [3, 5], [4, 5], [4, 4], [4, 3], [4, 2], [4, 1], [6, 2], [7, 2]], items: [] }, start: { x: 0, y: 7, dir: 'N' }, goal: { kind: 'reach', x: 7, y: 0 }, maxRows: 7,
      wzor: 'FWD 3; RIGHT; FWD 3; LEFT; FWD 4; RIGHT; FWD 4', blad: 'FWD 3; RIGHT; FWD 2; LEFT; FWD 4; RIGHT; FWD 4' }),
    kapi(5, 'Melony w kwadracie', 'Square of melons', 'Zbierz melony z rogów. Pomoże pętla.|Collect the corner melons. A loop helps.', {
      board: { size: 8, walls: [[3, 3], [4, 3], [3, 4], [4, 4], [0, 0], [7, 7]], items: it('melon', [[5, 2], [5, 5], [2, 5], [2, 2]]) }, start: { x: 2, y: 2, dir: 'E' }, goal: { kind: 'collectAll' }, maxRows: 5, wzor: 'LOOP 4; FWD 3; TAKE; RIGHT; END', blad: 'LOOP 3; FWD 3; TAKE; RIGHT; END' }),
    kapi(6, 'Schody', 'Stairs', 'Wejdź po schodach i zbierz marchewki.|Climb the stairs and collect the carrots.', {
      board: { size: 8, walls: [[0, 5], [1, 4], [2, 3], [3, 2], [4, 1], [3, 7], [4, 6], [5, 5], [6, 4], [7, 3]], items: it('carrot', ciag(6, i => [i + 1, 6 - i])) }, start: { x: 0, y: 7, dir: 'E' }, goal: { kind: 'collectAll' }, maxRows: 7, wzor: 'LOOP 6; FWD; LEFT; FWD; TAKE; RIGHT; END', blad: 'LOOP 6; FWD; LEFT; FWD; TAKE; LEFT; END' }),
    kapi(7, 'Dookoła stawu', 'Around the pond', 'Obejdź staw. Pętla może być w pętli.|Walk around the pond. A loop can hold a loop.', {
      board: { size: 8, walls: ciag(16, i => [2 + i % 4, 2 + (i >> 2)]), items: it('carrot', [...ciag(5, i => [1, 5 - i]), ...ciag(5, i => [2 + i, 1]), ...ciag(5, i => [6, 2 + i]), ...ciag(5, i => [5 - i, 6])]) }, start: { x: 1, y: 6, dir: 'N' }, goal: { kind: 'collectAll' }, maxRows: 7, wzor: 'LOOP 4; LOOP 5; FWD; TAKE; END; RIGHT; END', blad: 'LOOP 4; LOOP 4; FWD; TAKE; END; RIGHT; END' }),
    kapi(8, 'Wielkie zbiory', 'The big harvest', 'Zbierz melony z trzech grządek.|Collect the melons from three beds.', {
      board: { size: 8, walls: [...ciag(4, i => [1 + i, 2]), ...ciag(4, i => [1 + i, 4]), [7, 0], [7, 7]], items: it('melon', ciag(15, i => [1 + i % 5, 1 + 2 * Math.floor(i / 5)])) }, start: { x: 0, y: 1, dir: 'E' }, goal: { kind: 'collectAll' }, maxRows: 11,
      wzor: 'LOOP 3; LOOP 5; FWD; TAKE; END; LEFT 2; FWD 5; LEFT; FWD 2; LEFT; END', blad: 'LOOP 3; LOOP 5; FWD; TAKE; END; LEFT 2; FWD 5; LEFT; FWD 1; LEFT; END' }),
    loom(1, 'Płótno', 'Plain weave', 'Nici na przemian: raz góra, raz dół.|Threads take turns: over, under.', ciag(16, i => i % 2 ? 0b01010101 : 0b10101010), { repeatX: 3, repeatY: 2, warp: '#f4ead2', weft: '#2f5fa8' }, [6, 3]),
    loom(2, 'Skos', 'Twill', 'Wzór przesuwa się o jedną nić, jak w dżinsie.|The pattern shifts by one thread, as in denim.', ciag(16, i => obr(0b11001100, i)), { repeatX: 3, repeatY: 2, warp: '#28407f', weft: '#efe6d3' }, [5, 2]),
    loom(3, 'Zygzak', 'Zigzag', 'Skos zawraca w połowie karty.|The twill turns back halfway down the card.', ciag(16, i => obr(0b11100000, i < 8 ? i : 16 - i)), { repeatX: 3, repeatY: 2, warp: '#f2b632', weft: '#6b2d5c' }, [9, 4]),
    loom(4, 'Serca', 'Hearts', 'Dwa serca, drugie przesunięte o pół wzoru.|Two hearts, the second shifted by half.', [...serce, ...serce.map(b => obr(b, 4))], { repeatX: 3, repeatY: 2, warp: '#cf3f2c', weft: '#f6ecd6' }, [3, 4])
  ];
  PC.przeklam = rows => { const o = rows.slice(), i = Math.min(2, PC.uzyte(rows) - 1); o[i] ^= 2; return o; }; /* jedno pole za dużo albo za mało: wykryje je parzystość */
  if (typeof module !== 'undefined' && module.exports) module.exports = PC;
})(typeof window !== 'undefined' ? window : globalThis);
