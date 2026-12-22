//! Automatic work is scheduled on the simulation clock, never from a browser timer directly.
use super::*;

struct Task {
    kind: &'static str,
    item: usize,
    missing: i64,
    hired: bool,
    cost: i64,
}

impl Game {
    pub(super) fn set_plan(&mut self, cmd: &str) -> Result {
        let parts: Vec<_> = cmd.split('/').collect();
        let index = |s: &str| s.parse::<usize>().map_err(|_| "Sai tham số");
        let reserve = |s: &str| {
            s.parse::<i64>()
                .ok()
                .filter(|n| (0..=9_007_199_254_740_991).contains(n))
                .ok_or("Mức dự phòng không hợp lệ")
        };
        let labor = |s: &str| match s {
            "0" => Ok(false),
            "1" => Ok(true),
            _ => Err("Sai lao động"),
        };
        match parts.as_slice() {
            ["plan", i, c, h, s, r] => {
                let floor = reserve(r)?;
                let hired = labor(h)?;
                let id = index(i)?;
                if !matches!(*s, "0" | "1") {
                    return Err("Sai đầu ra");
                }
                let z = self.zones.get(id).ok_or("Sai khu")?;
                let k = index(c)?;
                let crop = CROPS.get(k).ok_or("Sai giống")?;
                let n = z.rect.units();
                let total =
                    (n - self.stock[k + 2]).max(0) * crop.seed + self.work_fee(n, "sow", hired);
                if total > 0 && self.wallet.cash - total < floor {
                    return Err("Gieo vụ này sẽ dùng tới tiền dự phòng");
                }
                self.apply(&format!("sow/{id}/{k}/{h}/{s}"))?;
                self.zones[id].auto_hire = Some(hired);
                self.reserve = Some(floor);
            }
            ["manage", i, h, r] => {
                let floor = reserve(r)?;
                let hired = labor(h)?;
                let z = self
                    .zones
                    .get_mut(index(i)?)
                    .filter(|z| z.crop.is_some())
                    .ok_or("Khu chưa trồng")?;
                z.auto_hire = Some(hired);
                self.reserve = Some(floor);
            }
            ["manual", i] => self.zones.get_mut(index(i)?).ok_or("Sai khu")?.auto_hire = None,
            ["reserve", r] => self.reserve = Some(reserve(r)?),
            _ => return Err("Sai kế hoạch"),
        }
        Ok(())
    }

    pub(super) fn work_fee(&self, n: i64, kind: &str, hired: bool) -> i64 {
        n * (if hired { self.hire_rate } else { 0 }
            + match kind {
                "water" => 25000,
                "drone" => 10000,
                "sow" if self.gear[1] => 15000,
                _ => 0,
            })
    }

    fn task(&self, z: &Zone) -> Option<Task> {
        let hired = z.auto_hire?;
        let c = &CROPS[z.crop?];
        if z.age < 0 {
            return None;
        }
        let n = z.rect.units();
        let (kind, item, required) = if z.age >= c.days || z.damage >= 100 {
            ("harvest", 0, 0)
        } else if z.pests {
            (
                if self.gear[3] && self.weather(self.clock.days) != "Bão" {
                    "drone"
                } else {
                    "spray"
                },
                1,
                n,
            )
        } else if z.water <= 2
            && self.water_available(z.lot) > 0
            && self.weather(self.clock.days) != "Mưa"
        {
            let got = self.water_available(z.lot);
            let demand = n * match c.water.as_str() {
                "Cao" => 3,
                "Vừa" => 2,
                _ => 1,
            };
            if got * (if self.gear[2] { 14 } else { 9 }) / demand > z.water {
                ("water", 0, 0)
            } else if !z.fed {
                ("feed", 0, n)
            } else {
                return None;
            }
        } else if !z.fed {
            ("feed", 0, n)
        } else {
            return None;
        };
        let missing = (required - self.stock[item]).max(0);
        let cost = missing * self.supplies(item).ok()? + self.work_fee(n, kind, hired);
        Some(Task {
            kind,
            item,
            missing,
            hired,
            cost,
        })
    }

    fn allowed(&self, t: &Task) -> bool {
        t.cost == 0
            || self
                .reserve
                .is_some_and(|floor| self.wallet.cash - t.cost >= floor)
    }

    pub(super) fn waiting_for_funds(&self) -> Vec<usize> {
        self.zones
            .iter()
            .enumerate()
            .filter_map(|(i, z)| {
                let t = self.task(z)?;
                (!self.jobs.iter().any(|j| j.zone == i) && !self.allowed(&t)).then_some(i)
            })
            .collect()
    }

