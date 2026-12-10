# MariaDB

Backend truy cập MariaDB bằng tài khoản ứng dụng riêng; không dùng root.
Không mở cổng DB ra internet. Local tạo database `mam_tri_thuc` với charset `utf8mb4`.
Tạo tài khoản và cấp quyền theo môi trường bằng công cụ quản trị; không lưu mật khẩu vào Git.

Chặng hiện tại chỉ dùng `SELECT 1` cho readiness; chưa có schema nghiệp vụ.
Migration SQL đánh số và seed nội dung đã duyệt sẽ được thêm cùng module sử dụng.
