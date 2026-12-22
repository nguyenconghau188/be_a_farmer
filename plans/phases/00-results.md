# P00 · Kết quả thử ngày 22/12/2026

[Checklist](00-prototype.md) · [Ảnh Chrome](00-preview.png) · [Số liệu 180 ngày](00-simulation.csv) · [Cách chơi](../../README.md)

## Đã kiểm chứng

- Bản 0.1.0 dùng Canvas 2D với phép chiếu isometric. Mặt đất 25 × 20 m, bước chọn 5 m, một lệnh cho cả hình chữ nhật. Từ góc trên đi xuống phải là trục x, xuống trái là y. Nhà ngoài mép trên. B gần sông, C gần kênh là hai vị trí minh họa, chưa mua được. Nền và cây tĩnh vẽ sẵn, khu trồng và vùng chọn vẽ riêng. Nhân vật đổi lớp trước hoặc sau nhà theo vị trí chân.
- Chrome 149 headless trên Ubuntu 22.04, i5-10400, viewport 1366 × 768. Chọn khu sát nhà tại (0,0) được 100 m² cả ở 100% và 115% sau khi dịch camera 70 × 55 px. Giao việc một lần trừ đúng 1,2 triệu. Trong một giây hoạt ảnh ghi được khoảng 60 callback requestAnimationFrame. Số này không đo được cảm giác mượt trên mọi máy.
- Tua mỗi 650 ms một ngày. Bão ngày 3 không ngắt. Bấm cùng nút để dừng ở ngày 4 và sau 850 ms ngày vẫn giữ nguyên. Tua lại tự chặn khi hết ngày 7, tải lại vẫn chặn. Hai lệnh cùng phiên bản chỉ một lệnh được ghi. Thử ngắt mạng, kết nối lại và tiến thêm một ngày thành công. Một lệnh đã gửi trước khi mất mạng có thể hoàn thành.
- Rust xử lý lệnh, tính tiền và kiểm tra diện tích. Dữ liệu dùng chung cho mọi tab ở cùng tiến trình local, mất khi tắt. Phiên bản cũ bị từ chối, chưa có biên nhận bền vững của P01. Bão chỉ minh họa, mức mất mùa do người thử chọn riêng. Màn thu hồi thử không ghi nợ. Sau khi hết vốn mô phỏng dài hạn có thể âm, chưa có luật công nợ.

## Dòng tiền

Chạy riêng từng trường hợp 180 ngày, bỏ trống hoặc giao một vụ 100 m² ngày đầu và bán sau 12 ngày. Đơn vị bảng là triệu đồng. Vườn bỏ trống có 109 ở ngày 30, 145 ở ngày 150, 139 ở ngày 180. Chênh lệch cuối ngày 180 so với 139 chính là lãi trực tiếp của vụ.

| Kịch bản | Doanh thu | Lãi tự làm | Lãi thuê | Ví ngày 180 tự làm / thuê |
| --- | ---: | ---: | ---: | ---: |
| Bao tiêu | 2,2 | 1 | 0,4 | 140 / 139,4 |
| Chợ lên | 3,2 | 2 | 1,4 | 141 / 140,4 |
| Chợ xuống | 1 | −0,2 | −0,8 | 138,8 / 138,2 |
| Ngập nửa vụ | 1,1 | −0,1 | −0,7 | 138,9 / 138,3 |
| Mất trắng | 0 | −1,2 | −1,8 | 137,8 / 137,2 |

Cột idle_days đếm ngày không có hoạt động sản xuất, bỏ qua trợ cấp và hóa đơn. Vườn bỏ trống có 180 ngày, một vụ có 178 ngày sau khi loại ngày giao việc và ngày quyết toán. Chưa mô phỏng chăm sóc giữa vụ. Với bao tiêu tự làm, sau 12 ngày lãi 1 triệu nhưng ví chỉ có 99,2 triệu do mất 1,8 triệu sinh hoạt. Chưa thể so hiệu quả thời gian thuê vì bản thử chỉ đổi chi phí.

## Chạy lại

Từ thư mục gốc, chạy các lệnh sau. Bài kiểm tra trình duyệt cần Node, Chrome và playwright-core trong đường dẫn tìm module của Node. Bản đã thử dùng Node 24 và playwright-core 1.62.1 có sẵn trong môi trường, không đóng gói vào game. Script tự chạy server riêng trên cổng tạm.

```sh
cargo fmt --check
cargo clippy --all-targets -- -D warnings
cargo test
cargo run -q --example p00
cargo build
node tests/browser.cjs
```

## Chưa kiểm chứng với người mới

00.5 còn mở. Cho người chưa xem tài liệu tự chia 100 m², tìm số tiền còn lại sau khi thuê, dừng tua khi qua bão và giải thích vì sao lãi vụ khác biến động ví. Ghi thao tác sai, thời gian tìm nút, câu trả lời và chỗ cần gợi ý. Sửa và thử lại trước nghiệm thu. Chưa có nhận xét người chơi.

## Quyết định cần duyệt trước P01

| Hạng mục | Đề xuất và điều cần xác nhận |
| --- | --- |
| Client | Canvas đã đủ cho cảnh thử. Quyết định giữ Canvas hay thử Phaser với nhiều nhân vật, sprite và camera trước khi chọn engine. |
| Backend và lưu trữ | Rust đã chốt. Đề xuất Axum và PostgreSQL thay máy chủ HTTP tối giản và dữ liệu RAM trước khi mở online. |
| Tài khoản | Chọn đăng nhập email hay nhà cung cấp bên ngoài, số ván hoạt động và cách giữ lịch sử. Đề xuất một ván đang chơi. |
| Lịch | Xác nhận tháng 30 ngày, trợ cấp cuối tháng và tốc độ tua. P00 chỉ tiến theo ngày, chưa thử đồng hồ theo giờ. |
