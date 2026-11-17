# Mầm Tri Thức — MVP-02 Design Handoff

> **Trạng thái:** `MVP-02 Design — Done`  
> **Design freeze:** `MVP-02 Design Approved`  
> **Ngày chốt:** 16/11/2026  
> **Nguồn thiết kế:** [Figma — Mầm Tri Thức Mobile P0](https://www.figma.com/design/AILtutS0GFqe5DRAno8PBI)  
> **Phạm vi duyệt:** Mobile P0 ở 360, 393 và 430px  
> **Ngoài phạm vi freeze:** high-fidelity tablet/desktop, backend, dữ liệu thật và feature ngoài P0

## 1. Quy tắc sử dụng handoff

- Figma là nguồn hình ảnh và prototype; `03-design-system.md` là nguồn token/component; tài liệu này là nguồn screen list, mapping và acceptance criteria.
- Không tự ý đổi layout lớn, điều hướng, token nền tảng hoặc component contract trong lúc implementation.
- Mọi thay đổi sau freeze phải được ghi vào `05-decisions.md` trước khi chỉnh Figma hoặc code.
- Không suy diễn dữ liệu thật từ nội dung minh họa. UI nhận props/view model; component không gọi API hoặc Supabase trực tiếp.
- Phosphor Icons là bộ icon chức năng duy nhất. Google logo là brand asset, không thay bằng icon Phosphor.

## 2. Kết quả review trước Design Freeze

| Hạng mục                    | Kết quả                    | Ghi chú                                                                                   |
| --------------------------- | -------------------------- | ----------------------------------------------------------------------------------------- |
| Màn hình P0                 | Đạt trong phạm vi mobile   | 49 screen/state frames: Auth 8, Onboarding/Profile 9, Child 15, Parent 8, System states 9 |
| Loading/empty/error/success | Đạt                        | Có screen states và success trong Auth/Lesson                                             |
| Disabled                    | Đạt ở component level      | Button, input và control có disabled variant; không cần tạo một màn hình disabled riêng   |
| Responsive                  | Đạt cho mobile 360/393/430 | Tablet/desktop chưa thiết kế high-fidelity và được hoãn có chủ đích                       |
| Auth/Child/Parent flow      | Đạt                        | 5 prototype flows, 26 frame tham gia, 43 reactions, 0 destination hỏng                    |
| Màu                         | Đạt                        | 16 local color variables; pastel chỉ dùng cho surface/selected                            |
| Typography                  | Đạt                        | 9 Inter text styles, hỗ trợ tiếng Việt                                                    |
| Component variants          | Đạt                        | 41 components; states chính đã được tách rõ                                               |
| Text tiếng Việt             | Đạt ở mobile review        | Không cố định chiều cao vùng text động; ưu tiên wrap, không ellipsis tiêu đề quan trọng   |
| Touch target                | Đạt                        | Control tương tác tối thiểu 44×44px                                                       |
| Accessibility               | Đạt ở mức thiết kế         | Focus visible, semantics notes, 200% text example và reduced-motion guidance              |

Lưu ý: kết quả “Đạt” chỉ áp dụng cho artifact thiết kế. Implementation vẫn phải được kiểm tra bằng thiết bị, screen reader, keyboard và build thực tế.

## 3. Cấu trúc Figma và liên kết

Figma có 11 page: Cover, Foundations, Components, Auth, Parent Onboarding, Child Experience, Parent Dashboard, States & Accessibility, Responsive Notes, Prototype Flows và Handoff Notes.

- [File chính](https://www.figma.com/design/AILtutS0GFqe5DRAno8PBI)
- [Responsive notes](https://www.figma.com/design/AILtutS0GFqe5DRAno8PBI?node-id=61-2)
- [Accessibility variants](https://www.figma.com/design/AILtutS0GFqe5DRAno8PBI?node-id=62-2)
- [Prototype flows](https://www.figma.com/design/AILtutS0GFqe5DRAno8PBI?node-id=52-2)
- [PO decisions](https://www.figma.com/design/AILtutS0GFqe5DRAno8PBI?node-id=63-2)
- [Final audit](https://www.figma.com/design/AILtutS0GFqe5DRAno8PBI?node-id=63-46)
- [Route mapping](https://www.figma.com/design/AILtutS0GFqe5DRAno8PBI?node-id=64-2)

## 4. Design tokens bàn giao

### Color

| Token                  | Value                 | Vai trò        |
| ---------------------- | --------------------- | -------------- |
| `color.background`     | `#FFFFFF`             | Nền chính      |
| `color.surfaceNeutral` | `#F7FAF8`             | Nền section    |
| `color.surfaceGreen`   | `#F0F8F1`             | Surface nhẹ    |
| `color.primary`        | `#2F7D52`             | CTA, active    |
| `color.primaryDark`    | `#23613F`             | Pressed/đậm    |
| `color.primaryHover`   | `#276B46`             | Hover web      |
| `color.primarySoft`    | `#DCEFE1`             | Selected/badge |
| `color.textPrimary`    | `#183B29`             | Text chính     |
| `color.textSecondary`  | `#496354`             | Text phụ       |
| `color.textMuted`      | `#708277`             | Metadata       |
| `color.border`         | `#B8D8C0`             | Border/divider |
| `color.borderStrong`   | `#86B995`             | Focus/nhấn     |
| `color.warning`        | `#A66A1F`             | Cảnh báo       |
| `color.error`          | `#B84C4C`             | Lỗi            |
| `color.info`           | `#39749A`             | Thông tin      |
| `color.overlay`        | `rgba(24,59,41,0.16)` | Overlay        |

Success dùng `color.primary`. Không thêm màu feature-local nếu chưa cập nhật design system.

### Typography

| Token            | Inter style |
| ---------------- | ----------- |
| `type.display`   | 32/40, 700  |
| `type.heading1`  | 24/32, 700  |
| `type.heading2`  | 20/28, 700  |
| `type.heading3`  | 18/26, 600  |
| `type.bodyLarge` | 16/24, 400  |
| `type.body`      | 14/21, 400  |
| `type.label`     | 14/20, 600  |
| `type.button`    | 15/20, 600  |
| `type.caption`   | 12/18, 400  |

### Geometry và sizing

- Spacing: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64.
- Radius: 8, 12, 16, 24 và `full=999`.
- Input/button mặc định: cao 50px, pill radius.
- Touch target: tối thiểu 44×44px.
- Icon: 16/20/24px; logo header: 40px; avatar: 32/48/72px.
- Floating bottom navigation: cao 64px, inset trái/phải/dưới 20px.
- Shadow: card `0 2 8 rgba(46,74,56,.08)`; floating `0 6 18 rgba(46,74,56,.12)`.

## 5. Component mapping Figma → code

| Figma/component intent     | Component code đề xuất                                               | Variants/states bắt buộc                                                                |
| -------------------------- | -------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Text styles                | `AppText`                                                            | display, h1–h3, bodyLarge, body, label, button, caption                                 |
| Phosphor icon wrapper      | `Icon`                                                               | size, color, weight, decorative/accessibilityLabel                                      |
| Primary/secondary controls | `Button`                                                             | primary, secondary, tertiary, destructive; default, pressed, focused, disabled, loading |
| Icon-only action           | `IconButton`                                                         | default, pressed, focused, disabled; label bắt buộc                                     |
| Form field                 | `TextInput`                                                          | default, focused, filled, error, disabled; leading/trailing icon                        |
| Password field             | `PasswordInput`                                                      | hidden/visible, error, disabled; Eye/EyeSlash 44px target                               |
| Selection field            | `SelectField`                                                        | closed, open, selected, error, disabled                                                 |
| Binary/single choice       | `Checkbox`, `Radio`                                                  | unchecked, checked, focused, disabled, error                                            |
| Filter                     | `Chip`                                                               | default, selected, disabled                                                             |
| App/page heading           | `Header`, `PageHeader`                                               | default, withBack, child, parent                                                        |
| Main mobile nav            | `BottomNavigation`                                                   | child/parent; active/inactive; 4 items                                                  |
| Layout primitives          | `ScreenContainer`, `ContentContainer`, `Stack`, `Row`                | auth, child, parent, centered; safe-area aware                                          |
| Generic content            | `Card`, `Surface`, `Divider`                                         | default, interactive, highlight, outlined, elevated                                     |
| Learning content           | `LessonCard`, `QuestionCard`, `FeedbackCard`                         | available/current/completed/locked; correct/try-again                                   |
| Parent content             | `ParentInsightCard`                                                  | neutral, positive, attention                                                            |
| Status/progress            | `StatusBadge`, `ProgressIndicator`                                   | text label bắt buộc; linear/step                                                        |
| Identity                   | `Avatar`, `MascotPlaceholder`                                        | sizes; fallback                                                                         |
| System feedback            | `LoadingState`, `EmptyState`, `ErrorState`, `InlineMessage`, `Toast` | screen/section/button và semantic variants                                              |
| Modal surface              | `BottomSheet`                                                        | default, destructive confirm; focus management                                          |

Chỉ tách component mới khi dùng lại ít nhất hai nơi hoặc có state/accessibility contract riêng. Không tạo component sớm cho chart phức tạp, CMS, lesson question type chưa chốt hoặc illustration production.

## 6. User flows bàn giao

1. **Auth:** Login → Register/Verify email hoặc Forgot password → Email sent → Set new password → Success → Login.
2. **Parent onboarding:** Choose child → Create child → Learning goals → Study time → Complete.
3. **Child learning:** Hôm nay/Hành trình → Skill detail → Lesson list → Introduction → Question → Feedback → Complete/Break reminder.
4. **Child library:** Thư viện → Search/filter → Content detail → Lesson.
5. **Parent:** Tổng quan → Child profiles/Report/Settings → Skill/report detail → Support suggestion, limits hoặc privacy.

Auth phải hoàn tất trước khi mở implementation Child Profile.

## 7. Screen list và acceptance criteria

Các tiêu chí chung cho mọi màn hình: dùng token/component đã chốt; vùng chạm ≥44px; không tràn ngang ở 360/393/430; tiếng Việt wrap; trạng thái không chỉ truyền đạt bằng màu; safe area đúng; một CTA chính rõ ràng.

### Auth — 8 màn hình

| Screen                        | Acceptance criteria riêng                                                                                                                                  |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Auth / Login                  | Email + password có label/icon; Eye/EyeSlash; “Quên mật khẩu?” bên phải; CTA login; Google button có brand icon và disabled explanation khi chưa cấu hình. |
| Auth / Register               | Field đúng thứ tự; validation gần field; CTA không enable khi dữ liệu chưa hợp lệ; có đường về login.                                                      |
| Auth / Forgot password        | Một email field; CTA gửi link; giải thích ngắn, không lộ việc email có tồn tại hay không.                                                                  |
| Auth / Email sent             | Hiển thị email đã mask/phù hợp; CTA mở email hoặc quay lại login; resend có cooldown/state.                                                                |
| Auth / Error                  | Thông báo thân thiện, không lộ lỗi kỹ thuật; retry là CTA chính; back action luôn khả dụng.                                                                |
| Auth / Verify email           | Trạng thái chờ/xác nhận rõ; có resend và đổi email; loading được announce.                                                                                 |
| Auth / Set new password       | Hai password fields; quy tắc mật khẩu đọc được; mismatch inline; CTA loading/disabled đúng.                                                                |
| Auth / Password reset success | Xác nhận thành công bằng icon + text; một CTA về login; không dùng confetti/chớp nháy.                                                                     |

### Parent onboarding và Child Profile — 9 màn hình

| Screen                             | Acceptance criteria riêng                                                                               |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Onboarding / Choose child          | Danh sách hồ sơ dễ chạm; CTA thêm trẻ rõ; không hiển thị so sánh/xếp hạng.                              |
| Onboarding / Create child          | Chỉ hỏi dữ liệu tối thiểu; parent ownership rõ; validation inline; không yêu cầu trẻ tự đăng ký.        |
| Onboarding / Learning goals        | Choice card có text + selected indicator; cho phép tiếp tục khi đáp ứng số lựa chọn đã chốt.            |
| Onboarding / Study time            | Lựa chọn thời lượng dễ hiểu; không gây áp lực; giá trị mặc định chờ PO xác nhận.                        |
| Onboarding / Complete              | Tóm tắt ngắn; CTA vào ứng dụng; back/edit vẫn tìm được.                                                 |
| Parent / Child profiles            | Mỗi trẻ có tên/avatar/action rõ; add child là CTA; empty state dẫn tới create child.                    |
| Parent / Edit child profile        | Dữ liệu hiện tại được nạp rõ; save có disabled/loading/success; destructive action tách khỏi CTA chính. |
| Parent Gate / Confirm identity     | Giải thích lý do; input bảo mật; lỗi không tiết lộ credential; có cancel/back.                          |
| Parent / Delete child confirmation | Nêu rõ dữ liệu bị ảnh hưởng; destructive CTA tách biệt; yêu cầu xác nhận chủ động và có cancel.         |

### Child Experience — 15 màn hình

| Screen                        | Acceptance criteria riêng                                                                               |
| ----------------------------- | ------------------------------------------------------------------------------------------------------- |
| Child / Hôm nay               | Một hoạt động đề xuất chính; lời chào ngắn; bottom nav active đúng; không điểm số gây áp lực.           |
| Child / Hành trình            | Thứ tự kỹ năng cơ bản→nâng cao rõ; progress có text alternative; không dùng cấp lớp làm nhãn chính.     |
| Child / Thư viện              | Nội dung dễ quét; search/filter có label; empty result có cách xóa lọc.                                 |
| Lesson / Introduction         | Mục tiêu và thời lượng ngắn; CTA bắt đầu; back không làm mất dữ liệu chưa có.                           |
| Lesson / Question             | Một nhiệm vụ chính; lựa chọn đủ lớn; chưa submit không thể hiện đúng/sai; hỗ trợ đọc dài.               |
| Lesson / Feedback · Try again | Ngôn ngữ không phán xét; giải thích ngắn; CTA thử lại/tiếp tục rõ.                                      |
| Lesson / Feedback · Correct   | Xác nhận bằng icon + text; không chỉ dùng xanh; CTA tiếp tục; motion reduced-safe.                      |
| Lesson / Complete             | Ghi nhận tiến bộ, không xếp hạng; CTA về hành trình/tiếp tục; progress có mô tả.                        |
| Child / Break reminder        | Khuyến khích nghỉ nhẹ nhàng; CTA nghỉ là chính; không dùng cảnh báo gây sợ.                             |
| Child / Profile               | Avatar/tên rõ; action trẻ được phép dùng tách khỏi parent-only action.                                  |
| Child / Skill detail          | Mục tiêu, trạng thái và bài tiếp theo rõ; progress không biểu diễn như điểm cạnh tranh.                 |
| Child / Lesson list           | Available/current/completed/locked có icon + text; item chạm ≥44px.                                     |
| Library / Search and filters  | Search, chip/filter và clear action hoạt động bằng keyboard/screen reader; không lệ thuộc màu selected. |
| Library / Content detail      | Tóm tắt nội dung, thời lượng và CTA bắt đầu; asset có alt/ẩn nếu trang trí.                             |
| Lesson / Pause and exit       | Phân biệt tiếp tục, thoát và lưu tiến độ; focus nằm trong sheet; destructive wording rõ.                |

### Parent Dashboard — 8 màn hình

| Screen                        | Acceptance criteria riêng                                                                           |
| ----------------------------- | --------------------------------------------------------------------------------------------------- |
| Parent / Tổng quan            | Tóm tắt đọc nhanh; ưu tiên hành động hỗ trợ; không so sánh trẻ với người khác.                      |
| Parent / Skill detail         | Giải thích trạng thái bằng ngôn ngữ thường; có gợi ý hành động; chart/progress có text alternative. |
| Parent / Support suggestion   | Một đề xuất thực tế, ngắn; CTA xem/áp dụng; có dismiss/back.                                        |
| Parent / Report overview      | Khoảng thời gian rõ; card có nhãn; không biến dữ liệu thành leaderboard.                            |
| Parent / Weekly report detail | Heading đúng cấp; insight có nguồn thời gian; list dài scroll, không fixed height.                  |
| Parent / Settings             | Nhóm cài đặt dễ quét; mỗi row có label và value; parent-only action được bảo vệ.                    |
| Parent / Study limits         | Giá trị và hậu quả thay đổi rõ; save có loading/success; giới hạn không dùng giọng phạt.            |
| Parent / Privacy and data     | Consent, export/delete và retention dùng từ dễ hiểu; destructive action có confirm/parent gate.     |

### System states — 9 màn hình

| Screen                   | Acceptance criteria riêng                                                                       |
| ------------------------ | ----------------------------------------------------------------------------------------------- |
| State / Loading          | Skeleton/spinner không chớp; announce trạng thái; không khóa back vô lý.                        |
| State / Empty            | Giải thích vì sao trống; một CTA phục hồi; illustration chỉ hỗ trợ.                             |
| State / Error            | Message thân thiện; retry là CTA; mã kỹ thuật chỉ ở log an toàn.                                |
| State / Offline          | Nói rõ đang offline; retry khi có mạng; không hứa đã đồng bộ nếu chưa có cơ chế.                |
| State / Session expired  | Giải thích phiên hết hạn; CTA đăng nhập lại; không mất dữ liệu nhạy cảm vào log.                |
| State / Form validation  | Error gần field, focus field đầu lỗi, summary khi cần; không chỉ đổi border đỏ.                 |
| State / Audio permission | Nêu mục đích trước khi xin quyền; có lựa chọn không dùng audio; parent consent nếu thu dữ liệu. |
| State / Maintenance      | Thời điểm/khả năng thử lại nếu biết; CTA retry; không bịa ETA.                                  |
| State / Update required  | Giải thích lý do; CTA update; chỉ chặn khi chính sách bắt buộc đã được PO xác nhận.             |

## 8. Responsive rules

- Thiết kế theo cột đơn; nội dung co giãn trong safe area.
- 393×852 là frame fidelity; 360px kiểm tra wrap/thiết bị nhỏ; 430px kiểm tra giãn khoảng trắng.
- Padding ngang 16–24px; không dùng width cố định vượt viewport.
- Form/CTA chính full width trong content container; không kéo chữ bằng scale.
- Floating bottom navigation inset 20px và content phải có bottom padding để không bị che.
- Auth landscape/shape được crop có chủ đích; form sheet mới là vùng scroll ưu tiên.
- Khi text size 200%, cho phép tăng chiều cao, wrap label và scroll; không overlap, clip hoặc mất CTA.
- Tablet/desktop high-fidelity chưa được bàn giao. Không tự suy diễn sidebar/grid thành thiết kế đã duyệt.

## 9. Interaction states và accessibility

- Mọi interactive component phải có default, pressed, focused, disabled; control bất đồng bộ có loading.
- Form field có default, focused, filled, error, disabled; error liên kết bằng accessibility description.
- Focus ring dùng `color.borderStrong`, đủ tương phản và không bị clip.
- Icon có nghĩa có accessible label; icon trang trí/mascot ẩn khỏi screen reader.
- Bottom nav item đọc được cả label và selected state.
- Sheet/dialog trap focus trên web, khôi phục focus khi đóng và hỗ trợ Escape khi an toàn.
- Status change quan trọng dùng live region/announcement; không announce liên tục progress trang trí.
- Motion ngắn, dịu; reduced motion loại bỏ translate/scale không cần thiết; không chớp nháy.

## 10. Asset list

### Cần chuẩn bị trước production

- Logo chính thức SVG, logo monochrome và quy tắc clear space.
- Mascot mặc định cùng ít nhất 4 avatar/cảm xúc được duyệt.
- Auth landscape tách lớp hoặc SVG/PNG tối ưu, không chứa text/form bên trong ảnh.
- Illustration loading/empty/error/offline/maintenance/update theo cùng art direction.
- Thumbnail bài học Tiếng Việt P0 đã được content review.
- Illustration cho câu hỏi đã được chuyên môn duyệt.
- Google brand icon đúng guideline nếu Google Sign-In được bật.

### Quy tắc asset

- SVG ưu tiên cho logo/icon/shape; PNG/WebP cho raster cần thiết.
- Có kích thước 1x/2x/3x nếu raster dùng native.
- Không nhúng text nghiệp vụ vào ảnh.
- Asset trang trí có alt rỗng/ẩn; asset mang nghĩa cần mô tả ngắn.

## 11. Phần chưa thiết kế

- Tablet và desktop high-fidelity.
- Toán/Tiếng Anh P1/P2.
- Lesson/CMS production, các question type đầy đủ và quy trình biên tập.
- Asset logo/mascot/illustration production cuối cùng.
- Offline sync production và conflict recovery.
- Analytics nhiều tuần, export báo cáo và chart nâng cao.
- Motion specification chi tiết ngoài reduced-motion guidance.

## 12. Quyết định cần Product Owner xác nhận

1. Logo và mascot production chính thức.
2. Google Sign-In có thuộc MVP-02 hay tiếp tục disabled.
3. Thời lượng học mặc định và ngưỡng nhắc nghỉ.
4. Có sử dụng micro/voice data hay không; consent, retention và deletion tương ứng.
5. Cơ chế xóa hồ sơ và dữ liệu trẻ.
6. Bộ nội dung Tiếng Việt P0 được phép phát hành.
7. Phạm vi báo cáo phụ huynh trong MVP.
8. Chính sách maintenance và bắt buộc update.

## 13. Definition of ready cho implementation

- Developer đọc `AGENTS.md`, `01-product.md`, `02-architecture.md`, `03-design-system.md`, `05-decisions.md`, `06-implementation-plan.md` và tài liệu này.
- Đối chiếu code hiện tại trước khi sửa; không mặc định baseline đã khớp freeze.
- Lập danh sách file cần tạo/sửa và câu hỏi còn thiếu.
- Triển khai theo nhóm nhỏ, bắt đầu từ Auth; Child Profile bị khóa cho tới khi Auth pass.
- Mỗi nhóm phải có typecheck, lint, format, test/build phù hợp, responsive QA và bằng chứng trong `docs/evidence/`.

**Trạng thái:** Design Handoff đã được Product Owner chấp thuận. Auth implementation hiện đã có các route/state và luồng chính trong code; việc đóng Chặng 1 vẫn ở trạng thái review vì evidence responsive/accessibility và xác nhận cấu hình Supabase chưa được lưu đầy đủ. Chặng kế tiếp dự kiến là chốt hồ sơ trẻ, nhưng chưa mở schema/migration trước khi chốt ownership, RLS và xóa dữ liệu.
