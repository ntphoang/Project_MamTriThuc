# Email verification — 10/12/2026

- Yêu cầu: email xác thực sau đăng ký, chưa cấp session cho đến khi xác thực; token một lần và hết hạn 30 phút; gửi lại có rate limit.
- Code: SMTP Nodemailer, token ngẫu nhiên 256 bit chỉ lưu SHA-256 trong DB, cập nhật `email_verified_at` và xóa token trong transaction; frontend có trạng thái chờ mail và trang `/verify-email`.
- MariaDB: migration 002 áp dụng thành công bằng tài khoản migration riêng. Test DB thật 1 pass: chưa xác thực không có session/login 403; token sai/hết hạn/replay 400; gửi lại 202 và rate limit 429; xác thực 204 rồi login 200; JWT, refresh rotation/replay, logout vẫn pass. Tài khoản test được xóa trong `finally`.
- SMTP thật: Gmail xác thực thành công, máy chủ chấp nhận email thử và thư xuất hiện trong hộp thư. Luồng API dùng alias test riêng: nhận email xác thực thật, xác thực một lần, login/me/logout pass; tài khoản test đã xóa.
- UI thật: Chrome headless qua Expo web tại `/register`, `/verify-email`, `/`, `/learn/home`: đăng ký chờ email, mở liên kết, login và logout pass. Kiểm tra 393×852 và 1280×800 không tràn ngang; ảnh tại `email-verification-register-mobile-2026-12-10.png` và `email-verification-register-desktop-2026-12-10.png`. Tài khoản alias test được xóa sau kiểm tra.
- Chất lượng: backend/frontend typecheck, lint, backend build, frontend export và suite mặc định pass (4 pass, 1 DB skip mặc định); DB integration chạy riêng 1 pass. Chưa xác minh iOS/Android hoặc giao nhận của nhà cung cấp SMTP khác.
- Không in hoặc lưu SMTP/DB credential, token thật, nội dung email cá nhân vào bằng chứng.
