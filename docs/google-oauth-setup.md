# Cấu hình Google OAuth

Đăng nhập Google dùng ID token; Google chỉ xác minh danh tính, backend mới tạo phiên ứng dụng. Client ID là định danh công khai, không phải client secret. Không đặt client secret trong frontend.

## Tạo OAuth Client ID

1. Trong Google Cloud Console, chọn project ứng dụng, cấu hình OAuth consent screen và thêm email kiểm thử nếu ứng dụng còn ở chế độ Testing.
2. Tạo OAuth client loại Web cho web app. Khai báo origin local `http://localhost:8081` và origin HTTPS của web production. Web local dùng redirect URI chính xác `http://localhost:8081` (không có dấu `/` cuối); thêm URI này vào Authorized redirect URIs và đặt cùng giá trị ở `EXPO_PUBLIC_GOOGLE_REDIRECT_URI`. Production dùng origin/redirect HTTPS của domain production ở cả Google Cloud và biến môi trường production.
3. Tạo client loại iOS/Android khi đã chốt Bundle Identifier và Android package name cho bản native. App config hiện chưa chốt hai định danh này; không dùng ID giả cho bản phát hành.
4. Điền Web/iOS/Android client ID tương ứng vào `apps/frontend/.env` (`EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID`, `EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID`, `EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID`). Điền toàn bộ ID được dùng, phân cách dấu phẩy, vào `GOOGLE_OAUTH_CLIENT_IDS` trong `apps/backend/.env` để backend kiểm tra audience.
5. Chạy `npm.cmd run migrate:google-auth -w @mam-tri-thuc/backend` một lần, rồi khởi động lại backend và Expo. Khi đổi biến Expo, dùng `npx.cmd expo start --clear`.

Nếu chưa có client ID cho nền tảng hiện tại, nút vẫn theo frame Figma nhưng bị vô hiệu hóa và hiện lý do. Luồng email/mật khẩu không phụ thuộc cấu hình Google.

## Quy tắc liên kết

Backend xác minh chữ ký, issuer, audience, hạn ID token, email đã xác minh và nonce của lần đăng nhập. Khóa tài khoản Google là `sub`. Email khớp sẽ được nối vào cùng parent trong transaction, giữ nguyên hash mật khẩu; Google-only tạo một parent và không lưu Google token. Nếu email đã gắn với một Google `sub` khác, thao tác bị từ chối thay vì gộp hai danh tính.

## Trạng thái kiểm chứng

Migration và logic liên kết/create đã được kiểm thử với MariaDB thật. Chưa thể hoàn tất đăng nhập OAuth với Google cho tới khi có client ID của môi trường và client ID native cùng application identifiers; chưa xác minh thiết bị iOS/Android.
