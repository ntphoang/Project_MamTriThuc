# Mầm Tri Thức — Implementation Plan

## Mục đích

Nguồn trạng thái và kế hoạch chính cho mọi phiên làm việc. Trước khi code, đọc `AGENTS.md` và các tài liệu liên quan trong `docs/`.

## Baseline đã hoàn thành

- Product/architecture baseline và project foundation.
- MVP-01 design system, app shell và implementation.
- MVP-02 Mobile P0 design freeze và handoff tại `08-design-handoff.md`.
- Auth phụ huynh đã có implementation cho register, email verification, login, Google OAuth, session restore, protected route, forgot/reset password, logout, session-expired và backend Bearer guard; các kiểm tra typecheck/lint/format/frontend build/backend build pass.
- Google Sign-In đã có adapter client và button; trạng thái hoạt động phụ thuộc provider, OAuth client và redirect allow-list trên Supabase. Không coi việc có code là đã xác minh cấu hình production.
- Dependency audit còn cảnh báo transitive toolchain; không chặn roadmap MVP trừ khi gây lỗi tương thích hoặc bảo mật trực tiếp.

## Nguyên tắc triển khai

- Roadmap có đúng một chặng `Next`.
- Mỗi chặng tạo một kết quả có thể kiểm chứng, với acceptance criteria rõ.
- Có thể chia task nội bộ trong chặng, không biến mỗi task thành milestone chờ phê duyệt riêng.
- Trước code, ghi mục tiêu, phạm vi, giả định, credential/phụ thuộc và acceptance criteria.
- Sau chặng, cập nhật trạng thái, kiểm tra và rủi ro tại file này.
- Không đưa secret vào source/chat; không dùng dữ liệu giả như production.
- Chỉ thêm dependency khi có lý do và cập nhật `05-decisions.md`.

## Roadmap rút gọn

### Chặng 1 — Auth phụ huynh (Review/closeout)

Kết quả: phụ huynh có thể đăng ký, xác minh email, đăng nhập, khôi phục mật khẩu, duy trì session và đăng xuất an toàn.

Phạm vi:

- Supabase Auth adapter và một auth state cấp ứng dụng.
- Email/password, email confirmation và password recovery.
- Auth guard, redirect và session-expired state.
- Backend Bearer verification fail-closed trước khi có API nghiệp vụ.
- Google Sign-In chỉ enable khi toàn bộ cấu hình OAuth được xác minh.
- UI khớp handoff mobile 360/393/430px, accessibility và error/loading/success states.

Acceptance criteria:

- Login/register/verify/recovery/logout hoạt động theo cấu hình Supabase.
- Session restore và route protection hoạt động trên web/native.
- Backend từ chối thiếu hoặc token không hợp lệ bằng `401`; `/health` vẫn public.
- Không demo/admin fallback; không log/lưu thủ công credential hoặc token.
- Google button disabled có giải thích đến khi cấu hình được xác minh.
- Typecheck, lint, format, frontend/backend build và auth/security checks pass; evidence được ghi trong `docs/`.

### Chặng 2 — Hồ sơ trẻ và khởi tạo học tập

Kết quả: phụ huynh tạo/chọn/sửa hồ sơ trẻ; hệ thống khởi tạo hành trình học Tiếng Việt phù hợp.

Phạm vi: dữ liệu tối thiểu, validation, ownership, chọn mục tiêu/trình độ, avatar/mascot và chọn hồ sơ đang học. Chốt schema, RLS và delete behavior trước migration.

Acceptance criteria: parent chỉ truy cập hồ sơ của mình; không thu thập PII không cần thiết; flow dùng được trên mobile và có trạng thái lỗi/loading/empty.

### Chặng 3 — Vertical slice học Tiếng Việt

Kết quả: một trẻ đi hết luồng từ đề xuất bài đến hoàn thành bài và lưu tiến độ.

