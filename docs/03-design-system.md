# Mầm Tri Thức — Design System

> **Trạng thái:** `MVP-02 Design — Done`  
> **Design freeze:** `MVP-02 Design Approved` — 16/11/2026  
> **Figma:** [Mầm Tri Thức — Mobile P0 Design](https://www.figma.com/design/AILtutS0GFqe5DRAno8PBI)  
> **Handoff:** [08-design-handoff.md](./08-design-handoff.md)  
> **Phạm vi đã duyệt:** Mobile P0 tại 360, 393 và 430px. Tablet/desktop chưa thuộc design freeze này.

## 1. Mục đích và phạm vi

Đây là nguồn tham chiếu chính thức cho giao diện Mầm Tri Thức. Mọi màn hình và feature sau MVP-01 phải tái sử dụng token, component, icon và quy tắc responsive trong tài liệu này trước khi tạo pattern mới.

Design system này phục vụ:

- Trẻ 6–10 tuổi học tại nhà.
- Phụ huynh quản lý và đồng hành.
- Auth layout, Child layout và Parent layout.
- Mobile-first; quy tắc mở rộng cho tablet và desktop được giữ làm định hướng, nhưng high-fidelity tablet/desktop sẽ được duyệt ở milestone riêng.

MVP-01 design scope không bao gồm auth thật, dữ liệu nghiệp vụ, lesson player, biểu đồ chuyên sâu hoặc asset mascot hoàn chỉnh; Auth hiện được triển khai ở Chặng 1 trên cùng nền design system.

## 2. Design principles

1. Một màn hình, một hành động chính.
2. Trẻ luôn biết bước tiếp theo.
3. Dịu dàng nhưng vẫn rõ ràng và dễ tương tác.
4. Khuyến khích tiến bộ, không phán xét hoặc so sánh.
5. Ít chữ, câu ngắn, vùng chạm rộng.
6. Nhất quán trước, trang trí sau.
7. Phụ huynh hiểu nhanh trạng thái và việc cần làm.
8. Mọi trạng thái lỗi đều có cách phục hồi.

## 3. Quy tắc áp dụng bắt buộc

- Đây là single source of truth cho token, component, icon và shell.
- Không hard-code màu, spacing, radius hoặc kích thước trong component dùng chung.
- Feature mới phải ưu tiên dùng component có sẵn; nếu cần component mới phải giải thích lý do và ghi vào backlog.
- Không tạo biến thể theo màu, ví dụ `GreenButton`; dùng biến thể theo vai trò như `primary`, `secondary`, `destructive`.
- Không dùng icon từ thư viện khác trong UI chức năng.
- Mascot và minh họa có thể là asset riêng, nhưng không thay thế icon chức năng.
- Thay đổi token ảnh hưởng toàn hệ thống phải được review như một quyết định thiết kế, không chỉnh cục bộ trong feature.

## 4. Bộ icon chính thức

### Quyết định

Mầm Tri Thức sử dụng **Phosphor Icons** làm bộ icon chức năng duy nhất trên toàn hệ thống.

Phosphor phù hợp vì:

- Có phong cách mềm, thân thiện và hợp với hướng “khu vườn tri thức”.
- Có nhiều độ dày nét, phù hợp phân biệt trạng thái mà không cần thêm nhiều màu.
- Có bộ icon đủ rộng cho auth, navigation, form, feedback và phụ huynh.
- Hỗ trợ tốt việc dùng cùng một biểu tượng ở mobile, tablet và web.
- Đã được chốt trong product brief và stack mặc định.

### Style sử dụng

- Mặc định: `regular`.
- Active/selected: `fill` hoặc `bold` khi icon đó có biến thể phù hợp.
- CTA hoặc empty state: `duotone` chỉ dùng tiết chế, không dùng cho icon nhỏ trong navigation.
- Kích thước inline: 16px.
- Kích thước control: 20–24px.
- Kích thước empty state: 32–48px.
- Màu icon kế thừa ngữ cảnh text hoặc dùng token semantic.
- Không dùng emoji làm system icon.
- Không trộn icon outline có phong cách khác với Phosphor.

### Icon mapping dùng thống nhất

| Ngữ cảnh            | Icon Phosphor đề xuất |
| ------------------- | --------------------- |
| Hôm nay             | `House`               |
| Hành trình          | `MapTrifold`          |
| Thư viện            | `Books`               |
| Hồ sơ               | `UserCircle`          |
| Tổng quan phụ huynh | `SquaresFour`         |
| Hồ sơ trẻ           | `UsersThree`          |
| Báo cáo             | `ChartLineUp`         |
| Cài đặt             | `Gear`                |
| Quay lại            | `ArrowLeft`           |
| Đóng                | `X`                   |
| Mở rộng/đi tiếp     | `ArrowRight`          |
| Bắt đầu             | `Play`                |
| Hoàn thành          | `CheckCircle`         |
| Đang luyện          | `Plant`               |
| Thời lượng          | `Clock`               |
| Thông tin           | `Info`                |
| Cảnh báo            | `WarningCircle`       |
| Lỗi                 | `Warning`             |
| Thử lại             | `ArrowClockwise`      |
| Hiển thị mật khẩu   | `Eye` / `EyeSlash`    |
| Chọn hồ sơ          | `CaretDown`           |
| Thêm                | `Plus`                |
| Xóa                 | `Trash`               |
| Chỉnh sửa           | `PencilSimple`        |
| Tìm kiếm            | `MagnifyingGlass`     |
| Khóa/parent gate    | `LockSimple`          |

Mapping này là mặc định. Nếu một icon có nguy cơ khó hiểu với trẻ, phải đi kèm text hoặc tooltip; không tự thay bằng icon khác trong từng feature.

## 5. Design tokens

### Colors

| Token                  | Giá trị                  | Sử dụng                  |
| ---------------------- | ------------------------ | ------------------------ |
| `color.background`     | `#FFFFFF`                | Nền chính                |
| `color.surfaceNeutral` | `#F7FAF8`                | Nền section trung tính   |
| `color.surfaceGreen`   | `#F0F8F1`                | Card hoặc vùng thông tin |
| `color.primary`        | `#2F7D52`                | CTA, active state        |
| `color.primaryDark`    | `#23613F`                | Nền đậm, pressed state   |
| `color.primaryHover`   | `#276B46`                | Hover trên web           |
| `color.primarySoft`    | `#DCEFE1`                | Selected, badge, nền nhẹ |
| `color.textPrimary`    | `#183B29`                | Tiêu đề, nội dung chính  |
| `color.textSecondary`  | `#496354`                | Mô tả                    |
| `color.textMuted`      | `#708277`                | Metadata ít quan trọng   |
| `color.border`         | `#B8D8C0`                | Border, divider          |
| `color.borderStrong`   | `#86B995`                | Focus, cấu trúc nổi bật  |
| `color.success`        | `#2F7D52`                | Thành công               |
| `color.warning`        | `#A66A1F`                | Cảnh báo nhẹ             |
| `color.error`          | `#B84C4C`                | Lỗi                      |
| `color.info`           | `#39749A`                | Thông tin                |
| `color.overlay`        | `rgba(24, 59, 41, 0.16)` | Overlay                  |

Không thêm màu mới trong feature nếu chưa cập nhật tài liệu này.

Hệ màu này thay thế bảng xanh nhạt trước đây để CTA, border, text và trạng thái có phân cấp rõ hơn. Pastel chỉ dùng cho surface và selected state, không dùng làm màu chữ hoặc CTA chính.

### Typography

Figma dùng **Inter** cho toàn bộ Mobile P0 vì hỗ trợ tiếng Việt tốt, dễ đọc ở kích thước nhỏ và có metric ổn định giữa các màn hình. Khi triển khai phải khai báo fallback font hệ thống và không để việc tải font chặn nội dung auth.

| Token            | Figma style   | Kích thước / line-height / weight |
| ---------------- | ------------- | --------------------------------- |
| `type.display`   | Display       | 32 / 40 / 700                     |
| `type.heading1`  | Heading 1     | 24 / 32 / 700                     |
| `type.heading2`  | Heading 2     | 20 / 28 / 700                     |
| `type.heading3`  | Heading 3     | 18 / 26 / 600                     |
| `type.bodyLarge` | Body Large    | 16 / 24 / 400                     |
| `type.body`      | Body Default  | 14 / 21 / 400                     |
| `type.label`     | Label Default | 14 / 20 / 600                     |
| `type.button`    | Label Button  | 15 / 20 / 600                     |
| `type.caption`   | Caption       | 12 / 18 / 400                     |

Text nhấn mạnh dùng cùng size/line-height với token ngữ nghĩa và tăng weight lên 600; không tạo thêm style chỉ vì đổi màu.

### Spacing

```text
space.1 = 4
space.2 = 8
space.3 = 12
space.4 = 16
space.5 = 20
space.6 = 24
space.8 = 32
space.10 = 40
space.12 = 48
space.16 = 64
```

### Radius

```text
radius.sm = 8
radius.md = 12
radius.lg = 16
radius.xl = 24
radius.full = 999
```

### Shadow

```text
shadow.card = 0 2px 8px rgba(46, 74, 56, 0.08)
shadow.floating = 0 6px 18px rgba(46, 74, 56, 0.12)
shadow.none = none
```

Ưu tiên border `color.border`; chỉ dùng shadow khi cần phân cấp hoặc nổi khỏi nền.

### Sizing và responsive

```text
size.icon.sm = 16
size.icon.md = 20
size.icon.lg = 24
size.avatar.sm = 32
size.avatar.md = 48
size.avatar.lg = 72
size.button.height = 50
size.input.height = 50
size.header.mobile = 64
size.bottomNav.mobile = 64
touch.min = 44
breakpoint.mobile = <600
breakpoint.tablet = 600–1023
breakpoint.desktop = >=1024
breakpoint.wide = >=1280
```

Desktop content tối đa 1120px; vùng đọc tối đa khoảng 680–760px.

## 6. Component inventory

### Foundation

- `AppText`: typography theo token; giữ heading hierarchy.
- `Icon`: wrapper duy nhất cho Phosphor Icons; icon trang trí phải hỗ trợ `decorative`.
- `Surface`: `default`, `green`, `outlined`, `elevated`.
- `Divider`: phân tách nội dung, không thay thế heading.

### Form

- `Button`: `primary`, `secondary`, `tertiary`, `destructive`; có pressed, focused, disabled, loading.
- `IconButton`: bắt buộc `accessibilityLabel`.
- `TextInput`: default, focused, filled, error, disabled; dùng icon Phosphor theo ngữ nghĩa khi giúp nhận biết nhanh nội dung trường.
- `PasswordInput`: có icon `LockSimple` phía đầu và `Eye`/`EyeSlash` phía cuối; nút xem mật khẩu có touch target và accessible label riêng.
- `SelectField`: closed, open, selected, error, disabled.
- `Checkbox` và `Radio`: vùng chạm bao gồm label.

### Feedback/state

- `LoadingState`: screen, section, button; không chớp nháy.
- `EmptyState`: title, description, một CTA chính.
- `ErrorState`: lỗi, mô tả, retry và back action.
- `InlineMessage`: info, success, warning, error.
- `Toast`: chỉ cho xác nhận ngắn, không dùng cho thông tin duy nhất.

### Navigation

- `Header`: default, withBack, child, parent.
- `PageHeader`: title, description, một action tùy chọn.
- `BottomNavigation`: tối đa 4 mục trên mobile.
- Sidebar desktop là composition của navigation primitives, không tạo hệ thống icon riêng.

### Layout

- `ScreenContainer`: `auth`, `child`, `parent`, `centered`.
- `ContentContainer`: `reading`, `dashboard`, `form`.
- `Stack` và `Row`: layout theo spacing token.

### Content

- `Card`: `default`, `interactive`, `highlight`.
- `StatusBadge`: luôn có text, không chỉ dùng màu.
- `ProgressIndicator`: `linear`, `step`; biểu thị tiến bộ, không phải bảng điểm.
- `Avatar` và `MascotPlaceholder`.
- `IllustrationPlaceholder`.

Component mới phải trả lời được ba câu hỏi: dùng ở ít nhất hai nơi nào, token nào tái sử dụng, và vì sao component hiện có không đủ.

## 7. App shell

### Auth layout

```text
Safe area
└── Logo / tên sản phẩm
    └── Nội dung auth giới hạn chiều rộng
        ├── Tiêu đề
        ├── Mô tả ngắn
        ├── Form hoặc placeholder
        ├── CTA chính
        └── Hành động phụ
```

Không có bottom navigation.

#### Auth visual direction

- Auth dùng bố cục “nature welcome”: hero cao 360px được tạo từ các shape nền xanh, hai lớp đồi và mặt trời theo frame Figma; không dùng ảnh chứa sẵn card hoặc chữ. Logo Mầm Tri Thức nằm ở góc trên trái; form là View trắng riêng bắt đầu tại mốc khoảng 310px, sát ba mép trái, phải và dưới, chỉ bo hai góc trên.
- Mobile hiển thị canvas toàn chiều rộng. Tablet/desktop giới hạn canvas auth ở `size.authScreen.maxWidth = 430`, đặt giữa viewport để giữ tỷ lệ mobile của thiết kế tham chiếu.
- Form giới hạn ở `size.authForm.maxWidth = 430`; nút CTA auth dùng biến thể pill và input có icon Phosphor theo ngữ nghĩa.
- Google brand icon là asset riêng lấy từ node Figma, lưu cục bộ; icon chức năng còn lại tiếp tục dùng Phosphor Icons.
- Form không được dựa vào hiệu ứng thị giác để truyền đạt lỗi/trạng thái; label, text error và focus state vẫn bắt buộc.

### Child layout

```text
Safe area
├── Header: logo/brand slot, mascot hoặc lời chào, action phụ
├── Scrollable content
└── Bottom navigation: Hôm nay / Hành trình / Thư viện / Hồ sơ
```

### Parent layout

Mobile dùng header + scroll content + bottom navigation. Desktop chuyển bottom navigation thành sidebar rộng khoảng 232–264px; main content tối đa 1120px.

### Mobile header

- Logo mark mặc định rộng/cao `40px`, nằm cùng hàng và căn giữa theo trục dọc với tiêu đề màn hình.
- Header không có back action: logo đặt bên trái, tiêu đề và mô tả bắt đầu sau logo để tạo một cụm nhận diện cân đối.
- Header có back action: back action ở trái, title trong vùng nội dung và logo ở phía phải như một đối trọng thị giác.
- Logo không thay thế tên màn hình và không phải control nếu chỉ mang tính nhận diện.
- Màn hình auth có thể dùng logo kèm tên sản phẩm trong hero; các shell khác dùng logo mark gọn.

### Mobile bottom navigation

- Dạng floating pill, cách mép trái, phải và dưới `20px`.
- Chiều cao mục tiêu `64px`, bo góc `radius.full`; không dính sát đáy màn hình.
- Có bốn mục, mỗi mục gồm icon Phosphor và label; active dùng icon `fill` cùng `color.primary`.
- Có shadow nhẹ để phân tách với content; content phải chừa bottom inset để navigation không che nội dung.
- Không dùng hình tròn màu đặc thay icon chức năng.

### Navigation information architecture

Child: Hôm nay, Hành trình, Thư viện, Hồ sơ.

Parent: Tổng quan, Hồ sơ trẻ, Báo cáo, Cài đặt.

Navigation không dùng cấp lớp làm cấu trúc chính và không chứa leaderboard, quảng cáo hoặc cơ chế so sánh.

## 8. Responsive rules

### Phạm vi bàn giao Figma hiện tại

- Design freeze hiện tại bao phủ Mobile P0 ở ba chiều rộng `360`, `393` và `430px`.
- Frame chuẩn để đối chiếu chi tiết là `393×852`; 360 và 430 dùng để xác nhận reflow, safe area và độ dài tiếng Việt.
- Chưa bàn giao high-fidelity tablet/desktop. Hai nhóm này phải được thiết kế và duyệt ở milestone riêng trước khi tuyên bố responsive đa nền tảng hoàn tất.

### Mở rộng responsive implementation — 17/11/2026

- Mobile `360–430px` tiếp tục là chuẩn fidelity và không đổi cấu trúc auth canvas.
- Từ tablet `700px`, nền ngoài hai card dùng `surfaceNeutral`, không kéo ảnh minh họa ra toàn màn hình. Một cụm hai card được căn giữa cả hai trục, rộng tối đa `1100px`; chiều cao ưu tiên khoảng `76%` viewport, tối đa `760px` và luôn chừa khoảng đệm ngoài an toàn.
- Hai card chia đều chiều rộng, cùng chiều cao, cùng bán kính bo góc và cách nhau `24px`. Card trái chứa ảnh thiên nhiên với logo và tên đặt trực tiếp trên ảnh, không có lớp nền riêng; card phải chứa form.
- Nội dung form là một cột giữa rộng tối đa `400px`; tiêu đề/mô tả căn giữa, còn label và nội dung trường nhập căn trái. Chỉ card form cuộn khi chiều cao không đủ.
- Child/Parent desktop giữ sidebar `248px`; nội dung chính căn giữa và giới hạn `1120px`, tablet tăng gutter lên `32px`, desktop `48px`.

- Mobile-first tại 393×852, kiểm tra biên ở 360 và 430px.
- Mobile dùng một cột; tablet có thể dùng hai cột; desktop chỉ chia cột khi giúp đọc nhanh hơn.
- Padding: mobile 16–24px, tablet 32px, desktop 40–64px.
- CTA chính trên mobile thường full width; mọi button cao tối thiểu 48px.
- Input và button dùng chung `radius.full` để tạo hình viên thuốc nhất quán. Field cao tối thiểu `48px`; nội dung và icon phải có padding ngang đủ rộng.
- Input email dùng `EnvelopeSimple`; input mật khẩu dùng `LockSimple` và `Eye`/`EyeSlash`.
- Nút Google đặt brand icon Google trước label; không thay brand icon bằng Phosphor.
- “Quên mật khẩu?” đặt bên phải vùng form đăng nhập để phù hợp thói quen quét nội dung.
- Không dùng hover làm điều kiện duy nhất để hiểu hoặc thực hiện hành động.
- Không dùng chiều cao cố định cho nội dung có thể dài.
- Bottom navigation phải có bottom padding tương ứng để không che nội dung.
- Text tiếng Việt được wrap, không cắt tiêu đề quan trọng bằng ellipsis.

## 9. Accessibility rules

- Touch target tối thiểu 44×44px.
- Input luôn có label; placeholder không thay label.
- Error, success và selected không chỉ được biểu đạt bằng màu.
- Focus state phải nhìn thấy rõ.
- Icon có ý nghĩa phải có accessible label; icon trang trí phải ẩn khỏi screen reader.
- Loading có thông báo trạng thái.
- Heading giữ đúng thứ bậc.
- Animation không chớp nháy và không phải điều kiện để hiểu nội dung.
- Ngôn ngữ cho trẻ dùng câu ngắn, từ quen thuộc và không mang tính phán xét.
- Progress luôn có text alternative, không chỉ có thanh màu.

## 10. Definition of done cho giao diện

Một màn hình chỉ được xem là hoàn thành khi:

- Dùng token và component từ design system.
- Trong design freeze Mobile P0: không vỡ layout tại 360, 393 và 430px. Tablet/desktop dùng acceptance criteria của milestone riêng.
- Có loading, empty, error hoặc disabled state phù hợp.
- Có accessible label, focus state và touch target đúng.
- Không gọi API hoặc database trực tiếp từ component.
- Không dùng dữ liệu giả như dữ liệu production.
- Đã được kiểm tra bằng web build, ESLint, Prettier và responsive review.

## 11. Quy trình thay đổi design system

1. Ghi rõ vấn đề và feature bị ảnh hưởng.
2. Kiểm tra có thể giải quyết bằng component/token hiện có hay không.
3. Nếu cần thay đổi, cập nhật file này trước khi triển khai feature.
4. Kiểm tra lại Child shell, Parent shell, Auth layout và các trạng thái mẫu.
5. Ghi mọi thay đổi sau design freeze vào `docs/05-decisions.md` trước khi chỉnh Figma hoặc code.

## 12. Quy tắc Design Freeze

- Nhãn phê duyệt chính thức: `MVP-02 Design Approved`.
- Không tự ý đổi layout lớn, điều hướng, token nền tảng hoặc component contract trong lúc implementation.
- Sửa lỗi nhỏ không làm đổi luồng vẫn phải được ghi vào `docs/05-decisions.md` với lý do, màn hình ảnh hưởng và người duyệt.
- Nếu thay đổi làm ảnh hưởng auth, dữ liệu trẻ, consent, schema hoặc stack, phải dừng implementation để chốt lại tài liệu và acceptance criteria.
- Figma là nguồn hình ảnh; tài liệu này là nguồn quy tắc; [08-design-handoff.md](./08-design-handoff.md) là nguồn bàn giao màn hình và acceptance criteria.
