# V1 — Trang chủ và kiểm thử luồng học, 29/11/2026

## Phạm vi và kết quả

- Trang chủ dùng route riêng `/learn/home`; tab Bài học `/learn` chỉ giữ luồng chọn môn → kỹ năng → bài.
- Trang chủ lấy bài published, tiến độ và hồ sơ hiện tại qua service/hook. Phiên học lưu trên máy chỉ được dùng khi trùng hồ sơ và bài còn trong danh sách published. Người mới có thể mở bài published đầu tiên; người đã có tiến độ nhưng không có phiên lưu được dẫn vào danh sách bài.
- Tổng số buổi hoàn thành và số kỹ năng đã học tính từ API progress; không có nội dung giả. Loading, lỗi/thử lại và chưa có bài có trạng thái riêng.
- Luồng thật với tài khoản test riêng: đăng nhập email, Bearer `/v1/auth/me`, dùng hồ sơ active, tải 9 bài published, mở chi tiết, bắt đầu/khôi phục session, gửi 3 đáp án đúng, gửi trùng attempt không ghi đôi, hoàn thành, đọc tiến độ đã lưu, đăng xuất: **pass**. Credential ở `.runtime/test-account.json` bị Git bỏ qua; không đưa vào tài liệu/log.
- Backend test giả lập provider: tạo hồ sơ tối thiểu, list/detail, session/attempt/complete/progress, parent khác bị từ chối: **pass** (2/2 test cùng test route).
- API thật: Bearer không hợp lệ trên `/v1/auth/me`, `/v1/children`, `/v1/children/:id/lessons`, `/v1/children/:id/progress`, `/v1/learning-sessions` đều trả **401**. Kiểm tra read-only cho thấy RLS đang bật ở các bảng `learning.parent_profiles`, `learning.child_profiles`, `learning.learning_sessions`, `learning.attempts`.

## Gate chạy tại workspace

`npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run test`, `npm run build:frontend`, `npm run build:backend`, `npm run content:validate`: **pass**. Frontend web export tạo bundle riêng cho route home.

## Giới hạn bằng chứng

- Chưa có kiểm tra thao tác trực tiếp trên trình duyệt sau đăng nhập, ảnh responsive của Trang chủ, hoặc iOS/Android thật. Build và API test không xác nhận pixel fidelity; V1 chưa có frame Figma riêng.
- Đăng ký/xác minh email, recovery và Google OAuth chưa được kiểm thử end-to-end trong đợt này vì cần hộp thư/trình duyệt tương ứng. Không đánh dấu toàn bộ V1 hoàn tất.
- Lưu ý tại thời điểm QA: quy tắc một trẻ là luồng V1, chưa có constraint ngăn tạo đồng thời trên hai thiết bị. Tên kỹ năng thân thiện đã được bổ sung sau đó. Preview hiện kết nối production; chưa có staging độc lập.
