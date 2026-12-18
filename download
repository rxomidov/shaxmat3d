/* Onlayn o'yin: foydalanuvchi nomlari, taklif yuborish/qabul qilish, yurishlar, soat va chat.
   Har bir o'yinchi o'z holatini ("presence") e'lon qiladi, boshqalar uni ko'radi.
   Transport: claude.ai sahifasida `room`, o'z serveringizda WebSocket (server.js).
   Presence maydonlari: n ism, tc vaqt nazorati, s qidiruv boshlangan vaqt, g taklif/o'yin,
   pl o'yin identifikatori, mv yurishlar, t soatlar, c chat, end tugash sababi, dec rad etilgan taklif. */

const KEYS = ['n', 'tc', 's', 'g', 'pl', 'mv', 't', 'end', 'c', 'dec'];

async function openTransport(onPeers, onDown) {
  if (window.claude?.use) {
    const room = await window.claude.use('room');
    if (!room) return null;
    const stop = room.onPeers(
      c => onPeers(c.peers.filter(p => p.kind === 'viewer').map(p => ({ id: p.peer, me: p.sameTab, p: p.presence }))),
      () => onDown());
    return {
      set: patch => room.presence(patch).catch(() => {}),
      close() { stop(); room.presence(Object.fromEntries(KEYS.map(k => [k, null]))).catch(() => {}); }
    };
  }
  if (!location.protocol.startsWith('http')) return null;
  const id = Math.random().toString(36).slice(2, 12), mine = {};
  let ws, closed = false, opened = false;
  return new Promise(resolve => {
    const api = {
      set(patch) {
        for (const [k, v] of Object.entries(patch)) v === null ? delete mine[k] : (mine[k] = v);
        if (ws.readyState === 1) ws.send(JSON.stringify({ id, presence: mine }));
      },
      close() { closed = true; ws.close(); }
    };
    const connect = () => {
      ws = new WebSocket(location.origin.replace(/^http/, 'ws') + '/ws');
      ws.onopen = () => { opened = true; api.set({}); resolve(api); };
      ws.onmessage = e => onPeers(JSON.parse(e.data).peers.map(p => ({ id: p.id, me: p.id === id, p: p.presence })));
      ws.onclose = () => {
        if (closed) return;
        if (!opened) return resolve(null);
        setTimeout(connect, 1500);
      };
    };
    connect();
  });
}

/* cb: onLobby({players, invites, offering, notice}), onStart({color, tc, oppName}), onMoves(uciList, clocks),
       onChat(text), onEnd('resign'|'time'|'left'|'down') */
