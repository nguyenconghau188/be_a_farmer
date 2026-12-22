# Tiến độ 0.2.0 · 22/12/2026

[Lộ trình](README.md) · [Chạy game](../README.md) · [Kiểm thử và cân bằng](phases/08-results.md)

**Đã chốt** — Phaser, Rust và PostgreSQL. Chủ dự án duyệt luật đề xuất làm cấu hình thử và cho phép tự điều chỉnh có ghi chép. Đây là bản chơi local tích hợp nhiều phase, chưa nghiệm thu toàn bộ hay phát hành công khai.

| Phase | Chơi được hoặc đã kiểm tra | Còn lại |
| --- | --- | --- |
| P01 | Axum, Argon2, cookie 7 ngày, một ván đang chơi, lưu PostgreSQL, kiểm tra chủ ván, chuyển quyền tab, khóa phiên bản và chống lặp. Có CI Rust. | Giới hạn tốc độ, pool kết nối, giao diện chỉ đọc khi tab khác điều khiển, migration giữa các bộ luật. |
| P02 | Mở đầu có thể bỏ qua. Chia khu, kéo sửa ranh, tách, gộp, xóa khu trống. Nhân vật đi theo lối giữa các lô và diễn hoạt theo việc đầu hàng đợi. Xếp việc, hủy việc chưa chạy, giữ hàng, thu và trồng lại. | Kiểm tra với người mới, cải thiện đường đi tránh vật cản trong khu. |
| P03 | Phí sống và hóa đơn, nợ phí, làm thuê, sức lực, ốm, nghỉ và chữa bệnh. Cạn vốn có thể đi sửa Wi-Fi. Sổ tiền dự tính tới ngày cây chín gần nhất. | Đổi người giữa việc, báo cáo tháng chi tiết. |
| P04 | Dự báo ngày mai, mưa, bão, ngập, sâu, mất trắng. Giá 7 ngày, hạn hàng, giao đúng hạn hoặc bán chợ. | Hợp đồng hiện nhận toàn bộ sản lượng thực thu. Chưa chọn hạn ngạch, chưa có mô hình cung cầu theo mùa. |
| P05 | Vay, trả kỳ, nhập số trả một phần, trả tối đa trong ví, tất toán, chặn trước thu hồi, bán hàng để trả nợ, mất mọi lô, lưu ván thua và chơi lại. | Định giá từng tài sản, mở lại sổ chi tiết của ván đã thua. |
| P06 | Lô A/B/C/D, kiểm tra kề nhau, mua thêm lúc vay, xem trước tuyến nước có phí, giới hạn tưới. Bản đồ chung có lớp nguy cơ lụt, đổi ưu tiên việc chưa chạy. | Tuyến cố định theo cặp lô và nguồn, chưa tìm đường trên đồ thị. Đổi ưu tiên bằng nút thay vì kéo. |
| P07 | Sổ 20 giống có hình riêng, 5 giai đoạn, mua nhanh phân và thuốc, bộ lọc, cuốc, máy xới, bơm, drone, thoại ngắn và tùy chọn giảm chuyển động. | Cần so hiệu quả thiết bị trên nhiều diện tích. |
| P08 | Kiểm thử Rust, Chrome, restart, phục hồi DB thử và so 6 chiến lược. | Cần thử với người chơi thật, kiểm tra tải nhiều phiên và trình duyệt khác, chốt môi trường, bảo mật và ngưỡng phát hành. |

## Luật bản thử

