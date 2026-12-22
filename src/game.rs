//! Local rules v1. Commands run against a private copy inside a DB transaction.
//! On any error the caller discards that copy, including material reservations.
mod planning;
use crate::{
    calendar::Calendar,
    crops::{Contract, Crop, Harvest, catalog},
    geometry::Rect,
    land::{self, Parcel, Route},
    ledger::Wallet,
    mortgage::{Loan, Status, Terms},
};
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
use std::sync::LazyLock;
type Result<T = ()> = std::result::Result<T, &'static str>;
pub static CROPS: LazyLock<Vec<Crop>> =
    LazyLock::new(|| catalog(include_str!("../config/crops.preview.json")).expect("crop config"));
const GEAR: [(&str, i64); 4] = [
    ("Bộ cuốc", 1_500_000),
    ("Máy xới", 9_000_000),
    ("Máy bơm", 5_000_000),
    ("Drone", 14_000_000),
];
#[derive(Serialize, Deserialize, Clone)]
pub struct Zone {
    pub lot: usize,
    pub rect: Rect,
    pub crop: Option<usize>,
    pub age: i64,
    pub water: i64,
    pub pests: bool,
    pub damage: i64,
    #[serde(default)]
    pub auto_hire: Option<bool>,
    pub fed: bool,
    pub contract: bool,
    pub cost: i64,
}
impl Zone {
    fn empty(lot: usize, rect: Rect) -> Self {
        Self {
            lot,
            rect,
            crop: None,
            age: 0,
            water: 0,
            pests: false,
            damage: 0,
            auto_hire: None,
            fed: false,
            contract: false,
            cost: 0,
        }
    }
}
#[derive(Serialize, Deserialize)]
struct Job {
    zone: usize,
    kind: String,
    left: i64,
    hired: bool,
    fee: i64,
    item: usize,
    amount: i64,
    started: bool,
}
#[derive(Serialize, Deserialize)]
pub struct Game {
    pub version: u8,
    #[serde(default = "base_hire")]
    pub hire_rate: i64,
    pub wallet: Wallet,
    pub clock: Calendar,
    pub loan: Option<Loan>,
    pub lost: bool,
    pub parcels: Vec<Parcel>,
    pub zones: Vec<Zone>,
    pub stock: Vec<i64>,
    pub goods: Vec<Harvest>,
    pub gear: [bool; 4],
    pub health: i64,
    pub energy: i64,
    #[serde(default)]
    pub reserve: Option<i64>,
    pub unpaid: i64,
    jobs: Vec<Job>,
    pub log: Vec<String>,
    pub hour: i64,
    #[serde(default)]
    last_gig: Option<i64>,
    #[serde(default)]
    water_used: [i64; 4],
    seed: u64,
}
fn base_hire() -> i64 {
    150_000
}
fn parcels() -> Vec<Parcel> {
    [
        ("A", vec![1, 2], 0, 18, [65, 20]),
        ("B", vec![0, 3], 24, 72, [30, 55]),
        ("C", vec![0], 30, 8, [85, 25]),
        ("D", vec![1], 20, 48, [45, 65]),
    ]
    .into_iter()
    .enumerate()
    .map(|(i, (name, neighbors, price, risk, dist))| Parcel {
        name: name.into(),
        neighbors,
        price: price * 1_000_000,
        risk,
        owned: i == 0,
        connected: if i == 0 { Some(1) } else { None },
        width: if i == 0 { 5 } else { 4 },
        height: if i == 0 { 4 } else { 2 },
        routes: dist.map(|metres| {
            Some(Route {
                metres,
                base: 1_000_000,
                per_metre: 20000,
                capacity: 20,
            })
        }),
    })
    .collect()
}
impl Default for Game {
    fn default() -> Self {
        Self::new()
    }
}
impl Game {
    pub fn new() -> Self {
        Self {
            version: 1,
            hire_rate: 37_500,
            wallet: Wallet::initial(),
            clock: Calendar::new(30).unwrap(),
            loan: None,
            lost: false,
            parcels: parcels(),
            zones: vec![],
            stock: vec![0; CROPS.len() + 2],
            goods: vec![],
            gear: [false; 4],
            health: 100,
            energy: 100,
            reserve: None,
            unpaid: 0,
            jobs: vec![],
            log: vec![],
            hour: 6,
            last_gig: None,
            water_used: [0; 4],
            seed: uuid::Uuid::new_v4().as_u128() as u64,
        }
    }
    fn note(&mut self, s: impl AsRef<str>) {
        self.log
            .insert(0, format!("Ngày {} · {}", self.clock.days + 1, s.as_ref()));
        self.log.truncate(80)
    }
    fn blocked(&self) -> bool {
        self.loan
            .as_ref()
            .is_some_and(|l| l.status(self.clock.days) == Status::Blocked)
    }
    fn roll(&self, day: i64, kind: u64) -> i64 {
        let mut x = self.seed
            ^ (day as u64).wrapping_mul(6364136223846793005)
            ^ kind.wrapping_mul(1442695040888963407);
        x ^= x >> 30;
        x = x.wrapping_mul(0xbf58476d1ce4e5b9);
        x ^= x >> 27;
        (x % 100) as i64
    }
    fn weather(&self, d: i64) -> &'static str {
        match self.roll(d, 1) {
            0..=2 => "Lụt",
            3..=6 => "Bão",
            7..=29 => "Mưa",
            _ => "Nắng",
        }
    }
    fn price(&self, i: usize, d: i64) -> i64 {
        CROPS[i].price * (45 + self.roll(d, 50 + i as u64) * 14 / 10) / 100
    }
    fn water_available(&self, lot: usize) -> i64 {
        let p = &self.parcels[lot];
        let Some(s) = p.connected else { return 0 };
        let Some(r) = p.routes[s] else { return 0 };
        let supply = if s == 0 {
            10 + self.roll(self.clock.days, 9) % 11
        } else {
            r.capacity
        };
        (supply + if self.gear[2] { 10 } else { 0 } - self.water_used[lot]).max(0)
    }
    fn supplies(&self, i: usize) -> Result<i64> {
        match i {
            0 => Ok(125000),
            1 => Ok(50000),
            _ => CROPS.get(i - 2).map(|c| c.seed).ok_or("Sai vật tư"),
        }
    }
    // Cash earmarked by the next harvest date, assuming on-time debt service.
    // No random weather, future sales, new jobs or actual transactions.
    fn forecast(&self) -> Option<Value> {
        let (days, zone) = self
            .zones
            .iter()
            .enumerate()
            .filter_map(|(i, z)| {
                let days = CROPS[z.crop?].days - z.age;
                (z.age >= 0 && z.damage < 100 && days > 0).then_some((days, i))
            })
            .min()?;
        let d = self.clock.days;
        let months = (d + days) / 30 - d / 30;
        let support = (((d + days) / 30).min(5) - (d / 30).min(5)) * 15_000_000;
        let bills = days * 150_000 + months * 1_500_000;
        let mut due = 0;
        if let Some(mut loan) = self.loan.clone() {
            while loan.remaining > 0 && loan.due <= d + days {
                let amount = loan.payment();
                due += amount;
                loan.pay(amount).ok()?;
            }
        }
        Some(
            json!({"days":days,"zone":zone,"support":support,"bills":bills,"due":due,
        "net": self.wallet.cash+support-bills-due-self.unpaid}),
        )
    }
    pub fn view(&self) -> Value {
        let mut v = json!(self);
        let d = self.clock.days;
        v.as_object_mut().unwrap().remove("seed");
        v["wallet"]["entries"] = json!(
            self.wallet
                .entries
                .iter()
                .rev()
                .take(80)
                .collect::<Vec<_>>()
        );
        v["waiting"] = json!(self.waiting_for_funds());
        v["forecast"] = json!(self.forecast());
        v["crops"] = json!(*CROPS);
        v["equipment"] = json!(GEAR);
        v["available"] = json!(
            (0..self.parcels.len())
                .map(|i| self.water_available(i))
                .collect::<Vec<_>>()
        );
        v["weather"] = json!(self.weather(d));
        v["tomorrow"] = json!(self.weather(d + 1));
        v["prices"] = json!(
            (0..CROPS.len())
                .map(|i| (0..=d.min(6))
                    .map(|j| self.price(i, d - j))
                    .collect::<Vec<_>>())
                .collect::<Vec<_>>()
        );
        v["blocked"] = json!(self.blocked());
        v["supplyPrices"] = json!(
            (0..self.stock.len())
                .map(|i| self.supplies(i).unwrap())
                .collect::<Vec<_>>()
        );
        v
    }
    fn buy(&mut self, item: usize, n: i64) -> Result {
        if !(1..=1000).contains(&n) {
            return Err("Số lượng không hợp lệ");
        }
        let price = self.supplies(item)?;
        let name = match item {
            0 => "Phân",
            1 => "Thuốc",
            _ => &CROPS[item - 2].name,
        };
        self.wallet
            .spend(self.clock.days, format!("Vật tư · {name} × {n}"), price * n)?;
        self.stock[item] += n;
        Ok(())
    }
    fn enqueue(&mut self, i: usize, kind: &str, hired: bool, item: usize) -> Result {
        let z = self.zones.get(i).ok_or("Không có khu")?;
        if self.jobs.iter().any(|j| j.zone == i) {
            return Err("Khu đã có việc");
        }
        let n = z.rect.units();
        let mut hours = match kind {
            "sow" => {
                if self.gear[1] {
                    2
                } else {
                    4
                }
            }
            "harvest" => 3,
            "spray" => 3,
            "feed" | "water" => 2,
            "drone" => 1,
            _ => return Err("Sai việc"),
        };
        if kind == "drone" && (!self.gear[3] || self.weather(self.clock.days) == "Bão") {
            return Err("Chưa có drone hoặc đang bão");
        }
        if kind == "water" && self.water_available(z.lot) == 0 {
            return Err("Đã hết nước tưới hôm nay");
        }
        let amount = if kind == "water" || kind == "harvest" {
            0
        } else {
            n
        };
        let unit = self.supplies(item)?;
        if self.stock[item] < amount {
            return Err("Thiếu vật tư. Mở cửa hàng để mua thêm.");
        }
        if self.gear[0] && kind == "sow" {
            hours -= 1
        }
        let left = if kind == "drone" {
            1
        } else {
            (n * hours + 3) / 4
        };
        let left = if hired { (left + 1) / 2 } else { left };
        let fee = self.work_fee(n, kind, hired);
        if fee > 0 {
            self.wallet
                .spend(self.clock.days, format!("Khu {} · {kind}", i + 1), fee)?
        }
        self.stock[item] -= amount;
        self.zones[i].cost += unit * amount + fee;
        self.jobs.push(Job {
            zone: i,
            kind: kind.into(),
            left,
            hired,
            fee,
            item,
            amount,
            started: false,
        });
        Ok(())
    }
    fn finish(&mut self, j: Job) {
        let i = j.zone;
        let lot = self.zones[i].lot;
        let available = self.water_available(lot);
        let z = &mut self.zones[i];
        let Some(crop) = z.crop else { return };
        let c = &CROPS[crop];
        let d = self.clock.days;
        match j.kind.as_str() {
            "sow" => {
                z.age = 0;
                z.water = 6
            }
            "water" => {
                let demand = z.rect.units()
                    * match c.water.as_str() {
                        "Cao" => 3,
                        "Vừa" => 2,
                        _ => 1,
                    };
                let used = available.min(demand);
                self.water_used[lot] += used;
                let duration = if self.gear[2] { 14 } else { 9 };
                z.water = z.water.max(duration * used / demand);
                if used < demand {
                    self.note(format!("Khu {} · chỉ đủ {used}/{demand} phần nước", i + 1))
                }
            }
            "feed" => z.fed = true,
            "spray" | "drone" => z.pests = false,
            "harvest" => {
                let kg = z.rect.units() * 50 * (100 - z.damage) / 100
                    * if z.fed { 100 } else { 80 }
                    / 100;
                let mut h = Harvest {
                    crop,
                    kg,
                    expires: d + c.shelf,
                    cost: z.cost,
                };
                let contract = z.contract && z.age <= c.days + 5;
                let cost = z.cost;
                *z = Zone::empty(z.lot, z.rect);
                if kg > 0 && contract {
                    let income = h
                        .deliver(
                            Contract {
                                price: c.price,
                                limit: kg,
                                deadline: d,
                            },
                            d,
                            &mut self.wallet,
                        )
                        .unwrap();
                    self.note(format!(
                        "Bao tiêu {} · {kg} kg · Lãi {} đ",
                        c.name,
                        income - cost
                    ))
                } else if kg > 0 {
                    self.goods.push(h);
                    self.note(format!("Đã nhập {kg} kg {} vào kho", c.name))
                } else {
                    self.note(format!("Mất trắng · lỗ {cost} đ"))
                }
                return;
            }
            _ => unreachable!(),
        }
        self.note(format!(
            "Khu {} · Xong {}",
            i + 1,
            match j.kind.as_str() {
                "sow" => "gieo hạt",
                "water" => "tưới",
                "feed" => "bón phân",
                _ => "phun thuốc",
            }
        ))
    }
    fn work_hour(&mut self) -> Result {
        if self.jobs.is_empty() {
            self.schedule()?;
        }
        if self.jobs.is_empty() {
            return Ok(());
        }
        if self.jobs[0].kind == "drone" && self.weather(self.clock.days) == "Bão" {
            return Ok(());
        }
        let j = &mut self.jobs[0];
        if !j.hired {
            if self.health < 30 || self.energy < 8 {
                return Ok(());
            }
            let drain = if self.gear[0] { 6 } else { 8 };
            self.energy -= drain;
            if self.energy < 30 {
                self.health = (self.health - 5).max(0)
            }
        }
        j.started = true;
        j.left -= 1;
        if j.left == 0 {
            let j = self.jobs.remove(0);
            self.finish(j)
        }
        Ok(())
    }
    fn end_day(&mut self) {
        let d = self.clock.days;
        let weather = self.weather(d);
        if weather != "Nắng" {
            self.note(weather)
        }
        for i in 0..self.zones.len() {
            let attack = self.roll(d, 200 + i as u64) < 3;
            let water_level = self.roll(d, 2);
            let z = &mut self.zones[i];
            let Some(crop) = z.crop else { continue };
            if z.age < 0 || z.damage == 100 {
                continue;
            }
            let c = &CROPS[crop];
            z.age += 1;
            let mut cause = "";
            if weather == "Mưa" {
                z.water = 8
            }
            z.water = (z.water - 1).max(0);
            if z.water == 0 {
                z.damage += if c.water == "Cao" { 4 } else { 2 };
                cause = "thiếu nước"
            }
            if z.pests {
                z.damage += 5;
                cause = "sâu bệnh"
            }
            if attack {
                z.pests = true;
                cause = "phát hiện sâu"
            }
            if weather == "Bão" {
                z.damage += 15;
                cause = "bão"
            }
            if weather == "Lụt" && water_level < i64::from(self.parcels[z.lot].risk) {
                z.damage += if water_level < 4 { 100 } else { 45 };
                cause = "ngập lụt"
            }
            if z.age == c.days {
                cause = "đã chín"
            }
            if z.age > c.days + 5 {
                z.damage += 15;
                cause = "quá ngày thu"
            }
            z.damage = z.damage.min(100);
            if z.damage == 100 {
                cause = "mất trắng"
            }
            if !cause.is_empty() {
                self.note(format!("Khu {} · {cause}", i + 1))
            }
        }
        if self.energy < 20 && self.roll(d, 3) < 20 {
            self.health = (self.health - 25).max(0);
            self.note("Kiệt sức sau ngày dài. Nghỉ ngơi hoặc khám bệnh.");
        }
        self.water_used = [0; 4];
        self.energy = (self.energy + 70).min(100);
        self.health = (self.health + if self.health < 30 { 6 } else { 3 }).min(100);
        self.clock.days += 1;
        self.hour = 6;
        let day = d + 1;
        if day % 30 == 0 && day <= 150 {
            self.clock
                .settle_support(&mut self.wallet, (day / 30) as u8)
        }
        for (name, fee) in [
            ("Sinh hoạt", 150000),
            ("Điện", 800000),
            ("Nước", 400000),
            ("Internet", 300000),
        ]
        .into_iter()
        .take(if day % 30 == 0 { 4 } else { 1 })
        {
            let paid = self.wallet.cash.min(fee);
            self.unpaid += fee - paid;
            self.wallet.record(day, name, -paid)
        }
        let before = self.goods.len();
        self.goods.retain(|h| h.expires >= day);
        if before > self.goods.len() {
            self.note("Nông sản quá hạn đã hỏng")
        }
        if let Some(l) = &self.loan {
            match l.status(day) {
                Status::Foreclose => {
                    self.lost = true;
                    for p in &mut self.parcels {
                        p.owned = false
                    }
                    self.note("Ngân hàng đã thu hồi nhà và toàn bộ vườn")
                }
                Status::Overdue => self.note("Khoản vay quá hạn"),
                _ => {}
            }
        }
    }
    pub fn apply(&mut self, cmd: &str) -> Result {
        if self.lost {
            return Err("Ván đã kết thúc");
        }
        let mut parts = cmd.split('/');
        let action = parts.next().unwrap_or("");
        if self.blocked() && !matches!(action, "pay" | "risk" | "sell") {
            return Err("Xử lý nguy cơ thu hồi trước");
        }
        if matches!(action, "plan" | "manage" | "manual" | "reserve") {
            return self.set_plan(cmd);
        }
        if action == "pay" {
            let d = self.clock.days;
            let option = parts.next().ok_or("Thiếu hình thức trả")?;
            let l = self.loan.as_mut().ok_or("Không có khoản vay")?;
            let n = match option {
                "0" => l.payment(),
                "1" => l.payoff(),
                "2" => l.payment().min(self.wallet.cash),
                "amount" => parts
                    .next()
                    .and_then(|s| s.parse::<i64>().ok())
                    .filter(|&v| v > 0 && v <= l.payment())
                    .ok_or("Chỉ trả trong phạm vi kỳ hiện tại")?,
                _ => return Err("Sai hình thức trả"),
            };
            if parts.next().is_some() || n > self.wallet.cash {
                return Err("Kiểm tra số tiền và số dư trong ví");
            }
            let (principal, interest) = l.pay(n)?;
            if interest > 0 {
                self.wallet.spend(d, "Lãi vay", interest)?;
            }
            if principal > 0 {
                self.wallet.spend(d, "Trả gốc", principal)?;
            }
            if l.remaining == 0 {
                self.loan = None;
                self.note("Đã giải chấp nhà và toàn bộ vườn")
            }
            return Ok(());
        }
        let args = parts
            .map(|a| a.parse::<u16>().map(usize::from).map_err(|_| "Sai tham số"))
            .collect::<Result<Vec<_>>>()?;
        let d = self.clock.days;
        match (action, args.as_slice()) {
            ("day" | "hour" | "run4" | "run14", []) => {
                let count = match action {
                    "day" => 20 - self.hour,
                    "run4" => 4,
                    "run14" => 14,
                    _ => 1,
                };
                for _ in 0..count {
                    self.work_hour()?;
                    self.hour += 1;
                    if self.hour == 20 {
                        self.end_day();
                        if self.blocked() || self.lost {
                            break;
                        }
                    }
                }
            }
            ("priority", &[i]) => {
                if i == 0
                    || i >= self.jobs.len()
                    || self.jobs[i].started
                    || self.jobs[i - 1].started
                {
                    return Err("Chỉ đổi thứ tự việc chưa bắt đầu");
                }
                self.jobs.swap(i - 1, i);
            }
            ("zone" | "resize", &[id, x, y, w, h]) => {
                let edit = (action == "resize").then_some(id);
                let lot = if let Some(i) = edit {
                    self.zones
                        .get(i)
                        .filter(|z| z.crop.is_none())
                        .ok_or("Chỉ sửa khu trống")?
                        .lot
                } else {
                    id
                };
                let p = self.parcels.get(lot).ok_or("Sai lô")?;
                let r = Rect {
                    x: x as _,
                    y: y as _,
                    w: w as _,
                    h: h as _,
                };
                let bounds = Rect {
                    x: 0,
                    y: 0,
                    w: p.width,
                    h: p.height,
                };
                if !p.owned
                    || !bounds.contains(r)
                    || self
                        .zones
                        .iter()
                        .enumerate()
                        .any(|(i, z)| Some(i) != edit && z.lot == lot && r.overlaps(z.rect))
                {
                    return Err("Khu vượt ranh hoặc chồng lấn");
                }
                if let Some(i) = edit {
                    self.zones[i].rect = r;
                } else {
                    self.zones.push(Zone::empty(lot, r));
                }
            }
            ("split", &[i, axis, k]) => {
                let z = self
                    .zones
                    .get_mut(i)
                    .filter(|z| z.crop.is_none())
                    .ok_or("Chỉ tách khu trống")?;
                let (a, b) = z.rect.split(axis == 1, k as _).ok_or("Không tách được")?;
                z.rect = a;
                let lot = z.lot;
                self.zones.push(Zone::empty(lot, b));
            }
            ("remove", &[i]) | ("merge", &[i, _]) => {
                let z = self
                    .zones
                    .get(i)
                    .filter(|z| z.crop.is_none())
                    .ok_or("Chỉ sửa khu trống")?;
                let remove = if action == "merge" {
                    let other = self
                        .zones
                        .get(args[1])
                        .filter(|q| q.crop.is_none() && q.lot == z.lot)
                        .ok_or("Chỉ gộp khu cùng lô")?;
                    self.zones[i].rect = z
                        .rect
                        .merge(other.rect)
                        .ok_or("Hai khu phải tạo thành hình chữ nhật")?;
                    args[1]
                } else {
                    i
                };
                self.zones.remove(remove);
                for j in &mut self.jobs {
                    if j.zone > remove {
                        j.zone -= 1
                    }
                }
            }
            ("sow", &[i, crop, hired, contract]) if crop < CROPS.len() => {
                let z = self
                    .zones
                    .get(i)
                    .filter(|z| z.crop.is_none())
                    .ok_or("Khu đã trồng")?;
                if self.parcels[z.lot].connected.is_none() {
                    return Err("Cần đấu nối nước trước khi trồng");
                }
                let n = z.rect.units();
                let missing = n - self.stock[crop + 2];
                if missing > 0 {
                    self.buy(crop + 2, missing)?
                }
                self.enqueue(i, "sow", hired == 1, crop + 2)?;
                let z = &mut self.zones[i];
                z.crop = Some(crop);
                z.age = -1;
                z.contract = contract == 1;
            }
            ("water" | "feed" | "spray" | "drone" | "harvest", &[i, h]) => {
                let z = self.zones.get(i).ok_or("Sai khu")?;
                let c = z.crop.ok_or("Khu chưa trồng")?;
                if z.age < 0
                    || action == "harvest" && z.age < CROPS[c].days && z.damage < 100
                    || action == "feed" && z.fed
                {
                    return Err("Chưa thể thực hiện việc này");
                }
                self.enqueue(
                    i,
                    action,
                    h == 1,
                    usize::from(matches!(action, "spray" | "drone")),
                )?
            }
            ("cancel", &[i]) if i < self.jobs.len() && !self.jobs[i].started => {
                let j = self.jobs.remove(i);
                let unit = self.supplies(j.item)?;
                let z = &mut self.zones[j.zone];
                z.cost -= j.fee + unit * j.amount;
                if j.kind == "sow" {
                    *z = Zone::empty(z.lot, z.rect)
                }
                self.stock[j.item] += j.amount;
                if j.fee > 0 {
                    self.wallet.record(d, "Hoàn phí công việc", j.fee)
                }
            }
            ("buy", &[i, n]) => self.buy(i, n as i64)?,
            ("gear", &[i]) if i < 4 && !self.gear[i] => {
                self.wallet.spend(d, GEAR[i].0, GEAR[i].1)?;
                self.gear[i] = true
            }
            ("sell", &[i]) if i < self.goods.len() => {
                let mut h = self.goods.remove(i);
                let price = self.price(h.crop, d);
                let income = h.sell(price, d, &mut self.wallet)?;
                self.note(format!(
                    "Bán {} · lãi {} đ",
                    CROPS[h.crop].name,
                    income - h.cost
                ))
            }
            ("land", &[i]) => land::buy(&mut self.parcels, i, &mut self.wallet, d)?,
            ("route", &[i, s]) => {
                self.parcels
                    .get_mut(i)
                    .ok_or("Sai lô")?
                    .connect(s, &mut self.wallet, d)?
            }
            ("gig", []) => {
                if self.last_gig.is_some_and(|last| d - last < 7)
                    || self.hour > 16
                    || self.health < 30
                    || self.energy < 32
                {
                    return Err("Cần 4 giờ, 32 sức và cách lần sửa trước ít nhất 7 ngày");
                }
                self.last_gig = Some(d);
                self.energy -= 32;
                self.wallet.record(d, "Sửa Wi-Fi trong xóm", 450000);
                self.note("Cắm lại dây mạng. Khách gọi đó là chuyển đổi số.");
                self.hour += 4;
                if self.hour == 20 {
                    self.end_day()
                }
            }
            ("rest", []) => {
                self.health = (self.health + 15).min(100);
                self.end_day()
            }
            ("clinic", []) if self.health < 100 => {
                self.wallet.spend(d, "Khám bệnh", 500000)?;
                self.health = 100
            }
            ("bills", []) if self.unpaid > 0 => {
                let paid = self.unpaid.min(self.wallet.cash);
                self.wallet.spend(d, "Bù sinh hoạt", paid)?;
                self.unpaid -= paid
            }
            ("borrow", []) if self.loan.is_none() => {
                let loan = Loan::new(
                    Terms {
                        principal: 20000000,
                        periods: 5,
                        interest_bps: 100,
                        interval: 30,
                        grace: 3,
                        warning: 1,
                    },
                    d,
                )?;
                self.wallet.record(d, "Giải ngân thế chấp", loan.remaining);
                self.loan = Some(loan)
            }
            ("risk", []) if self.blocked() => self.loan.as_mut().unwrap().confirmed = true,
            _ => return Err("Thao tác không hợp lệ"),
        }
        Ok(())
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    fn fixture() -> Game {
        let mut g = Game::new();
        g.seed = 51;
        g
    }
    fn play(g: &mut Game, actions: &[&str]) {
        for cmd in actions {
            g.apply(cmd).unwrap_or_else(|e| panic!("{cmd} · {e}"))
        }
    }
    #[test]
    fn redraw_and_prioritize_only_pending_jobs() {
        let mut g = fixture();
        play(
            &mut g,
            &["zone/0/0/0/1/1", "zone/0/2/0/2/2", "resize/0/0/0/2/2"],
        );
        assert_eq!(g.zones[0].rect.units(), 4);
        for bad in [
            "resize/0/0/0/3/2",
            "resize/0/4/2/2/1",
            "resize/0/1/1/0/1",
            "resize/4/0/0/1/1",
        ] {
            assert!(g.apply(bad).is_err());
        }
        play(
            &mut g,
            &["sow/0/0/0/0", "sow/1/0/0/0", "priority/1", "hour"],
        );
        assert_eq!(g.jobs[0].zone, 1);
        assert!(g.apply("priority/1").is_err());
        assert!(g.apply("resize/0/0/0/1/1").is_err());
    }
    #[test]
    fn forecast_reserves_bills_and_only_remaining_installment() {
        let mut g = fixture();
        assert!(g.forecast().is_none());
        g.apply("borrow").unwrap();
        for _ in 0..25 {
            g.apply("day").unwrap();
        }
        play(
            &mut g,
            &["pay/amount/150000", "zone/0/0/0/1/1", "sow/0/0/0/0", "hour"],
        );
        let before = json!(g);
        let f = g.forecast().unwrap();
        assert_eq!(f["due"], 4050000);
        assert_eq!(f["bills"], 3300000);
        assert_eq!(f["support"], 15000000);
        assert_eq!(f["net"], g.wallet.cash + 15000000 - 4050000 - 3300000);
        assert_eq!(json!(g), before);
        g.clock.days = 175;
        assert_eq!(g.forecast().unwrap()["support"], 0);
    }
    #[test]
    fn pay_part_during_warning() {
        let mut g = fixture();
        g.apply("borrow").unwrap();
        for _ in 0..32 {
            g.apply("day").unwrap();
        }
        for bad in [
            "pay/amount/-1",
            "pay/amount/0",
            "pay/amount/4200001",
            "pay/amount/100/2",
        ] {
            assert!(g.apply(bad).is_err());
        }
        let cash = g.wallet.cash;
        g.apply("pay/amount/300001").unwrap();
        assert_eq!(g.wallet.cash, cash - 300001);
        assert_eq!(g.loan.as_ref().unwrap().payment(), 3899999);
        assert!(g.blocked());
        g.apply("pay/amount/3899999").unwrap();
        assert!(!g.blocked());
        assert!(g.wallet.reconciles());
    }
    #[test]
    fn replay_days_equals_hours_after_reload() {
        let mut a = fixture();
        play(&mut a, &["zone/0/0/0/5/4", "sow/0/1/0/1", "hour"]);
        let mut b: Game = serde_json::from_value(json!(a)).unwrap();
        for _ in 0..180 {
            a.apply("day").unwrap();
            for _ in b.hour..20 {
                b.apply("hour").unwrap()
            }
        }
        assert_eq!(json!(a), json!(b));
        assert!(a.wallet.reconciles());
    }
    #[test]
    fn monthly_support_and_zero_balance() {
        let mut g = fixture();
        for d in 1..=180 {
            g.apply("day").unwrap();
            match d {
                30 => assert_eq!(g.wallet.cash, 109000000),
                150 => assert_eq!(g.wallet.cash, 145000000),
                180 => assert_eq!(g.wallet.cash, 139000000),
                _ => (),
            }
        }
        g.wallet.spend(180, "Thử", g.wallet.cash).unwrap();
        g.health = 10;
        play(&mut g, &["rest", "rest", "gig"]);
        assert!(!g.lost);
        assert_eq!(g.unpaid, 300000);
        assert_eq!(g.wallet.cash, 450000);
        assert!(g.apply("gig").is_err());
        g.apply("bills").unwrap();
        assert_eq!(g.unpaid, 0);
    }
    #[test]
    fn all_crops_to_market_and_loss() {
        for (i, c) in CROPS.iter().enumerate() {
            for loss in [false, true] {
                let mut g = fixture();
                play(
                    &mut g,
                    &[
                        "zone/0/0/0/2/2",
                        &format!("sow/0/{i}/0/0"),
                        "day",
                        "buy/0/4",
                        "feed/0/0",
                        "day",
                    ],
                );
                assert!(g.zones[0].fed);
                // Isolate harvest mechanics from randomized growing conditions.
                g.zones[0].age = c.days;
                g.zones[0].damage = if loss { 100 } else { 0 };
                play(&mut g, &["harvest/0/1", "hour", "hour"]);
                assert!(g.zones[0].crop.is_none());
                if !loss {
                    assert_eq!(g.goods[0].kg, 200);
                    g.apply("sell/0").unwrap()
                }
                assert!(g.apply("sell/0").is_err());
                assert!(g.wallet.reconciles());
            }
        }
    }
    #[test]
    fn cancel_and_replan() {
        let mut g = fixture();
        play(&mut g, &["zone/0/0/0/5/4", "split/0/0/2", "split/0/1/2"]);
        assert_eq!(
            g.zones
                .iter()
                .map(|z| z.rect.units() * 25)
                .collect::<Vec<_>>(),
            [100, 250, 150]
        );
        play(
            &mut g,
            &["sow/0/0/1/1", "cancel/0", "merge/0/2", "merge/0/1"],
        );
        assert_eq!(g.stock[2], 4);
        assert_eq!(g.wallet.cash, 99600000);
        assert_eq!(g.zones.len(), 1);
    }
    #[test]
    fn equipment_and_water() {
        let mut g = fixture();
        play(
            &mut g,
            &[
                "land/1",
                "route/1/0",
                "land/3",
                "zone/1/0/0/4/2",
                "gear/0",
                "gear/1",
                "sow/0/0/0/0",
            ],
        );
        assert_eq!(g.jobs[0].left, 2);
        play(&mut g, &["day", "gear/2", "gear/3"]);
        assert!(g.apply("drone/0/0").is_err());
        play(&mut g, &["buy/1/8", "water/0/0", "day"]);
        assert!(g.zones[0].water > 0);
        while g.weather(g.clock.days) == "Bão" {
            g.apply("day").unwrap()
        }
        g.zones[0].pests = true;
        play(&mut g, &["drone/0/0", "hour"]);
        assert!(!g.zones[0].pests);
        assert_eq!(g.stock[1], 0);
    }
    #[test]
    fn mortgage_and_all_parcels() {
        let mut g = fixture();
        play(&mut g, &["land/1", "borrow", "land/2"]);
        for _ in 0..32 {
            g.apply("day").unwrap()
        }
        assert!(g.blocked());
        assert!(g.apply("hour").is_err());
        let mut rescued: Game = serde_json::from_value(json!(g)).unwrap();
        play(&mut rescued, &["pay/1", "day"]);
        assert!(rescued.parcels[2].owned);
        assert!(rescued.loan.is_none());
        play(&mut g, &["risk", "day"]);
        assert!(g.lost);
        assert!(g.parcels.iter().all(|p| !p.owned));
        assert!(g.apply("day").is_err());
    }
    #[test]
    fn market_distribution() {
        for i in 0..CROPS.len() {
            let g = fixture();
            let prices: Vec<_> = (0..1000).map(|d| g.price(i, d)).collect();
            let contract = CROPS[i].price;
            assert!(prices.iter().any(|&p| p < contract));
            assert!(prices.iter().sum::<i64>() / 1000 > contract);
        }
    }
}
