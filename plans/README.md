# Lộ trình phát triển Be a Farmer

[Trang dự án](../README.md) · [Gameplay](gameplay.md) · [Kinh tế](economy.md) · [Nội dung](content.md) · [Kỹ thuật](architecture.md)

**Đã chốt** là yêu cầu người chơi đã xác nhận. **Đề xuất** là thiết kế có thể thử và điều chỉnh. **Còn mở** cần quyết định trước khi làm phần phụ thuộc. Các phase dưới đây là **thứ tự triển khai đề xuất**, P00 đã có [bản chạy thử và kết quả kỹ thuật](phases/00-results.md), đang chờ thử với người mới. Các checkbox dùng để theo dõi khi bắt đầu phát triển.

[Tiến độ triển khai và kiểm thử sau P00](progress.md)

## Phạm vi đã chốt

| Nhóm | Yêu cầu |
| --- | --- |
| Bối cảnh | Dev bị layoff về quê, làng quê Việt minh họa hoạt hình 2.5D, nhà nhỏ ở góc vườn, hài đời thường pha nghề dev. |
| Nền tảng | Web PC, chơi đơn online. Backend Rust quản lý user, cấu hình, tiền và toàn bộ yếu tố tác động tài chính. |
| Xuất phát | 100 triệu đồng, đủ 500 m² canh tác ngoài phần nhà. Trợ cấp 15 triệu mỗi tháng trong 5 tháng. |
| Điều khiển | Quy hoạch theo khu, tự chăm và thu một vụ với lao động từng khu và dự phòng chung. Người chơi quyết định bán và trồng lại. Bấm Chạy một lần, chỉnh tốc độ và tạm dừng. Chỉ tự ngắt tua vì nguy cơ mất nhà vườn. Đóng tab hay mất mạng thì thời gian dừng. |
| Sinh kế | Sinh hoạt hằng ngày, điện, nước, internet. Tự làm tốn thời gian và sức khỏe, có thể ốm và tốn tiền chữa. Thuê người nhanh hơn, tốn tiền. |
| Sản xuất | Khoảng 20 loại cây, cửa hàng giống, phân, thuốc. Drone phun thuốc, máy và dụng cụ tăng năng suất. Mưa, bão, lụt, sâu bệnh có thể làm giảm hoặc mất sạch sản lượng. |
| Đầu ra | Công ty bao tiêu có lợi nhuận thấp hơn kỳ vọng bán tự do. Giá thị trường biến động, có lời hoặc lỗ. |
| Mở rộng | Dùng tiền mua lô liền kề. Chọn sông hoặc kênh thủy lợi, tự động nối tuyến có tính phí. Đất gần sông dễ lụt hơn. |
| Thua game | Chơi tự do. Khi thiếu tiền có thể thế chấp nhà và toàn bộ vườn, bao gồm đất mở rộng. Chỉ thua khi ngân hàng thu hồi. |

## Các mốc bàn giao

| Phase | Phụ thuộc | Kết quả người chơi hoặc đội phát triển kiểm tra được |
| --- | --- | --- |
| [P00 · Kiểm chứng thiết kế](phases/00-prototype.md) | — | Thử bố cục 2.5D, thao tác chọn khu, tua và mô hình dòng tiền trước khi làm nền tảng. |
| [P01 · Nền tảng online](phases/01-foundation.md) | P00 | Vào tài khoản, tạo ván, nhận đúng tiền, tua và tải lại an toàn. |
| [P02 · Vụ mùa đầu tiên](phases/02-first-harvest.md) | P01 | Từ vườn trống đến bán vụ đầu với 3 cây, một cửa hàng và một sổ tiền. **Bản chơi thử đầu tiên.** |
| [P03 · Chi phí và sức khỏe](phases/03-life-and-work.md) | P02 | Tự làm, thuê người, nghỉ, khám bệnh và sống qua tháng đầu không còn trợ cấp. |
| [P04 · Rủi ro và đầu ra](phases/04-risks-and-sales.md) | P03 | Có thể thắng giá, lỗ, mất trắng hoặc chọn bao tiêu trước vụ. |
| [P05 · Ngân hàng](phases/05-bank.md) | P04 | Vay, trả, thoát nguy cơ hoặc mất nhà vườn. **Đủ vòng chơi sinh tồn trên đất gốc.** |
| [P06 · Đất và nước](phases/06-land-and-water.md) | P04, P05 | Mua lô cạnh vườn, đấu nối có phí, đánh đổi giữa nguồn nước và lụt, cập nhật thế chấp. |
| [P07 · Thiết bị và nội dung](phases/07-progression.md) | P06 | Khoảng 20 cây, công cụ, máy, drone và các mẩu chuyện có phản ứng theo ván. |
| [P08 · Chơi thử và phát hành](phases/08-release.md) | P00–P07 | Bản web có thể triển khai, kiểm chứng cân bằng, phục hồi ván và vận hành thử. |

