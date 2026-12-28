// The Stronghold choice: barracks, training ground, armoury and banners, plus the watchtower and fire watch every town may need.
{
const K = ART.K, C = K.C, LEATHER = '#a8432f', STEEL = '#a9b2ba';
// Stand something on the sloping ground at x, z
const put = (g, o, x, z, a, f) => K.at(g, x, o.H(x, z), z, a, f);
// A thin three-sided pole between two points: 6 triangles
const pole = (g, a, b, r, h) => { const P = (p, i) => { const t = i * 2.0944 + .5; return [p[0] + Math.cos(t) * r, p[1], p[2] - Math.sin(t) * r] }; for (let i = 0; i < 3; i++) g.quad(P(a, i), P(a, i + 1), P(b, i + 1), P(b, i), h) };
// A spear leaning from a to b
const spear = (g, a, b) => { pole(g, a, b, .045, C.logEnd); g.cyl(b[0], b[1], b[2], .1, 0, .36, 4, STEEL) };
// A flat disc facing +z. tilt leans its top back
const disc = (g, x, y, z, r, n, h, tilt = 0) => { const c = Math.cos(tilt), s = Math.sin(tilt), P = i => { const a = (i + .5) / n * 6.2832; return [x + Math.cos(a) * r, y + Math.sin(a) * r * c, z - Math.sin(a) * r * s] }; for (let i = 1; i < n - 1; i++) g.tri(P(0), P(i), P(i + 1), h) };
// Round painted shield hung on a wall, facing +z
const shield = (g, x, y, z, r, a, b) => { disc(g, x, y, z, r, 8, C.timber); disc(g, x, y, z + .025, r * .84, 8, a); K.block(g, [x, y, z + .05], [r * .16, 0, 0], [0, r * .74, 0], [0, 0, .01], b, 'uUvVN'); disc(g, x, y, z + .085, r * .24, 6, C.gold) };
// Long swallow-tailed banner hanging down from y, facing +z, with a pale band and diamond. back: draw the other side too
const banner = (g, x, y, z, w, h, color, trim = C.pale, back = 0) => {
  const a = w / 2, n = w * .55, one = () => { g.quad([-a, -h + n, 0], [a, -h + n, 0], [a, 0, 0], [-a, 0, 0], color); g.tri([-a, -h, 0], [0, -h + n, 0], [-a, -h + n, 0], color); g.tri([a, -h, 0], [a, -h + n, 0], [0, -h + n, 0], color);
    g.quad([-a, -w * .32, .025], [a, -w * .32, .025], [a, -w * .12, .025], [-a, -w * .12, .025], trim); const m = -h * .52, q = w * .3; g.quad([0, m - q * 1.4, .025], [q, m, .025], [0, m + q * 1.4, .025], [-q, m, .025], trim) };
  K.at(g, x, y, z, 0, one); if (back) K.at(g, x, y, z - .02, Math.PI, one);
};
// Pennant flying along +x from a pole top, seen from both sides
const pennant = (g, x, y, z, len, h, color, a = 0) => K.at(g, x, y, z, a, () => { const A = [0, 0, 0], B = [0, h, 0], m = len * .5, D = [m, h * .2, .12], E = [m, h * .92, .12], F = [len, h * .5, -.06]; g.quad(A, D, E, B, color); g.quad(B, E, D, A, color); g.tri(D, F, E, color); g.tri(E, F, D, color) });
// Trodden ground that follows the slope
const ground = (g, o, x0, z0, x1, z1, h, nx = 3, nz = 2) => { const P = (i, j) => { const x = x0 + (x1 - x0) * i / nx, z = z0 + (z1 - z0) * j / nz; return [x, o.H(x, z) + .05, z] }; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) g.quad(P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j), h) };
// Post-and-rail fence following the ground, n bays
const rails = (g, o, x0, z0, x1, z1, n, last = 1) => { const p = i => { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; return [x, o.H(x, z), z] }; for (let i = 0; i < n + last; i++) { const q = p(i); g.box(q[0], q[1] - .25, q[2], .15, 1.3, .15, o.wood) }
  for (let i = 0; i < n; i++) for (const y of [.42, .84]) { const a = p(i), b = p(i + 1), v = [(b[0] - a[0]) / 2, (b[1] - a[1]) / 2, (b[2] - a[2]) / 2], l = Math.hypot(v[0], v[2]); K.block(g, [a[0] + v[0], a[1] + v[1] + y, a[2] + v[2]], [-v[2] / l * .035, 0, v[0] / l * .035], [0, .055, 0], v, C.plank, 'nNV') } };
