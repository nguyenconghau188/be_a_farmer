# P08 · Chơi thử, cân bằng và phát hành web

[Lộ trình](../README.md) · [Kinh tế](../economy.md) · [Kỹ thuật](../architecture.md) · [Trang dự án](../../README.md)

**Đầu vào** — Các phase trước đã có bằng chứng nghiệm thu, có môi trường thử tách biệt. **Đầu ra đề xuất** — Bản ứng viên phát hành web PC, báo cáo chơi thử và quy trình phục hồi có thể thực hiện lại.

**Bản 0.2.0 · 22/12/2026** — [Trạng thái từng phần](../progress.md) và [bằng chứng kiểm thử](08-results.md). Các mục còn mở có thể đã triển khai một phần.

## Việc làm theo thứ tự

- [ ] 08.1 Tạo bộ ván thử ở mốc mở đầu, trước kỳ trợ cấp cuối, ngày đầu tháng 6, trước bão, khi đang vay, vừa mua đất, ngay trước thu hồi và sau thua. Ghi bộ luật, chuỗi sự kiện, lệnh và kết quả mong đợi.
- [ ] 08.2 Chạy nhiều ván mô phỏng theo các chiến lược trong tài liệu kinh tế. So thời gian có tiền, tỷ lệ lỗ, khoản nợ, phục hồi, hiệu quả cây/máy và chênh lệch giữa hai đầu ra. Chỉnh từng nhóm thông số rồi chạy lại cùng kịch bản.
- [ ] 08.3 Cho người mới tự chơi từ đầu, sau đó thử ván có nhiều lô và khoản vay. Kiểm tra họ có biết khi nào hết trợ cấp, vì sao lỗ, cách dừng tua, phí nối nước và những tài sản có thể mất hay không.
- [ ] 08.4 Đo độ mượt khi pan/zoom, độ trễ Dừng, số mốc có thể tiến thêm khi mất mạng, thời gian tải lại, kích thước ván và độ trễ ghi khi có nhiều phiên độc lập. Đối chiếu ngưỡng và trình duyệt đã thống nhất.
- [ ] 08.5 Kiểm tra phân quyền, phiên hết hạn, gửi lặp, hai tab, cập nhật bộ luật, migration, sao lưu, phục hồi và quay lui trên môi trường thử. Đối soát sổ sau từng lần phục hồi.
- [ ] 08.6 Kiểm tra nguồn và quyền dùng hình, font, âm thanh. Thử tắt thoại, giảm chuyển động, giao diện không phụ thuộc riêng vào màu, số tiền dài và dấu tiếng Việt.
- [ ] 08.7 Viết hướng dẫn vận hành, cấu hình và lệnh triển khai đã chạy thử. Ghi phiên bản client, server, schema và config tương thích. Chuẩn bị giám sát lỗi, quy trình tiếp nhận lỗi mất ván và danh sách vấn đề còn tồn tại.

## Ma trận chặn phát hành đề xuất

| Cảnh thử | Phải đạt |
| --- | --- |
| Ván mới → trợ cấp lần 5 → tháng 6 | 100 triệu vốn, 500 m² canh tác, nhận đúng tổng 75 triệu trợ cấp, không có kỳ 6. |
| Chơi thường và tua cùng chuỗi quyết định | Tiền, nợ, hàng, giá, sức khỏe, mùa vụ và kết quả sự kiện như nhau. Không tự dừng ở bão. |
| Mất mạng khi mua đất, bán hàng hoặc trả nợ | Khôi phục đúng trạng thái đã cam kết, không ghi trùng, không cộng bù thời gian offline. |
| Vay → mua thêm đất → cảnh báo → hai nhánh | Trả đủ thì giữ tài sản và giải chấp khi tất toán. Thu hồi thật thì mất toàn bộ nhà vườn, ván dừng một lần. |
| Phục hồi DB hoặc nâng phiên bản | Đúng chủ ván, số dư khớp sổ, đủ lô và tuyến, giữ mốc chặn, không sinh lại trợ cấp. |
| Kiểm tra tài khoản độc lập | Không truy cập chéo ván, không thay đổi được giá, tiền hoặc kết quả qua dữ liệu do client tự khai. |

**Điều kiện bàn giao** — Ghi kết quả từng dòng, cấu hình thử, lỗi và quyết định xử lý. Chặn phát hành nếu còn lỗi mất ván, sai tiền, lộ dữ liệu, chạy offline ngoài ý muốn hoặc thu hồi sai. Việc đưa bản build lên môi trường công khai cần đích triển khai và quyết định phát hành riêng.
