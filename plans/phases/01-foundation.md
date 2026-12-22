# P01 · Nền tảng online và đồng hồ game

[Lộ trình](../README.md) · [Kỹ thuật](../architecture.md) · [Kinh tế](../economy.md) · [Tiếp P02](02-first-harvest.md)

**Đầu vào** — P00 và quyết định về stack, đăng nhập, lịch, tốc độ, số ván. **Đầu ra đề xuất** — Người chơi có thể đăng nhập, tạo ván, xem vườn gốc, tiến thời gian và trở lại đúng ván.

**Bản 0.2.0 · 22/12/2026** — [Trạng thái từng phần](../progress.md) và [bằng chứng kiểm thử](08-results.md). Các mục còn mở có thể đã triển khai một phần.

## Việc làm theo thứ tự

- [ ] 01.1 Tạo client web, workspace Rust, migration, config mẫu, kiểm tra trạng thái server và CI. Bổ sung README với lệnh chạy thật từ checkout mới, cách chuẩn bị biến môi trường và DB thử.
- [ ] 01.2 Xây luồng vào/ra tài khoản, tạo và tải ván. Cấp quyền ghi cho một phiên, hiển thị trạng thái tab khác chỉ đọc và thao tác chuyển quyền có chủ đích.
- [x] 01.3 Tạo nhà, lô gốc đủ 500 m², nhân vật và bút toán vốn đúng một lần. Đặt phiên bản luật, thời gian khởi tạo và lịch 5 kỳ trợ cấp riêng theo từng ván.
- [x] 01.4 Triển khai xử lý lệnh có phiên bản, biên nhận chống lặp, giao dịch lưu ván và sổ tiền. Viết kiểm tra quyền chủ ván, cấu hình sai và rollback khi lỗi giữa chừng.
- [x] 01.5 Dùng chung bộ xử lý thời gian cho ngày thường, kết thúc ngày và tua nhiều ngày. Cài điểm chặn bằng sự kiện thử trước khi P05 có khoản vay thật. Chốt giới hạn mỗi lô theo số đo độ trễ.
- [ ] 01.6 Hiện thanh tiền, thời gian, lịch trợ cấp, trạng thái lưu và kết nối. Đóng tab thì ngừng gửi bước. Tải lại ở trạng thái dừng và đồng bộ từ server.

## Nghiệm thu

- [ ] Hai tài khoản không thể đọc hoặc ghi ván của nhau. Hai tab không làm thời gian chạy gấp đôi. Đăng nhập lại giữ ván.
- [ ] Trước khi bật chi phí P03, vốn 100 triệu, cuối kỳ 1 có 115 triệu, cuối kỳ 5 và 6 đều 175 triệu nếu không giao dịch khác. Gửi lại lệnh ở ranh giới kỳ không cộng trùng.
- [ ] So kết quả cùng lịch khi đi từng mốc, kết thúc ngày và tua nhiều ngày. Dừng đúng chặn thử kể cả khi nó nằm giữa một lô. Đóng tab qua đêm không tăng ngày.
- [ ] Ngắt mạng ngay sau khi server ghi rồi kết nối lại. Ví, ngày, biên nhận và phiên bản khớp. Chạy được test và hướng dẫn máy mới.

**Để sau** — Chi phí đời sống, sản xuất, vay thật. Không dùng số dư P01 làm kỳ vọng sau khi bật chi phí.
