/* Argumentlar (perks): o'yin boshida boshlang'ich pozitsiyani o'zgartiradi. Har bir o'yinchida MAX_SLOTS slot bor,
   kuchliroq argument ko'proq slot egallaydi. Tasodifiy tanlovlar o'yin identifikatoriga bog'liq (deterministik),
   shuning uchun ikkala brauzer aynan bir xil pozitsiyani quradi. */
export const MAX_SLOTS = 3;
export const PERK_GROUPS = [
  ['add', "Qo'shish: 3-qatorga, tasodifiy katakka"],
  ['remove', "Raqibdan olib tashlash: tasodifiy figura"],
  ['convert', 'Almashtirish: faqat bittasini tanlash mumkin']
];
export const PERKS = {
  ap1: { group: 'add', cost: 1, label: '+♟', name: '+1 piyoda', add: ['p', 1] },
  ap2: { group: 'add', cost: 2, label: '+♟♟', name: '+2 piyoda', add: ['p', 2] },
  ap3: { group: 'add', cost: 3, label: '+♟♟♟', name: '+3 piyoda', add: ['p', 3] },
  an: { group: 'add', cost: 2, label: '+♞', name: '+1 ot', add: ['n', 1] },
  ab: { group: 'add', cost: 2, label: '+♝', name: '+1 fil', add: ['b', 1] },
  ar: { group: 'add', cost: 3, label: '+♜', name: '+1 rux', add: ['r', 1] },
  rp1: { group: 'remove', cost: 1, label: '−♟', name: 'Raqibdan 1 piyoda', take: ['p', 1] },
  rp2: { group: 'remove', cost: 2, label: '−♟♟', name: 'Raqibdan 2 piyoda', take: ['p', 2] },
  rp3: { group: 'remove', cost: 3, label: '−♟♟♟', name: 'Raqibdan 3 piyoda', take: ['p', 3] },
  rn: { group: 'remove', cost: 2, label: '−♞', name: 'Raqibdan 1 ot', take: ['n', 1] },
  rb: { group: 'remove', cost: 2, label: '−♝', name: 'Raqibdan 1 fil', take: ['b', 1] },
  rr: { group: 'remove', cost: 3, label: '−♜', name: 'Raqibdan 1 rux', take: ['r', 1] },
  bn: { group: 'convert', cost: 1, label: '♝→♞', name: '4 ta ot: fillar otga aylanadi' },
  nb: { group: 'convert', cost: 1, label: '♞→♝', name: '4 ta fil: otlar filga aylanadi' },
  nr: { group: 'convert', cost: 2, label: '♞→♜', name: 'Bitta ot ruxga aylanadi' },
  pn: { group: 'convert', cost: 3, label: '♟→♞', name: 'Chetki piyodalar (a, h) otga aylanadi' },
  rq: { group: 'convert', cost: 3, label: '♜→♛', name: 'Bitta rux farzinga aylanadi' }
};
export const perkCost = ids => ids.reduce((s, id) => s + PERKS[id].cost, 0);

/* Noma'lum, takroriy yoki ruxsat etilganidan ko'p tanlangan ro'yxat butunlay bekor qilinadi (ikkala tomonda bir xil) */
export function cleanPerks(list) {
  if (!Array.isArray(list)) return [];
  const ids = [...new Set(list.filter(id => typeof id === 'string' && Object.hasOwn(PERKS, id)))];
  if (perkCost(ids) > MAX_SLOTS || ids.filter(id => PERKS[id].group === 'convert').length > 1) return [];
  return Object.keys(PERKS).filter(id => ids.includes(id));
}

const STANDARD = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

function rng(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  let a = h >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function standardBoard() {
  const back = 'RNBQKBNR';
  return [[...back], Array(8).fill('P'), ...Array.from({ length: 4 }, () => Array(8).fill('')),
    Array(8).fill('p'), [...back.toLowerCase()]];
}
const cased = (c, ch) => (c === 'w' ? ch.toUpperCase() : ch.toLowerCase());
function find(b, piece) {
  const out = [];
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) if (b[r][f] === piece) out.push([r, f]);
  return out;
}
const pick = (list, rnd) => list[Math.floor(rnd() * list.length)];

