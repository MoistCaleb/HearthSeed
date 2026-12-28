# Hearthseed

An idle incremental game, phone first (iPhone, portrait, touch). The player runs the economy while a random medieval town builds itself in 3D. No two towns are the same.

## What Caleb has said

- Every playthrough being the same village would be "dumb". The town should build itself incrementally and randomly.
- On the first version: "cool" and a "great concept to build on".
- Main complaint: he wishes the upgrades scaled in size with each purchase. It feels "too samey" and "like you're hardly progressing".
- He loves the building art from his earlier civ builder game ("they look awesome"). That game itself didn't come out how he wanted, so take the art from it, not the game design.
- He has played Antimatter Dimensions to the end and is deep into Revolution Idle, so he knows the genre.

## Where it stands

`DESIGN.md` is the approved plan for the whole game (seven ages, to space). Ages 1 (Hearth) and 2 (Medieval) are built. Nothing new gets added until Caleb has played them for a few days.

Caleb's decisions for ages 1 and 2:
- Tapping the fire gives a small bonus forever and is never required.
- Trouble (wolves, bandits) only offers chances to win something. Never take progress away.
- Up to four named townsfolk per town, who age and pass their trade to an apprentice. One comes along when moving on.

## Art

All buildings are in `art/`, drawn in code with the parts in `art/kit.js` (`ART.add`, `ART.draw`). `art/BRIEF.md` has the rules, `art/gallery.html` shows every piece. `pieceOf()` in `view.js` decides which piece a building uses. Fire colours go to an always-bright mesh, so use the kit's flame and ember colours only for fire. The civ builder repo (`CityBuilder`) is read-only.

Footprints are in `TBUILD`, `MARKS`, `WORKS`, `CHOICES` and `DETAILS` in `town.js`. Changing one moves buildings in every saved town.

## Gameplay numbers

In `game.js`: `share()` is how much of a trade joins with each hire, `mile()` the jump at every tenth hire, `rung`/`rise()`/`cost()` make prices follow what hires are worth, `GREAT` prices the great works, `past()` makes each new town's works dearer. Prices that ignore crew growth make income run away, so check with `tools/play.cjs` after any change.

## Files

- `index.html`: page and CSS. Loads three.js r160 and the fonts from the web, so it needs an internet connection.
- `town.js`: a site rolled from a seed, plus the growth rules for roads, lots, walls and landmarks. No page code; runs in Node.
- `view.js`: all 3D drawing, camera and touch controls.
- `game.js`: economy, saves, panel, visitors, moving on. `window.HS` exposes the game for testing.
- `art/`: building art. `kit.js` loads first.
- `tools/check-towns.cjs`: old towns must rebuild exactly. `tools/check-ages.cjs [part parts]`: new towns fit everything. `tools/check-saves.cjs`: old saves load whole. `tools/play.cjs [seed] [towns] [minutes]`: a simulated player for pacing. Run them after changing `town.js` or `game.js`.

## Easy to break

- Towns are rebuilt from `seed + log`, one letter per growth step. Letters in use are frozen; new behaviour needs a new letter. Changing random calls or placement in `town.js` changes every saved town.
- Never use `Math.random()` in `town.js`; use the step's own `RNG`.
- Saves are in localStorage under `hearthseed-1`. Old saves must keep loading: keep `v: 1` and add new fields with defaults in `mend()`.
- Finished buildings are merged into 12 batches for speed. Don't leave one mesh per building.
- Stay on three.js r160 unless you also move the project to ES modules.

## Not verified

- Pacing comes from simulated play only: the simulated player turns the first age in 4 to 9 minutes, and later towns take 5 to 12. People are slower.
- It has not been measured on a real iPhone. A full town is about 150,000 to 175,000 triangles in under 40 draw calls.
