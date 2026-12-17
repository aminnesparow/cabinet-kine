// Personnages de la maquette, en volume. Chaque personne est un petit mannequin articulé (buste tourné,
// membres en fuseaux, articulations, tête, cheveux, chaussures) posé à partir de la pose de profil d'anims.js :
// x vers l'avant, y vers le haut, z sur le côté (N à droite, F à gauche). Les pièces de même forme sont
// dessinées ensemble (instances) ; chacun garde sa peau, sa coupe et sa tenue (people.js).
// Les agrès des exercices (vélo, presse, machine à quadriceps, plateau…) passent aussi en volume.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { ik, rot, L, shade } from '../puppet.js';
import { ANIMS } from '../anims.js';
import { PEOPLE } from './people.js';
import { blobTexture } from './textures.js';

const PI = Math.PI, SIDES = ['N', 'F'];
const Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
const QX = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), PI / 2), QI = new THREE.Quaternion();
const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const qz = (q, a) => q.setFromAxisAngle(Z, a);
const M4 = (x, y, z, tilt, sx, sy, sz) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), qz(new THREE.Quaternion(), tilt), new THREE.Vector3(sx, sy, sz));

// ---------- Formes partagées ----------
// Buste et bassin : profils tournés (rayon, hauteur au-dessus de la hanche), section ovale ; buste féminin un peu galbé
function lathe(pts, bust = 0) {
  const g = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 24), p = g.attributes.position;
  if (bust) for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), r = Math.hypot(x, p.getZ(i));
    if (x > 0 && r) p.setX(i, x + bust * (x / r) ** 2 * Math.exp(-(((p.getY(i) - .3) / .05) ** 2)));
  }
  return g.scale(.68, 1, 1);
}
const TORSO_M = [[0, .005], [.15, .01], [.158, .03], [.152, .1], [.153, .18], [.165, .26], [.172, .33], [.175, .38], [.165, .42], [.135, .447], [.085, .462], [.04, .468], [0, .47]];
const TORSO_F = [[0, .005], [.165, .01], [.172, .035], [.155, .09], [.13, .16], [.137, .23], [.148, .3], [.152, .36], [.154, .39], [.146, .42], [.118, .446], [.075, .46], [.035, .466], [0, .468]];
const PELVIS = [[0, -.118], [.075, -.112], [.125, -.088], [.15, -.052], [.156, -.012], [.152, .028], [.142, .06], [.12, .085], [0, .095]];
const cut = (ps, pl, ts, tl) => new THREE.SphereGeometry(1, 22, 10, ps, pl, ts, tl);
const GEO = {
  limb: new THREE.CylinderGeometry(.8, 1, 1, 14, 1, true).translate(0, .5, 0),
  cover: new THREE.CylinderGeometry(.9, 1, 1, 14, 1).translate(0, .5, 0),
  ball: new THREE.SphereGeometry(1, 18, 12),
  dot: new THREE.SphereGeometry(1, 12, 8),        // petites pièces : articulations, mains, yeux, nez, oreilles
  torsoM: lathe(TORSO_M), torsoF: lathe(TORSO_F, .026),
  pelvisM: lathe(PELVIS), pelvisF: lathe(PELVIS.map(([r, y]) => [r * 1.08, y])),
  shoe: new RoundedBoxGeometry(.26, .085, .1, 2, .035),
  cap: cut(0, PI * 2, 0, PI * .49),                       // calotte de cheveux (inclinée vers l'arrière)
  sides: cut(PI + .95, PI * 2 - 1.9, PI * .3, PI * .45),  // côtés et nuque, visage dégagé
  fringe: cut(-PI / 2 - .55, PI + 1.1, PI * .42, PI * .22), // couronne d'un crâne dégarni
  beard: cut(PI - 1.4, 2.8, PI * .56, PI * .36),
  pbox: new RoundedBoxGeometry(1, 1, 1, 2, .1),
  pcyl: new THREE.CylinderGeometry(1, 1, 1, 18).translate(0, .5, 0),
};
GEO.pball = GEO.ball;
const MATS = {
  body: new THREE.MeshStandardMaterial({ roughness: .62 }),
  hair: new THREE.MeshStandardMaterial({ roughness: .8, side: THREE.DoubleSide }),
  prop: new THREE.MeshStandardMaterial({ roughness: .42, metalness: .2 }),
};
const MAT_OF = { cap: 'hair', sides: 'hair', fringe: 'hair', beard: 'hair', pbox: 'prop', pcyl: 'prop', pball: 'prop' };

