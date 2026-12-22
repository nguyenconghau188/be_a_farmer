use crate::ledger::Wallet;
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Debug, PartialEq, Eq)]
pub struct Calendar {
    pub days_per_month: u16,
    pub days: i64,
    pub paid_periods: u8,
}
impl Calendar {
    pub fn new(days_per_month: u16) -> Result<Self, &'static str> {
        if days_per_month == 0 {
            return Err("Tháng phải có ít nhất một ngày");
        }
        Ok(Self {
            days_per_month,
            days: 0,
            paid_periods: 0,
        })
    }
    pub fn settle_support(&mut self, wallet: &mut Wallet, period: u8) {
        if period <= 5 && period == self.paid_periods + 1 {
            wallet.record(self.days, format!("Trợ cấp kỳ {period}/5"), 15_000_000);
            self.paid_periods = period;
        }
    }
}
#[test]
fn five_independent_periods() {
    let mut clock = Calendar::new(30).unwrap();
    let mut wallet = Wallet::initial();
    for period in 1..=6 {
        clock.days += 30;
        clock.settle_support(&mut wallet, period);
        let bytes = serde_json::to_vec(&clock).unwrap();
        clock = serde_json::from_slice(&bytes).unwrap();
        clock.settle_support(&mut wallet, period);
        assert_eq!(
            wallet.cash,
            100_000_000 + i64::from(period.min(5)) * 15_000_000
        );
    }
    assert!(wallet.reconciles());
    assert_eq!(wallet.entries.len(), 6);
}
