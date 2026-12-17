// Plan du cabinet, d'après le croquis affiné et ses corrections. À gauche, la grande salle tout en longueur :
// en partant de la salle d'attente, presse à cuisses, machine à quadriceps, tapis de marche et vélos le long du mur
// extérieur ; au milieu, un long tapis de gazon noir gradué ; en face, les toilettes puis trois miroirs, côté télé.
// En bas à gauche la salle d'attente ; face à l'entrée, un grand comptoir devant un mur aux arches moulées, avec le
// box 3 derrière ; au fond, un couloir vers les box 4 et 5 et le lavabo. Unités : mètres.
// x : 0 → 13,2 (gauche → droite), z : 0 → 21 (fond → entrée).

export const W = 13.2, D = 21;

export const ROOMS = [
  { id: 'salle', name: 'Grande salle', kind: 'Rééducation', rr: [[0, 4.4, 6.2, 17.5]], at: [1.7, 8.4],
    text: 'Le plateau de rééducation, tout en longueur. En partant de la salle d\'attente : une presse à cuisses, une machine à quadriceps, un tapis de marche et des vélos le long du mur. Au milieu, un long tapis de gazon noir gradué, face à trois grands miroirs.' },
  { id: 'attente', name: 'Salle d\'attente', kind: 'Accueil', rr: [[0, 17.5, 3.6, 21]], at: [2.2, 20.2],
    text: 'Des chaises autour d\'une table basse, et un grand meuble en bois à casiers pour poser manteau et sac.' },
  { id: 'accueil', name: 'Accueil', kind: 'Entrée', rr: [[3.6, 17.5, 10.3, 21], [6.2, 13.5, 10.3, 17.5]], at: [8, 15.5],
    text: 'Un grand comptoir haut face à la porte, devant un mur aux arches moulées. Les kinés y accueillent eux-mêmes leurs patients.' },
  { id: 'wc', name: 'Toilettes', kind: 'Commodités', rr: [[6.2, 6.4, 7.6, 8.4]], at: [6.9, 7.4],
    text: 'En face du tapis de gazon, juste avant les miroirs.' },
  { id: 'box3', name: 'Box 3', kind: 'Soins', rr: [[7.6, 6.4, 13.2, 8.4], [6.2, 8.4, 13.2, 13.5], [10.3, 13.5, 13.2, 14.6]], at: [10.7, 10.1],
    text: 'Le plus grand des box, derrière le comptoir et son mur aux arches : thérapie manuelle, bilans, séances au calme.' },
  { id: 'fond', name: 'Couloir du fond', kind: 'Circulation', rr: [[4.3, 2.1, 11.5, 4.4], [6.2, 4.4, 13.2, 6.4]], at: [8.5, 4.3], nolabel: true,
    text: 'Prolonge la grande salle jusqu\'aux box 4 et 5 et au lavabo.' },
  { id: 'box4', name: 'Box 4', kind: 'Soins', rr: [[5.1, 0, 8.7, 2.1]], at: [6.5, 1.05],
    text: 'Box fermé au fond du cabinet : renforcement sur table, exercices guidés.' },
  { id: 'box5', name: 'Box 5', kind: 'Soins', rr: [[8.7, 0, 11.5, 2.1]], at: [9.9, 1.05],
    text: 'Box fermé au fond du cabinet : mobilisations et soins post-opératoires.' },
  { id: 'lavabo', name: 'Lavabo', kind: 'Hygiène', rr: [[11.5, 2.1, 13.2, 4.4]], at: [12.35, 3.4],
    text: 'Point d\'eau pour se laver les mains entre chaque patient.' },
];

// Ordre de priorité des étiquettes, visite guidée, étiquette d'entrée
export const PRIO = ['salle', 'accueil', 'attente', 'box3', 'box4', 'box5', 'lavabo', 'wc'];
export const TOUR = ['accueil', 'attente', 'salle', 'box3', 'box4', 'box5', 'lavabo'];
export const ENTRY = [8.5, 21.35];

// Socle : contour du bâtiment élargi de 30 cm
export const PLINTH = [[-.3, 4.1], [4, 4.1], [4, 1.8], [4.8, 1.8], [4.8, -.3], [11.8, -.3], [11.8, 1.8], [13.5, 1.8],
  [13.5, 14.9], [10.6, 14.9], [10.6, 21.3], [-.3, 21.3]];

