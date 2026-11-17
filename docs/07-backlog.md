# Mầm Tri Thức — Backlog

## Trạng thái cập nhật — 17/11/2026

Chặng 1 — Auth phụ huynh đã hoàn tất phần implementation local và đang ở bước review/closeout. Chưa bắt đầu Chặng 2 — Hồ sơ trẻ.

## Ưu tiên đóng Chặng 1

- Lưu evidence responsive/accessibility cho Auth ở 360, 393, 430px và tablet/desktop.
- Xác minh và ghi nhận Supabase Site URL, redirect allow-list, Email Templates/SMTP và Google OAuth configuration; không ghi secret.
- Chạy kiểm tra luồng register/verify, login, Google, forgot/reset password, session restore, protected redirect, session expired và logout trên môi trường cấu hình.
- Kiểm tra backend `/health`, `/v1/auth/me` không token, token sai và token hợp lệ; ghi kết quả mà không lưu token.
- Đánh giá cảnh báo RLS trên các bảng Supabase hiện hữu trước khi mở feature hồ sơ trẻ.

## Chặng 2 — Hồ sơ trẻ và khởi tạo học tập

- Chốt dữ liệu tối thiểu, parent ownership, consent, retention và delete behavior.
- Chốt schema, migration, seed/policy versioned trước khi code feature.
- Tạo flow tạo/chọn/sửa hồ sơ trẻ, mục tiêu học và trạng thái loading/empty/error.
- Viết acceptance criteria và kiểm tra cross-parent access trước khi mở API.

## Chưa đưa vào phạm vi hiện tại

- Lesson player, progress, recommendation, parent report và admin content workflow.
- Database schema domain mới nếu chưa có quyết định dữ liệu và RLS.
- Nâng dependency hoặc chạy `npm audit fix --force`.
