# Hearthseed

An idle incremental game, phone first (iPhone, portrait, touch). The player runs the economy while a random medieval town builds itself in 3D. No two towns are the same.

## What Caleb has said

- Every playthrough being the same village would be "dumb". The town should build itself incrementally and randomly.
- On the first version: "cool" and a "great concept to build on".
- Main complaint: he wishes the upgrades scaled in size with each purchase. It feels "too samey" and "like you're hardly progressing".
- He loves the building art from his earlier civ builder game ("they look awesome"). That game itself didn't come out how he wanted, so take the art from it, not the game design.
- He has played Antimatter Dimensions to the end and is deep into Revolution Idle, so he knows the genre.

## Art: use the civ builder repo

Caleb is giving you access to his civ builder repo. Its building art is the look he wants here. The buildings in this project were drawn from scratch without seeing that art, so treat them as placeholders.

1. Look through the civ builder repo first and list every building art piece: file or function, format (code-drawn, sprite, SVG, 3D model), size, and viewing angle.
2. Report what you found and how it could fit before changing anything. This game is 3D with a camera that spins and zooms. If the art is flat, that is a real decision for Caleb: rebuild the designs in 3D, or change this game to a fixed camera so the art can be used as is.
3. Treat that repo as read-only. Copy what you need into this project.
4. Keep the variety. Towns differ by climate, wall and roof colours, and building level, so the art needs to be recolourable or come in several versions.

Where buildings are drawn now, all in `view.js`:
- `house()`: homes at 5 levels: hut, cottage, timber house, stone house, grand house
- `trade()`: woodcutters' yard, field, windmill, smithy, market, masons' yard, chapel
- `mark()`: 12 landmarks: cathedral, keep, great oak, standing stones, lighthouse, domed baths, giant's head, observatory, walled garden, old aqueduct, clock tower, stranded ship

Footprints (width, depth) are in `TBUILD` and `MARKS` in `town.js`. Fit new art to those sizes. Changing a footprint moves buildings in every saved town.

## Gameplay: make each purchase feel bigger than the last

Why it feels flat: each hire adds exactly 1 to a trade however many have been bought, and the only jump is x2 every 10th hire. The town grows from total coin earned, so most purchases change nothing visible.

Ideas, none decided yet:
- Growing crews: hire 1, then 5, then 40, with the gain shown on the button.
- Each purchase visibly enlarges that trade's own building.
- Milestones that escalate in place of a flat x2.
- New mechanics that unlock over time.

Offer Caleb options and let him pick before coding. The relevant functions are `buy()`, `cost()` and `calc()` in `game.js`.

## Files

- `index.html`: page and CSS. Loads three.js r160 and the fonts from the web, so it needs an internet connection.
- `town.js`: a site rolled from a seed, plus the growth rules for roads, lots, walls and landmarks. No page code; runs in Node.
- `view.js`: all 3D drawing, camera and touch controls.
- `game.js`: economy, saves, panel, visitors, moving on. `window.HS` exposes the game for testing.

## Easy to break

- Towns are rebuilt from `seed + log`, one letter per growth step. Changing random calls or placement in `town.js` changes every saved town.
- Never use `Math.random()` in `town.js`; use the step's own `RNG`.
- Saves are in localStorage under `hearthseed-1`. Old saves must keep loading.
- Finished buildings are merged into 12 batches for speed. Don't leave one mesh per building.
- Stay on three.js r160 unless you also move the project to ES modules.

## Not verified

- Pacing comes from simulated play only: about 10 to 15 minutes to the first move.
- It has not been measured on a real iPhone. Large towns took 1 to 3 seconds to rebuild on the test machine.
