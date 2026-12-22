use serde::{Deserialize, Serialize};
/// Coordinates in integral planning units, local to one parcel.
#[derive(Clone, Copy, Debug, Serialize, Deserialize, PartialEq, Eq)]
pub struct Rect {
    pub x: u16,
    pub y: u16,
    pub w: u16,
    pub h: u16,
}
impl Rect {
    pub fn contains(self, r: Self) -> bool {
        r.w != 0
            && r.h != 0
            && self.x <= r.x
            && self.y <= r.y
            && r.right() <= self.right()
            && r.bottom() <= self.bottom()
    }
    pub fn overlaps(self, r: Self) -> bool {
        i64::from(self.x) < r.right()
            && i64::from(self.y) < r.bottom()
            && i64::from(r.x) < self.right()
            && i64::from(r.y) < self.bottom()
    }
    pub fn units(self) -> i64 {
        i64::from(self.w) * i64::from(self.h)
    }
    fn right(self) -> i64 {
        i64::from(self.x) + i64::from(self.w)
    }
    fn bottom(self) -> i64 {
        i64::from(self.y) + i64::from(self.h)
    }
    pub fn merge(self, r: Self) -> Option<Self> {
        if self.overlaps(r) {
            return None;
        }
        let x = self.x.min(r.x);
        let y = self.y.min(r.y);
        let combined = Self {
            x,
            y,
            w: (self.right().max(r.right()) - i64::from(x))
                .try_into()
                .ok()?,
            h: (self.bottom().max(r.bottom()) - i64::from(y))
                .try_into()
                .ok()?,
        };
        (combined.units() == self.units() + r.units()).then_some(combined)
    }
    pub fn split(self, vertical: bool, offset: u16) -> Option<(Self, Self)> {
        let (mut a, mut b) = (self, self);
        if offset == 0 {
            return None;
        }
        if vertical && offset < self.w {
            a.w = offset;
            b.x = b.x.checked_add(offset)?;
            b.w -= offset
        } else if !vertical && offset < self.h {
            a.h = offset;
            b.y = b.y.checked_add(offset)?;
            b.h -= offset
        } else {
            return None;
        }
        Some((a, b))
    }
}
#[test]
fn geometry() {
    let r = Rect {
        x: 0,
        y: 0,
        w: 5,
        h: 4,
    };
    for axis in [false, true] {
        let (a, b) = r.split(axis, 2).unwrap();
        assert_eq!(a.merge(b), Some(r));
        assert!(r.contains(a) && r.contains(b));
        assert!(!a.overlaps(b));
    }
    assert!(!r.contains(Rect { x: u16::MAX, ..r }));
    assert!(!r.contains(Rect { w: 0, ..r }));
    assert!(r.merge(r).is_none());
}
