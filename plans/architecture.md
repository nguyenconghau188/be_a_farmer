# Thiết kế kỹ thuật và lưu ván

[Lộ trình](README.md) · [Gameplay](gameplay.md) · [Kinh tế](economy.md) · [P01](phases/01-foundation.md)

**Đã chốt** — Web PC, chơi đơn online. Rust ở backend quản lý người dùng, tiền, cấu hình và mọi yếu tố ảnh hưởng tài chính. Thời gian chỉ tiến trong phiên chơi có kết nối. Tua liên tục do người chơi điều khiển, có chặn trước nguy cơ mất nhà vườn.

**Bản 0.2.0** — Phaser 3.90 quản lý Scene, camera, texture, tween và vòng vẽ. JavaScript dùng bộ vẽ Canvas tạo texture 2.5D, HTML/CSS hiển thị HUD và hộp thoại. Axum dùng tokio-postgres với PostgreSQL 16. Đăng nhập qua POST /auth/register hoặc /auth/login. POST /play nhận id, rev và action kèm cookie phiên và mã tab. Server tra ván qua phiên, khóa dòng người chơi, đọc biên nhận rồi cập nhật JSONB, phiên bản và biên nhận cùng giao dịch. Giá hiển thị gắn với phiên bản ván. GET /health kiểm tra kết nối. Xem [mã server](../src/main.rs), [luật](../src/game.rs) và [migration](../migrations/001.sql).

**Các mục dưới đây là thiết kế đích.** Bản local chưa tách endpoint báo giá, phân trang toàn bộ sổ, giới hạn tốc độ, pool kết nối hoặc nâng phiên bản luật tự động. Mỗi lệnh tiến tối đa một ngày. Tab có quyền ghi được gia hạn 30 giây mỗi lần thao tác, tab khác có thể chủ động chuyển quyền. Khi nhận lại lệnh cũ cùng mã, server gửi trạng thái mới nhất và không lặp giao dịch.

## Các phần và quyền quyết định

| Phần dự kiến | Chịu trách nhiệm | Điều cần giữ |
| --- | --- | --- |
| `client/` | Camera, chọn khu, vẽ chuyển động, HUD, điều khiển thời gian, cảnh báo, kết nối lại | Gửi ý định. Chỉ hiện số dư đã được server xác nhận. Không tự tính tiền offline. |
| `server/domain/` | Luật thuần Rust cho lịch, vườn, lao động, nước, khí hậu, sản lượng, giá, vay và sổ tiền | Nhận trạng thái, luật có phiên bản, nguồn ngẫu nhiên và lệnh. Trả thay đổi và sự kiện, không đọc đồng hồ máy người chơi. |
| `server/api/` | Phiên đăng nhập, quyền sở hữu ván, báo giá, kiểm tra lệnh và giới hạn tốc độ | Chỉ một phiên được ghi mỗi ván. Yêu cầu dùng lại định danh cũ khi thử lại. |
| `server/storage/` | Migration, giao dịch, lưu trạng thái, nhật ký, biên nhận và phục hồi | Không để thay đổi ví tồn tại riêng lẻ với việc mua hàng, nhận đất hay trả nợ. |
| `config/` và `tests/` | Bộ luật mẫu có phiên bản, kịch bản tái hiện được, kiểm tra tích hợp | Server kiểm tra config trước khi dùng. Chỉ trả cho client các trường cần hiển thị. |

### Dữ liệu tối thiểu theo phase

- P01 — Tài khoản, phiên, ván, phiên bản luật, mốc thời gian, bộ đếm ngẫu nhiên, số dư, bút toán, biên nhận lệnh và trạng thái chặn. Mỗi ván gắn với một chủ sở hữu. Không dùng dữ liệu từ tài khoản khác làm đầu vào.
- P02–P03 — Lô gốc, khu theo tọa độ mặt đất, vụ, kho theo lô hàng, công việc, nhân vật, sức khỏe, hóa đơn và công nợ. Tạo mô hình nhiều lô từ đầu dù P02 chỉ dùng lô gốc.
- P04–P05 — Chuỗi thời tiết theo vùng, tình trạng từng khu, giá theo ngày, báo giá, hợp đồng, lịch trả, dư nợ và tài sản thế chấp. Tách quyền sở hữu khỏi trạng thái thế chấp.
- P06–P07 — Các lô kề nhau, khoảng cách sông, đồ thị đường nước, nguồn, tuyến đã lắp, công suất và thiết bị. Phân biệt tọa độ trong game với pixel màn hình.

