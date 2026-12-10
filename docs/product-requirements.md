> **Bản hiện hành (10/12/2026):** các quyết định trong mục “Quyết định tái khởi tạo V1” ở cuối tài liệu là nguồn chuẩn mới nhất. Nội dung kiến trúc Supabase/PostgreSQL và luồng V1 cũ bên dưới/ở các mục trước chỉ giữ làm lịch sử khi có mâu thuẫn.

# Trạng thái thư mục làm việc (10/12/2026)

## Khảo sát lại định hướng sản phẩm — quyết định của chủ dự án (10/12/2026)

**Tình trạng:** quyết định phạm vi nghiên cứu và bản thử, chưa phải yêu cầu triển khai được nghiệm thu. Các đoạn V1 bên dưới phản ánh sản phẩm cũ đã xóa khỏi thư mục làm việc; nếu mâu thuẫn thì dùng phần khảo sát này để soạn đặc tả mới.

| Vấn đề               | Quyết định đã xác nhận                                                                                                                                                                                                        | Còn phải xác minh                                                                                                                                                                             |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Lộ trình học         | Xây khung kỹ năng cả Tiếng Việt và Toán từ nền tảng đến đầu ra lớp 5; trẻ đi theo kỹ năng, không hiển thị nhãn lớp như thước đo.                                                                                              | Chưa có ngân hàng bài và chuẩn chuyển kỹ năng được giáo viên duyệt.                                                                                                                           |
| Bản thử đầu          | Chỉ biên soạn và triển khai bài học **Tiếng Việt** trước; lộ trình bắt đầu với trẻ **5–6 tuổi** ở giai đoạn mầm non, trước khi học đọc, viết lớp 1. Bài đầu không yêu cầu trẻ biết chữ, âm hoặc vần.                          | Chưa chốt tập kỹ năng, số bài và thứ tự bài thử.                                                                                                                                              |
| Người dùng thử       | Nhóm tiếp cận ban đầu có thể gồm trẻ lớp 1 đang học đọc; **mọi trẻ bắt đầu ứng dụng đều làm khảo sát năng lực** để được đề xuất điểm vào phù hợp, kể cả trẻ chưa nghe/nói được tiếng Việt.                                    | Chưa có số gia đình tham gia; cần thiết kế khảo sát đủ ngắn, không dựa vào khả năng đọc và có cách xử lý khi trẻ chưa hiểu nhiệm vụ.                                                          |
| Hai tín hiệu giá trị | Trẻ **chủ động muốn học tiếp**; phụ huynh **hiểu con vướng ở đâu**.                                                                                                                                                           | Cần thống nhất cách quan sát/ghi nhận hai tín hiệu, không tự gán điểm năng lực.                                                                                                               |
| Cách sử dụng         | Phụ huynh **hướng dẫn ngắn bằng ngôn ngữ gia đình lúc bắt đầu** và cho trẻ xem cách thao tác; sau đó trẻ tự học qua hình, hành động mẫu và âm thanh tiếng Việt. Sản phẩm hỗ trợ cả trẻ chưa nghe và chưa nói được tiếng Việt. | Cần chốt lời hướng dẫn phụ huynh và thời điểm gọi phụ huynh quay lại; đánh giá nói kết hợp nhận xét phụ huynh và ghi âm, nhưng chưa chốt ai nghe/chấm bản ghi, sự đồng ý và thời hạn lưu/xóa. |

**Ràng buộc đã nêu trước đó:** Một buổi dự kiến 15–30 phút; trẻ có thể học một mình hoặc cùng phụ huynh; khi vướng, nghe lại và nhận gợi ý trước, sau đó mới mời cha mẹ; phụ huynh xem câu trẻ sai và mức hỗ trợ đã dùng. Đây là mong muốn cần thử thực tế, chưa phải bằng chứng hiệu quả.

**Điều chỉnh sau phản hồi của chủ dự án:** Không lấy “đang học đọc ở lớp 1” làm điều kiện vào bài đầu. Hành trình bắt đầu ở giai đoạn mầm non bằng hoạt động nghe, nói, nhìn tranh, thao tác với đồ vật và làm quen sách/chữ; sau đó mới nối tới học đọc, viết lớp 1. Thiết kế hoạt động đầu không cần đọc đề hoặc nhận chữ để bắt đầu.

