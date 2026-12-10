# V1 navigation và danh mục học — 29/11/2026

- Quyết định PO: sau login/session restore mở `/learn/home`, chọn môn → kỹ năng → bài học. Bốn tab: Trang chủ (`/learn/home`), Bài học (`/learn`), Thống kê (`/learn/stats`), Cài đặt (`/learn/settings`).
- Header tái sử dụng logo `brand-mark.png`, typography và token hiện có. Mobile dùng bottom navigation, desktop dùng sidebar từ app shell.
- Môn/kỹ năng/bài lấy từ danh sách bài đã phát hành của backend. Toán và Tiếng Anh chưa có bài thì không cho chọn; không seed dữ liệu giả. Lúc ghi nhận, API chỉ trả `skillCode`; việc bổ sung tên và mô tả kỹ năng được nghiệm thu sau trong `catalog-stats-illustrations-2026-11-29.md`.
- Thống kê lấy dữ liệu tiến độ thực; trạng thái chưa có dữ liệu hiển thị rõ. Cài đặt V1 có đăng xuất.
- Tại thời điểm QA chưa có Figma frame V1 cho navigation/cascade mới. Bộ frame V1 được bổ sung ngày 01/12 và audit tại `docs/figma-redesign-audit.md`; đối chiếu implementation và kiểm tra trực quan trên thiết bị thật vẫn còn mở.
- Kiểm tra source 29/11: `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run test` (2/2), `npm run build:frontend` đều pass; backend build là bước đầu của `npm run test` và pass.
