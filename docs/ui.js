// Draws the TV screen and the phone screen. Both take the state from game.js.
(function (root) {
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const num = n => n.toLocaleString('en-US'), plus = n => n ? '+' + num(n) : '0';
  const calm = root.matchMedia?.('(prefers-reduced-motion:reduce)').matches;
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
  const PAW = '<path d="M50 46c14 0 27 14 27 28 0 9-7 14-15 13-5-1-8-2-12-2s-7 1-12 2c-8 1-15-4-15-13 0-14 13-28 27-28z"/><ellipse cx="17" cy="45" rx="9.500" ry="13" transform="rotate(-24 17 45)"/><ellipse cx="83" cy="45" rx="9.500" ry="13" transform="rotate(24 83 45)"/><ellipse cx="37" cy="23" rx="10" ry="14" transform="rotate(-8 37 23)"/><ellipse cx="63" cy="23" rx="10" ry="14" transform="rotate(8 63 23)"/>';
  const head = p => `<svg class="pet" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49" fill="${p.color}"/><g transform="translate(3 3) scale(.94)">${ART[p.kind] || ART.popcorn}</g></svg>`;
  const logo = `<h1 class="logo" aria-label="Paws & Rewind">Paws <svg viewBox="0 0 100 100" aria-hidden="true"><g fill="currentColor">${PAW}</g></svg> Rewind</h1>`;
  // Moves and scales a picture so this part of it fills the screen. The zoom editor uses it.
  const place = ([x, y, h]) => `translate(${50 - 100 * x / h}%, ${50 - 100 * y / h}%) scale(${1 / h})`;
  const ranked = s => [...s.players].sort((a, b) => b.score - a.score);
  const starts = (s, off = '') => s.games.map(g => `<button data-next data-game="${g}" ${off} aria-label="Game ${g}">${s.games.length > 1 ? g : 'Start'}</button>`).join('');
  const list = names => names.length < 3 ? names.join(' & ') : names.slice(0, -1).join(', ') + ' & ' + names.at(-1);

  // The backdrop: faint rows of player icons. Every other row drifts the other way, slowly.
  function drift() {
    const box = document.createElement('div'), K8 = Object.keys(ART);
    const ink = s => s.replace(/#([0-9a-f]{6}|[0-9a-f]{3})\b/gi, (_, h) => {
      if (h.length === 3) h = [...h].map(c => c + c).join('');
      const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)), l = ((r * .3 + g * .59 + b * .11) / 255) ** 1.5, m = x => Math.round(x + (255 - x) * l);
      return `rgb(${m(34)},${m(28)},${m(61)})`;
    });
    box.className = 'drift'; box.setAttribute('aria-hidden', true);
    box.innerHTML = Array.from({ length: 10 }, (_, r) => {
      const g = Array.from({ length: 6 }, (_, c) => { const paw = c % 3 === 2, tilt = [-12, 9, -5, 14, -9, 6][(c + r) % 6]; return `<g transform="translate(${c * 160 + (paw ? 44 : 30)} ${paw ? 44 : 30}) rotate(${tilt} 50 50) scale(${paw ? .72 : 1})">${paw ? `<g fill="rgb(34,28,61)">${PAW}</g>` : ink(ART[K8[(r * 3 + c - (c > 2)) % 8]])}</g>`; }).join('');
      return `<i style="--time:${[230, 270, 250, 290][r % 4]}s;animation-delay:-${r * 61}s;--row:url(&quot;data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 128" width="960" height="128">${g}</svg>`)}&quot;)"></i>`;
    }).join('');
    return box;
  }

  // A web address becomes a QR code, with its store code below. Anything else is shown as text.
  function invite(address) {
    if (!/^http/.test(address)) return `<p class="address">${esc(address)}</p>`;
    const qr = qrcode(0, 'M'), code = address.split('#')[1];
    qr.addData(address); qr.make();
    return qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true }) + (code ? `<b>${esc(code)}</b>` : '');
  }

  // Speaker button and music volume, in the corner of the TV.
  function soundBar(el, sound) {
    const b = document.createElement('button'), icon = on => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/><path d="${on ? 'M16 8.5q3 3.5 0 7M18.5 6q5 6 0 12' : 'M16 9l6 6M22 9l-6 6'}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
    const label = () => { const on = sound.live() && !sound.isMuted(); b.innerHTML = icon(on) + (sound.live() ? '' : '<span>Turn on sound</span>'); b.setAttribute('aria-label', !sound.live() ? 'Turn on sound' : on ? 'Mute' : 'Unmute'); };
    b.className = 'sound'; b.type = 'button'; label(); sound.onchange(label);
    b.addEventListener('click', () => { if (!sound.live()) { sound.unlock(); if (sound.isMuted()) sound.mute(false); } else sound.mute(); b.blur(); });
    // The volume is always there in the lobby, otherwise when the mouse is on the speaker. Arrow keys work any time.
    const bar = document.createElement('div'), vol = document.createElement('input');
    bar.className = 'sound-bar'; Object.assign(vol, { type: 'range', min: 0, max: 100, step: 5, value: sound.volume() });
    vol.setAttribute('aria-label', 'Music volume'); vol.addEventListener('input', () => sound.setVolume(Number(vol.value))); vol.addEventListener('change', () => vol.blur());
    sound.onchange(() => { vol.value = sound.volume(); });
    bar.append(vol, b); el.after(bar);
    const typing = e => /INPUT/.test(e.target.tagName), wake = e => { if (!sound.live() && !bar.contains(e.target)) sound.unlock(); };
    addEventListener('keydown', e => { const d = { ArrowUp: 5, ArrowDown: -5 }[e.key]; if (d && !typing(e)) { e.preventDefault(); sound.setVolume(sound.volume() + d); } });
    // Any other click or key press on this screen also switches the sound on.
    addEventListener('pointerup', wake); addEventListener('keydown', wake);
    addEventListener('keydown', e => { if (e.key.toLowerCase() === 'm' && !typing(e)) sound.mute(); });
  }

  // When each part of the reveal happens, in milliseconds. Phones keep to it too, so they don't give it away.
  const DIGITS = [0, 420, 840, 1700], TIMES = { digits: 600, points: 2900, real: 4700, board: 7600 };

  function mountTV(el, send, address, sound) {
    if (sound) soundBar(el, sound);
    if (!el.parentNode.querySelector('.drift')) el.before(drift());
    el.classList.add('tv');
    for (const f of ['800 20px Bric', '500 20px Archivo', '700 20px Archivo']) document.fonts?.load(f);
    el.addEventListener('click', e => { const b = e.target.closest('[data-next]'); if (b) send({ type: 'next', practice: b.dataset.next === 'practice', lobby: b.dataset.next === 'lobby', game: Number(b.dataset.game) || 0 }); });
    let raf, was, scene, due, show, size, timers = [];
    const q = s => el.querySelector(s), later = (f, ms) => timers.push(setTimeout(f, ms)), play = (n, i) => sound?.play(n, i);
    const stop = () => { timers.forEach(clearTimeout); timers = []; clearTimeout(show); cancelAnimationFrame(raf); };

    // Sizes are in em, and 1em is a hundredth of the TV's width.
    const SPOTS = { whole: [12.5, 0, 75, 0], side: [4, 5, 47, 0], snap: [2.4, 24.5, 19.5, -4] };
    const zoomed = ([x, y, h]) => { const tall = 45.99 / h, wide = tall * 4 / 3; return [50 - x * wide, 28.125 - y * tall, wide, 0]; };
    function picture(spot, ms = 0) {
      const p = q('.pic'), [x, y, w, r] = Array.isArray(spot) ? spot : SPOTS[spot];
      p.style.transition = ms && !calm ? `transform ${ms}ms cubic-bezier(.6,0,.2,1), box-shadow ${ms}ms` : 'none';
      p.style.transform = `translate(${x}em,${y}em) rotate(${r}deg) scale(${w / 75})`;
      p.style.boxShadow = spot === 'snap' ? '0 0 0 1.5em #fff, 0 2em 5em #221c3d66' : '0 0 0 0 #fff';
    }
    // The biggest title that fits, on one line or two. Short ones pop up by letter, longer ones by word.
    function makeTitle(title) {
      const t = q('.title h2'), em = parseFloat(getComputedStyle(el).fontSize), words = title.split(' '), wide = text => { t.style.fontSize = '10em'; t.textContent = text; return t.offsetWidth / em; };
      const one = Math.min(11, 900 / wide(title)), letters = words.join('').length <= 10;
      let lines = [words], fs = one;
      if (one < 7 && words.length > 2) {
        let best = [1e9, 1];
        for (let i = 1; i < words.length; i++) { const w = Math.max(wide(words.slice(0, i).join(' ')), wide(words.slice(i).join(' '))); if (w < best[0]) best = [w, i]; }
        lines = [words.slice(0, best[1]), words.slice(best[1])]; fs = Math.min(7.4, 900 / best[0]);
      }
      t.innerHTML = lines.map(l => l.map(w => letters ? [...w].map(c => `<span class="letter">${esc(c)}</span>`).join('') : `<span>${esc(w)}</span>`).join(' ')).join('<br>');
      t.style.fontSize = fs + 'em'; size = { w: t.offsetWidth / em, h: t.offsetHeight / em };
    }
    function titleAt(big, ms = 0) {
      const t = q('.title'), k = big ? 1 : Math.min(1, 46 / size.w, 9.6 / size.h), x = big ? 50 - size.w / 2 : 27.5 - size.w * k / 2, y = big ? 51 - size.h : 42 + (10 - size.h * k) / 2;
      t.style.transition = ms && !calm ? `transform ${ms}ms cubic-bezier(.6,0,.2,1)` : 'none'; t.style.transform = `translate(${x}em,${y}em) scale(${k})`;
    }
    const countdown = (s, bar, text) => {
      const total = s.ms; due = performance.now() - s.elapsed + total; cancelAnimationFrame(raf);
      (function frame() {
        const left = Math.max(0, due - performance.now()), n = Math.ceil(left / 1000);
        q(bar).style.transform = `scaleX(${Math.min(1, left / total)})`;
        if (text) q(text).textContent = (n / 60 | 0) + ':' + String(n % 60).padStart(2, '0');
        raf = requestAnimationFrame(frame);
      })();
    };
    const crew = s => s.players.map(p => `<li class="${p.solved ? 'ok' : p.skipped ? 'skip' : p.missed ? 'no' : ''}">${head(p)}<div><b>${esc(p.name)}</b><em>${p.solved ? 'Got it!' : p.skipped ? 'Skipped' : p.missed ? 'Wrong' : p.away ? 'Away' : num(p.score)}</em></div></li>`).join('');

    // One round is one scene, from the first zoom to the scores. The picture is never swapped out in between.
    function build(s) {
      scene = [s.game, s.practising, s.round].join(); size = null;
      el.innerHTML = `<img class="real" alt=""><img class="pic" alt="The movie scene" src="${esc(s.image)}">
        <div class="top"><p>${s.practising ? 'Practice' : s.games.length > 1 ? `Game ${s.game}, rental` : 'Rental'} ${s.nth} of ${s.of}</p><p class="worth"><span class="dots">${'<i></i>'.repeat(s.stages)}</span><b></b></p><p class="clock"></p><div class="time"><i></i></div></div>
        <ul class="crew"></ul><div class="title"><h2></h2></div>`;
      picture(zoomed(s.frames[s.stage || 0]));
      if (s.upcoming) new Image().src = s.upcoming;
    }
    function step(s, fresh) {
      picture(zoomed(s.frames[s.stage]), fresh ? 0 : 1400);
      el.querySelectorAll('.dots i').forEach((d, i) => d.classList.toggle('on', i <= s.stage));
      q('.worth b').textContent = `${num(s.worth)} points`; q('.crew').innerHTML = crew(s);
      countdown(s, '.time i', '.clock');
    }
    function answer(s) {
      q('.crew').innerHTML = crew(s); later(() => { el.classList.add('out'); picture('whole', 1500); }, 700);
      if (s.still) q('.real').src = s.still;
      later(() => {
        makeTitle(s.title); titleAt(true);
        const t = q('.title'), parts = [...t.querySelectorAll('span')], beat = Math.min(230, 1700 / parts.length);
        t.classList.add('on');
        if (calm) return t.classList.add('still');
        parts.forEach((x, i) => later(() => { x.classList.add('up'); play('word', i); }, i * beat));
        later(() => play('chime'), parts.length * beat + 100);
      }, 2250);
    }
    function settle(s) {                                  // picture and title in place, for a screen that joins late
      el.classList.add('out'); if (s.still) q('.real').src = s.still;
      if (!size) makeTitle(s.title);
      q('.title').classList.add('on', 'still');
    }
    // The list on the right. It fills in where it is: movie guesses, then year guesses, then the scores.
    function panel(s) {
      const old = p => p.score - p.gained, small = s.players.length > 5, tall = Math.min(7.6, (small ? 32.6 : 30.3) / s.players.length);
      const rows = s.players.map((p, i) => [p, i]).sort((a, b) => old(b[0]) - old(a[0])).map(([p, i]) => {
        const hit = p.tries.find(t => t.right), wrong = p.tries.filter(t => !t.right).map(t => `“${esc(t.text)}”`).join(' ');
        return `<li data-i="${i}">${head(p)}<div class="nm"><b>${esc(p.name)}</b><p class="full">${hit ? `<mark>Got it on zoom ${hit.step}</mark> ` : ''}${wrong || (hit ? '' : 'No guesses')}</p><p class="short">${hit ? `Zoom ${hit.step}` : 'Missed it'}</p></div>
          <div class="cell"><span class="mv"></span></div><div class="cell"><span class="gs"></span><span class="yp"></span></div><div class="cell"><i class="in">Ready</i><span class="pt"></span><strong class="tt"></strong></div></li>`; }).join('');
      el.insertAdjacentHTML('beforeend', `<div class="panel${small ? ' small' : ''}" style="--tall:${tall}em;--lines:${tall > 7 ? 2 : 1}"><div class="head">${'<div><span>?</span></div>'.repeat(4)}</div>
        <div class="cols"><b class="qn">What year did it come out?</b><i></i><i></i><div class="cell"><i class="mv">Movie</i></div><div class="cell"><i class="gsl">Guess</i><i class="yp">Year</i></div><div class="cell"><i class="ptl">Points</i><i class="tt">Total</i></div></div>
        <ol>${rows}</ol><div class="foot"><div class="tick"><i></i></div><button class="go" data-next>${s.nth < s.of ? 'Next rental' : 'See the scores'}</button></div></div>`);
    }
    const phase = c => { q('.panel').className = `panel${q('.panel.small') ? ' small' : ''} show ${c}`; };
    const each = (s, f) => el.querySelectorAll('.panel li').forEach(li => f(li, s.players[li.dataset.i]));
    function year(s, fresh) {
      settle(s); picture('side', fresh ? 0 : 1000); titleAt(false, fresh ? 0 : 1000);
      if (!q('.panel')) panel(s);
      later(() => phase('p1'), fresh ? 0 : 800);
      waiting(s);
    }
    const waiting = s => { each(s, (li, p) => li.classList.toggle('done', p.done)); countdown(s, '.tick i'); };
    function reveal(s, fresh) {
      settle(s); titleAt(false); if (!q('.panel')) panel(s);
      if (fresh) picture('side');
      const text = (li, c, v, got) => { const x = li.querySelector(c); x.textContent = v; x.classList.toggle('got', !!got); };
      each(s, (li, p) => {
        const movie = p.gained - p.bonus;
        li.querySelector('.gs').innerHTML = p.year ? [...String(p.year)].map(d => `<i>${d}</i>`).join('') : '–'; text(li, '.pt', plus(p.bonus), p.bonus); text(li, '.yp', plus(p.bonus), p.bonus); text(li, '.mv', plus(movie), movie); text(li, '.tt', num(p.score - p.gained));
      });
      const digit = (i, loud) => { const d = q('.head').children[i]; d.firstChild.textContent = String(s.year)[i]; d.classList.add('on'); if (loud) { play('land', i); if (i === 3) play('chime'); } };
      const real = ms => { if (!s.still) return; const r = q('.real'); r.style.transition = ms ? 'opacity .8s' : 'none'; r.style.opacity = 1; picture('snap', ms); };
      const at = (t, f) => { if (s.elapsed >= t) f(true); else later(() => f(false), t - s.elapsed); };
      phase('p2');
      DIGITS.forEach((t, i) => at(TIMES.digits + t, past => digit(i, !past)));
      at(TIMES.points, () => phase('p2 pts'));
      at(TIMES.real, past => real(past ? 0 : 900));
      // With no real frame to show, the scores come sooner.
      at(s.still ? TIMES.board : TIMES.real, () => board(s));
    }
    function board(s) {
      phase('p3');
      const lis = [...el.querySelectorAll('.panel li')], old = p => p.score - p.gained, best = f => { const m = Math.max(...s.players.map(f)); return s.players.filter(p => f(p) === m); };
      const before = best(old), now = best(p => p.score);
      later(() => {
        const t0 = performance.now(); if (s.players.some(p => p.gained)) play('count');
        (function count() {
          if (!lis[0]?.isConnected) return;
          const t = Math.min(1, (performance.now() - t0) / 700);
          each(s, (li, p) => { li.querySelector('.tt').textContent = num(Math.round((old(p) + p.gained * t) / 10) * 10); });
          if (t < 1) return requestAnimationFrame(count);
          const from = lis.map(li => li.offsetTop);
          [...lis].sort((a, b) => s.players[b.dataset.i].score - s.players[a.dataset.i].score).forEach(li => li.parentNode.append(li));
          lis.forEach((li, i) => { const d = from[i] - li.offsetTop; if (d && !calm) li.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.5,0,.2,1)' }); });
          const took = now.length === 1 && (before.length > 1 || before[0] !== now[0]);
          if (now[0].score) each(s, (li, p) => { if (now.includes(p)) { li.classList.add('first'); li.querySelector('.short').innerHTML = `<mark>${now.length > 1 ? 'Tied for first' : took ? 'Takes the lead' : 'In the lead'}</mark>`; } });
          if (took) play('lead');
        })();
      }, 900);
    }

    // The scores between games and at the end.
    function scores(s, end) {
      const r = ranked(s), w = r.filter(p => p.score === r[0].score), names = w.length > 3 ? `${w.length}-way tie!` : esc(list(w.map(p => p.name)));
      el.innerHTML = `<div class="stars"><h2>${end ? 'Employee of the month' : w.length > 1 ? 'Tied for first' : 'In the lead'}</h2><div class="face">${w.slice(0, 3).map(head).join('')}</div><p class="name" style="--fit:${Math.min(6.4, 62 / Math.max(names.replace(/&#\d+;/g, '.').length, 6))}em">${names}</p>
          ${s.awards?.length ? `<ul class="awards">${s.awards.map(a => `<li><b>${esc(a.title)}</b><span>${esc(list(a.who))}<small>${esc(a.why)}</small></span></li>`).join('')}</ul>` : ''}</div>
        <div class="panel show table" style="--tall:${Math.min(6.2, 34.5 / r.length)}em"><h3>${end ? 'Final scores' : `After game ${s.game}`}</h3><ol>${r.map((p, i) => `<li class="${p.score === r[0].score ? 'first' : ''}"><em>${r.findIndex(o => o.score === p.score) + 1}</em>${head(p)}<b>${esc(p.name)}</b><strong>${num(p.score)}</strong></li>`).join('')}</ol>
          <div class="foot two">${end ? '<button data-next>Back to the lobby</button>' : `<button data-next>Start game ${s.after}</button><button class="quiet" data-next="lobby">Stop here</button>`}</div></div>`;
      gallery(s);
    }
    // After a while on the scores, the game's pictures go by, next to the real frames. Then back to the scores.
    function gallery(s) {
      const pics = s.gallery || [], wall = document.createElement('div');
      let i = -1;
      wall.className = 'gallery'; wall.hidden = true; el.append(wall);
      const wait = ms => { clearTimeout(show); show = setTimeout(turn, ms); };
      function turn() {
        if (!wall.isConnected || !pics.length) return;
        if (++i >= pics.length) { i = -1; wall.hidden = true; return wait(15000); }
        const m = pics[i], next = pics[i + 1];
        wall.hidden = false;
        wall.innerHTML = `<div class="${m.still ? 'two' : 'one'}"><img alt="Our version" src="${esc(m.image)}">${m.still ? `<img alt="The real movie" src="${esc(m.still)}">` : ''}</div><h2>${esc(m.title)} <span>${esc(m.year)}</span></h2>`;
        if (next) for (const src of [next.image, next.still]) if (src) new Image().src = src;
        wait(6000);
      }
      wall.addEventListener('click', () => { i = -1; wall.hidden = true; wait(15000); });
      wait(15000);
    }
    function lobby(s) {
      const off = s.players.length ? '' : 'disabled';
      el.innerHTML = `<div class="lobby">${logo}<div class="code">${invite(address)}</div><div class="desk"><section><h2>Scan to join</h2><ul class="chips${s.players.length > 4 ? ' many' : ''}">${s.players.map(p => `<li>${head(p)}<b>${esc(p.name)}</b></li>`).join('') || '<li class="none">Waiting for the first member</li>'}</ul></section>
        <section><h2>Pick a game</h2><div class="nums">${starts(s, off)}</div>${s.practice ? `<button class="quiet" data-next="practice" ${off}>Practice round</button>` : ''}</section></div></div>`;
    }
    return s => {
      sound?.state(s);
      const inRound = ['play', 'answer', 'year', 'reveal'].includes(s.phase), key = s.phase + s.round + (s.phase === 'half' || s.phase === 'final' ? '.' + s.players.length : '');
      if (key === was) {
        if (s.phase === 'play') return step(s);
        if (s.phase === 'year') return q('.panel') && waiting(s);
        if (s.phase !== 'lobby') return;
      }
      if (key !== was) { was = key; stop(); }
      if (!inRound) { scene = ''; el.className = 'tv'; return s.phase === 'lobby' ? lobby(s) : scores(s, s.phase === 'final'); }
      const fresh = scene !== [s.game, s.practising, s.round].join();
      if (fresh) { el.className = 'tv'; build(s); }
      ({ play: step, answer, year, reveal })[s.phase](s, fresh);
    };
  }

  function mountPhone(el, send, suggest = () => []) {
    let was, icon, timer;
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
      form.querySelectorAll('output i').forEach((d, n) => { d.textContent = i.value[n] || ''; d.classList.toggle('on', n < i.value.length); });
      form.querySelector('.lock').disabled = i.value.length < 4;
    };
    el.addEventListener('click', e => { const b = e.target.closest('[data-key]'); if (b) press(b.dataset.key); });
    addEventListener('keydown', e => { if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('del'); });
    el.addEventListener('click', e => e.target.closest('[data-skip]') && send({ type: 'skip' }));

    const confetti = c => calm ? '' : `<div class="confetti" aria-hidden="true">${Array.from({ length: 26 }, (_, i) => `<i style="--x:${(i * 37) % 100}%;--d:${(i * 53) % 70 / 100}s;--s:${1.7 + (i * 29) % 90 / 100}s;--r:${(i * 97) % 360}deg;background:${['#e8443a', c, '#221c3d', '#fff'][i % 4]}"></i>`).join('')}</div>`;
    const wait = '<div class="msgs"><h2>Watch the TV</h2></div>';
    const draw = s => {
      const p = s.players[s.you], host = s.you === 0;
      clearTimeout(timer);
      // The points stay hidden here until the TV has shown the year and the scores.
      const due = s.phase === 'reveal' ? (s.real ? TIMES.board : TIMES.real) + 900 - s.elapsed : 0;
      if (due > 0) timer = setTimeout(() => draw({ ...s, elapsed: 1e6 }), due);
      const got = p?.solved && (s.phase === 'play' || s.phase === 'answer');
      const key = !p ? 'join' + (s.players.length >= 8) : got ? 'got' + s.round : s.phase + s.round + p.solved + p.done + (due > 0);
      if (key !== was) {
        was = key;
        const next = (t, more = '') => host ? `<button data-next>${t}</button>${more}` : '<p>Watch the TV</p>';
        const body = !p ? (s.players.length >= 8 ? `${logo}<p>The store is full. Eight members is the limit.</p>`
            : `${logo}<form autocomplete="off"><label for="who">Your name</label><input id="who" name="who" maxlength="12"><p class="pick">Pick your icon</p><div class="icons">${Object.keys(icons).map(k => `<button type="button" data-icon="${k}" aria-label="${names[k]}">${head({ kind: k, color: icons[k] })}</button>`).join('')}</div><button>Sign me up</button></form>`)
          : got ? `${confetti(p.color)}<div class="yay">${head(p)}<h2>Got it!</h2><b>+${num(p.gained)}</b><p>Don’t say it out loud.</p></div>`
          : s.phase === 'lobby' ? (host ? `<div class="sheet"><h2>Pick a game</h2><div class="nums">${starts(s)}</div>${s.practice ? '<button class="quiet" data-next="practice">Practice round</button>' : ''}</div>` : '<div class="msgs"><h2>You’re in!</h2><p>Watch the TV</p></div>')
          : s.phase === 'play' ? `<form class="ask" autocomplete="off"><label for="guess">What’s the movie? <span class="now"></span></label><input id="guess" name="guess" maxlength="80" autocapitalize="off" autocorrect="off" placeholder="Start typing a title" enterkeyhint="send"><div class="pair"><button>Guess</button><button type="button" class="quiet" data-skip>Skip</button></div><p class="msg" role="status"></p><div class="picks"></div></form>`
          : s.phase === 'answer' ? wait
          : s.phase === 'year' ? (p.done ? `<div class="msgs"><h2>You’re ready</h2><p>Watch the TV</p></div>`
            : `<form class="ask keypad" autocomplete="off"><h2>${esc(s.title)}</h2><p>What year did it come out?</p><input type="hidden" name="year"><output aria-label="Year">${'<i></i>'.repeat(4)}</output>
              <div class="keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button type="button" data-key="${n}">${n}</button>`).join('')}<button type="button" class="quiet" data-skip>Skip</button><button type="button" data-key="0">0</button><button type="button" class="quiet" data-key="del" aria-label="Delete">⌫</button></div>
              <button class="lock" disabled>Lock it in</button></form>`)
          : s.phase === 'reveal' ? (due > 0 ? wait : `<div class="sheet"><h2>${esc(s.title)} (${s.year})</h2><dl class="slip"><div><dt>Movie</dt><dd>${plus(p.gained - p.bonus)}</dd></div><div><dt>Year<small>${p.year ? `you said ${p.year}` : 'no guess'}</small></dt><dd>${plus(p.bonus)}</dd></div><div class="sum"><dt>Total</dt><dd>${num(p.score)}</dd></div></dl></div>${next(s.nth < s.of ? 'Next rental' : 'See the scores')}`)
          : `<div class="msgs score"><p>${s.phase === 'half' ? `After game ${s.game}` : 'Final score'}</p><h2>${num(p.score)}</h2><p>${place1(s, p)}</p></div>${s.phase === 'half' ? next(`Start game ${s.after}`, '<button class="quiet" data-next="lobby">Stop here</button>') : next('Back to the lobby')}`;
        el.innerHTML = (p ? `<header>${head(p)}<b>${esc(p.name)}</b><span></span></header>` : '') + `<main>${body}</main>`;
        el.classList.toggle('typing', !!el.querySelector('.ask'));
        if (p) el.style.setProperty('--c', p.color); else el.style.removeProperty('--c');
        if (s.phase === 'play' && p && !p.solved) el.querySelector('input')?.focus({ preventScroll: true });
      }
      if (!p) return pick(s);
      // The score at the top doesn't jump ahead of the TV either.
      el.querySelector('header span').textContent = s.phase === 'lobby' ? '' : num(due > 0 ? p.score - (p.bonus || 0) : p.score);
      const msg = el.querySelector('.msg');
      if (msg) {
        el.querySelectorAll('.pair button').forEach(b => { b.disabled = p.missed; });   // they can still type ahead
        el.querySelector('.now').textContent = `${num(s.worth)} points`;
        msg.textContent = !p.missed ? '' : p.skipped ? 'Skipped' : 'Wrong!';
      }
    };
    return draw;
  }
  // "1st", "2nd", "Tied for 3rd".
  function place1(s, p) {
    const n = s.players.filter(o => o.score > p.score).length + 1, tie = s.players.filter(o => o.score === p.score).length > 1;
    return (tie ? 'Tied for ' : '') + n + (['st', 'nd', 'rd'][n - 1] || 'th') + (tie ? '' : ' place');
  }
  root.PawsUI = { mountTV, mountPhone, place, logo };
})(this);
