# POAPS Universe

[Play on Stellar Testnet](https://poaps.net/) · [Read Genesis stats](https://poaps.net/api/genesis) · [Deployment snapshot v0.5.3](https://github.com/Thomas-TMMS/poaps-universe/tree/v0.5.3)

POAPS Universe gives a community a shared planet to look after. Each player farms a personal colony and can spend energy to help **Genesis**. A signed contribution updates the planet on Stellar Testnet. Its health decays over time, giving players a reason to return together.

## Try it in one harvest

You can inspect Genesis without connecting a wallet. To play, use a funded Stellar Testnet account in Varial. Use test funds only.

1. Select **Genesis** in the galaxy. Note the planet's XP and contribution count.
2. Select **Connect Wallet**. On desktop, scan the QR code with Varial. In Varial's mobile browser, select Varial in the WalletConnect picker. Approve the connection.
3. Choose **Enter Planet**. On a fresh colony, plant **Solar Berries** on all four plots. Each seed costs 2 CR and takes 15 seconds to grow.
4. Harvest all four plots. Your starting 100 CR becomes 112 CR after seed purchases and automatic sales. You also earn 40 personal XP and 4 energy.
5. Select **Preview contribution**. Review the projected planet stats and fee. You can stop here without signing or spending energy.
6. To contribute, verify the Testnet transaction in your wallet before signing. If you cannot verify the request or your wallet reports a failed scan, cancel. Once confirmed, the game deducts 4 energy. Open **View last confirmed transaction** and refresh Genesis to compare the shared counters.

The planet API caches reads for five seconds. Other players can contribute while you are testing. Health also depends on elapsed time and its upper limit, so the contribution count is a better check than a fixed health increase.

## What Stellar records

**Network** — Stellar Testnet  
**Soroban contract** — `CDYZKBMPV7JEL65JBEOZBHYSC34HF47YTW63RRCZQ7GH54FL6I5QHCDO`

| State | Where it lives | What to expect |
| --- | --- | --- |
| Genesis health, planet XP, players, contributions and last activity | Soroban contract | Shared across players and devices |
| Colony, crops, buildings, credits, personal XP, energy and callsign | Browser localStorage, keyed by wallet address | Reopening the same site in the same browser restores progress. A different browser or phone has a separate save. |
| Galaxy and Genesis chat | Node.js process memory | Separate rooms, unverified names and temporary messages |
| Pending contribution proposals | Node.js process memory | Short-lived and lost on restart |

The contract checks authorization and enforces a contribution cooldown. A wallet signature proves authorization for the transaction. It does **not** prove that the player harvested crops. The four-energy rule is enforced by the client, and local saves can be edited. This prototype does not use them to award real assets.

## Follow a contribution through the code

1. [Farm.tsx](frontend/src/Farm.tsx) checks local energy and requests a preview for the connected address.
2. [preview.mjs](backend/preview.mjs) builds a call to `contribute(address)`, simulates it through Stellar RPC and assembles the transaction. It checks the planet name and caps the proposed fee at 0.1 test XLM. The proposal expires after 180 seconds.
3. [Wallet.tsx](frontend/src/Wallet.tsx) requests a signature through WalletConnect on `stellar:testnet`. The wallet keeps the private key.
4. The backend checks the proposal, source address, transaction hash and single signature before submitting the signed transaction. The frontend polls for confirmation.
5. [genesis.mjs](backend/genesis.mjs) reads `get_planet` through RPC simulation. The same shared state appears in the galaxy and at [GET /api/genesis](https://poaps.net/api/genesis).

The [Rust contract](blockchain/contracts/pop-planet/) defines the planet rules. The [colony module](frontend/src/game/colony.ts) defines crop prices, growth times and building upgrades. For example, West and East hydroponics expand the farm.

## Run locally

Use Node.js 24 and npm. From the repository root in PowerShell, run

```powershell
Set-Location .\frontend
npm ci
```

Create or edit `frontend/.env.local` with your own WalletConnect project ID.

```dotenv
VITE_WALLETCONNECT_PROJECT_ID=your_project_id
```

Keep wallet secrets out of frontend configuration. Start the development server from the frontend directory.

```powershell
npm run dev -- --config poaps.config.mts
```

Open the URL printed by Vite. The custom config serves the local Genesis and chat endpoints. The deployed Testnet contract is shared with the hosted demo, so a signed local contribution affects the same planet.

### Checks

From the frontend directory, run `npm run build` and `npm audit --omit=dev`. To run contract tests with the Rust toolchain installed, start at the repository root.

```powershell
Set-Location .\blockchain\contracts\pop-planet
cargo test
```

### Hosted deployment

The static site serves the contents of `frontend/dist`. A separate Node.js application runs [backend/app.js](backend/app.js) under `/api`. Install its dependencies in `backend` with `npm install`. Keep the application directory outside the public web root.

- [GET /api/health](https://poaps.net/api/health) reports service status and network. The backend bundled in repository tag v0.5.3 still reports its own version as 0.5.2.
- [GET /api/genesis](https://poaps.net/api/genesis) returns planet data. Adding `?preview=<public-address>` requests a simulation.
- `POST /api/genesis` accepts a signed proposal or checks a transaction hash. The production handler expects the origin `https://poaps.net`.
- `/api/chat` serves both rooms. Keep requests on one process for this demo because chat and pending proposals use process memory.
