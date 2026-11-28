import { trips } from './story.js';

const $ = (html) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};
const raf = () => new Promise(requestAnimationFrame);

function animateAlong(path, marker, ms, onProgress) {
  const len = path.getTotalLength();
  return new Promise((resolve) => {
    const t0 = performance.now();
    const step = (now) => {
      const p = Math.min((now - t0) / ms, 1);
      const pt = path.getPointAtLength(len * p);
      marker.setAttribute('transform', `translate(${pt.x},${pt.y})`);
      path.nextElementSibling?.setAttribute('stroke-dashoffset', String(1000 * (1 - p)));
      onProgress?.(p);
      if (p < 1) requestAnimationFrame(step); else resolve();
    };
    requestAnimationFrame(step);
  });
}

const CA_MAP = `
<svg viewBox="0 0 400 560" class="map-svg" aria-label="Map of California from Millbrae to San Diego">
  <rect width="400" height="560" fill="#cfe0e6"/>
  <path d="M40 20 L232 20 L232 228 L372 418 L382 470 L362 538 L222 540 L196 505 L176 470 L124 442 L96 420 L82 372 L62 322 L56 282 L42 232 L30 182 L20 122 L30 62 Z" fill="#efe6d4" stroke="#b9ab90" stroke-width="2"/>
  <text x="300" y="120" class="map-faint">NEVADA</text>
  <text x="150" y="380" class="map-faint">CALIFORNIA</text>
  <path id="route" d="M50 230 L86 256 L124 306 L152 362 L172 428 L188 466 L222 528" fill="none" stroke="#c9b79a" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 9"/>
  <path d="M50 230 L86 256 L124 306 L152 362 L172 428 L188 466 L222 528" fill="none" stroke="#9b2b26" stroke-width="5" stroke-linecap="round" stroke-dasharray="1000" stroke-dashoffset="1000" pathLength="1000" class="progress"/>
  <circle cx="50" cy="230" r="7" fill="#1d2547"/><text x="62" y="226" class="map-label">Millbrae</text>
  <circle cx="222" cy="528" r="7" fill="#1d2547"/><text x="232" y="524" class="map-label">San Diego</text>
  <g class="marker"><circle r="13" fill="#fff" stroke="#1d2547" stroke-width="2"/><text y="5" text-anchor="middle" font-size="14">🚗</text></g>
</svg>`;

const SD_MAP = `
<svg viewBox="0 0 600 420" class="map-svg" aria-label="Map from UCSD to Convoy Street">
  <rect width="600" height="420" fill="#efe6d4"/>
  <path d="M0 0 L104 0 C 96 60 120 90 112 140 C 104 190 132 230 124 290 C 118 340 140 380 136 420 L0 420 Z" fill="#cfe0e6"/>
  <text x="30" y="250" class="map-faint" transform="rotate(-80 30 250)">PACIFIC</text>
  <path d="M120 40 C 160 160 170 300 190 420" class="road"/>
  <path d="M260 0 C 300 140 320 260 340 420" class="road"/>
  <path d="M150 210 C 300 200 420 190 600 200" class="road"/>
  <path d="M470 0 C 450 140 460 280 480 420" class="road"/>
  <path id="bus" d="M160 110 L190 150 L232 162 L262 206 L310 214 L336 262 L390 276 L448 250" fill="none" stroke="#c9b79a" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 9"/>
  <path d="M160 110 L190 150 L232 162 L262 206 L310 214 L336 262 L390 276 L448 250" fill="none" stroke="#9b2b26" stroke-width="5" stroke-linecap="round" stroke-dasharray="1000" stroke-dashoffset="1000" pathLength="1000" class="progress"/>
  <path id="car" d="M160 110 C 260 108 360 160 448 250" fill="none" stroke="#c9b79a" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 9" opacity="0.5"/>
  <path d="M160 110 C 260 108 360 160 448 250" fill="none" stroke="#1d2547" stroke-width="5" stroke-linecap="round" stroke-dasharray="1000" stroke-dashoffset="1000" pathLength="1000" class="progress"/>
  ${[[190, 150], [232, 162], [262, 206], [310, 214], [336, 262], [390, 276]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4" fill="#fff" stroke="#9b2b26" stroke-width="2"/>`).join('')}
  <circle cx="160" cy="110" r="8" fill="#1d2547"/><text x="172" y="100" class="map-label">UCSD</text>
  <circle cx="448" cy="250" r="8" fill="#9b2b26"/><text x="460" y="246" class="map-label">Convoy St.</text>
  <text x="468" y="266" class="map-small">Eastern Dynasty</text>
  <text x="300" y="130" class="map-small">≈ 9 miles</text>
  <g class="marker" transform="translate(160,110)"><circle r="13" fill="#fff" stroke="#1d2547" stroke-width="2"/><text y="5" text-anchor="middle" font-size="14" class="vehicle">🚌</text></g>
