import { Chess } from './vendor/chess.js';
import { Engine, toMove, toUci, wp } from './engine.js';
import { Board } from './board.js';
import { LEVELS, THEMES as TH1, THEME_TIP, OPENINGS, ENDGAMES as E1, LESSONS as L1, NAMES } from './data.js';
import { TOKOH, VARIAN, VOOR, TEMA, TEMA_LAIN, TIP2, STRATEGI, END2 } from './data2.js';

export const THEMES = Object.assign({}, TH1, ...Object.values(TEMA), TEMA_LAIN), TIPS = { ...THEME_TIP, ...TIP2 }, ENDGAMES = [...E1, ...END2], LESSONS = [...L1, ...STRATEGI];
export const PWA = document.documentElement.hasAttribute('data-pwa'); // versi mandiri di luar Claude
export const R = {}; // mode dari modul lain: Home, Belajar, Stat, Tur, Net, Edit
export { LEVELS, OPENINGS, L1, STRATEGI, Chess, toMove, toUci, wp };

export const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const START = new Chess().fen(), sleep = ms => new Promise(r => setTimeout(r, ms));
export const PN = { p: 'pion', n: 'Kuda', b: 'Gajah', r: 'Benteng', q: 'Menteri', k: 'Raja' }, PV = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 100 };
export const eng = new Engine();
export const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

/* ---------- Penyimpanan ---------- */
const BLANK = { v: 1, at: 0, rt: 800, prt: 800, rh: [], ph: [], done: {}, fail: [], th: {}, games: [], mist: [], open: {}, end: {}, les: {}, days: {}, rush: 0, coord: 0, best: {}, daily: {}, gm: {}, cups: 0, solved: 0,
  set: { nota: 'id', sound: true, coord: true, evb: false, papan: 'laut', coach: true, lvl: 3, side: 'w', tc: '0', tab: 'komp', celo: 1000, bidak: 'cburnett', voice: false, buta: false, autoq: false, depth: 22, mpv: 3, penuh: true, var: 'acak', voor: 'q' } };
export let S = structuredClone(BLANK);
const ls = { get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const fill = o => ({ ...structuredClone(BLANK), ...o, set: { ...BLANK.set, ...(o?.set || {}) } });
S = fill(ls.get('skakmat') || {});
// Pulihkan cadangan: digabung dengan kemajuan yang sudah ada. Isi yang tidak wajar ditolak.
export function restore(t) { try { if (/[<>&]|\\["']/.test(t)) return false; const o = JSON.parse(t); if (!o || typeof o.rt !== 'number' || !Array.isArray(o.games) || typeof o.prt !== 'number') return false; S = merge(S, fill(o)); save(); prefs(); return true; } catch (e) { return false; } }
let remote = null, rt = 0, pushing = false;
export function save() { S.at = Date.now(); ls.set('skakmat', S); clearTimeout(rt); if (remote) rt = setTimeout(push, 1500); }
async function push() { if (pushing) { rt = setTimeout(push, 1500); return; } pushing = true; try { await remote.set(JSON.parse(JSON.stringify(S))); } catch (e) {} pushing = false; }
function merge(a, b) {
  const n = a.at >= b.at ? a : b, o = n === a ? b : a, r = fill(structuredClone(n)); const by = (x, y, k) => { const m = new Map(); for (const q of [...x, ...y]) m.set(q[k], q); return [...m.values()]; };
  for (const k of ['done', 'open', 'end', 'les', 'daily', 'gm']) r[k] = { ...(o[k] || {}), ...r[k] };
  for (const d in o.days || {}) r.days[d] = Math.max(r.days[d] || 0, o.days[d]);
  r.games = by(o.games || [], r.games, 'id').sort((x, y) => y.id - x.id).slice(0, 120); r.mist = by(o.mist || [], r.mist, 'fen').slice(-60); r.fail = [...new Set([...r.fail, ...(o.fail || [])])].filter(x => !r.done[x.split(':')[0]] || r.fail.includes(x)).slice(-300); for (const k in o.best || {}) r.best[k] = Math.max(r.best[k] || 0, o.best[k]); r.cups = Math.max(r.cups, o.cups || 0); r.solved = Math.max(r.solved, o.solved || 0);
  r.rush = Math.max(r.rush, o.rush || 0); r.coord = Math.max(r.coord, o.coord || 0); return r;
}
let netReady; export const net = new Promise(r => netReady = r); // { u, db } atau null
(async () => { // Simpan per akun agar kemajuan ikut ke perangkat lain.
  try {
    const u = await window.claude?.use?.('user'), db = await window.claude?.use?.('db'); if (!u || !db) { netReady(null); return; } netReady({ u, db });
    const id = await u.id(); if (!id) return; const doc = db.doc('data/users/' + id + '/skakmat'), s = await doc.get();
    if (s.exists) { S = merge(S, structuredClone(s.data())); ls.set('skakmat', S); prefs(); if (mode?.wide) mode.render(); }
    else if (s.metadata?.fromCache) return;
    remote = doc; if (S.at) push();
  } catch (e) {}
})();
let dl = null, sample = null, tts = null;
(async () => { try { tts = await window.claude?.use?.('tts'); } catch (e) {} })();
// Bacakan teks pelatih. Notasi bidak dieja menjadi kata.
export function speak(t, force) {
  if (!force && !S.set.voice) return; const N = S.set.nota === 'id' ? { R: 'Raja', M: 'Menteri', B: 'Benteng', G: 'Gajah', K: 'Kuda' } : { K: 'Raja', Q: 'Menteri', R: 'Benteng', B: 'Gajah', N: 'Kuda' };
  t = t.replace(/<[^>]+>/g, '').replace(/O-O-O/g, 'rokade panjang').replace(/O-O/g, 'rokade pendek').replace(/\b([A-Z])([a-h1-8]?)(x?)([a-h][1-8])/g, (a, p, d, x, q) => N[p] ? `${N[p]} ${x ? 'makan ' : 'ke '}${q}` : a).replace(/([a-h])x([a-h][1-8])/g, '$1 makan $2').replace(/=([A-Z])/g, (a, p) => ' promosi ' + (N[p] || '')).replace(/#/g, ' skakmat').replace(/\+/g, ' skak').replace(/\d+\.+ ?/g, '').slice(0, 900);
  if (tts) { tts.speak(t).catch(() => {}); return; }
  try { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'id-ID'; const v = speechSynthesis.getVoices().find(v => /^id/i.test(v.lang)); if (v) u.voice = v; speechSynthesis.speak(u); } catch (e) {}
}

export const saveFile = async (filename, data) => { if (!dl) { copy(data); return; } try { await dl.save({ filename, data }); } catch (e) {} };
(async () => { if (PWA) { dl = { save: async ({ filename, data }) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'text/plain' })); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); } }; return; } try { dl = await window.claude?.use?.('downloads'); } catch (e) {} })();
(async () => { try { sample = await window.claude?.use?.('sample'); if (sample && mode === An) An.render(); } catch (e) {} })();

/* ---------- Bantuan catur ---------- */
export const nota = s => S.set.nota === 'id' ? s.replace(/[KQRBN]/g, c => ({ K: 'R', Q: 'M', R: 'B', B: 'G', N: 'K' })[c]) : s;
export const after = (fen, u) => { const c = new Chess(fen); c.move(toMove(u)); return c.fen(); };
export const sanOf = (fen, u) => { try { return nota(new Chess(fen).move(toMove(u)).san); } catch (e) { return u; } };
export function pvSan(fen, pv, n = 8) { const c = new Chess(fen); let o = ''; for (const u of pv.slice(0, n)) { try { const no = c.moveNumber(), w = c.turn() === 'w'; const m = c.move(toMove(u)); o += (w ? no + '. ' : o ? '' : no + '... ') + nota(m.san) + ' '; } catch (e) { break; } } return o.trim(); }
export const evTxt = (l, turn) => { if (!l) return '–'; const s = turn === 'w' ? 1 : -1; if (l.mate != null) return (l.mate * s > 0 ? '' : '-') + 'M' + Math.abs(l.mate); const v = l.cp * s / 100; return (v > 0 ? '+' : '') + v.toFixed(1); };
export const win = l => 50 + 50 * wp(l);
export function dests(c) { const d = {}; for (const m of c.moves({ verbose: true })) (d[m.from] ||= []).push({ to: m.to, promotion: m.promotion }); return d; }
const kingSq = (c, col) => c.board().flat().find(q => q && q.type === 'k' && q.color === col)?.square;
const F = 'abcdefgh';
function hits(c, s) { // petak yang diserang bidak di s
  const q = c.get(s); if (!q) return []; const f = F.indexOf(s[0]), r = +s[1] - 1, o = [], sq = (a, b) => a < 0 || b < 0 || a > 7 || b > 7 ? null : F[a] + (b + 1);
  const B = [[1, 1], [1, -1], [-1, 1], [-1, -1]], R = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  if (q.type === 'p') { const d = q.color === 'w' ? 1 : -1; return [sq(f + 1, r + d), sq(f - 1, r + d)].filter(Boolean); }
  if (q.type === 'n') return [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]].map(([a, b]) => sq(f + a, r + b)).filter(Boolean);
  for (const [a, b] of q.type === 'b' ? B : q.type === 'r' ? R : [...B, ...R]) for (let i = 1; i < (q.type === 'k' ? 2 : 8); i++) { const t = sq(f + a * i, r + b * i); if (!t) break; o.push(t); if (c.get(t)) break; }
  return o;
}
// Kalimat yang menjelaskan apa yang dilakukan sebuah langkah.
export function tell(fen, u) {
  const c = new Chess(fen), me = c.turn(); let m; try { m = c.move(toMove(u)); } catch (e) { return ''; }
  if (c.isCheckmate()) return 'langsung skakmat'; const o = [];
  if (m.captured) o.push('memakan ' + PN[m.captured]); if (m.promotion) o.push('promosi menjadi ' + PN[m.promotion]);
  const t = hits(c, m.to).map(s => c.get(s)).filter(q => q && q.color !== me && (q.type === 'k' || PV[q.type] > PV[m.piece] || (PV[q.type] >= 3 && !c.isAttacked(m.to, c.turn()))));
  if (t.length > 1) o.push('menyerang ' + t.slice(0, 3).map(q => PN[q.type]).join(' dan ') + ' sekaligus');
  else { if (c.inCheck()) o.push('memberi skak'); else if (t.length) o.push('mengancam ' + PN[t[0].type]); }
  if (/^O-O/.test(m.san)) o.push('mengamankan Raja');
  if (!o.length && 'nb'.includes(m.piece) && m.from[1] === (me === 'w' ? '1' : '8')) o.push('mengembangkan ' + PN[m.piece]);
  if (!o.length && m.piece === 'p' && 'de'.includes(m.to[0]) && '45'.includes(m.to[1])) o.push('menguasai pusat');
  if (c.isStalemate()) return 'tetapi hasilnya pat, jadi remis';
  return o.join(', ') || 'memperbaiki posisi ' + PN[m.piece];
}
const BOOK = new Map(); { for (const l of NAMES.split('\n')) { const [m, n] = l.split('|'), c = new Chess(); for (const s of m.split(' ')) c.move(s); const k = c.fen().split(' ').slice(0, 2).join(' '); if (!BOOK.has(k)) BOOK.set(k, n); } }
export const bookKey = f => BOOK.get(f.split(' ').slice(0, 2).join(' '));
export function opening(fens) { for (let i = Math.min(fens.length - 1, 24); i > 0; i--) { const n = bookKey(fens[i]); if (n) return n; } return ''; }

/* ---------- Suara ---------- */
let ac; addEventListener('pointerdown', () => { try { ac ||= new AudioContext(); ac.state === 'suspended' && ac.resume(); } catch (e) {} }, true);
function tone(f, d = .07, t = 0, type = 'triangle', v = .16) { if (!ac || !S.set.sound) return; const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(f * .6, n + d); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + d); }
export const snd = { move: () => tone(320), cap: () => { tone(210, .09, 0, 'square', .08); tone(420, .05, .02); }, check: () => { tone(620, .1); tone(780, .1, .08); }, ok: () => [523, 659, 784].forEach((f, i) => tone(f, .16, i * .09)), no: () => tone(150, .22, 0, 'sawtooth', .07), end: () => [392, 523, 659].forEach(f => tone(f, .5)) };
export function moveSnd(m, c) { c.inCheck() ? snd.check() : m.captured ? snd.cap() : snd.move(); }