**Xác nhận tiếp theo:** Nhóm mở đầu 5–6 tuổi có thể chưa hiểu lời nói tiếng Việt và chưa nói được tiếng Việt. Bài đầu cần cho trẻ hiểu nhiệm vụ qua làm mẫu trực quan, tranh và hành động, có lặp âm thanh tiếng Việt gắn với vật/ngữ cảnh; không dùng câu hỏi đọc chữ hoặc chỉ dẫn nói tiếng Việt làm cổng bắt buộc. Nếu phụ huynh cần chọn ngôn ngữ hỗ trợ hoặc giúp trẻ lần đầu, phải thiết kế rõ bước này thay vì tuyên bố trẻ tự học hoàn toàn từ giây đầu tiên.

**Quyết định onboarding:** Chọn phương án A: ứng dụng hiển thị chỉ dẫn ngắn để phụ huynh giải thích bằng ngôn ngữ đang dùng trong gia đình, làm mẫu thao tác, rồi giao thiết bị cho trẻ tự học. Không yêu cầu ứng dụng tự dịch mọi bài sang một ngôn ngữ gia đình chưa xác định. “Tự học” tính từ sau bước làm quen này; trẻ vẫn có thể gọi phụ huynh khi đã nghe lại và thử gợi ý. Ghi rõ đây là luồng cần thử với gia đình thực tế, chưa có bằng chứng trẻ hiểu cách thao tác chỉ sau một lần hướng dẫn.

### Khảo sát đầu vào và chuyển về kỹ năng nền tảng — quyết định 10/12/2026

- **Mọi trẻ** làm một khảo sát khi bắt đầu ứng dụng để xác định kỹ năng đã có và điểm bắt đầu phù hợp; khảo sát không được lấy tuổi/lớp làm kết quả năng lực. Cần tách khả năng nghe hiểu, nói, nhận biết chữ, đọc và viết, vì trẻ có thể mạnh một phần nhưng yếu phần khác. Khảo sát mở đầu dùng hình, thao tác mẫu và âm thanh; phụ huynh trợ giúp giải thích cách chơi, không làm hộ câu khảo sát.
- Khi trẻ không làm được một hoạt động sau hướng dẫn và gợi ý, hệ thống đưa trẻ tới **kỹ năng tiên quyết cụ thể** của hoạt động đó; trẻ thực hành kỹ năng nền tảng rồi thử lại hoạt động ban đầu bằng câu mới. Không chỉ giảm độ khó ngẫu nhiên hoặc lặp lại nguyên câu đã lộ đáp án. Quan hệ tiên quyết phải được chuyên môn duyệt; chưa chốt số lần sai hay thuật toán tự động.
- Kỹ năng nói có **hai dạng bằng chứng** theo lựa chọn của chủ dự án: phụ huynh nghe và ghi nhận xét; ứng dụng cho ghi âm giọng trẻ. Chưa được mặc định bản ghi âm là kết quả chấm tự động hay thay thế nhận xét của người lớn. Luồng ghi âm cần xin đồng ý từ phụ huynh, cho biết mục đích và có cách xem/xóa; chưa chốt có lưu bản ghi hay xử lý trên thiết bị.
- Điểm vào khảo sát là **đề xuất có thể điều chỉnh** nếu phụ huynh thấy không phù hợp. Chưa đặt nhãn “đạt lớp X”, không đồng nhất một bài kiểm tra ngắn với đánh giá của trường.

**Tiêu chí nghiệm thu bổ sung cho đặc tả (chưa hoàn thành):** có bảng mục tiêu khảo sát theo từng mạch, các câu không cần đọc chữ ở đầu vào, quy tắc chuyển tới kỹ năng tiên quyết và quay lại, quyết định về ghi âm và vòng đời dữ liệu, cùng cách phụ huynh kiểm tra/điều chỉnh điểm bắt đầu.

### Chốt thu thập yêu cầu cho bản nội bộ — 10/12/2026

