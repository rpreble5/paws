// Web version: the TV's browser runs the game, and phones connect straight to it.
// PeerJS's free public service only introduces the two; it needs internet access.
(function (root) {
  const NAME = 'paws-and-rewind-', LETTERS = 'BCDFGHJKLMNPQRSTVWXZ';
  const newCode = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), n => LETTERS[n % LETTERS.length]).join('');
  const make = id => id ? new Peer(id, root.PAWS_PEER || {}) : new Peer(root.PAWS_PEER || {});

  // TV side. game: the Game. ready(code) runs once phones can join.
  function host(game, ready, status) {
    let code, peer, tries = 0;
    const phones = new Map();                          // connection -> { id, seen }
    try { code = localStorage.pawsCode; } catch {}
    const send = (c, m) => { if (c.open) c.send({ v: root.PAWS_VERSION, ...m }); };
    const push = () => phones.forEach((p, c) => { if (p.id) send(c, { view: game.view(p.id) }); });
    const drop = c => {
      const p = phones.get(c);
      if (!p) return;
      phones.delete(c); c.close();
      if (p.id && ![...phones.values()].some(o => o.id === p.id)) game.presence(p.id, false);
    };
    function hear(c, m) {
      const p = phones.get(c);
      if (!p || !m || typeof m !== 'object') return;
      p.seen = Date.now();
      if (m.type === 'hello') {
        const id = String(m.id || '').slice(0, 40);
        if (!id || id === 'tv') return;
        p.id = id; game.presence(id, true); return send(c, { view: game.view(id) });
      }
      if (!p.id) return;
      if (m.type === 'ping') send(c, { pong: 1 });
      if (m.type === 'join') game.join(p.id, m.name, m.icon);
      if (m.type === 'guess') game.guess(p.id, m.text);
      if (m.type === 'skip') game.skip(p.id);
      if (m.type === 'year') game.guessYear(p.id, m.text);
      if (m.type === 'next' && p.id === game.players[0]?.id) game.next({ practice: m.practice === true, lobby: m.lobby === true, game: Number(m.game) });
    }
    function open() {
      code = code || newCode();
      peer = make(NAME + code);
      peer.on('open', () => { try { localStorage.pawsCode = code; } catch {} tries = 0; status(''); ready(code); });
      peer.on('connection', c => {
        phones.set(c, { id: '', seen: Date.now() });
        c.on('data', m => hear(c, m)); c.on('close', () => drop(c)); c.on('error', () => drop(c));
      });
      peer.on('disconnected', () => { if (!peer.destroyed) setTimeout(() => !peer.destroyed && peer.disconnected && peer.reconnect(), 2000); });
      peer.on('error', e => {
        if (e.type === 'unavailable-id') {             // the old page is still letting go of the code
          if (++tries > 3) { code = ''; tries = 0; }
          peer.destroy(); return setTimeout(open, 1500);
        }
        if (['network', 'server-error', 'socket-error', 'socket-closed', 'browser-incompatible'].includes(e.type)) {
          status(e.type === 'browser-incompatible' ? 'This browser can’t host the game. Try Chrome or Edge.' : 'New phones can’t join right now. Check the internet connection.');
          if (!peer.open && !peer.destroyed && e.type !== 'browser-incompatible') { peer.destroy(); setTimeout(open, 4000); }
        }
      });
    }
    setInterval(() => phones.forEach((p, c) => { if (Date.now() - p.seen > 12000) drop(c); }), 3000);
    // Lets go of the code at once, so phones and a refreshed page can reconnect quickly.
    addEventListener('pagehide', () => peer?.destroy());
    open();
    return { push, here: id => [...phones.values()].some(p => p.id === id) };
  }

  // Phone side. Keeps trying to get back in after the phone sleeps or the wifi drops.
  function join(code, id, draw, status) {
    let peer, conn, heard = 0, timer;
    // A phone on another version than the TV refreshes once. If they still differ, the TV needs it.
    const matches = v => {
      if (v === root.PAWS_VERSION) return true;
      let tried = v || 'old';
      try { tried = sessionStorage.pawsTried; sessionStorage.pawsTried = v || 'old'; } catch {}
      if (tried !== (v || 'old')) { location.reload(); return false; }
      status('Please refresh the page on the TV.'); return true;
    };
    const again = (ms = 2000) => { clearTimeout(timer); timer = setTimeout(start, ms); };
    function start() {
      clearTimeout(timer);
      if (peer) peer.destroy();
      const mine = peer = make();
      conn = null; heard = Date.now();
      mine.on('open', () => {
        if (mine !== peer) return;
        const c = conn = mine.connect(NAME + code, { reliable: true });
        c.on('open', () => { heard = Date.now(); c.send({ type: 'hello', id }); });
        c.on('data', m => { heard = Date.now(); if (m.view && c === conn) { status(''); if (matches(m.v)) draw(m.view); } });
        c.on('close', () => { if (mine === peer) { status('Reconnecting…'); again(); } });
      });
      mine.on('error', e => {
        if (mine !== peer) return;
        status(e.type === 'peer-unavailable' ? `Can’t find store ${code}. Is the TV page still open?` : 'Can’t connect. Check the internet connection.');
        again(3000);
      });
    }
    setInterval(() => {
      if (conn?.open) conn.send({ type: 'ping' });
      if (Date.now() - heard > 15000) { status('Reconnecting…'); start(); }
    }, 3000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - heard > 6000) start(); });
    status('Connecting…'); start();
    return m => { if (conn?.open) conn.send(m); };
  }
  root.PawsNet = { host, join };
})(this);
