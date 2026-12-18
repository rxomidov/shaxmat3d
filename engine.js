<!doctype html>
<html lang="uz">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>3D shaxmat</title>
<meta name="claude:viewport-fit-sides" content="cover">
<meta name="claude:search" content="Uch o'lchamli shaxmat o'yini. Kompyuter (AI) ga qarshi 1 dan 10 gacha darajada o'ynaladi, doska va figuralar ko'rinishi almashtiriladi. 3D chess against computer, Uzbek interface.">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Playfair+Display:wght@700&display=swap">
<style>
/* Layout: to'liq ekranli 3D sahna, o'ngda panel; telefonda panel pastda */
:root {
  color-scheme: dark;
  --bg: #2a211d; --panel: #211a17; --raise: #352a24; --line: #4a3b32;
  --fg: #f1e6d6; --muted: #b5a391; --accent: #e8a04c; --on-accent: #241608;
}
* { box-sizing: border-box; }
[hidden] { display: none !important; }
html, body { height: 100%; margin: 0; }
body { background: var(--bg); color: var(--fg); font: 14px/1.45 Inter, system-ui, sans-serif; overflow: hidden; }
.app { display: grid; grid-template-columns: minmax(0, 1fr) 300px; grid-template-rows: minmax(0, 1fr); height: 100%; }
.stage { position: relative; min-height: 0; min-width: 0; }
#scene { position: absolute; inset: 0; touch-action: none; }
#scene canvas { display: block; }
#status { position: absolute; top: 12px; left: 50%; transform: translateX(-50%); padding: 7px 16px; border-radius: 99px;
  background: rgba(28, 20, 16, .85); font-weight: 600; white-space: nowrap; pointer-events: none; }
#status.busy { color: var(--accent); }
#loading { position: absolute; inset: 0; display: grid; place-items: center; text-align: center; padding: 16px; background: var(--bg); }
aside { display: flex; flex-direction: column; gap: 14px; min-height: 0; overflow-y: auto; background: var(--panel);
  border-left: 1px solid var(--line); padding-block: 16px; padding-left: 16px; padding-right: max(16px, env(safe-area-inset-right, 0px)); }
h1 { margin: 0; font: 700 22px/1.1 "Playfair Display", Georgia, serif; }
label, .label { display: flex; justify-content: space-between; gap: 8px; margin-bottom: 5px; color: var(--muted); font-size: 12px; }
label output { color: var(--accent); font-weight: 600; }
select, button { font: inherit; color: var(--fg); background: var(--raise); border: 1px solid var(--line); border-radius: 7px; padding: 8px 10px; }
select { width: 100%; }
button { cursor: pointer; font-weight: 600; }
button:hover:not(:disabled) { border-color: var(--accent); }
button:disabled { opacity: .4; cursor: default; }
button.primary, button[aria-pressed="true"] { background: var(--accent); border-color: var(--accent); color: var(--on-accent); }
:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
input[type=range] { width: 100%; accent-color: var(--accent); }
.row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
#hint { grid-column: span 2; }
.head { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
.ai-only, .online-only { flex: none; }
.online-only p { margin: 0 0 10px; }
.online-only button { width: 100%; }
body:not([data-mode="online"]) .online-only, body[data-mode="online"] .ai-only { display: none !important; }
body.in-menu .app { grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr); }
body.in-menu aside, body.in-menu #status { display: none; }
#menu { position: fixed; inset: 0; z-index: 4; display: flex; align-items: center; padding: 24px max(24px, env(safe-area-inset-left, 0px)); pointer-events: none; }
.card { pointer-events: auto; width: 340px; max-width: 100%; max-height: 100%; overflow-y: auto; padding: 24px; background: rgba(33, 26, 23, .94); border: 1px solid var(--line); border-radius: 14px; }
.card h2 { margin: 0 0 8px; font: 700 28px/1.2 "Playfair Display", Georgia, serif; }
.card p { margin: 0 0 18px; color: var(--muted); }
#view-home, #view-lobby, #view-search, #view-settings, #settings { display: flex; flex-direction: column; gap: 10px; }
.card button { padding-block: 11px; }
#closeSettings { margin-top: 4px; }
body:not(.in-menu) #menu { justify-content: center; background: rgba(10, 6, 4, .35); pointer-events: auto; }
.captured { display: flex; flex-direction: column; gap: 4px; }
.captured div { display: flex; justify-content: space-between; gap: 8px; }
.captured span:first-child { color: var(--muted); }
.captured b { font-size: 17px; font-weight: 400; letter-spacing: 1px; text-align: right; }
#moves { margin: 0; padding: 6px 8px 6px 40px; flex: 1 0 110px; height: 110px; overflow-y: auto; background: var(--bg);
  border-radius: 7px; font-variant-numeric: tabular-nums; }
#moves li span { display: inline-block; width: 50%; }
#moves li::marker { color: var(--muted); }
#moves li.empty { list-style: none; margin-left: -32px; color: var(--muted); }
#toggle { display: none; }
.modal { position: fixed; inset: 0; z-index: 5; display: grid; place-items: center; padding: 16px; background: rgba(10, 6, 4, .55); }
.modal > div { background: var(--panel); border: 1px solid var(--line); border-radius: 12px; padding: 22px; max-width: 360px; width: 100%; text-align: center; }
.modal h2 { margin: 0 0 6px; font: 700 24px/1.2 "Playfair Display", Georgia, serif; }
.modal p { margin: 0 0 16px; color: var(--muted); }
#promoChoices { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin: 14px 0; }
#promoChoices b { display: block; font-size: 30px; font-weight: 400; }

