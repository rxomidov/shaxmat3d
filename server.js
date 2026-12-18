/* Onlayn o'yin serveri:  npm install  &&  npm start  ->  http://localhost:8080 */
const http = require('http'), fs = require('fs'), path = require('path');
const { WebSocketServer } = require('ws');
const page = path.join(__dirname, 'dist', 'shaxmat3d.html');

const server = http.createServer((req, res) => {
  if (req.url.split('?')[0] !== '/') { res.writeHead(404); return res.end('Topilmadi'); }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  fs.createReadStream(page).pipe(res);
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
