# Trang mở ứng dụng (GitHub Pages)

Mở BDPOC Vessel & MGO bằng trình duyệt mặc định của điện thoại, kể cả khi trình duyệt đang đăng nhập một tài khoản Google bị hạn chế. Với các tài khoản này, Google chặn `script.google.com` và chuyển sang `families.google.com`.

Trang gọi Web App bằng `fetch` không kèm cookie Google. Phía máy chủ là `?raw=1` và POST `bridge` trong `src/20_WebApp.gs`. Đăng nhập, phân quyền và dữ liệu vẫn nằm ở Apps Script và Google Sheet. Trang này không chứa dữ liệu hay mật khẩu.

| File | Vai trò |
|---|---|
| `index.html` | Bản chính: `LP_EXEC` = URL `/exec` của bản chính |
| `thu/index.html` | Bản thử: `LP_EXEC` = URL `/exec` của bản thử |
| `app.js` | Tải trang hệ thống vào khung, thay `google.script.run`, `url` và `history` |
| `launcher.css` | Màn hình chờ và khung toàn màn hình |

Đưa lên GitHub Pages: chép toàn bộ thư mục này vào gốc repo, rồi vào Settings › Pages › Deploy from branch `main` / root.

Repo: `bdpoc-logistics/vessel`.

- Bản chính: `https://bdpoc-logistics.github.io/vessel/?page=inbox` (hoặc `?page=kpi`).
- Bản thử: thêm `thu/` vào trước `?page=`.

## App cài trên điện thoại "Logistics Portal" (PWA, 18/12/2026)

- `pwa.js`: đăng ký service worker, thẻ "Cài ứng dụng" (Android / iPhone), dải "Đã có bản mới".
- `app.js`: ghi nhớ phiên trên máy khi người dùng tích "Ghi nhớ trên máy này" (khóa `lpv.prod.*` / `lpv.thu.*`).
- `node launcher/pwa-build.js` sinh `manifest.webmanifest`, `sw.js`, `version.json`, biểu tượng cho bản chính và `thu/`, và chép `app.js`, `pwa.js`, `launcher.css` vào `thu/`. Không chép `pwa-build.js` lên GitHub.
- Đưa bản thử: chỉ chép thư mục `thu/` lên repo (bản chính không đổi). Đưa bản chính: chép các file ở gốc (trừ `pwa-build.js`, `README.md` nếu không cần).
