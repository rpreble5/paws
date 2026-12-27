// Background songs and sound effects. Plays on the TV only.
// If the songs can't load, simple synthesizer music plays instead. An empty list always uses that.
(function (root) {
  const SONGS = ['music/cocktail-1.mp3', 'music/cocktail-2.mp3'];
  // Each of these is a file in the sounds folder. Put another mp3 there under the same name to change one.
  const EFFECTS = ['join', 'start', 'zoom', 'right', 'wrong', 'title', 'digit', 'last-digit', 'scores', 'winner'];
  const LOUD = .15, QUIET = .08;                                  // song volume, and while people guess
  const hz = n => 440 * 2 ** ((n - 69) / 12);                     // MIDI note number to pitch

  function synth(ctx) {
    const master = ctx.createGain(), squash = ctx.createDynamicsCompressor(), music = ctx.createGain(), fx = ctx.createGain();
    music.gain.value = .8; fx.gain.value = 2;
    music.connect(master); fx.connect(master); master.connect(squash); squash.connect(ctx.destination);
    const hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const shape = (t, len, vol, attack, bus) => {
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      g.connect(bus); return g;
    };
    const tone = (t, f, len, vol, { type = 'triangle', to, attack = .005, bus = fx } = {}) => {
      const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t);
      if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
      o.connect(shape(t, len, vol, attack, bus)); o.start(t); o.stop(t + len + .02);
    };
    const noise = (t, len, vol, { type = 'bandpass', f = 1000, to, q = 1, attack = .003, bus = fx } = {}) => {
      const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(); s.buffer = hiss; s.loop = true;
      b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + len);
      s.connect(b); b.connect(shape(t, len, vol, attack, bus)); s.start(t, Math.random() * .5); s.stop(t + len + .02);
    };
    const m = { bus: music };
    const kick = (t, v) => tone(t, 120, .16, v, { ...m, type: 'sine', to: 42 });
    const hat = (t, v) => noise(t, .045, v, { ...m, type: 'highpass', f: 7500 });
    const snare = (t, v) => noise(t, .13, v, { ...m, f: 1900, q: .6 });

    // Mellow store music: four bars of soft chords, a walking bass and a small tune.
    const CHORDS = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]];
    const BASS = [[41, 48, 45], [40, 47, 43], [38, 45, 41], [36, 43, 47]];
    const TUNE = { 4: 76, 7: 74, 10: 72, 20: 71, 24: 74, 36: 72, 39: 69, 42: 72, 46: 74, 52: 71, 56: 67 };
    const store = (n, t, beat) => {
      const bar = (n >> 4) % 4, s = n % 16;
      if (s === 0 || s === 7) CHORDS[bar].forEach(k => tone(t, hz(k), beat * (s ? 1.8 : 1.5), .06, { ...m, attack: .02 }));
      if (s === 0 || s === 6 || s === 12) tone(t, hz(BASS[bar][s / 6]), beat * 1.2, .2, { ...m, type: 'sine', attack: .01 });
      if (s === 0 || s === 10) kick(t, .3);
      if (s === 4 || s === 12) snare(t, .09);
      if (s % 2 === 0) hat(t, s % 4 ? .035 : .02);
      const k = TUNE[n % 64]; if (k && (n >> 6) % 2) tone(t, hz(k), beat, .07, { ...m, type: 'sine', attack: .015 });
    };
    // Sneaky guessing music. Each zoom step adds a layer.
    const RIFF = [38, 0, 0, 38, 0, 0, 41, 0, 37, 0, 0, 37, 0, 0, 36, 0];
    const guess = (n, t, beat, stage) => {
      const s = n % 16, k = RIFF[s];
      if (k) tone(t, hz(k), beat * .7, .2, { ...m, attack: .008 });
      if (s % 4 === 2) hat(t, .05);
      if (stage > 0 && s % 8 === 4) noise(t, .03, .16, { ...m, f: 2600, q: 5 });
      if (stage > 1 && s % 4 === 0) tone(t, hz([62, 65, 69, 65][s / 4]), beat * .5, .055, { ...m, type: 'square' });
      if (stage > 2 && s % 4 === 0) kick(t, .28);
      if (stage > 3 && s % 2) hat(t, .045);
    };

    const tick = t => noise(t, .04, 1.8, { f: 2200, q: 6 });      // the last three seconds
    const effects = {}, level = ctx.createGain();                   // name -> decoded recording
    level.gain.value = .5; level.connect(fx);
    const play = (name, t = ctx.currentTime) => {
      if (name === 'tick') return tick(t + .02);
      if (!effects[name]) return;
      const b = ctx.createBufferSource(); b.buffer = effects[name]; b.connect(level); b.start(t);
    };
    return { master, music, store, guess, effects, play };
  }

  function create() {
    let ctx, s, was, mode = 'store', stage = 0, n = 0, at = 0, ticks = [], muted = false, volume = 50, song, level, track = Math.random() * SONGS.length | 0, fails = 0;
    const listeners = [], v = root.PAWS_VERSION ? '?v=' + root.PAWS_VERSION : '';
    const files = EFFECTS.map(n => fetch(`sounds/${n}.mp3${v}`).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null));
    try { muted = localStorage.pawsMuted === '1'; volume = Math.min(100, Math.max(0, Number(localStorage.pawsMusic ?? 50))); } catch {}
    const loud = () => (mode === 'guess' ? QUIET : LOUD) * (volume / 50) ** 1.5;      // 50 is the normal level
    const live = () => !!ctx && ctx.state === 'running';
    const tell = () => listeners.forEach(f => f());
    const play = name => { if (live()) s.play(name); };
    const setMode = m => {
      if (m === mode) return;
      mode = m; n = 0; at = 0;
      if (level) level.gain.setTargetAtTime(loud(), ctx.currentTime, .5);
    };
    const songs = () => SONGS.length > 0 && fails < SONGS.length;
    function nextSong() { song.src = SONGS[track++ % SONGS.length]; song.play().catch(() => {}); }
    function startSongs() {
      song = new Audio(); level = ctx.createGain(); level.gain.value = loud();
      ctx.createMediaElementSource(song).connect(level); level.connect(s.master);
      song.addEventListener('playing', () => { fails = 0; });
      song.addEventListener('ended', nextSong);
      song.addEventListener('error', () => { fails++; if (songs()) nextSong(); });
      nextSong();
    }
    function pump() {                                             // keeps the next moment of music queued
      if (!live() || songs()) return;
      const beat = 60 / (mode === 'store' ? 92 : 112);
      if (at < ctx.currentTime) at = ctx.currentTime + .06;
      while (at < ctx.currentTime + .35) { s[mode](n++, at, beat, stage); at += beat / 4; }
    }
    return {
      volume: () => volume,
      setVolume(v) {                                              // music only; effects stay the same
        volume = Math.min(100, Math.max(0, v)); try { localStorage.pawsMusic = volume; } catch {}
        if (level) level.gain.setTargetAtTime(loud(), ctx.currentTime, .05);
        if (s) s.music.gain.setTargetAtTime(.8 * (volume / 50) ** 1.5, ctx.currentTime, .05);
        tell();
      },
      live, play, isMuted: () => muted, onchange: f => listeners.push(f),
      unlock() {                                                  // browsers only allow sound after a click or key press
        if (!ctx) {
          const AC = root.AudioContext || root.webkitAudioContext;
          if (!AC) return;
          ctx = new AC(); s = synth(ctx); s.master.gain.value = muted ? 0 : 1; s.music.gain.value = .8 * (volume / 50) ** 1.5;
          files.forEach((f, i) => f.then(d => d && ctx.decodeAudioData(d)).then(d => { if (d) s.effects[EFFECTS[i]] = d; }).catch(() => {}));
          ctx.onstatechange = tell; setInterval(pump, 100);
          if (songs()) startSongs();
        } else if (song?.paused) song.play().catch(() => {});
        ctx.resume().then(tell, () => {});
      },
      mute(on = !muted) {
        muted = on; try { localStorage.pawsMuted = on ? '1' : '0'; } catch {}
        if (s) s.master.gain.setTargetAtTime(on ? 0 : 1, ctx.currentTime, .03);
        tell();
      },
      state(x) {                                                  // compares the game with a moment ago
        const p = was; was = x;
        ticks.forEach(clearTimeout); ticks = [];
        if (x.phase === 'play') {
          stage = x.stage; setMode('guess');
        } else setMode('store');
        if (x.phase === 'play' || x.phase === 'year') {
          for (const left of [3000, 2000, 1000]) { const ms = x.ms - x.elapsed - left; if (ms > 0) ticks.push(setTimeout(play, ms, 'tick')); }
        }
        if (!p) return;
        if (x.players.length > p.players.length) play('join');
        if (x.phase !== p.phase || x.round !== p.round) {
          if (x.phase === 'play') play('start');
          if (x.phase === 'answer' && x.players.some((q, i) => q.solved && !p.players[i]?.solved)) play('right');   // the last one to get it
          if (x.phase === 'half' || x.phase === 'final') play('winner');
        } else if (x.phase === 'play') {
          if (x.stage !== p.stage) play('zoom');
          x.players.forEach((q, i) => { const o = p.players[i]; if (o && q.solved && !o.solved) play('right'); if (o && q.missed && !q.skipped && !o.missed) play('wrong'); });
        }
      }
    };
  }
  root.PawsSound = { create, synth };
})(this);
