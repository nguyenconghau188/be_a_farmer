# Kiểm thử bản local 0.2.0 · 22/12/2026

[Tiến độ](../progress.md) · [Cách chạy](../../README.md) · [Ma trận phát hành](08-release.md)

## Những gì đã đo

- Ubuntu 22.04, CPU i5-10400, Chrome 149 headless 1366 × 768. Khoảng 60 lần gọi requestAnimationFrame mỗi giây trong đoạn thử di chuyển và zoom. Từ lúc Playwright bắt đầu bấm Tạm dừng tới lúc nhãn trở lại Chạy mất 38 ms. Sau 850 ms vẫn ở ngày 4. Đây là một lần đo local, chưa phải cam kết độ trễ.
- Payload trạng thái game ở mốc chặn nợ trong bài thử có 10.799 byte JSON. Lần đọc lại sau restart server mất khoảng 11 ms trên localhost. Dữ liệu trả về giới hạn 80 bút toán mới nhất, DB giữ toàn bộ sổ.
- 23 bài Rust đạt, gồm đối soát ví, 180 ngày so với từng giờ và nạp lại, trợ cấp, sức khỏe khi cạn tiền, đủ 20 ID cây, mất trắng, thiết bị, nước, tách gộp, sửa ranh, thứ tự việc, dự báo tiền, trả nợ một phần và thu hồi. Bài kiểm tra 20 cây đặt trực tiếp tuổi cây và thiệt hại để cô lập logic thu và bán. Chưa đánh giá cân bằng đầy đủ từng cây.
- Bài Chrome và API trên farm_test đạt. Đăng ký, đăng nhập, đăng xuất, hai tài khoản độc lập, tab thứ hai, chọn cùng 100 m² sau pan/zoom, gieo, mua phân, giao việc, tua và dừng, ngắt mạng, mua đất, lắp tuyến, gửi trùng, kiểm tra rollback khi đủ tiền hạt nhưng thiếu công, chặn thu hồi, tải lại sau restart, cứu vườn và nhánh mất toàn bộ rồi chơi lại.
- Đã phục hồi dump farm_test vào DB mới bằng [script](../../scripts/verify-restore.sh). Lần thử 5 ván có 0 chênh lệch giữa tổng sổ và ví. Trạng thái ván, biên nhận và lịch sử lưu trùng khớp trước và sau. DB tạm được dọn sau thử. Không thử trực tiếp trên dữ liệu người chơi.

### Kiểm tra giao diện bổ sung

- Chrome kiểm tra 20 ảnh trưởng thành khác nhau, mở 5 giai đoạn của mỗi giống. Đã thử chuyển camera rồi chọn ngay trên lô B, xem trước và xác nhận tuyến, đóng cảnh báo nợ rồi mở lại khi đồng hồ vẫn bị chặn.
- Với 100 m² và một gói phân, mua nhanh 3 gói phân, 4 gói thuốc. Kiểm tra tồn kho, chênh lệch ví, lựa chọn thuê người và nút phun. Mở sổ dự báo sau gieo, nhập trả 300.001 đ và xác minh gốc còn lại.
- [Sổ cây](08-guide.png) · [Chăm sóc](08-care.png) · [Vườn minh họa](08-grown.png). Ảnh toàn vườn dùng dữ liệu giả lập riêng trong Chrome để xem cùng lúc các lô khi cây chín. Không ghi dữ liệu minh họa vào tài khoản.

## So sánh trước và sau điều chỉnh phí thuê

[CSV trước](08-before.csv) · [CSV sau](08-balance.csv) · [Chương trình mô phỏng](../../examples/balance.rs)

Mỗi cách chơi dùng 100 giá trị khởi tạo từ 1 đến 100, cùng quy tắc thời tiết và giá giữa các cách chơi. Đo tiền mặt sau 180 ngày. Ngoài ván bỏ trống, mỗi ván trồng 10 vụ rau muống trên 100 m², bón phân, phun khi có sâu, tưới khi gần khô. Sau 10 vụ để trống tới ngày 180. Nếu mất trắng trước khi chín thì dọn khu ngay. Hai kịch bản mở đất mua lô và nối sông trước khi gieo. Số dư không bao gồm giá trị đất đã mua.

| Cách chơi | Trung bình trước (đ) | Trung bình sau (đ) |
| --- | ---: | ---: |
| Bỏ trống | 139.000.000 | 139.000.000 |
| Tự làm, bao tiêu | 148.384.920 | 148.384.920 |
| Tự làm, bán chợ | 150.844.944 | 150.844.944 |
| Thuê toàn bộ, bao tiêu | 125.494.920 | 142.662.420 |
| Lô B sát sông | 121.005.720 | 121.005.720 |
| Lô C xa sông | 115.968.020 | 115.968.020 |

Mức cũ tính 600.000 đ cho mỗi việc trên 100 m² khiến 100/100 ván thuê thấp hơn bỏ trống. Bản mới chia 600.000 đ cho bốn việc điển hình, tức 150.000 đ/việc/100 m². Số việc thực tế tùy thời tiết và sâu bệnh. Trong mẫu sau điều chỉnh, 0/100 ván thuê thấp hơn bỏ trống. Ván cũ chưa có trường giá công vẫn giữ mức cũ. Hai lô B và C khác cả giá mua lẫn phí lắp, không thể quy toàn bộ chênh lệch tiền cho lụt.

Chạy lại bằng `cargo run --quiet --example balance -- --before` và `cargo run --quiet --example balance`.

## Vận hành thử

- Khi mất mạng, kết nối lại và đọc mốc vừa lưu. Nếu DB bị dừng, khởi động lại DB rồi khởi động lại Axum. Không xóa volume để xử lý mất kết nối.
- Trước nâng cấp, giữ bản mã, lockfile, cấu hình cây tương ứng và dùng `docker compose exec -T db pg_dump -U farm -Fc farm` với đầu ra chuyển vào tệp bảo mật. Khôi phục vào DB mới, đối soát ví, lô đất, nợ và phiên bản rồi dùng GARDEN_DB để trỏ bản kiểm tra vào đó. Nếu sai, quay lại mã và DB cũ. Không ghi đè DB gốc.
- Với lỗi mất ván, ghi mốc ngày, thao tác gần nhất và mã phản hồi HTTP. Không ghi cookie, mật khẩu hoặc toàn bộ save vào báo lỗi công khai.
- Chưa triển khai Internet. Hiện dùng một kết nối PostgreSQL có khóa tuần tự, cookie dành cho HTTP loopback và mã luật phiên bản 1. Trước phát hành cần HTTPS, cookie Secure, giới hạn tốc độ, tải nhiều phiên, kế hoạch nâng schema, kiểm thử với người mới và xác nhận đích triển khai.

### Vận hành theo kế hoạch

- Chrome thử [lập kế hoạch](08-plan.png), bắt buộc đặt dự phòng, chọn thuê, bấm Chạy một lần, đổi 1× sang 4× rồi 14×, kiểm tra sau 13 ngày khu đã trống và có hàng hoặc ghi nhận mất trắng. Sửa dự phòng từ 10 lên 25 triệu và mở lại để kiểm tra.
- Rust kiểm tra kết quả một vụ với cùng trạng thái ban đầu qua các tốc độ, hàng vào kho và không tái gieo. Kiểm tra mua bù đúng phần thiếu, chặn cả tiền công và vật tư, nạp ván cũ, tiếp tục giữa việc, tắt tự chăm và chặn thu hồi giữa nhịp.
