import { mountComposerAttachments } from './attachments.js';
export { mountChatQueue } from './queue.js';

const mounted = new WeakMap();

export function mountChatComposer(form, { onSend, onStop, onResume, onVoice, onChoice, onPickFiles, maxAttachments = 8 } = {}) {
  if (mounted.has(form)) return mounted.get(form);
  const view = form.ownerDocument.defaultView;
  const input = form.querySelector('[data-composer-input]');
  const submit = form.querySelector('[data-composer-submit]');
  if (!input || !submit) throw new TypeError('Expected composer input and submit controls');

  const clear = form.querySelector('[data-composer-clear]');
  const divider = form.querySelector('[data-composer-divider]');
  const voice = form.querySelector('[data-composer-voice]');
  const status = form.querySelector('[data-composer-status]');
  const choices = [...form.querySelectorAll('[data-composer-choice]')];
  const selected = choice => (choice.getAttribute('role') === 'option'
    ? choice.getAttribute('aria-selected') : choice.getAttribute('aria-pressed')) === 'true';
  const events = new view.AbortController();
  const { signal } = events;
  const menus = [...form.querySelectorAll('[data-composer-menu]')].map(wrapper => ({
    wrapper,
    trigger: wrapper.querySelector('[data-composer-trigger]'),
    popup: wrapper.querySelector('[data-composer-popup]'),
    label: wrapper.querySelector('[data-composer-label]'),
    options: [...wrapper.querySelectorAll('[data-composer-choice], [data-composer-pick]')]
  }));
  let state = 'idle';
  let editedDuringResponse = false;
  let lastWidth;
  let openMenu;
  const attachments = mountComposerAttachments(form, {
    input, signal, maxAttachments, onPickFiles,
    beforePick: closeMenu,
    onChange(edited) {
      if (edited && state === 'responding') editedDuringResponse = true;
      syncActions();
    }
  });

  function closeMenu() {
    if (!openMenu) return;
    const { popup, trigger } = openMenu;
    openMenu = undefined;
    popup.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
  }

  function showMenu(menu) {
    closeMenu();
    openMenu = menu;
    menu.popup.hidden = false;
    menu.trigger.setAttribute('aria-expanded', 'true');
    const options = menu.options.filter(option => !option.disabled);
    (options.find(selected) ?? options[0] ?? menu.popup).focus({ preventScroll: true });
  }

  for (const menu of menus) {
    const { wrapper, trigger } = menu;
    trigger.addEventListener('click', () => {
      if (openMenu === menu) closeMenu();
      else showMenu(menu);
    }, { signal });
    wrapper.addEventListener('focusout', event => {
      if (openMenu === menu && !wrapper.contains(event.relatedTarget)) closeMenu();
    }, { signal });
    wrapper.addEventListener('keydown', event => {
      const { key } = event;
      const options = menu.options.filter(option => !option.disabled);
      if (key === 'Escape' && openMenu === menu) {
        event.preventDefault();
        closeMenu();
        trigger.focus({ preventScroll: true });
        return;
      }
      if (key === 'Enter' && openMenu === menu && options.includes(event.target)) {
        event.preventDefault();
        event.target.click();
        return;
      }
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(key)) return;
      if (openMenu !== menu && !key.startsWith('Arrow')) return;
      event.preventDefault();
      if (openMenu !== menu) {
        showMenu(menu);
        return;
      }
      if (!options.length) return;
      const current = options.indexOf(event.target);
      const step = key === 'ArrowUp' ? -1 : 1;
      const next = key === 'Home' ? 0 : key === 'End' ? options.length - 1
        : (current + step + options.length) % options.length;
      options[next]?.focus();
    }, { signal });
  }
  if (menus.length) {
    form.ownerDocument.addEventListener('pointerdown', event => {
      if (openMenu && !openMenu.wrapper.contains(event.target)) closeMenu();
    }, { signal });
  }

  function resizeInput() {
    input.style.removeProperty('height');
    if (input.value) input.style.height = input.scrollHeight + 'px';
  }

  function syncActions() {
    const hasInput = Boolean(input.value || attachments?.files.length);
    const emptyAction = { idle: 'send', responding: 'stop', paused: 'resume' };
    const action = hasInput ? 'send' : emptyAction[state];
    const labels = { stop: '停止回答', resume: '继续回答', send: state === 'responding' ? '排队发送' : '发送' };
    const available = { send: onSend && (input.value.trim() || attachments?.files.length), stop: onStop, resume: onResume };
    submit.dataset.action = action;
    submit.title = labels[action];
    submit.setAttribute('aria-label', labels[action]);
    submit.disabled = input.disabled || !available[action];
    if (clear) clear.hidden = !hasInput || input.disabled;
    if (divider) divider.hidden = !hasInput || input.disabled;
    if (voice) voice.disabled = !onVoice || input.disabled;
    form.toggleAttribute('data-flowing', state === 'responding' && !editedDuringResponse);
  }

  function setValue(value) {
    input.value = value;
    resizeInput();
    syncActions();
  }

  function setState(nextState) {
    if (!['idle', 'responding', 'paused'].includes(nextState)) throw new TypeError('Invalid composer state: ' + nextState);
    state = nextState;
    if (state === 'responding') editedDuringResponse = false;
    if (status) status.textContent = state === 'responding' ? '正在回答' : state === 'paused' ? '回答已停止' : '';
    syncActions();
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (submit.disabled) return;
    if (submit.dataset.action === 'stop') {
      onStop();
      return;
    }
    if (submit.dataset.action === 'resume') {
      onResume();
      return;
    }
    const selection = Object.fromEntries(choices.filter(selected)
      .map(choice => [choice.dataset.composerChoice, choice.value]));
    const payload = { ...selection, message: input.value.trim(), queued: state === 'responding' };
    if (attachments) payload.attachments = [...attachments.files];
    const accepted = onSend(payload);
    if (accepted === false) return;
    attachments?.setFiles([], false);
    setValue('');
    input.focus({ preventScroll: true });
  }, { signal });

  input.addEventListener('input', () => {
    if (state === 'responding') editedDuringResponse = true;
    resizeInput();
    syncActions();
  }, { signal });
  input.addEventListener('keydown', event => {
    if (event.defaultPrevented || event.key !== 'Enter' || event.shiftKey || event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    if (submit.dataset.action === 'send' && !submit.disabled) form.requestSubmit(submit);
  }, { signal });
  clear?.addEventListener('click', () => {
    attachments?.setFiles([]);
    setValue('');
    input.scrollTop = 0;
    input.focus();
  }, { signal });
  voice?.addEventListener('click', () => onVoice?.(), { signal });
  for (const choice of choices) {
    choice.addEventListener('click', () => {
      const menu = menus.find(item => item.options.includes(choice));
      if (menu) {
        closeMenu();
        input.focus({ preventScroll: true });
      }
      if (selected(choice)) return;
      const group = choice.dataset.composerChoice;
      for (const option of choices.filter(item => item.dataset.composerChoice === group)) {
        const attribute = option.getAttribute('role') === 'option' ? 'aria-selected' : 'aria-pressed';
        option.setAttribute(attribute, String(option === choice));
      }
      if (menu) menu.label.textContent = choice.querySelector('span').textContent;
      onChoice?.(group, choice.value);
    }, { signal });
  }

  const observer = new view.ResizeObserver(() => {
    const width = input.clientWidth;
    if (width === lastWidth) return;
    lastWidth = width;
    resizeInput();
  });
  observer.observe(input);
  resizeInput();
  syncActions();

  const controller = {
    setState,
    setValue,
    setAttachments(files) { attachments?.setFiles(files); },
    destroy() {
      if (mounted.get(form) !== controller) return;
      closeMenu();
      events.abort();
      attachments?.destroy();
      observer.disconnect();
      input.style.removeProperty('height');
      form.removeAttribute('data-flowing');
      mounted.delete(form);
    }
  };
  mounted.set(form, controller);
  return controller;
}
