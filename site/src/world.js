import * as THREE from 'three';

export const ease = {
  inOut: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  out: (t) => 1 - Math.pow(1 - t, 3),
  linear: (t) => t,
};

export class World {
  constructor(canvas) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#1a1512');
    this.camera = new THREE.PerspectiveCamera(58, 1, 0.02, 60);

    this.tweens = [];
    this.updaters = [];
    this.clickables = [];   // { object, onClick?, note? }
    this.timer = new THREE.Timer();

    // look-around: pointer position offsets yaw/pitch from a base view
    this.look = { enabled: false, yaw: 0, pitch: 0, tYaw: 0, tPitch: 0, baseYaw: 0, basePitch: 0, range: [0.5, 0.28] };
    this.ray = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.hovered = null;

    canvas.addEventListener('pointermove', (e) => this.onMove(e));
    canvas.addEventListener('pointerdown', (e) => (this.downAt = [e.clientX, e.clientY]));
    canvas.addEventListener('pointerup', (e) => this.onUp(e));
    addEventListener('resize', () => this.resize());
    this.resize();

    this.renderer.setAnimationLoop(() => this.tick());
  }

  resize() {
    const w = innerWidth, h = innerHeight;
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    // keep the companion in frame on tall/narrow screens
    this.camera.fov = w / h < 1 ? 72 : 58;
    this.camera.updateProjectionMatrix();
  }

  setPointer(e) {
    this.pointer.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  }

  onMove(e) {
    this.setPointer(e);
    if (this.look.enabled && (e.pointerType === 'mouse' || e.buttons)) {
      this.look.tYaw = -this.pointer.x * this.look.range[0];
      this.look.tPitch = this.pointer.y * this.look.range[1];
    }
    const hit = this.pick();
    this.hovered = hit;
    this.renderer.domElement.style.cursor = hit?.onClick ? 'pointer' : 'default';
    this.onHover?.(hit, e.clientX, e.clientY);
  }

  onUp(e) {
    if (!this.downAt) return;
    const moved = Math.hypot(e.clientX - this.downAt[0], e.clientY - this.downAt[1]);
    this.downAt = null;
    if (moved > 8) return;
    this.setPointer(e);
    const hit = this.pick();
    if (e.pointerType !== 'mouse') this.onHover?.(hit, e.clientX, e.clientY); // tap shows notes on touch
    this.onClick?.(hit);   // world-level click handler (set by app)
    hit?.onClick?.();
  }

  pick() {
    if (!this.clickables.length) return null;
    this.ray.setFromCamera(this.pointer, this.camera);
    const objs = this.clickables.filter((c) => c.object.visible).map((c) => c.object);
    const hits = this.ray.intersectObjects(objs, true);
    if (!hits.length) return null;
    let o = hits[0].object;
    while (o) {
      const c = this.clickables.find((c) => c.object === o);
      if (c) return c;
      o = o.parent;
    }
    return null;
  }

  // Place camera at `pos` looking at `target`; look-around is relative to that.
  setView(pos, target) {
    this.camera.position.copy(pos);
    const d = new THREE.Vector3().subVectors(target, pos).normalize();
    this.look.baseYaw = Math.atan2(-d.x, -d.z);
    this.look.basePitch = Math.asin(d.y);
    this.look.yaw = this.look.pitch = this.look.tYaw = this.look.tPitch = 0;
    this.applyLook();
  }

  applyLook() {
    const L = this.look;
    this.camera.rotation.set(L.basePitch + L.pitch, L.baseYaw + L.yaw, 0, 'YXZ');
  }

  tween(ms, fn, easing = ease.inOut) {
    return new Promise((resolve) => {
      this.tweens.push({ t0: performance.now(), ms, fn, easing, resolve });
    });
  }

  tick() {
    const now = performance.now();
    this.timer.update();
    const dt = Math.min(this.timer.getDelta(), 0.1);
    const t = this.timer.getElapsed();
    this.tweens = this.tweens.filter((tw) => {
      const p = Math.min((now - tw.t0) / tw.ms, 1);
      tw.fn(tw.easing(p));
      if (p >= 1) { tw.resolve(); return false; }
      return true;
    });
    for (const u of this.updaters) u(dt, t);
    if (this.look.enabled) {
      const L = this.look, k = 1 - Math.exp(-dt * 4);
      L.yaw += (L.tYaw - L.yaw) * k;
      L.pitch += (L.tPitch - L.pitch) * k;
      this.applyLook();
    }
    this.renderer.render(this.scene, this.camera);
  }
}

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
