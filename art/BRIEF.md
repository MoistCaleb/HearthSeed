# Art brief

Buildings for Hearthseed, an idle game where a town grows by itself in 3D on a phone. Read `DESIGN.md` sections 8 and 9, then `art/kit.js` in full.

**The look:** the civ builder's buildings, which Caleb loves: a hand-made model village with steep layered roofs, dark timber frames on lime-washed walls, stone footings, and small signs of work around each building. The originals are in `/home/user/CityBuilder/src/render/` (`houses.ts`, `kit.ts`, `kit/*.ts`). Read the ones for your pieces. **Never change anything in that folder.** They are far too detailed for us, so keep their shapes, proportions and character, and rebuild them with our kit.

**What matters most**
1. A strong, different outline for each piece. It's usually seen small, as in the bottom row of the preview, so it must be recognisable by outline and colour blocks.
2. It still looks lovely zoomed in. Every piece needs one or two delightful details that say what goes on there.
3. Tiers of one trade should look like the same business growing: bigger, taller and richer each time.
4. Sites must look different. Use the colours in `o` (`o.wall`, `o.wood`, `o.stone`, `o.lo` and `o.hi` roofs, `o.tint`, `o.accent`, `o.clime`), and vary shapes with `o.r()`.

**Rules**
- Write only your own file, `art/<file>.js`, as one `{ ... }` block using `ART.add(name, { age, w, d, budget, draw(g, o) {...} })`. See `art/homes-hearth.js` for the pattern. Put your own helper functions inside your block. Don't edit the kit, gallery, tools or other people's files; if the kit has a bug, work around it and report it.
- Coordinates are metres. +z faces the street, so the door and best side go there. y = 0 is the ground at the centre.
- Stay inside the lot, w × d. Roof eaves may poke out by up to 0.45.
- The ground can slope. Anything standing on it must start at `o.base` (footings do) or follow `o.H(x, z)`. Never leave corners floating: the heath column in the preview slopes, so check it.
- Stay in budget; under is better. Timbers on walls are `K.strip` (2 triangles). Leave out anything smaller than about 0.08 and anything nobody can see. Don't sink faces into the same plane as others, as they flicker; offset by 0.02 or more.
- Only `o.r()` for randomness, never `Math.random()`. Call it a fixed number of times where you can.
- `g.win(face, s, y, off, w, h, frame)` makes windows that glow at night. `g.win` and `g.door` are centred on the origin, so use `K.at` to move them. Use at most about 12 windows, more on great works.
- Chimneys and fires call `K.smoke`.
- Pieces with stages use `o.stage` (0 and up; 9 means finished): scaffolding and part-built walls first, each stage clearly further along.
- Plain JavaScript for a classic script tag: no modules, no imports. Must run in iPhone Safari.
- Don't commit, push, install anything or start servers. Other agents are working in this same folder.

**How to check your work**
```
THREE_JS=/tmp/claude-0/s/613614067798/scratchpad/t160/node_modules/three/build/three.min.js \
  node tools/shoot.cjs <file> /tmp/claude-0/s/613614067798/scratchpad/art/<file> [piece or piece@stage ...]
```
Then open the PNGs with the Read tool. Top row front, middle row back, bottom row at game distance. Columns: meadow, snow, dry gold, sloping heath. Look hard and fix what's ugly, floating, see-through, flickering or unclear. Expect at least three rounds per piece. You're done when the script prints `ok` for every piece and you'd be proud to show each one.

**Report back** in under 150 words: each piece with its triangle count, anything you're not happy with, and any kit problems.
