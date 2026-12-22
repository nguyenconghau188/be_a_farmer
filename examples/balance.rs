//! Replay identical weather for selected strategies using production commands.
use serde_json::json;
use vuon_nha::game::Game;
fn scenario(seed: u64, mode: &str) -> Game {
    let mut save = json!(Game::new());
    save["seed"] = json!(seed);
    let mut g: Game = serde_json::from_value(save).unwrap();
    if std::env::args().any(|arg| arg == "--before") {
        g.hire_rate = 150_000;
    }
    let hired = usize::from(mode == "hired");
    let contract = usize::from(mode != "market");
    let lot = match mode {
        "river" => 1,
        "inland" => 2,
        _ => 0,
    };
    if lot != 0 {
        g.apply(&format!("land/{lot}")).unwrap();
        g.apply(&format!("route/{lot}/0")).unwrap()
    }
    if mode != "idle" {
        g.apply(&format!("zone/{lot}/0/0/2/2")).unwrap();
        for _ in 0..10 {
            g.apply(&format!("sow/0/0/{hired}/{contract}")).unwrap();
            g.apply("day").unwrap();
            g.apply("buy/0/4").unwrap();
            g.apply(&format!("feed/0/{hired}")).unwrap();
            g.apply("day").unwrap();
            while g.zones[0].age < 12 && g.zones[0].damage < 100 {
                assert!(g.clock.days < 180);
                if g.zones[0].pests {
                    g.apply("buy/1/4").unwrap();
                    g.apply(&format!("spray/0/{hired}")).unwrap();
                } else if g.zones[0].water <= 1 {
                    g.apply(&format!("water/0/{hired}")).unwrap()
                }
                g.apply("day").unwrap();
            }
            g.apply(&format!("harvest/0/{hired}")).unwrap();
            g.apply("day").unwrap();
            if !g.goods.is_empty() {
                g.apply("sell/0").unwrap()
            }
        }
    }
    while g.clock.days < 180 {
        g.apply("day").unwrap()
    }
    assert!(g.wallet.reconciles());
    g
}
fn main() {
    println!("strategy,samples,min_cash,mean_cash,max_cash,below_idle");
    for mode in ["idle", "contract", "market", "hired", "river", "inland"] {
        let v: Vec<_> = (1..=100)
            .map(|seed| scenario(seed, mode).wallet.cash)
            .collect();
        println!(
            "{mode},100,{},{},{},{}",
            v.iter().min().unwrap(),
            v.iter().sum::<i64>() / 100,
            v.iter().max().unwrap(),
            v.iter().filter(|&&x| x < 139000000).count()
        );
    }
}