input[type=text] { font: inherit; color: var(--fg); background: var(--raise); border: 1px solid var(--line); border-radius: 7px; padding: 8px 10px; }
.card input { width: 100%; }
.err { margin: 0; color: #ff9a8a; font-size: 13px; }
.card ul { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; max-height: 220px; overflow-y: auto; }
.card ul:empty { display: none; }
.card li { display: flex; align-items: center; gap: 8px; padding: 8px 10px; background: var(--raise); border: 1px solid var(--line); border-radius: 8px; }
.card li.invite { border-color: var(--accent); }
.card li .pn { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.card li .pn { display: flex; flex-direction: column; }
.card li .pn small { color: var(--muted); font-size: 12px; overflow: hidden; text-overflow: ellipsis; }
.card li button { padding: 6px 12px; }
.chat { display: flex; flex-direction: column; gap: 6px; }
#chatLog { margin: 0; padding: 6px 8px; list-style: none; height: 120px; overflow-y: auto; background: var(--bg); border-radius: 7px; overflow-wrap: anywhere; }
#chatLog li { margin-bottom: 3px; }
#chatLog b { color: var(--muted); font-weight: 600; }
#chatLog .mine b { color: var(--accent); }
#chatForm { display: flex; gap: 6px; }
#chatForm button { width: auto; flex: none; }
#chatForm input { flex: 1; min-width: 0; }
body[data-mode="online"] #moves { flex: 1 0 80px; height: 80px; }
.clock { position: absolute; left: 12px; display: flex; align-items: baseline; gap: 10px; max-width: 60%; padding: 7px 14px; border-radius: 10px;
  background: rgba(28, 20, 16, .88); font-variant-numeric: tabular-nums; pointer-events: none; }
.clock span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; color: var(--muted); }
.clock b { font-size: 22px; }
.clock.foe { top: 12px; }
.clock.me { bottom: 12px; }
.clock.active { box-shadow: 0 0 0 2px var(--accent); }
.clock.low b { color: #ff7a6a; }
.card.wide { width: 440px; }
.perk-head { display: flex; justify-content: space-between; gap: 8px; margin-bottom: 8px; color: var(--muted); font-size: 12px; }
.perk-head b { color: var(--accent); white-space: nowrap; }
#perkPick { display: flex; flex-direction: column; gap: 10px; }
.perk-group .label { margin-bottom: 4px; }
.perk-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
.card .perk { display: flex; justify-content: space-between; align-items: center; gap: 6px; text-align: left; padding: 7px 9px; font-size: 13px; }
.pips { color: var(--accent); letter-spacing: 1px; font-size: 11px; white-space: nowrap; }
.perk[aria-pressed="true"] .pips { color: var(--on-accent); }
.chips { display: inline-flex; flex-wrap: wrap; gap: 3px; }
.chips:empty { display: none; }
.chip { font-style: normal; font-size: 11px; font-weight: 600; line-height: 1.5; padding: 0 6px; border-radius: 99px; background: var(--raise); border: 1px solid var(--line); white-space: nowrap; }
.chip.add { color: #8fe3a8; border-color: #35704a; }
.chip.remove { color: #ff9f90; border-color: #7a3b34; }
.chip.convert { color: #98cbff; border-color: #35567a; }
.clock { flex-wrap: wrap; max-width: 70%; }
#perkInfo { margin-bottom: 10px; display: flex; flex-direction: column; gap: 4px; font-size: 12px; }
.perk-row b { margin-right: 4px; }
.perk-row .dim { color: var(--muted); }
@media (max-width: 420px) { .perk-grid { grid-template-columns: 1fr; } }
@media (max-width: 760px) {
  #hint { grid-column: span 2; }
  .app { grid-template-columns: minmax(0, 1fr); grid-template-rows: minmax(0, 1fr) auto; }
  aside { border-left: 0; border-top: 1px solid var(--line); max-height: 60vh; gap: 10px; padding-block: 10px;
    padding-left: max(16px, env(safe-area-inset-left, 0px)); }
  aside h1, aside .extra { display: none; }
  .head { justify-content: flex-end; }
  aside.open .extra { display: block; flex: none; }
  aside.open .captured { display: flex; }
  aside.open #moves { height: 110px; }
  #toggle { display: block; flex: none; }
  #menu { align-items: flex-end; justify-content: center; padding-block: 16px; }
  .card { width: 100%; max-height: 62%; padding: 18px; }
}
.head h1 { font-size: 18px; white-space: nowrap; }
.head div { display: flex; gap: 6px; }
.head button { padding: 6px 8px; font-size: 12px; }
@media (max-width: 760px) {
  aside.open .chat { display: flex; }
  .clock.foe { top: 52px; }
}
#findBtn { position: sticky; bottom: 0; box-shadow: 0 -10px 12px -4px rgba(33, 26, 23, .95); }
</style>
</head>
<body>

<div class="app">
  <main class="stage">
    <div id="scene"></div>
    <div id="status" role="status">Yuklanmoqda…</div>
    <div class="clock foe" id="clockFoe" hidden><span></span><span class="chips"></span><b>0:00</b></div>
    <div class="clock me" id="clockMe" hidden><span></span><span class="chips"></span><b>0:00</b></div>
    <div id="loading">3D doska yuklanmoqda…<br>Internet aloqasi kerak.</div>
  </main>
  <aside id="panel">
    <div class="head"><h1>3D shaxmat</h1><div><button id="gameSettings">Sozlamalar</button> <button id="menuBtn">Menyu</button></div></div>
    <div class="ai-only">
      <label for="level">AI darajasi <output id="levelOut"></output></label>
      <input type="range" id="level" min="1" max="10" step="1">
    </div>
    <div class="row ai-only">
      <button class="primary" id="newGame">Yangi o'yin</button>
      <button id="undo">Qaytarish</button>
      <button id="hint">Maslahat</button>
    </div>
    <div class="ai-only extra">
      <span class="label">Siz o'ynaydigan rang (yangi o'yin boshlanadi)</span>
      <div class="row"><button id="side-w">Oq</button><button id="side-b">Qora</button></div>
    </div>
    <div class="online-only"><p id="onlineInfo"></p>
      <div id="perkInfo"></div><button id="resign">Taslim bo'lish</button></div>
    <button id="toggle" aria-expanded="false">Batafsil</button>
    <div class="captured extra">
      <div><span>Siz urdingiz</span><b id="capHuman">—</b></div>
      <div><span id="capFoe">AI urdi</span><b id="capAI">—</b></div>
    </div>
    <div class="online-only extra chat">
      <span class="label">Chat</span>
      <ol id="chatLog" aria-live="polite"></ol>
      <form id="chatForm"><input type="text" id="chatInput" maxlength="160" autocomplete="off" placeholder="Xabar yozing…" aria-label="Chat xabari"><button>Yuborish</button></form>
    </div>
    <ol id="moves" class="extra"></ol>
  </aside>
</div>
<div id="menu" hidden>
  <div class="card">
    <div id="view-home">
      <h2>3D shaxmat</h2>
      <p>Kompyuterga yoki boshqa o'yinchiga qarshi o'ynang.</p>
      <button id="resume" class="primary" hidden>Davom etish</button>
      <button id="start">Yangi o'yin</button>
      <button id="goOnline">Onlayn o'yin</button>
      <button id="openSettings">Sozlamalar</button>
    </div>
    <form id="view-lobby" hidden>
      <h2>Onlayn o'yin</h2>
      <div><label for="nameInput">Foydalanuvchi nomi</label>
        <input type="text" id="nameInput" maxlength="16" autocomplete="nickname" spellcheck="false" placeholder="Masalan: Alisher"></div>
      <p id="nameErr" class="err" hidden></p>
      <div><label for="tcSel">Vaqt nazorati</label><select id="tcSel"></select></div>
      <div id="perkBox">
        <div class="perk-head"><span>Argumentlar: o'yin boshida beriladigan ustunlik</span><b id="slotInfo"></b></div>
        <div id="perkPick"></div>
      </div>
      <button class="primary" id="findBtn">Raqib qidirish</button>
      <button type="button" id="lobbyBack">Orqaga</button>
    </form>
    <div id="view-search" hidden>
      <h2 id="searchTitle" role="status"></h2>
      <p id="searchInfo"></p>
      <ul id="invites"></ul>
      <ul id="players"></ul>
      <button id="cancelOffer" hidden>Taklifni qaytarib olish</button>
      <button id="cancelSearch">Bekor qilish</button>
    </div>
    <div id="view-settings" hidden>
      <h2>Sozlamalar</h2>
      <div id="settings" hidden>
        <div><label for="boardSel">Doska</label><select id="boardSel"></select></div>
        <div><label for="shapeSel">Dona shakli</label><select id="shapeSel"></select></div>
        <div><label for="matSel">Dona materiali</label><select id="matSel"></select></div>
        <button id="view"></button>
        <button id="sound"></button>
      </div>
      <button id="closeSettings" class="primary">Tayyor</button>
    </div>
  </div>
</div>
<div class="modal" id="confirm" hidden><div>
  <h2 id="confirmTitle"></h2><p>Bu o'yin sizga mag'lubiyat bo'lib yoziladi.</p>
  <div class="row"><button class="primary" id="confirmYes">Ha</button><button id="confirmNo">Yo'q</button></div>
</div></div>
<div class="modal" id="result" hidden><div>
  <h2 id="resultTitle"></h2><p id="resultText"></p>
  <div class="row"><button class="primary" id="again">Yana o'ynash</button><button id="closeResult">Doskani ko'rish</button></div>
</div></div>
<div class="modal" id="promo" hidden><div>
  <h2>Piyoda qaysi figuraga aylansin?</h2>
  <div id="promoChoices"></div>
  <button id="promoCancel">Bekor qilish</button>
</div></div>
<script type="text/js-worker" id="engine-src">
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
</script>
<script type="importmap">
{ "imports": {
  "three": "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js",
  "three/addons/": "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/"
} }
</script>
<script type="module">
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Chess } from 'https://cdn.jsdelivr.net/npm/chess.js@1.0.0/dist/esm/chess.js';
/* Figuralar, teksturalar va material to'plamlari */

/* ---------- Protsedural teksturalar ---------- */
function canvasTex(size, draw) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  return t;
}
function seeded(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }

function woodTexture(base, grain, seed = 7, size = 512) {
  return canvasTex(size, (g, n) => {
    const r = seeded(seed);
    g.fillStyle = base; g.fillRect(0, 0, n, n);
    g.strokeStyle = grain;
    for (let i = 0; i < 160; i++) {
      const x = r() * n, amp = 2 + r() * 9, f = 1 + (r() * 2 | 0), ph = r() * 6.28;
      g.globalAlpha = 0.06 + r() * 0.22; g.lineWidth = 0.5 + r() * 3.5;
      for (const off of [-n, 0, n]) {
        g.beginPath();
        for (let y = 0; y <= n; y += 16) g.lineTo(x + off + Math.sin(y / n * 6.283 * f + ph) * amp, y);
        g.stroke();
      }
    }
    g.globalAlpha = 1;
  });
}

function marbleTexture(base, vein, seed = 11, size = 512) {
  return canvasTex(size, (g, n) => {
    const r = seeded(seed);
    g.fillStyle = base; g.fillRect(0, 0, n, n);
    for (let i = 0; i < 90; i++) {
      const x = r() * n, y = r() * n, rad = 20 + r() * 90;
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, vein); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.globalAlpha = 0.07; g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    }
    g.strokeStyle = vein;
    for (let i = 0; i < 26; i++) {
      let x = r() * n, y = r() * n, a = r() * 6.28;
      g.globalAlpha = 0.12 + r() * 0.35; g.lineWidth = 0.4 + r() * 1.8;
      g.beginPath(); g.moveTo(x, y);
      for (let s = 0; s < 40; s++) { a += (r() - 0.5) * 0.9; x += Math.cos(a) * 9; y += Math.sin(a) * 9; g.lineTo(x, y); }
      g.stroke();
    }
    g.globalAlpha = 1;
  });
}

/* ---------- Figura materiallari ---------- */
const phys = o => new THREE.MeshPhysicalMaterial(o);
const MATERIALS = {
  wood: { name: "Yog'och", make: () => [
    phys({ map: woodTexture('#e9c68d', '#a8753c', 3), roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.25 }),
    phys({ map: woodTexture('#6a3a21', '#2a1208', 5), roughness: 0.32, clearcoat: 0.8, clearcoatRoughness: 0.2 })] },
  marble: { name: 'Marmar', make: () => [
    phys({ map: marbleTexture('#eeeae1', '#8d8a86', 21), roughness: 0.18, clearcoat: 1 }),
    phys({ map: marbleTexture('#23262b', '#aeb6bd', 33), roughness: 0.18, clearcoat: 1 })] },
  metal: { name: 'Oltin va kumush', make: () => [
    phys({ color: 0xe6e9ee, metalness: 1, roughness: 0.22 }),
    phys({ color: 0xd9a441, metalness: 1, roughness: 0.25 })] },
  glass: { name: 'Shisha', make: () => [
    phys({ color: 0xdff6ff, roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.58, clearcoat: 1, envMapIntensity: 2 }),
    phys({ color: 0x1d6fa8, roughness: 0.04, metalness: 0.2, transparent: true, opacity: 0.82, clearcoat: 1, envMapIntensity: 1.6 })] },
  lacquer: { name: 'Fil suyagi va qizil lak', make: () => [
    phys({ color: 0xf3ead3, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 }),
    phys({ color: 0x8e1722, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 })] }
};

/* ---------- Figura shakllari ---------- */
const SHAPES = { classic: 'Klassik (Staunton)', modern: 'Zamonaviy', crystal: 'Kristall (qirrali)' };

/* Profil nuqtalari [radius, balandlik]; takrorlangan nuqta o'tkir qirra beradi */
function lathe(pts, seg) {
  const v = [];
  pts.forEach(([x, y], i) => {
    v.push(new THREE.Vector2(x, y));
    if (i > 0 && i < pts.length - 1) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i + 1];
      const d = Math.atan2(y - ay, x - ax) - Math.atan2(by - y, bx - x);
      if (Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) > 0.7) v.push(new THREE.Vector2(x, y));
    }
  });
  return new THREE.LatheGeometry(v, seg);
}
const BASE = r => [[0, 0], [r, 0], [r, .07], [r * .93, .1], [r * .97, .14], [r * .88, .18], [r * .7, .2]];
const at = (g, x, y, z) => { g.translate(x, y, z); return g; };
const ball = (r, y, seg) => at(new THREE.SphereGeometry(r, seg, Math.max(6, seg >> 1)), 0, y, 0);
const box = (w, h, d, x, y, z) => at(new THREE.BoxGeometry(w, h, d), x, y, z);

