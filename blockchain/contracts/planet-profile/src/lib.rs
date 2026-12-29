#![no_std]
use soroban_sdk::{contract, contractclient, contractimpl, contracttype, symbol_short, Address, Env, String};

#[contractclient(name = "RegistryClient")]
pub trait Registry {
    fn get_owner(env: Env, id: u32) -> Option<Address>;
}

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Profile {
    pub description: String,
    pub welcome: String,
    pub website: String,
    pub twitter: String,
    pub telegram: String,
    pub discord: String,
    pub logo: String,
}

#[contract]
pub struct Profiles;

#[contractimpl]
impl Profiles {
    pub fn __constructor(env: Env, registry: Address) {
        env.storage().instance().set(&symbol_short!("registry"), &registry);
    }

    pub fn registry(env: Env) -> Address {
        env.storage().instance().get(&symbol_short!("registry")).unwrap()
    }

    pub fn get_profile(env: Env, id: u32) -> Option<Profile> {
        env.storage().persistent().get(&id)
    }

    pub fn set_profile(env: Env, id: u32, owner: Address, profile: Profile) -> Profile {
        owner.require_auth();
        let registry = Self::registry(env.clone());
        assert!(RegistryClient::new(&env, &registry).get_owner(&id) == Some(owner));
        assert!(profile.description.len() <= 360 && profile.welcome.len() <= 180);
        assert!(profile.website.len() <= 180 && profile.logo.len() <= 180);
        assert!(profile.twitter.len() <= 64 && profile.telegram.len() <= 80);
        assert!(profile.discord.len() <= 96);
        env.storage().persistent().set(&id, &profile);
        profile
    }
}

#[cfg(test)]
mod test;
