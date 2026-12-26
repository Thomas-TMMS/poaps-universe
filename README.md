# POAPS Universe

**Where communities come alive.** · v0.6.0

[Play on Stellar Testnet](https://poaps.net/) · [Read Genesis stats](https://poaps.net/api/genesis) · [Source code](https://github.com/Thomas-TMMS/poaps-universe)

POAPS Universe gives a community a shared planet to look after. Each player farms a personal colony and can spend energy to help **Genesis**. A signed contribution updates the planet on Stellar Testnet. Its health decays over time, giving players a reason to return together.

## Try it without a wallet

1. Open [POAPS Universe](https://poaps.net/), select **Genesis** and choose **Play as Guest**.
2. Plant **Solar Berries** on all four plots. Each seed costs 2 credits and grows in 15 seconds. Harvest all four and your first colony goes from 100 to **112 credits**, with **40 XP and 4 energy**.
3. Choose **Set callsign**, open **Chat** and ask a question in **Genesis**. Guests can read Galaxy chat. The app enables writing there when a wallet is connected.

Guest progress stays in this browser. Wallet colonies have separate saves. Guest crops, credits and energy do not transfer when you connect.

## Make a Testnet contribution

1. Return to **Galaxy** and note the Genesis contribution count. Select **Connect Wallet** with a funded Stellar Testnet account. Use test funds only. Scan the QR code with Varial on desktop, or choose Varial in the wallet picker inside its mobile browser.
2. Select **Enter Planet**. Earn 4 energy in the wallet colony by harvesting four Solar Berry plots. Select **Preview contribution** to see the projected stats and fee without signing or spending energy.
3. Verify the Testnet request before signing. Cancel if the wallet reports a failed scan or you cannot verify the transaction. Once confirmed, the game deducts 4 energy. Open **View last confirmed transaction** and refresh Genesis to compare the contribution count.

[Inspect the contract](https://stellar.expert/explorer/testnet/contract/CDYZKBMPV7JEL65JBEOZBHYSC34HF47YTW63RRCZQ7GH54FL6I5QHCDO) · [View a sample contribution](https://stellar.expert/explorer/testnet/tx/0b96394c4e7463db645cfb7e55a268f48750ba7602abb6166b807dd171a4f089)

The planet API caches reads for five seconds. Other players can contribute while you are testing. Health also depends on elapsed time and its upper limit, so the contribution count is a better check than a fixed health increase.

## What Stellar records

**Network** — Stellar Testnet  
**Soroban contract** — `CDYZKBMPV7JEL65JBEOZBHYSC34HF47YTW63RRCZQ7GH54FL6I5QHCDO`

| State | Where it lives | What to expect |
| --- | --- | --- |
| Genesis health, planet XP, players, contributions and last activity | Soroban contract | Shared across players and devices |
| Colony, crops, buildings, credits, personal XP, energy and callsign | Browser localStorage, separate guest and wallet saves | Reopening the same site in the same browser restores progress. A different browser or phone has a separate save. |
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

For guest play, skip the environment file. For wallet access, create or edit `frontend/.env.local` with your own WalletConnect project ID.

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

The static site serves the contents of `frontend/dist`. A separate Node.js application runs [backend/app.js](backend/app.js) under `/api`. Install its dependencies in `backend` with `npm ci`. Keep the application directory outside the public web root.

- [GET /api/health](https://poaps.net/api/health) reports service status and network. The health endpoint reports the backend version 0.5.2 even with the v0.6.0 guest chat update.
- [GET /api/genesis](https://poaps.net/api/genesis) returns planet data. Adding `?preview=<public-address>` requests a simulation.
- `POST /api/genesis` accepts a signed proposal or checks a transaction hash. The production handler expects the origin `https://poaps.net`.
- `/api/chat` serves both rooms. Keep requests on one process for this demo because chat and pending proposals use process memory.

Chat names and wallet status are client-reported. The chat server does not authenticate wallet ownership. Avoid sharing private information.
