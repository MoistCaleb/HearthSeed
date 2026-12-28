// The Smiths' trade: bog iron diggings, bloomery, smithy, the silver mine for towns with ore, and a small yard extra.
{
const K = ART.K, C = K.C, TAU = 6.2832, clamp01 = v => Math.max(0, Math.min(1, v));
const ORE = ['#a4552c', '#8c4524', '#bb6a36'], COAL = ['#2e2a2c', '#3a3538', '#242123'], SPOIL = ['#7d4c30', '#8d5a3a', '#6f422a'], MUD = ['#6b3820', '#76402a'], CLAY = '#bb7549', CLAYD = '#935533', LEATHER = '#8a5232', RUSTW = '#7f9a94', HOLE = '#1a1412', SNOW = '#eef2f5', IRON = '#55565e', IRONL = '#7d808a';
// Rings of ground-hugging points from the outside in, closed with a fan: makes heaps, hills, pits and puddles.
// rings: [rx, rz, y (number or angle => y), colours, jitter]; colours may be a function (i, midpoint) => colour. Each ring's colours paint the band inside it
const land = (g, o, x, z, n, rings, top) => {
  const R = rings.map(([rx, rz, y, , j = 0]) => Array.from({ length: n }, (_, i) => { const a = -i / n * TAU, k = 1 + (o.r() - .5) * j, X = x + Math.cos(a) * rx * k, Z = z + Math.sin(a) * rz * k; return [X, o.H(X, Z) + (typeof y === 'function' ? y(a) : y) * (1 + (o.r() - .5) * j), Z] }));
  const paint = (c, i, k, p) => typeof c === 'function' ? c(i, p) : c[(i * 2 + k) % c.length];
  rings.forEach((q, k) => { for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = R[k][i], B = R[k][j]; if (k < rings.length - 1) g.quad(A, B, R[k + 1][j], R[k + 1][i], paint(q[3], i, k, R[k + 1][i])); else { const t = [x, o.H(x, z) + top, z]; g.tri(A, B, t, paint(q[3], i, k, t)) } } });
};
const heap = (g, o, x, z, r, h, cols, n = 7) => land(g, o, x, z, n, [[r, r, -.15, cols, .15], [r * .62, r * .62, h * .62, cols, .3]], h);
const puddle = (g, o, x, z, rx, rz, y, c, n = 8) => land(g, o, x, z, n, [[rx, rz, y, [c], .2]], y);
const lump = (g, x, y, z, s, h, a = 0) => { const p = Math.PI / 4; K.at(g, x, y, z, a, () => { g.cyl(0, 0, 0, s, s * .62, s * .85, 5, h) }) };
const glow = (g, k, f) => K.shade(g, k, f);
const barrow = (g, o, x, z, a, load) => K.at(g, x, o.H(x, z), z, a, () => {
  g.box(0, .32, 0, .52, .26, .74, C.plank); g.box(0, .5, 0, .58, .09, .8, C.log); K.wheel(g, 0, .22, .56, .22);
  for (const m of [-1, 1]) { K.beam(g, [m * .16, .36, .6], [m * .27, .44, -.95], .07, C.timber); g.box(m * .22, 0, -.28, .07, .34, .07, C.timber) }
  g.cyl(0, .55, 0, .3, .1, .22, 6, load) });
