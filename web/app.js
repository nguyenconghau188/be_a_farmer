import { preview, stageOf, stages } from "./botany.js";
import { introduction, closeButton } from "./story.js";
import { camera, cell, start, focus } from "./map.js";
const $ = (id) => document.getElementById(id),
  canvas = document.querySelector("canvas"),
  modal = $("modal");
const icons = {
  book: "M4 2H19V22H4Q1 20 4 17H19M3 19V4M8 7H15M8 11H13",
  select: "M3 8V3H8M16 3H21V8M3 16V21H8M12 11L22 15L18 17L16 22Z",
  move: "M2 12H22M12 2V22M6 8L2 12L6 16M18 8L22 12L18 16M8 6L12 2L16 6M8 18L12 22L16 18",
  target: "M12 2V7M12 17V22M2 12H7M17 12H22M12 4A8 8 0 1 1 11.99 4Z",
  fast: "M6 3L21 12L6 21Z",
  stop: "M5 4H9V20H5ZM15 4H19V20H15Z",
};
function icon(k) {
  return (
    '<svg width="25" height="25" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round" fill="' +
    (["fast", "stop"].includes(k) ? "currentColor" : "none") +
    '"><path d="' +
    icons[k] +
    '"/></svg>'
  );
}
document
  .querySelectorAll("i")
  .forEach((i) => (i.innerHTML = icon(i.dataset.icon)));
const money = (v) => v.toLocaleString("vi-VN") + " đ";
let g,
  editing = null,
  overlay = false,
  waterPreview = null,
  selection,
  drag,
  move = false,
  busy = false,
  speed = "hour",
  timer = null;
function hint(s) {
  $("hint").textContent = s;
}
function stop() {
  clearInterval(timer);
  timer = null;
  $("fast").innerHTML = icon("fast") + "Chạy";
}
stop();
function show(title, html, ok = "Đóng", action, cancel = false) {
  stop();
  $("resume").hidden = true;
  modal.classList.remove("guide", "routing");
  waterPreview = null;
  modal.scrollTop = 0;
  modal.innerHTML =
    closeButton +
    "<h2>" +
    title +
    "</h2>" +
    html +
    '<div class="actions">' +
    (cancel ? '<button id="cancel">Quay lại</button>' : "<span></span>") +
    '<button class="green" id="ok">' +
    ok +
    "</button></div>";
  if (!modal.open) modal.showModal();
  $("ok").onclick = () => {
    modal.close();
    action?.();
  };
  if (cancel) $("cancel").onclick = () => modal.close();
}
modal.onclose = () => {
  selection = null;
  if (!modal.open) waterPreview = null;
  if (!modal.open && (locked || g?.blocked)) {
    $("resume").textContent = g?.blocked
      ? "Xử lý khoản vay"
      : g?.lost
        ? "Kết quả ván"
        : write === false && g
          ? "Chuyển quyền"
          : "Kết nối lại";
    $("resume").hidden = false;
  }
};
$("resume").onclick = () => send();
let rev = -1,
  lot = 0,
  write = false,
  name = "",
  history = [],
  locked = false;
const tab = crypto.randomUUID();
function joke(id, text) {
  const key = "joke/" + name + "/" + id;
  if (localStorage.getItem("mute") || localStorage.getItem(key)) return "";
  localStorage.setItem(key, "seen");
  return "<blockquote>" + text + "</blockquote>";
}
start(() => ({ g, selection, lot, rev, overlay, waterPreview }));
const row = (label, value) =>
  `<div class="row"><span>${label}</span><b>${value}</b></div>`;
const btn = (text, cmd) => `<button data-cmd="${cmd}">${text}</button>`;
const controls = (...args) =>
  '<div class="controls">' + args.join("") + "</div>";
