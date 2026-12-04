let sequence = 0;
const workbenches = new WeakMap();

export function mountTuningWorkbench(root, directories, { onSelect } = {}) {
  const slots = {};
  for (const name of ['directory-list', 'run-list', 'run-empty', 'detail-empty', 'run-detail',
    'run-title', 'run-status', 'run-metrics', 'workbench-status']) {
    const slot = root.querySelector('[data-' + name + ']');
    if (!slot) throw new TypeError('Missing workbench slot: ' + name);
    slots[name] = slot;
  }

  workbenches.get(root)?.();
  const doc = root.ownerDocument;
  const instance = 'msds-workbench-' + ++sequence;
  const events = new doc.defaultView.AbortController();
  let directory = directories[0];
  let record = directory?.runs[0];

  function choices(slot, group, items, selected) {
    const rows = items.map(item => {
      const label = doc.createElement('label');
      label.className = 'msds-choice-card';
      const input = doc.createElement('input');
      input.type = 'radio';
      input.name = instance + '-' + group;
      input.value = item.id;
      input.checked = item === selected;
      const body = doc.createElement('span');
      body.className = 'msds-choice-card__body';
      const name = doc.createElement('span');
      name.className = 'msds-choice-card__name';
      name.textContent = item.name;
      body.append(name);
      label.append(input, body);
      return label;
    });
    slots[slot].replaceChildren(...rows);
  }

  function renderDetail(announce = true) {
    slots['run-detail'].hidden = !record;
    slots['detail-empty'].hidden = Boolean(record);
    slots['run-title'].textContent = record?.name ?? '';
    slots['run-status'].textContent = record?.status ?? '';
    const metrics = (record?.metrics ?? []).map(({ label, value }) => {
      const row = doc.createElement('div');
      const term = doc.createElement('dt');
      const description = doc.createElement('dd');
      term.textContent = label;
      description.textContent = value;
      row.append(term, description);
      return row;
    });
    slots['run-metrics'].replaceChildren(...metrics);
    if (announce) {
      slots['workbench-status'].textContent = record ? '已选择 ' + record.name : '此目录暂无运行记录。';
      onSelect?.({ directoryId: directory?.id ?? null, runId: record?.id ?? null });
    }
  }

  function renderRuns(announce) {
    const runs = directory?.runs ?? [];
    slots['run-empty'].hidden = runs.length > 0;
    choices('run-list', 'run', runs, record);
    renderDetail(announce);
  }

  const { signal } = events;
  slots['directory-list'].addEventListener('change', event => {
    if (event.target.name !== instance + '-directory' || !event.target.checked) return;
    directory = directories.find(item => item.id === event.target.value);
    record = directory?.runs[0];
    renderRuns(true);
  }, { signal });
  slots['run-list'].addEventListener('change', event => {
    if (event.target.name !== instance + '-run' || !event.target.checked) return;
    record = directory?.runs.find(item => item.id === event.target.value);
    renderDetail();
  }, { signal });

  function cleanup() {
    if (workbenches.get(root) !== cleanup) return;
    events.abort();
    slots['directory-list'].replaceChildren();
    slots['run-list'].replaceChildren();
    slots['workbench-status'].textContent = '';
    slots['run-empty'].hidden = false;
    record = undefined;
    renderDetail(false);
    workbenches.delete(root);
  }
  workbenches.set(root, cleanup);
  choices('directory-list', 'directory', directories, directory);
  renderRuns(false);
  return cleanup;
}
