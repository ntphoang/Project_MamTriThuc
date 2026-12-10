# Cấu hình email xác thực đăng ký

## Chuẩn bị Gmail gửi thử thật

1. Bật Xác minh 2 bước cho tài khoản Gmail gửi mail.
2. Tạo App Password tại https://myaccount.google.com/apppasswords. Google chỉ hiện mã một lần; dán trực tiếp vào `apps/backend/.env`, không đưa vào Git hoặc chat.
3. Thêm các biến sau vào `apps/backend/.env` (thay phần trong ngoặc nhọn):

```dotenv
NODE_ENV=development
SIGNUP_ENABLED=true
WEB_ORIGIN=http://localhost:8081
SMTP_HOST=smtp.gmail.com
SMTP_PORT=465
SMTP_USER=<dia-chi-gmail-gui>
SMTP_PASSWORD=<app-password-16-ky-tu>
SMTP_FROM=<cung-dia-chi-gmail-gui>
```

`SMTP_PASSWORD` là App Password, không phải mật khẩu đăng nhập Google. Nếu `.env` đã có `NODE_ENV`, `SIGNUP_ENABLED` hoặc `WEB_ORIGIN`, sửa dòng hiện có, không thêm dòng trùng. Tài khoản Google Workspace có thể bị quản trị viên chặn App Password.

Nếu kiểm tra SMTP báo `EAUTH 535`, tạo App Password mới trên đúng tài khoản ghi ở `SMTP_USER`, thay giá trị `SMTP_PASSWORD` và khởi động lại backend. Kiểm tra tài khoản Google Workspace có cho phép App Password hay không.

## Cập nhật MariaDB

Thêm hai dòng sau vào `apps/backend/.env` (Git bỏ qua). Có thể dùng tài khoản quản trị đang dùng trong HeidiSQL; không thay `DB_USER`/`DB_PASSWORD` của ứng dụng.

```dotenv
DB_MIGRATION_USER=<tai-khoan-quan-tri-mariadb>
DB_MIGRATION_PASSWORD=<mat-khau-quan-tri-mariadb>
```

Nếu tài khoản HeidiSQL dùng Windows/GSSAPI, Node MariaDB client không đăng nhập được (`auth_gssapi_client`). Khi đó chạy SQL sau trong HeidiSQL để tạo tài khoản migration dùng mật khẩu. Tự thay chuỗi `CHON_MAT_KHAU_MOI` bằng mật khẩu mạnh; không gửi mật khẩu này qua chat:

```sql
CREATE USER 'mtt_migrator'@'127.0.0.1' IDENTIFIED BY 'CHON_MAT_KHAU_MOI';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES
  ON mam_tri_thuc.* TO 'mtt_migrator'@'127.0.0.1';
```

Sau đó đặt `DB_MIGRATION_USER=mtt_migrator` và `DB_MIGRATION_PASSWORD` bằng mật khẩu vừa chọn trong `.env`.

Chạy tại thư mục gốc:

```powershell
node --env-file=apps/backend/.env database/apply-email-verification-migration.mjs
```

Script chỉ áp dụng [migration 002](../database/migrations/002-email-verification.sql), kiểm tra cột trước khi thêm và có thể chạy lại. Tài khoản DB ứng dụng hiện không có quyền `ALTER`/`CREATE`. Migration giữ tài khoản pilot cũ ở trạng thái không bắt buộc xác thực; đăng ký mới phải xác thực. Sau migration, cậu có thể xóa hai dòng `DB_MIGRATION_*` khỏi `.env` nếu không muốn giữ quyền quản trị trên máy.

## Khởi chạy và kiểm tra

Mở hai terminal tại thư mục gốc:

```powershell
npm.cmd run dev:backend
npm.cmd run dev:frontend
```

Mở http://localhost:8081/register, dùng một địa chỉ email thật chưa có tài khoản, kiểm tra Inbox/Spam, mở liên kết trong 30 phút rồi đăng nhập. Trước khi mở liên kết, đăng nhập phải bị chặn và đăng ký không tạo phiên. Nút gửi lại được giới hạn theo IP/email. Nếu SMTP thiếu cấu hình hoặc gửi thất bại, API trả 503 và không cấp quyền; tài khoản vừa tạo có thể dùng nút gửi lại sau khi SMTP hoạt động. Email của Google có thể bị từ chối nếu App Password không khả dụng hoặc địa chỉ `SMTP_FROM` không khớp tài khoản gửi.