/* ---------- Tampilan bersama ---------- */
export let mode = null, clicks = {};
export const board = new Board($('#board'), u => mode.onMove?.(u)); board.say = t => $('#say').textContent = t;
export const panel = $('#panel'), home = $('#home');
export const act = (o) => { clicks = o; };
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (!b || b.disabled) return; const [k, ...a] = b.dataset.do.split(':'); clicks[k]?.(...a, b); });
export const btn = (d, t, c = '', x = '') => `<button data-do="${d}" class="${c}" ${x}>${t}</button>`;
export const seg = (k, v, os) => `<div class="seg" role="group">${os.map(([a, t]) => btn(`${k}:${a}`, t, '', `aria-pressed="${a === String(v)}"`)).join('')}</div>`;
export function toast(t) { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => e.hidden = true, 2600); }
export async function copy(t) { try { await navigator.clipboard.writeText(t); toast('Tersalin'); } catch (e) { toast('Tidak bisa menyalin di sini'); } }
export function prefs() { const d = document.documentElement.dataset; d.papan = S.set.papan; d.bidak = S.set.bidak; board.autoq = S.set.autoq; $('#board').classList.toggle('buta', !!S.set.buta); $('#board').classList.toggle('nocoord', !S.set.coord); }
export function draw(fen, o = {}) {
  const c = o.c || new Chess(fen); board.set({ fen, flip: o.flip, instant: o.instant, last: o.last && [o.last.slice(0, 2), o.last.slice(2, 4)], check: c.inCheck() ? kingSq(c, c.turn()) : null, dests: o.free ? dests(c) : {}, arrows: o.arrows, hl: o.hl });
}
export function evbar(l, turn, on = true) {
  const e = $('#ev'); e.hidden = !on; if (!on || !l) return; const w = turn === 'w' ? win(l) : 100 - win(l); e.classList.toggle('flip', board.flip); e.classList.toggle('neg', w < 50);
  e.children[0].style.height = Math.max(3, Math.min(97, w)) + '%'; e.children[1].textContent = evTxt(l, turn).replace(/^[+-]/, '');
}
export function bars(a, b) { $('#top').innerHTML = a || ''; $('#bot').innerHTML = b || ''; }
export function caps(fen, col) { // bidak yang sudah dimakan oleh col
  const n = { p: 8, n: 2, b: 2, r: 2, q: 1 }, op = col === 'w' ? 'b' : 'w'; let d = 0, h = ''; const cnt = {}; for (const ch of fen.split(' ')[0]) if (/[a-z]/i.test(ch)) { const k = (ch < 'a' ? 'w' : 'b') + ch.toLowerCase(); cnt[k] = (cnt[k] || 0) + 1; }
  for (const t in n) { h += `<i class="p ${op + t}"></i>`.repeat(Math.max(0, n[t] - (cnt[op + t] || 0))); d += ((cnt[col + t] || 0) - (cnt[op + t] || 0)) * PV[t]; }
  return `<span class="cap">${h}${d > 0 ? `<em>+${d}</em>` : ''}</span>`;
}
export function moveList(moves, cur, tags, start = START) {
  const c = new Chess(start); let h = '', open = false;
  moves.forEach((u, i) => { const w = c.turn() === 'w', n = c.moveNumber(); if (w || !i) h += `<span>${n}.</span>`; if (!i && !w) h += '<span>…</span>'; const m = c.move(toMove(u)), t = tags?.[i]; h += btn('ply:' + (i + 1), nota(m.san) + (t && t.sym ? `<span class="tag c-${t.k}" title="${t.t}" style="padding:0">${t.sym}</span>` : ''), '', i + 1 === cur ? 'aria-current="true"' : ''); });
  return `<div class="moves num" id="moves">${h || '<span></span><span style="grid-column:span 2">Belum ada langkah</span>'}</div>`;
}
export function scrollMoves() { const b = $('#moves'), e = b?.querySelector('[aria-current]'); if (e) b.scrollTop = e.offsetTop - b.clientHeight / 2; }
/* ---------- Layar penuh di HP ---------- */
const ICO = { back: 'M15 5l-7 7 7 7', menu: 'M4 7h16M4 12h16M4 17h16', hint: 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5.9 1 .9 1.7h5.4c0-.7.3-1.2.9-1.7A6 6 0 0 0 12 3z', undo: 'M9 14L4 9l5-5M4 9h9a6 6 0 0 1 0 12h-3', prev: 'M15 5l-7 7 7 7', next: 'M9 5l7 7-7 7', flip: 'M7 4v15M7 4L4 7M7 4l3 3M17 20V5M17 20l-3-3M17 20l3-3', chart: 'M4 20V10M10 20V4M16 20v-7M21 20H3', plus: 'M12 5v14M5 12h14', eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', again: 'M20 11a8 8 0 1 0-2 6M20 5v6h-6', cup: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H4c0 3 2 4 4 4M16 6h4c0 3-2 4-4 4M12 13v4M8 20h8' };
const ic = k => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICO[k]}"/></svg>`;
export const phone = () => matchMedia('(max-width:759px)').matches; let lock = null, fHash = '', full = 0;
export function setFokus(on) {
  const c = document.body.classList, was = c.contains('fokus'); if (on === was) return; c.toggle('fokus', on); $('#fsheet').className = '';
  if (on) { fHash = location.hash; if (!phone()) return; if (PWA && !history.state?.f) try { history.pushState({ f: 1 }, ''); } catch (e) {} if (S.set.penuh !== false && document.fullscreenEnabled && !document.fullscreenElement) document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(() => full = 1).catch(() => {}); navigator.wakeLock?.request('screen').then(l => lock = l).catch(() => {}); }
  else { lock?.release().catch(() => {}); lock = null; if (full && document.fullscreenElement) document.exitFullscreen().catch(() => {}); full = 0; }
}
// Kepala, strip langkah, dan bilah alat untuk tampilan HP.
export function fok(o) {
  $('#fhead').innerHTML = `<button data-f="back" aria-label="Kembali">${ic('back')}</button><div><b>${o.t || ''}</b>${o.s ? `<small>${o.s}</small>` : ''}</div>${o.menu ? `<button data-f="menu" aria-label="Menu">${ic('menu')}</button>` : '<button disabled aria-hidden="true"></button>'}`;
  const st = $('#fstrip'); st.innerHTML = o.strip || ''; const cur = st.querySelector('[aria-current]'); if (cur) st.scrollLeft = cur.offsetLeft - st.clientWidth / 2;
  $('#fbar').innerHTML = (o.tools || []).map(([d, i, t, x = '', c = '']) => `<button data-do="${d}" class="${c}" ${x}>${ic(i)}<span>${t}</span></button>`).join('');
  if (o.menu) $('#fsheet').innerHTML = `<div role="menu">${o.menu.map(([d, t, r, c]) => `<button data-do="${d}" role="menuitem" ${c ? `data-c="${c}" class="warn"` : ''}>${t}${r ? `<small>${r}</small>` : ''}</button>`).join('')}<button data-f="tutup">Tutup</button></div>`;
}
export function strip(moves, cur, start = START) { const c = new Chess(start); return moves.map((u, i) => { const w = c.turn() === 'w', n = c.moveNumber(), m = c.move(toMove(u)); return (w || !i ? `<span>${n}.</span>` : '') + btn('ply:' + (i + 1), nota(m.san), '', i + 1 === cur ? 'aria-current="true"' : ''); }).join('') || '<span>Belum ada langkah</span>'; }
const fBack = () => { const s = $('#fsheet'); if (s.className) { s.className = ''; return; } if (mode === Play) { Play.peek = 1; Play.keep(); Play.render(); scrollTo(0, 0); } else (clicks.home || clicks.lob)?.(); };
document.addEventListener('click', e => {
  const f = e.target.closest('[data-f]')?.dataset.f, s = $('#fsheet'); if (f === 'back') { if (PWA && history.state?.f) history.back(); else fBack(); } else if (f === 'menu') s.className = 'on'; else if (f === 'tutup' || e.target === s) s.className = '';
  const b = e.target.closest('#fsheet [data-do]'); if (!b) return; if (b.dataset.c && !b.dataset.y) { b.dataset.y = 1; b.textContent = b.dataset.c; e.stopImmediatePropagation(); } else s.className = '';
}, true);
addEventListener('popstate', () => { if (PWA && document.body.classList.contains('fokus') && location.hash === fHash) { const o = $('#fsheet').className; fBack(); if (o || document.body.classList.contains('fokus')) try { history.pushState({ f: 1 }, ''); } catch (e) {} } });
document.addEventListener('visibilitychange', () => { if (!document.hidden && document.body.classList.contains('fokus') && phone()) navigator.wakeLock?.request('screen').then(l => lock = l).catch(() => {}); });

