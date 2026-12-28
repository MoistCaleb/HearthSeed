# Art brief: ages 3 and 4

Read `art/BRIEF.md` first. All its rules on colours, lots, slopes, budgets, randomness, quality and reporting still apply, except what this page changes. Then read `art/kit.js` and `art/kit2.js` in full, and look at `art/homes-medieval.js` for the pattern.

There are no originals to copy this time. These buildings must look like the next chapters of the same hand-made model village: chunky, flat-shaded, slightly crooked and cosy, never realistic or grey.

**Renaissance (age 3).** Wealth and learning arrive. Warm stucco, pale stone trim, arcades, round-headed windows, shutters, low tile roofs, copper-green domes, statues, cloth awnings, clipped trees in tubs. Colours from `K.late(o)`: `stucco`, `stucco2`, `trim`, `tile`, plus `C.copper`, `C.marble`.

**Industrial (age 4).** Noise, smoke and pride. Patterned brick with pale bands, slate, smokestacks, sawtooth and glass roofs, painted ironwork, wheels, pipes, coal, rails. Colours: `brick`, `brickDark`, `brickTrim`, `slate`, `iron`. Keep it cheerful: bright paintwork, brass and glowing windows. Orange fire and molten metal use `C.ember` and `C.flame`, which glow at night. Use them for nothing else.

**Both**
- Don't make everything the same height or shape. Within one trade the three tiers should be recognisable as one business growing, but each needs its own outline: -1 a workshop, -2 a proper business, -3 the best in the land.
- Suggested heights: homes 5 to 9, trades 5 to 10, smokestacks up to 14. Only great works go past 16.
- Every piece looks good from all sides; the camera spins. Give backs a few windows or some life.
- `-extra` pieces are little free-standing things for the streets.
- Snow: `K.hip`, `K.roof`, `K.cone`, `K.dome`, `K.mansard`, `K.sawtooth` and `K.vault` do it themselves. If you draw your own roof, put `#eef3f6` on its upper part when `o.snow`.
- Rails are always `K.track` with the .9 gauge, top of rail at about .15.
- Buildings must stand on dry land even if they belong by water; the game puts them near it when it can.

**Checking.** Use this in place of the command in BRIEF.md. It waits for a free turn, as over twenty agents share the machine:
```
/tmp/claude-0/s/613614067798/scratchpad/shoot.sh <file> [piece or piece@stage ...]
```
Pictures land in `/tmp/claude-0/s/613614067798/scratchpad/art34/<file>/`. Name just the pieces you changed. `art/kit2-demo.js` shows most of the new parts in use. Keep any scratch files in `/tmp/claude-0/s/613614067798/scratchpad/art34/<file>/`.

## Pieces (w × d, triangle budget)

Home lots roll their own size: `size: lot` with `const lot = r => [2.4 + r() * 1.2, 2.8 + r() * 1.3]`. Double lots (two old lots joined): `const wide = r => [5.2 + r() * 1.4, 3 + r() * 1.2]`. Homes are the commonest thing in town, so vary them with `o.r()` and stay light.

