# Điều phối vật liệu xây dựng – bản trình diễn

Bản demo giới thiệu với Sở Xây dựng TP.HCM: quản lý cung – cầu đất, đá, cát cho công trình trọng điểm. Xem mục tiêu và lộ trình ở [implementation_plan.md](implementation_plan.md).

## Mở phần mềm

- **Chạy trực tuyến (HTTPS):** https://nhhacic.github.io/ql-vlxd/ (tự động cập nhật khi đẩy mã lên nhánh `main`).
- **Slide trình bày Sở Xây dựng kèm video minh họa:** https://nhhacic.github.io/ql-vlxd/trinh-bay/ (chạy ngoại tuyến được trong `public/trinh-bay/`).
- **Chạy ngoại tuyến trên máy:** cần Node.js 22 trở lên. Lần đầu chạy `npm install`, sau đó:

```bash
npm run build && npm run preview
```

Mở http://127.0.0.1:5191. Không cần mạng Internet; mọi thay đổi chỉ lưu trong trình duyệt đang dùng.
Trước mỗi buổi trình diễn: vào **Cài đặt**, bấm **Khôi phục dữ liệu ban đầu**.

## Kịch bản 10 phút

1. **Bảng điều hành** (vai Chuyên viên): chỉ vào cát san lấp màu đỏ, rồi bảng bối cảnh 2026 với số đã công bố.
2. **Bản đồ**: bấm Vành đai 3 để thấy lấy hàng từ đâu. Sang **Nguồn cung**, chỉ vào mỏ A1 sẽ hết công suất năm.
3. **Tình huống, điều phối**: bấm "Mỏ đá Minh họa A1 dừng 30 ngày", rồi "Tìm nguồn bù" ở Vành đai 3, rồi "Lập phương án trình duyệt". Đổi sang vai Lãnh đạo để duyệt.
4. **Truy xuất nguồn gốc**: bấm "Chuyến hợp lệ", sau đó thử một loại bất thường.
5. Đổi sang vai **Chủ đầu tư**, vào **Nhu cầu dự án**, mở Mộc Bài, rút ngắn 2 tháng, gửi Sở. Quay lại vai Chuyên viên để thấy số đã đổi. Kết bằng **Báo cáo**, xuất Excel.

## Dữ liệu

- **Có nguồn công bố:** bảng bối cảnh 2026; tổng nhu cầu đá của Vành đai 3; đá, cát san lấp, đất đắp của cao tốc Mộc Bài (Tuổi Trẻ 25/12/2026, là số cho cuối năm 2026, ở đây dùng tạm cho năm 2027).
- **Minh họa:** toàn bộ phần còn lại, gồm tên mỏ, vị trí, giấy phép, tồn kho, phiếu giao, số theo tháng, hệ số quy đổi.

## Giới hạn của bản trình diễn

- Đổi vai bằng một ô chọn, chưa có đăng nhập và phân quyền thật. Không nhập dữ liệu thật vào đây.
- Phiếu mới lập trên một máy chưa hiện ở máy khác vì chưa có máy chủ.
- Quét mã bằng camera cần trình duyệt hỗ trợ và địa chỉ https; luôn có thể nhập mã bằng tay.
- Nhận giọng nói phụ thuộc trình duyệt; luôn có thể gõ lệnh.

## Dành cho người lập trình

| Việc | Lệnh |
|---|---|
| Chạy khi phát triển | `npm run dev` (cổng 5190) |
| Kiểm thử cách tính, giọng nói, Excel | `npm test` |
| Chạy trọn kịch bản trên Chrome | `node scripts/kich-ban.mjs` (cần bản preview đang mở) |

`src/core` là phần tính toán, không phụ thuộc giao diện. `src/data/seed.ts` là dữ liệu mẫu. `src/core/voice.ts` khai báo các lệnh giọng nói; thêm cài đặt mới thì thêm lệnh Việt, Anh và kiểm thử tại đây.