// A rack of n spears leaning on a rail, along local x
const rack = (g, w, n, wood) => { for (const m of [-1, 1]) K.beam(g, [m * w / 2, -.2, 0], [m * w / 2, 1.15, 0], .11, wood); K.beam(g, [-w / 2 - .1, 1.1, 0], [w / 2 + .1, 1.1, 0], .1, wood, 1); for (let i = 0; i < n; i++) { const x = -w / 2 + w * (i + .5) / n; spear(g, [x, -.1, .42], [x + .03, 1.95 + (i % 2) * .16, -.18]) } };
// Ladder from a to b (both centre points), lying in a plane that faces +z
const ladder = (g, a, b, n, h, w = .24) => { for (const m of [-w, w]) pole(g, [a[0] + m, a[1], a[2]], [b[0] + m, b[1], b[2]], .055, h); for (let i = 1; i < n; i++) { const f = i / n, c = a.map((v, k) => v + (b[k] - v) * f); K.block(g, c, [w, 0, 0], [0, .035, 0], [0, 0, .03], C.logEnd, 'uUVN') } };
const bucket = (g, x, y, z, s = 1) => { g.cyl(x, y, z, .12 * s, .17 * s, .3 * s, 6, LEATHER, 0); disc3(g, x, y + .27 * s, z, .15 * s, 6, C.water) };
const disc3 = (g, x, y, z, r, n, h) => { const P = i => { const a = i / n * 6.2832; return [x + Math.cos(a) * r, y, z - Math.sin(a) * r] }; for (let i = 1; i < n - 1; i++) g.tri(P(0), P(i), P(i + 1), h) };

