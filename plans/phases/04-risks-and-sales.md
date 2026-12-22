# P04 · Thiên tai, sâu bệnh và đầu ra

[Lộ trình](../README.md) · [Gameplay](../gameplay.md) · [Kinh tế](../economy.md) · [Tiếp P05](05-bank.md)

**Đầu vào** — P03, luật hư hỏng, hợp đồng và rủi ro đã duyệt. **Đầu ra đề xuất** — Người chơi cân nhắc thời điểm chăm, thu hoạch, giữ hàng và lựa chọn đầu ra trước vụ.

**Bản 0.2.0 · 22/12/2026** — [Trạng thái từng phần](../progress.md) và [bằng chứng kiểm thử](08-results.md). Các mục còn mở có thể đã triển khai một phần.

## Việc làm theo thứ tự

- [x] 04.1 Sinh chuỗi mưa, bão và mực nước theo vùng bằng nguồn ngẫu nhiên lưu được. Thêm độ ẩm, ngập theo vị trí và sâu bệnh theo khu. Dùng bản đồ thử gần/xa sông ngay từ phase này.
- [ ] 04.2 Làm dự báo, cảnh báo và các hành động giảm thiệt hại đã chọn. Cho thấy thời điểm hành động còn hiệu quả. Khi tua, ghi sự kiện đủ để giải thích vì sao cây hỏng.
- [x] 04.3 Tính sản lượng còn lại, mất một phần hoặc mất trắng. Ghi nguyên nhân theo vụ, dọn khu sau mất trắng, xử lý hàng tới hạn bảo quản. Không sinh hàng từ vụ đã mất.
- [x] 04.4 Thay giá tạm bằng giá theo ngày cho từng giống. Hiện lịch sử, hòa vốn trực tiếp và báo giá có hạn. Nếu ngày đổi trong lúc người chơi xem, hiển thị giá mới trước khi bán.
- [ ] 04.5 Thêm chào giá bao tiêu, xác nhận trước vụ, khối lượng cam kết, hạn giao và quyết toán. Quản lý riêng hàng đã cam kết, dư, giao thiếu và hàng tự do. Xử lý hết hạn hoặc mất trắng theo điều khoản hiển thị.
- [x] 04.6 So sánh nhiều vụ cùng chuỗi thời tiết cho hai kênh bán. Ghi độ biến động, lợi nhuận kỳ vọng và tỷ lệ lỗ để chỉnh giá.

## Nghiệm thu

- [ ] Cùng tình huống sâu bệnh, xử lý kịp cứu được sản lượng so với bỏ qua. Có kịch bản mất trắng rồi trồng lại. Thiệt hại không vượt 100%.
- [ ] Bão, bệnh, hàng chín và biến động giá không dừng tua. Tải lại hay đổi tốc độ không đổi kết quả cùng chuỗi quyết định.
- [ ] Tái hiện các dòng lãi/lỗ trong [ví dụ 100 m²](../economy.md). Khi chợ rớt, giá bao tiêu đã ký vẫn giữ. Khối lượng đã giao không thể bán lại. Kiểm tra giao thiếu, dư, trễ và mất trắng.
- [ ] Người chơi thấy rõ ảnh hưởng của giá và thiệt hại riêng biệt trên cùng báo cáo. Không thể tự đổi giá hoặc tái dùng báo giá hết hạn.

**Để sau** — Thu hồi tài sản, bản đồ mua đất và drone.
