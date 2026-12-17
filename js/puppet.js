// Petits personnages « papier découpé » : squelette 2D vu de profil (regard vers +x),
// cinématique (IK à deux os) et liste de formes simples (gélules, disques, rectangles)
// que dessinent aussi bien le canvas 2D (avatars) que Three.js (maquette).

export const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
export const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
export const mul = (a, s) => [a[0] * s, a[1] * s];
export const lerp = (a, b, t) => a + (b - a) * t;
export const lerp2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const len = a => Math.hypot(a[0], a[1]);
const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
export const rot = (a, t) => { const c = Math.cos(t), s = Math.sin(t); return [a[0] * c - a[1] * s, a[0] * s + a[1] * c]; };
const angOf = a => Math.atan2(a[1], a[0]);

export const L = { thigh: .43, shin: .42, upper: .29, fore: .26, spine: .43 };
export const INK = '#2b2220';

// IK à deux os : racine p, cible t ; bend +1 = articulation du côté anti-horaire (genou vers l'avant)
export function ik(p, t, L1, L2, bend) {
  const d = sub(t, p), D = len(d), u = norm(d);
  const Dc = Math.min(L1 + L2 - 1e-4, Math.max(Math.abs(L1 - L2) + 1e-4, D));
  const a = Math.acos(Math.min(1, Math.max(-1, (L1 * L1 + Dc * Dc - L2 * L2) / (2 * L1 * Dc))));
  const d1 = rot(u, bend * a), j = add(p, mul(d1, L1));
  return [d1, j, norm(sub(add(p, mul(u, Dc)), j))];
}

export function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16);
  const c = s => Math.max(0, Math.min(255, Math.round(((n >> s) & 255) * k)));
  return '#' + ((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1);
}

// Tenues : peau, cheveux (style), haut, manches, bas, jambes (long/short), chaussures
// Tenues. Patients : écorchés rouge muscle, tendons crème (mains, pieds, genoux), sans cheveux.
// Kinés et accueil : silhouettes blanches cernées d'encre.
const ECO = ['#a9463a', '#9e3f33', '#b24f40', '#94392f'];
const eco = (i, extra = {}) => ({ e: 1, skin: ECO[i % 4], top: ECO[i % 4], bot: shade(ECO[i % 4], .9), lg: 'long', sl: 'long', shoe: '#efe3d6', ol: '#5a1f17', ...extra });
const staff = (hs, extra = {}) => ({ skin: '#f7f3ef', hair: '#1d1d1f', hs, top: '#ffffff', sl: 'short', bot: '#1d1d1f', lg: 'long', shoe: '#1d1d1f', ol: '#1d1d1f', ...extra });
export const OUTFITS = {
  kineA: staff('short'), kineB: staff('bun'), kineC: staff('long'), kineD: staff('curly'), kineE: staff('long'),
  accueil: staff('long', { top: '#1d1d1f', sl: 'long' }),
  kid: staff('short', { lg: 'short' }),
  p1: eco(0), p2: eco(1), p3: eco(2), p4: eco(3), p5: eco(1), p6: eco(0),
  p7: eco(2), p8: eco(3), p9: eco(0), p10: eco(1), p11: eco(2), p12: eco(3),
};

