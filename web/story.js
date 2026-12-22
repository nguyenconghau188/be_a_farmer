export const closeButton =
  '<button id="dismiss" type="button" aria-label="Đóng" title="Đóng">×</button>';
// Keep the introduction separate from the simulation clock.
export function introduction(dialog, done) {
  const scenes = [
    [
      "Hộp thư đến · Phòng nhân sự",
      "Cập nhật về vị trí của bạn",
      "Do công ty thu hẹp đội ngũ, hôm nay là ngày làm việc cuối cùng của bạn.",
      "Mình vừa sửa xong lỗi đăng xuất. Giờ đến lượt mình bị đăng xuất.",
      "Đóng laptop",
    ],
    [
      "Chuyến xe về quê",
      "Mẹ đã dọn phòng rồi",
      "Con về đi. Sau nhà còn 500 m² đất trồng. Máy tính cứ mang theo, mẹ có việc cho con đấy.",
      "Việc gì hả mẹ? — Đặt giùm mẹ hai bao phân.",
      "Về vườn",
    ],
    [
      "Ngày đầu tiên",
      "Một khởi đầu mới",
      "Bạn có 100 triệu đồng và 5 kỳ trợ cấp, mỗi kỳ 15 triệu. Kéo trên đất nâu, chọn cây, người làm và mức dự phòng. Bấm Chạy để vườn tự chăm và thu. Bạn quyết định lúc bán và trồng vụ sau.",
      "Con chia vườn đẹp đó. Giờ ai cuốc?",
      "Bắt tay làm",
    ],
  ];
  function page(n) {
    if (n === scenes.length) {
      dialog.close();
      done();
      return;
    }
    const [tag, title, body, joke, label] = scenes[n];
    dialog.innerHTML =
      closeButton +
      `<small>${tag} · ${n + 1}/3</small>
      <h2>${title}</h2><p>${body}</p><blockquote>${joke}</blockquote>
      <div class="actions"><button id="skip">Bỏ qua</button>
      <button class="green" id="storyNext">${label}</button></div>`;
    dialog.querySelector("#skip").onclick = () => page(scenes.length);
    dialog.querySelector("#storyNext").onclick = () => page(n + 1);
    if (!dialog.open) dialog.showModal();
  }
  page(0);
}
