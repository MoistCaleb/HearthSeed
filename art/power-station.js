// The great work that ends the Industrial age: a brick cathedral of power. Five building stages (o.stage 0 to 4), then finished.
// The dynamo wheel waits in the yard from the first day, is hoisted at stage 4 and becomes the rose window of the finished hall.
{
const K = ART.K, C = K.C, PI = Math.PI;
const F = .72, TX = 3.72, TZS = [1.3, -4.6], T1 = 8.5, T2 = 11, T3 = 11.9, TOP = 22, BX = 3.15, BZ0 = -5.1, BZ1 = 1.7, EV = 9, HX = 3.35, HZ = 5.75, SP = 5.7; // floor, towers, stacks, boiler house, turbine hall
const onGround = (g, o, x, z, a, f) => K.at(g, x, o.H(x, z), z, a, f);
const circle = (r, n, z, x = 0, y = 0, o = 0) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 2 * PI + o) * r, y + Math.sin(i / n * 2 * PI + o) * r, z]);
// Half-round outline: w wide, from y up to the spring line, then a semicircle
const round = (w, y, spring, z, n = 8, rise = w / 2) => { const p = [[w / 2, y, z]]; for (let i = 0; i <= n; i++) p.push([Math.cos(i / n * PI) * w / 2, spring + Math.sin(i / n * PI) * rise, z]); p.push([-w / 2, y, z]); return p };
// Lightning bolt, facing both ways, s metres tall, centred on x, y
const bolt = (g, x, y, z, s, h = C.gold) => { const q = (a, b) => [x + a * s, y + b * s]; for (const m of [1, -1]) for (const t of [[[.14, .5], [-.24, -.06], [.04, -.06]], [[.14, .5], [.04, -.06], [.1, .1]], [[-.1, -.1], [-.04, .06], [-.14, -.5]], [[-.04, .06], [.24, .06], [-.14, -.5]]]) K.face(g, t.map(v => [...q(...v), z + m * .03]), h, [0, 0, m]) };
const ladder = (g, a, b, w = .42) => { const X = Math.abs(a[0] - b[0]) > Math.abs(a[2] - b[2]), p = (q, s) => X ? [q[0], q[1], q[2] + s * w / 2] : [q[0] + s * w / 2, q[1], q[2]]; for (const s of [-1, 1]) K.beam(g, p(a, s), p(b, s), .08, C.logEnd); const n = Math.round(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) / .6); for (let i = 1; i < n; i++) { const q = a.map((v, k) => v + (b[k] - v) * i / n); K.beam(g, p(q, -1), p(q, 1), .06, C.logEnd) } };
// Pole scaffolding along a line. (nx, nz) points away from the wall; ys: deck heights
const scaffold = (g, y0, x0, z0, x1, z1, nx, nz, ys, top, deck = .6) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.9)), a = Math.atan2(-(z1 - z0), x1 - x0), ox = nx * deck / 2, oz = nz * deck / 2;
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n + ox, z = z0 + (z1 - z0) * i / n + oz, b = typeof y0 === 'number' ? y0 : y0(x, z) - .1; K.beam(g, [x, b, z], [x, top + (i % 2 ? .35 : 0), z], .11, C.logEnd, 1) }
  ys.forEach((y, k) => { g.box((x0 + x1) / 2, y, (z0 + z1) / 2, L + .3, .08, deck, k % 2 ? C.plank : C.logEnd, a); K.beam(g, [x0 + ox, y + .5, z0 + oz], [x1 + ox, y + .5, z1 + oz], .07, C.logEnd) }) };
