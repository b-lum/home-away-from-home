import * as THREE from 'three';

export function rng(seed = 1) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
}

function canvasTex(w, h, draw, repeat = [1, 1]) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 8;
  return t;
}

function grain(ctx, x, y, w, h, horizontal, r, color, n = 18) {
  ctx.strokeStyle = color;
  for (let i = 0; i < n; i++) {
    ctx.globalAlpha = 0.15 + r() * 0.25;
    ctx.lineWidth = 0.6 + r() * 1.6;
    ctx.beginPath();
    const off = r();
    if (horizontal) {
      const yy = y + off * h;
      ctx.moveTo(x, yy);
      for (let k = 0; k <= 8; k++) ctx.lineTo(x + (w * k) / 8, yy + Math.sin(k * 1.3 + off * 9) * 2.2);
    } else {
      const xx = x + off * w;
      ctx.moveTo(xx, y);
      for (let k = 0; k <= 8; k++) ctx.lineTo(xx + Math.sin(k * 1.3 + off * 9) * 2.2, y + (h * k) / 8);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

// Wood-block wainscoting: checkerboard of blocks with alternating grain.
export function woodBlockTex() {
  const r = rng(7);
  return canvasTex(512, 512, (ctx) => {
    const n = 4, s = 128;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const l = 30 + r() * 14;
      ctx.fillStyle = `hsl(${24 + r() * 6}, ${32 + r() * 10}%, ${l}%)`;
      ctx.fillRect(i * s, j * s, s, s);
      grain(ctx, i * s, j * s, s, s, (i + j) % 2 === 0, r, '#2a170c', 22);
      ctx.fillStyle = 'rgba(255,230,200,0.10)';
      ctx.fillRect(i * s, j * s, s, 4); ctx.fillRect(i * s, j * s, 4, s);
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.fillRect(i * s, j * s + s - 4, s, 4); ctx.fillRect(i * s + s - 4, j * s, 4, s);
    }
  });
}

export function tableWoodTex() {
  const r = rng(3);
  return canvasTex(512, 256, (ctx, w, h) => {
    ctx.fillStyle = '#a08a74'; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = `rgba(${120 + r() * 40},${100 + r() * 30},${80 + r() * 20},0.25)`;
      ctx.fillRect(0, r() * h, w, 10 + r() * 40);
    }
    grain(ctx, 0, 0, w, h, true, r, '#5d4a3a', 70);
  });
}

export function floorTex() {
  const r = rng(11);
  return canvasTex(512, 512, (ctx, w, h) => {
    const rows = 8, rh = h / rows;
    for (let j = 0; j < rows; j++) {
      let x = -r() * 200;
      while (x < w) {
        const len = 160 + r() * 200;
        const l = 42 + r() * 10;
        ctx.fillStyle = `hsl(28, 12%, ${l}%)`;
        ctx.fillRect(x, j * rh, len, rh);
        grain(ctx, x, j * rh, len, rh, true, r, '#3b3028', 8);
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.fillRect(x, j * rh, 2, rh);
        x += len;
      }
      ctx.fillStyle = 'rgba(0,0,0,0.3)';
      ctx.fillRect(0, j * rh, w, 2);
    }
  }, [4, 4]);
}

// Ink-wash landscape for wall frames.
export function inkPaintingTex(seed = 5) {
  const r = rng(seed);
  return canvasTex(512, 320, (ctx, w, h) => {
    ctx.fillStyle = '#efe6d2'; ctx.fillRect(0, 0, w, h);
    for (let layer = 0; layer < 4; layer++) {
      const base = h * (0.45 + layer * 0.14);
      ctx.fillStyle = `rgba(40,40,45,${0.18 + layer * 0.16})`;
      ctx.beginPath(); ctx.moveTo(0, h);
      let x = 0;
      while (x <= w) {
        const peak = base - (40 + r() * 90) / (layer * 0.5 + 1);
        ctx.quadraticCurveTo(x + 30, peak, x + 60 + r() * 50, base - r() * 20);
        x += 60 + r() * 50;
      }
      ctx.lineTo(w, h); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = 'rgba(178,40,30,0.85)';
    ctx.beginPath(); ctx.arc(w * 0.78, h * 0.22, 16, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(w * 0.08, h * 0.08, 14, 20);
  });
}

export function softDotTex() {
  return canvasTex(64, 64, (ctx) => {
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,0.9)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  });
}

// Bright "outside" seen through windows: sky, street, parked cars as blurs.
export function windowViewTex() {
  const r = rng(21);
  return canvasTex(512, 256, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#dfeefa'); g.addColorStop(0.55, '#f6f2e6'); g.addColorStop(0.56, '#b9b4a8'); g.addColorStop(1, '#a29d92');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 7; i++) {
      ctx.fillStyle = `hsla(${r() * 360}, 15%, ${55 + r() * 30}%, 0.8)`;
      const x = r() * w; ctx.beginPath(); ctx.ellipse(x, h * 0.66, 40, 14, 0, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(80,110,80,0.6)';
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(r() * w, h * 0.35, 22 + r() * 20, 0, Math.PI * 2); ctx.fill(); }
  });
}
