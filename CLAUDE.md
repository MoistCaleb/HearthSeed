# Hearthseed

An idle incremental game, phone first (iPhone, portrait, touch). The player runs the economy while a random medieval town builds itself in 3D. No two towns are the same.

## What Caleb has said

- Every playthrough being the same village would be "dumb". The town should build itself incrementally and randomly.
- On the first version: "cool" and a "great concept to build on".
- Main complaint: he wishes the upgrades scaled in size with each purchase. It feels "too samey" and "like you're hardly progressing".
- He loves the building art from his earlier civ builder game ("they look awesome"). That game itself didn't come out how he wanted, so take the art from it, not the game design.
- On the preview of ages 1 and 2: "it runs smooth" on his phone and "the map generation is nice". He wanted one hire per purchase (buying many that count as one felt "kinda weird"), a larger map, roads where they seemed to be missing, and a cinematic camera floating through the city. All four are built.
- He has played Antimatter Dimensions to the end and is deep into Revolution Idle, so he knows the genre.

## Where it stands

`DESIGN.md` is the approved plan for the whole game (seven ages, to space). Ages 1 (Hearth), 2 (Medieval), 3 (Renaissance, with voyages and research) and 4 (Industrial, with the railway) are built. Charters, oaths and the helpers oaths bring work across all of them. Next is the kingdom, a bigger reset.

Caleb's decisions for ages 1 and 2:
- Tapping the fire gives a small bonus forever and is never required.
- Trouble (wolves, bandits) only offers chances to win something. Never take progress away.
- Up to four named townsfolk per town, who age and pass their trade to an apprentice. One comes along when moving on.

## The Renaissance

- Starts from a finished minster (`reborn()`): coin and town stay, the seven old trades become one Old Town row that runs itself and lifts the Weavers, trades 7 to 11 take over.
- Its prices are in units of `run.unit` (what the town earned a second at the turn), and `run.lift` cancels the multipliers the town already had, so the age takes about as long in every town. Each earlier Renaissance makes it 3 times quicker.
- Voyages and research (`clocks()`) use real time, with no limit while away. Finds are `FINDS` in `town.js`, drawn in `art/finds.js`; `S.logbook` is kept for good, and finished collections pay everywhere.
- Homes can make way for big buildings from this age on (`room()`, `raze()`). The four oldest never do.

## The Industrial age and the railway

- Starts from a finished exhibition hall (`steam()`), the same way as `reborn()`: trades 12 to 16, prices in `run.unit4`, `run.lift4`, `run.oldLaws4`. Old Town is then everything before (`old()`).
- Income must never fall when an age turns. Townsfolk move to the new trades, so `hold()` leaves Old Town what they gave it.
- `run.rail`: `built` (stations), `line` (their order), `s`, `dir`, `wait` (the train). Stops 0 to 4 are the trades, 5 is Old Town. `Town.rail(ids)` finds the way through the streets; `hops()` gives each pair's distance, link and pay. Close stations lift both trades (`linkOf()`), far ones pay coin on arrival (`payOf()`). Away or in big steps, `trains()` uses the average, `railPay()`.
- Short lines should grow faster and long ones pay more at once. Check both with `tools/play.cjs`.
- Three charters (`age: 4` in `LAWS`) only turn up after the first Industrial town.
- In `view.js`, `V.rail()` lays the track and `V.trains()` moves the trains; `ride()` is the shot from behind the train. Town letters: `W` turns the age, characters 0xD0 to 0xD5 place stations.

## Charters and oaths

Caleb said the game "feels shallow" after the Renaissance; charters and oaths are the answer, with the railway after that.
- `laws.js` holds the names, words and strengths (`LAWS`, `LAW`, `OATHS`). What each does is in `game.js`, looked up with `law('id')` (how many copies are in force) and `oath('id')`.
- A charter must change a rule and carry a cost or a condition, never be a plain bonus. An oath can be set aside at any time without losing anything.
- `S.laws` are owned, `S.run.laws` signed (3 slots, more at 2 and 5 oaths kept), `S.drafts`/`S.offer` the picks waiting. `R.oldLaws` freezes the charters a town turned with, because Old Town's strength is priced into `run.unit`: read `law(id, i)` with the trade number for anything that changes a trade.
- `flow()` is income right now, with the charters that change by the second (`tide()`); `rate()` leaves those out.

- Helpers (`HELPERS` in `laws.js`) join by the number of different oaths kept. Orders are in `S.help`, read with `order(id, key)`. `auto()` does all automatic hiring, `fits()` keeps the foreman's shape and must never let a trade nobody can afford hold up the rest. `pass()` runs ships for the harbourmaster while away; `away()` swaps in the clerk's charters.
- Never redraw a whole tab on a timer or from `say()`: it swallows taps. Update the one element, as `tick()` does.

