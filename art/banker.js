// The Bankers' trade: a money changer's booth, a counting house over an arcade, a domed bank, and a street corner with scales.
// Gold coins and balance scales run through all of them.
{
const K = ART.K, C = K.C, GD = '#b98a30', GL = '#f2cf6a', STRONG = '#6f6a70';
// Floor level that clears the ground at every corner
const floor = (o, x, z, w, d, min) => { let m = min; for (const i of [-1, 1]) for (const j of [-1, 1]) m = Math.max(m, o.H(x + i * w / 2, z + j * d / 2) + .1); return m };
const at = (g, o, x, z, a, f) => K.at(g, x, o.H(x, z), z, a, f);
// Paving that follows the ground
const pave = (g, o, x0, z0, x1, z1, nx, nz, cols) => { const P = (i, j) => { const x = lerp(x0, x1, i / nx), z = lerp(z0, z1, j / nz); return [x, o.H(x, z) + .05, z] }; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) g.quad(P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j), cols[(i + j) % cols.length]) };
// Steps up to a door at floor F, front edge going out from z
const steps = (g, o, x, z, w, F, n, run = .28, h = C.stone) => { const y0 = o.H(x, z + n * run), k = Math.max(.12, F - y0) / (n + 1); for (let i = 0; i < n; i++) K.shade(g, 1.02 + i * .04, () => g.box(x, o.base, z + (n - i) * run / 2, w + (n - 1 - i) * .16, F - (i + 1) * k - o.base, (n - i) * run, h)) };
// A crooked stack of n fat coins
const stack = (g, x, y, z, r, n, t = r * .55, sides = 6) => { for (let i = 0; i < n; i++) { const q = i * 2.4; g.cyl(x + Math.cos(q) * r * .07, y + i * t, z + Math.sin(q) * r * .07, r, r, t, sides, i % 2 ? GD : i === n - 1 ? GL : C.gold, i === n - 1) } };
// Cheap round knob
const orb = (g, x, y, z, r, h, n = 6, under = h) => { g.cyl(x, y - r, z, r * .45, r, r * .85, n, under, 0); g.cyl(x, y - r * .15, z, r, r * .3, r * 1.05, n, h) };
// Corner stones, k to a corner
const corners = (g, w, y, d, H, h, faces, k = 4) => { for (const f of faces) { const L = (f % 2 ? d : w) / 2, off = (f % 2 ? w : d) / 2 + .03, H1 = H / k; for (const m of [-1, 1]) for (let i = 0; i < k; i++) { const q = y + H1 * (i + .5), l = i % 2 ? .22 : .38; K.strip(g, f, off, m * L, q, m * (L - l), q, H1 - .08, h) } } };
// A coin standing on edge, seen from both sides, with a raised lozenge
const coin = (g, x, y, z, r, t = .12) => { K.log(g, x, y, z, t, r, 1, GD, C.gold, 10); for (const m of [-1, 1]) K.face(g, [[x + r * .45, y, z + m * (t / 2 + .025)], [x, y + r * .6, z + m * (t / 2 + .025)], [x - r * .45, y, z + m * (t / 2 + .025)], [x, y - r * .6, z + m * (t / 2 + .025)]], GL, [0, 0, m]) };
// Balance scales facing z, total height h. tip leans the beam; load puts coins in the low pan
const scales = (g, x, y, z, h, { tip = .1, color = C.gold, load = 1, foot = 1, n = 6, k = 1 } = {}) => {
  const a = h * .46, t = h * .06 * k, top = y + h * .88, r = h * .2;
  if (foot) g.cyl(x, y, z, h * .2, h * .1, h * .1, 6, color); K.beam(g, [x, y, z], [x, top, z], t * 1.2, color); orb(g, x, top + t, z, t * 1.6, color, 5);
  K.beam(g, [x - a, top - tip * h, z], [x + a, top + tip * h, z], t, color, 1);
  for (const m of [-1, 1]) { const px = x + m * a, py = top + m * tip * h, q = py - h * .46; for (const s of [-1, 1]) { const e = t * .3, X1 = px + s * r * .92, Y1 = q + h * .06; for (const zz of [1, -1]) K.face(g, [[px - e, py, z + zz * .01], [px + e, py, z + zz * .01], [X1 + e, Y1, z + zz * .01], [X1 - e, Y1, z + zz * .01]], zz > 0 ? color : GD, [0, 0, zz]) }
    g.cyl(px, q, z, r * .5, r, h * .07, n, color); if (load && m < 0) stack(g, px, q + h * .07, z, r * .55, 2, h * .06, 6) }
};
// Iron-bound chest facing +z, lid thrown back, heaped with gold
const chest = (g, w = .8, h = '#7a4a2c') => { const d = w * .62, H = w * .5; g.box(0, -.08, 0, w, H + .08, d, h); for (const m of [-1, 1]) K.strip(g, 0, d / 2 + .02, m * w * .32, 0, m * w * .32, H, w * .1, C.iron); K.strip(g, 0, d / 2 + .03, 0, H * .5, 0, H, w * .16, C.gold);
  K.block(g, [0, H + d * .42, -d * .62], [w / 2, 0, 0], [0, d * .45, -d * .16], [0, w * .03, w * .09], h); K.at(g, 0, H, 0, 0, () => { g.cyl(0, 0, 0, d * .52, d * .14, w * .2, 7, C.gold); g.cyl(w * .27, 0, .02, d * .3, .02, w * .13, 5, GL); g.cyl(-w * .27, 0, .04, d * .3, .02, w * .12, 5, GD) }) };