// Square cage of poles round a stack or tower
const cage = (g, x, z, y0, y1, w, n) => { const a = w / 2, Q = [[-a, a], [a, a], [a, -a], [-a, -a]]; for (const [u, v] of Q) K.beam(g, [x + u, y0, z + v], [x + u, y1 + .5, z + v], .11, C.logEnd, 1); for (let i = 1; i <= n; i++) { const y = y0 + (y1 - y0) * i / n; for (let j = 0; j < 4; j++) { const [u, v] = Q[j], [s, t] = Q[(j + 1) % 4]; K.beam(g, [x + u, y, z + v], [x + s, y, z + t], i === n ? .16 : .09, i % 2 ? C.plank : C.log) } K.beam(g, [x - a, y - (y1 - y0) / n, z + a], [x + a, y, z + a], .07, C.logEnd); K.beam(g, [x + a, y - (y1 - y0) / n, z - a], [x - a, y, z - a], .07, C.logEnd) } };
// The dynamo wheel, facing +z
const dynamo = (g, x, y, z, r, iron) => { K.spokes(g, x, y, z, r, C.brass, { n: 12, spokes: 4, t: .24, teeth: 12 }); K.face(g, circle(r * .5, 10, z + .16, x, y), iron, [0, 0, 1]); K.face(g, circle(r * .5, 10, z - .16, x, y), iron, [0, 0, -1]); bolt(g, x, y, z + .23, r * .85) };
// Iron tower crane: lattice mast, long jib, cab and hook. load(y) draws what hangs at height y
const crane = (g, x, z, y0, H, a, reach, drop, color, load) => { K.pylon(g, x, z, y0, H, 1.15, .8, color, Math.max(2, Math.round((H - y0) / 2.1)), .15); K.at(g, x, 0, z, a, () => { g.box(0, H, 0, 1.15, .95, 1, color); g.win(0, .1, H + .3, .5, .6, .42, C.cloth); g.box(0, H + .95, 0, 1.35, .12, 1.2, C.steelDark); K.girder(g, [-1.5, H + 1.15, 0], [reach, H + 1.35, 0], .42, color, 7, .11); K.beam(g, [0, H + 1, 0], [0, H + 2.4, 0], .14, color, 1); for (const e of [-1.5, reach * .85]) K.beam(g, [0, H + 2.35, 0], [e, H + 1.25, 0], .06, C.steelDark); g.box(-1.35, H + .3, 0, .6, .8, .8, C.stoneDark); K.beam(g, [reach - .2, H + 1.2, 0], [reach - .2, drop, 0], .05, C.sack); K.at(g, reach - .2, drop, 0, 0, load) }) };

