use crate::ledger::Wallet;
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize)]
pub struct Crop {
    pub id: usize,
    pub name: String,
    pub days: i64,
    pub water: String,
    pub capital: String,
    pub description: String,
    pub price: i64,
    pub seed: i64,
    pub shelf: i64,
}
pub fn catalog(input: &str) -> Result<Vec<Crop>, &'static str> {
    let crops: Vec<Crop> = serde_json::from_str(input).map_err(|_| "Sai cấu trúc danh mục cây")?;
    if crops.is_empty()
        || crops.iter().enumerate().any(|(i, c)| {
            c.id != i + 1
                || c.name.trim().is_empty()
                || c.days <= 0
                || c.price <= 0
                || c.seed <= 0
                || c.shelf <= 0
                || crops[..i].iter().any(|other| other.name == c.name)
        })
    {
        return Err("Kiểm tra mã, tên và số ngày trồng");
    }
    Ok(crops)
}

#[derive(Serialize, Deserialize)]
pub struct Harvest {
    pub crop: usize,
    pub kg: i64,
    pub expires: i64,
    pub cost: i64,
}
#[derive(Serialize, Deserialize)]
pub struct Contract {
    pub price: i64,
    pub limit: i64,
    pub deadline: i64,
}
impl Harvest {
    pub fn deliver(
        &mut self,
        contract: Contract,
        day: i64,
        wallet: &mut Wallet,
    ) -> Result<i64, &'static str> {
        if day > contract.deadline || day > self.expires {
            return Err("Đã quá hạn giao hàng");
        }
        if self.kg <= 0 || contract.limit <= 0 || contract.price <= 0 {
            return Err("Hàng hoặc giá không hợp lệ");
        }
        let quantity = self.kg.min(contract.limit);
        let revenue = quantity
            .checked_mul(contract.price)
            .ok_or("Vượt giới hạn giao dịch")?;
        wallet.record(
            day,
            format!("Bao tiêu cây #{} · {} kg", self.crop, quantity),
            revenue,
        );
        self.kg -= quantity;
        Ok(revenue)
    }
    pub fn sell(&mut self, price: i64, day: i64, wallet: &mut Wallet) -> Result<i64, &'static str> {
        if self.kg <= 0 || price <= 0 || day > self.expires {
            return Err("Không còn hàng hợp lệ");
        }
        let revenue = self
            .kg
            .checked_mul(price)
            .ok_or("Vượt giới hạn giao dịch")?;
        wallet.record(
            day,
            format!("Bán cây #{} · {} kg", self.crop, self.kg),
            revenue,
        );
        self.kg = 0;
        Ok(revenue)
    }
}

#[test]
fn contract_and_market() {
    let crops = catalog(include_str!("../config/crops.preview.json")).unwrap();
    assert_eq!(crops.len(), 20);
    for crop in crops {
        let mut wallet = Wallet::initial();
        let mut h = Harvest {
            crop: crop.id,
            kg: 200,
            expires: crop.days + 3,
            cost: 1_200_000,
        };
        let contract = Contract {
            price: 11000,
            limit: 150,
            deadline: crop.days,
        };
        assert_eq!(h.deliver(contract, crop.days, &mut wallet), Ok(1_650_000));
        assert_eq!(h.kg, 50);
        assert_eq!(h.sell(5000, crop.days, &mut wallet), Ok(250_000));
        assert!(h.sell(5000, crop.days, &mut wallet).is_err());
        assert_eq!(wallet.cash, 101_900_000);
    }
}