| File | Pieces |
|---|---|
| homes-renaissance | ren-house, ren-shop, ren-tall, ren-gable (lot, 550; stepped or curly gable for the last), ren-palazzo, ren-villa (wide, 900) |
| weaver | weaver-1 dye yard with vats and drying cloth, weaver-2 loom house, weaver-3 silk hall (6×5, 1200), weaver-extra (2.2×2, 220) |
| shipwright | shipwright-1 boat shed with a rowing boat, shipwright-2 yard with a ribbed hull, shipwright-3 great slipway with a nearly finished ship (9×7, 1500), shipwright-extra (2.4×2.2, 220) |
| printer | printer-1 press shop, printer-2 printing house with sheets drying, printer-3 publisher with a big sign (5×5, 1200), printer-extra (2×1.8, 220) |
| banker | banker-1 money changer, banker-2 counting house, banker-3 domed bank (6×6, 1300), banker-extra (1.8×1.8, 220) |
| architect | architect-1 drawing office with models, architect-2 builders' yard with a treadwheel crane, architect-3 academy with a dome or tower (6×6, 1300), architect-extra (2×2, 220) |
| exhibition | exhibition-hall, the great work that ends the Renaissance: a huge palace of glass and iron rising out of a stone arcade (12×16, 3800). Stages 0 to 4, then finished |
| port | customs-house 7×6, port-warehouse 6×7, harbour-crane 4×5, fish-market 7×5, sailors-inn 5×5 (1200 each, crane 700), quay-stack 2.4×2 (220) |
| university | college 10×10 around a quad (2200), library 7×8 with a rotunda (1500), anatomy-theatre 6×6 (1200), botanic-garden 7×6 with a glasshouse (1200), scholar-statue 1.4×1.4 (220) |
| banking | exchange 9×7 (1600), bank-palace 7×7 (1500), mint 5×6 (1200), strongroom-tower 4×4 (900), coin-fountain 2.4×2.4 (300) |
| hillfair | playhouse 8×8, a round timber theatre (1600), balloon 6×6, a hot-air balloon tethered in a field (900), carousel 5×5 (1000), puppet-stage 3×3 (500), fair-tents 7×6 (1000) |
| streets-renaissance | hearth-4, the hearth as a fountain square with the fire still burning at its heart (3.8×3.8, 700), lamp-3 (1×1, 150), coach with horses (1.6×3.4, 350), statue (1.4×1.4, 220), topiary (2×1.4, 160), sundial (1.4×1.4, 160), book-stall (2.2×1.6, 220), market-cross (2.2×2.2, 300), sedan-chair (1.2×2.2, 200), orange-trees (2.2×1.4, 200), galleon (floats on water: y = 0 is the waterline, 3×8, 900), ren-wall, ren-gate, ren-bastion (see `art/walls.js`: same names' roles, sizes and rules as stone-wall, stone-gate, stone-tower) |
| homes-industrial | ind-terrace, ind-corner (a corner shop), ind-tenement, ind-narrow (lot, 550), ind-row, ind-mansion (wide, 900) |
| miner | miner-1 small shaft with a hand winch, miner-2 colliery with a winding wheel, miner-3 great pit with twin wheels and rail wagons (7×6, 1400), miner-extra (2×2, 220) |
| millhand | millhand-1 water-powered workshop, millhand-2 brick mill, millhand-3 giant many-windowed mill with a smokestack (7×6, 1400), millhand-extra (2.2×2, 220) |
| railway | railway-1 halt with a handcar, railway-2 country station with a small engine, railway-3 town station with a clock and glass canopy (9×6, 1600), railway-extra (2.2×2, 220) |
| engineer | engineer-1 inventor's shed, engineer-2 engine works, engineer-3 hall with a giant beam engine you can see working (6×6, 1400), engineer-extra (2×2, 220) |
| industrialist | industrialist-1 office over a workshop, industrialist-2 head office, industrialist-3 headquarters with a corner tower (6×6, 1400), industrialist-extra (2×2, 220) |
| power-station | power-station, the great work that ends the Industrial age: a brick cathedral of power with four great stacks and glowing halls (12×16, 3800). Stages 0 to 4, then finished |
| steel | blast-furnace 7×8, steelworks 10×8 with molten metal pouring, rolling-mill 8×6, ore-gantry 6×5 (1600 each), slag-heap 3×3 (250), steel-gate 3×1.4, the works' entrance arch (300) |
| milltown | great-mill 10×8 (1800), weaving-shed 9×8 (1500), cloth-market 7×6 (1300), canal-wharf 7×5 (1200), workers-hall 6×6 with a big clock (1300), bale-cart 1.4×2.4 (220) |
| railhub | grand-station 11×12 with a glass train shed (2600), roundhouse 9×9 (1700), signal-box 3×3 (600), goods-shed 8×6 (1300), water-tower 3×3 (600), railway-hotel 7×6 (1500) |
| streets-industrial | hearth-5, the hearth as an iron-and-stone monument with an ever-burning flame (3.8×3.8, 700), lamp-4 gas lamp (1×1, 150), post-box (1×1, 100), bandstand (3.4×3.4, 450), street-clock (1×1, 180), poster-column (1.2×1.2, 180), coal-cart (1.4×2.4, 240), penny-farthing (1.6×.9, 180), drinking-fountain (1.4×1.4, 200), pretzel-cart (1.4×1.8, 220), iron-bench (1.9×1, 140) |
| rolling | for things that move on tracks, streets and water; drawn facing +z, wheels at y = 0 unless noted: engine-1 a small early engine, engine-2 a big express engine (1.4×4.4, 600), carriage, coal-wagon, van (1.4×3.4, 300), horse-tram (1.6×4, 450), steam-lorry (1.5×3.2, 350), steamship, tugboat, barge (float: y = 0 is the waterline; 3×9 1000, 1.8×4 450, 1.8×6 400), airship (y = 0 is its lowest point, 3.5×9, 700). Also track pieces, d is the length along the line: rail-track 1.6×4 (180), rail-viaduct 2.4×6 with arches, deck 3 above the ground (500), rail-bridge iron truss 2.4×8, deck at 1.2 (600), level-crossing 3×4 (300) |
