use super::*;

use soroban_sdk::{
    testutils::{
        Address as _,
        Ledger,
    },
    Address,
    Env,
    String,
};

// ========================================
// POAPS UNIVERSE - AUTOMATED TESTS
// ========================================

fn setup() -> (Env, Address) {
    let env = Env::default();

    env.mock_all_auths();

    env.ledger().set_timestamp(1000);

    let name = String::from_str(&env, "Genesis");

    let contract_id = env.register(
        PopPlanet,
        (1u32, name),
    );

    (env, contract_id)
}

// ========================================
// TEST 1 - PLANET CREATION
// ========================================

#[test]
fn test_planet_creation() {
    let (env, id) = setup();

    let client = PopPlanetClient::new(&env, &id);

    let planet = client.get_planet();

    assert_eq!(planet.id, 1);
    assert_eq!(
        planet.name,
        String::from_str(&env, "Genesis")
    );
    assert_eq!(planet.health, 70);
    assert_eq!(planet.xp, 0);
    assert_eq!(planet.players, 0);
    assert_eq!(planet.contributions, 0);
    assert_eq!(planet.last_activity, 1000);
}

// ========================================
// TEST 2 - FIRST CONTRIBUTION
// ========================================

#[test]
fn test_first_contribution() {
    let (env, id) = setup();

    let client = PopPlanetClient::new(&env, &id);

    let player = Address::generate(&env);

    let planet = client.contribute(&player);

    let stats = client.get_player(&player);

    assert_eq!(planet.xp, 10);
    assert_eq!(planet.health, 75);
    assert_eq!(planet.players, 1);
    assert_eq!(planet.contributions, 1);

    assert_eq!(stats.xp, 10);
    assert_eq!(stats.contributions, 1);
    assert_eq!(stats.last_activity, 1000);
}

// ========================================
// TEST 3 - MULTIPLE PLAYERS
// ========================================

#[test]
fn test_multiple_players() {
    let (env, id) = setup();

    let client = PopPlanetClient::new(&env, &id);

    let player_a = Address::generate(&env);
    let player_b = Address::generate(&env);

    client.contribute(&player_a);
    client.contribute(&player_b);

    let planet = client.get_planet();

    assert_eq!(planet.players, 2);
    assert_eq!(planet.xp, 20);
    assert_eq!(planet.health, 80);
    assert_eq!(planet.contributions, 2);
}

// ========================================
// TEST 4 - COOLDOWN REJECTION
// ========================================

#[test]
fn test_cooldown_rejection() {
    let (env, id) = setup();

    let client = PopPlanetClient::new(&env, &id);

    let player = Address::generate(&env);

    client.contribute(&player);

    env.ledger().set_timestamp(1029);

    let result = client.try_contribute(&player);

    assert!(result.is_err());

    let planet = client.get_planet();

    assert_eq!(planet.xp, 10);
    assert_eq!(planet.contributions, 1);
}

// ========================================
// TEST 5 - COOLDOWN EXPIRED
// ========================================

#[test]
fn test_cooldown_expired() {
    let (env, id) = setup();

    let client = PopPlanetClient::new(&env, &id);

    let player = Address::generate(&env);

    client.contribute(&player);

    env.ledger().set_timestamp(1030);

    let planet = client.contribute(&player);

    assert_eq!(planet.xp, 20);
    assert_eq!(planet.health, 80);
    assert_eq!(planet.players, 1);
    assert_eq!(planet.contributions, 2);

    let stats = client.get_player(&player);

    assert_eq!(stats.xp, 20);
    assert_eq!(stats.contributions, 2);
}

// ========================================
// TEST 6 - PLANET DECAY
// ========================================

#[test]
fn test_planet_decay() {
    let (env, id) = setup();

    let client = PopPlanetClient::new(&env, &id);

    // 10 minutes later

    env.ledger().set_timestamp(1600);

    let planet = client.get_planet();

    assert_eq!(planet.health, 60);
    assert_eq!(planet.xp, 0);
}

// ========================================
// TEST 7 - MINIMUM HEALTH
// ========================================

#[test]
fn test_minimum_health() {
    let (env, id) = setup();

    let client = PopPlanetClient::new(&env, &id);

    env.ledger().set_timestamp(100000);

    let planet = client.get_planet();

    assert_eq!(planet.health, 20);
}

// ========================================
// TEST 8 - MAXIMUM HEALTH
// ========================================

#[test]
fn test_maximum_health() {
    let (env, id) = setup();

    let client = PopPlanetClient::new(&env, &id);

    for _ in 0..10 {
        let player = Address::generate(&env);

        client.contribute(&player);
    }

    let planet = client.get_planet();

    assert_eq!(planet.health, 100);
    assert_eq!(planet.players, 10);
    assert_eq!(planet.xp, 100);
}

// ========================================
// TEST 9 - REVIVE PLANET
// ========================================

#[test]
fn test_revive_planet() {
    let (env, id) = setup();

    let client = PopPlanetClient::new(&env, &id);

    env.ledger().set_timestamp(100000);

    let player = Address::generate(&env);

    let planet = client.contribute(&player);

    assert_eq!(planet.health, 25);
    assert_eq!(planet.xp, 10);
}

// ========================================
// TEST 10 - AUTHORIZATION REQUIRED
// ========================================

#[test]
fn test_authorization_required() {
    let env = Env::default();

    env.ledger().set_timestamp(1000);

    let name = String::from_str(&env, "Genesis");

    let id = env.register(
        PopPlanet,
        (1u32, name),
    );

    let client = PopPlanetClient::new(&env, &id);

    let player = Address::generate(&env);

    let result = client.try_contribute(&player);

    assert!(result.is_err());

    let planet = client.get_planet();

    assert_eq!(planet.xp, 0);
    assert_eq!(planet.players, 0);
}