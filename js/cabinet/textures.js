// Textures dessinées au canvas : sols, affiches anatomiques, plaque du comptoir, ombre portée.
import * as THREE from 'three';
import { solve, drawPuppet, shade } from '../puppet.js';
import { ANIMS } from '../anims.js';

export const TILE = 2; // une texture de sol couvre 2 m × 2 m

function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
function canvas(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
function tex(c, repeat = true) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
function speckle(x, n, cols, r, a, size = 512) {
  for (let i = 0; i < n; i++) { x.globalAlpha = a * (.5 + r() * .5); x.fillStyle = cols[i % cols.length]; x.fillRect(r() * size, r() * size, 1 + r() * 2, 1 + r() * 2); }
  x.globalAlpha = 1;
}

function wood() { // parquet sportif clair, lames de 12,5 cm
  const [c, x] = canvas(512), r = rnd(7), pw = 32;
  for (let row = 0; row < 16; row++) {
    let off = -r() * 300;
    while (off < 512) {
      const L = 170 + r() * 250;
      x.fillStyle = shade('#e2c49c', .92 + r() * .12); x.fillRect(off, row * pw, L, pw);
      x.strokeStyle = 'rgba(120,80,40,.09)'; x.lineWidth = 1;
      for (let g = 0; g < 4; g++) { const y0 = row * pw + 4 + r() * (pw - 8); x.beginPath(); x.moveTo(off, y0); x.bezierCurveTo(off + L * .3, y0 + r() * 4 - 2, off + L * .6, y0 + r() * 4 - 2, off + L, y0); x.stroke(); }
      x.fillStyle = 'rgba(90,60,30,.32)'; x.fillRect(off, row * pw, 1.5, pw);
      off += L;
    }
    x.fillStyle = 'rgba(90,60,30,.26)'; x.fillRect(0, row * pw, 512, 1.2);
  }
  return c;
}
function plain(base, cols, n, seed) { const [c, x] = canvas(512), r = rnd(seed); x.fillStyle = base; x.fillRect(0, 0, 512, 512); speckle(x, n, cols, r, .5); return c; }
function tile() { // carreaux de 25 cm
  const [c, x] = canvas(512), r = rnd(3);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { x.fillStyle = shade('#f4f1ec', .97 + r() * .04); x.fillRect(i * 64, j * 64, 64, 64); }
  x.fillStyle = '#d6cfc4'; for (let i = 0; i <= 8; i++) { x.fillRect(i * 64 - 1, 0, 2, 512); x.fillRect(0, i * 64 - 1, 512, 2); }
  return c;
}
function batons() { // parquet à bâtons rompus en damier
  const [c, x] = canvas(512), r = rnd(11), s = 64;
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) for (let k = 0; k < 3; k++) {
    x.fillStyle = shade('#c99a6b', .9 + r() * .16);
    if ((i + j) % 2) x.fillRect(i * s + k * s / 3, j * s, s / 3, s); else x.fillRect(i * s, j * s + k * s / 3, s, s / 3);
    x.strokeStyle = 'rgba(70,40,20,.3)'; x.lineWidth = 1;
    if ((i + j) % 2) x.strokeRect(i * s + k * s / 3, j * s, s / 3, s); else x.strokeRect(i * s, j * s + k * s / 3, s, s / 3);
  }
  return c;
}
function terrazzo() {
  const [c, x] = canvas(512), r = rnd(5), cols = ['#d9a5ad', '#994239', '#202223', '#c8b79f', '#e7c3c6', '#ffffff'];
  x.fillStyle = '#f2e9de'; x.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1100; i++) {
    const cx = r() * 512, cy = r() * 512, s = 2 + r() * 6, n = 3 + (r() * 3 | 0);
    x.fillStyle = cols[i % cols.length]; x.globalAlpha = .55 + r() * .4; x.beginPath();
    for (let k = 0; k < n; k++) { const a = k / n * Math.PI * 2 + r(); x.lineTo(cx + Math.cos(a) * s * (.6 + r() * .6), cy + Math.sin(a) * s * (.6 + r() * .6)); }
    x.fill();
  }
  x.globalAlpha = 1;
  return c;
}

export function floorTextures() {
  return {
    wood: tex(wood()), tile: tex(tile()), herring: tex(batons()), terrazzo: tex(terrazzo()),
    lino: tex(plain('#efe0d4', ['#e2cdbd', '#f8efe7', '#d9b8b5'], 2600, 9)),
    corridor: tex(plain('#e6ddd2', ['#d6cabd', '#f3ece4'], 2200, 13)),
  };
}

