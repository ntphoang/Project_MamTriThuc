# V1 — Danh mục, thống kê và minh họa (29/11/2026)

## Dữ liệu và thiết kế

- Supabase production đã có 3 kỹ năng Tiếng Việt active với 9 phiên bản bài published. Migration `20261129060000_friendly_reading_skill_copy.sql` đã áp dụng tại project production: chỉ đổi tên và mô tả của ba kỹ năng, không đổi schema, không xóa dữ liệu. Truy vấn đọc lại xác nhận tên mới: “Tìm chi tiết trong bài đọc”, “Hiểu nghĩa của từ”, “Tìm ý chính của đoạn”.
- Backend kiểm tra quyền truy cập hồ sơ qua RPC trước, sau đó lấy metadata kỹ năng active từ `learning.skills` bằng Bearer token; danh sách bài, chi tiết bài và tiến độ đều trả `skillName`/`skillDescription`. UI không in mã kỹ năng. Toán/Tiếng Anh chỉ có mô tả môn và trạng thái chưa có bài.
- Biểu đồ Thống kê biểu diễn số buổi hoàn thành theo kỹ năng, kèm số bằng chữ. Thanh tiến trình biểu diễn bốn giai đoạn học do backend trả; nhãn giải thích rõ đây không phải điểm số.
- Ba asset minh họa giao diện được tạo cho ba nhóm kỹ năng, dùng ở danh sách, Trang chủ và phần mở đầu bài. Chúng không được đưa vào `learning.media_assets` hoặc câu hỏi; hình minh họa cho từng câu hỏi vẫn cần kiểm duyệt nội dung riêng.

## Kiểm tra đã chạy

- `npm run typecheck`: pass.
- `npm run lint`: pass sau khi đổi sang import ảnh tĩnh.
- `npm run format:check`: pass sau khi định dạng các file sửa.
- `npm run test`: 2/2 pass, gồm kiểm tra backend trả tên/mô tả và từ chối parent khác.
- `npm run test:live`: pass với tài khoản test riêng; đăng nhập, 9 bài published có metadata, chi tiết khớp danh sách, gửi đáp án, hoàn thành, tiến độ có metadata và đăng xuất. Không in credential hoặc token.
- `npm run content:validate`: pass. `npm run build:frontend` (web export): pass. `npx expo export --platform android --output-dir ..\..\.runtime\android-export`: pass, tạo Android Hermes bundle; đây chưa phải kiểm tra trên thiết bị thật.

## Giới hạn

- Chưa xác nhận trực quan trên 360/393/430, tablet, desktop và thiết bị iOS/Android thật; build không thay thế việc này. Figma V1 chưa có frame duyệt cho ba màn hình.
- Ảnh minh họa là asset giao diện theo nhóm kỹ năng, chưa phải ảnh riêng cho từng câu hỏi. Media nội dung của bài học trong database hiện chưa có ảnh published.