// Three gilt balls on a bracket out over +z: the money changer's sign in every age of the firm
const balls = (g, x, y, z, s = 1) => { K.beam(g, [x, y, z], [x, y, z + .95 * s], .08, C.iron, 1); K.beam(g, [x, y - .4 * s, z], [x, y, z + .55 * s], .06, C.iron); for (const [q, d] of [[.32, .3], [.8, .3], [.56, .62]]) { K.strip(g, 1, x, -(z + q * s), y - d * s, -(z + q * s), y, .04, C.iron); K.strip(g, 3, -x, z + q * s, y - d * s, z + q * s, y, .04, C.iron); orb(g, x, y - d * s - .1 * s, z + q * s, .19 * s, C.gold, 6, GD) } };
// Striped cloth sloping out over +z from a wall
const awning = (g, x, y, z, w, dep, drop, color, n = 6) => { for (let i = 0; i < n; i++) { const a = x - w / 2 + w * i / n, b = a + w / n, h = i % 2 ? C.cloth : color; g.quad([a, y - drop, z + dep], [b, y - drop, z + dep], [b, y, z], [a, y, z], h); g.quad([a, y - drop - .2, z + dep], [b, y - drop - .2, z + dep], [b, y - drop, z + dep], [a, y - drop, z + dep], h) } K.shade(g, .62, () => { g.quad([x - w / 2, y - .03, z], [x + w / 2, y - .03, z], [x + w / 2, y - drop - .03, z + dep], [x - w / 2, y - drop - .03, z + dep], C.cloth); g.quad([x + w / 2, y - drop - .2, z + dep - .02], [x - w / 2, y - drop - .2, z + dep - .02], [x - w / 2, y - drop, z + dep - .02], [x + w / 2, y - drop, z + dep - .02], C.cloth) }) };
// Four-sided striped canopy on poles, open all round
const canopy = (g, w, d, h, rise, color) => { const a = w / 2, b = d / 2; for (const i of [-1, 1]) for (const j of [-1, 1]) g.box(i * (a - .1), -.25, j * (b - .1), .09, h + .25, .09, C.timber);
  const Q = [[-a, b], [a, b], [a, -b], [-a, -b]]; for (let i = 0; i < 4; i++) { const p = Q[i], q = Q[(i + 1) % 4], n = 4; for (let j = 0; j < n; j++) { const P = t => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)], s = P(j / n), e = P((j + 1) / n), c = j % 2 ? C.cloth : color; g.tri([s[0], h, s[1]], [e[0], h, e[1]], [0, h + rise, 0], c); g.quad([s[0], h - .2, s[1]], [e[0], h - .2, e[1]], [e[0], h, e[1]], [s[0], h, s[1]], c) } }
  K.shade(g, .6, () => g.quad([-a, h - .06, -b], [a, h - .06, -b], [a, h - .06, b], [-a, h - .06, b], C.cloth)); orb(g, 0, h + rise + .08, 0, .14, C.gold) };
