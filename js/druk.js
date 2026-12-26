/* CappyPunchCode – arkusze A4 jako SVG w milimetrach. Ten sam rysunek jest podglądem i wydrukiem; czernie są kształtami, a nie tłem, więc drukarka ich nie pominie. */
(function (g) {
  'use strict';
  const PC = g.PC = g.PC || {}, K = PC.KARTA, esc = PC.esc = s => String(s).replace(/[&<>"']/g, z => '&#' + z.charCodeAt(0) + ';');
  const w = (s, en) => { const p = s.split('|'); return en && p[1] != null ? p[1] : p[0]; };
  PC.NAZWY = ['NIC|NOTHING', 'NAPRZÓD|FORWARD', 'LEWO|LEFT', 'PRAWO|RIGHT', 'ZBIERZ|TAKE', 'POWTÓRZ|REPEAT', 'KONIEC|END', 'STOP|STOP'];
  PC.OPISY = ['nic się nie dzieje|nothing happens', 'n kroków do przodu|n steps ahead', 'obrót w lewo n razy|turn left n times', 'obrót w prawo n razy|turn right n times', 'weź to, co leży na polu|take what lies here', 'powtarzaj n razy aż do KONIEC|repeat n times until END', 'koniec powtarzania|end of the repeat', 'koniec programu|end of the program'];
  const tx = (x, y, r, s, o = '') => `<text x="${x}" y="${y}" font-size="${r}" ${o}>${esc(s)}</text>`;
  const kol = (x, y, r, pelne) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${pelne ? '#000' : '#fff'}" stroke="#000" stroke-width="${r > 2 ? .3 : .2}"/>`;
  const B = 'font-weight="700"', SR = 'text-anchor="middle"', PR = 'text-anchor="end"';
  const arkusz = (en, tytul, s) => `<svg class="a4" xmlns="http://www.w3.org/2000/svg" lang="${en ? 'en' : 'pl'}" role="img" aria-label="${esc(tytul)}" width="210mm" height="297mm" viewBox="0 0 210 297" font-family="Roboto,Arial,Helvetica,sans-serif" fill="#000"><rect width="210" height="297" fill="#fff"/>${s}</svg>`;

  const plan = (t, x, y, b, kolor) => {
    const q = b / 8; let o = `<rect x="${x}" y="${y}" width="${b}" height="${b}" fill="#fff" stroke="#000" stroke-width=".35"/>`;
    for (let i = 1; i < 8; i++) o += `<path d="M${x + i * q} ${y}v${b}M${x} ${y + i * q}h${b}" stroke="#999" stroke-width=".12"/>`;
    t.board.walls.forEach(([a, c]) => { o += `<rect x="${x + a * q}" y="${y + c * q}" width="${q}" height="${q}" fill="${kolor ? '#24684a' : '#555'}"/>`; });
    t.board.items.forEach(p => { const a = x + (p.x + .5) * q, c = y + (p.y + .5) * q; o += p.kind === 'carrot' ? `<path d="M${a - q * .28} ${c - q * .25}h${q * .56}L${a} ${c + q * .38}z" fill="${kolor ? '#f47b20' : '#fff'}" stroke="#000" stroke-width=".25"/>` : `<circle cx="${a}" cy="${c}" r="${q * .3}" fill="${kolor ? '#6fc06a' : '#fff'}" stroke="#000" stroke-width=".3"/>`; });
    if (t.goal.kind === 'reach') { const a = x + (t.goal.x + .5) * q, c = y + (t.goal.y + .5) * q; o += `<circle cx="${a}" cy="${c}" r="${q * .4}" fill="${kolor ? '#58c3d2' : '#fff'}" stroke="#000" stroke-width=".3"/><circle cx="${a}" cy="${c}" r="${q * .15}"/>`; }
    const a = x + (t.start.x + .5) * q, c = y + (t.start.y + .5) * q; return o + `<path transform="translate(${a} ${c}) rotate(${PC.DIRS.indexOf(t.start.dir) * 90})" d="M0 ${-q * .42}L${q * .36} ${q * .36}L0 ${q * .16}L${-q * .36} ${q * .36}z"/>`;
  };
  PC.rysunekPlanszy = (t, kolor = true) => `<svg viewBox="-.4 -.4 24.8 24.8" xmlns="http://www.w3.org/2000/svg">${plan(t, 0, 0, 24, kolor)}</svg>`;

  /* karta: mode, task (albo null), rows, nr, en, kolor, dopisek */
  PC.arkuszKarty = ({ mode, task, rows, nr, en, kolor, dopisek }) => {
    const kapi = mode === 'kapi', T = s => w(s, en), tytul = task ? (en ? task.title.en : task.title.pl) : T('Karta bez zadania|Card without a task'); rows = rows || Array(16).fill(0); let o = '';
    if (kolor) o += '<rect x="12" y="12" width="186" height="42.500" rx="3" fill="#fdf1cf"/>';
    o += PC.duszekSvg(13, 11.5, 20, !kolor);
    o += tx(35, 18.5, tytul.length > 26 ? 4.6 : 6, tytul, B) + tx(35, 24, 3.7, dopisek ? T(dopisek) : task && task.opis ? T(task.opis) : T('Ułóż własny program.|Write your own program.'));
    o += tx(35, 32, 3.7, T('Imiona:|Names:')) + '<path d="M50 32.400H128M141 32.400H160" stroke="#000" stroke-width=".25"/>' + tx(130.5, 32, 3.7, T('Klasa:|Class:'));
    o += tx(task ? 171 : 196, 17.5, 4.4, T('Karta|Card') + ' ' + nr, B + ' ' + PR);
    if (task) o += tx(171, 22.3, 3, (kapi ? 'Kapi ' : T('Krosno |Loom ')) + task.no, PR); else o += tx(196, 22.3, 3, kapi ? 'Kapi' : T('Krosno|Loom'), PR);
    if (task) { if (kapi) o += plan(task, 174, 12.5, 22, kolor); else for (let y = 0; y < 16; y++) for (let k = 0; k < 8; k++) o += `<rect x="${(181 + k * 1.4).toFixed(2)}" y="${(12.5 + y * 1.4).toFixed(2)}" width="1.4" height="1.4" fill="${PC.bit(task.goal.rows[y], k) ? '#000' : '#fff'}" stroke="#777" stroke-width=".1"/>`; }
    if (kapi) {
      PC.NAZWY.forEach((n, i) => { const x = 14 + (i % 4) * 46, y = 38.6 + (i >> 2) * 4.9; [0, 1, 2].forEach(k => { o += kol(x + 1 + k * 3.3, y - 1.1, 1.35, i >> (2 - k) & 1); }); o += tx(x + 11, y, 3.3, T(n) + ([1, 2, 3, 5].includes(i) ? ' n' : ''), B); });
      o += tx(13, 48.4, 3, T('n: dodaj liczby nad czarnymi polami (8, 4, 2, 1). P: zaczerń tak, aby liczba czarnych pól w wierszu była parzysta.|n: add the numbers above the black fields (8, 4, 2, 1). P: fill it so that the row has an even number of black fields.'));
    } else { o += kol(16, 38.6, 1.8, 1) + tx(20, 39.7, 3.6, T('czarne pole: nić pionowa (osnowa) na wierzchu|black field: the vertical thread (warp) is on top'), B) + kol(16, 44.2, 1.8, 0) + tx(20, 45.3, 3.6, T('puste pole: nić pozioma (wątek) na wierzchu|empty field: the horizontal thread (weft) is on top'), B); }
    o += tx(13, 52.7, 3, T('Zaczerniaj całe kółka ołówkiem 2B albo czarnym flamastrem. Karta z dziurkami: przyłóż ją do ciemnej okładki zeszytu.|Fill whole circles with a 2B pencil or a black marker. If you punch holes, hold the card against a dark cover.'));
    /* część czytana przez kamerę: zawsze czarna */
    K.rogi.forEach(([x, y], i) => { o += `<rect x="${x - 7}" y="${y - 7}" width="14" height="14"/>`; if (!i) o += `<rect x="${x - 2.5}" y="${y - 2.5}" width="5" height="5" fill="#fff"/>`; });
    PC.bityId(mode, task ? task.no : 0).forEach((b, i) => { const [x, y] = PC.srodekId(i); o += b ? `<rect x="${x - 3}" y="${y - 3}" width="6" height="6"/>` : `<rect x="${x - 2.85}" y="${y - 2.85}" width="5.7" height="5.7" fill="#fff" stroke="#000" stroke-width=".3"/>`; });
    (kapi ? '421 8421P'.replace(' ', '') : '12345678').split('').forEach((z, k) => { o += tx(PC.srodek(0, k)[0], 70, 3.8, z, B + ' ' + SR); });
    if (kapi) o += tx(PC.srodek(0, 0)[0] - 7, 70, 2.8, T('kod|code'), SR) + tx(PC.srodek(0, 3)[0] - 7, 70, 2.8, 'n', SR + ' font-style="italic"');
    for (let y = 0; y < 16; y++) { o += tx(33.5, PC.srodek(y, 0)[1] + 1.4, 4, y + 1, PR); for (let k = 0; k < 8; k++) { const [a, b] = PC.srodek(y, k); o += kol(a, b, K.r, PC.bit(rows[y], k)); } }
    return arkusz(en, tytul + ', ' + T('karta|card') + ' ' + nr, o + tx(105, 284, 2.8, 'CappyPunchCode · © 2026 CappySoft.pl', SR));
  };

  /* ściąga z językiem: instrukcje, liczby, parzystość i przykład */
  PC.arkuszJezyka = (en, kolor) => {
    const T = s => w(s, en); let o = PC.duszekSvg(12, 11, 26, !kolor, 'E') + tx(42, 24, 9, T('Język karty Kapi|The Kapi card language'), B) + tx(42, 32, 4.4, T('Jeden wiersz karty to jedna instrukcja. Kapi czyta z góry na dół.|One row of the card is one instruction. Kapi reads from top to bottom.'));
    const nag = (x, y, s) => tx(x, y, 5.4, s, B) + `<path d="M${x} ${y + 2}h${x > 100 ? 80 : x < 20 ? 186 : 80}" stroke="#000" stroke-width=".4"/>`;
    o += nag(12, 46, T('Kolumny 1–3: co zrobić|Columns 1–3: what to do'));
    PC.NAZWY.forEach((n, i) => { const y = 57 + i * 9.6; [0, 1, 2].forEach(k => { o += kol(17 + k * 9, y - 1.6, 3.4, i >> (2 - k) & 1); }); o += tx(46, y, 5, T(n), B) + tx(88, y, 4.4, T(PC.OPISY[i])); });
    o += tx(12, 134, 4, T('Przy NAPRZÓD, LEWO i PRAWO puste n znaczy 1. POWTÓRZ 0 pomija cały blok.|For FORWARD, LEFT and RIGHT an empty n means 1. REPEAT 0 skips the whole block.'));
    o += `<path d="M12 145.500h84M108 145.500h90" stroke="#000" stroke-width=".4"/>` + tx(12, 143.5, 5.4, T('Kolumny 4–7: liczba n|Columns 4–7: the number n'), B) + tx(108, 143.5, 5.4, T('Kolumna 8: parzystość|Column 8: parity'), B);
    ['8', '4', '2', '1'].forEach((z, k) => { o += tx(26 + k * 6, 152, 3.6, z, SR + ' ' + B) + tx(70 + k * 6, 152, 3.6, z, SR + ' ' + B); });
    for (let i = 0; i < 16; i++) { const x = i < 8 ? 12 : 56, y = 158 + (i % 8) * 6.6; o += tx(x + 7, y, 4.4, i, PR + ' ' + B); for (let k = 0; k < 4; k++) o += kol(x + 14 + k * 6, y - 1.5, 2.2, i >> (3 - k) & 1); }
    [T('Policz czarne pola w kolumnach 1–7.|Count the black fields in columns 1–7.'), T('Wyszło nieparzyście? Zaczerń kolumnę 8.|Is the number odd? Fill column 8.'), T('Wyszło parzyście? Zostaw ją pustą.|Is it even? Leave it empty.'), T('Gdy jedno pole zostanie źle odczytane,|If one field is misread, the count')
      , T('liczba przestanie być parzysta i błąd się wyda.|stops being even and the error shows.')].forEach((s, i) => { o += tx(108, 154 + i * 6.4, 4, s); });
    [['FWD', 3], ['FWD', 5], ['TAKE', 0]].forEach(([a, n], i) => { const b = PC.koduj(a, n), y = 191 + i * 8.6; for (let k = 0; k < 8; k++) o += kol(111 + k * 7 + (k > 2 ? 2 : 0) + (k > 6 ? 2 : 0), y - 1.6, 2.7, PC.bit(b, k)); o += tx(175, y, 4, T(PC.NAZWY[PC.OPS.indexOf(a)]) + (n ? ' ' + n : ''), B); });
    o += `<path d="M12 222h186" stroke="#000" stroke-width=".4"/>` + tx(12, 220, 5.4, T('Przykład: obejście kwadratu|Example: walking around a square'), B);
    PC.zTekstu('LOOP 4; FWD 3; RIGHT; END').slice(0, 4).forEach((b, i) => { const y = 231 + i * 9, d = PC.dekoduj(b); o += tx(17, y, 4.4, i + 1, PR); for (let k = 0; k < 8; k++) o += kol(25 + k * 8.4 + (k > 2 ? 2 : 0) + (k > 6 ? 2 : 0), y - 1.6, 3.2, PC.bit(b, k)); o += tx(102 + (i === 1 || i === 2 ? 7 : 0), y, 4.8, T(PC.NAZWY[b >> 5]) + (d.arg ? ' ' + d.arg : ''), B); });
    o += `<path d="M165 236h15v15h-15z" fill="none" stroke="#000" stroke-width=".6" stroke-dasharray="1.500 1.200"/><path d="M171 234l4 2-4 2z"/>` + PC.duszekSvg(155, 227, 13, !kolor, 'E');
    return arkusz(en, T('Język karty Kapi|The Kapi card language'), o + tx(105, 284, 2.8, 'CappyPunchCode · © 2026 CappySoft.pl', SR));
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = PC;
})(typeof window !== 'undefined' ? window : globalThis);
