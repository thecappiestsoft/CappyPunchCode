/* cappy-a11y v1 – fragmenty ze wzorca WCAG dla aplikacji CappySoft (kopia lokalna) */

// cappy-a11y v1 – announce (dostosowane: gdy otwarte jest okno, komunikat trafia do środka, bo reszta strony jest wtedy wyłączona)
const A11Y_LIVE = {};
function announce(text, urgent = false) {
  const id = urgent ? 'a11y-alert' : 'a11y-polite';
  const el = A11Y_LIVE[id] = A11Y_LIVE[id] || document.getElementById(id);
  if (!el || !text) return;
  clearTimeout(el._t);
  el._t = setTimeout(() => {
    const host = document.querySelector('dialog[open]') || document.body;
    if (el.parentNode !== host) host.append(el);
    el.textContent = '';
    // krótka przerwa, żeby czytnik ogłosił ten sam tekst ponownie
    el._t = setTimeout(() => { el.textContent = text; }, 50);
  }, 0);
}

// cappy-a11y v1 – shortcuts (dostosowane: klawisze obsługuje aplikacja, tu jest tylko wyłącznik; 2.1.4)
const shortcuts = {
  enabled: (() => { try { return localStorage.getItem('cappy.shortcuts') !== 'off'; } catch { return true; } })(),
  setEnabled(on) {
    this.enabled = on;
    try { localStorage.setItem('cappy.shortcuts', on ? 'on' : 'off'); } catch {}
  }
};

// cappy-a11y v1 – tytuł strony z nazwą ekranu
const TYTUL = document.title;
const pageTitle = (app, screen) => { document.title = screen ? screen + ' – ' + app : document.documentElement.lang === 'en' ? app : TYTUL; };
