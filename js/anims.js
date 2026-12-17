// Exercices de kiné : chaque animation renvoie une pose (profil, regard vers +x) pour t dans [0,1).
import { prop, lerp2 } from './puppet.js';

const TAU = Math.PI * 2;
const cyc = t => .5 - .5 * Math.cos(TAU * t);           // 0 → 1 → 0
const sn = (t, k = 1, ph = 0) => Math.sin(TAU * t * k + ph);
const sm = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const win = (t, a, b, e = .06) => sm((t - a) / e) * (1 - sm((t - b) / e)); // fenêtre douce
const INKP = '#26282b', METAL = '#9aa0a6';

// Interpolation de clés {t, valeurs}
function kf(keys, t) {
  let i = 0;
  while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const [t0, a] = keys[i], [t1, b] = keys[i + 1], u = sm((t - t0) / (t1 - t0)), r = {};
  for (const k in a) r[k] = Array.isArray(a[k]) ? lerp2(a[k], b[k], u) : a[k] + (b[k] - a[k]) * u;
  return r;
}

// Pied pendant la marche : appui (recule) puis phase oscillante (avance en se levant)
function foot(u, half, lift) {
  if (u < .6) return [[half - 2 * half * (u / .6), .075], 0];
  const k = (u - .6) / .4;
  return [[-half + 2 * half * sm(k), .075 + lift * Math.sin(Math.PI * k)], .25 * Math.sin(Math.PI * k)];
}
function walk(t, half, lift, py, lean) {
  const [aN, fN] = foot(t % 1, half, lift), [aF, fF] = foot((t + .5) % 1, half, lift);
  const sw = .3 * Math.cos(TAU * (t - .05));
  return { pelvis: [0, py + .016 * Math.cos(TAU * t * 2)], torso: lean, head: -lean * .5,
    legN: { a: aN, fa: fN }, legF: { a: aF, fa: fF }, armN: { sh: -sw, el: .3 }, armF: { sh: sw, el: .3 } };
}
const speed = (half, dur) => 2 * half / (.6 * dur);

const STEP = [
  [0, { p: [0, .88], n: [.04, .075], f: [-.02, .075], tr: .05 }],
  [.18, { p: [.02, .85], n: [.3, .29], f: [-.02, .075], tr: .18 }],
  [.4, { p: [.3, 1.07], n: [.32, .275], f: [.27, .3], tr: .12 }],
  [.52, { p: [.31, 1.08], n: [.33, .275], f: [.3, .275], tr: .05 }],
  [.7, { p: [.1, .92], n: [.33, .275], f: [-.02, .09], tr: .1 }],
  [.86, { p: [.03, .88], n: [.12, .2], f: [-.02, .075], tr: .08 }],
  [1, { p: [0, .88], n: [.04, .075], f: [-.02, .075], tr: .05 }],
];

