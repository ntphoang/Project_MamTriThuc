# Design System V1

Figma tham chiếu: [Mầm Tri Thức Mobile P0](https://www.figma.com/design/AILtutS0GFqe5DRAno8PBI). Frame cũ chỉ bao phủ P0 trước khi PO đổi luồng V1. Khi có frame V1, so sánh trực tiếp trước khi chỉnh pixel fidelity. Quyết định hiện hành ở `decisions.md`.

## Màu và kích thước

Nguồn thực thi: `apps/frontend/src/design-system/tokens.ts`. Các token chính: nền trắng `#FFFFFF`, surface `#F7FAF8`/`#F0F8F1`, primary `#2F7D52`, chữ chính `#183B29`, chữ phụ `#496354`, border `#B8D8C0`. Spacing theo bội số 4, radius có `sm/md/lg/xl/xxl/full`. Không hard-code màu và khoảng cách trong component dùng chung.

## Component và icon

Tái sử dụng `AppText`, `Button`, `Card`, `LoadingState`, `EmptyState`, `ErrorState` và form controls tại `design-system/components.tsx`. Icon chức năng chỉ dùng Phosphor qua `design-system/app-icon.tsx`; không import bộ icon khác hoặc dùng ảnh raster thay icon. Logo và hình minh họa thương hiệu được giữ dưới dạng asset. Loading, disabled, focus, validation và error phải rõ. Nút chính/input cao khoảng 50 px; vùng chạm tối thiểu 44×44 px. Field có label và lỗi gắn với field.

## Shell V1

- Auth: mobile có ảnh thiên nhiên và form trắng; tablet/desktop là hai card cân đối. Logo/nút phải đọc được trên ảnh.
- Sau login: heading có logo; bốn mục Trang chủ, Bài học, Thống kê, Cài đặt. Mobile dùng bottom navigation floating pill; desktop dùng sidebar khoảng 248 px.
- Nội dung desktop có max-width; mobile dành khoảng trống dưới để navigation không che CTA. Không cắt tiếng Việt ở 360/393/430 px. Không dùng hover làm tín hiệu duy nhất.
- Chỉ hiển thị môn/kỹ năng/bài từ dữ liệu published. Môn chưa có bài có trạng thái rõ và không dẫn tới trang rỗng giả.
- Danh mục hiển thị tên và mô tả dễ hiểu thay cho mã kỹ thuật. Thống kê dùng màu token, có biểu đồ và thanh tiến trình kèm nhãn chữ để không phụ thuộc vào màu; giai đoạn không được trình bày như điểm số của trẻ. Minh họa bài có bo góc theo token và alt text, không che nội dung hoặc nút.

Ảnh mẫu hoặc nội dung minh họa không được dùng như dữ liệu production. Các khác biệt có chủ đích với Figma cần ghi tại `decisions.md` trước hoặc đồng thời với code.
