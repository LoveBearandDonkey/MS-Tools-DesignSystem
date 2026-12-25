import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readCatalog } from './catalog.mjs';
import { renderMemoryReuseChart } from './memory-reuse.mjs';
import { paletteNav, renderComponentColors, renderThemePalette } from './theme-palette.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const local = (...parts) => path.join(root, ...parts);
const read = (...parts) => fs.readFileSync(local(...parts), 'utf8').replace(/\r\n/g, '\n');
const json = (...parts) => JSON.parse(read(...parts));
const checkOnly = process.argv.includes('--check');
const { repository: repo, exports, version } = json('package.json');
const manifest = json('themes', 'manifest.json');
const principles = json('principles', 'index.json');

const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const markdown = value => value.replaceAll('|', '\\|').replace(/[\r\n]+/g, ' ');
const render = (input, values) => input.replace(/\{\{(\w+)\}\}/g, (_, key) => {
  if (!Object.hasOwn(values, key)) throw new Error('Unknown template field: ' + key);
  return values[key];
});

const defaultTheme = manifest.themes.find(theme => theme.id === manifest.default);
if (!defaultTheme) throw new Error('Invalid default theme');
const themeIds = new Set();
for (const theme of manifest.themes) {
  if (!/^[a-z][a-z0-9-]*$/.test(theme.id) || themeIds.has(theme.id)) throw new Error('Invalid theme ID: ' + theme.id);
  themeIds.add(theme.id);
  fs.accessSync(local('themes', theme.file));
}
for (const target of Object.values(manifest.aliases)) {
  if (!themeIds.has(target)) throw new Error('Invalid theme alias: ' + target);
}
for (const file of [...principles.map(principle => principle.file), 'typography.md']) {
  fs.accessSync(local('principles', file));
}

const components = await readCatalog(root, 'components', 'component.json', exports);
const patterns = await readCatalog(root, 'patterns', 'pattern.json', exports, new Set(components.map(item => item.id)));
const categories = new Map();
for (const component of components) {
  if (!categories.has(component.category)) {
    categories.set(component.category, { id: 'category-' + component.id, components: [] });
  }
  categories.get(component.category).components.push(component);
}

const readme = render(read('docs', 'README.template.md'), {
  version,
  badgeVersion: encodeURIComponent(version.replaceAll('-', '--')),
  themes: '| 主题 | 属性值 | 样式 |\n| --- | --- | --- |\n' + manifest.themes.map(theme =>
    '| ' + theme.name + (theme.id === manifest.default ? '（默认）' : '') +
    ' · ' + theme.tone + ' | \u0060' + theme.id + '\u0060 | [' + theme.file + '](themes/' + theme.file + ') |'
  ).join('\n'),
  principles: principles.map(({ name, file, summary, rules }) => {
    const link = '- [' + name + '](principles/' + file + ')';
    return rules ? link + '\n' + rules.map(rule => '  - ' + rule).join('\n') : link + '。' + summary;
  }).join('\n'),
  patterns: patterns.map(item => '- [' + markdown(item.name) + '](patterns/' + item.id + '/spec.md)。' +
    markdown(item.summary) + ' [本地演示](preview/patterns/' +
    item.id + '.html)').join('\n'),
  components: '| 分类 | 组件 | 用途 |\n| --- | --- | --- |\n' + components.map(item =>
    '| ' + markdown(item.category) + ' | [' + markdown(item.name) + '](components/' + item.id +
    '/spec.md) · [契约](components/' + item.id + '/component.json) | ' + markdown(item.summary) + ' |'
  ).join('\n')
});
const componentStyles = '/* 由 scripts/build.mjs 从组件目录生成。 */\n' +
  components.map(item => '@import "./' + item.id + '/styles.css";').join('\n') + '\n';

const previewTemplate = '<!-- 由 scripts/build.mjs 从 scripts/preview.template.html 生成。 -->\n' +
  read('scripts', 'preview.template.html');
const sharedPreviewContent = {
  repository: escapeHTML(repo),
  defaultTheme: escapeHTML(defaultTheme.id),
  aliases: JSON.stringify(manifest.aliases).replaceAll('<', '\\u003c')
};
const headerTemplate = read('scripts', 'site-header.template.html').trimEnd();
const themeButtons = manifest.themes.map(theme => '<button class="msds-mini-tabs__tab" type="button" data-theme-choice="' +
    escapeHTML(theme.id) + '" aria-pressed="' +
    String(theme.id === manifest.default) + '">' + escapeHTML(theme.buttonLabel ?? theme.name) + '</button>').join('');
