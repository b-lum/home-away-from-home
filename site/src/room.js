import * as THREE from 'three';
import { woodBlockTex, tableWoodTex, floorTex, inkPaintingTex, windowViewTex, rng } from './textures.js';

// Room bounds (meters). Our table sits against the left wall.
export const ROOM = { x0: -5, x1: 5.5, z0: -8, z1: 3, h: 3.1 };
export const OUR_TABLE = new THREE.Vector3(-4.3, 0.76, 0);

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...o });
const M = {
  upper: mat('#eadfc8', { roughness: 0.95 }),
  trim: mat('#efe4cf', { roughness: 0.6 }),
  ceiling: mat('#f1ece2', { roughness: 1 }),
  chair: mat('#3b2a20', { roughness: 0.55 }),
  steel: mat('#9a9a98', { metalness: 0.7, roughness: 0.35 }),
  booth: mat('#8e2a22', { roughness: 0.5 }),
  porcelain: mat('#f7f5f0', { roughness: 0.2, side: THREE.DoubleSide }),
  frame: mat('#2a1d15', { roughness: 0.5 }),
};

function box(w, h, d, material, x = 0, y = 0, z = 0, cast = true) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = cast; m.receiveShadow = true;
  return m;
}

// Dark wood chair with triangle cutouts in the backrest (from photos).
const backShape = (() => {
  const s = new THREE.Shape();
  s.moveTo(-0.19, 0); s.lineTo(0.19, 0); s.lineTo(0.19, 0.42); s.lineTo(-0.19, 0.42); s.closePath();
  const tri = (cx, cy, w, h) => {
    const p = new THREE.Path();
    p.moveTo(cx - w / 2, cy + h / 2); p.lineTo(cx + w / 2, cy + h / 2); p.lineTo(cx, cy - h / 2); p.closePath();
    return p;
  };
  s.holes.push(tri(0, 0.3, 0.16, 0.12), tri(0, 0.14, 0.08, 0.08));
  return new THREE.ExtrudeGeometry(s, { depth: 0.025, bevelEnabled: false });
})();

export function chair() {
  const g = new THREE.Group();
  g.add(box(0.44, 0.05, 0.44, M.chair, 0, 0.46, 0));
  for (const [x, z] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) {
    g.add(box(0.04, 0.46, 0.04, M.chair, x, 0.23, z));
  }
  const back = new THREE.Mesh(backShape, M.chair);
  back.castShadow = true;
  back.position.set(0, 0.5, 0.19);
  g.add(back);
  return g; // faces -z by default (backrest at +z)
}

let tableTop;
export function table(w = 1.2, d = 0.8) {
  tableTop ??= mat('#ffffff', { map: tableWoodTex(), roughness: 0.45 });
  const g = new THREE.Group();
  g.add(box(w, 0.04, d, tableTop, 0, 0.74, 0));
  g.add(box(0.08, 0.72, 0.08, M.chair, 0, 0.36, 0));
  g.add(box(0.6, 0.03, 0.6, M.chair, 0, 0.015, 0));
  return g;
}

export function teapot() {
  const g = new THREE.Group();
  const pts = [[0, 0], [0.05, 0], [0.075, 0.03], [0.08, 0.06], [0.07, 0.1], [0.04, 0.12], [0.03, 0.125], [0, 0.135]]
    .map(([x, y]) => new THREE.Vector2(x, y));
  const body = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), M.porcelain);
  body.castShadow = true;
  g.add(body);
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.014, 0.09, 10), M.porcelain);
  spout.position.set(0.09, 0.075, 0); spout.rotation.z = -0.8;
  g.add(spout);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.035, 0.007, 8, 16, Math.PI * 1.2), M.porcelain);
  handle.position.set(-0.085, 0.07, 0); handle.rotation.z = Math.PI * 0.4;
  g.add(handle);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), M.porcelain);
  knob.position.y = 0.14;
  g.add(knob);
  return g;
}

const teaMat = mat('#c9a95a', { roughness: 0.1 });
export function cup() {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.024, 0.045, 16, 1, true), M.porcelain);
  c.position.y = 0.0225; c.castShadow = true;
  const tea = new THREE.Mesh(new THREE.CircleGeometry(0.028, 16), teaMat);
  tea.rotation.x = -Math.PI / 2; tea.position.y = 0.035;
  const bottom = new THREE.Mesh(new THREE.CircleGeometry(0.024, 16), M.porcelain);
  bottom.rotation.x = -Math.PI / 2; bottom.position.y = 0.001;
  g.add(c, tea, bottom);
  return g;
}

