# Mầm Tri Thức — V1 hiện hành

## Sản phẩm

Ứng dụng học tại nhà cho trẻ tiểu học Việt Nam. V1 dùng **một tài khoản phụ huynh cho một trẻ**. Sau đăng nhập, Trang chủ giúp bắt đầu hoặc tiếp tục học nhanh; tab Bài học dùng để chọn **môn → kỹ năng → bài học đã phát hành**. Trẻ có thể học và lưu tiến độ; phụ huynh xem Thống kê và đăng xuất ở Cài đặt. Không leaderboard, quảng cáo trong khu vực trẻ, chat công khai hoặc nội dung AI tự xuất bản.

Hiện chỉ Tiếng Việt có bài đã phát hành. Toán và Tiếng Anh hiển thị trạng thái chưa có bài, không dùng dữ liệu giả. Tên và mô tả kỹ năng đang có bài đã có trong database; UI phải hiển thị chúng thay cho mã nội bộ.

## Luồng và route

- `/auth/*`: đăng ký, xác minh email, đăng nhập, Google OAuth, quên/đặt lại mật khẩu, hết phiên.
- `/learn/home`: Trang chủ, học tiếp từ phiên đang lưu; nếu chưa học, mở bài Tiếng Việt đã phát hành; tóm tắt tiến độ thật và lối vào danh sách bài.
- `/learn`: tab Bài học, chọn môn → kỹ năng → bài.
- `/learn/lesson/[lessonVersionId]`: player, câu hỏi, feedback, tiếp tục/hoàn thành.
- `/learn/stats`: tiến độ thực theo kỹ năng.
- `/learn/settings`: đăng xuất.

Sau login/session restore vào `/learn/home`. Nếu tài khoản chưa có hồ sơ trẻ, client tạo hồ sơ học tối thiểu `Người học`; nếu có hồ sơ active, dùng hồ sơ đầu tiên theo ngày tạo. Dữ liệu cũ có nhiều hồ sơ không bị xóa. Quy tắc một trẻ hiện là **luồng V1**, chưa có constraint database để xử lý trường hợp tạo đồng thời trên hai thiết bị.

Trang chủ và tab Bài học có vai trò khác nhau: Trang chủ đưa ra một hành động học nhanh từ dữ liệu thật, hiển thị tổng số buổi đã hoàn thành và số kỹ năng đã học; tab Bài học là nơi duyệt toàn bộ môn, kỹ năng và bài. Nếu chưa có phiên học, tài khoản mới có thể mở bài published đầu tiên; người đã học có thể vào tab Bài học để tự chọn bài. Không suy diễn bài nên học tiếp từ số buổi hoàn thành của một kỹ năng.

## Kiến trúc và dữ liệu

Expo Router + React Native Web + TypeScript ở `apps/frontend`; Node HTTP + TypeScript ở `apps/backend`; contract/domain ở `packages/`. Supabase Auth cấp Bearer session; backend xác thực trước khi đọc/tạo hồ sơ, đọc bài published, ghi session/attempt và đọc progress. `GET /health` công khai. UI gọi service/hook, không gọi Supabase/database trực tiếp. Password/token không ghi vào Zustand hoặc log. Bài chưa publish không xuất hiện trong danh sách. Migration trong `database/migrations/` là lịch sử schema đã áp dụng và được giữ để dựng lại môi trường; gỡ code V1 không xóa dữ liệu hay bảng production.

Nội dung nguồn đã biên tập ở `content/vi/` được giữ làm provenance cho các bài đã phát hành; script `tools/validate-content.mjs` kiểm tra cấu trúc nguồn. Đường nhập/publish bằng admin UI/API được hoãn; xem `FUTURE.md`.

## Giao diện và code

