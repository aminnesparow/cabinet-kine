// Construction de la maquette blanche : socle, sols par pièce, murs coupés, vitrage, portes, lumières.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { W, D, ROOMS, WALLS, DOORS, FURNITURE, PLINTH } from './layout.js';
import { buildFurniture, box, mat } from './furniture.js';

export function buildCabinet(scene, renderer) {
  const root = new THREE.Group();
  root.position.set(-W / 2, 0, -D / 2);
  scene.add(root);

  // Socle blanc qui suit le contour du bâtiment, et ombre douce sur la page
  const outline = new THREE.Shape(PLINTH.map(([x, z]) => new THREE.Vector2(x, -z)));
  const slab = new THREE.ExtrudeGeometry(outline, { depth: .28, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 2 });
  slab.rotateX(-Math.PI / 2);
  const plinth = new THREE.Mesh(slab, mat('#f4f3f0'));
  plinth.position.y = -.3; plinth.receiveShadow = true; plinth.castShadow = true; root.add(plinth);
  const catcher = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.ShadowMaterial({ opacity: .1 }));
  catcher.rotation.x = -Math.PI / 2; catcher.position.set(W / 2, -.321, D / 2); catcher.receiveShadow = true; root.add(catcher);

  // Sols : une matière par pièce (pour la surbrillance au survol)
  const floors = [];
  ROOMS.forEach((room, i) => {
    room.mat = new THREE.MeshStandardMaterial({ color: '#efeeeb', roughness: .9, emissive: '#c2412f', emissiveIntensity: 0 });
    for (const [x0, z0, x1, z1] of room.rr) {
      const w = x1 - x0, d = z1 - z0, geo = new THREE.PlaneGeometry(w, d);
      geo.rotateX(-Math.PI / 2);
      const m = new THREE.Mesh(geo, room.mat);
      m.position.set(x0 + w / 2, .004 + (i % 4) * .0004, z0 + d / 2);
      m.receiveShadow = true; m.userData.room = room.id;
      root.add(m); floors.push(m);
    }
  });

  // Murs blancs : hauts au fond et à gauche (tall), coupés ailleurs
  const wall = mat('#ffffff');
  const glass = new THREE.MeshStandardMaterial({ color: '#eef3f4', transparent: true, opacity: .22, roughness: .1, depthWrite: false });
  for (const [x0, z0, x1, z1, type] of WALLS) {
    const alongX = z0 === z1, len = Math.hypot(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    if (type === 'glass') {
      const g = new THREE.Group(); g.position.set(cx, 0, cz); if (!alongX) g.rotation.y = Math.PI / 2; root.add(g);
      const pane = new THREE.Mesh(new THREE.BoxGeometry(len, 1.18, .025), glass); pane.position.y = .62; g.add(pane);
      box(g, len + .05, .04, .06, '#a9a8a4', 0, 1.21, 0); box(g, len + .05, .06, .06, '#a9a8a4', 0, 0, 0);
      for (let i = 0; i <= Math.round(len); i++) box(g, .035, 1.25, .05, '#a9a8a4', -len / 2 + i * len / Math.round(len), 0, 0);
      continue;
    }
    const t = type === 'int' ? .12 : .22, h = type === 'tall' ? 2.75 : type === 'ext' ? .5 : 1.25;
    const m = new THREE.Mesh(new THREE.BoxGeometry(alongX ? len + t : t, h, alongX ? t : len + t), wall);
    m.position.set(cx, h / 2, cz); m.castShadow = true; m.receiveShadow = true; root.add(m);
  }

  // Portes (coupées à hauteur des cloisons)
  for (const [x, z, w, axis, open] of DOORS) {
    const g = new THREE.Group();
    g.position.set(axis === 'x' ? x - w / 2 : x, 0, axis === 'x' ? z : z - w / 2);
    g.rotation.y = (axis === 'z' ? -Math.PI / 2 : 0) - open * Math.PI / 180;
    box(g, w - .06, 1.22, .04, '#ffffff', (w - .06) / 2 + .03, .02, 0);
    box(g, .1, .025, .06, '#8a8985', w - .14, .95, 0);
    root.add(g);
  }

  buildFurniture(root, FURNITURE);

  // Lumières : ciel blanc, soleil doux avec ombres, reflets d'intérieur
  scene.add(new THREE.HemisphereLight('#ffffff', '#d6d1cb', 1.5));
  const sun = new THREE.DirectionalLight('#ffffff', 2.1);
  sun.position.set(6, 16, 10);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -15, right: 15, top: 15, bottom: -15, near: 1, far: 50 });
  sun.shadow.bias = -.0005; sun.shadow.normalBias = .03;
  scene.add(sun, sun.target);
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
  scene.environmentIntensity = .45;

  return { root, floors };
}
