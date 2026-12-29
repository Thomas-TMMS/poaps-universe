extern crate std;
use super::*;
use soroban_sdk::testutils::Address as _;

#[contract]
struct Fixture;
#[contractimpl]
impl Fixture {
    pub fn __constructor(env: Env, owner: Address) {
        env.storage().instance().set(&0u32, &owner);
    }
    pub fn get_owner(env: Env, id: u32) -> Option<Address> {
        if id == 2 { env.storage().instance().get(&0u32) } else { None }
    }
}

#[test]
fn profiles_require_registered_owner_and_signature() {
    let e = Env::default();
    let owner = Address::generate(&e);
    let other = Address::generate(&e);
    let registry = e.register(Fixture, (owner.clone(),));
    let addr = e.register(Profiles, (registry.clone(),));
    let c = ProfilesClient::new(&e, &addr);
    let empty = String::from_str(&e, "");
    let mut p = Profile {
        description: String::from_str(&e, "Full Orbit"),
        welcome: empty.clone(), logo: empty.clone(), website: empty.clone(),
        telegram: empty.clone(), twitter: empty.clone(), discord: empty,
    };
    assert_eq!(c.registry(), registry);
    assert!(c.try_set_profile(&2, &owner, &p).is_err());
    e.mock_all_auths();
    assert!(c.try_set_profile(&2, &other, &p).is_err());
    assert!(c.try_set_profile(&3, &owner, &p).is_err());
    assert_eq!(c.get_profile(&2), None);
    c.set_profile(&2, &owner, &p);
    assert_eq!(c.get_profile(&2), Some(p.clone()));
    assert_eq!(c.get_profile(&3), None);
    p.welcome = String::from_str(&e, "Welcome!");
    c.set_profile(&2, &owner, &p);
    assert_eq!(c.get_profile(&2), Some(p.clone()));
    p.welcome = String::from_str(&e, &std::string::String::from("a").repeat(181));
    assert!(c.try_set_profile(&2, &owner, &p).is_err());
}
