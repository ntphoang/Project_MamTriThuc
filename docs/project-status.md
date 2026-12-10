# Trạng thái Mầm Tri Thức

Cập nhật: 10/12/2026.

## Chặng hiện tại: Khởi tạo source V1

- Repo mới đã có baseline tài liệu tại commit `47e4e4d`, nhánh `feat/v1-rebuild-mariadb`.
- Source cũ đã bỏ khỏi working tree. Các commit của repo cũ không được giả định có trong repo mới.
- Đã tạo npm workspaces, Expo/React Native/Expo Router, Node.js/TypeScript và adapter MariaDB.
- Backend chia module với Controller → Service → Repository; cấu trúc và tiêu chí tại `architecture.md`.
- Chưa triển khai auth, hồ sơ trẻ, bài học hoặc tiến độ trong source mới.
- Auth tự xây trên Node.js/MariaDB, hỗ trợ Google OAuth và email/mật khẩu; thiết kế token và thư viện sẽ chốt trước module auth.
- Web dự kiến Cloudflare Pages; API và MariaDB trên VPS. Chưa deploy.

## Giới hạn đã xác nhận

- Môi trường hiện tại chặn tạo symlink npm workspace; cài đặt thông thường chưa pass.
- Cổng MariaDB local 3306 có phản hồi TCP, nhưng chưa có tài khoản DB ứng dụng để xác minh query.
- Git metadata bị giới hạn ghi trong phiên; commit/push có thể cần chạy từ PowerShell của người dùng.
- Chưa kiểm tra responsive, Android/iOS hoặc luồng FE → API trong trình duyệt.

Không tính V1 hoàn tất khi chưa có bằng chứng cho luồng đăng nhập → học → lưu kết quả, kiểm tra ownership, build, responsive, HTTPS và backup/restore.

## Auth pilot đã triển khai

Đã xác minh schema parents/auth_sessions, kết nối MariaDB và kiểm tra auth DB thật. Có login/refresh/me/logout, JWT 15 phút, refresh rotation/thu hồi và password scrypt. Có form React Hook Form + Zod, ErrorBoundary và lỗi API. Typecheck/lint/test/backend build/web export pass. Cần tạo tài khoản pilot theo README để dùng giao diện. Chưa kiểm tra browser/thiết bị, Google OAuth, email verification/recovery và mobile SecureStore. Thời điểm kiểm tra pilot, source chưa push do .git/index.lock bị chặn; trạng thái mới xem mục bên dưới.

## Auth email/password — 10/12/2026

Web pilot đã xác minh qua Chrome và MariaDB thật: login sai/đúng, JWT sai/hết hạn, refresh đồng thời, replay, logout, reload và route guard. Bằng chứng tại `evidence/auth-email-password-2026-12-10.md`. Chặng auth web đạt 6/7 tiêu chí đã ghi; native SecureStore/thiết bị còn thiếu. Khởi tạo source V1 vẫn 3/5 tiêu chí (60%) theo `architecture.md`; không tính V1 hoàn tất. Đã commit `a614a38` (khung V1) và `96fec90` (auth/UI Figma), push nhánh `feat/v1-rebuild-mariadb` và xác minh remote cùng HEAD tại thời điểm hoàn tất milestone auth web. Các thay đổi tài liệu ngoài phạm vi vẫn ở local.

## Milestone đăng ký pilot — 10/12/2026

Đạt các tiêu chí signup pilot đã chốt: config mặc định khóa và production luôn khóa; email chuẩn hóa, password 8–256, confirmation UI, duplicate và rate limit; parent/session transactional; MariaDB/API và Chrome UI pass; responsive, typecheck/lint/test/build pass. Bằng chứng tại `evidence/auth-registration-2026-12-10.md`. Public signup và xác minh email vẫn chưa bật.

## 10/12/2026 — Xác thực email đăng ký pilot

Đã áp dụng migration 002 và hoàn thiện SMTP, token một lần 30 phút, gửi lại, chặn đăng nhập trước xác thực, trang `/verify-email`. Test DB thật, Gmail gửi/nhận thật và Chrome UI qua đăng ký → xác thực → đăng nhập → đăng xuất pass; dữ liệu test đã dọn. Bằng chứng tại `evidence/email-verification-2026-12-10.md`. Đăng ký vẫn chỉ mở trong development khi `SIGNUP_ENABLED=true`; production/public signup và UI thiết bị thật chưa nghiệm thu. Tiến độ dự án tổng thể giữ 60% theo architecture milestone.
