# Portmanteau Pantry

[![make.fun · build-a-word-game-people-want-to-play](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/homsinsahaja/portmanteau-pantry/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/homsinsahaja/portmanteau-pantry/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

An entry in [make.fun's "Build a Word Game People Want to Play" bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01) — a cozy cafe word game about portmanteaus. Customers arrive with a craving described in words; your pantry holds ingredient words, and only one pair blends into the dish they want.

## The wordplay twist

Every dish is a **portmanteau**: two words blended into one. BREAKFAST + LUNCH = BRUNCH, CROISSANT + DONUT = CRONUT, SPOON + FORK = SPORK. The customer never names the dish — they describe it ("a funny show about everyday life, same couch every week"), and you have to find the two pantry words that blend into it. Twenty real blends on the menu, shuffled into a fresh 8-customer shift every game, with six decoy words in every pantry so guessing is not free.

## How to play

Open `game/index.html` in a desktop browser (Chrome). No server needed, no
network requests — everything is local, all art drawn on canvas.

- **Click a tile** or press **1–8** to pick it · pick **two** words, then **Enter** (or the SERVE button) to serve the blend
- **Type letters** to filter the pantry · **Backspace** clears the filter
- **H** shows the how-to-play panel · **R** restarts the shift · **Esc** closes the panel

## A shift

Serve 8 customers before your 3 hearts run out. A right blend serves the dish: 100 points, plus a combo bonus for serving in a row, plus a bonus for serving while the customer is still patient. A wrong blend costs 1 heart and breaks the combo. A customer whose patience bar empties storms off hungry — also 1 heart. The day ends with a results table: score, dishes served, best combo, and a rank from Dishwasher up to Head Chef.

## What's inside

- `game/index.html` — canvas, HUD and screens
- `game/src/` — the game, plain ES modules:
  - `config.js` — canvas, palette, scoring and ranks
  - `words.js` — the menu: 20 portmanteau dishes and the pantry builder
  - `world.js` — the day shift: customers, patience, hearts, scoring
  - `layout.js` — pantry grid and button geometry shared by input and render
  - `input.js` — keyboard and mouse
  - `render.js` — the cafe: customer, speech bubble, pantry tiles, results
  - `rng.js` — seeded RNG so staged shots reproduce exactly
  - `shots.js` — the three screenshot scenes, played by the real rules
  - `main.js` — boot and the one loop
