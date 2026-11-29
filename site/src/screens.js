import { trips, mentorSide } from './story.js';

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

// ---------- His side: the mentor comparison (between visits 4 and 5) ----------

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SERIES = { you: { color: '#3354b8', name: 'me' }, mentor: { color: '#b8322a', name: 'my mentor' } };

// Generic dish names only; these are not real restaurants.
const PINS = [[255, 70, 'phở'], [300, 130, 'bánh mì'], [250, 210, 'bún bò'], [380, 180, 'phở'], [430, 300, 'cơm tấm'], [330, 320, 'phở'], [180, 300, 'bánh mì'], [500, 150, 'bún'], [470, 240, 'phở']];

function closedMap() {
  return `
  <svg viewBox="0 0 600 420" class="map-svg" aria-label="San Diego in 2020: Vietnamese restaurants nearby, all closed">
    <rect width="600" height="420" fill="#efe6d4"/>
    <path d="M0 0 L104 0 C 96 60 120 90 112 140 C 104 190 132 230 124 290 C 118 340 140 380 136 420 L0 420 Z" fill="#cfe0e6"/>
    <path d="M120 40 C 160 160 170 300 190 420" class="road"/>
    <path d="M260 0 C 300 140 320 260 340 420" class="road"/>
    <path d="M150 210 C 300 200 420 190 600 200" class="road"/>
    <path d="M470 0 C 450 140 460 280 480 420" class="road"/>
    <circle cx="160" cy="110" r="8" fill="#1d2547"/><text x="128" y="96" class="map-label">UCSD</text>
    ${PINS.map(([x, y, name], i) => `
      <g class="pin" data-i="${i}" transform="translate(${x},${y})">
        <circle r="15" fill="#fff" stroke="#1f1d1b" stroke-width="2"/>
        <text y="4" text-anchor="middle" class="pin-txt">${name.length > 3 ? '🍜' : '🍲'}</text>
        <text y="30" text-anchor="middle" class="map-small">${name}</text>
        <g class="stamp" transform="rotate(-14)"><rect x="-34" y="-12" width="68" height="22" rx="3" fill="none" stroke="#b8322a" stroke-width="2.5"/><text y="5" text-anchor="middle" class="stamp-txt">CLOSED</text></g>
      </g>`).join('')}
    <text x="580" y="404" text-anchor="end" class="map-small">2020 · no in-person class, nowhere to go</text>
  </svg>`;
}

function chart() {
  const W = 560, H = 400, L = 70, R = 20, T = 20, B = 60;
  const x = (a) => L + a * (W - L - R), y = (p) => T + (1 - p) * (H - T - B);
  const pts = mentorSide.points;
  const pairs = [[0, 1], [2, 3]];
  const quad = (tx, ty, text, anchor) => `<text x="${tx}" y="${ty}" text-anchor="${anchor}" class="quad">${text}</text>`;
  return `
  <svg viewBox="0 0 ${W} ${H}" class="chart-svg" role="img" aria-label="Presence versus access chart">
    <defs>${Object.entries(SERIES).map(([k, s]) => `<marker id="arr-${k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${s.color}"/></marker>`).join('')}</defs>
    <line x1="${x(0.5)}" y1="${T}" x2="${x(0.5)}" y2="${H - B}" class="grid"/>
    <line x1="${L}" y1="${y(0.5)}" x2="${W - R}" y2="${y(0.5)}" class="grid"/>
    <line x1="${L}" y1="${H - B}" x2="${W - R}" y2="${H - B}" class="axis"/>
    <line x1="${L}" y1="${T}" x2="${L}" y2="${H - B}" class="axis"/>
    ${quad(W - R - 6, T + 16, 'home, within reach', 'end')}
    ${quad(L + 8, T + 16, 'here, but out of reach', 'start')}
    ${quad(L + 8, H - B - 10, 'far and few', 'start')}
    ${quad(W - R - 6, H - B - 10, 'reachable, but few', 'end')}
    <text x="${(L + W - R) / 2}" y="${H - 22}" text-anchor="middle" class="ax-title">ACCESS → can you get there?</text>
    <text x="${L - 10}" y="${H - B + 16}" text-anchor="end" class="ax-tick">none</text>
    <text x="${W - R}" y="${H - B + 16}" text-anchor="end" class="ax-tick">easy</text>
    <text transform="translate(22 ${(T + H - B) / 2}) rotate(-90)" text-anchor="middle" class="ax-title">PRESENCE → are the places here?</text>
    ${pairs.map(([a, b]) => {
      const pa = pts[a], pb = pts[b], c = SERIES[pa.who].color;
      return `<line class="move" data-pair="${a}" x1="${x(pa.access)}" y1="${y(pa.presence)}" x2="${x(pb.access)}" y2="${y(pb.presence)}" stroke="${c}" marker-end="url(#arr-${pa.who})"/>`;
    }).join('')}
    ${pts.map((p, i) => {
      const s = SERIES[p.who], from = i % 2 === 1;
      const lx = x(p.access) + (p.access > 0.6 ? -12 : 12), anchor = p.access > 0.6 ? 'end' : 'start';
      return `
      <g class="pt ${from ? 'later' : ''}" data-i="${i}">
        <circle cx="${x(p.access)}" cy="${y(p.presence)}" r="22" class="hit"/>
        <circle cx="${x(p.access)}" cy="${y(p.presence)}" r="7" fill="${from ? s.color : '#fbf8f0'}" stroke="${s.color}" stroke-width="2.5" class="dot"/>
        <text x="${lx}" y="${y(p.presence) - 12}" text-anchor="${anchor}" class="pt-label">${esc(p.label)}</text>
      </g>`;
    }).join('')}
  </svg>`;
}

