// Pemasangan, mode offline, dan pembaruan.
import { R, toast, btn, $ } from './app.js';
let ask = null; const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true, ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const top = $('#pasang');
const install = async () => { if (!ask) return; ask.prompt(); const r = await ask.userChoice.catch(() => null); if (r?.outcome === 'accepted') top.hidden = true; ask = null; };
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; if (!app) top.hidden = false; const p = $('#psg'); if (p) R.pasang(p); });
addEventListener('appinstalled', () => { top.hidden = true; toast('Skakmat terpasang'); });
if (ios && !app) top.hidden = false;
top.onclick = () => ask ? install() : toast('Di iPhone: tekan tombol Bagikan di Safari, lalu Tambah ke Layar Utama');
R.pasang = el => { el.innerHTML = `<h2>Pasang di perangkat</h2><p>${app ? 'Skakmat sudah terpasang di perangkat ini.' : ios ? 'Buka halaman ini di Safari, tekan tombol Bagikan, lalu pilih Tambah ke Layar Utama.' : ask ? 'Pasang supaya terbuka penuh dengan ikon sendiri.' : 'Buka menu browser, lalu pilih Instal aplikasi atau Tambahkan ke layar utama.'}</p><p class="mute" id="off"></p>${!app && ask ? '<button class="go" id="psi">Pasang Skakmat</button>' : ''}`; const b = $('#psi'); if (b) b.onclick = install; const o = $('#off'); if (o) o.textContent = navigator.serviceWorker?.controller ? 'Mode offline siap.' : 'Mode offline sedang disiapkan.'; };
if ('serviceWorker' in navigator) {
  const had = !!navigator.serviceWorker.controller; let go = false;
  navigator.serviceWorker.register('sw.js').then(r => {
    const offer = w => { const d = document.createElement('div'); d.className = 'upd'; d.innerHTML = '<span>Versi baru tersedia</span><button class="go">Perbarui</button>'; d.querySelector('button').onclick = () => { go = true; w.postMessage('pakai'); }; document.body.append(d); };
    if (r.waiting && had) offer(r.waiting);
    r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed' && had) offer(w); }); });
  }).catch(() => {});
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (go) location.reload(); else if (!had) toast('Siap dipakai tanpa internet'); });
}
navigator.storage?.persist?.().catch(() => {});