function horseHead(angular) {
  const s = new THREE.Shape();
  s.moveTo(-.22, 0);
  if (angular) {
    [[.2, 0], [.14, .2], [.08, .3], [.34, .26], [.4, .36], [.15, .62], [.04, .8], [-.04, .66], [-.2, .54], [-.27, .3]]
      .forEach(([x, y]) => s.lineTo(x, y));
  } else {
    s.lineTo(.2, 0);
    s.bezierCurveTo(.21, .13, .11, .2, .08, .31);
    s.bezierCurveTo(.16, .34, .23, .27, .33, .24);
    s.quadraticCurveTo(.42, .25, .40, .36);
    s.bezierCurveTo(.34, .47, .24, .55, .15, .64);
    s.lineTo(.07, .7); s.lineTo(.03, .83); s.lineTo(-.05, .69);
    s.bezierCurveTo(-.2, .63, -.3, .47, -.29, .3);
    s.bezierCurveTo(-.29, .17, -.27, .09, -.22, 0);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: .14, bevelEnabled: true, bevelThickness: .075, bevelSize: .045,
    bevelSegments: angular ? 1 : 5, curveSegments: angular ? 1 : 16 });
  g.translate(0, 0, -.07);
  return g;
}

function classicParts(type, seg, angular) {
  switch (type) {
    case 'p': return [lathe([...BASE(.31), [.19, .26], [.12, .4], [.1, .52], [.19, .55], [.19, .59], [.09, .62], [0, .62]], seg), ball(.165, .75, seg)];
    case 'r': {
      const parts = [lathe([...BASE(.35), [.25, .27], [.2, .45], [.19, .65], [.26, .7], [.27, .74], [.27, .86], [.18, .86], [.18, .81], [0, .81]], seg)];
      for (let i = 0; i < 6; i++) {
        const sh = new THREE.Shape(), a0 = i * Math.PI / 3, a1 = a0 + Math.PI / 5;
        sh.absarc(0, 0, .27, a0, a1, false);
        sh.absarc(0, 0, .18, a1, a0, true);
        const m = new THREE.ExtrudeGeometry(sh, { depth: .11, bevelEnabled: false, curveSegments: 6 });
        m.rotateX(-Math.PI / 2);
        parts.push(at(m, 0, .855, 0));
      }
      return parts;
    }
    case 'n': return [lathe([...BASE(.34), [.26, .24], [.25, .29], [0, .29]], seg), at(horseHead(angular), -.02, .28, 0)];
    case 'b': return [lathe([...BASE(.33), [.2, .28], [.11, .5], [.1, .68], [.2, .72], [.2, .76], [.11, .79],
      [.15, .86], [.18, .95], [.15, 1.06], [.08, 1.15], [0, 1.18]], seg), ball(.065, 1.22, seg)];
    case 'q': {
      const parts = [lathe([...BASE(.38), [.24, .3], [.13, .6], [.11, .92], [.23, .96], [.23, 1], [.13, 1.03], [.15, 1.12],
        [.24, 1.32], [.19, 1.32], [.12, 1.27], [0, 1.27]], seg), ball(.11, 1.31, seg), ball(.055, 1.45, seg)];
      for (let i = 0; i < 9; i++) {
        const a = i / 9 * Math.PI * 2;
        parts.push(at(new THREE.SphereGeometry(.042, 10, 8), Math.cos(a) * .215, 1.34, Math.sin(a) * .215));
      }
      return parts;
    }
    case 'k': return [lathe([...BASE(.39), [.25, .3], [.15, .62], [.13, .98], [.25, 1.02], [.25, 1.07], [.15, 1.1],
      [.17, 1.2], [.23, 1.38], [.12, 1.43], [.07, 1.46], [0, 1.46]], seg), box(.075, .3, .075, 0, 1.6, 0), box(.22, .075, .075, 0, 1.63, 0)];
  }
}

function modernParts(type) {
  const seg = 48;
  const cone = (r1, r2, h) => lathe([[0, 0], [r1, 0], [r1, .09], [r1 * .9, .09], [r2, h], [0, h]], seg);
  switch (type) {
    case 'p': return [cone(.28, .1, .46), ball(.17, .6, seg)];
    case 'r': return [lathe([[0, 0], [.3, 0], [.3, .82], [.2, .82], [.2, .72], [0, .72]], seg)];
    case 'n': {
      const head = box(.56, .24, .26, .08, .72, 0);
      const ear = at(new THREE.ConeGeometry(.09, .2, 4), -.14, .93, 0);
      return [lathe([[0, 0], [.3, 0], [.3, .09], [.19, .09], [.17, .62], [0, .62]], seg), head, ear];
    }
    case 'b': return [cone(.29, .09, .72), lathe([[0, .7], [.13, .76], [.18, .9], [.11, 1.05], [0, 1.18]], seg)];
    case 'q': return [cone(.33, .1, .98), lathe([[0, .98], [.1, .98], [.25, 1.2], [.18, 1.2], [0, 1.14]], seg), ball(.11, 1.28, seg)];
    case 'k': return [cone(.34, .13, 1.08), lathe([[0, 1.08], [.21, 1.08], [.21, 1.25], [0, 1.25]], seg),
      box(.09, .34, .09, 0, 1.42, 0), box(.28, .09, .09, 0, 1.45, 0)];
  }
}

const cache = new Map();
function makePiece(type, color, shape, mats) {
  const key = shape + type;
  if (!cache.has(key)) cache.set(key, shape === 'modern' ? modernParts(type)
    : classicParts(type, shape === 'crystal' ? 8 : 48, shape === 'crystal'));
  let mat = mats[color === 'w' ? 0 : 1];
  if (shape === 'crystal') {
    mat.userData.flat ||= Object.assign(mat.clone(), { flatShading: true });
    mat = mat.userData.flat;
  }
  const group = new THREE.Group(), inner = new THREE.Group();
  for (const geo of cache.get(key)) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = mesh.receiveShadow = true;
    inner.add(mesh);
  }
  if (type === 'n') inner.rotation.y = color === 'w' ? .5 : -.5; /* ot profili ko'rinib tursin */
  group.add(inner);
  group.scale.setScalar(.94);
  return group;
}
/* Onlayn o'yin: foydalanuvchi nomlari, taklif yuborish/qabul qilish, yurishlar, soat va chat.
   Har bir o'yinchi o'z holatini ("presence") e'lon qiladi, boshqalar uni ko'radi.
   Transport: claude.ai sahifasida `room`, o'z serveringizda WebSocket (server.js).
   Presence maydonlari: n ism, tc vaqt nazorati, s qidiruv boshlangan vaqt, g taklif/o'yin,
   pl o'yin identifikatori, mv yurishlar, t soatlar, c chat, end tugash sababi, dec rad etilgan taklif. */