const themeActions = '        <div class="msds-mini-tabs" role="group" aria-label="主题">' + themeButtons + '</div>';
const toolchainUrl = 'https://lovebearanddonkey.github.io/AI-Development-Toolchain/';
const performanceHref = new URL('msInsight/performance-analysis-architecture/性能分析体验设计支撑架构.html', toolchainUrl).href;
const designUrl = 'https://lovebearanddonkey.github.io/MS-Tools-DesignSystem/';
const symbolAssetFolder = 'Symbol/business-totems/';
const headerFont = 'fonts/HarmonyOS_Sans_SC_Bold.ttf';

function renderSiteHeader({ current, designHref, actions = themeActions, catalog = false }) {
  const isCurrent = (page, value = 'page') => current === page ? ' aria-current="' + value + '"' : '';
  const toolchainPath = catalog ? '' : toolchainUrl;
  return render(headerTemplate, {
    catalogHref: toolchainPath + 'catalog.html',
    performanceHref, toolchainPath,
    designHref, actions,
    catalogCurrent: isCurrent('catalog'),
    designCurrent: ['pattern', 'symbol'].includes(current) ? ' aria-current="true"' : isCurrent('design'),
    navAttributes: catalog ? ' data-ms-theme="chase"' : '',
    themeLink: catalog ? '' : ' data-preview-theme-link'
  });
}

function catalogHeaderFiles(directory) {
  const page = path.resolve(root, directory, 'catalog.html');
  const source = fs.readFileSync(page, 'utf8').replace(/\r\n/g, '\n');
  const header = /^  <!-- Shared site header: start -->\n[\s\S]*?\n  <!-- Shared site header: end -->$/m;
  const actions = /^        <!-- Catalog actions: start -->\n[\s\S]*?\n        <!-- Catalog actions: end -->$/m;
  const headerBlock = source.match(header)?.[0];
  const actionBlock = headerBlock?.match(actions)?.[0];
  if (!actionBlock) throw new Error('Missing shared site header markers: ' + page);

  const content = renderSiteHeader({
    current: 'catalog', designHref: designUrl,
    actions: actionBlock, catalog: true
  });
  return [
    [page, source.replace(header, () => '  <!-- Shared site header: start -->\n' +
      content + '\n  <!-- Shared site header: end -->')],
    [path.resolve(root, directory, 'catalog/site-header.css'), read('preview', 'site-header.css')],
    [path.resolve(root, directory, 'catalog', headerFont), fs.readFileSync(local('preview', headerFont))],
    [path.resolve(root, directory, 'catalog/fonts/LICENSE_HarmonyOS_Sans.txt'), read('themes', 'fonts', 'LICENSE_HarmonyOS_Sans.txt')]
  ];
}

const sidebarTemplate = read('scripts', 'sidebar.template.html').trimEnd();

function renderSidebar(previewPath, indexPath = '') {
  const themeLink = indexPath ? ' data-preview-theme-link' : '';
  const paletteLinks = paletteNav.map(([id, label]) =>
    '            <a class="component-nav-link" href="' + indexPath + '#' + id + '"' +
    themeLink + '>' + escapeHTML(label) + '</a>').join('\n');
  const componentNav = [...categories].map(([name, category]) => {
    const links = category.components.map(({ id, name }) => {
      const label = escapeHTML(name);
      return '                    <a class="component-nav-link" href="' + indexPath + '#' + id + '"' +
        themeLink + ' title="' + label + '">' + label + '</a>';
    }).join('\n');
    const headingId = 'nav-' + category.id;
    return '                  <div class="component-nav-group" role="group" aria-labelledby="' + headingId + '">\n' +
      '                    <div class="category-nav-heading" id="' + headingId + '">' + escapeHTML(name) + '</div>\n' +
      links + '\n                  </div>';
  }).join('\n');
  return render(sidebarTemplate, {
    componentNav, paletteLinks, indexPath, themeLink,
    repository: sharedPreviewContent.repository,
    symbolHref: previewPath + 'symbol.html',
    symbolCurrent: indexPath ? ' aria-current="page"' : ''
  });
}

