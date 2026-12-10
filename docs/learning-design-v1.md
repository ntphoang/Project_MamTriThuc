# Thiết kế khảo sát đầu vào và chuỗi Tiếng Việt mở đầu

Trạng thái: **đặc tả thiết kế nội bộ, cần rà soát trước khi đưa vào sản phẩm**. Phạm vi là trẻ 5–6 tuổi, kể cả trẻ chưa hiểu/nói tiếng Việt; phụ huynh hướng dẫn ngắn cách dùng bằng ngôn ngữ gia đình, sau đó trẻ tự học. Không phải đánh giá phát triển, chẩn đoán, xếp lớp hay xác nhận hoàn thành chương trình.

## Căn cứ và giới hạn

- Chương trình mầm non hiện hành có hoạt động phát triển ngôn ngữ như nghe lời nói, giao tiếp, kể chuyện, xem sách và làm quen chữ; phần PDF được cung cấp có OCR không rõ. Truy vết và giới hạn đọc ở [curriculum-skill-matrix.md](curriculum-skill-matrix.md), phần nền tảng trước lớp Một.
- Chương trình Tiếng Việt lớp 1 bắt đầu với âm, vần, tiếng, từ, câu; đọc hiểu câu hỏi đơn giản; viết chữ/câu và nghe nói. Nguồn: `0-ct-ngu-van.pdf`, trang PDF 18–21; xem ma trận kỹ năng.
- Chuỗi hỗ trợ trẻ chưa biết tiếng Việt là **thiết kế bổ sung của sản phẩm**, không thể tuyên bố là lộ trình bắt buộc hoặc chuẩn đầu ra riêng của Bộ. Cần tách “trẻ chưa có cơ hội học tiếng Việt” khỏi “trẻ không đạt năng lực”.

## Kết quả học tập mục tiêu của chặng mở đầu

Trẻ dần có thể: (1) chú ý/nghe một từ tiếng Việt trong ngữ cảnh; (2) ghép từ đã nghe với vật, tranh hoặc hành động; (3) hiểu chỉ dẫn một bước có hỗ trợ; (4) chủ động dùng cử chỉ, chọn hình, âm thanh hoặc từ để phản hồi; (5) chuyển sang làm quen âm và chữ khi đã có nền nghe hiểu và điều kiện phù hợp. Chọn hình đúng đo nhận biết từ tiếp nhận, **không chứng minh trẻ đã phát âm/nói được từ**.

## Luồng khảo sát đầu vào

### Bước chung trước các lựa chọn điểm bắt đầu

1. Phụ huynh chọn hồ sơ tuổi 5–6 và báo cáo sơ bộ mức tiếp xúc tiếng Việt: `chưa/hiếm khi nghe`, `nghe nhưng ít hiểu`, `hiểu một số từ/câu`, `đã giao tiếp`. Đây là thông tin bối cảnh do gia đình cung cấp, không phải kết luận của hệ thống.
2. Chỉ dẫn phụ huynh bằng văn bản ngắn: giải thích cách chơi bằng ngôn ngữ gia đình, làm mẫu **một câu không tính vào kết quả**, không dịch/nhắc đáp án ở câu khảo sát; sau đó để trẻ thao tác.
3. Trẻ được xem biểu tượng loa, nghe thử, chạm thử và thấy thông báo “có thể nghỉ/dừng”. Không kiểm tra đọc chữ, gõ bàn phím hay nói tiếng Việt để mở khảo sát.
4. Phụ huynh chọn một trong ba cách: **Khảo sát ngắn**, **Khảo sát đầy đủ**, hoặc **Bỏ qua khảo sát, bắt đầu từ đầu**. Không hiển thị lời hứa “chính xác hơn”; nói rõ khảo sát đầy đủ lấy thêm bằng chứng ở nhiều kỹ năng và có thể giúp chọn điểm bắt đầu phù hợp hơn.

### Bắt đầu từ đầu không khảo sát

- Đi thẳng tới TV-P0-01 ở kỹ năng nền “ghép âm thanh tiếng Việt với hình/vật quen thuộc”. Không gắn nhãn trình độ hay lưu câu chưa làm như câu sai.
- Trong bài học, quan sát mức gợi ý và câu chuyển giao bình thường để cá nhân hóa bước tiếp theo; nói với phụ huynh đây là tiến trình học từ nền, chưa có hồ sơ khảo sát ban đầu.
- Phụ huynh có thể mở khảo sát từ trang phụ huynh bất cứ lúc nào. Nếu làm sau, kết quả được ghi với ngày khảo sát và không xóa tiến độ học đã có.
- Giao diện phân biệt rõ `chưa khảo sát` với `đang làm quen` hoặc `chưa làm được`; việc bỏ qua không tạo trạng thái thất bại.
### Khảo sát ngắn — sàng lọc điểm bắt đầu