Phạm vi: content đã duyệt, published lesson, player, session, attempt idempotent, feedback, progress và recommendation rule tối thiểu có lý do.

Acceptance criteria: published content mới hiển thị; retry không nhân đôi attempt; feedback phù hợp trẻ; progress lưu server và được kiểm tra quyền sở hữu.

### Chặng 4 — Đồng hành phụ huynh và an toàn dữ liệu

Kết quả: phụ huynh xem tóm tắt tiến độ và quản lý thời lượng; có luồng privacy/delete và audit cần thiết.

Phạm vi: parent summary, kỹ năng đang luyện, hoạt động gần đây, giới hạn phiên/ngày, nhắc nghỉ, consent/retention/delete, admin content review/publish và audit.

Acceptance criteria: thông tin dễ hiểu, không xếp hạng; cài đặt thời lượng được thực thi; quyền, xóa và audit có kiểm chứng.

### Chặng 5 — QA, pilot và quyết định beta

Kết quả: bản staging đủ an toàn để thử với một số gia đình và có bằng chứng ra quyết định.

Phạm vi: security/ownership review, responsive và thiết bị, accessibility, lỗi vận hành, backup/rollback tối thiểu, thử nghiệm có phụ huynh đồng thuận, tổng hợp phản hồi.

Acceptance criteria: luồng chính ổn định; không còn blocker bảo mật; có test/build/device evidence; có quyết định go/no-go và danh sách ưu tiên tiếp theo.

## Trạng thái

| Chặng                                     | Trạng thái | Ghi chú                                                                                                          |
| ----------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------- |
| Foundation + design system                | Done       | Project skeleton, MVP-01 và design freeze hoàn tất                                                               |
| 1. Auth phụ huynh                         | Review     | Code và build đã pass; còn thiếu evidence responsive/accessibility và xác nhận cấu hình Supabase để đóng release |
| 2. Hồ sơ trẻ                              | Planned    | Chỉ bắt đầu sau khi Auth đạt acceptance criteria                                                                 |
| 3. Vertical slice học Tiếng Việt          | Planned    | Nội dung nhỏ, có người duyệt                                                                                     |
| 4. Đồng hành phụ huynh và an toàn dữ liệu | Planned    | Báo cáo, thời lượng, privacy và admin workflow                                                                   |
| 5. QA, pilot và beta                      | Planned    | Staging, thiết bị, thử nghiệm gia đình và go/no-go                                                               |

## Việc còn lại của Auth

Audit hiện trạng và danh sách kiểm tra: `09-auth-audit.md`. Chưa đánh dấu Done cho tới khi có evidence xác minh email/recovery, session/redirect trên môi trường cấu hình, Google provider readiness và responsive/accessibility QA.

## Sau khi Auth hoàn tất

Chặng tiếp theo là chốt mô hình nghiệp vụ, dữ liệu tối thiểu, mục tiêu/trình độ khởi tạo, avatar, quyền parent ownership, consent và xóa dữ liệu. Chưa tạo migration hoặc mở truy cập bảng `learning.parent_profiles` cho tới khi schema, RLS và delete behavior được duyệt. Tham chiếu `01-product.md`, `02-architecture.md` và cảnh báo trong `09-auth-audit.md`.

## Đồng bộ giao diện

Trong Chặng 1, mọi màn hình Auth dùng chung token, typography, spacing, component và trạng thái theo `03-design-system.md` và `08-design-handoff.md`. Mobile 360/393/430px là phạm vi Figma freeze; implementation hiện có thêm responsive two-card cho tablet/desktop theo quyết định ngày 17/11/2026.

## Quy tắc cập nhật

- Chỉ một chặng mang trạng thái `Next`.
- Không đánh dấu `Done` nếu thiếu acceptance evidence.
- Thay đổi sản phẩm, quyền, dữ liệu hoặc stack phải cập nhật `01-product.md`, `02-architecture.md` hoặc `05-decisions.md` trước/sát thời điểm triển khai.
