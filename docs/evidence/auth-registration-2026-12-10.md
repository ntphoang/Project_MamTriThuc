# Bằng chứng đăng ký pilot — 10/12/2026

## Phạm vi và bảo vệ

- Signup pilot bật qua `SIGNUP_ENABLED=true`, mặc định false; `NODE_ENV=production` luôn buộc false. `npm.cmd run test`: 3 pass, 1 test DB bỏ qua theo mặc định; test riêng xác nhận production gate và signup bị khóa khi config tắt.
- Signup validate email, chuẩn hóa chữ thường, mật khẩu 8–256 ký tự; giới hạn 5 lần/IP/giờ và 3 lần/email/giờ. Tạo parent và session trong transaction, hash mật khẩu scrypt, trả access JWT và refresh cookie HttpOnly. Email trùng 409 an toàn.
- Test MariaDB thật `SIGNUP_ENABLED=true RUN_DB_TESTS=1 node --env-file=apps/backend/.env --test apps/backend/tests/auth.integration.test.mjs`: pass. Tài khoản thử random được dọn trong finally; test gồm password dưới 8, email uppercase chuẩn hóa, signup 201, duplicate 409, login sau signup 200, rate limit IP 429, refresh/logout/JWT/session.

## UI và build

- Figma [Auth / Register, node 2:43](https://www.figma.com/design/AILtutS0GFqe5DRAno8PBI?node-id=2-43). Giao diện dùng hero và asset Auth hiện có, ba trường email/password/xác nhận, hiện/ẩn mật khẩu và điều hướng login. CTA Google/verification không hiển thị trong scope.
- Chrome E2E trên local: password confirmation sai bị chặn; khi request chờ, nút hiện loading và disabled; password đúng 8 ký tự tạo tài khoản và chuyển Trang chủ; email trùng hiển thị lỗi và cho thử lại; reload khôi phục phiên; logout pass. Tài khoản test riêng đã xóa.
- Responsive viewport 393×852 và 1280×800: `scrollWidth === clientWidth`. Ảnh: `signup-mobile-2026-12-10.png`, `signup-desktop-2026-12-10.png`.
- `npm.cmd run typecheck`, `npm.cmd run lint`, Prettier check và `npm.cmd run test` pass. MariaDB integration pass. `npm.cmd run build:frontend` export 5 routes, có `/register`.

## Giới hạn

- Đây là pilot local/staging, không public signup; email chưa xác minh, không gửi email. Production route tắt theo NODE_ENV.
- Rate limiter lưu trong memory một process, không chia sẻ qua nhiều replica/restart.
- Frame Auth Register là Figma P0 cũ; đã giữ bố cục và assets, bổ sung link đăng nhập và nhãn mật khẩu 8 ký tự theo yêu cầu hiện tại.
