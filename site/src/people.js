import * as THREE from 'three';

// Faceless, stylized seated figure. Faces +z. Origin = chair position on floor.
const up = new THREE.Vector3(0, 1, 0);

function limb(a, b, r, material) {
  const len = a.distanceTo(b);
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 4, 10), material);
  m.position.copy(a).add(b).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(up, new THREE.Vector3().subVectors(b, a).normalize());
  m.castShadow = true;
  return m;
}

export function makeFigure(spec, { detail = 1 } = {}) {
  const g = new THREE.Group();
  const shirt = new THREE.MeshStandardMaterial({ color: spec.shirt, roughness: 0.85 });
  const skin = new THREE.MeshStandardMaterial({ color: spec.skin ?? '#d4ab86', roughness: 0.6 });
  const hairM = new THREE.MeshStandardMaterial({ color: spec.hair ?? '#1b1b1b', roughness: 0.7 });
  const pants = new THREE.MeshStandardMaterial({ color: spec.pants ?? '#2c2f36', roughness: 0.9 });
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // legs (mostly hidden under the table)
  for (const s of [-1, 1]) {
    g.add(limb(V(s * 0.1, 0.52, -0.02), V(s * 0.1, 0.52, 0.34), 0.065, pants));
    g.add(limb(V(s * 0.1, 0.5, 0.36), V(s * 0.1, 0.06, 0.38), 0.05, pants));
  }

  // torso
  const body = new THREE.Group();
  g.add(body);
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.26, 6, 16), shirt);
  torso.scale.set(1, 1, 0.68);
  torso.position.set(0, 0.8, -0.02);
  torso.castShadow = true;
  body.add(torso);

  // arms resting on the table
  for (const s of [-1, 1]) {
    const sh = V(s * 0.18, 0.98, 0), el = V(s * 0.23, 0.8, 0.15), ha = V(s * 0.1, 0.785, 0.36);
    body.add(limb(sh, el, 0.042, shirt));
    body.add(limb(el, ha, 0.033, detail ? skin : shirt));
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), skin);
    hand.position.copy(ha); hand.scale.set(1, 0.7, 1.2);
    body.add(hand);
  }

  // head on a pivot so it can nod
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.06, 0);
  body.add(headPivot);
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.08, 10), skin);
  neck.position.y = 0.02;
  headPivot.add(neck);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 18), skin);
  head.scale.set(0.92, 1.08, 0.98);
  head.position.set(0, 0.13, 0.01);
  head.castShadow = true;
  headPivot.add(head);

  const style = spec.hairStyle ?? 'short';
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.106, 24, 14, 0, Math.PI * 2, 0, Math.PI * (style === 'short' ? 0.5 : 0.62)),
    hairM,
  );
  cap.scale.set(0.95, 1.1, 1.02);
  cap.position.set(0, 0.14, -0.005);
  cap.rotation.x = -0.35;
  headPivot.add(cap);
  if (style === 'long') {
    const back = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.22, 4, 12), hairM);
    back.scale.set(1.05, 1, 0.45);
    back.position.set(0, 0.04, -0.06);
    headPivot.add(back);
  }

  g.userData = { headPivot, body, phase: Math.random() * 6 };
  return g;
}

// subtle idle motion
export function idle(fig, t) {
  const { body, headPivot, phase } = fig.userData;
  body.position.y = Math.sin(t * 1.6 + phase) * 0.004;
  headPivot.rotation.y = Math.sin(t * 0.4 + phase) * 0.08;
}

export function nod(world, fig) {
  const hp = fig.userData.headPivot;
  return world.tween(700, (p) => { hp.rotation.x = Math.sin(p * Math.PI * 2) * 0.09; });
}

export function setGhost(fig, opacity) {
  fig.traverse((o) => {
    if (!o.isMesh) return;
    o.material = o.material.clone();
    o.material.transparent = opacity < 1;
    o.material.opacity = opacity;
    o.castShadow = opacity >= 1;
  });
}

const BG = ['#7d8796', '#9a8a76', '#6f7f6f', '#a38c8c', '#5f6670', '#8f8f84', '#b59f7e', '#727a8c'];
export function makeBackgroundDiner(seed) {
  return makeFigure({
    shirt: BG[seed % BG.length],
    hair: seed % 3 ? '#1a1a1a' : '#8f8f8f',
    hairStyle: ['short', 'bob', 'long'][seed % 3],
    skin: ['#d4ab86', '#c99c74', '#e0bc9a'][seed % 3],
  }, { detail: 0 });
}
