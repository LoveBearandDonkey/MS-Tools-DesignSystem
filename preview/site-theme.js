(() => {
  const root = document.documentElement;
  const header = document.querySelector('.cann-topbar');
  const buttons = [...document.querySelectorAll('[data-theme-choice]')];
  const links = document.querySelectorAll('[data-preview-theme-link]');
  const defaultTheme = root.dataset.msTheme;
  const storageKey = 'ms-tools-design-system.theme';
  const aliases = JSON.parse(document.querySelector('#theme-aliases').textContent);

  function updateHeaderHeight() {
    root.style.setProperty('--preview-header-height', `${header.offsetHeight}px`);
  }

  updateHeaderHeight();
  new ResizeObserver(updateHeaderHeight).observe(header);

  function storedTheme() {
    try { return localStorage.getItem(storageKey); } catch { return null; }
  }

  function setTheme(id) {
    const button = buttons.find(option => option.dataset.themeChoice === id);
    if (!button) return false;
    root.dataset.msTheme = id;
    for (const option of buttons) option.setAttribute('aria-pressed', String(option.dataset.themeChoice === id));
    for (const link of links) {
      const target = new URL(link.href);
      target.searchParams.set('theme', id);
      link.href = target.href;
    }
    document.dispatchEvent(new Event('msds-preview-theme-change'));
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
})();
