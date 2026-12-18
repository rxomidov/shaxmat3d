import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { Chess } from 'https://cdn.jsdelivr.net/npm/chess.js@1.0.0/dist/esm/chess.js';
import { MATERIALS, SHAPES, makePiece, woodTexture, marbleTexture } from './pieces.js';
import { createOnline } from './net.js';
import { PERKS, PERK_GROUPS, MAX_SLOTS, perkCost, cleanPerks, buildStart } from './perks.js';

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