const area = (z) => 25 * z.rect.w * z.rect.h;
const d = () => g.clock.days;
const kinds = {
  sow: "Làm đất & gieo",
  spray: "Phun",
  drone: "Bay drone",
  feed: "Bón phân",
  water: "Tưới",
  harvest: "Thu hoạch",
};
modal.oncancel = (e) => {
  if (locked || !g || g.blocked || g.lost) e.preventDefault();
};
async function api(url, data) {
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Garden-Tab": tab },
    body: JSON.stringify(data),
  });
  if (!r.ok) throw { status: r.status, message: await r.text() };
  return r.json();
}
function login(msg = "") {
  stop();
  locked = true;
  modal.classList.remove("guide", "routing");
  waterPreview = null;
  document.body.classList.add("login");
  g = null;
  rev = -1;
  modal.innerHTML = `<small>VƯỜN NHÀ · CHƠI ĐƠN</small><h2>Về quê trồng rau</h2><p>500 m² đất, 100 triệu vốn và một chiếc laptop vừa hết việc.</p><form><label>Tên đăng nhập<input name="name" autocomplete="username" required minlength="3" maxlength="32" pattern="[a-zA-Z0-9_]+"></label><label>Mật khẩu<input name="password" autocomplete="current-password" type="password" minlength="8" required placeholder="Tối thiểu 8 ký tự"></label><p class="warn" id="error"></p><div class="actions"><button id="register">Tạo tài khoản</button><button class="green" id="login">Đăng nhập</button></div></form>`;
  $("error").textContent = msg;
  if (!modal.open) modal.showModal();
  modal.querySelector("form").onkeydown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      $("login").click();
    }
  };
  modal.querySelector("form").onsubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    busy = true;
    $("error").textContent = "Đang mở vườn…";
    try {
      await api(
        "/auth/" + (e.submitter?.id || "login"),
        Object.fromEntries(new FormData(e.target)),
      );
    } catch (err) {
      $("error").textContent = err.status
        ? err.message
        : "Không kết nối được máy chủ";
      busy = false;
      return;
    }
    busy = false;
    locked = false;
    modal.close();
    lot = 0;
    if ((await send("claim")) && !rev) introduction(modal, () => {});
  };
}
async function send(action = "load") {
  if (busy) return false;
  busy = true;
  $("resume").hidden = true;
  try {
    const data = await api("/play", {
      action,
      rev: Math.max(0, rev),
      id: crypto.randomUUID(),
    });
    if (action === "logout") {
      location.reload();
      return;
    }
    ({ game: g, rev, name, write, history } = data);
    if (!g.parcels[lot].owned) lot = 0;
    locked = false;
    $("resume").hidden = true;
    render();
    if (!write) {
      locked = true;
      show(
        "Vườn đang mở ở tab khác",
        "<p>Chuyển quyền sẽ dừng thao tác từ tab cũ. Các khoản đã ghi vẫn được giữ nguyên.</p>",
        "Chuyển quyền",
        () => send("claim"),
      );
    } else if (g.lost) {
      locked = true;
      show(
        "Ngân hàng đã thu hồi nhà vườn",
        `<p>Hết ngày ${d()}, khoản vay chưa được thanh toán. Bạn đã mất nhà cùng tất cả các lô mở rộng.</p>` +
          ledgerText() +
          btn("Đăng xuất", "logout"),
        "Bắt đầu ván mới",
        () => send("restart"),
      );
    } else if (g.blocked) bank();
    return true;
  } catch (err) {
    stop();
    if (err.status === 401) login();
    else if (err.status === 409) {
      busy = false;
      await send();
      hint("Đã tải lại ván mới nhất. Kiểm tra trước khi thao tác tiếp.");
    } else if (err.status === 422) {
      show(
        "Chưa thể thực hiện",
        "<p>" +
          err.message.replaceAll("&", "&amp;").replaceAll("<", "&lt;") +
          "</p>",
        "Quay lại",
        () => {
          if (g.blocked) bank();
        },
      );
    } else {
      locked = true;
      show(
        "Mất kết nối",
        "<p>Đã dừng đồng hồ. Kết nối lại để kiểm tra lệnh cuối và tải mốc đã lưu.</p>",
        "Kết nối lại",
        () => send(),
      );
    }
    return false;
  } finally {
    busy = false;
  }
}
function render() {
  document.body.classList.remove("login");
  $("day").textContent = "Ngày " + ((d() % 30) + 1) + " · " + g.hour + "h";
  $("month").textContent =
    "Tháng " + (1 + Math.floor(d() / 30)) + " · " + g.weather;
  $("cash").textContent = money(g.wallet.cash);
  $("sun").textContent = g.weather === "Nắng" ? "☀" : "☁";
  $("player").textContent = "♥ " + g.health + " · ⚡ " + g.energy;
  const planned = g.zones.filter((z) => z.auto_hire != null).length;
  $("work").textContent = "📋 Kế hoạch (" + planned + ")";
  $("market").textContent =
    "🧺 Kho & chợ" + (g.goods.length ? " (" + g.goods.length + ")" : "");
  const free =
    g.parcels[lot].width * g.parcels[lot].height * 25 -
    g.zones.filter((z) => z.lot === lot).reduce((n, z) => n + area(z), 0);
  let status = free + " m² trống · Kéo để chọn khu";
  const ripe = g.zones.findIndex(
    (z) => z.crop != null && z.age >= g.crops[z.crop].days,
  );
  if (!free) status = "Chọn khu để chăm sóc";
  const pests = g.zones.findIndex((z) => z.pests);
  if (ripe >= 0) status = "Khu " + (ripe + 1) + " đã chín · Chọn khu để thu";
  if (pests >= 0) status = "Sâu ăn khu " + (pests + 1) + " · Cần phun thuốc";
  if (planned)
    status =
      planned +
      " khu tự chăm · " +
      (timer ? "Đang chạy" : "Bấm Chạy để tiếp tục");
  if (g.jobs.length)
    status =
      "Khu " +
      (g.jobs[0].zone + 1) +
      " · " +
      kinds[g.jobs[0].kind] +
      " · còn " +
      g.jobs[0].left +
      " giờ";
  if (g.energy < 8 && g.jobs.length && !g.jobs[0].hired)
    status = "Hết sức · Nghỉ qua đêm để tiếp tục";
  if (g.health < 30) status = "Đang ốm · Nghỉ hoặc khám bệnh";
  if (g.goods.length)
    status =
      "Kho có " +
      g.goods.length +
      " lô hàng · Còn " +
      Math.min(...g.goods.map((h) => h.expires - d())) +
      " ngày để bán lô sớm nhất";
  if (g.waiting?.length)
    status =
      "Khu " +
      g.waiting.map((i) => i + 1).join(", ") +
      " chờ vốn · Kiểm tra dự phòng";
  if (g.loan && g.loan.due - d() <= 3)
    status =
      (g.loan.due >= d()
        ? "Còn " + (g.loan.due - d()) + " ngày tới kỳ trả"
        : "Quá hạn " + (d() - g.loan.due) + " ngày") + " · Mở ngân hàng";
  hint("Lô " + g.parcels[lot].name + " · " + status);
}
function ready() {
  return g && write && !locked && !busy && !modal.open && !g.lost && !g.blocked;
}
$("fast").onclick = () => {
  if (timer) {
    stop();
    render();
    return;
  }
  if (editing !== null) return;
  if (!ready()) return;
  $("fast").innerHTML = icon("stop") + "Tạm dừng";
  timer = setInterval(() => {
    if (ready() && !document.hidden) send(speed);
  }, 650);
  render();
};
const speeds = document.querySelectorAll("[data-speed]");
for (const button of speeds)
  button.onclick = () => {
    speed = button.dataset.speed;
    for (const b of speeds) {
      b.classList.toggle("green", b === button);
      b.setAttribute("aria-pressed", String(b === button));
    }
  };