export async function mentorSection(root, { openEssay } = {}) {
  // Step 1: his San Diego, 2020
  const m = mentorSide;
  const el = $(`
    <section class="screen map-screen mentor-screen">
      <div class="map-wrap">${closedMap()}</div>
      <aside class="map-side ticket">
        <div class="t-row"><span>HIS SIDE</span><span>UCSD · CLASS OF 2020</span></div>
        <div class="t-rule"></div>
        <h2>His San Diego</h2>
        <ul class="thoughts facts">${m.facts.map((f) => `<li>${esc(f.text)}${f.note ? ` <span class="fact-note">${esc(f.note)}</span>` : ''}</li>`).join('')}</ul>
        <div class="t-rule"></div>
        <p class="m-quote">"${esc(m.research.quote)}"</p>
        <p class="m-cite">${esc(m.research.cite)}</p>
        <button class="btn primary go" hidden>COMPARE US</button>
      </aside>
    </section>`);
  root.append(el);
  await raf(); el.classList.add('in');
  const facts = [...el.querySelectorAll('.facts li')];
  const pins = [...el.querySelectorAll('.pin')];
  for (let i = 0; i < Math.max(pins.length, facts.length); i++) {
    pins[i]?.classList.add('closed');
    facts[i]?.classList.add('in');
    await sleep(550);
  }
  const go = el.querySelector('.go');
  go.hidden = false; go.focus();
  await new Promise((r) => go.addEventListener('click', r, { once: true }));
  el.classList.remove('in');
  await sleep(400);
  el.remove();

  // Step 2: presence vs access
  const c = $(`
    <section class="screen chart-screen">
      <article class="ticket chart-ticket">
        <div class="t-row"><span>PRESENCE VS ACCESS</span><span>ME + MY MENTOR</span></div>
        <div class="t-rule"></div>
        <div class="legend">${Object.values(SERIES).map((s) => `<span><i style="background:${s.color}"></i>${s.name}</span>`).join('')}<span class="legend-note">hover a dot for the essay line</span></div>
        <div class="chart-wrap">${chart()}<div class="chart-tip" hidden></div></div>
        <details class="chart-table"><summary>as a table</summary>
          <table><thead><tr><th>who</th><th>presence</th><th>access</th></tr></thead><tbody>
          ${m.points.map((p) => `<tr><td>${esc(p.label)}</td><td>${p.presence > 0.5 ? 'high' : 'low'}</td><td>${p.access > 0.5 ? 'high' : 'low'}</td></tr>`).join('')}
          </tbody></table></details>
        <div class="t-rule"></div>
        <p class="pen excerpt">${esc(m.caption)}</p>
        <div class="t-actions">
          <button class="btn read">read this part</button>
          <button class="btn primary go" hidden>BACK TO THE TABLE</button>
        </div>
      </article>
    </section>`);
  root.append(c);
  await raf(); c.classList.add('in');
  c.querySelector('.read').addEventListener('click', () => openEssay?.(m.para, m.caption));
  const tip = c.querySelector('.chart-tip'), wrap = c.querySelector('.chart-wrap');
  c.querySelectorAll('.pt').forEach((g) => {
    const p = m.points[g.dataset.i];
    const show = () => {
      tip.innerHTML = `<b>${esc(p.label)}</b><span class="pen">${esc(p.line)}</span>`;
      tip.hidden = false;
      const r = g.querySelector('.dot').getBoundingClientRect(), wr = wrap.getBoundingClientRect();
      tip.style.left = `${Math.min(r.left - wr.left + 14, wr.width - tip.offsetWidth)}px`;
      tip.style.top = `${r.top - wr.top + 16}px`;
    };
    g.addEventListener('pointerenter', show);
    g.addEventListener('click', show);
    g.addEventListener('pointerleave', () => (tip.hidden = true));
  });
  // reveal: starting points, then the moves
  await sleep(700);
  for (const line of c.querySelectorAll('.move')) {
    line.classList.add('drawn');
    await sleep(900);
    c.querySelector(`.pt[data-i="${Number(line.dataset.pair) + 1}"]`).classList.add('shown');
    await sleep(500);
  }
  const go2 = c.querySelector('.go');
  go2.hidden = false; go2.focus();
  await new Promise((r) => go2.addEventListener('click', r, { once: true }));
  c.classList.remove('in');
  await sleep(400);
  c.remove();
}
