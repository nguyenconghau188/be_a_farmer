# Kinh tế, dòng tiền và nguy cơ mất vườn

[Lộ trình](README.md) · [Gameplay](gameplay.md) · [P03](phases/03-life-and-work.md) · [P05](phases/05-bank.md)

**Đã chốt** — Vốn 100.000.000 đ, trợ cấp 15.000.000 đ/tháng trong 5 tháng, tổng trợ cấp 75.000.000 đ. Có sinh hoạt phí, hóa đơn, vốn sản xuất, bệnh tật, thuê người, mua sắm, đầu ra có rủi ro và thế chấp toàn bộ nhà vườn. Chỉ thu hồi nhà vườn mới kết thúc ván.

**Đề xuất** — Mọi con số và quy tắc chi tiết bên dưới là dữ liệu giả lập dùng cho game, chưa được duyệt. Không dùng làm giá nông sản, hướng dẫn canh tác hay điều khoản vay ngoài đời.

**Cập nhật 0.2.0** — Chủ dự án duyệt dùng các quy tắc sau làm cấu hình thử. Giữ phép tính mẫu để đối chiếu. Mức công của bản chơi hiện tính theo việc, xem [thử cân bằng](phases/08-results.md) và [thông số thực tế](progress.md).

## Lịch và số dư mẫu

Thử tháng 30 ngày, ngày làm việc 06:00–20:00. Ván bắt đầu ngày 1 với đúng vốn gốc. Mỗi tối trừ 150.000 đ sinh hoạt. Cuối các ngày 30, 60, 90, 120, 150 nhận trợ cấp trước khi quyết toán hóa đơn. Thử điện 800.000 đ, nước sinh hoạt 400.000 đ, internet 300.000 đ mỗi tháng. Tách chi phí tưới sản xuất thành dòng riêng.

| Cuối kỳ, nếu không sản xuất và không chi thêm | Trợ cấp lũy kế | Tổng sinh hoạt và hóa đơn | Còn tiền |
| --- | ---: | ---: | ---: |
| Ngày 1 | 0 | 150.000 | 99.850.000 |
| Ngày 30 | 15.000.000 | 6.000.000 | 109.000.000 |
| Ngày 150 | 75.000.000 | 30.000.000 | 145.000.000 |
| Ngày 180 | 75.000.000 | 36.000.000 | 139.000.000 |

**Điểm cần chơi thử** — Với bộ số này, người chơi không làm gì vẫn còn 1 triệu sau 29 tháng. Áp lực tháng 6 là dòng tiền bắt đầu âm, chưa phải nguy cơ phá sản ngay. Đo xem người chơi có động lực đầu tư hay chỉ tua để lấy trợ cấp. Thử cho xem dự báo tiền, cơ hội mùa vụ và mục tiêu tự chọn. Giữ nguyên vốn và trợ cấp đã chốt.

## Sổ tiền

- Ghi từng khoản thu, chi, số dư sau giao dịch, ngày giờ và nguồn liên quan (khu, vụ, lô, công việc, hợp đồng hoặc khoản vay). Cho lọc theo ngày, tháng, vụ và loại. Mua vật tư trừ tiền đúng một lần. Khi dùng chỉ di chuyển giá vốn từ tồn kho sang vụ.
- Tách **dòng tiền** khỏi **lãi vụ**. Vay ngân hàng là tiền vào kèm dư nợ, không phải doanh thu. Trả gốc giảm dư nợ, lãi vay là chi phí. Đất và máy được theo dõi như tài sản, không tính lại toàn bộ giá mua vào mỗi vụ.
- Lãi trực tiếp của vụ = doanh thu đã bán − giá vốn vật tư đã dùng − thuê người − vận hành và tưới của vụ. Hiển thị riêng giờ tự làm. Nếu còn hàng, ghi “tạm tính”, tách giá trị dự kiến khỏi tiền trong ví.
- Mua tùy chọn vượt số dư thì từ chối trước khi ghi. Phí bắt buộc thiếu tiền thì thu phần có thể và ghi phần còn thiếu thành công nợ riêng. Liệt kê khoản cần thanh toán sớm nhất. Không tự vay. Cần chốt thứ tự thu nợ, cách trả phần thiếu và giới hạn nợ trước P03.
- Đề xuất chống kẹt khi ví trống, không còn hàng và chưa vay bằng việc làm ngắn ngày trong xóm, đổi giờ và sức lấy ít tiền. Cần duyệt trước khi thêm. Luôn cho xem lựa chọn vay nếu đủ điều kiện và phương án phục hồi đã duyệt.

## Thử một vụ 100 m²

Bộ số thử của rau muống. Mua vừa đủ 400.000 đ giống, 500.000 đ phân, 200.000 đ thuốc. Tưới và vận hành 100.000 đ. Tự làm hết 1.200.000 đ tiền mặt. Thuê thêm tốn 600.000 đ, tổng 1.800.000 đ. Nếu thu 200 kg, hòa vốn trực tiếp lần lượt ở 6.000 và 9.000 đ/kg.

| Kịch bản | Doanh thu | Lãi tự làm | Lãi khi thuê |
| --- | ---: | ---: | ---: |
| Bao tiêu 200 kg × 11.000 đ | 2.200.000 | +1.000.000 | +400.000 |
| Chợ lên 200 kg × 16.000 đ | 3.200.000 | +2.000.000 | +1.400.000 |
| Chợ xuống 200 kg × 5.000 đ | 1.000.000 | −200.000 | −800.000 |
| Ngập mất nửa vụ, bao tiêu 100 kg | 1.100.000 | −100.000 | −700.000 |
| Mất trắng sau khi đã chi hết | 0 | −1.200.000 | −1.800.000 |