ART.add('barracks', { age: 2, w: 7, d: 6, budget: 1000, draw(g, o) {
  const { r } = o, W = 6.3, D = 3.6, Z = -.8, S = 1.25, T = 3.1, h = 1.85 + r() * .25, f = D / 2, side = r() < .5 ? 1 : -1;
  ground(g, o, -3.3, 1, 3.3, 2.9, C.earth, 3, 1);
  K.at(g, 0, 0, Z, 0, () => {
    K.footing(g, o, W + .1, D + .1, .25); g.box(0, .25, 0, W + .08, S - .25, D + .08, o.stone);
    K.framed(g, W, S, D, T - S, o.wall, o.wood, { studs: 1.05, mid: 0 });
    K.roof(g, { y: T, w: W, d: D, h, ridge: 'x', ...o.hi, wall: o.wall, wood: o.wood, over: .26, gable: .2 });
    for (const m of [-1, 1]) for (const n of [-1, 1]) pole(g, [m * (W / 2 + .2), T + h - .25, -n * .3], [m * (W / 2 + .2), T + h + .75, n * .42], .07, o.wood); // crossed gable horns
    // the porch bay: a tall gable over double doors, with the town's shield
    const pw = 2, pf = f + .75, y = 3.4;
    g.box(0, o.base, f + .3, pw + .16, .25 - o.base, 1.06, o.stone); g.box(0, .25, f + .3, pw, y - .25, .9, o.wall);
    for (const m of [-1, 1]) { K.strip(g, 0, pf + .025, m * (pw / 2 - .08), .25, m * (pw / 2 - .08), y, .16, o.wood); K.strip(g, 0, pf + .025, m * .62, .25, m * .62, 1.85, .12, o.wood); K.strip(g, 1, pw / 2 + .02, m * .1 - f - .45, .25, m * .1 - f - .45, y, 0.001, o.wood) }
    K.strip(g, 0, pf + .03, -pw / 2, y - .08, pw / 2, y - .08, .16, o.wood); K.strip(g, 0, pf + .03, -.68, 1.9, .68, 1.9, .14, o.wood);
    K.roof(g, { z: 1.42, y, w: pw, d: 2.26, h: 1.3, ridge: 'z', ...o.hi, wall: o.wall, over: .28, gable: .2, courses: 3 });
    K.block(g, [0, 1.04, pf + .04], [.56, 0, 0], [0, .79, 0], [0, 0, .01], o.accent, 'uUvVN'); K.strip(g, 0, pf + .07, 0, .25, 0, 1.83, .05, C.soot); for (const v of [.6, 1.4]) K.strip(g, 0, pf + .075, -.5, v, .5, v, .09, C.iron);
    shield(g, 0, 3.05, pf + .07, .6, o.accent, C.pale);
    g.box(0, o.base, pf + .25, 1.5, .13 - o.base, .5, C.stoneDark);
    for (const m of [-1, 1]) {
      g.win(0, m * 1.5, 1.95, f + .02, .42, .6, o.wood); g.win(0, m * 2.72, 1.95, f + .02, .42, .6, o.wood); g.win(2, m * 1.6, 1.95, f + .02, .42, .6, o.wood); g.win(m > 0 ? 1 : 3, 0, 1.95, W / 2 + .02, .42, .6, o.wood);
      K.beam(g, [m * 2.1 - .4, 2.8, f + .16], [m * 2.1 + .4, 2.8, f + .16], .08, C.timber, 1); banner(g, m * 2.1, 2.78, f + .21, .7, 2.1, o.accent);
      shield(g, m * 1.52, .78, f + .1, .33, m > 0 ? C.pale : o.accent, m > 0 ? o.accent : C.pale); shield(g, m * 2.72, .78, f + .1, .33, m > 0 ? o.accent : C.pale, m > 0 ? C.pale : o.accent);
    }
    K.chimney(g, -side * 2.2, -.75, T + .5, T + h + .5, o.stone, .55);
  });
  // the yard: spears by the door, a hacked practice post, and a flagpole taller than the roof
  put(g, o, side * 2.35, 2.25, 0, () => rack(g, 1.5, 5, o.wood));
  put(g, o, -side * 1.75, 2.2, .3, () => { g.cyl(0, -.2, 0, .17, .15, 1.75, 6, C.log); g.box(0, .85, 0, .4, .1, .4, C.logEnd); K.beam(g, [-.45, 1.2, 0], [.45, 1.2, 0], .1, o.wood, 1) });
  put(g, o, -side * 3.05, 2.55, 0, () => { g.box(0, -.4, 0, .4, .6, .4, o.stone); g.cyl(0, .1, 0, .09, .06, 5.9, 5, C.plank, 0); g.box(0, 6, 0, .17, .17, .17, C.gold); K.at(g, 0, 4.95, 0, side > 0 ? 0 : Math.PI, () => pennant(g, .04, 0, 0, 1.7, .9, o.accent)) });
} });

