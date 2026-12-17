// Mobilier de la maquette, construit avec des volumes simples aux angles adoucis.
// Repère local : l'avant du meuble regarde +z, origine au sol (ou contre le mur pour ce qui s'accroche).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { posterTexture, plateTexture, turfTexture, screenTexture, mirrorTexture } from './textures.js';

const MAT = {};
// Maquette blanche : chaque teinte devient un blanc plus ou moins soutenu selon sa clarté
function clay(c) {
  const n = parseInt(c.slice(1), 16), y = (.2126 * (n >> 16 & 255) + .7152 * (n >> 8 & 255) + .0722 * (n & 255)) / 255;
  const v = .8 + .17 * y, h = k => Math.round(Math.min(1, v * k) * 255).toString(16).padStart(2, '0');
  return '#' + h(1) + h(.996) + h(.988);
}
export function mat(c, o = {}) {
  const k = c + JSON.stringify(o);
  const metal = o.metalness ? { metalness: .1, roughness: .45 } : {};
  return MAT[k] || (MAT[k] = new THREE.MeshStandardMaterial({ color: clay(c), roughness: .85, metalness: 0, ...o, ...metal }));
}
// Matières vraies (non blanchies) pour ce qui garde sa couleur : gazon noir, bois clair, miroirs, écran
const RAW = {};
export function raw(c, o = {}) {
  const k = c + JSON.stringify(o);
  return RAW[k] || (RAW[k] = new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o }));
}
const WOOD = '#d8b98f';
let GLASS = null;
export const C = { ink: '#202223', cream: '#f3ece1', rose: '#e0b7bb', roseD: '#c98f95', blush: '#f2ced3', muscle: '#994239',
  wood: '#d9b68c', metal: '#c3c7cc', white: '#f8f6f1', paper: '#f6f1e7', grey: '#45484d', beige: '#e7d6bd' };
const METAL = { metalness: .55, roughness: .35 };
const geoCache = {};
function rbox(w, h, d, r) {
  const k = [w, h, d, r].join(':');
  return geoCache[k] || (geoCache[k] = r ? new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2)) : new THREE.BoxGeometry(w, h, d));
}
// pavé posé (y = base)
export function box(g, w, h, d, c, x, y, z, o = {}) {
  const m = new THREE.Mesh(rbox(w, h, d, o.r || 0), c.isMaterial || Array.isArray(c) ? c : mat(c, o.m));
  m.position.set(x, y + h / 2, z); m.castShadow = o.cs !== false; m.receiveShadow = true; g.add(m); return m;
}
// cylindre vertical (y = base) ; o.axis = 'x' ou 'z' pour le coucher
export function cyl(g, r, h, c, x, y, z, o = {}) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(o.top ?? r, r, h, o.seg || 18), c.isMaterial ? c : mat(c, o.m));
  if (o.axis === 'x') { m.rotation.z = Math.PI / 2; m.position.set(x, y, z); }
  else if (o.axis === 'z') { m.rotation.x = Math.PI / 2; m.position.set(x, y, z); }
  else m.position.set(x, y + h / 2, z);
  m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
function sphere(g, r, c, x, y, z, o = {}) {
  const m = new THREE.Mesh(o.ico ? new THREE.IcosahedronGeometry(r, 1) : new THREE.SphereGeometry(r, 24, 16), c.isMaterial ? c : mat(c, o.m));
  m.position.set(x, y, z); if (o.sy) m.scale.y = o.sy; m.castShadow = true; m.receiveShadow = true; g.add(m); return m;
}
const legs4 = (g, w, d, h, c, r = .02) => { for (const sx of [-1, 1]) for (const sz of [-1, 1]) cyl(g, r, h, c, sx * w / 2, 0, sz * d / 2); };

