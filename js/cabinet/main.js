// Maquette 3D vivante du cabinet : rendu, caméra, étiquettes manuscrites, pièces cliquables, visite guidée.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import * as layout from './layout.js';
import { buildCabinet } from './build.js';
import { createActors } from './actors.js';
import { ANIMS } from '../anims.js';

const $ = id => document.getElementById(id);
const canvas = $('scene'), paper = canvas.parentElement, labelsEl = $('labels'), loader = $('loader');
const ROOMS = layout.ROOMS, byId = Object.fromEntries(ROOMS.map(r => [r.id, r]));
const W = layout.W, D = layout.D;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

try { await start(); } catch (e) {
  console.error(e);
  loader.textContent = 'La maquette 3D ne peut pas s\'afficher sur cet appareil.';
}

async function start() {
  await Promise.race([Promise.all([document.fonts.load('60px "Mrs Saint Delafield"'), document.fonts.load('600 30px Inter')]), new Promise(r => setTimeout(r, 2500))]);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, .3, 220);
  const { root, floors } = buildCabinet(scene, renderer);
  const actors = createActors(root, layout);

  const controls = new OrbitControls(camera, canvas);
  Object.assign(controls, { enableDamping: true, dampingFactor: .08, minPolarAngle: .42, maxPolarAngle: 1.18,
    minAzimuthAngle: -.15, maxAzimuthAngle: 1.5, minDistance: 5, maxDistance: 70, zoomSpeed: .8, rotateSpeed: .7 });

  // ---------- Cadrage ----------
  const toWorld = (x, y, z) => new THREE.Vector3(x - W / 2, y, z - D / 2);
  const sph = new THREE.Spherical();
  function viewFor(box, az, polar) { // distance pour que la boîte tienne dans le cadre
    const target = box.getCenter(new THREE.Vector3()), pts = [];
    for (const x of [box.min.x, box.max.x]) for (const y of [box.min.y, box.max.y]) for (const z of [box.min.z, box.max.z]) pts.push(new THREE.Vector3(x, y, z));
    let lo = 2, hi = 200;
    for (let k = 0; k < 28; k++) {
      const d = (lo + hi) / 2;
      camera.position.setFromSpherical(sph.set(d, polar, az)).add(target); camera.lookAt(target); camera.updateMatrixWorld(); camera.updateProjectionMatrix();
      const fits = pts.every(p => { const v = p.clone().project(camera); return Math.abs(v.x) < .94 && v.y > -.9 && v.y < .9; });
      if (fits) hi = d; else lo = d;
    }
    return { target, dist: hi, az, polar };
  }
  const overviewBox = () => new THREE.Box3(toWorld(-.3, -.3, -.3), toWorld(W + .3, 2.75, D + .3));
  function overview() {
    const a = camera.aspect, az = Math.min(1.28, Math.max(.3, .3 + (a - .8) * 2));
    return viewFor(overviewBox(), az, a < 1 ? .66 : .84);
  }
  function roomBox(room) {
    const b = new THREE.Box3();
    for (const [x0, z0, x1, z1] of room.rr) { b.expandByPoint(toWorld(x0, 0, z0)); b.expandByPoint(toWorld(x1, 1.9, z1)); }
    return b;
  }

  // Transition de caméra en coordonnées sphériques
  let tween = null;
  function fly(v, dur = 1.1) {
    const from = { target: controls.target.clone(), s: new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target)) };
    tween = { from, to: v, t: 0, dur: reduce ? .01 : dur };
    controls.enabled = false;
  }
  function stepTween(dt) {
    if (!tween) return;
    tween.t = Math.min(1, tween.t + dt / tween.dur);
    const e = tween.t < .5 ? 4 * tween.t ** 3 : 1 - (-2 * tween.t + 2) ** 3 / 2, f = tween.from, to = tween.to;
    controls.target.lerpVectors(f.target, to.target, e);
    camera.position.setFromSpherical(sph.set(f.s.radius + (to.dist - f.s.radius) * e, f.s.phi + (to.polar - f.s.phi) * e, f.s.theta + (to.az - f.s.theta) * e)).add(controls.target);
    camera.lookAt(controls.target);
    if (tween.t >= 1) { tween = null; controls.enabled = true; controls.update(); }
  }

  // ---------- Étiquettes manuscrites (pièces + muscles) ----------
  const PRIO = layout.PRIO;
  const labels = ROOMS.filter(r => !r.nolabel).sort((a, b) => PRIO.indexOf(a.id) - PRIO.indexOf(b.id)).map(r => {
    const el = document.createElement('div'); el.className = 'lbl';
    el.innerHTML = '<span></span><i></i>'; el.firstChild.textContent = r.name; labelsEl.append(el);
    return { el, room: r, p: toWorld(r.at[0], 1.45, r.at[1]) };
  });
  const entry = document.createElement('div'); entry.className = 'lbl'; entry.innerHTML = '<span>Entrée</span><i></i>'; labelsEl.append(entry);
  labels.push({ el: entry, room: null, p: toWorld(layout.ENTRY[0], .7, layout.ENTRY[1]) });
  const mlabels = actors.list.filter(a => a.anim.mus && a.s === 1).map(a => {
    const el = document.createElement('div'); el.className = 'mlbl'; el.textContent = a.anim.mus.label; el.hidden = true; labelsEl.append(el);
    return { el, a };
  });
  const v3 = new THREE.Vector3();
  function placeLabels(w, h) {
    // Étiquettes muscles d'abord (si actives), puis noms des pièces ; on masque celles qui se chevauchent
    const taken = [], hit = r => taken.some(t => r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1]);
    const put = (E, x, y, r, key) => {
      const off = v3.z > 1 || Math.abs(v3.x) > 1.05 || Math.abs(v3.y) > 1.05, clash = !off && !key && hit(r);
      E.el.style.visibility = off ? 'hidden' : '';
      E.el.style.opacity = clash ? 0 : '';
      if (!clash && !off) taken.push(r);
      E.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
    };
    if (musclesOn) for (const M of mlabels) {
      M.a.group.getWorldPosition(v3); v3.y += M.a.lie ? .75 : 2.05; v3.project(camera);
      const x = (v3.x + 1) / 2 * w, y = (1 - v3.y) / 2 * h;
      if (!M.w) { M.w = M.el.offsetWidth; M.h = M.el.offsetHeight; }
      put(M, x, y, [x - M.w / 2 - 3, y - M.h - 3, x + M.w / 2 + 3, y + 3], false);
    }
    for (const L of labels) {
      v3.copy(L.p).project(camera);
      const x = (v3.x + 1) / 2 * w, y = (1 - v3.y) / 2 * h;
      if (!L.w) { L.w = L.el.offsetWidth; L.h = L.el.offsetHeight; }
      put(L, x, y, [x - L.w / 2, y - L.h, x + L.w / 2, y - L.h * .35], L.room && (L.room.id === focused || L.room.id === hover));
    }
  }

  // ---------- Pièces : survol, clic, fiche ----------
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let hover = null, focused = null;
  function pick(e) {
    const r = canvas.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ndc, camera);
    return ray.intersectObjects(floors, false)[0]?.object.userData.room || null;
  }
  function setHover(id) {
    if (id === hover) return;
    if (hover) byId[hover].mat.emissiveIntensity = 0;
    hover = id; if (id) byId[id].mat.emissiveIntensity = .16;
    for (const L of labels) L.el.classList.toggle('hot', !!L.room && (L.room.id === id || L.room.id === focused));
    canvas.style.cursor = id ? 'pointer' : '';
  }
  const card = $('room-card');
  function focusRoom(id, fromTour) {
    if (!fromTour) stopTour();
    focused = id; const room = byId[id];
    const s = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    const v = viewFor(roomBox(room), Math.min(1.35, Math.max(.05, s.theta)), .72);
    v.dist = Math.max(v.dist * 1.08, 7.5); fly(v);
    $('rc-kind').textContent = room.kind; $('rc-name').textContent = room.name; $('rc-text').textContent = room.text;
    const now = layout.NOW[id] || [];
    $('rc-now').innerHTML = ''; for (const t of now) { const li = document.createElement('li'); li.textContent = t; $('rc-now').append(li); }
    card.hidden = false;
    for (const L of labels) { L.el.classList.toggle('dim', L.room?.id !== id); L.el.classList.toggle('hot', L.room?.id === id); }
    for (const b of roomBtns) b.setAttribute('aria-current', b.dataset.id === id);
  }
  function resetView() {
    stopTour(); focused = null; card.hidden = true; fly(overview());
    for (const L of labels) L.el.classList.remove('dim', 'hot');
    for (const b of roomBtns) b.setAttribute('aria-current', false);
  }
  let down = null;
  canvas.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY, t: performance.now() }; stopTour(); });
  canvas.addEventListener('pointerup', e => {
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6 || performance.now() - down.t > 500; down = null;
    if (moved) return;
    const id = pick(e); if (id) focusRoom(id); else if (focused) resetView();
  });
  let lastMove = null;
  canvas.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') lastMove = e; });
  canvas.addEventListener('pointerleave', () => { lastMove = null; setHover(null); });
  canvas.addEventListener('keydown', e => {
    const s = new THREE.Spherical().setFromVector3(camera.position.clone().sub(controls.target));
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') s.theta = Math.min(1.5, Math.max(-.15, s.theta + (e.key === 'ArrowLeft' ? -.12 : .12)));
    else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') s.radius = Math.min(70, Math.max(5, s.radius * (e.key === 'ArrowUp' ? .88 : 1.12)));
    else if (e.key === 'Escape') { resetView(); return; } else return;
    e.preventDefault(); camera.position.setFromSpherical(s).add(controls.target); controls.update();
  });
  $('card-close').addEventListener('click', resetView);

  // Liste des pièces sous l'affiche
  const list = $('room-list');
  const roomBtns = ROOMS.filter(r => !r.nolabel).map(r => {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.dataset.id = r.id; b.textContent = r.name; b.setAttribute('aria-current', false);
    b.addEventListener('click', () => { focusRoom(r.id); paper.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }); });
    li.append(b); list.append(li); return b;
  });

  // ---------- Commandes ----------
  let playing = !reduce, musclesOn = false, tourTimer = null, tourIdx = 0;
  const TOUR = layout.TOUR;
  const btnPlay = $('btn-play'), btnTour = $('btn-tour'), btnMus = $('btn-muscles');
  const syncPlay = () => { btnPlay.textContent = playing ? 'Pause' : 'Lecture'; };
  syncPlay();
  btnPlay.addEventListener('click', () => { playing = !playing; syncPlay(); });
  btnMus.addEventListener('click', () => {
    musclesOn = !musclesOn; btnMus.setAttribute('aria-pressed', musclesOn); actors.setMuscles(musclesOn);
    for (const M of mlabels) M.el.hidden = !musclesOn;
  });
  function stopTour() { if (!tourTimer) return; clearInterval(tourTimer); tourTimer = null; btnTour.setAttribute('aria-pressed', false); btnTour.textContent = 'Visite guidée'; }
  function startTour() {
    stopTour(); tourIdx = 0; focusRoom(TOUR[0], true);
    tourTimer = setInterval(() => { tourIdx = (tourIdx + 1) % TOUR.length; focusRoom(TOUR[tourIdx], true); }, 6500);
    btnTour.setAttribute('aria-pressed', true); btnTour.textContent = 'Arrêter la visite';
  }
  btnTour.addEventListener('click', () => tourTimer ? stopTour() : startTour());
  $('btn-reset').addEventListener('click', resetView);
  $('go-visit')?.addEventListener('click', () => { if (!reduce) setTimeout(startTour, 700); });

  // ---------- Taille, visibilité, boucle ----------
  let w = 1, h = 1, visible = true;
  function resize() {
    w = paper.clientWidth; h = paper.clientHeight;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
    for (const L of labels) L.w = 0;
    for (const M of mlabels) M.w = 0;
    if (!focused && !tween) { const v = overview(); controls.target.copy(v.target); camera.position.setFromSpherical(sph.set(v.dist, v.polar, v.az)).add(v.target); controls.maxDistance = v.dist * 1.6; controls.update(); }
  }
  const ro = new ResizeObserver(resize); ro.observe(paper);
  resize();
  const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; }); io.observe(canvas);

  const clock = new THREE.Clock(); let time = 0, first = true;
  const bounds = new THREE.Box3(toWorld(-1, 0, -1), toWorld(W + 1, 2, D + 1));
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), .05);
    if (!visible || document.hidden) return;
    if (playing) time += dt;
    stepTween(dt);
    if (!tween) { controls.update(); bounds.clampPoint(controls.target, controls.target); }
    if (lastMove && !tween) { setHover(pick(lastMove)); lastMove = null; }
    actors.update(time, playing ? dt : 0, camera.position, playing);
    renderer.render(scene, camera);
    placeLabels(w, h);
    if (first) { first = false; loader.classList.add('done'); }
  });

  window.__cabinet = { scene, camera, controls, actors, focusRoom, resetView, ANIMS };
}