ART.add('drillyard', { age: 2, w: 8, d: 6, budget: 700, draw(g, o) {
  const { r } = o, side = r() < .5 ? 1 : -1, X = 3.8, Z = 2.8;
  ground(g, o, -X, -Z, X, Z, o.snow ? '#a08d78' : '#b0906a', 4, 2);
  rails(g, o, -X, -Z, X, -Z, 3, 0); rails(g, o, X, -Z, X, Z, 2, 0); rails(g, o, -X, Z, -X, -Z, 2, 0); rails(g, o, X, Z, 1.15, Z, 1, 0); rails(g, o, -X, Z, -1.15, Z, 1, 0);
  // the way in, between two banner poles
  for (const m of [-1, 1]) put(g, o, m * 1.05, Z, 0, () => { g.box(0, -.3, 0, .18, 3.5, .18, o.wood); K.beam(g, [m * -.08, 3, 0], [m * .72, 3, 0], .09, o.wood, 1); banner(g, m * .42, 2.96, .06, .56, 1.45, o.accent, C.pale, 1) });
  // archery butts: straw drums with painted rings, arrows stuck in
  for (const [i, x] of [-2.55, -.75].entries()) put(g, o, side * x, -1.85, 0, () => {
    for (const m of [-1, 1]) K.beam(g, [m * .62, -.15, .3], [m * .35, 1.75, -.1], .1, o.wood); K.beam(g, [0, -.15, -.75], [0, 1.6, -.15], .1, o.wood);
    K.log(g, 0, 1.15, .1, .36, .78, 1, C.thatch, C.straw, 9); disc(g, 0, 1.15, .3, .58, 10, C.pale); disc(g, 0, 1.15, .325, .38, 8, LEATHER); disc(g, 0, 1.15, .35, .17, 6, C.gold);
    for (const [u, v] of i ? [[-.24, .98]] : [[.22, 1.3]]) { K.beam(g, [u, v, .3], [u + .05, v + .1, .95], .045, C.timber); K.block(g, [u + .05, v + .1, .9], [.08, 0, 0], [0, .08, 0], [0, 0, .1], C.pale, 'uUvVN') }
  });
  // straw men with a pot helmet and a shield
  for (const [i, [x, z]] of [[1.35, -1.2], [2.65, -.1]].entries()) put(g, o, side * x, z, (r() - .5) * .7, () => {
    g.box(0, -.2, 0, .12, 1, .12, o.wood); K.beam(g, [-.62, 1.32, 0], [.62, 1.32, 0], .15, C.straw, 1); g.cyl(0, .68, 0, .2, .33, .42, 6, C.straw, 0); g.cyl(0, 1.1, 0, .33, .2, .42, 6, i ? o.accent : C.sack);
    g.cyl(0, 1.5, 0, .19, .2, .26, 6, C.sack, 0); g.cyl(0, 1.76, 0, .27, 0, .26, 6, STEEL); shield(g, side * -.55, 1.15, .14, .34, i ? C.pale : o.accent, i ? o.accent : C.pale);
  });
  put(g, o, -side * 2.6, .9, 0, () => rack(g, 1.6, 4, o.wood));
} });

ART.add('watchtower', { age: 1, w: 3, d: 3.2, budget: 450, draw(g, o) {
  const { r } = o, H = 5.7 + r() * .3, a0 = 1.12, a1 = .74, cs = [[-1, 1], [1, 1], [1, -1], [-1, -1]], at = y => a0 + (a1 - a0) * y / H, wood = o.wood;
  for (const [u, v] of cs) { const x = u * a0, z = v * a0, y = o.H(x, z); g.box(x, y - .4, z, .52, .58, .52, o.stone); K.beam(g, [x, y, z], [u * a1, H, v * a1], .25, C.log) }
  // two braced stages: a ring beam and a cross on each side
  for (const [y0, y1] of [[.55, 3.1], [3.1, H - .1]]) for (let i = 0; i < 4; i++) { const [p, q] = cs[i], [s, t] = cs[(i + 1) % 4], a = at(y0), b = at(y1); K.beam(g, [p * a, y0, q * a], [s * b, y1, t * b], .12, wood); if (i) K.beam(g, [s * a, y0, t * a], [p * b, y1, q * b], .12, wood); if (y1 < 4) K.beam(g, [p * b, y1, q * b], [s * b, y1, t * b], .16, wood) }
  // the lookout: jettied plank box, corner posts, layered roof and a pennant
  K.block(g, [0, H + .06, 0], [1.25, 0, 0], [0, .1, 0], [0, 0, 1.25], wood); 
  for (let i = 0; i < 4; i++) K.at(g, 0, H, 0, i * Math.PI / 2, () => { K.block(g, [0, .58, 1.16], [1.2, 0, 0], [0, .4, 0], [0, 0, .04], C.plank, 'uUV'); K.strip(g, 0, 1.225, -1.2, .92, 1.2, .92, .13, wood); K.strip(g, 0, 1.225, -.4, .16, -.4, .88, .06, wood); K.strip(g, 0, 1.225, .4, .16, .4, .88, .06, wood) });
  for (const [u, v] of cs) g.box(u * 1.13, H + .1, v * 1.13, .16, 1.85, .16, wood);
  K.hip(g, { y: H + 1.9, w: 2.3, d: 2.3, h: 1.15, ...o.lo, over: .3, courses: 3, knob: 0 });
  g.box(0, H + 2.9, 0, .1, 1.1, .1, wood); pennant(g, .04, H + 3.45, 0, .95, .5, o.accent, .3);
  shield(g, 0, H + .55, 1.25, .36, o.accent, C.pale);
  const lz = 1.5; ladder(g, [0, o.H(0, lz) - .1, lz], [0, H + .1, 1.3], 10, wood, .27);
} });