## Hợp đồng lệnh đề xuất

| Mục đích | Giao diện dự kiến |
| --- | --- |
| Đăng nhập, đăng xuất, xem tài khoản | Phiên máy chủ và cookie bảo mật cùng origin, kiểm tra CSRF khi ghi. Chốt nhà cung cấp hoặc cách xác thực trước P01. |
| Tạo ván, đọc lại mốc đã lưu | `POST /games`, `GET /games/{id}` |
| Xem chi tiết giá trước khi đặt mua hoặc bán | `POST /games/{id}/quotes` với loại giao dịch, đối tượng và số lượng. Server trả chi tiết, giá, hạn trong game và mã báo giá. |
| Gửi thay đổi | `POST /games/{id}/commands` với mã lệnh, phiên bản ván dự kiến, loại hành động và dữ liệu tối thiểu. |
| Tra lịch sử | `GET /games/{id}/ledger` và `GET /games/{id}/events` có phân trang theo mốc. |

Ví dụ mua lô sau khi xem giá. Danh tính lấy từ phiên đã xác thực.

```json
{
  "command_id": "cmd-example-047",
  "expected_revision": 46,
  "kind": "buy_parcel",
  "payload": { "parcel_id": "B", "quote_id": "quote-example-8" }
}
```

1. Kiểm tra phiên, quyền trên ván và quyền ghi. Mở giao dịch, khóa ván theo thứ tự nhất quán. Tra biên nhận theo ván và mã lệnh **trước** khi từ chối vì phiên bản cũ. Nếu cùng nội dung, trả kết quả đã ghi. Nếu tái sử dụng mã cho nội dung khác, từ chối.
2. Kiểm tra phiên bản ván, trạng thái chơi, báo giá thuộc đúng ván và chưa hết hạn. Với mua đất còn phải kiểm tra chung cạnh, chưa sở hữu, đủ tiền và giá hiện hành. Server tính mọi giá trị phát sinh.
3. Ghi quyền sở hữu, cập nhật thế chấp nếu đang vay, trừ tiền, ghi sổ, tăng phiên bản và lưu biên nhận trong một giao dịch. Lỗi ở bất cứ bước nào thì hủy cả giao dịch.
4. Trả phiên bản mới, mốc game, thay đổi trạng thái, bút toán, thông báo và nguyên nhân chặn nếu có. Khi xung đột, client đọc lại ván. Không tự phát lại quyết định mua bán với giá mới. Không cho phản hồi cũ ghi đè phiên bản mới hơn.

Tiền dùng số nguyên đồng với phép tính kiểm tra tràn. Gửi số tiền và ID lớn qua JSON ở dạng chuỗi thập phân nếu có thể vượt độ chính xác client. Diện tích dùng đơn vị cố định, hàng hóa có thể dùng gram, hệ số dùng điểm cơ bản. Quy định làm tròn tại một nơi và kiểm thử biên. Mỗi kỳ trợ cấp có khóa duy nhất theo ván và số kỳ 1–5, ngoài khóa của lệnh.

## Mô phỏng thời gian và tua

**Cách thử** — Client chỉ gửi lệnh tiến thời gian khi còn phiên chơi hoạt động. Mỗi lần chỉ một lệnh đang chờ. Server tính số bước tối đa từ chế độ chơi và giới hạn tốc độ phía server, không tin số giờ thực do client khai báo. Không tạo tiến trình chạy vô hạn sau lệnh bật tua.

