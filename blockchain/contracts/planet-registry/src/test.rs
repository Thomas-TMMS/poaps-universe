use super::*;
use soroban_sdk::{testutils::Address as _, vec};
fn setup() -> (
    Env,
    RegistryClient<'static>,
    Address,
    Address,
    token::Client<'static>,
) {
    let e = Env::default();
    e.mock_all_auths();
    let b = Address::generate(&e);
    let t = Address::generate(&e);
    let asset = e
        .register_stellar_asset_contract_v2(Address::generate(&e))
        .address();
    token::StellarAssetClient::new(&e, &asset).mint(&b, &(500 * XLM));
    let id = e.register(Registry, (t.clone(), asset.clone()));
    (
        e.clone(),
        RegistryClient::new(&e, &id),
        b,
        t,
        token::Client::new(&e, &asset),
    )
}
#[test]
fn catalog() {
    let (_, c, _, _, _) = setup();
    for (i, p) in [
        50, 10, 25, 100, 10, 25, 10, 50, 25, 10, 100, 10, 25, 10, 50, 25, 10, 25, 10,
    ]
    .iter()
    .enumerate()
    {
        let id = i as u32 + 2;
        let o = c.get_offer(&id);
        assert_eq!(o.id, id);
        assert_eq!(o.price, *p * XLM);
        assert_eq!(c.get_price(&o.tier), o.price);
    }
    assert!(c.try_get_offer(&1).is_err());
    assert!(c.try_get_price(&5).is_err());
}
#[test]
fn payment_and_ownership() {
    let (e, c, b, t, a) = setup();
    let n = String::from_str(&e, "Nova One");
    let p = c.purchase_planet(&b, &3, &n, &(10 * XLM));
    assert_eq!(a.balance(&b), 490 * XLM);
    assert_eq!(a.balance(&t), 10 * XLM);
    assert_eq!(c.get_owner(&3), Some(b));
    assert_eq!(c.get_planet(&3), Some(p));
    assert_eq!(c.find_name(&String::from_str(&e, "NOVA ONE")), Some(3));
}
#[test]
fn stale_and_future_offers() {
    let (e, c, b, _, a) = setup();
    let n = String::from_str(&e, "Nova");
    let m = String::from_str(&e, "Moon");
    let price = 50 * XLM;
    assert_eq!(
        c.try_purchase_planet(&b, &21, &n, &price),
        Err(Ok(Error::Unavailable))
    );
    c.purchase_planet(&b, &2, &n, &price);
    assert_eq!(
        c.try_purchase_planet(&Address::generate(&e), &2, &m, &price),
        Err(Ok(Error::Unavailable))
    );
    assert_eq!(c.get_offer(&2).id, 21);
    c.purchase_planet(&b, &21, &m, &price);
    assert_eq!(c.get_planets(&0, &20), vec![&e, 2, 21]);
    assert_eq!(c.get_owned_planets(&b, &1, &1), vec![&e, 21]);
    assert!(c.try_get_planets(&0, &21).is_err());
    assert_eq!(a.balance(&b), 400 * XLM);
}
#[test]
fn names() {
    let (e, c, b, _, _) = setup();
    for n in [
        "GeNeSiS",
        "POAPS",
        "Stellar",
        "xy",
        "-aaa",
        "aa  b",
        "aaa_",
        "a/b",
        "1234567890123456789012345",
    ] {
        assert!(!c.is_name_available(&String::from_str(&e, n)));
    }
    c.purchase_planet(&b, &3, &String::from_str(&e, "Nova"), &(10 * XLM));
    assert_eq!(
        c.try_purchase_planet(&b, &4, &String::from_str(&e, "NOVA"), &(25 * XLM)),
        Err(Ok(Error::NameTaken))
    );
}
#[test]
fn payment_failure_rolls_back() {
    let (e, c, _, t, a) = setup();
    let n = String::from_str(&e, "Nova");
    let empty = Address::generate(&e);
    assert!(c.try_purchase_planet(&empty, &3, &n, &(10 * XLM)).is_err());
    assert_eq!(a.balance(&t), 0);
    assert_eq!(c.get_planet_count(), 0);
    assert_eq!(c.get_offer(&3).id, 3);
    assert!(c.get_owner(&3).is_none());
    assert!(c.get_owned_planets(&empty, &0, &20).is_empty());
    assert!(c.is_name_available(&n));
}
#[test]
fn guardrails() {
    let (e, c, b, t, _) = setup();
    let n = String::from_str(&e, "Nova");
    assert_eq!(
        c.try_purchase_planet(&b, &1, &n, &0),
        Err(Ok(Error::Reserved))
    );
    assert_eq!(
        c.try_purchase_planet(&b, &3, &n, &1),
        Err(Ok(Error::WrongPrice))
    );
    assert_eq!(
        c.try_purchase_planet(&t, &3, &n, &(10 * XLM)),
        Err(Ok(Error::TreasuryBuyer))
    );
}
#[test]
fn missing_authorization() {
    let (e, c, b, _, _) = setup();
    e.mock_auths(&[]);
    assert!(c
        .try_purchase_planet(&b, &3, &String::from_str(&e, "Nova"), &(10 * XLM))
        .is_err());
    assert_eq!(c.get_planet_count(), 0);
}
