# Sau V1 — ý tưởng và cách triển khai

V1 chỉ gồm Auth phụ huynh, một hồ sơ học tối thiểu cho tài khoản, chọn môn → kỹ năng → bài đã phát hành, làm bài, lưu tiến độ, thống kê và đăng xuất. Mọi mục dưới đây **chưa bật trong ứng dụng V1**. Không dùng dữ liệu giả để thay chức năng thiếu.

## Nhiều trẻ và thiết bị riêng

Khi có nhu cầu được xác nhận, thiết kế lại việc tạo/chọn/sửa/xóa nhiều hồ sơ, avatar upload, liên kết thiết bị bằng mã/QR và Parent Gate. Trước khi bật cần kiểm kê dữ liệu nhiều hồ sơ đang có, chốt ownership/RLS, retention/xóa và kiểm thử hai thiết bị thật. Migration lịch sử trong `database/migrations/` được giữ để hiểu schema hiện tại; việc gỡ route V1 không xóa bảng production.

## Nội dung và quản trị

Tiếp tục biên tập nội dung Tiếng Việt theo ma trận kỹ năng và duyệt trước khi publish. Toán/Tiếng Anh chỉ bật khi có nội dung published. Nếu cần giao diện quản trị, xây lại theo luồng review/publish có role và audit rõ; không cấp quyền admin từ client. Mã kỹ năng trong danh sách V1 cần được thay bằng tên kỹ năng từ API có nguồn nội dung đã duyệt.

## Báo cáo và bảo vệ trẻ

Sau khi có dữ liệu thực và quyết định sản phẩm: báo cáo theo tuần, giới hạn thời lượng thực thi, nghỉ giải lao, consent/export/xóa dữ liệu. Không xếp hạng trẻ hoặc dùng cơ chế gây áp lực.

## Phát hành

Trước App Store/Google Play: API HTTPS ổn định, E2E bằng tài khoản test riêng, kiểm thử iOS/Android và accessibility, privacy policy, store metadata và ảnh chụp thực. Môi trường local chưa phải staging độc lập; không dùng credentials hoặc dữ liệu production.

