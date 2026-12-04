import { attachOverlayScrollbar } from '../components/scrollbars/overlay.js';
import { traceColorForName } from '../components/palettes/trace.js';
import { mountChatComposer, mountChatQueue } from '../components/composer/composer.js';
import { mountSliderInput } from '../components/slider-input/slider-input.js';
import { mountNumberInput } from '../components/number-input/number-input.js';

for (const element of document.querySelectorAll('[data-preview-number-input]')) {
  mountNumberInput(element);
}

for (const element of document.querySelectorAll('[data-preview-slider-input]')) {
  const stepSegments = JSON.parse(element.dataset.previewSliderInput || 'null');
  const unit = element.dataset.previewSliderUnit;
  mountSliderInput(element, {
    stepSegments,
    formatValue: unit ? value => value + unit : undefined
  });

  if (element.hasAttribute('data-preview-slider-warning')) {
    const number = element.querySelector('.msds-slider-input__number');
    const message = element.querySelector('.msds-slider-input__message');
    const warningThreshold = Number(element.dataset.previewSliderWarning);
    const warningText = message.textContent;
    function syncWarning() {
      if (!number.validity.valid || !Number.isFinite(number.valueAsNumber)) return;
      const warning = number.valueAsNumber > warningThreshold;
      if (warning) element.dataset.state = 'warning';
      else element.removeAttribute('data-state');
      const text = warning ? warningText : '';
      if (message.textContent !== text) message.textContent = text;
    }
    number.addEventListener('input', syncWarning);
    number.addEventListener('change', syncWarning);
  }
}

const root = document.documentElement;
const fontFamilies = document.querySelectorAll('[data-font-family]');
const sidebarSections = [...document.querySelectorAll('.sidebar nav a[href^="#"]')]
  .map(link => ({ link, section: document.getElementById(link.hash.slice(1)) }))
  .filter(({ section }) => section);

if (sidebarSections.length) {
  let activeLink;
  let pendingFrame;

  function updateSidebarSection() {
    pendingFrame = undefined;
    const scrollPadding = parseFloat(getComputedStyle(root).scrollPaddingTop);
    const readingLine = scrollPadding + 2;
    const atBottom = window.scrollY + root.clientHeight >= root.scrollHeight - 1;
    const active = atBottom ? sidebarSections.at(-1) : sidebarSections.findLast(({ section }) =>
      section.getBoundingClientRect().top <= readingLine
    ) ?? sidebarSections[0];

    if (active.link === activeLink) return;
    activeLink?.removeAttribute('aria-current');
    activeLink = active.link;
    activeLink.setAttribute('aria-current', 'location');
  }

  function scheduleSidebarUpdate() {
    pendingFrame ??= window.requestAnimationFrame(updateSidebarSection);
  }

  window.addEventListener('scroll', scheduleSidebarUpdate, { passive: true });
  window.addEventListener('resize', scheduleSidebarUpdate);
  window.addEventListener('hashchange', scheduleSidebarUpdate);
  window.addEventListener('pageshow', scheduleSidebarUpdate);
  document.fonts.ready.then(scheduleSidebarUpdate);
  scheduleSidebarUpdate();
}

