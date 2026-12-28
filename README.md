# 🥚 Egg Clicker 3D — Francis the Rooster's Farm

An incremental clicker set on a floating island, in real-time 3D. Tap Francis, grow the farm, and keep it standing when the sky turns black.

Vanilla HTML, CSS and JavaScript: no build step, no server, no model files. Every character, building and cloud is sculpted in code at start-up, and every sound effect is synthesised. Open `index.html` through any web server, or play on GitHub Pages.

---

## How to play

The **home screen** shows your own farm, live, exactly as you left it. It has *Play / Resume*, *New game* (with a confirmation), *Connect wallet* (🔒 / 🔓) and the 🇫🇷 / 🇬🇧 switch.

1. **Tap Francis** to lay eggs. Tapping fast raises the **combo** up to ×5 and fills the **fever** gauge.
2. **Fever** (10 s): clicks ×3, production ×2, more golden eggs, and Francis turns to gold.
3. **Buy farm items**: they lay eggs on their own and appear on the island.
4. **Cock-a-doodle-doo**: when the megaphone is charged, the shock wave gives production ×3, hits every threat at once and takes 3 hits off every repair.
5. **Watch the sky**: storms damage buildings, and a damaged building stops producing until you tap it back into shape.
6. **Prestige** from 1 B eggs: start over with Golden Feathers, +2 % each, forever.

| Control | Action |
|---|---|
| Tap / click | Francis, buildings, clouds, foxes, moles, hens, falling crates… |
| Drag | Turn around the island |
| Pinch / wheel | Zoom |
| Keyboard | Space or Enter taps Francis, C crows |

---

## Weather

A weather front comes round every one to two minutes; the chip at the top left shows the next one and its countdown. In a new game the first two are always rain, then a thunderstorm.

| Weather | Effect |
|---|---|
| 🌧️ Rain | Coops and cooperatives ×2, Francis opens his umbrella |
| ⛈️ Thunderstorm | Automated farms, factories and labs ×2, but **lightning strikes buildings** |
| 🌪️ Tornado | Wrecks buildings on its path: tap it until it dissolves |
| 🧊 Hail | Big hailstones fall on the farm: break them in the air |
| ❄️ Snow | Clicks ×2 |
| 🌫️ Fog | Golden eggs 3× more frequent |
| 🔥 Heatwave | Chicks and hens ×3 |
| 🌈 Rainbow | All production ×2, often after a storm |
| 🌌 Aurora | Labs, stations, $FRANC and paradoxes ×2 (at night) |

### Lightning and repairs

- An angry cloud gathers above its target for a few seconds: **tap it enough times to disperse it** before it strikes.
- A building that is hit smokes, burns and produces **nothing**. The 🔨 bubble shows how many taps are left. Tap the bubble or the building.
- Once repaired it pays a bonus and is **shielded for 90 s**.
- Francis can be struck too: he is *supercharged*, clicks ×10 for a few seconds.
- Damage is saved with the game. After more than 10 minutes away, the farm has been repaired for you.
- Lab upgrades help: lightning rod, toolbox, storm insurance, worker chicks.

---

## Surprises

Golden hen · mole invasion · egg thief · UFO that abducts the cow · $FRANC Airlines crate (pick one gift out of three) · giant egg to crack (chick-Rex, phoenix or chicks) · star shower at night · **Baron Foxley** (*Baron Goupil* in French) and his bomber balloon.

**Fox raid** — each time the game is closed there is a 1-in-3 chance of flagging a raid. If you come back after 8 hours or more, production is halted until you choose: defend the farm yourself, call the hunter (10,000 eggs), or let them feast (−50 % of your eggs).

---

## Farm

Each purchase raises the price by ×1.15. Reaching **10, 25, 50, 100 and 200** of an item doubles its production each time.

