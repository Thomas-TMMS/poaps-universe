# POAPS Universe

**Where communities come alive.** | v0.8.0 · Community Planets | Stellar Hacks: Full Orbit

[Release notes](docs/release-v0.8.0.md) · [Play the live demo](https://poaps.net/) · [Watch on YouTube (3:11)](https://youtu.be/9R7q6ehWg8I) · [How to play](https://poaps.net/demo/) · [Inspect Genesis](https://poaps.net/api/genesis) · [Verify a planet purchase](https://stellar.expert/explorer/testnet/tx/7b8ed452ef99e8f362181e84096220b8f3b2a84b6cb1a52cc2819c8fbc1c72f2)

**What brings a community back after a campaign ends?** On Genesis, the first playable planet in POAPS Universe, everyone shares one health meter. Grow Solar Berries in your own colony, harvest them after 15 seconds and decide when to spend your energy to help the whole planet. Other players can see your contribution even if they have never visited your colony.

**Play as a guest.** Choose Genesis or a registered planet. Try [Full Orbit #2](https://poaps.net/?planet=2), plant and harvest four Solar Berries, then contribute four energy. On a community planet this adds 10 shared XP and up to five health points without a wallet. Use **Copy invite** to bring friends into the same community. Each visitor grows their own colony.

**For Genesis contributions, profile updates and purchases**, use Varial with a funded Stellar Testnet account. Use Testnet XLM only. [Connect Varial](https://poaps.net/demo/#wallet) · [How to buy a planet](https://poaps.net/demo/#buy)

**Planet owners** can connect the registered wallet and open **My Planets** to publish a welcome message, description, logo URL and social links. Preview the update and check the Testnet contract, planet ID and fee before signing. Profiles are public and previous versions may remain visible. External logos can require permission to load. The profile appears in the galaxy, colony and community chat. The colony flag carries the community logo.

## Stellar Smart Contracts

POAPS Universe uses three Soroban smart contracts written in Rust and deployed on Stellar Testnet.

| Contract | Source code | Tests | Purpose |
|---|---|---|---|
| Genesis | [Rust](blockchain/contracts/pop-planet/src/lib.rs) | [Tests](blockchain/contracts/pop-planet/src/test.rs) | On-chain contributions, planet health, XP and cooldowns |
| Planet Registry | [Rust](blockchain/contracts/planet-registry/src/lib.rs) | [Tests](blockchain/contracts/planet-registry/src/test.rs) | Planet registration, ownership and Testnet XLM payments |
| Planet Profile | [Rust](blockchain/contracts/planet-profile/src/lib.rs) | [Tests](blockchain/contracts/planet-profile/src/test.rs) | Owner-authorized community profiles and branding |

[All contracts](blockchain/contracts/) · [Deployment addresses and transaction evidence](#stellar-testnet-evidence) · [Architecture](docs/architecture.png)

The complete contract workspace contains 18 automated Rust tests. Run `cargo test --locked` from the blockchain directory.

## What I built during Stellar Hacks: Full Orbit

I’m Thomas TMMS, the solo developer of POAPS Universe. I conceived this game after registration opened and built all project-specific code during the hackathon. That includes the galaxy, farming and construction systems, chat, Node.js backend, WalletConnect integration and both Rust smart contracts.

**Prior work.** I already owned `poaps.net` and had used it as a test page for an earlier experiment. My interest in community engagement also predates the event. I brought about seven years of blockchain experience, programming experience and lessons from working as a Web3 community ambassador. No code from TRONScore, the earlier test site or any other previous project was reused.

**AI assistance.** I used AI tools to help write and debug code, develop tests, create visual assets and prepare documentation. I made the product and technical decisions, integrated the components, deployed the contracts and tested the game and wallet flows.

| Milestone | Work delivered | Source |
| --- | --- | --- |
| v0.2.0 | Interactive galaxy and initial Soroban integration | [3337f7e](https://github.com/Thomas-TMMS/poaps-universe/commit/3337f7e) |
| v0.4.0–v0.4.2 | Guest farming, Varial connection and signed contributions | [99afb61](https://github.com/Thomas-TMMS/poaps-universe/commit/99afb61) · [c8c56e4](https://github.com/Thomas-TMMS/poaps-universe/commit/c8c56e4) |
| v0.5.2–v0.5.3 | Buildings, colony expansion, chat, hosted backend and mobile wallet support | [4b74c90](https://github.com/Thomas-TMMS/poaps-universe/commit/4b74c90) · [d68ba00](https://github.com/Thomas-TMMS/poaps-universe/commit/d68ba00) |
| v0.6.0 | Guest access to gameplay and Genesis chat | [e662895](https://github.com/Thomas-TMMS/poaps-universe/commit/e662895) |
| v0.7.0–v0.7.6 | Searchable galaxy, pricing, Planet Registry, wallet purchases and ownership display | [271c0d8](https://github.com/Thomas-TMMS/poaps-universe/commit/271c0d8) · [2aa4e4d](https://github.com/Thomas-TMMS/poaps-universe/commit/2aa4e4d) |
| v0.8.0 | Community colonies, invitations, shared stats, owner profiles and flags | [Gameplay](frontend/src/Farm.tsx) · [Profiles](frontend/src/Profiles.tsx) |
| v0.7.7 | Demo video integration, gameplay and purchase guides, navigation improvements and favicon | [6a86538](https://github.com/Thomas-TMMS/poaps-universe/commit/6a86538) |

## Verify the demo without signing

1. Open [poaps.net](https://poaps.net/) and select **Explore → Registered**. Search for `POAPS Prime` and open planet **#5**. Compare its name, owner and Elite price with the WalletConnect purchase below. You can also inspect **POAPS Planet #3**.
2. Select **Genesis** to see its current health, XP and contribution count. Compare the count with the [public API](https://poaps.net/api/genesis).
3. Choose **Play as Guest** to test the game. No account or wallet is required for these checks.

### Stellar Testnet evidence

| Contract | Deployed ID |
| --- | --- |
| [Genesis source](blockchain/contracts/pop-planet/src/lib.rs) | [`CDYZKBMPV7JEL65JBEOZBHYSC34HF47YTW63RRCZQ7GH54FL6I5QHCDO`](https://stellar.expert/explorer/testnet/contract/CDYZKBMPV7JEL65JBEOZBHYSC34HF47YTW63RRCZQ7GH54FL6I5QHCDO) |
| [Planet Registry source](blockchain/contracts/planet-registry/src/lib.rs) | [`CA566CJYVJPNSUS4HDL5XMZH5J2WF2LWMK5SGJAH33BNMFCIRK3BAH75`](https://stellar.expert/explorer/testnet/contract/CA566CJYVJPNSUS4HDL5XMZH5J2WF2LWMK5SGJAH33BNMFCIRK3BAH75) |
| [Planet Profile source](blockchain/contracts/planet-profile/src/lib.rs) | [`CC6ATMK6GE4XT7WB4LOHYNSPTOUOMFIRSVQHOJECGP2XXE2QX3WL4WKX`](https://stellar.expert/explorer/testnet/contract/CC6ATMK6GE4XT7WB4LOHYNSPTOUOMFIRSVQHOJECGP2XXE2QX3WL4WKX) |

| Testnet transaction | What to check |
| --- | --- |
| [Full Orbit profile](https://stellar.expert/explorer/testnet/tx/7c0354ee47a8cc43042cb69a6097bd15c78a22a0b372fa370ffaab05411a1428) | Owner-signed set_profile for planet #2 |
| [Genesis contribution](https://stellar.expert/explorer/testnet/tx/0b96394c4e7463db645cfb7e55a268f48750ba7602abb6166b807dd171a4f089) | A signed call to the Genesis contract |
| [Registry deployment](https://stellar.expert/explorer/testnet/tx/6d29775b83769cc58b5c739145cf5f2e89dffe35b49f5aed6a6481cf1392be87) | Creation of the registry instance |
| [POAPS Planet #3](https://stellar.expert/explorer/testnet/tx/52575ec4847dfd1d01eb04af817eeed209e1c542155cb51652ddac2176d2e819) | Standard, Ember design, 10 Testnet XLM via Stellar CLI |
| [POAPS Prime #5](https://stellar.expert/explorer/testnet/tx/7b8ed452ef99e8f362181e84096220b8f3b2a84b6cb1a52cc2819c8fbc1c72f2) | Elite, Vesper design, 100 Testnet XLM via Varial and WalletConnect |

Both purchases were developer tests. They demonstrate the payment flow and do not represent customer revenue.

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


## Register a planet on Testnet

1. Connect Varial with a funded Stellar Testnet account on [poaps.net](https://poaps.net/). Open **Explore → Available** and choose a design.
2. Enter a public name of 3–24 ASCII letters or digits, optionally separated by single spaces, hyphens or underscores. Names are case-insensitive for uniqueness. Try `POAPS Planet` to check duplicate rejection, then choose a unique name.
3. Select **Preview purchase**. Review the offer ID, permanent name, price and maximum fee. You can stop here without signing.
4. To proceed, select **Confirm purchase**. Verify the requesting domain, Testnet network, registry ID and amount in your wallet. Reject any untrusted or unclear request. After confirmation, save **View transaction** before leaving the receipt.
5. Open **Explore → My purchases** with the same wallet. Select the new planet and check **Your planet**. If confirmation is unclear, check the registry and wallet history before retrying.

| Design tier | One-time price in Testnet XLM | Starting size |
| --- | ---: | ---: |
| Standard | 10 | 40% |
| Advanced | 25 | 60% |
| Premium | 50 | 80% |
| Elite | 100 | 100% |

The galaxy includes Genesis, 19 reusable designs and registered planets. Buying a design creates a permanent entry in this registry instance. Its next offer has a new ID. For example, the Ember purchase kept ID 3 and the next Ember offer became 22. Resale and renaming are unavailable. Registrations load five at a time. Use **Load more registrations** to extend the list. Search and ownership filters cover the loaded entries.

## How the three contracts work

![The browser saves colonies locally. Node.js handles community statistics, chat and Genesis. Purchases and profiles use Stellar RPC directly.](docs/architecture.png)

**Planet Registry.** [Store.tsx](frontend/src/Store.tsx) handles checkout. [registry.ts](frontend/src/registry.ts) reads offers directly through Stellar RPC, checks the configured treasury and native asset, simulates the purchase and verifies the returned transaction before submission. The registry checks buyer authorization, current offer ID, expected price and name availability. It records ownership and transfers the price to the treasury in one transaction. If payment fails, the name and offer remain available.

**Genesis.** Each accepted contribution adds 10 XP to the planet and 10 XP to the contributor’s on-chain record. It restores up to five health points, capped at 100. Health falls by one point per minute of inactivity to a minimum of 20. The contract calculates decay from ledger timestamps and enforces a 30-second cooldown per address.

**Planet Profile.** The contract checks the signature and looks up the current owner in the registry before storing a profile by planet ID. The registry holds the name. The profile stores a logo URL, while the image stays on the external host.

### Where data lives

| State | Where it lives | What to expect |
| --- | --- | --- |
| Registered names, owners, offer IDs, prices and purchase timestamps | Planet Registry on Stellar Testnet | Public records shared across devices |
| Genesis health, planet XP, players, contributions and last activity | Soroban contract | Shared across players and devices |
| Colony, crops, buildings, credits, personal XP, energy and callsign | Browser localStorage, separate guest and wallet saves | Reopening the same site in the same browser restores progress. A different browser or phone has a separate save. |
| Community profiles | Planet Profile on Stellar Testnet | Shared by sites using the same contracts |
| Community health, XP and contributions | Node.js SQLite database | Per planet and deployment. The 30-second cooldown uses a browser-generated pilot ID. Counts are approximate and unsuitable for prizes. |
| Galaxy, Genesis and community chat | Node.js process memory | Separate rooms, unverified names and temporary messages |
| Pending contribution proposals | Node.js process memory | Short-lived and lost on restart |

The Genesis contract checks authorization and enforces a contribution cooldown. A wallet signature proves authorization for the transaction. It does **not** prove that the player harvested crops. The four-energy rule is enforced by the client, and local saves can be edited. This prototype does not use them to award real assets.

## Follow a contribution through the code

1. [Farm.tsx](frontend/src/Farm.tsx) checks local energy and requests a preview for the connected address.
2. [preview.mjs](backend/preview.mjs) builds a call to `contribute(address)`, simulates it through Stellar RPC and assembles the transaction. It checks the planet name and caps the proposed fee at 0.1 test XLM. The proposal expires after 180 seconds.
3. [Wallet.tsx](frontend/src/Wallet.tsx) requests a signature through WalletConnect on `stellar:testnet`. The wallet keeps the private key.
4. The backend checks the proposal, source address, transaction hash and single signature before submitting the signed transaction. The frontend polls for confirmation.
5. [genesis.mjs](backend/genesis.mjs) reads `get_planet` through RPC simulation. The same shared state appears in the galaxy and at [GET /api/genesis](https://poaps.net/api/genesis).

The [Rust contract](blockchain/contracts/pop-planet/) defines the planet rules. The [colony module](frontend/src/game/colony.ts) defines crop prices, growth times and building upgrades. For example, West and East hydroponics expand the farm.

## How to run

### Option 1 – Live demo (recommended)

Open [POAPS Universe](https://poaps.net/) in your browser. No installation or wallet is required to start playing.

Select **Genesis → Play as Guest** or find Genesis under **Explore → Live**.

To test blockchain contributions and planet purchases, connect Varial with a funded Stellar Testnet account. Use Testnet XLM only.

- [Play the live demo](https://poaps.net/)
- [Watch the YouTube demo (3:11)](https://youtu.be/9R7q6ehWg8I)
- [Gameplay and planet purchase guides](https://poaps.net/demo/)

### Option 2 – Run locally

Use Node.js 24 and npm. From the repository root in PowerShell, run

```powershell
Set-Location .\frontend
npm ci
```

Install backend dependencies too with `npm ci --prefix ../backend` for community contributions. Create `frontend/.env.local` before starting Vite or building. Set the profile ID for public profile reads and supply your own project ID for WalletConnect.

```dotenv
VITE_WALLETCONNECT_PROJECT_ID=your_project_id
VITE_PROFILE_CONTRACT_ID=CC6ATMK6GE4XT7WB4LOHYNSPTOUOMFIRSVQHOJECGP2XXE2QX3WL4WKX
```

Keep wallet secrets out of frontend configuration. Start the development server from the frontend directory.

```powershell
npm run dev -- --config poaps.config.mts
```

Open the URL printed by Vite. The custom config serves the local Genesis, community and chat endpoints. The deployed Testnet contract is shared with the hosted demo, so a signed local contribution affects the same planet.

For wallet testing, prefer the hosted HTTPS demo. Varial may flag localhost as untrusted. Never bypass a wallet warning. Local purchases and the hosted demo use the same Testnet registry.

### Checks

From the frontend directory, run `npm run build` and `npm audit --omit=dev`. To run contract tests with the Rust toolchain installed, start at the repository root.

```powershell
Set-Location .\blockchain
cargo test --locked
```

The v0.8.0 workspace has 18 contract tests, including a [profile ownership and authorization test](blockchain/contracts/planet-profile/src/test.rs). [Genesis tests](blockchain/contracts/pop-planet/src/test.rs) cover health, decay, authorization and cooldowns. [Registry tests](blockchain/contracts/planet-registry/src/test.rs) cover ownership, pricing, name validation, stale offers, authorization and rollback after payment failure.

To build all three contracts from the blockchain directory with Stellar CLI and the Rust WASM target installed, run

```powershell
stellar contract build --package pop-planet
stellar contract build --package planet-registry
stellar contract build --package planet-profile
```

Run `node --test backend/community.test.mjs tests/chat.test.mjs` from the repository root with Node 24.

### Hosted deployment

The [demo guide](docs/demo/index.html) is deployed separately at `/demo/`. Place `POAPS-Universe-Full-Orbit.mp4` and `POAPS-Create-Your-Own-Planet.jpg` beside `index.html` on the host. The full demo covers Community Planets and signed Genesis contributions.

Regenerate the documentation diagrams from the repository root with Graphviz.

```sh
dot -Tpng docs/architecture.dot -o docs/architecture.png
dot -Tpng docs/roadmap.dot -o docs/roadmap.png
```


The static site serves the contents of `frontend/dist`. A separate Node.js application runs [backend/app.js](backend/app.js) under `/api`. Install its dependencies in `backend` with `npm ci`. Keep the application directory outside the public web root.

- [GET /api/health](https://poaps.net/api/health) reports service status and network. The health endpoint reports the backend version 0.5.2 independently of the frontend release.
- [GET /api/genesis](https://poaps.net/api/genesis) returns planet data. Adding `?preview=<public-address>` requests a simulation.
- `POST /api/genesis` accepts a signed proposal or checks a transaction hash. The production handler expects the origin `https://poaps.net`.
- `/api/community?id=2` reads community stats. POST submits a contribution. Set `POAPS_DATA_DIR` to a separate writable directory outside the web root for each deployment. Both hosted instances use the filename `test.sqlite`. Back up this directory before deployment.
- Set `POAPS_CHAT_ORIGIN` to the exact HTTPS origin without a trailing slash. It controls POST checks for all three endpoints. Use `https://test.poaps.net` for staging and `https://poaps.net` for production.
- `/api/chat` serves Galaxy, Genesis and planet rooms. Keep requests on one process for this demo because chat and pending proposals use process memory.

Chat names and wallet status are client-reported. The chat server does not authenticate wallet ownership. Avoid sharing private information.


## Who this is for and what comes next

![Roadmap from Genesis to Community Planets and proposed future work](docs/roadmap.png)

A community manager could use a shared planet to give members a reason to return between events. The first pilot would invite a community to a weekly challenge and measure how many first-time contributors return the following week. A second question is whether the organizer would sponsor another challenge.

Community planets and owner profiles are included in v0.8.0. Future work includes server-validated gameplay, cross-device saves and leaderboards. Genesis contributions still require a signed transaction.

Future experiments include sponsored missions, claimable XLM and Stellar token rewards, dynamic NFT badges and additional galaxies. None of these rewards are available in this release.
