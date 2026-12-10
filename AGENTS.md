# Mầm Tri Thức — Quy định làm việc

## Sản phẩm

- Ứng dụng học tại nhà cho học sinh tiểu học Việt Nam; phụ huynh quản lý và đồng hành.
- MVP ưu tiên Tiếng Việt, sau đó mới mở rộng Toán và Tiếng Anh.
- Trẻ học theo hành trình kỹ năng: cơ bản → luyện tập → củng cố → nâng cao; không dùng cấp lớp để tạo áp lực.
- Không leaderboard, so sánh, quảng cáo trong khu vực trẻ, chat công khai hoặc cơ chế gây áp lực điểm số.

## Nguyên tắc bắt buộc

- Mobile-first, online-first; hỗ trợ iOS, Android và web responsive.
- Dữ liệu trẻ tối thiểu; thông tin nhạy cảm cần mục đích, consent, parent gate và cơ chế xóa.
- V1 một tài khoản phụ huynh dùng cho một trẻ; trẻ không tự đăng ký tài khoản. Không bắt buộc chọn hồ sơ, liên kết thiết bị hoặc Parent Gate để vào học.
- Domain và business rule không nằm trong UI component; API không gọi trực tiếp từ component.
- Không dùng dữ liệu giả làm production; nội dung AI phải được người duyệt trước khi publish.
- Trước khi code: cập nhật yêu cầu, quyết định và acceptance criteria trong `docs/product-requirements.md`; ý tưởng hoãn ở `docs/future-ideas.md`.
- Mỗi milestone phải có typecheck, test, build, responsive check và bằng chứng trong `docs/`.
- Khi triển khai UI đã có frame Figma duyệt, đối chiếu frame/node trực tiếp. Luồng V1 mới chưa có frame riêng; giữ token và ghi khác biệt có chủ đích ở `docs/decisions.md`.
- Không đưa secret vào source code hoặc chat. Không dùng service-role key ở client.

## Cách làm việc

### Quản lý GitHub trong mọi phiên làm việc

- Tạo nhánh `feat/...` hoặc `fix/...` cho thay đổi chức năng; chia commit theo trách nhiệm bằng Conventional Commits.
- Sau khi kiểm tra pass, push nhánh lên GitHub và cập nhật `dev` khi thay đổi đã sẵn sàng tích hợp. `main` chỉ nhận bản chính thức đã nghiệm thu.
- Trước và sau khi push, kiểm tra branch, remote, commit, file chưa theo dõi và tình trạng đồng bộ. Không commit `.env`, credential, token hoặc dữ liệu thử thật.
- Ghi link nhánh/commit và link chạy local trong báo cáo cuối; không tuyên bố đã push khi chưa kiểm tra remote.

Trước mỗi milestone phải nêu: mục tiêu, người dùng, quyết định, giả định, phụ thuộc/credential, phạm vi, ngoài phạm vi và acceptance criteria. Sau milestone phải nêu: file thay đổi, test/build, rủi ro, luồng dữ liệu và đúng một bước tiếp theo.

Nếu yêu cầu mới làm thay đổi phạm vi, auth, dữ liệu, schema hoặc stack, phải dừng để chốt tài liệu trước.

### Báo cáo tiến độ trong mọi phản hồi

Mọi phản hồi cuối cùng phải kết thúc bằng khối ngắn gồm:

- `Tiến độ chặng`: thanh tiến trình, phần trăm và tên chặng hiện tại.
- `Tiến độ dự án`: thanh tiến trình và phần trăm tổng thể.
- `Đã làm`: kết quả vừa hoàn thành hoặc trạng thái vừa xác nhận.
- `Tiếp theo`: tối đa 3 việc theo thứ tự ưu tiên, trong đó chỉ rõ một việc cần làm ngay.

Chỉ tính phần trăm từ acceptance criteria và bằng chứng trong `docs/`; không tăng tiến độ theo cảm tính. Nếu phản hồi không tạo thay đổi dự án, giữ nguyên phần trăm và ghi rõ đây chỉ là tư vấn/trạng thái.

## Chuẩn code

- File dùng `kebab-case`; component/type dùng `PascalCase`; biến/hàm dùng `camelCase`.
- Boolean bắt đầu bằng `is`, `has`, `can` hoặc `should`; ID ghi rõ đối tượng như `childId`, `lessonId`.
- Comment chỉ giải thích “vì sao”; TODO/FIXME phải có mã backlog.
- Component, controller và service chỉ có một trách nhiệm chính.
- Không để UI gọi database/API provider trực tiếp; không để controller chứa business rule.
- Test mô tả hành vi; commit dùng Conventional Commits.
- Công cụ chất lượng code bắt buộc ở giai đoạn đầu: ESLint và Prettier.
- Không thêm công cụ/dependency mới nếu chưa có quyết định và mục đích rõ ràng.
- Chi tiết đầy đủ nằm trong `docs/coding-standards.md`.
- Tên thư mục và tệp mới theo `docs/file-naming-conventions.md`; khi đổi tên tệp cũ phải cập nhật các liên kết tham chiếu.

## Stack mặc định

- Client: Expo + React Native + Expo Router + TypeScript + React Native Web.
- UI/state/data: NativeWind, Zustand, React Hook Form + Zod, TanStack Query, Phosphor Icons.
- Backend: Node.js + TypeScript; giữ API adapter, chỉ dùng NestJS khi cần mở rộng production.
- Auth: tự xây trên Node.js/MariaDB; hỗ trợ Google OAuth và email/mật khẩu.
- Database: MariaDB trên VPS; backend Node.js là lớp duy nhất truy cập DB.
- Deploy: web trên Cloudflare Pages; API và MariaDB trên VPS.

## Tài liệu nguồn

- `docs/product-requirements.md`: sản phẩm V1, route, kiến trúc, dữ liệu, nghiệm thu và trạng thái.
- `docs/design-system.md`: token, component, shell, responsive và accessibility.
- `docs/future-ideas.md`: ý tưởng và cách triển khai các chức năng hoãn sau V1.