// Table with a cloth over the front, standing on the ground
const table = (g, w, d, h, cloth) => { g.box(0, -.2, 0, w, h + .1, d, cloth); g.box(0, h - .1, 0, w + .12, .1, d + .12, C.plank); K.strip(g, 0, d / 2 + .02, -w / 2, .12, w / 2, .12, .1, C.gold) };
// Clipped tree in a tub
const tub = (g, y = 0, s = 1) => { g.box(0, y - .15, 0, .42 * s, .5 * s, .42 * s, C.clay); g.cyl(0, y + .3 * s, 0, .05, .05, .3 * s, 4, C.timber, 0); orb(g, 0, y + .88 * s, 0, .38 * s, C.leafDark, 7) };
// Heavy iron bars over a window
const bars = (g, f, s, y, off, w, h, n = 3) => { for (let i = 0; i < n; i++) { const q = s - w / 2 + w * (i + .5) / n; K.strip(g, f, off + .08, q, y - .04, q, y + h + .04, .06, C.iron) } K.strip(g, f, off + .09, s - w / 2, y + h * .5, s + w / 2, y + h * .5, .06, C.iron) };
const under = (g, x, y, z, w, d, h) => K.shade(g, .7, () => g.quad([x - w / 2, y, z - d / 2], [x + w / 2, y, z - d / 2], [x + w / 2, y, z + d / 2], [x - w / 2, y, z + d / 2], h));