export const ANIMS = {
  squat: { dur: 3.4, name: 'Squat accompagné', mus: { label: 'Quadriceps · fessiers', parts: ['thigh'] }, pose(t) {
    const s = cyc(t);
    return { pelvis: [-.2 * s, .9 - .34 * s], torso: .08 + .55 * s, head: -.3 * s,
      legN: { a: [.04, .075], fa: 0 }, legF: { a: [-.01, .075], fa: 0 },
      armN: { hr: lerp2([.1, -.52], [.52, -.06], s) }, armF: { hr: lerp2([.06, -.52], [.5, -.08], s) } };
  } },
  coach: { dur: 3.4, name: 'Conseille et corrige', pose(t) {
    return { pelvis: [0, .885 + .004 * sn(t, 2)], torso: .04, head: .08 * sn(t, 2) - .04,
      legN: { a: [.1, .075], fa: 0 }, legF: { a: [-.08, .075], fa: 0 },
      armN: { hr: [.3 + .05 * sn(t, 2), -.16 + .1 * sn(t, 2)] }, armF: { hr: [.02, -.52] } };
  } },
  bike: { dur: 1.3, name: 'Vélo d\'appartement', mus: { label: 'Quadriceps · mollets', parts: ['thigh', 'shin'] }, pose(t) {
    const C = [.2, .34], R = .15, th = -TAU * t, c = Math.cos(th), s = Math.sin(th);
    const pN = [C[0] + R * c, C[1] + R * s], pF = [C[0] - R * c, C[1] - R * s];
    return { pelvis: [-.1, .95], torso: .42, head: -.3,
      legN: { a: [pN[0], pN[1] + .06], fa: -.1 + .15 * s }, legF: { a: [pF[0], pF[1] + .06], fa: -.1 - .15 * s },
      armN: { h: [.5, 1.1] }, armF: { h: [.47, 1.08] },
      props: [
        prop.bar('pb', [-.42, .035], [.78, .035], .035, INKP, 1.5),
        prop.rect('pbF1', [-.4, .03], .08, .06, 0, INKP, 1.4), prop.rect('pbF2', [.74, .03], .08, .06, 0, INKP, 1.4),
        prop.bar('pseat', [-.12, .05], [-.1, .83], .032, INKP, 2.5),
        prop.rect('seat', [-.1, .85], .27, .07, 0, INKP, 2.6),
        prop.bar('pfront', [.6, .05], [.53, 1.08], .034, INKP, 2.5),
        prop.bar('hbar', [.48, 1.08], [.62, 1.12], .028, INKP, 7.5),
        prop.disc('fly', [.55, .3], .2, '#994239', 2.4),
        prop.disc('crank', C, .045, INKP, 6.6),
        prop.bar('crN', C, pN, .022, METAL, 6.5), prop.bar('crF', C, pF, .022, '#6d7177', 1.4),
      ] };
  } },
  legPress: { dur: 3.4, name: 'Presse à cuisses', mus: { label: 'Quadriceps · fessiers', parts: ['thigh'] }, pose(t) {
    // presse horizontale : le chariot (siège + dossier) recule quand les jambes poussent la plaque fixe
    const s = sm(cyc(t) * 1.15 - .05), px = .26 - .32 * s, P = [px, .56], ta = -1.02;
    const u = [Math.sin(ta), Math.cos(ta)], fr = [u[1], -u[0]];
    const back = [P[0] + u[0] * .25 - fr[0] * .155, P[1] + u[1] * .25 - fr[1] * .155];
    return { pelvis: P, torso: ta, head: .62,
      legN: { a: [.76, .6], fa: 1.25 }, legF: { a: [.76, .72], fa: 1.25 },
      armN: { h: [px + .07, .5] }, armF: { h: [px + .03, .52] },
      props: [
        prop.bar('lpBase', [-.8, .05], [1.02, .05], .035, INKP, -1),
        prop.bar('lpRail', [-.55, .33], [.9, .33], .02, METAL, -.9),
        prop.bar('lpPost', [.96, .05], [.96, 1.02], .03, INKP, -.8),
        prop.rect('lpPlate', [.9, .68], .06, .56, 0, INKP, 5.9),
        prop.rect('lpStack', [-.72, .66], .2, 1.12, 0, METAL, -1.1),
        prop.rect('lpCap', [-.72, 1.25], .27, .06, 0, INKP, -1.05),
        prop.bar('lpCarr', [px - .05, .33], [px - .05, .44], .022, INKP, 2.5),
        prop.rect('lpSeat', [px - .04, .425], .42, .07, .08, INKP, 2.6),
        prop.rect('lpBack', back, .58, .07, Math.atan2(u[1], u[0]), INKP, 2.7),
        prop.bar('lpGrip', [px + .02, .46], [px + .11, .5], .018, INKP, 8.6),
      ] };
  } },
  legExt: { dur: 3.2, name: 'Extension de jambes', mus: { label: 'Quadriceps', parts: ['thigh'] }, pose(t) {
    // assis, le genou se tend contre le boudin ; le bras de levier tourne autour du genou
    const s = sm(cyc(t) * 1.1 - .05), ph = .12 + 1.28 * s, K = [.43, .6];
    const d = [Math.sin(ph), -Math.cos(ph)], fw = [Math.cos(ph), Math.sin(ph)];
    const A = [K[0] + d[0] * .42, K[1] + d[1] * .42], pad = [K[0] + d[0] * .36 + fw[0] * .08, K[1] + d[1] * .36 + fw[1] * .08];
    return { pelvis: [0, .6], torso: -.12, head: .08,
      legN: { a: A, pf: .15 }, legF: { a: [A[0] - .012, A[1] + .012], pf: .15 },
      armN: { h: [.12, .55] }, armF: { h: [.08, .56] },
      props: [
        prop.bar('leBase', [-.45, .05], [.6, .05], .035, INKP, -1),
        prop.bar('lePost', [.12, .05], [.12, .44], .03, INKP, -.9),
        prop.rect('leSeat', [.15, .46], .5, .08, 0, INKP, 2.6),
        prop.rect('leBack', [-.19, .85], .6, .075, 1.69, INKP, 2.7),
        prop.rect('leStack', [-.47, .66], .18, 1.12, 0, METAL, -1.1),
        prop.rect('leCap', [-.47, 1.25], .25, .06, 0, INKP, -1.05),
        prop.bar('leGrip', [.06, .5], [.16, .53], .018, INKP, 8.6),
        prop.bar('leArm', K, pad, .02, METAL, 6.4),
        prop.disc('lePivot', K, .035, METAL, 6.45),
        prop.disc('lePad', pad, .055, INKP, 6.5),
      ] };
  } },
  lunge: { dur: 3.6, name: 'Fentes marchées', speed: 1.6 / 3.6, walk: true, mus: { label: 'Fessiers · quadriceps', parts: ['thigh'] }, pose(t) {
    // deux pas de 80 cm par cycle : descente en fente (pieds fixes au sol), puis la jambe arrière passe devant
    const second = t >= .5, u = (t % .5) * 2, S = .8;
    const g = u < .45 ? 0 : sm((u - .45) / .55), dip = u < .45 ? Math.sin(Math.PI * u / .45) : 0;
    const off = S * (g - u), fx = .4 - S * u - off;
    const P = [off, Math.min(.87, .075 + Math.sqrt(Math.max(0, .835 ** 2 - fx * fx))) - .3 * dip];
    const front = [.4 - S * u, .075], back = [-.4 + 1.6 * g - S * u, .075 + .05 * dip + .1 * Math.sin(Math.PI * g)];
    const lead = { a: front, fa: 0 }, trail = { a: back, fa: u < .45 ? -.55 * dip : .15 * Math.sin(Math.PI * g) };
    return { pelvis: P, torso: .06, head: -.03,
      legN: second ? trail : lead, legF: second ? lead : trail,
      armN: { sh: .22 * sn(t), el: .5 }, armF: { sh: -.22 * sn(t), el: .5 } };
  } },
  walk: { dur: 1.1, name: 'Marche', speed: speed(.28, 1.1), walk: true, mus: { label: 'Marche · équilibre', parts: ['shin'] },
    pose: t => walk(t, .28, .12, .86, .05) },
  bars: { dur: 2, name: 'Marche entre les barres parallèles', speed: speed(.18, 2), walk: true,
    mus: { label: 'Équilibre · quadriceps', parts: ['thigh', 'shin'] }, pose(t) {
    const p = walk(t, .18, .08, .87, .12);
    p.armN = { h: [.22 + .02 * sn(t), .96] }; p.armF = { h: [.18 - .02 * sn(t), .95] };
    return p;
  } },
  walker: { dur: 1.9, name: 'Marche avec déambulateur', speed: speed(.16, 1.9), walk: true,
    mus: { label: 'Marche · équilibre', parts: ['thigh'] }, pose(t) {
    const p = walk(t, .16, .07, .84, .25);
    p.head = -.1; p.armN = { h: [.34, .87] }; p.armF = { h: [.31, .86] };
    p.props = [
      prop.bar('wTop', [.28, .86], [.62, .86], .022, METAL, 7.4),
      prop.bar('wL1', [.32, .86], [.34, .04], .018, METAL, 7.3), prop.bar('wL2', [.6, .86], [.62, .04], .018, '#7d838a', .3),
      prop.disc('wW', [.62, .035], .035, INKP, .35), prop.rect('wGrip', [.33, .87], .08, .05, 0, INKP, 8.5),
    ];
    return p;
  } },
  bridge: { dur: 4, lie: true, name: 'Pont fessier', mus: { label: 'Fessiers · ischio-jambiers', parts: ['thigh'] }, pose(t) {
    const s = sm(1.4 * cyc(t) - .2), P = [0, .1 + .24 * s], S = [-.46, .1];
    return { pelvis: P, torso: Math.atan2(S[0] - P[0], S[1] - P[1]), head: 0,
      legN: { a: [.4, .075], fa: 0 }, legF: { a: [.36, .075], fa: 0 }, armN: { sh: .05, el: 0 }, armF: { sh: .03, el: 0 } };
  } },
  ball: { dur: 4, name: 'Ballon de gym', mus: { label: 'Gainage · épaules', parts: ['torso', 'upper', 'sleeve'] }, pose(t) {
    const s = cyc(t), b = .02 * sn(t, 2);
    return { pelvis: [0, .66 + b], torso: .02, head: -.05,
      legN: { a: [.4, .075], fa: 0 }, legF: { a: [.34, .075], fa: 0 },
      armN: { sh: .15 + 2.55 * s, el: .12 }, armF: { sh: .1 + 2.55 * s, el: .12 },
      props: [prop.disc('ball', [-.03, .3 + b * .5], .3, '#d98c95', 2)] };
  } },
  stepup: { dur: 3, name: 'Montée de marche', mus: { label: 'Quadriceps · fessiers', parts: ['thigh'] }, pose(t) {
    const k = kf(STEP, t);
    return { pelvis: k.p, torso: k.tr, head: -k.tr * .5, legN: { a: k.n, fa: 0 }, legF: { a: k.f, fa: 0 },
      armN: { sh: .25 * sn(t), el: .35 }, armF: { sh: -.25 * sn(t), el: .35 },
      props: [prop.rect('step', [.33, .1], .62, .2, 0, '#4a4d52', .5)] };
  } },
  band: { dur: 2.6, name: 'Tirage à l\'élastique', mus: { label: 'Dos · rhomboïdes', parts: ['upper', 'sleeve', 'torso'] }, pose(t) {
    const s = cyc(t), A = [.98, 1.05];
    return { pelvis: [-.02, .86], torso: .06, head: -.05, legN: { a: [.12, .075], fa: 0 }, legF: { a: [-.12, .075], fa: 0 },
      armN: { hr: lerp2([.56, -.06], [.14, -.2], s) }, armF: { hr: lerp2([.54, -.08], [.1, -.22], s) },
      ropes: [[A, 'N', '#994239', 8.6], [A, 'F', '#7a2f28', .2]] };
  } },
  balance: { dur: 3.2, name: 'Équilibre sur plateau', mus: { label: 'Chevilles · gainage', parts: ['shin', 'foot'] }, pose(t) {
    const w = sn(t), w2 = sn(t, 2, 1);
    return { pelvis: [.015 * w, .97], torso: .05 * w2, head: -.03 * w2,
      legN: { a: [0, .15], fa: .06 * w }, legF: { a: [.14, .5], pf: .4 },
      armN: { sh: 1.25 + .15 * w, el: .1 }, armF: { sh: 1.1 - .15 * w, el: .1 },
      props: [prop.rect('board', [0, .06], .46, .05, .06 * w, '#994239', .5), prop.disc('dome', [0, .03], .07, INKP, .4)] };
  } },
  stretch: { dur: 4.2, name: 'Étirement aux espaliers', mus: { label: 'Ischio-jambiers', parts: ['thigh'] }, pose(t) {
    const s = cyc(t);
    return { pelvis: [-.1, .92], torso: .3 + .35 * s, head: .15 * s, legN: { a: [-.12, .075], fa: 0 }, legF: { a: [.62, .86], pf: -.2 },
      armN: { h: [.25 + .22 * s, .92 - .02 * s] }, armF: { h: [.22 + .2 * s, .9] } };
  } },
  massage: { dur: 2.4, name: 'Massage', pose(t) {
    const s = cyc(t);
    return { pelvis: [-.04 + .03 * s, .88], torso: .38 + .1 * s, head: .3,
      legN: { a: [.08, .075], fa: 0 }, legF: { a: [-.18, .075], fa: 0 },
      armN: { h: [.44 + .12 * s, .84] }, armF: { h: [.4 + .12 * s, .83] } };
  } },
  assist: { dur: 4.4, name: 'Mobilisation de l\'épaule', pose(t) {
    const s = cyc(t);
    return { pelvis: [0, .89], torso: .1, head: -.1 - .15 * s, legN: { a: [.1, .075], fa: 0 }, legF: { a: [-.1, .075], fa: 0 },
      armN: { h: [.38 - .06 * s, 1.12 + .4 * s] }, armF: { h: [.34 - .06 * s, 1.05 + .35 * s] } };
  } },
  mobilize: { dur: 4.4, name: 'Mobilisation du genou', pose(t) {
    const s = cyc(t);
    return { pelvis: [0, .88], torso: .3, head: .3, legN: { a: [.1, .075], fa: 0 }, legF: { a: [-.15, .075], fa: 0 },
      armN: { h: [.42 - .1 * s, .9 + .18 * s] }, armF: { h: [.5 - .14 * s, .84 + .1 * s] } };
  } },
  seatRaise: { dur: 4.4, name: 'Élévation du bras', mus: { label: 'Épaule · coiffe des rotateurs', parts: ['upperN', 'sleeveN'] }, pose(t) {
    const s = cyc(t);
    // assis sur le tabouret du box, pieds au sol
    return { pelvis: [0, .65], torso: -.02, head: -.1 * s, legN: { a: [.42, .075], fa: 0 }, legF: { a: [.37, .075], fa: 0 },
      armN: { sh: .25 + 2.1 * s, el: .08 }, armF: { h: [.3, .68] } };
  } },
  lieProne: { dur: 4, lie: true, name: 'Massage du dos', mus: { label: 'Dos · paravertébraux', parts: ['torso'] }, pose(t) {
    const b = .006 * sn(t);
    return { pelvis: [-.18, .11 + b], torso: Math.PI / 2, head: .05,
      legN: { a: [-1, .09], pf: .6 }, legF: { a: [-1, .1], pf: .6 }, armN: { sh: .06, el: 0 }, armF: { sh: .04, el: 0 },
      props: [prop.rect('towel', [-.24, .2 + b], .32, .07, 0, '#e2a3ab', 3.5)] };
  } },
  lieKnee: { dur: 4.4, lie: true, name: 'Flexion du genou', mus: { label: 'Genou · quadriceps', parts: ['thighN', 'shinN'] }, pose(t) {
    const s = cyc(t);
    return { pelvis: [.1, .11], torso: -Math.PI / 2, head: -.15,
      legN: { a: lerp2([.98, .09], [.5, .13], s), pf: .3 }, legF: { a: [.98, .09], pf: .3 }, armN: { sh: .05, el: 0 }, armF: { sh: .04, el: 0 } };
  } },
  seated: { dur: 6, name: 'En salle d\'attente', pose(t, v) {
    const p = { pelvis: [0, .58], torso: -.06, head: .06 * sn(t), legN: { a: [.45, .075], fa: 0 }, legF: { a: [.4, .075], fa: 0 },
      armN: { h: [.36, .6] }, armF: { h: [.33, .59] } };
    if (v === 'read') {
      const f = win(t, .45, .6);
      p.head = .38; p.armN = { hr: [.3, -.16] }; p.armF = { hr: [.27, -.18] };
      p.hold = [{ side: 'N', w: .05, h: .27, a: -.5, col: '#f6f1e7', dx: .02, dy: .02, z: 8.6 },
        { side: 'N', w: .04, h: .24, a: -.5 - 1.1 * f, col: '#e2a3ab', dx: .03, dy: .03, z: 8.7 }];
    } else if (v === 'phone') {
      p.head = .5; p.armN = { hr: [.27, -.2 + .01 * sn(t, 8)] }; p.armF = { hr: [.24, -.22] };
      p.legN = { a: [.33, .075], fa: 0 }; p.legF = { a: [.27, .075], fa: 0 };   // pieds ramenés sous la chaise
      p.hold = [{ side: 'N', w: .035, h: .14, a: -.9, col: '#202223', dx: 0, dy: .02, z: 8.6 }];
    } else if (v === 'cane') {
      p.torso = .12; p.head = .05 + .05 * sn(t); p.armN = { h: [.5, .72] };
      p.props = [prop.bar('cane', [.52, .74], [.6, .02], .018, '#5a3a2a', 8.6), prop.bar('caneH', [.45, .75], [.56, .75], .02, '#5a3a2a', 8.7)];
    } else if (v === 'swing') {
      const a = sn(t, 2), b = sn(t, 2, 2.2);
      p.pelvis = [0, .8]; p.torso = .05; p.head = .1 * sn(t);
      p.legN = { a: [.34 + .14 * a, .42 + .1 * a], pf: .2 }; p.legF = { a: [.32 + .14 * b, .42 + .1 * b], pf: .2 };
      p.armN = { h: [.3, .85] }; p.armF = { h: [.27, .84] };
    }
    return p;
  } },
  desk: { dur: 5, name: 'Accueil et rendez-vous', pose(t) {
    const look = win(t, .6, .84);
    return { pelvis: [0, .72], torso: .16, head: .25 - .45 * look, legN: { a: [.32, .2] }, legF: { a: [.28, .2] },
      armN: { hr: [.38, -.1 + .012 * sn(t, 30)] }, armF: { hr: [.35, -.11 + .012 * sn(t, 30, 2)] } };
  } },
  coffee: { dur: 6, name: 'Pause café', pose(t) {
    const d = win(t, .3, .46);
    return { pelvis: [0, .89], torso: .02, head: .05 - .3 * d, legN: { a: [.06, .075], fa: 0 }, legF: { a: [-.06, .075], fa: 0 },
      armN: { hr: lerp2([.24, -.22], [.17, .2], d) }, armF: { hr: [.03, -.52] },
      hold: [{ side: 'N', w: .07, h: .09, a: 0, col: '#f6f1e7', dx: .02, dy: .04, z: 8.6 }] };
  } },
  talk: { dur: 4.5, name: 'Discute', pose(t) {
    const g = sn(t, 2), n = sn(t, 3);
    return { pelvis: [0, .89 + .003 * g], torso: .03, head: .06 * n, legN: { a: [.08, .075], fa: 0 }, legF: { a: [-.1, .075], fa: 0 },
      armN: { hr: [.26 + .05 * g, -.2 + .08 * Math.max(0, g)] }, armF: { hr: [.14, -.36] },
      hold: [{ side: 'F', w: .07, h: .09, a: 0, col: '#f6f1e7', dx: .02, dy: .04, z: .5 }] };
  } },
  wash: { dur: 1.6, name: 'Lavage des mains', pose(t) {
    const r = sn(t, 2);
    return { pelvis: [0, .88], torso: .22, head: .35, legN: { a: [.06, .075], fa: 0 }, legF: { a: [-.08, .075], fa: 0 },
      armN: { hr: [.4 + .04 * r, -.26] }, armF: { hr: [.38 - .04 * r, -.27] } };
  } },
  idle: { dur: 5, name: 'Attend', pose(t) {
    return { pelvis: [0, .89 + .004 * sn(t)], torso: .02, head: .05 * sn(t, .5), legN: { a: [.07, .075], fa: 0 }, legF: { a: [-.07, .075], fa: 0 },
      armN: { sh: .08, el: .2 }, armF: { sh: -.04, el: .2 } };
  } },
};
