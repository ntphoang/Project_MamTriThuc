# Sửa lỗi liên kết Google và logout — 11/12/2026

- MariaDB test dùng parent riêng và dọn ở `finally`: Google ghép tài khoản email chưa xác thực vào đúng parent; `password_hash` thành `NULL`, mật khẩu cũ bị API login từ chối 401. Tài khoản đã xác thực trước đó giữ hash và login bằng mật khẩu trả 200. Test tích hợp: 1 pass.
- Logout client: khi bearer bị từ chối 401 và refresh cũng bị từ chối 401, hàm logout hoàn tất để AuthContext xóa access token, trạng thái authenticated và RTK Query cache. Lỗi mạng vẫn được ném ra, không xóa phiên local. Chromium ở 393×852 với API mô phỏng: login vào `/learn/home`, bấm đăng xuất, logout 401 + refresh 401 và giao diện trở về login (pass). Kịch bản này chưa chạy trên thiết bị.
- `npm.cmd run typecheck`: pass; `npm.cmd run lint`: pass; `npm.cmd run build:backend`: pass; `npm.cmd run build:frontend`: pass; `npm.cmd test` với quyền localhost: 4 pass, 1 DB test skip mặc định; DB test riêng: 1 pass.
- Rủi ro còn lại: Google OAuth với tài khoản thật và SecureStore trên thiết bị chưa được kiểm tra lại.

Luồng dữ liệu: Google ID token được backend xác minh rồi transaction cập nhật parent/token/session; logout client thử bearer, refresh khi 401, sau đó xóa state/cache local khi server đã xác nhận phiên không còn hợp lệ.

Bước tiếp theo: kiểm tra logout phiên bị thu hồi trên Android với API thật.