ART.add('banker-1', { age: 3, w: 6, d: 6, budget: 1300, draw(g, o) {
  const p = K.late(o), { r } = o, s = r() < .5 ? -1 : 1, X = -.75 * s, Z = -1.15, w = 3.5, d = 2.7, F = floor(o, X - .5 * s, Z, w + 1, d, .25), H = 3.5 + r() * .25, zf = Z + d / 2, cloth = r() < .5 ? o.accent : p.tile, turn = (r() - .5) * .2;
  pave(g, o, -2.95, .1, 2.95, 2.95, 5, 3, ['#cdbf9f', '#bfae8c', '#d6cab0']);
  K.at(g, X, 0, Z, 0, () => {
    K.footing(g, o, w, d, F, p.trim); g.box(0, F, 0, w, H, d, p.stucco); K.ledge(g, w, F + 2.15, d, p.trim, .08, .12); corners(g, w, F, d, 2.15, p.trim, [0, 1, 2, 3], 3);
    K.wins(g, 0, d / 2, F + 2.55, w - .2, 3, .42, .6, p.trim, { shut: p.iron }); K.wins(g, 2, d / 2, F + 2.55, w - .6, 2, .42, .6, p.trim, { shut: p.iron }); for (const f of [1, 3]) K.arch(g, f, 0, F + 2.45, w / 2, .46, .8, { ring: p.trim, bar: o.wood }); K.arch(g, 2, .5, F + .7, d / 2, .6, 1, { ring: p.trim, bar: C.iron });
    K.roof(g, { y: F + H, w, d, h: 1.05, ridge: 'x', style: 'tile', color: p.tile, wall: p.stucco, over: .3, gable: .2 }); K.chimney(g, -s * w * .3, -.5, F + H + .2, F + H + 1.6, p.stucco2, .42);
    // the counter, a wide arch full of light, with scales and stacks on its sill
    const c = -.42 * s; K.arch(g, 0, c, F + .85, d / 2, 1.5, 1.2, { ring: p.trim, t: .14 }); g.box(c, F + .7, d / 2 + .16, 1.95, .13, .42, C.plank); g.box(c, F, d / 2 + .1, 1.7, .7, .2, p.stucco2); K.at(g, c, F + .83, d / 2 + .2, 0, () => { stack(g, -.6, 0, 0, .14, 3); stack(g, -.3, 0, .06, .12, 2); stack(g, .62, 0, .02, .14, 2) }); scales(g, c + .15, F + .83, d / 2 + .18, .72, { load: 0 });
    awning(g, c, F + 2.12, d / 2 + .04, 2.15, .85, .38, cloth);
    const e = 1.22 * s; K.arch(g, 0, e, F, d / 2, .66, 1.55, { color: p.iron, ring: p.trim }); K.strip(g, 0, d / 2 + .08, e, F + .05, e, F + 1.5, .05, C.gold);
  });
  steps(g, o, X + 1.22 * s, zf, .9, F, 2, .26, p.trim); balls(g, X + 1.22 * s, F + 2.95, zf, 1.15);
  // strongroom: a squat stone lean-to with one barred window
  const lx = X + s * (w / 2 + .72), lw = 1.4, ld = 2; K.at(g, lx, 0, Z - .2, 0, () => { K.shade(g, .97, () => g.box(0, o.base, 0, lw, F + 1.55 - o.base, ld, o.stone)); const f = 0; K.arch(g, f, 0, F + .5, ld / 2, .5, .6, { ring: C.stoneDark }); bars(g, f, 0, F + .5, ld / 2, .5, .6); const S = s > 0 ? 1 : 3; K.strip(g, S, lw / 2 + .02, -.5, F + .35, -.1, F + .35, .2, C.stoneDark); K.strip(g, S, lw / 2 + .02, .2, F + .95, .65, F + .95, .2, C.stoneDark);
    const u = -s * lw / 2, v = s * (lw / 2 + .22), yb = F + 2.12, yl = F + 1.52, zz = ld / 2; for (const m of [-1, 1]) K.face(g, [[u, F + 1.5, m * zz], [s * lw / 2, F + 1.5, m * zz], [u, yb, m * zz]], o.stone, [0, 0, m]); K.block(g, [(u + v) / 2, (yb + yl) / 2, 0], [(v - u) / 2, (yl - yb) / 2, 0], [.03, .06, 0], [0, 0, zz + .15], o.snow ? '#eef3f6' : p.tile) });
  // the banco itself, out in the street: striped canopy, cloth, great scales and the day's gold
  at(g, o, 1.55 * s, 1.55, turn, () => { canopy(g, 1.95, 1.6, 2.05, .75, cloth); table(g, 1.35, .7, .78, p.iron); K.at(g, 0, .78, 0, 0, () => { stack(g, -.5, 0, .12, .15, 4); stack(g, -.48, 0, -.2, .14, 2); stack(g, .52, 0, .14, .15, 2) }); scales(g, .05, .78, -.05, .95) });
  at(g, o, -.35 * s, 2.2, .35 * s, () => chest(g, .78)); at(g, o, -2.45 * s, 1.1, 0, () => tub(g)); at(g, o, -1.75 * s, 2.3, .3, () => { g.box(0, .34, 0, 1, .09, .34, C.plank); for (const m of [-1, 1]) g.box(m * .38, -.2, 0, .1, .54, .28, C.timber) });
} });

