import { readFileSync } from 'node:fs';

const componentColors = [
  ['text-button', '文字按钮', [
    ['默认', '--button-text-fg'],
    ['深色背景下默认', '--button-text-fg-on-dark'],
    ['悬浮', '--button-text-fg-hover'],
    ['按下', '--button-text-fg-press'],
    ['禁用', '--button-text-fg-disabled']
  ]],
  ['line-icon', '线性图标', [
    ['常态', '--icon-button-fg'],
    ['悬浮', '--icon-button-fg-hover'],
    ['选中', '--icon-button-fg-selected'],
    ['按下', '--icon-button-fg-press'],
    ['禁用', '--icon-button-fg-disabled'],
    ['反色', '--icon-on-fill']
  ]],
  ['primary-button', '主要按钮', [
    ['默认', '--button-primary-bg'],
    ['悬浮', '--button-primary-bg-hover'],
    ['按下', '--button-primary-bg-press'],
    ['禁用', '--button-primary-bg-disabled']
  ]]
].flatMap(([id, heading, colors]) => colors.map(([label, token], index) =>
  [label, token, { id: 'palette-components-' + id, heading, first: index === 0 }]
));

const groups = [
  ['brand', '品牌', [
    ['品牌蓝', '--brand-blue'],
    ['LOGO 品牌红', '--logo-brand'],
    ['NV', '--brand-nv', { themes: ['calc', 'calc-dark'] }]
  ]],
  ['surfaces', '表面与边界', [
    ['页面背景', '--page-bg'],
    ['通用背景', '--common-bg'],
    ['卡片底色', '--card-neutral-bg'],
    ['选中背景', '--selection-bg'],
    ['弹窗与抽屉蒙板', '--modal-backdrop'],
    ['弱分割线', '--divider-weak'],
    ['强分割线', '--divider-strong'],
    ['普通边框', '--border-line'],
    ['禁用边框', '--border-line-disabled'],
    ['悬浮边框', '--border-line-hover'],
    ['选中边框', '--border-line-selected'],
    ['框类组件涟漪色', '--border-line-ripple']
  ]],
  ['text', '文字', [
    ['一级文字', '--foreground'],
    ['二级文字', '--foreground-secondary'],
    ['占位 / 弱化文字', '--foreground-placeholder'],
    ['禁用文字', '--foreground-disabled']
  ]],
  ['components', '组件', componentColors],
  ['interaction', '交互状态', [
    ['品牌实底悬浮', '--brand-blue-hover'],
    ['品牌实底禁用', '--brand-blue-disabled'],
    ['浅底选中', '--brand-fill'],
    ['浅底选中悬浮', '--brand-fill-strong'],
    ['浅底选中描边', '--brand-outline']
  ]],
  ['states', '语义状态', [
    ['失败底色', '--danger-bg'],
    ['危险', '--danger'],
    ['危险按钮悬停', '--button-danger-bg-hover'],
    ['危险按钮激活', '--button-danger-bg-press'],
    ['危险文字', '--msds-danger-ink'],
    ['警告底色 / 禁用', '--warning-bg'],
    ['警告', '--warning'],
    ['警告文字', '--warning-ink'],
    ['成功底色', '--success-bg'],
    ['成功', '--success'],
    ['成功文字', '--success-ink']
  ]]
];

const families = [
  ['blue', '蓝 / Blue', 'B'],
  ['green', '绿 / Green', 'GN'],
  ['yellow', '黄 / Yellow', 'Y'],
  ['orange', '橙 / Orange', 'O'],
  ['red', '红 / Red', 'R'],
  ['lime', '石灰绿 / Lime', 'L'],
  ['magenta', '粉 / Magenta', 'M'],
  ['purple', '紫 / Purple', 'PL'],
  ['taro', '香芋紫', 'T'],
  ['jade', '碧玉青', 'J']
];
const steps = ['05', '10', '20', '30', '40', '50', '60', '70', '80', '100'];
const referenceGroups = families.map(([family, label, prefix]) => [
  family, label,
  steps.map(step => [prefix + step, '--palette-' + family + '-' + step])
]);
const graySteps = ['00', '05', ...steps.slice(1, -1), '90', '100'];
const grayColor = step => ['G' + step, '--palette-gray-' + step];
const grayGroups = [['gray', '灰色 / Gray', graySteps.map(grayColor)]];
const graySection = ['gray-palette-title', '基础灰度色板'];
const referenceSection = ['reference-palette-title', '基础彩色色板'];
export const paletteNav = [
  ...groups.map(([id, label]) => ['palette-' + id, label]), graySection, referenceSection
];
const semanticLabels = new Map(groups.flatMap(([, , colors]) =>
  colors.map(([label, token, options]) => [token, options?.heading ? options.heading + ' · ' + label : label])
));

