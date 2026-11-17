# Mẫu email Supabase — Mầm Tri Thức

Các file HTML trong thư mục này dùng cho **Authentication → Email Templates** của Supabase:

- `confirmation.html`: xác thực email sau khi đăng ký.
- `recovery.html`: đặt lại mật khẩu.
- `identity-linked.html`: thông báo đã liên kết phương thức đăng nhập, gồm Google.

Trong Supabase Dashboard, chọn đúng template rồi copy phần HTML tương ứng vào nội dung template. Các biến `{{ .ConfirmationURL }}`, `{{ .Email }}` và `{{ .Provider }}` là biến template của Supabase, không thay thế bằng giá trị thật.
