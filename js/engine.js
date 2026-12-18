/* Shaxmat AI: alpha-beta, iterative deepening, quiescence, transposition table.
   Web Worker sifatida ishlaydi (Node'da test qilish uchun ham eksport qilinadi). */
'use strict';
const EMPTY = 0, P = 1, N = 2, B = 3, R = 4, Q = 5, K = 6, WHITE = 0, BLACK = 8;
const MATE = 30000, INF = 32000;
const board = new Int8Array(128);
let side = WHITE, castle = 0, ep = -1, half = 0, h1 = 0, h2 = 0;
const kingSq = [0, 0];
const stack = [], reps = [];

/* Zobrist (ikkita 32-bitli kalit) */
let seed = 1070372;
const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return seed | 0; };
const table = n => Int32Array.from({ length: n }, rnd);
const Z1 = table(16 * 128), Z2 = table(16 * 128), ZC1 = table(16), ZC2 = table(16), ZE1 = table(128), ZE2 = table(128);
const ZS1 = rnd(), ZS2 = rnd();

const DIRS = { [N]: [-33, -31, -18, -14, 14, 18, 31, 33], [B]: [-17, -15, 15, 17], [R]: [-16, -1, 1, 16],
  [Q]: [-17, -16, -15, -1, 1, 15, 16, 17], [K]: [-17, -16, -15, -1, 1, 15, 16, 17] };
const CASTLE_MASK = new Int8Array(128).fill(15);
CASTLE_MASK[0] = 13; CASTLE_MASK[4] = 12; CASTLE_MASK[7] = 14;
CASTLE_MASK[112] = 7; CASTLE_MASK[116] = 3; CASTLE_MASK[119] = 11;

/* Baholash: material + pozitsiya jadvallari (rank 8 yuqorida) */
const VAL = [0, 100, 320, 335, 500, 950, 0];
const PST = {
  [P]: [0,0,0,0,0,0,0,0, 70,70,70,70,70,70,70,70, 15,20,30,40,40,30,20,15, 5,8,14,30,30,14,8,5,
        0,2,8,24,24,8,2,0, 4,0,-4,6,6,-4,0,4, 4,8,8,-20,-20,8,8,4, 0,0,0,0,0,0,0,0],
  [N]: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,12,18,18,12,0,-30, -30,5,18,24,24,18,5,-30,
        -30,0,18,24,24,18,0,-30, -30,5,12,16,16,12,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-30,-30,-30,-30,-30,-30,-50],
  [B]: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,6,10,10,6,0,-10, -10,8,6,12,12,6,8,-10,
        -10,0,12,12,12,12,0,-10, -10,10,10,10,10,10,10,-10, -10,12,0,4,4,0,12,-10, -20,-10,-14,-10,-10,-14,-10,-20],
  [R]: [0,0,0,0,0,0,0,0, 10,15,15,15,15,15,15,10, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5,
        -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,2,8,8,4,0,0],
  [Q]: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5,
        0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
  [K]: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30,
        -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,-5,-10,-10,-5,20,20, 20,32,12,-5,0,6,34,20]
};
const KING_END = [-50,-40,-30,-20,-20,-30,-40,-50, -30,-20,-10,0,0,-10,-20,-30, -30,-10,20,30,30,20,-10,-30, -30,-10,30,40,40,30,-10,-30,
  -30,-10,30,40,40,30,-10,-30, -30,-10,20,30,30,20,-10,-30, -30,-30,0,0,0,0,-30,-30, -50,-30,-30,-30,-30,-30,-30,-50];
const PASSED = [0, 10, 15, 25, 45, 75, 120, 0];

function setFen(fen) {
  const [rows, turn, cs, eps, hm] = fen.split(' ');
  board.fill(0); stack.length = 0; h1 = 0; h2 = 0;
  let sq = 112;
  for (const c of rows) {
    if (c === '/') sq = (sq & ~15) - 16;
    else if (c >= '1' && c <= '8') sq += +c;
    else {
      const color = c === c.toUpperCase() ? WHITE : BLACK;
      const t = 'pnbrqk'.indexOf(c.toLowerCase()) + 1;
      board[sq] = t | color; h1 ^= Z1[(t | color) * 128 + sq]; h2 ^= Z2[(t | color) * 128 + sq];
      if (t === K) kingSq[color >> 3] = sq;
      sq++;
    }
  }
  side = turn === 'w' ? WHITE : BLACK;
  castle = (cs.includes('K') ? 1 : 0) | (cs.includes('Q') ? 2 : 0) | (cs.includes('k') ? 4 : 0) | (cs.includes('q') ? 8 : 0);
  ep = eps && eps !== '-' ? (eps.charCodeAt(0) - 97) + 16 * (+eps[1] - 1) : -1;
  half = +hm || 0;
  h1 ^= ZC1[castle]; h2 ^= ZC2[castle];
  if (ep >= 0) { h1 ^= ZE1[ep]; h2 ^= ZE2[ep]; }
  if (side) { h1 ^= ZS1; h2 ^= ZS2; }
}

