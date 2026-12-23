import { attachOverlayScrollbar } from '../components/scrollbars/overlay.js';

(() => {
  const sidebar = document.querySelector('.sidebar');
  const sidebarViewport = sidebar.querySelector('.sidebar-viewport');
  const toggle = sidebar.querySelector('.component-nav-toggle');
  const componentLinks = document.getElementById(toggle.getAttribute('aria-controls'));
  const componentHeading = toggle.previousElementSibling;
  const catalog = document.getElementById('components');
  const sections = [...sidebar.querySelectorAll('a[href^="#"]')]
    .map(link => ({ link, section: document.getElementById(link.hash.slice(1)) }))
    .filter(({ section }) => section);
  const root = document.documentElement;
  const compactLayout = window.matchMedia('(max-width: 55rem)');
  let activeLink;
  let pendingFrame;
  let detachScrollbar;

  function syncScrollbar() {
    detachScrollbar?.();
    const [viewport, otherViewport] = compactLayout.matches
      ? [componentLinks, sidebarViewport]
      : [sidebarViewport, componentLinks];
    otherViewport.removeAttribute('tabindex');
    viewport.tabIndex = 0;
    detachScrollbar = attachOverlayScrollbar(viewport);
  }

  function updateActiveLink() {
    pendingFrame = undefined;
    const readingLine = parseFloat(getComputedStyle(root).scrollPaddingTop) + 2;
    const atBottom = window.scrollY + root.clientHeight >= root.scrollHeight - 1;
    let active = sections.findLast(({ section }) => section.getBoundingClientRect().top <= readingLine);
    if (atBottom) {
      // Near the end, an anchor can be visible without reaching the reading line.
      active = sections.find(({ link, section }) =>
        link.hash === location.hash && section.getBoundingClientRect().top >= readingLine - 2 &&
        section.getBoundingClientRect().top < root.clientHeight
      ) ?? sections.at(-1);
    }
    const category = active?.section.closest('.category');
    const link = category && (componentLinks.hidden || category.getBoundingClientRect().bottom <= readingLine)
      ? componentHeading
      : active?.link;
    if (link === activeLink) return;
    activeLink?.removeAttribute('aria-current');
    activeLink = link;
    activeLink?.setAttribute('aria-current', 'location');
  }

  function scheduleUpdate() {
    if (sections.length) pendingFrame ??= window.requestAnimationFrame(updateActiveLink);
  }

  function setExpanded(expanded) {
    componentLinks.hidden = !expanded;
    toggle.setAttribute('aria-expanded', String(expanded));
    scheduleUpdate();
  }

  function isComponentAnchor() {
    return catalog?.contains(document.getElementById(location.hash.slice(1)));
  }

  toggle.hidden = false;
  setExpanded(isComponentAnchor());
  syncScrollbar();
  compactLayout.addEventListener('change', syncScrollbar);
  toggle.addEventListener('click', () => setExpanded(componentLinks.hidden));
  if (!sections.length) return;

  componentHeading.addEventListener('click', () => setExpanded(true));
  window.addEventListener('hashchange', () => {
    if (isComponentAnchor()) setExpanded(true);
    scheduleUpdate();
  });
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('pageshow', scheduleUpdate);
  document.fonts.ready.then(scheduleUpdate);
})();
