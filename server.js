/* Onlayn o'yin serveri:  npm install  &&  npm start  ->  http://localhost:8080 */
const http = require('http'), fs = require('fs'), path = require('path');
const { WebSocketServer } = require('ws');
/* Sahifa: avval loyiha ildizidagi shaxmat3d.html, bo'lmasa dist/ ichidagisi */
const candidates = [path.join(__dirname, 'shaxmat3d.html'), path.join(__dirname, 'dist', 'shaxmat3d.html')];
const page = candidates.find(f => fs.existsSync(f));
if (!page) { console.error("shaxmat3d.html topilmadi. Avval 'python3 build.py' ni ishga tushiring va faylni repoga qo'shing."); process.exit(1); }
const html = fs.readFileSync(page);

const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (url === '/health') { res.writeHead(200); return res.end('ok'); }
  if (url !== '/') { res.writeHead(404); return res.end('Topilmadi'); }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
});

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 8192 });
function broadcast() {
  const peers = [...wss.clients].filter(c => c.peer).map(c => c.peer);
  const msg = JSON.stringify({ peers });
  for (const c of wss.clients) if (c.readyState === 1) c.send(msg);
}
wss.on('connection', ws => {
  ws.alive = true;
  ws.on('pong', () => { ws.alive = true; });
  ws.on('error', () => {});
  ws.on('message', data => {
    try {
      const { id, presence } = JSON.parse(data);
      if (typeof id !== 'string' || !presence || typeof presence !== 'object') return;
      if (data.length > 4096) return;
      ws.peer = { id: ws.peer?.id || id.slice(0, 20), presence };
      broadcast();
    } catch {}
  });
  ws.on('close', broadcast);
});
setInterval(() => {
  for (const c of wss.clients) {
    if (!c.alive) { c.terminate(); continue; }
    c.alive = false; c.ping();
  }
}, 15000);

const port = process.env.PORT || 8080;
server.listen(port, () => console.log(`Shaxmat serveri: http://localhost:${port}`));
