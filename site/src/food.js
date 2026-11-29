import * as THREE from 'three';
import { rng, softDotTex } from './textures.js';
import { OUR_TABLE } from './room.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, ...o });
const PORC = std('#f7f5f0', { roughness: 0.2 });
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _e = new THREE.Euler();

function instanced(geo, material, n, place, colorJitter) {
  const im = new THREE.InstancedMesh(geo, material, n);
  im.castShadow = true; im.receiveShadow = true;
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) {
    place(i, _p, _e, _s);
    im.setMatrixAt(i, _m.compose(_p, _q.setFromEuler(_e), _s));
    if (colorJitter) { colorJitter(i, c.copy(material.color)); im.setColorAt(i, c); }
  }
  return im;
}

// hide k random visible instances (used for "bites")
function eatFrom(im, k, r) {
  im.userData.eaten ??= new Set();
  const left = [...Array(im.count).keys()].filter((i) => !im.userData.eaten.has(i));
  for (let j = 0; j < Math.min(k, left.length); j++) {
    const i = left.splice(Math.floor(r() * left.length), 1)[0];
    im.userData.eaten.add(i);
    im.getMatrixAt(i, _m); _m.decompose(_p, _q, _s);
    im.setMatrixAt(i, _m.compose(_p, _q, _s.set(0, 0, 0)));
  }
  im.instanceMatrix.needsUpdate = true;
}

// Hide the next still-visible piece; false when the dish is finished.
function hideOne(pieces) {
  const p = pieces.find((m) => [].concat(m).every((x) => x.visible));
  if (!p) return false;
  [].concat(p).forEach((x) => (x.visible = false));
  return true;
}

// Pan-fried noodles with beef gravy, on a glass plate over a white plate.
function noodles(r) {
  const g = new THREE.Group();
  const under = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.012, 32), PORC);
  under.position.y = 0.006; under.receiveShadow = true;
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.13, 0.02, 32),
    new THREE.MeshPhysicalMaterial({ color: '#dfeae6', roughness: 0.05, transparent: true, opacity: 0.45, clearcoat: 1 }));
  glass.position.y = 0.022;
  g.add(under, glass);

  const nest = instanced(new THREE.TorusGeometry(0.03, 0.0028, 4, 14, Math.PI * 1.3), std('#ecc878', { roughness: 0.5 }), 380,
    (i, p, e, s) => {
      const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.115;
      p.set(Math.cos(a) * d, 0.04 + r() * 0.028 * (1 - d / 0.13), Math.sin(a) * d);
      e.set(r() * Math.PI, r() * Math.PI * 2, r() * Math.PI); s.setScalar(0.7 + r() * 0.7);
    }, (i, c) => c.offsetHSL(0, 0, (r() - 0.5) * 0.12));
  g.add(nest);

  // gai lan around the rim
  const stem = std('#5fae3c', { roughness: 0.35 }), leaf = std('#2f6a2a', { roughness: 0.5 });
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + r() * 0.3;
    const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.008, 0.1, 3, 8), stem);
    s.position.set(Math.cos(a) * 0.125, 0.04, Math.sin(a) * 0.125);
    s.rotation.set(Math.PI / 2, 0, -a); s.castShadow = true;
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 6), leaf);
    l.scale.set(1.3, 0.2, 0.8); l.position.set(Math.cos(a + 0.4) * 0.13, 0.038, Math.sin(a + 0.4) * 0.13);
    l.rotation.y = -a;
    g.add(s, l);
  }

  // gravy + toppings group (scaled in when "poured")
  const top = new THREE.Group();
  top.position.y = 0.072;
  const gravy = new THREE.Mesh(new THREE.SphereGeometry(0.095, 28, 12),
    new THREE.MeshPhysicalMaterial({ color: '#8a4e1e', roughness: 0.12, clearcoat: 1, transparent: true, opacity: 0.88 }));
  gravy.scale.set(1, 0.22, 1);
  top.add(gravy);
  const beef = instanced(new THREE.DodecahedronGeometry(0.014, 0), std('#7a4a30', { roughness: 0.35 }), 24,
    (i, p, e, s) => { const a = r() * 6.28, d = Math.sqrt(r()) * 0.07; p.set(Math.cos(a) * d, 0.01 + r() * 0.01, Math.sin(a) * d); e.set(r(), r() * 6, r()); s.set(1.7, 0.5, 1.1); },
    (i, c) => c.offsetHSL(0, 0, (r() - 0.5) * 0.08));
  const carrot = instanced(new THREE.BoxGeometry(0.028, 0.004, 0.014), std('#e2712a', { roughness: 0.3 }), 12,
    (i, p, e, s) => { const a = r() * 6.28, d = Math.sqrt(r()) * 0.07; p.set(Math.cos(a) * d, 0.016, Math.sin(a) * d); e.set(r() * 0.4, r() * 6, r() * 0.4); s.setScalar(1); });
  const mush = instanced(new THREE.SphereGeometry(0.013, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), std('#a57e52', { roughness: 0.3 }), 8,
    (i, p, e, s) => { const a = r() * 6.28, d = Math.sqrt(r()) * 0.06; p.set(Math.cos(a) * d, 0.012, Math.sin(a) * d); e.set(r() * 0.5, 0, r() * 0.5); s.set(1, 0.7, 1); });
  top.add(beef, carrot, mush);
  g.add(top);

  // steam
  const steamTex = softDotTex();
  const steam = [];
  for (let i = 0; i < 7; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamTex, transparent: true, opacity: 0, depthWrite: false }));
    sp.userData.o = i / 7;
    g.add(sp); steam.push(sp);
  }

  g.userData = {
    nest, beef, top, gravy, steam, bites: 0, biteColor: '#e3b452', biteHeight: 0.07,
    pour(world) {
      top.scale.set(0.01, 0.01, 0.01);
      return world.tween(1400, (p) => top.scale.set(p, Math.min(1, p * 1.6), p));
    },
    bite() {
      this.bites++;
      eatFrom(nest, 55, r); eatFrom(beef, 4, r); eatFrom(carrot, 2, r); eatFrom(mush, 1, r);
      const k = Math.max(0.15, 1 - this.bites * 0.16);
      top.scale.set(k, k, k);
      return true;
    },
    update(t) {
      for (const sp of steam) {
        const ph = (t * 0.25 + sp.userData.o) % 1;
        sp.position.set(Math.sin(ph * 6 + sp.userData.o * 10) * 0.04, 0.08 + ph * 0.3, Math.cos(sp.userData.o * 20) * 0.04);
        sp.scale.setScalar(0.05 + ph * 0.12);
        sp.material.opacity = Math.sin(ph * Math.PI) * 0.22 * Math.max(0, 1 - this.bites * 0.12);
      }
    },
  };
  return g;
}

