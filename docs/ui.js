// Draws the TV screen and the phone screen. Both take the state from game.js.
(function (root) {
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  // Player icons on a coloured badge. The names match ICONS in game.js.
  const K = 'stroke="#1c1a22" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
  const ART = {
    popcorn: `<g fill="#fff3c4" ${K}><circle cx="36" cy="36" r="10"/><circle cx="64" cy="36" r="10"/><circle cx="50" cy="28" r="12"/></g><path d="M26 42h48l-7 40H33z" fill="#fff" ${K}/><path d="M36 44l4 36h7l-2-36zM55 44l-2 36h7l4-36z" fill="#d93a2b"/>`,
    tape: `<rect x="16" y="28" width="68" height="46" rx="5" fill="#2b2833" ${K}/><rect x="25" y="34" width="50" height="12" rx="2" fill="#fff8e8"/><rect x="28" y="51" width="44" height="16" rx="8" fill="#8d8798"/><circle cx="37" cy="59" r="6" fill="#fff"/><circle cx="63" cy="59" r="6" fill="#fff"/>`,
    glasses: `<path d="M12 38h76v14c0 12-6 16-16 16-9 0-14-5-17-13h-10c-3 8-8 13-17 13-10 0-16-4-16-16z" fill="#fff" ${K}/><path d="M20 45h22c0 10-4 16-12 16-7 0-10-4-10-11z" fill="#e23b32"/><path d="M58 45h22v5c0 7-3 11-10 11-8 0-12-6-12-16z" fill="#2bb3d6"/>`,
    ticket: `<g transform="rotate(-14 50 50)"><path d="M12 34h76v11a6 6 0 0 0 0 12v11H12V57a6 6 0 0 0 0-12z" fill="#f7bd33" ${K}/><path d="M66 37v28" stroke="#1c1a22" stroke-width="3" stroke-dasharray="4 5"/><path d="M40 40l3.400 7 7.600 1-5.600 5.300 1.400 7.600-6.800-3.700-6.800 3.700 1.400-7.600-5.600-5.300 7.600-1z" fill="#d93a2b"/></g>`,
    reel: `<circle cx="50" cy="50" r="33" fill="#d5d9e0" ${K}/><g fill="#4a4656"><circle cx="50" cy="31" r="7.500"/><circle cx="68" cy="44" r="7.500"/><circle cx="61" cy="65" r="7.500"/><circle cx="39" cy="65" r="7.500"/><circle cx="32" cy="44" r="7.500"/></g><circle cx="50" cy="50" r="5" fill="#1c1a22"/>`,
    clapper: `<rect x="18" y="44" width="64" height="36" rx="3" fill="#2b2833" ${K}/><g transform="rotate(-12 18 42)"><rect x="18" y="28" width="64" height="14" rx="2" fill="#fff" ${K}/><path d="M28 29l-7 12h10l7-12zM48 29l-7 12h10l7-12zM68 29l-7 12h10l7-12z" fill="#1c1a22"/></g><path d="M26 56h48M26 67h30" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
    soda: `<path d="M54 30l6-18 12-3" fill="none" stroke="#1c1a22" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path d="M54 30l6-18 12-3" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/><path d="M29 38h42l-6 46H35z" fill="#d93a2b" ${K}/><rect x="24" y="29" width="52" height="10" rx="4" fill="#fff" ${K}/><path d="M31.500 54h37l-1.800 14H33.300z" fill="#fff"/>`,
    candy: `<g fill="#7fd0c4" ${K}><circle cx="38" cy="26" r="8"/><circle cx="60" cy="24" r="8" fill="#f3a6c0"/><circle cx="49" cy="20" r="8" fill="#9cc95a"/></g><rect x="25" y="30" width="50" height="54" rx="4" fill="#7a3fa0" ${K}/><path d="M27 47h46v18H27z" fill="#f7bd33"/><circle cx="38" cy="56" r="5" fill="#d93a2b"/><circle cx="50" cy="56" r="5" fill="#fff"/><circle cx="62" cy="56" r="5" fill="#3b8a57"/>`
  };
  const head = (kind, c) => `<svg class="pet" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="${c}" stroke="#1c1a22" stroke-width="3"/><g transform="translate(3 3) scale(.94)">${ART[kind] || ART.popcorn}</g></svg>`;
  const num = n => n.toLocaleString('en-US');
  // Moves and scales a picture so this part of it fills the screen.
  const place = ([x, y, h]) => `translate(${50 - 100 * x / h}%, ${50 - 100 * y / h}%) scale(${1 / h})`;
  const ranked = s => [...s.players].sort((a, b) => b.score - a.score);
  const TAPES = ['#c8372d', '#f4b62c', '#1d1b24', '#f7ead0', '#2c4f9e', '#1d1b24', '#e77f34', '#7a2f56', '#f7ead0', '#1d1b24', '#3b8a57'];
  const shelf = n => `<div class="shelf"><b>${['New releases', 'Staff picks', 'Family'][n]}</b>${Array.from({ length: 44 }, (_, i) => {
    const c = TAPES[(i * 7 + n * 5 + (i * i) % 4) % TAPES.length];
    return `<i style="background:${c};height:${88 + (i * 5 + n) % 3 * 5}%"></i>`; }).join('')}</div>`;
  // Holiday touches. Set to false when the season is over.
  const HOLIDAY = false;
  const hat = HOLIDAY ? '<svg class="hat" viewBox="0 0 100 80" aria-hidden="true"><path d="M14 60C18 22 48 2 84 16c8 4 10 14 6 22-8-6-14-4-16 0l8 22z" fill="#d93a2b" stroke="#7d1a12" stroke-width="3"/><rect x="6" y="54" width="82" height="20" rx="10" fill="#fff"/><circle cx="89" cy="42" r="10" fill="#fff"/></svg>' : '';
  const BULBS = ['#d93a2b', '#f7bd33', '#3b8a57', '#2c6fd0'];
  const lights = HOLIDAY ? `<div class="lights" aria-hidden="true">${Array.from({ length: 22 }, (_, i) => `<i style="--b:${BULBS[i % 4]};animation-delay:${-(i % 4) * .8}s"></i>`).join('')}</div>` : '';
  const snow = HOLIDAY ? `<div class="snow" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="left:${(i * 37) % 100}%;font-size:${.7 + (i * 7) % 5 * .2}em;animation-duration:${9 + (i * 5) % 8}s;animation-delay:${-(i * 1.7) % 16}s"></i>`).join('')}</div>` : '';
  const sign = '<h1 class="sign"><span>Paws &amp; Rewind</span><small>Video rentals</small>' + hat + '</h1>';

  // A web address becomes a QR code; the demo passes plain text instead.
  function invite(address) {
    if (!/^http/.test(address)) return `<p class="join">Sign up on <strong>${esc(address)}</strong></p>`;
    const qr = qrcode(0, 'M'); qr.addData(address); qr.make();
    const code = address.split('#')[1];                // the web version also shows its store code
    return `<div class="qr${code ? ' coded' : ''}">${qr.createSvgTag({ cellSize: 4, margin: 16, scalable: true })}${code ? `<b>${esc(code)}</b>` : ''}</div>`;
  }

  // One button per set game.
  const starts = (s, off = '') => s.games.map(g => `<button data-next data-game="${g}" ${off}>${s.games.length > 1 ? 'Game ' + g : 'Open the store'}</button>`).join('');

  // The scoreboard starts with the old totals, then adds the new points and moves people into place.
  function updateScores(el, s, sound) {
    const lis = [...el.querySelectorAll('.side li')], title = el.querySelector('.side h3');
    if (!s.players.some(p => p.gained)) return;
    const old = p => p.score - p.gained, top = f => { const m = Math.max(...s.players.map(f)); return s.players.filter(p => f(p) === m); };
    const now = top(p => p.score), before = top(old);
    setTimeout(() => {
      if (!title.isConnected) return;
      sound?.play('count');
      const t0 = performance.now();
      (function count() {
        const t = Math.min(1, (performance.now() - t0) / 700);
        lis.forEach(li => { const p = s.players[li.dataset.i]; li.lastElementChild.textContent = num(Math.round((old(p) + p.gained * t) / 10) * 10); });
        if (t < 1) return requestAnimationFrame(count);
        if (!title.isConnected) return;
        title.parentNode.classList.add('settled');        // moving a row must not replay its points
        const from = lis.map(li => li.offsetTop);
        [...lis].sort((a, b) => s.players[b.dataset.i].score - s.players[a.dataset.i].score).forEach(li => li.parentNode.append(li));
        lis.forEach((li, i) => { const dy = from[i] - li.offsetTop; if (dy) li.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 500, easing: 'ease-in-out' }); });
        const newLead = now.length === 1 && (before.length > 1 || before[0] !== now[0]);
        title.textContent = now.length > 1 ? 'Tied for first!' : `${now[0].name} ${newLead ? 'takes the lead!' : 'stays on top'}`;
        if (newLead) sound?.play('lead');
      })();
    }, 1900);
  }

  function mountTV(el, send, address, sound) {
    if (sound) {
      const b = document.createElement('button'), icon = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/><path d="${on ? 'M16 8.5q3 3.5 0 7M18.5 6q5 6 0 12' : 'M16 9l6 6M22 9l-6 6'}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
      const label = () => { const on = sound.live() && !sound.isMuted(); b.innerHTML = icon(on) + (sound.live() ? '' : '<span>Turn on sound</span>'); b.setAttribute('aria-label', !sound.live() ? 'Turn on sound' : on ? 'Mute' : 'Unmute'); };
      b.className = 'sound'; b.type = 'button'; label(); sound.onchange(label);
      b.addEventListener('click', () => { if (!sound.live()) { sound.unlock(); if (sound.isMuted()) sound.mute(false); } else sound.mute(); b.blur(); });
      // Music volume: always there in the lobby, otherwise when the mouse is on the speaker. Arrow keys work any time.
      const bar = document.createElement('div'), vol = document.createElement('input');
      bar.className = 'sound-bar'; Object.assign(vol, { type: 'range', min: 0, max: 100, step: 5, value: sound.volume() });
      vol.setAttribute('aria-label', 'Music volume'); vol.addEventListener('input', () => sound.setVolume(Number(vol.value))); vol.addEventListener('change', () => vol.blur());
      sound.onchange(() => { vol.value = sound.volume(); });
      bar.append(vol, b); el.after(bar);
      addEventListener('keydown', e => { const d = { ArrowUp: 5, ArrowDown: -5 }[e.key]; if (d && !/INPUT/.test(e.target.tagName)) { e.preventDefault(); sound.setVolume(sound.volume() + d); } });
      // Any other click or key press on this screen also switches the sound on.
      const wake = e => { if (!sound.live() && !bar.contains(e.target)) sound.unlock(); };
      addEventListener('pointerup', wake); addEventListener('keydown', wake);
      addEventListener('keydown', e => { if (e.key.toLowerCase() === 'm' && !/INPUT/.test(e.target.tagName)) sound.mute(); });
    }
    const join = invite(address), scan = join.includes('class="qr');
    let raf, was, due, worth, show;
    el.classList.add('tv');
    el.addEventListener('click', e => { const b = e.target.closest('[data-next]'); if (b) send({ type: 'next', practice: b.dataset.next === 'practice', lobby: b.dataset.next === 'lobby', game: Number(b.dataset.game) || 0 }); });
    const chips = s => s.players.map(p => `<li>${head(p.kind, p.color)}<b>${esc(p.name)}</b></li>`).join('');
    // The bottom row while guessing: everyone's score, or how their guess went. Nothing changes size.
    const crew = s => s.players.map(p => `<li class="${p.solved ? 'ok' : p.skipped ? 'skip' : p.missed ? 'no' : ''}">${head(p.kind, p.color)}<div><b>${esc(p.name)}</b><em>${p.solved ? 'Got it!' : p.skipped ? 'Skipped' : p.missed ? 'Wrong' : p.away ? 'Away' : num(p.score)}</em></div></li>`).join('');
    const countdown = where => {
      const clock = el.querySelector(where);
      (function frame() {
        const n = Math.max(0, Math.ceil((due - performance.now()) / 1000));
        clock.textContent = (n / 60 | 0) + ':' + String(n % 60).padStart(2, '0');
        raf = requestAnimationFrame(frame);
      })();
    };
    // What everybody guessed, shown while they answer the bonus question.
    const asking = s => {
      el.querySelector('.said').innerHTML = s.players.map(p => `<li class="${p.done ? 'ok' : ''}">${head(p.kind, p.color)}<div><b>${esc(p.name)}</b><p>${p.tries.map(t => t.right ? `<mark>Got it, zoom ${t.step}</mark>` : `<q>${esc(t.text)}</q>`).join(' ') || 'No guesses'}</p></div></li>`).join('');
      due = performance.now() - s.elapsed + s.ms;
      cancelAnimationFrame(raf); countdown('.left');
    };
    // Shows the current zoom step. Changing it on a picture already on screen glides to the new size.
    const step = s => {
      el.querySelector('.crew').innerHTML = crew(s);
      el.querySelector('.worth strong').textContent = s.worth;
      el.querySelector('.due span').textContent = s.stage + 1 < s.stages ? 'Zooms out in' : 'Due back in';
      el.querySelector('.film img').style.transform = place(s.frames[s.stage]);
      due = performance.now() - s.elapsed + s.ms;
    };
    const awards = s => s.awards?.length ? `<ul class="awards">${s.awards.map(a => `<li><b>${esc(a.title)}</b><span>${a.who.map(esc).join(' & ')}<small>${esc(a.why)}</small></span></li>`).join('')}</ul>` : '';
    // After a while on the scores, the game's pictures go by, next to the real frames. Then back to the scores.
    const gallery = s => {
      const pics = s.gallery || [], wall = document.createElement('div');
      let i = -1;
      wall.className = 'gallery'; wall.hidden = true; el.append(wall);
      const later = ms => { clearTimeout(show); show = setTimeout(turn, ms); };
      function turn() {
        if (!wall.isConnected || !pics.length) return;
        if (++i >= pics.length) { i = -1; wall.hidden = true; return later(15000); }
        const m = pics[i], next = pics[i + 1];
        wall.hidden = false;
        wall.innerHTML = `<div class="pair-up${m.still ? '' : ' one'}"><img alt="Our version" src="${esc(m.image)}">${m.still ? `<img alt="The real movie" src="${esc(m.still)}">` : ''}</div><h2>${esc(m.title)} <span>${esc(m.year)}</span></h2>`;
        if (next) for (const src of [next.image, next.still]) if (src) new Image().src = src;
        later(6000);
      }
      wall.addEventListener('click', () => { i = -1; wall.hidden = true; later(15000); });
      later(15000);
    };
    return s => {
      sound?.state(s);
      const key = s.phase + s.round + (s.phase === 'half' || s.phase === 'final' ? '.' + s.players.length : '');
      if (['reveal', 'half', 'final'].includes(s.phase) && key === was) return;
      if (s.phase === 'play' && key === was) return step(s);
      if (s.phase === 'year' && key === was) return asking(s);
      was = key; cancelAnimationFrame(raf); clearTimeout(show);
      if (s.phase === 'lobby') el.innerHTML = `<div class="store">${[0, 1, 2].map(shelf).join('')}${snow + lights}</div><div class="lobby">${sign}
        <div class="counter${scan ? ' scan' : ''}">${join}<div class="desk">${scan ? '<h2>Scan to become a member</h2>' : ''}
        <ul class="chips">${chips(s) || '<li class="none">Waiting for the first member</li>'}</ul>
        <div class="go${s.games.length > 7 ? ' many' : ''}">${s.games.length > 5 ? '<b>Game</b>' + starts(s, s.players.length ? '' : 'disabled').replace(/>Game (\d+)</g, ' aria-label="Game $1">$1<') : starts(s, s.players.length ? '' : 'disabled')}${s.practice ? `<button class="alt" data-next="practice" ${s.players.length ? '' : 'disabled'}>Practice</button>` : ''}</div></div></div></div>`;
      if (s.phase === 'play') {
        el.innerHTML = `<div class="store">${[0, 1, 2].map(shelf).join('')}</div><div class="film"><img alt="Zoomed-in movie scene" src="${esc(s.image)}"></div>
          <div class="info"><p class="rent">${s.practising ? 'Practice' : s.games.length > 1 ? `Game ${s.game}: rental` : 'Rental'} ${s.nth} of ${s.of}</p><p class="worth"><strong></strong> points</p><p class="due"><span></span> <strong></strong></p></div><ul class="crew"></ul>`;
        step(s);
        if (s.upcoming) new Image().src = s.upcoming;
        countdown('.due strong');
      }
      const box = label => `<div class="box"><p class="kind">Be kind, rewind</p>${s.phase === 'reveal' && s.still ? `<div class="real"><img alt="The real movie" src="${esc(s.still)}"><img class="ours" alt="Our version" src="${esc(s.image)}"></div>` : `<img alt="The full scene" src="${esc(s.image)}">`}<div class="label"><h2>${esc(s.title)}</h2><span>${esc(label)}</span></div></div>`;
      if (s.phase === 'year') {
        el.innerHTML = `<div class="store">${[0, 1, 2].map(shelf).join('')}${lights}</div><div class="reveal asking${s.players.length > 5 ? ' full' : ''}">${box('Year?')}
          <div class="side"><h3>Bonus: what year? <strong class="left"></strong></h3><ol class="said"></ol></div></div>`;
        if (s.still) new Image().src = s.still;           // ready for the reveal
        asking(s);
      }
      if (s.phase === 'reveal') el.innerHTML = `<div class="store">${[0, 1, 2].map(shelf).join('')}${lights}</div><div class="reveal asking tally">${box(s.year)}
        <div class="side scores"><h3>${s.players.some(p => p.gained) ? 'This round' : 'No points this time'}</h3>
        <div class="cols" aria-hidden="true"><span>Movie</span><span>Year</span><span>Total</span></div><ol>${s.players.map((p, i) => [p, i]).sort((a, b) => (b[0].score - b[0].gained) - (a[0].score - a[0].gained)).map(([p, i]) => { const movie = p.gained - p.bonus; return `<li data-i="${i}">${head(p.kind, p.color)}<b>${esc(p.name)}<small>${p.year ? `said ${p.year}` : 'no year'}</small></b><em class="${movie ? 'got' : ''}">${movie ? '+' + num(movie) : '0'}</em><em class="yr ${p.bonus ? 'got' : ''}">${p.bonus ? '+' + p.bonus : '0'}</em><strong>${num(p.score - p.gained)}</strong></li>`; }).join('')}</ol>
        <button data-next>${s.nth < s.of ? 'Next rental' : 'See the scores'}</button></div></div>`;
      if (s.phase === 'reveal') updateScores(el, s, sound);
      if (s.phase === 'half') { const r = ranked(s), w = r.filter(p => p.score === r[0].score);
        el.innerHTML = `<div class="store">${[0, 1, 2].map(shelf).join('')}${snow + lights}</div><div class="final"><div class="frame"><h2>Intermission</h2><div class="photo">${w.slice(0, 3).map(p => head(p.kind, p.color)).join('')}</div><p>${w.length > 1 ? 'Tied for first!' : esc(w[0].name) + ' is ahead'}</p>${awards(s)}</div>
        <div class="receipt"><h3>After game ${s.game}</h3><ol>${r.map(p => `<li><b>${esc(p.name)}</b><strong>${num(p.score)}</strong></li>`).join('')}</ol><p>Grab a snack. Scores carry over.</p><div class="go"><button data-next>Start game ${s.after}</button><button class="alt" data-next="lobby">Stop here</button></div></div></div>`; }
      if (s.phase === 'final') { const r = ranked(s), w = r.filter(p => p.score === r[0].score);
        el.innerHTML = `<div class="store">${[0, 1, 2].map(shelf).join('')}${snow + lights}</div><div class="final"><div class="frame"><h2>Employee of the month</h2><div class="photo">${w.slice(0, 3).map(p => head(p.kind, p.color)).join('')}</div><p>${w.length > 2 ? w.length + '-way tie!' : w.map(p => esc(p.name)).join(' & ')}</p>${awards(s)}</div>
        <div class="receipt"><h3>Paws &amp; Rewind</h3><ol>${r.map(p => `<li><b>${esc(p.name)}</b><strong>${num(p.score)}</strong></li>`).join('')}</ol><p>Late fees: $0.00. Thanks for renting!</p><button data-next>Back to the lobby</button></div></div>`; }
      if (s.phase === 'half' || s.phase === 'final') gallery(s);
    };
  }

  function mountPhone(el, send, suggest = () => []) {
    let was, icon;
    const icons = root.PawsGame.ICONS, names = { popcorn: 'Popcorn', tape: 'Video tape', glasses: '3D glasses', ticket: 'Movie ticket', reel: 'Film reel', clapper: 'Clapperboard', soda: 'Soda', candy: 'Candy' };
    // Marks the chosen icon, and greys out the ones other players already have.
    const pick = s => {
      const taken = s.players.map(p => p.kind);
      if (!icon || taken.includes(icon)) icon = Object.keys(icons).find(k => !taken.includes(k));
      el.querySelectorAll('[data-icon]').forEach(b => { b.disabled = taken.includes(b.dataset.icon); b.setAttribute('aria-pressed', b.dataset.icon === icon); });
    };
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-icon]');
      if (b) { icon = b.dataset.icon; el.querySelectorAll('[data-icon]').forEach(o => o.setAttribute('aria-pressed', o === b)); }
    });
    const offer = i => { const box = el.querySelector('.picks'); if (box) box.innerHTML = suggest(i.value).map(t => `<button type="button">${esc(t)}</button>`).join(''); };
    el.addEventListener('input', e => e.target.id === 'guess' && offer(e.target));
    // Keeps the keyboard open when a suggestion is tapped.
    el.addEventListener('pointerdown', e => e.target.closest('.picks') && e.preventDefault());
    el.addEventListener('click', e => {
      const b = e.target.closest('.picks button');
      if (b) { el.querySelector('#guess').value = b.textContent; el.querySelector('.picks').innerHTML = ''; }
    });
    el.classList.add('phone');
    el.addEventListener('click', e => { const b = e.target.closest('[data-next]'); if (b) send({ type: 'next', practice: b.dataset.next === 'practice', lobby: b.dataset.next === 'lobby', game: Number(b.dataset.game) || 0 }); });
    el.addEventListener('submit', e => {
      e.preventDefault();
      const i = e.target.querySelector('input'), v = i.value.trim();
      if (!v) return;
      send(i.name === 'who' ? { type: 'join', name: v, icon } : i.name === 'year' ? { type: 'year', text: v } : { type: 'guess', text: v });
      if (i.name !== 'who') { i.value = ''; offer(i); }
    });
    // The year keypad. Works with a real keyboard too.
    const press = k => {
      const form = el.querySelector('.keypad');
      if (!form) return;
      const i = form.elements.year;
      i.value = k === 'del' ? i.value.slice(0, -1) : (i.value + k).slice(0, 4);
      form.querySelectorAll('output i').forEach((d, n) => { d.textContent = i.value[n] || ''; });
      form.querySelector('.lock').disabled = i.value.length < 4;
    };
    el.addEventListener('click', e => { const b = e.target.closest('[data-key]'); if (b) press(b.dataset.key); });
    addEventListener('keydown', e => { if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('del'); });
    el.addEventListener('click', e => e.target.closest('[data-skip]') && send({ type: 'skip' }));
    return s => {
      const p = s.players[s.you], host = s.you === 0;
      const key = p ? s.phase + s.round + p.solved + p.done : 'join' + (s.players.length >= 8);
      if (key !== was) {
        was = key;
        const card = p && `<div class="card" style="--c:${p.color}"><span>Member card</span>${head(p.kind, p.color)}<b>${esc(p.name)}</b></div>`;
        const next = t => host ? `<button data-next>${t}</button>` : '<p>Watch the TV</p>';
        el.innerHTML = !p ? (s.players.length >= 8 ? `${sign}<p>The store is full. Eight members is the limit.</p>`
            : `${sign}<form autocomplete="off"><label for="who">Name on your card</label><input id="who" name="who" maxlength="12"><p class="pick">Pick your icon</p><div class="icons">${Object.keys(icons).map(k => `<button type="button" data-icon="${k}" aria-label="${names[k]}">${head(k, icons[k])}</button>`).join('')}</div><button>Sign me up</button></form>`)
          : s.phase === 'lobby' ? `${card}<h2>${host ? 'Pick a game' : 'You’re a member'}</h2>${host ? `<div class="go">${starts(s)}</div>` : next('')}${host && s.practice ? '<button class="alt" data-next="practice">Practice round</button>' : ''}`
          : s.phase === 'play' ? (p.solved ? `<h2 class="big">+${p.gained}</h2><p>Got it! Don’t say it out loud.</p>`
            : `<form class="ask" autocomplete="off"><label for="guess">What’s the movie? <span class="now"></span></label><input id="guess" name="guess" maxlength="80" autocapitalize="off" autocorrect="off" placeholder="Start typing a title" enterkeyhint="send"><div class="pair"><button>Guess</button><button type="button" class="alt" data-skip>Skip</button></div><p class="msg" role="status"></p><div class="picks"></div></form>`)
          : s.phase === 'year' ? (p.done ? `<h2>${esc(s.title)}</h2><p>Your answer is in. Watch the TV.</p>`
            : `<form class="ask keypad" autocomplete="off"><h2>${esc(s.title)}</h2><p>What year did it come out?</p><input type="hidden" name="year"><output aria-label="Year">${'<i></i>'.repeat(4)}</output>
              <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-key="${n}">${n}</button>`).join('')}<button type="button" class="alt" data-skip>Skip</button><button type="button" data-key="0">0</button><button type="button" class="alt" data-key="del" aria-label="Delete">⌫</button></div>
              <button class="lock" disabled>Lock it in</button></form>`)
          : s.phase === 'reveal' ? `<h2>${esc(s.title)} (${s.year})</h2><dl class="slip"><div><dt>Movie</dt><dd>${p.gained - p.bonus ? '+' + num(p.gained - p.bonus) : 0}</dd></div><div><dt>Year<small>${p.year ? `you said ${p.year}` : 'no guess'}</small></dt><dd>${p.bonus ? '+' + p.bonus : 0}</dd></div><div class="sum"><dt>Total</dt><dd>${num(p.score)}</dd></div></dl>${next(s.nth < s.of ? 'Next rental' : 'See the scores')}`
          : s.phase === 'half' ? `${card}<h2>${num(p.score)} points</h2><p>Game ${s.game} done</p>${next(`Start game ${s.after}`)}${host ? '<button class="alt" data-next="lobby">Stop here</button>' : ''}`
          : `${card}<h2>${num(p.score)} points</h2>${next('Back to the lobby')}`;
        if (s.phase === 'play' && !p?.solved) el.querySelector('input')?.focus({ preventScroll: true });
      }
      if (!p) pick(s);
      const msg = el.querySelector('.msg');
      if (msg) {
        el.querySelectorAll('.pair button').forEach(b => { b.disabled = p.missed; });   // they can still type ahead
        el.querySelector('.now').textContent = `${s.worth} points`;
        msg.textContent = !p.missed ? '' : p.skipped ? 'Skipped' : 'Wrong!';
      }
    };
  }
  root.PawsUI = { mountTV, mountPhone, place };
})(this);
