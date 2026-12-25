# Kế hoạch xây dựng phần mềm Quản lý cung – cầu vật liệu xây dựng TP.HCM

*Bản 1 – lập ngày 25/12/2026. Trạng thái: phạm vi demo (mục 6) đã duyệt, dựng xong đủ 9 màn hình và đã xuất bản trực tuyến tại https://nhhacic.github.io/ql-vlxd/. Cách mở xem [README.md](README.md).*

## 1. Tóm tắt

- **Sở cần gì:** một hệ thống tập trung cho biết đất, đá, cát đang có ở đâu, công trình nào cần bao nhiêu, vào lúc nào; vật liệu có nguồn gốc hợp pháp không; và sắp thiếu ở đâu.
- **Mình làm được không:** về tính năng thì được. Điểm yếu nằm ở chữ **"có sẵn trên thị trường"** (xem mục 3).
- **Việc trước mắt:** dựng bản demo chạy thật trên web, kèm hồ sơ giới thiệu, nộp **chậm nhất thứ Tư 30/12**, chừa ngày 31/12 làm dự phòng.
- **Điểm nhấn để khác các bên khác:** không dừng ở nhập liệu và báo cáo, mà trả lời được câu hỏi điều hành: *"Nếu mỏ này dừng, công trình nào thiếu trước, thiếu bao nhiêu, lấy từ đâu bù?"*

## 2. Sở yêu cầu gì

### Thông tin chung

| Nội dung | Chi tiết |
|---|---|
| Hình thức | Tìm hiểu giải pháp có sẵn. Không phải mời thầu, không phải mời chào giá, không cam kết ký hợp đồng |
| Thời gian thuê dự kiến | 27 tháng, từ quý 4/2027 đến hết 2029 |
| Phạm vi | Công trình trọng điểm của Trung ương, Thành phố và nhà đầu tư chiến lược |
| Hạn nộp | Hết ngày 31/12/2026 |
| Nơi nhận | Phòng Kinh tế và Vật liệu xây dựng, 60 Trương Định, phường Xuân Hòa; gửi kèm bản điện tử tới hdtoan.sxd@tphcm.gov.vn |
| Hồ sơ gồm | Thông tin doanh nghiệp và sản phẩm; tài liệu tính năng; **bảng tự đánh giá mức đáp ứng yêu cầu kỹ thuật**; điều kiện cung cấp dịch vụ; khả năng triển khai |
| Bước sau | Sở có thể mời trình bày và vận hành thử |

> **Cần làm ngay:** hồ sơ đòi "bảng tự đánh giá mức đáp ứng yêu cầu kỹ thuật", nên nhiều khả năng thông báo gốc có kèm danh sách yêu cầu. Báo chí không đăng danh sách này và tôi chưa tìm thấy bản gốc. Phải xin được nó, vì kế hoạch này mới chỉ dựa trên phần báo chí đã nêu.

### Từ yêu cầu đến tính năng

| Sở yêu cầu | Phần mềm đáp ứng bằng |
|---|---|
| Dữ liệu tập trung về đất, đá, cát | Một nơi quản lý chung nguồn cung, công trình và vật liệu, có bản đồ |
| Cập nhật khả năng cung ứng của mỏ, kho, điểm tập kết | Hồ sơ từng nguồn cung: giấy phép, công suất, đã khai thác, tồn kho, đã hứa giao |
| Theo dõi nhu cầu theo tiến độ, khối lượng từng dự án | Kế hoạch nhu cầu theo tháng, so với thực nhận; tiến độ đổi thì nhu cầu đổi theo |
| Đối chiếu, truy xuất nguồn gốc hợp pháp | Phiếu giao vật liệu có mã QR, tự đối chiếu mỏ xuất – công trình nhận – giấy phép |
| Dự báo, cảnh báo sớm thiếu hụt | Dự báo từng tháng, cảnh báo xanh – vàng – đỏ, thử tình huống giả định |
| Phục vụ điều hành | Bảng điều hành cho lãnh đạo, đề xuất phương án điều phối, xuất báo cáo |

## 3. Nhận định cơ hội

**"Có sẵn" được hiểu khá chặt.** Theo bài phân tích của Luật Việt Nam về Nghị định 224/2026, dịch vụ có sẵn là loại *đã được phát triển, công bố và cung cấp rộng rãi cho nhiều khách hàng*. Một webapp vừa dựng trong tuần này chưa đạt điều đó. (Tôi chưa đọc được nguyên văn nghị định, cần kiểm tra lại trước khi trích dẫn.)

