//! Reject stale writes, but let a client repeat an acknowledged command
//! after a lost response without charging the wallet a second time.
use serde::{Deserialize, Serialize};
#[derive(Debug, Serialize, Deserialize)]
pub struct Request {
    pub id: String,
    pub rev: u64,
    pub action: String,
}
#[derive(Debug, PartialEq)]
pub enum Decision {
    Accept,
    Replay,
    Conflict,
}
impl Request {
    pub fn check(&self, current: u64, previous: Option<&str>) -> Decision {
        if self.id.is_empty() || self.id.len() > 80 || self.action.len() > 256 {
            return Decision::Conflict;
        }
        match previous {
            Some(payload) if payload == self.action => Decision::Replay,
            None if self.rev == current => Decision::Accept,
            _ => Decision::Conflict,
        }
    }
}
#[test]
fn retries() {
    let r: Request = serde_json::from_str(r#"{"id":"a","rev":1,"action":"day"}"#).unwrap();
    assert_eq!(r.check(1, None), Decision::Accept);
    assert_eq!(r.check(2, Some("day")), Decision::Replay);
    assert_eq!(r.check(2, Some("buy")), Decision::Conflict);
    assert_eq!(r.check(2, None), Decision::Conflict);
}