const spade = (g, x, y, z, a) => K.at(g, x, y, z, a, () => { K.beam(g, [0, .1, 0], [.12, 1.12, 0], .06, C.log); g.box(.12, 1.08, 0, .07, .07, .26, C.log); g.box(0, -.12, 0, .06, .36, .24, IRON) });
// One-sided roof from its high edge (z = zh) down to its low edge, in courses like K.roof
const lean = (g, x0, x1, zh, yh, zl, yl, { style, color }, n = 3) => { const t = style === 'thatch' ? .24 : .11, dz = zl - zh, dy = yl - yh, l = Math.hypot(dz, dy), s = Math.sign(dz), nz = -dy / l * s, ny = Math.abs(dz) / l, w = (x1 - x0) / 2; for (let i = 0; i < n; i++) K.shade(g, i % 2 ? .93 : 1.03, () => { const u = (i + .5) / n, v = t / 2 + .045 * i; K.block(g, [(x0 + x1) / 2, yh + dy * u + ny * v, zh + dz * u + nz * v], [w, 0, 0], [0, dy / n / 2 * 1.08, dz / n / 2 * 1.08], [0, ny * t / 2, nz * t / 2], color) }) };
const post = (g, o, x, z, top, t = .13, h = o.wood) => { const y = o.H(x, z) - .25; g.box(x, y, z, t, top - y, t, h) };
// The anvil on its stump: a waist, a long face and a horn
const anvil = (g, x, y, z, a, s = 1, hot = 0) => K.at(g, x, y, z, a, () => {
  g.cyl(0, -.25, 0, .36 * s, .3 * s, .25 + .5 * s, 8, C.log, 0); g.cyl(0, .5 * s, 0, .3 * s, .3 * s, .02, 8, C.logEnd);
  g.box(0, .52 * s, 0, .4 * s, .1 * s, .3 * s, IRON); g.box(0, .62 * s, 0, .22 * s, .14 * s, .18 * s, IRON); g.box(-.05 * s, .76 * s, 0, .6 * s, .18 * s, .28 * s, IRONL);
  const X = .25 * s, y0 = .78 * s, y1 = .94 * s, w = .13 * s, t = [.62 * s, .9 * s, 0]; g.tri([X, y1, w], t, [X, y1, -w], IRONL); g.tri([X, y0, w], t, [X, y1, w], IRONL); g.tri([X, y1, -w], t, [X, y0, -w], IRONL); g.tri([X, y0, -w], t, [X, y0, w], IRON);
  if (hot) glow(g, 1.7, () => g.box(-.1 * s, .94 * s, .02, .42 * s, .06, .1, C.ember)) });
const trough = (g, o, x, z, a, len = 1.1, water = C.water) => K.at(g, x, o.H(x, z), z, a, () => { g.box(0, -.2, 0, len, .58, .46, C.plank); g.box(0, .38, 0, len - .14, .015, .32, water); for (const m of [-1, 1]) g.box(m * len * .32, -.2, 0, .09, .5, .54, C.timber) });
// Bellows, nozzle towards +x: two boards with a leather wedge between
const bellows = (g, x, y, z, a, s = 1) => K.at(g, x, y, z, a, () => {
  const w = .3 * s, L = .55 * s, h = .5 * s, A = [L, .06, 0], P = (u, v, m) => [u, v, m * w]; g.box(0, 0, 0, L * 2, .07, w * 2.1, C.plank);
  for (const m of [-1, 1]) { const t = [P(L, .1, m), P(-L, h, m), P(-L, .05, m)]; m > 0 ? g.tri(t[0], t[1], t[2], LEATHER) : g.tri(t[0], t[2], t[1], LEATHER) } g.quad(P(-L, .05, -1), P(-L, .05, 1), P(-L, h, 1), P(-L, h, -1), LEATHER);
  K.block(g, [0, (h + .1) / 2 + .03, 0], [L * 1.04, (.1 - h) / 2, 0], [0, 0, w * 1.05], [.02, .035, 0], C.plank); K.beam(g, [L - .05, .1, 0], [L + .4 * s, .1, 0], .1, IRON) });