// Tête (demi-axes : profondeur, hauteur, largeur), visage et coupes, dans le repère de la tête
const HEAD = [.1, .118, .083];
const FACE = [['ball', M4(0, 0, 0, 0, ...HEAD)], ['dot', M4(.094, -.022, 0, .3, .022, .03, .018)],
  ['dot', M4(-.008, -.008, .081, 0, .018, .028, .012)], ['dot', M4(-.008, -.008, -.081, 0, .018, .028, .012)]];
// yeux sombres et sourcils (couleur des cheveux)
const EYES = [M4(.088, .016, .031, 0, .01, .013, .01), M4(.088, .016, -.031, 0, .01, .013, .01)];
const BROWS = [M4(.091, .041, .032, -.15, .007, .005, .02), M4(.091, .041, -.032, -.15, .007, .005, .02)];
const CAP = M4(-.006, .006, 0, .48, .114, .13, .099), SIDE = M4(-.008, -.01, 0, .12, .116, .128, .103);
const HAIR = {
  short: [['cap', CAP]],
  buzz: [['cap', M4(-.004, .003, 0, .5, .106, .124, .09)]],
  curly: [['cap', M4(-.016, .02, 0, .5, .136, .148, .122)]],
  ponytail: [['cap', CAP], ['ball', M4(-.135, -.045, 0, -.29, .034, .1, .034)]],
  bun: [['cap', CAP], ['ball', M4(-.075, .095, 0, 0, .05, .045, .05)]],
  long: [['cap', CAP], ['sides', SIDE], ['ball', M4(-.075, -.13, 0, .12, .055, .16, .098)]],
  bob: [['cap', CAP], ['sides', SIDE]],
  fringe: [['fringe', M4(-.004, -.006, 0, .2, .108, .124, .094)]],
};
const BEARD = M4(.004, -.004, 0, 0, .108, .124, .092);

// Agrès en volume : k = forme (box, cyl, disc = cylindre couché sur le côté, xbar = barre transversale,
// plate = plateau rond, ball), d = largeur sur le côté, z = décalage latéral (liste = une pièce par côté)
const PROPS = {
  pb: { k: 'box', d: .12 }, pbF1: { k: 'box', d: .56 }, pbF2: { k: 'box', d: .56 }, pseat: { k: 'cyl' }, seat: { k: 'box', d: .17 },
  pfront: { k: 'cyl' }, hbar: { k: 'xbar', d: .5 }, fly: { k: 'disc', d: .06 }, crank: { k: 'disc', d: .22 },
  crN: { k: 'cyl', z: .115 }, crF: { k: 'cyl', z: -.115 },
  lpBase: { k: 'box', d: .62 }, lpRail: { k: 'box', d: .14 }, lpPost: { k: 'box', d: .5 }, lpPlate: { k: 'box', d: .6 },
  lpStack: { k: 'box', d: .34 }, lpCap: { k: 'box', d: .4 }, lpCarr: { k: 'cyl' }, lpSeat: { k: 'box', d: .5 },
  lpBack: { k: 'box', d: .5 }, lpGrip: { k: 'cyl', z: [.27, -.27] },
  leBase: { k: 'box', d: .55 }, lePost: { k: 'cyl' }, leSeat: { k: 'box', d: .48 }, leBack: { k: 'box', d: .48 },
  leStack: { k: 'box', d: .3 }, leCap: { k: 'box', d: .36 }, leGrip: { k: 'cyl', z: [.27, -.27] },
  leArm: { k: 'cyl', z: .22 }, lePivot: { k: 'disc', d: .5 }, lePad: { k: 'disc', d: .4 },
  board: { k: 'plate' }, dome: { k: 'ball' }, ball: { k: 'ball' }, towel: { k: 'box', d: .52 }, step: { k: 'box', d: .45 },
  cane: { k: 'cyl', z: .2 }, caneH: { k: 'cyl', z: .2 },
  wTop: { k: 'cyl', z: [.24, -.24] }, wL1: { k: 'cyl', z: [.24, -.24] }, wL2: { k: 'cyl', z: [.24, -.24] },
  wW: { k: 'disc', d: .03, z: [.24, -.24] }, wGrip: { k: 'box', d: .05, z: [.24, -.24] },
};

