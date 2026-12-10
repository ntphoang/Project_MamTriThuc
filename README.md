# Mầm Tri Thức

Dự án đang tái khởi tạo source code; mã cũ trong Git chỉ dùng tham khảo. Trạng thái: [docs/project-status.md](docs/project-status.md).

## Kiến trúc đã chọn

- Client: Expo + React Native + Expo Router + TypeScript.
- Backend: Node.js + TypeScript trên VPS.
- Database: MariaDB trên VPS.
- Web: Cloudflare Pages.
- Auth: tự xây trên Node.js/MariaDB, hỗ trợ Google OAuth và email/mật khẩu.

## Tài liệu chuẩn

- [Yêu cầu sản phẩm](docs/product-requirements.md)
- [Quyết định](docs/decisions.md)
- [Design system](docs/design-system.md)
- [Thiết kế học tập V1](docs/learning-design-v1.md)
- [Ma trận kỹ năng](docs/curriculum-skill-matrix.md)
- [Bằng chứng lịch sử](docs/evidence/)

Bằng chứng trong `docs/evidence/` thuộc phiên bản trước, không được xem là QA cho source mới. Cập nhật hướng dẫn chạy ứng dụng khi skeleton mới hoàn tất.