// Age 1: bog iron. A rust-red pit inside a bank of spoil, with a plank walk out over the mud
ART.add('smith-1', { age: 1, w: 5, d: 4, budget: 900, draw(g, o) {
  const { r, H } = o, f = r() < .5 ? 1 : -1, px = -f * .55, pz = -.15, up = a => clamp01((.5 - Math.sin(a)) * 1.6);
  land(g, o, px, pz, 13, [[1.85, 1.7, -.15, SPOIL, .08], [1.5, 1.38, a => .06 + .62 * up(a), [SPOIL[2], ORE[1], SPOIL[0]], .22], [1.08, 1, .1, MUD, .1]], .08);
  puddle(g, o, px - f * .5, pz - .42, .48, .36, .14, RUSTW); puddle(g, o, px + f * .6, pz - .1, .34, .42, .15, RUSTW);
  // trodden way out and the planks over it
  for (const m of [-1, 1]) K.block(g, [px + m * .19, H(px, .55) + .25 + m * .008, .52 + m * .09], [.17, H(px + .17, .55) - H(px, .55), 0], [0, .035, 0], [0, (H(px, 1.7) - H(px, -.6)) / 2 - .02, 1.3], m > 0 ? C.plank : C.logEnd, 'V');
  for (const z of [-.55, .45, 1.45]) g.box(px, H(px, z) - .15, z, .98, .36, .14, C.timber);
  // the shelter: a little thatch on four posts, ore drying beneath
  const sx = f * 1.62, sz = -.85, w = 1.35, d = 1.6, top = 1.55 + r() * .15; for (const a of [-1, 1]) { for (const b of [-1, 1]) post(g, o, sx + a * w / 2, sz + b * d / 2, top); K.beam(g, [sx + a * w / 2, top, sz - d / 2 - .1], [sx + a * w / 2, top, sz + d / 2 + .1], .13, o.wood) } for (const b of [-1, 1]) K.beam(g, [sx - w / 2, top, sz + b * d / 2], [sx + w / 2, top, sz + b * d / 2], .11, o.wood);
  K.roof(g, { x: sx, z: sz, y: top, w, d, h: .95, ...o.lo, over: .24, gable: .14, courses: 2 });
  heap(g, o, sx, sz - .15, .58, .72, ORE);
  heap(g, o, f * 1.75, 1.15, .62, .6, ORE); lump(g, f * 1.3, H(f * 1.3, 1.75), 1.75, .15, ORE[2], 1); lump(g, f * 2.2, H(f * 2.2, 1.75), 1.75, .13, ORE[0], 2);
  barrow(g, o, f * .72, 1.35, f * .35 + Math.PI, ORE[0]); trough(g, o, px - f * 1.25, 1.62, f * .12, .95, RUSTW);
  spade(g, px - f * .35, H(px, pz) + .15, pz + .35, .5); spade(g, px - f * 1.4, H(px - f * 1.4, -.6) + .55, -.55, 2.2);
  // bog reeds on the bank
  for (const [x, z] of [[px - f * 1.68, .95], [px - f * .5, -1.75], [px + f * .75, -1.65]]) for (let i = 0; i < 3; i++) { const u = x + (i - 1) * .14, v = z + (i & 1) * .14; g.cyl(u, H(u, v) - .1, v, .09, 0, .75 + r() * .35, 3, i & 1 ? '#a89a4e' : C.leaf) }
} });