// Murs : [x0, z0, x1, z1, type]. tall = mur extérieur haut (au fond et à gauche, côté opposé à la caméra),
// ext = mur extérieur coupé bas, int = cloison coupée. Le mur aux arches, derrière le comptoir, est un meuble (arches).
export const WALLS = [
  // enveloppe
  [0, 4.4, 0, 21, 'tall'], [0, 4.4, 4.3, 4.4, 'tall'], [4.3, 2.1, 4.3, 4.4, 'tall'], [4.3, 2.1, 5.1, 2.1, 'tall'],
  [5.1, 0, 5.1, 2.1, 'tall'], [5.1, 0, 11.5, 0, 'tall'], [11.5, 0, 11.5, 2.1, 'ext'], [11.5, 2.1, 13.2, 2.1, 'tall'],
  [13.2, 2.1, 13.2, 14.6, 'ext'], [10.3, 14.6, 13.2, 14.6, 'ext'], [10.3, 14.6, 10.3, 21, 'ext'],
  [0, 21, 7.7, 21, 'ext'], [9.3, 21, 10.3, 21, 'ext'],
  // box 4 et 5
  [5.1, 2.1, 7.55, 2.1, 'int'], [8.45, 2.1, 10.4, 2.1, 'int'], [11.3, 2.1, 11.5, 2.1, 'int'], [8.7, 0, 8.7, 2.1, 'int'],
  // bloc du box 3 et des toilettes (les miroirs sont sur sa face gauche, côté grande salle)
  [6.2, 6.4, 13.2, 6.4, 'int'], [6.2, 6.4, 6.2, 7, 'int'], [6.2, 7.8, 6.2, 13.5, 'int'],
  [7.6, 6.4, 7.6, 8.4, 'int'], [6.2, 8.4, 7.6, 8.4, 'int'],
  [10.3, 13.5, 10.3, 13.6, 'int'], [10.3, 14.5, 10.3, 14.6, 'int'],
  // salle d'attente
  [0, 17.5, 3.6, 17.5, 'int'],
];

// Portes : [x, z, largeur, axe ('x' ou 'z'), ouverture en degrés]
export const DOORS = [
  [8, 2.1, .9, 'x', -75], [10.85, 2.1, .9, 'x', -75], [6.2, 7.4, .8, 'z', -40], [10.3, 14.05, .9, 'z', -75],
];

// Mobilier : [type, x, z, rotation (degrés, 0 = face vers +z), options]. options.lift = hauteur de pose.
export const FURNITURE = [
  // grande salle : gazon gradué au milieu, au bout deux casiers au sol sous la télé accrochée au mur et la clim,
  // toilettes puis miroirs en face du gazon, tapis de marche tourné vers le mur
  ['turf', 3.6, 9.3, 0, { w: 1.8, l: 7 }],
  ['cubby', 1.7, 4.71, 0, { cols: 3, rows: 2, fill: 'gym' }], ['cubby', 2.83, 4.71, 0, { cols: 3, rows: 2, fill: 'gym', seed: 3 }],
  ['tv', 2.27, 4.51, 0, { y: 1.02, wall: true }], ['ac', 2.27, 4.51, 0, { y: 2.3 }],
  ['mirrorDoor', 6.14, 9.1, 270, {}], ['mirrorDoor', 6.14, 10, 270, {}], ['mirrorDoor', 6.14, 10.9, 270, {}],
  ['treadmill', 1.2, 13.6, 270, {}],
  // toilettes
  ['wc', 6.85, 6.7, 0, {}], ['sinkSmall', 7.38, 7.95, 270, {}],
  // box 3, le grand box derrière le comptoir
  ['table', 9.4, 9.6, 90, {}], ['cart', 8.3, 7, 0, {}], ['stool', 11.9, 11.3, 0, {}],
  ['desk', 12.3, 7.1, 0, {}], ['chair', 12.3, 7.75, 180, {}], ['plant', 12.85, 14.2, 0, { s: .9 }],
  // box 4 et 5
  ['table', 6.4, .95, 90, {}], ['table', 9.85, .95, 90, {}],
  // lavabo
  ['sink', 12.35, 2.39, 0, {}], ['mirrorSmall', 12.35, 2.22, 0, {}],
  // accueil : grand comptoir haut devant le mur aux arches moulées
  ['arches', 8.25, 13.5, 0, { len: 4.22, n: 4 }], ['counter', 7.9, 14.45, 0, { len: 3.2, h: 1.2 }],
  ['mat2', 8.5, 20.55, 0, {}], ['cabinet', 6.7, 20.66, 180, {}], ['plant', 6.95, 20.66, 0, { s: .5, lift: .8 }],
  // salle d'attente : chaises, table basse, grand casier en bois pour les affaires
  ['chair', 1.3, 17.95, 0, {}], ['chair', 2.1, 17.95, 0, {}], ['chair', .45, 18.5, 90, {}], ['chair', .45, 19.05, 90, {}],
  ['coffeeTable', 1.75, 19, 0, {}], ['cubby', .31, 20.05, 90, { cols: 4, rows: 4, fill: 'clothes' }],
];

