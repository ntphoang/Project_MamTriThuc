# Kiểm tra khung V1 — 10/12/2026

## Đã chạy

- TypeScript backend: `node node_modules/typescript/bin/tsc -p apps/backend/tsconfig.json --noEmit` — pass.
- Build backend: `node node_modules/typescript/bin/tsc -p apps/backend/tsconfig.json` — pass.
- HTTP integration: `node --test apps/backend/tests/*.test.mjs` — 1 test pass, kiểm tra health 200, readiness 503 khi thiếu mật khẩu DB, route lạ 404, CORS cho phép đúng origin và không cho origin lạ.
- ESLint: đã phát hiện thiếu khai báo global cho test MJS; đã bổ sung config, kết quả cuối ghi bên dưới.
- Prettier: đã chuẩn hóa source và tài liệu; kiểm tra cuối ghi bên dưới.
- TCP local 127.0.0.1:3306 có phản hồi; chưa xác minh đăng nhập/query MariaDB.

## Giới hạn

- Cài npm workspace dừng với EPERM tạo symlink. Cài frontend riêng cũng dừng với EPERM tạo thư mục dependency Expo. Đây là lỗi quyền filesystem, chưa có bằng chứng frontend typecheck/export hoặc chạy trình duyệt.
- Các công cụ backend được cài riêng không tạo bin link để kiểm tra bằng Node trực tiếp; không thay đổi cấu trúc npm workspace đã chọn.
- Chưa có DB credential: chưa thử `/ready` 200. Không dùng root hoặc đoán mật khẩu.
- Chưa kiểm tra Figma, responsive, Android/iOS hoặc deploy.
- Chưa làm auth, dữ liệu nghiệp vụ và migration. Không tính chặng hoặc V1 đã hoàn tất.

## Tiếp tục trên máy người phát triển

Chạy `npm install` tại root để hoàn thiện dependency/bin links, sau đó `npm run typecheck`, `npm run lint`, `npm run test`, `npm run build:frontend`.
Copy các `.env.example` theo README, cấu hình tài khoản MariaDB ứng dụng rồi kiểm tra `/ready` trước module auth.

## Kết quả cuối

- ESLint toàn bộ source: pass.
- TypeScript/build backend và HTTP integration test: pass.
- Lockfile root: tạo thành công bằng npm install --package-lock-only.
- git add bị từ chối tạo .git/index.lock; chưa commit/push source mới.
- Chặng đạt 1/5 tiêu chí trọn vẹn trong architecture.md (tiêu chí HTTP số 3), tương ứng 20%; các tiêu chí còn lại chưa tính dù có kiểm tra một phần pass.

## Bổ sung xử lý lỗi và công cụ frontend

- TypeScript/build backend: pass sau khi thêm AppError và withExceptionHandler.
- HTTP test: 2 pass; test bổ sung xác nhận lỗi dự kiến 409, lỗi không dự kiến 500, requestId khớp header, response không có thông tin lỗi gốc/stack.
- Redux Toolkit/RTK Query Provider và API health, NativeWind/Tailwind/Babel/Metro, Expo Router ErrorBoundary đã cấu hình; frontend chưa typecheck/build do giới hạn cài đặt đã nêu.
- React Hook Form, Zod và resolvers đã khai báo dependency; form sẽ triển khai cùng auth.
- Lockfile cập nhật bằng npm.cmd install --package-lock-only.
- PowerShell người dùng chặn npm.ps1: dùng npm.cmd/npx.cmd mà không thay đổi Execution Policy.

## Xác minh sau khi người dùng cài dependency thành công

- npm run typecheck: pass cả frontend và backend.
- npm run test: 2 test pass, backend build pass.
- npm run lint: pass.
- expo export --platform web: xuất dist thành công, 3 route, có CSS NativeWind.
- Chưa kiểm tra trình duyệt/thiết bị hoặc query DB thật.
- npm audit lần kiểm tra này báo 59 mục (44 moderate, 15 high), khác log cài đặt trước đó của người dùng. Cần đánh giá dependency và bản vá tương thích trước phát hành; chưa chạy audit fix --force.
- Đạt trọn 3/5 tiêu chí khởi tạo trong architecture.md (60%); còn DB/FE runtime và responsive/native.

## Kiểm tra auth JWT với MariaDB

Hai bảng parents/auth_sessions đã xác minh. Typecheck và lint pass, hai test HTTP pass. Test DB bật RUN_DB_TESTS=1 đã pass login sai/đúng, me, JWT bị sửa, refresh rotation/replay và logout. Tài khoản test tự sinh và đã xóa bằng finally. Google OAuth, email verification/recovery và native refresh chưa thực hiện. Chưa kiểm tra thao tác form trong browser hoặc responsive.

Build web auth thành công (3 route, CSS NativeWind). Source mới chưa commit/push vì .git/index.lock bị từ chối quyền ghi. Auth API được kiểm tra riêng với DB thật; chưa kiểm tra thao tác trình duyệt. Giới hạn pilot gồm refresh cùng session nhiều tab có thể kích hoạt phát hiện reuse, rate limit hiện giữ trong memory.
