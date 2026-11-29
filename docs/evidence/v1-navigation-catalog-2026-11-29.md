# V1 navigation và danh mục học — 29/11/2026

- Quyết định PO: sau login/session restore mở `/learn/home`, chọn môn → kỹ năng → bài học. Bốn tab: Trang chủ (`/learn/home`), Bài học (`/learn`), Thống kê (`/learn/stats`), Cài đặt (`/learn/settings`).
- Header tái sử dụng logo `brand-mark.png`, typography và token hiện có. Mobile dùng bottom navigation, desktop dùng sidebar từ app shell.
- Môn/kỹ năng/bài lấy từ danh sách bài đã phát hành của backend. Toán và Tiếng Anh chưa có bài thì không cho chọn; không seed dữ liệu giả. API danh sách hiện chỉ trả `skillCode`, vì vậy nhãn kỹ năng tạm dùng mã kỹ năng thay vì tên biên tập.
- Thống kê lấy dữ liệu tiến độ thực; trạng thái chưa có dữ liệu hiển thị rõ. Cài đặt V1 có đăng xuất.
- Chưa có Figma frame V1 cho navigation/cascade mới; chỉ xác nhận tuân thủ token/component đã duyệt, chưa tuyên bố pixel fidelity. E2E authenticated và kiểm tra trực quan trên thiết bị thật còn mở.
- Kiểm tra source 29/11: `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run test` (2/2), `npm run build:frontend` đều pass; backend build là bước đầu của `npm run test` và pass.
