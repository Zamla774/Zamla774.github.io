# DOPAMINE SMP — website

The complete Dopamine SMP site: dark violet/black front end, a Java + Bedrock
connect panel that shows only the server IP and port, an About page, team and
support sections, and a working 3D Minecraft skin studio (pixel editor,
preset skins, upload and 64×64 PNG export).

## What is in this package

Everything needed to run and edit the site:

```
index.html            entry HTML
package.json          scripts and dependencies
bun.lock              exact dependency versions (Bun)
tsconfig.json         TypeScript config
vite.config.ts        Vite + React + Tailwind + Cloudflare worker plugin
wrangler.jsonc        Cloudflare Worker config
deploy.json           manifest used by Freebuff Sites to publish the build
public/               favicon and photos (hero, spawn, about)
scripts/postbuild.mjs strips hidden files / source maps from dist
src/                  all site code (see the map below)
```

`node_modules/`, `dist/` and `.wrangler/` are **not** included — they are
generated. `bun install` and `bun run build` recreate them.

## Requirements

- Node.js 20+ **or** Bun 1.1+ (Bun is used in the commands below; `npm` works too)
- A modern browser for the skin studio (WebGL needed for the 3D preview)

## Run it locally

```sh
bun install          # install dependencies
bun run dev          # http://localhost:5173
```

The dev server also answers `/api/health` and serves the SPA. Open
`http://localhost:5173/#skin` to jump straight to the skin studio.

Other commands:

```sh
bun run typecheck    # TypeScript check, no output on success
bun run build        # dist/client (site) + dist/dopamine_smp/index.js (Worker)
bun run preview      # preview the built site
```

## Publish it

The project is already wired for **Freebuff Sites**: run `bun run build`, then
publish with `deploy.json`, which points at `dist/dopamine_smp/index.js` and the
`dist/client` assets.

To host it on your own Cloudflare account instead, run `bun run build` and
deploy those two paths (Worker entry `dist/dopamine_smp/index.js`, static assets
`dist/client`) — add a `directory` to the `assets` block of `wrangler.jsonc`
pointing at `./dist/client` first.

There are no secrets, environment variables or database to configure. The site
makes no outbound requests.

## Server addresses

Both are edited in one place, `src/content.ts`:

- Java: `paid55.skilloraclouds.com:20021`
- Bedrock: host `paid55.skilloraclouds.com`, port `20029`

The site never claims an online/offline state; it only shows the address and
port you put in this file.

## Using the skin studio (`/#skin`)

1. **Pick a preset** — eight full skins (Camo Reaper, Sakura Idol, Crimson
   Rogue, Split Venom, Onyx Demon, Neon Ember, Runebound Mage, Abyss Warden,
   tagged PvP / Anime / Dark / Fantasy / Medieval) are listed in the outer 3D
   panel and again in the collection gallery at the bottom. Steve/Slim switches
   the body model.
2. **Inspect in 3D** — drag to rotate, scroll or pinch to zoom, or use the
   Front / Back / Left / Right / Top / Bottom buttons.
3. **Enter pixel edit mode** — the 64×64 texture appears with a grid. Paint with
   Pencil (B), Eraser (E), Fill (G) or Picker (I). Choose the brush size, toggle
   Mirror to paint both limbs, and use Undo/Redo or Ctrl/Cmd + Z.
4. **Colours** — type a HEX value, set R/G/B channels, use the palette,
   favourites, recents or your browser's colour picker.
5. **Body parts** — Face, Hair, Hat/Outer Head, Torso, both arms, both legs and
   the Outer Body Layer (jacket, sleeves, pants shells) can be selected and
   cleared together. Painting itself is never limited to a selected region.
6. **Upload** — load an existing skin (must be 64×64, or legacy 64×32).
7. **Save / Download** — Save keeps up to 8 skins in this browser's
   `localStorage` (no account, nothing uploaded). Download writes a real 64×64
   PNG that Minecraft accepts.

## Where things live in the code

| File | Purpose |
| --- | --- |
| `src/content.ts` | Every string: server addresses, nav, team slots, support email |
| `src/App.tsx`, `src/pages/` | Routes: `/` (Home) and `/about` |
| `src/sections/` | Hero, Features, Connect, Skin, Team, Support, CTA |
| `src/components/SkinStudio.tsx` | Skin editor UI, presets, saved skins |
| `src/components/SkinTextureEditor.tsx` | 64×64 canvas painting |
| `src/components/SkinPreview3D.tsx` | Three.js preview, views, drag/pinch zoom |
| `src/lib/skin.ts` | Skin format, UV rectangles, painting, upload/export |
| `src/lib/skinTemplates.ts` | The 8-skin collection and texture loader |
| `public/skins/` | The 64×64 PNG skin textures themselves |
| `src/lib/skinMesh.ts` | Box meshes built from the UV layout |
| `src/worker/index.ts` | Hono Worker: `/api/health` + SPA asset fallback |

## Editing the site

- **Text, server IP/port, staff, support** — `src/content.ts` (the support email
  inboxes are `creepermr375@gmail.com` and `dopaminesmp@gmail.com`).
- **Skin collection** — textures in `public/skins/` are listed in
  `src/lib/skinTemplates.ts`. Drop a 64×64 PNG in that folder and add an entry
  to ship another preset.
- **Colours / theme** — Tailwind tokens in `src/styles.css`.
- **Photos** — replace files in `public/images/` (same names: `hero-world.jpg`,
  `spawn.jpg`, `about.jpg`).

## Security notes

- No accounts, database, cookies or server-side storage; nothing the visitor
  types or paints leaves the browser.
- Uploads are validated as images at 64×64 or 64×32 before use.
- No `innerHTML`, `eval` or dynamic code execution; no secrets in the source.
- The only backend route is `/api/health`, plus static asset serving.

## Troubleshooting

- **`bun: command not found`** — use `npm install` / `npm run dev` instead, or
  install Bun from <https://bun.sh>.
- **Port 5173 busy** — Vite picks the next free port; check the terminal output.
- **3D preview blank** — enable hardware acceleration / WebGL in the browser.
- **Build warning about a chunk over 500 kB** — expected; Three.js is lazily
  loaded only when the skin section approaches the viewport.