ART.add('power-station', { age: 4, w: 12, d: 16, budget: 3800, stages: 5, draw(g, o) {
  const S = o.stage, fin = S >= 5, { r } = o, p = K.late(o), flip = r() < .5 ? 1 : -1, creamy = r() < .6, jag = Array.from({ length: 24 }, r), G = o.H, iron = p.iron, paint = K.shift(iron, 1.45), plinth = o.stone, cream = '#f1e6cc';
  const bodyC = creamy ? cream : p.brick, bandC = creamy ? (o.S.clime === 'gold' ? '#b5603c' : p.brick) : cream, dark = p.brickDark, trim = p.brickTrim, lite = f => K.shade(g, 1.12, f), brickC = p.brick;
  const side = (m, f) => K.at(g, 0, 0, 0, m * PI / 2, () => f(z => -m * z)); // local +z looks out sideways; f gets a turn-world-z-into-local-x function
  const pane = (pts, dir) => K.face(g, pts, S >= 4 ? null : '#574f4c', dir), WIN = S >= 4 ? null : '#574f4c';
  // ---- parts
  const base = h => { g.box(0, o.base, .1, 11.1, F - .14 - o.base, 11.9, plinth); lite(() => g.box(0, F - .15, .1, 11.3, .15, 12.1, h || plinth)) };
  const steps = () => { for (let i = 0; i < 3; i++) K.shade(g, 1.12 - i * .07, () => g.box(0, o.base, 6.15 + i * .32, 3.3 + i * .5, F - .16 - i * .19 - o.base, .7, plinth)) };
  const rails = loads => { K.track(g, -5.9, -7.2, 5.9, -7.2, G); loads.forEach(([x, col, q]) => K.wagon(g, x, G(x, -7.2) + .13, -7.2, PI / 2, col, q)) };
  const tower = (x, z, top) => K.at(g, x, 0, z, 0, () => { const mx = Math.sign(x), fs = [0, 1, 2, 3], a = Math.min(top, T1);
    g.box(0, F - .05, 0, 2.55, .75, 2.55, dark); g.box(0, F, 0, 2.3, a - F, 2.3, brickC); for (const f of fs) for (const s of [-.95, 0, .95]) K.strip(g, f, 1.18, s, F + .7, s, a, .26, s ? dark : trim);
    if (top <= T1) return; g.box(0, T1 - .1, 0, 2.6, .28, 2.6, trim); g.box(0, T1, 0, 2.05, T2 - T1, 2.05, brickC); for (const f of fs) { K.arch(g, f, 0, T1 + .45, 1.02, .62, 1.6, { ring: trim, color: WIN, seg: 4 }); for (const s of [-.85, .85]) K.strip(g, f, 1.055, s, T1 + .18, s, T2, .22, dark) }
    g.box(0, T2 - .1, 0, 2.3, .26, 2.3, trim); g.box(0, T2, 0, 1.75, T3 - T2 - .2, 1.75, dark); g.cyl(0, T3 - .25, 0, 1.05, .95, .3, 8, paint) });
  const R = y => .86 - .3 * (y - T3) / (TOP - T3), BANDS = [[T3, 0], [13.1, 1], [13.55, 0], [15.6, 1], [16.05, 0], [18.1, 1], [18.9, 0], [19.35, 1], [20.15, 0], [21.1, 0]];
  const stack = (x, z, top, smoke) => { for (let i = 0; i < BANDS.length - 1; i++) { const [a, b] = BANDS[i], c = Math.min(top, BANDS[i + 1][0]); if (a >= top) break; const e = b ? .05 : 0; g.cyl(x, a, z, R(a) + e, R(c) + e, c - a, 8, b ? bandC : bodyC, b || c >= top ? 1 : 0) }
    if (top < TOP) { g.cyl(x, top - .02, z, R(top) * .72, R(top) * .72, .05, 8, C.soot); return } g.cyl(x, 21.0, z, .66, .66, .14, 8, C.gold); g.cyl(x, 21.14, z, .6, .84, .56, 8, paint, 0); g.cyl(x, 21.7, z, .9, .84, .3, 8, creamy ? dark : cream); g.cyl(x, 21.99, z, .6, .6, .03, 8, C.soot); if (smoke) K.smoke(g, x, 22.3, z) };
  const TW = [[-1, 0], [1, 0], [1, 1], [-1, 1]].map(([m, j]) => [m * TX, TZS[j]]);
  const wheelInYard = () => onGround(g, o, -flip * 3.95, 6.95, .25 * flip, () => { for (const m of [-.85, .85]) K.beam(g, [m, 0, -.5], [m, 0, .5], .3, C.log, 1); K.beam(g, [-1.2, .22, 0], [1.2, .22, 0], .2, C.plank, 1); dynamo(g, 0, 1.58, 0, 1.12, iron) });
  const bricks = (x, z, a = 0) => onGround(g, o, x, z, a, () => { g.box(0, 0, 0, 1.1, .5, .7, brickC); K.shade(g, 1.12, () => g.box(-.1, .5, 0, .8, .35, .6, brickC)); g.box(.1, .85, .05, .4, .18, .4, dark) });
  const hoop = (z, w, y0, sp, h, t = .2, seg = 6) => { for (const m of [-1, 1]) K.beam(g, [m * w / 2, y0, z], [m * w / 2, sp, z], t, paint); for (let i = 0; i < seg; i++) { const q = k => [Math.cos(k / seg * PI) * w / 2, sp + Math.sin(k / seg * PI) * h, z]; K.beam(g, q(i), q(i + 1), t, paint) } };
  const boilers = () => { for (const x of [-1.7, 0, 1.7]) { K.tank(g, x, F + 1.05, -2.2, .74, 4.2, C.copper, 'z', C.brass); K.face(g, circle(.42, 8, -.04, x, F + 1.05), C.soot, [0, 0, 1]); g.cyl(x, F + 1.6, -2.6, .26, .2, .75, 6, C.brass) } };
  // a jagged unfinished wall between two points
  const wall = (x0, z0, x1, z1, h, i, t = .4) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.7)), a = Math.atan2(-(z1 - z0), x1 - x0); for (let k = 0; k < n; k++) { const f = (k + .5) / n, e = h - jag[(i + k * 5) % 24] * .9; g.box(lerp(x0, x1, f), F - .02, lerp(z0, z1, f), L / n, e - F, t, brickC, a); K.shade(g, 1.1, () => g.box(lerp(x0, x1, f), F + 1.0, lerp(z0, z1, f), L / n + .01, .16, t + .08, trim, a)) } };
  const walls = (h, hall) => { for (const m of [-1, 1]) { wall(m * 4.4, .1, m * 4.4, -3.4, h, m + 3); wall(m * HX, 2.4, m * HX, HZ - .1, hall, m + 9); wall(m * HX, HZ, m * 1.1, HZ, hall + .4, m + 6) } wall(-2.5, BZ0 + .1, 2.5, BZ0 + .1, h, 11) };

  if (S === 0) { // the dig: great round chimney footings, a crane on the first morning, the wheel already here
    base(C.earth); g.box(0, F - .02, -1.7, 5.6, .06, 6, C.mud); g.box(0, F - .02, 3.9, 6, .06, 3.2, C.mud); steps();
    TW.forEach(([x, z], i) => { g.box(x, F - .1, z, 2.75, .3, 2.75, plinth); g.cyl(x, F + .2, z, 1.2, 1.12, .55 + i * .28, 8, i % 2 ? dark : brickC); g.cyl(x, F + .75 + i * .28, z, .75, .75, .03, 8, C.soot) });
    for (const m of [-1, 1]) { g.box(m * HX, F - .02, 4.05, .42, .3 + jag[m + 2] * .3, 3.2, brickC); g.box(m * 2.2, F - .02, HZ, 2.3, .34, .42, brickC); g.box(m * 4.4, F - .02, -1.65, .42, .3 + jag[m + 5] * .4, 3, brickC) } g.box(0, F - .02, BZ0, 4.7, .4, .42, brickC);
    crane(g, flip * .4, -1.6, F, 5.6, flip > 0 ? -.75 : PI + .75, 4.1, 3.1, paint, () => { g.box(0, -.12, 0, 1.1, .1, .8, C.plank); g.box(0, -.02, 0, .85, .45, .6, brickC) });
    rails([[-flip * 3.6, iron, { load: brickC }], [-flip * 1.1, dark, { load: C.gravel }]]); wheelInYard(); bricks(flip * 4.6, 7.0, .2); bricks(flip * 3.1, 7.2, -.3); K.heap(g, flip * 5.0, -6.0 + .15, .75, .8, C.earth, G(flip * 5, -5.8));
    K.at(g, 1.9, F, 3.7, .3, () => { for (let i = 0; i < 4; i++) K.beam(g, [-1.1, .1 + (i > 2 ? .2 : 0), (i % 3) * .3], [1.1, .1 + (i > 2 ? .2 : 0), (i % 3) * .3], .18, paint, 1) }); for (const [x, z] of [[-1.6, 2.9], [-.5, 4.6]]) K.barrel(g, x, z, .65, F);
    return }
  if (S === 1) { // boilers in place, walls climbing round them, the first iron hoop up
    base('#a8977c'); steps(); boilers(); walls(3.4, 3.0); TW.forEach(([x, z], i) => tower(x, z, 4.2 + [1.5, 0, 2.1, .7][i])); hoop(4.6, 5.9, F, SP - .4, 2.7);
    crane(g, flip * .2, 2.4, F, 8.6, flip > 0 ? -.45 : PI + .45, 4.3, 6.9, paint, () => { K.beam(g, [-1, 0, 0], [1, 0, 0], .22, iron, 1); K.beam(g, [-.8, .05, 0], [0, .6, 0], .05, C.sack); K.beam(g, [.8, .05, 0], [0, .6, 0], .05, C.sack) });
    for (const m of [-1, 1]) scaffold(g, F, m * 5.05, .2, m * 5.05, -3.5, m, 0, [2.6], 4.2, .5); scaffold(g, F, flip * 5.05, 2.4, flip * 5.05, .3, flip, 0, [2.4, 4.4], 5.8, .4); ladder(g, [flip * 5.1, F, 3.4], [flip * 5.1, 4.5, 1.9]);
    rails([[-flip * 3.6, iron, { load: brickC }], [flip * 2.2, dark, { load: brickC }]]); wheelInYard(); bricks(flip * 4.4, 7.0, .2); onGround(g, o, flip * 2.7, 7.3, 0, () => K.barrel(g, 0, 0, .65)); return }
  if (S === 2) { // the iron skeleton of the two halls stands clear against the sky
    base('#a8977c'); steps(); boilers(); walls(6.1, 4.9); TW.forEach(([x, z], i) => tower(x, z, [T1, T3, T3, T1 - 1][i])); 
    for (const z of [1.5, -.1, -1.7, -3.3, -4.9]) hoop(z, 5.4, F, EV, 2.3); for (const z of [5.6, 4.2, 2.8]) hoop(z, 6.1, F, SP, 2.95); for (const [y, x, a, b] of [[EV + 2.3, 0, 1.6, -5], [SP + 2.95, 0, 5.7, 2.7]]) K.beam(g, [x, y, a], [x, y, b], .22, paint, 1);
    for (const m of [-1, 1]) { K.beam(g, [m * 2.7, EV, 1.6], [m * 2.7, EV, -5], .2, paint, 1); K.beam(g, [m * 1.9, EV + 1.62, 1.6], [m * 1.9, EV + 1.62, -5], .15, iron); K.beam(g, [m * 3.05, SP, 5.7], [m * 3.05, SP, 2.7], .2, paint, 1); K.beam(g, [m * 2.15, SP + 2.1, 5.7], [m * 2.15, SP + 2.1, 2.7], .15, iron); K.arch(g, m > 0 ? 1 : 3, 1.65 * m, 1.6, 4.62, .8, 2.6, { ring: trim, color: '#574f4c' }) }
    for (const i of [0, 3]) cage(g, TW[i][0], TW[i][1], 5.6, TW[i][1] > 0 ? 10 : 9, 2.75, 2);
    crane(g, flip * 1.2, 2.2, F, 13.2, flip > 0 ? .5 : PI - .5, 3.6, 12.6, paint, () => { g.box(0, -.12, 0, 1, .1, .8, C.plank); g.box(0, -.02, 0, .8, .45, .6, brickC) });
    rails([[-flip * 3.6, iron, { load: brickC }], [flip * 1.2, dark, { load: brickC }]]); wheelInYard(); bricks(flip * 4.4, 7.0, .2); return }

  // ---- stages 3 and up: the solid building
  base(); steps(); TW.forEach(([x, z], i) => { tower(x, z, T3 + .1); stack(x, z, S === 3 ? [15.6, 13.1, 19.35, 17.2][i] : S === 4 && i === (flip > 0 ? 1 : 0) ? 18.1 : TOP, fin) });
  // boiler house, with aisles tucked between the towers
  g.box(0, F, (BZ0 + BZ1) / 2, BX * 2, EV - F, BZ1 - BZ0, brickC); g.box(0, EV - .1, (BZ0 + BZ1) / 2, BX * 2 + .24, .26, BZ1 - BZ0 + .24, trim);
  const vault = (z0, z1, w, y, h, n, lit, done) => { const d = z0 - z1; if (done >= 1) { K.vault(g, { z: (z0 + z1) / 2, y, w, d, h, n, ribs: paint, lit, ends: 1 }); return } const k = Math.round(n * done), q = d / n; if (k) K.vault(g, { z: z1 + k * q / 2, y, w, d: k * q, h, n: k, ribs: paint, lit: 0, ends: 0 }); for (let i = k + 1; i <= n; i++) hoop(z1 + i * q - .06, w, y, y + .02, h, .15); K.beam(g, [0, y + h, z0], [0, y + h, z1], .18, paint, 1) };
  vault(BZ1, BZ0, 5.2, EV + .16, 2.35, 5, 2, S === 3 ? .4 : 1); if (S === 3) g.box(0, EV + .1, -1.7, 4.9, .1, 6.4, C.soot);
  for (const m of [-1, 1]) side(m, s => { const c = s(-1.65), AW = 3.6;
    K.at(g, c, 0, 0, 0, () => { g.box(0, F, 3.7, AW, 5.2, 1.6, brickC); g.box(0, F - .05, 3.75, AW, .7, 1.66, dark); g.box(0, F + 5.05, 3.75, AW, .22, 1.72, trim); // aisle and its slate lean-to
      K.block(g, [0, 6.75, 3.8], [AW / 2, 0, 0], [0, .05, .05], [0, -.62, .74], K.snow ? '#eef3f6' : p.slate); for (const e of [-1, 1]) K.face(g, [[e * AW / 2, 5.9, 4.5], [e * AW / 2, 5.9, 3.1], [e * AW / 2, 7.3, 3.1]], dark, [e, 0, 0]);
      for (const x of [-1.15, 0, 1.15]) { K.arch(g, 0, x, 2.35, 4.5, .72, 3.1, { ring: trim, bar: iron, color: WIN }); K.arch(g, 0, x, 7.55, 3.15, .62, 1.15, { ring: trim, color: WIN, seg: 3 }); K.face(g, round(.74, F + .1, F + .75, 4.62, 4), dark, [0, 0, 1]); K.face(g, round(.62, F + .1, F + .72, 4.64, 4), C.iron, [0, 0, 1]); if (fin) { K.face(g, round(.46, F + .16, F + .66, 4.67, 4), C.ember, [0, 0, 1]); K.face(g, round(.26, F + .16, F + .42, 4.7, 3), C.flame, [0, 0, 1]) } }
      for (const x of [-.575, .575]) K.strip(g, 0, 4.53, x, F + .7, x, 5.8, .2, dark) }) });
  // back wall: two tall windows, then the coal gallery climbing across it
  for (const m of [-1, 1]) K.arch(g, 2, m * 1.2, 2, -BZ0, 1.1, 4.4, { ring: trim, bar: iron, color: WIN }); K.strip(g, 2, .03 - BZ0, 0, F, 0, EV, .3, dark);
  const u = -flip, hop = [u * 5.0, 1.9, -6.22], head = [-u * 1.2, 8.0, -6.22]; if (S > 3) { const d = [head[0] - hop[0], head[1] - hop[1]], l = Math.hypot(...d), n = [-d[1] / l, d[0] / l].map(v => v * (d[0] < 0 ? -1 : 1)), mid = [(hop[0] + head[0]) / 2, (hop[1] + head[1]) / 2, hop[2]], ax = [d[0] / 2, d[1] / 2, 0];
    K.block(g, mid, ax, [n[0] * .42, n[1] * .42, 0], [0, 0, .42], paint); K.block(g, [mid[0] + n[0] * .48, mid[1] + n[1] * .48, mid[2]], ax.map(v => v * 1.03), [n[0] * .07, n[1] * .07, 0], [0, 0, .5], K.snow ? '#eef3f6' : p.slate);
    for (let i = 0; i < 6; i++) { const f = (i + .5) / 6, x = lerp(hop[0], head[0], f), y = lerp(hop[1], head[1], f), e = .24, zz = hop[2] - .45; const q = (a, b) => [x + d[0] / l * a + n[0] * b, y + d[1] / l * a + n[1] * b, zz]; pane([q(-e, -.16), q(e, -.16), q(e, .2), q(-e, .2)], [0, 0, -1]) }
    g.box(head[0], 7.2, -5.85, 1.7, 1.9, 1.5, brickC); g.box(head[0], 9.1, -5.85, 1.95, .16, 1.7, trim); g.win(2, -head[0], 7.75, 6.6, .8, .7, trim); // head house
    for (const f of [.42, .75]) { const x = lerp(hop[0], head[0], f), y = lerp(hop[1], head[1], f) - .4; for (const m of [-1, 1]) K.beam(g, [x + m * .45, Math.max(o.base, G(x, -6.2) - .2), hop[2]], [x, y, hop[2]], .14, iron) }
    onGround(g, o, u * 5.05, -6.2, 0, () => { g.box(0, -.3, 0, 1.3, 1.5, .95, dark); g.box(0, 1.2, 0, 1.5, .75, 1.05, paint) }) } else scaffold(g, G, -2.4, -6.1, 2.4, -6.1, 0, -1, [2.6, 4.7, 6.8], 9.2, .5);
  if (fin) { K.heap(g, flip * 4.4, -6.2, .62, 1.0, C.coal, G(flip * 4.4, -6.2)); K.heap(g, flip * 5.3, -6.15, .55, .75, C.coal, G(flip * 5.3, -6.15)) } rails(S === 3 ? [[-flip * 3.6, iron, { load: brickC }], [flip * 1.2, dark, { load: C.gravel }]] : [[-3.8, iron, { load: C.coal }], [-1.3, iron, { load: C.coal }], [1.2, dark, { load: C.coal }]]);

  // the turbine hall and its great round-headed front
  const hd = HZ - BZ1; g.box(0, F, (HZ + BZ1) / 2 - .1, 6.1, SP - F, hd - .2, brickC); for (const m of [-1, 1]) K.strip(g, m > 0 ? 1 : 3, 3.08, -m * 2.4, SP - .1, -m * HZ, SP - .1, .24, trim);
  vault(HZ - .35, BZ1, 6.1, SP, 2.95, 3, 2, S === 3 ? .34 : 1); if (S === 3) g.box(0, SP - .02, 3.7, 5.8, .06, 3.8, C.soot);
  const W = HX * 2, A = round(W, F, SP, HZ), B = round(W, F, SP, HZ - .4), OA = round(W + .36, SP, SP, HZ + .12), OB = round(W + .36, SP, SP, HZ - .5), IN = round(W - .2, SP, SP, HZ + .12);
  K.face(g, A, brickC, [0, 0, 1]); K.face(g, B, brickC, [0, 0, -1]);
  for (let i = 1; i < 9; i++) { const n = [OA[i][0] + OA[i + 1][0], OA[i][1] + OA[i + 1][1] - 2 * SP, 0]; K.face(g, [OA[i], OA[i + 1], OB[i + 1], OB[i]], K.snow && i > 2 && i < 7 ? '#eef3f6' : trim, n); K.face(g, [OA[i], OA[i + 1], IN[i + 1], IN[i]], trim, [0, 0, 1]) }
  const WR = 2.35, ring = (a, b, z, h, alt) => { for (let i = 0; i < 10; i++) { const q = (k, R) => [Math.cos(k / 10 * PI) * R, SP + Math.sin(k / 10 * PI) * R, z]; K.face(g, [q(i, a), q(i + 1, a), q(i + 1, b), q(i, b)], alt && i % 2 ? alt : h, [0, 0, 1]) } };
  ring(WR, WR + .42, HZ + .05, trim, dark); for (const m of [-1, 1]) K.strip(g, 0, HZ + .05, m * (WR + .21), 3.3, m * (WR + .21), SP, .42, trim); K.strip(g, 0, HZ + .07, -2.9, 3.18, 2.9, 3.18, .24, trim);
  pane(round(WR * 2, 3.3, SP, HZ + .04, 10), [0, 0, 1]);
  if (S > 3) { const z = HZ + .09; for (const x of [-1.4, -.47, .47, 1.4]) K.strip(g, 0, z, x, 3.3, x, SP - (Math.abs(x) < 1 ? 1.3 : .5), .1, iron); K.strip(g, 0, z, -WR, 4.3, WR, 4.3, .1, iron); for (let i = 0; i <= 8; i++) { const a = i / 8 * PI, c = Math.cos(a), q = Math.sin(a); K.strip(g, 0, z, c * 1.4, SP + q * 1.4, c * WR, SP + q * WR, .1, iron) } }
  // doors, piers and lamps
  K.face(g, round(2.15, F, F + 1.2, HZ + .04, 6), trim, [0, 0, 1]); K.face(g, round(1.75, F, F + 1.2, HZ + .07, 6), S === 3 ? C.soot : iron, [0, 0, 1]); if (S > 3) { K.face(g, round(1.35, F + 1.25, F + 1.27, HZ + .1, 4), null, [0, 0, 1]); K.strip(g, 0, HZ + .12, 0, F, 0, F + 2.05, .1, C.brass); K.strip(g, 0, HZ + .11, -.8, F + 1.15, .8, F + 1.15, .1, C.brass) }
  for (const m of [-1, 1]) { K.at(g, m * 3.5, 0, HZ - .2, 0, () => { g.box(0, F, 0, 1.0, 6.4, 1.1, brickC); g.box(0, F - .04, 0, 1.2, .7, 1.3, dark); for (const y of [2.9, 5.0]) g.box(0, y, 0, 1.1, .2, 1.2, trim); g.box(0, F + 6.3, 0, 1.25, .22, 1.35, trim); K.strip(g, 0, .575, 0, 5.4, 0, 6.8, .3, dark); if (S > 3) { g.box(0, F + 6.5, 0, .8, .4, .8, dark); g.cyl(0, F + 6.9, 0, .55, 0, .9, 4, C.copper); if (fin) g.cyl(0, F + 7.65, 0, .09, .03, .55, 4, C.gold) } }); K.arch(g, 0, m * 1.95, F + .65, HZ, .55, 1.3, { ring: trim, color: WIN }) }
  // one flank: a sawtooth workshop. The other: the switchyard, with copper transformers and a pylon carrying the wires away
  K.at(g, flip * 4.45, 0, 3.75, 0, () => { g.box(0, F, 0, 1.9, 2.5, 2.7, brickC); g.box(0, F - .04, 0, 2, .55, 2.8, dark); g.box(0, F + 2.4, 0, 2.05, .2, 2.85, trim); if (S > 3) K.sawtooth(g, { y: F + 2.6, w: 1.9, d: 2.7, h: .85, n: 2, color: p.slate, wall: brickC, frame: paint }); else for (const z of [-1.2, 0, 1.2]) { K.beam(g, [-.9, F + 2.6, z], [.9, F + 2.6, z], .12, paint); K.beam(g, [-.9, F + 3.3, z], [.9, F + 3.3, z], .12, paint); K.beam(g, [flip * .9, F + 2.6, z], [flip * .9, F + 3.3, z], .12, paint) }
    K.arch(g, 0, .3 * flip, F + .7, 1.35, .7, 1.4, { ring: trim, bar: iron, color: WIN }); for (const s of [-.65, .65]) K.arch(g, flip > 0 ? 1 : 3, s, F + .7, .95, .7, 1.4, { ring: trim, bar: iron, color: WIN }) });
  if (S > 3) { const x = -flip * 4.75; for (const z of [2.95, 3.95]) { g.box(x + flip * .35, F, z, .8, .95, .65, paint); for (const m of [-.2, .2]) { g.cyl(x + flip * .35 + m, F + .95, z, .1, .06, .42, 5, cream, 0); g.cyl(x + flip * .35 + m, F + 1.37, z, .1, 0, .15, 5, C.copper) } }
    K.pylon(g, x, 5.2, F, 6.6, 1.05, .3, paint, 3, .11); for (const [y, l] of [[5.4, 1.5], [6.3, 1.1]]) { K.beam(g, [x - l / 2, y, 5.2], [x + l / 2, y, 5.2], .1, paint, 1); for (const m of [-1, 1]) g.cyl(x + m * l / 2 * .9, y - .32, 5.2, .1, .06, .3, 5, cream) } g.cyl(x, 6.6, 5.2, .14, 0, .5, 4, C.gold);
    if (fin) for (const m of [-1, 1]) { const a = [x + m * .66, 5.1, 5.2], b = [-flip * 3.9 + m * .5, 7.6, 2.5], c = [(a[0] + b[0]) / 2, 5.7, 3.9]; K.beam(g, a, c, .05, C.steelDark); K.beam(g, c, b, .05, C.steelDark) } }
  if (S === 3) { const f = [F, 6.35]; scaffold(g, G, -3.7, 6.35, 3.7, 6.35, 0, 1, [2.9, 5.2, 7.5], 9.3, .5); ladder(g, [-1.2, 3, 6.5], [0, 5.3, 6.5]); ladder(g, [.6, 5.3, 6.5], [1.8, 7.6, 6.5]); cage(g, TW[2][0], TW[2][1], T3, 19.4, 2.0, 3); cage(g, TW[0][0], TW[0][1], T3, 15.6, 2.0, 2); wheelInYard(); bricks(flip * 4.4, 7.1, .2);
    K.at(g, 0, EV + .2, .6, 0, () => { K.beam(g, [0, 0, 0], [0, 5, 0], .2, C.log, 1); K.beam(g, [-flip * 1.1, 3, 0], [flip * 2.4, 6.2, 0], .16, C.plank, 1); K.beam(g, [flip * 2.35, 6.1, 0], [flip * 2.35, 4.2, 0], .05, C.sack); g.box(flip * 2.35, 3.75, 0, .6, .45, .5, brickC) }); return }
  if (S === 4) { // the wheel goes up: sheerlegs over the front, the last stack in its cage
    const t = flip > 0 ? TW[1] : TW[0]; cage(g, t[0], t[1], T3, 20.6, 2.0, 4); K.beam(g, [t[0], 20.6, t[1] - 1], [t[0], 20.6, t[1] + 1.7], .16, C.plank, 1); K.beam(g, [t[0], 20.6, t[1] + 1.6], [t[0], 14.4, t[1] + 1.6], .05, C.sack); g.box(t[0], 13.95, t[1] + 1.6, .7, .45, .5, bandC);
    for (const m of [-1, 1]) K.beam(g, [m * 2.9, G(m * 2.9, 7.6) - .1, 7.6], [0, 10.2, 6.9], .24, C.log, 1); K.beam(g, [0, 10.1, 6.9], [0, 8.75, 5.4], .08, C.sack); K.beam(g, [0, 10.1, 6.9], [0, 5.6, 6.9], .08, C.sack); g.box(0, 9.6, 6.9, .3, .45, .24, C.brass); dynamo(g, 0, 4.4, 6.9, 1.12, iron); K.beam(g, [1, 4.1, 6.9], [flip * 4.6, G(flip * 4.6, 7.5) + .3, 7.5], .05, C.sack);
    onGround(g, o, flip * 4.6, 7.4, 0, () => { g.box(0, 0, 0, 1, .4, .7, C.plank); K.log(g, 0, .55, 0, .7, .22, 0) }); bricks(-flip * 4.5, 7.1, .2); return }
  // ---- finished: the wheel in its window, a copper figure with the lightning over the hall
  dynamo(g, 0, SP, HZ + .32, 1.2, iron); g.box(0, 8.95, HZ - .2, 1.5, .45, .7, trim); K.statue(g, 0, 9.35, HZ - .2, 2.3, C.copper, trim); K.beam(g, [-.18, 10.45, HZ - .2], [-.5, 10.1, HZ - .05], .11, C.copper, 1); bolt(g, .62, 11.6, HZ - .05, 1.35);
  for (const m of [-1, 1]) { onGround(g, o, m * 2.75, 7.35, 0, () => { g.cyl(0, -.2, 0, .12, .07, 2, 5, iron, 0); g.box(0, 1.8, 0, .3, .06, .3, C.brass); for (const f of [0, 1, 2, 3]) g.win(f, 0, 1.9, .1, .2, .3, iron); g.cyl(0, 2.26, 0, .24, 0, .25, 4, iron) }); onGround(g, o, m * 4.4, 7.0, 0, () => { g.box(0, -.4, 0, .8, .85, .8, trim); g.ball(0, .95, 0, .6, o.clime.trees[0]) }) }
} });
}