Vì vậy hồ sơ nên nói đúng sự thật, theo hướng: *công ty có nền tảng quản lý dự án xây dựng đang vận hành, và phân hệ vật liệu là phần mở rộng đã có bản chạy thử*. **Không ghi là đã có khách hàng dùng phân hệ này.** Sở có thể yêu cầu vận hành thử, nói quá sẽ lộ ngay.

| Tình huống | Cơ hội của mình |
|---|---|
| Sở đã nhắm một sản phẩm | Thấp. Vẫn đáng nộp để Sở biết đến mình, chi phí nhỏ |
| Sở thật sự đang so sánh | Có cửa nếu demo sát nghiệp vụ và được mời trình bày |
| Sở kết luận chưa có giải pháp phù hợp | **Tốt nhất cho mình:** Sở sẽ lập kế hoạch thuê loại chưa có sẵn, và mình đã góp ý từ đầu |

Từ nay đến quý 4/2027 còn khoảng 9 tháng, đủ để biến demo thành sản phẩm công bố chính thức và có đơn vị dùng thử.

## 4. Bài toán thực tế của Thành phố

Số liệu năm 2026 cho 64 dự án, do Sở Nông nghiệp và Môi trường báo cáo hồi tháng 4 (đơn vị: triệu m³):

| Vật liệu | Khả năng khai thác | Nhu cầu | Thiếu | Đáp ứng |
|---|---:|---:|---:|---:|
| Đá xây dựng | 23,66 | 28,16 | 4,50 | 84% |
| Đất san lấp | 12,69 | 23,67 | 10,98 | 54% |
| Cát xây dựng | 0,69 | 15,56 | 14,87 | 4% |
| Cát san lấp | 2,30 | 52,89 | 50,59 | 4% |

Bốn điều rút ra cho thiết kế:

1. **Cát gần như phụ thuộc nguồn ngoài.** Phần mềm phải quản lý cả nguồn từ tỉnh khác, nhập khẩu, nạo vét và vật liệu thay thế như cát biển, đá nghiền, không chỉ các mỏ trong Thành phố.
2. **Đá thiếu theo thời điểm.** Tháng 8, báo chí nêu một số mỏ lớn có thể dùng hết công suất được cấp trong năm ngay từ tháng 9. Vì vậy phải theo dõi *phần công suất còn lại trong năm*.
3. **Dữ liệu nằm ở hai nơi.** Số liệu mỏ do ngành Nông nghiệp và Môi trường báo cáo, còn nhu cầu công trình do Sở Xây dựng tập hợp. Đây vừa là giá trị lớn nhất của phần mềm, vừa là rủi ro lớn nhất.
4. **Có thể giúp Sở làm báo cáo bắt buộc.** Nghị định 209/2026 yêu cầu địa phương dự báo cung – cầu, đánh giá khả năng đáp ứng cho công trình trọng điểm, và báo cáo Bộ Xây dựng về nguồn cung, tiêu thụ, giá.

## 5. Ai dùng và dùng thế nào

| Người dùng | Việc chính |
|---|---|
| Lãnh đạo Sở, Thành phố | Xem tình hình chung, cảnh báo, quyết định điều phối |
| Chuyên viên Sở Xây dựng | Kiểm tra số liệu, xử lý cảnh báo, lập phương án, xuất báo cáo |
| Chủ đầu tư, Ban quản lý dự án | Đăng ký nhu cầu theo tháng, cập nhật tiến độ |
| Nhà thầu | Xác nhận vật liệu đã nhận bằng cách quét mã trên điện thoại |
| Chủ mỏ, kho, điểm tập kết | Cập nhật khả năng cung ứng, tồn kho, lập phiếu giao |
| Cơ quan phối hợp (môi trường, giao thông, tỉnh bạn) | Xem hoặc xác nhận phần dữ liệu liên quan |

Mỗi đơn vị chỉ thấy phần của mình. Sở thấy toàn bộ.

**Luồng hoạt động:**

1. Chủ mỏ khai báo khả năng cung ứng; chủ đầu tư đăng ký nhu cầu theo tháng.
2. Chuyên viên Sở kiểm tra và chốt số liệu.
3. Phần mềm so cung với cầu, chỉ ra tháng nào, công trình nào, vật liệu nào sẽ thiếu.
4. Chuyên viên xem các phương án điều phối được đề xuất, chọn và trình lãnh đạo.
5. Khi giao hàng, mỗi chuyến có phiếu và mã QR; công trình quét để xác nhận.
6. Số thực nhận quay lại cập nhật dự báo.

## 6. Các màn hình của bản demo

**1. Bảng điều hành.** Mức đáp ứng của bốn nhóm vật liệu, biểu đồ cung – cầu các tháng tới, danh sách công trình rủi ro nhất và việc cần xử lý hôm nay.