Mục đích của P02 là kiểm chứng việc quy hoạch, nhìn vườn lớn lên và đọc lãi lỗ có thú vị hay không. P02 dùng giá thu mua thử, chưa đánh giá được độ khó của game hoàn chỉnh. Không cần sản xuất 20 bộ hình cây trước khi kiểm chứng vòng chơi đó.

## Quyết định ngày 22/12/2026

Chủ dự án đã chọn Phaser, Rust và PostgreSQL, duyệt các luật trong plans làm cấu hình thử và cho phép tự cân chỉnh. Dùng Axum, JavaScript, tên đăng nhập và mật khẩu, một ván đang hoạt động. Các chi tiết triển khai và số liệu điều chỉnh nằm trong [tiến độ](progress.md).

## Bảng đề xuất gốc để đối chiếu

| Trước khi làm | Còn mở | Đề xuất để thử |
| --- | --- | --- |
| P00 → P01 | Engine, lưu trữ, đăng nhập, số ván mỗi tài khoản | Thử TypeScript + Phaser, Rust + Axum, PostgreSQL. Thử một ván đang chơi mỗi tài khoản và lưu lịch sử ván thua. Chọn cách đăng nhập sau khi xác định nơi triển khai. |
| P01 | Độ dài ngày, tháng, ngày nhận tiền, tốc độ tua | Dùng [lịch thử](economy.md), kiểm tra cảm giác dừng tua trước khi khóa thông số. |
| P02 | Hình dáng khu, diện tích nhỏ nhất, nguồn tưới vườn gốc | Kéo hình chữ nhật, bước 5 m, khu tối thiểu 25 m². Thử kênh có sẵn cho đất gốc, không thu phí lắp ban đầu. |
| P03–P04 | Mức phí, cách xử lý thiếu tiền, giá, thời hạn hợp đồng, thiệt hại | Chạy các kịch bản trong [kinh tế](economy.md) rồi điều chỉnh theo dữ liệu chơi thử. |
| P05 | Hạn mức, lãi, ân hạn, điều kiện xuất hiện cảnh báo cuối | Thử một khoản vay, chặn tua trước thu hồi, cho người chơi tự quyết. Chốt rõ điều khoản với chủ dự án. |
| P06–P07 | Bản đồ, giá lô, phí nối, lưu lượng, danh sách cây và thiết bị | So sánh hai lô cùng diện tích ở hai khoảng cách tới sông. Dùng [danh mục thử](content.md). |
| P08 | Tên phát hành, máy chủ, trình duyệt hỗ trợ và ngưỡng hiệu năng | Ghi lại máy chuẩn, số người thử và số đo thực tế trước khi đặt ngưỡng. |

## Cách theo dõi

- Mỗi phase có mục tiêu, đầu vào, việc làm, tình huống nghiệm thu và phần hoãn. Khi hoàn tất, ghi ngày, bản build, kết quả kiểm tra và lỗi còn lại ngay trong file phase.
- Khi chốt một đề xuất, cập nhật bảng trên và tài liệu chuyên đề cùng lúc. Không dùng một ví dụ trong phase thay cho quyết định chính thức.
- Ưu tiên kiểm thử lại ba tình huống xuyên suốt sau mỗi thay đổi luật. Chơi từng bước so với tua, tải lại sau khi mất mạng và gửi lại cùng một lệnh mua bán.
