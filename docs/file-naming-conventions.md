# Quy tắc đặt tên thư mục và tệp

Áp dụng cho tài liệu và mã nguồn mới của Mầm Tri Thức. Mục tiêu: nhìn tên biết nội dung, tra cứu và sắp xếp được mà không phải mở từng tệp.

## Quy tắc chung

- Dùng chữ thường không dấu, các từ cách nhau bằng dấu gạch ngang (`kebab-case`): `curriculum-skill-matrix.md`, `learning-session.ts`.
- Tên thể hiện **chủ đề và vai trò** của tệp, không dùng `new`, `final`, `final-2`, `temp`, `file1` hay tên cá nhân làm tên chính.
- Một khái niệm dùng một cách gọi nhất quán trong cùng dự án: `curriculum`, `lesson`, `skill`, `parent`, `child`, `evidence`; khi triển khai từ ngữ mới, ghi trước vào từ điển thuật ngữ tài liệu.
- Tên thư mục là danh từ chỉ nhóm nội dung, dùng số nhiều khi chứa nhiều đối tượng: `docs/`, `lessons/`, `tests/`. Tránh thư mục lồng quá sâu nếu không giúp phân loại.
- Ngày dùng ISO `YYYY-MM-DD` ở **cuối tên** cho biên bản, ảnh bằng chứng, snapshot: `parent-interview-2026-12-10.md`. Tài liệu sống dùng tên cố định, không kèm ngày; ghi ngày cập nhật trong nội dung và để Git quản lý phiên bản.
- Không thêm số thứ tự đầu tên tệp hoặc thư mục. Nếu cần thứ tự đọc, ghi danh mục và thứ tự trong `README.md` hoặc trang mục lục.
- Giữ đuôi đúng định dạng (`.md`, `.pdf`, `.png`, `.ts`); không giấu định dạng trong tên như `plan-pdf.pdf`.

## Theo loại nội dung

| Loại | Mẫu | Ví dụ |
| --- | --- | --- |
| Tài liệu đang cập nhật | `<topic>-<purpose>.md` | `curriculum-skill-matrix.md` |
| Biên bản/bằng chứng | `<topic>-<event>-YYYY-MM-DD.<ext>` | `learning-flow-qa-2026-12-10.md` |
| Hình hoặc sơ đồ | `<subject>-<view>-<variant>.<ext>` | `parent-dashboard-mobile.png` |
| Bài học | `<skill>-<activity>.<ext>` | `word-reading-match-sound.json` |
| Code | `<domain>-<responsibility>.ts` | `lesson-repository.ts` |

## Tên hiện có và đổi tên

`README.md` và `AGENTS.md` giữ tên chuẩn để công cụ dễ tìm. Các tài liệu nội bộ dùng `product-requirements.md`, `future-ideas.md`, `design-system.md`, `coding-standards.md` và `decisions.md`; mọi tham chiếu trong thư mục làm việc đã cập nhật. Ảnh bằng chứng không còn được tài liệu sử dụng đã bị xóa; ảnh mới chỉ lưu khi có mục đích và nơi tham chiếu rõ ràng.

Khi thực sự cần đổi tên: tìm nơi tham chiếu → đổi tên → cập nhật liên kết trong README, AGENTS và `docs/` → kiểm tra liên kết tương đối và `git diff --check`. Không đổi tên chỉ để làm đẹp nếu đường dẫn cũ đang được chia sẻ.