ART.add('armoury', { age: 2, w: 5, d: 5, budget: 900, draw(g, o) {
  const { r } = o, W = 3.7, D = 3.5, Z = -.45, H = 3.95 + r() * .25, f = D / 2, m = r() < .5 ? 1 : -1, dark = C.stoneDark, st = o.stone;
  ground(g, o, -2.2, 1.2, 2.2, 2.4, C.earth, 2, 1);
  K.at(g, 0, 0, Z, 0, () => {
    K.footing(g, o, W + .3, D + .3, .4, dark); g.box(0, .4, 0, W + .2, .35, D + .2, st); g.box(0, .75, 0, W, H - .75, D, st);
    // big corner stones, a string course, odd blocks in the wall
    for (const q of [0, 1, 2, 3]) { const L = (q % 2 ? D : W) / 2, off = (q % 2 ? W : D) / 2 + .025; for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const l = i % 2 ? .3 : .5, y = 1.05 + i * .85; K.shade(g, 1.14, () => K.strip(g, q, off, s * (L - l), y, s * L, y, .4, st)) } K.strip(g, q, off + .01, -L, 2.5, L, 2.5, .12, dark); for (let i = 0; i < 3; i++) { const s = (r() - .5) * L * 1.2, y = .95 + r() * (H - 1.7); K.shade(g, .88, () => K.strip(g, q, off - .005, s - .2, y, s + .2, y, .2, st)) } }
    // jutting battlements
    const P = W + .5, Q = D + .5; K.block(g, [0, H - .08, 0], [P / 2 - .1, 0, 0], [0, .12, 0], [0, 0, Q / 2 - .1], dark, 'v'); K.block(g, [0, H + .3, 0], [P / 2, 0, 0], [0, .28, 0], [0, 0, Q / 2], st);
    K.shade(g, 1.08, () => { for (const u of [-1, -1 / 3, 1 / 3, 1]) for (const v of [-1, 1]) g.box(u * (P / 2 - .22), H + .56, v * (Q / 2 - .16), .5, .58, .32, st); for (const u of [-1 / 3, 1 / 3]) for (const v of [-1, 1]) g.box(v * (P / 2 - .16), H + .56, u * (Q / 2 - .22), .32, .58, .5, st) });
    // the walk behind them, with a beacon basket ready to light
    const y = H + .6, e = P / 2 - .4, k = Q / 2 - .4; g.quad([-e, y, k], [e, y, k], [e, y, -k], [-e, y, -k], dark);
    g.cyl(m * .55, y, .35, .1, .12, .5, 4, C.iron, 0); g.cyl(m * .55, y + .5, .35, .2, .36, .34, 6, C.iron, 0); g.cyl(m * .55, y + .7, .35, .3, 0, .62, 6, C.ember); g.cyl(m * .55 + .04, y + .75, .4, .17, 0, .85, 4, C.flame); K.smoke(g, m * .55, y + 1.6, .35);
    // stair turret on one back corner, with a pointed cap and flag
    const tx = -m * (P / 2 - .55), tz = -Q / 2 + .55; g.cyl(tx, H - .9, tz, .45, .82, .9, 8, dark, 0); g.cyl(tx, H, tz, .82, .82, 1.75, 8, st, 0); K.cone(g, { x: tx, z: tz, y: H + 1.7, r: .98, h: 1.5, n: 8, ...o.hi, courses: 3 }); g.box(tx, H + 3.1, tz, .08, 1.1, .08, C.timber); pennant(g, tx + .03, H + 3.6, tz, 1.05, .55, o.accent, m > 0 ? 0 : Math.PI);
    K.at(g, tx, 0, tz, m * .4, () => g.win(0, 0, H + .75, .8, .2, .5, dark));
    // the heavy door: arched stone surround, iron straps, two steps
    const dx = -m * .75; K.at(g, dx, 0, 0, 0, () => { for (const [w, h, z, c] of [[1.5, 2, .13, dark], [1.14, 1.8, .17, C.timber]]) { const a = w / 2, y0 = .4, y1 = y0 + h - .5; g.quad([-a, y0, f + z], [a, y0, f + z], [a, y1, f + z], [-a, y1, f + z], c); g.quad([-a, y1, f + z], [a, y1, f + z], [a * .55, y1 + .42, f + z], [-a * .55, y1 + .42, f + z], c) } for (const y of [.75, 1.25, 1.7]) K.strip(g, 0, f + .2, -.52, y, .52, y, .11, C.iron); disc(g, .35, 1.48, f + .22, .09, 5, C.gold); g.box(0, o.base, f + .42, 1.6, .38 - o.base, .5, st); g.box(0, o.base, f + .72, 1.9, .19 - o.base, .55, dark) });
    // long banner beside it, slit windows
    K.beam(g, [m * .95 - .5, 3.62, f + .12], [m * .95 + .5, 3.62, f + .12], .1, C.timber, 1); banner(g, m * .95, 3.59, f + .18, .86, 2.35, o.accent, C.gold);
    g.win(0, dx, 2.8, f + .04, .26, .7, dark); for (const q of [1, 3]) { g.win(q, .7, 2.75, W / 2 + .04, .24, .7, dark); g.win(q, -.6, 1.5, W / 2 + .04, .24, .6, dark) } g.win(2, m * .5, 2.75, f + .04, .24, .7, dark);
  });
  // outside: a suit of armour on its stand, a crate of swords
  put(g, o, m * 1.75, 1.95, m * -.15, () => { g.box(0, -.2, 0, .1, 1, .1, C.timber); g.cyl(0, .62, 0, .3, .2, .25, 6, C.iron, 0); g.cyl(0, .85, 0, .2, .34, .5, 6, STEEL); K.beam(g, [-.42, 1.26, 0], [.42, 1.26, 0], .2, STEEL, 1); g.cyl(0, 1.4, 0, .18, .19, .22, 6, C.iron, 0); g.cyl(0, 1.6, 0, .2, 0, .24, 6, STEEL) });
  put(g, o, m * .85, 2, 0, () => { g.box(0, -.3, 0, .75, .75, .5, C.plank); for (const x of [-.22, 0, .22]) { g.box(x, .4, 0, .07, .5, .05, STEEL); g.box(x, .72, 0, .2, .06, .08, C.gold) } });
} });

