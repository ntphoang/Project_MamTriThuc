# Mầm Tri Thức — Quy định làm việc

## Sản phẩm

- Ứng dụng học tại nhà cho học sinh tiểu học Việt Nam; phụ huynh quản lý và đồng hành.
- MVP ưu tiên Tiếng Việt, sau đó mới mở rộng Toán và Tiếng Anh.
- Trẻ học theo hành trình kỹ năng: cơ bản → luyện tập → củng cố → nâng cao; không dùng cấp lớp để tạo áp lực.
- Không leaderboard, so sánh, quảng cáo trong khu vực trẻ, chat công khai hoặc cơ chế gây áp lực điểm số.

## Nguyên tắc bắt buộc

- Mobile-first, online-first; hỗ trợ iOS, Android và web responsive.
- Dữ liệu trẻ tối thiểu; thông tin nhạy cảm cần mục đích, consent, parent gate và cơ chế xóa.
- Phụ huynh là chủ sở hữu hồ sơ trẻ; trẻ không tự đăng ký tài khoản.
- Domain và business rule không nằm trong UI component; API không gọi trực tiếp từ component.
- Không dùng dữ liệu giả làm production; nội dung AI phải được người duyệt trước khi publish.
- Trước khi code: cập nhật yêu cầu, quyết định, backlog và acceptance criteria.
- Mỗi milestone phải có typecheck, test, build, responsive check và bằng chứng trong `docs/`.
- Không đưa secret vào source code hoặc chat. Không dùng service-role key ở client.

## Cách làm việc

Trước mỗi milestone phải nêu: mục tiêu, người dùng, quyết định, giả định, phụ thuộc/credential, phạm vi, ngoài phạm vi và acceptance criteria. Sau milestone phải nêu: file thay đổi, test/build, rủi ro, luồng dữ liệu và đúng một bước tiếp theo.

Nếu yêu cầu mới làm thay đổi phạm vi, auth, dữ liệu, schema hoặc stack, phải dừng để chốt tài liệu trước.

## Chuẩn code

- File dùng `kebab-case`; component/type dùng `PascalCase`; biến/hàm dùng `camelCase`.
- Boolean bắt đầu bằng `is`, `has`, `can` hoặc `should`; ID ghi rõ đối tượng như `childId`, `lessonId`.
- Comment chỉ giải thích “vì sao”; TODO/FIXME phải có mã backlog.
- Component, controller và service chỉ có một trách nhiệm chính.
- Không để UI gọi database/API provider trực tiếp; không để controller chứa business rule.
- Test mô tả hành vi; commit dùng Conventional Commits.
- Công cụ chất lượng code bắt buộc ở giai đoạn đầu: ESLint và Prettier.
- Không thêm công cụ/dependency mới nếu chưa có quyết định và mục đích rõ ràng.
- Chi tiết đầy đủ nằm trong `docs/04-coding-standards.md`.

## Stack mặc định

- Client: Expo + React Native + Expo Router + TypeScript + React Native Web.
- UI/state/data: NativeWind, Zustand, React Hook Form + Zod, TanStack Query, Phosphor Icons.
- Backend: Node.js + TypeScript; giữ API adapter, chỉ dùng NestJS khi cần mở rộng production.
- Auth/data: Supabase Auth + Postgres + Storage; có thể thay provider qua adapter.

## Tài liệu nguồn

- `docs/01-product.md`: sản phẩm, MVP, UX và phạm vi.
- `docs/02-architecture.md`: domain, dữ liệu, API, quyền và roadmap kỹ thuật.
- `docs/03-design-system.md`: token, component, shell, responsive và accessibility.