function attacked(sq, by) {
  const pd = by === WHITE ? -16 : 16;
  for (const d of [pd - 1, pd + 1]) if (!((sq + d) & 0x88) && board[sq + d] === (P | by)) return true;
  for (const d of DIRS[N]) if (!((sq + d) & 0x88) && board[sq + d] === (N | by)) return true;
  for (const d of DIRS[Q]) {
    let t = sq + d, first = true;
    const diag = d === 15 || d === 17 || d === -15 || d === -17;
    while (!(t & 0x88)) {
      const p = board[t];
      if (p) {
        if ((p & 8) === by) {
          const k = p & 7;
          if (k === Q || k === (diag ? B : R) || (first && k === K)) return true;
        }
        break;
      }
      t += d; first = false;
    }
  }
  return false;
}
const inCheck = () => attacked(kingSq[side >> 3], side ^ 8);

/* move = from | to<<7 | promo<<14 | flag<<17 ; flag: 1 en passant, 2 rokirovka, 3 ikki qadam */
const mk = (f, t, promo = 0, flag = 0) => f | (t << 7) | (promo << 14) | (flag << 17);

function generate(capturesOnly) {
  const out = [], us = side, them = us ^ 8;
  for (let sq = 0; sq < 120; sq++) {
    if (sq & 0x88) { sq += 7; continue; }
    const p = board[sq];
    if (!p || (p & 8) !== us) continue;
    const type = p & 7;
    if (type === P) {
      const up = us === WHITE ? 16 : -16, startRank = us === WHITE ? 1 : 6, lastRank = us === WHITE ? 7 : 0;
      const push = to => {
        if ((to >> 4) === lastRank) for (const pr of [Q, N, R, B]) out.push(mk(sq, to, pr));
        else out.push(mk(sq, to));
      };
      const one = sq + up;
      if (!(one & 0x88) && !board[one] && (!capturesOnly || (one >> 4) === lastRank)) {
        push(one);
        if ((sq >> 4) === startRank && !board[one + up]) out.push(mk(sq, one + up, 0, 3));
      }
      for (const to of [one - 1, one + 1]) {
        if (to & 0x88) continue;
        if (board[to] && (board[to] & 8) === them) push(to);
        else if (to === ep) out.push(mk(sq, to, 0, 1));
      }
      continue;
    }
    const slide = type === B || type === R || type === Q;
    for (const d of DIRS[type]) {
      let to = sq + d;
      while (!(to & 0x88)) {
        const q = board[to];
        if (!q) { if (!capturesOnly) out.push(mk(sq, to)); }
        else { if ((q & 8) === them) out.push(mk(sq, to)); break; }
        if (!slide) break;
        to += d;
      }
    }
    if (type === K && !capturesOnly) {
      const base = us === WHITE ? 0 : 112, ks = us === WHITE ? 1 : 4, qs = us === WHITE ? 2 : 8;
      if (sq === base + 4 && (castle & (ks | qs)) && !attacked(sq, them)) {
        if ((castle & ks) && !board[base + 5] && !board[base + 6] && board[base + 7] === (R | us) && !attacked(base + 5, them))
          out.push(mk(sq, base + 6, 0, 2));
        if ((castle & qs) && !board[base + 3] && !board[base + 2] && !board[base + 1] && board[base] === (R | us) && !attacked(base + 3, them))
          out.push(mk(sq, base + 2, 0, 2));
      }
    }
  }
  return out;
}

function toggle(p, sq) { h1 ^= Z1[p * 128 + sq]; h2 ^= Z2[p * 128 + sq]; }

