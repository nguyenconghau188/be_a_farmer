# P07 · Thiết bị, 20 loại cây và chuyện trong xóm

[Lộ trình](../README.md) · [Danh mục và lời thoại](../content.md) · [Kinh tế](../economy.md) · [Tiếp P08](08-release.md)

**Đầu vào** — P06 và danh mục nội dung đã chọn. **Đầu ra đề xuất** — Người chơi có thể chuyển từ tự làm sang cơ giới hóa, chọn chiến lược cho vườn lớn và gặp những tình huống hài liên quan trực tiếp tới ván.

**Bản 0.2.0 · 22/12/2026** — [Trạng thái từng phần](../progress.md) và [bằng chứng kiểm thử](08-results.md). Các mục còn mở có thể đã triển khai một phần.

## Việc làm theo thứ tự

- [ ] 07.1 Chuẩn hóa biểu mẫu dữ liệu cây, thiết bị và lời thoại. Kiểm tra tự động trường thiếu, giai đoạn sai, giá âm, mã trùng, thiếu hình, điều kiện không thể kích hoạt và đơn vị không đồng nhất.
- [ ] 07.2 Thêm lần lượt cây 04–10 rồi 11–20 trong danh mục đề xuất. Mỗi đợt hoàn thiện ảnh theo giai đoạn, định mức, nhu cầu nước, nguy cơ, sản lượng, giá, thời gian bảo quản và hợp đồng trước khi mở trong cửa hàng.
- [ ] 07.3 Làm bộ lọc cây theo vốn, ngày thu, nước và rủi ro. So sánh trên cùng diện tích. Tách kỳ vọng giá khỏi giá đã cam kết. Cho xem khu nào phù hợp và lý do.
- [x] 07.4 Bổ sung công cụ thủ công, máy xới, máy bơm và drone. Xử lý sở hữu, lịch sử dụng, việc tương thích, chi phí vận hành và tài nguyên tiêu hao. Không cho một máy thực hiện hai việc cùng lúc.
- [x] 07.5 Thử drone phun theo khu, kiểm tra đủ thuốc, thời gian, chi phí và điều kiện bay. Thể hiện vùng phun và tác động lên tốc độ xử lý, sản lượng còn giữ được và lãi thực tế.
- [ ] 07.6 Hoàn thiện nhà, cảnh quan làng quê, hoạt ảnh lao động, mưa, ngập và máy. Gắn thoại theo sự kiện, giới hạn lặp, lưu câu đã xem và cho phép tắt. Kiểm tra font tiếng Việt và khi tua nhiều ngày.
- [ ] 07.7 So sánh tự làm, thuê, mua máy theo quy mô lô, thời tiết và số vụ. Điều chỉnh nếu có giống hoặc thiết bị luôn áp đảo mọi lựa chọn.

## Nghiệm thu

- [ ] Mọi cây được duyệt đều đi hết đường mua giống → trồng → chăm → thu → bán. Có test mất trắng cho từng cây và kiểm tra không thiếu hình ở các giai đoạn.
- [ ] Cùng diện tích, công cụ và máy tương ứng giúp cải thiện năng suất lao động. Trong một đợt sâu có hạn xử lý ngắn, drone kịp phun nên giữ được nhiều sản lượng hơn phun tay. Thiếu thuốc không được phun miễn phí.
- [ ] Báo cáo trước/sau đầu tư tách tiền mua, vận hành, công tiết kiệm và doanh thu. Máy có thể không đáng mua trên khu nhỏ.
- [ ] Lời thoại đúng ngữ cảnh, không lặp liên tục khi tua, tắt được và không che quyết định tài chính. Tải lại không kích hoạt lại toàn bộ thoại đầu game.

**Để sau** — Các ý tưởng chợ phiên, sửa Wi-Fi và mục tiêu phụ chỉ triển khai nếu được duyệt riêng.