// Contenu des casiers : (groupe, centre x de la case, plancher y)
const CLOTHES = [
  (g, x, y) => { box(g, .27, .07, .25, raw('#ebe7df'), x, y, .02); box(g, .26, .065, .24, raw('#3b3e43'), x, y + .07, .02); },
  (g, x, y) => box(g, .25, .21, .2, raw('#26282c', { roughness: .55 }), x, y, .04, { r: .05 }),
  null,
  (g, x, y) => box(g, .28, .11, .26, raw('#9a9ea3'), x, y, .02, { r: .03 }),
  (g, x, y) => { for (const s of [-1, 1]) box(g, .1, .08, .24, raw('#f4f3ef'), x + s * .065, y, .03, { r: .03 }); },
  (g, x, y) => box(g, .27, .16, .25, raw('#c8bba7'), x, y, .02, { r: .04 }),
  null,
];
const GYM = [
  (g, x, y) => { const t = raw('#f6f5f2'); for (const [dx, dy] of [[-.065, .055], [.065, .055], [0, .16]]) cyl(g, .055, .28, t, x + dx, y + dy, .02, { axis: 'z' }); },
  (g, x, y) => cyl(g, .072, .3, raw('#2a2c30'), x, y + .072, .02, { axis: 'x' }),
  (g, x, y) => { sphere(g, .1, raw('#a23b2c', { roughness: .5 }), x - .06, y + .1, .03); sphere(g, .085, raw('#d9d6d0', { roughness: .5 }), x + .085, y + .085, .02); },
  null,
  (g, x, y) => { for (let i = 0; i < 3; i++) box(g, .24, .025, .2, raw(['#a23b2c', '#3b3e43', '#c9c6bf'][i]), x, y + i * .028, .02, { r: .01 }); },
];