const KEYS = ['n', 'tc', 'pk', 's', 'g', 'pl', 'mv', 't', 'end', 'c', 'dec'];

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
function createOnline(cb) {
  let net = null, peers = [], state = 'idle', game = null, name = '', tc = '10+0', since = 0, offeredAt = 0, lostAt = 0;
  let timer = 0, run = 0, notice = '', seen = 0, chatSeq = 0, chats = [], myPk = [];
  const dismissed = new Set();
  const rid = () => Math.random().toString(36).slice(2, 10);
  const isInvite = (p, me) => p.p.n && p.p.g && p.p.g.opp === me.id && !p.p.g.a && !p.p.pl && !dismissed.has(p.p.g.id);

  function begin() {
    state = 'playing'; lostAt = 0; seen = 0; chatSeq = 0; chats = [];
    net.set({ s: null, pl: game.id, c: null });
    cb.onStart({ id: game.id, color: game.color, tc: game.tc, oppName: game.oppName, mine: game.myPk, theirs: game.oppPk });
  }
  function backToLobby(why) {
    state = 'lobby'; game = null; notice = why;
    net.set({ s: since, g: null });
    step();
  }
  function accept(p) {
    game = { id: p.p.g.id, opp: p.id, oppName: p.p.n, color: p.p.g.hw ? 'b' : 'w', tc: p.p.g.tc, myPk, oppPk: p.p.g.pk };
    net.set({ s: null, g: { id: game.id, opp: p.id, a: 1, pk: myPk } });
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
        if (opp?.p.g?.id === game.id && opp.p.g.a) { game.oppPk = opp.p.g.pk; return begin(); }
        if (opp?.p.dec === game.id) return backToLobby('declined');
        if (!opp || (!opp.p.s && opp.p.g?.id !== game.id)) return backToLobby('gone');
        if (Date.now() - offeredAt > 30000) return backToLobby('timeout');
        /* ikkalasi bir vaqtda taklif yuborsa, id kichigining taklifi qoladi */
        if (isInvite(opp, me) && me.id > opp.id) return accept(opp);
      }
      const players = others.filter(p => p.p.s && p.p.n && !p.p.g).map(p => ({ id: p.id, name: String(p.p.n), tc: String(p.p.tc || ''), pk: p.p.pk }))
        .sort((a, b) => a.name.localeCompare(b.name));
      const invites = others.filter(p => isInvite(p, me)).map(p => ({ id: p.p.g.id, name: String(p.p.n), tc: String(p.p.g.tc || ''), pk: p.p.g.pk }));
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
    async start(n, t, pk) {
      this.stop();
      const mine = ++run;
      const transport = await openTransport(list => { peers = list; step(); }, () => { if (mine === run) { this.stop(); cb.onEnd('down'); } });
      if (mine !== run) { transport?.close(); return true; }
      if (!transport) return false;
      net = transport; name = n; tc = t; myPk = Array.isArray(pk) ? pk : []; since = Date.now(); notice = ''; state = 'lobby'; dismissed.clear();
      net.set({ n: name, tc, pk: myPk, s: since, g: null, pl: null, mv: null, t: null, end: null, c: null, dec: null });
      timer = setInterval(step, 1000);
      return true;
    },
    invite(peerId) {
      const p = peers.find(x => x.id === peerId);
      if (state !== 'lobby' || !p) return;
      const hw = Math.random() < .5;
      game = { id: rid(), opp: peerId, oppName: String(p.p.n), color: hw ? 'w' : 'b', tc: String(p.p.tc || tc), myPk };
      state = 'offering'; offeredAt = Date.now(); notice = '';
      net.set({ s: null, g: { id: game.id, opp: peerId, hw, tc: game.tc, pk: myPk } });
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
/* Argumentlar (perks): o'yin boshida boshlang'ich pozitsiyani o'zgartiradi. Har bir o'yinchida MAX_SLOTS slot bor,
   kuchliroq argument ko'proq slot egallaydi. Tasodifiy tanlovlar o'yin identifikatoriga bog'liq (deterministik),
   shuning uchun ikkala brauzer aynan bir xil pozitsiyani quradi. */
const MAX_SLOTS = 3;
const PERK_GROUPS = [
  ['add', "Qo'shish: 3-qatorga, tasodifiy katakka"],
  ['remove', "Raqibdan olib tashlash: tasodifiy figura"],
  ['convert', 'Almashtirish: faqat bittasini tanlash mumkin']
];
const PERKS = {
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
const perkCost = ids => ids.reduce((s, id) => s + PERKS[id].cost, 0);

/* Noma'lum, takroriy yoki ruxsat etilganidan ko'p tanlangan ro'yxat butunlay bekor qilinadi (ikkala tomonda bir xil) */
function cleanPerks(list) {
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
function buildStart(seed, perksWhite, perksBlack) {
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

const $ = id => document.getElementById(id);
const LEVEL_NAMES = ["Endigina boshlovchi", "Boshlovchi", "Havaskor", "Havaskor+", "O'rtacha", "O'rtacha+", "Kuchli", "Juda kuchli", "Ekspert", "Usta"];
const PIECE_NAMES = { q: 'Farzin', r: 'Rux', b: 'Fil', n: 'Ot' };
const TIME_CONTROLS = [['1+0', '1 daqiqa'], ['3+0', '3 daqiqa'], ['3+2', '3 daqiqa + 2 soniya'], ['5+0', '5 daqiqa'],
  ['10+0', '10 daqiqa'], ['10+5', '10 daqiqa + 5 soniya'], ['15+10', '15 daqiqa + 10 soniya'], ['0', 'Vaqtsiz']];
const tcKnown = id => TIME_CONTROLS.some(t => t[0] === id);
const tcLabel = id => (TIME_CONTROLS.find(t => t[0] === id) || [0, 'Noma\u2019lum'])[1];
/* boshqa o'yinchidan kelgan matnni tozalash: boshqaruv va yo'nalish belgilarini olib tashlaydi */
const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, '').replace(/\s+/g, ' ').trim().slice(0, n);
const GLYPH = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };

const BOARDS = {
  walnut: { name: "Yong'oq yog'och", light: () => woodTexture('#e6cda4', '#b08a58', 9), dark: () => woodTexture('#4a352b', '#1f130d', 13),
    frame: () => woodTexture('#b08a66', '#6e4a30', 17), text: '#3a2415', table: () => woodTexture('#6d5a52', '#5c4b44', 31), bg: 0x8a7a72 },
  marble: { name: 'Marmar', light: () => marbleTexture('#e9e6df', '#8a8782', 41), dark: () => marbleTexture('#4b5058', '#c3c9cf', 43),
    frame: () => marbleTexture('#1d1f23', '#70767e', 47), text: '#e8e4da', table: () => woodTexture('#2e2420', '#221a16', 53), bg: 0x3a332f },
  tournament: { name: 'Yashil turnir', light: () => woodTexture('#eeeed2', '#cfcfae', 61), dark: () => woodTexture('#6f9450', '#4f7236', 67),
    frame: () => woodTexture('#3b2a1e', '#1c110a', 71), text: '#eadcb8', table: () => woodTexture('#35473a', '#2e3f33', 73), bg: 0x4d5d52 },
  ocean: { name: "Ko'k dengiz", light: () => marbleTexture('#d5e3ee', '#6f8fa8', 83), dark: () => marbleTexture('#2f5878', '#9cc3dd', 89),
    frame: () => woodTexture('#1a2c3d', '#0b151f', 97), text: '#cfe3f3', table: () => marbleTexture('#1b2430', '#46566b', 101), bg: 0x26323f },
  rosewood: { name: 'Qizil daraxt', light: () => woodTexture('#f0d3a6', '#c08f5a', 103), dark: () => woodTexture('#7c2f22', '#3d100a', 107),
    frame: () => woodTexture('#2a100c', '#100403', 109), text: '#e7bd84', table: () => woodTexture('#8c6a48', '#77593c', 113), bg: 0x8d7259 }
};

/* ---------- Saqlanadigan sozlamalar ---------- */
const settings = { level: 3, human: 'w', board: 'walnut', material: 'wood', shape: 'classic', sound: true, top: false, name: '', tc: '10+0', perks: [] };
let savedMoves = [];
try {
  const s = JSON.parse(localStorage.getItem('shaxmat3d') || 'null');
  if (s) {
    Object.assign(settings, s.settings);
    savedMoves = s.moves || [];
  }
} catch {}
if (!BOARDS[settings.board]) settings.board = 'walnut';
if (!MATERIALS[settings.material]) settings.material = 'wood';
if (!tcKnown(settings.tc)) settings.tc = '10+0';
settings.name = clean(settings.name, 16);
settings.perks = cleanPerks(settings.perks);
if (!SHAPES[settings.shape]) settings.shape = 'classic';

const game = new Chess();
let mode = 'menu';          /* 'menu' | 'ai' | 'search' | 'online' */
let onlineColor = 'w', onlineResult = null;
const my = () => (mode === 'online' ? onlineColor : settings.human);
const moveList = () => game.history({ verbose: true }).map(m => ({ from: m.from, to: m.to, promotion: m.promotion }));
const uciList = () => moveList().map(m => m.from + m.to + (m.promotion || ''));
const over = () => game.isGameOver() || onlineResult !== null;
function loadAI() {
  game.reset();
  try { for (const m of savedMoves) game.move(m); } catch { game.reset(); }
}
loadAI();
function save() {
  if (mode === 'ai') savedMoves = moveList();
  try { localStorage.setItem('shaxmat3d', JSON.stringify({ settings, moves: savedMoves })); } catch {}
}

/* ---------- Sahna ---------- */
const host = $('scene');
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.95;
host.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;
scene.fog = new THREE.Fog(0x000000, 30, 60);
const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;
controls.maxPolarAngle = 1.35;
controls.minDistance = 7;
controls.maxDistance = 34;

const sun = new THREE.DirectionalLight(0xfff0dc, 1.9);
sun.position.set(6, 12, 5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 2, far: 30 });
sun.shadow.bias = -0.0004;
sun.shadow.radius = 4;
scene.add(sun, new THREE.HemisphereLight(0xffffff, 0x4a3628, 0.35));

/* ---------- Doska ---------- */
const boardGroup = new THREE.Group(), pieceGroup = new THREE.Group(), markGroup = new THREE.Group();
scene.add(boardGroup, pieceGroup, markGroup);
const sqPos = sq => new THREE.Vector3(sq.charCodeAt(0) - 97 - 3.5, 0, 3.5 - (+sq[1] - 1));

function labelMesh(ch, color, x, z, flip) {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = color; g.font = '600 42px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(ch, 32, 34);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(.42, .42), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .5, depthWrite: false }));
  m.rotation.set(-Math.PI / 2, 0, flip ? Math.PI : 0);
  m.position.set(x, .012, z);
  return m;
}

function disposeGroup(g) {
  g.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.dispose(); } });
  g.clear();
}

