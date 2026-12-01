const groups = [
  ['品牌', [
    ['品牌蓝', '--brand-blue'],
    ['品牌绿', '--brand-green'],
    ['品牌紫', '--brand-purple'],
    ['品牌实底文字', '--msds-brand-on-fill']
  ]],
  ['表面与边界', [
    ['一级表面', '--surface-1'],
    ['二级表面', '--surface-2'],
    ['弹窗与抽屉蒙板', '--modal-backdrop'],
    ['弱分割线', '--divider-weak'],
    ['强分割线', '--divider-strong'],
    ['普通边框', '--border-line'],
    ['卡片底色', '--card-neutral-bg'],
    ['卡片边框', '--card-neutral-border'],
    ['卡片按下底色', '--card-neutral-press']
  ]],
  ['文字', [
    ['一级文字', '--foreground'],
    ['二级文字', '--foreground-secondary'],
    ['辅助文字', '--msds-ink-tertiary'],
    ['占位文字', '--foreground-placeholder'],
    ['禁用文字', '--foreground-disabled']
  ]],
  ['交互状态', [
    ['品牌实底悬浮', '--brand-blue-hover'],
    ['品牌实底禁用', '--brand-blue-disabled'],
    ['浅底选中', '--brand-fill'],
    ['浅底选中悬浮', '--brand-fill-strong'],
    ['浅底选中描边', '--brand-outline']
  ]],
  ['语义状态', [
    ['成功', '--success'],
    ['警告', '--warning'],
    ['危险', '--danger'],
    ['危险文字', '--msds-danger-ink']
  ]]
];

export function renderThemePalette(themes, escapeHTML) {
  const themeHeader = themes.map(({ id, name, tone }) =>
    `<th id="palette-theme-${id}" scope="col"><div class="theme-palette__theme" data-ms-theme="${id}">` +
    `<span>${escapeHTML(name)}</span><small>${escapeHTML(tone)}</small></div></th>`
  ).join('');
  const groupRows = groups.map(([group, colors]) => {
    const rows = colors.map(([label, token]) => {
      const rowId = 'palette-token-' + token.slice(2);
      const samples = themes.map(({ id }) =>
        `<td headers="${rowId} palette-theme-${id}"><div class="theme-palette__sample" data-ms-theme="${id}">` +
        `<span class="theme-palette__swatch" style="--theme-palette-color:var(${token})">` +
        '<code class="theme-palette__value"><span data-palette-hex></span><span data-palette-alpha></span></code></span></div></td>'
      ).join('');
      return `<tr><th class="theme-palette__role" colspan="${themes.length}" id="${rowId}">` +
        `<div><span>${escapeHTML(label)}</span><code>${token}</code></div></th></tr>\n<tr>${samples}</tr>`;
    }).join('\n');
    return `<tbody><tr><th class="theme-palette__group" colspan="${themes.length}" scope="rowgroup">${escapeHTML(group)}</th></tr>\n${rows}\n</tbody>`;
  }).join('\n');

  return '<table class="theme-palette__table" aria-labelledby="theme-palette-title">\n' +
    `<thead><tr>${themeHeader}</tr></thead>\n${groupRows}\n</table>`;
}
