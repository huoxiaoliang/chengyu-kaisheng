// 零依赖本地预览服务器。用法：npm run serve（默认 http://127.0.0.1:4173）。
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.md': 'text/markdown; charset=utf-8'
};
const PUBLIC_FILES = new Set(['index.html', 'favicon.svg']);
const PUBLIC_DIRS = ['css/', 'js/'];

function isPublic(rel) {
  if (PUBLIC_FILES.has(rel)) return true;
  if (!PUBLIC_DIRS.some((dir) => rel.startsWith(dir))) return false;
  return rel.split('/').every((part) => part && part !== '..' && !part.startsWith('.'));
}

function createPreviewServer() {
  return http.createServer((req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8', Allow: 'GET, HEAD' });
      res.end('Method Not Allowed');
      return;
    }
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    } catch (err) {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Bad Request');
      return;
    }
    if (pathname === '/healthz') {
      res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ ok: true }));
      return;
    }
    if (pathname === '/') pathname = '/index.html';
    const rel = pathname.replace(/^\/+/, '');
    if (!isPublic(rel)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
    const file = path.join(ROOT, rel);
    fs.readFile(file, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not Found');
        return;
      }
      res.writeHead(200, {
        'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream',
        'Content-Length': data.length,
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff'
      });
      if (req.method === 'HEAD') res.end();
      else res.end(data);
    });
  });
}

function listen(port, host) {
  return new Promise((resolve, reject) => {
    const server = createPreviewServer();
    server.once('error', reject);
    server.listen(port || 0, host || '127.0.0.1', () => resolve(server));
  });
}

module.exports = { createPreviewServer, listen };

if (require.main === module) {
  const port = Number(process.env.PORT) || 4173;
  const host = process.env.HOST || '127.0.0.1';
  listen(port, host).then((server) => {
    const address = server.address();
    console.log('成语开演啦 · 本地预览：http://' + host + ':' + address.port);
    console.log('按 Ctrl+C 结束。');
  }).catch((err) => {
    console.error('预览服务器启动失败：' + err.message);
    process.exit(1);
  });
}
