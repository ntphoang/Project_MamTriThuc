# Quyết định hiện hành

- **29/11/2026 — V1 một trẻ:** một tài khoản phụ huynh dùng cho một trẻ. Sau login vào Trang chủ để học nhanh; tab Bài học cho phép chọn môn → kỹ năng → bài. Bốn mục: Trang chủ, Bài học, Thống kê, Cài đặt. Tài khoản chưa có hồ sơ được tạo hồ sơ học tối thiểu `Người học`. Dữ liệu nhiều hồ sơ cũ giữ nguyên; chưa ép constraint một trẻ trong database để tránh mất dữ liệu.
- **29/11/2026 — Code V1 gọn:** gỡ route/API local cho nhiều trẻ, liên kết thiết bị, Parent Gate và admin console; giữ migration đã áp dụng và nguồn bài đã phát hành. Không DROP bảng/dữ liệu Supabase. Ý tưởng triển khai sau được gom tại `future-ideas.md`.
- **Thiết kế:** dùng token tại `design-system.md`, Phosphor cho icon chức năng, logo gốc trong heading. Figma Mobile P0 trước V1 vẫn là tài liệu lịch sử; frame V1 mới đã có nhưng chưa được duyệt và chưa xác nhận pixel fidelity.
- **Bảo mật:** tự xây auth trên Node.js/MariaDB; hỗ trợ Google OAuth và email/mật khẩu, backend Bearer guard fail-closed.
- **Nội dung:** chỉ bài đã publish mới hiển thị. Hiện có bài Tiếng Việt; Toán và Tiếng Anh chưa bật khi chưa có nội dung. `content/vi` giữ làm provenance; API admin import/publish hoãn sau V1.
- **29/11/2026 — Vai trò Trang chủ:** Trang chủ là lối vào học nhanh và tóm tắt tiến độ từ dữ liệu thật; Bài học giữ luồng duyệt môn → kỹ năng → bài. Ưu tiên phiên học đang lưu nếu còn thuộc hồ sơ và bài đã phát hành; nếu chưa học lần nào, mở bài published đầu tiên. Chưa có frame Figma V1 cho trang này, nên dùng token hiện hành và chưa nhận là pixel-perfect.
- **29/11/2026 — Metadata, thống kê và hình ảnh V1:** Backend đọc tên/mô tả kỹ năng active từ database và gắn vào danh sách bài/tiến độ sau khi kiểm tra quyền qua RPC. UI dùng biểu đồ số buổi và thanh giai đoạn có nhãn chữ, không quy đổi giai đoạn thành đánh giá năng lực. Minh họa bài học là asset giao diện mang tính trang trí; media theo từng câu hỏi vẫn cần quy trình duyệt trước khi phát hành. Mô tả môn là copy UI cho đến khi metadata môn được duyệt.
- **01/12/2026 — Media trong thiết kế V1:** Frame bài học và câu hỏi có bố cục hình 16:9, mô tả thay thế và lỗi tải hình. Frame video có play, phụ đề và fallback chữ/hình để định hướng mở rộng. Contract hiện chưa có trường video hoặc media riêng cho câu hỏi, nên frame video chưa được dùng làm acceptance criteria cho implementation V1. Chỉ media đã duyệt/phát hành mới xuất hiện trong sản phẩm.

Trạng thái và acceptance criteria xem `product-requirements.md`; tính năng hoãn xem `future-ideas.md`.

## 10/12/2026 — Tái khởi tạo từ đầu

- Source code ứng dụng cũ được xem là baseline tham khảo trong Git, không phải code để khôi phục nguyên trạng.
- Lần triển khai mới dùng Expo/React Native + Node.js + MariaDB; web chạy Cloudflare Pages, API và database chạy trên VPS.
- Giữ tài liệu, prototype và học liệu đã xác nhận; dựng lại source/config cần thiết theo yêu cầu V1 mới.
- Scope V1: auth phụ huynh, một hồ sơ trẻ, danh mục/bài Tiếng Việt, player bài tập đóng, tiến độ và báo cáo phụ huynh tối thiểu.
- Google + email/password là yêu cầu đăng nhập; lựa chọn thư viện/provider và luồng token còn phải đánh giá trước khi triển khai auth.
- Đăng ký công khai phụ thuộc release gate về quyền truy cập, dữ liệu trẻ, HTTPS, backup/restore và QA.

## 10/12/2026 - Khung triển khai

- Chốt cấu trúc module và Controller/Service/Repository theo `architecture.md`.
- Node HTTP giữ backend gọn ở chặng khởi tạo; thêm framework khi có nhu cầu đã ghi nhận.
- Dùng driver MariaDB chính thức; migration SQL triển khai cùng schema nghiệp vụ.
- Auth tự xây đã chốt; thư viện OAuth, bảo vệ mật khẩu và luồng token sẽ được thiết kế trước module auth.

## 10/12/2026 - Xử lý lỗi và công cụ frontend

- Backend dùng AppError và global request exception handler; lỗi không dự kiến trả 500 với thông báo chung, không lộ stack/SQL/credential.
- Frontend dùng ErrorBoundary của Expo Router cho lỗi render. Lỗi request hiển thị trạng thái retry, lỗi field thuộc React Hook Form; không coi ErrorBoundary bắt mọi lỗi async.
- Redux Toolkit thay Zustand; RTK Query quản lý dữ liệu server và request lifecycle, không dùng thêm TanStack Query cho cùng trách nhiệm.
- React Hook Form + Zod + resolvers dùng cho form đăng nhập/đăng ký khi xây module auth; chưa tạo form giả ở chặng khởi tạo.
- NativeWind 4 + Tailwind CSS 3 cho style đa nền tảng, giữ token thiết kế đã chọn. Chưa dùng NativeWind 5 RC.
- Acceptance bổ sung: lỗi dự kiến giữ đúng status/code, lỗi nội bộ không lộ thông tin; RTK Provider/API và Babel/Metro/Tailwind được cấu hình; form auth và responsive kiểm tra ở milestone chức năng.

