# Thiết kế gameplay

[Lộ trình](README.md) · [Kinh tế](economy.md) · [Nội dung](content.md) · [Kiến trúc](architecture.md)

Các ràng buộc **đã chốt** nằm trong [bảng phạm vi](README.md). Cách bố trí màn hình, luật chi tiết, con số và ví dụ dưới đây là **đề xuất chơi thử**.

## Trải nghiệm cần tạo

**Đã chốt** — Người chơi tập trung quy hoạch từng khu và quản lý cả vườn. Một kế hoạch phải vận hành qua nhiều ngày mà không cần người chơi điểm danh, bấm hết ngày hay giao lại từng việc chăm sóc mỗi sáng.

Các quyết định chính là dành bao nhiêu đất cho từng giống, thuê người ở đâu, chọn đầu ra nào và còn đủ vốn đến vụ thu hay không. Ngày và giờ vẫn là đơn vị để tính sinh trưởng, chi phí và thời hạn. Người chơi quyết định bán và trồng vụ mới.

### Mở màn và vụ đầu

1. Laptop hiện thư cắt giảm nhân sự. Cắt sang cảnh căn nhà nhỏ ở góc vườn, thùng đồ từ văn phòng và tiếng gà. Cho phép bỏ qua. Hiện **100.000.000 đ** trong ví và **5 kỳ × 15.000.000 đ** riêng trên lịch.
2. Chạm biển “Đất nhà” để nhìn toàn bộ 500 m² trồng được. Gợi ý kéo một khu 100 m². Cho sửa hoặc chọn diện tích khác, giữ phần còn lại để dành.
3. Chọn giống, lao động, đầu ra và mức dự phòng chung. Xem phí gieo, đơn giá chăm sóc và số dư. Bật kế hoạch một vụ.
4. Bấm **Chạy** một lần, theo dõi nhiều khu. Máy chủ tự xếp việc chăm và thu khi đủ điều kiện. Việc thủ công được xếp trước.
5. Hàng chưa cam kết vào kho chờ người chơi bán. Hàng đã ký bao tiêu giao theo thời hạn cam kết. Không tự tái gieo.

### Màn hình chính

| Vùng | Nội dung và thao tác |
| --- | --- |
| Trên cùng | Ngày, giờ, thời tiết, tiền khả dụng, sức khỏe, sức làm việc, số ngày tới kỳ tiền quan trọng. Bấm tiền mở sổ. |
| Giữa | Góc nhìn chéo 2.5D, kéo camera và zoom. Nhà ở góc, cây theo giai đoạn, người đang làm, tuyến nước và các lô có thể mua. Chọn bằng mặt đất, không để tán cây che vùng bấm. |
| Bên phải | Thẻ ngữ cảnh của khu, lô hoặc nhân vật. Hiện diện tích, tình trạng, dự kiến xong, chi phí và tác động trước khi xác nhận. |
| Phía dưới | Hàng việc, cửa hàng, kho, đầu ra, ngân hàng, chỉnh tốc độ và nút Chạy đổi thành Tạm dừng tại cùng vị trí. |
| Nhật ký | Gộp cảnh báo lặp theo khu và ngày. Mỗi dòng có thời điểm, nguyên nhân, hậu quả, liên kết đến khu hoặc khoản tiền. |

Đề xuất dùng lớp phủ chuyển đổi giữa **cây trồng**, **độ ẩm và tuyến nước**, **rủi ro ngập**, **quyền sở hữu**. Kết hợp màu với ký hiệu và chữ. Khi rê qua vùng bị nhà che, làm mờ mái nhà. Khi tua, giảm chuyển động lặp và giữ nút dừng luôn nhìn thấy.

## Nhịp thời gian

**Đã chốt** — Chạy liên tục qua nhiều ngày, điều chỉnh tốc độ và tạm dừng. Tự chăm và thu theo lao động từng khu, chi trong giới hạn dự phòng người chơi đặt. Không bán chợ, trồng lại hay vay thay người chơi.

