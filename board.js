// Papan catur: klik, seret, papan ketik, panah, dan animasi.
const F = 'abcdefgh';
const NAME = { p: 'pion', n: 'Kuda', b: 'Gajah', r: 'Benteng', q: 'Menteri', k: 'Raja' };

export class Board {
  constructor(el, onMove) {
    this.el = el; this.onMove = onMove; this.pos = {}; this.flip = false; this.dests = {}; this.sel = null; this.user = []; this.arrows = []; this.cur = 'e2';
    el.innerHTML = '<div class="sqs"></div><div class="pcs"></div><svg class="arr" viewBox="0 0 8 8" aria-hidden="true"></svg><div class="promo" hidden></div>';
    [this.sqs, this.pcs, this.svg, this.promo] = el.children;
    for (let i = 0; i < 64; i++) { const d = document.createElement('div'); this.sqs.append(d); }
    this.els = new Map(); this.layout();
    el.addEventListener('pointerdown', e => this.down(e));
    el.addEventListener('pointermove', e => this.drag && this.moveDrag(e));
    el.addEventListener('pointerup', e => this.up(e));
    el.addEventListener('pointercancel', () => this.endDrag());
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('keydown', e => this.key(e));
  }
  xy(s) { const f = F.indexOf(s[0]), r = +s[1] - 1; return this.flip ? [7 - f, r] : [f, 7 - r]; }
  at(e) { const b = this.el.getBoundingClientRect(), x = Math.floor((e.clientX - b.left) / b.width * 8), y = Math.floor((e.clientY - b.top) / b.height * 8); if (x < 0 || y < 0 || x > 7 || y > 7) return null; return this.flip ? F[7 - x] + (y + 1) : F[x] + (8 - y); }
  layout() {
    [...this.sqs.children].forEach((d, i) => { const x = i % 8, y = i >> 3, s = this.flip ? F[7 - x] + (y + 1) : F[x] + (8 - y); d.dataset.s = s; d.className = 'sq ' + ((x + y) % 2 ? 'dk' : 'lt'); d.innerHTML = (x === 0 ? `<i class="rk">${s[1]}</i>` : '') + (y === 7 ? `<i class="fl">${s[0]}</i>` : ''); });
    for (const [s, p] of this.els) this.place(p, s);
    this.marks();
  }
  place(p, s) { const [x, y] = this.xy(s); p.style.transform = `translate(${x * 100}%,${y * 100}%)`; }
  sq(s) { return this.sqs.querySelector(`[data-s="${s}"]`); }