| Chủ đề                   | Quyết định                                                                                                                                                                                                                                                                                                       |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Độ dài khảo sát          | Cho phụ huynh chọn **khảo sát ngắn** hoặc **khảo sát đầy đủ**. Giải thích ngắn rằng khảo sát đầy đủ có thể cho ứng dụng thêm bằng chứng để đề xuất điểm bắt đầu sát hơn; không hứa độ chính xác tuyệt đối. Chưa chốt số phút/câu.                                                                                |
| Bỏ qua khảo sát          | Phụ huynh có thể chọn **không khảo sát và bắt đầu từ đầu**. Ứng dụng đưa trẻ vào kỹ năng nền tảng đầu tiên; không suy đoán trình độ. Phụ huynh có thể mở khảo sát sau từ khu vực phụ huynh.                                                                                                                      |
| Trẻ chưa biết tiếng Việt | Ứng dụng hướng dẫn bằng hình, hoạt ảnh/thao tác mẫu và âm thanh tiếng Việt gắn ngữ cảnh; không yêu cầu trẻ đọc chữ hay hiểu chỉ dẫn tiếng Việt để trả lời câu đầu. Phụ huynh làm quen thao tác ban đầu bằng ngôn ngữ gia đình theo quyết định trước.                                                             |
| Bài Tiếng Việt đầu tiên  | Chủ dự án giao chuyên gia đề xuất theo chương trình chính thức và chuỗi kỹ năng tiên quyết. Hướng mặc định: tiếp nhận ngôn ngữ qua nghe, chú ý âm thanh và ghép âm với vật/hành động có nghĩa trước khi yêu cầu trẻ nói hoặc nhận diện chữ. Đây là đề xuất chuyên môn để phân tích, chưa phải nội dung đã duyệt. |
| Mục tiêu phát hành       | Bản đầu **chỉ dùng và kiểm thử nội bộ**, chưa phát hành cho nhóm phụ huynh bên ngoài. “Kiểm thử nội bộ” gồm kiểm tra luồng, nội dung, giao diện, dữ liệu và acceptance criteria; không tuyên bố đã xác nhận hiệu quả với người dùng thật.                                                                        |
| Ghi nhận kỹ năng nói     | Phụ huynh nghe trẻ và ghi nhận xét; có thể dùng ghi âm theo quyết định đã nêu, nhưng việc có lưu bản ghi, ai truy cập và khi nào xóa phải được chốt trong thiết kế dữ liệu trước khi triển khai tính năng này.                                                                                                   |

## Quy trình SDLC đã chốt

Thực hiện theo thứ tự **Thu thập yêu cầu → Phân tích → Thiết kế → Hiện thực → Kiểm thử → Phát hành**. Chủ dự án muốn đánh giá tính hợp lý của nội dung bằng thẩm định chuyên môn trong quá trình làm; nghiên cứu người dùng không phải cổng bắt buộc để tiếp tục. Phạm vi trước mắt là hoàn chỉnh tài liệu và xây dựng bản dùng nội bộ. Mỗi chặng phải có đầu ra/tiêu chí rõ ràng trước khi chuyển chặng; các giả định và giới hạn chuyên môn cần được ghi trong tài liệu.

**Thu thập yêu cầu hiện đã có đủ quyết định sơ bộ để chuyển sang phân tích.** Các điểm còn mở không chặn phân tích: thời lượng/số câu của hai kiểu khảo sát; cấu trúc kỹ năng đầu vào; chính sách lưu và xóa âm thanh; nội dung và đáp án cụ thể của bài học mở đầu. Chặng phân tích sẽ đề xuất các lựa chọn này cùng lý do và tác động để chủ dự án xem xét.

**Đầu ra phân tích/thiết kế nội dung đầu tiên:** [learning-design-v1.md](learning-design-v1.md) đề xuất khảo sát ngắn/đầy đủ, hồ sơ kỹ năng riêng, luật gợi ý quay về kỹ năng tiên quyết và chuỗi sáu hoạt động Tiếng Việt mở đầu. Đây là đặc tả nội bộ cần rà soát chuyên môn; chưa phải nội dung đã phát hành hay xác nhận hiệu quả.