ART.add('banker-2', { age: 3, w: 6, d: 6, budget: 1300, draw(g, o) {
  const p = K.late(o), { r } = o, s = r() < .5 ? -1 : 1, X = -.95 * s, Z = -.75, w = 3.8, d = 3.7, F = floor(o, 0, Z, 5.8, d, .3), h1 = 2.3, h2 = 2.05, h3 = 1.35 + r() * .2, y2 = F + h1, y3 = y2 + h2, top = y3 + h3, zf = Z + d / 2, cloth = r() < .5 ? o.accent : p.tile;
  pave(g, o, -2.95, zf, 2.95, 2.95, 5, 2, ['#cdbf9f', '#bfae8c', '#d6cab0']);
  K.at(g, X, 0, Z, 0, () => {
    K.footing(g, o, w, d, F, p.trim); g.box(0, F, -.5, w - .02, h1, d - 1, p.stucco2); under(g, 0, y2 - .02, d / 2 - .5, w, 1, p.stucco2);
    K.arcade(g, { z: d / 2, y: F, w, h: h1, n: 3, d: .42, pier: .34, color: p.stucco, trim: p.trim });
    for (const m of [-1, 1]) { K.arch(g, 2, m * .9, F + .65, d / 2, .56, 1, { ring: p.trim }); bars(g, 2, m * .9, F + .65, d / 2, .56, .95, 2) }
    K.at(g, 0, 0, -.5, 0, () => { K.arch(g, 0, 0, F, d / 2 - .5, .8, 1.6, { color: p.iron, ring: p.trim }); for (const m of [-1, 1]) K.arch(g, 0, m * 1.2, F + .55, d / 2 - .5, .6, 1.05, { ring: p.trim }) });
    g.box(0, y2, 0, w, h2 + h3, d, p.stucco); corners(g, w, y2 + .13, d, h2 - .13, p.trim, [0, 1, 2, 3], 3); K.ledge(g, w, y2, d, p.trim, .1, .13); K.ledge(g, w, y3, d, p.trim, .08, .1); K.ledge(g, w, top - .06, d, p.trim, .22, .18);
    // piano nobile, with the firm's arms between its windows
    for (const m of [-1, 1]) K.arch(g, 0, m * 1.2, y2 + .45, d / 2, .62, 1.2, { ring: p.trim, bar: o.wood }); g.box(0, y2 + .32, d / 2 + .02, 1.24, 1.5, .1, p.iron); scales(g, 0, y2 + .45, d / 2 + .14, 1.12, { tip: .06, load: 0, foot: 0, n: 5 });
    K.wins(g, 0, d / 2, y3 + .42, w - .2, 3, .46, .6, p.trim, { shut: p.iron }); for (const f of [1, 3]) { K.wins(g, f, w / 2, y2 + .5, d - .5, 2, .56, 1.1, p.trim, { arch: 1 }) } K.wins(g, 2, d / 2, y2 + .5, w - .4, 2, .56, 1.1, p.trim, { arch: 1 }); K.wins(g, 2, d / 2, y3 + .42, w - .2, 3, .46, .6, p.trim, { shut: p.iron });
    K.hip(g, { y: top + .1, w, d, h: 1.05, style: 'tile', color: p.tile, over: .32, courses: 2, knob: 0 }); K.chimney(g, s * w * .3, -d * .26, top + .2, top + 1.65, p.stucco2, .44);
    // roof lantern where the lookout watches for ships and couriers
    const L = top + .8; g.box(0, L - .2, 0, 1.3, .55, 1.3, p.trim); for (const i of [-1, 1]) for (const j of [-1, 1]) g.box(i * .52, L + .35, j * .52, .18, .75, .18, p.trim); K.hip(g, { y: L + 1.1, w: 1.22, d: 1.22, h: .6, style: 'tile', color: C.copper, over: .18, courses: 2, knob: 0 }); under(g, 0, L + 1.05, 0, 1.4, 1.4, p.trim); g.cyl(0, L + 1.6, 0, .04, .04, .4, 4, C.gold, 0); coin(g, 0, L + 2.2, 0, .3, .1);
  });
  steps(g, o, X, zf, 1.6, F, 2, .27, p.trim); balls(g, X - s * (w / 2 - .12), y2 + 1.55, zf, 1.1);
  // strongroom wing: rusticated stone, iron door, and the counting done up on its terrace in the fresh air
  const W = 1.95, wd = 2.9, wx = X + s * (w / 2 + W / 2), wh = 2.35; K.at(g, wx, 0, Z - .1, 0, () => {
    g.box(0, o.base, 0, W, F + wh - o.base, wd, o.stone); for (const y of [.5, 1.05, 1.6]) for (const f of [0, 2, s > 0 ? 1 : 3]) K.strip(g, f, (f % 2 ? W : wd) / 2 + .015, -(f % 2 ? wd : W) / 2, F + y, (f % 2 ? wd : W) / 2, F + y, .07, C.stoneDark); K.ledge(g, W, F + wh, wd, p.trim, .08, .14);
    K.arch(g, 0, 0, F, wd / 2, 1, 1.7, { color: C.iron, ring: p.trim, t: .16 }); for (const y of [.35, .85]) K.strip(g, 0, wd / 2 + .08, -.48, F + y, .48, F + y, .1, C.steelDark); K.log(g, 0, F + 1.18, wd / 2 + .1, .1, .19, 1, GD, C.gold, 8);
    const S = s > 0 ? 1 : 3; for (const q of [-.7, .7]) { g.win(S, q, F + 1.15, W / 2, .46, .5, C.stoneDark); bars(g, S, q, F + 1.15, W / 2, .46, .5, 2) }
    const T = F + wh + .14, e = W / 2 - .02, b = wd / 2 - .02; for (const [x, z, a, c] of [[0, b, W, .12], [0, -b, W, .12], [s * e, 0, .12, wd]]) g.box(x, T + .36, z, a, .1, c, p.trim); for (const [x, z] of [[-.3, b], [.3, b], [0, -b], [s * e, -.5], [s * e, .5]]) g.box(x, T, z, .12, .36, .12, p.trim);
    for (const m of [-1, 1]) { g.box(s * e, T, m * b, .3, .5, .3, p.trim); stack(g, s * e, T + .5, m * b, .18, 2, .13) }
    K.at(g, -.1 * s, T, .1, 0, () => { g.box(0, 0, 0, .8, .5, 1.1, cloth); stack(g, -.1, .5, .3, .18, 2, .12); stack(g, -.12, .5, -.24, .18, 4, .12) });
  }); steps(g, o, wx, Z - .1 + wd / 2, 1.2, F, 2, .27, o.stone);
  // the day's takings, on their way in
  at(g, o, 2.35 * s, 2.35, -.3 * s, () => chest(g, .9)); at(g, o, -2.55 * s, 1.75, 0, () => tub(g, 0, 1.1)); at(g, o, .45 * s, 1.75, 0, () => tub(g, 0, 1.1));
} });