/* Yurishni bajaradi; shoh urilib qolsa false qaytaradi (yurish bekor qilinadi) */
function make(m) {
  const from = m & 127, to = (m >> 7) & 127, promo = (m >> 14) & 7, flag = m >> 17;
  const p = board[from], us = side;
  const capSq = flag === 1 ? to + (us === WHITE ? -16 : 16) : to;
  const cap = board[capSq];
  stack.push({ m, cap, capSq, castle, ep, half, h1, h2 });
  reps.push(h1);
  if (cap) { toggle(cap, capSq); board[capSq] = 0; }
  const np = promo ? promo | us : p;
  toggle(p, from); toggle(np, to); board[from] = 0; board[to] = np;
  if ((p & 7) === K) kingSq[us >> 3] = to;
  if (flag === 2) {
    const rf = to > from ? from + 3 : from - 4, rt = to > from ? from + 1 : from - 1;
    const r = board[rf]; toggle(r, rf); toggle(r, rt); board[rt] = r; board[rf] = 0;
  }
  if (ep >= 0) { h1 ^= ZE1[ep]; h2 ^= ZE2[ep]; }
  ep = flag === 3 ? (from + to) >> 1 : -1;
  if (ep >= 0) { h1 ^= ZE1[ep]; h2 ^= ZE2[ep]; }
  h1 ^= ZC1[castle]; h2 ^= ZC2[castle];
  castle &= CASTLE_MASK[from] & CASTLE_MASK[to];
  h1 ^= ZC1[castle]; h2 ^= ZC2[castle];
  half = (cap || (p & 7) === P) ? 0 : half + 1;
  side ^= 8; h1 ^= ZS1; h2 ^= ZS2;
  if (attacked(kingSq[us >> 3], side)) { unmake(); return false; }
  return true;
}

function unmake() {
  const s = stack.pop(); reps.pop();
  const from = s.m & 127, to = (s.m >> 7) & 127, promo = (s.m >> 14) & 7, flag = s.m >> 17;
  side ^= 8;
  const p = promo ? P | side : board[to];
  board[from] = p; board[to] = 0;
  if (s.cap) board[s.capSq] = s.cap;
  if ((p & 7) === K) kingSq[side >> 3] = from;
  if (flag === 2) {
    const rf = to > from ? from + 3 : from - 4, rt = to > from ? from + 1 : from - 1;
    board[rf] = board[rt]; board[rt] = 0;
  }
  castle = s.castle; ep = s.ep; half = s.half; h1 = s.h1; h2 = s.h2;
}

function evaluate() {
  let mg = 0, eg = 0, phase = 0;
  const bishops = [0, 0], pawns = [[], []], rooks = [[], []];
  const files = [new Int8Array(10), new Int8Array(10)];
  for (let sq = 0; sq < 120; sq++) {
    if (sq & 0x88) { sq += 7; continue; }
    const p = board[sq];
    if (!p) continue;
    const t = p & 7, c = p >> 3, sign = c ? -1 : 1, file = sq & 7, rank = sq >> 4;
    const i = (c ? rank : 7 - rank) * 8 + file;
    if (t === K) { mg += sign * PST[K][i]; eg += sign * KING_END[i]; continue; }
    const v = VAL[t] + PST[t][i];
    mg += sign * v; eg += sign * v;
    phase += t === N || t === B ? 1 : t === R ? 2 : t === Q ? 4 : 0;
    if (t === B) bishops[c]++;
    if (t === P) { pawns[c].push(sq); files[c][file + 1]++; }
    if (t === R) rooks[c].push(file);
  }
  for (let c = 0; c < 2; c++) {
    const sign = c ? -1 : 1;
    let both = bishops[c] >= 2 ? 35 : 0;
    for (const f of rooks[c]) if (!files[c][f + 1]) both += files[c ^ 1][f + 1] ? 12 : 25;
    let endOnly = 0;
    for (const sq of pawns[c]) {
      const f = (sq & 7) + 1, r = sq >> 4;
      if (files[c][f] > 1) both -= 10;
      if (!files[c][f - 1] && !files[c][f + 1]) both -= 12;
      let passed = true;
      for (const o of pawns[c ^ 1]) if (Math.abs((o & 7) + 1 - f) <= 1 && (c ? (o >> 4) < r : (o >> 4) > r)) { passed = false; break; }
      if (passed) { const a = PASSED[c ? 7 - r : r]; both += a >> 1; endOnly += a >> 1; }
    }
    /* shoh oldidagi piyoda qalqoni */
    const k = kingSq[c], up = c ? -16 : 16;
    let shield = 0;
    for (const d of [-1, 0, 1]) { const s = k + up + d; if (!(s & 0x88) && board[s] === (P | (c << 3))) shield += 12; }
    mg += sign * (both + shield); eg += sign * (both + endOnly);
  }
  phase = Math.min(phase, 24);
  /* yutuq ustunligida raqib shohini chetga surish */
  if (phase <= 8 && Math.abs(eg) > 250) {
    const strong = eg > 0 ? 0 : 1, a = kingSq[strong], b = kingSq[strong ^ 1];
    const bf = b & 7, br = b >> 4;
    const edge = Math.max(3 - bf, bf - 4) + Math.max(3 - br, br - 4);
    const dist = Math.abs((a & 7) - bf) + Math.abs((a >> 4) - br);
    eg += (strong ? -1 : 1) * (edge * 12 + (14 - dist) * 5);
  }
  const score = ((mg * phase + eg * (24 - phase)) / 24) | 0;
  return (side ? -score : score) + 8;
}

