/* node tools/ogladanie.js – zrzuty ekranów do tools/out (rzutnik 1280 × 720 i 1920 × 1080, telefon 375 × 740) */
'use strict';
const path = require('path'), fs = require('fs'); process.env.SHOTS = path.join(__dirname, 'out'); fs.mkdirSync(process.env.SHOTS, { recursive: true });
const T = require('./chrome.js');
(async () => {
  const b = await T.browser(['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream']);
  const zrob = async (r, w, h) => {
    const p = await b.tab(b.base + '?lang=pl'); await p.size(w, h); const z = async n => { await T.wait(350); await p.shot(r + '-' + n, w, h); }, kr = s => p.ev(s + ';1');
    await z('1-start'); await kr("PC.idz('zadania')"); await z('2-zadania'); await kr("PC.idz('drukuj')"); await z('3-drukuj'); await kr("PC.idz('czytaj')"); await T.wait(900); await z('4-czytaj');
    const karta = (i, rows) => kr(`PC.S.zad=PC.ZADANIA[${i}];PC.S.foto=null;PC.S.karta={...PC.pustaKarta(PC.S.zad.mode,PC.S.zad.no),rows:${rows || `PC.ZADANIA[${i}].wzor.slice()`}}`);
    await karta(5, 'PC.przeklam(PC.ZADANIA[5].wzor)'); await kr("PC.idz('sprawdz')"); await z('5-sprawdz-blad');
    await karta(7); await kr("PC.U.predkosc=1;PC.idz('wykonanie')"); await kr("document.querySelector('#b-graj').click()"); await T.wait(3000); await z('6-wykonanie'); await kr("PC.U.predkosc=4"); await p.until("document.querySelector('.wynik')", 40000); await z('7-wynik');
    await karta(1, 'PC.ZADANIA[1].blad.slice()'); await kr("PC.idz('wykonanie');document.querySelector('#b-graj').click()"); await p.until("document.querySelector('.wynik')", 20000); await z('8-zle');
    await karta(11, 'PC.ZADANIA[11].blad.slice()'); await kr("PC.U.predkosc=1;PC.idz('wykonanie');document.querySelector('#b-graj').click()"); await T.wait(5200); await z('9-krosno'); await kr("PC.U.predkosc=4"); await p.until("document.querySelector('.wynik')", 30000); await z('10-krosno-wynik');
    for (let i = 0; i < 4; i++) { await kr(`PC.S.plansza=${i};PC.idz('historia')`); if (r !== 'tv') await z('h' + i); }
    await kr("PC.idz('start');document.querySelector('[data-u=kontrast]').click();PC.idz('zadania')"); await z('k-zadania');
  };
  await Promise.all([zrob('rz', 1280, 720), zrob('tv', 1920, 1080), zrob('tel', 375, 740)]); await b.close(); process.exit(T.bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