ART.add('banker-3', { age: 3, w: 6, d: 6, budget: 1300, draw(g, o) {
  const p = K.late(o), { r } = o, Z = -.8, w = 5.3, d = 4, F = floor(o, 0, Z, 5.8, d + 1, .62), H = 3.3 + r() * .2, top = F + H, zf = Z + d / 2, D = 1.95 + r() * .25, s = r() < .5 ? -1 : 1;
  K.at(g, 0, 0, Z, 0, () => {
    K.footing(g, o, w + .1, d + .1, F, p.trim); g.box(0, F, 0, w, H, d, p.stucco); corners(g, w, F, d, H - .1, p.trim, [0, 1, 2, 3]); K.ledge(g, w, top - .1, d, p.trim, .2, .2);
    for (const m of [-1, 1]) K.arch(g, 0, m * 2.12, F + .75, d / 2, .62, 1.6, { ring: p.trim, bar: p.iron }); for (const f of [1, 3]) K.wins(g, f, w / 2, F + .75, d - .5, 2, .74, 1.7, p.trim, { arch: 1, bar: p.iron });
    // round the back, the vault: a great round iron door
    K.at(g, 0, F + 1.3, -d / 2 - .06, 0, () => { K.face(g, Array.from({ length: 12 }, (_, i) => [Math.cos(i * .5236) * 1.08, Math.sin(i * .5236) * 1.08, .03]), p.trim, [0, 0, -1]); K.log(g, 0, 0, -.06, .22, .85, 1, C.steelDark, STRONG, 12); K.log(g, 0, 0, -.2, .1, .24, 1, GD, C.gold, 8); for (const a of [0, 1.047, 2.094]) K.strip(g, 2, .2, -Math.cos(a) * .6, -Math.sin(a) * .6, Math.cos(a) * .6, Math.sin(a) * .6, .1, C.gold) }); for (const m of [-1, 1]) K.arch(g, 2, m * 1.85, F + .75, d / 2, .62, 1.6, { ring: p.trim, bar: p.iron });
    // stacks of stone-sized coins stand on the corners in place of urns
    for (const i of [-1, 1]) for (const j of [-1, 1]) { g.box(i * (w / 2 - .22), top + .1, j * (d / 2 - .22), .52, .3, .52, p.trim); stack(g, i * (w / 2 - .22), top + .4, j * (d / 2 - .22), .25, 3, .19) }
    // attic, drum and dome
    g.box(0, top + .1, -.1, 3.9, .4, 3.7, o.snow ? '#eef3f6' : p.stucco2); const y = top + .5; g.cyl(0, y, -.1, 1.68, 1.68, 1.05, 10, p.stucco, 0); g.cyl(0, y + 1.05, -.1, 1.86, 1.86, .16, 10, p.trim); for (let i = 0; i < 10; i++) K.at(g, 0, 0, -.1, (i + .5) / 10 * 6.2832 + Math.PI / 2, () => i % 2 ? K.arch(g, 0, 0, y + .2, 1.68 * .951, .42, .68, { ring: p.trim, seg: 4 }) : K.strip(g, 0, 1.68 * .951 + .03, 0, y, 0, y + 1.05, .3, p.trim));
    const t = K.dome(g, 0, y + 1.2, -.1, 1.68, D, C.copper);
    for (let j = 0; j < 10; j += 2) for (let i = 0; i < 4; i++) { const a = -j * .62832, P = (q, e) => { const u = q / 4 * Math.PI / 2 * .94, R = Math.cos(u) * 1.68 + .05, c = Math.cos(a), n = Math.sin(a); return [c * R - n * e, y + 1.23 + Math.sin(u) * D, -.1 + n * R + c * e] }; K.face(g, [P(i, -.075), P(i, .075), P(i + 1, .075), P(i + 1, -.075)], C.gold, [Math.cos(a), .5, Math.sin(a)]) } g.cyl(0, t - .08, -.1, .36, .32, .5, 8, p.trim); scales(g, 0, t + .4, -.1, 1.6, { load: 0, k: 1.35 });
  });
  // portico
  const pd = 1, pw = 3.3, zp = zf + pd; g.box(0, o.base, zf + pd / 2, pw + .2, F - .02 - o.base, pd + .1, p.trim); K.arch(g, 0, 0, F, zf, 1, 2.1, { color: p.iron, ring: p.trim, t: .15 }); K.strip(g, 0, zf + .08, 0, F, 0, F + 2.05, .06, C.gold); for (const m of [-.25, .25]) K.strip(g, 0, zf + .08, m - .09, F + 1, m + .09, F + 1, .18, C.gold);
  for (const m of [-1.4, -.62, .62, 1.4]) K.column(g, m, F, zp - .22, H - .55, .17, C.marble, 6); g.box(0, top - .55, zf + pd / 2, pw, .45, pd, p.trim); under(g, 0, top - .56, zf + pd / 2, pw, pd, p.trim); K.pediment(g, 0, top + .02, zp, pw, .95, pd + .3, p.stucco2, p.trim); coin(g, 0, top + .38, zp + .06, .33, .12);
  steps(g, o, 0, zp + .02, pw - .3, F, 3, .25, p.trim); for (const m of [-1, 1]) at(g, o, m * 2.35, 1.95, 0, () => { g.box(0, -.4, 0, .74, .85, .74, p.trim); stack(g, 0, .45, 0, .29, s * m > 0 ? 4 : 2, .18) });
} });

ART.add('banker-extra', { age: 3, w: 1.8, d: 1.8, budget: 220, draw(g, o) {
  const p = K.late(o), t = o.r() < .5 ? -1 : 1; at(g, o, 0, -.3, 0, () => { g.box(0, -.4, 0, .85, .8, .6, p.trim); g.box(0, .4, 0, .62, .25, .44, p.stucco2); scales(g, 0, .65, 0, 1.55, { tip: .07, k: 1.1 }) });
  at(g, o, .3 * t, .48, -.25 * t, () => chest(g, .74));
} });
}
