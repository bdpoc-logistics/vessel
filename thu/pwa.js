/* App cài trên điện thoại (PWA) "Logistics Portal" — chạy ở khung ngoài của trang mở ứng dụng (không nằm trong trang hệ thống).
 * - Đăng ký service worker (sw.js cùng thư mục: bản chính /vessel/, bản thử /vessel/thu/).
 * - Thẻ "Cài ứng dụng" trên điện thoại khi chưa cài: Android (Chrome) có nút cài; iPhone (Safari) hướng dẫn 3 bước;
 *   iPhone mở bằng trình duyệt khác thì nhắc mở bằng Safari. "Để sau" → 7 ngày không hiện lại.
 * - Dải "Đã có bản mới — Tải lại" khi version.json đổi (kiểm tra khi mở lại app và mỗi 10 phút); không tự tải lại.
 * Cấu hình: window.LP_ENV ('prod' | 'thu'), window.LP_APP (tên app). Sinh file đi kèm: node launcher/pwa-build.js */
(function () {
  'use strict';
  var ENV = window.LP_ENV || 'prod', NAME = window.LP_APP || 'Logistics Portal', K = 'lpv.' + ENV + '.';
  var ua = navigator.userAgent || '';
  var IOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var ANDROID = /Android/i.test(ua), MOBILE = IOS || ANDROID;
  var SAFARI = IOS && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA\/|FBAN|FBAV|Instagram|Zalo|Line\//i.test(ua);
  var standalone = function () { return (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone === true; };
  function get(k) { try { return localStorage.getItem(K + k); } catch (e) { return null; } }
  function set(k, v) { try { if (v == null) localStorage.removeItem(K + k); else localStorage.setItem(K + k, v); } catch (e) {} }
  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstChild; }

  /* ---------- Service worker ---------- */
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }

  /* ---------- Thẻ cài ứng dụng ---------- */
  var deferred = null, card = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; if (card) render(); });
  window.addEventListener('appinstalled', function () { hide(); set('later', null); });
  var SHARE = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 3v12M8 7l4-4 4 4M6 11H5v10h14V11h-1"/></svg>';
  function body() {
    if (ANDROID && deferred) return '<p>Mở nhanh từ màn hình chính, toàn màn hình như một app.</p><div class="lp-row"><button type="button" class="lp-go" data-a="install">Cài ứng dụng</button><button type="button" class="lp-later" data-a="later">Để sau</button></div>';
    if (ANDROID) return '<ol><li>Bấm nút <b>⋮</b> của Chrome (góc trên bên phải).</li><li>Chọn <b>Cài đặt ứng dụng</b> hoặc <b>Thêm vào màn hình chính</b>.</li><li>Bấm <b>Cài đặt</b>.</li></ol><div class="lp-row"><button type="button" class="lp-later" data-a="later">Để sau</button></div>';
    if (IOS && !SAFARI) return '<p>iPhone chỉ cài được app từ <b>Safari</b>. Sao chép link rồi mở bằng Safari.</p><div class="lp-row"><button type="button" class="lp-go" data-a="copy">Sao chép link</button><button type="button" class="lp-later" data-a="later">Để sau</button></div>';
    return '<ol><li>Bấm nút <b>Chia sẻ</b> <span class="lp-ic">' + SHARE + '</span> ở thanh dưới của Safari.</li><li>Kéo xuống, chọn <b>Thêm vào MH chính</b>.</li><li>Bấm <b>Thêm</b> ở góc trên.</li></ol><div class="lp-row"><button type="button" class="lp-later" data-a="later">Để sau</button></div>';
  }
  function render() {
    card.querySelector('.lp-body').innerHTML = body();
  }
  function hide() { if (card) { card.remove(); card = null; } }
  function showCard() {
    if (card || standalone() || !MOBILE) return;
    var later = +get('later') || 0; if (Date.now() - later < 7 * 864e5) return;
    card = el('<div id="lpInstall" role="dialog" aria-label="Cài ứng dụng ' + NAME + '"><button type="button" class="lp-x" data-a="later" aria-label="Đóng">×</button>' +
      '<div class="lp-head"><img src="apple-touch-icon.png" alt="" width="44" height="44"><div><b>Cài ' + NAME + ' lên điện thoại</b>' +
      (ENV === 'thu' ? '<span class="lp-tag">BẢN THỬ · không nhập số thật</span>' : '') + '</div></div><div class="lp-body"></div></div>');
    document.body.appendChild(card); render();
    card.addEventListener('click', function (ev) {
      var b = ev.target.closest && ev.target.closest('[data-a]'); if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'later') { set('later', String(Date.now())); hide(); }
      else if (a === 'install' && deferred) { deferred.prompt(); deferred.userChoice.then(function (c) { deferred = null; if (c && c.outcome === 'accepted') hide(); else render(); }); }
      else if (a === 'copy') {
        var url = location.origin + location.pathname, done = function () { b.textContent = 'Đã sao chép ✓'; };
        if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () { prompt('Sao chép link này rồi mở bằng Safari:', url); });
        else prompt('Sao chép link này rồi mở bằng Safari:', url);
      }
    });
  }
  // Hiện sau khi trang hệ thống đã mở vài giây (không che lúc đang tải).
  window.addEventListener('load', function () { setTimeout(showCard, 4000); });
  window.lpShowInstall = function () { set('later', null); showCard(); };   // gọi tay khi cần (thử nghiệm / hướng dẫn)

  /* ---------- Có bản mới ---------- */
  var current = null, bar = null;
  function check() {
    if (!window.fetch) return;
    fetch('version.json', { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
      if (!j || !j.build) return;
      if (current == null) { current = j.build; return; }
      if (j.build !== current && !bar) {
        bar = el('<div id="lpUpdate" role="status"><span>Đã có bản mới của ' + NAME + '.</span><button type="button">Tải lại</button></div>');
        bar.querySelector('button').onclick = function () { location.reload(); };
        document.body.appendChild(bar);
      }
    }).catch(function () {});
  }
  check(); setInterval(check, 10 * 60000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') check(); });
})();