**Tiêu chí nghiệm thu cho giai đoạn xác định yêu cầu:** (1) có tập kỹ năng Tiếng Việt lớp 1 ưu tiên kèm trang nguồn, tiên quyết, hoạt động và bằng chứng học; (2) mô tả luồng tự học và luồng phụ huynh xem lỗi; (3) có cách ghi nhận hai tín hiệu giá trị ở trên với gia đình thử; (4) có người chuyên môn duyệt nội dung trước phát hành. Chưa có tiêu chí nào được đánh dấu hoàn thành chỉ nhờ bản tóm tắt quyết định này.

Theo yêu cầu của chủ dự án, mã nguồn và các thành phần chạy ứng dụng tại máy đã bị xóa; chỉ giữ tài liệu, README, AGENTS.md và metadata Git cục bộ. Những mô tả V1 và bằng chứng nghiệm thu bên dưới là **tư liệu lịch sử/định hướng**, không phải trạng thái một ứng dụng đang chạy. Chưa có commit hoặc push xóa mã nguồn lên GitHub.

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

Nội dung nguồn đã biên tập ở `content/vi/` được giữ làm provenance cho các bài đã phát hành; script `tools/validate-content.mjs` kiểm tra cấu trúc nguồn. Đường nhập/publish bằng admin UI/API được hoãn; xem `future-ideas.md`.

## Giao diện và code