## Art

All buildings are in `art/`, drawn in code with the parts in `art/kit.js` (`ART.add`, `ART.draw`). `art/BRIEF.md` has the rules, `art/gallery.html` shows every piece. `pieceOf()` in `view.js` decides which piece a building uses. Fire colours go to an always-bright mesh, so use the kit's flame and ember colours only for fire. The civ builder repo (`CityBuilder`) is read-only.

Footprints are in `TBUILD`, `MARKS`, `WORKS`, `CHOICES` and `DETAILS` in `town.js`. Changing one moves buildings in every saved town.

## Gameplay numbers

In `game.js`: a purchase is always one hire. `share()` is how much better it makes the whole trade (`skill()` adds them up), `mile()` the jump at every tenth hire, `rung`/`rise()`/`cost()` make prices follow what hires are worth, `GREAT` prices the great works, `past()` makes each new town's works dearer. Prices that ignore crew growth make income run away, so check with `tools/play.cjs` after any change.

## Files

- `index.html`: page and CSS. Loads three.js r160 and the fonts from the web, so it needs an internet connection.
- `town.js`: a site rolled from a seed, plus the growth rules for roads, lots, walls and landmarks. No page code; runs in Node.
- `view.js`: all 3D drawing, camera and touch controls.
  `V.fly()` is the floating camera: a run of shots (`drift`, `street`, `circle`) with fades between.
- `laws.js`: the charters and oaths, in words and numbers.
- `game.js`: economy, saves, panel, visitors, moving on. `window.HS` exposes the game for testing.
- `art/`: building art. `kit.js` loads first.
- `tools/check-towns.cjs`: old towns must rebuild exactly. `tools/check-ages.cjs [part parts]`: new towns fit everything. `tools/check-saves.cjs`: old saves load whole. `tools/play.cjs [seed] [towns] [minutes]`: a simulated player for pacing; `ren 240` at the end plays on into the Renaissance for 240 minutes, and `ren 480 short 240` (or `long`, `none`) then plays the Industrial age. Run them after changing `town.js` or `game.js`.

## Screen

Caleb plays on the unfolded inner display of an iPhone Duo as a Home Screen app: 951 × 669 landscape, with the clock and battery floating over the top right corner (about 75 × 115). The page uses the whole screen (`viewport-fit=cover`), so everything near an edge needs `env(safe-area-inset-*)`. From 720 wide the panel sits on the left, 300 wide; he wants the town as large as possible. Folded (about 466 × 686) and other phones are portrait with the panel below. Folded, the clock and battery cover the top right corner, about 76 × 185, and the safe-area insets don't report it, so `index.html` keeps clear by screen size.

## Going live

Pushing to `main` puts the game on https://moistcaleb.github.io/HearthSeed/ (`.github/workflows/deploy.yml`). GitHub lets phones keep a page for 10 minutes, so the workflow stamps each version and `fresher()` in `game.js` moves to the newest one when the game opens or comes back into view. A new top-level file must be added to the workflow's copy line.

## Easy to break

- Towns are rebuilt from `seed + log`, one letter per growth step. Letters in use are frozen; new behaviour needs a new letter. Changing random calls or placement in `town.js` changes every saved town.
- Never use `Math.random()` in `town.js`; use the step's own `RNG`.
- New towns have `run.map: 4`: the rules of 3, but two bridges never leave one corner side by side (`fan()`). `pairs()` in `view.js` tidies such bridges in older towns without moving anything.
- `run.map: 3`: the rules of 2, plus `escape()`, which gets boxed-in towns growing again.
- Towns since the roads update have `run.map: 2` or more (site `v2`): radius 76 instead of 60 (`town.rad`), side streets, joined-up streets, paths to doors. Towns without it must keep the old rules, so guard any change with `S.v2`.
- Saves are in localStorage under `hearthseed-1`. Old saves must keep loading: keep `v: 1` and add new fields with defaults in `mend()`.
- Finished buildings are merged into 12 batches for speed. Don't leave one mesh per building.
- Stay on three.js r160 unless you also move the project to ES modules.

## Not verified

- Pacing comes from simulated play only: the simulated player turns the first age in 4 to 9 minutes, and later towns take 5 to 12. People are slower. In the Renaissance the simulated player, who never looks away, finishes the exhibition hall in roughly 2 to 6 hours. In the Industrial age it meets all five trades in 20 to 60 minutes and needs more than 3 hours for the power station.
- Frame rate on the iPhone has not been measured, only that the preview felt smooth (145,000 to 175,000 triangles). The wider map is 190,000 to 235,000 in under 40 draw calls.