function renderCardDetails(href, label, { carryTheme } = {}) {
  const theme = carryTheme ? ' data-preview-theme-link' : '';
  return '<a class="catalog-card-details" href="' +
    escapeHTML(href) + '" target="_blank" rel="noopener" aria-label="查看详情（' + escapeHTML(label) +
    '，在新标签页打开）"' + theme + '>' +
    '<svg width="16" height="16" aria-hidden="true" focusable="false"><use href="#catalog-github-icon"></use></svg></a>';
}

const typographySpec = repo + '/blob/HEAD/principles/typography.md';
const previewContent = {
  ...sharedPreviewContent,
  memoryReuseChart: renderMemoryReuseChart(),
  themePalette: renderThemePalette(manifest.themes, escapeHTML),
  themeActions,
  interfaceFontDetails: renderCardDetails(typographySpec + '#' + encodeURIComponent('界面字体'), '界面字体规范'),
  codeFontDetails: renderCardDetails(typographySpec + '#' + encodeURIComponent('代码字体'), '代码字体规范'),
  decorativeFontDetails: renderCardDetails(typographySpec + '#' + encodeURIComponent('英文修饰字体'), '英文修饰字体规范'),
  principles: principles.map(({ name, file, summary, rules }) => {
    const href = repo + '/blob/HEAD/principles/' + encodeURIComponent(file);
    const detail = rules
      ? '<ul>' + rules.map(rule => '<li>' + escapeHTML(rule) + '</li>').join('') + '</ul>'
      : '<p>' + escapeHTML(summary) + '</p>';
    return '<article class="catalog-card principle"><h3>' + escapeHTML(name) + '</h3>' +
      detail + renderCardDetails(href, name) + '</article>';
  }).join('\n'),
  componentCount: components.length,
  components: [...categories].map(([name, category]) => '<section class="category" id="' + category.id +
    '"><h3>' + escapeHTML(name) + '</h3><div class="component-list">\n' +
    category.components.map(item => {
      const href = repo + '/blob/HEAD/components/' + item.id + '/spec.md';
      return '<article class="catalog-card component" id="' + item.id + '"><header><h4>' +
        escapeHTML(item.name) + '</h4><p>' + escapeHTML(item.summary) + '</p></header>' +
        '<div class="component-stage">\n' + item.example + '\n</div>' +
        renderComponentColors(read('components', item.id, 'styles.css'), escapeHTML) +
        renderCardDetails(href, item.name + '组件规范') + '</article>';
    }).join('\n') +
    '\n</div></section>').join('\n')
};

function renderPreview(rootPath, previewPath) {
  const cards = patterns.map(item => {
    const href = previewPath + 'patterns/' + item.id + '.html';
    return '<article class="catalog-card pattern-card"><h3>' + escapeHTML(item.name) + '</h3><p>' +
      escapeHTML(item.summary) + '</p>' +
      renderCardDetails(href, item.name + '预览', { carryTheme: true }) + '</article>';
  }).join('\n');
  return render(previewTemplate, {
    ...previewContent, rootPath, previewPath,
    header: renderSiteHeader({ current: 'design', designHref: '#main' }),
    sidebar: renderSidebar(previewPath),
    patterns: '<section id="patterns" class="patterns" aria-labelledby="patterns-title">' +
      '<h2 id="patterns-title">组合模式</h2><div class="catalog-card-grid">' + cards + '</div></section>'
  });
}