**Bản thử** — Một nhịp 650 ms tiến 1, 4 hoặc 14 giờ làm việc. Khi mở bảng quản lý, đồng hồ tạm dừng để giữ báo giá. Luật chi tiết và các giới hạn nằm trong [tiến độ](progress.md).

| Khi đang tua | Phản ứng |
| --- | --- |
| Cây chín, hết nước, bão, ốm, sâu bệnh, hết trợ cấp, nợ đến kỳ thông thường | Tiếp tục, ghim cảnh báo. Việc không đủ điều kiện chuyển sang chờ. Chỉ mua vật tư và thuê theo kế hoạch đã duyệt. Không tự vay hay chữa bệnh. |
| Người chơi bấm Dừng | Ngừng yêu cầu tiến thời gian, lấy mốc cuối server đã xác nhận. Hiện các việc quan trọng đã xảy ra. |
| Có nguy cơ thu hồi | Dừng trước bước có thể làm mất tài sản. Mở chi tiết số thiếu, hạn cuối, đất bị ảnh hưởng và hành động còn khả thi. Xem [luồng ngân hàng](economy.md). |
| Mất kết nối, đóng tab hoặc tải lại | Không cộng bù thời gian thực. Khi vào lại, tải trạng thái đã lưu, mở ở chế độ dừng. Nếu đang cảnh báo thu hồi thì giữ nguyên cảnh báo. |

Gợi ý thứ tự trong một mốc trùng giờ để tái hiện kết quả. Hoàn tất công việc đã đủ thời lượng → ghi thu nhập đã cam kết và trợ cấp đến hạn → quyết toán chi phí đến hạn → kiểm tra rủi ro thu hồi → cập nhật thời tiết, nước, sâu bệnh, sinh trưởng và sức khỏe → chuẩn bị mốc kế. Khi bị chặn, lưu cả bước đang chờ để không xử lý lại các khoản vừa ghi. Chốt thứ tự trước P01 và thêm test cho sự kiện trùng giờ.

## Quy hoạch, cây trồng và việc làm

- **Lô đất** là đơn vị sở hữu, có diện tích, vị trí và nguồn nước. **Khu trồng** là phần người chơi vạch ra trong một lô. **Vụ** là một lần trồng một giống trên khu đó. Tách ba khái niệm để đổi cây mà vẫn giữ đất, lịch sử, đường nước và thế chấp.
- Thử vườn gốc 20 × 25 m. Một lần kéo tạo một khu, ví dụ 100 + 150 + 250 m². Có thể để đất trống. Báo lý do khi vượt ranh hoặc chồng lấn. Chỉ cho tách, gộp khu trống liền nhau nếu hình mới hợp lệ. Xóa khu không xóa lô. Nhà và nền đường trang trí không trừ vào 500 m².
- Một lệnh gieo, tưới, bón, phun hoặc thu hoạch áp dụng cho cả khu. Định mức theo diện tích, làm tròn theo đơn vị vật tư sau khi tính tổng. Trước khi đặt việc, hiện tiền, vật tư, giờ công, người thực hiện và thời điểm dự kiến xong.
- Vòng đời đề xuất gồm đất trống → làm đất → gieo → sinh trưởng → chín → thu hoạch → trống. Có thể chuyển sang mất trắng rồi dọn khu. Thu hoạch tạo lô hàng riêng. Tách hàng còn bán được, đã bán và hỏng để không thu tiền hai lần.
- Công việc có trạng thái xếp hàng, đang làm, chờ điều kiện, xong hoặc hủy. Giữ chỗ vật tư khi xếp, trừ khi bắt đầu, hoàn phần chưa tiêu nếu hủy. Việc dở cuối ngày giữ tiến độ. Không cho hai người cùng thu một vụ.
- Sức làm việc giảm theo giờ và hồi khi nghỉ. Sức khỏe giảm khi làm quá sức nhiều ngày, tăng nguy cơ ốm. Khi ốm, hiện thời gian nghỉ, tiền khám và hiệu quả dự kiến. Công nhân làm nhanh hơn, tính tiền theo việc và không rút sức chủ vườn. Cho xem thời điểm hoàn thành của hai phương án cạnh nhau.

