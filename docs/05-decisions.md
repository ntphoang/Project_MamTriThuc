# Quyết định — Giai đoạn 2

- Dùng npm workspaces cho frontend, backend, domain và contracts để giữ cấu trúc monorepo tối thiểu.
- Dùng TypeScript strict, ESLint và Prettier làm bộ công cụ chất lượng ban đầu.
- Backend dùng Node HTTP thuần với `GET /health`; port đọc từ `PORT` và không có secret trong source.
- Frontend dùng Expo Router với root layout; Auth đã có route production tối thiểu và Supabase adapter riêng. Các feature học tập/nghiệp vụ ngoài Auth chưa triển khai.
- MVP-01 dùng `phosphor-react-native` làm implementation cho icon system đã chốt; icon được bọc qua design-system `Icon`.
- Sau audit dependency, Expo được nâng lên `58.0.25` và Expo Router lên `58.0.31`; đây là nâng cấp toolchain, không thêm business capability.
- React, React Native và React Native Web được đồng bộ theo bundled versions của Expo SDK 58 để tránh runtime mismatch với Expo Router.
- Audit đã loại bỏ vulnerability critical; còn cảnh báo transitive trong Metro/Expo toolchain và được ghi nhận để xử lý khi nâng đồng bộ React Native/Metro.
- MVP-02 bắt đầu với email/password Supabase Auth; Google OAuth chỉ bật sau khi có credential và redirect URL hợp lệ. Thiếu Supabase environment thì auth fail-closed.
- MVP-02 dùng `expo-secure-store` làm storage adapter phiên đăng nhập trên iOS/Android; web dùng `localStorage`. Đây là dependency Expo chính thức cần thiết để session persistence không lưu token ở storage không phù hợp trên thiết bị di động.
- Design system dùng Phosphor Icons làm bộ icon chức năng duy nhất; mọi feature phải tái sử dụng token, component và icon mapping trong `docs/03-design-system.md`.
- Google Sign-In thuộc MVP-02 vì đã nằm trong baseline auth của sản phẩm. Tuy nhiên chỉ được bật sau khi Supabase Google provider, OAuth Client và redirect allow-list được xác minh; trước thời điểm đó button phải disabled và giải thích rõ, không dùng fallback/demo auth.
- Roadmap được rút gọn thành 5 chặng: (1) Auth phụ huynh, (2) hồ sơ trẻ và khởi tạo học tập, (3) vertical slice học Tiếng Việt, (4) đồng hành phụ huynh và an toàn dữ liệu, (5) QA/pilot/beta. Task có thể chia nhỏ nội bộ mà không tạo cổng phê duyệt milestone riêng.
- Color system chính thức chuyển sang xanh tương phản cao hơn: primary `#2F7D52`, text primary `#183B29`, border `#B8D8C0`; pastel chỉ dùng cho surface/selected state để tránh giao diện mờ và thiếu phân cấp.
- Đợt thiết kế Figma hiện tại bàn giao Mobile P0 ở 360, 393 và 430px; `393×852` là frame fidelity chính. Tablet/desktop vẫn thuộc yêu cầu sản phẩm nhưng sẽ được thiết kế ở đợt riêng.
- Mobile navigation dùng floating pill cách mép trái/phải/dưới `20px`; button và input thống nhất dạng viên thuốc, input có icon ngữ nghĩa và password visibility control; logo header rộng/cao `40px`, nằm cùng trục với title.
- Auth shell theo hướng “nature welcome”: mobile dùng hero ảnh và form sheet trắng; tablet/desktop dùng hai card cân đối, card trái là ảnh với logo/tên đặt trực tiếp trên ảnh, card phải là form. Asset hiện dùng là `apps/frontend/assets/images/auth-garden.png` và `brand-mark.png`.
- Database project hiện đã có schema/tables trong Supabase do các thao tác ngoài repository; repository chưa có migration/seed/policy versioned cho domain học tập. Vì vậy chưa mở rộng schema nghiệp vụ trong chặng Auth.
- Auth form dùng React Hook Form + Zod với `mode: onBlur`; lỗi validation hiển thị ngay dưới field tương ứng. Zustand chỉ quản lý trạng thái submit dùng chung, không đưa dữ liệu nhạy cảm vào store/log/error.

## MVP-02 Design Freeze — 16/11/2026