const tt = new Map();
let nodes = 0, deadline = 0, stopped = false;
const killers = [], history = new Int32Array(128 * 128);

function order(moves, ttMove, ply) {
  const scores = moves.map(m => {
    if (m === ttMove) return 1e9;
    const to = (m >> 7) & 127, cap = (m >> 17) === 1 ? P : board[to] & 7, promo = (m >> 14) & 7;
    if (cap) return 1e7 + VAL[cap] * 10 - VAL[board[m & 127] & 7];
    if (promo === Q) return 9e6;
    if (killers[ply] && killers[ply].includes(m)) return 8e6;
    return history[(m & 127) * 128 + to];
  });
  return moves.map((m, i) => i).sort((a, b) => scores[b] - scores[a]).map(i => moves[i]);
}

function checkTime() { if ((++nodes & 2047) === 0 && Date.now() > deadline) stopped = true; }

function quiesce(alpha, beta, ply) {
  checkTime();
  const stand = evaluate();
  if (stand >= beta || ply > 40) return stand;
  if (stand > alpha) alpha = stand;
  let best = stand;
  for (const m of order(generate(true), 0, ply)) {
    const cap = board[(m >> 7) & 127] & 7;
    if (cap && !((m >> 14) & 7) && stand + VAL[cap] + 180 < alpha) continue;
    if (!make(m)) continue;
    const s = -quiesce(-beta, -alpha, ply + 1);
    unmake();
    if (stopped) return best;
    if (s > best) best = s;
    if (s > alpha) { alpha = s; if (s >= beta) break; }
  }
  return best;
}

function search(depth, alpha, beta, ply, canNull) {
  checkTime();
  if (stopped) return 0;
  if (ply) {
    if (half >= 100) return 0;
    for (let i = reps.length - 2, n = half; i >= 0 && n >= 2; i -= 2, n -= 2) if (reps[i] === h1) return 0;
  }
  const check = inCheck();
  if (check) depth++;
  if (depth <= 0) return quiesce(alpha, beta, ply);
  const key = (h1 >>> 0) * 2097152 + (h2 >>> 11);
  const e = tt.get(key);
  if (e && ply && e.depth >= depth) {
    let s = e.score;
    if (s > MATE - 500) s -= ply; else if (s < -MATE + 500) s += ply;
    if (e.flag === 0 || (e.flag === 1 && s >= beta) || (e.flag === 2 && s <= alpha)) return s;
  }
  if (canNull && !check && depth >= 3 && ply && beta < MATE - 500 && hasPieces() && evaluate() >= beta) {
    const oldEp = ep, o1 = h1, o2 = h2, oh = half;
    if (ep >= 0) { h1 ^= ZE1[ep]; h2 ^= ZE2[ep]; ep = -1; }
    side ^= 8; h1 ^= ZS1; h2 ^= ZS2; half = 0;
    const s = -search(depth - 3, -beta, -beta + 1, ply + 1, false);
    side ^= 8; ep = oldEp; h1 = o1; h2 = o2; half = oh;
    if (s >= beta && !stopped) return beta;
  }
  let best = -INF, bestMove = 0, legal = 0;
  const a0 = alpha;
  for (const m of order(generate(false), e ? e.move : 0, ply)) {
    const quiet = !board[(m >> 7) & 127] && !((m >> 14) & 7) && (m >> 17) !== 1;
    if (!make(m)) continue;
    legal++;
    let s;
    if (legal === 1) s = -search(depth - 1, -beta, -alpha, ply + 1, true);
    else {
      const red = depth >= 3 && legal > 4 && quiet && !check ? (legal > 12 ? 2 : 1) : 0;
      s = -search(depth - 1 - red, -alpha - 1, -alpha, ply + 1, true);
      if (s > alpha && (red || s < beta)) s = -search(depth - 1, -beta, -alpha, ply + 1, true);
    }
    unmake();
    if (stopped) return 0;
    if (s > best) { best = s; bestMove = m; }
    if (s > alpha) alpha = s;
    if (alpha >= beta) {
      if (quiet) {
        (killers[ply] ||= []).unshift(m); killers[ply].length = Math.min(killers[ply].length, 2);
        history[(m & 127) * 128 + ((m >> 7) & 127)] += depth * depth;
      }
      break;
    }
  }
  if (!legal) return check ? -MATE + ply : 0;
  let store = best;
  if (store > MATE - 500) store += ply; else if (store < -MATE + 500) store -= ply;
  if (tt.size > 600000) tt.clear();
  tt.set(key, { depth, score: store, move: bestMove, flag: best <= a0 ? 2 : best >= beta ? 1 : 0 });
  return best;
}

