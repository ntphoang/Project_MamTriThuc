# Bằng chứng auth email/password — 10/12/2026

## API và MariaDB thật

- `npm.cmd run test` (quyền loopback): 2 pass, DB test mặc định skip; `RUN_DB_TESTS=1 node --env-file=apps/backend/.env --test apps/backend/tests/auth.integration.test.mjs`: pass. Tài khoản test UUID được tạo riêng và xóa trong `finally`.
- Test DB: login sai 401, đúng 200; `me` 200; JWT bị sửa và JWT hết hạn 401; hai refresh đồng thời cùng cookie trả cùng token kế tiếp; replay sau 11 giây 401 và thu hồi session; logout 204, `Max-Age=0`, access token cũ 401; anonymous 401.
- Rotation dùng HMAC có dấu thời gian theo giây và so khớp hash token kế tiếp đã lưu trong DB trong 10 giây. Không cần migration mới. Giới hạn này hỗ trợ request đồng thời/retry ngắn; retry trễ hơn 10 giây bị coi là reuse.

## Web thật và responsive

- Expo web trên `http://localhost:8081`, API local `http://127.0.0.1:3636`; Chrome headless qua DevTools, tài khoản test riêng tự xóa: anonymous vào `/learn/home` chuyển về login; login sai hiển thị lỗi chung; login đúng vào `/learn/home`; reload giữ phiên; logout và truy cập lại route bảo vệ về login. Cả 5 bước pass.
- Viewport 390×844 và 1280×800: form hiển thị, nút đăng nhập có mặt, `scrollWidth === clientWidth`; ảnh: `auth-mobile-2026-12-10.png`, `auth-desktop-2026-12-10.png`.
- Typecheck, lint, backend test/build và web export pass sau thay đổi; web export có route `/learn/home`.

## Giới hạn

- iOS/Android chưa thử thiết bị; SecureStore chưa tích hợp, nên refresh/session restore native chưa được nghiệm thu.
- Rate limit login hiện ở bộ nhớ tiến trình, chưa chia sẻ giữa nhiều replica/restart. Production web và API cần cùng site để cookie `SameSite=Strict` hoạt động; HTTPS cần cookie Secure.
- Trang `/learn/home` mới là shell sau đăng nhập; bài học thuộc milestone khác. Chưa kiểm tra trình duyệt Safari/Firefox.

## Đối chiếu Figma sau góp ý

- Đọc trực tiếp frame [Auth / Login, node 2:2](https://www.figma.com/design/AILtutS0GFqe5DRAno8PBI?node-id=2-2). Đã đưa hero đồi/mặt trời, logo 40 px, sheet bo góc 28 px, typography, input pill 50 px và nút 50 px vào login. Asset brand/mail/lock/eye được tải từ đúng node và lưu tại `apps/frontend/assets/auth/`.
- Ảnh mobile/desktop trong thư mục này được chụp lại sau sửa. Kiểm thử Chrome với form mới: anonymous redirect, login sai/đúng, reload restore, logout/back guard đều pass.
- Frame Auth là thiết kế P0 cũ; các CTA Google, đăng ký, quên mật khẩu chưa có chức năng trong phạm vi chat này nên chưa hiển thị. `/learn/home` hiện chỉ là shell bảo vệ, chưa phải triển khai frame Trang chủ V1.

## Kết quả kiểm tra cuối sau sửa Figma

- `npm.cmd run typecheck`, `npm.cmd run lint`, Prettier check: pass.
- `npm.cmd run build:frontend`: pass sau khi xóa `apps/frontend/dist` và chạy với quyền filesystem phù hợp. Hai lần chạy trong sandbox đã bundle xong nhưng bị `EPERM` khi ghi thư mục con trong `dist`; không phải lỗi source.
- API DB integration test sau bổ sung JWT hết hạn và cookie logout: pass.

## Git

- Nhánh `feat/v1-rebuild-mariadb`: commit `a614a38` (khung V1), `96fec90` (auth và UI Figma), `076c6cb` (trạng thái push). Remote `origin/feat/v1-rebuild-mariadb` đã xác minh trùng HEAD `076c6cbbb6f02ff773f5fc8c05846e406279ccd4`.
- Còn 15 tài liệu đang sửa local ngoài staging/commit; đã giữ nguyên. Không có file thử nghiệm chưa theo dõi.
