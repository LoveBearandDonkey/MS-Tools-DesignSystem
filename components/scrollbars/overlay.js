const attached = new WeakMap();

/**
 * Attach a visual thumb to a native vertical scroller. Use a direct child
 * viewport and wrap its scrollable content so size changes can be observed.
 * Returns the cleanup function.
 */
export function attachOverlayScrollbar(viewport) {
  if (attached.has(viewport)) return attached.get(viewport);

  const host = viewport.parentElement;
  if (!host?.classList.contains('msds-overlay-scrollbar') ||
      !viewport.classList.contains('msds-overlay-scrollbar__viewport') ||
      !viewport.firstElementChild) {
    throw new TypeError('Expected a .msds-overlay-scrollbar host, a direct viewport and a content wrapper.');
  }

  const view = viewport.ownerDocument.defaultView;
  const track = viewport.ownerDocument.createElement('div');
  const thumb = viewport.ownerDocument.createElement('div');
  track.className = 'msds-overlay-scrollbar__track';
  track.hidden = true;
  track.setAttribute('aria-hidden', 'true');
  thumb.className = 'msds-overlay-scrollbar__thumb';
  track.append(thumb);
  host.append(track);
  host.setAttribute('data-msds-overlay-ready', '');

  const events = new view.AbortController();
  let frame = 0;
  let hideTimer = 0;
  let hovering = false;

  function update() {
    frame = 0;
    const height = viewport.clientHeight;
    const range = viewport.scrollHeight - height;
    track.hidden = !height || range <= 1;
    if (track.hidden) return;

    const size = Math.min(height, Math.max(28, height ** 2 / viewport.scrollHeight));
    const progress = Math.min(1, Math.max(0, viewport.scrollTop / range));
    track.style.top = (viewport.offsetTop + viewport.clientTop) + 'px';
    track.style.height = height + 'px';
    thumb.style.height = size + 'px';
    thumb.style.top = (progress * (height - size)) + 'px';
  }

  function schedule() {
    if (!frame) frame = view.requestAnimationFrame(update);
  }

  function showTemporarily() {
    schedule();
    track.classList.add('is-visible');
    view.clearTimeout(hideTimer);
    hideTimer = view.setTimeout(() => {
      if (!hovering) track.classList.remove('is-visible');
    }, 800);
  }

  const { signal } = events;
  viewport.addEventListener('scroll', showTemporarily, { signal, passive: true });
  viewport.addEventListener('mouseenter', () => {
    hovering = true;
    showTemporarily();
  }, { signal });
  viewport.addEventListener('mouseleave', () => {
    hovering = false;
    track.classList.remove('is-visible');
  }, { signal });

  const observer = new view.ResizeObserver(schedule);
  observer.observe(viewport);
  let content = viewport.firstElementChild;
  observer.observe(content);
  const changes = new view.MutationObserver(() => {
    const nextContent = viewport.firstElementChild;
    if (content !== nextContent) {
      if (content) observer.unobserve(content);
      content = nextContent;
      if (content) observer.observe(content);
    }
    schedule();
  });
  changes.observe(viewport, { childList: true });
  schedule();

  function cleanup() {
    if (attached.get(viewport) !== cleanup) return;
    events.abort();
    observer.disconnect();
    changes.disconnect();
    view.cancelAnimationFrame(frame);
    view.clearTimeout(hideTimer);
    track.remove();
    host.removeAttribute('data-msds-overlay-ready');
    attached.delete(viewport);
  }

  attached.set(viewport, cleanup);
  return cleanup;
}
