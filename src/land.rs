//! Parcel ownership and irrigation. Risk is a property of terrain, not the pipe.
use crate::ledger::Wallet;
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Clone)]
pub struct Parcel {
    pub name: String,
    pub width: u16,
    pub height: u16,
    pub neighbors: Vec<usize>,
    pub risk: u8,
    pub price: i64,
    pub routes: [Option<Route>; 2],
    pub owned: bool,
    pub connected: Option<usize>,
}

#[derive(Clone, Copy, Serialize, Deserialize)]
pub struct Route {
    pub metres: i64,
    pub base: i64,
    pub per_metre: i64,
    pub capacity: i64,
}
impl Route {
    pub fn fee(&self) -> Option<i64> {
        if self.metres < 0 || self.base < 0 || self.per_metre < 0 || self.capacity <= 0 {
            return None;
        }
        self.per_metre
            .checked_mul(self.metres)?
            .checked_add(self.base)
    }
}

pub fn buy(
    parcels: &mut [Parcel],
    index: usize,
    wallet: &mut Wallet,
    day: i64,
) -> Result<(), &'static str> {
    let p = parcels.get(index).ok_or("Lô không tồn tại")?;
    if p.owned
        || !p
            .neighbors
            .iter()
            .any(|i| parcels.get(*i).is_some_and(|q| q.owned))
    {
        return Err("Chỉ mua được lô chưa sở hữu và liền kề");
    }
    wallet.spend(day, format!("Mua lô {}", p.name), p.price)?;
    parcels[index].owned = true;
    Ok(())
}
impl Parcel {
    pub fn connect(
        &mut self,
        source: usize,
        wallet: &mut Wallet,
        day: i64,
    ) -> Result<(), &'static str> {
        if !self.owned || self.connected.is_some() {
            return Err("Lô chưa mua hoặc đã đấu nối");
        }
        let fee = self
            .routes
            .get(source)
            .and_then(|r| r.as_ref())
            .and_then(Route::fee)
            .ok_or("Không có đường nước")?;
        wallet.spend(day, format!("Dẫn nước lô {}", self.name), fee)?;
        self.connected = Some(source);
        Ok(())
    }
}
#[test]
fn adjacent_and_connected_once() {
    let a = Parcel {
        name: "A".into(),
        width: 5,
        height: 4,
        neighbors: vec![1],
        risk: 5,
        price: 0,
        routes: [None, None],
        owned: true,
        connected: None,
    };
    let b = Parcel {
        name: "B".into(),
        width: 4,
        height: 2,
        neighbors: vec![0, 2],
        risk: 20,
        price: 10_000_000,
        routes: [
            Some(Route {
                metres: 30,
                base: 1_000_000,
                per_metre: 20_000,
                capacity: 100,
            }),
            None,
        ],
        owned: false,
        connected: None,
    };
    let d = Parcel {
        name: "D".into(),
        neighbors: vec![1],
        ..b.clone()
    };
    let mut parcels = [a, b, d];
    let mut wallet = Wallet::initial();
    assert!(buy(&mut parcels, 2, &mut wallet, 0).is_err());
    buy(&mut parcels, 1, &mut wallet, 0).unwrap();
    assert!(parcels[1].connect(1, &mut wallet, 0).is_err());
    parcels[1].connect(0, &mut wallet, 0).unwrap();
    assert!(parcels[1].connect(0, &mut wallet, 0).is_err());
    assert_eq!(wallet.cash, 88_400_000);
    buy(&mut parcels, 2, &mut wallet, 0).unwrap();
    assert_eq!(parcels[1].risk, 20);
}
