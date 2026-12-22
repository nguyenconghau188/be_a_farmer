# P02 · Vụ mùa đầu tiên

[Lộ trình](../README.md) · [Gameplay](../gameplay.md) · [Cây trồng](../content.md) · [Tiếp P03](03-life-and-work.md)

**Đầu vào** — P01, hình khu và quy tắc tưới gốc đã duyệt. **Đầu ra đề xuất** — Một bản web chơi thử được từ mở màn tới xem tiền bán vụ đầu. Dùng ba giống thử và một giá mua tạm cho mỗi giống.

**Bản 0.2.0 · 22/12/2026** — [Trạng thái từng phần](../progress.md) và [bằng chứng kiểm thử](08-results.md). Các mục còn mở có thể đã triển khai một phần.

## Việc làm theo thứ tự

- [x] 02.1 Làm cảnh rời văn phòng về quê có bỏ qua. Dựng nhà, vườn, nhân vật, biển khu và ba trạng thái hình cây tối thiểu. Giữ ảnh hưởng của camera ở client.
- [ ] 02.2 Tạo, sửa, tách, gộp và xóa khu trống. Server kiểm tra ranh giới, diện tích và chồng lấn. Hiện m² đã dùng, còn trống và xem trước thay đổi.
- [x] 02.3 Nhập dữ liệu rau muống, cà chua, khoai lang theo [danh mục thử](../content.md). Hoàn thiện báo giá giống, phân, thuốc, giỏ mua theo khu và kho. Cho xem giờ công và ngày thu dự kiến.
- [ ] 02.4 Giao làm đất, gieo, tưới, bón, phun và thu hoạch. Xếp lịch một nhân vật, hiển thị đường đi và tiến độ. Giữ vật tư, xử lý hủy, việc qua đêm và khôi phục sau tải lại. Dùng điều kiện thời tiết ổn định trước P04.
- [x] 02.5 Chuyển vụ chín thành lô hàng. Cho bán theo giá thử, ghi sổ và xem báo cáo lãi trực tiếp. Trả khu về trạng thái có thể canh tác tiếp.
- [ ] 02.6 Hướng dẫn thao tác đầu theo ngữ cảnh, câu đùa đầu tiên và tùy chọn bỏ qua. Thu phản hồi về số lần bấm, thời gian chờ và cách đọc chi phí.

## Nghiệm thu

- [ ] Tạo 100 + 150 + 250 m² trong vườn gốc, không cần gieo từng ô. Chặn khu chồng, ngoài lô và sửa khu đang có cây. Lưu và mở lại vẫn đúng hình.
- [ ] Trồng ba cây trên ba khu, xem việc nối tiếp và thu ở các ngày khác nhau. Hết vật tư hoặc tiền không phát sinh giao dịch dở dang.
- [ ] Tải lại giữa công việc không dùng vật tư hai lần. Gửi lặp lệnh thu hoặc bán không nhân hàng hay tiền. Một vụ có thể đối soát từ mua vật tư tới khi bán.
- [ ] Người mới tự hoàn thành một vụ và giải thích vì sao số dư thay đổi. Bản thử công bố rõ giá cố định và các cơ chế còn thiếu.

**Để sau** — Thuê người, bệnh, rủi ro thật, hợp đồng, mua lô, thiết bị.