/*
 Pose : { pelvis:[x,y] (articulation de hanche), torso (inclinaison, + = vers l'avant),
   head (inclinaison de la tête), legN/legF : { a:[x,y] cheville, fa: angle du pied },
   armN/armF : { h:[x,y] main absolue | hr:[dx,dy] main relative à l'épaule | sh, el (angles) },
   props : [primitives en plus] }
 Retour : liste de primitives { id, t:'c'(gélule)|'o'(disque)|'r'(rectangle), x, y, a, L, r0, r1, w, h, col, z, m }
*/
export function solve(p, o, muscleParts = []) {
  const out = [];
  const isM = id => muscleParts.some(m => id.startsWith(m));
  const cap = (id, at, dir, Ln, r0, r1, col, z) => out.push({ id, t: 'c', x: at[0], y: at[1], a: angOf(dir), L: Ln, r0, r1, col, z, m: isM(id), b: 1 });
  const disc = (id, c, r, col, z, n) => out.push({ id, t: 'o', x: c[0], y: c[1], r0: r, col, z, m: false, n, b: 1 });

  const P = p.pelvis, ta = p.torso || 0;
  const up = [Math.sin(ta), Math.cos(ta)], fr = [up[1], -up[0]];
  const S = add(P, mul(up, L.spine));

  // Jambes
  for (const side of ['F', 'N']) {
    const def = p['leg' + side] || {};
    const far = side === 'F', z = far ? 1 : 6, dk = far ? .82 : 1;
    const hip = add(P, mul(fr, far ? -.012 : .012));
    let d1, kn, d2;
    if (def.a) [d1, kn, d2] = ik(hip, def.a, L.thigh, L.shin, 1);
    else { d1 = rot(mul(up, -1), def.hip || 0); kn = add(hip, mul(d1, L.thigh)); d2 = rot(d1, -(def.knee || 0)); }
    const ank = add(kn, mul(d2, L.shin));
    const fdir = def.fa !== undefined ? [Math.cos(def.fa), Math.sin(def.fa)] : rot(d2, Math.PI / 2 - (def.pf || 0));
    const legCol = shade(o.lg === 'long' ? o.bot : o.skin, dk);
    cap('thigh' + side, hip, d1, L.thigh, .07, .056, shade(o.lg === 'long' ? o.bot : o.skin, dk), z);
    if (o.lg === 'short') cap('short' + side, hip, d1, .22, .078, .07, shade(o.bot, dk), z + .1);
    cap('shin' + side, kn, d2, L.shin, .054, .041, legCol, z + .2);
    if (o.e) disc('knee' + side, add(kn, mul(rot(d2, Math.PI / 2), .012)), .036, shade(o.shoe, dk), z + .25, 1);
    const sole = add(add(ank, mul(fdir, -.05)), mul(rot(fdir, -Math.PI / 2), .025));
    cap('foot' + side, sole, fdir, .2, .047, .036, shade(o.shoe, dk), z + .3);
  }

  // Tronc, bassin, cou, tête
  cap('torso', add(P, mul(up, -.03)), up, .48, .112, .126, o.top, 3);
  cap('hips', add(P, mul(up, -.07)), up, .07, .114, .113, o.bot, 3.1);
  const hu = rot(up, -(p.head || 0)), hf = [hu[1], -hu[0]];
  const nb = add(S, mul(up, .03));
  cap('neck', nb, hu, .1, .043, .04, o.skin, 3.3);
  const hc = add(nb, mul(hu, .17));
  const back = mul(hf, -1);
  const hairR = o.hs === 'curly' ? .138 : .127;
  if (!o.e) disc('hair', add(add(hc, mul(hu, o.hs === 'short' && o.hair === '#b9b4ae' ? .02 : .014)), mul(back, .024)), hairR, o.hair, 4);
  if (!o.e && o.hs === 'long') cap('tail', add(add(hc, mul(back, .08)), mul(hu, .02)), rot(mul(hu, -1), .35), .2, .05, .032, o.hair, 3.9);
  if (!o.e && o.hs === 'bun') disc('bun', add(add(hc, mul(back, .1)), mul(hu, .08)), .05, o.hair, 3.9);
  disc('face', hc, .112, o.skin, 4.1);
  disc('nose', add(add(hc, mul(hf, .106)), mul(hu, -.012)), .022, o.skin, 4.05);
  disc('ear', add(hc, mul(back, .012)), .026, shade(o.skin, .86), 4.2, 1);
  disc('eye', add(add(hc, mul(hf, .07)), mul(hu, .02)), .016, o.e ? '#efe3d6' : INK, 4.3, 1);

  // Bras
  for (const side of ['F', 'N']) {
    const def = p['arm' + side] || { sh: .05, el: .15 };
    const far = side === 'F', z = far ? 0 : 8, dk = far ? .82 : 1;
    const sh = add(S, mul(fr, far ? -.02 : .015));
    let d1, el, d2;
    const tgt = def.h || (def.hr && add(sh, def.hr));
    if (tgt) [d1, el, d2] = ik(sh, tgt, L.upper, L.fore, -1);
    else { d1 = rot(mul(up, -1), def.sh || 0); el = add(sh, mul(d1, L.upper)); d2 = rot(d1, def.el || 0); }
    const wr = add(el, mul(d2, L.fore));
    const top = shade(o.top, dk), skin = shade(o.skin, dk);
    cap('upper' + side, sh, d1, L.upper, .05, .043, o.sl === 'long' ? top : skin, z);
    if (o.sl === 'short') cap('sleeve' + side, add(sh, mul(d1, -.02)), d1, .15, .062, .056, top, z + .1);
    cap('fore' + side, el, d2, L.fore, .042, .034, o.sl === 'long' ? top : skin, z + .2);
    disc('hand' + side, add(wr, mul(d2, .035)), .043, o.e ? shade(o.shoe, dk) : skin, z + .3);
    if (side === 'N') { out.handN = add(wr, mul(d2, .04)); } else { out.handF = add(wr, mul(d2, .04)); }
  }
  // Élastiques tendus jusqu'aux mains, objets tenus (tasse, téléphone, magazine)
  if (p.ropes) for (const [a, side, col, z] of p.ropes) out.push(prop.bar('rope' + side, a, out['hand' + side], .012, col, z));
  if (p.hold) p.hold.forEach((h, i) => {
    const c = out['hand' + h.side];
    out.push({ id: 'hold' + i, t: 'r', x: c[0] + (h.dx || 0), y: c[1] + (h.dy || 0), a: h.a || 0, w: h.w, h: h.h, col: h.col, z: h.z });
  });
  out.head = hc; out.shoulder = S; out.ol = o.ol || INK;
  if (p.props) for (const q of p.props) out.push(q);
  out.sort((a, b) => a.z - b.z);
  return out;
}