function syncFontFamilies() {
  const style = getComputedStyle(root);
  for (const list of fontFamilies) {
    const families = style.getPropertyValue(list.dataset.fontFamily).split(',');
    for (const [index, face] of [...list.querySelectorAll('.type-face')].entries()) {
      const family = families[index].trim();
      const fallback = list.dataset.fontFallback;
      face.style.fontFamily = family === fallback ? fallback : family + ', ' + fallback;
      face.querySelector('[data-font-name]').textContent = family.replace(/^(['"])(.*)\1$/, '$2');
    }
  }
}
syncFontFamilies();
document.addEventListener('msds-preview-theme-change', syncFontFamilies);

function readSwatchColor(color) {
  const rgb = /^rgba?\(([^)]+)\)$/.exec(color);
  const srgb = /^color\(srgb ([^)]+)\)$/.exec(color);
  if (!rgb && !srgb) return null;

  const [red, green, blue, alpha = 1] = (rgb ?? srgb)[1].split(/[,\s/]+/).map(Number);
  const scale = srgb ? 1 : 255;
  return { channels: [red / scale, green / scale, blue / scale], alpha };
}

function swatchTextColor(channels, alpha, surface) {
  const [red, green, blue] = channels.map((channel, index) => {
    const composited = channel * alpha + surface[index] * (1 - alpha);
    return composited <= 0.04045 ? composited / 12.92 : ((composited + 0.055) / 1.055) ** 2.4;
  });
  const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  const blackContrast = (luminance + 0.05) / 0.05;
  const whiteContrast = 1.05 / (luminance + 0.05);
  return blackContrast >= whiteContrast ? '#000' : '#fff';
}

for (const swatch of document.querySelectorAll('.theme-palette__swatch')) {
  const background = getComputedStyle(swatch).backgroundColor;
  const hexLabel = swatch.querySelector('[data-palette-hex]');
  const color = readSwatchColor(background);
  if (!color) {
    hexLabel.textContent = background;
    continue;
  }

  const { channels, alpha } = color;
  const hex = channels.map(channel =>
    Math.round(channel * 255).toString(16).padStart(2, '0')
  ).join('').toUpperCase();
  hexLabel.textContent = '#' + hex;
  if (alpha < 1) swatch.querySelector('[data-palette-alpha]').textContent = Number((alpha * 100).toFixed(2)) + '%';

  const surface = readSwatchColor(getComputedStyle(swatch.parentElement).backgroundColor);
  if (surface) swatch.style.setProperty('--theme-palette-label-color', swatchTextColor(channels, alpha, surface.channels));
}

const scrollViewport = document.querySelector('[data-preview-overlay]');
if (scrollViewport) {
  const contentToggle = document.querySelector('[data-preview-scroll-content]');
  const modeToggle = document.querySelector('[data-preview-scroll-mode]');
  const fullContent = scrollViewport.firstElementChild.cloneNode(true);
  const shortContent = fullContent.cloneNode(false);
  shortContent.textContent = '采集记录';
  let cleanup = attachOverlayScrollbar(scrollViewport);
  contentToggle.addEventListener('click', () => {
    const shortened = contentToggle.getAttribute('aria-pressed') !== 'true';
    scrollViewport.replaceChildren((shortened ? shortContent : fullContent).cloneNode(true));
    contentToggle.setAttribute('aria-pressed', String(shortened));
  });
  modeToggle.addEventListener('click', () => {
    if (cleanup) {
      cleanup();
      cleanup = undefined;
    } else {
      cleanup = attachOverlayScrollbar(scrollViewport);
    }
    modeToggle.setAttribute('aria-pressed', String(Boolean(cleanup)));
  });
}
for (const button of document.querySelectorAll('[data-preview-toggle]')) {
  const content = button.closest('.component-stage').querySelector('[data-preview-toggle-content]');
  button.addEventListener('click', () => {
    content.hidden = !content.hidden;
    button.setAttribute('aria-pressed', String(!content.hidden));
  });
}
for (const list of document.querySelectorAll('[data-preview-tabs]')) {
  const tabs = [...list.querySelectorAll(':scope > [role="tab"]')];
  function select(tab) {
    for (const option of tabs) {
      const selected = option === tab;
      option.setAttribute('aria-selected', String(selected));
      option.tabIndex = selected ? 0 : -1;
      document.getElementById(option.getAttribute('aria-controls')).hidden = !selected;
    }
  }
  for (const tab of tabs) tab.addEventListener('click', () => select(tab));
  list.addEventListener('keydown', event => {
    const enabled = tabs.filter(tab => !tab.disabled && !tab.hidden);
    const index = enabled.indexOf(event.target);
    if (index === -1) return;
    let next;
    switch (event.key) {
      case 'ArrowLeft': next = (index - 1 + enabled.length) % enabled.length; break;
      case 'ArrowRight': next = (index + 1) % enabled.length; break;
      case 'Home': next = 0; break;
      case 'End': next = enabled.length - 1; break;
      default: return;
    }
    event.preventDefault();
    select(enabled[next]);
    enabled[next].focus();
  });
}
for (const button of document.querySelectorAll('[data-preview-switch]')) {
  button.addEventListener('click', () => {
    button.setAttribute('aria-checked', String(button.getAttribute('aria-checked') !== 'true'));
  });
}
for (const demo of document.querySelectorAll('[data-preview-document]')) {
  const card = demo.querySelector('.msds-document-card');
  const remove = demo.querySelector('[data-preview-remove]');
  const restoredState = demo.querySelector('[data-preview-removed]');
  const restore = demo.querySelector('[data-preview-restore]');
  remove.addEventListener('click', () => {
    card.hidden = true;
    restoredState.hidden = false;
    restore.focus();
  });
  restore.addEventListener('click', () => {
    restoredState.hidden = true;
    card.hidden = false;
    remove.focus();
  });
}

const composerReferences = {
  '#': {
    label: '选择性能文件对象',
    empty: '没有匹配的上下文',
    entries: [
      ['ascend_pytorch_profiler_0.db', 'profile_dir / rank_0 / ASCEND_PROFILER_OUTPUT'],
      ['analysis.db', 'profile_dir / rank_0 / ASCEND_PROFILER_OUTPUT'],
      ['cluster_analysis.db', 'profile_dir / cluster_analysis_output'],
      ['profiler_info.json', 'profile_dir / rank_0'],
      ['aclnnEmbedding', 'profile_dir / 泳道图 / Stream 2'],
      ['aclnnMatmul_MatMulV3Common_MatMulV3', 'profile_dir / 泳道图 / Device'],
      ['hcom_allReduce__170_1_1', 'profile_dir / 泳道图 / DP Communication']
    ]
  },
  '/': {
    label: '选择指令',
    empty: '没有匹配的指令',
    entries: ['mindstudio-cpu-binding', 'customize-opencode', 'init', 'review'].map(name => [name])
  },
  '@': {
    label: '选择项目目录文件',
    empty: '没有匹配的项目文件',
    entries: [
      ['model', 'model/'], ['pipeline.py', 'model/pipeline.py'], ['transformer.py', 'model/transformer.py'],
      ['attention.py', 'model/attention.py'], ['scripts', 'scripts/'], ['train.sh', 'scripts/train.sh'],
      ['profile.sh', 'scripts/profile.sh'], ['configs', 'configs/'], ['train_config.yaml', 'configs/train_config.yaml']
    ]
  }
};

function composerReference(prefix, [name, path]) {
  return prefix + (prefix === '@' ? path : name);
}

function highlightComposerMatch(element, text, query) {
  const start = query ? text.toLowerCase().indexOf(query) : -1;
  if (start < 0) {
    element.textContent = text;
    return;
  }
  const mark = document.createElement('mark');
  mark.textContent = text.slice(start, start + query.length);
  element.append(text.slice(0, start), mark, text.slice(start + query.length));
}

function mountComposerContext(form) {
  const input = form.querySelector('[data-composer-input]');
  const highlight = form.querySelector('[data-preview-composer-highlight]');
  const picker = form.querySelector('[data-preview-composer-picker]');
  const list = picker.querySelector('[role="listbox"]');
  const empty = picker.querySelector('[data-preview-composer-empty]');
  const context = form.parentElement.querySelector('.msds-chat-composer__context');
  const task = context.querySelector('[data-preview-task]');
  const addDirectory = context.querySelector('[data-preview-directory-add]');
  const directory = context.querySelector('[data-preview-directory-chip]');
  const directoryName = context.querySelector('[data-preview-directory-name]');
  const directoryPopup = context.querySelector('[data-preview-directory-popup]');
  const placeholder = input.placeholder;
  const references = new Set(Object.entries(composerReferences).flatMap(([prefix, { entries }]) =>
    entries.map(entry => composerReference(prefix, entry))));
  let matches = [];
  let token;
  let active = -1;
  let directoryPinned = false;

  function setDirectoryPopup(open) {
    directoryPopup.hidden = !open;
    directoryName.setAttribute('aria-expanded', String(open));
  }

  function renderHighlight() {
    const fragment = document.createDocumentFragment();
    let offset = 0;
    for (const match of input.value.matchAll(/(?:^|\s)([#/@]\S+)/g)) {
      const reference = match[1];
      if (!references.has(reference)) continue;
      const start = match.index + match[0].length - reference.length;
      const mark = document.createElement('mark');
      mark.textContent = reference;
      fragment.append(input.value.slice(offset, start), mark);
      offset = start + reference.length;
    }
    if (offset) fragment.append(input.value.slice(offset));
    highlight.replaceChildren(fragment);
    input.toggleAttribute('data-highlighted', Boolean(offset));
    highlight.scrollTop = input.scrollTop;
  }

  function closePicker() {
    picker.hidden = true;
    input.removeAttribute('aria-activedescendant');
  }

  function activate(index) {
    list.children[active]?.setAttribute('aria-selected', 'false');
    active = index;
    const option = list.children[index];
    option.setAttribute('aria-selected', 'true');
    input.setAttribute('aria-activedescendant', option.id);
    const visible = picker.getBoundingClientRect();
    const row = option.getBoundingClientRect();
    if (row.top < visible.top) picker.scrollTop += row.top - visible.top;
    if (row.bottom > visible.bottom) picker.scrollTop += row.bottom - visible.bottom;
  }

  function refreshPicker() {
    const caret = input.selectionStart;
    token = input.value.slice(0, caret).match(/(?:^|\s)([#/@])([^\s#@]*)$/);
    if (caret !== input.selectionEnd || !token || (token[1] === '@' && directory.hidden)) {
      closePicker();
      return;
    }
    const prefix = token[1];
    const query = token[2].toLowerCase();
    const { label, empty: emptyText, entries } = composerReferences[prefix];
    matches = entries.filter(entry => entry.some(value => value.toLowerCase().includes(query)));
    list.setAttribute('aria-label', label);
    list.replaceChildren(...matches.map(([name, path], index) => {
      const option = document.createElement('button');
      option.type = 'button';
      option.tabIndex = -1;
      option.id = `${list.id}-${index}`;
      option.className = 'msds-chat-composer__option';
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', 'false');
      const label = document.createElement('span');
      option.title = prefix === '/' ? prefix + name : name;
      highlightComposerMatch(label, option.title, query);
      option.append(label);
      if (path) {
        const detail = document.createElement('span');
        detail.className = 'msds-chat-composer__picker-path';
        highlightComposerMatch(detail, path, query);
        option.append(detail);
      }
      return option;
    }));
    empty.textContent = emptyText;
    empty.hidden = matches.length > 0;
    picker.hidden = false;
    picker.scrollTop = 0;
    active = -1;
    if (matches.length) activate(0);
    else input.removeAttribute('aria-activedescendant');
  }

  function insertReference(index) {
    const caret = input.selectionStart;
    const start = caret - token[2].length - 1;
    const end = caret + input.value.slice(caret).match(/^[^\s#@]*/)[0].length;
    input.setRangeText(composerReference(token[1], matches[index]) + ' ', start, end, 'end');
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  function bindDirectory(bound) {
    addDirectory.hidden = bound;
    directory.hidden = !bound;
    input.placeholder = bound ? placeholder + '，输入 @ 引用项目目录文件' : placeholder;
    directoryPinned = false;
    setDirectoryPopup(false);
    (bound ? directoryName : addDirectory).focus({ preventScroll: true });
  }

  task.querySelector('[data-preview-task-remove]').addEventListener('click', () => {
    task.hidden = true;
    input.focus({ preventScroll: true });
  });
  addDirectory.addEventListener('click', () => bindDirectory(true));
  directory.querySelector('[data-preview-directory-remove]').addEventListener('click', () => bindDirectory(false));
  directoryName.addEventListener('click', () => {
    directoryPinned = !directoryPinned;
    setDirectoryPopup(directoryPinned);
  });
  directoryName.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') setDirectoryPopup(true);
  });
  directoryName.addEventListener('pointerleave', () => {
    if (!directoryPinned) setDirectoryPopup(false);
  });
  directoryName.addEventListener('blur', () => {
    directoryPinned = false;
    setDirectoryPopup(false);
  });
  directoryName.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || directoryPopup.hidden) return;
    event.preventDefault();
    directoryPinned = false;
    setDirectoryPopup(false);
  });
  input.addEventListener('input', event => {
    renderHighlight();
    if (!event.isComposing) refreshPicker();
  });
  input.addEventListener('scroll', () => { highlight.scrollTop = input.scrollTop; });
  input.addEventListener('compositionstart', closePicker);
  input.addEventListener('compositionend', refreshPicker);
  input.addEventListener('click', refreshPicker);
  input.addEventListener('blur', closePicker);
  input.addEventListener('keyup', event => {
    if (!picker.hidden && ['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) refreshPicker();
  });
  input.addEventListener('keydown', event => {
    if (picker.hidden || event.isComposing || event.keyCode === 229) return;
    if (event.key === 'Escape') closePicker();
    else if (matches.length && event.key === 'ArrowDown') activate((active + 1) % matches.length);
    else if (matches.length && event.key === 'ArrowUp') activate((active - 1 + matches.length) % matches.length);
    else if (matches.length && !event.shiftKey && ['Enter', 'Tab'].includes(event.key)) insertReference(active);
    else return;
    event.preventDefault();
  });
  picker.addEventListener('pointerdown', event => {
    if (event.target.closest('[role="option"]')) event.preventDefault();
  });
  list.addEventListener('click', event => {
    const option = event.target.closest('[role="option"]');
    if (option) insertReference([...list.children].indexOf(option));
  });
  list.addEventListener('pointerover', event => {
    const option = event.target.closest('[role="option"]');
    if (option) activate([...list.children].indexOf(option));
  });
  return () => {
    renderHighlight();
    if (!input.value) closePicker();
  };
}

for (const form of document.querySelectorAll('[data-preview-composer]')) {
  const queueElement = form.closest('.composer-example').querySelector('[data-preview-composer-queue]');
  const input = form.querySelector('[data-composer-input]');
  const syncContext = mountComposerContext(form);
  const waiting = [];
  let nextId = 0;
  let turnTimer;
  let pickImage = true;
  const composer = mountChatComposer(form, {
    async onPickFiles({ signal }) {
      if (!pickImage) {
        pickImage = true;
        return [new File([], 'ascend_mindspeed_deepseek_v4_flash_pretrain.profile_20250816123317.sh', { type: 'text/x-shellscript' })];
      }
      const response = await fetch(new URL('./example.png', import.meta.url), { signal });
      if (!response.ok) throw new Error('Could not load the example image');
      const image = await response.blob();
      pickImage = false;
      return [new File([image], 'example.png', { type: 'image/png' })];
    },
    onSend(draft) {
      if (draft.queued) {
        waiting.push({ ...draft, id: ++nextId });
        queue.setItems(waiting);
      } else startTurn();
    },
    onStop() {
      clearTimeout(turnTimer);
      composer.setState('paused');
    },
    onResume: startTurn
  });
  const queue = mountChatQueue(queueElement, {
    focusFallback: input,
    onClear() {
      waiting.length = 0;
      queue.setItems(waiting);
      input.focus({ preventScroll: true });
    },
    onAction(action, id) {
      const [draft] = waiting.splice(waiting.findIndex(item => item.id === id), 1);
      queue.setItems(waiting);
      if (action === 'send') startTurn();
      if (action === 'edit') {
        composer.setValue(draft.message);
        composer.setAttachments(draft.attachments);
        syncContext();
        input.focus({ preventScroll: true });
      }
    },
    onMove(id, index) {
      const [draft] = waiting.splice(waiting.findIndex(item => item.id === id), 1);
      waiting.splice(index, 0, draft);
      queue.setItems(waiting);
    }
  });
  form.addEventListener('submit', syncContext);
  form.querySelector('[data-composer-clear]').addEventListener('click', syncContext);

  function startTurn() {
    clearTimeout(turnTimer);
    composer.setState('responding');
    turnTimer = setTimeout(() => {
      if (!waiting.length) {
        composer.setState('idle');
        return;
      }
      waiting.shift();
      queue.setItems(waiting);
      startTurn();
    }, 6500);
  }
}

for (const examples of document.querySelectorAll('[data-preview-trace]')) {
  for (const name of ['MatMul 1', 'MatMul 2', 'AllReduce']) {
    const label = document.createElement('span');
    label.className = 'msds-trace-task';
    label.textContent = name;
    label.style.setProperty('--msds-trace-bg', traceColorForName(name).bg);
    examples.append(label);
  }
}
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