function buildBoard() {
  disposeGroup(boardGroup);
  const th = BOARDS[settings.board];
  const std = (map, roughness = .32) => new THREE.MeshPhysicalMaterial({ map, roughness, clearcoat: .45, clearcoatRoughness: .25 });
  const light = th.light(), dark = th.dark();
  for (let f = 0; f < 8; f++) for (let r = 0; r < 8; r++) {
    const map = ((f + r) % 2 ? light : dark).clone();
    map.repeat.set(.5, .5); map.offset.set((f % 2) * .5 + r * .061, (r % 2) * .5 + f * .037);
    const tile = new THREE.Mesh(new THREE.BoxGeometry(.995, .12, .995), std(map));
    tile.position.set(f - 3.5, -.06, 3.5 - r);
    tile.receiveShadow = true;
    boardGroup.add(tile);
  }
  const frameTex = th.frame();
  for (let side = 0; side < 4; side++) {
    const bar = new THREE.Mesh(new RoundedBoxGeometry(9.5, .42, .75, 3, .07), std(frameTex.clone(), .4));
    const a = side * Math.PI / 2;
    bar.position.set(Math.sin(a) * 4.375, -.211 + (side % 2) * .001, Math.cos(a) * 4.375);
    bar.rotation.y = a;
    bar.material.map.center.set(.5, .5); bar.material.map.rotation = Math.PI / 2;
    bar.castShadow = bar.receiveShadow = true;
    boardGroup.add(bar);
  }
  const under = new THREE.Mesh(new THREE.BoxGeometry(8.1, .26, 8.1), new THREE.MeshStandardMaterial({ color: 0x1a100a }));
  under.position.y = -.27;
  boardGroup.add(under);
  const flip = my() === 'b';
  for (let i = 0; i < 8; i++) {
    const file = 'ABCDEFGH'[i];
    boardGroup.add(labelMesh(file, th.text, i - 3.5, 4.38, flip), labelMesh(file, th.text, i - 3.5, -4.38, flip),
      labelMesh(String(i + 1), th.text, -4.38, 3.5 - i, flip), labelMesh(String(i + 1), th.text, 4.38, 3.5 - i, flip));
  }
  const tableTex = th.table();
  tableTex.repeat.set(5, 5);
  const tableMesh = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshStandardMaterial({ map: tableTex, roughness: .7 }));
  tableMesh.rotation.x = -Math.PI / 2;
  tableMesh.position.y = -.43;
  tableMesh.receiveShadow = true;
  boardGroup.add(tableMesh);
  scene.background = new THREE.Color(th.bg);
  scene.fog.color.set(th.bg);
}

/* ---------- Figuralar ---------- */
let mats = MATERIALS[settings.material].make();
const pieces = new Map();

function addPiece(type, color, sq) {
  const p = makePiece(type, color, settings.shape, mats);
  p.position.copy(sqPos(sq));
  p.userData = { square: sq, type, color };
  pieceGroup.add(p);
  return p;
}

/* Urilgan figuralar doska yonida turadi: oq figuralar chapda, qoralar o'ngda */
function trayPos(color, index) {
  const sign = color === 'w' ? -1 : 1;
  return new THREE.Vector3(sign * (5.3 + Math.floor(index / 8) * .7), -.43, sign * (-3.1 + (index % 8) * .7));
}
let tray = { w: 0, b: 0 };

function buildPieces() {
  animations.length = 0;
  pieceGroup.clear();
  pieces.clear();
  for (const row of game.board()) for (const c of row) if (c) pieces.set(c.square, addPiece(c.type, c.color, c.square));
  tray = { w: 0, b: 0 };
  for (const m of game.history({ verbose: true })) if (m.captured) {
    const color = m.color === 'w' ? 'b' : 'w';
    const p = makePiece(m.captured, color, settings.shape, mats);
    p.position.copy(trayPos(color, tray[color]++));
    pieceGroup.add(p);
  }
}

const animations = [];
function animate(obj, to, { lift = 0, ms = 380, done } = {}) {
  animations.push({ obj, from: obj.position.clone(), to: to.clone(), lift, ms, start: performance.now(), done });
}

function animateMove(m) {
  const mover = pieces.get(m.from);
  if (m.captured) {
    const capSq = m.flags.includes('e') ? m.to[0] + m.from[1] : m.to;
    const victim = pieces.get(capSq);
    pieces.delete(capSq);
    const color = victim.userData.color;
    animate(victim, trayPos(color, tray[color]++), { lift: 2.2, ms: 620 });
  }
  pieces.delete(m.from);
  pieces.set(m.to, mover);
  mover.userData.square = m.to;
  animate(mover, sqPos(m.to), {
    lift: m.piece === 'n' || m.flags.match(/[kq]/) ? 1.2 : .25,
    done: m.promotion ? () => {
      pieceGroup.remove(mover);
      pieces.set(m.to, addPiece(m.promotion, m.color, m.to));
    } : undefined
  });
  if (m.flags.match(/[kq]/)) {
    const rank = m.from[1], [a, b] = m.flags.includes('k') ? ['h', 'f'] : ['a', 'd'];
    const rook = pieces.get(a + rank);
    pieces.delete(a + rank); pieces.set(b + rank, rook);
    rook.userData.square = b + rank;
    animate(rook, sqPos(b + rank), { lift: .2 });
  }
}

/* ---------- Belgilar ---------- */
const flat = (geo, color, opacity, sq, y) => {
  const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, toneMapped: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.copy(sqPos(sq)).setY(y);
  markGroup.add(m);
  return m;
};
function frameGeo() {
  const s = new THREE.Shape(), h = .49, i = .42;
  s.moveTo(-h, -h); s.lineTo(h, -h); s.lineTo(h, h); s.lineTo(-h, h); s.closePath();
  const hole = new THREE.Path();
  hole.moveTo(-i, -i); hole.lineTo(-i, i); hole.lineTo(i, i); hole.lineTo(i, -i); hole.closePath();
  s.holes.push(hole);
  return new THREE.ShapeGeometry(s);
}
let selected = null, targets = [], hint = null;

function drawMarks() {
  disposeGroup(markGroup);
  const last = game.history({ verbose: true }).at(-1);
  if (last) for (const sq of [last.from, last.to]) flat(frameGeo(), 0xff6a13, .95, sq, .006);
  if (game.inCheck()) {
    const king = game.board().flat().find(c => c && c.type === 'k' && c.color === game.turn());
    flat(new THREE.PlaneGeometry(.98, .98), 0xe0201a, .62, king.square, .007);
  }
  if (hint) for (const sq of [hint.from, hint.to]) flat(frameGeo(), 0x30b8ff, 1, sq, .009);
  if (selected) {
    flat(new THREE.PlaneGeometry(.98, .98), 0xffd23f, .55, selected, .008);
    for (const m of targets) {
      if (m.captured) flat(new THREE.RingGeometry(.37, .47, 32), 0x2fd06a, .95, m.to, .012);
      else flat(new THREE.CircleGeometry(.15, 24), 0x2fd06a, .85, m.to, .012);
    }
  }
}

/* ---------- Ovoz ---------- */
let audio;
function sound(kind) {
  if (!settings.sound) return;
  try {
    audio ||= new AudioContext();
    audio.resume();
    const tone = (freq, at, dur, type = 'triangle', vol = .25) => {
      const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + at;
      o.type = type; o.frequency.setValueAtTime(freq, t);
      o.frequency.exponentialRampToValueAtTime(freq * .6, t + dur);
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
      o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur);
    };
    if (kind === 'move') tone(220, 0, .09);
    else if (kind === 'capture') { tone(160, 0, .12, 'square', .18); tone(320, .04, .09); }
    else if (kind === 'check') { tone(660, 0, .15); tone(880, .12, .2); }
    else [523, 659, 784].forEach((f, i) => tone(f, i * .14, .3));
  } catch {}
}