// Two-course Peking duck: sliced duck + buns in a steel steamer.
function duck(r) {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.012, 0.2), PORC);
  plate.position.y = 0.006; plate.receiveShadow = true;
  g.add(plate);
  const skin = std('#7e2f14', { roughness: 0.2 });
  const bed = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.006, 0.12), std('#f2ecd8', { roughness: 0.9 }));
  bed.position.set(-0.02, 0.015, -0.01);
  g.add(bed);
  const slices = [];
  for (let row = 0; row < 2; row++) for (let i = 0; i < 5; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.034, 0.014, 0.05), skin);
    slices.push(s);
    s.position.set(-0.09 + i * 0.037, 0.025, -0.04 + row * 0.052);
    s.rotation.set((r() - 0.5) * 0.2, (r() - 0.5) * 0.2, 0.08);
    s.castShadow = true;
    g.add(s);
  }
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.025, 16), PORC);
  bowl.position.set(0.105, 0.024, -0.05);
  const hoisin = new THREE.Mesh(new THREE.CircleGeometry(0.027, 16), std('#1e0d07', { roughness: 0.1 }));
  hoisin.rotation.x = -Math.PI / 2; hoisin.position.set(0.105, 0.035, -0.05);
  g.add(bowl, hoisin);
  for (let i = 0; i < 10; i++) {
    const sc = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.004, 0.005), std(i % 2 ? '#9cc77a' : '#e8efd8'));
    sc.position.set(0.09 + r() * 0.02, 0.016, 0.03 + i * 0.006); sc.rotation.y = (r() - 0.5) * 0.3;
    g.add(sc);
  }
  g.userData = { bite: () => hideOne(slices), biteColor: '#7e2f14', biteHeight: 0.04 };
  return g;
}