    pub(super) fn schedule(&mut self) -> Result {
        // User-queued work goes first. Do not reserve stock for an unaffordable task.
        let next = self
            .zones
            .iter()
            .enumerate()
            .filter_map(|(i, z)| {
                let t = self.task(z)?;
                if !self.allowed(&t) || !t.hired && (self.energy < 8 || self.health < 30) {
                    return None;
                }
                Some((i, t))
            })
            .min_by_key(|(_, t)| match t.kind {
                "harvest" => 0,
                "spray" | "drone" => 1,
                "water" => 2,
                _ => 3,
            });
        let Some((i, t)) = next else { return Ok(()) };
        if t.missing > 0 {
            self.buy(t.item, t.missing)?;
        }
        self.enqueue(i, t.kind, t.hired, t.item)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    fn garden() -> Game {
        let mut g = Game::new();
        g.seed = 51;
        g.apply("zone/0/0/0/2/2").unwrap();
        g
    }
    #[test]
    fn planned_cycle_ends_in_storage_at_all_speeds() {
        let mut a = garden();
        a.apply("plan/0/0/1/0/10000000").unwrap();
        let mut b: Game = serde_json::from_value(json!(a)).unwrap();
        for _ in 0..13 {
            a.apply("run14").unwrap();
            for _ in 0..3 {
                b.apply("run4").unwrap();
            }
            for _ in 0..2 {
                b.apply("hour").unwrap();
            }
        }
        assert_eq!(json!(a), json!(b));
        assert_eq!(a.goods.len(), 1);
        assert!(a.zones[0].crop.is_none());
        assert_eq!(a.zones[0].auto_hire, None);
        assert!(a.wallet.reconciles());
        assert_eq!(a.energy, 100);
        assert!(a.wallet.entries.iter().any(|e| e.reason.contains("Phân")));
        a.apply("day").unwrap();
        assert!(a.jobs.is_empty());
        assert_eq!(a.goods.len(), 1);
    }
    #[test]
    fn reserve_checks_whole_order_and_never_changes_labor() {
        let mut g = garden();
        let before = json!(g);
        assert!(g.apply("plan/0/0/1/0/99999999").is_err());
        assert_eq!(before, json!(g));
        g.apply("plan/0/0/1/0/99000000").unwrap();
        for _ in 0..3 {
            g.apply("hour").unwrap();
        }
        assert_eq!(g.wallet.cash, 99450000);
        assert_eq!(g.stock[0], 0);
        assert_eq!(g.waiting_for_funds(), vec![0]);
        g.apply("reserve/98800000").unwrap();
        g.apply("hour").unwrap();
        assert_eq!(g.wallet.cash, 98800000);
        assert!(g.zones[0].fed);
        assert_eq!(g.energy, 100);
        assert!(g.apply("reserve/-1").is_err());
        g.apply("manual/0").unwrap();
        g.zones[0].pests = true;
        g.apply("hour").unwrap();
        assert!(g.jobs.is_empty());
    }
    #[test]
    fn old_saves_opt_in_and_reuse_stock() {
        let mut g = garden();
        g.apply("sow/0/0/0/0").unwrap();
        g.apply("day").unwrap();
        let mut old = json!(g);
        old.as_object_mut().unwrap().remove("reserve");
        old["zones"][0].as_object_mut().unwrap().remove("auto_hire");
        let mut g: Game = serde_json::from_value(old).unwrap();
        g.apply("hour").unwrap();
        assert!(g.jobs.is_empty());
        g.apply("buy/1/3").unwrap();
        g.apply("manage/0/0/1000000").unwrap();
        g.zones[0].pests = true;
        let cash = g.wallet.cash;
        g.apply("hour").unwrap();
        assert_eq!(g.wallet.cash, cash - 50000);
        assert_eq!(g.jobs[0].kind, "spray");
        assert!(!g.jobs[0].hired);
        let mut g: Game = serde_json::from_value(json!(g)).unwrap();
        g.apply("hour").unwrap();
        g.apply("hour").unwrap();
        assert!(!g.zones[0].pests);
        assert_eq!(g.wallet.cash, cash - 50000);
        g.zones[0].water = 1;
        g.seed = (1..100)
            .find(|&s| {
                g.seed = s;
                g.weather(g.clock.days) == "Nắng"
            })
            .unwrap();
        g.apply("hour").unwrap();
        assert_eq!(g.jobs[0].kind, "water");
    }
    #[test]
    fn batch_stops_on_warning_even_mid_tick() {
        let mut g = garden();
        g.apply("borrow").unwrap();
        for _ in 0..31 {
            g.apply("day").unwrap();
        }
        g.apply("run4").unwrap();
        g.apply("run14").unwrap();
        assert!(g.blocked());
        assert_eq!(g.hour, 6);
        assert!(g.apply("run4").is_err());
    }
}