/* ---------- AI ---------- */
let worker, job = 0, thinking = false, hinting = false;
function newWorker() {
  worker?.terminate();
  const src = $('engine-src');
  worker = src ? new Worker(URL.createObjectURL(new Blob([src.textContent], { type: 'text/javascript' }))) : new Worker('js/engine.js');
  worker.onmessage = onEngine;
  worker.onerror = () => { thinking = hinting = false; $('status').textContent = "AI ishga tushmadi. Sahifani yangilang."; };
}
function cancelAI() {
  job++;
  if (thinking || hinting) newWorker();
  thinking = hinting = false;
}
function ask(level) {
  const h = game.history({ verbose: true });
  worker.postMessage({ id: ++job, fen: game.fen(), previous: h.map(m => m.before), level });
}
function onEngine({ data }) {
  if (data.id !== job || !data.move) return;
  if (hinting) { hinting = false; hint = data.move; drawMarks(); updateUI(); return; }
  const wait = Math.max(0, 550 - (performance.now() - askedAt));
  setTimeout(() => {
    if (data.id !== job) return;
    thinking = false;
    play(data.move);
  }, wait);
}
let askedAt = 0;
function maybeAI() {
  if (mode !== 'ai' || thinking || game.isGameOver() || game.turn() === settings.human) return;
  thinking = true; askedAt = performance.now();
  updateUI();
  ask(settings.level);
}

/* ---------- O'yin jarayoni ---------- */
function play(move) {
  const ran = mode === 'online' && clockRunning();
  if (ran) tickClock();
  const m = game.move(move);
  selected = null; targets = []; hint = null;
  animateMove(m);
  drawMarks();
  sound(game.isGameOver() ? 'end' : game.inCheck() ? 'check' : m.captured ? 'capture' : 'move');
  if (mode === 'online' && m.color === onlineColor) {
    if (ran) clocks[m.color] += tcInc * 1000;
    online.sendMoves(uciList(), hasClock ? [Math.round(clocks.w), Math.round(clocks.b)] : null);
  }
  if (mode === 'online' && game.isGameOver()) online.finish();
  save();
  updateUI();
  if (game.isGameOver()) later(showResult, 700);
  else maybeAI();
}
/* boshqa ekranga o'tilsa, kechiktirilgan oyna ochilmaydi */
let screenId = 0;
function later(fn, ms) { const s = screenId; setTimeout(() => { if (s === screenId) fn(); }, ms); }

function resultText() {
  if (onlineResult === 'resign') return ['Siz yutdingiz!', 'Raqib taslim bo\'ldi.'];
  if (onlineResult === 'left') return ['Siz yutdingiz!', 'Raqib o\'yindan chiqib ketdi.'];
  if (onlineResult === 'me') return ['Siz taslim bo\'ldingiz', 'Yangi raqib topib, yana urinib ko\'ring.'];
  if (onlineResult === 'time') return ['Siz yutdingiz!', 'Raqibning vaqti tugadi.'];
  if (onlineResult === 'time-win') return ['Siz yutdingiz!', 'Raqib vaqtida yurmadi.'];
  if (onlineResult === 'time-me') return ['Vaqtingiz tugadi', 'Raqib yutdi.'];
  if (onlineResult === 'down') return ['Aloqa uzildi', 'Onlayn o\'yin to\'xtadi.'];
  const foe = mode === 'online' ? 'Raqib' : 'AI';
  if (game.isCheckmate()) return game.turn() === my() ? [`Mat. ${foe} yutdi`, mode === 'ai' ? "Bir-ikki yurishni qaytarib, boshqacha o'ynab ko'ring." : "Yana bir o'yin qilib ko'ring."] : ["Mat. Siz yutdingiz!", mode === 'ai' ? `${settings.level}-daraja yengildi.` : 'Ajoyib o\'yin.'];
  if (game.isStalemate()) return ['Pat: durang', "Yurish uchun joy qolmadi."];
  if (game.isInsufficientMaterial()) return ['Durang', "Mat qilish uchun figura yetarli emas."];
  if (game.isThreefoldRepetition()) return ['Durang', "Bir holat uch marta takrorlandi."];
  return ['Durang', "50 yurish qoidasi."];
}
function showResult() {
  if (!over()) return;
  const [title, text] = resultText();
  $('resultTitle').textContent = title;
  $('resultText').textContent = text;
  $('again').textContent = mode === 'online' ? 'Yangi raqib qidirish' : "Yana o'ynash";
  $('promo').hidden = true; $('confirm').hidden = true;
  $('result').hidden = false;
}

function updateUI() {
  const h = game.history({ verbose: true });
  const mine = game.turn() === my();
  $('status').textContent = over() ? resultText()[0]
    : thinking ? "AI o'ylayapti…" : hinting ? 'Maslahat izlanmoqda…'
    : (game.inCheck() ? 'Shoh! ' : '') + (mine ? 'Sizning yurishingiz' : 'Raqib yurmoqda…');
  $('status').classList.toggle('busy', thinking || hinting || (mode === 'online' && !mine && !over()));
  const rows = [];
  for (let i = 0; i < h.length; i += 2) rows.push(`<li><span>${h[i].san}</span><span>${h[i + 1]?.san ?? ''}</span></li>`);
  $('moves').innerHTML = rows.join('') || '<li class="empty">Yurishlar shu yerda yoziladi</li>';
  $('moves').scrollTop = 1e6;
  for (const color of ['w', 'b']) {
    const list = h.filter(m => m.captured && m.color === color).map(m => GLYPH[m.captured]).join('');
    $(color === my() ? 'capHuman' : 'capAI').textContent = list || '—';
  }
  $('capFoe').textContent = mode === 'online' ? 'Raqib urdi' : 'AI urdi';
  $('undo').disabled = !h.some(m => m.color === settings.human);
  $('hint').disabled = thinking || hinting || game.isGameOver();
  $('resign').disabled = over();
  $('onlineInfo').textContent = `${settings.name} (${onlineColor === 'w' ? 'oq' : 'qora'}) · raqib: ${oppName}`;
  drawClocks();
}

function refresh() {
  selected = null; targets = []; hint = null;
  $('result').hidden = true; $('promo').hidden = true; $('confirm').hidden = true;
  buildPieces(); drawMarks(); updateUI(); save();
}
function newGame() { screenId++; cancelAI(); game.reset(); refresh(); maybeAI(); }
function undo() {
  cancelAI();
  if (!game.history({ verbose: true }).some(m => m.color === settings.human)) return;
  while (game.undo()?.color !== settings.human);
  refresh();
}

/* ---------- Boshqaruv ---------- */
const ray = new THREE.Raycaster(), pointer = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
let down = null;
renderer.domElement.addEventListener('pointerdown', e => { down = e.isPrimary ? [e.clientX, e.clientY] : null; });
renderer.domElement.addEventListener('pointerup', e => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8 || e.button > 0) return;
  const r = renderer.domElement.getBoundingClientRect();
  pointer.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(pointer, camera);
  let sq = null;
  const hit = ray.intersectObjects([...pieces.values()], true)[0];
  if (hit) {
    let o = hit.object;
    while (!o.userData.square) o = o.parent;
    sq = o.userData.square;
  }
  const point = ray.ray.intersectPlane(plane, new THREE.Vector3());
  let ground = null;
  if (point && Math.abs(point.x) < 4 && Math.abs(point.z) < 4) ground = 'abcdefgh'[Math.floor(point.x + 4)] + (8 - Math.floor(point.z + 4));
  /* baland figura orqadagi katakni to'sib qo'ysa, ruxsat etilgan katak ustun turadi */
  if (selected && targets.some(m => m.to === ground) && !targets.some(m => m.to === sq)) sq = ground;
  clickSquare(sq || ground);
});

function clickSquare(sq) {
  if ((mode !== 'ai' && mode !== 'online') || thinking || over() || game.turn() !== my() || !sq) return;
  const options = targets.filter(m => m.to === sq);
  if (selected && options.length) {
    if (options[0].promotion) return askPromotion(options[0]);
    return play({ from: selected, to: sq });
  }
  const p = game.get(sq);
  if (p && p.color === my() && sq !== selected) { selected = sq; targets = game.moves({ square: sq, verbose: true }); }
  else { selected = null; targets = []; }
  drawMarks();
}

function askPromotion({ from, to }) {
  $('promoChoices').replaceChildren(...Object.entries(PIECE_NAMES).map(([k, name]) => {
    const b = document.createElement('button');
    b.innerHTML = `<b>${GLYPH[k]}</b>${name}`;
    b.onclick = () => { $('promo').hidden = true; play({ from, to, promotion: k }); };
    return b;
  }));
  $('promo').hidden = false;
}

let camGoal = null;
function setCamera(instant) {
  const aspect = camera.aspect;
  const dist = (settings.top ? 16.8 : 16.4) * Math.max(1, (settings.top ? 1.02 : 1.2) / aspect) * (document.body.classList.contains('in-menu') && aspect > 1 ? 1.14 : 1);
  const s = my() === 'w' ? 1 : -1;
  const polar = settings.top ? .001 : aspect < .9 ? .62 : .78;
  camGoal = new THREE.Vector3(0, Math.cos(polar) * dist, s * Math.sin(polar) * dist);
  if (instant) { camera.position.copy(camGoal); camGoal = null; controls.update(); }
}
controls.addEventListener('start', () => { camGoal = null; });