export function renderComponentColors(styles, escapeHTML) {
  const used = new Set([...styles.matchAll(/var\((--[\w-]+)/g)].map(([, token]) => token));
  const colors = [...semanticLabels].filter(([token]) => used.has(token));
  if (!colors.length) return '';
  const links = colors.map(([token, label]) => {
    const key = token.slice(2);
    return `<li><a href="#palette-token-${key}" data-component-color="${key}">` +
      `<span class="component-colors__swatch" style="--component-color:var(${token})" aria-hidden="true"></span>` +
      `<span>${escapeHTML(label)}<code>${token}</code></span>` +
      '<code data-component-color-value></code></a></li>';
  }).join('');
  return '<details class="component-colors"><summary>查看用色</summary><ul>' + links + '</ul></details>';
}
const referenceLabels = new Map([
  ...[...grayGroups, ...referenceGroups].flatMap(([, , colors]) =>
    colors.map(([label, token]) => [token, label])),
  ['--palette-white', '共用白'],
  ['--palette-black', '共用黑'],
  ['--palette-logo-red', '共用品牌红'],
  ['--brand-nv', 'NV']
]);
const columnLabels = {
  calc: ['计算浅色', 'light'],
  'calc-dark': ['计算深色', 'dark'],
  infinite: ['新无线', '浅色'],
  chase: ['追光', '深色']
};
// Keep review IDs stable while these differences are being discussed.
const conflicts = [];

function readThemeDeclarations() {
  const declarations = new Map();
  for (const file of ['themes/tokens.css', 'themes/reference-colors.css', 'themes/calculate.css', 'themes/chase.css', 'themes/component-colors.css']) {
    const css = readFileSync(new URL('../' + file, import.meta.url), 'utf8');
    for (const [, selectors, block] of css.matchAll(/:where\(\s*(\[data-ms-theme[^)]+)\)\s*\{([^}]+)\}/g)) {
      for (const [, theme = ''] of selectors.matchAll(/\[data-ms-theme(?:="([^"]+)")?\]/g)) {
        if (!declarations.has(theme)) declarations.set(theme, new Map());
        for (const [, name, value] of block.matchAll(/(--[\w-]+):\s*([^;]+);/g)) {
          declarations.get(theme).set(name, value.trim());
        }
      }
    }
  }
  return declarations;
}

function traceReferences(token, declarations) {
  if (referenceLabels.has(token)) return [token];
  return [...new Set([...declarations.get(token).matchAll(/var\((--[\w-]+)\)/g)]
    .flatMap(([, source]) => traceReferences(source, declarations)))];
}

function readReferenceColor(token, declarations) {
  const value = declarations.get(token);
  const alias = /^var\((--[\w-]+)\)$/.exec(value);
  return alias ? readReferenceColor(alias[1], declarations) : value?.toUpperCase();
}

function renderValue(hex = '') {
  return `<code class="theme-palette__value"><span data-palette-hex>${hex}</span><span data-palette-alpha></span></code>`;
}

export function renderThemePalette(themes, escapeHTML) {
  const columns = themes.map(theme => theme.id === 'calc-dark' ? { ...theme, surfaceTheme: 'chase' } : theme);
  const declarations = readThemeDeclarations();
  const themeTokens = new Map(columns.map(({ id }) => [
    id, new Map([...declarations.get(''), ...declarations.get(id)])
  ]));
  function conflictLinks(id, token, isReference) {
    const side = isReference ? 'reference' : 'semantic';
    const other = isReference ? 'semantic' : 'reference';
    return conflicts.filter(conflict => conflict.theme === id && conflict[isReference ? 'reference' : 'token'] === token)
      .map(({ number, token: semantic, reference }) => {
        const label = isReference
          ? semanticLabels.get(semantic) + ' ' + semantic
          : referenceLabels.get(reference) + ' ' + readReferenceColor(reference, themeTokens.get(id));
        const title = escapeHTML(`冲突 ${number}，跳到${label}`);
        return `<a class="theme-palette__conflict" id="palette-conflict-${number}-${side}" ` +
          `href="#palette-conflict-${number}-${other}" aria-label="${title}" title="${title}">冲突 ${number}</a>`;
      }).join('');
  }

  function renderSample({ id, surfaceTheme = id }, token, isReference, label) {
    const markers = conflictLinks(id, token, isReference);
    const tokens = themeTokens.get(id);
    let swatch;
    if (isReference) {
      const hex = readReferenceColor(token, tokens);
      if (!/^#[\dA-F]{6}$/.test(hex)) throw new Error(`基础色板缺档 ${id} ${token}`);
      swatch = `<span class="theme-palette__step">${label}</span>${renderValue(hex)}`;
    } else {
      const references = traceReferences(token, tokens).map(source => referenceLabels.get(source));
      if (references.length === 0 && !markers) throw new Error(`语义色缺少基础色来源或冲突编号 ${id} ${token}`);
      const source = references.join(' + ');
      swatch = renderValue() + (source ? `<small class="theme-palette__source">${source}</small>` : '');
    }
    return `<div class="theme-palette__sample" data-ms-theme="${surfaceTheme}">` +
      `<div class="theme-palette__swatch">${swatch}</div>` +
      (markers ? `<div class="theme-palette__conflicts">${markers}</div>` : '') + '</div>';
  }

  function renderTable(title, prefix, colorGroups, isReference) {
    const themeHeader = columns.map(({ id, surfaceTheme = id }) => {
      const [name, tone] = columnLabels[id];
      return `<th id="${prefix}-theme-${id}" scope="col"><div class="theme-palette__theme" data-ms-theme="${surfaceTheme}">` +
        `${escapeHTML(name)}<small>（${escapeHTML(tone)}）</small></div></th>`;
    }).join('');
    const groupRows = colorGroups.map(([id, group, colors]) => {
      const groupId = prefix + '-' + id;
      const rows = colors.map(([label, token, options]) => {
        const rowId = isReference ? groupId : 'palette-token-' + token.slice(2);
        const rowHeaders = options?.id ? options.id + ' ' + rowId : rowId;
        const subheading = options?.first
          ? `<tr><th class="theme-palette__subgroup" id="${options.id}" colspan="${columns.length}">` +
            `<h4>${escapeHTML(options.heading)}</h4></th></tr>\n`
          : '';
        const samples = columns.map(column => {
          const headers = rowHeaders + ' ' + prefix + '-theme-' + column.id;
          if (options?.themes && !options.themes.includes(column.id)) {
            return `<td headers="${headers}">—</td>`;
          }
          const sampleId = isReference ? '' : ` id="palette-sample-${column.id}-${token.slice(2)}" tabindex="-1"`;
          return `<td headers="${headers}" data-ms-theme="${column.id}"${sampleId} style="--theme-palette-color:var(${token})">` +
            `${renderSample(column, token, isReference, escapeHTML(label))}</td>`;
        }).join('');
        const role = isReference ? '' : `<tr><th class="theme-palette__role" colspan="${columns.length}" id="${rowId}">` +
          `<div><span>${escapeHTML(label)}</span><code>${token}</code></div></th></tr>\n`;
        return `${subheading}${role}<tr>${samples}</tr>`;
      }).join('\n');
      return `<tbody><tr><th class="theme-palette__group" id="${groupId}" colspan="${columns.length}" scope="rowgroup">` +
        `${escapeHTML(group)}</th></tr>\n${rows}\n</tbody>`;
    }).join('\n');

    const className = isReference ? 'theme-palette__table theme-palette__table--reference' : 'theme-palette__table';
    return `<div class="theme-palette__scroll"><table class="${className}" aria-labelledby="${title}">\n` +
      `<thead><tr>${themeHeader}</tr></thead>\n${groupRows}\n</table></div>`;
  }

  return '<p class="section-note">点击同号的冲突标记，可在现用色和待确认的基础色之间往返。</p>\n' +
    renderTable('theme-palette-title', 'palette', groups, false) +
    `\n<h3 id="${graySection[0]}">${graySection[1]}</h3>\n` +
    '<p class="section-note">四个主题统一按 G00 至 G100 编号。计算深色和追光的 G00、G05 均为黑色。追光 G50–G70 在截图中称为 Slate。</p>\n' +
    renderTable(graySection[0], 'gray-palette', grayGroups, true) +
    `\n<h3 id="${referenceSection[0]}">${referenceSection[1]}</h3>\n` +
    '<p class="section-note">彩色以 50 为基准档，缺档按感知明度补齐。计算浅色和深色的香芋紫、碧玉青 50 档依据截图色块重建，待确认。</p>\n' +
    renderTable(referenceSection[0], 'reference-palette', referenceGroups, true);
}