Nếu 500 m² cùng trồng 2 vụ như vậy trong một tháng, bao tiêu đủ hàng và mọi chi phí tăng tuyến tính, tự làm lãi trực tiếp 10 triệu, thuê toàn bộ lãi 4 triệu. Trừ 6 triệu sinh hoạt, dòng tiền trước trợ cấp lần lượt là +4 triệu và −2 triệu. Đây là phép thử giới hạn. Cần mô phỏng xem giờ công, nước và thời gian chuyển vụ có thực sự cho phép đạt mức đó.

## Hai kênh bán

1. **Bao tiêu** — Đề xuất ký theo khu trước khi gieo, cố định giá và hạn giao, mua sản lượng thực thu tới mức cam kết. Hiện phí và điều kiện trước khi ký. Thử không phạt thiếu hàng do thiên tai. Giao tự động phần đã cam kết khi thu hoạch hợp lệ. Hàng dư vào kho. Khi hết hạn, tách rõ phần đã giao và phần được bán tự do.
2. **Chợ** — Cập nhật giá theo ngày game, xu hướng mùa, cung cầu giả lập và biến động có giới hạn. Hiện giá hiện tại, lịch sử, hòa vốn và thời gian bảo quản. Server cấp báo giá gắn với loại hàng, khối lượng và mốc hiệu lực. Nếu giá đã đổi, yêu cầu xác nhận lại. Không bán lại hàng dành cho hợp đồng.
3. **Cân bằng** — Mục tiêu là bao tiêu ổn định hơn, lợi nhuận trung bình thấp hơn qua nhiều vụ. Khi chợ rớt, bao tiêu có thể tốt hơn. So sánh cùng cây, thời tiết, khối lượng và nhiều chuỗi giá. Báo cáo trung vị, trung bình, tỷ lệ lỗ và mức lỗ tệ nhất.

## Ngân hàng và điểm dừng bắt buộc

**Đã chốt** — Người chơi chủ động vay khi thiếu tiền. Nhà, vườn gốc và mọi lô mở rộng cùng nằm trong thế chấp. Mua thêm đất trong khi vay cũng thuộc phạm vi này. Tua phải dừng khi có nguy cơ mất tài sản. Thua chỉ khi ngân hàng thực sự thu hồi.

**Đề xuất vòng đời**

1. Chưa vay → xem đề nghị. Hiện tổng giá trị bảo đảm, từng lô, tiền nhận, lãi, lịch trả, hạn cuối và hậu quả. Xác nhận một lần mới giải ngân và đặt thế chấp. Thử một khoản đang hoạt động, không tự nâng hạn mức khi mua đất.
2. Đang trả → trả đúng hạn hoặc trả trước. Mỗi lần trả tách gốc và lãi. Tất toán giải chấp cả những lô mua sau ngày vay. Nếu thiếu kỳ trả, chuyển quá hạn, cho thấy thời gian khắc phục.
3. **Nguy cơ thu hồi** → tại mốc cảnh báo cuối, chặn mọi cách tiến thời gian trước khi xử lý thu hồi. Lưu trạng thái chặn cùng số tiền cần trả và hạn. Hiện phương án bán hàng đang có, trả phần thiếu hoặc xem hậu quả nếu tiếp tục. Không để popup hoặc tải lại tự xác nhận.
4. Trả đủ → thoát trạng thái nguy cơ, cập nhật lịch hoặc giải chấp. Nếu còn thiếu, người chơi phải xác nhận rõ việc tiếp tục tới hạn với rủi ro thu hồi. Chỉ áp dụng xác nhận cho kỳ đang cảnh báo. Kiểm tra lại dư nợ tại hạn trước khi thu hồi. Không lặp cảnh báo vô hạn cho cùng một mốc.
5. Thu hồi → chuyển toàn bộ nhà vườn sang trạng thái bị thu hồi một lần, khóa lệnh thay đổi ván, hiện báo cáo nguyên nhân và cho phép bắt đầu ván mới. Ván cũ giữ lịch sử.

**Kịch bản kiểm tra đề xuất** — Vay 20 triệu, lãi đơn 1% mỗi tháng tính trên gốc còn lại đầu kỳ, gốc trả đều 5 kỳ. Kỳ đầu 4,2 triệu, kỳ hai 4,16 triệu nếu kỳ đầu đã trả đủ. Thử ân hạn 3 ngày, cảnh báo bắt buộc trước hạn cuối 1 ngày. Kịch bản này chưa quy định phí trễ hay lãi phát sinh trong ân hạn. Cần chốt các khoản ấy trước khi triển khai.

## Kiểm tra cân bằng trước khi phát hành

- So sánh người chỉ tua, người tự làm, người thuê hết, người đa dạng cây, người vay sớm và người mua đất sát sông. Dùng cùng chuỗi sự kiện để so tác động chiến lược.
- Ghi ngày thu tiền đầu, giờ làm, ngày ốm, tiền cuối tháng 5 và 6, số vụ lỗ, nguyên nhân vay, tỷ lệ cứu được vườn và thời gian thu hồi vốn thiết bị.
- Thử liên tiếp mất mùa, giá chạm đáy, ốm khi cây chín, ngập lô mới mua, mất mạng khi trả nợ. Xác nhận không có đường thua ngoài thu hồi, không tạo tiền khi thử lại và không có trạng thái kẹt ngoài chủ đích.
