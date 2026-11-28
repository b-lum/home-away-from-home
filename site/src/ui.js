import { essay } from './essay.js';
import { cast, visits } from './story.js';

const $ = (html) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const TABLE_NO = 6;

// How each dish prints on the ticket.
export const TICKET_ITEMS = {
  noodles: ['PAN FRIED NOODLE', 'w/ beef gravy'],
  duck: ['PEKING DUCK (2 CRS)', 'w/ buns'],
  greens: ['GARLIC YU CHOY', ''],
  wraps: ['  2nd crs: LETTUCE WRAP', ''],
};

const ticketHead = () => `
  <header class="t-head">
    <div class="t-logo"><span class="cjk">粵品</span> EASTERN DYNASTY</div>
    <div class="t-addr">CONVOY ST · SAN DIEGO</div>
  </header>`;

const rule = `<div class="t-rule" aria-hidden="true"></div>`;

export class UI {
  constructor(root) {
    this.root = root;
    this.fader = $(`<div class="fader on"></div>`);
    this.tag = $(`<div class="visit-tag" hidden></div>`);
    this.cap = $(`<div class="caption"></div>`);
    this.box = $(`
      <div class="dialogue" hidden aria-live="polite">
        <div class="speaker"></div>
        <p class="line"></p>
        <div class="dlg-hint"></div>
      </div>`);
    this.essayBtn = $(`<button class="btn small essay-btn" hidden>read the essay</button>`);
    root.append(this.tag, this.cap, this.box, this.essayBtn, this.fader);
    this.essayBtn.addEventListener('click', () => this.openEssay());

    this._advance = null;
    this.box.addEventListener('click', () => this.advance());
    addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.closeEssay();
      if ((e.key === ' ' || e.key === 'Enter') && !this.essayEl && !this.box.hidden) {
        e.preventDefault();
        if (this.box.classList.contains('prompting')) this.onPromptKey?.(); else this.advance();
      }
    });
  }

  fade(on, ms = 700) {
    this.fader.style.transitionDuration = `${ms}ms`;
    this.fader.classList.toggle('on', on);
    return sleep(ms);
  }

  async title() {
    const lines = visits.map((v, i) => `
      <li><span class="qty">${i + 1}</span><span class="item">${esc(v.short)}</span><span class="who">${esc(v.withShort)}</span></li>`).join('');
    const el = $(`
      <section class="screen title-screen">
        <article class="ticket title-ticket">
          ${ticketHead()}
          ${rule}
          <div class="t-row"><span>TABLE ${TABLE_NO}</span><span>2025 - 2026</span></div>
          <h1 class="pen">a home away<br/>from home</h1>
          <p class="pen pen-sub">five visits. same table.<br/>pan fried noodles every time.</p>
          ${rule}
          <ol class="t-items">${lines}</ol>
          ${rule}
          <div class="t-actions">
            <button class="btn primary begin">SIT DOWN</button>
            <button class="btn read">read the essay</button>
          </div>
          <p class="t-fine">* move your mouse to look around<br/>* click to keep going · about 10 min</p>
          <p class="t-by">Brandon Lum · WCWP 100</p>
        </article>
      </section>`);
    this.root.append(el);
    el.querySelector('.read').addEventListener('click', () => this.openEssay());
    await this.fade(false, 900);
    requestAnimationFrame(() => el.classList.add('in'));
    await new Promise((r) => el.querySelector('.begin').addEventListener('click', r, { once: true }));
    await this.fade(true, 600);
    el.remove();
    this.essayBtn.hidden = false;
  }

  setTag(text) {
    this.tag.textContent = text;
    this.tag.hidden = !text;
  }

  async caption(text, ms = 2600) {
    this.cap.textContent = text;
    this.cap.classList.add('in');
    await sleep(ms);
    this.cap.classList.remove('in');
  }

  advance() {
    const a = this._advance;
    if (a) { this._advance = null; a(); }
  }

  // Show one spoken line with a typewriter effect; resolves when advanced.
  async say(who, text, hint) {
    const name = who === 'you' ? 'me' : cast[who]?.name ?? who;
    this.box.hidden = false;
    this.box.classList.toggle('you', who === 'you');
    this.box.querySelector('.speaker').textContent = name;
    const line = this.box.querySelector('.line');
    this.box.querySelector('.dlg-hint').textContent = '';
    let skip = false;
    this._advance = () => (skip = true);
    line.textContent = '';
    for (const ch of text) {
      if (skip) break;
      line.textContent += ch;
      await sleep(ch === '.' || ch === '?' || ch === ',' ? 120 : 26);
    }
    line.textContent = text;
    await sleep(120);
    this.box.querySelector('.dlg-hint').textContent = hint ?? 'click ▸';
    await new Promise((r) => (this._advance = r));
  }

  // A narration prompt that waits for an external event (e.g. a bite).
  async prompt(text, until) {
    this.box.hidden = false;
    this.box.classList.remove('you');
    this.box.querySelector('.speaker').textContent = '';
    this.box.querySelector('.line').innerHTML = `<span class="pen">${esc(text)}</span>`;
    this.box.querySelector('.dlg-hint').textContent = 'or press space';
    this.box.classList.add('prompting');
    this._advance = null;
    await until;
    this.box.classList.remove('prompting');
  }

  hideDialogue() { this.box.hidden = true; this._advance = null; }

  // The receipt you get at the end of each visit.
  async card(v, i, { last = false } = {}) {
    const c = v.card;
    const items = v.dishes.map((d) => {
      const [name, sub] = TICKET_ITEMS[d];
      return `<li><span class="qty">${d === 'wraps' ? '' : 1}</span><span class="item">${esc(name)}${sub ? `<small>${esc(sub)}</small>` : ''}</span></li>`;
    }).join('');
    const el = $(`
      <section class="screen card-screen">
        <article class="ticket receipt">
          ${ticketHead()}
          ${rule}
          <div class="t-row"><span>TABLE ${TABLE_NO}</span><span>VISIT ${i + 1}/${visits.length}</span></div>
          <div class="t-row"><span>GUESTS: ${v.seats.length + 1}</span><span>${esc(v.when)}</span></div>
          ${rule}
          <ol class="t-items">${items}</ol>
          ${rule}
          <blockquote>"${esc(c.quote)}"</blockquote>
          <cite>${esc(c.cite)}</cite>
          ${c.aside ? `${rule}<div class="aside"><h3>${esc(c.aside.title)}</h3><p>${esc(c.aside.body)}</p></div>` : ''}
          <p class="pen note">${esc(c.note)}</p>
          ${rule}
          <p class="t-thanks">THANK YOU · COME AGAIN</p>
          <button class="btn primary">${last ? 'FINISH' : 'HEAD BACK TO CAMPUS'}</button>
        </article>
      </section>`);
    this.root.append(el);
    requestAnimationFrame(() => el.classList.add('in'));
    const btn = el.querySelector('button');
    btn.focus({ preventScroll: true });
    await new Promise((r) => btn.addEventListener('click', r, { once: true }));
    el.classList.remove('in');
    await sleep(350);
    el.remove();
  }

  async ending() {
    const guests = new Set(visits.flatMap((v) => v.seats)).size;
    const el = $(`
      <section class="screen ending-screen">
        <article class="ticket receipt ending-ticket">
          ${ticketHead()}
          ${rule}
          <div class="t-row"><span>TABLE ${TABLE_NO}</span><span>2025 - 2026</span></div>
          ${rule}
          <ol class="t-items">
            <li><span class="qty">${visits.length}</span><span class="item">VISITS</span></li>
            <li><span class="qty">${guests}</span><span class="item">PEOPLE AT MY TABLE</span></li>
            <li><span class="qty">${visits.length}</span><span class="item">PAN FRIED NOODLE<small>w/ beef gravy</small></span></li>
          </ol>
          ${rule}
          <p class="pen note big">"The title home away from home can also include a place where we welcome and invite others."</p>
          <p class="pen note">find your third place.</p>
          ${rule}
          <div class="t-actions">
            <button class="btn primary again">START OVER</button>
            <button class="btn read">read the essay</button>
          </div>
        </article>
      </section>`);
    this.root.append(el);
    requestAnimationFrame(() => el.classList.add('in'));
    el.querySelector('.read').addEventListener('click', () => this.openEssay());
    await new Promise((r) => el.querySelector('.again').addEventListener('click', r, { once: true }));
    location.reload();
  }

  openEssay() {
    if (this.essayEl) return;
    const el = $(`
      <section class="essay" role="dialog" aria-modal="true" aria-label="Essay">
        <div class="essay-inner">
          <button class="btn small close">close ✕</button>
          <p class="essay-by">${esc(essay.byline)}</p>
          <h1>${esc(essay.title)}</h1>
          ${essay.paragraphs.map((p) => `<p>${esc(p)}</p>`).join('')}
          <h2>Works Cited</h2>
          <ul class="cited">${essay.worksCited.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
        </div>
      </section>`);
    this.root.append(el);
    this.essayEl = el;
    el.querySelector('.close').addEventListener('click', () => this.closeEssay());
    el.addEventListener('click', (e) => e.target === el && this.closeEssay());
    requestAnimationFrame(() => el.classList.add('in'));
  }

  closeEssay() {
    if (!this.essayEl) return;
    this.essayEl.remove();
    this.essayEl = null;
  }
}