function resize() {
  const w = host.clientWidth, h = host.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  if (document.body.classList.contains('in-menu')) {
    if (w > 760) camera.setViewOffset(w, h, -170, 0, w, h);
    else camera.setViewOffset(w, h, 0, h * .24, w, h);
  } else camera.clearViewOffset();
  camera.updateProjectionMatrix();
  setCamera(true);
}
new ResizeObserver(resize).observe(host);

/* Sozlamalar paneli */
function fill(id, entries, value) {
  $(id).replaceChildren(...entries.map(([v, label]) => new Option(label, v)));
  $(id).value = value;
}
fill('boardSel', Object.entries(BOARDS).map(([k, v]) => [k, v.name]), settings.board);
fill('shapeSel', Object.entries(SHAPES), settings.shape);
fill('matSel', Object.entries(MATERIALS).map(([k, v]) => [k, v.name]), settings.material);
fill('tcSel', TIME_CONTROLS, settings.tc);
$('boardSel').onchange = e => { settings.board = e.target.value; buildBoard(); save(); };
$('shapeSel').onchange = e => { settings.shape = e.target.value; restyle(); };
$('matSel').onchange = e => {
  settings.material = e.target.value;
  mats.forEach(m => { m.userData.flat?.dispose(); m.map?.dispose(); m.dispose(); });
  mats = MATERIALS[settings.material].make();
  restyle();
};
function restyle() { selected = null; targets = []; buildPieces(); drawMarks(); save(); }
function showLevel() {
  $('level').value = settings.level;
  $('levelOut').textContent = `${settings.level} · ${LEVEL_NAMES[settings.level - 1]}`;
}
$('level').oninput = e => { settings.level = +e.target.value; showLevel(); save(); };
function showSide() {
  for (const c of ['w', 'b']) $('side-' + c).setAttribute('aria-pressed', settings.human === c);
}
for (const c of ['w', 'b']) $('side-' + c).onclick = () => {
  if (settings.human === c) return;
  settings.human = c; showSide(); buildBoard(); setCamera(); newGame();
};
$('newGame').onclick = newGame;
$('closeResult').onclick = () => { $('result').hidden = true; };
$('promoCancel').onclick = () => { $('promo').hidden = true; };
$('undo').onclick = undo;
$('hint').onclick = () => {
  if (mode !== 'ai' || thinking || hinting || game.isGameOver()) return;
  hinting = true; updateUI(); ask(7);
};
function showView() { $('view').textContent = settings.top ? 'Ko‘rinish: tepadan' : 'Ko‘rinish: 3D'; }
$('view').onclick = () => { settings.top = !settings.top; showView(); setCamera(); save(); };
$('sound').onclick = () => { settings.sound = !settings.sound; showSound(); save(); sound('move'); };
function showSound() {
  $('sound').textContent = settings.sound ? 'Ovoz: yoniq' : 'Ovoz: o‘chiq';
  $('sound').setAttribute('aria-pressed', settings.sound);
}
$('toggle').onclick = () => {
  const open = $('panel').classList.toggle('open');
  $('toggle').setAttribute('aria-expanded', open);
  if (open) chatUnread = 0;
  showToggle();
};
let chatUnread = 0, lastChat = 0;
function showToggle() {
  $('toggle').textContent = $('panel').classList.contains('open') ? 'Yopish' : 'Batafsil' + (chatUnread ? ` (${chatUnread})` : '');
}

/* ---------- Soat ---------- */
let clocks = { w: 0, b: 0 }, tcInc = 0, hasClock = false, lastTick = 0, clockTimer = 0, oppName = 'Raqib', myPerks = [], foePerks = [];
const clockRunning = () => hasClock && mode === 'online' && onlineResult === null && !game.isGameOver() && game.history().length >= 2;
function fmtClock(ms) {
  const s = Math.max(0, ms) / 1000;
  if (s < 10) return s.toFixed(1);
  const t = Math.ceil(s);
  return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
}
function drawClocks() {
  const show = mode === 'online';
  $('clockMe').hidden = $('clockFoe').hidden = !show;
  if (!show) return;
  const foe = onlineColor === 'w' ? 'b' : 'w', running = clockRunning(), alive = onlineResult === null && !game.isGameOver();
  for (const [el, color, who] of [[$('clockMe'), onlineColor, settings.name || 'Siz'], [$('clockFoe'), foe, oppName]]) {
    const time = el.querySelector('b');
    el.querySelector('span').textContent = who;
    time.hidden = !hasClock;
    if (hasClock) time.textContent = fmtClock(clocks[color]);
    el.classList.toggle('active', (hasClock ? running : alive) && game.turn() === color);
    el.classList.toggle('low', hasClock && clocks[color] < 20000);
  }
}
function tickClock() {
  const now = performance.now();
  if (clockRunning()) clocks[game.turn()] -= now - lastTick;
  lastTick = now;
  drawClocks();
  if (!clockRunning()) return;
  const t = game.turn();
  if (t === onlineColor && clocks[t] <= 0) { clocks[t] = 0; flag('time-me'); }
  else if (t !== onlineColor && clocks[t] <= -5000) flag('time-win'); /* raqib vaqti tugab, 5 soniyadan beri jim */
}
function flag(reason) {
  onlineResult = reason; selected = null; targets = [];
  reason === 'time-me' ? online.timeout() : online.finish();
  drawMarks(); updateUI(); sound('end'); showResult();
}

/* ---------- Chat ---------- */
function addChat(who, text, mine) {
  const li = document.createElement('li'), b = document.createElement('b');
  if (mine) li.className = 'mine';
  b.textContent = who;
  li.append(b, document.createTextNode(' ' + text));
  $('chatLog').append(li);
  while ($('chatLog').children.length > 100) $('chatLog').firstChild.remove();
  $('chatLog').scrollTop = 1e6;
  if (mine) return;
  sound('move');
  if (matchMedia('(max-width: 760px)').matches && !$('panel').classList.contains('open')) { chatUnread++; showToggle(); }
}
$('chatForm').onsubmit = e => {
  e.preventDefault();
  const text = clean($('chatInput').value, 160), now = Date.now();
  if (!text || mode !== 'online' || now - lastChat < 700) return;
  lastChat = now;
  online.chat(text);
  addChat('Siz', text, true);
  $('chatInput').value = '';
};

/* ---------- Menyu va ekranlar ---------- */
const VIEWS = ['home', 'lobby', 'search', 'settings'];
function screen(next, view) {
  screenId++;
  mode = next;
  clearInterval(clockTimer);
  document.body.classList.toggle('in-menu', next === 'menu' || next === 'search');
  document.body.dataset.mode = next;
  $('menu').hidden = !(next === 'menu' || next === 'search');
  for (const v of VIEWS) $('view-' + v).hidden = v !== view;
  $('settings').hidden = view !== 'settings';
  $('menu').querySelector('.card').classList.toggle('wide', view === 'lobby');
  for (const id of ['result', 'promo', 'confirm']) $(id).hidden = true;
  controls.autoRotate = next === 'search' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  controls.autoRotateSpeed = .7;
  drawClocks();
}
function toMenu() {
  online.stop(); cancelAI();
  screen('menu', 'home'); onlineResult = null;
  loadAI(); buildBoard(); refresh(); resize();
  const unfinished = savedMoves.length > 0 && !game.isGameOver();
  $('resume').hidden = !unfinished;
  $('start').classList.toggle('primary', !unfinished);
}
function startAI(fresh) {
  screen('ai'); onlineResult = null;
  if (fresh) game.reset(); else loadAI();
  buildBoard(); refresh(); resize();
  if (game.isGameOver()) showResult(); else maybeAI();
}

/* ---------- Onlayn: ism, qidiruv, taklif ---------- */
const mkEl = (tag, text, cls) => { const e = document.createElement(tag); if (text != null) e.textContent = text; if (cls) e.className = cls; return e; };
const chipEl = id => { const e = mkEl('em', PERKS[id].label, 'chip ' + PERKS[id].group); e.title = PERKS[id].name; return e; };
const fillChips = (host, ids) => host.replaceChildren(...ids.map(chipEl));
const chipsEl = ids => { const e = mkEl('span', null, 'chips'); fillChips(e, ids); return e; };
const mkBtn = (text, fn, cls, off) => { const b = mkEl('button', text, cls); b.onclick = fn; b.disabled = !!off; return b; };
let lobbySig = '';

function renderLobby(v) {
  const sig = JSON.stringify(v);
  if (sig === lobbySig) return;
  lobbySig = sig;
  const busy = !!v.offering;
  $('searchTitle').textContent = busy ? `${clean(v.offering.name, 16)} javobini kutmoqda…` : "Raqiblar ro'yxati";
  const notes = { declined: 'Taklif rad etildi.', gone: "O'yinchi band yoki qidiruvdan chiqib ketdi.", timeout: 'Javob kelmadi.' };
  $('searchInfo').textContent = notes[v.notice] || (v.players.length || v.invites.length
    ? "Raqibni tanlang yoki sizga kelgan taklifni qabul qiling."
    : "Hozircha qidirayotgan boshqa o'yinchi yo'q. Do'stingiz ham onlayn o'yinni bossa, bu yerda ko'rinadi.");
  $('cancelOffer').hidden = !busy;
  $('invites').replaceChildren(...v.invites.map(i => {
    const li = mkEl('li', null, 'invite');
    const who = mkEl('span', null, 'pn');
    who.append(mkEl('b', clean(i.name, 16)), mkEl('small', (tcKnown(i.tc) ? tcLabel(i.tc) : tcLabel('10+0')) + ' · taklif qildi'), chipsEl(cleanPerks(i.pk)));
    li.append(who, mkBtn('Qabul', () => online.accept(i.id), 'primary'), mkBtn('Rad', () => online.decline(i.id)));
    return li;
  }));
  $('players').replaceChildren(...v.players.map(p => {
    const li = mkEl('li');
    const who = mkEl('span', null, 'pn');
    who.append(mkEl('b', clean(p.name, 16)), mkEl('small', tcKnown(p.tc) ? tcLabel(p.tc) : ''), chipsEl(cleanPerks(p.pk)));
    li.append(who, mkBtn("O'ynash", () => online.invite(p.id), '', busy));
    return li;
  }));
}

