# Cây trồng, thiết bị và chuyện trong xóm

[Lộ trình](README.md) · [Vụ đầu](phases/02-first-harvest.md) · [Mở rộng nội dung](phases/07-progression.md)

**Đã chốt** — Làng quê Việt, minh họa hoạt hình 2.5D, hài đời thường pha nghề dev. Khoảng 20 loại cây, cửa hàng nông nghiệp, drone phun thuốc, máy và công cụ tăng năng suất.

**Đề xuất sáng tạo** — Tên, tính cách, thời gian trồng và đặc điểm dưới đây phục vụ gameplay. Đây là các thông số trò chơi để thử nghiệm.

## Danh mục 20 loại cây

Ba dòng đầu dùng để thử sự khác biệt giữa quay vòng nhanh, chăm kỹ và chôn vốn lâu. Ngày tính từ hoàn tất gieo đến lần thu đầu trong điều kiện thử lý tưởng. Đợt đầu dùng một lần thu mỗi vụ. Chỉ mở thu nhiều lứa nếu đã duyệt luật tái thu.

| # | Cây | Ngày game | Nước | Vốn | Lý do cân nhắc |
| ---: | --- | ---: | --- | --- | --- |
| 01 | Rau muống | 12 | Cao | Thấp | Thu nhanh, dễ thử vụ đầu, phải để ý nước. |
| 02 | Cà chua | 32 | Vừa | Vừa | Chăm đúng lúc được giá, trái dễ hỏng nếu chờ chợ. |
| 03 | Khoai lang | 45 | Thấp | Vừa | Ít phải tưới, đổi lại tiền bị giữ lâu và ngại ngập. |
| 04 | Cải xanh | 15 | Vừa | Thấp | Dễ xen lịch thu, cần kiểm tra sâu lá. |
| 05 | Xà lách | 18 | Vừa | Vừa | Bán sớm có lợi, bất lợi trong đợt mưa dài. |
| 06 | Mồng tơi | 14 | Cao | Thấp | Dùng công tưới đổi lấy vòng quay ngắn. |
| 07 | Hành lá | 20 | Vừa | Thấp | Hợp khu nhỏ, giá chợ dao động mạnh. |
| 08 | Rau mùi | 16 | Vừa | Thấp | Ít vốn, thị trường dễ dư cung. |
| 09 | Dưa leo | 24 | Cao | Vừa | Cần tưới đều, lợi nếu thu kịp trước bão. |
| 10 | Đậu cô ve | 25 | Vừa | Vừa | Tốn giờ hái, có lý do thuê theo việc. |
| 11 | Đậu bắp | 27 | Thấp | Vừa | Hợp tuyến nước yếu, thời gian bán ngắn. |
| 12 | Ớt | 42 | Vừa | Cao | Giá biến động lớn, hấp dẫn người chấp nhận rủi ro. |
| 13 | Cà tím | 34 | Vừa | Vừa | Dễ so hiệu quả phun tay và drone trên diện tích lớn. |
| 14 | Củ cải trắng | 23 | Vừa | Thấp | Có thể đợi giá sau thu, nhạy với úng. |
| 15 | Cà rốt | 39 | Vừa | Vừa | Đòi hỏi làm đất kỹ, hợp máy xới. |
| 16 | Bắp | 46 | Vừa | Vừa | Tốn đất, nhạy gió, đáng thử bao tiêu. |
| 17 | Đậu phộng | 50 | Thấp | Vừa | Hợp lô xa nước, thiệt hại cao khi lụt. |
| 18 | Bí đỏ | 48 | Vừa | Cao | Chiếm khu lâu, sau thu có thể chờ giá. |
| 19 | Dưa hấu | 40 | Cao | Cao | Lãi tiềm năng lớn, rủi ro tập trung khi chín đồng loạt. |
| 20 | Dưa lưới | 55 | Vừa | Cao | Phải kiểm soát ẩm và sâu, phần thưởng cho vườn vận hành tốt. |

Mỗi giống cần ID ổn định, tên, giai đoạn và hình ảnh, định mức giống/phân/thuốc, lượng nước, giờ công, mức nhạy rủi ro, sản lượng theo m², thời gian chín và bảo quản, giá cơ sở, biên độ giá và điều kiện bao tiêu. Bảng trên chưa phải bộ config để phát hành. P02 điền đủ dữ liệu cho 3 giống trước, P07 mới điền 17 giống còn lại.

## Cửa hàng và tiến bộ

