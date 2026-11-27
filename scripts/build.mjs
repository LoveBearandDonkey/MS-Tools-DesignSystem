import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const local = (...parts) => path.join(root, ...parts);
const read = (...parts) => fs.readFileSync(local(...parts), 'utf8').replace(/\r\n/g, '\n');
const json = (...parts) => JSON.parse(read(...parts));
const checkOnly = process.argv.includes('--check');
const repo = json('package.json').repository;
const manifest = json('themes', 'manifest.json');
const principles = json('principles', 'index.json');
const componentRoot = local('components');

const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const markdown = value => value.replaceAll('|', '\\|').replace(/[\r\n]+/g, ' ');
const render = (input, values) => input.replace(/\{\{(\w+)\}\}/g, (_, key) => {
  if (!Object.hasOwn(values, key)) throw new Error('Unknown template field: ' + key);
  return values[key];
});

if (!manifest.themes.some(theme => theme.id === manifest.default)) throw new Error('Invalid default theme');
const themeIds = new Set();
for (const theme of manifest.themes) {
  if (!/^[a-z][a-z0-9-]*$/.test(theme.id) || themeIds.has(theme.id)) throw new Error('Invalid theme ID: ' + theme.id);
  themeIds.add(theme.id);
  fs.accessSync(local('themes', theme.file));
}
for (const target of Object.values(manifest.aliases)) {
  if (!themeIds.has(target)) throw new Error('Invalid theme alias: ' + target);
}
for (const principle of principles) fs.accessSync(local('principles', principle.file));

const components = fs.readdirSync(componentRoot, { withFileTypes: true })
  .filter(entry => entry.isDirectory())
  .map(({ name: id }) => {
    if (!/^[a-z][a-z0-9-]*$/.test(id)) throw new Error('Invalid component folder: ' + id);
    const meta = json('components', id, 'component.json');
    if (![meta.name, meta.summary, meta.category].every(value => typeof value === 'string' && value.trim()) ||
        !Number.isFinite(meta.order)) {
      throw new Error('Invalid component metadata: ' + id);
    }
    for (const file of ['styles.css', 'spec.md']) {
      if (!read('components', id, file).trim()) throw new Error('Empty ' + file + ' for ' + id);
    }
    const example = read('components', id, 'example.html').trim();
    if (!example) throw new Error('Empty example for ' + id);
    return { ...meta, id, example };
  })
  .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id, 'en'));

const categories = new Map();
for (const component of components) {
  if (!categories.has(component.category)) {
    categories.set(component.category, { id: 'category-' + component.id, components: [] });
  }
  categories.get(component.category).components.push(component);
}

const readme = render(read('docs', 'README.template.md'), {
  themes: '| 主题 | 属性值 | 样式 |\n| --- | --- | --- |\n' + manifest.themes.map(theme =>
    '| ' + theme.name + (theme.id === manifest.default ? '（默认）' : '') +
    ' · ' + theme.tone + ' | \u0060' + theme.id + '\u0060 | [' + theme.file + '](themes/' + theme.file + ') |'
  ).join('\n'),
  principles: principles.map(item => '- [' + item.name + '](principles/' + item.file + ')。' + item.summary).join('\n'),
  components: '| 分类 | 组件 | 用途 |\n| --- | --- | --- |\n' + components.map(item =>
    '| ' + markdown(item.category) + ' | [' + markdown(item.name) + '](components/' + item.id + '/spec.md) | ' + markdown(item.summary) + ' |'
  ).join('\n')
});
const componentStyles = '/* 由 scripts/build.mjs 从组件目录生成。 */\n' +
  components.map(item => '@import "./' + item.id + '/styles.css";').join('\n') + '\n';

for (const [name, content] of [['README.md', readme], ['components/index.css', componentStyles]]) {
  if (checkOnly) {
    if (!fs.existsSync(local(name)) || read(name) !== content) {
      throw new Error(name + ' 需要重新生成。运行 npm run build。');
    }
  } else {
    fs.writeFileSync(local(name), content);
  }
}

const defaultTheme = manifest.themes.find(theme => theme.id === manifest.default);
const html = render(read('preview', 'index.html'), {
  repository: escapeHTML(repo),
  defaultTheme: escapeHTML(defaultTheme.id),
  defaultThemeName: escapeHTML(defaultTheme.name),
  defaultThemeTone: escapeHTML(defaultTheme.tone),
  aliases: JSON.stringify(manifest.aliases).replaceAll('<', '\\u003c'),
  themeButtons: manifest.themes.map(theme => '<button type="button" data-theme-choice="' +
    escapeHTML(theme.id) + '" data-tone="' + escapeHTML(theme.tone) + '" aria-pressed="' +
    String(theme.id === manifest.default) + '">' + escapeHTML(theme.name) + '</button>').join(''),
  principles: principles.map(item => '<article class="principle"><h3><a href="' + repo +
    '/blob/HEAD/principles/' + encodeURIComponent(item.file) + '">' + escapeHTML(item.name) + '</a></h3><p>' +
    escapeHTML(item.summary) + '</p></article>').join('\n'),
  categoryNav: [...categories].map(([name, category]) =>
    '<a class="subnav" href="#' + category.id + '">' + escapeHTML(name) + '</a>').join('\n'),
  componentCount: components.length,
  components: [...categories].map(([name, category]) => '<section class="category" id="' + category.id +
    '"><h3>' + escapeHTML(name) + '</h3><div class="component-grid">\n' +
    category.components.map(item => '<article class="component" id="' + item.id + '"><header><h4><a href="' + repo +
      '/blob/HEAD/components/' + item.id + '/spec.md">' + escapeHTML(item.name) + '</a></h4><p>' + escapeHTML(item.summary) +
      '</p></header><div class="component-stage">\n' + item.example + '\n</div></article>').join('\n') +
    '\n</div></section>').join('\n')
});

if (!checkOnly) {
  const dist = local('dist');
  if (path.basename(dist) !== 'dist' || path.relative(root, dist) !== 'dist') throw new Error('Unexpected output directory');
  fs.rmSync(dist, { recursive: true, force: true });
  fs.mkdirSync(dist);
  fs.writeFileSync(local('dist', 'index.html'), html);
  for (const file of ['preview.css', 'preview.js']) fs.copyFileSync(local('preview', file), local('dist', file));
  fs.copyFileSync(local('styles.css'), local('dist', 'styles.css'));
  fs.cpSync(local('themes'), local('dist', 'themes'), { recursive: true });
  for (const item of components) {
    const dir = local('dist', 'components', item.id);
    fs.mkdirSync(dir, { recursive: true });
    for (const file of fs.readdirSync(local('components', item.id))) {
      if (/\.(css|m?js)$/.test(file)) fs.copyFileSync(local('components', item.id, file), path.join(dir, file));
    }
  }
  fs.writeFileSync(local('dist', 'components', 'index.css'), componentStyles);
  fs.writeFileSync(local('dist', '.nojekyll'), '');
}
console.log((checkOnly ? '已校验 ' : '已生成 ') + manifest.themes.length + ' 套主题与 ' + components.length + ' 组组件。');
