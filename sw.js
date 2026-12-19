// Logistics Portal (Vessel, bản chính) — service worker sinh bởi launcher/pwa-build.js. Bản 202612190942.
// Chỉ lưu khung trang mở ứng dụng; KHÔNG lưu dữ liệu, KHÔNG chạm tới script.google.com.
const CACHE = "lpv-prod-202612190942", PREFIX = "lpv-prod-";
const SHELL = ["./","index.html","./app.js","./pwa.js","./launcher.css","icon-192.png","icon-512.png","apple-touch-icon.png","manifest.webmanifest"];
const SKIP_THU = true;   // bản chính bỏ qua thư mục thu/ (bản thử có service worker riêng)
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.indexOf(PREFIX) === 0 && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url), scope = new URL(self.registration.scope);
  if (url.origin !== self.location.origin) return;                        // Web App Google, thư viện ngoài: để trình duyệt tự xử lý
  if (SKIP_THU && url.pathname.indexOf(scope.pathname + 'thu/') === 0) return;
  if (url.pathname.endsWith('/version.json')) return;                     // kiểm tra bản mới: luôn hỏi máy chủ
  const key = req.mode === 'navigate' ? new URL('./', scope).href : url.origin + url.pathname;
  // Có mạng: luôn lấy bản mới nhất và cập nhật bộ đệm; mất mạng: dùng bản đã lưu (khung trang tự báo "Không kết nối").
  e.respondWith(fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => {
    if (r.ok && SHELL.some(s => new URL(s, scope).href === key)) { const c = r.clone(); caches.open(CACHE).then(x => x.put(key, c)); }
    return r;
  }).catch(() => caches.match(key).then(r => r || Response.error())));
});
