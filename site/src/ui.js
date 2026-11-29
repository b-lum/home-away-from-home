import { essay } from './essay.js';
import { cast, visits, prologue } from './story.js';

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

// Sections the presenter menu can jump to (keys handled in main.js).
export const SECTIONS = [
  { key: 'prologue', label: 'THE ARGUMENT', hint: 'P' },
  ...visits.map((v, i) => ({ key: String(i + 1), label: `VISIT ${i + 1}`, sub: v.withShort, hint: String(i + 1) })),
  { key: 'mentor', label: 'HIS SIDE', sub: 'presence vs access', hint: 'M' },
  { key: 'end', label: 'THE CHECK', sub: 'ending', hint: 'E' },
];

const ticketHead = () => `
  <header class="t-head">
    <div class="t-logo"><span class="cjk">粵品</span> EASTERN DYNASTY</div>
    <div class="t-addr">CONVOY ST · SAN DIEGO</div>
  </header>`;

const rule = `<div class="t-rule" aria-hidden="true"></div>`;

// Wrap the longest ellipsis-free piece of `quote` found in paragraph `p` in <mark>.
function markQuote(p, quote) {
  if (!quote) return null;
  const parts = quote.split('…').map((x) => x.trim()).filter(Boolean).sort((a, b) => b.length - a.length);
  const text = p.textContent;
  for (const part of parts) {
    const at = text.indexOf(part);
    if (at < 0) continue;
    const mark = document.createElement('mark');
    mark.className = 'hl';
    mark.textContent = part;
    p.textContent = '';
    p.append(text.slice(0, at), mark, text.slice(at + part.length));
    return mark;
  }
  return null;
}

export class UI {
  constructor(root) {
    this.root = root;
    this.fader = $(`<div class="fader on"></div>`);
    this.tag = $(`<div class="visit-tag" hidden></div>`);
    this.cap = $(`<div class="caption"></div>`);
    this.noteTag = $(`<div class="note-tag pen" hidden></div>`);
    this.box = $(`
      <div class="dialogue" hidden aria-live="polite">
        <div class="speaker"></div>
        <p class="line"></p>
        <div class="dlg-hint"></div>
      </div>`);
    this.hud = $(`
      <div class="hud-btns">
        <button class="btn small menu-btn">menu</button>
        <button class="btn small essay-btn" hidden>read the essay</button>
      </div>`);
    this.essayBtn = this.hud.querySelector('.essay-btn');
    root.append(this.tag, this.cap, this.noteTag, this.box, this.hud, this.fader);
    this.essayBtn.addEventListener('click', () => this.openEssay());
    this.hud.querySelector('.menu-btn').addEventListener('click', () => this.toggleMenu());

    this._advance = null;
    this._back = null;
    this.box.addEventListener('click', () => this.advance());
    addEventListener('keydown', (e) => this.onKey(e));
  }

  get overlayOpen() { return !!(this.essayEl || this.menuEl); }

  onKey(e) {
    if (e.key === 'Escape') { this.closeEssay(); this.closeMenu(); return; }
    if (this.overlayOpen || e.metaKey || e.ctrlKey || e.altKey) return;
    const dialogueUp = !this.box.hidden;
    if (dialogueUp && (e.key === ' ' || e.key === 'Enter')) {
      e.preventDefault();
      if (this.box.classList.contains('prompting')) this.onPromptKey?.(); else this.advance();
      return;
    }
    if (dialogueUp && e.key === 'ArrowRight') { e.preventDefault(); if (!this.box.classList.contains('prompting')) this.advance(); return; }
    if (dialogueUp && e.key === 'ArrowLeft') { e.preventDefault(); this.back(); return; }
    // presenter shortcuts
    const k = e.key.toLowerCase();
    const s = SECTIONS.find((x) => x.hint.toLowerCase() === k);
    if (s) { e.preventDefault(); this.onJump?.(s.key); }
  }

  fade(on, ms = 700) {
    this.fader.style.transitionDuration = `${ms}ms`;
    this.fader.classList.toggle('on', on);
    return sleep(ms);
  }