| Mặt hàng | Tác dụng thử nghiệm | Đánh đổi và cách xem hiệu quả |
| --- | --- | --- |
| Giống, phân, thuốc | Mua theo định mức khu, bù phần thiếu sau khi trừ kho. | Hiện số gói, phần thừa, giá mỗi gói và tổng tiền. |
| Bộ cuốc và dụng cụ | Giảm giờ công và hao sức khi làm đất thủ công. | Vốn nhỏ, chỉ tác dụng với việc phù hợp. |
| Máy xới | Tăng diện tích chuẩn bị được trong ngày. | Giá mua và nhiên liệu. So giờ tiết kiệm trên 100 m² và 1.000 m². |
| Máy bơm | Tăng lượng nước cung cấp trong giới hạn của nguồn. | Tốn chi phí vận hành, không giải quyết lụt chỉ bằng nâng công suất. |
| Drone phun thuốc | Phun diện rộng nhanh, giảm thiệt hại do xử lý trễ và tăng sản lượng thực thu. | Vẫn cần thuốc và năng lượng. Gió lớn có thể cản bay. Không cứu cây đã chết. |

Khi xem máy, hiển thị việc áp dụng, giờ tiết kiệm, chi phí mỗi lượt và số vụ ước tính để hoàn vốn. Nếu tiết kiệm ròng không dương, báo rõ chưa có điểm hòa vốn theo cách dùng hiện tại.

## Hài hước xuất phát từ việc đang xảy ra

**Mạch truyện đề xuất** — Chiếc laptop theo dev về quê. Ban đầu dùng để đọc mail layoff, sau làm sổ vườn. Đến khi mua drone, dev lại ngồi trước màn hình cả ngày. Mẹ nhìn ra vườn rồi hỏi “Ủa, rồi khác hồi con đi làm chỗ nào?”

| Lúc kích hoạt | Lời thoại thử | Thông tin hoặc thao tác đi kèm |
| --- | --- | --- |
| Vẽ xong khu đầu | Mẹ “Con chia vườn đẹp đó. Giờ ai cuốc?” | So sánh tự làm với thuê. |
| Lần đầu gặp sâu | Dev “Hồi trước bug chỉ ăn RAM. Con này ăn cả luống.” | Mở khu bị nhiễm và chi phí xử lý. |
| Thuê được người làm nhanh hơn | Chú Tư “Con cứ đứng đó ước lượng. Chú làm sắp xong rồi.” | Hiện giờ còn lại và tiền công. |
| Thu đủ 5 kỳ trợ cấp | Mẹ “Tháng sau bên chuyển khoản cho con là cô bán rau ngoài chợ đó.” | Hiện ngày kết thúc trợ cấp và dự báo dòng tiền. |
| Giá giảm sau ngày thu | Cô Sáu “Giá hôm qua cô mua được. Hay con có rau hôm qua?” | Mở lịch sử giá và hạn bảo quản. |
| Chọn đất gần sông | Chú Tư “View sông. Mùa mưa có khi sông cũng qua xem mình.” | Làm nổi vùng ngập, không che giá mua. |
| Mua drone lần đầu | Dev “Cuối cùng cũng được làm việc trên mây.” | Xem thuốc, pin và giới hạn gió. |

Đặt thời gian nghỉ giữa các câu, ưu tiên câu chưa xem, cho tắt thoại và đọc lại trong nhật ký. Không hiện câu đùa lặp mỗi mốc tua. Khi nguy cơ mất nhà, chỉ hiện thông tin và lựa chọn rõ ràng.

## Ý tưởng thêm để xét sau khi vòng chơi chính ổn

- **Báo cáo cuối tuần “Họp đứng ngoài vườn”** — Nhân vật kể một việc làm tốt, một khoản lỗ và một việc nên làm tuần tới từ dữ liệu thực của ván. Có thể bấm thẳng tới khu cần chăm.
- **Nhận sửa Wi-Fi trong xóm** — Một cách kiếm tiền khi cạn vốn, mất vài giờ đúng lúc vườn cần người. Giới hạn tần suất và thu nhập để làm vườn vẫn là nghề chính.
- **Chợ phiên và đơn đặt cỗ** — Đơn nhỏ có lịch báo trước giúp người chơi phối hợp ngày gieo của nhiều khu và cân nhắc rủi ro vụ trễ.
- **Mục tiêu tự chọn** — Sống trọn tháng không trợ cấp, trả hết nợ, mua lô đầu hoặc thu hoạch đủ 20 giống. Chỉ ghi nhận thành tích, không tạo điều kiện thắng hay thua mới.