Mục đích: chọn nhánh học ban đầu, không kết luận toàn diện. Mục tiêu khoảng 6–8 hoạt động; cho phép nghỉ, tiếp tục hoặc dừng. Đây là mục tiêu thiết kế, cần thử thời lượng trên prototype.

| Hoạt động | Cách đưa ra | Ghi nhận |
| --- | --- | --- |
| Làm quen thao tác | Mẫu minh họa không chấm: chạm biểu tượng loa, chạm hình theo hoạt ảnh. Phụ huynh có thể hướng dẫn bằng ngôn ngữ gia đình. | Cần trợ giúp thao tác hay không; không tính là năng lực tiếng Việt. |
| Vốn tiếp nhận từ quen thuộc | Phát từ tiếng Việt + tranh 2–3 vật; một ví dụ có mẫu, sau đó dùng vật khác. Chọn vị trí đáp án ngẫu nhiên. | Đúng/sai, nghe lại, xem mẫu/gợi ý, câu mới độc lập. |
| Hiểu động từ đơn giản | Phát từ hành động + hoạt ảnh (ví dụ “ngủ”, “ăn”); chọn tranh thể hiện hành động. | Phân biệt vốn từ hành động với vốn từ đồ vật. |
| Hiểu chỉ dẫn một bước | Mô phỏng “chạm vào …” bằng âm thanh, không chữ; nhiệm vụ có hỗ trợ hình trực quan rồi đổi hình. | Trẻ làm theo sau mẫu, sau nghe lại hay tự làm. Nếu chưa quen giao diện, kết quả không dùng để suy diễn hiểu ngôn ngữ. |
| Phản hồi biểu đạt | Mời trẻ nói từ nếu muốn; phụ huynh ghi nhận `tự nói / nhắc lại sau mẫu / dùng cử chỉ / chưa muốn nói`. | Nhận xét phụ huynh; trẻ không bị buộc thu âm để hoàn tất. |

### Khảo sát đầy đủ — hồ sơ theo kỹ năng

Mở rộng từ khảo sát ngắn, khoảng 12–16 hoạt động chia thành cụm có nút nghỉ. Các con số là **đề xuất để thiết kế prototype**, chưa phải ngưỡng đã kiểm chứng. Bổ sung: lặp từ ở ngữ cảnh/tranh khác; phân biệt vật với hành động; chọn tranh sau câu ngắn có hỗ trợ; làm theo chỉ dẫn có một rồi hai yếu tố khi trẻ đã hiểu thao tác; phân biệt chú ý nghe âm giống/khác bằng mẫu phi từ vựng; nhận biết sách/tranh và hướng xem; tiếp xúc với chữ cái chỉ như thông tin nền, không làm điều kiện bắt đầu học nói/nghe. Ghi đủ cơ hội trẻ được nghe mỗi mục tiêu từ vựng.

### Quy tắc đề xuất điểm bắt đầu

- Mỗi kỹ năng giữ trạng thái riêng: `chưa có đủ bằng chứng`, `đang làm quen`, `đang luyện`, `có thể thử kỹ năng kế tiếp`. Không gộp thành một điểm “trình độ Tiếng Việt”.
- Chỉ tính câu sau ví dụ mẫu là bằng chứng khảo sát; câu phụ huynh làm hộ hoặc đáp án đã lộ không tính độc lập.
- Câu đúng sau nghe lại/gợi ý lưu riêng với câu đúng không trợ giúp. Đổi vị trí đáp án, tranh và câu thử để giảm đoán may.
- Nếu phụ huynh báo trẻ chưa tiếp xúc tiếng Việt, dữ liệu hiện tại gợi ý bắt đầu ở nhánh **làm quen từ qua âm thanh–vật/hành động**, dù một số thao tác tranh có đúng/sai. Không kéo trẻ vào đọc chữ chỉ vì chọn tranh đúng.
- Nếu thao tác mẫu chưa được hiểu, đề nghị phụ huynh hướng dẫn lại giao diện; không coi là thất bại ngôn ngữ. Cho phép phụ huynh sửa điểm bắt đầu.
- Kết quả phụ huynh xem là mô tả hành vi trong phiên: “cần nghe lại”, “chọn đúng khi có hình mẫu”, “tự làm đúng câu mới”; tránh nhãn giỏi/yếu hoặc chẩn đoán.

