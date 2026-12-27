#![no_std]
use soroban_sdk::{
    contract, contracterror, contractimpl, contracttype, token, Address, Env, String, Vec,
};

const XLM: i128 = 10_000_000;
// Design IDs 2..20 follow the v0.7 galaxy catalog. 1 belongs to Genesis.
const TIERS: [u32; 19] = [3, 1, 2, 4, 1, 2, 1, 3, 2, 1, 4, 1, 2, 1, 3, 2, 1, 2, 1];
const PRICES: [i128; 4] = [10 * XLM, 25 * XLM, 50 * XLM, 100 * XLM];

#[contracterror]
#[derive(Copy, Clone, Debug, Eq, PartialEq)]
#[repr(u32)]
pub enum Error {
    BadDesign = 1,
    Unavailable = 2,
    InvalidName = 3,
    NameTaken = 4,
    Reserved = 5,
    BadTier = 6,
    TreasuryBuyer = 7,
    PageTooLarge = 8,
    Capacity = 9,
    WrongPrice = 10,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Config {
    pub treasury: Address,
    pub native: Address,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Offer {
    pub id: u32,
    pub design: u32,
    pub tier: u32,
    pub price: i128,
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Planet {
    pub offer: Offer,
    pub owner: Address,
    pub name: String,
    pub purchased_at: u64,
}

#[contracttype]
enum Key {
    Config,
    Next(u32),
    Planet(u32),
    Name(String),
    Count,
    Sale(u32),
    Owned(Address),
    Item(Address, u32),
}

#[contract]
pub struct Registry;

fn config(e: &Env) -> Config {
    e.storage().instance().get(&Key::Config).unwrap()
}

fn offer(e: &Env, design: u32) -> Result<Offer, Error> {
    if !(2..=20).contains(&design) {
        return Err(Error::BadDesign);
    }
    let tier = TIERS[(design - 2) as usize];
    let id = e
        .storage()
        .persistent()
        .get(&Key::Next(design))
        .unwrap_or(design);
    Ok(Offer {
        id,
        design,
        tier,
        price: PRICES[(tier - 1) as usize],
    })
}

// ASCII only. Preserve the display spelling and index a lowercase copy.
fn normalize(e: &Env, name: &String) -> Result<String, Error> {
    let len = name.len() as usize;
    if !(3..=24).contains(&len) {
        return Err(Error::InvalidName);
    }
    let mut buf = [0u8; 24];
    let bytes = &mut buf[..len];
    name.copy_into_slice(bytes);
    let mut separator = true;
    for b in bytes.iter_mut() {
        if b.is_ascii_alphanumeric() {
            separator = false;
        } else if !separator && matches!(*b, b' ' | b'-' | b'_') {
            separator = true;
        } else {
            return Err(Error::InvalidName);
        }
        *b = b.to_ascii_lowercase();
    }
    if separator {
        return Err(Error::InvalidName);
    }
    if matches!(
        &*bytes,
        b"genesis" | b"poaps" | b"poaps universe" | b"stellar"
    ) {
        return Err(Error::Reserved);
    }
    Ok(String::from_bytes(e, bytes))
}

fn page(e: &Env, owner: Option<Address>, start: u32, limit: u32) -> Result<Vec<u32>, Error> {
    if limit > 20 {
        return Err(Error::PageTooLarge);
    }
    let mut ids = Vec::new(e);
    for index in start..start.saturating_add(limit) {
        let key = match &owner {
            Some(a) => Key::Item(a.clone(), index),
            None => Key::Sale(index),
        };
        match e.storage().persistent().get::<_, u32>(&key) {
            Some(id) => ids.push_back(id),
            None => break,
        }
    }
    Ok(ids)
}

#[contractimpl]
impl Registry {
    pub fn __constructor(env: Env, treasury: Address, native: Address) {
        env.storage()
            .instance()
            .set(&Key::Config, &Config { treasury, native });
    }
    pub fn get_config(env: Env) -> Config {
        config(&env)
    }
    pub fn get_price(tier: u32) -> Result<i128, Error> {
        if !(1..=4).contains(&tier) {
            return Err(Error::BadTier);
        }
        Ok(PRICES[(tier - 1) as usize])
    }
    pub fn get_offer(env: Env, design: u32) -> Result<Offer, Error> {
        offer(&env, design)
    }
    pub fn get_planet(env: Env, id: u32) -> Option<Planet> {
        env.storage().persistent().get(&Key::Planet(id))
    }
    pub fn get_owner(env: Env, id: u32) -> Option<Address> {
        Self::get_planet(env, id).map(|p| p.owner)
    }
    pub fn get_planet_count(env: Env) -> u32 {
        env.storage().persistent().get(&Key::Count).unwrap_or(0)
    }
    pub fn get_planets(env: Env, start: u32, limit: u32) -> Result<Vec<u32>, Error> {
        page(&env, None, start, limit)
    }
    pub fn get_owned_planets(
        env: Env,
        owner: Address,
        start: u32,
        limit: u32,
    ) -> Result<Vec<u32>, Error> {
        page(&env, Some(owner), start, limit)
    }
    pub fn find_name(env: Env, name: String) -> Result<Option<u32>, Error> {
        Ok(env
            .storage()
            .persistent()
            .get(&Key::Name(normalize(&env, &name)?)))
    }
    pub fn is_name_available(env: Env, name: String) -> bool {
        matches!(Self::find_name(env, name), Ok(None))
    }
    pub fn purchase_planet(
        env: Env,
        buyer: Address,
        id: u32,
        name: String,
        expected_price: i128,
    ) -> Result<Planet, Error> {
        if id < 2 {
            return Err(Error::Reserved);
        }
        let design = 2 + (id - 2) % 19;
        let sale = offer(&env, design)?;
        if sale.id != id {
            return Err(Error::Unavailable);
        }
        if sale.price != expected_price {
            return Err(Error::WrongPrice);
        }
        let cfg = config(&env);
        if buyer == cfg.treasury {
            return Err(Error::TreasuryBuyer);
        }
        let name_key = Key::Name(normalize(&env, &name)?);
        let store = env.storage().persistent();
        if store.has(&name_key) {
            return Err(Error::NameTaken);
        }
        buyer.require_auth();
        let total = Self::get_planet_count(env.clone());
        let owner_key = Key::Owned(buyer.clone());
        let owned: u32 = store.get(&owner_key).unwrap_or(0);
        let planet = Planet {
            offer: sale,
            owner: buyer.clone(),
            name,
            purchased_at: env.ledger().timestamp(),
        };
        // All writes and the final native asset transfer succeed or revert together.
        store.set(
            &Key::Next(design),
            &id.checked_add(19).ok_or(Error::Capacity)?,
        );
        store.set(&Key::Planet(id), &planet);
        store.set(&name_key, &id);
        store.set(&Key::Sale(total), &id);
        store.set(&Key::Count, &total.checked_add(1).ok_or(Error::Capacity)?);
        store.set(&Key::Item(buyer.clone(), owned), &id);
        store.set(&owner_key, &owned.checked_add(1).ok_or(Error::Capacity)?);
        token::Client::new(&env, &cfg.native).transfer(&buyer, &cfg.treasury, &planet.offer.price);
        Ok(planet)
    }
}
#[cfg(test)]
mod test;
