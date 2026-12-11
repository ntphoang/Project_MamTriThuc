# Kiểm tra auth web ngày 11/12/2026

- `npm.cmd run typecheck --workspaces --if-present`: pass.
- `npm.cmd run lint`: pass.
- `npm.cmd test`: 4 pass, 1 test MariaDB được skip theo mặc định. Lần chạy đầu bị sandbox chặn localhost (`EACCES`); chạy lại với quyền mạng đã pass.
- `RUN_DB_TESTS=1 node --env-file=apps/backend/.env --test apps/backend/tests/auth.integration.test.mjs`: pass với MariaDB thật.
- `npm.cmd run build -w apps/frontend`: pass, xuất 8 route web.
- Mở trang đăng nhập tại `http://localhost:8081`, viewport 393 × 852: ảnh hero phủ toàn vùng trên form, logo và form đọc rõ. [Ảnh chụp](auth-hero-full-2026-12-11.png).

Chưa xác minh luồng Google OAuth hoàn chỉnh trên tài khoản Google thật hoặc iOS/Android. Gửi SMTP thật cũng chưa được kiểm tra trong lần này.