export function sidePlate() {
  const p = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.075, 0.012, 24), M.porcelain);
  p.position.y = 0.006; p.receiveShadow = true;
  return p;
}

const MOODS = {
  day:      { hemi: 1.1, sun: 2.4, sunColor: '#fff4e0', win: '#ffffff', spot: 9,  exposure: 1.05 },
  evening:  { hemi: 0.75, sun: 1.2, sunColor: '#ffb070', win: '#f0b98a', spot: 14, exposure: 1.0 },
  overcast: { hemi: 0.7, sun: 0.7, sunColor: '#c8d4e0', win: '#b9c4cc', spot: 8,  exposure: 0.95 },
};

export function buildRoom(scene) {
  const r = rng(42);
  const g = new THREE.Group();
  scene.add(g);
  const { x0, x1, z0, z1, h } = ROOM;
  const W = x1 - x0, D = z1 - z0;

  // floor + ceiling
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), mat('#ffffff', { map: floorTex(), roughness: 0.6 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set((x0 + x1) / 2, 0, (z0 + z1) / 2);
  floor.receiveShadow = true;
  g.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, D), M.ceiling);
  ceil.rotation.x = Math.PI / 2; ceil.position.set((x0 + x1) / 2, h, (z0 + z1) / 2);
  g.add(ceil);

  // walls with wood-block wainscoting, chair rail, crown moulding
  const blockTex = woodBlockTex();
  const wall = (len, x, z, rotY) => {
    const w = new THREE.Group();
    w.position.set(x, 0, z); w.rotation.y = rotY;
    const t = blockTex.clone(); t.needsUpdate = true; t.repeat.set(len / 1.0, 1);
    const wain = new THREE.Mesh(new THREE.PlaneGeometry(len, 1.0), mat('#ffffff', { map: t, roughness: 0.7 }));
    wain.position.y = 0.5; wain.receiveShadow = true;
    const upper = new THREE.Mesh(new THREE.PlaneGeometry(len, h - 1.0), M.upper);
    upper.position.y = 1.0 + (h - 1.0) / 2; upper.receiveShadow = true;
    w.add(wain, upper);
    w.add(box(len, 0.07, 0.05, M.trim, 0, 1.02, 0.02, false));
    w.add(box(len, 0.12, 0.08, M.trim, 0, h - 0.06, 0.03, false));
    w.add(box(len, 0.08, 0.02, M.chair, 0, 0.04, 0.01, false)); // baseboard
    g.add(w);
    return w;
  };
  const leftWall = wall(D, x0, (z0 + z1) / 2, Math.PI / 2);      // left
  const farWall = wall(W, (x0 + x1) / 2, z0, 0);                // far
  wall(W, (x0 + x1) / 2, z1, Math.PI);          // behind camera

  // right wall: big street windows
  const view = new THREE.MeshBasicMaterial({ map: windowViewTex(), toneMapped: false });
  const right = new THREE.Group();
  right.position.set(x1, 0, 0); right.rotation.y = -Math.PI / 2;
  g.add(right);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(D, 2.1), view);
  glass.position.set((z0 + z1) / 2, 1.55, -0.02);
  right.add(glass);
  const t = blockTex.clone(); t.needsUpdate = true; t.repeat.set(D, 0.5);
  const sill = new THREE.Mesh(new THREE.PlaneGeometry(D, 0.5), mat('#ffffff', { map: t }));
  sill.position.set((z0 + z1) / 2, 0.25, 0);
  right.add(sill);
  const top = new THREE.Mesh(new THREE.PlaneGeometry(D, h - 2.6), M.upper);
  top.position.set((z0 + z1) / 2, 2.6 + (h - 2.6) / 2, 0);
  right.add(top);
  for (let z = z0; z <= z1 + 0.01; z += 1.375) right.add(box(0.08, 2.1, 0.06, M.frame, z, 1.55, 0, false));
  right.add(box(D, 0.06, 0.1, M.frame, (z0 + z1) / 2, 0.5, 0, false));
  right.add(box(D, 0.06, 0.1, M.frame, (z0 + z1) / 2, 2.6, 0, false));

  // ink paintings on the left wall
  [[-1.7, 3], [-4.3, 9], [-6.6, 13]].forEach(([z, seed]) => {
    const f = new THREE.Group();
    f.position.set(x0 + 0.03, 1.85, z); f.rotation.y = Math.PI / 2;
    f.add(box(0.98, 0.64, 0.03, M.frame, 0, 0, 0, false));
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.56), mat('#ffffff', { map: inkPaintingTex(seed), roughness: 1 }));
    p.position.z = 0.02;
    f.add(p);
    g.add(f);
  });

  // red booth along the far wall
  g.add(box(6, 0.45, 0.55, M.booth, -0.5, 0.225, z0 + 0.3));
  g.add(box(6, 0.6, 0.15, M.booth, -0.5, 0.75, z0 + 0.08));

  // ceiling lights
  const disc = new THREE.MeshBasicMaterial({ color: '#fff3d6' });
  for (const x of [-3.8, -0.8, 2.2]) for (const z of [-6, -3, 0]) {
    const d = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), disc);
    d.rotation.x = Math.PI / 2; d.position.set(x, h - 0.005, z);
    g.add(d);
  }

  // our table + chairs + teapot + cups
  const ours = table();
  ours.position.set(OUR_TABLE.x, 0, OUR_TABLE.z);
  g.add(ours);
  const c1 = chair(); c1.position.set(OUR_TABLE.x, 0, 0.72); g.add(c1);   // your chair (behind camera)
  const pot = teapot(); pot.position.set(-4.8, 0.76, -0.3); pot.rotation.y = 0.6; g.add(pot);

  // other tables — layout with a few chairs each; returns seat spots for background diners
  const spots = [];
  const others = [[-4.3, -2.7], [-4.3, -5.3], [-1.4, -1.0], [-1.4, -3.8], [1.6, -1.2], [1.6, -4.2], [4.3, -2.2], [4.3, -5.2], [-1.6, -7.0], [1.4, -7.0]];
  for (const [x, z] of others) {
    const tb = table(); tb.position.set(x, 0, z); g.add(tb);
    const tp = teapot(); tp.position.set(x + 0.3, 0.76, z + (r() - 0.5) * 0.3); tp.scale.setScalar(0.9); g.add(tp);
    for (const side of [-1, 1]) {
      if (z < -6.5 && side === -1) continue; // booth side
      const c = chair(); c.position.set(x, 0, z + side * 0.72);
      if (side === -1) c.rotation.y = Math.PI;
      g.add(c);
      spots.push({ x, z: z + side * 0.72, facing: side === 1 ? Math.PI : 0 });
    }
    if (z < -6.5) spots.push({ x, z: z - 0.7, facing: 0, booth: true });
  }

  // lights
  const hemi = new THREE.HemisphereLight('#fff6ea', '#5a4a3c', 1);
  g.add(hemi);
  const sun = new THREE.DirectionalLight('#fff4e0', 2);
  sun.position.set(9, 6, -2); sun.target.position.set(-2, 0, -2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 1, far: 25 });
  sun.shadow.bias = -0.0005;
  g.add(sun, sun.target);
  const spot = new THREE.SpotLight('#ffe2b8', 10, 6, 0.7, 0.6, 1.2);
  spot.position.set(OUR_TABLE.x + 0.2, 2.9, 0.1);
  spot.target.position.copy(OUR_TABLE);
  spot.castShadow = true;
  spot.shadow.mapSize.set(1024, 1024);
  spot.shadow.bias = -0.0004;
  g.add(spot, spot.target);
  for (const [x, z] of [[-0.8, -3], [2.2, -5.5], [-3.8, -6]]) {
    const p = new THREE.PointLight('#ffdcae', 3, 7, 1.5);
    p.position.set(x, 2.7, z);
    g.add(p);
  }

  let dimAmt = 0;
  let mood = MOODS.day;
  const apply = () => {
    const k = 1 - dimAmt;
    hemi.intensity = mood.hemi * (0.55 + 0.45 * k);
    sun.intensity = mood.sun * k;
    sun.color.set(mood.sunColor);
    spot.intensity = mood.spot * (0.7 + 0.3 * k);
    view.color.set(mood.win).multiplyScalar(0.6 + 0.4 * k);
  };

  return {
    spots,
    // objects that show an essay note on hover (see story.js `notes`)
    inspectables: { walls: [leftWall, farWall], window: [glass] },
    setMood(name, renderer) { mood = MOODS[name]; dimAmt = 0; renderer.toneMappingExposure = mood.exposure; apply(); },
    setDim(a) { dimAmt = a; apply(); },
  };
}
