(() => {
  const sidebar = document.querySelector('.sidebar');
  const toggle = sidebar.querySelector('.component-nav-toggle');
  const componentLinks = document.getElementById(toggle.getAttribute('aria-controls'));
  const componentHeading = toggle.previousElementSibling;
  const sections = [...sidebar.querySelectorAll('a[href^="#"]')]
    .map(link => ({ link, section: document.getElementById(link.hash.slice(1)) }))
    .filter(({ section }) => section);
  const root = document.documentElement;
  let activeLink;
  let pendingFrame;

  function updateActiveLink() {
    pendingFrame = undefined;
    const readingLine = parseFloat(getComputedStyle(root).scrollPaddingTop) + 2;
    const atBottom = window.scrollY + root.clientHeight >= root.scrollHeight - 1;
    let active = sections.findLast(({ section }) => section.getBoundingClientRect().top <= readingLine)
      ?? sections[0];
    if (atBottom) {
      // Near the end, an anchor can be visible without reaching the reading line.
      active = sections.find(({ link, section }) =>
        link.hash === location.hash && section.getBoundingClientRect().top >= readingLine - 2 &&
        section.getBoundingClientRect().top < root.clientHeight
      ) ?? sections.at(-1);
    }
    const link = componentLinks.hidden && componentLinks.contains(active.link) ? componentHeading : active.link;
    if (link === activeLink) return;
    activeLink?.removeAttribute('aria-current');
    activeLink = link;
    activeLink.setAttribute('aria-current', 'location');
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
    return sections.some(({ link }) => link.hash === location.hash &&
      (link === componentHeading || componentLinks.contains(link)));
  }

  toggle.hidden = false;
  setExpanded(isComponentAnchor());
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