function forecast() {
  const f = g.forecast;
  if (!f || g.lost) return "";
  return (
    "<h3>Đến khi khu " +
    (f.zone + 1) +
    " chín · " +
    f.days +
    " ngày</h3>" +
    row("Trợ cấp sắp nhận", money(f.support)) +
    row("Sinh hoạt và hóa đơn", money(f.bills)) +
    row("Các kỳ vay cần trả", money(f.due)) +
    row(
      f.net < 0 ? "Còn thiếu" : "Còn sau khi trả cả phí cũ",
      money(Math.abs(f.net)),
    ) +
    "<small>Dự tính nếu trả đủ các kỳ đến hạn. Chưa tính bán hàng, chăm sóc và thu hoạch. Bạn vẫn cần tự trả nợ.</small>"
  );
}
const ledgerText = () =>
  row("Tiền khả dụng", money(g.wallet.cash)) +
  row(
    "Trợ cấp · " + g.clock.paid_periods + "/5",
    money(g.clock.paid_periods * 15000000),
  ) +
  row("Phí còn thiếu", money(g.unpaid)) +
  forecast() +
  "<details><summary>Giao dịch gần nhất (tối đa 80)</summary>" +
  g.wallet.entries
    .map((e) => row("Sau " + e.day + " ngày · " + e.reason, money(e.amount)))
    .join("") +
  "</details>";
function bank() {
  const l = g.loan;
  const base =
    "<p>Thế chấp nhà và toàn bộ vườn, gồm cả lô mua sau khi vay. Không trả hết kỳ đến hạn sau 3 ngày ân hạn sẽ mất tất cả.</p>";
  if (!l)
    return show(
      "Vay 20 triệu đồng",
      base +
        row("Gốc mỗi kỳ · 5 kỳ", "4.000.000 đ") +
        row("Lãi trên dư nợ", "1% / 30 ngày") +
        row("Kỳ đầu sau 30 ngày", "4.200.000 đ") +
        row("Tổng nếu trả đúng hạn", "20.600.000 đ"),
      "Xác nhận vay",
      () => send("borrow"),
      true,
    );
  const n = l.installment + l.interest;
  const actions = controls(
    btn("Trả kỳ này", "pay/0"),
    btn("Tất toán " + money(l.remaining + l.interest), "pay/1"),
    btn("Trả tối đa trong ví", "pay/2"),
  );
  show(
    g.blocked ? "Nguy cơ mất nhà vườn" : "Hồ sơ thế chấp",
    base +
      row(
        "Tài sản",
        "Nhà + " +
          g.parcels
            .filter((p) => p.owned)
            .map((p) => p.name)
            .join(", "),
      ) +
      row("Còn tới hạn cuối", l.due + 3 - d() + " ngày") +
      row("Tiền khả dụng", money(g.wallet.cash)) +
      row("Kỳ này còn thiếu", money(n)) +
      actions +
      `<label>Trả một phần kỳ này (đồng)<input id="payment" type="number" min="1" max="${Math.min(n, g.wallet.cash)}" required placeholder="Tối đa ${money(Math.min(n, g.wallet.cash))}"></label>` +
      btn("Trả số đã nhập", "@payment") +
      (g.blocked ? goods() + btn("Đăng xuất", "logout") : ""),
    g.blocked ? "Xem rủi ro khi tiếp tục" : "Đóng",
    g.blocked
      ? () =>
          show(
            "Còn một ngày để trả nợ",
            "<p>Nếu tiếp tục và không trả kịp, ngân hàng sẽ thu hồi nhà và toàn bộ vườn khi kết thúc ngày. Thao tác này không thể hoàn lại.</p>" +
              btn("Về ngân hàng", "@bank"),
            "Chấp nhận nguy cơ",
            () => send("risk"),
          )
      : undefined,
  );
}
const goods = () =>
  "<h3>Nông sản đang có</h3>" +
  (g.goods
    .map(
      (h, i) =>
        row(
          g.crops[h.crop].name +
            " · " +
            h.kg +
            " kg · còn " +
            (h.expires - d()) +
            " ngày",
          btn("Bán " + money(h.kg * g.prices[h.crop][0]), "sell/" + i),
        ) + row("Lãi nếu bán", money(h.kg * g.prices[h.crop][0] - h.cost)),
    )
    .join("") || "<p>Kho đang trống.</p>");