// Age 1: the bloomery. A clay shaft on a stone foot, bellows under a lean-to
ART.add('smith-2', { age: 1, w: 5, d: 4, budget: 900, draw(g, o) {
  const { r, H } = o, f = r() < .5 ? 1 : -1, x = f * .55, z = -.25, T = 3 + r() * .25, R = y => .98 - .44 * y / T;
  puddle(g, o, x, .55, 1.7, 1.35, .05, '#5b4336', 10);
  g.cyl(x, o.base, z, 1.2, 1.16, .42 - o.base, 10, o.stone); g.cyl(x, .42, z, R(0), R(T * .42), T * .42, 10, CLAY, 0); g.cyl(x, .42 + T * .42, z, R(T * .42), R(T), T * .58, 10, '#c98254', 0);
  for (const q of [.4, .72]) g.cyl(x, .42 + T * q, z, R(T * q) + .07, R(T * q) + .05, .13, 10, CLAYD);
  const y = .42 + T; g.cyl(x, y - .06, z, R(T) + .06, R(T) + .12, .24, 10, CLAYD); glow(g, 1.5, () => g.cyl(x, y + .18, z, .42, .42, .025, 9, C.ember)); K.smoke(g, x, y + .5, z);
  // tapping mouth: clay arch, fire inside, glowing slag running out
  K.at(g, x, .42, z + .8, 0, () => { g.box(0, -.12, .02, 1.02, .82, .46, CLAYD); g.prism([[-.36, .24], [.36, .24], [.3, -.2], [-.3, -.2]], .7, .92, CLAY); K.strip(g, 0, .27, 0, -.12, 0, .56, .66, HOLE); glow(g, 1.6, () => { K.strip(g, 0, .29, 0, -.1, 0, .42, .5, C.ember); K.strip(g, 0, .31, 0, -.1, 0, .22, .3, C.flame) }) });
  glow(g, 1.45, () => g.quad([x - .2, .32, z + 1.05], [x + .2, .32, z + 1.05], [x + .2, .3, z + 1], [x - .2, .3, z + 1], C.ember));
  K.at(g, x, H(x, 1.25), 1.25, 0, () => { glow(g, 1.5, () => g.quad([-.13, .09, .42], [.2, .09, .42], [.16, .43, -.36], [-.16, .43, -.36], C.ember)); lump(g, -.42, -.05, .1, .22, COAL[1]); lump(g, .42, -.05, -.05, .25, COAL[0], 1); lump(g, .3, -.05, .42, .17, COAL[1], 2) });
  // lean-to over the bellows
  const a = -f * 2.12, b = -f * .62, x0 = Math.min(a, b), x1 = Math.max(a, b), zf = .5, zb = -1.55; for (const u of [x0, x1]) { post(g, o, u, zf, 1.76, .14); post(g, o, u, zb, 2.3, .14); K.beam(g, [u, 2.28, zb], [u, 1.74, zf], .11, o.wood) }
  g.box((x0 + x1) / 2, o.base, zb - .02, x1 - x0, 2.05 - o.base, .08, C.plank); for (const s of [.25, .5, .75]) K.strip(g, 2, -zb + .08, -(x0 + (x1 - x0) * s), .1, -(x0 + (x1 - x0) * s), 2.05, .06, C.timber); K.beam(g, [x0 - .1, 1.76, zf], [x1 + .1, 1.76, zf], .13, o.wood);
  lean(g, x0 - .22, x1 + .2, zb - .22, 2.44, zf + .3, 1.74, o.lo);
  const bx = -f * 1.3; g.box(bx, o.base, 0, 1, .55 - o.base, .75, C.timber); bellows(g, bx, .55, 0, f > 0 ? 0 : Math.PI, 1.15);
  heap(g, o, -f * 1.75, 1.3, .62, .62, COAL); heap(g, o, f * 1.95, .95, .52, .55, ORE); heap(g, o, f * 1.95, -1.3, .45, .4, ORE, 6);
  // the ladder for charging it from the top
  const la = [x + f * 1.5, H(x + f * 1.5, -.95) - .05, -1.05], lb = [x + f * .71, y + .35, z - .3]; for (const m of [-1, 1]) K.beam(g, [la[0] + f * m * .11, la[1], la[2] + m * .2], [lb[0] + f * m * .11, lb[1], lb[2] + m * .2], .08, C.log); for (let i = 1; i < 7; i++) { const t = i / 7.2, q = la.map((v, k) => v + (lb[k] - v) * t); K.beam(g, [q[0] - f * .11, q[1], q[2] - .2], [q[0] + f * .11, q[1], q[2] + .2], .07, C.logEnd) }
  g.box(-f * .72, H(-f * .72, 1.5) - .1, 1.5, .42, .3, .42, '#8d6a44'); g.box(-f * .72, H(-f * .72, 1.5) + .2, 1.5, .34, .1, .34, COAL[0]);
  spade(g, -f * 1.75, H(-f * 1.75, 1.3) + .6, 1.3, f > 0 ? .4 : 2.6);
} });

