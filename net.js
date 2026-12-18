/* Figuralar, teksturalar va material to'plamlari */
import * as THREE from 'three';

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

export function woodTexture(base, grain, seed = 7, size = 512) {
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

export function marbleTexture(base, vein, seed = 11, size = 512) {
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
export const MATERIALS = {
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
export const SHAPES = { classic: 'Klassik (Staunton)', modern: 'Zamonaviy', crystal: 'Kristall (qirrali)' };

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
export function makePiece(type, color, shape, mats) {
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
