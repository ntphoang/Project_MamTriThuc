# Trạng thái dự án Mầm Tri Thức

Cập nhật: 10/12/2026

## Chặng hiện tại: Tái khởi tạo và thiết kế

Source code ứng dụng đã được dọn khỏi working tree theo quyết định của dự án. Commit `0b2713e399bc5da21384ff5621985604e44041dc` giữ baseline cũ để tham khảo; không khôi phục nguyên trạng. Tài liệu sản phẩm, thiết kế học tập, ma trận kỹ năng và bằng chứng lịch sử được giữ lại. UX/UI mới tham khảo trực tiếp Figma; prototype HTML local đã bỏ.

## Kiến trúc mới

- Expo + React Native + Expo Router + TypeScript cho web/iOS/Android.
- Node.js + TypeScript backend trên VPS.
- MariaDB trên VPS; không mở DB trực tiếp ra internet.
- Cloudflare Pages cho web.
- Auth đã chốt hướng tự xây trên Node.js/MariaDB, hỗ trợ Google OAuth và email/mật khẩu.

## Trạng thái

- Yêu cầu và định hướng sản phẩm đã được thu thập; yêu cầu tái khởi tạo được ghi trong `product-requirements.md`.
- `decisions.md` ghi quyết định mới nhất; phần Supabase/PostgreSQL cũ chỉ là lịch sử.
- Chưa có source mới, môi trường staging hoặc bằng chứng kiểm thử cho kiến trúc mới.
- Nhánh mới chưa tạo được vì môi trường từ chối ghi Git metadata `.git`.

## Cổng bắt đầu triển khai

1. Giải quyết quyền tạo nhánh Git hoặc chuẩn bị checkout riêng.
2. Chốt thư viện OAuth, ORM/driver MariaDB và migration tool.
3. Tạo skeleton FE/BE, rồi cập nhật hướng dẫn chạy và acceptance criteria theo mã mới.

Không đánh dấu V1 hoàn tất cho tới khi luồng E2E, kiểm thử, responsive, build, HTTPS và backup/restore có bằng chứng.