- Trạng thái thiết kế được chốt là `MVP-02 Design — Done`; nhãn phê duyệt hiển thị trên cover Figma là `MVP-02 Design Approved`.
- Nguồn thiết kế chính thức: [Mầm Tri Thức — Mobile P0 Design](https://www.figma.com/design/AILtutS0GFqe5DRAno8PBI).
- Design freeze bao phủ Mobile P0 ở chiều rộng 360, 393 và 430px. Tablet/desktop vẫn là yêu cầu sản phẩm nhưng chưa được phê duyệt high-fidelity và không được ghi nhận là đã hoàn tất.
- Bộ màu tương phản cao, Inter typography, Phosphor Icons, input/button dạng pill, logo 40px trong header và floating bottom navigation 4 mục là quy tắc bắt buộc khi implementation.
- Figma hiện có 11 page, 16 color variables, 9 text styles, 41 components, 49 screen/state frames, 5 prototype flows và 43 reactions; kiểm tra không phát hiện destination hỏng.
- Không tự ý thay đổi layout lớn, điều hướng, token nền tảng hoặc component contract trong lúc dev. Mọi thay đổi mới phải được ghi thêm tại file này trước khi cập nhật Figma hoặc code.
- Connector đã gắn nhãn freeze trực tiếp trên cover. Việc tạo named version trong Version History không được connector hỗ trợ; nếu Product Owner cần mốc lịch sử mang tên chính xác, thao tác đó phải được thực hiện thủ công trong Figma editor.
- Thứ tự implementation được chốt: Auth UI → Supabase Auth adapter → session persistence → auth guard → login/register → forgot password → responsive QA.
- Chỉ bắt đầu Child Profile sau khi Auth đạt acceptance criteria và đã có bằng chứng typecheck, lint, format, build và responsive QA.
- Google OAuth chỉ được bật khi có client credential và redirect URL hợp lệ; trạng thái disabled phải có giải thích, không giả lập thành công.

## Chặng 1 implementation — 17/11/2026

- Auth dùng một `AuthSessionProvider` ở root để khôi phục session và quản lý subscription Supabase duy nhất cho toàn ứng dụng.
- Các route trong `app/auth` chỉ chuyển tiếp đến page; UI và form logic đặt tại `src/pages/auth`, còn Supabase chỉ được gọi qua `src/services/auth-service.ts`.
- Logo và background Auth là asset riêng, không nhúng text hay form vào ảnh nền. Background chỉ là minh họa trang trí và được ẩn với screen reader.
- Các quyết định còn cần Product Owner xác nhận: logo/mascot production, thời lượng học mặc định, xử lý micro/giọng nói, xóa dữ liệu trẻ, nội dung Tiếng Việt P0, phạm vi báo cáo và chính sách maintenance/update. Google Sign-In đã được xác nhận thuộc MVP-02; điều kiện cấu hình được ghi ở trên.
- Auth shell dùng minh họa khu vườn và dấu hiệu sách-mầm như asset tách rời; ảnh chỉ làm nền, còn form sheet/CTA luôn là lớp UI độc lập để giữ khả năng responsive và accessibility.
- Backend xác minh Bearer token bằng Supabase Auth `/auth/v1/user` qua URL và anon key phía server; không dùng service-role key và fail-closed nếu cấu hình hoặc token không hợp lệ.
- Email registration dùng `signUp` với redirect xác minh theo origin web hoặc deep link native; Supabase Dashboard phải bật Email Confirmations và cho phép redirect URL tương ứng. Google dùng `signInWithOAuth({ provider: 'google' })`, chỉ hoạt động sau khi Google provider, OAuth client và redirect allow-list được cấu hình.
- Responsive extension sau Mobile P0: mobile vẫn là baseline; từ tablet Auth dùng nền ngoài trung tính với cụm hai card bằng nhau, cùng chiều cao và căn giữa hai trục. Card trái chứa ảnh với logo/tên đặt trực tiếp lên ảnh; card phải chứa cột form rộng tối đa 400px. Kích thước cụm card co theo viewport và được chặn trong ngưỡng đọc thoải mái. Child/Parent dùng content max-width với gutter lớn hơn và sidebar không kéo giãn item.

## Trạng thái kiểm tra — 17/11/2026

- Typecheck, ESLint, Prettier, frontend web export và backend build đều pass.
- Code Auth và các lệnh kiểm tra local đã hoàn tất; chưa đóng chặng ở mức release vì bằng chứng responsive/accessibility và cấu hình redirect/email/provider trên Supabase chưa được lưu đầy đủ trong repository.
- Chặng kế tiếp dự kiến là chốt mô hình hồ sơ trẻ, nhưng chỉ bắt đầu sau khi bổ sung các evidence và xác nhận các blocker Auth còn lại. Chưa tạo migration domain mới trước khi thống nhất dữ liệu tối thiểu, parent ownership, RLS, consent và delete behavior.