const RED = new THREE.Color('#b8473a'), PALE = new THREE.Color('#ecebe7');
const dirOf = deg => { const r = deg * PI / 180; return new THREE.Vector3(Math.sin(r), 0, Math.cos(r)); };
const JOINTS = ['P', 'nb', 'nt', 'hc', ...SIDES.flatMap(s => ['hip', 'knee', 'ank', 'sh', 'el', 'wr'].map(j => j + s))];

// Gabarit d'une personne (rayons des membres, écart des hanches et des épaules)
function dims(pp) {
  const f = pp.sex === 'f', b = pp.b || 1, k = (f ? .92 : 1) * b;
  return { f, b, bd: pp.bd || 1, hip: (f ? .088 : .09) * b, sh: (f ? .168 : .19) * b, head: f ? .95 : 1,
    thigh: .078 * k, shin: .056 * k, upper: .052 * k, fore: .043 * k, neck: (f ? .042 : .05) * b, hand: f ? .055 : .06, shoe: f ? .92 : 1 };
}

const mA = new THREE.Matrix4(), mL = new THREE.Matrix4(), mH = new THREE.Matrix4(), mB = new THREE.Matrix4();
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion();
const va = new THREE.Vector3(), vs = new THREE.Vector3(), vd = new THREE.Vector3();

class Actor {
  constructor({ anims, who, x, z, face = 90, y = 0, v, s = 1, lie }) {
    this.anims = anims; this.anim = ANIMS[anims[0]]; this.v = v; this.s = s;
    this.pp = PEOPLE[who] || PEOPLE.p1; this.dims = dims(this.pp);
    this.mus = this.anim.mus?.parts || [];
    this.pos = new THREE.Vector3(x, y, z); this.lie = lie !== undefined;
    this.face = dirOf(this.lie ? lie : face);
    this.offset = (x * 7.3 + z * 3.1) % 5; this.phase = 0; this.pop = 1; this.popK = 1; this.k = s * (this.pp.h || 1);
    this.group = new THREE.Group(); this.group.position.copy(this.pos);   // repère des étiquettes « muscles »
    this.J = Object.fromEntries(JOINTS.map(n => [n, new THREE.Vector3()]));
    this.pm = new Map(); this.parts = [];
    this.body(); this.gear();
  }

