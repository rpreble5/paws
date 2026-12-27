// Run before publishing: node stamp.js
// Gives every script, style and data file a version, so browsers never mix old and new ones.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), D = path.join(__dirname, 'docs');
const FILES = ['index.html', 'play.html', 'zoom.html', 'style.css', 'game.js', 'ui.js', 'net.js', 'sound.js', 'movies.json', 'practice.json', 'titles.json'];
const clean = t => t.replace(/\?v=[0-9a-f]+/g, '').replace(/PAWS_VERSION = '[^']*'/, "PAWS_VERSION = ''");
const hash = crypto.createHash('sha1');
for (const f of FILES) hash.update(clean(fs.readFileSync(path.join(D, f), 'utf8')));
for (const f of fs.readdirSync(path.join(D, 'sounds')).sort()) hash.update(f).update(fs.readFileSync(path.join(D, 'sounds', f)));
const v = hash.digest('hex').slice(0, 8);
for (const f of ['index.html', 'play.html', 'zoom.html']) {
  const p = path.join(D, f);
  fs.writeFileSync(p, clean(fs.readFileSync(p, 'utf8')).replace(/PAWS_VERSION = ''/, `PAWS_VERSION = '${v}'`)
    .replace(/((?:src|href)="[\w./]+\.(?:js|css))"/g, `$1?v=${v}"`));
}
fs.writeFileSync(path.join(D, 'version.txt'), v);
console.log(v);