- Mobile-first, web responsive. Heading có logo; 4 mục điều hướng: Trang chủ, Bài học, Thống kê, Cài đặt. Mobile bottom navigation, desktop sidebar.
- Token và quy tắc component nằm tại `design-system.md`; component dùng Phosphor Icons, nút/vùng chạm ít nhất 44 px, trạng thái loading/empty/error rõ.
- [Figma V1 redesign](https://www.figma.com/design/AILtutS0GFqe5DRAno8PBI?node-id=100-11) có frame Auth, Trang chủ, Bài học, player, Thống kê và Cài đặt. Chưa xác nhận pixel fidelity; implementation cần đối chiếu frame và QA runtime.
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

Các mục ngoài V1 và cách triển khai sau nằm trong `future-ideas.md`. Bằng chứng kiểm tra mới nằm trong `evidence/`.

## Quyết định tái khởi tạo V1 — 10/12/2026

Phần này là quyết định mới nhất cho lần tái khởi tạo; các mô tả kiến trúc Supabase/PostgreSQL cũ trong tài liệu lịch sử không còn áp dụng cho lần triển khai mới.

- Khởi tạo lại source code từ baseline sạch; không khôi phục nguyên trạng code ứng dụng cũ.
- Giữ tài liệu sản phẩm, thiết kế, prototype và nguồn học liệu đã được xác nhận; chỉ tạo lại phần source/build cần cho ứng dụng.
- Client: Expo + React Native + Expo Router + TypeScript, mục tiêu web, iOS và Android.
- Backend: Node.js + TypeScript trên VPS. Database: MariaDB trên VPS. Web deploy Cloudflare Pages.
- Đăng nhập: Google OAuth và email/mật khẩu; backend tự xây auth trên Node.js/MariaDB.
- Một tài khoản phụ huynh cho một trẻ; người lớn quản lý tài khoản. Ngày sinh chính xác chỉ được thu sau khi ghi rõ mục đích cá nhân hóa, consent, quyền truy cập và lịch xóa.
- V1 tập trung Tiếng Việt, hành trình kỹ năng, bài học có đáp án xác định, lưu tiến độ và báo cáo phụ huynh. Không có AI chat/runtime, ghi âm, bài mở, thanh toán, offline, Toán/Tiếng Anh hay nhiều trẻ/tài khoản.
- Nội dung AI phải được người phụ trách duyệt trước khi xuất bản.
- Đăng ký công khai là mục tiêu; chỉ bật sau khi auth, quyền dữ liệu, xóa dữ liệu, HTTPS, backup/restore và smoke test đạt. Nếu chưa đạt, dùng staging/pilot giới hạn.
- Thời hạn nước rút: 7 ngày; ưu tiên luồng web end-to-end an toàn trước, mobile phải qua build/smoke test riêng mới được tính hoàn tất.

### Tiêu chí nghiệm thu cho lần tái khởi tạo

1. Project mới cài và chạy local theo README, không cần source cũ.
2. FE gọi API Node.js; API truy cập MariaDB qua repository/adapter, không có truy cập DB từ component.
3. Phụ huynh đăng nhập và tạo đúng một hồ sơ trẻ; backend kiểm tra quyền sở hữu.
4. Trẻ xem bài đã duyệt, làm bài, lưu/tiếp tục tiến độ; phụ huynh xem kết quả thật.
5. Typecheck, lint, test, build và responsive check pass; bằng chứng được ghi trong docs.
6. Staging có HTTPS, MariaDB không public trực tiếp, backup/restore được thử.
7. Public signup chỉ bật khi toàn bộ release gate đạt.

## Chặng khởi tạo source - 10/12/2026

Phạm vi, phụ thuộc và acceptance criteria: `architecture.md`. FE có màn hình khởi động gọi API; backend có health/readiness và pool MariaDB. Các tiêu chí V1 về auth, học liệu, hồ sơ và tiến độ chưa hoàn thành trong chặng này.

## Công cụ và xử lý lỗi được bổ sung

Yêu cầu: xử lý lỗi tập trung; Redux Toolkit/RTK Query, React Hook Form + Zod và NativeWind/Tailwind. Phạm vi chi tiết và tiêu chí bổ sung trong decisions.md ngày 10/12/2026. Redux Toolkit thay Zustand; RTK Query thay lựa chọn TanStack Query để tránh hai cơ chế quản lý dữ liệu server.

## JWT

Auth sử dụng access token JWT 15 phút và refresh token có rotation/thu hồi. Chi tiết quyết định JWT ngày 10/12/2026 trong decisions.md.

## Milestone auth email/password — 10/12/2026

- Mục tiêu/người dùng: phụ huynh pilot đăng nhập, khôi phục phiên, vào trang sau đăng nhập và đăng xuất an toàn trên web.
- Quyết định: access token chỉ ở bộ nhớ; web refresh bằng cookie HttpOnly; rotation chấp nhận cùng refresh token trong cửa sổ ngắn để request đồng thời trả cùng token kế tiếp. Sau cửa sổ, reuse thu hồi phiên. Native cần SecureStore trước khi coi là hỗ trợ.
- Giả định/phụ thuộc: schema auth hiện có; API và web cùng site/origin cấu hình; tài khoản pilot tạo riêng.
- Phạm vi: login/logout, refresh, guard phiên; ngoài phạm vi: Google OAuth, signup, recovery, nội dung học.
- Acceptance: login đúng/sai qua API và UI; JWT sai/hết hạn và session thu hồi bị chặn; web reload khôi phục phiên; refresh đồng thời không đăng xuất; logout xóa cookie/cache và back/reload không vào route bảo vệ; typecheck/lint/test/build và responsive được ghi bằng chứng. Native SecureStore phải được xác minh riêng.

## Milestone đăng ký pilot email/password — 10/12/2026

- Mục tiêu/người dùng: phụ huynh tạo tài khoản pilot ở local hoặc staging đã kiểm soát, rồi vào phiên học.
- Quyết định: `SIGNUP_ENABLED=true` chỉ mở đăng ký ngoài production; mặc định tắt. Production luôn từ chối signup dù biến được bật. Mật khẩu tối thiểu 8 ký tự. Email chưa xác minh và không có email notification ở milestone này.
- Giả định/phụ thuộc: bảng `parents` và `auth_sessions` hiện có; backend dùng MariaDB và JWT secret từ `.env`, không thêm schema hay secret mới.
- Phạm vi: email, mật khẩu + xác nhận, validate, giới hạn tốc độ theo IP/email, tạo phụ huynh/session trong transaction, set refresh cookie và access token, chuyển sang Trang chủ sau đăng ký. Ngoài phạm vi: public signup, email verification, Google OAuth, recovery, hồ sơ trẻ.
- Acceptance: signup bị chặn mặc định/trong production; email chuẩn hóa, mật khẩu 8–256 ký tự, xác nhận khớp; duplicate email không tạo session và thông báo an toàn; login tiếp được sau signup; test API với MariaDB thật dọn account; UI qua Chrome theo frame Auth Register, validation/loading/error; typecheck/lint/test/build/responsive và evidence được ghi.

## Milestone xác thực email sau đăng ký — 10/12/2026

- Mục tiêu/người dùng: phụ huynh đăng ký bằng email thật và xác nhận quyền kiểm soát hộp thư trước khi đăng nhập.
- Quyết định: đăng ký tạo tài khoản chưa xác thực, không cấp phiên; gửi liên kết xác thực một lần, hết hạn sau 30 phút. Đăng nhập chặn tài khoản chưa xác thực; email đã xác thực mới được cấp phiên. Có thể yêu cầu gửi lại với giới hạn tốc độ và phản hồi không tiết lộ tài khoản tồn tại.
- Giả định/phụ thuộc: migration thêm trạng thái cần xác thực và bảng token; SMTP host/port/user/password/from và URL web phải được cấu hình ở backend `.env` để gửi email thật. Chưa có dịch vụ SMTP nên chưa thể nghiệm thu giao nhận ngoài Internet.
- Phạm vi: gửi email xác thực, xác nhận token, gửi lại, UI chờ xác thực và xử lý link; ngoài phạm vi: quên mật khẩu, Google OAuth, public signup production.
- Acceptance: không có session trước xác thực; token sai/hết hạn/replay bị từ chối; gửi lại có rate limit; login sau xác thực hoạt động; lỗi SMTP không cấp quyền; test API với MariaDB và SMTP test, UI, typecheck/lint/build và bằng chứng.

## Milestone khôi phục mật khẩu qua email — 10/12/2026

- Mục tiêu/người dùng: phụ huynh mất mật khẩu yêu cầu email chứa liên kết đặt mật khẩu mới.
- Quyết định: phản hồi yêu cầu luôn chung để không dò email; token ngẫu nhiên, chỉ lưu hash, một lần, hết hạn sau 30 phút; đặt mật khẩu mới tối thiểu 8 ký tự; thu hồi mọi auth session sau khi đổi mật khẩu.
- Giả định/phụ thuộc: SMTP đang cấu hình; migration bổ sung bảng token khôi phục; URL web lấy từ cấu hình hiện hành.
- Phạm vi: form yêu cầu qua email, gửi thư, trang đặt lại, rate limit theo IP/email, token hết hạn/replay, thu hồi phiên; ngoài phạm vi: thay đổi chính sách mật khẩu hoặc xác thực đa yếu tố.
- Acceptance: email đã nhận được; không tiết lộ tài khoản tồn tại; token sai/hết hạn/dùng lại bị chặn; mật khẩu mới cho phép login và mật khẩu cũ bị từ chối; phiên cũ bị thu hồi; kiểm thử MariaDB, SMTP thật và UI, typecheck/lint/build, ghi bằng chứng.

## Milestone Google sign-in và liên kết tài khoản — 10/12/2026

- Mục tiêu/người dùng: phụ huynh đăng nhập bằng Google trên màn Auth hiện có; tài khoản email/password trùng địa chỉ đã xác minh được nối vào cùng parent.
- Quyết định: xác minh chữ ký ID token, issuer, audience, expiry và `email_verified` ở backend; dùng Google `sub` làm khóa provider duy nhất. Chỉ tìm/ghép theo email khi Google xác nhận đã verify; không tạo parent/session thứ hai. Tài khoản chưa có sẽ tạo parent Google-only; không lưu Google access/refresh token.
- Giả định/phụ thuộc: cần OAuth Client ID phù hợp web/iOS/Android từ Google Cloud Console và cấu hình ở `.env`; backend xác minh audience allowlist. Redirect URI/scheme tuân theo Expo AuthSession.
- Phạm vi: nút Google theo frame Figma `Auth / Login` node `2:2`, xác minh token và transaction link/create/login; ngoài phạm vi: Gmail API, lấy quyền gửi mail bằng OAuth, Google Workspace domain restriction.
- Acceptance: token sai/hết hạn/audience sai và email chưa verify bị từ chối; email trùng đã xác minh liên kết cùng parent, Google `sub` duy nhất; Google-only đăng nhập được; login/password, forgot/reset, typecheck/lint/build và UI web/mobile cấu hình được xác minh; ghi hạn chế nếu chưa có OAuth client ID/thiết bị.

Trạng thái: backend và client ID chưa thể kiểm chứng thật cho đến khi cấu hình Google OAuth; không được tính nghiệm thu end-to-end trước khi có đủ client IDs.