  // Pièces du corps selon la tenue
  body() {
    const o = this.pp, D = this.dims, skin = o.skin, top = o.tt === 'bare' ? skin : o.top, bot = o.bot;
    const knee = o.bt === 'long' || o.bt === 'capri', shin = o.bt === 'long';
    const arm = o.tt === 'long' ? top : skin, shoulder = o.tt === 'tank' || o.tt === 'bare' ? skin : top;
    const add = (g, kind, col, tag, x) => this.parts.push({ g, kind, col: new THREE.Color(col), tag, ...x });
    for (const s of SIDES) {
      add('dot', 'joint', bot, 'thigh' + s, { c: 'hip' + s, r: D.thigh });
      add('limb', 'seg', knee ? bot : skin, 'thigh' + s, { a: 'hip' + s, b: 'knee' + s, r: D.thigh });
      add('dot', 'joint', knee ? bot : skin, 'thigh' + s, { c: 'knee' + s, r: D.thigh * .8 });
      add('limb', 'seg', shin ? bot : skin, 'shin' + s, { a: 'knee' + s, b: 'ank' + s, r: D.shin });
      add('dot', 'joint', shin ? bot : o.sock || skin, 'shin' + s, { c: 'ank' + s, r: D.shin * .82 });
      if (o.bt === 'shorts') add('cover', 'seg', bot, 'thigh' + s, { a: 'hip' + s, b: 'knee' + s, r: D.thigh * 1.14, from: -.03, len: .26, cover: 1 });
      if (o.bt === 'capri') add('cover', 'seg', bot, 'shin' + s, { a: 'knee' + s, b: 'ank' + s, r: D.shin * 1.08, from: -.02, len: .25, cover: 1 });
      add('shoe', 'shoe', o.shoe, 'foot' + s, { side: s, r: D.shoe });
      add('dot', 'joint', shoulder, 'upper' + s, { c: 'sh' + s, r: D.upper * 1.1 });
      add('limb', 'seg', arm, 'upper' + s, { a: 'sh' + s, b: 'el' + s, r: D.upper });
      add('dot', 'joint', arm, 'upper' + s, { c: 'el' + s, r: D.upper * .82 });
      add('limb', 'seg', arm, 'fore' + s, { a: 'el' + s, b: 'wr' + s, r: D.fore });
      add('dot', 'hand', skin, 'hand' + s, { side: s, r: D.hand });
      if (o.tt === 'tee') add('cover', 'seg', top, 'upper' + s, { a: 'sh' + s, b: 'el' + s, r: D.upper * 1.2, from: .005, len: .15, cover: 1 });
    }
    add(D.f ? 'torsoF' : 'torsoM', 'trunk', top, 'torso', { sx: D.b * D.bd, sz: D.b });
    add(D.f ? 'pelvisF' : 'pelvisM', 'trunk', bot, 'hips', { sx: D.b * Math.sqrt(D.bd), sz: D.b });
    add('limb', 'seg', skin, 'neck', { a: 'nb', b: 'nt', r: D.neck, from: -.02, len: .13 });
    for (const [g, m] of FACE) add(g, 'head', skin, 'head', { m });
    for (const m of EYES) add('dot', 'head', '#2a211d', 'head', { m });
    for (const m of BROWS) add('dot', 'head', o.hs === 'fringe' ? o.hair : shade(o.hair, .85), 'hair', { m });
    for (const [g, m] of HAIR[o.hs] || []) add(g, 'head', o.hair, 'hair', { m });
    if (o.beard) add('beard', 'head', o.beard, 'hair', { m: BEARD });
  }

  // Agrès et objets tenus de toutes les animations jouées par ce personnage
  gear() {
    const seen = new Set();
    for (const name of this.anims) {
      const p = ANIMS[name].pose(0, this.v);
      const list = [...(p.props || []), ...(p.hold || []).map((h, i) => ({ id: 'hold' + i, t: 'r', col: h.col, hold: 1 }))];
      for (const q of list) {
        if (seen.has(q.id)) continue; seen.add(q.id);
        const sp = q.hold ? { k: 'box' } : PROPS[q.id] || { k: q.t === 'r' ? 'box' : q.t === 'o' ? 'disc' : 'cyl', d: .3 };
        const g = sp.k === 'box' ? 'pbox' : sp.k === 'ball' ? 'pball' : 'pcyl';
        for (const z of [].concat(sp.z ?? 0)) this.parts.push({ g, kind: 'prop', col: new THREE.Color(q.col), tag: 'prop', id: q.id, sp, z });
      }
    }
  }

