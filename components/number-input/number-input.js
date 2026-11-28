export function mountNumberInput(element) {
  const field = element.querySelector('.msds-number-input__field');
  const decrement = element.querySelector('.msds-number-input__decrement');
  const increment = element.querySelector('.msds-number-input__increment');
  if (field?.type !== 'number' || !decrement || !increment) {
    throw new TypeError('Number input requires a numeric field and two step buttons.');
  }

  const view = element.ownerDocument.defaultView;
  const events = new view.AbortController();
  const listener = { signal: events.signal };
  const buttons = [[decrement, -1], [increment, 1]];
  const initiallyDisabled = buttons.map(([button]) => button.disabled);
  let resetTimer;

  function sync() {
    const cannotStep = field.readOnly || field.disabled || field.step === 'any';
    const probe = field.cloneNode(false);
    for (const [index, [button, direction]] of buttons.entries()) {
      if (cannotStep || initiallyDisabled[index]) {
        button.disabled = true;
        continue;
      }
      probe.value = field.value;
      probe.stepUp(direction);
      button.disabled = probe.value === field.value;
    }
  }

  for (const [button, direction] of buttons) {
    button.addEventListener('click', () => {
      if (field.readOnly || field.matches(':disabled') || field.step === 'any') return;
      const previousValue = field.value;
      field.stepUp(direction);
      if (field.value === previousValue) return;
      field.dispatchEvent(new view.Event('input', { bubbles: true, composed: true }));
      field.dispatchEvent(new view.Event('change', { bubbles: true }));
    }, listener);
  }
  field.addEventListener('input', sync, listener);
  field.addEventListener('change', sync, listener);
  field.form?.addEventListener('reset', () => {
    view.clearTimeout(resetTimer);
    resetTimer = view.setTimeout(sync, 0);
  }, listener);

  sync();
  return {
    sync,
    destroy() {
      view.clearTimeout(resetTimer);
      events.abort();
      buttons.forEach(([button], index) => { button.disabled = initiallyDisabled[index]; });
    }
  };
}
