const className = 'msds-slider-input';
const progressProperty = '--msds-slider-input-progress';
const maskProperty = '--msds-slider-input-track-mask';

function decimalPlaces(value) {
  const [digits, exponent = '0'] = String(value).split('e');
  return Math.max(0, (digits.split('.')[1]?.length ?? 0) - Number(exponent));
}

export function mountSliderInput(element, { stepSegments, formatValue = String } = {}) {
  const part = name => element.querySelector('.' + className + '__' + name);
  const valueOnly = element.dataset.variant === 'value-only';
  const number = valueOnly ? null : part('number');
  const output = valueOnly ? part('output') : null;
  const range = part('range');
  const slider = part('slider');
  const decrement = part('decrement');
  const increment = part('increment');
  const lock = part('lock');
  if (!range || !slider || (valueOnly ? !output : !number || !decrement || !increment)) {
    throw new TypeError('Slider input requires a range and a slider wrapper, plus either an output or a number with step buttons.');
  }

  const field = number ?? range;
  const min = Number(field.min);
  const max = Number(field.max);
  const step = Number(field.step || '1');
  const segments = stepSegments ?? [{ max, step }];
  const values = [min, max, step, ...segments.flatMap(segment => [segment.max, segment.step])];
  if (!field.min || !field.max || min >= max || step <= 0 || !values.every(Number.isFinite)) {
    throw new RangeError('Slider input requires finite min < max and a positive step.');
  }

  // Integer ticks keep decimal step boundaries exact.
  const scale = 10 ** Math.max(...values.map(decimalPlaces));
  const toTicks = value => Math.round(value * scale);
  const minTicks = toTicks(min);
  const maxTicks = toTicks(max);
  const stepTicks = toTicks(step);
  if (!values.every(value => Number.isSafeInteger(toTicks(value))) ||
      !Number.isSafeInteger(maxTicks - minTicks) || (maxTicks - minTicks) % stepTicks !== 0) {
    throw new RangeError('Slider input bounds must align with the base step.');
  }

  let start = minTicks;
  const intervals = segments.map(segment => {
    const end = toTicks(segment.max);
    const stride = toTicks(segment.step);
    const count = (end - start) / stride;
    if (end <= start || stride <= 0 || stride % stepTicks !== 0 || !Number.isSafeInteger(count)) {
      throw new RangeError('Each slider segment must end on a step and use a multiple of the base step.');
    }
    const interval = { start, end, stride, count };
    start = end;
    return interval;
  });
  if (start !== maxTicks) throw new RangeError('The last slider segment must end at max.');

  const segmented = stepSegments != null;
  const document = element.ownerDocument;
  const view = document.defaultView;
  const events = new view.AbortController();
  const listener = { signal: events.signal };
  const originallyReadOnly = number?.readOnly ?? false;
  const originallyDisabled = range.disabled;
  const originalRangeStep = range.getAttribute('step');
  const rangeName = range.name;
  const originalValueText = range.getAttribute('aria-valuetext');
  let locked = lock?.getAttribute('aria-pressed') === 'true';
  const initialLocked = locked;
  const initialValue = field.hasAttribute('value') || number ? field.valueAsNumber : min;
  let value = readValue(initialValue, min);
  let committedValue;
  let resetTimer;
  let submission;

  // A segmented thumb stores a track position, and a locked range is disabled.
  // Use a hidden field to submit the displayed value in either case.
  if (valueOnly && rangeName && (segmented || lock)) {
    submission = document.createElement('input');
    submission.type = 'hidden';
    submission.name = rangeName;
    if (range.hasAttribute('form')) submission.setAttribute('form', range.getAttribute('form'));
    range.after(submission);
    if (segmented) range.removeAttribute('name');
  }

  function readValue(candidate, fallback) {
    if (!Number.isFinite(candidate)) return fallback;
    const bounded = Math.min(max, Math.max(min, candidate));
    const index = Math.round((bounded * scale - minTicks) / stepTicks);
    return (minTicks + index * stepTicks) / scale;
  }

  function sliderPosition() {
    const ticks = toTicks(value);
    const index = intervals.findIndex(interval => ticks <= interval.end);
    const interval = intervals[index];
    return index + Math.round((ticks - interval.start) / interval.stride) / interval.count;
  }

  function valueAtPosition(position) {
    const index = Math.min(Math.floor(position), intervals.length - 1);
    const interval = intervals[index];
    return (interval.start + Math.round((position - index) * interval.count) * interval.stride) / scale;
  }

  function syncSlider() {
    const position = sliderPosition();
    range.value = String(segmented ? position : value);
    slider.style.setProperty(progressProperty, 100 * position / intervals.length + '%');
    if (output) {
      const formatted = formatValue(value);
      if (output.value !== formatted) output.value = formatted;
      range.setAttribute('aria-valuetext', formatted);
    } else if (segmented) {
      range.setAttribute('aria-valuetext', String(valueAtPosition(position)));
    }
    if (number) {
      decrement.disabled = locked || originallyReadOnly || value <= min;
      increment.disabled = locked || originallyReadOnly || value >= max;
    }
    if (submission) {
      submission.value = String(value);
      submission.disabled = originallyDisabled || (!segmented && !locked);
    }
  }

  function writeValue(nextValue) {
    value = nextValue;
    if (valueOnly && segmented) value = valueAtPosition(sliderPosition());
    if (number) number.value = String(value);
    syncSlider();
  }

  function applyLock(nextLocked) {
    locked = Boolean(lock && nextLocked);
    lock?.setAttribute('aria-pressed', String(locked));
    if (number) number.readOnly = originallyReadOnly || locked;
    range.disabled = originallyDisabled || originallyReadOnly || locked;
    syncSlider();
  }

  function emitFieldEvent(type) {
    field.dispatchEvent(new view.Event(type, { bubbles: true, composed: true }));
  }

  function updateFromControl(nextValue) {
    const previousValue = value;
    writeValue(nextValue);
    if (previousValue !== value) emitFieldEvent('input');
  }

  function commitFromControl(emit = true) {
    if (committedValue === value) return;
    committedValue = value;
    if (emit) emitFieldEvent('change');
  }

  range.min = String(segmented ? 0 : min);
  range.max = String(segmented ? intervals.length : max);
  range.step = segmented ? 'any' : String(step);
  if (intervals.length > 1) {
    const stops = intervals.slice(1).map((_, index) => {
      const boundary = 100 * (index + 1) / intervals.length + '%';
      return `#000 calc(${boundary} - 2px), transparent calc(${boundary} - 2px), transparent calc(${boundary} + 2px), #000 calc(${boundary} + 2px)`;
    });
    slider.style.setProperty(maskProperty, `linear-gradient(var(--msds-slider-input-track-direction), ${stops.join(', ')})`);
  }

  number?.addEventListener('input', () => {
    const candidate = number.valueAsNumber;
    if (candidate !== readValue(candidate, value)) return;
    value = candidate;
    syncSlider();
  }, listener);
  number?.addEventListener('change', () => {
    writeValue(readValue(number.valueAsNumber, value));
    committedValue = value;
  }, listener);

  range.addEventListener('input', event => {
    const nextValue = segmented ? valueAtPosition(range.valueAsNumber) : range.valueAsNumber;
    if (valueOnly) {
      writeValue(nextValue);
    } else {
      event.stopPropagation();
      updateFromControl(nextValue);
    }
  }, listener);
  range.addEventListener('change', event => {
    if (number) event.stopPropagation();
    commitFromControl(Boolean(number));
  }, listener);
  if (segmented) {
    range.addEventListener('keydown', event => {
      const rtl = range.matches(':dir(rtl)');
      const direction = {
        ArrowUp: 1, ArrowDown: -1, ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1,
        PageUp: 10, PageDown: -10
      }[event.key];
      const position = sliderPosition();
      let nextValue;
      if (event.key === 'Home') nextValue = min;
      else if (event.key === 'End') nextValue = max;
      else if (Number.isFinite(direction)) {
        const index = direction > 0 ? Math.floor(position) : Math.ceil(position) - 1;
        const interval = intervals[index];
        nextValue = interval
          ? valueAtPosition(Math.min(index + 1, Math.max(index, position + direction / interval.count)))
          : valueAtPosition(position);
      } else return;
      event.preventDefault();
      updateFromControl(nextValue);
      commitFromControl();
    }, listener);
  }

  for (const [button, direction] of [[decrement, -1], [increment, 1]]) {
    button?.addEventListener('click', () => {
      updateFromControl(readValue((toTicks(value) + direction * stepTicks) / scale, value));
      commitFromControl();
    }, listener);
  }
  lock?.addEventListener('click', () => {
    applyLock(!locked);
    element.dispatchEvent(new view.CustomEvent('msds-slider-input-lock-change', {
      bubbles: true, composed: true, detail: { locked }
    }));
  }, listener);

  field.form?.addEventListener('reset', event => {
    view.clearTimeout(resetTimer);
    resetTimer = view.setTimeout(() => {
      if (event.defaultPrevented) return;
      const defaultValue = number ? number.valueAsNumber : Number(range.defaultValue || min);
      writeValue(readValue(defaultValue, min));
      committedValue = value;
      applyLock(initialLocked);
    }, 0);
  }, listener);

  writeValue(value);
  committedValue = value;
  applyLock(locked);
  return {
    get value() { return value; },
    setValue(nextValue) {
      writeValue(readValue(nextValue, value));
      committedValue = value;
    },
    setLocked: applyLock,
    destroy() {
      view.clearTimeout(resetTimer);
      events.abort();
      slider.style.removeProperty(progressProperty);
      slider.style.removeProperty(maskProperty);
      if (originalValueText == null) range.removeAttribute('aria-valuetext');
      else range.setAttribute('aria-valuetext', originalValueText);
      range.disabled = originallyDisabled;
      if (number) {
        number.readOnly = originallyReadOnly;
        decrement.disabled = increment.disabled = false;
      }
      if (submission) {
        submission.remove();
        if (segmented) range.name = rangeName;
      }
      if (valueOnly && segmented) {
        range.min = String(min);
        range.max = String(max);
        if (originalRangeStep == null) range.removeAttribute('step');
        else range.step = originalRangeStep;
        range.value = String(value);
      }
    }
  };
}
