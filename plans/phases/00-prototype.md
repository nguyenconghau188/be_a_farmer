# P00 · Kiểm chứng thiết kế

[Lộ trình](../README.md) · [Gameplay](../gameplay.md) · [Kinh tế](../economy.md) · [Kỹ thuật](../architecture.md) · [Tiếp P01](01-foundation.md)

**Đầu vào** — Các yêu cầu đã chốt. **Đầu ra đề xuất** — Một cảnh thử thao tác trên web, một mô hình tiền có thể chạy lại và biên bản quyết định cho P01. Chưa cần tài khoản hay đồ họa hoàn chỉnh.

## Việc làm theo thứ tự

- [x] 00.1 Vẽ sơ đồ mặt đất 500 m², nhà riêng ở góc, ít nhất hai lô cạnh có vị trí gần và xa sông, một kênh thủy lợi. Đánh dấu tọa độ logic, mép lô, vùng chọn và lớp hiển thị.
- [x] 00.2 Thử cảnh isometric bằng hình đơn giản. Chuyển màn hình ↔ mặt đất, kéo chọn một khu, đổi zoom, di camera, xếp lớp nhân vật trước/sau nhà. Đo trên trình duyệt PC và ghi lại máy thử.
- [x] 00.3 Dựng luồng giả lập chọn khu → xem vốn → giao việc → xem nhân vật → kết thúc ngày hoặc tua → dừng. Thử bão khi đang tua và màn chặn thu hồi. So sánh độ dễ bấm Dừng với độ mượt của chuyển động.
- [x] 00.4 Dùng bộ số thử trong tài liệu kinh tế. Chạy 180 ngày không trồng, rồi thêm 100 m² rau với bốn mức thu nhập, thay đổi thuê người và thiệt hại. Ghi dòng tiền và số ngày không có việc.
- [ ] 00.5 Cho người chưa đọc thiết kế thử chia vườn, tìm số tiền có thể chi và dừng tua. Ghi chỗ bối rối, sửa luồng rồi thử lại. Hỏi họ hiểu vì sao mình lãi hoặc lỗ.
- [x] 00.6 Ghi kết quả và quyết định cần chủ dự án duyệt về engine, storage, đăng nhập, số ván và lịch. Phân biệt điều đã đo được với phương án được chọn.

## Nghiệm thu

- [x] Có thể chọn cùng một khu ở hai mức zoom và tính đúng diện tích. Chọn sát nhà không làm mất đất trồng. Một thao tác giao việc cho cả khu.
- [x] Tua qua hai ngày không cần xác nhận từng tối. Cảnh báo bão không ngắt, nguy cơ mất nhà vườn ngắt trước khi mất. Có thể dừng bằng cùng nút đã bật.
- [x] Bảng thử tái hiện các mốc ngày 30, 150 và 180, giải thích được chênh lệch giữa tiền trong ví và lãi vụ.
- [x] Có quyết định hoặc danh sách câu hỏi còn mở gắn với hạng mục phụ thuộc. Chỉ triển khai các hạng mục đã đủ thông tin.

**Để sau** — Art chính thức, 20 giống cây, hệ thống tài khoản thật, phát hành.

[Kết quả, bằng chứng và quyết định còn mở](00-results.md) · P00 chưa nghiệm thu với người chơi mới.
