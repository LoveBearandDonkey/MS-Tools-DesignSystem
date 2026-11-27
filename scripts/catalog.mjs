import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const slug = /^[a-z][a-z0-9-]*$/;
const text = value => typeof value === 'string' && Boolean(value.trim());
const entryPoint = /^[.][/][a-z][a-z0-9/-]*$/;

export async function readCatalog(root, folder, manifestFile, exports, componentIds) {
  const directory = path.join(root, folder);
  const entries = fs.readdirSync(directory, { withFileTypes: true }).filter(entry => entry.isDirectory());
  const ids = componentIds ?? new Set(entries.map(entry => entry.name));
  const items = [];
  for (const { name: id } of entries) {
    const itemDir = path.join(directory, id);
    const read = file => fs.readFileSync(path.join(itemDir, file), 'utf8').replace(/\r\n/g, '\n').trim();
    const meta = JSON.parse(read(manifestFile));
    const label = folder + '/' + id;
    if (!slug.test(id) || ![meta.name, meta.summary].every(text) || !Number.isFinite(meta.order) ||
        (folder === 'components' && !text(meta.category))) {
      throw new Error('Invalid metadata: ' + label);
    }
    for (const file of ['styles.css', 'spec.md', ...(folder === 'patterns' ? ['demo.js'] : [])]) {
      if (!read(file)) throw new Error('Empty ' + file + ': ' + label);
    }
    const example = read('example.html');
    if (!example) throw new Error('Empty example: ' + label);

    const contract = meta.contract;
    if (!contract || ![contract.useWhen, contract.requires, contract.hostOwns].every(text) ||
        !Array.isArray(contract.states) || !contract.states.length || !contract.states.every(text) ||
        !Array.isArray(contract.dependencies) || !Array.isArray(contract.api)) {
      throw new Error('Invalid contract: ' + label);
    }
    for (const dependency of contract.dependencies) {
      if (!ids.has(dependency) || (folder === 'components' && dependency === id)) {
        throw new Error('Invalid component dependency ' + dependency + ': ' + label);
      }
    }
    for (const api of contract.api) {
      if (!entryPoint.test(api?.entry) || !text(api.name) || !text(api.signature) || !Object.hasOwn(exports, api.entry)) {
        throw new Error('Invalid API declaration: ' + label);
      }
      const file = path.resolve(root, exports[api.entry]);
      if (path.dirname(file) !== itemDir) throw new Error('API must be owned by ' + label);
      const module = await import(pathToFileURL(file).href);
      if (!Object.hasOwn(module, api.name) || typeof module[api.name] !== 'function') {
        throw new Error('Missing API ' + api.name + ': ' + label);
      }
    }
    items.push({ ...meta, id, example });
  }
  return items.sort((a, b) => a.order - b.order || a.id.localeCompare(b.id, 'en'));
}