**2. Bản đồ.** Mỏ, kho, điểm tập kết và công trình trên cùng bản đồ TP.HCM sau sáp nhập. Bấm vào mỏ thấy đang cấp cho công trình nào; bấm vào công trình thấy lấy hàng từ đâu, còn đủ dùng bao nhiêu ngày.

**3. Nguồn cung.** Hồ sơ từng nguồn: loại, giấy phép và ngày hết hạn, công suất năm, đã khai thác, còn lại, tồn kho, đã hứa giao. Có cả nguồn ngoài tỉnh, nhập khẩu, nạo vét.

**4. Nhu cầu dự án.** Kế hoạch từng tháng theo dự án và gói thầu, so với thực nhận. Đẩy nhanh hoặc lùi tiến độ thì nhu cầu tự dịch theo. Nhập được từ file Excel.

**5. Dự báo và cảnh báo.** Dự báo 3, 6, 12 tháng. Mặc định: xanh khi đáp ứng từ 100%, vàng từ 80 đến dưới 100%, đỏ khi dưới 80%; Sở tự chỉnh được. Mỗi cảnh báo **ghi rõ vì sao có**, để chuyên viên kiểm tra lại.

**6. Thử tình huống và điều phối** *(màn hình ăn điểm nhất)*. Người dùng chọn "mỏ này dừng 30 ngày" hoặc "dự án này đẩy nhanh 2 tháng", phần mềm chỉ ra công trình bị ảnh hưởng và đề xuất nguồn bù theo khoảng cách, lượng còn lại và mức ưu tiên. Quyết định cuối cùng vẫn do người có thẩm quyền.

**7. Truy xuất nguồn gốc.** Quét mã QR để thấy hành trình từ mỏ đến công trình cùng giấy phép. Tự phát hiện: giấy phép hết hạn, xuất vượt công suất, nhận nhiều hơn xuất, phiếu dùng hai lần, vật liệu không rõ nguồn.

**8. Báo cáo.** Cân đối cung – cầu, tình hình từng dự án, danh sách cảnh báo; xuất Excel và bản in.

**9. Cài đặt.** Ngưỡng cảnh báo, kỳ dự báo, giao diện sáng/tối. Theo quy định phát triển chung, các cài đặt này **chỉnh được bằng giọng nói** tiếng Việt và tiếng Anh, có đọc xác nhận lại. Ví dụ: "Đặt ngưỡng cảnh báo đỏ là 75 phần trăm".

### Chưa làm trong demo

Kết nối thật với hệ thống của Thành phố, trạm cân, định vị xe, ký số, quản lý giá, ứng dụng điện thoại riêng. Hồ sơ sẽ ghi các mục này là lộ trình, không ghi là đã có.

## 7. Dữ liệu cho bản demo

- **Số thật, có ghi nguồn:** số tổng hợp ở mục 4 và nhu cầu đã đăng báo. Ví dụ Vành đai 3 cần khoảng 870.000 m³ đá; cao tốc TP.HCM – Mộc Bài cần khoảng 380.000 m³ đá, 1,53 triệu m³ cát san lấp, 2,67 triệu m³ đất đắp (những tháng cuối 2026).
- **Số minh họa:** kế hoạch từng tháng, tồn kho, phiếu giao hàng. Trên màn hình luôn có nhãn **"Dữ liệu minh họa"**.
- **Không dùng tên mỏ thật cho tình huống xấu.** Các mỏ trong demo mang tên minh họa. Nếu gán "hết phép" hay "vượt công suất" cho một mỏ có thật bằng số tự đặt, mình có thể gây hại cho doanh nghiệp đó và mất uy tín trước Sở.
- **Đơn vị đo:** cùng một lượng đá nhưng số m³ nguyên khối, m³ rời và tấn khác nhau. Phần mềm quy về một đơn vị và hiện rõ hệ số quy đổi. Đây là chi tiết người trong nghề sẽ hỏi.

## 8. Kịch bản trình diễn 10 phút

1. **Mở đầu (1 phút):** bảng điều hành cho thấy cát san lấp chỉ đáp ứng 4%, đá đang chuyển vàng.
2. **Tìm nguyên nhân (2 phút):** mở bản đồ, chọn một công trình màu đỏ, thấy nguồn đang cấp sắp hết công suất năm.
3. **Thử tình huống (3 phút):** cho một mỏ dừng 30 ngày, xem công trình nào thiếu trước, chọn phương án bù.
4. **Truy xuất (2 phút):** quét mã một chuyến hợp lệ, rồi một chuyến có vấn đề để phần mềm báo.
5. **Kết (2 phút):** đổi sang vai chủ đầu tư nhập nhu cầu mới, số của Sở thay đổi ngay; xuất báo cáo.

