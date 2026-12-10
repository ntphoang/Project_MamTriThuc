# Mầm Tri Thức

Dự án đang tái khởi tạo source code; mã cũ trong Git chỉ dùng tham khảo. Trạng thái: [docs/project-status.md](docs/project-status.md).

## Kiến trúc đã chọn

- Client: Expo + React Native + Expo Router + TypeScript.
- Backend: Node.js + TypeScript trên VPS.
- Database: MariaDB trên VPS.
- Web: Cloudflare Pages.
- Auth: tự xây trên Node.js/MariaDB, hỗ trợ Google OAuth và email/mật khẩu.

## Tài liệu chuẩn

- [Yêu cầu sản phẩm](docs/product-requirements.md)
- [Quyết định](docs/decisions.md)
- [Design system](docs/design-system.md)
- [Thiết kế học tập V1](docs/learning-design-v1.md)
- [Ma trận kỹ năng](docs/curriculum-skill-matrix.md)
- [Bằng chứng lịch sử](docs/evidence/)

Bằng chứng trong `docs/evidence/` thuộc phiên bản trước, không được xem là QA cho source mới. Cập nhật hướng dẫn chạy ứng dụng khi skeleton mới hoàn tất.

## Chạy khung V1

Yêu cầu Node >=22.13, npm. Chạy từ thư mục gốc:

```powershell
npm install
Copy-Item apps/backend/.env.example apps/backend/.env
Copy-Item apps/frontend/.env.example apps/frontend/.env
npm run dev:backend
```

Mở terminal khác và chạy `npm run dev:frontend`, nhấn `w` để mở web.
Điền cấu hình MariaDB vào `apps/backend/.env`; không gửi mật khẩu lên Git hoặc chat.
`http://localhost:3636/health` kiểm tra API; `/ready` trả 503 cho tới khi DB đã được cấu hình và kết nối thành công.
Thiết bị thật: dùng IP LAN trong `EXPO_PUBLIC_API_URL`, cấu hình HOST cho API và firewall mạng riêng phù hợp; localhost trên điện thoại không phải máy tính.

Kiểm tra: `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run build:backend`, `npm run build:frontend`.
Cấu trúc và phạm vi: [architecture.md](docs/architecture.md).

## PowerShell chặn npm.ps1

Dùng `npm.cmd` thay `npm`, ví dụ `npm.cmd install`, `npm.cmd run typecheck`. Không cần sửa Execution Policy.
`npx` tương ứng dùng `npx.cmd`. Không thêm dấu gạch chéo ngược vào cuối lệnh.

Frontend đã cấu hình Redux Toolkit + RTK Query, NativeWind 4/Tailwind 3 và ErrorBoundary chung.
Form auth pilot dùng React Hook Form + Zod/resolvers; đăng ký pilot bị tắt mặc định và không mở trong production.
Backend dùng AppError và global request exception handler; lỗi 500 không trả stack/SQL/credential cho client.

## Tài khoản pilot và JWT

1. Thêm PILOT_EMAIL và PILOT_PASSWORD (từ 12 ký tự) vào apps/backend/.env.
2. Chạy npm.cmd run create:parent -w @mam-tri-thuc/backend tại root. Sau khi tạo, xóa hai biến PILOT khỏi .env.
3. Trong VS Code, mở hai Terminal tại thư mục gốc và chạy lần lượt `npm.cmd run dev:backend` và `npm.cmd run dev:frontend`. Web mặc định ở http://localhost:8081; API ở http://localhost:3636.
4. Đăng nhập bằng tài khoản vừa tạo. Backend API tại localhost:3636.

Auth endpoints: POST /v1/auth/register (pilot có kiểm soát), POST /v1/auth/resend-verification, POST /v1/auth/verify-email, POST /v1/auth/login, POST /v1/auth/refresh, GET /v1/auth/me, POST /v1/auth/logout.
Để bật đăng ký pilot, thêm `SIGNUP_ENABLED=true` và `NODE_ENV=development` vào `apps/backend/.env`, rồi khởi động lại backend. Mở http://localhost:8081/register. Mật khẩu tối thiểu 8 ký tự; tài khoản cần xác thực email trước khi đăng nhập. Cấu hình SMTP và migration theo [hướng dẫn xác thực email](docs/email-verification-setup.md). Route đăng ký luôn bị khóa khi NODE_ENV=production, kể cả khi SIGNUP_ENABLED=true.
JWT hết hạn sau 15 phút, refresh session hết hạn sau 7 ngày, cookie HttpOnly SameSite Strict. Web local dùng localhost cho cả FE/BE. Production cần HTTPS và bố trí FE/API cùng site hoặc proxy để cookie SameSite hoạt động.
Auth hỗ trợ email/mật khẩu có xác thực email, yêu cầu/đặt lại mật khẩu, và endpoint Google ID token có liên kết theo email đã Google xác minh. Cách tạo client ID và cấu hình redirect xem [hướng dẫn Google OAuth](docs/google-oauth-setup.md). Áp dụng migration bằng `npm.cmd run migrate:google-auth -w @mam-tri-thuc/backend`. Mobile dùng Expo SecureStore cho refresh token; web tiếp tục dùng cookie HttpOnly. Rate limit hiện ở bộ nhớ một process, cần shared store khi chạy nhiều instance.
