const { chromium } = require("playwright-core"),
  { spawn } = require("node:child_process"),
  { once } = require("node:events"),
  assert = require("node:assert/strict");
process.loadEnvFile();
let server, b, p;
async function boot() {
  server = spawn("./target/debug/vuon-nha", [], {
    env: { ...process.env, GARDEN_DB: "farm_test", GARDEN_PORT: "0" },
    stdio: ["ignore", "pipe", "inherit"],
  });
  return Promise.race([
    once(server.stdout, "data").then(([line]) => line.toString().trim()),
    once(server, "exit").then(() => {
      throw Error("Server failed");
    }),
  ]);
}
async function run() {
  let url = await boot();
  b = await chromium.launch({ channel: "chrome" });
  p = await (
    await b.newContext({ viewport: { width: 1366, height: 768 } })
  ).newPage();
  const errors = [];
  p.on("pageerror", (e) => {
    errors.push(e);
    console.error(e);
  });
  p.setDefaultTimeout(5000);
  const name = "test_" + Date.now(),
    password = crypto.randomUUID();
  const click = (sel) => p.click(sel),
    visible = (sel) => p.waitForSelector(sel);
  const cmd = async (sel) => {
    const [r] = await Promise.all([
      p.waitForResponse((r) => r.url().endsWith("/play")),
      click(sel),
    ]);
    assert.equal(r.status(), 200, await r.text());
    return r.json();
  };
  await p.goto(url);
  await p.fill("[name=name]", name);
  await p.fill("[name=password]", password);
  await click("#register");
  await visible("#dismiss");
  await click("#skip");
  await click("#guide");
  assert.equal(await p.locator(".catalog canvas").count(), 20);
  assert.equal(
    await p
      .locator(".catalog canvas")
      .evaluateAll((nodes) => new Set(nodes.map((n) => n.toDataURL())).size),
    20,
  );
  await p.screenshot({ path: "/tmp/farm-guide.png" });
  for (let k = 0; k < 20; k++) {
    await click('[data-cmd="@guide/' + k + '"]');
    assert.equal(await p.locator(".catalog canvas").count(), 5);
    await click('[data-cmd="@guide"]');
  }
  await click("#dismiss");
  await visible("text=100.000.000 đ");
  const drag = async (a, b) => {
    await p.mouse.move(...a);
    await p.mouse.down();
    await p.mouse.move(...b, { steps: 8 });
    await p.mouse.up();
  };
  const select = async (z, dx, dy) => {
    const pt = (x, y) => [
      683 + dx + (((x - y - 0.5) * 83 * 768) / 820) * z,
      384 + dy + (((24 + (x + y - 4.5) * 42) * 768) / 820) * z,
    ];
    await drag(pt(0.35, 0.35), pt(1.7, 1.7));
    await visible("text=Quy hoạch 100 m²");
  };
  await select(1, 0, 0);
  await click("#cancel");
  const fps = p.evaluate(
    () =>
      new Promise((done) => {
        const start = performance.now();
        let frames = 0;
        function loop(t) {
          if (t - start >= 1000)
            done(Math.round((frames * 1000) / (t - start)));
          else {
            frames++;
            requestAnimationFrame(loop);
          }
        }
        requestAnimationFrame(loop);
      }),
  );
  await click("#plus");
  await click("#move");
  await drag([680, 400], [750, 455]);
  await click("#select");
  await select(1.15, 70, 55);
  await cmd("#ok");
  await visible("#crop");
  await click("summary:has-text('Chỉnh khu đất')");
  await click('[data-cmd="@resize/0"]');
  await drag([644, 266], [644, 384]);
  await visible("text=Sửa ranh khu 1");
  const redrawn = await cmd("#ok");
  assert.deepEqual(redrawn.game.zones[0].rect, { x: 0, y: 0, w: 2, h: 2 });
  await visible("#crop");
  await p.selectOption("#automation", { index: 1 });
  let s = await cmd("#ok");
  assert.equal(s.game.wallet.cash, 99600000);
  assert.equal(s.game.crops.length, 20);
  await click('[data-speed="run14"]');
  await click("#fast");
  await visible("text=Ngày 4 ·");
  const stopAt = performance.now();
  await click("#fast");
  await visible("#fast:has-text('Chạy')");
  console.log(
    "Stop click to label (ms)",
    Math.round(performance.now() - stopAt),
    "rAF/s",
    await fps,
  );
  await p.waitForTimeout(850);
  await click("#ledger");
  await visible("text=Đến khi khu 1 chín");
  await click("#dismiss");
  await click("#home");
  await p.screenshot({ path: "/tmp/farm-playing.png" });
  // Render a fully planted garden without advancing or writing to the test account.
  const preview = await p.context().newPage();
  preview.on("pageerror", (e) => errors.push(e));
  const sample = structuredClone(s);
  const farm = sample.game;
  farm.weather = "Nắng";
  farm.parcels.forEach((q, i) => {
    q.owned = true;
    q.connected = i % 2 ? 0 : 1;
  });
  const beds = [
    [0, 0, 0, 2, 2, 1],
    [0, 2, 0, 3, 2, 15],
    [0, 0, 2, 2, 2, 4],
    [0, 2, 2, 3, 2, 14],
    [1, 0, 0, 2, 2, 12],
    [1, 2, 0, 2, 2, 17],
    [2, 0, 0, 4, 2, 11],
    [3, 0, 0, 4, 2, 18],
  ];
  farm.zones = beds.map(([lot, x, y, w, h, crop]) => ({
    ...farm.zones[0],
    lot,
    rect: { x, y, w, h },
    crop,
    age: farm.crops[crop].days,
    water: 3,
  }));
  farm.jobs = [{ ...farm.jobs[0], zone: 3, kind: "water" }];
  await preview.route("**/play", (route) => route.fulfill({ json: sample }));
  await preview.goto(url);
  await preview.click("#overview");
  await preview.waitForTimeout(1400);
  await preview.screenshot({ path: "/tmp/farm-grown.png" });
  await preview.click("#risk");
  await preview.waitForTimeout(150);
  await preview.screenshot({ path: "/tmp/farm-risk.png" });
  await preview.close();
  const page2 = await p.context().newPage();
  await page2.goto(url);
  await page2.waitForSelector("text=Chuyển quyền");
  await page2.close();
  await p.context().setOffline(true);
  await click("#fast");
  await visible("text=Mất kết nối");
  await p.context().setOffline(false);
  s = await cmd("#ok");
  assert.equal(s.game.clock.days, 3);
  await click("#shop");
  await p.fill("#qty", "1");
  const shopState = await cmd("#ok");
  await click("#work");
  await click('[data-cmd="@zone/0"]');
  await p.selectOption("#labor", { index: 1 });
  await p.screenshot({ path: "/tmp/farm-care.png" });
  const fertilizer = await cmd("#quick-0");
  assert.equal(fertilizer.game.stock[0], 4);
  assert.equal(
    fertilizer.game.wallet.cash,
    shopState.game.wallet.cash - 3 * shopState.game.supplyPrices[0],
  );
  await visible("#modal[open] #quick-1");
  const pesticide = await cmd("#quick-1");
  assert.equal(pesticide.game.stock[1], 4);
  assert.equal(
    pesticide.game.wallet.cash,
    fertilizer.game.wallet.cash - 4 * shopState.game.supplyPrices[1],
  );
  await visible('[data-cmd="spray/0"]:enabled');
  assert.equal(await p.$eval("#labor", (el) => el.selectedIndex), 1);
  await click("#dismiss");
  await click("#work");
  await click('[data-cmd="@zone/0"]');
  await cmd('[data-cmd="feed/0"]');
  await click("#land");
  await click('[data-cmd="@buy/1"]');
  await cmd("#ok");
  await click('[data-cmd="route/1/0"]');
  await visible(".routing");
  await cmd("#ok");
  await click("#ok");
  await click("#overview");
  await p.waitForTimeout(100);
  await p.screenshot({ path: "/tmp/farm-overview.png" });
  await click("#risk");
  await click("#risk");
  await click("#land");
  await click('[data-cmd="@lot/1"]');
  await p.mouse.click(683, 384);
  await visible("text=Quy hoạch 25 m²");
  await click("#dismiss");
  await click("#bank");
  s = await cmd("#ok");
  assert.equal(s.game.loan.remaining, 20000000);
  await click("#bank");
  await p.fill("#payment", "300001");
  s = await cmd('[data-cmd="@payment"]');
  assert.equal(s.game.loan.remaining, 19899999);
  await click("#dismiss");
  const api = async (action, id = crypto.randomUUID(), rev = s.rev) => {
    const res = await p.request.post(url + "/play", {
      headers: { "x-garden-tab": tab },
      data: { action, id, rev },
    });
    if (res.ok() && action !== "logout") s = await res.json();
    return res.status();
  };
  const tab = crypto.randomUUID();
  assert.equal(await api("claim"), 200);
  const rev = s.rev,
    id = crypto.randomUUID();
  assert.equal(await api("day", id, rev), 200);
  assert.equal(await api("day", id, rev), 200);
  assert.equal(s.game.clock.days, 4);
  assert.equal(await api("day", crypto.randomUUID(), rev), 409);
  while (s.game.clock.days < 12) assert.equal(await api("day"), 200);
  assert.equal(await api("harvest/0/0"), 200);
  assert.equal(await api("day"), 200);
  if (s.game.goods.length) {
    assert.equal(await api("sell/0"), 200);
    assert.equal(await api("sell/0"), 422);
  }
  while (!s.game.blocked) assert.equal(await api("day"), 200);
  assert.equal(s.game.clock.days, 35);
  await click("#fast");
  await visible("text=Chuyển quyền");
  await cmd("#ok");
  await visible("text=Nguy cơ mất nhà vườn");
  await click("#dismiss");
  await visible("#resume");
  await click("#fast");
  const blocked = await cmd("#resume");
  assert(blocked.game.blocked);
  assert.equal(blocked.game.clock.days, 35);
  assert.equal(await api("claim"), 200);
  assert.equal(await api("day"), 422);
  // A second authenticated user must see an independent garden.
  const other = await b.newContext();
  const headers = { "x-garden-tab": crypto.randomUUID() };
  const registered = await other.request.post(url + "/auth/register", {
    headers,
    data: { name: name + "_b", password },
  });
  assert.equal(registered.status(), 200);
  const isolated = await other.request.post(url + "/play", {
    headers,
    data: { action: "load", id: crypto.randomUUID(), rev: 0 },
  });
  assert.equal((await isolated.json()).game.clock.days, 0);
  const auto = await other.newPage();
  auto.on("pageerror", (e) => errors.push(e));
  await auto.setViewportSize({ width: 1366, height: 768 });
  await auto.goto(url);
  await auto.click("#ok:has-text('Chuyển quyền')");
  await auto.waitForSelector("#modal", { state: "hidden" });
  await auto.mouse.click(644, 290);
  await auto.click("#ok");
  await auto.waitForSelector("#reserve");
  assert(await auto.isDisabled("#ok"));
  await auto.fill("#reserve", "10000000");
  await auto.selectOption("#worker", { index: 1 });
  await auto.screenshot({ path: "/tmp/farm-plan.png" });
  const [plan] = await Promise.all([
    auto.waitForResponse((r) => r.url().endsWith("/play")),
    auto.click("#ok"),
  ]);
  const saved = (await plan.json()).game;
  assert.equal(saved.reserve, 10000000);
  assert.equal(saved.zones[0].auto_hire, true);
  await auto.click("#fast");
  await auto.waitForSelector("#day:has-text('7h')");
  await auto.click('[data-speed="run4"]');
  await auto.waitForSelector("#day:has-text('11h')");
  await auto.click('[data-speed="run14"]');
  const done = auto.waitForResponse(
    async (r) =>
      r.url().endsWith("/play") && (await r.json()).game.clock.days >= 13,
    { timeout: 20000 },
  );
  const result = (await (await done).json()).game;
  await auto.click("#fast");
  assert.equal(result.zones[0].crop, null);
  assert.equal(result.zones[0].auto_hire, null);
  assert.equal(result.reserve, 10000000);
  assert(
    result.goods.length || result.log.some((s) => s.includes("Mất trắng")),
  );
  await auto.click("#work");
  await auto.click('[data-cmd="@reserve"]');
  assert.equal(await auto.inputValue("#reserve"), "10000000");
  await auto.fill("#reserve", "25000000");
  await auto.click("#ok");
  await auto.waitForSelector("#modal", { state: "hidden" });
  await auto.waitForTimeout(150);
  await auto.click("#work");
  await auto.waitForSelector('[data-cmd="@reserve"]:has-text("25.000.000")');
  await other.close();
  const before = s.game.wallet.cash;
  console.log(
    "Client state bytes at block",
    Buffer.byteLength(JSON.stringify(s.game)),
  );
  server.kill();
  await once(server, "exit");
  url = await boot();
  const loadAt = performance.now();
  assert.equal(await api("load"), 200);
  console.log("Restore request (ms)", Math.round(performance.now() - loadAt));
  assert.equal(s.game.wallet.cash, before);
  assert(s.game.blocked);
  assert.equal(await api("pay/1"), 200);
  assert.equal(s.game.loan, null);
  assert(s.game.parcels[1].owned);
  assert.equal(await api("borrow"), 200);
  for (let i = 0; i < 32; i++) assert.equal(await api("day"), 200);
  assert.equal(await api("risk"), 200);
  assert.equal(await api("day"), 200);
  assert(s.game.lost && s.game.parcels.every((p) => !p.owned));
  assert.equal(await api("restart"), 200);
  assert.equal(s.history.length, 1);
  // An unaffordable hired job must roll back the seed purchase too.
  assert.equal(await api("buy/0/796"), 200);
  assert.equal(await api("zone/0/0/0/2/2"), 200);
  const snapshot = s.game;
  assert.equal(await api("sow/0/0/1/0"), 422);
  assert.equal(await api("load"), 200);
  assert.deepEqual(s.game, snapshot);
  assert.equal(await api("logout"), 200);
  assert.equal(await api("load"), 401);
  await p.goto(url);
  await p.fill("[name=name]", name);
  await p.fill("[name=password]", password);
  await click("#login");
  await visible("#cash:has-text('500.000 đ')");
  assert.equal(errors.length, 0);
  console.log(
    "PASS: automatic cycle, reserve, 1x/4x/14x, 20 crop illustrations, 5 stages, guide, redraw, quick supplies, dismiss/resume, overview, forecast, partial payment, Phaser, sign-up/login/logout, zoom/pan, zones, sow, fast-forward, stop, reconnect, tabs, purchase, irrigation, duplicate, harvest, restart persistence, mortgage rescue, foreclosure, archive",
  );
}
run()
  .catch(async (e) => {
    console.error(e);
    if (p) console.error((await p.innerText("body")).slice(-700));
    process.exitCode = 1;
  })
  .finally(async () => {
    server?.kill();
    await b?.close();
  });
