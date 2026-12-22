use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Debug, PartialEq)]
pub struct Entry {
    pub day: i64,
    pub reason: String,
    pub amount: i64,
    pub balance: i64,
}
#[derive(Default, Serialize, Deserialize)]
pub struct Wallet {
    pub cash: i64,
    pub entries: Vec<Entry>,
}
impl Wallet {
    pub fn record(&mut self, day: i64, reason: impl Into<String>, amount: i64) {
        self.cash += amount;
        self.entries.push(Entry {
            day,
            reason: reason.into(),
            amount,
            balance: self.cash,
        })
    }
    pub fn initial() -> Self {
        let mut w = Self::default();
        w.record(0, "Vốn đầu", 100_000_000);
        w
    }
    pub fn spend(
        &mut self,
        day: i64,
        reason: impl Into<String>,
        amount: i64,
    ) -> Result<(), &'static str> {
        if amount < 0 || self.cash < amount {
            return Err("Không đủ tiền trong ví");
        }
        self.record(day, reason, -amount);
        Ok(())
    }
}
#[test]
fn rejected_payment_does_not_change_balance() {
    let mut w = Wallet::initial();
    assert!(w.spend(0, "Đất", 100_000_001).is_err());
    assert!(w.spend(0, "Đất", -1).is_err());
    assert_eq!(w.cash, 100_000_000);
    assert_eq!(w.entries.len(), 1);
}

impl Wallet {
    /// A corrupted save must never be silently replaced with a new wallet.
    pub fn reconciles(&self) -> bool {
        let mut balance = 0i64;
        let mut day = 0;
        for entry in &self.entries {
            let Some(next) = balance.checked_add(entry.amount) else {
                return false;
            };
            if next != entry.balance || entry.day < day || next < 0 {
                return false;
            }
            balance = next;
            day = entry.day;
        }
        self.entries
            .first()
            .is_some_and(|first| first.day == 0 && first.amount == 100_000_000)
            && self.cash == balance
    }
}
#[test]
fn detect_corrupted_save() {
    let mut w = Wallet::initial();
    w.spend(1, "Giống", 400_000).unwrap();
    let saved = serde_json::to_string(&w).unwrap();
    let mut restored: Wallet = serde_json::from_str(&saved).unwrap();
    assert!(restored.reconciles());
    restored.entries[1].balance += 1;
    assert!(!restored.reconciles());
}
