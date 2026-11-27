// Lifted from ascend-hardware-map/memory-reuse-analysis.html at 776e1f1.
const tensorColorSlots = {
  load: '12',
  compute: '07',
  store: '08',
  bias: '11',
  scratch: '04'
};
const buffers = [['UB', 284], ['L1', 512], ['L0C', 128]];
const tensors = [
  { name: 'xGm_in', buffer: 'UB', offset: 0, size: 64, start: 2, end: 40, kind: 'load' },
  { name: 'wGm_in', buffer: 'UB', offset: 64, size: 96, start: 3, end: 58, kind: 'load' },
  { name: 'biasUb', buffer: 'UB', offset: 160, size: 16, start: 10, end: 30, kind: 'bias' },
  { name: 'cUb_fp32', buffer: 'UB', offset: 176, size: 64, start: 62, end: 92, kind: 'compute' },
  { name: 'reluUb', buffer: 'UB', offset: 64, size: 64, start: 78, end: 104, kind: 'compute', previous: 'wGm_in' },
  { name: 'yUb_out', buffer: 'UB', offset: 0, size: 64, start: 94, end: 118, kind: 'store', previous: 'xGm_in' },
  { name: 'scratchUb', buffer: 'UB', offset: 176, size: 32, start: 96, end: 112, kind: 'scratch', previous: 'cUb_fp32' },
  { name: 'cMatrix', buffer: 'L0C', offset: 0, size: 128, start: 6, end: 74, kind: 'compute' },
  { name: 'wL1_stage', buffer: 'L1', offset: 0, size: 256, start: 1, end: 60, kind: 'load' },
  { name: 'aL1_stage', buffer: 'L1', offset: 0, size: 256, start: 64, end: 110, kind: 'scratch', previous: 'wL1_stage' }
];
const boundaryTouches = [
  { address: 64, start: 3, end: 40, names: 'xGm_in / wGm_in' },
  { address: 160, start: 10, end: 30, names: 'wGm_in / biasUb' }
];

export function renderMemoryReuseChart() {
  const left = 48;
  const right = 480;
  const top = 24;
  const bandHeight = 84;
  const bandGap = 12;
  const bottom = top + buffers.length * bandHeight + (buffers.length - 1) * bandGap;
  const x = order => left + order / 120 * (right - left);
  const fixed = value => Math.round(value * 10) / 10;
  const bands = new Map(buffers.map(([name, capacity], index) => [
    name, { capacity, y: top + index * (bandHeight + bandGap) }
  ]));
  const boxes = new Map(tensors.map(tensor => {
    const band = bands.get(tensor.buffer);
    return [tensor.name, {
      x: fixed(x(tensor.start)),
      y: fixed(band.y + tensor.offset / band.capacity * bandHeight),
      width: fixed(x(tensor.end) - x(tensor.start)),
      height: Math.max(8, fixed(tensor.size / band.capacity * bandHeight))
    }];
  }));

  const guides = [];
  for (const order of [0, 30, 60, 90, 120]) {
    const tick = x(order);
    guides.push(`<path class="reuse-chart-grid" d="M${tick} ${top}V${bottom}"></path>`);
    guides.push(`<text class="reuse-chart-axis" x="${tick}" y="${bottom + 15}" text-anchor="middle">#${order}</text>`);
  }
  for (const [name, band] of bands) {
    for (const offset of [0, bandHeight / 2, bandHeight]) {
      guides.push(`<path class="reuse-chart-grid" d="M${left} ${band.y + offset}H${right}"></path>`);
    }
    guides.push(`<text class="reuse-chart-axis" x="40" y="${band.y + 13}" text-anchor="end">${name}</text>`);
    guides.push(`<text class="reuse-chart-axis" x="40" y="${band.y + 27}" text-anchor="end">${band.capacity} KB</text>`);
  }

  const blocks = tensors.map(tensor => {
    const box = boxes.get(tensor.name);
    const address = tensor.offset + '–' + (tensor.offset + tensor.size) + ' KB';
    const lifetime = '#' + tensor.start + '–#' + tensor.end;
    const source = tensor.previous ? '，复用 ' + tensor.previous : '';
    const title = `${tensor.name} · ${tensor.buffer} ${address} · ${lifetime}${source}`;
    const label = box.width > 42 && box.height > 13
      ? `<text class="reuse-chart-block-label" x="${box.x + 5}" y="${box.y + 12}">${tensor.name}</text>`
      : '';
    return `<g class="reuse-chart-tensor">
  <title>${title}</title>
  <rect x="${box.x}" y="${box.y}" width="${box.width}" height="${box.height}" rx="4" fill="var(--msi-memory-${tensorColorSlots[tensor.kind]}-bg)"></rect>${label ? '\n  ' + label : ''}
</g>`;
  });

  const boundaries = boundaryTouches.map(({ address, start, end, names }) => {
    const y = fixed(top + address / bands.get('UB').capacity * bandHeight);
    return `<path class="reuse-chart-boundary" d="M${x(start)} ${y}H${x(end)}"><title>${names} · 共享 ${address} KB 地址边界</title></path>`;
  });

  const reuseLinks = tensors.filter(tensor => tensor.previous).map(tensor => {
    const from = boxes.get(tensor.previous);
    const to = boxes.get(tensor.name);
    const end = fixed(from.x + from.width);
    const mid = fixed((end + to.x) / 2);
    const y1 = fixed(from.y + from.height / 2);
    const y2 = fixed(to.y + to.height / 2);
    return `<path class="reuse-chart-link" d="M${end} ${y1}C${mid} ${y1} ${mid} ${y2} ${to.x} ${y2}"></path>`;
  });

  return `<figure class="reuse-chart-wrap">
          <svg class="reuse-chart" viewBox="0 0 504 ${bottom + 24}" role="img" aria-labelledby="reuse-chart-title" aria-describedby="reuse-chart-description">
            <title id="reuse-chart-title">UB、L1 与 L0C 的张量生命周期</title>
            <desc id="reuse-chart-description">横轴为执行顺序，纵向区段按缓冲区地址和占用大小排列。曲线连接复用同一区域的张量，短虚线标出共用的地址边界。</desc>
            ${guides.join('\n            ')}
            <path class="reuse-chart-slice" d="M${x(10)} ${top}V${bottom}"></path>
            <text class="reuse-chart-slice-label" x="${x(10) + 5}" y="15">Slice #10</text>
            ${blocks.join('\n            ')}
            ${boundaries.join('\n            ')}
            ${reuseLinks.join('\n            ')}
          </svg>
        </figure>`;
}