- 06–20 giờ, bấm Chạy, mỗi 650 ms tiến 1, 4 hoặc 14 giờ làm việc. Qua đêm tự động. Không cộng thời gian thực. Tháng 30 ngày. Phí 150.000 đ/ngày, điện 800.000 đ, nước 400.000 đ, mạng 300.000 đ/tháng. Phần thiếu vào sổ nợ để người chơi trả. Trợ cấp cuối tháng trước hóa đơn.
- Gói phân 125.000 đ, thuốc 50.000 đ, giống theo [danh mục](../config/crops.preview.json). Một gói cho 25 m². Sản lượng tối đa 50 kg/25 m², giảm 20% nếu chưa bón, giảm thêm do thiên tai, thiếu nước hoặc bệnh. Giá bao tiêu cố định tới 5 ngày sau chín. Giá chợ mỗi ngày khoảng 45–183% giá bao tiêu. Làm đất và gieo là một việc. Việc thuê mất khoảng nửa thời gian, tối thiểu một giờ. Phí mới 37.500 đ/25 m²/việc, giữ phí cũ với ván tạo trước thay đổi.
- Nghỉ đêm hồi 70 sức và 3 sức khỏe (6 nếu ốm). Làm quá sức có thể bị ốm dưới 30 sức khỏe. Nghỉ cả ngày cộng thêm 15. Khám 500.000 đ. Sửa Wi-Fi nhận 450.000 đ sau 4 giờ, mất 32 sức, mỗi 7 ngày một lần.
- Một khoản vay 20 triệu, 5 kỳ 30 ngày, gốc 4 triệu/kỳ, lãi 1% trên dư nợ đầu kỳ. Tất toán trả cả lãi kỳ hiện tại. Không thu tự động. Ân hạn 3 ngày, chặn trước 1 ngày. Mọi lô đang sở hữu thuộc thế chấp trong khi còn nợ.
- B và C giáp A, D giáp B. Mỗi lô mới 200 m², giá lần lượt 24, 30 và 20 triệu. Lắp tuyến 1 triệu cộng 20.000 đ/m. Sông cấp 10–20 phần nước/ngày, kênh cấp 20. Bơm tăng 10. Nhu cầu 1–3 phần/25 m². Ưu tiên theo thứ tự hoàn tất việc tưới. Rủi ro khi lụt ở A/B/C/D tương ứng 18/72/8/48%, độc lập nguồn.


## Chi tiết bản cập nhật giao diện

- [Hình cây](../web/botany.js) dùng chỉ số tương ứng ID danh mục trừ 1. Mốc minh họa thử ở 0%, 16%, 40%, 72% và 100% tuổi chín, thêm trạng thái mất trắng. [Chuyển động](../web/worker.js) theo hàng đợi, không tự tăng giờ. Khi tua nhanh, việc có thể hoàn tất trước khi nhân vật đi hết quãng đường.
- Mua nhanh dùng cùng lệnh mua ở cửa hàng. Số gói cần mua bằng diện tích chia 25 trừ số có trong kho, tối thiểu 0. Chọn người thực hiện riêng, mua không tự giao việc. Nút × đóng cửa sổ, không xác nhận giao dịch hoặc bỏ chặn thu hồi.
- Dự báo chỉ tính khu đã gieo, chưa chín và chưa mất trắng. Lấy số dư cộng trợ cấp, trừ sinh hoạt, hóa đơn, phí tồn và số kỳ vay còn phải trả tính đến ngày chín gần nhất. Không giả định doanh thu hoặc chi phí mới. Số âm thể hiện phần vốn thiếu. Dự báo không đảm bảo đủ tiền vào từng ngày trước mốc đó.
- Trả một phần trong phạm vi kỳ hiện tại, trừ lãi trước gốc. Sửa ranh chỉ áp dụng cho khu trống trong cùng lô. Thay đổi thứ tự công việc không được vượt việc đang làm. Không đổi schema ván hay giá vật tư.


## Vận hành theo kế hoạch một vụ

- Đã chốt tự chăm và thu, người chơi quyết định bán và gieo tiếp, chọn lao động từng khu và tự đặt dự phòng. [Bộ lập lịch Rust](../src/game/planning.rs) dùng chung kho và một mức dự phòng cho cả vườn. Ván cũ chưa bật tự chăm cho tới khi người chơi chọn. Không tự bật lại sau khi thu.
- Cân chỉnh thử nghiệm. Việc đã giao chạy trước. Khi rảnh, ưu tiên thu hoặc dọn mất trắng, xử lý sâu, tưới khi độ ẩm còn tối đa 2 ngày và không mưa, rồi bón phân một lần. Ưu tiên drone đã có, chuyển sang phun thường khi bão. Tính phí theo việc, dùng tồn kho trước khi mua phần thiếu. Thiếu tiền thì bỏ qua việc đó và xét khu khác. Thay đổi lao động áp dụng cho việc mới.
- Mức dự phòng áp dụng cho gieo theo kế hoạch và chi tự động, không khóa sinh hoạt, hóa đơn hay giao dịch chủ động. Việc miễn phí vẫn có thể chạy. Không tự bán hàng trong kho. Bao tiêu là lựa chọn bán trước khi gieo. Hàng vẫn có hạn sử dụng khi chạy nhanh. Công việc vẫn có thể chậm do thiếu sức, thiếu nước, thiếu vốn hoặc hàng đợi dài.
