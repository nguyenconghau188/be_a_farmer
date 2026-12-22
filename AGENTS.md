# Hướng dẫn làm việc trong Be a Farmer

Dùng tiếng Việt khi trao đổi và viết tài liệu dự án. Giữ tên định danh trong code nhất quán bằng tiếng Anh.

## Trước khi làm

1. Đọc [README](README.md) và [lộ trình](plans/README.md), sau đó mở phase liên quan và các tài liệu thiết kế được dẫn ở đó. Kiểm tra trạng thái Git và code thực tế trước khi sửa.
2. Phân biệt **đã chốt**, **đề xuất** và **còn mở**. Nếu thiếu thông tin ảnh hưởng tới phần sắp làm, kiểm tra repo trước rồi hỏi chủ dự án. Tiếp tục phần độc lập đã rõ. Không biến ví dụ cân bằng, tên thư viện hay ý tưởng hài thành quyết định đã duyệt.
3. Làm theo phạm vi yêu cầu hiện tại. Khi triển khai một phase, kiểm tra đầu vào và tiêu chí nghiệm thu của phase đó. Nếu thay đổi làm lệch thiết kế đã chốt, nêu tác động và xin quyết định trước khi triển khai phần liên quan.

## Các ràng buộc của game

- Chơi đơn online trên web PC. Giữ góc nhìn 2.5D, nhà nhỏ ở góc vườn và nhân vật dev về quê sau layoff. Người chơi quản lý theo khu. Một thao tác có thể giao việc cho cả khu, kể cả khi dùng lưới để vẽ bản đồ.
- Backend Rust quản lý tài khoản, cấu hình, thời gian mô phỏng và mọi kết quả tài chính. Client gửi ý định và hiển thị kết quả. Không tin số dư, giá, lượng thu hoạch, kết quả ngẫu nhiên hay đồng hồ máy người chơi.
- Giữ đúng 100.000.000 đ vốn đầu, 500 m² canh tác ngoài phần nhà và 5 kỳ trợ cấp mỗi kỳ 15.000.000 đ. Kiểm thử cả kỳ thứ 6. Không cộng trước trợ cấp vào vốn.
- Mua lô liền kề. Người chơi chọn sông hoặc kênh thủy lợi, game tự nối tuyến có phí. Rủi ro lụt tăng theo vị trí gần sông, độc lập với lựa chọn nguồn nước.
- Tua liên tục qua ngày đến khi người chơi dừng. Sự kiện thông thường chỉ cảnh báo. Tự tạm dừng trước nguy cơ bị thu hồi nhà vườn. Đóng tab hoặc mất mạng thì dừng tại mốc đã lưu. Tua và chơi từng bước phải cho cùng kết quả khi cùng trạng thái, chuỗi quyết định và nguồn ngẫu nhiên.
- Hết tiền, ốm, mất mùa hoặc hết trợ cấp đều chưa phải thua. Chỉ kết thúc ván khi ngân hàng thu hồi nhà và toàn bộ vườn, kể cả lô mở rộng. Không tự động thế chấp.
- Giữ lời thoại hài ngắn và có ngữ cảnh. Luôn cho thấy giá, hạn, thiệt hại và hậu quả trước quyết định tài chính.

## Stack đã chốt ngày 22/12/2026

- Giữ Phaser, backend Rust và PostgreSQL. Cấu hình thử các phase đã được duyệt, có thể cân chỉnh và phải ghi lại. Đọc [tiến độ](plans/progress.md) để phân biệt bản đang chạy với thiết kế đích.
- Kiểm thử bằng database farm_test, tách biệt database người chơi farm. Giữ nguyên dữ liệu ván cũ khi thay đổi schema.

## Khi triển khai và bàn giao

- Dùng số nguyên cho tiền VND. Mỗi biến động có lý do, nguồn, thời điểm trong game và mã chống ghi trùng. Lưu thay đổi game và tài chính cùng giao dịch. Thay đổi thông số cần có phiên bản và cách xử lý ván đang chơi.
- Tách luật mô phỏng khỏi đồ họa và hạ tầng. Khi sửa luật, thêm ca kiểm thử với thời gian và ngẫu nhiên có thể tái hiện. Khi sửa luồng ghi, thử gửi lại lệnh, hai tab và mất kết nối.
- Với giao diện, kiểm tra trên trình duyệt PC, cả trạng thái đang tải, lỗi và khôi phục. Kiểm tra chọn đúng khu sau khi pan/zoom và dấu tiếng Việt trong font.
- Dựa vào manifest và script thực có để chạy kiểm tra. Với Rust, khi có workspace hãy chạy formatter, Clippy và test cho phạm vi bị ảnh hưởng. Không ghi “đã chạy” cho kiểm tra chưa thực hiện. Không đưa secret, dữ liệu tài khoản hay thư mục build vào Git.
- Cập nhật tài liệu gốc của quyết định và liên kết bị ảnh hưởng. Chỉ đánh dấu phase xong khi có bằng chứng cho các tiêu chí. Báo rõ file đã đổi, kiểm tra đã chạy, lỗi và câu hỏi còn mở.
