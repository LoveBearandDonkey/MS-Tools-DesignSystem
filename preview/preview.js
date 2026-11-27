import { attachOverlayScrollbar } from './components/scrollbars/overlay.js';

const root = document.documentElement;
const buttons = [...document.querySelectorAll('[data-theme-choice]')];
const defaultTheme = root.dataset.msTheme;
const activeTheme = document.querySelector('[data-theme-name]');
const activeTone = document.querySelector('[data-theme-tone]');
const tokens = document.querySelectorAll('[data-token]');
const storageKey = 'ms-tools-design-system.theme';
const aliases = JSON.parse(document.querySelector('#theme-aliases').textContent);

function storedTheme() {
  try { return localStorage.getItem(storageKey); } catch { return null; }
}
function setTheme(id) {
  const button = buttons.find(option => option.dataset.themeChoice === id);
  if (!button) return false;
  root.dataset.msTheme = id;
  for (const option of buttons) option.setAttribute('aria-pressed', String(option === button));
  activeTheme.textContent = button.textContent;
  activeTone.textContent = button.dataset.tone;
  const style = getComputedStyle(root);
  for (const node of tokens) node.textContent = style.getPropertyValue(node.dataset.token).trim().toUpperCase().replace(/^#([0-9A-F])([0-9A-F])([0-9A-F])$/, '#$1$1$2$2$3$3');
  return true;
}

const query = new URLSearchParams(location.search).get('theme');
const requestedTheme = Object.hasOwn(aliases, query) ? aliases[query] : query;
if (!setTheme(requestedTheme) && !setTheme(storedTheme())) setTheme(defaultTheme);

for (const button of buttons) {
  button.addEventListener('click', () => {
    const id = button.dataset.themeChoice;
    setTheme(id);
    try { localStorage.setItem(storageKey, id); } catch { /* Private storage may be unavailable. */ }
    const url = new URL(location.href);
    url.searchParams.set('theme', id);
    history.replaceState(history.state, '', url);
  });
}
for (const node of document.querySelectorAll('[data-preview-overlay]')) attachOverlayScrollbar(node);
for (const palette of document.querySelectorAll('[data-palette]')) {
  const prefix = palette.dataset.palette;
  palette.setAttribute('aria-label', prefix === 'trace' ? '时间线 18 色' : '内存图 18 色');
  palette.setAttribute('role', 'img');
  for (let index = 1; index <= 18; index += 1) {
    const slot = String(index).padStart(2, '0');
    const swatch = document.createElement('span');
    swatch.title = '--msi-' + prefix + '-' + slot + '-bg';
    swatch.style.background = 'var(' + swatch.title + ')';
    palette.append(swatch);
  }
}