function steamer() {
  const g = new THREE.Group();
  const steel = std('#c9cbcc', { metalness: 0.35, roughness: 0.3 });
  const tub = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.095, 0.06, 28, 1, true), steel);
  tub.material.side = THREE.DoubleSide;
  tub.position.y = 0.03; tub.castShadow = true;
  const base = new THREE.Mesh(new THREE.CircleGeometry(0.095, 28), steel);
  base.rotation.x = -Math.PI / 2; base.position.y = 0.002;
  g.add(tub, base);
  const bun = std('#fbf8ef', { roughness: 0.9 });
  const buns = [];
  for (let i = 0; i < 9; i++) {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.032, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), bun);
    const a = (i / 8) * Math.PI * 2;
    if (i === 8) b.position.set(0, 0.012, 0); else b.position.set(Math.cos(a) * 0.058, 0.012, Math.sin(a) * 0.058);
    b.scale.set(1, 0.55, 0.8); b.rotation.y = a;
    g.add(b); buns.push(b);
  }
  g.userData = { bite: () => hideOne(buns), biteColor: '#fbf8ef', biteHeight: 0.04 };
  return g;
}

function greens(r) {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.012, 0.22), PORC);
  plate.position.y = 0.006; plate.receiveShadow = true;
  g.add(plate);
  const stem = std('#6cbf3e', { roughness: 0.25 }), leaf = std('#21521f', { roughness: 0.4 });
  const pieces = [];
  for (let i = 0; i < 16; i++) {
    const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, 0.12, 3, 8), stem);
    s.position.set((r() - 0.5) * 0.1, 0.02 + r() * 0.03, (r() - 0.5) * 0.1);
    s.rotation.set(Math.PI / 2 + (r() - 0.5) * 0.4, 0, r() * Math.PI);
    s.castShadow = true;
    const l = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), leaf);
    l.scale.set(1.2, 0.25, 0.7); l.position.copy(s.position).add(new THREE.Vector3((r() - 0.5) * 0.06, 0.012, (r() - 0.5) * 0.06));
    l.rotation.y = r() * 6;
    g.add(s, l); pieces.push([s, l]);
  }
  pieces.sort((a, b) => b[0].position.y - a[0].position.y); // eat from the top of the pile
  g.userData = { bite: () => hideOne(pieces), biteColor: '#5fae3c', biteHeight: 0.05 };
  return g;
}

// Second course of the duck: minced duck + lettuce cups.
function wraps(r) {
  const g = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.012, 0.22), PORC);
  plate.position.y = 0.006; plate.receiveShadow = true;
  g.add(plate);
  const mince = instanced(new THREE.BoxGeometry(0.012, 0.01, 0.012), std('#4e2d1a', { roughness: 0.4 }), 140,
    (i, p, e, s) => { const a = r() * 6.28, d = Math.sqrt(r()) * 0.08; p.set(Math.cos(a) * d, 0.016 + r() * 0.02 * (1 - d / 0.09), Math.sin(a) * d); e.set(r() * 3, r() * 3, r() * 3); s.setScalar(0.7 + r() * 0.6); },
    (i, c) => c.offsetHSL(0, 0, (r() - 0.5) * 0.1));
  g.add(mince);
  const lettuce = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07, 1), std('#b9e08d', { roughness: 0.6, flatShading: true }));
  lettuce.position.set(0.07, 0.04, 0.07); lettuce.scale.set(0.8, 0.6, 0.8); lettuce.castShadow = true;
  g.add(lettuce);
  g.userData = {
    bite: () => { if ((mince.userData.eaten?.size ?? 0) >= mince.count) return false; eatFrom(mince, 25, r); return true; },
    biteColor: '#4e2d1a', biteHeight: 0.04,
  };
  return g;
}

function chopsticks() {
  const g = new THREE.Group();
  const m = std('#1a1210', { roughness: 0.3 });
  for (const s of [-1, 1]) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.004, 0.23, 8), m);
    // origin at the tips; sticks extend back along -z
    c.rotation.x = Math.PI / 2; c.position.set(s * 0.004, 0, -0.115);
    c.castShadow = true;
    g.add(c);
  }
  // a bundle of noodles that appears between the tips during a bite
  const bundle = new THREE.Mesh(new THREE.TorusKnotGeometry(0.012, 0.004, 40, 6), std('#d9a03c', { roughness: 0.4 }));
  bundle.position.set(0, -0.008, 0.005);
  bundle.visible = false;
  g.add(bundle);
  g.userData.bundle = bundle;
  return g;
}