  // Shows a screen and waits for its primary button. Returns after fade-out.
  async screen(el, { fadeIn = false } = {}) {
    this.root.insertBefore(el, this.fader);
    if (fadeIn) await this.fade(false, 700);
    requestAnimationFrame(() => el.classList.add('in'));
    const go = el.querySelector('.go');
    go.focus({ preventScroll: true });
    await new Promise((r) => go.addEventListener('click', r, { once: true }));
    el.classList.remove('in');
    await sleep(400);
    el.remove();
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
            <button class="btn primary go">SIT DOWN</button>
            <button class="btn read">read the essay</button>
          </div>
          <p class="t-fine">* move your mouse to look around. click a dish to eat.<br/>* ◂ ▸ arrow keys go back and forward in a conversation<br/>* menu (top right) jumps to any section</p>
          <p class="t-by">Brandon Lum · WCWP 100</p>
        </article>
      </section>`);
    el.querySelector('.read').addEventListener('click', () => this.openEssay());
    await this.screen(el, { fadeIn: true });
    await this.fade(true, 500);
  }

  // The thesis, as today's order.
  async prologue() {
    const el = $(`
      <section class="screen title-screen">
        <article class="ticket prologue-ticket">
          ${ticketHead()}
          ${rule}
          <div class="t-row"><span>TODAY'S ORDER</span><span>TABLE ${TABLE_NO}</span></div>
          ${rule}
          <p class="t-label">THE ARGUMENT</p>
          ${prologue.thesis.map((t) => `<p class="pen excerpt">${esc(t)}</p>`).join('')}
          ${rule}
          <p class="t-label">THE COMPARISON</p>
          <ol class="t-items">
            <li><span class="qty">1</span><span class="item">ME<small>Chinese-Cantonese American · no car</small></span></li>
            <li><span class="qty">1</span><span class="item">MY MENTOR<small>Vietnamese American · UCSD 2020 · the Covid era</small></span></li>
          </ol>
          ${rule}
          <div class="t-actions">
            <button class="btn read">read this part</button>
            <button class="btn primary go">FIRST VISIT</button>
          </div>
        </article>
      </section>`);
    el.querySelector('.read').addEventListener('click', () => this.openEssay(prologue.para, prologue.thesis[0]));
    await this.screen(el, { fadeIn: true });
    await this.fade(true, 400);
  }

  // Chapter ticket before each visit: the claim + the essay's own words.
  async chapter(v, i) {
    const el = $(`
      <section class="screen title-screen">
        <article class="ticket chapter-ticket">
          <div class="t-row"><span>VISIT ${i + 1}/${visits.length}</span><span>${esc(v.when)}</span></div>
          ${rule}
          <p class="claim">${esc(v.chapter.claim)}</p>
          <p class="t-label">FROM MY ESSAY</p>
          <p class="pen excerpt">${esc(v.chapter.excerpt)}</p>
          ${rule}
          <div class="t-row"><span>GUESTS: ${v.seats.length + 1}</span><span class="who">${esc(v.withShort)}</span></div>
          <button class="btn primary go">HEAD TO CONVOY</button>
        </article>
      </section>`);
    await this.screen(el, { fadeIn: true });
    await this.fade(true, 400);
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

  // Paper tag with an essay note that follows the cursor.
  note(text, x, y) {
    if (!text || this.overlayOpen) { this.noteTag.hidden = true; return; }
    this.noteTag.textContent = text;
    this.noteTag.hidden = false;
    const w = this.noteTag.offsetWidth, h = this.noteTag.offsetHeight;
    this.noteTag.style.left = `${Math.min(x + 16, innerWidth - w - 8)}px`;
    this.noteTag.style.top = `${Math.max(8, y - h - 12)}px`;
  }

  advance() {
    const a = this._advance;
    if (a) { this._advance = null; a(); }
  }

  back() {
    const b = this._back;
    if (b) { this._back = null; this._advance = null; b(); }
  }

  // Show one spoken line. Resolves 'next' or 'back'. `instant` skips the typewriter.
  say(who, text, { instant = false, canBack = false } = {}) {
    const name = who === 'you' ? 'me' : cast[who]?.name ?? who;
    this.box.hidden = false;
    this.box.classList.remove('prompting');
    this.box.classList.toggle('you', who === 'you');
    this.box.querySelector('.speaker').textContent = name;
    const line = this.box.querySelector('.line');
    const hint = this.box.querySelector('.dlg-hint');
    hint.textContent = '';
    return new Promise(async (resolve) => {
      let done = false;
      const finish = (r) => { if (!done) { done = true; resolve(r); } };
      this._back = canBack ? () => finish('back') : null;
      let skip = instant;
      this._advance = () => (skip = true);
      line.textContent = '';
      for (const ch of text) {
        if (skip || done) break;
        line.textContent += ch;
        await sleep(ch === '.' || ch === '?' || ch === ',' ? 120 : 26);
      }
      if (done) return;
      line.textContent = text;
      if (!instant) await sleep(120);
      hint.textContent = canBack ? '◂ ▸ arrow keys · click ▸' : 'click ▸';
      this._advance = () => finish('next');
      if (canBack) this._back = () => finish('back');
    });
  }

  // A narration prompt that waits for `until` (e.g. a bite). Resolves 'done' or 'back'.
  prompt(text, until, { canBack = false } = {}) {
    this.box.hidden = false;
    this.box.classList.remove('you');
    this.box.querySelector('.speaker').textContent = '';
    this.box.querySelector('.line').innerHTML = `<span class="pen">${esc(text)}</span>`;
    this.box.querySelector('.dlg-hint').textContent = canBack ? 'click a dish · or press space · ◂ back' : 'click a dish · or press space';
    this.box.classList.add('prompting');
    this._advance = null;
    return new Promise((resolve) => {
      let done = false;
      const finish = (r) => { if (!done) { done = true; this.box.classList.remove('prompting'); resolve(r); } };
      this._back = canBack ? () => finish('back') : null;
      until.then(() => finish('done'));
    });
  }

  hideDialogue() { this.box.hidden = true; this._advance = null; this._back = null; }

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
          <p class="research">${esc(c.research)}</p>
          ${rule}
          <p class="t-label">FROM MY ESSAY</p>
          <p class="pen excerpt">${esc(c.excerpt)}</p>
          ${rule}
          <p class="t-thanks">THANK YOU · COME AGAIN</p>
          <div class="t-actions">
            <button class="btn read">read this part</button>
            <button class="btn primary go">${last ? 'FINISH' : 'HEAD BACK'}</button>
          </div>
        </article>
      </section>`);
    el.querySelector('.read').addEventListener('click', () => this.openEssay(c.para, c.excerpt));
    await this.screen(el);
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
    this.root.insertBefore(el, this.fader);
    requestAnimationFrame(() => el.classList.add('in'));
    el.querySelector('.read').addEventListener('click', () => this.openEssay());
    await new Promise((r) => el.querySelector('.again').addEventListener('click', r, { once: true }));
    this.onJump?.('start');
  }

  // para: paragraph index to jump to; quote: text inside it to highlight.
  openEssay(para = null, quote = null) {
    this.closeMenu();
    if (this.essayEl) this.closeEssay();
    const el = $(`
      <section class="essay" role="dialog" aria-modal="true" aria-label="Essay">
        <div class="essay-inner">
          <button class="btn small close">close ✕</button>
          <p class="essay-by">${esc(essay.byline)}</p>
          <h1>${esc(essay.title)}</h1>
          ${essay.paragraphs.map((p, n) => `<p id="p${n}">${esc(p)}</p>`).join('')}
          <h2>Works Cited</h2>
          <ul class="cited">${essay.worksCited.map((c) => `<li>${esc(c)}</li>`).join('')}</ul>
        </div>
      </section>`);
    this.root.append(el);
    this.essayEl = el;
    this.noteTag.hidden = true;
    el.querySelector('.close').addEventListener('click', () => this.closeEssay());
    el.addEventListener('click', (e) => e.target === el && this.closeEssay());
    requestAnimationFrame(() => {
      el.classList.add('in');
      if (para != null) {
        const p = el.querySelector(`#p${para}`);
        const target = markQuote(p, quote) ?? p;
        if (target === p) p.classList.add('hl');
        target.scrollIntoView({ block: 'center' });
      }
    });
  }

  closeEssay() {
    if (!this.essayEl) return;
    this.essayEl.remove();
    this.essayEl = null;
  }

  toggleMenu() { this.menuEl ? this.closeMenu() : this.openMenu(); }

  openMenu() {
    const el = $(`
      <section class="menu-overlay" role="dialog" aria-label="Sections">
        <article class="ticket menu-ticket">
          <div class="t-row"><span>MENU</span><span>TABLE ${TABLE_NO}</span></div>
          ${rule}
          <ol class="t-items">
            ${SECTIONS.map((s) => `<li><button class="menu-item" data-key="${s.key}"><span class="qty">${s.hint}</span><span class="item">${s.label}${s.sub ? `<small>${esc(s.sub)}</small>` : ''}</span></button></li>`).join('')}
          </ol>
          ${rule}
          <div class="t-actions">
            <button class="btn read">read the essay</button>
            <button class="btn close">close</button>
          </div>
          <p class="t-fine">keys: P, 1 to 5, M, E · esc closes</p>
        </article>
      </section>`);
    this.root.append(el);
    this.menuEl = el;
    el.querySelectorAll('.menu-item').forEach((b) => b.addEventListener('click', () => { this.closeMenu(); this.onJump?.(b.dataset.key); }));
    el.querySelector('.read').addEventListener('click', () => this.openEssay());
    el.querySelector('.close').addEventListener('click', () => this.closeMenu());
    el.addEventListener('click', (e) => e.target === el && this.closeMenu());
  }

  closeMenu() {
    if (!this.menuEl) return;
    this.menuEl.remove();
    this.menuEl = null;
  }
}