function market() {
  show(
    "Kho & chợ",
    goods() +
      "<h3>Giá chợ hôm nay · đ/kg</h3><small>Lịch sử từ hôm nay về trước, tối đa 7 ngày.</small>" +
      g.crops
        .map(
          (c, i) =>
            "<details><summary>" +
            c.name +
            " · " +
            money(g.prices[i][0]) +
            "</summary>" +
            g.prices[i].join(" / ") +
            "</details>",
        )
        .join(""),
  );
}
function shop() {
  show(
    "Cửa hàng nông nghiệp",
    '<p>1 gói dùng cho 25 m². Đặt gieo sẽ tự mua phần hạt thiếu theo báo giá.</p><label>Vật tư<select id="item">' +
      ["Phân", "Thuốc", ...g.crops.map((c) => "Hạt " + c.name)]
        .map(
          (n, i) =>
            `<option>${n} · có ${g.stock[i]} · ${money(g.supplyPrices[i])}</option>`,
        )
        .join("") +
      '</select></label><label>Số gói<input id="qty" type="number" min="1" max="1000" value="1"></label><div id="total"></div><h3>Máy và công cụ</h3>' +
      g.equipment
        .map(
          ([n, v], i) =>
            row(n, g.gear[i] ? "Đã mua" : btn("Mua " + money(v), "gear/" + i)) +
            "<small>" +
            [
              "Giảm hao sức và thời gian gieo",
              "Gieo nhanh hơn · 15.000 đ/25 m²",
              "Giữ ẩm tới 14 ngày",
              "Phun trong 1 giờ · 10.000 đ/25 m² + thuốc",
            ][i] +
            "</small>",
        )
        .join(""),
    "Mua vật tư",
    () => send("buy/" + $("item").selectedIndex + "/" + $("qty").value),
    true,
  );
  function cost() {
    $("total").innerHTML = row(
      "Tổng vật tư",
      money(g.supplyPrices[$("item").selectedIndex] * Number($("qty").value)),
    );
  }
  $("item").onchange = $("qty").oninput = cost;
  cost();
}
function land() {
  show(
    "Đất & đường nước",
    joke(
      "land",
      "Chú Tư bảo lô này có view sông. Mùa mưa có khi sông cũng qua xem mình.",
    ) +
      "<p>Chọn lô đã mua để đưa camera tới đó. Nguy cơ ngập theo vị trí. Sông cấp 10–20 phần nước mỗi ngày, kênh cấp 20. Máy bơm cộng 10.</p>" +
      g.parcels
        .map((p, i) => {
          const can = p.neighbors.some((j) => g.parcels[j].owned);
          return (
            "<hr>" +
            row(
              "Lô " + p.name + " · " + p.width * p.height * 25 + " m²",
              p.owned
                ? btn("Vào lô", "@lot/" + i)
                : can
                  ? btn("Mua " + money(p.price), "@buy/" + i)
                  : "Cần lô B",
            ) +
            "<small>Nguy cơ khi có lụt " +
            p.risk +
            "% · " +
            (p.connected == null
              ? "Chưa đấu nối"
              : ["Sông", "Kênh"][p.connected] +
                " · còn " +
                g.available[i] +
                " phần nước") +
            "</small>" +
            (p.connected == null
              ? controls(
                  ...p.routes.map((r, j) => {
                    const text =
                      ["Sông", "Kênh"][j] +
                      " " +
                      r.metres +
                      " m · " +
                      money(r.base + r.metres * r.per_metre);
                    return p.owned
                      ? btn(text, "route/" + i + "/" + j)
                      : "<small>" + text + "</small>";
                  }),
                )
              : "")
          );
        })
        .join(""),
  );
}
function work() {
  show(
    "Kế hoạch & nhật ký",
    joke("work", "Chú Tư bảo cứ đứng đó ước lượng, chú làm sắp xong rồi.") +
      row(
        "Dự phòng chung",
        btn(
          g.reserve == null ? "Đặt mức" : money(g.reserve) + " · Sửa",
          "@reserve",
        ),
      ) +
      row("Ngày mai", g.tomorrow) +
      row(
        "Kỳ trợ cấp tiếp",
        d() < 150 ? "Sau " + (30 - (d() % 30)) + " ngày" : "Đã kết thúc",
      ) +
      g.jobs
        .map((j, i) =>
          row(
            "Khu " +
              (j.zone + 1) +
              " · " +
              kinds[j.kind] +
              (j.hired ? " (thuê)" : "") +
              " · " +
              j.left +
              " giờ",
            j.started
              ? "Đang làm"
              : controls(
                  i > 0 && !g.jobs[i - 1].started
                    ? btn("Đưa lên", "priority/" + i)
                    : "",
                  btn("Hủy", "cancel/" + i),
                ),
          ),
        )
        .join("") +
      g.zones
        .map((z, i) =>
          row(
            "Lô " +
              g.parcels[z.lot].name +
              " · " +
              area(z) +
              " m² · " +
              (z.crop == null
                ? "Trống"
                : g.crops[z.crop].name +
                  " · " +
                  (g.waiting?.includes(i)
                    ? "Chờ vốn"
                    : z.auto_hire == null
                      ? "Thủ công"
                      : z.auto_hire
                        ? "Thuê"
                        : "Tự làm")),
            btn("Khu " + (i + 1), "@zone/" + i),
          ),
        )
        .join("") +
      "<h3>Sự kiện gần đây</h3>" +
      g.log.map((s) => "<p>" + s + "</p>").join(""),
  );
}
function editBoundary(i) {
  editing = i;
  $("cancelEdit").hidden = i === null;
  if (i === null) return render();
  mode(false);
  focus(lot);
  hint("Kéo ranh mới cho khu " + (i + 1) + " trên lô " + g.parcels[lot].name);
}
$("cancelEdit").onclick = () => editBoundary(null);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && editing !== null) editBoundary(null);
});
function plan(a) {
  if (editing !== null) {
    const i = editing;
    editBoundary(null);
    return show(
      "Sửa ranh khu " + (i + 1),
      row("Diện tích cũ", area(g.zones[i]) + " m²") +
        row("Diện tích mới", a[2] * a[3] * 25 + " m²"),
      "Lưu ranh",
      async () => {
        if (await send("resize/" + i + "/" + a.join("/"))) zone(i);
      },
      true,
    );
  }
  const [x, y, w, h] = a;
  const idx = g.zones.findIndex(
    (z) =>
      z.lot === lot &&
      x < z.rect.x + z.rect.w &&
      z.rect.x < x + w &&
      y < z.rect.y + z.rect.h &&
      z.rect.y < y + h,
  );
  if (idx >= 0) {
    zone(idx);
    return;
  }
  show(
    "Quy hoạch " + w * h * 25 + " m²",
    "<p>Tạo một khu trống trên lô " +
      g.parcels[lot].name +
      ". Có thể tách, gộp hoặc xóa trước khi gieo.</p>",
    "Tạo khu",
    async () => {
      if (await send("zone/" + lot + "/" + a.join("/")))
        zone(g.zones.length - 1);
    },
    true,
  );
}
function reserveField() {
  return `<label>Dự phòng chung cả vườn (đồng)<input id="reserve" type="number" min="0" max="9007199254740991" step="1" required placeholder="Nhập số tiền muốn giữ lại" value="${g.reserve ?? ""}"></label><small id="floor"></small><small>Giới hạn chi tự động. Sinh hoạt, hóa đơn và giao dịch bạn tự đặt vẫn dùng ví.</small>`;
}
function bindReserve(update = () => {}) {
  const field = $("reserve");
  field.oninput = () => {
    $("floor").textContent = field.validity.valid
      ? "Giữ lại " + money(field.valueAsNumber)
      : "Nhập số nguyên từ 0 đồng.";
    update();
  };
  field.oninput();
}
function settings(i) {
  const z = g.zones[i];
  show(
    z ? "Kế hoạch khu " + (i + 1) : "Dự phòng cả vườn",
    (z
      ? `<label>Lao động cho việc tiếp theo<select id="team"><option>Tự làm</option><option>Thuê người · ${money((area(z) / 25) * g.hire_rate)} mỗi việc</option></select></label><p>Tự mua phần thiếu, tưới, bón, xử lý sâu và thu. Giữ nguyên việc đã giao và đầu ra đã chọn. Không tự gieo lại.</p>`
      : "") +
      reserveField() +
      (z?.auto_hire != null
        ? controls(btn("Chuyển sang thủ công", "manual/" + i))
        : ""),
    "Lưu kế hoạch",
    () =>
      send(
        (z ? "manage/" + i + "/" + $("team").selectedIndex + "/" : "reserve/") +
          $("reserve").valueAsNumber,
      ),
    true,
  );
  if (z) $("team").selectedIndex = z.auto_hire ? 1 : 0;
  bindReserve(() => ($("ok").disabled = !$("reserve").validity.valid));
}
function zone(i) {
  const z = g.zones[i],
    n = area(z) / 25,
    r = z.rect;
  lot = z.lot;
  const label = "Khu " + (i + 1) + " · " + area(z) + " m²";
  if (z.crop == null) {
    const merges = g.zones.flatMap((q, j) =>
      q.lot === lot && i !== j && q.crop == null
        ? [btn("Gộp khu " + (j + 1), "merge/" + i + "/" + j)]
        : [],
    );
    show(
      label,
      joke("zone", "Mẹ bảo con chia vườn đẹp đó. Giờ ai cuốc?") +
        '<label>Lọc giống<select id="filter"><option>Tất cả</option><option>Thu sau tối đa 20 ngày</option><option>Ít nước</option><option>Vốn thấp</option><option>Đủ vốn mua hạt</option></select></label><label>Giống cây<select id="crop">' +
        g.crops
          .map(
            (c) =>
              "<option>" +
              c.name +
              " · " +
              c.days +
              " ngày · Nước " +
              c.water +
              "</option>",
          )
          .join("") +
        '</select></label><label>Lao động<select id="worker"><option>Tự làm</option><option>Thuê người</option></select></label><label>Đầu ra<select id="sale"><option>Nhập kho · tự chọn lúc bán</option><option>Ký bao tiêu toàn bộ</option></select></label><label>Vận hành<select id="automation"><option>Tự chăm và thu một vụ</option><option>Giao việc thủ công</option></select></label><section class="planBox" id="planBox"></section><div id="quote"></div><details><summary>Chỉnh khu đất</summary>' +
        controls(
          ...Array.from({ length: r.w - 1 }, (_, j) =>
            btn(
              "Tách dọc " + 5 * (j + 1) + " m",
              "split/" + i + "/1/" + (j + 1),
            ),
          ),
          ...Array.from({ length: r.h - 1 }, (_, j) =>
            btn(
              "Tách ngang " + 5 * (j + 1) + " m",
              "split/" + i + "/0/" + (j + 1),
            ),
          ),
          ...merges,
          btn("Kéo sửa ranh", "@resize/" + i),
          btn("Xóa khu", "remove/" + i),
        ) +
        "</details>",
      "Lưu kế hoạch & gieo",
      async () => {
        const auto = $("automation").selectedIndex === 0;
        const cmd = [
          auto ? "plan" : "sow",
          i,
          $("crop").selectedIndex,
          $("worker").selectedIndex,
          $("sale").selectedIndex,
          ...(auto ? [$("reserve").valueAsNumber] : []),
        ].join("/");
        if (await send(cmd)) {
          hint("Đã giao việc · Bấm Chạy để bắt đầu");
        }
      },
      true,
    );
    const columns = document.createElement("div");
    columns.className = "planColumns";
    const choices = document.createElement("div"),
      costs = document.createElement("div");
    for (const field of modal.querySelectorAll(":scope > label"))
      choices.append(field);
    costs.append($("planBox"), $("quote"));
    columns.append(choices, costs);
    modal.querySelector("details").before(columns);
    $("planBox").innerHTML = reserveField() + '<div id="autoFees"></div>';
    function quote() {
      const k = $("crop").selectedIndex,
        c = g.crops[k],
        h = $("worker").selectedIndex,
        miss = Math.max(0, n - g.stock[k + 2]);
      const fee =
        n * (g.hire_rate * h + (g.gear[1] ? 15000 : 0)) + c.seed * miss;
      const hours = Math.ceil(
        Math.ceil((n * ((g.gear[1] ? 2 : 4) - (g.gear[0] ? 1 : 0))) / 4) /
          (1 + h),
      );
      $("quote").innerHTML =
        "<small>" +
        c.description +
        "</small>" +
        row("Mua " + miss + " gói hạt · " + hours + " giờ", money(fee)) +
        row("Ví sau khi giao", money(g.wallet.cash - fee)) +
        row(
          "Thu tối đa nếu chăm đủ",
          money(n * 50 * ($("sale").selectedIndex ? c.price : g.prices[k][0])),
        ) +
        "<small>Sản lượng tối đa " +
        n * 50 +
        " kg. Trừ thêm chi phí chăm sóc và thu hoạch khi tính lãi.</small>" +
        row(
          $("sale").selectedIndex
            ? "Bao tiêu tới 5 ngày sau chín"
            : "Chợ hôm nay, có thể đổi",
          money($("sale").selectedIndex ? c.price : g.prices[k][0]) + "/kg",
        );
      $("quote").prepend(preview(k));
      const auto = $("automation").selectedIndex === 0;
      $("planBox").hidden = !auto;
      const insufficient =
        fee > g.wallet.cash ||
        (auto && fee > 0 && g.wallet.cash - fee < $("reserve").valueAsNumber);
      $("ok").textContent = insufficient
        ? "Không đủ vốn"
        : auto
          ? "Lưu kế hoạch & gieo"
          : "Giao việc";
      $("ok").disabled = insufficient || (auto && !$("reserve").validity.valid);
      $("autoFees").innerHTML =
        "<small>Tự mua phần thiếu và thu một vụ. Mỗi lần tưới " +
        money(n * 25000) +
        ", bón " +
        money(n * g.supplyPrices[0]) +
        ", phun " +
        money(n * (g.supplyPrices[1] + (g.gear[3] ? 10000 : 0))) +
        " nếu kho trống. " +
        (h
          ? "Cộng " + money(n * g.hire_rate) + " tiền thuê mỗi việc."
          : "Tự làm tốn sức.") +
        "</small>";
    }
    $("filter").onchange = () => {
      const index = $("filter").selectedIndex;
      const options = Array.from($("crop").options);
      options.forEach((option, i) => {
        const c = g.crops[i];
        option.hidden = ![
          true,
          c.days <= 20,
          c.water === "Thấp",
          c.capital === "Thấp",
          c.seed * Math.max(0, n - g.stock[i + 2]) <= g.wallet.cash,
        ][index];
      });
      if (!options.some((o) => !o.hidden)) {
        $("filter").selectedIndex = 0;
        options.forEach((o) => (o.hidden = false));
      }
      $("crop").selectedIndex = options.findIndex((o) => !o.hidden);
      quote();
    };
    $("automation").onchange =
      $("worker").onchange =
      $("sale").onchange =
      $("crop").onchange =
        quote;
    bindReserve(quote);
    return;
  }
  const c = g.crops[z.crop],
    j = g.jobs.find((j) => j.zone === i);
  let body =
    row(
      c.name,
      z.age < 0
        ? "Chờ gieo"
        : z.age >= c.days
          ? "Đã chín"
          : "Còn " + (c.days - z.age) + " ngày",
    ) +
    row("Thiệt hại", z.damage + "%") +
    row("Độ ẩm", z.water + " ngày") +
    row(
      "Nước còn / cần tưới",
      g.available[lot] + " / " + n * { Cao: 3, Vừa: 2, Thấp: 1 }[c.water],
    ) +
    row(
      "Sản lượng hiện tại",
      Math.floor(
        Math.floor((n * 50 * (100 - z.damage)) / 100) * (z.fed ? 1 : 0.8),
      ) + " kg",
    ) +
    row("Bón phân", z.fed ? "Đã bón" : "Chưa bón · giảm 20%") +
    row("Vốn đã dùng", money(z.cost)) +
    row(
      "Đầu ra",
      z.contract && z.age <= c.days + 5
        ? "Bao tiêu " + money(c.price) + "/kg"
        : "Chợ",
    );
  body += row(
    z.auto_hire == null
      ? "Chăm thủ công"
      : z.auto_hire
        ? "Tự chăm · thuê người"
        : "Tự chăm · tự làm",
    btn(z.auto_hire == null ? "Bật tự chăm" : "Sửa kế hoạch", "@manage/" + i),
  );
  if (g.waiting?.includes(i))
    body += '<p class="warn">Đang chờ vốn để giữ mức dự phòng.</p>';
  if (z.damage === 100)
    body += '<p class="warn">Mất trắng · Dọn khu để trồng lại.</p>';
  else if (z.pests)
    body += localStorage.getItem("mute")
      ? "<p>Sâu bệnh · Cần xử lý</p>"
      : '<p class="warn">Bug này ăn cả luống! Phun sớm để giảm thiệt hại.</p>';
  if (j) body += row(kinds[j.kind], j.left + " giờ");
  else {
    const buttons = [
      btn("Tưới " + money(25000 * n), "water/" + i),
      btn("Phun " + n + " gói", "spray/" + i),
    ];
    if (!z.fed) buttons.push(btn("Bón " + n + " gói", "feed/" + i));
    if (g.gear[3])
      buttons.push(btn("Drone " + money(10000 * n) + " + thuốc", "drone/" + i));
    if (z.damage === 100) buttons.length = 0;
    if (z.age >= c.days || z.damage >= 100)
      buttons.push(
        btn(z.damage === 100 ? "Dọn khu" : "Thu hoạch", "harvest/" + i),
      );
    body +=
      '<label>Người thực hiện<select id="labor"><option>Tự làm</option><option>Thuê thêm ' +
      money(n * g.hire_rate) +
      "</option></select></label>" +
      controls(...buttons);
  }
  if (z.damage < 100) {
    body +=
      '<section class="quick"><strong>Mua nhanh · ' +
      n +
      " gói / lần dùng</strong>";
    for (const [item, title] of ["Phân bón", "Thuốc trừ sâu"].entries()) {
      if (!item && (z.fed || j?.kind === "feed")) continue;
      const missing = Math.max(0, n - g.stock[item]),
        cost = missing * g.supplyPrices[item];
      body += row(
        title + " · có " + g.stock[item],
        missing
          ? `<button id="quick-${item}" data-cmd="@quick/${i}/${item}" ${cost > g.wallet.cash ? "disabled" : ""}>Mua ${missing} gói · ${money(cost)}${cost > g.wallet.cash ? " · thiếu tiền" : ""}</button>`
          : "Đủ dùng",
      );
    }
    body += "</section>";
  }
  show(label, body);
  if ($("labor") && z.auto_hire != null)
    $("labor").selectedIndex = Number(z.auto_hire);
  const thumb = preview(z.crop, stageOf(z.age, c.days, z.damage));
  modal.querySelector(".row").prepend(thumb);
  for (const op of ["feed", "spray", "drone"]) {
    const button = modal.querySelector('[data-cmd="' + op + "/" + i + '"]');
    if (button && g.stock[op === "feed" ? 0 : 1] < n) {
      button.disabled = true;
      button.title = "Cần mua thêm vật tư";
    }
  }
}
function guide(index) {
  const crop = g.crops[index];
  show(
    crop?.name || "Sổ cây · 20 giống",
    (crop
      ? "<p>" +
        crop.description +
        "</p>" +
        row(crop.days + " ngày · Nước " + crop.water, "Hạt " + money(crop.seed))
      : "<small>Chọn một giống để xem các giai đoạn sinh trưởng.</small>") +
      '<div class="catalog"></div>' +
      (crop ? btn("‹ Tất cả giống", "@guide") : ""),
  );
  modal.classList.add("guide");
  const list = crop ? stages.slice(0, 5) : g.crops.map((c) => c.name);
  list.forEach((label, i) => {
    const card = document.createElement(crop ? "div" : "button");
    if (!crop) card.dataset.cmd = "@guide/" + i;
    card.append(crop ? preview(index, i) : preview(i), label);
    modal.querySelector(".catalog").append(card);
  });
}
const panels = {
  guide: () => guide(),
  shop,
  market,
  bank,
  land,
  work,
  ledger: () =>
    show(
      "Sổ tiền · " + d() + " ngày đã qua",
      ledgerText() +
        (g.unpaid ? btn("Trả phí còn thiếu", "bills") : "") +
        "<p>150.000 đ/ngày và 1,5 triệu hóa đơn cuối tháng. Trợ cấp 15 triệu cuối mỗi tháng trong 5 tháng đầu.</p>",
    ),
  player: () =>
    show(
      name,
      row("Sức khỏe", g.health) +
        row("Sức làm việc", g.energy) +
        "<p>Nghỉ qua đêm để hồi sức. Khi sức khỏe dưới 30, bạn cần nghỉ hoặc đi khám.</p>" +
        controls(
          btn("Nghỉ hết ngày · +15 sức khỏe", "rest"),
          btn("Khám 500.000 đ", "clinic"),
          btn("Đăng xuất", "logout"),
        ) +
        "<p>Nhận sửa Wi-Fi trong xóm mỗi 7 ngày. Tốn 4 giờ và 32 sức làm việc. Việc vườn chờ tới khi bạn trở về.</p>" +
        btn("Sửa Wi-Fi · +450.000 đ", "gig"),
    ),
  help: () =>
    show(
      "Dev về vườn",
      controls(
        btn(localStorage.getItem("mute") ? "Bật thoại" : "Tắt thoại", "@mute"),
        btn(
          localStorage.getItem("still")
            ? "Bật chuyển động"
            : "Giảm chuyển động",
          "@still",
        ),
      ) +
        "<p>Kéo trên đất, chọn cây, người làm và mức dự phòng chung. Bấm Chạy một lần. Đổi tốc độ bất cứ lúc nào. Mở cửa sổ quản lý sẽ tạm dừng.</p><p>Vườn tự chăm và thu. Bạn bán hàng trong Kho & chợ hoặc ký bao tiêu trước khi gieo. Hết vụ bạn chọn lại cây. Vào Kế hoạch để chỉnh từng khu và mức tiền giữ lại.</p>" +
        controls(btn("Đăng xuất", "logout")) +
        history
          .map(([r, days, cash]) =>
            row("Ván cũ · " + days + " ngày", money(cash)),
          )
          .join(""),
    ),
};
for (const k of Object.keys(panels))
  $(k).onclick = () => {
    if (ready() && editing === null) panels[k]();
  };