## Chuỗi bài học Tiếng Việt mở đầu

Mỗi bài 3–6 phút là **một hoạt động trong buổi 15–30 phút**, không mặc định toàn buổi chỉ có một bài. Cấu trúc: chào/nhắc mục tiêu bằng hình → làm mẫu → trẻ thao tác → phản hồi không phán xét → một câu chuyển giao chưa gặp → kết thúc/nghỉ. Không bật ép thời gian, chuỗi ngày, leaderboard hay mất điểm.

| Bài | Mục tiêu quan sát được | Hoạt động chính | Khi trẻ vướng và nền cần quay lại | Bằng chứng cho phụ huynh |
| --- | --- | --- | --- | --- |
| TV-P0-01: Nghe và tìm đồ vật | Ghép một từ chỉ đồ vật quen thuộc với hình/vật phù hợp khi nghe. | Nghe mẫu “táo”; xem hoạt ảnh vật–hình; chọn trong bộ 2–3 hình; câu mới đổi vị trí/đổi tranh. | Quay về nghe từ và ghép một từ với một hình, sau đó phân biệt hai hình tương phản; rồi thử từ/câu mới. | Đúng độc lập; đúng sau nghe lại; đúng sau mẫu; nhầm từ nào. |
| TV-P0-02: Từ chỉ hành động | Ghép động từ quen thuộc với hành động trong tranh/hoạt ảnh. | Xem hai hành động rõ (ăn/ngủ); nghe từ; chạm tranh đúng; đổi nhân vật/bối cảnh ở câu chuyển giao. | Xem lại hành động không kèm yêu cầu chọn; ghép từ–hoạt ảnh; tiếp theo thử cặp hành động khác. | Động từ đã nhận ra; số lần nghe lại; có cần xem mẫu. |
| TV-P0-03: Nghe và làm một việc | Làm theo chỉ dẫn một bước đã học bằng thao tác phù hợp. | Mẫu “chạm quả táo”; trẻ làm với đồ vật/tranh mới; chỉ dẫn đọc bằng âm thanh, có nút nghe lại. | Tách chỉ dẫn thành từ đồ vật trước rồi động từ; làm mẫu từng bước; kết hợp lại một hành động. | Hiểu từ riêng hay cần hỗ trợ khi ghép câu. |
| TV-P0-04: Chọn giữa hai từ trong ngữ cảnh | Phân biệt từ quen thuộc khi tranh và tình huống thay đổi. | Nghe từ trong câu ngắn gắn hoạt ảnh; chọn tranh mới, không dùng lại đáp án vị trí cũ. | Quay lại bài P0-01 hoặc P0-02 tùy loại từ bị nhầm; ôn 2 mục tiêu rồi thử lại câu mới. | Từ/cấu trúc nào trẻ nhận ra trong ngữ cảnh mới. |
| TV-P0-05: Con muốn nói theo cách của con | Trẻ được mời nói/nhắc lại từ, hoặc phản hồi bằng chỉ/chọn/cử chỉ. | Người lớn có thể nghe trẻ và ghi nhận; app phát mẫu từ một lần, không ép lặp. | Nếu trẻ chưa nói, tiếp tục tiếp nhận từ và cho lựa chọn không lời; không khóa tiến độ. | Nhận xét phụ huynh: tự nói/nhắc lại/không lời/chưa quan sát. |
| TV-P0-06: Sẵn sàng làm quen âm–chữ | Trẻ chú ý âm đầu/nhận ra chữ gắn với từ đã quen, khi đã có vốn từ và hứng thú. | Tách âm bằng nghe và tranh; chữ xuất hiện như biểu tượng hỗ trợ, chưa yêu cầu viết tay. | Trở lại từ nói–nghe và phân biệt âm qua mẫu; không học thuộc tên chữ như cổng bắt buộc. | Có phản ứng với âm/chữ nào, cần người lớn quan sát gì. |

### Bài mẫu chi tiết: TV-P0-01 “Nghe và tìm quả táo”

1. **Khởi động (15–20 giây):** màn hình hình quả táo, nút loa lớn; phụ huynh có thể nói “mình cùng chơi tìm hình” bằng ngôn ngữ gia đình.
2. **Làm mẫu:** phát “táo”, hình quả táo trượt vào khung tương ứng; cho phép nghe lại. Mẫu không chấm.
3. **Lượt có hỗ trợ:** phát từ + ba hình lớn; trẻ chạm. Sai thì không rung đỏ/âm thanh phạt; phát lại, nhấn hình mẫu và nói “mình xem lại nhé”.
4. **Luyện kỹ năng nền:** một hình/từ; nghe “táo”, làm nổi hình quả táo và vật tương phản. Khi đã ghép được, đưa lại ba lựa chọn.
5. **Chuyển giao:** phát “táo” với tranh/bối cảnh và vị trí đáp án mới. Đây mới là bằng chứng chuyển giao trong phiên; vẫn chỉ là dữ kiện ban đầu.
6. **Kết thúc:** “Con đã nghe và tìm quả táo”; không nói “đã thuộc từ” nếu chỉ chọn sau mẫu. Có nút nghỉ và nút gọi phụ huynh.

