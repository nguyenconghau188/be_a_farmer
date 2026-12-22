# P05 · Ngân hàng, thế chấp và kết thúc ván

[Lộ trình](../README.md) · [Kinh tế](../economy.md) · [Kỹ thuật](../architecture.md) · [Tiếp P06](06-land-and-water.md)

**Đầu vào** — P04, điều khoản và mốc chặn đã duyệt. **Đầu ra đề xuất** — Có thể chơi tự do, cạn tiền, vay, thoát nợ hoặc bị thu hồi. Đây là điều kiện thua duy nhất.

**Bản 0.2.0 · 22/12/2026** — [Trạng thái từng phần](../progress.md) và [bằng chứng kiểm thử](08-results.md). Các mục còn mở có thể đã triển khai một phần.

## Việc làm theo thứ tự

- [ ] 05.1 Tạo hồ sơ vay gồm giá trị bảo đảm, nhà, danh sách lô, gốc, lãi, hạn, số đã trả và trạng thái. Dùng ván thử có nhiều lô dù giao diện mua đất nằm ở P06.
- [ ] 05.2 Khi thiếu tiền, cho xem cả cách xử lý không vay và đề nghị ngân hàng. Hiển thị tổng chi phí, kỳ trả, rủi ro và điều khoản áp dụng cho lô mua sau này. Yêu cầu người chơi xác nhận.
- [x] 05.3 Ghi giải ngân và thế chấp cùng giao dịch. Lập lịch gốc/lãi theo quy tắc đã duyệt. Xử lý trả một phần, trả đủ kỳ, tất toán sớm, quá hạn, ân hạn và giải chấp.
- [x] 05.4 Thay sự kiện thử P01 bằng mốc nguy cơ thực. Chặn ở server trước thu hồi, hiển thị số thiếu, hạn, toàn bộ tài sản và lựa chọn. Cho bán hàng có sẵn để trả. Không cho lệnh tua, kết thúc ngày hoặc tải lại đi vòng.
- [x] 05.5 Sau xác nhận rủi ro cho đúng kỳ, kiểm tra lại tại hạn. Nếu vẫn phải thu hồi, khóa ván và ghi biên bản một lần. Hiện diễn biến dẫn tới thua, cho xem sổ cũ và bắt đầu lại theo chính sách ván đã chọn.

## Nghiệm thu

- [ ] Mất trắng, hết trợ cấp, ví bằng 0, nợ sinh hoạt hoặc chậm một kỳ chưa bị thu hồi đều không kết thúc ván. Không tự vay hoặc tự bán tài sản.
- [ ] Đối soát lịch vay mẫu trong [tài liệu kinh tế](../economy.md). Thử gửi trùng lệnh giải ngân và trả nợ. Trả hết mở khóa toàn bộ tài sản.
- [ ] Tua dài, kết thúc ngày và chơi thường đều gặp cùng mốc cảnh báo. Đóng tab lúc cảnh báo, mở lại vẫn bị chặn. Trả đủ rồi tiếp tục được. Chấp nhận rủi ro không làm mất nhà trước hạn.
- [ ] Khi đủ điều kiện thu hồi, nhà, vườn gốc và mọi lô mua thêm đều bị thu hồi đúng một lần. Sau đó mọi lệnh thay đổi ván bị từ chối. Ván mới có vốn, vườn và lịch trợ cấp riêng.

**Để sau** — Mua đất thật trong thời gian đang vay và tính chi phí tuyến nước.
