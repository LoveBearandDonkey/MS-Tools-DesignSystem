const mountedQueues = new WeakMap();

export function mountChatQueue(root, { onClear, onAction, onMove, focusFallback } = {}) {
  if (mountedQueues.has(root)) return mountedQueues.get(root);
  const view = root.ownerDocument.defaultView;
  const list = root.querySelector('[data-composer-queue-list]');
  const toggle = root.querySelector('[data-composer-queue-toggle]');
  const count = root.querySelector('[data-composer-queue-count]');
  const template = root.querySelector('[data-composer-queue-template]');
  const clear = root.querySelector('[data-composer-queue-clear]');
  if (!list || !toggle || !count || !template) throw new TypeError('Expected composer queue controls');

  const events = new view.AbortController();
  const { signal } = events;
  let items = [];
  let dragged;

  function setCollapsed(collapsed) {
    root.toggleAttribute('data-collapsed', collapsed);
    toggle.setAttribute('aria-expanded', String(!collapsed));
    toggle.title = collapsed ? '展开排队消息' : '收起排队消息';
    list.hidden = collapsed;
  }

  function rowIndex(element) {
    return [...list.children].indexOf(element?.closest('li'));
  }

  function setItems(entries) {
    const active = root.ownerDocument.activeElement;
    const activeIndex = rowIndex(active);
    const activeItem = items[activeIndex];
    const canMove = Boolean(onMove && entries.length > 1);
    items = [...entries];
    const scrollTop = list.scrollTop;
    const rows = items.map(item => {
      const row = template.content.firstElementChild.cloneNode(true);
      const summary = row.querySelector('[data-composer-queue-text]');
      const label = [item.message, (item.attachments ?? []).map(file => file.name).join('、')].filter(Boolean).join(' · ');
      summary.textContent = label;
      summary.title = label;
      const handle = row.querySelector('[data-composer-queue-move]');
      handle.draggable = canMove;
      handle.disabled = !canMove;
      for (const action of row.querySelectorAll('[data-composer-queue-action]')) action.disabled = !onAction;
      return row;
    });
    list.replaceChildren(...rows);
    list.scrollTop = scrollTop;
    count.textContent = `${items.length} 条排队消息`;
    root.hidden = items.length === 0;
    if (root.hidden) {
      setCollapsed(false);
      if (root.contains(active) || activeItem) focusFallback?.focus({ preventScroll: true });
    } else if (activeItem) {
      const newIndex = items.findIndex(item => item.id === activeItem.id);
      const replacement = rows[newIndex < 0 ? Math.min(activeIndex, rows.length - 1) : newIndex];
      const buttons = [...replacement.querySelectorAll('button:enabled')];
      const match = buttons.find(button => active.hasAttribute('data-composer-queue-move')
        ? button.hasAttribute('data-composer-queue-move')
        : button.dataset.composerQueueAction === active.dataset.composerQueueAction);
      (match ?? toggle).focus({ preventScroll: newIndex === activeIndex });
    }
  }

  toggle.addEventListener('click', () => setCollapsed(!list.hidden), { signal });
  if (clear) {
    clear.disabled = !onClear;
    clear.addEventListener('click', () => onClear?.(), { signal });
  }
  list.addEventListener('click', event => {
    const action = event.target.closest('[data-composer-queue-action]');
    const item = items[rowIndex(action)];
    if (item && action) onAction?.(action.dataset.composerQueueAction, item.id);
  }, { signal });
  list.addEventListener('keydown', event => {
    if (!event.target.matches('[data-composer-queue-move]') || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
    event.preventDefault();
    const index = rowIndex(event.target);
    const next = index + (event.key === 'ArrowUp' ? -1 : 1);
    if (items[next]) onMove?.(items[index].id, next);
  }, { signal });
  list.addEventListener('dragstart', event => {
    const handle = event.target.closest('[data-composer-queue-move]:enabled');
    if (!handle) return;
    dragged = items[rowIndex(handle)];
    event.dataTransfer.setData('text/plain', '');
    event.dataTransfer.effectAllowed = 'move';
  }, { signal });
  list.addEventListener('dragover', event => {
    if (dragged && rowIndex(event.target) !== -1) event.preventDefault();
  }, { signal });
  list.addEventListener('drop', event => {
    if (!dragged) return;
    event.preventDefault();
    const index = rowIndex(event.target);
    const item = dragged;
    dragged = undefined;
    if (items[index] && items.includes(item) && items[index] !== item) onMove?.(item.id, index);
  }, { signal });
  list.addEventListener('dragend', () => { dragged = undefined; }, { signal });

  setItems([]);
  const controller = {
    setItems,
    destroy() {
      if (mountedQueues.get(root) !== controller) return;
      events.abort();
      setItems([]);
      mountedQueues.delete(root);
    }
  };
  mountedQueues.set(root, controller);
  return controller;
}