  set(o) {
    if (o.flip != null && o.flip !== this.flip) { this.flip = o.flip; this.layout(); }
    if (o.fen) this.fen(o.fen, o.instant);
    this.dests = o.dests || {}; this.last = o.last || null; this.check = o.check || null; this.arrows = o.arrows || []; this.hl = o.hl || {};
    this.sel = null; if (o.fen) this.user = []; this.promo.hidden = true;
    this.marks();
  }
  fen(fen, instant) {
    const next = {}; fen.split(' ')[0].split('/').forEach((row, i) => { let f = 0; for (const ch of row) if (+ch) f += +ch; else next[F[f++] + (8 - i)] = (ch < 'a' ? 'w' : 'b') + ch.toLowerCase(); });
    const gone = [], neu = [];
    for (const [s, el] of this.els) if (next[s] !== el.dataset.p) gone.push([s, el]);
    for (const s in next) if (this.els.get(s)?.dataset.p !== next[s]) neu.push(s);
    for (const [s] of gone) this.els.delete(s);
    this.pcs.classList.toggle('still', !!instant || !!this.dropped);
    for (const s of neu) {
      const d = ([a]) => Math.hypot(F.indexOf(a[0]) - F.indexOf(s[0]), a[1] - s[1]);
      const c = gone.filter(g => g[1] && g[1].dataset.p === next[s]).sort((a, b) => d(a) - d(b))[0];
      let el; if (c) { el = c[1]; c[1] = null; } else { el = document.createElement('div'); el.dataset.p = next[s]; el.className = 'p ' + next[s]; this.pcs.append(el); }
      this.els.set(s, el); this.place(el, s);
    }
    for (const g of gone) g[1]?.remove();
    this.pos = next; this.dropped = false;
  }
  marks() {
    for (const d of this.sqs.children) { const s = d.dataset.s, c = d.classList;
      c.toggle('last', !!this.last?.includes(s)); c.toggle('sel', this.sel === s); c.toggle('chk', this.check === s);
      c.toggle('dot', !!(this.sel && this.dests[this.sel]?.some(m => m.to === s))); c.toggle('cap', !!this.pos[s]); c.toggle('cur', !!this.kb && this.cur === s);
      for (const k of ['good', 'bad', 'star', 'hint']) c.toggle(k, !!this.hl?.[k]?.includes(s));
    }
    this.svg.innerHTML = [...this.arrows, ...this.user].map(a => {
      const col = a.c || 'var(--arrow)'; if (a.a === a.b) { const [x, y] = this.xy(a.a); return `<circle cx="${x + .5}" cy="${y + .5}" r=".44" fill="none" stroke="${col}" stroke-width=".08" opacity=".85"/>`; }
      const [x1, y1] = this.xy(a.a), [x2, y2] = this.xy(a.b), L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, w = a.w || .15;
      const sx = x1 + .5 + ux * .3, sy = y1 + .5 + uy * .3, ex = x2 + .5 - ux * .1, ey = y2 + .5 - uy * .1, hx = ex - ux * .38, hy = ey - uy * .38;
      return `<g opacity="${a.o || .82}"><path d="M${sx} ${sy}L${hx} ${hy}" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M${ex} ${ey}L${hx - uy * w * 1.5} ${hy + ux * w * 1.5}L${hx + uy * w * 1.5} ${hy - ux * w * 1.5}Z" fill="${col}"/></g>`;
    }).join('');
  }
  down(e) {
    if (!this.promo.hidden) { if (!e.target.closest('.promo')) { this.promo.hidden = true; this.sel = null; this.fenBack(); this.marks(); } return; }
    const s = this.at(e); if (!s) return; this.kb = false;
    if (e.button === 2) { this.ra = s; return; }
    if (this.onTap) { this.onTap(s); return; }
    if (this.user.length) { this.user = []; }
    if (this.sel && this.sel !== s && this.try(this.sel, s)) return;
    if (this.dests[s]) {
      const was = this.sel === s; this.sel = s; this.marks();
      const el = this.els.get(s); this.drag = { s, el, was, x: e.clientX, y: e.clientY }; try { this.el.setPointerCapture(e.pointerId); } catch (x) {}
    } else { this.sel = null; this.marks(); }
  }
  moveDrag(e) {
    const d = this.drag; if (!d.on && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return;
    d.on = true; const b = this.el.getBoundingClientRect(), u = b.width / 8; d.el.classList.add('drag');
    d.el.style.transform = `translate(${e.clientX - b.left - u / 2}px,${e.clientY - b.top - u / 2}px)`;
    const o = this.at(e); this.over?.classList.remove('over'); this.over = o && this.sq(o); this.over?.classList.add('over');
  }
  up(e) {
    if (this.ra) { const s = this.at(e); if (s) { const i = this.user.findIndex(a => a.a === this.ra && a.b === s); i >= 0 ? this.user.splice(i, 1) : this.user.push({ a: this.ra, b: s, c: 'var(--accent)' }); this.marks(); } this.ra = null; return; }
    const d = this.drag; if (!d) return; const s = this.at(e); this.endDrag(false);
    if (d.on) { if (s && s !== d.s) { this.dropped = true; if (this.try(d.s, s)) return; this.dropped = false; } this.place(d.el, d.s); }
    else if (d.was) { this.sel = null; this.marks(); }
  }
  endDrag(back = true) { const d = this.drag; this.over?.classList.remove('over'); this.over = null; if (!d) return; d.el.classList.remove('drag'); if (back) this.place(d.el, d.s); this.drag = null; }
  fenBack() { for (const [s, el] of this.els) this.place(el, s); }
  try(a, b) {
    const ms = this.dests[a]?.filter(m => m.to === b); if (!ms?.length) return false;
    if (ms.length > 1 && this.autoq) { this.sel = null; this.onMove(a + b + 'q'); return true; }
    if (ms.length > 1) { this.ask(a, b, ms); return true; }
    this.sel = null; this.onMove(a + b + (ms[0].promotion || '')); return true;
  }
  ask(a, b, ms) {
    const [x, y] = this.xy(b), col = this.pos[a][0]; this.promo.hidden = false; this.promo.style.left = x * 12.5 + '%'; this.promo.style[y < 4 ? 'top' : 'bottom'] = 0; this.promo.style[y < 4 ? 'bottom' : 'top'] = 'auto';
    this.promo.innerHTML = 'qrbn'.split('').map(t => `<button class="p ${col}${t}" data-t="${t}" aria-label="${NAME[t]}"></button>`).join('');
    this.promo.onclick = e => { const t = e.target.dataset.t; if (t) { this.promo.hidden = true; this.sel = null; this.onMove(a + b + t); } };
    this.promo.firstChild.focus();
  }
  key(e) {
    const D = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (e.target !== this.el) return;
    if (D) { e.preventDefault(); e.stopPropagation(); this.kb = true; const m = this.flip ? -1 : 1, f = Math.min(7, Math.max(0, F.indexOf(this.cur[0]) + D[0] * m)), r = Math.min(8, Math.max(1, +this.cur[1] + D[1] * m)); this.cur = F[f] + r; this.marks(); this.say?.(this.cur + (this.pos[this.cur] ? ' ' + NAME[this.pos[this.cur][1]] + (this.pos[this.cur][0] === 'w' ? ' putih' : ' hitam') : ' kosong')); }
    else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.kb = true; if (this.onTap) return this.onTap(this.cur); if (this.sel && this.sel !== this.cur && this.try(this.sel, this.cur)) return; this.sel = this.dests[this.cur] && this.sel !== this.cur ? this.cur : null; this.marks(); }
    else if (e.key === 'Escape') { this.sel = null; this.marks(); }
  }
}
