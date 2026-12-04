function fitAttachmentName(name, filename, view) {
  name.textContent = filename;
  const dot = filename.lastIndexOf('.');
  if (dot <= 0 || dot === filename.length - 1 || !name.clientWidth) return;

  const maxHeight = Math.ceil(3 * parseFloat(view.getComputedStyle(name).lineHeight));
  name.style.webkitLineClamp = 'none';
  if (name.scrollHeight > maxHeight) {
    const prefix = name.ownerDocument.createTextNode('');
    const suffix = name.ownerDocument.createElement('span');
    suffix.className = 'msds-chat-composer__file-suffix';
    suffix.textContent = '…' + filename.slice(dot);
    name.replaceChildren(prefix, suffix);

    const segments = new Intl.Segmenter().segment(filename.slice(0, dot));
    const stem = Array.from(segments, ({ segment }) => segment);
    let low = 0;
    let high = stem.length;
    while (low < high) {
      const count = Math.ceil((low + high) / 2);
      prefix.data = stem.slice(0, count).join('');
      if (name.scrollHeight <= maxHeight) low = count;
      else high = count - 1;
    }
    prefix.data = stem.slice(0, low).join('');
  }
  name.style.removeProperty('-webkit-line-clamp');
}

export function mountComposerAttachments(form, { input, signal, maxAttachments, onPickFiles, beforePick, onChange }) {
  const fileInput = form.querySelector('[data-composer-files]');
  const picker = form.querySelector('[data-composer-pick]');
  const list = form.querySelector('[data-composer-attachments]');
  const template = form.querySelector('[data-composer-attachment-template]');
  const hint = form.querySelector('[data-composer-attachment-limit]');
  const status = form.querySelector('[data-composer-attachment-status]');
  if ((!fileInput && !onPickFiles) || !picker || !list || !template) return;
  if (!Number.isInteger(maxAttachments) || maxAttachments < 1) throw new RangeError('Invalid attachment limit');

  const view = form.ownerDocument.defaultView;
  const { URL } = view;
  const tooltip = form.querySelector('[data-composer-attachment-tooltip]');
  const limit = `最多添加 ${maxAttachments} 个文件`;
  const previewURLs = [];
  let files = [];
  let draftVersion = 0;
  let picking = false;
  if (hint) hint.hidden = true;

  function releasePreviews() {
    for (const url of previewURLs.splice(0)) URL.revokeObjectURL(url);
  }

  function syncOverflow() {
    const start = Math.abs(list.scrollLeft);
    const end = list.scrollWidth - list.clientWidth;
    list.toggleAttribute('data-overflow-start', start > 1);
    list.toggleAttribute('data-overflow-end', end - start > 1);
  }

  function revealLatest() {
    const rtl = view.getComputedStyle(list).direction === 'rtl';
    list.scrollLeft = rtl ? -list.scrollWidth : list.scrollWidth;
  }

  function hideTooltip() {
    if (tooltip) tooltip.hidden = true;
  }

  function showTooltip(card) {
    if (!tooltip) return;
    const index = [...list.children].indexOf(card);
    const formRect = form.getBoundingClientRect();
    const listRect = list.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const visibleStart = Math.max(cardRect.left, listRect.left);
    const visibleEnd = Math.min(cardRect.right, listRect.right);
    const center = (visibleStart + visibleEnd) / 2 - formRect.left - form.clientLeft;
    tooltip.textContent = files[index].name;
    tooltip.hidden = false;
    const left = Math.min(form.clientWidth - tooltip.offsetWidth - 8, center - tooltip.offsetWidth / 2);
    tooltip.style.left = Math.max(8, left) + 'px';
    tooltip.style.top = cardRect.top - formRect.top - form.clientTop - 8 + 'px';
  }

  function fitFileNames() {
    [...list.children].forEach((card, index) => {
      if (!card.classList.contains('is-image')) fitAttachmentName(card.querySelector('[data-composer-file-name]'), files[index].name, view);
    });
  }

  function render(scrollToLatest) {
    const scroll = list.scrollLeft;
    hideTooltip();
    releasePreviews();
    const cards = files.map(file => {
      const card = template.content.firstElementChild.cloneNode(true);
      const name = card.querySelector('[data-composer-file-name]');
      const image = card.querySelector('[data-composer-file-image]');
      const remove = card.querySelector('[data-composer-remove-file]');
      name.textContent = file.name;
      if (!tooltip) card.title = file.name;
      remove.setAttribute('aria-label', `移除 ${file.name}`);
      if (file.type.startsWith('image/')) {
        const url = URL.createObjectURL(file);
        previewURLs.push(url);
        image.addEventListener('error', () => {
          image.hidden = true;
          card.classList.remove('is-image');
          fitAttachmentName(name, file.name, view);
        }, { once: true });
        image.src = url;
        image.hidden = false;
        card.classList.add('is-image');
      }
      return card;
    });
    list.replaceChildren(...cards);
    list.hidden = files.length === 0;
    fitFileNames();
    if (scrollToLatest) revealLatest();
    else list.scrollLeft = scroll;
    syncOverflow();
    picker.disabled = files.length >= maxAttachments;
    if (hint) {
      hint.textContent = picker.disabled ? limit : '';
      hint.hidden = !picker.disabled;
    }
  }

  function setFiles(entries, edited = true, scrollToLatest = true) {
    draftVersion++;
    files = Array.from(entries).slice(0, maxAttachments);
    showStatus('');
    render(scrollToLatest);
    onChange(edited);
  }

  function showStatus(message) {
    if (!status) return;
    status.textContent = message;
    status.hidden = !message;
  }

  function addFiles(selected) {
    if (!selected.length) return;
    const next = [...files, ...selected];
    setFiles(next);
    if (next.length > maxAttachments) showStatus(limit);
  }

  picker.addEventListener('click', async () => {
    if (input.disabled || picking) return;
    beforePick();
    input.focus({ preventScroll: true });
    if (!onPickFiles) {
      fileInput.click();
      return;
    }
    picking = true;
    const version = draftVersion;
    try {
      const selected = await onPickFiles({ signal });
      if (!signal.aborted && draftVersion === version) addFiles(selected ?? []);
    } catch {
      if (!signal.aborted && draftVersion === version) showStatus('无法添加附件');
    } finally {
      picking = false;
    }
  }, { signal });
  fileInput?.addEventListener('change', () => {
    const selected = Array.from(fileInput.files);
    fileInput.value = '';
    addFiles(selected);
  }, { signal });
  function findCard(node) {
    const card = node?.closest?.('li');
    return card?.parentElement === list ? card : undefined;
  }

  list.addEventListener('pointerover', event => {
    const card = findCard(event.target);
    if (card && card !== findCard(event.relatedTarget)) showTooltip(card);
  }, { signal });
  list.addEventListener('pointerout', event => {
    const card = findCard(event.target);
    if (card && card !== findCard(event.relatedTarget) && !card.contains(form.ownerDocument.activeElement)) hideTooltip();
  }, { signal });
  list.addEventListener('focusin', event => {
    const card = findCard(event.target);
    if (card) showTooltip(card);
  }, { signal });
  list.addEventListener('focusout', hideTooltip, { signal });
  list.addEventListener('scroll', () => {
    hideTooltip();
    syncOverflow();
  }, { signal, passive: true });
  const resizeObserver = new view.ResizeObserver(() => {
    hideTooltip();
    fitFileNames();
    if (!list.hasAttribute('data-overflow-end')) revealLatest();
    syncOverflow();
  });
  resizeObserver.observe(list);
  list.addEventListener('click', event => {
    const button = event.target.closest('[data-composer-remove-file]');
    if (!button) return;
    const index = [...list.children].indexOf(button.closest('li'));
    if (index === -1) return;
    const followLatest = !list.hasAttribute('data-overflow-end');
    setFiles(files.filter((_, position) => position !== index), true, followLatest);
    const next = list.children[Math.min(index, files.length - 1)]?.querySelector('[data-composer-remove-file]');
    (event.detail === 0 && next ? next : input).focus({ preventScroll: event.detail !== 0 });
  }, { signal });

  return {
    get files() { return files; },
    setFiles,
    destroy() {
      resizeObserver.disconnect();
      hideTooltip();
      releasePreviews();
      list.replaceChildren();
      list.hidden = true;
      syncOverflow();
      picker.disabled = false;
      if (hint) {
        hint.textContent = '';
        hint.hidden = true;
      }
      if (status) status.hidden = true;
    }
  };
}