**Lưu ý nội dung:** Âm thanh cần giọng đọc tự nhiên, phát âm rõ; ảnh/hình biểu đạt một nghĩa nổi bật; không dùng màu sắc làm manh mối duy nhất; vị trí đáp án ngẫu nhiên. Từ vựng chọn theo môi trường gần gũi của trẻ và được chuyên môn duyệt. Không dùng nội dung sách/ảnh có bản quyền nếu chưa có quyền.

## Quy tắc hỗ trợ và tiến bước

1. Trẻ trả lời → phản hồi mô tả thao tác (“con đã tìm quả táo”) thay vì đánh giá phẩm chất.
2. Sai/lưỡng lự → thử lại cùng mục tiêu nhưng không lặp nguyên vị trí; cung cấp nút nghe lại.
3. Vẫn vướng → đi tới hoạt động kỹ năng tiên quyết cụ thể, ví dụ ghép từ–một hình; dùng mẫu trực quan.
4. Hoàn thành bài nền → quay lại kỹ năng gốc bằng câu/tranh mới; câu này kiểm tra chuyển giao, không lộ đáp án từ trước.
5. Vướng tiếp → cho dừng hoặc mời phụ huynh; lưu chỗ cần hỗ trợ cho phụ huynh. Không tự động kết luận trẻ có vấn đề.

## Dữ liệu tối thiểu cần lưu trong bản nội bộ

Lưu mã kỹ năng, mã hoạt động/câu, kết quả, lần thử, gợi ý đã xem, trẻ tự làm hay phụ huynh hỗ trợ, thời gian hoạt động và nhận xét tùy chọn của phụ huynh. **Không lưu bản ghi âm ở MVP** cho tới khi có yêu cầu rõ về đồng ý, mục đích, quyền truy cập, lưu trữ/xóa và cách chấm. Cậu từng chọn phụ huynh nghe trẻ và ghi nhận xét cho phương án đánh giá nói; dùng cách đó làm luồng hiện tại.

## Acceptance criteria cho thiết kế nội bộ

- Có khảo sát ngắn và đầy đủ, có thể nghỉ/dừng, dùng mẫu thao tác và không buộc đọc/nói tiếng Việt.\n- Có lựa chọn bỏ qua khảo sát để bắt đầu kỹ năng nền; trẻ không bị gắn nhãn trình độ thiếu căn cứ và phụ huynh có thể khảo sát sau.
- Từng kỹ năng ghi bằng chứng và mức trợ giúp riêng; có thể bắt đầu từ nhánh chưa có vốn từ tiếng Việt.
- Mỗi bài mở đầu có mục tiêu quan sát, mẫu, luyện, câu chuyển giao mới, gợi ý và liên kết về kỹ năng tiên quyết.
- Khi trẻ sai, có đường quay về kỹ năng nền rồi trở lại câu mới; không lặp cùng đáp án lộ sẵn.
- Phụ huynh xem được nội dung trẻ làm sai và dạng hỗ trợ đã dùng; không có xếp hạng/chẩn đoán.
- Nội dung ghi rõ nguồn chương trình và phần thiết kế thích ứng; có người có chuyên môn duyệt trước khi dùng với trẻ.
- Prototype mobile dùng được bằng chạm, chữ/nút đủ lớn, âm thanh có nút lặp và có thể nghỉ.

## Giả định cần xác nhận bằng thẩm định chuyên môn

- Thời lượng từng hoạt động, số câu khảo sát, lượng từ mới mỗi buổi và thứ tự các chủ đề là giả định thiết kế.
- “Nghe âm giống/khác” chỉ nên đo khi chỉ dẫn được làm mẫu rõ và không nhầm với hiểu tiếng Việt.
- Không suy ra khả năng nghe nói hoặc phát âm từ lựa chọn hình; nếu đánh giá nói, phụ huynh cần quan sát trực tiếp.
- Bản này phục vụ thiết kế và kiểm thử nội bộ; chưa chứng minh hiệu quả ngoài thực tế và không thay đánh giá của giáo viên/trường.
