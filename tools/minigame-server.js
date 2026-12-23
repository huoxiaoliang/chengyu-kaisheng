/*
 * 原生小游戏兼容层预览服务器（仅开发用）。
 * 用法：npm run preview:minigame，然后浏览器打开带 w/h 参数的地址。
 * 它只暴露 tools/minigame-harness.* 与 minigame/ 目录；H5 的预览服务器不暴露源码之外的路径。
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.wav': 'audio/wav',
  '.png': 'image/png',
  '.svg': 'image/svg+xml'
};

function safeRel(rel) {
  if (!rel || rel.includes('\\')) return null;
  const parts = rel.split('/');
  if (parts.some((p) => !p || p === '..' || p === '.' || p.startsWith('.'))) return null;
  if (rel === 'tools/minigame-harness.html' || rel === 'tools/minigame-harness.js') return rel;
  if (rel.startsWith('minigame/')) return rel;
  return null;
}

function createServer() {
  return http.createServer((req, res) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8', Allow: 'GET, HEAD' });
      res.end('Method Not Allowed');
      return;
    }
    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname); }
    catch (err) { res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Bad Request'); return; }
    if (pathname === '/' || pathname === '/harness' || pathname === '/harness.html') pathname = '/tools/minigame-harness.html';
    let rel = pathname.replace(/^\/+/, '');
    if (rel !== 'tools/minigame-harness.html' && rel !== 'tools/minigame-harness.js') rel = safeRel(rel);
    if (!rel) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }
    const file = path.join(ROOT, rel);
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end('Not Found'); return; }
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
    const server = createServer();
    server.once('error', reject);
    server.listen(port || 0, host || '127.0.0.1', () => resolve(server));
  });
}

module.exports = { createServer, listen };

if (require.main === module) {
  const port = Number(process.env.PORT) || 4174;
  const host = process.env.HOST || '127.0.0.1';
  listen(port, host).then((server) => {
    const address = server.address();
    console.log('成语开演啦 · 原生小游戏兼容层预览：http://' + host + ':' + address.port + '/?w=390&h=844');
    console.log('这是开发验收用的浏览器兼容层，不是微信运行时；发布请使用微信开发者工具导入 minigame/ 目录。');
  }).catch((err) => { console.error('预览服务器启动失败：' + err.message); process.exit(1); });
}
