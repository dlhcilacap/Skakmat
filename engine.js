// Pembungkus Stockfish (UCI) dengan antrean dan mesin cadangan sederhana.
import { Chess } from './vendor/chess.js';

export const toMove = u => ({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });
export const toUci = m => m.from + m.to + (m.promotion || '');
// Peluang menang -1..1 dari sudut pandang pihak yang melangkah.
export const wp = l => !l ? 0 : l.mate != null ? (l.mate > 0 ? 1 : -1) : 2 / (1 + Math.exp(-.00368208 * l.cp)) - 1;

const CFG_FULL = { elo: 0 };

export class Engine {
  constructor() { this.epoch = 0; this.q = Promise.resolve(); this.active = null; this.kind = ''; this.opts = {}; this.ready = this.boot(); }

  async boot() {
    try { await this.start(new URL('engine/stockfish.js', location.href).href); this.kind = 'stockfish'; return; } catch (e) { this.kill(); }
    try {
      const [js, wasm] = await Promise.all([fetch('engine/stockfish.js').then(r => r.text()), fetch('engine/stockfish.wasm').then(r => r.arrayBuffer())]);
      const w = URL.createObjectURL(new Blob([wasm], { type: 'application/wasm' }));
      const src = js.replace('self.location.hash.substr(1)', JSON.stringify(encodeURIComponent(w)));
      await this.start(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); this.kind = 'stockfish'; return;
    } catch (e) { this.kill(); }
    this.kind = 'cadangan';
  }
  kill() { try { this.w?.terminate(); } catch (e) {} this.w = null; }

  start(url) {
    return new Promise((ok, no) => {
      const t = setTimeout(() => no(new Error('timeout')), 20000);
      const w = this.w = new Worker(url);
      w.onerror = e => { clearTimeout(t); no(e); };
      w.onmessage = e => {
        const l = typeof e.data === 'string' ? e.data : '';
        if (l === 'uciok') { this.send('setoption name Hash value 32'); this.send('isready'); }
        else if (l === 'readyok') { clearTimeout(t); w.onmessage = e => this.line(String(e.data)); ok(); }
      };
      w.postMessage('uci');
    });
  }
  send(s) { this.w.postMessage(s); }

  // Batalkan semua pencarian yang sedang berjalan atau mengantre.
  cancel() { this.epoch++; if (this.active) { this.active.dead = true; this.w && this.send('stop'); } }

  // Hasil: { best, lines:[{cp|mate, pv:[uci], depth}] } atau null bila dibatalkan.
  search(o) {
    const ep = this.epoch;
    if (this.active?.bg) { this.active.dead = true; this.w && this.send('stop'); }
    const p = this.q.then(async () => { await this.ready; return ep !== this.epoch ? null : this.run(o); });
    this.q = p.catch(() => null);
    return this.q;
  }
  set(name, v) { if (this.opts[name] !== v) { this.opts[name] = v; this.send(`setoption name ${name} value ${v}`); } }

  run(o) {
    if (!this.w) return mini(o);
    return new Promise(res => {
      this.active = { bg: o.bg, dead: false, lines: [], onInfo: o.onInfo, res };
      this.set('MultiPV', o.mpv || 1);
      this.set('UCI_LimitStrength', o.elo ? 'true' : 'false');
      if (o.elo) this.set('UCI_Elo', o.elo);
      this.send('position fen ' + o.fen);
      this.send('go' + (o.depth ? ' depth ' + o.depth : '') + (o.time ? ' movetime ' + o.time : ''));
    });
  }
  line(l) {
    const a = this.active; if (!a) return;
    if (l.startsWith('info') && l.includes(' pv ') && !/bound/.test(l)) {
      const m = l.match(/ depth (\d+).* multipv (\d+) score (cp|mate) (-?\d+).* pv (.*)/); if (!m) return;
      a.lines[m[2] - 1] = { depth: +m[1], cp: m[3] === 'cp' ? +m[4] : null, mate: m[3] === 'mate' ? +m[4] : null, pv: m[5].trim().split(' ') };
      if (a.onInfo && !a.dead) a.onInfo(a.lines.filter(Boolean));
    } else if (l.startsWith('bestmove')) {
      this.active = null; const b = l.split(' ')[1];
      a.res(a.dead ? null : { best: b === '(none)' ? null : b, lines: a.lines.filter(Boolean) });
    }
  }
}

// Mesin cadangan bila Stockfish tidak bisa dimuat: pencarian 2 langkah atas materi dan posisi.
const V = { p: 100, n: 310, b: 325, r: 500, q: 900, k: 0 };
function stat(c) {
  let s = 0; const b = c.board();
  for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { const q = b[r][f]; if (!q) continue; const mid = 7 - Math.abs(3.5 - r) - Math.abs(3.5 - f); const v = V[q.type] + (q.type === 'k' ? -mid * 2 : mid * 4) + (q.type === 'p' ? (q.color === 'w' ? 6 - r : r - 1) * 6 : 0); s += q.color === c.turn() ? v : -v; }
  return s;
}
function nega(c, d, a, b) {
  if (c.isCheckmate()) return -29000 - d; if (c.isDraw() || c.isStalemate()) return 0; if (d <= 0) return stat(c);
  const ms = c.moves({ verbose: true }).sort((x, y) => (V[y.captured] || 0) - (V[x.captured] || 0));
  for (const m of ms) { c.move(m); const s = -nega(c, d - 1, -b, -a); c.undo(); if (s >= b) return b; if (s > a) a = s; }
  return a;
}
async function mini(o) {
  await new Promise(r => setTimeout(r, 30));
  const c = new Chess(o.fen), out = [];
  for (const m of c.moves({ verbose: true })) { c.move(m); const s = -nega(c, 1, -99999, 99999); c.undo(); out.push({ depth: 2, cp: Math.abs(s) > 20000 ? null : s, mate: Math.abs(s) > 20000 ? (s > 0 ? 1 : -1) : null, pv: [toUci(m)], s }); }
  out.sort((a, b) => b.s - a.s); const lines = out.slice(0, o.mpv || 1); o.onInfo?.(lines);
  return { best: lines[0]?.pv[0] || null, lines };
}
