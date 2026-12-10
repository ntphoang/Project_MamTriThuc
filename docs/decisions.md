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