## 9. Lịch thực hiện

### Trước hạn nộp

| Ngày | Phần mềm | Hồ sơ và liên hệ |
|---|---|---|
| T6 25/12 | Duyệt kế hoạch, bắt đầu dựng | **Gọi Phòng Kinh tế và Vật liệu xây dựng xin thông báo gốc và danh sách yêu cầu** |
| T7 26/12 | Xong bản demo đầu tiên | Gom hồ sơ năng lực, sản phẩm đang vận hành |
| CN 27/12 | Người hiểu nghiệp vụ xem và góp ý | Viết bản nháp hồ sơ |
| T2 28/12 | Sửa theo góp ý, đối chiếu danh sách yêu cầu | Hoàn thiện bảng tự đánh giá |
| T3 29/12 | Chạy thử kịch bản, quay video dự phòng | Duyệt, ký, đóng dấu |
| **T4 30/12** | Khóa phiên bản | **Nộp trực tiếp và gửi email** |
| T5 31/12 | – | Dự phòng |

Phần dựng demo do tôi (Claude) làm, ước khoảng **1–2 giờ**, gồm cả chạy thử và sửa lỗi, chưa tính thời gian chờ góp ý. Lịch trên kéo dài chủ yếu vì khâu con người: xin tài liệu, góp ý, ký duyệt.

**Thứ tự dựng, để lúc nào dừng cũng có bản trình diễn được:**

1. Dữ liệu mẫu, cách tính cung – cầu, bảng điều hành, bản đồ.
2. Nguồn cung, nhu cầu, dự báo và cảnh báo, thử tình huống.
3. Truy xuất nguồn gốc, báo cáo, đổi vai người dùng, cài đặt giọng nói.

### Sau khi nộp

| Giai đoạn | Thời lượng / Chủ trì | Mục tiêu | Điều kiện để đi tiếp |
|---|---|---|---|
| Giai đoạn 1 | **1–2 tuần** *(chủ động phía CIC)* | Trình bày với Sở, đối chiếu yêu cầu gốc, chốt nghiệp vụ và biểu mẫu | Sở mời trình bày hoặc cung cấp yêu cầu gốc |
| Giai đoạn 2 | **3–4 tuần** *(chủ động phía CIC)* | Hoàn thiện bản dùng thật: tài khoản, phân quyền, cơ sở dữ liệu tập trung, nhật ký thay đổi | Đã chốt phạm vi nghiệp vụ ở Giai đoạn 1 |
| Giai đoạn 3 | **Theo lịch phối hợp của Sở** *(phụ thuộc SXD)* | Thí điểm trên các công trình và nguồn cung Sở chỉ định; đánh giá an toàn thông tin; công bố sản phẩm | Sở bố trí đơn vị thí điểm và nghiệm thu thử |
| Giai đoạn 4 | **27 tháng** *(dự kiến Q4/2027 – 2029, theo kế hoạch SXD)* | Cung cấp dịch vụ chính thức, đào tạo đơn vị sử dụng và mở rộng kết nối | Theo kết quả lựa chọn nhà cung cấp của Sở |

Nếu Sở không phản hồi trong quý 1, nên dừng ở bản demo hoặc chào cho địa phương khác, tránh đầu tư tiếp khi chưa có tín hiệu.

## 10. Rủi ro và cách xử lý

| Rủi ro | Cách xử lý |
|---|---|
| Chưa có danh sách yêu cầu kỹ thuật gốc | Gọi Sở ngay hôm nay; có rồi thì rà lại mục 2 và 6 |
| Không đạt tiêu chí "có sẵn" | Nói đúng hiện trạng, dựa vào nền tảng đang vận hành, nêu lộ trình công bố |
| Mỏ và nhà thầu ngại nhập liệu | Nhập bằng Excel, quét mã trên điện thoại, chỉ hỏi số thật cần |
| Số khai báo không đúng | Đối chiếu ba phía: mỏ xuất, công trình nhận, giấy phép |
| Bị hỏi về an toàn thông tin | Hồ sơ nêu rõ: máy chủ trong nước, phân quyền, nhật ký, dữ liệu thuộc Sở và bàn giao đủ khi hết hạn thuê |
| Bản đồ nền bên ngoài không chuẩn hoặc gián đoạn | Dùng ranh giới hành chính nội bộ; kiểm tra nhãn ở mọi mức phóng to |
| Mất mạng khi trình diễn | Có bản chạy trên máy cá nhân và video dự phòng |

