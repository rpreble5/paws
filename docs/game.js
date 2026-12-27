// Game rules. Runs in Node (real game) and in the browser (demo).
(function (root) {
  const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ').replace(/[.'’]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()
    .replace(/^(the|a|an) (?=.)/, '').replace(/ /g, '');
  function dist(a, b) {
    let row = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const next = [i];
      for (let j = 1; j <= b.length; j++)
        next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      row = next;
    }
    return row[b.length];
  }
  const digits = s => s.replace(/\D/g, '');
  // Forgives one typo per five letters, so short titles must be exact. A different real movie
  // (from the known titles) or a different number, such as a sequel, is never a typo.
  const matches = (guess, movie, known = new Set()) => {
    const g = norm(guess), answers = [movie.title, ...(movie.also || [])].map(norm);
    if (!g || answers.includes(g)) return !!g;
    return !known.has(g) && answers.some(t => digits(g) === digits(t) && dist(g, t) <= Math.floor(t.length / 5));
  };
  // Everything players can pick from. The game's own movies are mixed in so nothing marks them.
  const allTitles = (titles, movies) => {
    const have = new Set(titles.map(norm)), out = [...titles];
    movies.filter(m => !have.has(norm(m.title))).forEach((m, i) => out.splice(97 + i * 61, 0, m.title));
    return out;
  };
  // An exact title comes first, then titles that start with the text, then titles with a later word that does.
  // Each group is alphabetical (ignoring The/A/An), so the order never hints at which movies are in the game.
  const sortKey = t => t.replace(/^(the|a|an) /i, '');
  const ready = new WeakMap();                      // each list is prepared once, so typing stays quick
  function suggest(titles, text, max = 200) {
    const q = norm(text);
    if (q.length < 2) return [];
    if (!ready.has(titles)) ready.set(titles, titles.map(t => {
      const w = t.split(/[\s:\-]+/);
      return { t, n: norm(t), later: w.slice(1).map((_, i) => norm(w.slice(i + 1).join(' '))) };
    }));
    const exact = [], starts = [], inside = [];
    for (const { t, n, later } of ready.get(titles)) {
      if (n === q) exact.push(t);
      else if (n.startsWith(q)) starts.push(t);
      else if (later.some(l => l.startsWith(q))) inside.push(t);
    }
    const az = l => l.sort((a, b) => sortKey(a).localeCompare(sortKey(b), 'en', { numeric: true }));
    return [...az(exact), ...az(starts), ...az(inside)].slice(0, max);
  }
  // Player icons (drawn in ui.js), each with its own colour. Every player gets a different one.
  const ICONS = { popcorn: '#8fb4f0', tape: '#ffb08a', glasses: '#c9a3e6', ticket: '#7fd0c4', reel: '#f3a6c0', clapper: '#9cc95a', soda: '#f7ead0', candy: '#ef6a4c' };

  // What a right answer earns at each zoom step. How fast you type within a step doesn't matter.
  const POINTS = [1000, 800, 600, 400, 200];

  // What the TV shows at each step: [centre x, centre y, height], as parts of the picture. The last is all of it.
  // "frames" in movies.json (from the zoom editor) sets the first four; otherwise they follow x, y and zoom.
  // Every frame has the TV's shape and stays on the picture.
  const SHAPE = 2.1744 / (4 / 3);
  const fit = ([x, y, h]) => {
    h = Math.min(1 / SHAPE, Math.max(.04, h));
    const w = h * SHAPE / 2, keep = (n, half) => Math.min(1 - half, Math.max(half, n));
    return [keep(x, w), keep(y, h / 2), h];
  };
  const frames = m => [...(m.frames || [0, 1, 2, 3].map(i => {
    const h = m.zoom ** -(1 - i / 4), at = o => o + (.5 - o) * h;
    return [at(m.x / 100), at(m.y / 100), h];
  })).map(fit), [.5, .5, 1]];

  // How long the TV takes to show the whole picture and the title, before the year question.
  const ANSWER = 6200;

  class Game {
    constructor(movies, { seconds = 30, titles = [], practice = [], onchange = () => {} } = {}) {
      Object.assign(this, { movies, practice, practising: false, ms: seconds * 1000, onchange, known: new Set(titles.map(norm)) });
      this.players = []; this.phase = 'lobby'; this.round = -1; this.deck = [];
    }
    join(id, name, icon) {
      name = String(name || '').trim().slice(0, 12);
      if (!name || this.players.some(p => p.id === id) || this.players.length >= 8) return false;
      const free = Object.keys(ICONS).filter(k => !this.players.some(p => p.kind === k)), kind = free.includes(icon) ? icon : free[0];
      this.players.push({ id, name, color: ICONS[kind], kind, score: 0, gained: 0, solved: false, missed: false, skipped: false, away: false, tries: [], year: 0, bonus: 0, done: false, early: 0, years: 0, wrongs: 0 });
      this.onchange(); return true;
    }
    // Set games: each movie belongs to the game in its "game" number. Movies with 0 are saved extras.
    gameList() {
      const n = [...new Set(this.movies.map(m => m.game))].filter(g => g > 0).sort((a, b) => a - b);
      return n.length ? n : [1];
    }
    load(game) {
      this.game = game; this.round = -1;
      this.players.forEach(p => { p.early = p.years = p.wrongs = 0; });
      const own = this.movies.filter(m => m.game === game);
      this.deck = [...(this.practising ? this.practice : own.length ? own : this.movies)];
      for (let i = this.deck.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]]; }
    }
    // From the lobby this starts the chosen game, or practice. Later it moves things along.
    next({ game, practice, lobby } = {}) {
      if (['play', 'answer', 'year'].includes(this.phase) || !this.players.length) return;
      const games = this.gameList(), after = games[games.indexOf(this.game) + 1];
      if (this.phase === 'final' || (this.phase === 'half' && lobby)) {
        this.phase = 'lobby'; this.practising = false; this.round = -1; this.deck = [];
        this.players.forEach(p => { p.score = 0; });
        return this.onchange();
      }
      if (this.phase === 'lobby') {
        this.practising = !!practice && this.practice.length > 0;
        this.players.forEach(p => { p.score = 0; });
        this.load(games.includes(game) ? game : games[0]);
      } else if (this.phase === 'half') this.load(after);
      this.round++;
      this.players.forEach(p => { p.gained = 0; p.solved = p.done = false; p.tries = []; p.year = p.bonus = 0; });
      if (this.round >= this.deck.length) this.phase = after && !this.practising ? 'half' : 'final';
      else { this.phase = 'play'; this.step(0); }
      this.onchange();
    }
    step(n) {
      this.stage = n; this.start = Date.now(); this.limit = this.ms;
      this.players.forEach(p => { p.missed = p.skipped = false; });
      this.wait(this.ms);
    }
    wait(ms) {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => {
        if (this.phase === 'year') return this.reveal();
        if (this.phase === 'answer') return this.askYear();
        if (this.stage + 1 >= POINTS.length) return this.answer();
        this.step(this.stage + 1); this.onchange();
      }, ms);
    }
    guess(id, text) {
      const p = this.players.find(p => p.id === id);
      if (this.phase !== 'play' || !p || p.solved || p.missed || !norm(text)) return;
      text = String(text).trim().slice(0, 80);
      if (matches(text, this.deck[this.round], this.known)) {
        p.solved = true;
        p.gained = POINTS[this.stage];
        p.score += p.gained;
        if (this.stage < 2) p.early++;
        p.tries.push({ step: this.stage + 1, right: true });
      } else {                                     // one guess per zoom step
        p.missed = true; p.wrongs++;
        p.tries.push({ step: this.stage + 1, text });
      }
      this.check();
    }
    // Sits out this zoom step, or the year question.
    skip(id) {
      const p = this.players.find(p => p.id === id);
      if (!p) return;
      if (this.phase === 'play' && !p.solved && !p.missed) p.missed = p.skipped = true;
      else if (this.phase === 'year' && !p.done) p.done = true;
      else return;
      this.check();
    }
    guessYear(id, text) {
      const p = this.players.find(p => p.id === id), y = Number(text);
      if (this.phase !== 'year' || !p || p.done || !(y >= 1880 && y <= 2100) || y % 1) return;
      p.done = true; p.year = y; this.check();
    }
    // A phone that has disconnected doesn't hold up the others.
    presence(id, here) {
      const p = this.players.find(p => p.id === id);
      if (p && p.away === here) { p.away = !here; this.check(); }
    }
    // Moves on early once there is nobody left to wait for.
    check() {
      const here = this.players.filter(p => !p.away), beat = Math.max(0, Math.min(1200, this.start + this.limit - Date.now()));
      if (here.length && this.phase === 'play') {
        if (here.every(p => p.solved)) return this.answer();
        if (here.every(p => p.solved || p.missed)) this.wait(beat);
      }
      if (here.length && this.phase === 'year' && here.every(p => p.done)) this.wait(beat);
      this.onchange();
    }
    // The TV pulls back to the whole picture and shows the title. Phones wait.
    answer() {
      if (this.phase !== 'play') return;
      this.phase = 'answer'; this.start = Date.now(); this.limit = Math.min(this.ms, ANSWER);
      this.wait(this.limit); this.onchange();
    }
    // Shows everyone's guesses while players guess the year for a bonus.
    askYear() {
      if (this.phase !== 'answer') return;
      this.phase = 'year'; this.start = Date.now(); this.limit = Math.min(this.ms, 20000);
      this.wait(this.limit); this.onchange();
    }
    reveal() {
      if (this.phase !== 'year') return;
      clearTimeout(this.timer); this.phase = 'reveal'; this.start = Date.now();
      const year = this.deck[this.round].year;
      this.players.forEach(p => {
        const off = Math.abs(p.year - year);
        p.bonus = off === 0 ? 300 : off <= 2 ? 200 : off <= 5 ? 100 : 0;
        p.gained += p.bonus; p.score += p.bonus; p.years += p.bonus;
      });
      this.onchange();
    }
    // Small prizes for this game, besides winning. A prize most players would share isn't given.
    awards() {
      const best = (title, why, key) => {
        const top = Math.max(0, ...this.players.map(p => p[key])), who = this.players.filter(p => p[key] === top);
        return top && who.length <= 2 && who.length < Math.max(2, this.players.length) ? [{ title, why: why(top), who: who.map(p => p.name) }] : [];
      };
      return [
        ...best('Eagle Eye', n => `${n} early ${n === 1 ? 'answer' : 'answers'}`, 'early'),
        ...best('Time Traveler', n => `${n.toLocaleString('en-US')} points for years`, 'years'),
        ...best('Bold Guesser', n => `${n} wrong ${n === 1 ? 'guess' : 'guesses'}`, 'wrongs')
      ];
    }
    // Saving and restoring, so refreshing the TV page doesn't end a game.
    save() {
      const { phase, round, game, practising, stage, players } = this;
      return { phase, round, game, practising, stage, players, deck: this.deck.map(m => m.title) };
    }
    restore(d) {
      const pool = d.practising ? this.practice : this.movies, deck = d.deck.map(t => pool.find(m => m.title === t));
      if (!d.players.length || deck.some(m => !m) || !['lobby', 'play', 'answer', 'year', 'reveal', 'half', 'final'].includes(d.phase)) return false;
      const { phase, round, game, practising, stage } = d;
      Object.assign(this, { phase, round, game, practising, stage, deck, players: d.players.map(p => ({ ...p, away: false })) });
      this.players.forEach((p, i) => {
        if (ICONS[p.kind]) return;
        p.kind = Object.keys(ICONS).find(k => !this.players.some(o => o.kind === k)); p.color = ICONS[p.kind];
      });
      // The current step gets its full time again.
      this.start = Date.now(); this.limit = phase === 'year' ? Math.min(this.ms, 20000) : phase === 'answer' ? Math.min(this.ms, ANSWER) : this.ms;
      if (['play', 'answer', 'year'].includes(phase)) this.wait(this.limit);
      this.onchange(); return true;
    }
    reset() {
      clearTimeout(this.timer);
      Object.assign(this, { players: [], phase: 'lobby', round: -1, deck: [], practising: false });
      this.onchange();
    }
    // Phones never receive the picture or the answer while a round is running.
    view(id) {
      const now = Date.now(), m = this.deck[this.round], tv = id === 'tv';
      const games = this.gameList();
      const s = {
        phase: this.phase, round: this.round + 1, total: this.deck.length, ms: this.limit || this.ms, elapsed: now - this.start || 0,
        stage: this.stage, stages: POINTS.length, worth: POINTS[this.stage], practising: this.practising,
        games, game: this.game, after: games[games.indexOf(this.game) + 1], nth: this.round + 1, of: this.deck.length,
        practice: this.practice.length,
        // Guesses stay hidden until the movie is revealed, and years until the year is.
        players: this.players.map(({ name, color, kind, score, gained, solved, missed, skipped, away, done, tries, year, bonus }) => ({
          name, color, kind, score, gained, solved, missed, skipped, away, done,
          ...(this.phase === 'year' || this.phase === 'reveal' || (tv && this.phase === 'answer') ? { tries } : {}), ...(this.phase === 'reveal' ? { year, bonus } : {})
        }))
      };
      if (m && tv) Object.assign(s, { image: m.image, frames: frames(m), upcoming: this.deck[this.round + 1]?.image });
      if (m && tv && ['answer', 'year', 'reveal'].includes(this.phase)) s.still = m.still;
      if (tv && (this.phase === 'half' || this.phase === 'final')) Object.assign(s, { awards: this.awards(), gallery: this.deck.map(({ title, year, image, still }) => ({ title, year, image, still })) });
      if (m && (this.phase === 'reveal' || this.phase === 'year' || (tv && this.phase === 'answer'))) s.title = m.title;
      if (m && this.phase === 'reveal') { s.year = m.year; s.real = !!m.still; }
      if (!tv) s.you = this.players.findIndex(p => p.id === id);
      return s;
    }
  }
  const api = { Game, frames, fit, SHAPE, ICONS, matches, allTitles, suggest };
  if (typeof module !== 'undefined') module.exports = api; else root.PawsGame = api;
})(this);