// Age 2: the smithy. Open gable to the street, the hearth alight inside, a great chimney
ART.add('smith-3', { age: 2, w: 5, d: 4, budget: 900, draw(g, o) {
  const { r, H } = o, f = r() < .5 ? 1 : -1, w = 3.3, d = 2.75, x = -f * .62, z = -.5, Y = .25, h = 2.15 + r() * .15, top = Y + h, rise = 1.95;
  g.box(x, o.base, z, w + .2, Y - o.base, d + .2, o.stone);
  // three walls, dark inside so the fire shows
  K.at(g, x, 0, z, 0, () => {
    g.box(0, Y, -d / 2 + .08, w, h, .16, o.wall); for (const m of [-1, 1]) g.box(m * (w / 2 - .08), Y, 0, .16, h, d, o.wall);
    K.strip(g, 0, -d / 2 + .19, 0, Y, 0, top, w - .34, '#6d5a4c');
    const S = (F, off, a, b, c, e, t = .15) => K.strip(g, F, off, a, b, c, e, t, o.wood);
    for (const F of [1, 2, 3]) { const L = (F % 2 ? d : w) / 2, k = (F % 2 ? w : d) / 2 + .025; for (const q of [Y + .08, Y + h * .5, top - .08]) S(F, k, -L, q, L, q); for (const s of [-L + .08, 0, L - .08]) S(F, k, s, Y, s, top); for (const m of [-1, 1]) S(F, k, m * L, Y + h * .5, m * (L - .8), Y + .05) }
    // the open front: heavy posts, tie beam, knee braces
    for (const m of [-1, 1]) { g.box(m * (w / 2 - .08), Y, d / 2, .24, h, .24, o.wood); K.beam(g, [m * (w / 2 - .15), top - .72, d / 2], [m * (w / 2 - .85), top - .05, d / 2], .14, o.wood) } g.box(0, top - .16, d / 2, w + .1, .24, .22, o.wood);
    K.roof(g, { y: top, w, d, h: rise, ...o.hi, wall: o.wall, wood: o.wood, over: .3, gable: .25, courses: 3 });
    for (const m of [-1, 1]) K.strip(g, 0, d / 2 + .03, m * .1, top + rise * .45, m * .75, top + .05, .12, o.wood);
    // hearth with its hood, up into the chimney
    const hx = -f * .12, hz = -d / 2 + 1.05; g.box(hx, Y, hz, 1.45, .75, .95, o.stone); g.box(hx, Y + .75, hz, 1.6, .1, 1.08, C.stoneDark); glow(g, 1.8, () => { g.cyl(hx, Y + .85, hz + .08, .52, .3, .16, 7, C.ember); g.cyl(hx - .1, Y + .95, hz + .1, .16, 0, .5, 4, C.flame); g.cyl(hx + .16, Y + .95, hz + .16, .13, 0, .36, 4, C.ember) });
    g.box(hx, Y + 1.5, -d / 2 + .5, 1.4, .16, .75, C.stoneDark); g.box(hx, Y + 1.66, -d / 2 + .42, 1.1, h - 1.7, .55, o.stone); g.box(hx, Y, -d / 2 + .38, 1.2, 1.5, .42, C.soot);
    for (let i = 0; i < 4; i++) { const u = (.15 + i * .3) * f; K.strip(g, f > 0 ? 1 : 3, -w / 2 + .19, u, Y + .75, u, Y + 1.5, .07, IRON); if (i % 2) K.strip(g, f > 0 ? 1 : 3, -w / 2 + .21, u - .13, Y + 1.42, u + .13, Y + 1.42, .14, IRONL) }
    const cx = f * .4, cz = -d / 2 + .1, ct = top + rise + .75; g.box(cx, o.base, cz - .22, 1.15, top - .55 - o.base, .5, o.stone); g.box(cx, top - .55, cz, .84, ct - top + .55, .84, o.stone); g.box(cx, ct - .42, cz, .96, .13, .96, C.stoneDark); g.box(cx, ct, cz, 1.02, .16, 1.02, C.stoneDark); for (const m of [-1, 1]) g.box(cx + m * .2, ct + .16, cz, .24, .3, .3, CLAY); K.smoke(g, cx, ct + .6, cz);
    bellows(g, hx - f * 1.12, Y + .5, hz, f > 0 ? 0 : Math.PI, .72); g.box(hx - f * 1.15, Y, hz, .5, .5, .5, C.timber);
  });
  // side bay: lean-to roof over charcoal and the grindstone
  const e = f * 1.03, q = f * 2.2, zl = -1.7, zr = .4; for (const v of [zl, zr]) post(g, o, q, v, 1.62, .14); K.beam(g, [q, 1.62, zl - .1], [q, 1.62, zr + .1], .14, o.wood);
  K.at(g, 0, 0, 0, f * Math.PI / 2, () => lean(g, f > 0 ? -zr - .22 : zl - .22, f > 0 ? -zl + .22 : zr + .22, 1.04, 2.3, 2.42, 1.62, o.hi, 2));
  heap(g, o, f * 1.6, -1.05, .56, .75, COAL);
  const gx = f * 1.72, gz = 1, gy = H(gx, gz); g.box(gx, gy - .2, gz, .34, .42, .9, C.plank); for (const m of [-1, 1]) K.beam(g, [gx + m * .22, gy - .1, gz], [gx + m * .22, gy + .82, gz], .1, C.timber, 1); K.log(g, gx, gy + .74, gz, .17, .46, 0, '#cfc6b6', '#b9afa0', 10); K.beam(g, [gx - .32, gy + .74, gz], [gx + .32, gy + .74, gz], .07, IRON, 1);
  // yard
  const ax = -f * .5; anvil(g, ax, H(ax, 1.4), 1.4, f > 0 ? .25 : 2.9, 1.1, 1); trough(g, o, f * .95, 1.72, 0, 1);
  // sign: a horseshoe on the family's colour
  const sx = f * 2.32, sz = 1.6, m = -f; post(g, o, sx, sz, 3.3, .14); g.box(sx + m * .42, 3.1, sz, .95, .09, .09, o.wood); g.box(sx + m * .5, 2.43, sz, .62, .62, .07, o.accent);
  for (const F of [0, 2]) K.at(g, sx + m * .5, 2.75, sz, 0, () => { const S = (a, b, c, e) => K.strip(g, F, .06, a, b, c, e, .1, C.pale); S(-.15, -.2, -.17, .08); S(.15, -.2, .17, .08); S(-.17, .07, 0, .2); S(0, .2, .17, .07) });
} });

