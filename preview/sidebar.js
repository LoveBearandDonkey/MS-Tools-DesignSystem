import { attachOverlayScrollbar } from '../components/scrollbars/overlay.js';

(() => {
  const sidebar = document.querySelector('.sidebar');
  const sidebarViewport = sidebar.querySelector('.sidebar-viewport');
  const catalog = document.getElementById('components');
  const groups = [...sidebar.querySelectorAll('.component-nav-toggle')].map(toggle => ({
    toggle,
    links: document.getElementById(toggle.getAttribute('aria-controls')),
    heading: toggle.previousElementSibling
  }));
  const componentGroup = groups.find(({ links }) => links.id === 'component-nav-links');
  const componentLinks = componentGroup.links;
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
    let active = sections.findLast(({ section }) => {
      const margin = parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
      return section.getBoundingClientRect().top <= readingLine + margin;
    });
    if (atBottom) {
      // Near the end, an anchor can be visible without reaching the reading line.
      active = sections.find(({ link, section }) =>
        link.hash === location.hash && section.getBoundingClientRect().top >= readingLine - 2 &&
        section.getBoundingClientRect().top < root.clientHeight
      ) ?? sections.at(-1);
    }
    const category = active?.section.closest('.category');
    const collapsedGroup = active && groups.find(({ links }) => links.hidden && links.contains(active.link));
    const link = category && category.getBoundingClientRect().bottom <= readingLine
      ? componentGroup.heading
      : collapsedGroup?.heading ?? active?.link;
    if (link === activeLink) return;
    activeLink?.removeAttribute('aria-current');
    activeLink = link;
    activeLink?.setAttribute('aria-current', 'location');
  }

  function scheduleUpdate() {
    if (sections.length) pendingFrame ??= window.requestAnimationFrame(updateActiveLink);
  }

  function setExpanded({ links, toggle }, expanded) {
    links.hidden = !expanded;
    toggle.setAttribute('aria-expanded', String(expanded));
    scheduleUpdate();
  }

  function isGroupAnchor(group) {
    if (group === componentGroup) return catalog?.contains(document.getElementById(location.hash.slice(1)));
    const { heading, links } = group;
    return sections.some(({ link }) => link.hash === location.hash &&
      (link === heading || links.contains(link)));
  }

  for (const group of groups) {
    group.toggle.hidden = false;
    setExpanded(group, isGroupAnchor(group));
    group.toggle.addEventListener('click', () => setExpanded(group, group.links.hidden));
    group.heading.addEventListener('click', () => setExpanded(group, true));
  }
  syncScrollbar();
  compactLayout.addEventListener('change', syncScrollbar);
  if (!sections.length) return;

  window.addEventListener('hashchange', () => {
    const group = groups.find(isGroupAnchor);
    if (group) setExpanded(group, true);
    scheduleUpdate();
  });
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('pageshow', scheduleUpdate);
  document.fonts.ready.then(scheduleUpdate);
})();
