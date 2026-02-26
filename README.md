# Palminer Web

Web3 gateway + Unity WebGL game. Connect a wallet (BSC) to play the embedded Palminer game.

## About the game

Set in a **Pal-monster world**, Palminer blends mining, crafting, and combat with Web3 rewards. Build your AI mining empire and unlock autonomous rewards on-chain.

- **Mine & Craft** — Gather rare resources, upgrade equipment, and explore deeper underground. Discover secrets and improve your gear as you go.
- **Battle & Earn** — Challenge bosses, capture rare Pals, and earn exclusive NFT rewards. Fight monsters and collect unique companions.

Connect your wallet to start your adventure and compete for airdrops and in-game rewards.

## Public assets

Assets in `public/` used by the UI:

| File | Purpose |
|------|--------|
| `background.png` | Full-page background (login and game screens). |
| `title.png` | Game title logo, shown top-left in the game view. |
| `left.png` | Left-side decoration next to the Unity canvas. |
| `right.png` | Right-side decoration next to the Unity canvas. |
| `left-edge.png` | Vertical edge decoration; used on left and mirrored on the right. |
| `unity/` | Unity WebGL build output: `Build/` (loader, data, framework, wasm), `StreamingAssets/`, etc. |

Replace or add images in `public/` as needed; paths are referenced from the app and `index.css`.

## Setup

1. **Clone and install**

   ```bash
   npm install
   ```

2. **Environment**

   Copy `.env.example` to `.env` and set your WalletConnect Project ID:

   ```bash
   cp .env.example .env
   ```

   Edit `.env`:

   ```
   VITE_WALLETCONNECT_PROJECT_ID=your_project_id_here
   ```

   Get a Project ID at [WalletConnect Cloud](https://cloud.walletconnect.com/).

3. **Unity build (optional)**

   To run the game you need a Unity WebGL build in `public/unity/`. Either:

   - Copy your existing build into `public/unity/`, or  
   - Use the deploy script (see below), which copies from a configured Unity output path and runs the config updater.

## Scripts

| Command | Description |
|--------|-------------|
| `npm run dev` | Start Vite dev server. |
| `npm run build` | TypeScript check + production build. |
| `npm run preview` | Serve the production build locally. |
| `npm run deploy` | Run `scripts/deploy.py`: copy Unity build → update config → npm build → copy to Nginx html dir. |

## Deploy script

`scripts/deploy.py` does the following:

1. Copy Unity build output into `public/unity/`.
2. Run `scripts/update_unity_config.py` to refresh `public/unity/Build/config.json`.
3. Run `npm run build`.
4. Copy `dist/` into the Nginx html directory (path set inside the script).

Edit the paths at the top of `scripts/deploy.py` (Unity source dir, Nginx html dir) before use.

## Tech stack

- **Frontend:** React 18, TypeScript, Vite  
- **Wallet:** RainbowKit, Wagmi, Viem (BSC)  
- **Game:** Unity WebGL via `react-unity-webgl`  
- **Config:** Unity assets loaded from `public/unity/Build/config.json` (updated by `update_unity_config.py`)

## License

Private project.