export function createOnline(cb) {
  let net = null, peers = [], state = 'idle', game = null, name = '', tc = '10+0', since = 0, offeredAt = 0, lostAt = 0;
  let timer = 0, run = 0, notice = '', seen = 0, chatSeq = 0, chats = [];
  const dismissed = new Set();
  const rid = () => Math.random().toString(36).slice(2, 10);
  const isInvite = (p, me) => p.p.n && p.p.g && p.p.g.opp === me.id && !p.p.g.a && !p.p.pl && !dismissed.has(p.p.g.id);

  function begin() {
    state = 'playing'; lostAt = 0; seen = 0; chatSeq = 0; chats = [];
    net.set({ s: null, pl: game.id, c: null });
    cb.onStart({ color: game.color, tc: game.tc, oppName: game.oppName });
  }
  function backToLobby(why) {
    state = 'lobby'; game = null; notice = why;
    net.set({ s: since, g: null });
    step();
  }
  function accept(p) {
    game = { id: p.p.g.id, opp: p.id, oppName: p.p.n, color: p.p.g.hw ? 'b' : 'w', tc: p.p.g.tc };
    net.set({ s: null, g: { id: game.id, opp: p.id, a: 1 } });
    begin();
  }
  function readChat(opp) {
    if (!Array.isArray(opp.p.c)) return;
    for (const item of opp.p.c) {
      if (Array.isArray(item) && item[0] > seen) { seen = item[0]; cb.onChat(String(item[1])); }
    }
  }

  function step() {
    if (!net || state === 'idle') return;
    const me = peers.find(p => p.me);
    if (!me) return;
    const others = peers.filter(p => !p.me);

    if (state === 'lobby' || state === 'offering') {
      if (state === 'offering') {
        const opp = others.find(p => p.id === game.opp);
        if (opp?.p.g?.id === game.id && opp.p.g.a) return begin();
        if (opp?.p.dec === game.id) return backToLobby('declined');
        if (!opp || (!opp.p.s && opp.p.g?.id !== game.id)) return backToLobby('gone');
        if (Date.now() - offeredAt > 30000) return backToLobby('timeout');
        /* ikkalasi bir vaqtda taklif yuborsa, id kichigining taklifi qoladi */
        if (isInvite(opp, me) && me.id > opp.id) return accept(opp);
      }
      const players = others.filter(p => p.p.s && p.p.n && !p.p.g).map(p => ({ id: p.id, name: String(p.p.n), tc: String(p.p.tc || '') }))
        .sort((a, b) => a.name.localeCompare(b.name));
      const invites = others.filter(p => isInvite(p, me)).map(p => ({ id: p.p.g.id, name: String(p.p.n), tc: String(p.p.g.tc || '') }));
      cb.onLobby({ players, invites, offering: state === 'offering' ? { name: game.oppName } : null, notice });
      return;
    }

    const opp = others.find(p => p.id === game?.opp);
    if (state === 'over') { if (opp) readChat(opp); return; }
    if (opp?.p.g?.id === game.id) {
      lostAt = 0;
      readChat(opp);
      if (opp.p.mv) cb.onMoves(opp.p.mv.split(' '), opp.p.t);
      if (opp.p.end === 'resign' || opp.p.end === 'time') { state = 'over'; cb.onEnd(opp.p.end); }
    } else if (opp) {
      state = 'over'; cb.onEnd('left');
    } else {
      lostAt ||= Date.now(); /* qisqa uzilishga 10 soniya beramiz */
      if (Date.now() - lostAt > 10000) { state = 'over'; cb.onEnd('left'); }
    }
  }

  return {
    async start(n, t) {
      this.stop();
      const mine = ++run;
      const transport = await openTransport(list => { peers = list; step(); }, () => { if (mine === run) { this.stop(); cb.onEnd('down'); } });
      if (mine !== run) { transport?.close(); return true; }
      if (!transport) return false;
      net = transport; name = n; tc = t; since = Date.now(); notice = ''; state = 'lobby'; dismissed.clear();
      net.set({ n: name, tc, s: since, g: null, pl: null, mv: null, t: null, end: null, c: null, dec: null });
      timer = setInterval(step, 1000);
      return true;
    },
    invite(peerId) {
      const p = peers.find(x => x.id === peerId);
      if (state !== 'lobby' || !p) return;
      const hw = Math.random() < .5;
      game = { id: rid(), opp: peerId, oppName: String(p.p.n), color: hw ? 'w' : 'b', tc: String(p.p.tc || tc) };
      state = 'offering'; offeredAt = Date.now(); notice = '';
      net.set({ s: null, g: { id: game.id, opp: peerId, hw, tc: game.tc } });
      step();
    },
    accept(offerId) {
      const me = peers.find(p => p.me);
      const p = me && peers.find(x => !x.me && x.p.g?.id === offerId && isInvite(x, me));
      if (p && (state === 'lobby' || state === 'offering')) accept(p);
    },
    decline(offerId) { dismissed.add(offerId); net?.set({ dec: offerId }); step(); },
    cancelOffer() { if (state === 'offering') backToLobby(''); },
    sendMoves(list, clocks) { net?.set({ mv: list.join(' '), t: clocks }); },
    chat(text) {
      chats.push([++chatSeq, text]);
      chats = chats.slice(-4);
      net?.set({ c: chats });
    },
    resign() { if (state === 'playing') { state = 'over'; net.set({ end: 'resign' }); } },
    timeout() { if (state === 'playing') { state = 'over'; net.set({ end: 'time' }); } },
    finish() { if (state === 'playing') state = 'over'; },
    stop() { run++; clearInterval(timer); net?.close(); net = null; peers = []; state = 'idle'; game = null; }
  };
}
