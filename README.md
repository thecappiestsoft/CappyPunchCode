# CappyPunchCode – program na karcie z papieru

🌐 **Opis, zrzuty ekranu i wskazówki dla nauczycieli:** [CappyPunchCode na CappySoft.pl](https://cappysoft.pl/2026/12/26/cappypunchcode/)

Drukujesz karty, uczniowie zaczerniają na nich pola, a komputer czyta je kamerą i wykonuje zapisany program. W trybie **Kapi** kapibara chodzi po planszy, w trybie **Krosno** powstaje tkanina. Na całą klasę wystarczy jeden laptop z kamerą i drukarka.

**Aplikacja:** https://app.cappysoft.pl/CappyPunchCode/

Otwórz `index.html` albo jeden plik `dist/CappyPunchCode.html`. Nie trzeba niczego instalować ani zakładać konta. Aplikacja działa bez internetu, po polsku i po angielsku.

## Jak wygląda lekcja

1. **Drukuj:** pusta karta, gotowy program, karta z pomyłką albo z przekłamanym polem, do tego ściąga z językiem. Drukuj na A4 w skali 95–100%.
2. **Czytaj kartę:** pokaż ją kamerze, wczytaj zdjęcie albo wpisz pola ręcznie.
3. **Sprawdź:** odczytana siatka leży na zdjęciu. Każde pole można zmienić kliknięciem. Wiersz ze złą parzystością jest zaznaczony, a pola niepewne pulsują.
4. **Uruchom:** Kapi wykonuje program wiersz po wierszu. Krok to spacja, start i pauza to Enter, tempo zmieniają strzałki ← →, a R zaczyna od nowa.
5. **Historia:** cztery plansze na podsumowanie, od krosna Jacquarda do pliku.

## Język karty

Wiersz ma 8 pól: 3 na instrukcję, 4 na liczbę n i 1 na parzystość.

| Kod | Instrukcja | Działanie |
| --- | --- | --- |
| 0 | NIC | pusty wiersz |
| 1 | NAPRZÓD n | n kroków, puste n znaczy 1 |
| 2 | LEWO n | n obrotów w lewo, puste n znaczy 1 |
| 3 | PRAWO n | n obrotów w prawo, puste n znaczy 1 |
| 4 | ZBIERZ | bierze to, co leży na polu |
| 5 | POWTÓRZ n | powtarza blok n razy, 0 pomija blok |
| 6 | KONIEC | koniec bloku |
| 7 | STOP | koniec programu |

W ostatniej kolumnie zaczernia się pole tak, żeby liczba czarnych pól w wierszu była parzysta. Pętle można zagnieżdżać do 4 poziomów, a program zatrzymuje się po 500 krokach. Na krośnie czarne pole oznacza nić osnowy na wierzchu i parzystości się nie sprawdza.

## Kamera i prywatność

Kamera działa na stronie z https i na localhost. W pliku otwartym z dysku część przeglądarek jej nie udostępni, wtedy zostaje zdjęcie i ręczne wpisywanie. Obraz z kamery jest tylko w pamięci, nie jest zapisywany ani wysyłany. Przeglądarka zapamiętuje ustawienia i listę ukończonych zadań. Karty z lekcji znikają po zamknięciu strony, chyba że zapiszesz je do pliku `.cappypunch.json`.

## Testy

```
node tools/test.js
node tools/przegladarka.js
node tools/bundle.js
```

`test.js` sprawdza homografię, parser, maszynę wirtualną z 12 programami wzorcowymi i odczyt 160 obrazów kart. Drugi test przechodzi całą ścieżkę w Chrome i mierzy wydruk A4. `node tools/ogladanie.js` zapisuje zrzuty ekranów w `tools/out`.

**Obrazy kart w testach są sztuczne.** Mają pochylenie do 30°, obrót, cienie, szum, rozmycie i różne zaczernienie (flamaster, ołówek, dziurki, niedbałe), ale nie są zdjęciami prawdziwych wydruków. Nie sprawdzono jeszcze prawdziwej kamery, drukarki ani Safari.

## Budowa

Zwykłe pliki HTML, CSS i JavaScript, bez zależności. `tools/bundle.js` składa je w jeden plik.

| Plik | Zawartość |
| --- | --- |
| `js/rdzen.js` | wymiary karty, parser, maszyna wirtualna, sprawdzanie celu, pliki |
| `js/odczyt.js` | znaczniki, homografia, próbkowanie pól |
| `js/zadania.js` | 12 zadań z programem wzorcowym i wersją z pomyłką |
| `js/druk.js` | arkusze A4 jako SVG |
| `js/postac.js`, `js/plansza.js`, `js/krosno.js` | Kapi, plansza, tkanina |
| `js/historia.js`, `js/app.js` | plansze historyczne, ekrany |

Homografia i próbkowanie obrazu pochodzą z [CappyScanCheck](https://github.com/thecappiestsoft/CappyScanCheck). Znaczniki są tam inne, więc ich wykrywanie napisano od nowa.

## Źródła notek historycznych

- Jacquard, Bouchon, Falcon, Vaucanson: [Jacquard machine, Wikipedia](https://en.wikipedia.org/wiki/Jacquard_machine), [Computer Pioneers, IEEE Computer Society](https://history.computer.org/pioneers/jacquard.html)
- Babbage i Lovelace: [Computer History Museum](https://www.computerhistory.org/babbage/adalovelace/), [Bodleian Libraries](https://blogs.bodleian.ox.ac.uk/adalovelace/2018/07/26/ada-lovelace-and-the-analytical-engine/), [Note G, Wikipedia](https://en.wikipedia.org/wiki/Note_G)
- Hollerith, IBM i 80 kolumn: [IBM, The punched card](https://www.ibm.com/history/punched-card), [IBM, The origins of IBM](https://www.ibm.com/history/ctr-and-ibm), [IEEE Spectrum](https://spectrum.ieee.org/ibm-history), [Columbia University](https://www.columbia.edu/cu/computinghistory/census-tabulator.html)
- Jedna karta, jedna linia programu: [Columbia University](https://columbia.edu/cu/computinghistory/cards.html)

## English

Print the cards, let pupils fill in the fields, show a card to the camera and watch the program run: Kapi the capybara walks on a board, or a loom weaves the pattern. It works offline, with no account, in Polish and English. Camera pictures never leave the computer.

© 2026 [CappySoft.pl](https://cappysoft.pl/) · Licencja MIT. Czcionka Roboto (`fonts/`): Copyright 2011 Google Inc., licencja Apache 2.0, wybrane znaki.

## Program na Windows, macOS i Linux

Gotowe wersje, które działają bez internetu i przeglądarki, są w [wydaniach](https://github.com/thecappiestsoft/CappyPunchCode/releases/latest). Nie mają płatnego podpisu, więc przy pierwszym uruchomieniu system pokaże ostrzeżenie.

Buduje je GitHub Actions z folderu [`desktop/`](desktop): podnieś wersję w `desktop/package.json`, scal zmianę i dodaj tag z tym samym numerem, np. `v1.0.1`. Paczki trafią do szkicu wydania.
