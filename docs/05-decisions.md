# Quyết định hiện hành

- **29/11/2026 — V1 một trẻ:** một tài khoản phụ huynh dùng cho một trẻ. Sau login vào Trang chủ để học nhanh; tab Bài học cho phép chọn môn → kỹ năng → bài. Bốn mục: Trang chủ, Bài học, Thống kê, Cài đặt. Tài khoản chưa có hồ sơ được tạo hồ sơ học tối thiểu `Người học`. Dữ liệu nhiều hồ sơ cũ giữ nguyên; chưa ép constraint một trẻ trong database để tránh mất dữ liệu.
- **29/11/2026 — Code V1 gọn:** gỡ route/API local cho nhiều trẻ, liên kết thiết bị, Parent Gate và admin console; giữ migration đã áp dụng và nguồn bài đã phát hành. Không DROP bảng/dữ liệu Supabase. Ý tưởng triển khai sau được gom tại `FUTURE.md`.
- **Thiết kế:** dùng token tại `03-design-system.md`, Phosphor cho icon chức năng, logo gốc trong heading. Figma Mobile P0 trước V1 vẫn là tài liệu hình ảnh; luồng V1 mới chưa có frame duyệt riêng nên chưa xác nhận pixel fidelity.
- **Bảo mật:** Supabase Auth, backend Bearer guard fail-closed, RLS/ownership của schema hiện có, không log token/password hoặc đưa service-role key vào client.
- **Nội dung:** chỉ bài đã publish mới hiển thị. Hiện có bài Tiếng Việt; Toán và Tiếng Anh chưa bật khi chưa có nội dung. `content/vi` giữ làm provenance; API admin import/publish hoãn sau V1.
- **29/11/2026 — Vai trò Trang chủ:** Trang chủ là lối vào học nhanh và tóm tắt tiến độ từ dữ liệu thật; Bài học giữ luồng duyệt môn → kỹ năng → bài. Ưu tiên phiên học đang lưu nếu còn thuộc hồ sơ và bài đã phát hành; nếu chưa học lần nào, mở bài published đầu tiên. Chưa có frame Figma V1 cho trang này, nên dùng token hiện hành và chưa nhận là pixel-perfect.
- **29/11/2026 — Metadata, thống kê và hình ảnh V1:** Backend đọc tên/mô tả kỹ năng active từ database và gắn vào danh sách bài/tiến độ sau khi kiểm tra quyền qua RPC. UI dùng biểu đồ số buổi và thanh giai đoạn có nhãn chữ, không quy đổi giai đoạn thành đánh giá năng lực. Minh họa bài học là asset giao diện mang tính trang trí; media theo từng câu hỏi vẫn cần quy trình duyệt trước khi phát hành. Mô tả môn là copy UI cho đến khi metadata môn được duyệt.

Trạng thái và acceptance criteria xem `PROJECT.md`; tính năng hoãn xem `FUTURE.md`.
