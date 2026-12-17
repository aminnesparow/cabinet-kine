// Planche des soins : zones du corps cliquables sur l'écorché (zoom, muscles nommés), fiches de soin,
// aide pour décrire sa douleur (rien ne quitte la page), puis jour en cours dans les horaires.
{
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const NS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  const lc = s => s.charAt(0).toLowerCase() + s.slice(1);

  // Soins. z = zone agrandie quand on choisit ce soin ; at = annotations manuscrites [x, y, colonne, zone]
  // (pixels des planches, 852 × 1594) : la zone dit sur quelle planche elle se trouve (préfixe b- : de dos).
  const SOINS = [
    { id: 'vertiges', tab: 'Vertiges', z: 'tete', at: [[362, 137, 'L', 'tete']], title: 'Vertiges et équilibre', tag: 'Rééducation vestibulaire',
      text: 'Vertige positionnel, instabilité, peur de tomber : on cherche l\'origine puis on rééduque l\'oreille interne, le regard et l\'équilibre.',
      items: [['Manœuvres', 'Manœuvres libératoires du vertige positionnel'], ['Regard', 'Exercices de stabilisation du regard'], ['Équilibre', 'Plateaux, marche, prévention des chutes']] },
    { id: 'epaule', tab: 'Épaule', z: 'epaule-g', at: [[596, 317, 'R', 'epaule-g'], [560, 400, 'R', 'b-epaule-d']], title: 'Épaule', tag: 'Tendinopathies, capsulite, chirurgie',
      text: 'Coiffe des rotateurs, capsulite, suites de luxation ou d\'opération : on récupère l\'amplitude, puis la force, sans réveiller la douleur.',
      items: [['Mobilité', 'Mobilisations passives puis actives, en box'], ['Force', 'Renforcement des rotateurs à l\'élastique'], ['Posture', 'Travail des omoplates et du haut du dos']] },
    { id: 'bras', tab: 'Main', z: 'main-g', title: 'Bras, coude et main', tag: 'Tendinites, épicondylite, canal carpien, fractures',
      text: 'Tendinite du coude, fracture du poignet, opération de la main : on redonne de la souplesse, de la force et de la précision aux gestes du quotidien.',
      items: [['Mobilité', 'Mobilisation du coude, du poignet et des doigts'], ['Force', 'Préhension, élastiques et petits haltères'], ['Précision', 'Exercices de dextérité pour les gestes fins']] },
    { id: 'souffle', tab: 'Souffle', z: 'poitrine', at: [[509, 412, 'R', 'poitrine']], title: 'Kiné respiratoire', tag: 'Encombrement, BPCO, réentraînement',
      text: 'Pour mieux respirer après une maladie pulmonaire ou une chirurgie : désencombrement, ventilation et retour progressif à l\'effort.',
      items: [['Désencombrement', 'Techniques d\'aide au drainage bronchique'], ['Ventilation', 'Exercices respiratoires guidés'], ['Effort', 'Réentraînement sur vélo et tapis de marche']] },
    { id: 'dos', tab: 'Dos', z: 'b-basdos', at: [[400, 652, 'L', 'b-basdos']], title: 'Dos et nuque', tag: 'Lombalgies, cervicalgies, sciatique',
      text: 'Le dos se soigne en bougeant : soulager d\'abord, puis rendre le dos plus mobile et plus solide, avec des gestes simples à refaire chez soi.',
      items: [['Soulager', 'Thérapie manuelle et massages en box'], ['Renforcer', 'Gainage, assouplissements, ballon'], ['Prévenir', 'Postures et gestes du quotidien']] },
    { id: 'hanche', tab: 'Hanche', z: 'hanche-d', at: [[306, 732, 'L', 'hanche-d']], title: 'Hanche et marche', tag: 'Prothèse, arthrose, fracture',
      text: 'Après une prothèse ou une fracture, on remet en route la marche : d\'abord avec une aide, puis seul, jusqu\'au tapis de marche.',
      items: [['Marche', 'Déambulateur, cannes, puis tapis de marche'], ['Escaliers', 'Montées de marche et transferts'], ['Force', 'Presse à cuisses et fentes sur le gazon']] },
    { id: 'sport', tab: 'Muscles', z: 'b-jambe-d', at: [[493, 1213, 'R', 'b-jambe-d']], title: 'Muscles et reprise du sport', tag: 'Élongation, déchirure, contracture',
      text: 'Une déchirure à la cuisse ou au mollet se soigne par étapes : laisser cicatriser, retrouver la souplesse, renforcer, puis reprendre la course sans récidive.',
      items: [['Cicatriser', 'Mobilisation douce et massages, sans forcer'], ['Renforcer', 'Charges progressives, sur machine puis debout'], ['Reprendre', 'Course sur le tapis, puis sur le gazon, avec des tests']] },
    { id: 'genou', tab: 'Genou', z: 'genou-g', at: [[489, 1075, 'R', 'genou-g'], [350, 1062, 'L', 'b-genou-g']], title: 'Genou et ligaments', tag: 'Ligament croisé, prothèse, entorse',
      text: 'Récupérer la flexion, réveiller le quadriceps, puis préparer le retour au sport ou à la vie active, par étapes contrôlées.',
      items: [['Amplitude', 'Mobilisation du genou, sur table puis active'], ['Force', 'Presse, machine à quadriceps, vélo'], ['Reprise', 'Course et sauts sur le gazon, quand les tests le permettent']] },
    { id: 'cheville', tab: 'Cheville', z: 'cheville-d', at: [[354, 1412, 'L', 'cheville-d'], [484, 1330, 'R', 'b-cheville-d']], title: 'Cheville et pied', tag: 'Entorse, tendon d\'Achille, voûte plantaire',
      text: 'Une entorse mal rééduquée récidive : on travaille l\'appui, la force du mollet et les réflexes de la cheville.',
      items: [['Appui', 'Reprise d\'appui et de la marche'], ['Réflexes', 'Plateaux d\'équilibre et sol instable'], ['Force', 'Renforcement des mollets']] },
  ];

  // Zones du corps, sur deux planches de même cadre (852 × 1594). De face, la droite du patient est à gauche
  // de l'image ; de dos, elle est à droite. e = ellipse [cx, cy, rx, ry, rotation] du côté gauche de l'image
  // (ou du milieu), w = largeur du zoom, m = muscles nommés au zoom [nom, x, y, colonne]. L'autre côté
  // s'obtient en miroir (x → 849 − x), sauf s'il est donné : mg de face (le torse et l'épaule gauches y sont
  // disséqués plus profond), e2 et m2 de dos. b = la zone vue de dos ; une zone sans e n'existe que de dos.
  const MIR = 849, BASE = [-330, -40, 1512, 1674], ASP = BASE[3] / BASE[2];
  const ZT = {
    tete: { n: 'Tête', mid: 1, th: 'vertiges', w: 400, e: [425, 110, 76, 100, 0],
      m: [['Frontal', 426, 56, 'R'], ['Temporal', 366, 80, 'L'], ['Oreille interne', 352, 132, 'L'], ['Masséter', 466, 160, 'R']],
      b: { w: 400, e: [425, 100, 86, 88, 0], m: [['Aponévrose épicrânienne', 438, 55, 'R'], ['Muscle occipital', 390, 135, 'L']] },
      pre: ['Vertiges', 'Maux de tête', 'Mâchoire', 'Visage'],
      ges: ['Tourner la tête', 'Se coucher, se lever', 'Se retourner au lit', 'Lever les yeux'] },
    cou: { n: 'Cou et nuque', mid: 1, th: 'dos', w: 420, e: [425, 244, 64, 36, 0],
      m: [['Sterno-cléido-mastoïdien', 398, 226, 'L'], ['Clavicule', 330, 281, 'L'], ['Trapèze', 534, 252, 'R']],
      b: { w: 420, e: [425, 222, 64, 50, 0], m: [['Splénius de la tête', 386, 211, 'L'], ['Élévateur de la scapula', 369, 277, 'L'], ['Trapèze', 470, 236, 'R']] },
      pre: ['Nuque', 'Côté du cou', 'Descend dans l\'épaule', 'Descend dans le bras'],
      ges: ['Tourner la tête', 'Regarder un écran', 'Lever les bras', 'Conduire'] },
    epaule: { n: 'Épaule', pl: 'Les deux épaules', f: 1, th: 'epaule', w: 440, e: [252, 330, 60, 82, 25],
      m: [['Trapèze', 300, 262], ['Deltoïde', 238, 348], ['Grand pectoral', 330, 372]],
      mg: [['Trapèze', 549, 262], ['Clavicule', 508, 288], ['Articulation de l\'épaule', 594, 306]],
      b: { w: 440, e: [275, 385, 80, 84, 0], m: [['Supra-épineux', 293, 324], ['Petit rond', 237, 376], ['Infra-épineux', 296, 399], ['Grand rond', 282, 446]],
        e2: [575, 385, 78, 86, 0], m2: [['Trapèze', 503, 311], ['Deltoïde', 605, 360]] },
      pre: ['Devant', 'Sur le côté', 'Derrière', 'Descend dans le bras'],
      ges: ['Lever le bras', 'Dormir sur ce côté', 'S\'habiller', 'Porter', 'Lancer'] },
    hautdos: { n: 'Haut du dos', mid: 1, th: 'dos',
      b: { w: 560, e: [418, 400, 95, 110, 0], m: [['Rhomboïdes', 402, 307, 'L'], ['Colonne vertébrale', 410, 470, 'L'], ['Trapèze', 470, 400, 'R'], ['Grand dorsal', 520, 520, 'R']] },
      pre: ['Entre les omoplates', 'Sur la colonne', 'Sur l\'omoplate', 'Fait le tour des côtes'],
      ges: ['Rester assis', 'Respirer à fond', 'Tourner le buste', 'Porter', 'Lever les bras'] },
    poitrine: { n: 'Poitrine', mid: 1, th: 'souffle', w: 560, e: [425, 392, 118, 92, 0],
      m: [['Grand pectoral', 348, 378, 'L'], ['Sternum', 427, 420, 'L'], ['Côtes et intercostaux', 495, 410, 'R']],
      pre: ['Sternum', 'Côtes', 'Gêne pour respirer', 'Toux, encombrement'],
      ges: ['Respirer à fond', 'Tousser', 'Faire un effort', 'Porter'],
      alert: 'Une douleur dans la poitrine, surtout à l\'effort ou avec un essoufflement, doit être vue sans attendre : appelez le 15.' },
    bras: { n: 'Bras', pl: 'Les deux bras', th: 'bras', w: 440, e: [226, 488, 40, 80, 15],
      m: [['Biceps', 238, 470], ['Épicondyle (coude)', 194, 546]],
      b: { w: 440, e: [212, 482, 40, 86, 12], m: [['Triceps brachial', 222, 499], ['Olécrane (pointe du coude)', 207, 570]],
        e2: [618, 482, 40, 86, -5], m2: [['Triceps brachial', 627, 499], ['Olécrane (pointe du coude)', 612, 568]] },
      pre: ['Devant, biceps', 'Arrière du bras', 'Coude, côté externe', 'Coude, côté interne', 'Pli du coude'],
      ges: ['Porter', 'Serrer, visser', 'Tendre le bras', 'Taper au clavier'] },
    avantbras: { n: 'Avant-bras', pl: 'Les deux avant-bras', th: 'bras', w: 440, e: [162, 645, 38, 96, 24],
      m: [['Brachio-radial', 160, 596], ['Fléchisseurs du poignet', 200, 626]],
      b: { w: 440, e: [170, 690, 38, 100, 17], m: [['Brachio-radial', 175, 579], ['Extenseurs du poignet', 163, 613], ['Extenseur des doigts', 182, 652], ['Fléchisseur ulnaire du carpe', 191, 714]],
        e2: [665, 685, 38, 100, -18], m2: [['Brachio-radial', 645, 579], ['Extenseurs du poignet', 660, 613], ['Extenseur des doigts', 643, 652], ['Fléchisseur ulnaire du carpe', 639, 714]] },
      pre: ['Face avant', 'Face arrière', 'Côté du pouce', 'Côté du petit doigt'],
      ges: ['Serrer, visser', 'Taper au clavier', 'Porter', 'Tourner une poignée'] },
    main: { n: 'Main', pl: 'Les deux mains', f: 1, th: 'bras', w: 400, e: [92, 818, 60, 92, 12],
      m: [['Canal carpien', 118, 758], ['Éminence thénar', 80, 778], ['Doigts', 95, 875]],
      b: { w: 400, e: [95, 855, 62, 88, 24], m: [['Poignet', 144, 785], ['Tendons extenseurs', 114, 825], ['Doigts', 89, 905]] },
      pre: ['Poignet', 'Pouce', 'Paume', 'Doigts', 'Dos de la main'],
      ges: ['Saisir, serrer', 'Écrire', 'Taper au clavier', 'Ouvrir un pot', 'S\'appuyer dessus'] },
    basdos: { n: 'Bas du dos', mid: 1, th: 'dos',
      b: { w: 560, e: [420, 640, 105, 95, 0], m: [['Oblique externe', 298, 628, 'L'], ['Fascia thoraco-lombaire', 385, 640, 'L'], ['Grand dorsal', 474, 566, 'R'], ['Vertèbres lombaires', 410, 650, 'R'], ['Crête iliaque', 521, 668, 'R']] },
      pre: ['Sur la colonne', 'À côté de la colonne', 'Descend dans la fesse', 'Descend dans la jambe'],
      ges: ['Rester assis', 'Se pencher en avant', 'Porter une charge', 'Se relever', 'Marcher longtemps', 'Tousser, éternuer'],
      alert: 'Mal au dos avec une perte de force dans une jambe, un engourdissement entre les cuisses ou des troubles urinaires : appelez le 15.' },
    tronc: { n: 'Ventre', mid: 1, th: 'dos', w: 560, e: [425, 612, 118, 126, 0],
      m: [['Grand droit de l\'abdomen', 402, 572, 'L'], ['Oblique externe', 322, 600, 'L'], ['Crête iliaque', 553, 668, 'R']],
      pre: ['Au-dessus du nombril', 'Sous le nombril', 'Sur le côté', 'Cicatrice d\'opération'],
      ges: ['Se redresser', 'Tousser, éternuer', 'Porter une charge', 'Se tourner dans le lit'],
      alert: 'Un mal de ventre avec de la fièvre, des vomissements, ou qui s\'aggrave, doit être vu par un médecin.',
      tip: 'Mal au dos ? Retournez la planche avec le bouton « Dos ».' },
    hanche: { n: 'Hanche', pl: 'Les deux hanches', f: 1, th: 'hanche', w: 460, e: [340, 745, 46, 86, -40],
      m: [['Tenseur du fascia lata', 293, 722], ['Pli de l\'aine', 366, 750], ['Adducteurs', 397, 815]],
      pre: ['Aine', 'Côté de la hanche', 'Fesse', 'Haut de la cuisse'],
      ges: ['Marcher', 'Monter les escaliers', 'Se lever d\'une chaise', 'Croiser les jambes', 'Dormir sur ce côté'] },
    fesse: { n: 'Fesse', pl: 'Les deux fesses', f: 1, th: 'dos',
      b: { w: 460, e: [345, 748, 62, 62, 0], m: [['Moyen fessier', 327, 701], ['Grand fessier', 361, 757]],
        e2: [505, 748, 62, 62, 0], m2: [['Petit fessier', 530, 736], ['Muscles jumeaux', 506, 780]] },
      pre: ['Au milieu de la fesse', 'En haut, sous la ceinture', 'Au pli de la fesse', 'Descend dans la jambe'],
      ges: ['Rester assis', 'Marcher', 'Monter les escaliers', 'Se pencher en avant', 'Dormir sur ce côté'] },
    cuisse: { n: 'Cuisse', pl: 'Les deux cuisses', f: 1, th: 'sport', w: 500, e: [345, 905, 58, 120, -8],
      m: [['Droit fémoral', 330, 880], ['Vaste latéral', 294, 955], ['Vaste médial', 386, 1005]],
      b: { w: 500, e: [352, 930, 52, 105, 0], m: [['Semi-membraneux', 372, 934], ['Gracile', 394, 917]],
        e2: [490, 930, 52, 105, 0], m2: [['Biceps fémoral', 495, 906], ['Semi-tendineux', 472, 929]] },
      pre: ['Devant', 'Arrière, ischio-jambiers', 'Intérieur', 'Extérieur'],
      ges: ['Courir', 'Sprinter, sauter', 'Monter les escaliers', 'S\'étirer'] },
    genou: { n: 'Genou', pl: 'Les deux genoux', th: 'genou', w: 400, e: [357, 1070, 46, 56, 0],
      m: [['Vaste médial', 386, 1008], ['Rotule', 354, 1066], ['Tendon rotulien', 357, 1108], ['Patte d\'oie', 386, 1120]],
      b: { w: 400, e: [350, 1060, 42, 50, 0], m: [['Semi-membraneux', 372, 1000], ['Creux poplité', 350, 1062]],
        e2: [481, 1060, 42, 50, 0], m2: [['Biceps fémoral', 505, 1005], ['Creux poplité', 481, 1062], ['Gastrocnémien (mollet)', 476, 1096]] },
      pre: ['Devant, rotule', 'Intérieur', 'Extérieur', 'Derrière', 'Genou gonflé', 'Se dérobe, se bloque'],
      ges: ['Monter les escaliers', 'Descendre les escaliers', 'S\'accroupir', 'Courir', 'Rester assis longtemps', 'Se relever'] },
    jambe: { n: 'Jambe', pl: 'Les deux jambes', f: 1, th: 'sport', w: 460, e: [344, 1240, 46, 120, 0],
      m: [['Gastrocnémien (mollet)', 386, 1172], ['Tibial antérieur', 335, 1218], ['Long fibulaire', 305, 1262]],
      b: { w: 460, e: [352, 1205, 46, 112, 0], m: [['Long fibulaire', 318, 1163], ['Tibial postérieur', 348, 1199]],
        e2: [478, 1200, 44, 112, 0], m2: [['Gastrocnémien (mollet)', 511, 1087], ['Soléaire', 493, 1213], ['Tendon d\'Achille', 484, 1300]] },
      pre: ['Mollet', 'Tibia, devant', 'Côté externe', 'Côté interne'],
      ges: ['Marcher', 'Courir', 'Sauter', 'Monter sur la pointe des pieds'] },
    cheville: { n: 'Cheville', pl: 'Les deux chevilles', f: 1, th: 'cheville', w: 420, e: [352, 1462, 50, 102, 0],
      m: [['Malléole externe', 331, 1404], ['Malléole interne', 386, 1416], ['Tendons extenseurs', 356, 1478]],
      b: { w: 420, e: [362, 1440, 42, 115, 0], m: [['Tendons fléchisseurs', 362, 1372]],
        e2: [482, 1415, 42, 130, 0], m2: [['Tendon d\'Achille', 484, 1330]] },
      pre: ['Côté externe', 'Côté interne', 'Talon', 'Tendon d\'Achille', 'Voûte plantaire', 'Orteils'],
      ges: ['Poser le pied', 'Premiers pas du matin', 'Marcher', 'Courir', 'Terrain irrégulier'] },
  };
  const TYPES = ['Sourde', 'Vive (coup de couteau)', 'Brûlure', 'Décharge électrique', 'Fourmillements', 'Raideur', 'Ça lance'];
  const MOMENTS = ['Au réveil', 'En bougeant', 'Au repos', 'La nuit', 'En fin de journée', 'Tout le temps'];
  const DUREES = ['Moins d\'une semaine', '1 à 6 semaines', '6 semaines à 3 mois', 'Plus de 3 mois'];
  const ORIGINES = ['Après une chute ou un choc', 'Après un effort ou le sport', 'Après une opération', 'Sans raison précise'];

  // Une zone par côté pour les membres, une seule pour la tête, le cou et le tronc, sur chaque planche (f : face, b : dos)
  const ZONES = {};
  let view = 'f';
  const inView = (k, v = view) => !!(v === 'b' ? ZT[k].b : ZT[k].e);
  for (const k in ZT) {
    const t = ZT[k];
    for (const v of ['f', 'b']) {
      const g = v === 'b' ? t.b : t.e && { w: t.w, e: t.e, m: t.m, m2: t.mg }, p = v === 'b' ? 'b-' : '';
      if (!g) continue;
      const add = (side, im, e, m) => { const id = p + k + (side === 'mid' ? '' : '-' + side); ZONES[id] = { id, k, v, side, im, w: g.w, e, m }; };
      if (t.mid) { add('mid', 0, g.e, g.m); continue; }
      // côté gauche de l'image : droite du patient de face, gauche de dos ; im = côté de l'image (−1 gauche, 1 droite)
      const [cx, cy, rx, ry, rot] = g.e, flip = c => c && (c === 'L' ? 'R' : 'L');
      add(v === 'b' ? 'g' : 'd', -1, g.e, g.m.map(([n, x, y, c]) => [n, x, y, c || 'L']));
      add(v === 'b' ? 'd' : 'g', 1, g.e2 || [MIR - cx, cy, rx, ry, -rot],
        (g.m2 || g.m.map(([n, x, y, c]) => [n, MIR - x, y, flip(c)])).map(([n, x, y, c]) => [n, x, y, c || 'R']));
    }
  }
  // Zone d'une partie du corps sur la planche montrée, ou sur l'autre si elle n'existe que là
  const zoneId = (k, s, v = view) => {
    const t = ZT[k], w = inView(k, v) ? v : v === 'b' ? 'f' : 'b';
    return (w === 'b' ? 'b-' : '') + k + (t.mid ? '' : s === 'g' ? '-g' : '-d');
  };
  const zname = (k, s) => {
    const t = ZT[k];
    if (t.mid) return t.n + ({ d: ', côté droit', g: ', côté gauche', both: ', des deux côtés' }[s] || '');
    return s === 'both' ? t.pl : `${t.n} ${s === 'g' ? 'gauche' : t.f ? 'droite' : 'droit'}`;
  };

  const svg = $('plate-svg'), fig = $('plate'), tabs = $('soin-tabs');
  if (svg && fig && tabs) {
    // Voile blanc percé d'un halo flou : la zone survolée ou agrandie ressort, le reste pâlit
    svg.insertAdjacentHTML('afterbegin', `<defs>
      <filter id="spot-blur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="18"/></filter>
      <mask id="spot-mask" maskUnits="userSpaceOnUse" x="-60" y="-60" width="972" height="1714">
        <rect x="-60" y="-60" width="972" height="1714" fill="#fff"/><ellipse id="spot" fill="#000" filter="url(#spot-blur)"/></mask></defs>`);
    svg.insertAdjacentHTML('beforeend', '<rect class="veil" x="0" y="0" width="852" height="1594" mask="url(#spot-mask)"/><g class="pins"></g>');
    const ORDER = {   // grandes zones d'abord : les petites passent dessus
      f: ['tronc', 'poitrine', 'cou', 'tete', 'cuisse', 'jambe', 'hanche', 'epaule', 'bras', 'avantbras', 'main', 'genou', 'cheville'],
      b: ['hautdos', 'basdos', 'cou', 'tete', 'fesse', 'cuisse', 'jambe', 'epaule', 'bras', 'avantbras', 'main', 'genou', 'cheville'] };
    for (const v of ['f', 'b']) {
      const hz = svgEl('g', { class: 'hzs', 'data-v': v });
      for (const k of ORDER[v])
        for (const z of Object.values(ZONES)) if (z.k === k && z.v === v) {
          const [cx, cy, rx, ry, rot] = z.e;
          hz.append(svgEl('ellipse', { class: 'hz', 'data-z': z.id, cx, cy, rx, ry, transform: `rotate(${rot} ${cx} ${cy})` }));
        }
      svg.append(hz);
    }

    // Annotations manuscrites de chaque planche : colonne à gauche (texte calé à droite) et à droite de la figure,
    // espacées d'au moins 150
    const LX = -24, RX = 876;
    const ANNOS = SOINS.flatMap(s => (s.at || []).map(([ax, ay, side, z]) => ({ s, ax, ay, side, z, v: ZONES[z].v })));
    for (const v of ['f', 'b']) for (const side of ['L', 'R']) {
      let last = -1e9;
      for (const a of ANNOS.filter(a => a.v === v && a.side === side).sort((a, b) => a.ay - b.ay)) { a.ly = Math.max(a.ay + 20, last + 150); last = a.ly; }
    }
    svg.insertAdjacentHTML('beforeend', ANNOS.map(({ s, ax, ay, side, z, v, ly }) => {
      const left = side === 'L', x0 = left ? LX + 14 : RX - 14;
      return `<g class="anno" data-v="${v}" data-th="${s.id}" data-z="${z}" tabindex="0" role="button" aria-label="${esc(s.tab)} : agrandir et voir le soin">
        <path d="M${x0} ${ly - 20}H${left ? x0 + 40 : x0 - 40}L${ax} ${ay}"/>
        <circle class="dot" cx="${ax}" cy="${ay}" r="8"/>
        <text x="${left ? LX : RX}" y="${ly}" text-anchor="${left ? 'end' : 'start'}">${esc(s.tab)}</text></g>`;
    }).join('') + '<g class="mlab"></g>');

    const spotE = $('spot'), veil = svg.querySelector('.veil'), pins = svg.querySelector('.pins'), mlab = svg.querySelector('.mlab');
    const tip = $('plate-tip'), title = $('plate-title'), reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const hint = $('plate-hint'), vsel = $('plate-view');
    let vb = BASE.slice(), raf = 0, zoomed = null, cur = null, theme = 'genou', mode = 'soin', turning = false;

    // Zoom : on anime la viewBox (même proportion que la planche entière, donc sans saut de mise en page)
    const setVB = b => { vb = b; svg.setAttribute('viewBox', b.map(v => Math.round(v * 100) / 100).join(' ')); };
    const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
    const tween = (to, done) => {
      cancelAnimationFrame(raf);
      const from = vb.slice(), t0 = performance.now(), D = reduce.matches ? 1 : 750;
      const step = now => {
        const k = Math.min(1, (now - t0) / D), e = ease(k);
        setVB(from.map((v, i) => v + (to[i] - v) * e));
        if (k < 1) raf = requestAnimationFrame(step); else if (done) done();
      };
      raf = requestAnimationFrame(step);
    };
    const boxOf = z => {   // cadre centré sur la zone, décalé vers l'extérieur pour laisser la place aux noms
      const w = z.w, h = w * ASP, [cx, cy] = z.e;
      return [cx + z.im * .1 * w - w / 2, cy - h / 2, w, h];
    };
    const spot = z => {
      if (z) {
        const [cx, cy, rx, ry, rot] = z.e;
        for (const [a, v] of [['cx', cx], ['cy', cy], ['rx', rx * 1.25], ['ry', ry * 1.2], ['transform', `rotate(${rot} ${cx} ${cy})`]]) spotE.setAttribute(a, v);
      }
      veil.classList.toggle('on', !!z);
    };

    // Noms des muscles : colonnes au bord du cadre, filets jusqu'au muscle, taille de texte constante à l'écran
    const drawLabels = () => {
      mlab.replaceChildren(); mlab.classList.remove('in');
      const z = ZONES[zoomed], r = svg.getBoundingClientRect();
      if (!z || !r.width) return;
      const s = Math.min(r.width / vb[2], r.height / vb[3]);
      const W = r.width / s, H = r.height / s, x0 = vb[0] - (W - vb[2]) / 2, y0 = vb[1] - (H - vb[3]) / 2;
      const fs = (r.width < 560 ? 12 : 13.5) / s, pad = 14 / s, sp = fs * 2.2, top = y0 + 64 / s, bot = y0 + H - fs * 1.5;
      for (const side of ['L', 'R']) {
        const ms = z.m.filter(m => m[3] === side).sort((a, b) => a[2] - b[2]), ys = [];
        ms.forEach((m, i) => ys.push(Math.max(m[2], i ? ys[i - 1] + sp : top)));
        for (let i = ys.length - 1; i >= 0; i--) ys[i] = Math.min(ys[i], i === ys.length - 1 ? bot : ys[i + 1] - sp);
        ms.forEach(([name, ax, ay], i) => {
          const L = side === 'L', ly = ys[i], tx = L ? x0 + pad : x0 + W - pad;
          const t = svgEl('text', { x: tx, y: ly, dy: '.35em', 'text-anchor': L ? 'start' : 'end', 'font-size': fs, 'stroke-width': fs * .34 });
          t.textContent = name; mlab.append(t);
          const x1 = tx + (L ? 1 : -1) * (t.getComputedTextLength() + fs * .6);
          if (L ? x1 < ax - fs : x1 > ax + fs) {
            const xm = ax - (L ? 1 : -1) * Math.min(Math.abs(ax - x1) * .4, 36 / s);
            mlab.prepend(svgEl('path', { d: `M${x1} ${ly}H${xm}L${ax} ${ay}` }));
          }
          mlab.append(svgEl('circle', { cx: ax, cy: ay, r: fs * .32 }));
        });
      }
      requestAnimationFrame(() => mlab.classList.add('in'));
    };
    const zoomTo = id => {
      const z = ZONES[id];
      if (z.v !== view) { turn(z.v, id); return; }
      zoomed = id; fig.classList.add('zoomed'); mlab.replaceChildren(); spot(z);
      title.textContent = zname(z.k, z.side);
      tween(boxOf(z), drawLabels);
    };
    const zoomOut = () => {
      if (!zoomed || turning) return;
      zoomed = null; fig.classList.remove('zoomed'); mlab.replaceChildren(); spot(null); title.textContent = '';
      tween(BASE.slice());
    };

    // Retourner la planche (face ↔ dos) : demi-tour en deux temps, la planche change quand elle est de profil.
    // id = zone à montrer ensuite ; sans id, une zone agrandie reste agrandie si elle existe de l'autre côté.
    const SRC = { f: 'img/ecorche-face.webp', b: 'img/ecorche-dos.webp' }, ready = {};
    const load = v => ready[v] || (ready[v] = (() => { const i = new Image(); i.src = SRC[v]; return i.decode().catch(() => {}); })());
    const turn = (v, id) => {
      if (turning || v === view) return;
      if (!id && zoomed && inView(ZONES[zoomed].k, v)) id = zoneId(ZONES[zoomed].k, ZONES[zoomed].side, v);
      turning = true; tip.classList.remove('on');
      for (const b of vsel.children) { const on = b.dataset.v === v; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }
      const swap = () => {
        view = v; fig.dataset.view = v; cancelAnimationFrame(raf); mlab.replaceChildren();
        svg.setAttribute('aria-label', `Planche anatomique : muscles du corps humain, vue de ${v === 'b' ? 'dos' : 'face'}. Choisissez une zone pour l'agrandir.`);
        hint.textContent = v === 'b' ? 'Choisissez une zone pour l\'agrandir. Vue de dos : votre droite est à droite.'
          : 'Choisissez une zone pour l\'agrandir. La planche vous fait face : votre droite est à gauche.';
        const z = id && ZONES[id];
        if (z) {
          if (cur && ZONES[cur].k === z.k) cur = id;
          zoomed = id; fig.classList.add('zoomed'); spot(z); title.textContent = zname(z.k, z.side); setVB(boxOf(z));
        } else {
          zoomed = null; fig.classList.remove('zoomed'); spot(null); title.textContent = ''; setVB(BASE.slice());
        }
        drawPins();
      };
      const end = () => { turning = false; if (zoomed) drawLabels(); };
      load(v).then(() => {
        if (reduce.matches || !svg.animate) { swap(); end(); return; }
        const d = v === 'b' ? 1 : -1, P = 'perspective(2400px) rotateY(';
        const a = svg.animate([{ transform: `${P}0deg)` }, { transform: `${P}${90 * d}deg)` }], { duration: 240, easing: 'cubic-bezier(.55,0,1,.45)', fill: 'forwards' });
        a.onfinish = () => {
          swap();
          const b = svg.animate([{ transform: `${P}${-90 * d}deg)` }, { transform: `${P}0deg)` }], { duration: 360, easing: 'cubic-bezier(0,.55,.45,1)' });
          a.cancel(); b.onfinish = b.oncancel = end;
        };
      });
    };

    // Fiche de soin
    const showTheme = id => {
      const s = SOINS.find(x => x.id === id);
      if (!s) return;
      theme = id;
      $('soin-tag').textContent = s.tag; $('soin-title').textContent = s.title; $('soin-text').textContent = s.text;
      $('soin-items').innerHTML = s.items.map(([k, v]) => `<li><b>${esc(k)}</b><span>${esc(v)}</span></li>`).join('');
      for (const g of svg.querySelectorAll('.anno')) g.classList.toggle('on', g.dataset.th === id);
      for (const b of tabs.children) b.setAttribute('aria-pressed', b.dataset.id === id);
    };

    // Choisir une zone : zoom, puis fiche de soin ou questionnaire selon l'onglet ouvert
    const pick = id => {
      const z = ZONES[id];
      if (!z || turning) return;
      cur = id; zoomTo(id);
      if (mode === 'soin') { showTheme(ZT[z.k].th); return; }
      const n = entry(z.k);
      if (ZT[z.k].mid) n.side = n.side || 'mid'; else if (n.side !== 'both') n.side = z.side;
      renderPain();
    };

    const zoneAt = e => { const h = e.target.closest('.hz, .anno, .pin'); return h ? ZONES[h.dataset.z] : null; };
    svg.addEventListener('pointermove', e => {
      const z = e.pointerType === 'mouse' ? zoneAt(e) : null;
      if (!zoomed) spot(z);
      if (!z || z.id === zoomed) { tip.classList.remove('on'); return; }
      const fr = fig.getBoundingClientRect();
      tip.textContent = zname(z.k, z.side);
      tip.style.left = `${e.clientX - fr.left}px`; tip.style.top = `${e.clientY - fr.top}px`;
      tip.classList.add('on');
    });
    svg.addEventListener('pointerleave', () => { tip.classList.remove('on'); if (!zoomed) spot(null); });
    svg.addEventListener('click', e => { const z = zoneAt(e); if (z) { tip.classList.remove('on'); pick(z.id); } });
    svg.addEventListener('keydown', e => {
      const a = e.target.closest('.anno');
      if (a && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(a.dataset.z); }
    });
    $('plate-back').addEventListener('click', zoomOut);
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && zoomed) zoomOut(); });
    let rt = 0;
    addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => { if (zoomed) drawLabels(); else drawPins(); }, 150); });

    tabs.innerHTML = SOINS.map(s => `<button type="button" data-id="${s.id}" aria-pressed="false">${esc(s.tab)}</button>`).join('');
    tabs.addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(SOINS.find(s => s.id === b.dataset.id).z); });

    // Onglets « Le soin » / « Décrire ma douleur »
    const tabS = $('tab-soin'), tabD = $('tab-douleur'), panS = $('panel-soin'), panD = $('panel-douleur');
    const setMode = m => {
      mode = m;
      for (const [b, p, on] of [[tabS, panS, m === 'soin'], [tabD, panD, m === 'douleur']]) { b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; p.hidden = !on; }
      if (m === 'douleur') renderPain(); else if (cur) showTheme(ZT[ZONES[cur].k].th);
    };
    tabS.addEventListener('click', () => setMode('soin'));
    tabD.addEventListener('click', () => setMode('douleur'));
    for (const b of [tabS, tabD]) b.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault(); const o = b === tabS ? tabD : tabS; o.focus(); o.click();
    });
    $('to-pain').addEventListener('click', () => { if (!cur) pick(SOINS.find(s => s.id === theme).z); setMode('douleur'); });

    // Décrire sa douleur : une fiche par zone, gardée seulement en mémoire dans la page
    const notes = {};
    const entry = k => notes[k] || (notes[k] = { side: null, pre: [], v: null, ty: [], mo: [], ge: [], du: null, or: null });
    const has = n => !!n && (n.v !== null || !!n.du || !!n.or || ['pre', 'ty', 'mo', 'ge'].some(g => n[g].length > 0));
    const filled = () => Object.keys(ZT).filter(k => has(notes[k]));
    const chipsHTML = (g, arr) => arr.map(v => `<button type="button" class="chip" data-g="${g}" data-v="${esc(v)}" aria-pressed="false">${esc(v)}</button>`).join('');
    const box = g => panD.querySelector(`.chips[data-g="${g}"]`);
    box('ty').innerHTML = chipsHTML('ty', TYPES); box('mo').innerHTML = chipsHTML('mo', MOMENTS);
    box('du').innerHTML = chipsHTML('du', DUREES); box('or').innerHTML = chipsHTML('or', ORIGINES);
    const zsel = $('pain-zone');
    zsel.insertAdjacentHTML('beforeend', Object.keys(ZT).map(k => `<option value="${k}">${esc(ZT[k].n)}</option>`).join(''));
    zsel.addEventListener('change', () => {
      const k = zsel.value;
      if (k) pick(zoneId(k, notes[k] && notes[k].side === 'g' ? 'g' : 'd'));
    });

    const rg = $('pain-range'), out = $('pain-out');
    const word = v => v === 0 ? 'aucune douleur' : v <= 3 ? 'légère' : v <= 6 ? 'modérée' : v <= 9 ? 'intense' : 'la pire imaginable';
    const setRange = v => {
      rg.value = v ?? 0; rg.classList.toggle('unset', v === null); rg.style.setProperty('--p', `${(v ?? 0) * 10}%`);
      out.textContent = v === null ? 'à indiquer' : `${v}/10 · ${word(v)}`;
      rg.setAttribute('aria-valuetext', v === null ? 'non indiquée' : `${v} sur 10, ${word(v)}`);
    };
    rg.addEventListener('input', () => { if (!cur) return; entry(ZONES[cur].k).v = +rg.value; setRange(+rg.value); renderNote(); });

    let shown = null;
    const renderPain = () => {
      const z = cur && ZONES[cur];
      $('pain-empty').hidden = !!z; $('pain-body').hidden = !z; zsel.value = z ? z.k : '';
      if (z) {
        const k = z.k, t = ZT[k], n = entry(k);
        if (!n.side) n.side = t.mid ? 'mid' : z.side;
        $('pain-name').textContent = zname(k, n.side);
        if (shown !== k) {
          shown = k;
          box('pre').innerHTML = chipsHTML('pre', t.pre); box('ge').innerHTML = chipsHTML('ge', t.ges);
          const sides = t.mid ? [['mid', 'Au milieu'], ['d', 'Côté droit'], ['g', 'Côté gauche'], ['both', 'Les deux côtés']] : [['d', 'Côté droit'], ['g', 'Côté gauche'], ['both', 'Les deux']];
          $('pain-side').innerHTML = sides.map(([v, l]) => `<button type="button" role="radio" data-v="${v}" aria-checked="false">${l}</button>`).join('');
        }
        for (const b of $('pain-side').children) b.setAttribute('aria-checked', b.dataset.v === n.side);
        const al = $('pain-alert'), ti = $('pain-tip');
        al.hidden = !t.alert; al.textContent = t.alert || ''; ti.hidden = !t.tip; ti.textContent = t.tip || '';
        for (const c of panD.querySelectorAll('.chip')) {
          const g = c.dataset.g, v = c.dataset.v;
          c.setAttribute('aria-pressed', Array.isArray(n[g]) ? n[g].includes(v) : n[g] === v);
        }
        setRange(n.v);
      }
      renderNote();
    };
    panD.addEventListener('click', e => {
      const c = e.target.closest('.chip'), sd = e.target.closest('#pain-side [role=radio]');
      if (!cur || (!c && !sd)) return;
      const k = ZONES[cur].k, n = entry(k);
      if (c) {
        const g = c.dataset.g, v = c.dataset.v;
        if (Array.isArray(n[g])) { const i = n[g].indexOf(v); if (i < 0) n[g].push(v); else n[g].splice(i, 1); } else n[g] = n[g] === v ? null : v;
        renderPain();
      } else {
        n.side = sd.dataset.v;
        if (!ZT[k].mid && n.side !== 'both' && ZONES[cur].side !== n.side) pick(zoneId(k, n.side)); else renderPain();
      }
    });

    // La note : lignes lisibles pour le kiné, dans l'ordre des listes
    const lines = k => {
      const n = notes[k], t = ZT[k], o = (g, src) => src.filter(v => n[g].includes(v)).map(lc).join(', '), rows = [];
      if (n.v !== null) rows.push(['Intensité', `${n.v}/10 (${word(n.v)})`]);
      if (n.ty.length) rows.push(['Type', o('ty', TYPES)]);
      if (n.mo.length) rows.push(['Quand', o('mo', MOMENTS)]);
      if (n.ge.length) rows.push(['Gestes', o('ge', t.ges)]);
      if (n.du) rows.push(['Depuis', lc(n.du)]);
      if (n.or) rows.push(['Début', lc(n.or)]);
      return { head: zname(k, n.side) + (n.pre.length ? ` : ${o('pre', t.pre)}` : ''), rows };
    };
    const noteText = () => `Ma douleur, notée le ${new Date().toLocaleDateString('fr-FR')}\n\n` + filled().map(k => {
      const { head, rows } = lines(k);
      return [head, ...rows.map(([a, b]) => `– ${a} : ${b}`)].join('\n');
    }).join('\n\n');
    const copyBtn = $('note-copy'), share = $('note-share'), clear = $('note-clear');
    const renderNote = () => {
      const ks = filled();
      $('note-list').innerHTML = ks.length ? ks.map(k => {
        const { head, rows } = lines(k);
        return `<div class="note-item"><p class="nh">${esc(head)}</p>${rows.length ? `<dl>${rows.map(([a, b]) => `<dt>${a}</dt><dd>${esc(b)}</dd>`).join('')}</dl>` : ''}
          <button type="button" class="note-del" data-k="${k}" aria-label="Retirer ${esc(zname(k, notes[k].side))} de la note">Retirer</button></div>`;
      }).join('') : '<p class="note-empty">Vos réponses s\'ajoutent ici, zone par zone. Vous pourrez ensuite copier la note et la montrer au kiné.</p>';
      $('note-count').textContent = ks.length ? `${ks.length} zone${ks.length > 1 ? 's' : ''}` : '';
      copyBtn.disabled = clear.disabled = share.disabled = !ks.length;
      drawPins();
    };
    // Points rouges sur la planche entière, d'autant plus gros que la douleur est forte (taille fixe à l'écran)
    const drawPins = () => {
      pins.replaceChildren();
      const u = BASE[2] / (svg.getBoundingClientRect().width || 600);
      for (const k of filled().filter(k => inView(k))) {
        const n = notes[k], t = ZT[k], r = (6 + (n.v ?? 3) * .5) * u;
        // côté d'une zone du milieu : à gauche de l'image pour la droite du patient de face, à droite de dos
        const off = t.mid ? ({ d: -36, g: 36 }[n.side] || 0) * (view === 'b' ? -1 : 1) : 0;
        for (const id of t.mid ? [zoneId(k)] : n.side === 'both' ? [zoneId(k, 'd'), zoneId(k, 'g')] : [zoneId(k, n.side)]) {
          const [cx, cy] = ZONES[id].e, x = cx + off, g = svgEl('g', { class: 'pin', 'data-z': id });
          g.append(svgEl('circle', { class: 'halo', cx: x, cy, r: r * 2 }), svgEl('circle', { cx: x, cy, r }));
          pins.append(g);
        }
      }
    };
    $('note-list').addEventListener('click', e => {
      const b = e.target.closest('.note-del');
      if (!b) return;
      delete notes[b.dataset.k];
      renderPain();
    });

    const flash = (b, txt) => {
      b.dataset.label = b.dataset.label || b.textContent; b.textContent = txt;
      clearTimeout(b._t); b._t = setTimeout(() => { b.textContent = b.dataset.label; }, 2200);
    };
    const copy = async text => {
      try { await navigator.clipboard.writeText(text); return true; } catch { /* repli ci-dessous */ }
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.append(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch { ok = false; }
      ta.remove(); return ok;
    };
    copyBtn.addEventListener('click', async () => {
      if (await copy(noteText())) { flash(copyBtn, 'Note copiée'); return; }
      const r = document.createRange(); r.selectNodeContents($('note-list'));
      getSelection().removeAllRanges(); getSelection().addRange(r); flash(copyBtn, 'Texte sélectionné');
    });
    if (navigator.share && matchMedia('(pointer: coarse)').matches) share.hidden = false;
    share.addEventListener('click', async () => {
      try { await navigator.share({ title: 'Ma douleur', text: noteText() }); }
      catch (err) { if (err.name !== 'AbortError' && await copy(noteText())) flash(copyBtn, 'Note copiée'); }
    });
    clear.addEventListener('click', () => { for (const k in notes) delete notes[k]; renderPain(); flash(clear, 'Note effacée'); });

    // Bouton Face / Dos (boutons radio : flèches pour passer de l'un à l'autre)
    vsel.addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (b) turn(b.dataset.v); });
    vsel.addEventListener('keydown', e => {
      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
      e.preventDefault(); const v = view === 'b' ? 'f' : 'b'; turn(v); vsel.querySelector(`[data-v="${v}"]`).focus();
    });
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { load('b'); io.disconnect(); } }, { rootMargin: '400px' });
      io.observe(fig);
    } else load('b');

    showTheme('genou');
    renderNote();
  }

  // Horaires : le jour en cours ressort (lundi = 0)
  const today = (new Date().getDay() + 6) % 7, row = document.querySelector(`#hours li[data-d="${today}"]`);
  if (row) { row.classList.add('today'); row.querySelector('.d').textContent += ' · aujourd\'hui'; }
}
