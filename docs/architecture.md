# Kiến trúc V1

## Quyết định ngày 10/12/2026

Monorepo npm workspaces: `apps/frontend`, `apps/backend`, `packages/contracts`.
Frontend dùng Expo SDK 54 và Expo Router 6, TypeScript; backend dùng Node HTTP và TypeScript.
SDK 54 được chọn làm baseline cố định cho chặng khởi tạo, không tuyên bố là SDK mới nhất.
Chỉ thêm thư viện khi có chức năng sử dụng; NativeWind, Zustand, form và Query chưa cần ở màn hình khởi động.

Backend tổ chức theo module, bên trong tách controller → service → repository.
Frontend: route → page → feature hook → API client. Contracts chỉ chia sẻ kiểu request/response.
Domain không phụ thuộc giao diện hoặc database. Chưa cần package domain riêng.

MariaDB dùng driver `mariadb` chính thức và connection pool, không dùng ORM ở chặng đầu.
Migration sẽ là SQL có số thứ tự, có bảng lịch sử và checksum khi triển khai schema nghiệp vụ.
MariaDB DDL có implicit commit: không tuyên bố rollback toàn bộ migration bằng transaction.
Chưa tạo schema auth hoặc migration rỗng khi chưa hoàn thiện thiết kế auth.

`GET /health` chỉ kiểm tra API sống, không kiểm tra database.
`GET /ready` kiểm tra `SELECT 1`, trả 503 khi cấu hình DB thiếu hoặc DB không sẵn sàng.
Các endpoint nghiệp vụ sau này dùng prefix `/v1`, kiểm tra auth/ownership ở server.
Driver và SQL chỉ được gọi từ repository/database adapter. Không log credential hoặc lỗi DB cho client.

## Chặng khởi tạo

- Mục tiêu: khung chạy độc lập với source cũ, FE gọi được API và adapter DB sẵn sàng.
- Người dùng chặng này: người phát triển; màn hình khởi động chưa phải giao diện học chính thức.
- Phạm vi: workspaces, config môi trường, health/readiness, token màu, lint/typecheck/build.
- Ngoài phạm vi: đăng nhập, học liệu, hồ sơ, chấm bài, deploy và migration nghiệp vụ.
- Phụ thuộc: npm, Node >=22.13; database cần MariaDB và tài khoản riêng có mật khẩu.
- Giả định: local web tại 8081, API tại 3636; thiết bị thật cần IP LAN và HOST phù hợp.
- UI khởi động dùng token hiện có, chưa đối chiếu Figma, không coi là UI đã nghiệm thu.

## Tiêu chí nghiệm thu chặng

1. Cài dependency thành công, typecheck và lint pass.
2. Build backend và export web thành công.
3. `/health` trả 200; route không tồn tại trả 404; `/ready` trả 503 khi chưa có DB.
4. Khi có DB thật, `/ready` trả 200; FE gọi API có bằng chứng runtime.
5. Responsive và thiết bị iOS/Android kiểm tra riêng trước khi nhận hoàn tất.

Chỉ tính tiêu chí có bằng chứng; scaffold không đồng nghĩa V1 hoàn tất.

## Xử lý lỗi và frontend — cập nhật

Redux Toolkit + RTK Query thay Zustand/TanStack Query, đã gắn Provider và health API.
React Hook Form + Zod/resolvers dùng cho form khi triển khai auth. NativeWind 4/Tailwind 3 cấu hình Babel, Metro và CSS; màu dùng chung với token JSON.
Backend có AppError và exception handler tại request boundary, thống nhất mã lỗi/thông báo/requestId.
Lỗi process-level không được coi là có thể phục hồi bằng cách nuốt uncaught exception; supervisor sẽ cần restart process ở giai đoạn deploy.
Expo Router ErrorBoundary xử lý lỗi render, không thay thế xử lý lỗi API/form hoặc lỗi event handler.