function convert(b, c, id, rnd) {
  const P = ch => cased(c, ch);
  const swap = (from, to) => { for (const [r, f] of find(b, P(from))) b[r][f] = P(to); };
  if (id === 'bn') swap('b', 'n');
  else if (id === 'nb') swap('n', 'b');
  else if (id === 'pn') { for (const f of [0, 7]) if (b[c === 'w' ? 1 : 6][f] === P('p')) b[c === 'w' ? 1 : 6][f] = P('n'); }
  else {
    const [from, to] = id === 'rq' ? ['r', 'q'] : ['n', 'r'];
    const list = find(b, P(from));
    if (list.length) { const [r, f] = pick(list, rnd); b[r][f] = P(to); }
  }
}
function take(b, c, kind, n, rnd) {
  for (let i = 0; i < n; i++) {
    const list = find(b, cased(c, kind));
    if (!list.length) return;
    const [r, f] = pick(list, rnd);
    b[r][f] = '';
  }
}
function add(b, c, kind, n, rnd) {
  const r = c === 'w' ? 2 : 5;
  for (let i = 0; i < n; i++) {
    const free = [0, 1, 2, 3, 4, 5, 6, 7].filter(f => !b[r][f]);
    if (free.length) b[r][pick(free, rnd)] = cased(c, kind);
  }
}

const KNIGHT = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
const RAYS = [[1, 0, 'rq'], [-1, 0, 'rq'], [0, 1, 'rq'], [0, -1, 'rq'], [1, 1, 'bq'], [1, -1, 'bq'], [-1, 1, 'bq'], [-1, -1, 'bq']];
function attacked(b, r, f, by) {
  const at = (rr, ff) => (rr >= 0 && rr < 8 && ff >= 0 && ff < 8 ? b[rr][ff] : '');
  const is = (ch, kinds) => ch && (ch === ch.toUpperCase() ? 'w' : 'b') === by && kinds.includes(ch.toLowerCase());
  const pr = by === 'w' ? r - 1 : r + 1;
  if (is(at(pr, f - 1), 'p') || is(at(pr, f + 1), 'p')) return true;
  for (const [dr, df] of KNIGHT) if (is(at(r + dr, f + df), 'n')) return true;
  for (let dr = -1; dr <= 1; dr++) for (let df = -1; df <= 1; df++) if ((dr || df) && is(at(r + dr, f + df), 'k')) return true;
  for (const [dr, df, kinds] of RAYS) {
    for (let rr = r + dr, ff = f + df; rr >= 0 && rr < 8 && ff >= 0 && ff < 8; rr += dr, ff += df) {
      if (b[rr][ff]) { if (is(b[rr][ff], kinds)) return true; break; }
    }
  }
  return false;
}
const safeKings = b => ['w', 'b'].every(c => {
  const [k] = find(b, cased(c, 'k'));
  return k && !attacked(b, k[0], k[1], c === 'w' ? 'b' : 'w');
});

function toFen(b) {
  const rows = [];
  for (let r = 7; r >= 0; r--) {
    let s = '', empty = 0;
    for (let f = 0; f < 8; f++) {
      if (!b[r][f]) empty++;
      else { if (empty) { s += empty; empty = 0; } s += b[r][f]; }
    }
    rows.push(s + (empty || ''));
  }
  let cs = '';
  if (b[0][4] === 'K') { if (b[0][7] === 'R') cs += 'K'; if (b[0][0] === 'R') cs += 'Q'; }
  if (b[7][4] === 'k') { if (b[7][7] === 'r') cs += 'k'; if (b[7][0] === 'r') cs += 'q'; }
  return `${rows.join('/')} w ${cs || '-'} - 0 1`;
}

/* Boshlang'ich FEN. Birinchi yurish har doim oqniki. Pozitsiya noqonuniy chiqsa (masalan, shoh darrov shah ostida),
   boshqa tasodifiy variant sinaladi; hech biri yaramasa, oddiy pozitsiya qaytariladi. */
export function buildStart(seed, perksWhite, perksBlack) {
  const perks = { w: cleanPerks(perksWhite), b: cleanPerks(perksBlack) };
  if (!perks.w.length && !perks.b.length) return STANDARD;
  for (let attempt = 0; attempt < 60; attempt++) {
    const rnd = rng(`${seed}:${attempt}`), b = standardBoard();
    for (const c of ['w', 'b']) for (const id of perks[c]) if (PERKS[id].group === 'convert') convert(b, c, id, rnd);
    for (const c of ['w', 'b']) for (const id of perks[c === 'w' ? 'b' : 'w']) if (PERKS[id].take) take(b, c, ...PERKS[id].take, rnd);
    for (const c of ['w', 'b']) for (const id of perks[c]) if (PERKS[id].add) add(b, c, ...PERKS[id].add, rnd);
    if (safeKings(b)) return toFen(b);
  }
  return STANDARD;
}