modal.onclick = async (e) => {
  if (e.target.closest("#dismiss")) return modal.close();
  const cmd = e.target.closest("[data-cmd]")?.dataset.cmd;
  if (!cmd || busy) return;
  const [op, id] = cmd.split("/"),
    i = Number(id);
  if (op === "@manage" || op === "@reserve") return settings(i);
  if (op === "@payment") {
    if (!$("payment").reportValidity()) return;
    const amount = $("payment").valueAsNumber;
    if ((await send("pay/amount/" + amount)) && !g.blocked) {
      if (g.loan) bank();
      else modal.close();
    }
    return;
  }
  if (op === "route") {
    const source = Number(cmd.split("/")[2]),
      p = g.parcels[i],
      r = p.routes[source];
    const fee = r.base + r.metres * r.per_metre;
    focus(-1);
    show(
      "Nối " +
        ["sông", "kênh"][source] +
        " tới lô " +
        p.name +
        " · " +
        r.metres +
        " m",
      row("Số dư sau khi nối", money(g.wallet.cash - fee)),
      "Nối " + money(fee),
      async () => {
        if (await send(cmd)) land();
      },
      true,
    );
    modal.classList.add("routing");
    waterPreview = [i, source];
    $("ok").disabled = g.wallet.cash < fee;
    $("cancel").onclick = land;
    return;
  }
  if (op === "@quick") {
    const item = Number(cmd.split("/")[2]),
      qty = area(g.zones[i]) / 25 - g.stock[item];
    const labor = $("labor")?.selectedIndex,
      top = modal.scrollTop,
      button = e.target.closest("button");
    if (
      qty > 0 &&
      (await send("buy/" + item + "/" + qty)) &&
      modal.open &&
      button.isConnected
    ) {
      zone(i);
      if ($("labor")) $("labor").selectedIndex = labor;
      modal.scrollTop = top;
    }
    return;
  }
  if (op === "@guide") return guide(i);
  modal.close();
  if (op === "@mute" || op === "@still") {
    const key = op.slice(1);
    if (localStorage.getItem(key)) localStorage.removeItem(key);
    else localStorage.setItem(key, "1");
    panels.help();
    return;
  }
  if (op === "@resize") return editBoundary(i);
  if (op === "@bank") return bank();
  if (op === "@zone") {
    focus(g.zones[i].lot);
    zone(i);
    render();
    return;
  }
  if (op === "@lot") {
    lot = i;
    focus(i);
    render();
    return;
  }
  if (op === "@buy")
    return show(
      "Mua lô " + g.parcels[i].name,
      row("Còn sau mua", money(g.wallet.cash - g.parcels[i].price)) +
        "<p>Phí nối nước tính riêng." +
        (g.loan ? " Lô này sẽ được thế chấp ngay." : "") +
        "</p>",
      "Mua đất",
      async () => {
        if (await send("land/" + i)) land();
      },
      true,
    );
  const labor = $("labor");
  const ok = await send(cmd + (labor ? "/" + labor.selectedIndex : ""));
  if (ok && op === "priority") work();
  if (ok && op === "gear") shop();
};
function mode(m) {
  move = m;
  $("move").classList.toggle("green", m);
  $("select").classList.toggle("green", !m);
  canvas.style.cursor = m ? "grab" : "crosshair";
}
$("select").onclick = () => mode(false);
$("move").onclick = () => mode(true);
$("plus").onclick = () => camera(1.15);
$("minus").onclick = () => camera(1 / 1.15);
$("home").onclick = () => focus(lot);
$("overview").onclick = () => focus(-1);
$("risk").onclick = () => {
  overlay = !overlay;
  $("risk").classList.toggle("green", overlay);
  $("risk").setAttribute("aria-pressed", String(overlay));
  if (overlay) focus(-1);
};
canvas.onwheel = (e) => camera(e.deltaY < 0 ? 1.1 : 1 / 1.1);
canvas.oncontextmenu = (e) => e.preventDefault();
canvas.onpointerdown = (e) => {
  if (!ready()) return;
  if (timer) {
    hint("Bấm Tạm dừng để quy hoạch vườn");
    return;
  }
  const pan = move || e.button !== 0;
  const start = cell(e);
  if (!pan && !start) {
    hint("Chọn phần đất nâu bên trong hàng rào");
    return;
  }
  stop();
  if (!pan) {
    if (editing !== null && start[2] !== lot)
      return hint("Hãy kéo trong lô " + g.parcels[lot].name);
    if (!g.parcels[start[2]].owned) return land();
    lot = start[2];
  }
  drag = { pan, start, x: e.clientX, y: e.clientY };
  canvas.setPointerCapture(e.pointerId);
  if (!pan) selection = [start[0], start[1], 1, 1];
};
canvas.onpointermove = (e) => {
  if (!drag) return;
  if (drag.pan) {
    camera(1, e.clientX - drag.x, e.clientY - drag.y);
    drag.x = e.clientX;
    drag.y = e.clientY;
    return;
  }
  const [x, y] = drag.start,
    [u, v] = cell(e, drag.start[2]);
  selection = [
    Math.min(x, u),
    Math.min(y, v),
    Math.abs(x - u) + 1,
    Math.abs(y - v) + 1,
  ];
  hint("Đang chọn " + selection[2] * selection[3] * 25 + " m²");
};
canvas.onpointerup = (e) => {
  if (!drag) return;
  canvas.onpointermove(e);
  drag = null;
  render();
  if (selection) plan(selection);
};
canvas.onpointercancel = () => {
  drag = selection = null;
};
document.onvisibilitychange = () => {
  if (document.hidden) stop();
};
send();