| Item | Base cost | Eggs/s |
|---|---|---|
| Curious Chick | 15 | 0.1 |
| Laying Hen | 100 | 1 |
| Chicken Coop | 1,000 | 5 |
| Farm Cooperative | 10,000 | 25 |
| Automated Farm | 100,000 | 100 |
| Egg Factory | 1 M | 500 |
| Genetic Lab | 10 M | 1,000 |
| Orbital Station | 100 M | 10,000 |
| $FRANC Dimension | 1 B | 100,000 |
| Rooster Paradox | 100 B | 1 M |

- **Lab** — 27 upgrades: the 17 from the first version, 3 beaks that add a share of production to each click, and 7 tools for storms and surprises.
- **Quests** — three at a time, always renewed, with **31 trophies** at +1 % production each.
- **Francis** — 10 costumes to unlock, each with its own perk.
- **Stages** — the island changes over 9 stages, from *First Cock-a-doodle* to the *$FRANC Multiverse*.
- One game day lasts 10 real minutes. At night Francis dozes off if you leave him alone.

---

## Saving

Local only (`localStorage`), every 12 s, on each purchase and when the page is hidden or closed. Offline production is credited at 50 %, up to 8 hours.

**Saves from the first version carry over**: the key is still `francEC_v4`, with extra fields.

| Key | Content |
|---|---|
| `francEC_v4` | The game |
| `francCoqLang` | Language |
| `francFoxChance` | Fox raid flag |
| `ec_gfx`, `ec_sfx`, `ec_mus` | Graphics, sound effects and music settings |
| `flc_*` | Wallet status, written by the home screen |

---

## Trial and holder modes

| Mode | Limit | How |
|---|---|---|
| Trial | 10 minutes | Default |
| Holder 🪙 | None | A connected wallet holding $FRANC, checked by the home screen |

Trial time only runs while the game is on screen, and a new game does not reset it. Progress is always kept.

---

## Files

| File | Role |
|---|---|
| `index.html`, `js/home.js` | Home screen, wallet and holder check, live farm |
| `game.html`, `style.css` | Game page and interface |
| `js/core.js` | Maths helpers and the sculpting tool (`Geo`) |
| `js/gfx.js` | Renderer: light, shadows, bloom, adaptive quality, particles |
| `js/francis.js` | The rooster: model, animations, costumes |
| `js/world.js`, `js/buildings.js`, `js/critters.js` | Island and sky, buildings, animals and visitors |
| `js/weather.js`, `js/events.js` | Weather fronts and surprises |
| `js/game.js` | Economy, save, quests, trophies (`CFG` at the top) |
| `js/ui.js`, `js/icons.js`, `js/i18n.js`, `js/audio.js` | Interface, icons, FR/EN texts, sounds |
| `js/main.js` | Camera, input, main loop, start-up |
| `lib/`, `fonts/` | Subset of three.js, Lilita One and Outfit, with their licences |
| `v1/game.html` | The original 2D game, opened automatically when a device has no WebGL |

After editing a script or the stylesheet, bump its `?v=` number in `index.html` and `game.html`.

## LICENCE
© 2026 [$FRANC by FRANCIS LE COQ]. Tous droits réservés.

Ce jeu et son code source sont une création originale dans le cadre du projet $FRANC.
Le code est fourni à titre de consultation. Toute reproduction, redistribution,
modification ou réutilisation, totale ou partielle, sans autorisation écrite
préalable de l'auteur est interdite.

$FRANC / Le Coq Francis et leurs visuels sont des marques du projet.


© 2026 [$FRANC by FRANCIS LE COQ]. All rights reserved.

This game and its source code are proprietary works created for the $FRANC project.
The source code is made available for inspection purposes only. No part of this game, its source code, assets, or related materials may be copied, reproduced, distributed, modified, published, or otherwise reused without the prior written consent of the copyright holder.

$FRANC, Francis Le Coq, and all related names, logos, characters, and visual identities are trademarks and intellectual property of the project.