// Layout on our table (relative to OUR_TABLE center). +z is toward you.
const LAYOUT = {
  noodles: [0, 0.08],
  duck: [-0.36, -0.12],
  greens: [0.3, 0.02],
  wraps: [0.3, 0.02],
  steamer: [0.42, -0.25],
};

export class Food {
  constructor(world) {
    this.world = world;
    this.group = new THREE.Group();
    this.group.position.copy(OUR_TABLE);
    world.scene.add(this.group);
    this.sticks = chopsticks();
    this.sticksRest = new THREE.Vector3(OUR_TABLE.x + 0.24, OUR_TABLE.y + 0.006, OUR_TABLE.z + 0.12);
    world.scene.add(this.sticks);
    this.resetSticks();
    this.busy = false;
    world.updaters.push((dt, t) => this.noodles?.userData.update(t));
  }

  resetSticks() {
    this.sticks.position.copy(this.sticksRest);
    this.sticks.rotation.set(0, Math.PI + 0.25, 0);
    this.sticks.userData.bundle.visible = false;
  }

  clear() {
    this.group.clear();
    this.noodles = null;
    this.dishes = [];
    this.resetSticks();
  }

  // Dishes drop onto the table one at a time; then gravy is poured on the noodles.
  async serve(dishes, seed = 1) {
    this.clear();
    const r = rng(seed * 97 + 13);
    const items = [];
    for (const d of dishes) {
      const make = { noodles, duck, greens, wraps }[d];
      const obj = make(r);
      obj.position.set(LAYOUT[d][0], 0, LAYOUT[d][1]);
      items.push(obj);
      obj.userData.kind = d;
      if (d === 'noodles') this.noodles = obj;
      if (d === 'duck') {
        const st = steamer();
        st.position.set(...[LAYOUT.steamer[0], 0, LAYOUT.steamer[1]]);
        st.userData.kind = 'buns';
        items.push(st);
      }
    }
    this.dishes = items;
    this.onServe?.(items);
    for (const obj of items) {
      this.group.add(obj);
      const y0 = 0.35;
      await this.world.tween(380, (p) => { obj.position.y = y0 * (1 - p); }, (t) => 1 - Math.pow(1 - t, 3));
    }
    if (this.noodles) await this.noodles.userData.pour(this.world);
  }

  // Chopsticks reach into `dish` (default: noodles), lift a bite toward the camera.
  async bite(dish = this.noodles ?? this.dishes[0]) {
    if (this.busy || !dish?.userData.bite) return false;
    this.busy = true;
    const w = this.world, s = this.sticks, cam = w.camera;
    const plate = new THREE.Vector3().copy(dish.position).add(this.group.position).add(new THREE.Vector3(0, dish.userData.biteHeight, 0));
    const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd);
    const mouth = cam.position.clone().add(fwd.multiplyScalar(0.33)).add(new THREE.Vector3(0.02, -0.1, 0));
    const from = s.position.clone();
    const above = plate.clone().add(new THREE.Vector3(0, 0.08, 0));
    const aim = (target) => { s.lookAt(target); };
    // reach
    await w.tween(450, (p) => { s.position.lerpVectors(from, above, p); s.position.y += Math.sin(p * Math.PI) * 0.08; aim(plate); });
    await w.tween(220, (p) => s.position.lerpVectors(above, plate, p));
    const ate = dish.userData.bite();
    s.userData.bundle.material.color.set(dish.userData.biteColor);
    s.userData.bundle.visible = ate;
    // lift toward you
    const lift = s.position.clone();
    await w.tween(550, (p) => { s.position.lerpVectors(lift, mouth, p); s.lookAt(mouth.clone().add(new THREE.Vector3(-0.15, 0.2, -0.4))); });
    s.userData.bundle.visible = false;
    await w.tween(400, (p) => { s.position.lerpVectors(mouth, this.sticksRest, p); });
    this.resetSticks();
    this.busy = false;
    return ate;
  }
}
