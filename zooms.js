// Puts changes copied from the zoom editor into the game: node zooms.js changes.txt
const fs = require('fs'), path = require('path'), P = path.join(__dirname, 'docs', 'movies.json');
const text = fs.readFileSync(process.argv[2], 'utf8'), changes = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
const movies = JSON.parse(fs.readFileSync(P, 'utf8'));
for (const [k, frames] of Object.entries(changes)) {
  const m = movies.find(m => m.image.replace(/^images\/|\.\w+$/g, '') === k);
  const ok = Array.isArray(frames) && frames.length === 4 && frames.every(f => Array.isArray(f) && f.length === 3 && f.every(n => typeof n === 'number' && n > -1 && n < 2) && f[2] >= .03 && f[2] <= 1);
  if (!m || !ok) throw new Error(`Can't use the change for "${k}"`);
  m.frames = frames; console.log('Updated', m.title);
}
fs.writeFileSync(P, '[\n' + movies.map(m => '  ' + JSON.stringify(m)).join(',\n') + '\n]\n');
