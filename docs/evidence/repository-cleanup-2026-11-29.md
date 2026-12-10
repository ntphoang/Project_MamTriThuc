# Dọn repository theo V1 — 29/11/2026

## Giữ lại

- Auth phụ huynh, Trang chủ/chọn môn-kỹ năng-bài, player, thống kê, cài đặt/đăng xuất.
- Backend `/health`, `/v1/auth/me`, `/v1/children` (GET/POST), API bài published/phiên học/tiến độ, Bearer guard.
- `database/migrations/` vì đã có schema thực tế cần lịch sử dựng lại; không chạy DROP hay sửa dữ liệu production.
- `content/vi/` là nguồn nội dung đã biên tập và `tools/validate-content.mjs` để kiểm tra nội dung.
- Mẫu email Auth, token UI, logo và ảnh Auth đang dùng.

## Gỡ/thu gọn

- Route và source client nhiều hồ sơ, thiết bị, Parent Gate, admin console; API local tương ứng và dependency camera/QR/image picker không còn dùng.
- Tài liệu cũ được gom thành `product-requirements.md` (hiện trạng), `future-ideas.md` (ý tưởng sau V1), `decisions.md` (quyết định) và design/coding standards rút gọn.
- Test cũ cho admin import được thay bằng test API V1; script import admin và deploy preview cũ được bỏ.

## Giới hạn

- Đã chạy `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run test` (1/1), `npm run build:frontend`, `npm run content:validate`: pass. Local mới tại `http://localhost:8081/learn/home`; backend `http://127.0.0.1:3000/health` trả `{"status":"ok"}`.

- Bản ghi cleanup ban đầu nêu bốn ảnh PNG cũ cần xóa. Rà soát hiện tại thấy ảnh QA child-link và protected-redirect vẫn được Git theo dõi/chưa theo dõi trong workspace; giữ làm bằng chứng lịch sử cho tới khi thay bằng quyết định dọn riêng. Không xóa ảnh khi chưa xác minh trạng thái Git và giá trị bằng chứng.
- Chưa kiểm thử E2E authenticated và thiết bị thật. Bản production-connected Supabase vẫn giữ schema nhiều trẻ/thiết bị; việc gỡ code không thay đổi DB.