// Primitives d'accessoires (agrès dessinés avec le personnage)
export const prop = {
  bar: (id, a, b, r, col, z) => ({ id, t: 'c', x: a[0], y: a[1], a: Math.atan2(b[1] - a[1], b[0] - a[0]), L: Math.hypot(b[0] - a[0], b[1] - a[1]), r0: r, r1: r, col, z, s: 1 }),
  disc: (id, c, r, col, z) => ({ id, t: 'o', x: c[0], y: c[1], r0: r, col, z }),
  rect: (id, c, w, h, a, col, z) => ({ id, t: 'r', x: c[0], y: c[1], a, w, h, col, z }),
};

// ---------- Rendu canvas 2D (avatars, vignettes) ----------
function pathOf(ctx, q, ow = 0) {
  ctx.beginPath();
  if (q.t === 'o') { ctx.arc(0, 0, q.r0 + ow, 0, Math.PI * 2); return; }
  if (q.t === 'r') { const w = q.w / 2 + ow, h = q.h / 2 + ow, r = Math.min(.03 + ow, w, h); ctx.roundRect(-w, -h, w * 2, h * 2, r); return; }
  const r0 = q.r0 + ow, r1 = q.r1 + ow, Ln = q.L;
  ctx.arc(0, 0, r0, Math.PI / 2, Math.PI * 1.5);
  ctx.lineTo(Ln, -r1);
  ctx.arc(Ln, 0, r1, -Math.PI / 2, Math.PI / 2);
  ctx.closePath();
}

export function drawPuppet(ctx, prims, { x = 0, y = 0, scale = 100, flip = false, muscles = false, ow = .014 } = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -scale : scale, -scale);
  for (const q of prims) {
    ctx.save();
    ctx.translate(q.x, q.y);
    if (q.a) ctx.rotate(q.a);
    if (!q.n) { pathOf(ctx, q, ow); ctx.fillStyle = prims.ol || INK; ctx.fill(); }
    pathOf(ctx, q);
    ctx.fillStyle = muscles && q.m ? (q.id.endsWith('F') ? '#7a2f28' : '#a8443a') : q.col;
    ctx.fill();
    if (muscles && q.m && q.t === 'c') {
      ctx.clip();
      ctx.strokeStyle = 'rgba(255,235,220,.45)'; ctx.lineWidth = .008;
      for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(0, i * .02); ctx.quadraticCurveTo(q.L / 2, i * .03, q.L, i * .015); ctx.stroke(); }
    }
    ctx.restore();
  }
  ctx.restore();
}
