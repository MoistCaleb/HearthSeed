// The Miners' trade: a hand-winched shaft, a colliery, a great twin-wheeled pit. The red winding wheel ties them together.
{
const K = ART.K, C = K.C, PI = Math.PI, RED = '#cf4630', CREAM = '#f3e8d2', HOLE = '#1b181d', ROPE = '#3b3336', DUST = '#5a4f4a', COALS = ['#2e2c31', '#3d3a42', '#26242a'];
// Winding wheel seen from the front (axle along z): a red rim, cream spokes, brass hub
const wheel = (g, x, y, z, r, { n = 12, spokes = 4, half = 0, rad = .17, ax = .11, turn = .2 } = {}) => {
  const span = half ? PI : 2 * PI, P = (i, q, e) => { const a = i / n * span; return [x + Math.cos(a) * q, y + Math.sin(a) * q, z + e] }, r0 = r - rad;
  for (let i = 0; i < n; i++) { const j = i + 1; g.quad(P(i, r0, ax), P(i, r, ax), P(j, r, ax), P(j, r0, ax), RED); g.quad(P(j, r0, -ax), P(j, r, -ax), P(i, r, -ax), P(i, r0, -ax), RED); K.shade(g, .8, () => { g.quad(P(i, r, ax), P(i, r, -ax), P(j, r, -ax), P(j, r, ax), RED); g.quad(P(j, r0, ax), P(j, r0, -ax), P(i, r0, -ax), P(i, r0, ax), RED) }) }
  const S = (a, q) => [x + Math.cos(a) * q, y + Math.sin(a) * q, z]; for (let i = 0; i < spokes; i++) { const a = half ? (i + .5) / spokes * PI : i / spokes * PI + turn; K.beam(g, S(a, half ? .1 : -r + .08), S(a, r - .08), .09, CREAM) }
  K.block(g, [x, y, z], [.14, 0, 0], [0, .14, 0], [0, 0, ax + .07], C.brass);
};
// Where a rope from (px, py) meets the top of a wheel
const tangent = (px, py, x, y, r) => { const a = Math.atan2(py - y, px - x), b = Math.acos(r / Math.hypot(px - x, py - y)); return [a + b, a - b].map(t => [x + Math.cos(t) * r, y + Math.sin(t) * r]).sort((a, b) => b[1] - a[1])[0] };
const rope = (g, a, b, t = .06) => K.beam(g, a, b, t, ROPE);
// A block that leans with the ground: s is the rise per metre along x
const lean = (g, x, y, z, w, h, d, s, c, skip = 'V') => K.block(g, [x, y + h / 2, z], [w / 2, s * w / 2, 0], [0, h / 2, 0], [0, 0, d / 2], c, skip);
const disc = (g, x, y, z, r, dir, c) => K.face(g, Array.from({ length: 8 }, (_, i) => dir[2] ? [x + Math.cos(i * PI / 4) * r, y + Math.sin(i * PI / 4) * r, z] : [x, y + Math.sin(i * PI / 4) * r, z + Math.cos(i * PI / 4) * r]), c, dir);
// Open wagon on K.track, standing along x (or z), body flaring to the top, heaped with coal. fill: 0 to 1
const wagon = (g, o, x, z, len, color, { alongZ = 0, fill = 1, h = .72, w = 1.2 } = {}) => {
  const e = .3, s = alongZ ? (o.H(x, z + e) - o.H(x, z - e)) / e / 2 : (o.H(x + e, z) - o.H(x - e, z)) / e / 2, y = o.H(x, z) + .15, P = (u, v, q) => alongZ ? [x + q, y + v + u * s, z + u] : [x + u, y + v + u * s, z + q], D = (u, v, q) => alongZ ? [q, v + u * s, u] : [u, v + u * s, q];
  const B = (u, v, q, a, b, c, col, skip = 'V') => K.block(g, P(u, v + b / 2, q), D(a / 2, 0, 0), D(0, b / 2, 0), D(0, 0, c / 2), col, skip);
  for (const m of [-1, 1]) for (const q of [-.29, .29]) { const c = P(q * len, .25, m * .5); disc(g, ...c, .25, alongZ ? [m, 0, 0] : [0, 0, m], C.steelDark); disc(g, ...P(q * len, .25, m * .52), .1, alongZ ? [m, 0, 0] : [0, 0, m], CREAM) }
  B(0, .24, 0, len, .16, .92, C.steelDark, '');
  const a = len / 2 - .12, b = w / 2 - .14, c = len / 2, d = w / 2, y0 = .4, y1 = .4 + h; for (const [i, j] of [[0, 1], [1, 2], [2, 3], [3, 0]]) { const Q = [[-1, 1], [1, 1], [1, -1], [-1, -1]], q = Q[i], t = Q[j]; g.quad(P(q[0] * a, y0, q[1] * b), P(t[0] * a, y0, t[1] * b), P(t[0] * c, y1, t[1] * d), P(q[0] * c, y1, q[1] * d), color); if (alongZ) { const n = g.p.length; for (let v = n - 18; v < n; v += 9) for (let k = 0; k < 3; k++) [g.p[v + k], g.p[v + 3 + k]] = [g.p[v + 3 + k], g.p[v + k]] } }
  for (const m of [-1, 1]) { B(0, y1 - .04, m * d, len + .1, .1, .1, CREAM, 'uU'); B(m * c, y1 - .04, 0, .1, .1, w + .1, CREAM, '') }
  B(0, y1 - .12, 0, len - .1, .1, w - .1, COALS[2], 'VuUnN'); if (fill) for (const [u, k, r] of [[-.22, .8, 0], [.2, 1, 1]]) { const c = P(u * len, y1 - .06, 0); g.cyl(c[0], c[1], c[2], w * .4, .08, .34 * k * fill, 6, COALS[r]) }
};
// Heap with a few loose lumps
const coal = (g, o, x, z, r, h) => { const y = o.H(x, z); K.heap(g, x, z, r, h, COALS[0], y); for (const [a, k] of [[.4, 1], [2.1, 1.05], [5.2, .95]]) { const u = x + Math.cos(a) * r * k, v = z + Math.sin(a) * r * k; g.box(u, o.H(u, v) - .08, v, .24, .26, .22, COALS[1], a) } };
const shovel = (g, o, x, z, h, lx, lz) => { const y = o.H(x, z); K.beam(g, [x, y + h, z], [x + lx, y + h + 1, z + lz], .07, C.logEnd); K.beam(g, [x + lx - .13, y + h + 1, z + lz], [x + lx + .13, y + h + 1, z + lz], .07, C.logEnd) };
// Crossed hammers in gold on the front wall: the miners' badge
const badge = (g, x, y, off, s) => { for (const m of [-1, 1]) { const e = off + (m + 1) * .012; K.strip(g, 0, e, x - m * .5 * s, y - .5 * s, x + m * .42 * s, y + .42 * s, .13 * s, C.gold); K.strip(g, 0, e, x + m * .24 * s, y + .62 * s, x + m * .62 * s, y + .24 * s, .28 * s, C.gold) } };
// The canary, in his cage, hung out for air. (x, y, z) is the hook
const canary = (g, x, y, z) => { K.shade(g, .9, () => g.box(x, y - .62, z, .42, .07, .42, C.brass)); for (const a of [-1, 1]) for (const b of [-1, 1]) K.beam(g, [x + a * .18, y - .56, z + b * .18], [x + a * .18, y - .18, z + b * .18], .04, C.brass); g.cyl(x, y - .2, z, .3, 0, .22, 4, C.brass); g.box(x, y - .5, z, .14, .2, .2, '#ffd93b', .5); g.box(x + .05, y - .32, z + .08, .12, .12, .12, '#ffe45c', .5) };
// Barrow full of coal, pushed towards local +z
const barrow = (g, o, x, z, a, c) => K.at(g, x, o.H(x, z), z, a, () => { K.block(g, [0, .5, 0], [.32, 0, 0], [0, .17, 0], [0, 0, .42], c); g.cyl(0, .64, 0, .32, .06, .26, 5, COALS[0]); K.log(g, 0, .2, .55, .09, .2, 0, C.timber, C.plank, 7); for (const m of [-1, 1]) { K.beam(g, [m * .2, .28, .6], [m * .3, .56, -.95], .07, C.timber); K.beam(g, [m * .24, .42, -.35], [m * .26, -.05, -.4], .07, C.timber) } });
// Brick engine house with its gable to the street, tall round-headed windows and the badge
const engineHouse = (g, o, p, x, z, w, d, H, h, f, grand) => K.at(g, x, 0, z, 0, () => {
  const Y = f > 0 ? 1 : 3, B = 4 - Y; K.footing(g, o, w, d, .25, p.brickTrim); K.brick(g, w, .25, d, H, p, { bays: 2, bands: grand ? [.52, 1] : [1] }); const t = .25 + H;
  K.roof(g, { y: t, w, d, h, ridge: 'z', style: 'slate', color: p.slate, wall: p.brick, over: .2, gable: .14, courses: 3 });
  badge(g, 0, t + h * .34, d / 2 + .05, h * .42); const wh = H * (grand ? .66 : .6);
  K.arch(g, 0, 0, .8, d / 2 + .03, w * .4, wh, { ring: p.brickTrim, bar: p.iron }); K.strip(g, 0, d / 2 + .1, -w * .2, .8 + wh * .36, w * .2, .8 + wh * .36, .06, p.iron);
  K.wins(g, B, w / 2 + .03, H * .36, d, 2, .56, H * .42, p.brickTrim, { arch: 1, bar: p.iron }); K.arch(g, 2, 0, H * .36, d / 2 + .03, .62, H * .42, { ring: p.brickTrim, bar: p.iron });
  const s = (f > 0 ? -1 : 1) * d * .22; K.arch(g, Y, s, .25, w / 2 + .03, .74, 1.45, { ring: p.brickTrim, color: p.iron }); g.box(f * (w / 2 + .2), o.base, d * .22, .36, .2 - o.base, .9, p.brickTrim);
});
// Little dark hood on the roof where the rope comes out
const hood = (g, x, y, z, w, d, c, roof, snow) => { g.box(x, y - .7, z, w, 1.1, d, c); g.box(x, y + .4, z, w + .16, .1, d + .16, snow ? '#eef3f6' : roof) };

ART.add('miner-1', { age: 4, w: 7, d: 6, budget: 1400, draw(g, o) {
  const { r, H } = o, p = K.late(o), f = r() < .5 ? -1 : 1, sx = 1.35 * f, sz = .1, y = H(sx, sz) + .3, wood = C.log;
  g.cyl(sx, o.base, sz, 2.05, 1.6, y - o.base, 10, DUST);
  // brick shaft mouth, timber legs, and the first little wheel
  g.box(sx, y - .2, sz, 1.6, .75, 1.5, p.brick); g.box(sx, y + .5, sz, 1.76, .12, 1.66, p.brickTrim); g.box(sx, y + .6, sz, 1.16, .04, 1.06, HOLE);
  const wy = y + 4, R = .74; for (const m of [-1, 1]) { const z = sz + m * .3, L = (e, q) => [sx + e * lerp(1.28, .1, q), y - .15 + (wy - y + .15) * q, sz + m * lerp(1.02, .3, q)]; for (const e of [-1, 1]) K.beam(g, L(e, 0), L(e, 1.08), .17, wood, 1); K.beam(g, L(-1.15, .42), L(1.15, .42), .13, C.timber, 1); K.beam(g, [sx, wy, z - .1], [sx, wy, z + .1], .22, C.iron, 1) }
  for (const e of [-1, 1]) K.beam(g, [sx + e * .78, y + 1.6, sz - .95], [sx + e * .78, y + 1.6, sz + .95], .13, C.timber, 1);
  wheel(g, sx, wy, sz, R, { n: 10, spokes: 3, rad: .15, ax: .09 });
  // the kibble, full of coal
  const kx = sx + f * R; rope(g, [kx, wy, sz], [sx + f * .5, y + 1.6, sz]); K.at(g, sx + f * .5, y + .95, sz, 0, () => { g.cyl(0, 0, 0, .24, .3, .46, 7, C.plank, 0); g.cyl(0, .2, 0, .3, .32, .09, 7, C.iron, 0); g.cyl(0, .44, 0, .29, .08, .16, 6, COALS[0]) });
  // hand winch: two cranks, one drum
  const wx = -1.15 * f, dz = .1, by = H(wx, sz) , ay = by + 1.02; for (const m of [-1, 1]) { for (const e of [-1, 1]) K.beam(g, [wx + e * .42, by - .15, sz + m * .52], [wx, ay + .06, sz + m * .52], .13, wood, 1); K.beam(g, [wx, ay, sz + m * .78], [wx + m * .28, ay + .3, sz + m * .78], .08, C.iron, 1); K.beam(g, [wx + m * .28, ay + .3, sz + m * .74], [wx + m * .28, ay + .3, sz + m * 1.14], .09, RED, 1) }
  K.log(g, wx, ay, sz, 1.6, .06, 1, C.iron, C.iron, 4); K.log(g, wx, ay, sz, .9, .2, 1, C.logEnd, C.plank, 7); K.log(g, wx, ay, sz, .34, .26, 1, ROPE, ROPE, 7);
  const t = tangent(wx, ay + .2, sx, wy, R); rope(g, [wx, ay + .24, sz], [t[0], t[1], sz]);
  // the miners' hut, with the canary by the door
  K.at(g, -2.1 * f, 0, -1.75, 0, () => { K.footing(g, o, 2.3, 1.9, .2, p.brickTrim); K.brick(g, 2.3, .2, 1.9, 1.85, p, { bands: [1] }); K.roof(g, { y: 2.05, w: 2.3, d: 1.9, h: 1.15, ridge: 'x', style: 'slate', color: p.slate, wall: p.brick, over: .3, gable: .16, courses: 3 });
    K.at(g, f * .55, .2, 0, 0, () => g.door(0, 0, .98, RED)); K.wins(g, 0, .97, .95, 1.1, 1, .01, .01, p.brickTrim); g.win(0, -f * .5, .95, .98, .55, .6, CREAM); g.win(2, .3, .95, .98, .5, .55, CREAM); g.win(f > 0 ? 3 : 1, 0, .95, 1.18, .5, .55, CREAM); g.box(f * .55, o.base, 1.15, .75, .14 - o.base, .4, p.brickTrim);
    K.chimney(g, -f * .72, -.35, 1.6, 4, p.brickDark, .44); K.beam(g, [f * 1.05, 1.95, .95], [f * 1.05, 1.95, 1.4], .07, C.timber, 1); canary(g, f * 1.05, 1.9, 1.32) });
  coal(g, o, -2.35 * f, 1.35, .95, .95); shovel(g, o, -2.2 * f, 1.75, .3, f * .3, .3); barrow(g, o, -.35 * f, 2.2, f * 1.1, p.iron);
  K.at(g, 1.5 * f, H(1.5 * f, -2.35), -2.35, 0, () => K.woodpile(g, 0, 0, 2, 3, 0, .15)); for (const [u, v] of [[2.75, 1.95], [2.25, 2.35]]) K.sack(g, u * f, v, H(u * f, v) - .03, 1.15, COALS[1]);
} });

ART.add('miner-2', { age: 4, w: 7, d: 6, budget: 1400, draw(g, o) {
  const { r, H } = o, p = K.late(o), f = r() < .5 ? -1 : 1, hx = -2.02 * f, hz = -1.05, hd = 3.1, hh = 3.3, sx = 1.6 * f, sz = -.55, wood = o.wood, R = 1.22, wy = 7.1, top = 6.55;
  engineHouse(g, o, p, hx, hz, 2.5, hd, hh, 1.5, f); K.stack(g, hx - f * .85, -2.55, o.base, 9.2, .42, p, { square: 1 });
  hood(g, hx + f * .3, 5.05, sz, .8, .8, p.brickDark, p.slate, o.snow);
  // headframe: straight legs over the shaft, long legs leaning back to the engine house
  const G = (x, z) => H(x, z) - .25, bar = (a, b, t = .15) => K.beam(g, a, b, t, wood);
  for (const m of [-1, 1]) { const Z = q => sz + m * lerp(1, .5, q), X = (e, q) => sx + e * f * lerp(1, .55, q), P = (e, q) => [X(e, q), top * q, Z(q)];
    for (const e of [-1, 1]) { const b = P(e, 0); b[1] = G(b[0], b[2]); K.beam(g, b, P(e, 1), .23, wood, 1); g.box(b[0], b[1] - .3, b[2], .5, .8, .5, p.brickTrim) }
    const a = [-.52 * f, 0, sz + m * 1.25]; a[1] = G(a[0], a[2]); K.beam(g, a, P(-1, .97), .23, wood, 1); g.box(a[0], a[1] - .3, a[2], .5, .75, .5, p.brickTrim);
    bar(P(-1, .36), P(1, .36)); bar(P(-1, .68), P(1, .68)); bar(P(-1, .36), P(1, .68), .11); bar(P(1, .36), P(-1, .68), .11); bar(P(-1, .68), P(1, 1), .11); bar(P(1, .68), P(-1, 1), .11);
    K.beam(g, [sx - f * 1.35, top + .1, sz + m * .5], [sx + f * 1.35, top + .1, sz + m * .5], .2, CREAM, 1); for (const e of [-1, 1]) K.beam(g, [sx + e * .5, top + .1, sz + m * .5], [sx, wy + .06, sz + m * .36], .14, wood); K.beam(g, [sx, wy, sz + m * .1], [sx, wy, sz + m * .52], .24, C.brass, 1) }
  for (const e of [-1, 1]) { bar([sx + e * .84, top * .36, sz - .82], [sx + e * .84, top * .36, sz + .82]); bar([sx + e * .69, top * .68, sz - .66], [sx + e * .69, top * .68, sz + .66]); K.beam(g, [sx + e * 1.3, top + .1, sz - .5], [sx + e * 1.3, top + .1, sz + .5], .16, CREAM) }
  wheel(g, sx, wy, sz, R);
  const px = hx + f * .7, t = tangent(px, 5.05, sx, wy, R); rope(g, [px, 5.05, sz], [...t, sz], .07);
  // the cage going down with its tub, and the shaft house
  const cx = sx + f * .22; rope(g, [sx + f * (R - .05), wy, sz], [cx, 3.1, sz]); g.box(cx, 3, sz, .9, .1, .8, RED); g.box(cx, 2.1, sz, .9, .1, .8, RED); for (const a of [-.4, .4]) for (const b of [-.35, .35]) g.box(cx + a, 2.2, sz + b, .07, .8, .07, RED); g.box(cx, 2.2, sz, .6, .4, .5, p.iron); g.box(cx, 2.6, sz, .5, .08, .4, COALS[0]);
  g.box(sx, o.base, sz, 1.5, 1.72 - o.base, 1.56, p.brick); g.box(sx, 1.72, sz, 1.7, .13, 1.72, p.brickTrim); g.box(sx, 1.84, sz, 1.1, .02, 1.1, HOLE); K.arch(g, 0, sx, H(sx, .3), sz + .78, .98, 1.35, { ring: p.brickTrim, color: HOLE });
  // a tub on its way out to the street
  K.track(g, sx, .3, sx, 2.98, H); wagon(g, o, sx, 1.75, 1.3, RED, { alongZ: 1, h: .55, w: 1.1 });
  coal(g, o, -.55 * f, 1.9, .85, 1); shovel(g, o, -.35 * f, 2.35, .3, f * .3, .25); coal(g, o, 3 * f, 1.2, .5, .6);
  const lx = -2.55 * f; K.beam(g, [lx, G(lx, 1.5), 1.5], [lx, H(lx, 1.5) + 2.2, 1.5], .12, C.timber, 1); K.beam(g, [lx, H(lx, 1.5) + 2.1, 1.5], [lx + f * .55, H(lx, 1.5) + 2.1, 1.5], .08, C.timber, 1); canary(g, lx + f * .42, H(lx, 1.5) + 2.07, 1.5);
  K.at(g, 1.6 * f, H(1.6 * f, -2.5), -2.5, 0, () => K.woodpile(g, 0, 0, 1.9, 3, 0, .15));
} });

ART.add('miner-3', { age: 4, w: 7, d: 6, budget: 1400, draw(g, o) {
  const { r, H } = o, p = K.late(o), f = r() < .5 ? -1 : 1, hx = -2.2 * f, hz = -1.15, sx = 1.3 * f, sz = -.75, iron = p.iron, R = 1.08, wy = 9.9, top = 9.2, wo = 1.12;
  engineHouse(g, o, p, hx, hz, 2.35, 3, 4.1, 1.5, f, 1); K.stack(g, hx - f * .72, -2.62, o.base, 13.6, .5, p);
  hood(g, hx + f * .3, 5.95, sz, .8, 1.3, p.brickDark, p.slate, o.snow);
  // the great headframe, legs spread both ways
  const G = (x, z) => H(x, z) - .25, n = 4;
  for (const m of [-1, 1]) { const Z = q => sz + m * lerp(1.05, .62, q), O = (e, q) => [sx + e * lerp(2.12, 1.05, q), top * q, Z(q)], I = (e, q) => [sx + e * lerp(.62, .5, q), top * q, Z(q)];
    for (const e of [-1, 1]) { const b = O(e, 0); b[1] = G(b[0], b[2]); K.beam(g, b, O(e, 1), .24, iron, 1); g.box(b[0], b[1] - .3, b[2], .46, .8, .46, p.brickTrim); K.beam(g, I(e, .3), I(e, 1), .17, iron); K.beam(g, O(e, .36), I(e, .52), .12, iron); K.beam(g, I(e, .52), O(e, .68), .12, iron); K.beam(g, O(e, .68), I(e, .84), .12, iron) }
    for (const q of [.52, .84]) K.beam(g, O(-1, q), O(1, q), .13, iron); K.beam(g, I(-1, .52), I(1, .84), .1, iron); K.beam(g, I(1, .52), I(-1, .84), .1, iron);
    K.beam(g, [sx - 1.75, top + .1, sz + m * .62], [sx + 1.75, top + .1, sz + m * .62], .24, CREAM, 1); for (const e of [-1, 1]) K.beam(g, [sx + e * wo, top + .1, sz + m * .62], [sx + e * wo, wy + .1, sz + m * .62], .2, iron, 1) }
  for (const e of [-1, 1]) { K.beam(g, [sx + e * 1.68, top + .1, sz - .62], [sx + e * 1.68, top + .1, sz + .62], .2, CREAM); K.beam(g, [sx + e * 1.55, top * .52, sz - .8], [sx + e * 1.55, top * .52, sz + .8], .13, iron); K.beam(g, [sx + e * wo, wy, sz - .7], [sx + e * wo, wy, sz + .7], .16, C.brass, 1) }
  const px = hx + f * .7; for (const e of [-1, 1]) { const x = sx + e * f * wo, z = sz - e * .3; wheel(g, x, wy, z, R, { n: 11, spokes: 3, turn: e * .3 }); rope(g, [px, 5.95, z], [...tangent(px, 5.95, x, wy, R), z], .07); rope(g, [x + f * (R - .05), wy, z], [sx + e * f * .3, 3.6, z], .07) }
  K.beam(g, [sx, top + .1, sz], [sx, 12.4, sz], .1, CREAM); for (const m of [1, -1]) K.face(g, [[sx, 12.35, sz], [sx, 11.65, sz], [sx + f * 1.05, 12, sz + .12]], RED, [0, 0, m]);
  // the screening house over the shaft, pouring coal into wagons
  K.at(g, sx, 0, sz, 0, () => { K.brick(g, 3, o.base, 2.7, 3.1 - o.base, p, { bands: [1] }); K.roof(g, { y: 3.1, w: 3, d: 2.7, h: .75, ridge: 'x', style: 'slate', color: p.slate, wall: p.brick, over: .2, gable: .12, courses: 2 }); K.arch(g, 0, 0, .15, 1.38, .8, 1.5, { ring: p.brickTrim, color: iron }); K.wins(g, 2, 1.38, 1.2, 3, 3, .55, 1.1, p.brickTrim, { arch: 1, bar: iron }); g.win(f > 0 ? 1 : 3, 0, 1.4, 1.53, .7, .8, p.brickTrim) });
  const zf = sz + 1.35; for (const m of [-1, 1]) { const x = sx + m * .95; g.box(x, 2.05, zf + .1, .8, .75, .3, CREAM); const a = [0, -.36, .5], n = [0, .09, .065]; K.block(g, [x, 2.13, zf + .62], [.36, 0, 0], a, n, iron); K.block(g, [x, 2.24, zf + .68], [.25, 0, 0], a, n, COALS[0], 'NuU'); }
  K.track(g, -3.5, 2.3, 3.5, 2.3, H); wagon(g, o, sx + f * .5, 2.3, 2.5, RED); wagon(g, o, sx - f * 2.25, 2.3, 2.5, iron, {});
  coal(g, o, -2.5 * f, 1.05, .62, .8);
} });

// An old winding wheel set up as the miners' memorial, a tub of coal, and the canary who retired
ART.add('miner-extra', { age: 4, w: 2, d: 2, budget: 220, draw(g, o) {
  const { r, H } = o, p = K.late(o), f = r() < .5 ? -1 : 1, z = -.42, y = .42;
  g.box(0, o.base, z, 1.95, y - o.base, .55, p.brick); g.box(0, y, z, 2.05, .1, .65, p.brickTrim); wheel(g, 0, y + .1, z, .92, { n: 7, spokes: 3, half: 1, rad: .15 });
  const t = y + 1.02; g.box(0, t - .04, z, .15, .2, .24, '#ffd93b', f * .9); g.box(f * .07, t + .13, z + .06, .14, .13, .14, '#ffe45c', f * .9);
  const q = .45, a = H(0, q); wagon(g, o, 0, q, 1.15, p.iron, { h: .42, w: .8 });
} });
}
