# P06 · Mua đất liền kề và dẫn nước

[Lộ trình](../README.md) · [Gameplay](../gameplay.md) · [Ngân hàng](05-bank.md) · [Tiếp P07](07-progression.md)

**Đầu vào** — P04 và P05. Chốt bản đồ, quy tắc liền kề, giá lô, nguồn khả dụng, phí lắp, phí tưới và cách xử lý khi chưa nối. **Đầu ra đề xuất** — Tiền kiếm được có thể đổi thành diện tích mới với chi phí và nguy cơ ngập nhìn thấy trước.

**Bản 0.2.0 · 22/12/2026** — [Trạng thái từng phần](../progress.md) và [bằng chứng kiểm thử](08-results.md). Các mục còn mở có thể đã triển khai một phần.

## Việc làm theo thứ tự

- [ ] 06.1 Tạo dữ liệu bản đồ có ranh lô, diện tích, cạnh chung, khoảng cách sông, hành lang tuyến, điểm lấy nước và vùng rủi ro. Kiểm tra lô không chồng nhau và diện tích gốc còn đủ 500 m².
- [ ] 06.2 Hiển thị lớp đất bán. Tại mỗi lô, so sánh giá đất, chi phí nối theo nguồn, tiền còn lại, nguy cơ lụt và tình trạng thế chấp. Chặn lô không kề, đã mua và vượt số dư.
- [x] 06.3 Server xác nhận mua đất một lần, ghi sổ, thêm diện tích, cập nhật cạnh mua tiếp và bổ sung tài sản thế chấp nếu có vay. Cập nhật camera và vùng có thể quy hoạch.
- [ ] 06.4 Chọn sông hoặc kênh thủy lợi. Server tìm tuyến khả thi, báo chiều dài và phí. Client xem trước, xác nhận rồi ghi tuyến và thu phí một lần. Xử lý không tìm được tuyến hoặc hết tiền giữa mua đất và lắp nước.
- [ ] 06.5 Mô phỏng lượng nước cấp theo nguồn, công suất, thời tiết, ưu tiên khu và nhu cầu cây. Hiện thiếu nước, phí tưới, độ ẩm và tình trạng ngập. Tách tác động vị trí gần sông khỏi lựa chọn lấy nước.
- [ ] 06.6 Kiểm thử trồng, thuê, bán, mất mùa, vay và thu hồi trên nhiều lô. Mở lại ván cũ chỉ có lô gốc, kiểm tra dữ liệu chuyển đổi.

## Bản đồ và phép thử đề xuất

A là lô gốc 500 m². B và C mỗi lô 200 m², cùng giáp A. B sát sông, C xa hơn. D giáp B và không giáp A hoặc C. Giữ các thuộc tính địa hình khác bằng nhau để cô lập tác động vị trí.

- [ ] Trước khi mua B không thể mua D. Mua B xong có 700 m², mở D. Mua thêm C được 900 m². Đổi nguồn nước không đổi diện tích.
- [ ] B thử tuyến dài 30 m, phí gốc 1 triệu và 20.000 đ/m thì giá lắp là 1,6 triệu. Hai lần gửi cùng lệnh chỉ lắp và trừ tiền một lần. Lỗi lắp không làm mất lô đã mua trong giao dịch trước.
- [ ] Thử B dùng kênh và C dùng sông, sau đó đổi nguồn trong dữ liệu thử. Cùng mức nước và điều kiện còn lại, chỉ số nguy cơ của B luôn cao hơn C. Ngập có thể chỉ làm hỏng một phần vườn.
- [ ] Mua B trước khi vay, mua C khi đang vay. Tất toán giải chấp A/B/C và nhà. Ở nhánh thua, thu hồi cả A/B/C và nhà. Nếu giao dịch thêm thế chấp lỗi thì mua C cũng phải hủy.

**Để sau** — Nâng cấp máy bơm và các thiết bị khác. Bán lại đất và tự vẽ tuyến chưa nằm trong phạm vi đã chốt.
