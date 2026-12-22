//! Historical P00 comparison report.
const PRICES: [i64; 5] = [11000, 16000, 5000, 5500, 0]; // last two are effective prices after yield loss
fn cost(area: i64, hired: bool) -> i64 {
    area * if hired { 18000 } else { 12000 }
}
fn living(days: i64) -> i64 {
    days * 150000 + days / 30 * 1500000
}
fn support(days: i64) -> i64 {
    (days / 30).min(5) * 15000000
}
#[derive(Default)]
struct Plot {
    x: i64,
    y: i64,
    w: i64,
    h: i64,
    start: i64,
    hired: bool,
    scenario: usize,
}
impl Plot {
    fn area(&self) -> i64 {
        self.w * self.h * 25
    }
    fn revenue(&self) -> i64 {
        self.area() * 2 * PRICES[self.scenario]
    }
    fn overlaps(&self, p: &Self) -> bool {
        self.x < p.x + p.w && p.x < self.x + self.w && self.y < p.y + p.h && p.y < self.y + self.h
    }
}
#[derive(Default)]
struct Game {
    revision: u64,
    days: i64,
    plots: Vec<Plot>,
    blocked: bool,
}
impl Game {
    fn expenses(&self) -> i64 {
        self.plots.iter().map(|p| cost(p.area(), p.hired)).sum()
    }
    fn sales(&self) -> i64 {
        self.plots
            .iter()
            .filter(|p| p.start + 12 <= self.days)
            .map(Plot::revenue)
            .sum()
    }
    fn cash(&self) -> i64 {
        100000000 + support(self.days) - living(self.days) - self.expenses() + self.sales()
    }
    fn apply(&mut self, cmd: &str) -> bool {
        let fields = cmd.split('/').collect::<Vec<_>>();
        match fields.as_slice() {
            ["reset"] => {
                self.days = 0;
                self.plots.clear();
                self.blocked = false
            }
            ["resume"] if self.blocked => self.blocked = false,
            _ if self.blocked => return false,
            ["day"] => {
                self.days += 1;
                self.blocked = self.days == 7
            }
            ["plant", args @ ..] if args.len() == 6 => {
                let Ok(v) = args
                    .iter()
                    .map(|s| s.parse::<u8>())
                    .collect::<Result<Vec<_>, _>>()
                else {
                    return false;
                };
                let p = Plot {
                    x: v[0].into(),
                    y: v[1].into(),
                    w: v[2].into(),
                    h: v[3].into(),
                    hired: v[4] == 1,
                    scenario: v[5].into(),
                    start: self.days,
                };
                if p.area() == 0
                    || p.x + p.w > 5
                    || p.y + p.h > 4
                    || v[4] > 1
                    || p.scenario >= PRICES.len()
                    || self.cash() < cost(p.area(), p.hired)
                    || self.plots.iter().any(|a| a.overlaps(&p))
                {
                    return false;
                }
                self.plots.push(p)
            }
            _ => return false,
        }
        self.revision += 1;
        true
    }
}
fn main() {
    println!("days,scenario,hired,cost,revenue,profit,aid,living,cash,idle_days");
    for i in 0..=10 {
        let mut game = Game::default();
        if i > 0 {
            assert!(game.apply(&format!("plant/0/0/2/2/{}/{}", (i - 1) % 2, (i - 1) / 2)))
        }
        for d in 1..=180 {
            if game.blocked {
                game.apply("resume");
            }
            assert!(game.apply("day"));
            if [1, 12, 30, 150, 180].contains(&d) {
                println!(
                    "{d},{},{},{},{},{},{},{},{},{}",
                    if i == 0 {
                        "idle"
                    } else {
                        ["contract", "high", "low", "flood", "loss"][(i - 1) / 2]
                    },
                    i > 0 && i % 2 == 0,
                    game.expenses(),
                    game.sales(),
                    game.sales() - game.expenses(),
                    support(d),
                    living(d),
                    game.cash(),
                    d - if i == 0 { 0 } else { 1 + i64::from(d >= 12) }
                );
            }
        }
    }
}