  // Squelette en volume à partir de la pose de profil
  skel(p) {
    const J = this.J, D = this.dims, P = p.pelvis, ta = p.torso || 0;
    const up = [Math.sin(ta), Math.cos(ta)], fr = [up[1], -up[0]], down = [-up[0], -up[1]];
    const S = [P[0] + up[0] * L.spine, P[1] + up[1] * L.spine];
    this.ta = ta; J.P.set(P[0], P[1], 0);
    for (const s of SIDES) {
      const sg = s === 'N' ? 1 : -1, lg = p['leg' + s] || {};
      let d1, kn, d2;
      if (lg.a) [d1, kn, d2] = ik(P, lg.a, L.thigh, L.shin, 1);
      else { d1 = rot(down, lg.hip || 0); kn = [P[0] + d1[0] * L.thigh, P[1] + d1[1] * L.thigh]; d2 = rot(d1, -(lg.knee || 0)); }
      const an = [kn[0] + d2[0] * L.shin, kn[1] + d2[1] * L.shin];
      const fd = lg.fa !== undefined ? [Math.cos(lg.fa), Math.sin(lg.fa)] : rot(d2, PI / 2 - (lg.pf || 0));
      J['hip' + s].set(P[0], P[1], sg * D.hip); J['knee' + s].set(kn[0], kn[1], sg * D.hip); J['ank' + s].set(an[0], an[1], sg * D.hip * 1.06);
      this['fa' + s] = Math.atan2(fd[1], fd[0]);
      // épaule un peu sous le haut du buste, pour une ligne d'épaules naturelle
      const Sa = [S[0] - up[0] * .03, S[1] - up[1] * .03];
      const am = p['arm' + s] || { sh: .05, el: .15 }, tg = am.h || (am.hr && [Sa[0] + am.hr[0], Sa[1] + am.hr[1]]);
      let e1, el, e2;
      if (tg) [e1, el, e2] = ik(Sa, tg, L.upper, L.fore, -1);
      else { e1 = rot(down, am.sh || 0); el = [Sa[0] + e1[0] * L.upper, Sa[1] + e1[1] * L.upper]; e2 = rot(e1, am.el || 0); }
      const wr = [el[0] + e2[0] * L.fore, el[1] + e2[1] * L.fore];
      // mains tendues devant le buste : rapprochées ; bras le long du corps : écartés des hanches
      const k = sm(((wr[0] - Sa[0]) * fr[0] + (wr[1] - Sa[1]) * fr[1] - .08) / .22);
      J['sh' + s].set(Sa[0], Sa[1], sg * D.sh);
      J['el' + s].set(el[0], el[1], sg * (D.sh + .03 - .02 * k));
      J['wr' + s].set(wr[0], wr[1], sg * (D.sh + .035 - .075 * k));
      this['h2' + s] = [wr[0] + e2[0] * .04, wr[1] + e2[1] * .04];
    }
    const hu = rot(up, -(p.head || 0)), nb = [S[0] + up[0] * .03, S[1] + up[1] * .03];
    J.nb.set(nb[0], nb[1], 0); J.nt.set(nb[0] + hu[0] * .11, nb[1] + hu[1] * .11, 0); J.hc.set(nb[0] + hu[0] * .19, nb[1] + hu[1] * .19, 0);
    this.ha = ta + (p.head || 0);
    // agrès de la pose courante (objets tenus : à la main, rapprochés du centre s'ils se tiennent à deux mains)
    this.pm.clear();
    for (const q of p.props || []) this.pm.set(q.id, q);
    (p.hold || []).forEach((h, i) => {
      const c = this['h2' + h.side];
      this.pm.set('hold' + i, { t: 'r', x: c[0] + (h.dx || 0), y: c[1] + (h.dy || 0), a: h.a || 0, w: h.w, h: h.h, hz: J['wr' + h.side].z * (h.h > .12 ? .4 : .9) });
    });
  }

  step(time) { const a = this.anim; this.skel(a.pose(((time + this.offset) / a.dur) % 1, this.v)); }