// Personnages fixes : [animation, tenue, x, z, orientation, options]. Orientations en degrés, comme le mobilier :
// 0 = vers +z (l'entrée), 90 = vers +x (la droite), 180 = vers le fond, 270 = vers la gauche.
// options.lie = axe du corps (degrés) pour les patients allongés ; options.y = hauteur ; options.v = variante ; options.s = échelle
export const ACTORS = [
  // grande salle, en partant de la salle d'attente : presse, machine à quadriceps, tapis de marche (face au mur), vélos.
  // Les machines sont perpendiculaires au mur et tournées vers les miroirs ; les vélos arrivent juste avant le premier miroir.
  // Chaque personne n'apparaît qu'une fois (apparence dans people.js).
  ['legPress', 'p1', 1, 16.4, 90], ['legExt', 'p2', .75, 14.8, 90], ['walk', 'p3', 1.25, 13.6, 270, { y: .2 }],
  ['bike', 'p4', .95, 12.55, 90], ['bike', 'p5', .95, 11.75, 90],
  // sur le gazon, face aux miroirs
  ['squat', 'p6', 4.05, 9.3, 90], ['balance', 'p7', 4.05, 10.6, 90],
  // box 3 : massage par le premier kiné, élévation du bras en autonomie
  ['lieProne', 'p8', 9.4, 9.6, 0, { lie: 270, y: .76 }], ['massage', 'kineA', 9.55, 10.25, 180],
  ['seatRaise', 'p9', 11.9, 11.3, 270],
  // box 4 et 5 : exercices sur table
  ['bridge', 'p10', 6.5, .95, 0, { lie: 90, y: .76 }], ['lieKnee', 'p11', 9.7, .95, 0, { lie: 90, y: .76 }],
  // salle d'attente
  ['seated', 'p12', 1.3, 17.95, 0, { v: 'read' }], ['seated', 'p13', .45, 18.5, 90, { v: 'phone' }], ['seated', 'p14', 2.1, 17.95, 0, { v: 'cane' }],
];

// Personnages qui circulent : étapes en boucle. to = marcher vers, wait = attendre (anim, durée, orientation),
// pop = apparaître (1) ou disparaître (0), tp = se placer directement. v = vitesse (m/s).
export const WALKERS = [
  // fentes marchées le long du gazon gradué
  { anim: 'lunge', o: 'p15', v: .42, steps: [{ tp: [3.15, 6.3] }, { to: [3.15, 12.3] }, { wait: 2.2, anim: 'idle', face: 0 }, { to: [3.15, 6.3] }, { wait: 2.2, anim: 'idle', face: 180 }] },
  // une patiente arrive, s'assoit en salle d'attente, rejoint les vélos, puis repart
  { anim: 'walk', o: 'p16', v: .85, steps: [
    { tp: [8.5, 21] }, { pop: 1 }, { to: [8.5, 19.6] }, { to: [4.6, 19.6] }, { to: [1.05, 19.6] }, { tp: [.45, 19.05] }, { wait: 9, anim: 'seated', face: 90 },
    { tp: [1.05, 19.6] }, { to: [2.7, 19.7] }, { to: [4.3, 18.8] }, { to: [4.6, 15] }, { to: [2.4, 12.1] }, { wait: 3.5, anim: 'idle', face: 270 },
    { to: [4.6, 15] }, { to: [4.3, 18.8] }, { to: [8.5, 19.8] }, { to: [8.5, 21] }, { pop: 0 }, { wait: 4 }] },
  // second kiné : conseille sur le gazon, se lave les mains au lavabo, va chercher le patient suivant en salle d'attente
  { anim: 'walk', o: 'kineB', v: .9, steps: [
    { tp: [2.35, 9.95] }, { wait: 12, anim: 'coach', face: 90 },
    { to: [4.9, 6] }, { to: [11.9, 5.3] }, { to: [12.35, 2.95] }, { wait: 4.5, anim: 'wash', face: 180 },
    { to: [11.9, 5.3] }, { to: [4.9, 6] }, { to: [2.35, 9.95] }, { wait: 10, anim: 'coach', face: 90 },
    { to: [5.1, 13.4] }, { to: [5.1, 17] }, { to: [4.3, 18.7] }, { to: [3, 19] }, { wait: 3, anim: 'talk', face: 270 },
    { to: [4.3, 18.7] }, { to: [5.1, 17] }, { to: [5.1, 13.4] }, { to: [2.35, 9.95] }] },
];

// Ce qui se passe dans chaque pièce (fiche)
export const NOW = {
  salle: ['Presse à cuisses et machine à quadriceps', 'Tapis de marche et vélos', 'Fentes marchées sur le gazon gradué', 'Squat et équilibre face aux miroirs'],
  box3: ['Massage du dos', 'Élévation du bras en autonomie'], box4: ['Pont fessier sur la table'], box5: ['Flexion du genou'],
  accueil: ['Arrivée d\'une patiente'], attente: ['Trois patients attendent leur séance', 'Le kiné vient chercher le suivant'],
  lavabo: ['Lavage des mains entre deux patients'], wc: [], fond: [],
};