- Mobile-first, web responsive. Heading có logo; 4 mục điều hướng: Trang chủ, Bài học, Thống kê, Cài đặt. Mobile bottom navigation, desktop sidebar.
- Token và quy tắc component nằm tại `03-design-system.md`; component dùng Phosphor Icons, nút/vùng chạm ít nhất 44 px, trạng thái loading/empty/error rõ.
- [Figma V1 redesign](https://www.figma.com/design/AILtutS0GFqe5DRAno8PBI?node-id=100-11) đã có frame riêng cho Auth, Trang chủ, Bài học, player, Thống kê, Cài đặt và các trạng thái chính. Xem [đối chiếu và phần chờ duyệt](v1-figma-redesign-audit.md). Chưa tuyên bố pixel-perfect hoặc design approved; khi triển khai cần đối chiếu frame V1 trực tiếp.
- File kebab-case, type/component PascalCase, biến/hàm camelCase. Business rule ở service/domain, controller chỉ chuyển request, route chỉ định tuyến. Chỉ ESLint và Prettier cho code quality.

## Nghiệm thu còn mở

### Danh mục, thống kê và minh họa bài học

1. Môn và kỹ năng có tên, mô tả ngắn dễ hiểu; không lộ mã kỹ năng trong giao diện. Metadata của kỹ năng có bài phải đến từ database đang dùng, không lấy bản nháp trong `content/vi` làm nội dung phát hành. Môn chưa có bài giữ trạng thái rõ.
2. Thống kê có biểu đồ số buổi theo kỹ năng và thanh tiến trình theo giai đoạn từ API; có nhãn/giá trị bằng chữ và không dùng số phần trăm như thước đo năng lực của trẻ. Trạng thái chưa học, loading và lỗi có hướng xử lý.
3. Danh sách bài và phần mở đầu bài học có minh họa thực tế từ asset trong repo, có mô tả accessibility; hình trang trí không gắn với câu hỏi hay gợi ý đáp án. Media nội dung trong database chỉ publish sau kiểm duyệt riêng.
4. Kiểm tra giao diện mobile 360/393/430, tablet và desktop, khả năng đọc tiếng Việt, không che CTA; typecheck, lint, format, test và build đều pass.

### Trang chủ V1

1. Trang chủ không lặp lại danh sách môn/kỹ năng của tab Bài học; có CTA tới bài đang lưu hoặc bài published đầu tiên cho người mới, và lối vào toàn bộ bài học.
2. Số buổi/kỹ năng chỉ lấy từ API progress; phiên học tiếp chỉ dùng khi thuộc hồ sơ hiện tại và bài vẫn published. Trạng thái chưa có bài, loading, lỗi và thử lại hoạt động.
3. Trên mobile và desktop, heading, CTA và bottom navigation/sidebar không che nội dung; không tạo bài giả hoặc nội dung đề xuất không có nguồn.

Đợt QA hiện tại: dùng tài khoản test riêng từ `.runtime/test-account.json` (Git bỏ qua) để kiểm tra đăng nhập, hồ sơ tối thiểu, danh sách bài published, player/attempt/complete, tiến độ và logout qua API/SDK. Test mock xác minh ownership âm tính. Đăng ký email, recovery, Google OAuth và kiểm tra giao diện tương tác vẫn cần môi trường nhận email/trình duyệt phù hợp; không coi build hay HTTP 200 là bằng chứng cho các luồng này.

1. Tài khoản test mới: đăng ký/xác minh → login → tạo hồ sơ tối thiểu → chọn môn/kỹ năng/bài → hoàn thành → xem thống kê → logout.
2. Tài khoản test cũ: session restore và dữ liệu cũ được giữ; anonymous/invalid token nhận 401.
3. Responsive trực quan ở 360/393/430, tablet, desktop; iOS/Android thật; không che CTA hoặc cắt tiếng Việt.
4. API HTTPS/staging độc lập, Figma V1 và tên kỹ năng thân thiện trước nghiệm thu phát hành.
5. `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run test`, `npm run build:frontend`, `npm run build:backend`, `npm run content:validate` pass.

Các mục ngoài V1 và cách triển khai sau nằm trong `FUTURE.md`. Bằng chứng kiểm tra mới nằm trong `evidence/`.