## Nước, vị trí và mở rộng

**Đã chốt** — Mua lô liền kề bằng tiền. Chọn sông hoặc kênh thủy lợi. Game tự nối tuyến có thu phí. Vị trí gần sông tăng nguy cơ lụt. Mọi lô mở rộng đều thuộc phạm vi thế chấp toàn bộ nhà vườn.

**Đề xuất luồng mua**

1. Hiện viền lô có chung cạnh với đất đã sở hữu. Chạm một góc không tính. Cho mua nối tiếp qua lô đã mua. Người chơi xem giá đất, diện tích, khoảng cách tới sông, nguy cơ ngập, nguồn khả dụng và ước tính tiền đấu nối trước khi mua.
2. Chọn một lô. Hiện tiền còn lại sau mua, nghĩa vụ sắp đến và cảnh báo nếu đang vay. Mua lô bằng một giao dịch. Nếu đang thế chấp, thêm lô vào tài sản bảo đảm ngay trong giao dịch đó. Không tự tăng dư nợ hoặc giải ngân thêm.
3. Mở thẻ **Dẫn nước**, chọn sông hoặc kênh. Game tính đường đi ngắn nhất qua hành lang cho phép, vẽ tuyến xem trước và báo giá. Xác nhận mới thu phí lắp và kích hoạt. Có thể mua đất trước rồi nối sau. Nếu chưa có tuyến, hiển thị rõ giới hạn tưới và giữ quyền sở hữu.
4. Phí thử = phí lắp theo nguồn + chiều dài tuyến hợp lệ × đơn giá mỗi mét. Tách phí một lần khỏi tiền vận hành và nước sinh hoạt. Nếu không có đường đi, báo lý do, không thu tiền. Có thể triển khai bằng đồ thị nút nối sẵn, không bắt vẽ từng đoạn.
5. Mỗi mốc tưới tính lượng cần theo cây, giai đoạn và m². Trừ nước mưa hữu ích, cấp tối đa theo công suất tuyến. Khi thiếu, hiện khu bị ảnh hưởng và cho chọn ưu tiên. Nước dư quá ngưỡng gây úng. Thử cho kênh ổn định hơn và nguồn sông biến động theo thời tiết.

**Ví dụ bản đồ thử** — Lô A ban đầu nối cạnh B sát sông và C xa sông. D chỉ giáp B. Ban đầu mua được B hoặc C. Mua B mở D. B dùng kênh vẫn dễ ngập hơn C dùng sông nếu mọi yếu tố địa hình khác bằng nhau. Chỉ đổi nguồn của B không được làm thay đổi nguy cơ do vị trí.

## Rủi ro có cách đối phó

| Tình huống | Dấu hiệu và quyết định | Hậu quả cần giải thích |
| --- | --- | --- |
| Mưa | Dự báo và độ ẩm. Hoãn tưới hoặc thoát nước. | Mưa vừa giảm nhu cầu tưới, mưa kéo dài có thể gây úng. |
| Bão | Cảnh báo theo vùng. Thu sớm nếu được hoặc thuê người chạy đua với thời gian. | Giảm sản lượng với cây nhạy gió, có thể mất trắng. |
| Lụt | Lớp nguy cơ theo vị trí, mức nước và thời gian ngập. | Cùng một đợt nước có thể phá lô sát sông và chỉ ảnh hưởng nhẹ lô xa. |
| Sâu bệnh | Dấu trên lá, mức nhiễm và thời gian còn lại. Chọn phun tay, thuê hoặc dùng drone. | Chậm xử lý giảm sản lượng. Phun đúng lúc giảm tổn thất, không hồi sinh vụ đã mất. |

Ghi riêng từng nguyên nhân trong báo cáo vụ. Dùng cùng một đợt thời tiết cho vùng, sau đó tính tác động tại từng khu. Giới hạn sản lượng còn lại từ 0 đến mức có thể thu, tránh trừ chồng khiến sản lượng âm.
