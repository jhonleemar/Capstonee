#!/usr/bin/env node
/* CSDO-OMS dev server. No dependencies, only Node's built-in modules.
   npm run dev                  serve this folder with live reload
   npm run dev -- --host        also listen on the network (Codespaces, containers, phones)
   npm run preview              serve the built dist/ folder
   PORT=3000 npm run dev        use another port */
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const args = process.argv.slice(2);
const dir = args.find(a => !a.startsWith('--')) || '.';
const root = path.resolve(dir);
const live = dir === '.';
const host = args.includes('--host') ? '0.0.0.0' : process.env.HOST || 'localhost';
let port = Number(process.env.PORT) || 5173;

if (!fs.existsSync(root)) {
  console.error(`Folder not found: ${root}${dir === 'dist' ? '\nRun "npm run build" first.' : ''}`);
  process.exit(1);
}

const TYPES = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
};
const RELOAD = '<script>new EventSource("/__reload").onmessage=()=>location.reload()</script>';
const clients = new Set();

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (live && url.pathname === '/__reload') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store', Connection: 'keep-alive' });
    res.write('retry: 500\n\n');
    clients.add(res);
    req.on('close', () => clients.delete(res));
    return;
  }
  let rel;
  try { rel = decodeURIComponent(url.pathname); } catch { res.writeHead(400).end('Bad request'); return; }
  let file = path.join(root, path.normalize(rel));
  const inside = file === root || file.startsWith(root + path.sep);
  const hidden = rel.split('/').some(p => p.startsWith('.') && p.length > 1) || /(^|\/)(node_modules|scripts)(\/|$)/.test(rel);
  if (!inside || hidden) { res.writeHead(403).end('Forbidden'); return; }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Not found'); return; }
    const type = TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream';
    if (live && type.startsWith('text/html')) data = Buffer.from(data.toString().replace('</body>', RELOAD + '</body>'));
    res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' }).end(data);
  });
});

server.on('error', err => {
  if (err.code === 'EADDRINUSE' && port < (Number(process.env.PORT) || 5173) + 10) { port++; server.listen(port, host); return; }
  console.error(err.message); process.exit(1);
});
server.on('listening', () => {
  console.log(`\n  CSDO-OMS ${live ? 'dev server' : 'preview'} running\n\n  Local:   http://localhost:${port}/`);
  if (host === '0.0.0.0') console.log(`  Network: listening on all interfaces (port ${port})`);
  if (live) console.log('  Live reload is on. Edit a file and the page refreshes.\n');
});

if (live) {
  let timer;
  try {
    fs.watch(root, { recursive: true }, (_e, f) => {
      if (!f || /(^|[\\/])(node_modules|dist|\.git|\.github|scripts)([\\/]|$)/.test(f)) return;
      clearTimeout(timer);
      timer = setTimeout(() => clients.forEach(c => c.write('data: reload\n\n')), 80);
    });
  } catch { console.warn('  Live reload is unavailable on this system. Refresh the page by hand.'); }
}
server.listen(port, host);