// Affiches façon planche d'anatomie : papier, petit personnage « écorché », titre calligraphié, annotations
const ANAT = { e: 1, skin: '#a9463a', top: '#a9463a', bot: '#983e33', lg: 'long', sl: 'long', shoe: '#efe3d6', ol: '#5a1f17' };
const ALL = ['thigh', 'shin', 'upper', 'fore', 'torso', 'hips', 'neck', 'sleeve', 'short', 'hand'];
const ARTS = {
  muscles: { title: 'La Musculature', anim: 'idle', t: .2, notes: [['upperN', 'Deltoïde'], ['torso', 'Grand pectoral'], ['foreN', 'Avant-bras'], ['thighN', 'Quadriceps'], ['shinN', 'Jambier antérieur'], ['thighF', 'Ischio-jambiers']] },
  mouvement: { title: 'Le Mouvement', anim: 'walk', t: .15, notes: [['thighN', 'Psoas'], ['shinF', 'Triceps sural'], ['upperF', 'Grand dorsal'], ['torso', 'Abdominaux'], ['footN', 'Voûte plantaire']] },
  posture: { title: 'La Posture', anim: 'squat', t: .45, notes: [['torso', 'Érecteurs du rachis'], ['thighN', 'Quadriceps'], ['thighF', 'Grand fessier'], ['shinN', 'Mollets'], ['upperN', 'Trapèzes']] },
};
const cache = {};
export function posterTexture(art) {
  if (cache[art]) return cache[art];
  const A = ARTS[art], [c, x] = canvas(512, 720), r = rnd(art.length * 31);
  x.fillStyle = '#fbfbf9'; x.fillRect(0, 0, 512, 720);
  x.fillStyle = '#1d1d1f'; x.font = '74px "Mrs Saint Delafield", cursive'; x.fillText(A.title, 28, 96);
  const an = ANIMS[A.anim], prims = solve(an.pose(A.t), ANAT, ALL), sc = 300, ox = 230, oy = 660;
  drawPuppet(x, prims, { x: ox, y: oy, scale: sc, muscles: true, ow: .01 });
  x.font = '25px "Mrs Saint Delafield", cursive'; x.strokeStyle = 'rgba(29,29,31,.5)'; x.lineWidth = 1;
  A.notes.forEach(([id, label], i) => {
    const q = prims.find(p => p.id === id); if (!q) return;
    const px = ox + (q.x + Math.cos(q.a || 0) * (q.L || 0) / 2) * sc, py = oy - (q.y + Math.sin(q.a || 0) * (q.L || 0) / 2) * sc;
    const right = i % 2 === 0, tx = right ? 400 : 40, ty = 170 + i * 82;
    x.beginPath(); x.moveTo(px, py); x.lineTo(right ? tx - 8 : tx + 92, ty - 8); x.stroke();
    x.fillStyle = '#1d1d1f'; x.fillText(label, right ? tx - 4 : tx - 30, ty - 12);
  });
  x.font = '20px "Mrs Saint Delafield", cursive'; 
  return (cache[art] = tex(c, false));
}

export function plateTexture(text) {
  const [c, x] = canvas(1024, 220);
  x.fillStyle = '#fbfbf9'; x.fillRect(0, 0, 1024, 220);
  x.fillStyle = '#1d1d1f'; x.font = '150px "Mrs Saint Delafield", cursive'; x.textAlign = 'center'; x.fillText(text, 512, 160);
  return tex(c, false);
}

export function blobTexture() {
  const [c, x] = canvas(128), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(0,0,0,.3)'); g.addColorStop(.55, 'rgba(0,0,0,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); return t;
}

// Gazon synthétique noir : brins, bandes latérales blanches, une ligne par mètre (demi-mètres en bord) et son numéro
export function turfTexture(w, l) {
  const k = 160, W = Math.round(w * k), H = Math.round(l * k), [c, x] = canvas(W, H), r = rnd(7);
  x.fillStyle = '#151615'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < W * H / 14; i++) { x.fillStyle = r() < .45 ? 'rgba(255,255,255,.045)' : 'rgba(0,0,0,.3)'; x.fillRect(r() * W, r() * H, 1, 2 + r() * 2); }
  x.fillStyle = '#ecebe6';
  const e = .07 * k, b = .028 * k;
  x.fillRect(e, 0, b, H); x.fillRect(W - e - b, 0, b, H);
  for (let i = 0; i <= l * 2 + 1e-6; i++) {
    const y = H - i * k / 2, full = i % 2 === 0, t = (full ? .03 : .022) * k;
    if (full) x.fillRect(e, y - t / 2, W - 2 * e, t);
    else { x.fillRect(e, y - t / 2, .22 * k, t); x.fillRect(W - e - .22 * k, y - t / 2, .22 * k, t); }
  }
  // numéros lisibles depuis le côté droit du tapis (celui de la caméra)
  x.font = `600 ${Math.round(.16 * k)}px Inter, "Helvetica Neue", Arial, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
  for (let m = 1; m < l; m++) { x.save(); x.translate(W - .3 * k, H - m * k - .17 * k); x.rotate(-Math.PI / 2); x.fillText(String(m), 0, 0); x.restore(); }
  return tex(c, false);
}

// Écran de télévision éteint : noir profond avec un reflet doux
export function screenTexture() {
  if (cache.screen) return cache.screen;
  const [c, x] = canvas(512, 292), g = x.createLinearGradient(0, 0, 512, 292);
  g.addColorStop(0, '#2b3038'); g.addColorStop(.5, '#121418'); g.addColorStop(1, '#08090b');
  x.fillStyle = g; x.fillRect(0, 0, 512, 292);
  x.fillStyle = 'rgba(255,255,255,.06)'; x.beginPath(); x.moveTo(0, 0); x.lineTo(250, 0); x.lineTo(90, 292); x.lineTo(0, 292); x.fill();
  return (cache.screen = tex(c, false));
}

// Verre de miroir : gris-bleu très clair avec deux reflets en biais
export function mirrorTexture() {
  if (cache.mirror) return cache.mirror;
  const [c, x] = canvas(256, 640), g = x.createLinearGradient(0, 0, 256, 640);
  g.addColorStop(0, '#f1f6f7'); g.addColorStop(1, '#cdd9dd');
  x.fillStyle = g; x.fillRect(0, 0, 256, 640);
  for (const [a, b, w, al] of [[60, 0, 70, .55], [150, 0, 26, .4]]) {
    x.fillStyle = `rgba(255,255,255,${al})`; x.beginPath();
    x.moveTo(a, b); x.lineTo(a + w, b); x.lineTo(a + w - 230, 640); x.lineTo(a - 230, 640); x.fill();
  }
  return (cache.mirror = tex(c, false));
}