  // Matrices de toutes les pièces (repère de la maquette)
  write(B, muscles) {
    const J = this.J;
    mB.compose(this.pos, qa.setFromAxisAngle(Y, Math.atan2(-this.face.z, this.face.x)), vs.setScalar(this.k * this.popK));
    mH.compose(J.hc, qz(qb, -this.ha), vs.setScalar(this.dims.head));
    for (const pt of this.parts) {
      if (pt.cover && muscles) { B[pt.g].setMatrixAt(pt.i, ZERO); continue; }
      switch (pt.kind) {
        case 'seg': {
          const A = J[pt.a]; vd.subVectors(J[pt.b], A); let l = vd.length(); vd.divideScalar(l || 1);
          va.copy(A); if (pt.from) va.addScaledVector(vd, pt.from); if (pt.len) l = pt.len;
          mL.compose(va, qb.setFromUnitVectors(Y, vd), vs.set(pt.r, l, pt.r)); break;
        }
        case 'joint': mL.compose(J[pt.c], QI, vs.setScalar(pt.r)); break;
        case 'trunk': mL.compose(J.P, qz(qb, -this.ta), vs.set(pt.sx, 1, pt.sz)); break;
        case 'head': mL.multiplyMatrices(mH, pt.m); break;
        case 'hand': {
          const W = J['wr' + pt.side]; vd.subVectors(W, J['el' + pt.side]).normalize(); va.copy(W).addScaledVector(vd, .035);
          mL.compose(va, qb.setFromUnitVectors(Y, vd), vs.set(pt.r * .68, pt.r, pt.r * .48)); break;
        }
        case 'shoe': {
          const a = this['fa' + pt.side], A = J['ank' + pt.side], c = Math.cos(a), s = Math.sin(a);
          va.set(A.x + c * .08 + s * .0325, A.y + s * .08 - c * .0325, A.z); mL.compose(va, qz(qb, a), vs.setScalar(pt.r)); break;
        }
        case 'prop': this.prop(pt); break;
      }
      B[pt.g].setMatrixAt(pt.i, mA.multiplyMatrices(mB, mL));
    }
  }

  prop(pt) {
    const q = this.pm.get(pt.id); if (!q) { mL.copy(ZERO); return; }
    const sp = pt.sp, z = q.hz ?? pt.z, a = q.a || 0;
    const d = sp.d ?? (q.hz !== undefined ? (q.h > .2 ? .19 : q.h > .12 ? .075 : q.w) : .3);
    switch (sp.k) {
      case 'box':
        if (q.t === 'c') { const c = Math.cos(a), s = Math.sin(a); va.set(q.x + c * q.L / 2, q.y + s * q.L / 2, z); vs.set(q.L + 2 * q.r0, 2 * q.r0, d); }
        else if (q.t === 'o') { va.set(q.x, q.y, z); vs.set(2 * q.r0, 2 * q.r0, d); }
        else { va.set(q.x, q.y, z); vs.set(q.w, q.h, d); }
        mL.compose(va, qz(qb, a), vs); break;
      case 'cyl': mL.compose(va.set(q.x, q.y, z), qz(qb, a - PI / 2), vs.set(q.r0, q.L, q.r0)); break;
      case 'xbar': mL.compose(va.set(q.x + Math.cos(a) * q.L / 2, q.y + Math.sin(a) * q.L / 2, z - d / 2), QX, vs.set(q.r0, d, q.r0)); break;
      case 'disc': mL.compose(va.set(q.x, q.y, z - d / 2), QX, vs.set(q.r0, d, q.r0)); break;
      case 'plate': mL.compose(va.set(q.x + Math.sin(a) * q.h / 2, q.y - Math.cos(a) * q.h / 2, z), qz(qb, a), vs.set(q.w / 2, q.h, q.w / 2)); break;
      case 'ball': mL.compose(va.set(q.x, q.y, z), QI, vs.setScalar(q.r0)); break;
    }
  }
}