// Age 2: the silver mine. A timbered adit into a rocky hill, a windlass over the shaft on top
ART.add('smith-mine', { age: 2, w: 5, d: 5, budget: 900, draw(g, o) {
  const { r, H } = o, f = r() < .5 ? 1 : -1, hz = -.8, ROCK = ['#8f887c', '#a19a8d', '#7d766b'], turf = o.snow ? SNOW : o.clime.grass[0], T = 2.35;
  const hill = (i, p) => i % 4 === 1 ? ROCK[1] : turf;
  land(g, o, 0, hz, 12, [[2.4, 1.68, -.3, ROCK, .06], [2.18, 1.52, .75, i => i === 2 || i === 7 ? turf : ROCK[i * 2 % 3], .16], [1.75, 1.2, 1.5, hill, .2], [1.05, .75, T - .1, () => turf, .06]], T);
  for (const [x, y, z, s, a] of [[-2, .1, .35, .45, 1], [2.05, .1, .2, .4, 2], [-1.55, .8, -.0, .42, 0], [1.6, .75, .05, .36, 3], [-1.9, .9, -1.3, .4, 2], [1.3, 1.1, -1.75, .45, 1], [-.4, .7, -2.15, .4, 4]]) lump(g, x, H(x, z) + y, z, s, ROCK[(a + 1) % 3], a);
  // the adit
  const pz = .78, pw = .62, ph = 1.5; K.at(g, 0, H(0, pz), 0, 0, () => {
    g.box(0, -.3, pz - .62, pw * 2 + .5, ph + .5, 1.1, ROCK[2]); g.quad([-pw, 0, pz - .05], [pw, 0, pz - .05], [pw, ph, pz - .05], [-pw, ph, pz - .05], HOLE);
    for (const m of [-1, 1]) { g.box(m * pw, -.3, pz, .24, ph + .3, .24, o.wood); K.beam(g, [m * (pw + .45), -.1, pz + .4], [m * (pw + .05), ph * .75, pz + .06], .13, C.log); for (let i = 0; i < 2; i++) lump(g, m * (pw + .5), i * .42 - .05, pz - .1 - i * .1, .36 - i * .06, ROCK[i], i + m) }
    g.box(0, ph, pz, pw * 2 + .75, .26, .32, o.wood); g.box(0, ph + .26, pz - .35, pw * 2 + .55, .11, 1.05, C.plank);
    glow(g, 1.6, () => g.box(pw - .02, ph - .42, pz + .17, .15, .22, .13, C.flame)); g.box(pw - .02, ph - .2, pz + .17, .19, .06, .17, IRON);
    // rails, and the cart of ore
    const z1 = 2.4; for (let v = 1; v < z1; v += .4) g.box(0, -.1, v, .95, .17, .15, C.timber); for (const m of [-1, 1]) g.box(m * .3, .07, (pz + z1) / 2, .07, .08, z1 - pz, IRONL);
    const c = 1.65; g.box(0, .32, c, .78, .46, .98, C.plank); g.box(0, .72, c, .86, .09, 1.06, IRON); g.box(0, .3, c, .82, .08, 1.02, IRON); for (const m of [-1, 1]) for (const n of [-.28, .28]) K.wheel(g, m * .37, .24, c + n, .16, 0, IRON);
    lump(g, -.16, .78, c - .2, .23, ROCK[0]); lump(g, .15, .78, c + .2, .22, '#dfe6ec', 1); lump(g, .16, .78, c - .25, .17, '#c9d3db', 2); lump(g, -.17, .78, c + .24, .17, ROCK[2], 3) });
  // windlass on the hilltop, under a scrap of roof
  const wx = f * .35, wz = hz - .05, y = H(wx, wz) + T - .2; g.box(wx, y, wz, 1.25, .34, 1.05, C.timber); g.box(wx, y + .34, wz, .85, .02, .65, HOLE);
  for (const m of [-1, 1]) for (const n of [-1, 1]) K.beam(g, [wx + m * .62, y + .1, wz + n * .4], [wx + m * .58, y + 1.45, wz + n * .06], .11, o.wood);
  K.log(g, wx, y + 1.12, wz, 1.3, .14, 0, C.logEnd, C.log, 6); K.log(g, wx, y + 1.12, wz, .36, .19, 0, C.straw, C.straw, 6); K.beam(g, [wx, y + .75, wz + .1], [wx, y + 1.1, wz + .1], .05, C.straw); g.cyl(wx, y + .45, wz + .1, .16, .2, .32, 6, C.plank); K.beam(g, [wx + f * .7, y + 1.12, wz], [wx + f * .7, y + 1.45, wz], .07, IRON); K.beam(g, [wx + f * .7, y + 1.42, wz], [wx + f * .98, y + 1.42, wz], .07, C.log, 1);
  K.roof(g, { x: wx, z: wz, y: y + 1.4, w: .8, d: 1.3, h: .42, ridge: 'x', ...o.hi, over: .16, gable: .12, courses: 1 });
  // spoil with silver glints; the little refining hearth
  heap(g, o, f * 1.65, 1.55, .72, .72, ROCK, 8); for (const [u, v, k, s] of [[-.2, .32, .42, .17], [.25, .1, .5, .15], [-.05, -.1, .66, .16]]) lump(g, f * 1.65 + u, H(f * 1.65 + u, 1.55) + k, 1.55 + v, s, '#dfe6ec', k * 9);
  const ex = -f * 1.65, ez = 1.6, ey = H(ex, ez); g.cyl(ex, ey - .3, ez, .52, .42, 1.05, 8, CLAY); g.cyl(ex, ey + .75, ez - .08, .24, .17, .65, 6, CLAYD); K.smoke(g, ex, ey + 1.6, ez); g.box(ex, ey - .1, ez + .4, .44, .5, .16, CLAYD); glow(g, 1.6, () => K.strip(g, 0, ez + .5, ex, ey + .04, ex, ey + .32, .28, C.ember));
  K.sack(g, ex + f * .62, ez + .5, H(ex + f * .62, ez + .5) - .03, .95);
} });

// A corner of any smith's yard: anvil, tool rack, coal
ART.add('smith-extra', { age: 1, w: 2, d: 2, budget: 200, draw(g, o) {
  const { r, H } = o, f = r() < .5 ? 1 : -1; anvil(g, f * .25, H(f * .25, .38), .38, f > 0 ? .3 : 2.85, .95, 1);
  for (const m of [-1, 1]) post(g, o, m * .78, -.72, 1.45, .12); for (const y of [.62, 1.28]) K.beam(g, [-.8, y, -.72], [.8, y, -.72], .1, o.wood);
  [-.5, 0, .5].forEach((x, i) => { K.strip(g, 0, -.63, x, .35, x, 1.3, .07, i === 1 ? C.logEnd : IRON); if (i < 2) g.box(x, 1.02 - i * .1, -.6, .3 - i * .04, .17, .13, IRONL) });
  heap(g, o, -f * .58, .1, .4, .42, COAL, 6);
} });
}