## 11. Thế nào là xong bản demo

- Chạy trọn kịch bản 10 phút, không lỗi, trên máy tính và điện thoại.
- Số trên bảng điều hành, bản đồ và báo cáo khớp nhau.
- Đổi nhu cầu hoặc cho mỏ dừng thì dự báo thay đổi đúng, kiểm tra được bằng phép tính tay.
- Phát hiện đúng năm loại bất thường ở màn hình truy xuất.
- Số minh họa có nhãn, số thật có nguồn.
- Lệnh giọng nói tiếng Việt và tiếng Anh cho phần cài đặt đã được kiểm thử.

## 12. Việc cần anh/chị quyết hoặc cung cấp

1. Duyệt phạm vi demo ở mục 6.
2. Ai gọi Sở xin thông báo gốc?
3. Sản phẩm nào của công ty **đang có khách hàng dùng thật** để đưa vào hồ sơ?
4. Tên sản phẩm. Tên tạm: *CIC – Điều phối vật liệu xây dựng*.

---

## Phụ lục A – Ghi chú kỹ thuật

- **Vị trí:** dựng mới trong thư mục `QL VLXD`; chỉ sao chép phần cần dùng, không sửa dự án khác.
- **Tái sử dụng từ `QLDT_New`:** khung giao diện, bảng trượt chi tiết, đăng nhập demo đổi vai trò, bản đồ MapLibre, ranh giới 34 tỉnh thành sau sáp nhập.
- **Công nghệ:** React 19, TypeScript, Vite, Tailwind, MapLibre, Recharts. Không dùng Highcharts vì cần kiểm tra giấy phép thương mại.
- **Dữ liệu demo:** lưu ngay trên trình duyệt, có nút khôi phục ban đầu; chưa cần máy chủ. Bản dùng thật chuyển sang PostgreSQL/Supabase tự quản, có phân quyền theo dòng dữ liệu.
- **Cách tính:** tách riêng khỏi giao diện và có kiểm thử tự động.
  - Cung khả dụng trong tháng = tồn kho + mức nhỏ hơn giữa (năng lực khai thác tháng) và (công suất giấy phép còn lại) − lượng đã cam kết ngoài hệ thống.
  - Mức đáp ứng = cung khả dụng ÷ nhu cầu. Tồn cuối tháng chuyển sang tháng sau.
- **Giọng nói:** bộ nhận lệnh Việt/Anh, khai báo công cụ để trợ lý AI gọi được sau này, đọc xác nhận, kiểm thử tự động. Nhận dạng qua trình duyệt có thể gửi âm thanh ra ngoài, nên chỉ dùng cho demo và luôn có cách chỉnh bằng tay.
- **Bản đồ nền:** phải kiểm tra điều khoản sử dụng trước khi dùng chính thức; có chế độ chỉ hiện ranh giới riêng, không cần mạng.

## Phụ lục B – Nguồn tham khảo

- [Tuổi Trẻ, 25/12/2026](https://tuoitre.vn/tphcm-tim-phan-mem-quan-ly-nguon-cung-vat-lieu-cho-loat-du-an-lon-100261225092815568.htm) – yêu cầu, thời hạn, nhu cầu các dự án
- [Báo Xây dựng, 24/12/2026](https://baoxaydung.vn/tphcm-tim-phan-mem-quan-ly-cung-cau-vat-lieu-cho-du-an-trong-diem-192261224135414341.htm) – thành phần hồ sơ
- [Nông nghiệp và Môi trường, 09/04/2026](https://nongnghiepmoitruong.vn/tphcm-giai-bai-toan-nguon-cung-vat-lieu-xay-dung-d805341.html) – số liệu cung – cầu 64 dự án
- [Tuổi Trẻ, 10/08/2026](https://tuoitre.vn/tphcm-de-xuat-co-che-dot-pha-cho-vat-lieu-xay-dung-100260810173007209.htm) – tình trạng các mỏ đá
- [Luật Việt Nam](https://luatvietnam.vn/linh-vuc-khac/dich-vu-cong-nghe-so-san-co-va-khong-san-co-tren-thi-truong-la-gi-883-114637-article.html) – cách hiểu dịch vụ "có sẵn" theo Nghị định 224/2026
- Nghị định 209/2026/NĐ-CP về quản lý vật liệu xây dựng, Điều 8 và Điều 16 – bản lưu trong dự án `PMS ABCD`

*Các con số lấy từ báo chí ở những thời điểm và phạm vi khác nhau, cần đối chiếu văn bản chính thức trước khi đưa vào hồ sơ nộp Sở.*
