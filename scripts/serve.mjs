import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist', import.meta.url));
const mime = {
  '.css': 'text/css', '.html': 'text/html', '.js': 'text/javascript',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.ttf': 'font/ttf'
};
const port = Number(process.env.MSDS_PREVIEW_PORT || 4173);
const base = '/MS-Tools-DesignSystem/';
http.createServer((request, response) => {
  try {
    let pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    if (pathname.startsWith(base)) pathname = pathname.slice(base.length - 1);
    const file = path.resolve(dist, '.' + (pathname === '/' ? '/index.html' : pathname));
    const relative = path.relative(dist, file);
    if (relative.startsWith('..') || path.isAbsolute(relative) || !fs.statSync(file).isFile()) {
      throw new Error('Not found');
    }
    response.writeHead(200, { 'Content-Type': (mime[path.extname(file)] ?? 'application/octet-stream') + '; charset=utf-8' });
    fs.createReadStream(file).pipe(response);
  } catch {
    response.writeHead(404).end('Not found');
  }
}).listen(port, '127.0.0.1', () => console.log('Local: http://127.0.0.1:' + port + base));
