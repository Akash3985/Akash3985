import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { createRelease, validateRelease, simulateDelivery, seedReleases } from './domain.js';

const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
const assets = new Map([['/', ['index.html', 'text/html; charset=utf-8']], ['/app.js', ['app.js', 'text/javascript; charset=utf-8']], ['/style.css', ['style.css', 'text/css; charset=utf-8']]]);
const json = (res, status, value) => {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
  res.end(JSON.stringify(value));
};
async function body(req) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 16384) throw new Error('Request body too large.');
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw new Error('Invalid JSON body.'); }
}
export function makeServer() {
  const releases = seedReleases();
  const deliveries = [];
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      const p = url.pathname;
      if (req.method === 'GET' && assets.has(p)) {
        const [file, type] = assets.get(p);
        const data = await readFile(path.join(publicDir, file));
        res.writeHead(200, { 'content-type': type, 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'self'; style-src 'self'; script-src 'self'; connect-src 'self'; frame-ancestors 'none'" });
        return res.end(data);
      }
      if (p === '/api/health' && req.method === 'GET') return json(res, 200, { status: 'ok' });
      if (p === '/api/releases' && req.method === 'GET') return json(res, 200, releases);
      if (p === '/api/releases' && req.method === 'POST') {
        const item = createRelease(await body(req)); releases.push(item);
        if (releases.length > 200) releases.splice(0, 1);
        return json(res, 201, item);
      }
      if (p.startsWith('/api/releases/') && req.method === 'PATCH') {
        const item = releases.find(r => r.id === p.split('/').at(-1));
        if (!item) return json(res, 404, { error: 'Release not found.' });
        Object.assign(item, validateRelease({ ...item, ...await body(req) }));
        return json(res, 200, item);
      }
      if (p === '/api/deliveries' && req.method === 'GET') return json(res, 200, deliveries);
      if (p === '/api/deliveries' && req.method === 'POST') {
        const item = simulateDelivery(await body(req)); deliveries.unshift(item);
        if (deliveries.length > 200) deliveries.pop();
        return json(res, 201, item);
      }
      return json(res, 404, { error: 'Route not found.' });
    } catch (error) {
      return json(res, 400, { error: error.message });
    }
  });
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 3000);
  makeServer().listen(port, process.env.HOST || '127.0.0.1', () => console.log(`Release Workbench listening on port ${port}`));
}
