#![no_std]

use soroban_sdk::{
    contract,
    contractimpl,
    contracttype,
    Address,
    Env,
    String,
};

// ========================================
// POAPS UNIVERSE
// Stellar Galaxy - Planet Contract v0.1
// ========================================

const START_HEALTH: u32 = 70;
const MIN_HEALTH: u32 = 20;
const MAX_HEALTH: u32 = 100;

const XP_PER_CONTRIBUTION: u64 = 10;
const HEALTH_PER_CONTRIBUTION: u32 = 5;

const COOLDOWN_SECONDS: u64 = 30;
const DECAY_SECONDS: u64 = 60;

// ========================================
// STORAGE
// ========================================

#[contracttype]
#[derive(Clone)]
pub enum DataKey {
    Planet,
    Player(Address),
}

// ========================================
// PLANET DATA
// ========================================

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Planet {
    pub id: u32,
    pub name: String,
    pub xp: u64,
    pub health: u32,
    pub players: u32,
    pub contributions: u64,
    pub last_activity: u64,
}

// ========================================
// PLAYER DATA
// ========================================

#[contracttype]
#[derive(Clone, Debug, Eq, PartialEq)]
pub struct Player {
    pub xp: u64,
    pub contributions: u64,
    pub last_activity: u64,
}

// ========================================
// CONTRACT
// ========================================

#[contract]
pub struct PopPlanet;

// ========================================
// HEALTH CALCULATION
// ========================================

fn calculate_health(planet: &Planet, now: u64) -> u32 {
    let elapsed = now.saturating_sub(planet.last_activity);

    let decay = (elapsed / DECAY_SECONDS)
        .min(MAX_HEALTH as u64) as u32;

    planet.health
        .saturating_sub(decay)
        .max(MIN_HEALTH)
}

// ========================================
// CONTRACT FUNCTIONS
// ========================================

#[contractimpl]
impl PopPlanet {

    // Create planet during deployment

    pub fn __constructor(env: Env, id: u32, name: String) {
        let planet = Planet {
            id,
            name,
            xp: 0,
            health: START_HEALTH,
            players: 0,
            contributions: 0,
            last_activity: env.ledger().timestamp(),
        };

        env.storage()
            .instance()
            .set(&DataKey::Planet, &planet);
    }

    // Get current planet status

    pub fn get_planet(env: Env) -> Planet {
        let mut planet: Planet = env.storage()
            .instance()
            .get(&DataKey::Planet)
            .unwrap();

        planet.health = calculate_health(
            &planet,
            env.ledger().timestamp(),
        );

        planet
    }

    // Get individual player status

    pub fn get_player(env: Env, player: Address) -> Player {
        env.storage()
            .persistent()
            .get(&DataKey::Player(player))
            .unwrap_or(Player {
                xp: 0,
                contributions: 0,
                last_activity: 0,
            })
    }

    // Register a contribution

    pub fn contribute(env: Env, player: Address) -> Planet {
        player.require_auth();

        let now = env.ledger().timestamp();

        let mut planet: Planet = env.storage()
            .instance()
            .get(&DataKey::Planet)
            .unwrap();

        let player_key = DataKey::Player(player);

        let mut player_data: Player = env.storage()
            .persistent()
            .get(&player_key)
            .unwrap_or(Player {
                xp: 0,
                contributions: 0,
                last_activity: 0,
            });

        // Register new player or enforce cooldown

        if player_data.contributions == 0 {
            planet.players += 1;
        } else {
            assert!(
                now.saturating_sub(player_data.last_activity)
                    >= COOLDOWN_SECONDS,
                "Cooldown active"
            );
        }

        // Calculate current planet health

        planet.health = calculate_health(&planet, now);

        // Update planet

        planet.xp += XP_PER_CONTRIBUTION;

        planet.health = (planet.health
            + HEALTH_PER_CONTRIBUTION)
            .min(MAX_HEALTH);

        planet.contributions += 1;
        planet.last_activity = now;

        // Update player

        player_data.xp += XP_PER_CONTRIBUTION;
        player_data.contributions += 1;
        player_data.last_activity = now;

        // Save planet

        env.storage()
            .instance()
            .set(&DataKey::Planet, &planet);

        // Save player

        env.storage()
            .persistent()
            .set(&player_key, &player_data);

        planet
    }
}

#[cfg(test)]
mod test;