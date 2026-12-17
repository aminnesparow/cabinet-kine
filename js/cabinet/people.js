// Les personnes de la maquette : chacune a sa silhouette, sa peau, ses cheveux et sa tenue.
// sex f|m · h taille (échelle) · b carrure · bd ventre · skin peau
// hair + hs coupe : short, buzz, curly, ponytail, bun, long, bob, fringe (calvitie et couronne) · beard barbe
// top + tt haut : tee (manches courtes), tank (débardeur), long (manches longues), bare (dos nu)
// bot + bt bas : long, shorts, capri (corsaire) · shoe chaussures · sock chaussettes
export const PEOPLE = {
  // Les deux kinés : Hugo en tunique blanche (box 3), Camille en polo bordeaux (grande salle)
  kineA: { sex: 'm', h: 1.04, b: 1.04, skin: '#c99470', hair: '#2b1e17', hs: 'short', beard: '#2b1e17', top: '#f7f7f5', tt: 'tee', bot: '#1f2a40', bt: 'long', shoe: '#f2f2f0' },
  kineB: { sex: 'f', h: 1, b: .97, skin: '#efc8aa', hair: '#7a3f24', hs: 'ponytail', top: '#8e3a33', tt: 'tee', bot: '#1e1f22', bt: 'long', shoe: '#f2f2f0' },

  // Grande salle
  p1: { sex: 'm', h: 1.03, b: 1.1, skin: '#e2b593', hair: '#4a3426', hs: 'short', top: '#2f3e56', tt: 'tee', bot: '#62666d', bt: 'long', shoe: '#ececea' },                                  // presse
  p2: { sex: 'f', h: .98, b: .95, skin: '#a8714b', hair: '#1e1612', hs: 'bun', top: '#d7a1a4', tt: 'tank', bot: '#222326', bt: 'long', shoe: '#f2f2f0' },                                     // quadriceps
  p3: { sex: 'm', h: 1, b: 1.06, bd: 1.14, skin: '#edc9b0', hair: '#d9d6d1', hs: 'fringe', top: '#8fb0c9', tt: 'tee', bot: '#c9b99d', bt: 'long', shoe: '#3b3b3d' },                      // tapis de marche
  p4: { sex: 'f', h: 1, b: .92, skin: '#f1d0b6', hair: '#d0ad75', hs: 'ponytail', top: '#8ea38f', tt: 'tee', bot: '#26272a', bt: 'shorts', sock: '#ffffff', shoe: '#ffffff' },          // vélo
  p5: { sex: 'm', h: 1.05, b: 1.04, skin: '#5f3b27', hair: '#151110', hs: 'buzz', top: '#c25b43', tt: 'tee', bot: '#2b2c30', bt: 'shorts', sock: '#ffffff', shoe: '#2b2c30' },           // vélo
  p6: { sex: 'f', h: .97, b: 1.03, skin: '#e8bea0', hair: '#a9a6a2', hs: 'bob', top: '#9d8fc0', tt: 'tee', bot: '#474a52', bt: 'capri', shoe: '#ffffff' },                                // squat
  p7: { sex: 'm', h: 1.05, b: 1, skin: '#8a5a3c', hair: '#1a1411', hs: 'curly', top: '#d9d7d2', tt: 'tee', bot: '#2d3a5a', bt: 'shorts', sock: '#ffffff', shoe: '#c7463a' },             // équilibre

  // Box
  p8: { sex: 'm', h: 1.02, b: 1.02, skin: '#cf9d78', hair: '#3b2a20', hs: 'short', top: '#cf9d78', tt: 'bare', bot: '#3f4a5c', bt: 'long', shoe: '#cf9d78' },                             // massage du dos, pieds nus
  p9: { sex: 'f', h: .97, b: 1, skin: '#f0d4c0', hair: '#e1ddd6', hs: 'bun', top: '#e8e0d2', tt: 'tee', bot: '#3c3f46', bt: 'long', shoe: '#8b6f55' },                                    // élévation du bras
  p10: { sex: 'f', h: 1, b: .96, skin: '#b5805a', hair: '#24170f', hs: 'long', top: '#2f2f33', tt: 'tank', bot: '#7d8fa6', bt: 'long', shoe: '#b5805a' },                                  // pont fessier, pieds nus sur la table
  p11: { sex: 'm', h: 1.02, b: 1.06, skin: '#d6a27c', hair: '#6f6b66', hs: 'short', beard: '#7c7771', top: '#4f6b52', tt: 'tee', bot: '#1f2023', bt: 'shorts', sock: '#f4f4f2', shoe: '#f4f4f2' }, // genou, en chaussettes sur la table

  // Salle d'attente
  p12: { sex: 'f', h: .96, b: 1.02, skin: '#f2d7c6', hair: '#e7e3dd', hs: 'bob', top: '#a9584b', tt: 'long', bot: '#3e4552', bt: 'long', shoe: '#5a4636' },                               // lit un magazine
  p13: { sex: 'm', h: 1.03, b: .98, skin: '#7b4a2e', hair: '#16110e', hs: 'short', top: '#1f2124', tt: 'long', bot: '#5f7389', bt: 'long', shoe: '#ffffff' },                              // téléphone
  p14: { sex: 'm', h: .98, b: 1.02, bd: 1.08, skin: '#e6c1a4', hair: '#d3d0cb', hs: 'fringe', top: '#6d5b4b', tt: 'long', bot: '#7a7468', bt: 'long', shoe: '#2e2622' },                 // canne

  // Qui circulent
  p15: { sex: 'f', h: 1.02, b: .94, skin: '#c48a5e', hair: '#2a1d17', hs: 'curly', top: '#4d8a86', tt: 'tank', bot: '#25262a', bt: 'long', shoe: '#f3f3f1' },                             // fentes
  p16: { sex: 'f', h: 1, b: 1, skin: '#e0b190', hair: '#5c3b27', hs: 'long', top: '#ece6db', tt: 'long', bot: '#34445e', bt: 'long', shoe: '#c9b9a4' },                                   // arrive au cabinet
};
