# Be a Farmer

> “Mẹ bảo về quê trồng rau cho đỡ áp lực. Sáng nay rau cũng có deadline.”

Một dev vừa bị layoff về quê, ở trong căn nhà nhỏ ở góc vườn. Trước mặt là **500 m² đất trồng**, trong tài khoản có **100 triệu đồng**. Năm tháng đầu còn có **15 triệu đồng trợ cấp mỗi tháng**. Từ tháng thứ sáu, tiền điện, nước, internet và cơm ngày ba bữa trông cả vào khu vườn.

Game quản lý trang trại **chơi đơn online trên trình duyệt PC**, phong cách hoạt hình 2.5D làng quê Việt. Người chơi giao việc cho từng khu và xem nhân vật thực hiện. Backend Rust quản lý tài khoản, cấu hình, tiền và các yếu tố tác động tới tài chính.

## Chơi bản local 0.2.0

Mở [Vườn Nhà](http://127.0.0.1:4175) và tạo tài khoản. Mỗi tài khoản có một ván đang chơi, lưu trong PostgreSQL. Bản P00 dùng RAM riêng, không nhập ván cũ vào bản này.

![Bản Phaser trong Chrome](plans/phases/08-preview.png)

1. Kéo trên đất nâu → **Tạo khu**. Chọn cây, tự làm hoặc thuê người, đầu ra và **Tự chăm và thu một vụ**. Nhập số tiền muốn giữ lại cho cả vườn, rồi bấm **Lưu kế hoạch & gieo**. Với khu đã trồng từ ván cũ, chọn **Bật tự chăm**.
2. Bấm **Chạy** một lần, chọn **1× / 4× / 14×** và **Tạm dừng** khi cần. Vườn tự qua đêm, tự bón, tưới khi khô, xử lý sâu và thu. Vào **Kế hoạch** để sửa mức dự phòng và xem khu nào đang chờ vốn. Kho được dùng trước. Nếu mua bù và thuê người sẽ làm ví xuống dưới mức dự phòng, việc đó chờ. Phí sống, hóa đơn và lệnh chi thủ công vẫn dùng tiền trong ví.
3. Hàng vào **Kho & chợ** chờ bạn chọn lúc bán trước khi hết hạn. Nếu đã ký bao tiêu, đơn hàng đủ điều kiện tự giao khi thu. Hết vụ, bạn chọn cây để trồng lại. Mở **Sổ cây** để xem 20 giống và 5 giai đoạn. Các nút chăm và mua nhanh vẫn dùng được nếu muốn can thiệp.
4. **Toàn vườn** hiển thị bốn lô. **Đất & nước** cho mua đất và nối tuyến. Bấm ví để xem dự báo. Tới kỳ vay, tự trả ở ngân hàng. Mở cửa sổ quản lý, rời tab, mất kết nối hoặc nguy cơ thu hồi sẽ dừng mô phỏng. Đóng cửa sổ xong bấm **Chạy** để tiếp tục.
5. Dùng **×** góc trên bên phải để đóng cửa sổ trong game. Nếu có nguy cơ thu hồi, thời gian vẫn bị khóa. Bấm **Xử lý khoản vay** để quay lại.
6. Chọn khu trống → **Chỉnh khu đất** → **Kéo sửa ranh** rồi kéo lại trong cùng lô. Bấm Esc để hủy. Trong **Kế hoạch**, dùng **Đưa lên** để đổi thứ tự việc chưa bắt đầu, kể cả tưới nước.

[Lập kế hoạch một vụ](plans/phases/08-plan.png) · [Ảnh Sổ cây](plans/phases/08-guide.png) · [Ảnh mua nhanh](plans/phases/08-care.png) · [Toàn vườn với dữ liệu minh họa](plans/phases/08-grown.png)

Xem [tiến độ và các giới hạn](plans/progress.md) cùng [báo cáo thử nghiệm](plans/phases/08-results.md).

## Một buổi sáng trong game

Bạn muốn dành một phần vườn cho rau ngắn ngày và phần còn lại cho vụ dài hơn. Mở cửa hàng để tính tiền giống, phân, thuốc. Tự làm thì đỡ tốn tiền nhưng mất thời gian và sức khỏe. Thuê người giúp kịp việc trước mưa, đổi lại biên lợi nhuận mỏng đi.

Đến vụ, công ty bao tiêu trả giá thấp hơn để đổi lấy sự ổn định. Bán theo thị trường có thể lời lớn hoặc lỗ. Tiền kiếm được có thể dùng mua máy, drone hoặc lô đất liền kề. Lô sát sông dễ gặp lụt hơn. Chọn nguồn từ sông hoặc thủy lợi để game tự nối đường nước có tính phí.

- **Thời gian** — Bấm Chạy một lần rồi chọn tốc độ 1×, 4× hoặc 14×. Vườn tự qua đêm. Bão, sâu bệnh, cây chín vẫn diễn ra khi tua. Game tự tạm dừng nếu có nguy cơ mất nhà vườn. Đóng tab hay mất kết nối thì mô phỏng dừng.
- **Mục tiêu** — Chơi tự do. Khi cạn tiền có thể thế chấp nhà và toàn bộ vườn, gồm cả đất mua thêm. Chỉ thua khi ngân hàng thu hồi tài sản đó.

## Bắt đầu từ đâu?

| Muốn tìm hiểu | Đọc |
| --- | --- |
| Thứ tự phát triển, phạm vi bản chơi thử và các quyết định còn mở | [Lộ trình 9 phase](plans/README.md) |
| Điều khiển, nhịp ngày, trồng trọt, mở đất và tưới tiêu | [Thiết kế gameplay](plans/gameplay.md) |
| Sổ tiền, giá bán, ví dụ lãi lỗ và thế chấp | [Kinh tế và cân bằng](plans/economy.md) |
| 20 cây trong bản thử, nhân vật và tình huống hài | [Nội dung game](plans/content.md) |
| Ranh giới client và Rust, lưu ván, đồng bộ, kiểm thử | [Thiết kế kỹ thuật](plans/architecture.md) |
| Kết quả giai đoạn nguyên mẫu | [P00 · Kiểm chứng thiết kế](plans/phases/00-prototype.md) |
| Quy ước khi làm việc trong repo | [AGENTS.md](AGENTS.md) |

## Môi trường phát triển

Backend dùng Rust stable. Có thể cài bằng [rustup chính thức](https://rust-lang.org/tools/install/). Kiểm tra toolchain trong terminal mới bằng các lệnh sau.

```sh
rustup show active-toolchain
rustc --version
cargo --version
cargo fmt --version
cargo clippy --version
```

Nếu terminal Linux đã mở từ trước khi cài rustup và chưa tìm thấy Cargo, chạy `. "$HOME/.cargo/env"` trong terminal đó hoặc mở terminal mới.

Dùng Node.js 24, npm, Docker Compose v2 và OpenSSL. Phaser được cài từ lockfile và phục vụ cục bộ. Tại thư mục gốc chạy lần lượt các lệnh sau.

```sh
npm ci --ignore-scripts
./scripts/setup.sh
./scripts/run.sh
```

Lệnh setup tạo mật khẩu ngẫu nhiên trong `.env` nếu file chưa có, khởi động PostgreSQL 16 trên 127.0.0.1:55432 với volume riêng. Server tự áp dụng [migration](migrations/001.sql). Đổi cổng web bằng `GARDEN_PORT=4180 ./scripts/run.sh`. Bản local chỉ lắng nghe trên loopback. Dừng server bằng Ctrl+C và ngừng DB bằng `docker compose stop db`. Giữ lại volume và mật khẩu để tiếp tục chơi.

### Kiểm tra

```sh
cargo fmt --check
cargo clippy --locked --all-targets -- -D warnings
cargo test --locked
cargo run --locked --example balance
cargo build --locked
# Chỉ tạo farm_test lần đầu
docker compose exec -T db createdb -U farm farm_test
npm test
./scripts/verify-restore.sh
```

Bài test trình duyệt dùng Google Chrome trên máy, chạy server tạm trên cổng ngẫu nhiên và dùng database farm_test. Script phục hồi dùng dữ liệu thử, tạo database tạm riêng và giữ bản dump dưới backups. Không đưa mật khẩu hoặc dump vào Git.