const B = {
  turf(g, o) { // long tapis de gazon synthétique noir, gradué tous les mètres
    const w = o.w || 1.5, l = o.l || 6, side = raw('#121312', { roughness: .95 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, .025, l), [side, side, new THREE.MeshStandardMaterial({ map: turfTexture(w, l), roughness: .95 }), side, side, side]);
    m.position.y = .0125; m.receiveShadow = true; g.add(m);
  },
  cubby(g, o) { // casier en grille, en bois, posé au sol sans pieds
    const m = o.cols || 2, n = o.rows || 2, c = .335, t = .016, T = .04, d = .39, wood = raw(WOOD, { roughness: .7 });
    const Wd = m * c + (m - 1) * t + 2 * T, H = n * c + (n - 1) * t + 2 * T;
    box(g, Wd, T, d, wood, 0, 0, 0); box(g, Wd, T, d, wood, 0, H - T, 0);
    for (const s of [-1, 1]) box(g, T, H - 2 * T, d, wood, s * (Wd - T) / 2, T, 0);
    for (let i = 1; i < m; i++) box(g, t, H - 2 * T, d - .01, wood, -Wd / 2 + T + i * c + (i - .5) * t, T, -.005, { cs: false });
    for (let j = 1; j < n; j++) box(g, Wd - 2 * T, t, d - .01, wood, 0, T + j * c + (j - 1) * t, -.005, { cs: false });
    const fill = o.fill === 'clothes' ? CLOTHES : GYM;
    for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) {
      const f = fill[(i * 5 + j * 3 + (o.seed || 0)) % fill.length];
      if (f) f(g, -Wd / 2 + T + i * (c + t) + c / 2, T + j * (c + t));
    }
  },
  tv(g, o) { // écran plat, accroché au mur (o.wall) ou posé sur son pied
    const y = o.y || 0, blk = raw('#16171a', { roughness: .45 }), z = o.wall ? .05 : 0;
    if (o.wall) box(g, .4, .3, .03, blk, 0, y + .27, .015);
    else { for (const s of [-1, 1]) box(g, .045, .025, .22, blk, s * .5, y, 0); box(g, .07, .09, .03, blk, 0, y, -.01); }
    box(g, 1.46, .85, .045, blk, 0, y + .07, z, { r: .008 });
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.42, .81), new THREE.MeshStandardMaterial({ map: screenTexture(), roughness: .16, metalness: .2 }));
    scr.position.set(0, y + .495, z + .0235); g.add(scr);
  },
  arches(g, o) { // mur aux arches moulées : niches arrondies en creux, arêtes adoucies
    const L = o.len || 4, H = o.h || 2.3, n = o.n || 4, aw = o.aw || .66, top = o.top || 2.02, base = o.base ?? .1;
    const dep = .16, rec = .07, bev = .012, r = aw / 2, pier = (L - n * aw) / (n + 1);
    const s = new THREE.Shape(); s.moveTo(-L / 2, 0); s.lineTo(L / 2, 0); s.lineTo(L / 2, H); s.lineTo(-L / 2, H); s.lineTo(-L / 2, 0);
    for (let i = 0; i < n; i++) {
      const cx = -L / 2 + pier + r + i * (aw + pier), h = new THREE.Path();
      h.moveTo(cx - r, base); h.lineTo(cx + r, base); h.lineTo(cx + r, top - r); h.absarc(cx, top - r, r, 0, Math.PI, false); h.lineTo(cx - r, base);
      s.holes.push(h);
    }
    const front = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: rec, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 2, curveSegments: 24 }), mat('#ffffff'));
    front.position.z = dep / 2 - rec - bev; front.castShadow = true; front.receiveShadow = true; g.add(front);
    const w = mat('#ffffff'), back = raw('#e9e5df', { roughness: .95 });
    box(g, L, H, dep - rec, [w, w, w, w, back, w], 0, 0, -rec / 2);
  },
  ac(g, o) { // climatisation murale
    const y = o.y || 2.2;
    box(g, .94, .3, .22, raw('#fbfbfa', { roughness: .5 }), 0, y, .11, { r: .06 });
    box(g, .8, .014, .012, raw('#c4c3bf'), 0, y + .06, .222, { cs: false });
  },
  mirrorDoor(g, o) { // grand miroir en forme de porte, cadre noir fin (verre des deux côtés)
    const w = o.w || .8, h = o.h || 1.9, fr = raw('#1d1d1f', { roughness: .4 });
    const glass = GLASS || (GLASS = new THREE.MeshStandardMaterial({ map: mirrorTexture(), roughness: .12, metalness: .15 }));
    box(g, w - .03, h - .03, .012, glass, 0, .065, .02, { cs: false });
    for (const s of [-1, 1]) box(g, .022, h, .032, fr, s * (w - .022) / 2, .05, .016);
    for (const yy of [.05, .05 + h - .022]) box(g, w, .022, .032, fr, 0, yy, .016);
  },
  cabinet(g, o) { const w = o.w || 1, h = o.h || .78, d = .44;
    box(g, w, h, d, '#ffffff', 0, .02, 0, { r: .015 }); box(g, .006, h - .08, .004, '#c9c8c4', 0, .06, d / 2 + .002, { cs: false });
  },
  coffeeTable(g) {
    cyl(g, .36, .035, '#ffffff', 0, .4, 0, { seg: 40 });
    for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5; cyl(g, .016, .4, raw('#1d1d1f', { roughness: .5 }), Math.cos(a) * .24, 0, Math.sin(a) * .24); }
    box(g, .22, .012, .3, raw('#f3f1ec'), -.08, .435, .02, { cs: false });
    box(g, .2, .012, .28, raw('#a23b2c', { roughness: .7 }), .1, .447, -.04, { cs: false }).rotation.y = .4;
  },
  espalier(g, o) { const L = o.len || 2;
    for (const s of [-1, 1]) box(g, .07, 2.3, .09, C.wood, s * L / 2, 0, .06, { r: .015 });
    for (let i = 0; i < 12; i++) cyl(g, .019, L, C.wood, 0, .2 + i * .18, .06, { axis: 'x', seg: 10 });
  },
  mirror(g, o) { const L = o.len || 2.4;
    box(g, L + .08, 1.92, .03, C.ink, 0, .22, .015);
    box(g, L, 1.84, .02, mat('#dfe7e8', { metalness: 1, roughness: .06 }), 0, .26, .035, { cs: false });
    for (let i = 1; i < 6; i++) box(g, .006, 1.84, .004, '#9fb0b3', -L / 2 + i * L / 6, .26, .047, { cs: false });
  },
  poster(g, o) {
    box(g, .7, .96, .03, C.ink, 0, .82, .015);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.62, .872), new THREE.MeshStandardMaterial({ map: posterTexture(o.art), roughness: .9 }));
    m.position.set(0, 1.3, .032); g.add(m);
  },
  window(g) {
    box(g, 1.25, 1.36, .06, C.ink, 0, .9, .03);
    box(g, 1.13, 1.24, .02, mat('#eaf2f4', { emissive: '#d7e9ef', emissiveIntensity: .55, roughness: .2 }), 0, .96, .065, { cs: false });
    box(g, .03, 1.24, .03, C.ink, 0, .96, .07); box(g, 1.13, .03, .03, C.ink, 0, 1.55, .07);
    box(g, 1.36, .04, .16, C.cream, 0, .86, .08);
  },
  parallel(g, o) { const L = o.len || 2.8;
    box(g, .98, .04, L + .25, '#d9c2b4', 0, 0, 0, { r: .015 });
    for (const sx of [-.36, .36]) { for (const sz of [-1, 1]) cyl(g, .028, .95, C.metal, sx, .04, sz * (L / 2 - .05), { m: METAL }); cyl(g, .025, L, C.metal, sx, .97, 0, { axis: 'z', m: METAL }); }
  },
  treadmill(g) {
    box(g, .86, .2, 1.8, C.ink, 0, 0, 0, { r: .05 }); box(g, .54, .012, 1.5, C.grey, 0, .2, -.05, { cs: false });
    for (const s of [-1, 1]) { cyl(g, .03, 1.12, C.ink, s * .37, .15, .78); cyl(g, .022, .7, C.metal, s * .38, 1.0, .45, { axis: 'z', m: METAL }); }
    const k = box(g, .76, .3, .1, C.ink, 0, 1.08, .8, { r: .03 }); k.rotation.x = -.5;
    box(g, .4, .14, .01, mat('#bfe0e8', { emissive: '#bfe0e8', emissiveIntensity: .4 }), 0, 1.15, .74, { cs: false }).rotation.x = -.5;
  },
  mat(g, o) { box(g, .66, .05, 1.88, o.c || C.roseD, 0, 0, 0, { r: .02 }); },
  mat2(g) { box(g, 1.3, .015, .75, '#3f4448', 0, 0, 0, { cs: false }); },
  rug(g) { box(g, 1.6, .012, 1.25, C.blush, 0, 0, 0, { r: .005, cs: false }); },
  dumbbells(g) {
    for (const s of [-1, 1]) box(g, .04, .72, .36, C.ink, s * .48, 0, 0);
    const cols = [C.muscle, C.roseD, C.ink, '#e7b94f'];
    for (const y of [.25, .55]) { box(g, .96, .03, .36, C.ink, 0, y, 0); for (let i = 0; i < 4; i++) cyl(g, .045, .22, cols[i], -.33 + i * .22, y + .075, 0, { axis: 'z', seg: 12 }); }
  },
  balls(g) { sphere(g, .3, '#d98c95', 0, .3, 0); sphere(g, .27, C.muscle, .56, .27, .12); sphere(g, .24, '#3f4448', -.52, .24, .14); },
  plant(g, o) { const s = o.s || 1, greens = ['#4f7a4a', '#5f8f57', '#3f6a3c', '#6c9a5e'];
    cyl(g, .19 * s, .4 * s, C.paper, 0, 0, 0, { top: .23 * s });
    for (let i = 0; i < 7; i++) { const a = i * 2.4, r = (.08 + (i % 3) * .07) * s;
      sphere(g, (.17 + (i % 3) * .05) * s, greens[i % 4], Math.cos(a) * r, (.55 + (i % 4) * .14) * s, Math.sin(a) * r, { ico: 1, sy: .75, m: { flatShading: true } }); }
  },
  table(g) { // table de massage
    box(g, .7, .13, 1.95, C.roseD, 0, .62, 0, { r: .045 });
    box(g, .56, .006, 1.5, C.paper, 0, .75, .12, { cs: false });
    box(g, .5, .06, .28, C.paper, 0, .75, -.78, { r: .025 });
    for (const z of [-.68, .68]) box(g, .6, .54, .06, '#bfc3c8', 0, .06, z, { r: .02 });
    box(g, .08, .05, 1.42, '#bfc3c8', 0, .03, 0);
  },
  curtain(g, o) { const L = o.len || 1.1, geo = new THREE.PlaneGeometry(L, 1.12, 32, 1), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 22) * .035);
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat(C.blush, { side: THREE.DoubleSide, roughness: .95 }));
    m.position.set(0, .68, .04); m.castShadow = true; g.add(m);
    box(g, L + .1, .025, .04, C.ink, 0, 1.24, .04);
  },
  stool(g) { cyl(g, .26, .03, C.ink, 0, 0, 0); cyl(g, .03, .46, C.metal, 0, .03, 0, { m: METAL }); cyl(g, .19, .07, C.ink, 0, .48, 0); },
  stoolHigh(g) { cyl(g, .24, .03, C.ink, 0, 0, 0); cyl(g, .03, .64, C.metal, 0, .03, 0, { m: METAL }); cyl(g, .2, .012, C.metal, 0, .3, 0, { m: METAL }); cyl(g, .2, .06, C.ink, 0, .64, 0); },
  cart(g) { box(g, .46, .78, .4, C.cream, 0, .04, 0, { r: .02 }); box(g, .48, .03, .42, C.ink, 0, .82, 0);
    box(g, .34, .18, .24, C.ink, 0, .85, -.02, { r: .02 }); box(g, .2, .09, .01, mat('#bfe0e8', { emissive: '#bfe0e8', emissiveIntensity: .45 }), 0, .9, .105, { cs: false });
    for (const s of [-1, 1]) for (const t of [-1, 1]) cyl(g, .03, .04, C.ink, s * .18, 0, t * .15); },
  wc(g) { cyl(g, .19, .4, C.white, 0, 0, .12, { top: .2 }); box(g, .42, .36, .18, C.white, 0, .4, -.14, { r: .03 }); box(g, .4, .03, .44, C.white, 0, .4, .1, { r: .015 }); },
  sinkSmall(g) { cyl(g, .07, .76, C.white, 0, 0, 0); box(g, .44, .14, .32, C.white, 0, .74, 0, { r: .04 }); },
  lockers(g, o) { const L = o.len || 1.6;
    box(g, L, 1.2, .45, '#d9a5ad', 0, 0, 0); box(g, L + .02, .05, .47, C.ink, 0, 1.2, 0);
    for (let i = 1; i < 4; i++) box(g, .012, 1.1, .006, C.ink, -L / 2 + i * L / 4, .05, .228, { cs: false });
    for (let i = 0; i < 4; i++) box(g, .02, .1, .01, C.ink, -L / 2 + (i + .8) * L / 4, .6, .23, { cs: false });
  },
  desk(g) { box(g, 1.1, .04, .55, C.wood, 0, .72, 0); legs4(g, 1, .45, .72, C.ink); box(g, .46, .28, .03, C.ink, .2, .82, -.15); cyl(g, .02, .1, C.ink, .2, .76, -.16); },
  kitchen(g, o) { const L = o.len || 2.3;
    box(g, L, .88, .6, C.paper, 0, 0, 0); box(g, L + .02, .04, .62, C.ink, 0, .88, 0);
    box(g, .45, .012, .34, '#9aa0a6', -.2, .92, 0, { cs: false, m: METAL }); box(g, .28, .36, .3, C.ink, .62, .92, -.05, { r: .03 });
    box(g, .48, .28, .34, '#e8e2d8', -.75, .92, -.03, { r: .02 }); box(g, L, .7, .34, C.paper, 0, 1.5, -.12);
  },
  fridge(g) { box(g, .66, 1.86, .62, '#ebe5db', 0, 0, 0, { r: .04 }); box(g, .03, .4, .03, C.ink, .26, 1.1, .32); box(g, .03, .25, .03, C.ink, .26, .62, .32); },
  roundTable(g) { cyl(g, .3, .03, C.ink, 0, 0, 0); cyl(g, .05, .7, C.ink, 0, .03, 0); cyl(g, .56, .035, C.wood, 0, .72, 0, { seg: 32 }); cyl(g, .05, .1, C.paper, .15, .755, .1); },
  chair(g, o) { const s = o.kid ? .62 : 1, c = o.c || C.roseD;
    box(g, .46 * s, .08 * s, .46 * s, c, 0, .4 * s, 0, { r: .03 * s }); box(g, .46 * s, .48 * s, .08 * s, c, 0, .46 * s, -.2 * s, { r: .03 * s });
    legs4(g, .38 * s, .38 * s, .4 * s, C.ink, .02 * s);
    if (o.arm) for (const sx of [-1, 1]) { box(g, .05, .04, .4, C.ink, sx * .255, .66, .02); cyl(g, .015, .2, C.ink, sx * .255, .47, .17); }
  },
  counter(g, o) { const L = o.len || 2.4, H = o.h || 1.06;
    box(g, L, H, .08, '#d9a5ad', 0, 0, .36, { r: .02 }); box(g, L + .06, .04, .32, C.ink, 0, H, .3);
    box(g, L, .04, .58, C.beige, 0, .73, .03); for (const s of [-1, 1]) box(g, .06, H, .74, '#d9a5ad', s * L / 2, 0, .03);
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.36, .29), new THREE.MeshBasicMaterial({ map: plateTexture('Corps & Mouvement') }));
    pl.position.set(0, H * .585, .405); g.add(pl);
    box(g, .5, .3, .03, C.ink, .3, .85, -.05); cyl(g, .025, .1, C.ink, .3, .77, -.07); box(g, .42, .02, .14, C.ink, .3, .77, .14, { cs: false });
    box(g, .16, .05, .2, C.muscle, -.35, .77, .1, { r: .015 });
    const vx = -L / 2 + .25;
    cyl(g, .06, .16, C.paper, vx, H + .04, .3); for (let i = 0; i < 4; i++) sphere(g, .05, i % 2 ? C.roseD : C.muscle, vx + Math.cos(i * 1.6) * .05, H + .26 + (i % 2) * .05, .3 + Math.sin(i * 1.6) * .05);
  },
  coat(g) { cyl(g, .22, .03, C.ink, 0, 0, 0); cyl(g, .022, 1.75, C.ink, 0, .03, 0);
    box(g, .3, .7, .14, C.muscle, .1, .95, .05, { r: .06 }); box(g, .28, .6, .12, '#e7b94f', -.09, 1.02, -.05, { r: .06 }); },
  lowTable(g) { box(g, .55, .04, 1.1, C.wood, 0, .38, 0, { r: .015 }); legs4(g, .45, .95, .38, C.ink, .018);
    box(g, .22, .012, .3, C.muscle, -.05, .42, -.2, { cs: false }); box(g, .21, .012, .29, C.paper, .06, .425, .15, { cs: false }); },
  kidTable(g) { box(g, .62, .03, .62, '#f2a541', 0, .42, 0, { r: .015 }); legs4(g, .52, .52, .42, C.paper, .02);
    const cols = [C.muscle, '#3d5a80', '#e7b94f', C.roseD];
    for (let i = 0; i < 5; i++) box(g, .08, .08, .08, cols[i % 4], -.15 + (i % 3) * .12, .45 + (i > 2 ? .08 : 0), -.05 + (i % 2) * .1, { r: .01 }); },
  basket(g) { cyl(g, .19, .44, '#c8a87c', 0, 0, 0, { top: .22 }); box(g, .32, .1, .26, C.blush, 0, .4, 0, { r: .04 }); },
  sink(g) { box(g, .8, .8, .45, C.paper, 0, 0, .05); box(g, .82, .04, .47, C.ink, 0, .8, .05);
    box(g, .5, .07, .33, C.white, 0, .84, .08, { r: .03 }); cyl(g, .018, .2, C.metal, 0, .84, -.12, { m: METAL }); box(g, .07, .14, .07, C.roseD, .3, .84, -.1); },
  mirrorSmall(g) { box(g, .74, .84, .02, C.ink, 0, 1.16, .01); box(g, .66, .76, .02, mat('#dfe7e8', { metalness: 1, roughness: .06 }), 0, 1.2, .025, { cs: false }); },
};

export function buildFurniture(parent, list) {
  for (const [type, x, z, rot, o] of list) {
    const f = B[type]; if (!f) continue;
    const g = new THREE.Group(); g.position.set(x, o?.lift || 0, z); g.rotation.y = rot * Math.PI / 180;
    f(g, o || {}); parent.add(g);
  }
}
