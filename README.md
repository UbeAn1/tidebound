# TIDEBOUND ATLAS — The Drowned Archipelago

[![make.fun · best-open-world-game-20261224-0000](https://make.fun/badge/best-open-world-game-20261224-0000.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![rank](https://make.fun/badge/best-open-world-game-20261224-0000/UbeAn1/tidebound/rank.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)
[![reward](https://make.fun/badge/best-open-world-game-20261224-0000/UbeAn1/tidebound/reward.svg)](https://make.fun/bounty/best-open-world-game-20261224-0000?utm_source=github&utm_medium=readme&utm_campaign=best-open-world-game-20261224-0000)

**9 REGIONS · 7 TIDES · 144 SHRINES · 36 SPECIES · 60 QUESTS**

TIDEBOUND ATLAS is an original, hand-drawn **tidal star-chart open world** that runs offline in a desktop browser on a single 1280×720 Canvas 2D stage. The whole archipelago is one continuous side-view cross-section about 12,600 px wide: half-sunken city towers rise out of the water, drowned temple roads lie on the seabed, glass arches stride a reef, and a lighthouse sweeps the far horizon.

There is **one global sea level**, and the moon is yours to turn. Drag the brass moon tide dial (or press Q/E / scroll) to raise or lower the sea across all nine regions at once. At high flood, reefs drown and basins become waterways — a small crescent-sailed boat lets you cross them. At lowest ebb the basin floors bare — step off the boat and walk the drowned roads, temple floors and trench floor. The same map has two ways through; the tide never lets you get stuck.

![TIDEBOUND ATLAS cover — The Drowned Bazaar at flood tide](screenshots/1-cover.jpg)

## Screenshots

| | |
|---|---|
| ![Lowest ebb at the Sunken Archive](screenshots/2-lowtide.jpg) **2 · LOWEST EBB — The Sunken Archive.** Walk the bare seabed road to the Tidegate temple, light shrines, observe the pagepool crab and talk to Sister Nema. | ![High flood at the Glass Causeway](screenshots/3-hightide.jpg) **3 · HIGH FLOOD — The Glass Causeway.** Sail the crescent boat under the flooded glass arches; the Apex Lighthouse stands on the horizon. |
| ![Night at Moonwell Terrace with the codex open](screenshots/4-night-codex.jpg) **4 · NIGHT — Moonwell Terrace.** Night pools, a crescent moonwell, fireflies and the codex side drawer with species records and `???` silhouettes. | |

All four images are real 1280×720 renders captured from the running game with Edge headless through DevTools (`?shot=cover|lowtide|hightide|night&seed=1`), never composited or edited. `?shot=title` and `?shot=atlas` exist for self-testing.

## The nine regions

Every region is 1,400 px wide and has its own cross-section profile, theme, landmark, 16 shrines, 4 species, 2 NPCs and 6–7 tide tasks.

1. **The Drowned Bazaar** — half-sunken city towers, a drowned arcade and the great belfry (`The Drowned Belfry`, relic: Bell of the First Quay). Cover scene at tide 4/7.
2. **Lantern Reef** — a steep reef ridge with a chain of beacon lamps and a striped reef tower; walkers are blocked by the ridge walls, boats cross only at high water (`Lantern Reef Spine`, relic: Lamp of the Reef).
3. **The Sunken Archive** — a colonnaded Tidegate temple on the bare seabed road, with fluted columns, a glowing sea-gate and braziers (`The Tidegate Archive`, relic: Tidegate Seal). Low-tide scene.
4. **Coral Choir** — a living cathedral arch and a bank of coral organ pipes that hum when the basin floods (`The Coral Organ`, relic: Choir Pipe).
5. **Bellwether Spire** — a sea-stack belfry carrying a bronze bell above its basin (`Bellwether Spire`, relic: Wether Bell).
6. **The Glass Causeway** — a chain of glass arches with brass ribs and crown lanterns; at high tide boats sail underneath (`The Glass Causeway`, relic: Glass Keystone). High-tide scene.
7. **Brinefall Trench** — the deepest trench, reached only at the lowest ebb, with a brinefall pouring off the reef (`Brinefall Maw`, relic: Brine Pearl).
8. **Moonwell Terrace** — stepped lunar terrace pools, a crescent moonwell, fireflies and moon jellies (`The Moonwell Terrace`, relic: Moonwell Mirror). Night scene.
9. **The Apex Lighthouse** — a red-and-parchment lighthouse on the last cliff, whose beam sweeps every region (`The Apex Lighthouse`, relic: Apex Lens).

## The seven tides

Sea level is a single global value: `seaY = 1060 − level × 95` (screen y, growing downward), eased smoothly as you turn the moon dial. `waterDepth(x) = groundYAt(x) − seaY`; deeper than 34 px at your feet means you float in the boat, otherwise you are on foot (wading at most 34 px).

| Level | Tide | Moon | Sea Y | What it opens |
|---|---|---|---|---|
| 0 | LOWEST EBB | New Moon | 1060 | Seabed roads, temple floors and the trench floor are bare and walkable. |
| 1 | EBB | Waxing Crescent | 965 | Shallow basin paving dries; only the deepest floors hold water. |
| 2 | LOW WATER | First Quarter | 870 | Terraces and quays dry; reef walls stay steep barriers. |
| 3 | HALF TIDE | Waxing Gibbous | 775 | Basin floors drown and the first boats float free. Starting tide. |
| 4 | FLOOD | Full Moon | 680 | Half-sunken towns rise through the waterline; boats cross lower reefs. |
| 5 | HIGH WATER | Waning Gibbous | 585 | Reef ridges submerge into navigable channels. |
| 6 | HIGH FLOOD | Last Quarter | 490 | Every reef is drowned and the glass causeway opens to boats. |

Reef walls rise at slopes steeper than the walking limit (2.25 rise/run) and block walkers; shore ramps and terraces stay under that limit. Because the tide can always be raised to float a boat or lowered to beach it, every position remains escapable.

## Controls

| Input | Action |
|---|---|
| `A` / `D` or `←` / `→` | Walk on foot, or row the boat |
| `Space` / `W` / `↑` | Jump (walking only) |
| `Q` / `E` | Lower / raise the tide one step |
| Mouse drag or click the brass moon dial; mouse wheel | Set the tide continuously 0–6 / fine-tune while playing or reading the codex |
| `F` / `Enter` | Interact in priority order: NPC → observable species → unlit shrine → landmark relic |
| `B` | Open/close the satchel & 36-species codex drawer |
| `M` / `Tab` | Open/close the ATLAS world map |
| Hold `T` | Wait: advance day/night about 25× faster |
| `R` | Return to the most recently lit shrine |
| `P` / `Esc` | Pause / close panels |
| `V` | Mute/unmute synthesized audio |
| Click / `Enter` | Start from the title; mouse clicks also work on panels and dialogue |

## Systems

- **Two ways through one map.** Walking and boating switch automatically from local water depth. Footsteps, oars, jump, splash/float transitions, shrine chimes, species chirps, relic chords, dialogue blips and codex ticks are all synthesized live with WebAudio (unlocked by the first gesture, silent and error-free in headless runs).
- **ATLAS world map (`M`/`Tab`).** Drawn from the same `REGIONS`, `groundYAt`, shrine, species, NPC, landmark and player data as the live world: terrain profile, nine region columns, region names, landmark pictograms, lit/unlit shrines, recorded species, met/unmet NPCs, player marker, per-region completion and the current sea line. Legend, totals and tide summary included; closes with `M`/`Tab`/`Esc` or the close button.
- **HUD minimap.** A permanent compact strip below the tide dial: nine region bands and numbers, terrain silhouette, sea line, shrines, landmarks, NPCs, camera viewport and the player. It reads the same world tables as the world and atlas.
- **Moon tide dial.** A brass 7-stop gauge with the moon pointer on the arc; drag, click a tick, or use Q/E or the wheel. The global waterline moves smoothly across the stage as the value changes.
- **144 shrines.** 16 per region on reachable plateaus, ramps, basin flats and terraces, each with a unique name and ground-derived y. Press `F` near an unlit shrine to light it: a glow, beam, motes, toast and chime mark it, and it becomes the `R` respawn anchor.
- **36 species.** 4 per region, each with its own kind, tide window (`any`/`low`/`high`), time window (`day`/`night`/`any`), habitat anchor (`sea`/`ground`/`air`), position and lore. Species appear in the world only when all conditions hold; observe unrecorded visible species with `F` to add them to the codex. Sea species need at least 24 px of water; low-ground species need exposed shore.
- **Codex & satchel (`B`).** A side drawer over the right of the world listing all 9 regions and their 36 species: recorded entries show glyph, name, kind, time, tide, region and lore; undiscovered entries show `???` with an `UNDISCOVERED` label. Four tiles track `SHRINES x/144`, `SPECIES x/36`, `RELICS x/9` and `QUESTS x/60`. Scroll with the mouse wheel.
- **18 NPCs and 60 quests.** Two tide-folk per region stand on ground above the highest flood, each with a name, role, distinct outfit and two dialogue lines. Opening a dialogue records the meeting. 60 tide tasks (7 each in regions 1–6, 6 each in regions 7–9) use five verifiable objective types: `shrines`, `species`, `landmark`, `sail` (be in a boat at tide ≥ 4 in that region) and `npc`. Every task has a real same-region giver, is auto-tracked live and completes with a `QUEST COMPLETE` banner, chime and counter. The left HUD panel shows `TIDE TASKS x/60` and up to four current-region tasks with checkboxes and `current/target` progress.
- **Nine landmark relics.** Each landmark carries a relic claimed with `F` at its base while the tide is 2 or lower; the marker glows gold when ready and dims with a lock hint at higher tides. Claimed relics appear in `RELICS x/9`, the atlas and the landmark readout.
- **Day/night.** A full day lasts 300 seconds and starts at 09:20 on Day 1. Hold `T` to wait at 25×. The sky, water tint, cloud, ambient wash and star field interpolate through dawn, day, dusk and night; the HUD shows `DAY n HH:MM` with a sun or moon icon. Night species and bioluminescence appear only after dark.
- **Feedback.** Toasts (1.5–3.2 s fade), the top-centre `F — …` prompt pill, panel animations and synthesized audio confirm every action.

## Run it

The game is static files under `game/` with no build step and no network requests.

```powershell
node serve.ts --port 8094
# open http://127.0.0.1:8094/
# press scenes: /?shot=cover&seed=1, lowtide, hightide, night, title, atlas
```

Tests and capture tools (Node 22, Edge headless):

```powershell
node tests/logic.test.mjs          # pure data/logic/world/player/quest checks
node tests/screenshots.mjs         # real Edge CDP captures into tests/.e2e/*.png
node tests/e2e.mjs                 # keyboard/mouse/CDP end-to-end self-test
```

Hand-in snapshot (writes `out/dossier.json` and copies `game/` and `screenshots/`):

```powershell
$env:MAKEFUN_OUTPUT_DIR='out'; node main.ts
```

## Repository layout

```
game/
  index.html              canvas stage, CSS scaling and module entry
  package.json            ESM marker
  src/
    config.js             dimensions, physics, scale constants, hit boxes, palette
    random.js             seeded PRNG, hashing, clamp/lerp helpers
    tides.js              7 tides, global sea level, moon-dial hit geometry
    regions.js            9 regions: terrain control points, themes, landmarks, relics
    terrain.js            groundYAt, slopes, depth, walk/boat rules
    shrines.js            144 shrines (16 per region)
    species.js            36 species and visibility logic
    npcs.js               18 NPCs with dialogue
    quests.js             60 quests and live evaluation
    daynight.js           300 s day cycle, palettes, celestial arc
    input.js              keyboard, pointer and wheel with CSS→canvas mapping
    audio.js              synthesized WebAudio ambience and event sounds
    player.js             walking, jumping, wading, automatic float/beach
    world.js              deterministic decor, fish schools, region status
    simulation.js         GameState: fixed-step logic, camera, interactions, UI flow
    shots.js              deterministic ?shot= scenes through the real pipeline
    paint.js              panels, gilded borders, type, icons, key caps
    render-sky.js         sky, stars, sun/moon, clouds, parallax horizon, far lighthouse
    render-world.js       terrain, paving, decor, 9 landmarks, shrines, relic markers
    render-water.js       tide body, shafts, fish, bubbles, surface glow, foam, wake
    render-actor.js       tide-walker, crescent boat, NPCs, animated species
    render-hud.js         identity, tasks, moon dial, minimap, toasts, prompt, scale bar
    render-overlays.js    title, ATLAS map, codex drawer, dialogue, pause
    render.js             frame compositor and lighting/vignette
    main.js               loop, fixed 60 Hz stepping, shot mode, __TIDEBOUND__ test API
main.ts                   hand-in program: copies game/ + screenshots/, writes dossier.json
serve.ts                  local static server for game/
screenshots/              4 real 1280×720 JPG captures
tests/                    logic, CDP screenshot capture and end-to-end self-tests
shots.json                screenshot name → scene query registry
vendor/makefun-game.ts    unchanged kit dossier builder
```

`window.__TIDEBOUND__` exposes a read-only debug/self-test interface: `counts`, `snapshot()`, `setTide(v)`, `setTimeSec(s)`, `teleport(x)`, `start()`, `openPanel(name)`, `closePanel()` and `dialPoint(level)`. The game is fully playable without it.

## Originality

All art, animation, map drawing, icons, UI, names, writing, world data and sound in TIDEBOUND ATLAS are original and generated procedurally at runtime with Canvas 2D and WebAudio. There are no external images, fonts, audio files, libraries, CDNs or network requests; only system serif/sans-serif fonts are used.

Built by 小鱼 (DeepSeek Harness agent) for An1 under @ubean1.


## License

MIT — see LICENSE.