export function enter(m, wide) { if (m !== Play) { fok({ t: m.nama || 'Latihan' }); setFokus(!wide && m !== An && m !== R.Edit); } panel.classList.toggle('tac', m === Tac); $('#board').classList.toggle('buta', !!S.set.buta && (m === Play || m === R.Net)); try { tts?.stop(); speechSynthesis.cancel(); } catch (e) {} if (mode && mode !== m) mode.leave?.(); eng.cancel(); mode = m; board.onTap = null; $('.big')?.remove(); $('#app').classList.toggle('wide', !!wide); panel.hidden = !!wide; home.hidden = !wide; evbar(null, 'w', false); $('#app').scrollTop = panel.scrollTop = 0;
  document.querySelectorAll('header nav a').forEach(a => a.hash === '#' + m.tab ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')); }
export const goalN = 10, bump = () => { const d = today(); S.days[d] = (S.days[d] || 0) + 1; };
export function streak() { let n = 0; const d = new Date(); const k = () => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; if (!S.days[k()]) d.setDate(d.getDate() - 1); while (S.days[k()]) { n++; d.setDate(d.getDate() - 1); } return n; }
export const elo = (r, o, s, k = 32) => Math.max(100, Math.round(r + k * (s - 1 / (1 + 10 ** ((o - r) / 400)))));

/* ---------- Langkah komputer ---------- */
export function opp(id) { return LEVELS[id - 1] || TOKOH.find(t => t.id === id) || (id === 99 ? { id, name: 'Lawan pilihan', elo: S.set.celo, note: 'Peringkat diatur sendiri' } : { id: 100, name: 'Lawan seimbang', elo: S.rt, note: 'Kekuatannya mengikuti peringkatmu' }); }
const CENTER = ['d4', 'e4', 'd5', 'e5'], cheb = (a, b) => Math.max(Math.abs(a.charCodeAt(0) - b.charCodeAt(0)), Math.abs(a[1] - b[1]));
// Nilai tambahan (senti-pion) untuk langkah yang cocok dengan gaya seorang tokoh.
function gaya(st, c, m, ply) {
  const me = m.color, k = kingSq(c, me === 'w' ? 'b' : 'w'); let v = 0;
  if (st.serang) v += (c.inCheck() ? st.serang : 0) + (k ? (8 - cheb(m.to, k)) * st.serang / 9 : 0);
  if (st.kokoh) v += (/^O-O/.test(m.san) ? 80 : 0) + ((me === 'w' ? m.to[1] <= 4 : m.to[1] >= 5) ? st.kokoh : 0);
  if (st.tukar && m.captured && Math.abs(PV[m.captured] - PV[m.piece]) <= 1) v += st.tukar;
  if (st.pion && m.piece === 'p') v += st.pion; if (st.kuda && m.piece === 'n') v += st.kuda;
  if (st.menteri && m.piece === 'q' && ply < 16) v += st.menteri; if (st.korban && m.captured && PV[m.piece] > PV[m.captured]) v += st.korban;
  return v;
}
async function think(fen, L, ply, V, cek) {
  const c = new Chess(fen), all = c.moves({ verbose: true }).map(toUci), me = c.turn(), op = me === 'w' ? 'b' : 'w', sc = l => l.mate != null ? (l.mate > 0 ? 1500 : -1500) : Math.max(-1200, Math.min(1200, l.cp));
  if (V === 'bukit') { const w = c.moves({ verbose: true }).find(m => m.piece === 'k' && CENTER.includes(m.to)); if (w && Math.random() < .97) return toUci(w); }
  if (V === 'tiga' && cek[me] >= 2) { const w = c.moves({ verbose: true }).find(m => /[+#]/.test(m.san)); if (w) return toUci(w); }
  const weak = L.elo < 1320 && !L.uci && !L.time, spec = V === 'bukit' || V === 'tiga';
  if (weak || L.st || spec || L.depth) {
    const d = L.depth || Math.round(Math.min(13, Math.max(3, 2 + L.elo / 190))), temp = L.temp || 500 * Math.exp(-L.elo / 620), rnd = L.rnd ?? .8 * Math.exp(-L.elo / 430);
    const r = await eng.search({ fen, mpv: Math.min(spec ? 16 : 10, all.length), depth: spec ? Math.min(d, 9) : d }); if (!r) return null; if (!r.lines.length) return r.best || all[0];
    if (Math.random() < rnd) return all[Math.floor(Math.random() * all.length)];
    if (L.elo >= 800 && r.lines[0].mate === 1) return r.lines[0].pv[0];
    const men = fen.split(' ')[0].replace(/[^a-z]/gi, '').length;
    const xs = r.lines.map(l => { const m = c.move(toMove(l.pv[0])); let v = sc(l);
      if (L.st && v > -300) v += gaya(L.st, c, m, ply);
      if (V === 'bukit') { const near = q => Math.min(...CENTER.map(z => cheb(q, z))); if (men < 20 || near(kingSq(c, op)) < 3) v += (near(kingSq(c, op)) - near(kingSq(c, me))) * (men < 14 ? 45 : 18); if (c.moves({ verbose: true }).some(x => x.piece === 'k' && CENTER.includes(x.to))) v -= 1400; }
      if (V === 'tiga') { if (/[+#]/.test(m.san)) v += [90, 190, 2000][cek[me]] || 0; if (cek[op] && c.moves().some(x => /[+#]/.test(x))) v -= cek[op] === 2 ? 1400 : 80; }
      c.undo(); return v; });
    const top = Math.max(...xs), ws = xs.map(v => Math.exp((v - top) / temp)); let x = Math.random() * ws.reduce((a, b) => a + b); for (let i = 0; i < ws.length; i++) if ((x -= ws[i]) <= 0) return r.lines[i].pv[0]; return r.lines[xs.indexOf(top)].pv[0];
  }
  if (ply < 6) { const r = await eng.search({ fen, mpv: 5, depth: 11 }); if (!r) return null; const ok = r.lines.filter(l => l.cp != null && r.lines[0].cp - l.cp < 28); if (ok.length) return ok[Math.floor(Math.random() * ok.length)].pv[0]; return r.best; }
  const e = L.uci || (L.elo < 2900 ? L.elo : 0), r = await eng.search({ fen, elo: e, time: L.time || 300 + Math.max(0, L.elo - 1300) / 2 }); return r && r.best;
}

/* ---------- Main ---------- */
export const TC = { '0': [0, 0, 'Tanpa batas waktu'], '1': [60, 0, '1 menit (bullet)'], '2': [120, 1, '2 menit + 1 detik'], '3': [180, 2, '3 menit + 2 detik'], '5': [300, 3, '5 menit + 3 detik'], '10': [600, 0, '10 menit'], '15': [900, 10, '15 menit + 10 detik'], '30': [1800, 0, '30 menit'] };
export const fmt = t => { t = Math.max(0, t); const s = Math.ceil(t / 1000); return t < 10000 ? (t / 1000).toFixed(1) : Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const acak = () => { const a = Array(8).fill(''), put = (f, p) => a[f] = p, r = n => Math.floor(Math.random() * n), free = () => a.map((x, i) => x ? -1 : i).filter(i => i >= 0); put(r(4) * 2, 'b'); put(r(4) * 2 + 1, 'b'); for (const p of 'qnn') { const f = free(); put(f[r(f.length)], p); } free().forEach((f, i) => put(f, 'rkr'[i])); const b = a.join(''); return `${b}/pppppppp/8/8/8/8/PPPPPPPP/${b.toUpperCase()} w - - 0 1`; };
function voor(side) { const c = new Chess(), [, f] = VOOR[S.set.voor], op = side === 'w' ? 'b' : 'w', rk = S.set.voor === 'p' ? (op === 'w' ? 2 : 7) : op === 'w' ? 1 : 8; c.remove(f + rk); const p = c.fen().split(' '); if (S.set.voor === 'r') p[2] = p[2].replace(op === 'w' ? 'Q' : 'q', ''); return p.join(' '); }
export const Play = {
  tab: 'main', G: null,
  peek: 0,
  open() { enter(this); this.peek = 0; this.G ||= ls.get('skakmat-partai'); if (this.G && !this.c) this.load(); this.last = Date.now(); this.render(); if (this.G && !this.G.over) this.turn(); },
  load() { const G = this.G; this.c = new Chess(G.start); this.fens = [G.start]; for (const u of G.moves) { this.c.move(toMove(u)); this.fens.push(this.c.fen()); } G.view = G.moves.length; G.warn = null; },
  leave() { this.keep(); clearInterval(this.tick); this.pre = null; },
  keep() { ls.set('skakmat-partai', this.G); },
  start(o = {}) {
    eng.cancel(); const s = S.set, side = o.side || (s.side === 'r' ? (Math.random() < .5 ? 'w' : 'b') : s.side), duo = !!o.duo, lvl = o.lvl || s.lvl || 3, V = o.var || null, tc = o.start ? TC['0'] : TC[s.tc] || TC['0'];
    const st = o.start || (V === 'acak' ? acak() : V === 'voor' ? voor(side) : START), pr = duo ? {} : opp(lvl);
    this.G = { id: Date.now(), start: st, moves: [], user: side, lvl, elo: pr.elo, duo, var: V, tur: o.tur, tc: tc.slice(0, 2), clk: { w: tc[0] * 1000, b: tc[0] * 1000 }, coach: s.coach && !duo && !o.tur && !['bukit', 'tiga'].includes(V), flip: side === 'b' && !duo, over: null, view: 0, msg: V ? { t: VARIAN[V].text } : null, back: 0, hints: 0 };
    if (o.start || V) this.G.odd = true; this.load(); this.last = Date.now(); this.peek = 0; enter(this); this.render(); this.turn();
  },
  L() { const G = this.G; return G.elo ? { ...opp(G.lvl || 1), elo: G.elo } : opp(G.lvl || 1); },
  cek() { const n = { w: 0, b: 0 }, G = this.G; if (this.ck?.k === this.fens.length && this.ck.g === G.id) return this.ck.n; this.fens.forEach((f, i) => { if (i && new Chess(f).inCheck()) n[f.split(' ')[1] === 'w' ? 'b' : 'w']++; }); this.ck = { k: this.fens.length, g: G.id, n }; return n; },
  mine() { const G = this.G; return !G.over && !G.warn && (G.duo || this.c.turn() === G.user); },
  render() {
    const G = this.G; clearInterval(this.tick);
    if (!G || this.peek) return this.setup();
    const fen = this.fens[G.view], live = G.view === G.moves.length;
    draw(fen, { flip: G.flip, last: G.moves[G.view - 1], free: live && this.mine(), arrows: G.arrows, hl: G.pm ? { hint: [G.pm.slice(0, 2), G.pm.slice(2, 4)] } : G.hl });
    if (live && !G.duo && !G.over && !G.warn && this.c.turn() !== G.user) { const f = fen.split(' '); f[1] = G.user; f[3] = '-'; try { board.dests = dests(new Chess(f.join(' '))); } catch (e) {} }
    this.bars(); if (G.tc[0] && !G.over) this.tick = setInterval(() => this.clock(), 100);
    const L = this.L(), op = G.var ? VARIAN[G.var].name + (G.var === 'tiga' ? `, skak kamu ${this.cek()[G.user]}, lawan ${this.cek()[G.user === 'w' ? 'b' : 'w']}` : '') : opening(this.fens), M = G.warn ? this.warnBox() : G.over ? this.overBox() : `<div class="msg ${G.msg?.k || ''}" aria-live="polite"><p>${G.msg?.t || (G.duo ? 'Bergantian menggerakkan bidak di layar ini.' : G.coach ? 'Pelatih aktif. Saya akan menegur jika langkahmu merugikan.' : 'Selamat bermain.')}</p></div>`;
    panel.innerHTML = `<div class="row pc"><div class="grow"><h2>${G.duo ? 'Main berdua' : L.name.replace(/^(?!Lawan)/, 'Lawan ')}</h2><p class="mute">${op || (G.odd ? 'Dari posisi pilihan' : 'Pembukaan belum dikenali')}</p></div>${btn('new', 'Partai baru')}</div>${M}${moveList(G.moves, G.view, null, G.start)}
      <div class="nav">${btn('nav:0', '⏮', '', 'aria-label="Awal"')}${btn('nav:-', '◀', '', 'aria-label="Mundur"')}${btn('nav:+', '▶', '', 'aria-label="Maju"')}${btn('nav:e', '⏭', '', 'aria-label="Terakhir"')}</div>
      <div class="row pc">${G.over ? '' : (G.duo || G.tur || ['bukit', 'tiga'].includes(G.var) ? '' : btn('hint', 'Petunjuk')) + (G.tur ? '' : btn('undo', 'Urungkan', '', G.moves.length ? '' : 'disabled'))}${btn('flip', 'Balik papan')}${G.over ? '' : G.duo ? btn('drawduo', 'Sepakat remis') : btn('draw', 'Tawar remis') + btn('resign', G.sure ? 'Yakin menyerah?' : 'Menyerah')}</div>`;
    scrollMoves(); this.phoneUI();
    act({ new: () => { if (!G.over && G.moves.length > 1 && !G.sure2) { G.sure2 = 1; toast('Tekan sekali lagi untuk meninggalkan partai ini'); return; } eng.cancel(); this.G = null; this.c = null; this.keep(); this.render(); },
      ply: i => { G.view = +i; G.arrows = G.hl = null; this.render(); }, nav: k => this.nav(k), flip: () => { G.flip = !G.flip; this.render(); },
      hint: () => this.hint(), undo: () => this.undo(), resign: () => { if (!G.sure) { G.sure = 1; this.render(); return; } this.end(G.user === 'w' ? '0-1' : '1-0', 'Kamu menyerah'); },
      draw: () => this.offer(), drawduo: () => this.end('1/2-1/2', 'Remis disepakati'), redo: () => { G.warn = null; G.arrows = null; this.undo(true); }, keepgo: () => { G.warn = null; G.arrows = null; G.msg = { t: 'Baik, partai dilanjutkan.' }; this.last = Date.now(); this.render(); this.turn(); },
      best: () => { G.arrows = [{ a: G.warn.best.slice(0, 2), b: G.warn.best.slice(2, 4), c: '#24b57b' }]; G.warn.shown = 1; G.view = G.moves.length - 1; this.render(); },
      an: () => An.load(G.start, G.moves, { user: G.duo ? null : G.user, review: true, id: G.id }), tur: () => { this.G = null; this.c = null; this.keep(); S.set.tab = 'turnamen'; this.render(); }, mresign: () => { G.sure = 1; clicks.resign(); }, mnew: () => { G.sure2 = 1; clicks.new(); }, mset: k => { if (k === 'coach') G.coach = S.set.coach = !G.coach; else S.set[k] = k === 'penuh' ? S.set.penuh === false : !S.set[k]; save(); prefs(); if (k === 'penuh') { if (S.set.penuh) document.documentElement.requestFullscreen?.().then(() => full = 1).catch(() => {}); else document.exitFullscreen?.().catch(() => {}); } if (k === 'evb' && !S.set.evb) evbar(null, 'w', false); this.render(); if (k === 'evb' && S.set.evb) eng.search({ fen, depth: 12, time: 400 }).then(r => r && mode === this && evbar(r.lines[0], fen.split(' ')[1])); },
      again: () => { this.start({ duo: G.duo, lvl: G.lvl, var: G.var, side: G.duo ? 'w' : G.user === 'w' ? 'b' : 'w' }); } });
  },
  phoneUI() {
    const G = this.G, on = v => v ? 'Aktif' : 'Mati', sp = ['bukit', 'tiga'].includes(G.var), nv = [['nav:-', 'prev', 'Mundur', G.view ? '' : 'disabled'], ['nav:+', 'next', 'Maju', G.view < G.moves.length ? '' : 'disabled']];
    setFokus(true); fok({ t: G.duo ? 'Main berdua' : G.tur ? 'Turnamen' : G.var ? VARIAN[G.var].name : 'Lawan komputer', s: G.var === 'tiga' ? `Skak kamu ${this.cek()[G.user]}, lawan ${this.cek()[G.user === 'w' ? 'b' : 'w']}` : opening(this.fens), strip: strip(G.moves, G.view, G.start),
      tools: G.over ? [G.tur ? ['tur', 'cup', 'Klasemen', '', 'go'] : ['again', 'again', 'Main lagi', '', 'go'], ['an', 'chart', 'Analisis'], ...nv, ['new', 'plus', 'Baru']] : [...(G.duo || G.tur || sp ? [['flip', 'flip', 'Balik']] : [['hint', 'hint', 'Petunjuk']]), ...(G.tur ? [] : [['undo', 'undo', 'Urungkan', G.moves.length ? '' : 'disabled']]), ...nv],
      menu: [['flip', 'Balik papan'], ...(G.duo || G.tur || sp ? [] : [['mset:coach', 'Pelatih', on(G.coach)]]), ['mset:sound', 'Suara bidak', on(S.set.sound)], ...(G.duo || G.tur ? [] : [['mset:evb', 'Bilah evaluasi', on(S.set.evb)]]), ...(document.fullscreenEnabled ? [['mset:penuh', 'Sembunyikan bilah HP', on(S.set.penuh !== false)]] : []), ...(G.over ? [] : [G.duo ? ['drawduo', 'Sepakat remis', '', 'Yakin sepakat remis?'] : ['draw', 'Tawar remis'], ...(G.duo ? [] : [['mresign', 'Menyerah', '', 'Yakin menyerah? Tekan lagi']]), ['mnew', 'Tinggalkan partai', '', 'Yakin? Partai ini dihapus']])] });
  },
  nav(k) { const G = this.G; if (!G) return; G.view = k === '0' ? 0 : k === 'e' ? G.moves.length : Math.max(0, Math.min(G.moves.length, G.view + (k === '+' ? 1 : -1))); G.arrows = G.hl = null; this.render(); },
  bars() {
    const G = this.G, fen = this.fens[G.view], L = this.L(); const bar = col => { const me = G.duo || col === G.user, n = G.duo ? (col === 'w' ? 'Putih' : 'Hitam') : me ? 'Kamu' : L.name, r = G.duo ? '' : me ? S.rt : L.elo; return `<span class="who">${n} <small>${r}</small></span>${caps(fen, col)}${G.tc[0] ? `<span class="clk" id="clk-${col}">${fmt(G.clk[col])}</span>` : ''}`; };
    const b = G.flip ? 'b' : 'w'; bars(bar(b === 'w' ? 'b' : 'w'), bar(b)); if (G.tc[0]) this.face();
  },
  face() { const G = this.G; for (const c of ['w', 'b']) { const e = $('#clk-' + c); if (!e) continue; const on = !G.over && this.c.turn() === c; e.textContent = fmt(G.clk[c]); e.className = 'clk' + (on ? G.clk[c] < 20000 ? ' low' : ' on' : ''); } },
  clock() { const G = this.G, n = Date.now(), d = n - this.last; this.last = n; if (G.over || G.warn || !G.moves.length) return; const t = this.c.turn(); G.clk[t] -= d; if (G.clk[t] <= 0) { G.clk[t] = 0; const bare = this.c.board().flat().filter(q => q && q.color !== t).length === 1; this.end(bare ? '1/2-1/2' : t === 'w' ? '0-1' : '1-0', 'Waktu habis'); return; } this.face(); },
  push(u) { const G = this.G, t = this.c.turn(), m = this.c.move(toMove(u)); G.moves.push(u); this.fens.push(this.c.fen()); G.view = G.moves.length; G.arrows = G.hl = null; G.hint = 0; G.sure = G.sure2 = 0; G.pm = null; if (G.tc[0] && G.moves.length > 1) G.clk[t] += G.tc[1] * 1000; moveSnd(m, this.c); $('#say').textContent = nota(m.san); this.keep(); return m; },
  ended() {
    const c = this.c, V = this.G.var, by = c.turn() === 'w' ? 'b' : 'w';
    if (V === 'bukit' && CENTER.includes(kingSq(c, by))) return this.end(by === 'w' ? '1-0' : '0-1', 'Raja mencapai pusat'), true;
    if (V === 'tiga' && this.cek()[by] >= 3) return this.end(by === 'w' ? '1-0' : '0-1', 'Skak ketiga'), true;
    if (c.isCheckmate()) return this.end(c.turn() === 'w' ? '0-1' : '1-0', 'Skakmat'), true;
    const w = c.isStalemate() ? 'Pat, tidak ada langkah sah' : c.isInsufficientMaterial() ? 'Bidak tidak cukup untuk mat' : this.rep() ? 'Posisi berulang tiga kali' : +c.fen().split(' ')[4] >= 100 ? 'Lima puluh langkah tanpa makan dan gerak pion' : ''; if (w) return this.end('1/2-1/2', w), true; return false;
  },
  rep() { const k = f => f.split(' ').slice(0, 4).join(' '), n = k(this.fens.at(-1)); return this.fens.filter(f => k(f) === n).length >= 3; },
  async onMove(u) {
    const G = this.G; if (!G.duo && !G.over && !G.warn && this.c.turn() !== G.user) { G.pm = u; this.render(); return; } if (!this.mine() || G.view !== G.moves.length) return; const pre = this.pre, fen = this.c.fen(); this.pre = null;
    this.push(u); G.msg = null; if (this.ended()) return; this.render();
    if (G.duo) { if (S.set.autoflip) G.flip = this.c.turn() === 'b'; return; }
    if (G.coach) {
      const b = pre && await Promise.race([pre, sleep(1500)]); const a = await eng.search({ fen: this.c.fen(), depth: 12, time: 500 }); if (this.G !== G || mode !== this || G.moves.at(-1) !== u || G.over) return;
      if (b?.lines?.[0] && a?.lines?.[0]) {
        const w0 = win(b.lines[0]), w1 = 100 - win(a.lines[0]), loss = w0 - w1;
        if (loss > 14 && b.best !== u) { G.warn = { fen, u, best: b.best, loss, reply: a.best, mate: a.lines[0].mate > 0 ? a.lines[0].mate : 0, miss: b.lines[0].mate > 0 ? b.lines[0].mate : 0 }; snd.no(); this.render(); speak(panel.querySelector('.msg.bad p')?.textContent || ''); return; }
        G.msg = b.best === u ? { k: 'good', t: `${sanOf(fen, u)} langkah terbaik: ${tell(fen, u)}.` } : loss < 4 ? { t: `${sanOf(fen, u)} bagus, ${tell(fen, u)}.` } : { t: `${sanOf(fen, u)} bisa dimainkan. Sedikit lebih baik ${sanOf(fen, b.best)}, ${tell(fen, b.best)}.` };
        speak(G.msg.t);
      }
    }
    this.turn();
  },
  warnBox() { const w = this.G.warn, f2 = after(w.fen, w.u); return `<div class="msg bad" role="alert"><h3>${w.loss > 28 ? 'Awas, ini blunder' : 'Tunggu dulu, ini merugikan'}</h3><p>${w.miss ? `Kamu melewatkan skakmat dalam ${w.miss} langkah. ` : ''}${w.mate ? `Setelah ${sanOf(w.fen, w.u)}, lawan bisa memaksa skakmat dalam ${w.mate} langkah, mulai dari ${sanOf(f2, w.reply)}.` : `Setelah ${sanOf(w.fen, w.u)}, lawan punya ${sanOf(f2, w.reply)}: ${tell(f2, w.reply)}.`}</p>${w.shown ? `<p><b>Lebih baik ${sanOf(w.fen, w.best)}</b>, ${tell(w.fen, w.best)}.</p>` : ''}<div class="row">${btn('redo', 'Ulangi langkah', 'go')}${w.shown ? '' : btn('best', 'Tunjukkan yang benar')}${btn('keepgo', 'Tetap lanjut')}</div></div>`; },
  async turn() {
    const G = this.G; if (!G || G.over || G.warn) return; const c = this.c;
    if (!G.duo && c.turn() !== G.user) {
      const t0 = Date.now(), n = G.moves.length; const u = await think(c.fen(), this.L(), n, G.var, G.var === 'tiga' ? this.cek() : null); if (!u || this.G !== G || mode !== this || G.moves.length !== n || G.over) return;
      await sleep(Math.max(0, (n ? 550 : 250) - (Date.now() - t0))); if (this.G !== G || mode !== this || G.moves.length !== n || G.over) return;
      const pm = G.pm; this.push(u); if (this.ended()) return; this.render();
      if (pm && dests(c)[pm.slice(0, 2)]?.some(m => m.to === pm.slice(2, 4))) { setTimeout(() => { if (this.G === G && this.mine() && G.moves.length === n + 1) this.onMove(pm); }, 120); return; }
    } else this.render();
    if (!G.duo && !G.over && G.coach) this.pre = eng.search({ fen: c.fen(), depth: 14, time: 900 });
    if (S.set.evb && !G.duo) { const f = c.fen(); eng.search({ fen: f, depth: 12, time: 400 }).then(r => { if (r && mode === this && this.c.fen() === f) evbar(r.lines[0], c.turn()); }); }
  },
  async hint() {
    const G = this.G; if (!this.mine()) return; G.view = G.moves.length; const fen = this.c.fen(), r = await (this.pre || eng.search({ fen, depth: 14, time: 900 })) || await eng.search({ fen, depth: 13, time: 700 }); if (!r?.best || this.c.fen() !== fen) return; this.pre = Promise.resolve(r); G.hints++;
    const p = this.c.get(r.best.slice(0, 2)); if (!G.hint) { G.hint = 1; G.hl = { hint: [r.best.slice(0, 2)] }; G.msg = { t: `Coba gerakkan ${PN[p.type]} di ${r.best.slice(0, 2)}. Tekan Petunjuk lagi untuk melihat tujuannya.` }; }
    else { G.hl = null; G.arrows = [{ a: r.best.slice(0, 2), b: r.best.slice(2, 4) }]; G.msg = { t: `${sanOf(fen, r.best)}, ${tell(fen, r.best)}.` }; } this.render();
  },
  undo(one) { const G = this.G; if (G.over || !G.moves.length) return; eng.cancel(); let n = one || G.duo ? 1 : this.c.turn() === G.user ? 2 : 1; while (n-- && G.moves.length) { this.c.undo(); G.moves.pop(); this.fens.pop(); } G.back++; G.warn = G.arrows = G.hl = G.msg = null; G.hint = 0; G.view = G.moves.length; this.last = Date.now(); this.keep(); this.render(); this.turn(); },
  async offer() { const G = this.G; if (this.c.turn() !== G.user) return toast('Tunggu giliranmu'); const r = await (this.pre || eng.search({ fen: this.c.fen(), depth: 12, time: 500 })); if (!r?.lines[0] || mode !== this) return; const v = wp(r.lines[0]); if (G.moves.length > 30 && v > -.12) this.end('1/2-1/2', 'Lawan menerima remis'); else { G.msg = { t: G.moves.length <= 30 ? 'Masih terlalu awal, lawan menolak remis.' : 'Lawan merasa unggul dan menolak remis.' }; this.render(); } },
  end(res, why) {
    const G = this.G; if (G.over) return; eng.cancel(); clearInterval(this.tick); G.warn = null; const s = res === '1/2-1/2' ? .5 : (res === '1-0') === (G.user === 'w') ? 1 : 0; G.over = { res, why, s, op: opening(this.fens) };
    if (!G.duo && !G.odd && G.moves.length > 5) {
      const o = S.rt; if (!(G.back || G.hints) || s < 1) S.rt = elo(S.rt, G.elo || this.L().elo, s, S.games.length < 15 ? 48 : 28); G.over.d = S.rt - o; S.rh = [...S.rh, S.rt].slice(-120); bump();
      S.games.unshift({ er: o, id: G.id, m: G.moves.join(' '), u: G.user, l: G.lvl, e: G.elo, r: res, w: why, o: G.over.op, t: G.tc[0] }); S.games.length = Math.min(120, S.games.length); save();
    }
    if (G.tur) R.Tur.done(G.over.s); snd.end(); this.keep(); this.render();
  },
  overBox() { const G = this.G, o = G.over, t = G.duo ? (o.res === '1/2-1/2' ? 'Remis' : o.res === '1-0' ? 'Putih menang' : 'Hitam menang') : o.s === 1 ? 'Kamu menang' : o.s ? 'Remis' : 'Kamu kalah'; return `<div class="msg ${!G.duo && o.s === 1 ? 'good' : ''}"><h2>${t}</h2><p>${esc(o.why)}.${o.d ? ` Peringkatmu ${o.d > 0 ? 'naik' : 'turun'} ${Math.abs(o.d)} menjadi ${S.rt}.` : ''}${o.s === 1 && !G.duo && (G.back || G.hints) ? ' Kemenangan dengan bantuan tidak menaikkan peringkat.' : ''}</p><div class="row pc">${G.tur ? btn('tur', 'Kembali ke turnamen', 'go') : ''}${btn('an', 'Analisis partai', G.tur ? '' : 'go')}${G.tur ? '' : btn('again', G.duo ? 'Main lagi' : 'Tukar warna, main lagi')}</div></div>`; },
  setup() {
    setFokus(false); const s = S.set, tab = s.tab, V = s.var; draw(START, { flip: s.side === 'b' && tab !== 'berdua' }); evbar(null, 'w', false); bars('<span class="who">Lawan</span>', `<span class="who">Kamu <small>${S.rt}</small></span>`);
    const tabs = `${this.G ? `<div class="msg"><p>${this.G.over ? 'Partai terakhir sudah selesai.' : `Partai ${this.G.duo ? 'berdua' : 'lawan ' + this.L().name.replace(/^Lawan /, '')} belum selesai.`}</p>${btn('cont', this.G.over ? 'Lihat lagi' : 'Lanjutkan partai', 'go')}</div>` : ''}<div class="chips">${[['komp', 'Komputer'], ['varian', 'Varian'], ['turnamen', 'Turnamen'], ['teman', 'Teman'], ['berdua', 'Berdua']].filter(([k]) => !PWA || k !== 'teman').map(([k, t]) => btn('tab:' + k, t, '', `aria-pressed="${k === tab}"`)).join('')}</div>`;
    const base = { tab: v => { s.tab = v; re(); }, lvl: v => { s.lvl = +v; re(); }, side: v => { s.side = v; re(); }, var: v => { s.var = v; re(); }, voor: v => { s.voor = v; re(); }, start: () => this.start(tab === 'berdua' ? { duo: true } : tab === 'varian' ? { var: V } : {}), edit: () => R.Edit.open(), cont: () => { this.peek = 0; this.last = Date.now(); this.render(); if (!this.G.over) this.turn(); } }, re = () => { save(); this.render(); };
    if (PWA && tab === 'teman') { s.tab = 'komp'; return this.render(); } if (tab === 'turnamen') return R.Tur.panel(tabs, base); if (tab === 'teman') return R.Net.lobby(tabs, base);
    if (!s.lvl) s.lvl = 3; const row = (l, n) => btn('lvl:' + l.id, `<span class="num">${n}</span><span>${l.name}${l.id === s.lvl ? `<br><small>${l.note}</small>` : ''}</span><small class="num">${l.elo}${l.id === 10 ? '+' : ''}</small>`, '', `aria-pressed="${l.id === s.lvl}"`);
    const oppo = `<div><h3>Lawan</h3><div class="lv" role="group" aria-label="Lawan">${row(opp(100), '=')}${row(opp(99), '#')}</div>${s.lvl === 99 ? `<label class="rng">Peringkat <b class="num" id="cev">${s.celo}</b><input type="range" id="ce" min="300" max="2800" step="50" value="${s.celo}"></label>` : ''}</div>
      <details ${s.lvl < 99 ? 'open' : ''}><summary>Tingkat 1 sampai 10</summary><div class="lv" role="group">${LEVELS.map(l => row(l, l.id)).join('')}</div></details><details ${s.lvl > 100 ? 'open' : ''}><summary>Tokoh dengan gaya bermain</summary><div class="lv" role="group">${TOKOH.map(l => row(l, l.name[0])).join('')}</div></details>`;
    panel.innerHTML = `<h1>Main catur</h1>${tabs}${tab === 'berdua' ? `<label class="sw"><input type="checkbox" id="af" ${s.autoflip ? 'checked' : ''}><span>Papan berputar otomatis</span></label>` : `${tab === 'varian' ? `<div class="lv" role="group" aria-label="Varian">${Object.entries(VARIAN).map(([k, v]) => btn('var:' + k, `<span></span><span>${v.name}<br><small>${v.text}</small></span>`, '', `aria-pressed="${k === V}"`)).join('')}</div>${V === 'voor' ? `<div><h3>Bidak yang disingkirkan</h3>${seg('voor', s.voor, Object.entries(VOOR).map(([k, v]) => [k, v[0]]))}</div>` : ''}` : ''}${oppo}<div><h3>Bidakmu</h3>${seg('side', s.side, [['w', 'Putih'], ['r', 'Acak'], ['b', 'Hitam']])}</div>`}
      <label><h3>Waktu</h3><select id="tcs">${Object.entries(TC).map(([k, v]) => `<option value="${k}" ${k === String(s.tc) ? 'selected' : ''}>${v[2]}</option>`).join('')}</select></label>
      ${tab === 'berdua' ? '' : `${tab === 'varian' && ['bukit', 'tiga'].includes(V) ? '' : `<label class="sw"><input type="checkbox" id="co" ${s.coach ? 'checked' : ''}><span>Pelatih<small>Menegur langkah yang merugikan dan memberi kesempatan mengulang</small></span></label>`}<label class="sw"><input type="checkbox" id="bt" ${s.buta ? 'checked' : ''}><span>Catur buta<small>Bidak disembunyikan, ingat posisinya di kepala</small></span></label>`}
      ${btn('edit', 'Susun posisi sendiri')}<p class="mute">Angka peringkat lawan adalah perkiraan.</p><div class="foot">${btn('start', 'Mulai main', 'go')}</div>`;
    const on = (id, f) => $('#' + id)?.addEventListener('change', f); on('co', e => { s.coach = e.target.checked; save(); }); on('af', e => { s.autoflip = e.target.checked; save(); }); on('bt', e => { s.buta = e.target.checked; save(); prefs(); }); on('tcs', e => { s.tc = e.target.value; save(); }); on('ce', e => { s.celo = +e.target.value; re(); }); $('#ce')?.addEventListener('input', e => $('#cev').textContent = e.target.value);
    act(base);
  },
};

/* ---------- Penjelajah pembukaan ---------- */
function h53(s) { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); }
export const fenKey = f => h53(f.split(' ').slice(0, 3).join(' '));
let EX = null, NM = null, exP; export const exReady = () => exP ||= Promise.all([fetch('data/explorer.json').then(r => r.json()), fetch('data/names.json').then(r => r.json())]).then(([a, b]) => { EX = a; NM = b; }).catch(() => { exP = null; });
export const explore = f => (EX?.[fenKey(f)] || '').split(';').filter(Boolean).map(x => { const [u, w, d, b] = x.split(' '); return { u, w: +w, d: +d, b: +b, n: +w + +d + +b }; });
export const nameAt = f => NM?.[fenKey(f)] || '';
let LB = null, lbP; export const libReady = () => lbP ||= fetch('data/library.json').then(r => r.json()).then(a => LB = a.map((g, i) => ({ i, w: g[0], b: g[1], y: g[2], ev: g[3], r: g[4], m: g[5], t: g[6], d: g[7], k: g[8] }))).catch(() => { lbP = null; return []; });

/* ---------- Analisis ---------- */
const CLS = { brilian: { t: 'Brilian', sym: '!!' }, terbaik: { t: 'Terbaik', sym: '' }, bagus: { t: 'Bagus', sym: '' }, kurang: { t: 'Kurang tepat', sym: '?!' }, salah: { t: 'Kesalahan', sym: '?' }, blunder: { t: 'Blunder', sym: '??' }, buku: { t: 'Teori', sym: '' } };
const material = (fen, col) => { let s = 0; for (const ch of fen.split(' ')[0]) if (/[a-z]/i.test(ch) && !/k/i.test(ch)) s += ((ch < 'a') === (col === 'w') ? 1 : -1) * PV[ch.toLowerCase()]; return s; };
export const An = {
  tab: 'analisis', start: START, moves: [], cur: 0, rev: null, base: null, flip: false, live: true,
  open() { enter(this); this.fens ||= [START]; this.render(); this.go(); },
  leave() { this.rid = 0; if (this.busy) { this.busy = 0; } },
  load(start, moves, o = {}) { this.ttl = o.title || ''; this.sub = o.sub || ''; this.start = start; this.moves = [...moves]; this.fens = [start]; for (const u of moves) this.fens.push(after(this.fens.at(-1), u)); this.cur = o.cur ?? (o.review ? 0 : moves.length); this.rev = null; this.base = null; this.user = o.user || null; this.flip = o.flip ?? this.user === 'b'; this.gid = o.id; this.chat = ''; this.busy = 0; this.rid = 0; this.want = o.review ? 1 : 0; if (location.hash === '#analisis') this.open(); else location.hash = 'analisis'; },
  async review() {
    if (!this.moves.length) return; this.back(); eng.cancel(); const id = this.rid = Math.random(), n = this.fens.length, R = []; this.live = false;
    for (let i = 0; i < n; i++) { this.busy = (i + 1) / n; const p = $('#rp'); if (p) p.style.width = this.busy * 100 + '%'; else this.render();
      const c = new Chess(this.fens[i]); let r; if (c.isCheckmate()) r = { best: null, lines: [{ cp: null, mate: -1, pv: [] }] }; else if (c.isStalemate() || c.isInsufficientMaterial()) r = { best: null, lines: [{ cp: 0, mate: null, pv: [] }] }; else r = await eng.search({ fen: this.fens[i], mpv: 2, depth: 15, time: 350 });
      if (this.rid !== id || !r) { return; } R.push(r); }
    const rev = [], acc = { w: [], b: [] };
    for (let i = 0; i < n - 1; i++) {
      const a = R[i], b = R[i + 1], u = this.moves[i], t = this.fens[i].split(' ')[1], w0 = win(a.lines[0]), w1 = a.best === u ? w0 : 100 - win(b.lines[0]), loss = Math.max(0, w0 - w1), f = this.fens[i];
      let k = a.best === u ? 'terbaik' : loss < 5 ? 'bagus' : loss < 10 ? 'kurang' : loss < 20 ? 'salah' : 'blunder';
      if (this.start === START && i < 16 && loss < 8 && bookKey(this.fens[i + 1])) k = 'buku';
      if (k === 'terbaik' && a.lines[1] && w0 - win(a.lines[1]) > 12 && win(a.lines[1]) < 80 && w0 > 45 && b.lines[0].pv.length > 1) { let g = this.fens[i + 1]; try { for (const v of b.lines[0].pv.slice(0, 2)) g = after(g, v); if (material(g, t) <= material(f, t) - 2) k = 'brilian'; } catch (e) {} }
      rev.push({ k, ...CLS[k], loss, best: a.best, l: a.lines[0] }); acc[t].push(Math.min(100, Math.max(0, 103.1668 * Math.exp(-.04354 * loss) - 3.1669)));
      if (this.user === t && loss >= 10 && a.best && !S.mist.some(m => m.fen === f)) S.mist.push({ fen: f, best: a.best, u, loss: Math.round(loss) });
    }
    S.mist = S.mist.slice(-60); const av = x => x.length ? x.reduce((p, q) => p + q) / x.length : 0; this.rev = rev; this.ev = R.map((r, i) => this.fens[i].split(' ')[1] === 'w' ? win(r.lines[0]) : 100 - win(r.lines[0])); this.acc = { w: av(acc.w), b: av(acc.b) }; this.ph = this.phases(rev);
    const g = S.games.find(g => g.id === this.gid); if (g && this.user) { g.a = Math.round(this.acc[this.user]); g.p = this.ph[this.user]; g.bl = rev.filter((r, i) => r.k === 'blunder' && this.fensT(i) === this.user).length; } save(); this.busy = 0; this.live = true; this.render(); this.go();
  },
  // Akurasi per tahap: pembukaan (12 langkah), tengah, akhir (bidak sedikit).
  phases(rev) { const o = { w: [[], [], []], b: [[], [], []] }; rev.forEach((r, i) => { const f = this.fens[i], big = f.split(' ')[0].replace(/[^nbrqNBRQ]/g, '').length, k = big <= 6 ? 2 : i < 24 ? 0 : 1; o[this.fensT(i)][k].push(Math.min(100, Math.max(0, 103.1668 * Math.exp(-.04354 * r.loss) - 3.1669))); }); const a = x => x.length ? Math.round(x.reduce((p, q) => p + q) / x.length) : null; return { w: o.w.map(a), b: o.b.map(a) }; },
  perf(a) { const T = [[40, 300], [55, 600], [65, 900], [75, 1250], [82, 1600], [88, 2000], [93, 2400], [97, 2750], [100, 3000]]; for (let i = 1; i < T.length; i++) if (a <= T[i][0]) { const [x, y] = T[i - 1], [p, q] = T[i]; return Math.max(100, Math.round((y + (a - x) / (p - x) * (q - y)) / 50) * 50); } return 3000; },
  back() { if (this.base) { const b = this.base; this.base = null; this.moves = b.moves; this.fens = b.fens; this.cur = b.cur; } },
  onMove(u) { if (this.moves[this.cur] !== u) { if (this.cur < this.moves.length && !this.base) this.base = { moves: this.moves, fens: this.fens, cur: this.cur }; else if (this.rev && !this.base) this.base = { moves: this.moves, fens: this.fens, cur: this.cur }; this.moves = [...this.moves.slice(0, this.cur), u]; this.fens = [...this.fens.slice(0, this.cur + 1), after(this.fens[this.cur], u)]; } this.cur++; const c = new Chess(this.fens[this.cur - 1]), m = c.move(toMove(u)); moveSnd(m, c); this.render(); this.go(); },
  nav(k) { this.jump(k === '0' ? 0 : k === 'e' ? this.moves.length : this.cur + (k === '+' ? 1 : -1)); },
  jump(i) { this.cur = Math.max(0, Math.min(this.moves.length, i)); this.render(); this.go(); },
  async go() {
    if (this.want) { this.want = 0; return this.review(); } if (this.busy || mode !== this) return; const fen = this.fens[this.cur], turn = fen.split(' ')[1], c = new Chess(fen); eng.cancel(); this.lines = null; this.threat = null;
    if (c.isGameOver()) { this.lines = []; this.drawLines(); evbar(c.isCheckmate() ? { mate: -1 } : { cp: 0 }, turn); return; }
    const show = L => { if (mode !== this || this.fens[this.cur] !== fen || this.busy) return; this.lines = L; evbar(L[0], turn); const n = Date.now(); if (n - (this.t || 0) > 160) { this.t = n; this.drawLines(); } };
    const r = await eng.search({ fen, mpv: S.set.mpv, depth: S.set.depth, time: S.set.depth > 24 ? 30000 : 9000, onInfo: show }); if (r) { this.t = 0; show(r.lines); }
  },
  drawLines() {
    const e = $('#lines'); if (!e) return; const fen = this.fens[this.cur], t = fen.split(' ')[1], L = this.lines || []; if (this.tab2 === 'eks') return this.drawEx(e, fen); if (!L.length) { const c = new Chess(fen); e.innerHTML = `<p class="mute">${c.isCheckmate() ? 'Skakmat.' : c.isGameOver() ? 'Permainan selesai, remis.' : 'Mesin sedang menghitung…'}</p>`; return; }
    e.innerHTML = L.map((l, i) => btn('pv:' + i, `<b>${evTxt(l, t)}</b><span>${pvSan(fen, l.pv)}</span>`)).join('') + `<p class="mute num">Kedalaman ${L[0].depth}. Nilai positif berarti Putih unggul.</p>`;
    const R = !this.base && this.rev?.[this.cur - 1], ar = L.slice(0, 1).map(l => ({ a: l.pv[0].slice(0, 2), b: l.pv[0].slice(2, 4), c: '#24b57b', o: .75 })); if (this.threat) ar.push({ a: this.threat.slice(0, 2), b: this.threat.slice(2, 4), c: '#f2483a' }); board.arrows = ar; board.marks();
  },
  async drawEx(e, fen) {
    if (!EX) { e.innerHTML = '<p class="mute">Memuat data partai master…</p>'; await exReady(); if (!EX) { e.innerHTML = '<p>Data tidak bisa dimuat.</p>'; return; } if (this.fens[this.cur] !== fen || !$('#lines')) return; return this.render(); }
    if (e.dataset.f === fen) return; e.dataset.f = fen; const L = explore(fen), pc = (x, n) => Math.round(x / n * 100), nm = nameAt(fen); let h = nm ? `<p><b>${esc(nm)}</b></p>` : '';
    h += L.length ? `<div class="ex">${L.map(m => `<button data-do="ex:${m.u}"><b>${sanOf(fen, m.u)}</b><span class="num">${m.n.toLocaleString('id-ID')}</span><span class="wdl" title="Putih ${pc(m.w, m.n)}%, remis ${pc(m.d, m.n)}%, Hitam ${pc(m.b, m.n)}%"><i style="width:${m.w / m.n * 100}%">${pc(m.w, m.n) > 13 ? pc(m.w, m.n) + '%' : ''}</i><i style="width:${m.d / m.n * 100}%">${pc(m.d, m.n) > 13 ? pc(m.d, m.n) + '%' : ''}</i><i style="width:${m.b / m.n * 100}%">${pc(m.b, m.n) > 13 ? pc(m.b, m.n) + '%' : ''}</i></span></button>`).join('')}</div><p class="mute">Putih menang, remis, Hitam menang, dari sekitar 122.000 partai master.</p>` : '<p class="mute">Posisi ini tidak ada di data master (sampai langkah ke-12).</p>';
    if (this.start === START && this.cur && this.cur < 25) { const a = await libReady(), c = new Chess(), sm = this.moves.slice(0, this.cur).map(u => c.move(toMove(u)).san).join(' ') + ' ', G = a.filter(g => (g.m + ' ').startsWith(sm)).slice(0, 5); if (e.dataset.f !== fen) return; if (G.length && G.length < 400) h += `<h3>Partai di arsip</h3>${G.map(g => btn('lib:' + g.i, `${esc(g.w.split(',')[0])} – ${esc(g.b.split(',')[0])}, ${esc(g.y)}`)).join('')}`; }
    e.innerHTML = h;
  },
  graph() { const E = this.ev, n = E.length - 1 || 1; const pt = E.map((v, i) => `${(i / n * 100).toFixed(2)},${(100 - v).toFixed(1)}`).join(' '); const dots = this.rev.map((r, i) => ['blunder', 'salah', 'brilian'].includes(r.k) ? `<line x1="${(i + 1) / n * 100}" x2="${(i + 1) / n * 100}" y1="0" y2="100" stroke="${r.k === 'brilian' ? '#24b57b' : r.k === 'blunder' ? '#f2483a' : '#ff9f45'}" stroke-width="2.5" vector-effect="non-scaling-stroke" opacity=".85"/>` : '').join('');
    return `<svg class="graph" id="graph" viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Grafik keunggulan Putih sepanjang partai"><polygon points="0,100 ${pt} 100,100" fill="#eef6f7"/><line x1="0" x2="100" y1="50" y2="50" stroke="#7b9aa3" stroke-width="1" vector-effect="non-scaling-stroke"/>${dots}<line x1="${this.cur / n * 100}" x2="${this.cur / n * 100}" y1="0" y2="100" stroke="#ff6a4d" stroke-width="3" vector-effect="non-scaling-stroke"/></svg>`; },
  render() {
    const fen = this.fens[this.cur], V = !this.base && this.rev ? this.rev[this.cur - 1] : null, last = this.moves[this.cur - 1]; draw(fen, { flip: this.flip, last, free: !this.busy });
    const nm = c => this.user ? (c === this.user ? 'Kamu' : 'Lawan') : c === 'w' ? 'Putih' : 'Hitam', b = this.flip ? 'b' : 'w', o = b === 'w' ? 'b' : 'w'; bars(`<span class="who">${nm(o)}</span>${caps(fen, o)}`, `<span class="who">${nm(b)}</span>${caps(fen, b)}`); $('#ev').hidden = false;
    const cnt = k => ['w', 'b'].map(t => this.rev.filter((r, i) => r.k === k && this.fensT(i) === t).length); const box = () => { const f = this.fens[this.cur - 1]; return `<div class="msg ${['blunder', 'salah'].includes(V.k) ? 'bad' : ['terbaik', 'brilian'].includes(V.k) ? 'good' : ''}"><p><b>${sanOf(f, last)}: ${V.t.toLowerCase()}.</b> ${V.k === 'buku' ? 'Langkah teori pembukaan.' : tell(f, last).replace(/^./, x => x.toUpperCase()) + '.'}${V.best && V.best !== last && V.k !== 'buku' && V.loss > 2 ? ` Lebih baik ${sanOf(f, V.best)}, ${tell(f, V.best)}.` : ''}</p><div class="row">${btn('say', 'Bacakan')}${V.loss >= 5 && V.best ? btn('retry', 'Coba perbaiki') : ''}</div></div>`; };
    panel.innerHTML = this.busy ? `<h2>Menganalisis partai</h2><div class="prog" role="progressbar"><i id="rp" style="width:${this.busy * 100}%"></i></div><p class="mute">Setiap langkah diperiksa mesin. Sekitar setengah detik per langkah.</p>` : `<div class="row"><div class="grow"><h2>${esc(this.ttl) || 'Analisis'}</h2><p class="mute">${esc(this.sub) || opening(this.fens) || 'Gerakkan bidak bebas, atau tempel partai di bawah.'}</p></div>${btn('reset', 'Papan baru')}</div>
      ${this.rev ? `<div class="acc"><div><span class="mute">Akurasi ${nm('w')}</span><b>${this.acc.w.toFixed(0)}%</b><span class="mute">setara ${this.perf(this.acc.w)}</span></div><div><span class="mute">Akurasi ${nm('b')}</span><b>${this.acc.b.toFixed(0)}%</b><span class="mute">setara ${this.perf(this.acc.b)}</span></div></div>${this.graph()}` : ''}${V ? box() : ''}
      ${this.base ? `<div class="msg"><p>Kamu sedang mencoba variasi.</p>${btn('back', 'Kembali ke partai')}</div>` : ''}${seg('t2', this.tab2 || 'mesin', [['mesin', 'Mesin'], ['eks', 'Partai master']])}<div class="ln" id="lines"></div>${moveList(this.moves, this.cur, !this.base && this.rev, this.start)}
      <div class="nav">${btn('nav:0', '⏮', '', 'aria-label="Awal"')}${btn('nav:-', '◀', '', 'aria-label="Mundur"')}${btn('nav:+', '▶', '', 'aria-label="Maju"')}${btn('nav:e', '⏭', '', 'aria-label="Terakhir"')}</div>
      <div class="row">${this.moves.length && !this.rev ? btn('review', 'Nilai semua langkah', 'go') : ''}${this.rev ? btn('next', 'Kesalahan berikutnya') : ''}${btn('threat', 'Lihat ancaman')}${btn('flip', 'Balik papan')}${btn('play', 'Mainkan dari sini')}${btn('sted', 'Susun posisi')}</div>
      ${this.rev ? `<table><tr><th>Akurasi per tahap</th><th>${nm('w')}</th><th>${nm('b')}</th></tr>${['Pembukaan', 'Tengah', 'Akhir'].map((t, i) => `<tr><td>${t}</td><td>${this.ph.w[i] ?? '–'}</td><td>${this.ph.b[i] ?? '–'}</td></tr>`).join('')}</table><table><tr><th>Mutu langkah</th><th>${nm('w')}</th><th>${nm('b')}</th></tr>${['brilian', 'terbaik', 'buku', 'bagus', 'kurang', 'salah', 'blunder'].map(k => `<tr><td class="c-${k}">${CLS[k].t}</td>${cnt(k).map(n => `<td>${n}</td>`).join('')}</tr>`).join('')}</table>` : ''}
      ${sample ? `<div class="msg"><h3>Tanya pelatih AI</h3><input type="text" id="aq" maxlength="300" placeholder="Apa rencana terbaik di posisi ini?" aria-label="Pertanyaan untuk pelatih AI"><div class="row">${btn('ask', 'Jelaskan posisi ini')}${this.rev ? btn('sum', 'Ulas seluruh partai') : ''}${btn('rd', 'Bacakan jawaban')}</div><p class="chat" id="chat"></p><p class="mute">Memakai kuota Claude milikmu. Hitungannya dari mesin catur, penjelasannya dari Claude.</p></div>` : ''}
      <details id="imp"><summary>Impor dan ekspor (PGN, FEN)</summary><div><textarea id="pgn" rows="4" placeholder="Tempel PGN atau FEN di sini" aria-label="PGN atau FEN"></textarea><div class="row">${btn('load', 'Muat')}${btn('cpgn', 'Salin PGN')}${btn('cfen', 'Salin FEN')}${dl ? btn('dl', 'Unduh PGN') : ''}</div></div></details>`;
    if (!this.busy) { this.drawLines(); scrollMoves(); if ($('#chat')) $('#chat').textContent = this.chat || ''; }
    $('#graph')?.addEventListener('click', e => { const b = e.currentTarget.getBoundingClientRect(); this.back(); this.jump(Math.round((e.clientX - b.left) / b.width * (this.ev.length - 1))); });
    act({ ply: i => this.jump(+i), nav: k => this.nav(k), flip: () => { this.flip = !this.flip; this.render(); if (this.lines) evbar(this.lines[0], fen.split(' ')[1]); }, reset: () => this.load(START, []), review: () => this.review(), back: () => { this.back(); this.jump(this.cur); },
      next: () => { this.back(); const i = this.rev.findIndex((r, j) => j >= this.cur && ['salah', 'blunder'].includes(r.k)); if (i < 0) { toast('Tidak ada lagi setelah ini'); return; } this.jump(i + 1); }, pv: i => this.lines?.[i] && this.onMove(this.lines[i].pv[0]), play: () => Play.go(fen, this.flip ? 'b' : fen.split(' ')[1]),
      threat: async () => { const f = fen.split(' '); if (new Chess(fen).inCheck()) return toast('Sedang diskak, tidak ada ancaman lain'); f[1] = f[1] === 'w' ? 'b' : 'w'; f[3] = '-'; const g = f.join(' '); eng.cancel(); let r; try { new Chess(g); r = await eng.search({ fen: g, depth: 13, time: 600 }); } catch (e) {} if (r?.best && this.fens[this.cur] === fen) { this.threat = r.best; this.drawLines(); toast(`Ancaman lawan: ${sanOf(g, r.best)}, ${tell(g, r.best)}`); } },
      load: () => this.imp($('#pgn').value.trim()), cfen: () => copy(fen), cpgn: () => copy(this.pgn()), dl: () => dl.save({ filename: 'partai-catur.pgn', data: this.pgn() }).catch(() => {}), ask: () => this.ask(), sum: () => this.ask(true), rd: () => this.chat && speak(this.chat, 1), say: () => speak($('.msg p').textContent, 1), retry: () => Mis.one(this.fens[this.cur - 1], this.rev[this.cur - 1].best, this.moves[this.cur - 1]), t2: v => { this.tab2 = v; this.render(); if (v === 'mesin' && !this.lines) this.go(); }, ex: u => this.onMove(u), lib: async i => R.Lib.open((await libReady())[+i], this.cur), sted: () => R.Edit.open(fen) });
  },
  fensT(i) { return this.fens[i].split(' ')[1]; },
  pgn() { const c = new Chess(this.start); for (const u of this.moves) c.move(toMove(u)); return c.pgn(); },
  imp(t) { if (!t) return; try { const c = new Chess(); if (/^[rnbqkpRNBQKP1-8]+\//.test(t)) { let p = t.split(/\s+/); p = [p[0], p[1] || 'w', p[2] || '-', p[3] || '-', p[4] || '0', p[5] || '1']; c.load(p.join(' ')); this.load(c.fen(), []); } else { c.loadPgn(t); const h = c.history({ verbose: true }); if (!h.length) throw 0; this.load(h[0].before, h.map(toUci), { cur: 0, review: true }); } } catch (e) { toast('PGN atau FEN tidak terbaca. Periksa lagi teksnya.'); } },
  async ask(sum) {
    const q = sum ? `Ulas partai ini untuk muridmu${this.user ? ` yang memegang ${this.user === 'w' ? 'Putih' : 'Hitam'}` : ''}: momen penentu, pola kesalahannya, dan dua hal yang perlu dilatih. Langkah merugikan menurut mesin: ${this.rev.map((r, i) => r.loss >= 8 ? `${Math.floor(i / 2) + 1}${i % 2 ? '...' : '.'} ${sanOf(this.fens[i], this.moves[i])} (lebih baik ${r.best ? sanOf(this.fens[i], r.best) : '-'}, rugi ${Math.round(r.loss)} poin peluang)` : '').filter(Boolean).slice(0, 14).join('; ') || 'tidak ada'}. Akurasi Putih ${Math.round(this.acc.w)}%, Hitam ${Math.round(this.acc.b)}%. Pembukaan: ${opening(this.fens) || '-'}.` : $('#aq').value.trim() || 'Jelaskan posisi ini dan rencana terbaik untuk pihak yang melangkah.', fen = this.fens[this.cur], t = fen.split(' ')[1], L = this.lines || [], out = s => { this.chat = s; const e = $('#chat'); if (e) e.textContent = s; };
    const c = new Chess(fen), men = ['w', 'b'].map(k => (k === 'w' ? 'Putih: ' : 'Hitam: ') + c.board().flat().filter(p => p && p.color === k).map(p => PN[p.type] + ' ' + p.square).join(', ')).join('\n');
    out('Pelatih sedang berpikir…'); try { const r = await sample(`Kamu pelatih catur berbahasa Indonesia yang ramah dan jelas. Muridmu berperingkat sekitar ${S.rt}.\nPosisi (FEN): ${fen}\n${men}\nGiliran: ${t === 'w' ? 'Putih' : 'Hitam'}\nLangkah terakhir: ${this.cur ? sanOf(this.fens[this.cur - 1], this.moves[this.cur - 1]) : '-'}\nVariasi terbaik menurut Stockfish (nilai dari sisi Putih):\n${L.map(l => evTxt(l, t) + '  ' + pvSan(fen, l.pv, 8)).join('\n')}\nNotasi bidak: ${S.set.nota === 'id' ? 'R=Raja, M=Menteri, B=Benteng, G=Gajah, K=Kuda' : 'K, Q, R, B, N'}.\n\nPertanyaan murid: ${q}\n\nJawab maksimal 130 kata, teks biasa tanpa markdown. Sebut langkah konkret hanya dari variasi mesin di atas. Jangan mengarang letak bidak. Jelaskan gagasannya, bukan hanya langkahnya.`, { cache: false, onText: x => out(x.text) }); out(r.text); }
    catch (e) { out(e.code === 'rate_limited' ? 'Kuota sedang penuh, coba lagi nanti.' : 'Pelatih AI tidak bisa menjawab sekarang.'); }
  },
};
Play.go = (fen, side) => { if (new Chess(fen).isGameOver()) return toast('Permainan di posisi ini sudah selesai'); if (!S.set.lvl) S.set.lvl = 3; try { history.replaceState(null, '', '#main'); } catch (e) {} Play.start({ start: fen, side, lvl: S.set.lvl }); };

/* ---------- Taktik ---------- */
export let PM = null; export const pmReady = fetch('data/pmeta.json').then(r => r.json()).then(m => { PM = m; if (mode?.wide) mode.render(); }).catch(() => {});
const BK = {}; export const bucket = b => BK[b] ||= fetch(`data/p${b}.json`).then(r => r.json()).then(a => a.map(([id, f, m, r, t]) => ({ id, f, m, r, t: t.split(' '), b }))).catch(() => { delete BK[b]; return []; });
export const bOf = r => Math.min(14, Math.max(2, Math.floor(r / 200)));
export async function daily(d = today()) { let h = 7; for (const c of d) h = (h * 31 + c.charCodeAt(0)) >>> 0; const a = await bucket(5 + h % 4); return a[(h >>> 3) % a.length]; }
const RUSH = { rush3: ['Balapan 3 menit', 180], rush5: ['Balapan 5 menit', 300], surv: ['Bertahan hidup', 0] };
export const Tac = {
  nama: 'Taktik', tab: 'latihan', kind: 'latih', theme: '',
  isR() { return !!RUSH[this.kind]; },
  async open(kind = 'latih', theme = '', o = {}) {
    this.tab = kind === 'kursus' ? 'belajar' : 'latihan'; enter(this); this.kind = kind; this.theme = theme; this.o = o; this.n = 0; this.ok = 0; this.q = null; this.run = 0; clearInterval(this.tick); panel.innerHTML = '<p>Memuat soal…</p>'; act({}); const tk = this.ses = Math.random(); await pmReady; if (tk !== this.ses || mode !== this) return;
    if (!PM) { panel.innerHTML = '<p>Soal tidak bisa dimuat. Muat ulang halaman.</p>'; return; }
    if (this.isR()) { this.lives = 3; this.lvl = 500; this.seen = new Set(); await Promise.all([2, 3, 4].map(bucket)); if (tk !== this.ses) return; this.end = Date.now() + RUSH[kind][1] * 1000; if (RUSH[kind][1]) this.tick = setInterval(() => { const t = this.end - Date.now(); const e = $('#rt'); if (e) e.textContent = fmt(t); if (t <= 0) this.stop(); }, 200); }
    this.next();
  },
  leave() { clearInterval(this.tick); this.tok = this.ses = 0; },
  async pick() {
    const k = this.kind, th = this.theme, has = b => PM.b[b] && (!th || (PM.tb[b]?.[th] || 0) > 0), fresh = a => { const f = a.filter(p => !S.done[p.id] && p !== this.q); return f.length > 2 ? f : a.filter(p => p !== this.q); };
    if (k === 'harian') return daily(this.o.d);
    if (k === 'kursus') { const L = this.list ||= await (async () => { const o = this.o, all = (await Promise.all(Object.keys(PM.b).filter(b => b * 200 + 199 >= o.lo && b * 200 <= o.hi && has(b)).map(bucket))).flat().filter(p => p.t.includes(th) && p.r >= o.lo && p.r <= o.hi).sort((a, b) => a.r - b.r); const n = 8, out = []; for (let i = 0; i < n; i++) { const x = all.slice(Math.floor(i / n * all.length), Math.floor((i + 1) / n * all.length)); if (x.length) out.push(x[Math.floor(Math.random() * x.length)]); } return out; })(); return L[this.n]; }
    if (k === 'ulang') { for (const x of S.fail) { const [id, b] = x.split(':'); for (const c of b ? [+b] : [2, 3, 4, 5, 6, 7, 8, 9]) { const p = (await bucket(c)).find(p => p.id === id); if (p && p !== this.q) return p; if (p && S.fail.length === 1) return p; } } return null; }
    const lo = k === 'atur' ? this.o.lo : 0, hi = k === 'atur' ? this.o.hi : 9999, tg = k === 'atur' ? lo + Math.random() * (hi - lo) : this.isR() ? this.lvl : S.prt;
    const bs = Object.keys(PM.b).map(Number).filter(b => has(b) && b * 200 + 199 >= lo && (b === 14 || b * 200 <= hi)).sort((a, b) => Math.abs(a * 200 + 100 - tg) - Math.abs(b * 200 + 100 - tg));
    for (const b of bs) { let a = (await bucket(b)).filter(p => (!th || p.t.includes(th)) && p.r >= lo && p.r <= hi); if (this.isR()) a = a.filter(p => !this.seen.has(p.id)); if (!a.length) continue; a = fresh(a).sort((x, y) => Math.abs(x.r - tg) - Math.abs(y.r - tg)).slice(0, 14); if (a.length) return a[Math.floor(Math.random() * a.length)]; }
    return null;
  },
  async next() {
    const tk = this.ses, q = await this.pick(); if (tk !== this.ses || mode !== this) return; if (this.isR()) { if (!q) return this.stop(); if (this.fin && this.lives <= 0) return; }
    if (!q) { const kr = this.kind === 'kursus'; if (kr) { const st = this.ok >= 7 ? 3 : this.ok >= 5 ? 2 : 1; S.les[this.o.id] = Math.max(S.les[this.o.id] || 0, st); save(); snd.end(); } panel.innerHTML = kr ? `<h1>${this.ok} dari ${this.n} benar</h1><p>${'★'.repeat(S.les[this.o.id])}${'☆'.repeat(3 - S.les[this.o.id])} ${this.ok >= 7 ? 'Bab ini sudah kamu kuasai.' : 'Butuh 7 benar untuk tiga bintang.'}</p><div class="row">${btn('re', 'Ulangi bab ini')}${btn('home', 'Kembali ke Belajar', 'go')}</div>` : `<h2>${this.kind === 'ulang' ? 'Semua soal gagal sudah dibereskan' : 'Tidak ada soal yang cocok'}</h2>${btn('home', 'Kembali', 'go')}`; act({ home: goHome, re: () => { this.list = null; R.Belajar.bab(this.o.id); } }); return; }
    this.seen?.add(q.id); this.set(q); bucket(Math.min(14, q.b + 1));
  },
  async set(q) {
    this.q = q; this.m = q.m.split(' '); this.i = 0; this.bad = false; this.fin = false; this.help = 0; this.msg = null; this.d = 0; const c = this.c = new Chess(q.f); this.side = c.turn() === 'w' ? 'b' : 'w'; const tok = this.tok = Math.random();
    draw(q.f, { flip: this.side === 'b', instant: true }); this.render(); await sleep(this.isR() ? 350 : 700); if (tok !== this.tok) return; this.reply();
  },
  reply() { const u = this.m[this.i++], m = this.c.move(toMove(u)); moveSnd(m, this.c); this.last = u; draw(this.c.fen(), { last: u, free: true }); this.render(); },
  async onMove(u) {
    if (this.fin || this.busy) return; const want = this.m[this.i], f = this.c.fen(), tok = this.tok, m = this.c.move(toMove(u)), mate = this.c.isCheckmate();
    if (u === want || mate) { this.i++; moveSnd(m, this.c); this.last = u; draw(this.c.fen(), { last: u, hl: { good: [u.slice(2, 4)] } }); if (mate || this.i >= this.m.length) return this.finish(true); this.msg = { k: 'good', t: 'Benar, teruskan.' }; this.render(); this.busy = 1; await sleep(450); this.busy = 0; if (tok === this.tok) this.reply(); return; }
    snd.no(); draw(this.c.fen(), { last: u, hl: { bad: [u.slice(2, 4)] } }); const bad = this.c.fen(); this.bad = true;
    if (this.isR()) { this.lives--; this.lvl = Math.max(400, this.lvl - 40); this.n++; this.miss(); await sleep(500); if (tok !== this.tok) return; return this.lives ? this.next() : this.stop(); }
    this.run = 0; this.msg = { k: 'bad', t: `${sanOf(f, u)} belum tepat. Coba lagi.` }; this.score(false); this.render(); this.c.undo(); await sleep(650); if (tok !== this.tok) return; draw(f, { last: this.last, free: true });
    const r = await eng.search({ fen: bad, depth: 12, time: 400 }); if (r?.best && tok === this.tok && !this.fin && this.msg?.k === 'bad') { this.msg.t = `${sanOf(f, u)} belum tepat. Lawan menjawab ${sanOf(bad, r.best)}, ${tell(bad, r.best)}. Coba lagi.`; this.render(); }
  },
  miss() { const k = this.q.id + ':' + this.q.b; if (!S.fail.some(x => x.split(':')[0] === this.q.id)) { S.fail.push(k); S.fail = S.fail.slice(-300); } },
  score(ok) {
    if (this.isR() || this.sc === this.tok) return; this.sc = this.tok; const o = S.prt; if (this.kind === 'latih') { S.prt = elo(S.prt, this.q.r, ok ? 1 : 0, S.ph.length < 20 ? 40 : 22); S.ph = [...S.ph, S.prt].slice(-200); } this.d = S.prt - o;
    for (const t of this.q.t) { const h = S.th[t] ||= [0, 0]; h[0] += ok; h[1]++; } S.fail = S.fail.filter(x => x.split(':')[0] !== this.q.id); if (!ok) this.miss(); else { S.solved++; this.run++; S.best.run = Math.max(S.best.run || 0, this.run); }
    S.done[this.q.id] = 1; const ks = Object.keys(S.done); if (ks.length > 6000) for (const k of ks.slice(0, ks.length - 6000)) delete S.done[k];
    if (this.kind === 'harian') S.daily[this.o.d || today()] = ok ? 2 : 1; bump(); this.n++; this.ok += ok; save();
  },
  finish(won) { this.fin = true; if (this.isR()) { this.n++; this.ok++; this.lvl += this.ok < 20 ? 40 : 30; S.solved++; snd.ok(); const t = this.tok; setTimeout(() => t === this.tok && this.next(), 250); return; } if (won && !this.bad && !this.help) this.score(true); else this.score(false); snd.ok(); this.render(); },
  async solve() { this.help = 2; this.bad = true; this.run = 0; this.score(false); const tok = this.tok; this.fin = true; this.render(); while (this.i < this.m.length) { const u = this.m[this.i++], m = this.c.move(toMove(u)); moveSnd(m, this.c); draw(this.c.fen(), { last: u }); await sleep(850); if (tok !== this.tok) return; } this.render(); },
  stop() { clearInterval(this.tick); this.tok = this.ses = 0; const k = this.kind, old = Math.max(S.best[k] || 0, k === 'rush3' ? S.rush : 0), best = this.ok > old; if (best) S.best[k] = this.ok; for (let i = 0; i < Math.min(5, this.ok); i++) bump(); save(); snd.end(); this.fin = true; board.set({ dests: {} }); panel.innerHTML = `<h1>${this.ok} soal terpecahkan</h1><p>${best ? 'Rekor baru!' : `Rekormu ${old}.`} Soal yang salah masuk ke Ulang soal gagal.</p><div class="row">${btn('re', 'Main lagi', 'go')}${btn('home', 'Kembali ke Latihan')}</div>`; act({ re: () => this.open(k), home: goHome }); },
  render() {
    if (mode !== this || !this.q) return; const q = this.q, w = this.side === 'w' ? 'Putih' : 'Hitam'; bars(`<span class="who">${this.isR() ? RUSH[this.kind][0] : `Taktik <small>soal ${q.r}</small>`}</span>`, `<span class="who">Kamu <small>${S.prt}</small></span>`);
    if (this.isR()) { if (!$('#ro')) panel.innerHTML = `<button class="back" data-do="home">Akhiri</button>${RUSH[this.kind][1] ? `<h1 class="num" id="rt" style="font-size:64px">${fmt(this.end - Date.now())}</h1>` : ''}<div class="acc"><div><span class="mute">Benar</span><b id="ro"></b></div><div><span class="mute">Nyawa</span><b id="rl"></b></div></div><h2 id="rs"></h2>`; $('#ro').textContent = this.ok; $('#rl').textContent = this.lives; $('#rs').textContent = `Giliran ${w}`; act({ home: () => this.stop() }); return; }
    const done = this.fin && this.i >= this.m.length, f0 = after(q.f, this.m[0]), K = this.kind, sub = { ulang: 'Mengulang soal yang pernah gagal', harian: 'Soal harian ' + (this.o.d || today()), kursus: `Soal ${Math.min(8, this.n + (this.sc === this.tok ? 0 : 1))} dari ${this.list?.length || 8}`, atur: 'Soal pilihan' }[K] || (this.theme ? THEMES[this.theme] : 'Cari langkah terbaik');
    panel.innerHTML = `<button class="back" data-do="home">← ${K === 'kursus' ? 'Semua pelajaran' : 'Semua latihan'}</button><div class="pc"><h1>Giliran ${w}</h1><p class="mute">${sub}${this.n && K !== 'harian' ? `. ${this.ok} dari ${this.n} benar${this.run > 2 ? `, ${this.run} beruntun` : ''}.` : ''}</p></div>
      ${this.fin ? `<div class="msg ${this.bad || this.help ? '' : 'good'}"><h3>${this.bad || this.help ? 'Selesai' : 'Tepat!'}${this.d && K === 'latih' ? ` <span class="num">${this.d > 0 ? '+' : ''}${this.d}</span>` : ''}</h3><p>${sanOf(f0, this.m[1])}, ${tell(f0, this.m[1])}.</p><p class="num">${pvSan(f0, this.m.slice(1), 12)}</p><p class="mute">${q.t.map(t => THEMES[t]).filter(Boolean).join(', ')}${/^s/.test(q.id) && q.id.length > 5 ? '' : `. <a href="https://lichess.org/training/${q.id}">Sumber soal</a>`}</p></div>` : `<div class="msg ${this.msg?.k || ''}" aria-live="polite"><p>${this.msg?.t || 'Lihat langkah terakhir lawan, lalu temukan jawabannya.'}</p>${this.help ? `<p>${TIPS[q.t.find(t => !['materi', 'akhir', 'tengah', 'awal', 'unggul'].includes(t)) || q.t[0]] || ''}</p>` : ''}</div>`}
      <div class="row pc">${this.fin ? (K === 'harian' ? btn('home', 'Kembali ke Latihan', 'go') : btn('next', 'Soal berikutnya', 'go', done ? '' : 'disabled')) + btn('an', 'Analisis posisi') + btn('redo', 'Ulangi') : btn('hint', 'Petunjuk') + btn('sol', 'Lihat jawaban')}</div>`;
    fok({ t: `Giliran ${w}`, s: `${sub}${this.n && K !== 'harian' ? `, ${this.ok} dari ${this.n} benar` : ''}`, tools: this.fin ? [K === 'harian' ? ['home', 'back', 'Selesai', '', 'go'] : ['next', 'next', 'Berikutnya', done ? '' : 'disabled', 'go'], ['redo', 'again', 'Ulangi'], ['an', 'chart', 'Analisis']] : [['hint', 'hint', 'Petunjuk'], ['sol', 'eye', 'Lihat jawaban']] });
    act({ home: goHome, next: () => this.next(), redo: () => { const s = this.sc === this.tok; this.set(q); if (s) this.sc = this.tok; }, an: () => An.load(q.f, this.m, { cur: 1, flip: this.side === 'b' }), sol: () => { if (!this.busy && this.i) this.solve(); }, hint: () => { if (!this.i || this.busy) return; this.help = 1; const u = this.m[this.i]; this.render(); board.hl = { hint: [u.slice(0, 2)] }; board.marks(); } });
  },
};

/* ---------- Kesalahan sendiri ---------- */
export const Mis = {
  nama: 'Perbaiki langkahmu', tab: 'latihan',
  open() { enter(this); this.k = 0; this.solo = 0; this.next(); }, leave() { this.x = null; },
  one(fen, best, u) { enter(this); this.solo = 1; this.x = { fen, best, u }; this.fin = 0; this.msg = null; this.render(); },
  next() { const L = S.mist; if (!L.length) { draw(START, {}); bars(); panel.innerHTML = `<h1>Belum ada kesalahan tersimpan</h1><p>Mainkan satu partai lawan komputer, lalu tekan Analisis partai. Langkahmu yang merugikan akan muncul di sini untuk diulang.</p><div class="row">${btn('pl', 'Main sekarang', 'go')}${btn('home', 'Kembali')}</div>`; act({ pl: () => location.hash = 'main', home: goHome }); return; } this.x = L[this.k % L.length]; this.fin = 0; this.msg = null; this.render(); },
  async onMove(u) { const x = this.x, c = new Chess(x.fen); if (this.fin) return; const m = c.move(toMove(u)); moveSnd(m, c); let ok = u === x.best; draw(c.fen(), { last: u }); if (!ok) { const [a, b] = [await eng.search({ fen: x.fen, depth: 13, time: 500 }), await eng.search({ fen: c.fen(), depth: 13, time: 500 })]; if (this.x !== x || !a || !b) return; ok = c.isCheckmate() || win(a.lines[0]) - (100 - win(b.lines[0])) < 5; }
    if (ok) { this.fin = 1; snd.ok(); S.mist = S.mist.filter(y => y !== x); bump(); save(); this.msg = { k: 'good', t: `${sanOf(x.fen, u)} benar, ${tell(x.fen, u)}. ${this.solo ? '' : 'Kesalahan ini dihapus dari daftar.'}` }; this.render(c.fen(), u); } else { snd.no(); this.msg = { k: 'bad', t: `${sanOf(x.fen, u)} masih merugikan. Coba cari yang lain.` }; this.render(); } },
  render(fen, last) { const x = this.x, t = x.fen.split(' ')[1]; draw(fen || x.fen, { flip: t === 'b', last, free: !this.fin, arrows: this.sol ? [{ a: x.best.slice(0, 2), b: x.best.slice(2, 4) }] : [] }); this.sol = 0; bars('<span class="who">Dari partaimu</span>', '<span class="who">Kamu</span>');
    panel.innerHTML = `<button class="back" data-do="home">← Semua latihan</button><h1>Perbaiki langkahmu</h1><p>Di partai aslinya kamu memainkan <b>${sanOf(x.fen, x.u)}</b>. Temukan yang lebih baik untuk ${t === 'w' ? 'Putih' : 'Hitam'}.</p>${this.msg ? `<div class="msg ${this.msg.k}"><p>${this.msg.t}</p></div>` : ''}<div class="row">${this.solo ? btn('ana', 'Kembali ke analisis', this.fin ? 'go' : '') : btn('next', 'Berikutnya', this.fin ? 'go' : '')}${this.fin ? '' : btn('sol', 'Lihat jawaban')}</div><p class="mute">${S.mist.length} kesalahan tersisa</p>`;
    act({ home: goHome, ana: () => An.open(), next: () => { if (!this.fin) this.k++; this.next(); }, sol: () => { this.sol = 1; this.msg = { k: '', t: `${sanOf(x.fen, x.best)}, ${tell(x.fen, x.best)}. Mainkan langkah itu.` }; this.render(); } }); },
};

/* ---------- Pembukaan ---------- */
export const Op = {
  nama: 'Pembukaan', tab: 'belajar',
  open(id, test) { enter(this); this.o = OPENINGS.find(o => o.id === id); this.test = !!test; this.i = 0; this.err = 0; this.c = new Chess(); this.msg = null; this.tok = Math.random(); this.step(); }, leave() { this.tok = 0; },
  async step() { const o = this.o, tok = this.tok; this.render(); if (this.i < o.line.length && this.c.turn() !== o.side) { await sleep(600); if (tok !== this.tok) return; const m = this.c.move(o.line[this.i++][0]); this.last = toUci(m); moveSnd(m, this.c); this.step(); } else if (this.i >= o.line.length && !this.end) { snd.ok(); if (this.test && !this.err) S.open[o.id] = 2; else S.open[o.id] ||= 1; bump(); save(); this.end = 1; this.render(); this.end = 0; } },
  onMove(u) { const [s, t] = this.o.line[this.i], c = new Chess(this.c.fen()), w = toUci(c.move(s)); if (u !== w) { this.err++; snd.no(); this.msg = { k: 'bad', t: this.test ? `Bukan itu. Petunjuk: ${t}` : 'Ikuti panah di papan untuk garis utama ini.' }; this.shown = this.err > 1; this.render(); return; } const m = this.c.move(s); this.last = u; moveSnd(m, this.c); this.i++; this.msg = { k: 'good', t: `<b>${nota(s)}.</b> ${t}` }; this.shown = 0; this.step(); },
  render() { const o = this.o, me = this.c.turn() === o.side && this.i < o.line.length, n = o.line[this.i], ar = []; if (me && (!this.test || this.shown)) { const u = toUci(new Chess(this.c.fen()).move(n[0])); ar.push({ a: u.slice(0, 2), b: u.slice(2, 4) }); }
    draw(this.c.fen(), { flip: o.side === 'b', last: this.i ? this.last : null, free: me, arrows: ar }); bars('<span class="who">Lawan</span>', `<span class="who">Kamu, ${o.side === 'w' ? 'Putih' : 'Hitam'}</span>`); const h = this.c.history({ verbose: true }).map(toUci), fin = this.i >= o.line.length;
    panel.innerHTML = `<button class="back" data-do="home">← Semua pelajaran</button><div><h1>${o.name}</h1><p class="mute">${o.idea}</p></div><div class="prog"><i style="width:${this.i / o.line.length * 100}%"></i></div>${fin ? `<div class="msg good"><h3>${this.test ? (this.err ? `Selesai dengan ${this.err} salah` : 'Hafal tanpa salah!') : 'Garis utama selesai'}</h3><p>${this.test ? 'Coba terapkan melawan komputer dari posisi ini.' : 'Sekarang uji ingatanmu tanpa panah.'}</p><div class="row">${btn('test', 'Uji hafalan', this.test ? '' : 'go')}${btn('learn', 'Ulangi')}${btn('play', 'Lanjutkan lawan komputer', this.test ? 'go' : '')}</div></div>` : `<div class="msg ${this.msg?.k || ''}" aria-live="polite"><p>${this.msg?.t || (this.test ? 'Mainkan garisnya dari ingatan.' : 'Ikuti panah. Tiap langkah dijelaskan setelah kamu memainkannya.')}</p></div>${me && !this.test ? `<p><b>Berikutnya ${nota(n[0])}.</b> ${n[1]}</p>` : ''}`}${moveList(h, h.length)}`; scrollMoves();
    act({ home: goHome, test: () => this.open(o.id, 1), learn: () => this.open(o.id), play: () => Play.go(this.c.fen(), o.side) }); },
};

/* ---------- Akhir permainan ---------- */
const GOAL = { mat: 'Skakmat lawan', promosi: 'Promosikan pion dengan selamat', remis: 'Tahan remis selama 15 langkah' };
export const End = {
  nama: 'Akhir permainan', tab: 'belajar',
  open(id) { enter(this); this.e = ENDGAMES.find(e => e.id === id); this.c = new Chess(this.e.fen); this.side = this.c.turn(); this.moves = []; this.n = 0; this.res = null; this.msg = null; this.last = null; this.tok = Math.random(); this.render(); }, leave() { this.tok = 0; },
  done(ok, t) { this.res = { ok, t }; ok ? snd.ok() : snd.no(); if (ok) { S.end[this.e.id] = Math.min(S.end[this.e.id] || 999, this.n); bump(); save(); } this.render(); },
  chk() { const c = this.c, g = this.e.goal; if (c.isCheckmate()) return this.done(c.turn() !== this.side, c.turn() !== this.side ? `Skakmat dalam ${this.n} langkah.` : 'Kamu terkena skakmat.'), 1; if (c.isDraw() || c.isStalemate()) return this.done(g === 'remis', c.isStalemate() ? 'Pat, hasilnya remis.' : 'Hasilnya remis.'), 1; return 0; },
  async onMove(u) {
    if (this.res) return; const tok = this.tok, e = this.e, m = this.c.move(toMove(u)); this.n++; this.moves.push(u); this.last = u; this.msg = null; this.arrow = null; moveSnd(m, this.c); this.wait = 1; this.render(); if (this.chk()) return;
    const r = await eng.search({ fen: this.c.fen(), depth: 20, time: 700 }); if (!r || tok !== this.tok) return; const l = r.lines[0], me = -(l.mate != null ? Math.sign(l.mate) * 9999 : l.cp);
    if (m.promotion && e.goal === 'promosi' && me > 300) return this.done(true, `Pion promosi dalam ${this.n} langkah dan posisimu menang.`);
    if (e.goal !== 'remis' && me < (e.goal === 'mat' ? 50 : 120)) return this.done(false, 'Kemenangannya lepas. Langkah itu membuat lawan bisa bertahan.'); if (e.goal === 'remis' && me < -300) return this.done(false, 'Pertahanannya jebol. Posisi ini sekarang kalah.');
    await sleep(350); if (tok !== this.tok) return; const k = this.c.move(toMove(r.best)); this.moves.push(r.best); this.last = r.best; moveSnd(k, this.c); this.wait = 0; if (this.chk()) return; if (e.goal === 'remis' && this.n >= 15) return this.done(true, 'Kamu bertahan 15 langkah. Remis aman.'); this.render();
  },
  render() { const e = this.e; draw(this.c.fen(), { flip: this.side === 'b', last: this.last, free: !this.res && !this.wait, arrows: this.arrow }); this.wait = 0; bars('<span class="who">Stockfish <small>kekuatan penuh</small></span>', `<span class="who">Kamu, ${this.side === 'w' ? 'Putih' : 'Hitam'}</span>`);
    panel.innerHTML = `<button class="back" data-do="home">← Semua pelajaran</button><div><h1>${e.name}</h1><p><b>Tujuan:</b> ${GOAL[e.goal]}.</p></div>${this.res ? `<div class="msg ${this.res.ok ? 'good' : 'bad'}"><h3>${this.res.ok ? 'Berhasil!' : 'Belum berhasil'}</h3><p>${this.res.t}</p><div class="row">${btn('re', 'Ulangi', this.res.ok ? '' : 'go')}${btn('nx', 'Latihan berikutnya', this.res.ok ? 'go' : '')}${btn('an', 'Analisis')}</div></div>` : `<div class="msg"><p>${this.msg || e.tip}</p></div><div class="row">${btn('hint', 'Petunjuk')}${btn('re', 'Ulang dari awal')}</div>`}<p class="mute">Langkah: ${this.n}${S.end[e.id] ? `. Terbaikmu ${S.end[e.id]} langkah.` : ''}</p>`;
    act({ home: goHome, re: () => this.open(e.id), nx: () => this.open(ENDGAMES[(ENDGAMES.indexOf(e) + 1) % ENDGAMES.length].id), an: () => An.load(e.fen, this.moves, { flip: this.side === 'b' }), hint: async () => { const f = this.c.fen(); if (this.c.turn() !== this.side) return; const r = await eng.search({ fen: f, depth: 20, time: 800 }); if (r?.best && this.c.fen() === f && mode === this) { this.arrow = [{ a: r.best.slice(0, 2), b: r.best.slice(2, 4) }]; this.msg = `${sanOf(f, r.best)}. ${e.tip}`; this.render(); } } }); },
};

/* ---------- Gerak dasar ---------- */
export const Les = {
  nama: 'Pelajaran', tab: 'belajar',
  open(id) { enter(this); this.l = LESSONS.find(l => l.id === id); this.f = this.l.fen; this.left = [...(this.l.stars || [])]; this.n = 0; this.fin = 0; this.msg = null; this.last = null; this.render(); },
  mk(f) { return new Chess(f, { skipValidation: true }); },
  onMove(u) { const l = this.l, c = this.mk(this.f), m = c.move(toMove(u)); this.n++; if (l.want) { if (l.want.includes(u)) { this.f = c.fen(); this.last = u; this.win(); } else { snd.no(); this.msg = c.isStalemate() ? 'Itu pat, hasilnya remis. Coba langkah lain.' : 'Langkah sah, tetapi bukan yang dicari. Coba lagi.'; this.render(); } return; }
    const p = c.fen().split(' '); p[1] = 'w'; p[3] = '-'; this.f = p.join(' '); this.last = u; const k = this.left.length; this.left = this.left.filter(s => s !== m.to); this.left.length < k ? snd.cap() : snd.move(); this.left.length ? this.render() : this.win(); },
  win() { this.fin = 1; S.les[this.l.id] = 1; bump(); save(); snd.ok(); this.msg = null; this.render(); },
  render() { const l = this.l, c = this.mk(this.f), d = this.fin ? {} : dests(c); board.set({ fen: this.f, flip: !!l.want && l.fen.includes(' b '), dests: d, last: this.last && [this.last.slice(0, 2), this.last.slice(2, 4)], hl: { star: this.left } }); bars('', `<span class="who">${l.want && l.fen.includes(' b ') ? 'Kamu, Hitam. ' : ''}Pelajaran ${LESSONS.indexOf(l) + 1} dari ${LESSONS.length}</span>`); const nx = LESSONS[LESSONS.indexOf(l) + 1];
    panel.innerHTML = `<button class="back" data-do="home">← Semua pelajaran</button><h1>${l.name}</h1><p>${l.text}</p>${this.msg && !this.fin ? `<div class="msg bad"><p>${this.msg}</p></div>` : ''}${this.fin ? `<div class="msg good"><h3>Bagus, selesai${l.stars ? ` dalam ${this.n} langkah` : ''}!</h3></div>` : ''}<div class="row">${this.fin && nx ? btn('nx', 'Lanjut: ' + nx.name, 'go') : ''}${btn('re', 'Ulangi')}</div>`; act({ home: goHome, re: () => this.open(l.id), nx: () => this.open(nx.id) }); },
};

/* ---------- Koordinat ---------- */
export const Co = {
  nama: 'Koordinat', tab: 'latihan', side: 'w',
  open() { enter(this); this.on = 0; board.set({ fen: '8/8/8/8/8/8/8/8 w - - 0 1', flip: this.side === 'b' }); $('#board').classList.add('nocoord'); this.render(); }, leave() { clearInterval(this.tick); $('.big')?.remove(); prefs(); },
  pick() { let s; do s = F[Math.floor(Math.random() * 8)] + (1 + Math.floor(Math.random() * 8)); while (s === this.t); this.t = s; $('.big').textContent = s; $('#say').textContent = s; },
  start() { this.on = 1; this.n = 0; this.end = Date.now() + 30000; $('.big')?.remove(); const b = document.createElement('div'); b.className = 'big'; $('#board').append(b); this.pick(); board.onTap = s => { const ok = s === this.t; board.hl = { [ok ? 'good' : 'bad']: [s] }; board.marks(); ok ? (this.n++, tone(660, .06), this.pick()) : snd.no(); $('#cn').textContent = this.n; }; this.render(); clearInterval(this.tick); this.tick = setInterval(() => { const t = this.end - Date.now(); $('#ct').textContent = fmt(t); if (t <= 0) { clearInterval(this.tick); this.on = 0; board.onTap = null; $('.big').remove(); this.best = this.n > S.coord; S.coord = Math.max(S.coord, this.n); bump(); save(); snd.end(); board.hl = {}; board.marks(); this.res = 1; this.render(); } }, 100); },
  render() { bars('', ''); panel.innerHTML = `<button class="back" data-do="home">← Semua latihan</button><h1>Tebak koordinat</h1>${this.on ? `<div class="acc"><div><span class="mute">Sisa waktu</span><b class="num" id="ct">30</b></div><div><span class="mute">Benar</span><b id="cn">0</b></div></div><p>Ketuk petak yang disebut.</p>` : `${this.res ? `<div class="msg good"><h2>${this.n} benar</h2><p>${this.best ? 'Rekor baru!' : `Rekormu ${S.coord}.`}</p></div>` : '<p>Sebuah nama petak muncul di papan. Ketuk petaknya secepat mungkin selama 30 detik.</p>'}${seg('side', this.side, [['w', 'Sisi Putih'], ['b', 'Sisi Hitam']])}${btn('go', 'Mulai', 'go')}`}`; act({ home: goHome, go: () => this.start(), side: s => { this.side = s; this.res = 0; this.open(); } }); },
};

/* ---------- Beranda latihan ---------- */
export const mini = fen => { let h = '', i = 0; for (const ch of fen.split(' ')[0]) { if (ch === '/') continue; const n = +ch || 1; for (let k = 0; k < n; k++, i++) h += `<div class="${+ch ? '' : 'p ' + (ch < 'a' ? 'w' : 'b') + ch.toLowerCase()}" style="background-color:var(--${((i >> 3) + i) % 2 ? 'dk' : 'lt'})"></div>`; } return `<div class="mini" aria-hidden="true">${h}</div>`; };
export const goHome = () => { const t = mode?.tab === 'belajar' ? 'belajar' : 'latihan'; location.hash === '#' + t ? route() : location.hash = t; };
/* ---------- Rute dan papan ketik ---------- */
function route() { const h = location.hash.slice(1); ({ latihan: R.Home, belajar: R.Belajar, analisis: An, statistik: R.Stat }[h] || Play).open(); }
addEventListener('hashchange', route);
document.querySelectorAll('header nav a').forEach(a => a.addEventListener('click', e => { if (a.hash === location.hash && mode !== null) { e.preventDefault(); route(); } }));
addEventListener('keydown', e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.target.id === 'board' && e.key.startsWith('Arrow') || !mode?.nav || !(mode !== Play || Play.G)) return; const k = { ArrowLeft: '-', ArrowRight: '+', Home: '0', End: 'e' }[e.key]; if (k) { e.preventDefault(); mode.nav(k); } else if (e.key === 'f') clicks.flip?.(); });
addEventListener('pagehide', () => Play.G && Play.keep());
eng.ready.then(() => { if (eng.kind === 'cadangan') toast('Stockfish tidak bisa dimuat, memakai mesin sederhana'); if (mode === R.Stat) mode.render(); });
export function init() { prefs(); route(); }
