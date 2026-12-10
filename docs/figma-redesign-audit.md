# Đối chiếu giao diện V1 và Figma

Ngày đối chiếu: 01/12/2026. Nguồn sản phẩm: `docs/product-requirements.md`. Nguồn thiết kế: [Figma Mobile P0](https://www.figma.com/design/AILtutS0GFqe5DRAno8PBI).

## Kết luận

Figma hiện có bộ frame V1 mới cùng các frame P0 cũ. V1 dùng một tài khoản phụ huynh cho một trẻ, vào `/learn/home` sau đăng nhập; không yêu cầu chọn hồ sơ, Parent Gate hoặc liên kết thiết bị. Chỉ bộ frame V1 mới là tham chiếu cho UI hiện hành; P0 cũ là lịch sử.

| Route hiện hành                   | Nhu cầu V1                                                | Tình trạng Figma                        | Việc thiết kế                                                   |
| --------------------------------- | --------------------------------------------------------- | --------------------------------------- | --------------------------------------------------------------- |
| `/auth/*`                         | Đăng ký, xác minh, đăng nhập, khôi phục, hết phiên        | Đã có Auth P0                           | Rà soát và điều chỉnh điểm đến sau login thành `/learn/home`    |
| `/learn/home`                     | CTA học tiếp/bài published đầu tiên, tóm tắt dữ liệu thật | Child Home cũ theo journey              | Tạo frame V1 mới với loading, empty, error                      |
| `/learn`                          | Duyệt môn → kỹ năng → bài published                       | Child Journey/Library cũ                | Tạo frame danh mục V1, môn chưa có bài giữ empty state          |
| `/learn/lesson/[lessonVersionId]` | Player, câu hỏi, feedback, hoàn thành                     | Có lesson P0 nhưng nội dung minh họa cũ | Tạo frame theo dữ liệu bài đã phát hành; không dùng dữ liệu giả |
| `/learn/stats`                    | Tiến độ theo kỹ năng từ API                               | Parent Report cũ                        | Tạo frame thống kê V1 có trạng thái chưa học/loading/error      |
| `/learn/settings`                 | Đăng xuất                                                 | Parent Settings cũ                      | Tạo màn Cài đặt V1 tối giản                                     |

## Quy tắc thiết kế mới

- 4 tab: Trang chủ, Bài học, Thống kê, Cài đặt. Mobile bottom navigation, desktop sidebar.
- Một CTA chính trên mỗi màn hình; ngôn ngữ gần gũi với trẻ, thông tin ngắn gọn cho phụ huynh.
- Token, Inter, Phosphor, nút/input pill và touch target tối thiểu 44px theo `design-system.md`.
- Dùng dữ liệu thật làm nguồn nội dung; môn chưa có bài hiển thị trạng thái trống rõ ràng.
- Không đưa Parent Gate, chọn hồ sơ, liên kết thiết bị, đa hồ sơ vào luồng học V1.
- Frame V1 mới cần được đối chiếu ở 360/393/430px, tablet và desktop; không gắn nhãn approved trước khi review.

## Bản thiết kế V1 ngày 01/12/2026

- [V1 mobile redesign — 36 frame](https://www.figma.com/design/AILtutS0GFqe5DRAno8PBI?node-id=100-11): Auth, Trang chủ, danh mục môn/kỹ năng/bài học, player, gợi ý phụ huynh, phản hồi, thống kê, cài đặt, media và trạng thái hệ thống. Frame 29–30 là biến thể Trang chủ 360/430 px; frame chính 393 px.
- [Responsive và handoff](https://www.figma.com/design/AILtutS0GFqe5DRAno8PBI?node-id=103-2): tham chiếu tablet 768 px, desktop 1440 px, quy tắc nội dung và dữ liệu.
- [V1 components và accessibility](https://www.figma.com/design/AILtutS0GFqe5DRAno8PBI?node-id=104-2): button, input, card và các quy tắc trạng thái.
- Prototype đã nối 33 hành động chính và ít nhất 104 liên kết bottom navigation. Các biến thể 29–30 chỉ dùng để kiểm tra responsive.
- Icon điều hướng và input dùng asset Phosphor đã có trong file; Google dùng brand icon sẵn có. Không có dữ liệu học thật trong mockup: các nhãn như “Tên bài học” là vị trí dữ liệu cần thay bằng API.
- Màn mở đầu, câu hỏi và gợi ý phụ huynh có vùng hình 16:9 dùng asset minh họa hiện có trong repo. Có thêm frame video xem trước, lỗi tải ảnh/video, lỗi lưu câu trả lời và bài không còn khả dụng. Media thực tế chỉ hiển thị khi đã được duyệt và phát hành; câu hỏi không dùng hình trang trí làm gợi ý đáp án.
- Contract V1 hiện chỉ có `illustrationUrl` và `activities[].imageUrl`; chưa có URL video hoặc media riêng cho từng câu hỏi. Frame video là thiết kế tham chiếu cho bước mở rộng, **không phải xác nhận backend/player video đã hoạt động**. Hình câu hỏi trong thiết kế đại diện cho ảnh của activity; cần duyệt cách gắn ảnh với câu hỏi trước khi code.

### Trạng thái review

1. Ghi nhận PO duyệt nội dung và luồng V1; vẫn cần kiểm tra tương phản, focus, screen reader và text scale trên runtime.
2. Asset Auth và crop cần được PO xác nhận trước khi gọi là final.
3. Đối chiếu từng màn hình code với frame V1; chưa tuyên bố pixel-perfect hoặc hoàn tất UI cho tới khi có QA evidence.