// Personnage qui circule selon une liste d'étapes en boucle
class Walker extends Actor {
  constructor(def) {
    const extra = [...new Set(def.steps.filter(s => s.anim).map(s => s.anim))];
    super({ anims: [def.anim, ...extra], who: def.o, x: 0, z: 0 });
    this.def = def; this.i = 0; this.t = 0; this.cur = null;
    const a = ANIMS[def.anim]; this.cycle = a.walk ? a.speed * a.dur : 1;
    this.enter();
  }
  enter() {
    const st = this.def.steps[this.i]; this.t = 0;
    if (st.tp) { this.pos.set(st.tp[0], 0, st.tp[1]); this.next(); }
  }
  next() { this.i = (this.i + 1) % this.def.steps.length; this.enter(); }
  update(dt) {
    const st = this.def.steps[this.i];
    this.cur = null;
    if (st.pop !== undefined) {
      this.t += dt; this.pop = st.pop ? Math.min(1, this.t / .35) : Math.max(0, 1 - this.t / .35);
      if (this.t >= .35) this.next();
    } else if (st.to) {
      const dx = st.to[0] - this.pos.x, dz = st.to[1] - this.pos.z, d = Math.hypot(dx, dz), stepLen = this.def.v * dt;
      if (d < 1e-3) { this.next(); return; }
      this.face.set(dx / d, 0, dz / d);
      const k = Math.min(1, stepLen / d); this.pos.x += dx * k; this.pos.z += dz * k;
      this.phase += Math.min(stepLen, d) / this.cycle;
      if (stepLen >= d) this.next();
    } else if (st.wait) {
      this.t += dt; this.cur = st.anim || null;
      if (st.face !== undefined) this.face.copy(dirOf(st.face));
      if (this.t >= st.wait) this.next();
    }
  }
  step(time) {
    if (this.cur) { const a = ANIMS[this.cur]; this.skel(a.pose((time / a.dur) % 1, this.v)); }
    else this.skel(this.anim.pose(this.phase % 1, this.v));
    this.popK = this.pop < 1 ? Math.sin(this.pop * PI / 2) : 1;
    this.group.position.copy(this.pos);
  }
}

export function createActors(root, layout) {
  const list = [];
  for (const [anim, who, x, z, face, opt = {}] of layout.ACTORS)
    list.push(new Actor({ anims: [anim], who, x, z, face, y: opt.y || 0, v: opt.v, s: opt.s || 1, lie: opt.lie }));
  for (const def of layout.WALKERS) list.push(new Walker(def));

  // Une série d'instances par forme
  const count = {};
  for (const a of list) { root.add(a.group); for (const pt of a.parts) pt.i = (count[pt.g] = (count[pt.g] || 0) + 1) - 1; }
  const B = {};
  for (const [g, n] of Object.entries(count)) {
    const m = new THREE.InstancedMesh(GEO[g], MATS[MAT_OF[g] || 'body'], n);
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.castShadow = m.receiveShadow = true; m.frustumCulled = false;
    root.add(m); B[g] = m;
  }
  const paint = on => {
    for (const a of list) for (const pt of a.parts) {
      const worked = pt.tag !== 'hair' && a.mus.some(m => pt.tag.startsWith(m));
      B[pt.g].setColorAt(pt.i, !on || pt.tag === 'prop' ? pt.col : worked ? RED : PALE);
    }
    for (const m of Object.values(B)) m.instanceColor.needsUpdate = true;
  };
  paint(false);
  let muscles = false;

  // Ombres de contact douces sous les personnages debout ou assis (une seule instance)
  const standing = list.filter(a => !a.lie);
  const blob = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2),
    new THREE.MeshBasicMaterial({ map: blobTexture(), transparent: true, depthWrite: false }), standing.length);
  blob.frustumCulled = false; root.add(blob);
  const q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3(), mtx = new THREE.Matrix4();

  return {
    list,
    setMuscles(on) { muscles = on; paint(on); },
    update(time, dt, cam, playing) {
      for (const a of list) {
        if (a instanceof Walker && playing) a.update(dt);
        a.step(time); a.write(B, muscles);
      }
      for (const m of Object.values(B)) m.instanceMatrix.needsUpdate = true;
      standing.forEach((a, i) => {
        const k = a.k * a.popK;
        p.set(a.pos.x, a.pos.y + .012, a.pos.z); sc.set(.66 * k, 1, .46 * k);
        blob.setMatrixAt(i, mtx.compose(p, q, sc));
      });
      blob.instanceMatrix.needsUpdate = true;
    },
  };
}
