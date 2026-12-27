// Run: node server.js   (Node 18 or newer, nothing to install)
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const { Game, allTitles } = require('./docs/game.js');
const PORT = process.env.PORT || 3000, DIR = path.join(__dirname, 'docs');
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const movies = JSON.parse(fs.readFileSync(path.join(DIR, 'movies.json'), 'utf8'));
const practice = JSON.parse(fs.readFileSync(path.join(DIR, 'practice.json'), 'utf8'));
const titles = allTitles(JSON.parse(fs.readFileSync(path.join(DIR, 'titles.json'), 'utf8')), [...movies, ...practice]);
const ips = Object.values(os.networkInterfaces()).flat().filter(n => n.family === 'IPv4' && !n.internal).map(n => n.address);
const ip = ips.find(a => a.startsWith('192.168.')) || ips[0] || 'localhost';
const clients = new Set();
const push = c => c.res.write(`data: ${JSON.stringify(game.view(c.id))}\n\n`);
const game = new Game(movies, { titles, practice, seconds: Number(process.env.SECONDS) || 30, onchange: () => clients.forEach(push) });

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/address') return res.end(`http://${ip}:${PORT}`);
  if (url.pathname === '/titles') return res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify(titles));
  if (url.pathname === '/events') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' });
    const c = { id: url.searchParams.get('id'), res };
    clients.add(c); game.presence(c.id, true); push(c);
    req.on('close', () => { clients.delete(c); if (![...clients].some(o => o.id === c.id)) game.presence(c.id, false); });
    return;
  }
  if (url.pathname === '/api' && req.method === 'POST') {
    let body = '';
    req.on('data', d => { body += d; if (body.length > 2000) req.destroy(); });
    req.on('end', () => {
      try {
        const m = JSON.parse(body);
        if (m.type === 'join' && m.id && m.id !== 'tv') game.join(String(m.id), m.name, m.icon);
        if (m.type === 'guess') game.guess(m.id, m.text);
        if (m.type === 'skip') game.skip(m.id);
        if (m.type === 'year') game.guessYear(m.id, m.text);
        if (m.type === 'next' && (m.id === 'tv' || m.id === game.players[0]?.id)) game.next({ practice: m.practice === true, lobby: m.lobby === true, game: Number(m.game) });
        res.end('ok');
      } catch { res.writeHead(400).end(); }
    });
    return;
  }
  let name;
  try { name = { '/': '/phone.html', '/tv': '/tv.html' }[url.pathname] || decodeURIComponent(url.pathname); } catch { return res.writeHead(400).end(); }
  const file = path.join(DIR, name);
  if (!file.startsWith(DIR + path.sep) || ['/movies.json', '/practice.json'].includes(name)) return res.writeHead(404).end();
  fs.readFile(file, (err, data) => err ? res.writeHead(404).end() : res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream' }).end(data));
}).listen(PORT, () => console.log(`\n  TV:     http://localhost:${PORT}/tv\n  Phones: http://${ip}:${PORT}  (same wifi)\n`));