1. Khi chơi thường, gửi nhịp tiến ngắn. Khi tua, tự yêu cầu lô bước tiếp theo sau mỗi phản hồi, kể cả qua ngày. Kết thúc ngày chỉ nhắm ranh giới ngày kế. Sau mỗi lô, lưu mốc và trả các sự kiện đã gộp cho giao diện.
2. Dùng chung hàm tiến tới mốc. Duyệt từng sự kiện theo thời gian, thứ tự ưu tiên và ID ổn định. Không bỏ qua hạn hợp đồng, hóa đơn, thu hoạch, bão hay nguy cơ thu hồi. Các mốc chặn phải áp dụng cả khi kết thúc ngày và khi tua.
3. Chặn thu hồi là trạng thái bền vững ở server. Dừng lô **ngay tại** mốc cảnh báo, bỏ quãng tua còn dư, không tự tiếp tục. Chỉ cho hành động khắc phục, xem thông tin hoặc xác nhận rõ rủi ro cho kỳ hiện tại. Kiểm tra lại tại hạn cuối.
4. Khi Dừng, mất mạng hoặc đóng tab, không gửi lô tiếp theo. Một lệnh đã tới server có thể đã được ghi dù phản hồi bị mất. Dùng lô ngắn, giới hạn một lệnh đang chờ và đo độ trễ khi bấm dừng. Khi nối lại, đọc mốc đã ghi và biên nhận, không cộng thời gian mất mạng, không tự bật lại tua.
5. Hai tab dùng quyền ghi có thời hạn gắn với phiên điều khiển. Khi chuyển quyền, vô hiệu quyền cũ và đồng bộ lại. Thời gian thực chỉ dùng cho vận hành phiên và giới hạn tốc độ, không dùng để phát trợ cấp hoặc tính lãi trong game.

### Tính tái hiện và cấu hình

- Gắn phiên bản luật và phiên bản cấu trúc dữ liệu riêng cho từng ván. Giữ bộ luật cũ khi nạp lại. Nâng phiên bản có migration, ván mẫu, phương án quay lui và kiểm tra lại số dư.
- Dùng nguồn ngẫu nhiên do server quản lý, tách theo loại sự kiện, ngày và khu nếu phù hợp. Cùng điều kiện phải cho cùng kết quả bất kể chia lô tua hay tải lại. Không sinh lại thời tiết, giá và bệnh khi mở màn hình.
- Kiểm tra config trước khi phát hành, gồm ID trùng, tham chiếu thiếu, giá âm, thời hạn vô lý, xác suất vượt miền, sai tổng diện tích, thiếu dữ liệu cây hoặc thiết bị. Giữ các giá trị đã chốt trong kiểm thử hồi quy.
- Theo dõi mã lệnh, phiên bản, độ trễ, nguyên nhân từ chối và chênh lệch sổ. Không ghi mật khẩu, cookie, token hay dữ liệu cá nhân không cần thiết. Thử phục hồi bản sao lưu vào môi trường riêng trước khi phát hành.

## Các kiểm thử phải dùng lại

| Lớp | Ca kiểm tra |
| --- | --- |
| Luật Rust | Chơi từng bước, tua với kích thước lô khác nhau, tải lại giữa chừng. So mốc, tiền, kho, mùa vụ, sức khỏe, lịch nợ và nguồn ngẫu nhiên, bỏ qua ID vận chuyển. |
| Giao dịch | Hai tab cùng mua một lô, gửi lại sau mất phản hồi, cùng mã khác nội dung, lỗi giữa trừ tiền và thêm tài sản, nhận kỳ trợ cấp trùng. |
| Quyền truy cập | Tài khoản khác không thể xem hay thay đổi ván, dùng báo giá của người khác hoặc dùng quyền ghi đã hết hạn. |
| Giao diện | Chọn khu sau zoom, nút dừng khi nhiều sự kiện, tải lại lúc nguy cơ thu hồi, phản hồi cũ tới muộn, chữ tiếng Việt và số tiền dài. |
| Phục hồi | Nạp ván cũ sau cập nhật, đối soát tổng bút toán với số dư, kiểm tra lô đang thế chấp và trạng thái thu hồi sau khôi phục. |