## JWT - 10/12/2026

Đăng nhập email/mật khẩu phát access token JWT thời hạn 15 phút. Dùng jose để ký/xác minh HS256, kiểm tra issuer/audience/expiry. JWT secret tối thiểu 32 byte ngẫu nhiên, chỉ ở backend .env. Refresh token opaque ngẫu nhiên, DB lưu hash, có rotation và thu hồi khi logout. Web dùng cookie HttpOnly cho refresh, access token chỉ giữ trong bộ nhớ. Mobile lưu refresh bằng SecureStore. Password dùng scrypt với salt ngẫu nhiên. Schema, migration và rate limit sẽ triển khai cùng auth endpoints. Nghiệm thu cần kiểm tra token hết hạn/sai chữ ký, credential sai, logout và refresh replay. Google OAuth tiếp tục thuộc phạm vi V1.

## Auth API và form pilot

Triển khai email/password trước, access JWT 15 phút, refresh cookie HttpOnly SameSite Strict cho web. Refresh rotation trong transaction với row lock, reuse sẽ thu hồi session. Kiểm tra session còn hiệu lực trên mỗi request bảo vệ để logout có tác dụng ngay. Login có giới hạn theo IP và email, body tối đa 16 KiB. Pilot tạo tài khoản bằng CLI, chờ email verification/Google OAuth trước public signup. Form dùng RHF/Zod, access token trong state component và không ghi vào Redux DevTools hoặc localStorage. Mobile chưa lưu refresh cho tới khi tích hợp SecureStore. Tiêu chí kiểm tra gồm login sai/đúng, refresh rotation/replay, JWT bị sửa, logout và endpoint me.

## 10/12/2026 — Refresh đồng thời không đổi schema

Refresh token kế tiếp được dẫn xuất bằng HMAC từ token cũ và giây rotation, DB chỉ giữ hash hiện hành. Nếu retry cùng token trong 10 giây và hash token kế tiếp khớp, API trả cùng token; replay sau đó thu hồi session. Chọn cách này vì tài khoản ứng dụng không có quyền ALTER và không cần thêm cột cho retry ngắn. Web đặt access token trong bộ nhớ và refresh cookie HttpOnly; `/learn/home` có guard. Native vẫn chờ SecureStore và kiểm thử thiết bị.

## 10/12/2026 — Đối chiếu Auth P0 khi triển khai auth V1

Login dùng bố cục trực tiếp từ Figma `Auth / Login` node `2:2` vì bộ frame V1 chưa có frame Auth mới. Chỉ phần email/password đang hoạt động được hiển thị; Google OAuth, đăng ký và quên mật khẩu trên frame P0 được hoãn theo phạm vi milestone. Hero và asset dùng đúng frame; màu chữ/viền/nút dùng token hiện hành. Trang sau đăng nhập hiện là shell `/learn/home` để kiểm chứng guard, chưa triển khai Trang chủ V1.

## 10/12/2026 — Đăng ký pilot

Đăng ký email/password là pilot có kiểm soát, `SIGNUP_ENABLED` mặc định false và chỉ được bật khi không ở production. Production chặn route bất kể cấu hình để giữ public signup sau release gate. Signup tạo parent và auth session trong cùng transaction; email trùng trả lỗi 409 chung, mật khẩu tối thiểu 8 ký tự. Chưa xác minh email; không xem đây là public signup.

## 10/12/2026 — Xác thực email đăng ký

Dùng SMTP qua Nodemailer để không khóa vào một nhà cung cấp. Migration thêm `email_verification_required` mặc định false cho tài khoản pilot cũ và bảng lưu hash token một lần, hạn 30 phút. Đăng ký mới đặt flag true và không tạo session. Chỉ đặt `email_verified_at` và tiêu thụ token trong cùng transaction. Đã xác minh Gmail SMTP và giao nhận tới hộp thư test local; nhà cung cấp khác cần kiểm tra riêng.

Trang `/verify-email` chưa có frame Figma riêng; dùng màu, chữ, khoảng cách và nút theo token hiện tại. Nội dung chỉ báo kết quả xác thực và dẫn về đăng nhập.

## 10/12/2026 — Khôi phục mật khẩu

Tái sử dụng SMTP Nodemailer và `parents.email_verified_at`. Yêu cầu reset trả cùng phản hồi dù email có tồn tại hay không. Token 256 bit lưu hash trong bảng riêng, hết hạn sau 30 phút, dùng một lần. Đặt mật khẩu mới và xóa token/thu hồi toàn bộ session trong một transaction. Mật khẩu tối thiểu 8 ký tự.

## 10/12/2026 — Google sign-in và liên kết parent

Backend xác minh Google ID token bằng thư viện Google Auth, kiểm tra `aud` trong danh sách OAuth client ID, `iss`, `exp`, `email_verified` và dùng `sub` ổn định. `google_sub` nullable, unique trong MariaDB. Trong transaction, tìm sub trước; nếu chưa có thì nối parent trùng email hoặc tạo Google-only parent. Chỉ nối email khớp sau khi Google xác nhận email đã verify; không lưu token Google. Web/mobile lấy ID token bằng Expo AuthSession. Client ID là cấu hình công khai theo từng nền tảng; backend allowlist là nguồn quyết định tin cậy.
