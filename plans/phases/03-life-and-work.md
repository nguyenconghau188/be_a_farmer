# P03 · Chi phí sống, lao động và sức khỏe

[Lộ trình](../README.md) · [Kinh tế](../economy.md) · [Gameplay](../gameplay.md) · [Tiếp P04](04-risks-and-sales.md)

**Đầu vào** — P02, quy tắc chi phí, thiếu tiền, hồi sức và trả công đã duyệt. **Đầu ra đề xuất** — Người chơi có thể so sánh tự làm với thuê và nhìn thấy thay đổi dòng tiền khi hết trợ cấp.

**Bản 0.2.0 · 22/12/2026** — [Trạng thái từng phần](../progress.md) và [bằng chứng kiểm thử](08-results.md). Các mục còn mở có thể đã triển khai một phần.

## Việc làm theo thứ tự

- [ ] 03.1 Bật phí sinh hoạt ngày và hóa đơn điện, nước, internet theo kỳ. Làm lịch tiền ra, nhắc trợ cấp kỳ cuối, dự báo tiền đến ngày thu gần nhất và hiển thị khoản còn thiếu.
- [x] 03.2 Phân biệt sức làm việc ngắn hạn và sức khỏe dài hạn. Gắn hao sức vào thời lượng thực tế, hồi phục khi nghỉ, nguy cơ ốm vào mức quá sức. Không tính lại bệnh khi tải lại.
- [ ] 03.3 Khi ốm, cho xem thời gian nghỉ, tiền chữa, việc bị lùi và lựa chọn thuê thay. Hiển thị tác động trước khi quyết định. Kiểm tra không bị kẹt nếu thiếu tiền khám.
- [ ] 03.4 Bổ sung báo giá thuê theo công việc và diện tích, thời gian nhanh hơn tự làm, điều kiện hủy và xử lý công việc đang dở. Không cho hai người cùng tiêu vật tư hoặc nhận sản lượng một việc.
- [ ] 03.5 Sổ cuối ngày và cuối tháng tách doanh thu, giá vốn, phí sống, chữa bệnh, công thuê, trợ cấp, nợ chi phí và dự báo. Thử phương án phục hồi ví trống được duyệt trước khi ngân hàng xuất hiện.

## Nghiệm thu

- [ ] Với bộ số thử, không sản xuất thì ngày 150 có 145 triệu và ngày 180 có 139 triệu. Kiểm tra riêng ranh giới hóa đơn với trợ cấp. Không thu trùng khi tải lại.
- [ ] Cùng một việc, thuê hoàn thành sớm hơn, trừ đúng phí và giữ sức chủ. Tự làm tiết kiệm tiền nhưng giảm sức. Làm quá sức theo kịch bản cố định có thể dẫn tới ốm.
- [ ] Tua qua ngày ốm vẫn tiến thời gian. Không tự trả tiền khám hoặc tự thuê. Nghỉ và điều trị đều có kết quả hiển thị rõ.
- [ ] Ví 0, không hàng và đang bệnh vẫn có đường xử lý đã duyệt. Không Game Over do thiếu sinh hoạt phí.

**Để sau** — Giá thật theo thị trường mô phỏng, thiên tai, thế chấp.