</svg>`;

export async function mapScreen(root, visit, index) {
  const tripKey = visit.trip;
  const info = trips[tripKey];
  const el = $(`
    <section class="screen map-screen">
      <div class="map-wrap">${tripKey === 'drive-home' ? CA_MAP : SD_MAP}</div>
      <aside class="map-side ticket">
        <div class="t-row"><span>VISIT ${index + 1}/5</span><span>${visit.when}</span></div>
        <div class="t-rule"></div>
        <h2>${info.title}</h2>
        <div class="clock" aria-live="polite"><span class="clock-val">0:00</span><span class="clock-unit"></span></div>
        <div class="choices"></div>
        <ul class="thoughts"></ul>
        <p class="map-caption"></p>
        <button class="btn primary arrive" hidden>WALK TO THE DOOR</button>
      </aside>
    </section>`);
  root.append(el);
  await raf(); el.classList.add('in');

  const q = (s) => el.querySelector(s);
  const clock = q('.clock-val'), unit = q('.clock-unit');
  const marker = q('.marker');
  const choices = q('.choices'), thoughts = q('.thoughts'), caption = q('.map-caption');

  const addThought = (text) => {
    const li = $(`<li>${text}</li>`);
    thoughts.append(li);
    requestAnimationFrame(() => li.classList.add('in'));
  };

  if (tripKey === 'drive-home') {
    unit.textContent = ' hours on the road';
    const stats = info.stats;
    await animateAlong(q('#route'), marker, 9000, (p) => {
      clock.textContent = `${Math.floor(p * 9)}:${String(Math.floor((p * 9 * 60) % 60)).padStart(2, '0')}`;
      const shown = thoughts.children.length;
      const due = p > 0.08 ? (p > 0.55 ? (p > 0.92 ? 3 : 2) : 1) : 0;
      for (let i = shown; i < due; i++) addThought(`<b>${stats[i].value}</b> ${stats[i].label}`);
    });
    thoughts.classList.add('stats');
    caption.textContent = info.caption;
  } else {
    // choose how to get there
    const hasCar = tripKey === 'car';
    choices.innerHTML = `
      <button class="btn choice" data-mode="bus"><span class="box"></span>BUS (MTS)<small>45+ min, one way</small></button>
      <button class="btn choice" data-mode="car" ${hasCar ? '' : 'disabled'}><span class="box"></span>DRIVE<small>${hasCar ? 'about 15 min' : 'no car yet'}</small></button>`;
    const mode = await new Promise((res) => choices.querySelectorAll('button:not([disabled])').forEach((b) => b.addEventListener('click', () => res(b.dataset.mode), { once: true })));
    choices.querySelectorAll('button').forEach((b) => (b.disabled = true, b.classList.toggle('picked', b.dataset.mode === mode)));
    el.querySelector('.vehicle').textContent = mode === 'bus' ? '🚌' : '🚗';
    unit.textContent = ' minutes';
    const mins = mode === 'bus' ? 45 : 15;
    const ms = mode === 'car' ? 3500 : index === 1 ? 14000 : 10000;
    const list = mode === 'bus' ? (info.thoughts?.[visit.id] ?? trips.bus.thoughts.friends) : [];
    await animateAlong(q(mode === 'bus' ? '#bus' : '#car'), marker, ms, (p) => {
      clock.textContent = `0:${String(Math.floor(p * mins)).padStart(2, '0')}`;
      const due = Math.floor(p * (list.length + 0.6));
      for (let i = thoughts.children.length; i < Math.min(due, list.length); i++) addThought(list[i]);
    });
    caption.textContent = mode === 'bus' ? (trips.bus.captions[visit.id] ?? '') : trips.car.caption;
  }

  const arrive = q('.arrive');
  arrive.hidden = false;
  arrive.focus();
  await new Promise((res) => arrive.addEventListener('click', res, { once: true }));
  el.classList.remove('in');
  await new Promise((r) => setTimeout(r, 400));
  el.remove();
}

const STOREFRONT = `
<svg viewBox="0 0 1000 600" class="storefront" role="img" aria-label="Storefront of Eastern Dynasty">
  <defs>
    <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3b4a52"/><stop offset="1" stop-color="#7d9097"/></linearGradient>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c7dbe8"/><stop offset="1" stop-color="#eef2f0"/></linearGradient>
    <pattern id="tile" width="20" height="15" patternUnits="userSpaceOnUse"><rect width="20" height="15" fill="#5a83b2"/><path d="M0 0H20M0 0V15" stroke="#e8eef5" stroke-width="1.5"/></pattern>
    <pattern id="brick" width="40" height="20" patternUnits="userSpaceOnUse"><rect width="40" height="20" fill="#c48d74"/><path d="M0 0H40M0 10H40M20 0V10M0 10V20" stroke="#a9735d" stroke-width="1"/></pattern>
  </defs>
  <rect width="1000" height="600" fill="url(#sky)"/>
  <rect x="40" y="50" width="920" height="480" fill="#f1efe9"/>
  <rect x="40" y="50" width="920" height="46" fill="#9dbbd3"/>
  <g class="sign">
    <rect x="140" y="104" width="720" height="160" fill="#1d2547"/>
    <rect x="150" y="114" width="700" height="140" fill="none" stroke="#d1a64a" stroke-width="4"/>
    <rect x="158" y="122" width="684" height="124" fill="none" stroke="#d1a64a" stroke-width="1.5"/>
    <text x="262" y="218" class="cjk" font-size="92" fill="#d9b15a" text-anchor="middle">粵品</text>
    <text x="600" y="176" font-size="42" fill="#d9b15a" text-anchor="middle" class="sign-en" textLength="470" lengthAdjust="spacingAndGlyphs">EASTERN DYNASTY</text>
    <text x="600" y="228" class="cjk" font-size="30" fill="#d9b15a" text-anchor="middle" letter-spacing="10">燒臘　海鮮　小炒</text>
  </g>
  <rect x="40" y="276" width="920" height="20" fill="#c9c8c2"/>
  <rect x="70" y="300" width="270" height="190" fill="url(#glass)"/>
  <rect x="660" y="300" width="270" height="190" fill="url(#glass)"/>
  <path d="M90 320 L160 470 M250 320 L320 470 M680 320 L750 470 M840 320 L910 470" stroke="rgba(255,255,255,0.12)" stroke-width="18"/>
  <rect x="205" y="300" width="6" height="190" fill="#2a2a2a"/><rect x="795" y="300" width="6" height="190" fill="#2a2a2a"/>
  <g class="open-sign"><rect x="700" y="330" width="70" height="26" rx="6" fill="#111"/><text x="735" y="349" font-size="17" text-anchor="middle" fill="#ff3d3d" font-weight="700">OPEN</text></g>
  <g class="door" tabindex="0" role="button" aria-label="Go inside">
    <rect x="370" y="300" width="260" height="200" fill="#222"/>
    <rect x="378" y="306" width="118" height="190" fill="url(#glass)"/>
    <rect x="504" y="306" width="118" height="190" fill="url(#glass)"/>
    <g fill="none" stroke="#d1a64a" stroke-width="4"><circle cx="437" cy="380" r="28"/><circle cx="563" cy="380" r="28"/><circle cx="437" cy="380" r="17"/><circle cx="563" cy="380" r="17"/></g>
    <rect x="488" y="372" width="6" height="34" fill="#bbb"/><rect x="506" y="372" width="6" height="34" fill="#bbb"/>
    <rect class="door-glow" x="370" y="300" width="260" height="200" fill="#ffd98a" opacity="0"/>
  </g>
  <rect x="40" y="490" width="920" height="40" fill="url(#tile)"/>
  <rect x="0" y="530" width="1000" height="70" fill="url(#brick)"/>
  <g><path d="M330 530 L318 488 L362 488 L350 530 Z" fill="#b8865a"/><circle cx="330" cy="470" r="24" fill="#3f7a3a"/><circle cx="350" cy="455" r="22" fill="#4f8d45"/><circle cx="342" cy="478" r="18" fill="#2f6a2a"/></g>
  <g><path d="M650 530 L638 488 L682 488 L670 530 Z" fill="#b8865a"/><circle cx="650" cy="470" r="24" fill="#3f7a3a"/><circle cx="670" cy="455" r="22" fill="#4f8d45"/><circle cx="662" cy="478" r="18" fill="#2f6a2a"/></g>
</svg>`;

export async function storefront(root, visit, index) {
  const el = $(`
    <section class="screen store-screen">
      <p class="pen store-note">visit ${index + 1} of 5, ${visit.with}</p>
      ${STOREFRONT}
      <p class="hint pen">click the door to go in</p>
    </section>`);
  root.append(el);
  await raf(); el.classList.add('in');
  const door = el.querySelector('.door');
  await new Promise((res) => {
    door.addEventListener('click', res, { once: true });
    door.addEventListener('keydown', (e) => (e.key === 'Enter' || e.key === ' ') && res());
  });
  el.classList.add('entering');
  await new Promise((r) => setTimeout(r, 700));
  return () => el.remove();
}
