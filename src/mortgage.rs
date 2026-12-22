use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize, Clone, Copy)]
pub struct Terms {
    pub principal: i64,
    pub periods: i64,
    pub interest_bps: i64,
    pub interval: i64,
    pub grace: i64,
    pub warning: i64,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct Loan {
    pub terms: Terms,
    pub remaining: i64,
    pub interest: i64,
    pub due: i64,
    pub installment: i64,
    pub confirmed: bool,
}

#[derive(Debug, PartialEq)]
pub enum Status {
    Current,
    Overdue,
    Blocked,
    Foreclose,
    Cleared,
}

impl Loan {
    pub fn new(terms: Terms, day: i64) -> Result<Self, &'static str> {
        if terms.principal <= 0
            || terms.periods <= 0
            || terms.principal % terms.periods != 0
            || terms.interest_bps < 0
            || terms.principal.checked_mul(terms.interest_bps).is_none()
            || terms.interval <= terms.grace
            || terms.warning <= 0
            || terms.warning > terms.grace
        {
            return Err("Điều khoản không hợp lệ");
        }
        Ok(Self {
            terms,
            remaining: terms.principal,
            interest: terms.principal * terms.interest_bps / 10000,
            due: day + terms.interval,
            installment: terms.principal / terms.periods,
            confirmed: false,
        })
    }
    pub fn status(&self, day: i64) -> Status {
        if self.remaining == 0 {
            return Status::Cleared;
        }
        let end = self.due + self.terms.grace;
        if day >= end - self.terms.warning && !self.confirmed {
            Status::Blocked
        } else if day >= end {
            Status::Foreclose
        } else if day >= self.due {
            Status::Overdue
        } else {
            Status::Current
        }
    }
    pub fn payoff(&self) -> i64 {
        self.remaining + self.interest
    }
    pub fn payment(&self) -> i64 {
        self.installment + self.interest
    }
    /// Payment breakdown for posting to the wallet, interest first.
    pub fn pay(&mut self, amount: i64) -> Result<(i64, i64), &'static str> {
        if amount <= 0 || amount > self.payment() && amount != self.payoff() {
            return Err("Số tiền trả không hợp lệ");
        }
        let interest = amount.min(self.interest);
        let principal = amount - interest;
        self.interest -= interest;
        self.remaining -= principal;
        self.installment -= principal;
        if self.remaining == 0 {
            self.installment = 0
        } else if self.installment == 0 {
            self.installment = self.terms.principal / self.terms.periods;
            self.interest = self.remaining * self.terms.interest_bps / 10000;
            self.due += self.terms.interval;
            self.confirmed = false;
        }
        Ok((principal, interest))
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    fn fixture() -> Loan {
        Loan::new(
            Terms {
                principal: 20_000_000,
                periods: 5,
                interest_bps: 100,
                interval: 30,
                grace: 3,
                warning: 1,
            },
            0,
        )
        .unwrap()
    }
    #[test]
    fn rescue() {
        let mut l = fixture();
        assert_eq!(l.payment(), 4_200_000);
        assert_eq!(l.status(32), Status::Blocked);
        assert_eq!(l.pay(300_000).unwrap(), (100_000, 200_000));
        assert_eq!(l.status(32), Status::Blocked);
        l.pay(l.payment()).unwrap();
        assert_eq!(l.payment(), 4_160_000);
        assert_eq!(l.status(33), Status::Current);
        l.pay(l.payoff()).unwrap();
        assert_eq!(l.status(65), Status::Cleared);
    }
    #[test]
    fn loss_requires_confirmation() {
        let mut l = fixture();
        assert_eq!(l.status(33), Status::Blocked);
        l.confirmed = true;
        assert_eq!(l.status(32), Status::Overdue);
        assert_eq!(l.status(33), Status::Foreclose);
    }
}