function hasPieces() {
  for (let s = 0; s < 120; s++) { const p = board[s]; if (!(s & 0x88) && p && (p & 8) === side && (p & 7) > P && (p & 7) < K) return true; }
  return false;
}

/* Daraja sozlamalari: chuqurlik, vaqt (ms), shovqin (santipiyoda), tasodifiy yurish ehtimoli */
const LEVELS = [
  { depth: 1, time: 200, noise: 250, random: 0.35 }, { depth: 1, time: 250, noise: 160, random: 0.18 },
  { depth: 2, time: 300, noise: 120, random: 0.08 }, { depth: 2, time: 400, noise: 60, random: 0.03 },
  { depth: 3, time: 600, noise: 40, random: 0 }, { depth: 4, time: 900, noise: 20, random: 0 },
  { depth: 5, time: 1500, noise: 8, random: 0 }, { depth: 7, time: 2500, noise: 0, random: 0 },
  { depth: 10, time: 4000, noise: 0, random: 0 }, { depth: 32, time: 7000, noise: 0, random: 0 }
];

function think(fen, previous, level) {
  const cfg = LEVELS[Math.max(1, Math.min(10, level)) - 1];
  reps.length = 0;
  for (const f of previous || []) { setFen(f); reps.push(h1); }
  setFen(fen);
  tt.clear(); history.fill(0); killers.length = 0; nodes = 0; stopped = false;
  const root = generate(false).filter(m => { if (!make(m)) return false; unmake(); return true; });
  if (!root.length) return null;
  if (Math.random() < cfg.random) return { move: root[(Math.random() * root.length) | 0], depth: 0 };
  deadline = Date.now() + cfg.time;
  let ranked = root.map(m => ({ m, s: 0 })), reached = 0;
  const exact = cfg.noise > 0; /* shovqinli darajalarda har bir yurishning aniq bahosi kerak */
  for (let d = 1; d <= cfg.depth; d++) {
    const cur = [];
    let alpha = -INF;
    for (const { m } of ranked) {
      make(m);
      let s;
      if (exact || !cur.length) s = -search(d - 1, -INF, exact ? INF : -alpha, 1, true);
      else {
        s = -search(d - 1, -alpha - 1, -alpha, 1, true);
        if (s > alpha) s = -search(d - 1, -INF, -alpha, 1, true);
        else s = -INF; /* eng yaxshisidan yomon */
      }
      unmake();
      if (stopped) break;
      cur.push({ m, s });
      if (s > alpha) alpha = s;
    }
    if (stopped) break;
    ranked = cur.sort((a, b) => b.s - a.s); reached = d;
    if (Math.abs(ranked[0].s) > MATE - 100) break;
    if (Date.now() > deadline - cfg.time * 0.4) break;
  }
  let best = ranked[0], top = -Infinity;
  for (const r of ranked) {
    const s = r.s + (Math.random() - 0.5) * 2 * cfg.noise;
    if (s > top) { top = s; best = r; }
  }
  return { move: best.m, depth: reached };
}

const sqName = s => 'abcdefgh'[s & 7] + ((s >> 4) + 1);
const moveObj = m => ({ from: sqName(m & 127), to: sqName((m >> 7) & 127), promotion: ((m >> 14) & 7) ? 'pnbrqk'[((m >> 14) & 7) - 1] : undefined });

if (typeof module !== 'undefined') {
  module.exports = { setFen, generate, make, unmake, think, moveObj };
} else {
  onmessage = ({ data }) => {
    const r = think(data.fen, data.previous, data.level);
    postMessage({ id: data.id, move: r && moveObj(r.move), depth: r && r.depth });
  };
}