const online = createOnline({
  onLobby: renderLobby,
  onStart({ id, color, tc, oppName: name, mine, theirs }) {
    onlineColor = color; onlineResult = null; oppName = clean(name, 16) || 'Raqib';
    const t = /^(\d+)\+(\d+)$/.exec(tcKnown(tc) ? tc : '10+0');
    hasClock = !!t && tcKnown(tc);
    tcInc = t ? +t[2] : 0;
    clocks = { w: t ? +t[1] * 60000 : 0, b: t ? +t[1] * 60000 : 0 };
    myPerks = cleanPerks(mine); foePerks = cleanPerks(theirs);
    screen('online');
    try { game.load(buildStart(id, color === 'w' ? myPerks : foePerks, color === 'w' ? foePerks : myPerks)); } catch { game.reset(); }
    renderPerkInfo();
    $('chatLog').replaceChildren(); chatUnread = 0; showToggle();
    buildBoard(); refresh(); resize();
    lastTick = performance.now();
    if (hasClock) clockTimer = setInterval(tickClock, 100);
    drawClocks(); sound('check');
  },
  onMoves(list, t) {
    const have = uciList();
    if (mode !== 'online' || over() || list.length !== have.length + 1 || game.turn() === onlineColor) return;
    if (have.some((m, i) => m !== list[i])) return;
    const u = list.at(-1);
    try { play({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }); } catch { return; }
    if (hasClock && Array.isArray(t) && t.every(x => Number.isFinite(x) && x >= 0 && x < 1e8)) {
      clocks = { w: t[0], b: t[1] }; lastTick = performance.now(); drawClocks();
    }
  },
  onChat(text) { if (mode === 'online') addChat(oppName, clean(text, 160), false); },
  onEnd(reason) {
    if (mode === 'search') return searchFailed();
    if (mode !== 'online' || over()) return;
    onlineResult = reason; selected = null; targets = [];
    drawMarks(); updateUI(); sound('end'); showResult();
  }
});
function renderPerkInfo() {
  const rows = [[settings.name || 'Siz', myPerks], [oppName, foePerks]].map(([who, ids]) => {
    const row = mkEl('div', null, 'perk-row');
    row.append(mkEl('b', who + ':'), ids.length ? mkEl('span', ids.map(id => PERKS[id].name).join(', ')) : mkEl('span', 'argumentsiz', 'dim'));
    return row;
  });
  $('perkInfo').replaceChildren(...rows);
  fillChips($('clockMe').querySelector('.chips'), myPerks);
  fillChips($('clockFoe').querySelector('.chips'), foePerks);
}

/* ---------- Argument tanlash ---------- */
function renderPerkPicker() {
  const used = perkCost(settings.perks);
  $('slotInfo').textContent = `${used} / ${MAX_SLOTS} slot`;
  const hasConvert = settings.perks.some(id => PERKS[id].group === 'convert');
  $('perkPick').replaceChildren(...PERK_GROUPS.map(([group, title]) => {
    const box = mkEl('div', null, 'perk-group'), grid = mkEl('div', null, 'perk-grid');
    box.append(mkEl('span', title, 'label'), grid);
    for (const [id, p] of Object.entries(PERKS)) {
      if (p.group !== group) continue;
      const on = settings.perks.includes(id);
      const off = !on && (used + p.cost > MAX_SLOTS || (group === 'convert' && hasConvert));
      const b = mkBtn(null, () => {
        settings.perks = cleanPerks(on ? settings.perks.filter(x => x !== id) : [...settings.perks, id]);
        save(); renderPerkPicker();
      }, 'perk', off);
      b.type = 'button';
      b.setAttribute('aria-pressed', on);
      b.append(mkEl('span', p.name), mkEl('span', '●'.repeat(p.cost), 'pips'));
      grid.append(b);
    }
    return box;
  }));
}

function searchFailed() {
  online.stop();
  $('searchTitle').textContent = "Onlayn o'yin ochilmadi";
  $('searchInfo').textContent = window.claude?.use
    ? "Bu ko'rinishda ulanib bo'lmadi. claude.ai hisobingizga kiring; raqibingizga ham sahifaga ruxsat berilgan bo'lishi kerak."
    : "Onlayn o'yin server orqali ishlaydi: loyiha papkasida “npm install” va “npm start” qiling, keyin http://localhost:8080 ni oching.";
  $('cancelOffer').hidden = true;
  $('invites').replaceChildren(); $('players').replaceChildren();
  $('cancelSearch').textContent = 'Orqaga';
}
function showNameForm() {
  screen('menu', 'lobby');
  $('nameInput').value = settings.name; $('tcSel').value = settings.tc; $('nameErr').hidden = true;
  renderPerkPicker();
  $('nameInput').focus();
}
async function startSearch() {
  cancelAI(); save(); onlineResult = null; lobbySig = '';
  screen('search', 'search'); game.reset(); buildBoard(); refresh(); resize();
  $('searchTitle').textContent = "Raqiblar ro'yxati";
  $('searchInfo').textContent = 'Serverga ulanmoqda…';
  $('cancelSearch').textContent = 'Bekor qilish';
  $('cancelOffer').hidden = true;
  $('invites').replaceChildren(); $('players').replaceChildren();
  const id = screenId;
  const ok = await online.start(settings.name, settings.tc, settings.perks);
  if (!ok && id === screenId) searchFailed();
}
function submitName(e) {
  e?.preventDefault();
  const v = clean($('nameInput').value, 16);
  if (v.length < 2 || !/^[\p{L}\p{N}_. -]+$/u.test(v)) {
    $('nameErr').textContent = "Ism 2–16 belgidan iborat bo'lsin: harf, raqam, bo'sh joy, nuqta, tire yoki pastki chiziq.";
    $('nameErr').hidden = false;
    return;
  }
  settings.name = v; settings.tc = $('tcSel').value;
  startSearch();
}

$('start').onclick = () => startAI(true);
$('resume').onclick = () => startAI(false);
$('goOnline').onclick = showNameForm;
$('view-lobby').onsubmit = submitName;
$('lobbyBack').onclick = toMenu;
$('cancelSearch').onclick = toMenu;
$('cancelOffer').onclick = () => online.cancelOffer();
$('openSettings').onclick = () => { $('view-home').hidden = true; $('view-settings').hidden = false; $('settings').hidden = false; };
$('gameSettings').onclick = () => { for (const v of VIEWS) $('view-' + v).hidden = v !== 'settings'; $('menu').hidden = false; $('settings').hidden = false; };
$('closeSettings').onclick = () => {
  $('view-settings').hidden = true;
  if (mode === 'menu') $('view-home').hidden = false; else $('menu').hidden = true;
};
$('menuBtn').onclick = () => {
  if (mode === 'online' && !over()) { $('confirmTitle').textContent = "O'yindan chiqasizmi?"; $('confirm').hidden = false; }
  else toMenu();
};
$('resign').onclick = () => { $('confirmTitle').textContent = "Taslim bo'lasizmi?"; $('confirm').hidden = false; };
$('confirmNo').onclick = () => { $('confirm').hidden = true; };
$('confirmYes').onclick = () => {
  $('confirm').hidden = true;
  if (over()) return toMenu();
  const leaving = $('confirmTitle').textContent.startsWith("O'yindan");
  online.resign(); onlineResult = 'me';
  if (leaving) return toMenu();
  updateUI(); showResult();
};
$('again').onclick = () => (mode === 'online' ? startSearch() : newGame());

/* ---------- Ishga tushirish ---------- */
showLevel(); showSide(); showSound(); showView();
newWorker();
toMenu();

renderer.setAnimationLoop(now => {
  const t0 = performance.now();
  for (let i = animations.length - 1; i >= 0; i--) {
    const a = animations[i];
    const k = Math.min(1, (t0 - a.start) / a.ms), e = k * k * (3 - 2 * k);
    a.obj.position.lerpVectors(a.from, a.to, e);
    a.obj.position.y += Math.sin(Math.PI * k) * a.lift;
    if (k === 1) { animations.splice(i, 1); a.done?.(); }
  }
  if (camGoal) {
    camera.position.lerp(camGoal, .12);
    if (camera.position.distanceTo(camGoal) < .02) camGoal = null;
  }
  controls.update();
  renderer.render(scene, camera);
});
$('loading').hidden = true;
</script>
</body>
</html>