ART.add('firewatch', { age: 1, w: 4.3, d: 3.2, budget: 600, draw(g, o) {
  const { r } = o, m = r() < .5 ? 1 : -1, wood = o.wood, sx = -m * .72, sz = -.3, w = 2.3, d = 2, T = 1.95, tx = m * 1.42, tz = -.55, a = .46, B = 4.1 + r() * .3;
  // the bucket shed: open to the street, buckets on pegs along the back wall
  K.at(g, sx, 0, sz, 0, () => {
    g.box(0, o.base, 0, w + .1, .14 - o.base, d + .1, o.stone);
    for (const u of [-1, 1]) { g.box(u * (w / 2 - .08), .14, d / 2 - .08, .17, T - .14, .17, wood); g.box(u * (w / 2 - .06), .14, -.05, .08, T - .14, d - .25, C.plank) }
    g.box(0, .14, -d / 2 + .06, w, T - .14, .1, C.plank); K.beam(g, [-w / 2, T - .02, d / 2 - .08], [w / 2, T - .02, d / 2 - .08], .16, wood);
    K.roof(g, { y: T, w, d, h: 1.25, ridge: 'z', ...o.lo, over: .3, gable: .2, courses: 3 }); for (const q of [0, Math.PI]) K.at(g, 0, 0, 0, q, () => g.tri([-w / 2, T, d / 2 - .05], [w / 2, T, d / 2 - .05], [0, T + 1.25, d / 2 - .05], C.plank));
    disc(g, 0, T + .45, d / 2, .3, 8, C.pale); disc(g, 0, T + .45, d / 2 + .025, .23, 8, LEATHER);
    g.cyl(-m * .5, .14, -.15, .46, .5, .62, 8, C.plank, 0); disc3(g, -m * .5, .66, -.15, .48, 8, C.water);
    K.at(g, 0, 0, 0, Math.PI, () => ladder(g, [m * .45, .1, d / 2 + .5], [m * .45, 2.1, d / 2 + .06], 6, C.log, .22)); // a spare ladder on the back wall
  });
  // red buckets on a rail out front, where the whole street can see them
  const rz = 1.22; put(g, o, sx, rz, 0, () => { for (const u of [-1, 1]) g.box(u * 1.05, -.35, 0, .11, 1.45, .11, wood); K.beam(g, [-1.12, 1.05, 0], [1.12, 1.05, 0], .1, wood, 1); for (let i = 0; i < 4; i++) bucket(g, -.72 + i * .48, .62, .02, 1.15), K.strip(g, 0, .02, -.72 + i * .48, .9, -.72 + i * .48, 1.05, .05, C.iron) });
  // the bell tower
  for (const u of [-1, 1]) for (const v of [-1, 1]) { const x = tx + u * a, z = tz + v * a, y = o.H(x, z); g.box(x, y - .3, z, .34, .45, .34, o.stone); K.beam(g, [x, y, z], [tx + u * (a - .06), B + .95, tz + v * (a - .06)], .16, wood) }
  K.at(g, tx, 0, tz, 0, () => { for (let i = 0; i < 4; i++) K.at(g, 0, 0, 0, i * Math.PI / 2, () => { if (i) K.beam(g, [-a, .5, a], [a - .04, 2.3, a - .03], .1, wood); K.beam(g, [a - .03, 2.3, a - .03], [-a + .05, B - .2, a - .05], .1, wood) });
    g.box(0, B - .2, 0, 1.25, .14, 1.25, C.plank); g.cyl(0, B + .2, 0, .33, .2, .36, 7, C.gold, 0); g.cyl(0, B + .56, 0, .2, .1, .14, 7, C.gold); g.box(0, B + .06, 0, .1, .16, .1, C.iron); K.beam(g, [-a, B + .76, 0], [a, B + .76, 0], .12, wood);
    K.hip(g, { y: B + .95, w: .95, d: .95, h: .85, ...o.lo, over: .3, courses: 2, knob: 0 }) });
  const lz = tz + a + .6; ladder(g, [tx, o.H(tx, lz) - .1, lz], [tx, B, tz + a + .16], 9, C.log, .2);
} });

ART.add('banner-post', { age: 2, w: 1, d: 1, budget: 60, draw(g, o) {
  const top = 4 + o.r() * .3; put(g, o, 0, 0, 0, () => { g.box(0, -.4, 0, .44, .62, .44, o.stone); g.box(0, .2, -.02, .12, top - .2, .12, o.wood); g.box(0, top, -.02, .2, .2, .2, C.gold); K.beam(g, [-.46, top - .22, .07], [.46, top - .22, .07], .09, o.wood); banner(g, 0, top - .25, .1, .78, 2.1, o.accent, C.pale, 1) });
} });
}