const patternTemplate = read('scripts', 'pattern.template.html');
const generatedPatternNote = '<!-- 由 scripts/build.mjs 生成。 -->\n';
const patternPages = new Map(patterns.map(item => [item.id + '.html',
  generatedPatternNote + render(patternTemplate, {
    ...sharedPreviewContent,
    header: renderSiteHeader({ current: 'pattern', designHref: '../index.html#patterns' }),
    id: item.id, name: escapeHTML(item.name), summary: escapeHTML(item.summary), example: item.example,
    rootPath: '../../', previewPath: '../', patternPath: '../../patterns/' + item.id + '/'
  })
]));
const previewFolder = local('preview', 'patterns');
if (fs.existsSync(previewFolder)) {
  for (const entry of fs.readdirSync(previewFolder, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.html') || patternPages.has(entry.name)) continue;
    if (!read('preview', 'patterns', entry.name).startsWith(generatedPatternNote)) continue;
    if (checkOnly) throw new Error('Obsolete preview: ' + entry.name);
    fs.unlinkSync(path.join(previewFolder, entry.name));
  }
}

const symbolPage = '<!-- 由 scripts/build.mjs 从 scripts/symbol.template.html 生成。 -->\n' +
  render(read('scripts', 'symbol.template.html'), {
    ...sharedPreviewContent,
    rootPath: '../', previewPath: './', assetPath: '../' + symbolAssetFolder,
    header: renderSiteHeader({ current: 'symbol', designHref: './index.html' }),
    sidebar: renderSidebar('./', './index.html')
  });
const catalogArg = process.argv.find(arg => arg.startsWith('--catalog-dir='));
const generatedFiles = [
  ['README.md', readme],
  ['components/index.css', componentStyles],
  ['preview/index.html', renderPreview('../', './')],
  ['preview/symbol.html', symbolPage],
  ...[...patternPages].map(([file, html]) => ['preview/patterns/' + file, html]),
  ...(catalogArg ? catalogHeaderFiles(catalogArg.slice('--catalog-dir='.length)) : [])
];
for (const [name, content] of generatedFiles) {
  const target = path.resolve(root, name);
  if (checkOnly) {
    const actual = fs.existsSync(target) ? fs.readFileSync(target) : null;
    const matches = typeof content === 'string'
      ? actual?.toString('utf8').replace(/\r\n/g, '\n') === content
      : actual?.equals(content);
    if (!matches) {
      throw new Error(name + ' 需要重新生成。运行 npm run build。');
    }
  } else {
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  }
}

if (!checkOnly) {
  const dist = local('dist');
  if (path.basename(dist) !== 'dist' || path.relative(root, dist) !== 'dist') throw new Error('Unexpected output directory');
  fs.rmSync(dist, { recursive: true, force: true });
  fs.mkdirSync(dist);
  fs.writeFileSync(local('dist', 'index.html'), renderPreview('./', './preview/'));
  fs.mkdirSync(local('dist', 'preview'));
  for (const file of ['index.html', 'symbol.html', 'preview.css', 'preview.js', 'sidebar.js', 'site-header.css', 'site-theme.js', 'example.png']) {
    fs.copyFileSync(local('preview', file), local('dist', 'preview', file));
  }
  const distHeaderFont = local('dist', 'preview', headerFont);
  fs.mkdirSync(path.dirname(distHeaderFont), { recursive: true });
  fs.copyFileSync(local('preview', headerFont), distHeaderFont);
  fs.mkdirSync(local('dist', symbolAssetFolder), { recursive: true });
  for (const file of fs.readdirSync(local(symbolAssetFolder), { withFileTypes: true })) {
    if (file.isFile() && file.name.endsWith('.svg')) {
      fs.copyFileSync(local(symbolAssetFolder, file.name), local('dist', symbolAssetFolder, file.name));
    }
  }
  if (patternPages.size) {
    fs.mkdirSync(local('dist', 'preview', 'patterns'));
    for (const [file, html] of patternPages) fs.writeFileSync(local('dist', 'preview', 'patterns', file), html);
  }
  fs.copyFileSync(local('styles.css'), local('dist', 'styles.css'));
  fs.cpSync(local('themes'), local('dist', 'themes'), { recursive: true });
  for (const [folder, items] of [['components', components], ['patterns', patterns]]) {
    for (const item of items) {
      const out = local('dist', folder, item.id);
      fs.mkdirSync(out, { recursive: true });
      for (const file of fs.readdirSync(local(folder, item.id))) {
        if (/\.(css|m?js)$/.test(file)) fs.copyFileSync(local(folder, item.id, file), path.join(out, file));
      }
    }
  }
  fs.writeFileSync(local('dist', 'components', 'index.css'), componentStyles);
  fs.writeFileSync(local('dist', '.nojekyll'), '');
}
console.log((checkOnly ? '已校验 ' : '已生成 ') + manifest.themes.length + ' 套主题、' +
  components.length + ' 组组件和 ' + patterns.length + ' 个组合模式。');
