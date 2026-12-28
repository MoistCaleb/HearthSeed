// Railway trade, age 4: a halt, a country station and a town station, all with the line along the street side,
// the platform behind it and the building behind that. Trains are part of the piece. Everything stands on a level bed, as trains don't like slopes.
{
const K = ART.K, C = K.C, PI = Math.PI, SNOW = '#eef3f6';
const W = 9, D = 6, TZ = 2.12, RAIL = .19, X = PI / 2; // TZ: middle of the track; RAIL: where wheels stand; X: turn a train to face right
const LIVERY = ['#b8392e', '#2f7a55', '#2c6797', '#c27a1e'];
// Raise the works to the highest corner so nothing gets buried, and hand back an `o` that matches
const level = (g, o, w, d, f) => { let up = 0; for (const x of [-1, 1]) for (const z of [-1, 1]) up = Math.max(up, o.H(x * w / 2, z * d / 2)); up = Math.min(up, .8); K.at(g, 0, up, 0, 0, () => f({ ...o, base: o.base - up, H: (x, z) => o.H(x, z) - up })) };
// Upright disc on the side of a train: m is the side, -1 or 1
const disc = (g, m, x, y, z, r, h, n = 8) => K.face(g, Array.from({ length: n }, (_, i) => [m * x, y + Math.sin((i + .5) / n * 2 * PI) * r, z + Math.cos((i + .5) / n * 2 * PI) * r]), h, [m, 0, 0]);
const wheels = (g, zs, r, h, n = 8) => { for (const m of [-1, 1]) for (const z of zs) { disc(g, m, .5, r, z, r, C.steelDark, n); disc(g, m, .52, r, z, r * .68, h, n) } };
// Band round a boiler lying along z
const hoop = (g, y, z, r, len, h, n = 8) => { const P = (i, s) => [Math.cos(i / n * 2 * PI) * r, y + Math.sin(i / n * 2 * PI) * r, z + s * len / 2]; for (let i = 0; i < n; i++) g.quad(P(i, 1), P(i, -1), P(i + 1, -1), P(i + 1, 1), h) };
const face0 = (g, x, y, z, r, h, n = 8) => K.face(g, Array.from({ length: n }, (_, i) => [x + Math.cos((i + .5) / n * 2 * PI) * r, y + Math.sin((i + .5) / n * 2 * PI) * r, z]), h, [0, 0, 1]);
const bufferBeam = (g, z, m) => { K.block(g, [0, .5, z], [.56, 0, 0], [0, .1, 0], [0, 0, .05], '#c8382c'); for (const x of [-.36, .36]) K.block(g, [x, .5, z + m * .12], [.075, 0, 0], [0, .075, 0], [0, 0, .08], C.steelDark, m > 0 ? 'N' : 'n') };
// Rounded roof for cabs and carriages: two flat slabs, the upper one narrower
const lid = (g, o, y, z, w, len, h) => { g.box(0, y, z, w, .08, len, h); g.box(0, y + .08, z, w * .7, .09, len - .04, o.snow ? SNOW : h) };
// Steam engine, nose to +z. s 0: little tank engine 2.5 long; s 1: express with a tender, 3.9 long. Centred on z = 0
const engine = (g, o, c, s) => {
  const z1 = s ? 1.85 : 1.2, zc = s ? -.42 : -.8, by = s ? 1.12 : .98, r = s ? .37 : .35, zb = zc + .4, dark = K.shift(c, .7), z2 = zc - .42;
  g.box(0, .44, (z1 + z2) / 2, 1.1, .13, z1 - z2, C.steelDark); bufferBeam(g, z1 + .02, 1);
  wheels(g, s ? [-.25, .5] : [-.72, .02], s ? .42 : .34, '#c8382c'); wheels(g, s ? [1.12, 1.55] : [.78], .22, '#c8382c', 7);
  for (const f of [1, 3]) { const q = f === 1 ? -1 : 1; K.strip(g, f, .56, q * (s ? .5 : .02), s ? .4 : .32, q * (s ? -.25 : -.72), s ? .4 : .32, .08, C.brass) }
  K.log(g, 0, by, (zb + z1 - .5) / 2, z1 - .5 - zb, r, 1, c, c, 8); K.log(g, 0, by, z1 - .3, .44, r + .04, 1, C.iron, C.iron, 8); face0(g, 0, by, z1 - .06, r * .72, C.steel); face0(g, 0, by, z1 - .04, .07, C.brass, 5);
  for (const k of s ? [.1, .5, .97] : [.12, .95]) hoop(g, by, lerp(zb, z1 - .52, k), r + .025, .07, C.brass);
  const cy = by + r - .06, cz = z1 - .3; g.cyl(0, cy, cz, .13, .12, .42, 7, C.iron, 0); g.cyl(0, cy + .4, cz, .13, .21, .16, 7, C.brass, 0); g.cyl(0, cy + .55, cz, .21, .21, .02, 7, C.soot); K.smoke(g, 0, cy + .8, cz);
  const dz = lerp(zb, z1 - .5, .42); g.cyl(0, by + r - .05, dz, .17, .17, .17, 7, C.brass, 0); g.cyl(0, by + r + .12, dz, .17, .05, .13, 7, C.brass);
  if (!s) for (const m of [-1, 1]) { g.box(m * .42, .57, (zb + .4) / 2, .26, .56, .4 - zb, c); K.strip(g, m > 0 ? 1 : 3, .565, m * -(zb + .06), .98, m * -.34, .98, .06, C.brass) }
  else for (const m of [-1, 1]) K.block(g, [m * .46, .66, .12], [.07, 0, 0], [0, .1, 0], [0, 0, .5], c, 'V'); // splashers over the driving wheels
  g.box(0, by + r + .1 - .06, cz - .02, .001, .001, .001, C.iron);
  // cab: panels below, open sides above
  g.box(0, .57, zc, 1.12, .6, .8, c); for (const m of [-1, 1]) for (const q of [-.36, .36]) g.box(m * .52, 1.17, zc + q, .08, .53, .08, dark); K.block(g, [0, 1.42, zc + .36], [.5, 0, 0], [0, .26, 0], [0, 0, .03], c, 'vV'); g.box(0, 1.15, zc + .1, .6, .28, .4, C.soot); lid(g, o, 1.68, zc, 1.3, 1.02, dark);
  for (const m of [-1, 1]) K.strip(g, m > 0 ? 1 : 3, .585, m * -(zc - .34), 1.06, m * -(zc + .34), 1.06, .06, C.brass);
  g.box(0, by + r + .06, z1 - .1, .16, .17, .12, C.gold); // headlamp
  if (s) { const t = -1.48; g.box(0, .44, t, 1.06, .13, 1.06, C.steelDark); wheels(g, [t - .3, t + .3], .25, '#c8382c', 7); g.box(0, .57, t, 1.1, .62, 1, c); for (const m of [-1, 1]) K.strip(g, m > 0 ? 1 : 3, .57, m * -(t - .42), 1.08, m * -(t + .42), 1.08, .06, C.brass); g.box(0, 1.19, t, .94, .08, .84, C.coal); g.cyl(.05, 1.27, t - .08, .36, .12, .2, 6, C.coal) }
  else { g.box(0, .57, z2 - .13, 1, .48, .3, c); g.box(0, 1.05, z2 - .13, .8, .12, .22, C.coal) }
};
// Passenger carriage along z, cream above and coloured below
const coach = (g, o, c, len, n) => { g.box(0, .42, 0, 1.06, .1, len, C.steelDark); wheels(g, [-len * .3, len * .3], .25, C.steel, 7); g.box(0, .52, 0, 1.14, .56, len - .08, c); g.box(0, 1.08, 0, 1.1, .56, len - .08, C.pale); for (const f of [1, 3]) for (let i = 0; i < n; i++) g.win(f, (i + .5 - n / 2) * (len - .2) / n, 1.17, .55, (len - .2) / n - .26, .34, K.shift(c, .8)); for (const f of [1, 3]) K.strip(g, f, .585, -len / 2 + .06, .98, len / 2 - .06, .98, .05, C.brass); lid(g, o, 1.64, 0, 1.24, len + .06, '#8d9298') };
// Two-armed pump trolley
const handcar = (g, c) => { wheels(g, [-.45, .45], .24, C.brass, 7); g.box(0, .36, 0, 1.1, .12, 1.5, c); g.box(0, .48, 0, 1, .05, 1.42, C.plank); for (const m of [-1, 1]) K.beam(g, [m * .2, .5, m * 0 - .22], [0, 1.24, 0], .09, C.iron); for (const m of [-1, 1]) K.beam(g, [m * .2, .5, .22], [0, 1.24, 0], .09, C.iron); K.beam(g, [0, 1.02, -.85], [0, 1.5, .85], .1, c, 1); for (const [y, z] of [[1.02, -.85], [1.5, .85]]) K.beam(g, [-.4, y, z], [.4, y, z], .08, C.timber, 1); g.box(-.3, .53, .5, .4, .2, .28, '#3f7f8c'); g.box(.36, .53, -.52, .16, .26, .16, C.gold) };
// Level railway bed with the line on it, and a buffer stop at the left end
const line = (g, o, stop = 1) => { g.box(0, o.base, TZ, W, .05 - o.base, 1.66, C.gravel); K.track(g, -W / 2, TZ, W / 2, TZ, () => .06); if (stop) { for (const m of [-.45, .45]) { K.beam(g, [-4.3, .1, TZ + m], [-4.3, .82, TZ + m], .14, C.timber, 1); K.beam(g, [-4.3, .7, TZ + m], [-3.85, .16, TZ + m], .1, C.timber) } g.box(-4.24, .62, TZ, .12, .22, 1.3, '#c8382c'); g.box(-4.17, .65, TZ, .04, .16, .36, C.cloth) } };
// Boards across the line, and steps up to the platform and down to the street
const crossing = (g, o, x, top) => { for (const z of [-.66, 0, .66]) g.box(x, .1, TZ + z, .95, .11, z ? .28 : .72, C.plank); g.box(x, o.base, 2.98, .95, -.02 - o.base, .3, C.stoneDark); g.box(x, o.base, 1.32, .95, top * .55 - o.base, .26, C.stoneDark) };
const platform = (g, o, x0, x1, z0, z1, top, body, deck) => { const x = (x0 + x1) / 2, z = (z0 + z1) / 2; g.box(x, o.base, z, x1 - x0, top - .1 - o.base, z1 - z0, body); g.box(x, top - .1, z, x1 - x0 + .08, .1, z1 - z0 + .08, deck); g.box(x, top, z1 - .08, x1 - x0, .02, .1, '#f6f0e2') };
// Semaphore signal seen from the street. arm: 0 stop, 1 go
const signal = (g, x, z, y0, h, go, c) => { g.box(x, y0, z, .15, h - y0, .15, C.cloth); g.box(x, y0, z, .24, .7, .24, C.iron); g.cyl(x, h, z, .12, 0, .28, 4, c, 0); const q = go ? .5 : 0, u = [-Math.cos(q), Math.sin(q), 0], v = [Math.sin(q), Math.cos(q), 0], at = d => [x + u[0] * d, h - .32 + u[1] * d, z + .13]; K.block(g, at(.5), u.map(a => a * .52), v.map(a => a * .13), [0, 0, .03], '#d2402f'); K.block(g, at(.78), u.map(a => a * .07), v.map(a => a * .132), [0, 0, .036], C.cloth, 'uU'); g.box(x + .16, h - .5, z + .1, .16, .22, .14, C.iron); for (const m of [1]) K.beam(g, [x + .1, h - 1.2, z - .1], [x + .1, y0 + .7, z - .1], .05, C.iron) };
const nameboard = (g, x, z, y, w, c, wood = C.cloth) => { for (const m of [-1, 1]) g.box(x + m * w / 2, y, z, .1, 1.35, .1, wood); g.box(x, y + .72, z, w, .5, .07, c); for (const [f, s] of [[0, 1], [2, -1]]) K.at(g, x, y, z, 0, () => { K.strip(g, f, .05, -w / 2 + .14, .97, w / 2 - .14, .97, .28, C.pale); K.strip(g, f, .065, -w / 2 + .28, .97, w / 2 - .28, .97, .1, c) }) };
const churn = (g, x, z, y) => { g.cyl(x, y, z, .15, .13, .34, 6, C.steel, 0); g.cyl(x, y + .34, z, .08, .11, .13, 6, C.steel) };
const bench = (g, x, z, y, c, w = 1) => { g.box(x, y + .3, z, w, .07, .32, c); K.block(g, [x, y + .58, z - .17], [w / 2, 0, 0], [0, .14, 0], [0, 0, .03], c); for (const m of [-1, 1]) g.box(x + m * (w / 2 - .12), y, z - .02, .08, .3, .28, C.iron) };
const trunks = (g, x, z, y, cs) => { g.box(x, y, z, .62, .3, .4, cs[0]); g.box(x, y + .12, z, .64, .05, .42, C.brass); g.box(x + .04, y + .3, z, .46, .24, .34, cs[1], .2); g.cyl(x - .02, y + .54, z, .15, .15, .18, 6, cs[2]) };
const lamp = (g, x, z, y, c, h = 1.9) => { g.box(x, y, z, .09, h, .09, c); g.box(x, y + h, z, .24, .05, .24, c); K.at(g, x, 0, z, 0, () => { for (const f of [0, 1, 2, 3]) g.win(f, 0, y + h + .07, .08, .14, .2, c) }); g.cyl(x, y + h + .34, z, .22, .03, .16, 4, c) };
const flowers = (g, x, z, y, w, c, d = .34) => { g.box(x, y, z, w, .22, d, C.stoneDark); const n = Math.round(w / .34); for (let i = 0; i < n; i++) g.cyl(x - w / 2 + (i + .5) * w / n, y + .22, z, .17, .05, .2, 5, i % 3 === 1 ? C.leaf : c[i % c.length]) };
const PETALS = ['#e0566a', '#6b8f3f', '#f0c24a'];
const clock = (g, f, y, off, r, ring) => { const on = (s, v, e) => K.on(f, s, y + v, off + e), dir = K.on(f, 0, 0, 1), P = (q, e) => Array.from({ length: 10 }, (_, i) => on(Math.cos(i / 10 * 2 * PI) * q, Math.sin(i / 10 * 2 * PI) * q, e)); K.face(g, P(r * 1.2, .03), ring, dir); K.face(g, P(r, .05), '#fbf6e6', dir); K.strip(g, f, off + .07, 0, y - .04, 0, y + r * .8, .08, C.ink); K.strip(g, f, off + .07, 0, y, r * .5, y - r * .28, .09, C.ink) };
const LUG = ['#8a4a2f', '#3f7f8c', '#d8a63f'];

ART.add('railway-1', { age: 4, w: W, d: D, budget: 1600, draw(g, o0) {
  const p = K.late(o0), { r } = o0, c = pick(r, LIVERY), go = r() < .5, hx = -.6 + r() * 1.4, roof = r() < .5 ? p.tile : o0.lo.style === 'thatch' ? p.tile : o0.lo.color;
  level(g, o0, W, D, o => {
    line(g, o); crossing(g, o, 2.9, .4);
    // timber platform on posts
    g.box(.1, .3, .62, 6.6, .12, 1.3, C.plank); g.box(.1, .42, 1.2, 6.6, .02, .1, '#f6f0e2'); for (let i = 0; i < 6; i++) g.box(-3 + i * 1.24, o.base, 1.15, .16, .3 - o.base, .16, C.timber); K.shade(g, .7, () => g.box(.1, o.base, .5, 6.3, .3 - o.base, 1, C.timber));
    // booking hut with an open waiting porch beside it
    K.at(g, -1.2, 0, -1.25, 0, () => {
      K.footing(g, o, 2.7, 2.4, .42, p.brickDark); K.framed(g, 2.7, .42, 2.4, 2.1, o.wall, p.iron, { studs: .9, brace: 0, t: .12 });
      K.at(g, -.55, .42, 0, 0, () => { g.door(0, 0, 1.24, c) }); g.win(0, .62, 1.12, 1.24, .62, .78, C.cloth); K.strip(g, 0, 1.31, .62, 1.12, .62, 1.9, .05, C.cloth); g.box(.62, .98, 1.34, .9, .08, .26, C.plank);
      for (const f of [2, 3]) { g.win(f, f === 2 ? -.5 : 0, 1.2, f === 2 ? 1.24 : 1.39, .6, .7, C.cloth); K.strip(g, f, (f === 2 ? 1.24 : 1.39) + .06, f === 2 ? -.5 : 0, 1.2, f === 2 ? -.5 : 0, 1.9, .05, C.cloth) }
      K.roof(g, { y: 2.52, w: 2.7, d: 2.4, h: 1.75, ridge: 'z', style: 'tile', color: roof, wall: o.wall, wood: p.iron, over: .34, gable: .34 }); face0(g, 0, 3.2, 1.27, .3, c); face0(g, 0, 3.2, 1.29, .22, C.pale); K.strip(g, 0, 1.31, 0, 3.2, 0, 3.38, .05, C.ink); K.strip(g, 0, 1.31, 0, 3.2, .12, 3.14, .05, C.ink);
      K.chimney(g, .85, -.5, 2.6, 4.75, p.brick, .42);
    });
    K.at(g, 1.55, 0, -1.2, 0, () => {
      K.footing(g, o, 2.7, 2, .42, p.brickDark); g.box(0, .42, -.93, 2.7, 1.75, .12, C.plank); g.box(1.29, .42, 0, .12, 1.0, 1.9, C.plank); for (const x of [-.02, 1.28]) { g.box(x, .42, .92, .13, 1.8, .13, p.iron); K.beam(g, [x - .4, 2.2, .92], [x, 1.8, .92], .08, p.iron) }
      for (let i = 0; i < 4; i++) for (const f of [0, 2]) K.strip(g, f, f ? 1.01 : -.86, -1.05 + i * .7, .45, -1.05 + i * .7, 2.15, .06, C.timber); bench(g, .15, -.6, .42, c, 1.7);
      K.roof(g, { y: 2.2, w: 2.72, d: 2, h: .75, ridge: 'x', style: 'tile', color: roof, wall: C.plank, over: .3, gable: .12, courses: 3 });
    });
    K.at(g, hx, RAIL - .02, TZ, X, () => handcar(g, c));
    signal(g, 4.12, .75, Math.min(0, o.H(4.1, .7)) - .3, 5.3, go, c); nameboard(g, -3.1 + .55, 0.12, .42, 0, c, C.cloth);
    churn(g, 2.95, .35, .42); churn(g, 2.6, .25, .42); trunks(g, 1.15, .5, .42, LUG); lamp(g, 3.2, .9, .42, p.iron, 1.7);
    // kitchen garden, rain barrel and spare sleepers round the back
    const y = o.H(-3.6, -1.4); K.plants(g, -3.55, -1.6, 1.4, 1.9, [C.leaf, C.leafDark, '#c8d06a'], 3, y); K.barrel(g, .45, -2.72, .7, Math.min(o.H(.4, -2.7), .1) - .03); const q = o.H(3.7, -1.6); K.at(g, 3.75, q, -1.5, 0, () => { for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) g.box((j - (2 - i) / 2) * .34, i * .22 - (i ? 0 : .15), 0, .28, i ? .22 : .37, 1.7, i + j & 1 ? C.sleeper : '#6d5645') });
  });
} });

ART.add('railway-2', { age: 4, w: W, d: D, budget: 1600, draw(g, o0) {
  const p = K.late(o0), { r } = o0, c = pick(r, LIVERY), c2 = pick(r, LIVERY), go = r() < .5, ex = 1.1 + r() * .5, T = .46, w1 = 2.8, d1 = 3, w2 = 4.6, d2 = 2.3;
  level(g, o0, W, D, o => {
    line(g, o); crossing(g, o, 3.85, T); platform(g, o, -4.35, 4.35, .1, 1.24, T, p.brickDark, '#cfc4b0');
    // station house, gable to the line
    K.at(g, -2.8, 0, -1.32, 0, () => {
      K.footing(g, o, w1, d1, T, C.stoneDark); K.brick(g, w1, T, d1, 3.7, p, { bands: [0, .5, 1] }); K.quoins(g, w1, T, d1, 3.7, p.brickTrim, [0, 2]);
      K.wins(g, 0, d1 / 2, 2.72, w1 - .3, 2, .5, .9, p.brickTrim, { arch: 1, bar: C.cloth }); K.wins(g, 0, d1 / 2, 1, w1 - .3, 2, .56, .95, p.brickTrim, { bar: C.cloth, sill: p.brickTrim });
      K.wins(g, 2, d1 / 2, 2.72, w1 - .3, 2, .5, .9, p.brickTrim, { arch: 1, bar: C.cloth }); K.wins(g, 3, w1 / 2, 2.72, d1, 2, .5, .85, p.brickTrim, { hood: p.brickTrim }); K.wins(g, 3, w1 / 2, 1, d1, 2, .5, .85, p.brickTrim, { sill: p.brickTrim });
      K.roof(g, { y: T + 3.7, w: w1, d: d1, h: 1.9, ridge: 'z', style: 'slate', color: p.tile, wall: p.brick, over: .3, gable: .3, courses: 4 });
      for (const s of [1, -1]) { for (const m of [-1, 1]) K.beam(g, [m * (w1 / 2 + .3), T + 3.42, s * (d1 / 2 + .31)], [0, T + 5.55, s * (d1 / 2 + .31)], .13, C.cloth); K.strip(g, s > 0 ? 0 : 2, d1 / 2 + .3, -.62, T + 4.85, .62, T + 4.85, .1, C.cloth) } clock(g, 0, T + 4.35, d1 / 2, .32, c); g.cyl(0, T + 5.75, d1 / 2 + .3, .09, 0, .5, 4, C.gold);
      K.chimney(g, -.8, -.6, T + 4, T + 6, p.brick, .5);
    });
    // booking hall
    K.at(g, .9, 0, -1.2, 0, () => {
      K.footing(g, o, w2, d2, T, C.stoneDark); K.brick(g, w2, T, d2, 2.35, p, { bands: [0, 1] }); K.roof(g, { y: T + 2.35, w: w2, d: d2, h: 1.35, ridge: 'x', style: 'slate', color: p.tile, wall: p.brick, over: .25, gable: .2, courses: 3 });
      K.at(g, -.75, T, 0, 0, () => g.door(0, 0, d2 / 2, c)); for (const x of [-1.6, .3, 1.4]) K.arch(g, 0, x, T + .55, d2 / 2, .6, 1.1, { ring: p.brickTrim, bar: C.cloth }); K.wins(g, 1, w2 / 2, T + .6, d2, 1, .8, 1.05, p.brickTrim, { arch: 1, bar: C.cloth });
      K.at(g, .5, T, 0, PI, () => { K.arch(g, 0, 0, 0, d2 / 2, .8, 1.5, { color: c, ring: p.brickTrim }); g.box(0, o.base - T, d2 / 2 + .25, 1.1, -.12 - o.base + T, .4, C.stoneDark) }); for (const x of [-.95, 1.35]) K.arch(g, 2, x, T + .6, d2 / 2, .55, .95, { ring: p.brickTrim, bar: C.cloth });
      K.chimney(g, 1.35, -.35, T + 2.7, T + 4.45, p.brick, .46);
    });
    // platform awning with a dagger-board edge
    { const x0 = -1.35, x1 = 3.35, y = 2.62, n = 14, e = (x1 - x0) / n; K.block(g, [(x0 + x1) / 2, y + .16, .55], [(x1 - x0) / 2, 0, 0], [0, .04, .012], [0, -.17, .62], o.snow ? SNOW : p.iron); for (let i = 0; i < n; i++) { const x = x0 + i * e, h = i % 2 ? C.cloth : c, z = 1.19; g.quad([x, y - .22, z], [x + e, y - .22, z], [x + e, y + .02, z], [x, y + .02, z], h); g.tri([x, y - .22, z], [x + e / 2, y - .4, z], [x + e, y - .22, z], h) } for (const x of [-1.1, 1, 3.1]) { g.box(x, T, 1.0, .11, y - T, .11, p.iron); for (const m of [-1, 1]) K.beam(g, [x, y - .5, 1.0], [x + m * .36, y - .06, 1.0], .07, p.iron) } }
    K.at(g, ex, RAIL, TZ, X, () => engine(g, o, c, 0)); K.at(g, ex - 2.75, 0, TZ, 0, () => { K.wagon(g, 0, RAIL, 0, X, c2, { len: 2, h: .5 }); for (const [x, z, s] of [[-.55, .1, .5], [.05, -.2, .5], [.55, .15, .45]]) K.crate(g, x, z, s, RAIL + 1.04 - .1, .2) ; churn(g, .1, .32, RAIL + 1.0) });
    signal(g, 4.2, .72, T, 5.4, go, c); // water crane for thirsty engines
    g.cyl(3.9, T, -.35, .13, .1, 2.3, 6, c2, 0); g.box(3.9, T + 2.25, .4, .16, .16, 1.75, c2); g.box(3.9, T + 1.65, 1.2, .13, .62, .13, C.timber); g.cyl(3.9, T + 2.3, -.35, .2, 0, .4, 6, C.brass);
    bench(g, .35, .4, T, c, 1.1); trunks(g, 2.35, .5, T, LUG); flowers(g, -2.8, .42, T, 1.6, PETALS); lamp(g, -4.1, .9, T, p.iron);
    K.heap(g, 3.8, -2, .62, .7, C.coal, Math.min(0, o.H(3.8, -2))); const y = o.H(-1.1, -2.7); K.barrel(g, -1.05, -2.6, .7, Math.min(y, 0) - .02);
  });
} });

ART.add('railway-3', { age: 4, w: W, d: D, budget: 1600, draw(g, o0) {
  const p = K.late(o0), { r } = o0, c = pick(r, LIVERY), T = .46, brass = C.brass, flip = r() < .5;
  level(g, o0, W, D, o => {
    line(g, o); platform(g, o, -4.42, 4.42, .1, 1.24, T, p.brickDark, '#cfc4b0');
    // clock tower
    K.at(g, -3.42, 0, -1.2, 0, () => {
      const w = 1.75; K.footing(g, o, w, w, T, C.stoneDark); K.brick(g, w, T, w, 6.7, p, { bands: [0, .36, .68] }); K.quoins(g, w, T, w, 4.6, p.brickTrim, [0, 1, 2, 3].slice(0, 4).filter(f => f !== 1));
      K.arch(g, 0, 0, T, w / 2, .8, 1.6, { color: c, ring: p.brickTrim }); K.arch(g, 0, 0, 3.4, w / 2, .5, 1.2, { ring: p.brickTrim, bar: C.cloth }); K.arch(g, 2, 0, 3.4, w / 2, .5, 1.2, { ring: p.brickTrim, bar: C.cloth }); K.arch(g, 3, 0, 3.4, w / 2, .5, 1.2, { ring: p.brickTrim });
      for (const f of [0, 1, 2, 3]) clock(g, f, 6.22, w / 2, .56, brass); K.ledge(g, w, T + 6.7, w, p.brickTrim, .2, .2);
      K.hip(g, { y: T + 6.95, w: w - .1, d: w - .1, h: 2.3, style: 'slate', color: C.copper, over: .24, courses: 3, knob: 0 }); g.cyl(0, T + 9.1, 0, .09, .02, .95, 4, C.gold); for (const x of [-1, 1]) for (const z of [-1, 1]) g.cyl(x * .92, T + 6.9, z * .92, .13, 0, .62, 4, p.brickTrim);
    });
    // great hall with a cross gable and a fan window
    K.at(g, -.15, 0, -1.4, 0, () => {
      const w = 4.8, d = 2.8, h = 4, y = T + h; K.footing(g, o, w, d, T, C.stoneDark); K.brick(g, w, T, d, h, p, { bands: [.62, 1], bays: 4, faces: [0, 2] });
      K.roof(g, { y, w, d, h: 1.7, ridge: 'x', style: 'slate', color: p.slate, wall: p.brick, over: .22, gable: .1, courses: 3 });
      for (const s of [0, PI]) K.at(g, 0, 0, 0, s, () => { K.arch(g, 0, 0, T + 2.62, d / 2 + .12, 1.8, 1.62, { ring: p.brickTrim, seg: 7 }); for (const x of [-.45, 0, .45]) K.strip(g, 0, d / 2 + .19, x, T + 2.62, x * 1.0, T + 2.62 + (x ? 1.45 : 1.6), .06, C.cloth); K.strip(g, 0, d / 2 + .19, -.88, T + 3.3, .88, T + 3.3, .06, C.cloth); for (const x of [-1.75, 1.75]) K.arch(g, 0, x, T + 2.8, d / 2, .5, .95, { ring: p.brickTrim, bar: C.cloth });
        g.box(0, T + 2.4, d / 2 + .02, 2.36, y - T - 2.4 + .0, .2, p.brick); K.face(g, [[-1.18, y, d / 2 + .12], [1.18, y, d / 2 + .12], [0, y + 1.25, d / 2 + .12]], p.brick, [0, 0, 1]); for (const m of [1, -1]) { const q = [[m * 1.38, y - .16, d / 2 + .24], [0, y + 1.32, d / 2 + .24], [0, y + 1.32, .3], [m * 1.38, y - .16, d / 2 - .3]]; K.face(g, q, o.snow ? SNOW : p.slate, [m, 1, 0]); K.beam(g, q[0], q[1], .16, p.brickTrim) } g.cyl(0, y + 1.3, d / 2 + .2, .1, 0, .5, 4, C.gold) });
      g.box(0, y + 1.72, 0, .001, .001, .001, p.slate);
    });
    // lower wing
    K.at(g, 3.3, 0, -1.3, 0, () => { const w = 2.05, d = 2.5; K.footing(g, o, w, d, T, C.stoneDark); K.brick(g, w, T, d, 2.75, p, { bands: [0, 1], faces: [0, 1, 2] }); K.wins(g, 1, w / 2, T + .75, d, 2, .55, 1.2, p.brickTrim, { arch: 1 }); K.wins(g, 2, d / 2, T + .75, w, 1, .7, 1.2, p.brickTrim, { arch: 1, bar: C.cloth }); K.hip(g, { y: T + 2.8, w, d, h: 1.3, style: 'slate', color: p.slate, over: .2, courses: 3, knob: 0 }); K.chimney(g, .5, -.6, T + 3.2, T + 4.8, p.brick, .46) });
    // back door to the town, front doors to the platform
    K.at(g, -.15, 0, -1.4, PI, () => { K.arch(g, 0, 0, T, 1.4, 1.1, 1.75, { color: c, ring: p.brickTrim }); g.box(0, o.base, 1.5, 1.6, T - .2 - o.base, .3, C.stoneDark); for (const x of [-1.6, 1.6]) K.arch(g, 0, x, T + .6, 1.4, .6, 1.2, { ring: p.brickTrim, bar: C.cloth }) });
    K.at(g, -.15, 0, -1.4, 0, () => { for (const x of [-1.7, -.57, .57, 1.7]) K.arch(g, 0, x, T, 1.4, .66, 1.6, { color: Math.abs(x) < 1 ? c : null, ring: p.brickTrim }) });
    // ridge-and-furrow glass canopy on iron columns
    { const x0 = -2.45, n = 6, e = 6.75 / n, y = 2.55, h = .5, z0 = .02, z1 = 1.42; for (let i = 0; i < n; i++) { const a = x0 + i * e, b = a + e, m = a + e / 2; for (const [q, s] of [[a, -1], [b, 1]]) { const f = [[q, y, z1], [m, y + h, z1], [m, y + h, z0], [q, y, z0]]; K.face(g, f, o.snow && s < 0 ? SNOW : K.shift(C.glasshouse, s < 0 ? 1.06 : .94), [s, 2, 0]); K.face(g, f, C.glasshouse, [-s, -2, 0]); K.beam(g, [q, y, z1], [m, y + h, z1], .1, p.iron) } K.face(g, [[a, y, z1], [b, y, z1], [m, y + h, z1]], C.pale, [0, 0, 1]); K.beam(g, [m, y + h + .02, z1], [m, y + h + .02, z0], .08, p.iron) }
      g.box(x0 + n * e / 2, y - .16, z1 - .04, n * e, .17, .1, p.iron); for (const i of [0, 2, 4, 6]) { const x = x0 + i * e + (i ? i === 6 ? -.12 : 0 : .12); g.box(x, T, 1.02, .12, y - T, .12, p.iron); g.box(x, T, 1.02, .24, .3, .24, p.iron); K.beam(g, [x, y - .55, 1.02], [x + (i === 6 ? -.4 : .4), y - .08, 1.02], .07, p.iron) } }
    K.at(g, 2.1, RAIL, TZ, X, () => engine(g, o, c, 1)); K.at(g, -1.85, RAIL, TZ, X, () => coach(g, o, c, 3.6, 5));
    trunks(g, -2.75, .55, T, flip ? LUG : ['#3f7f8c', '#8a4a2f', '#e0566a']); lamp(g, -4.15, .95, T, p.iron); 
  });
} });

ART.add('railway-extra', { age: 4, w: 2.2, d: 2, budget: 220, draw(g, o) {
  const p = K.late(o), { r } = o, c = pick(r, LIVERY), go = r() < .5, y = Math.min(o.H(.3, .3), o.H(-.6, .3)) + .02;
  signal(g, .82, -.6, o.H(.82, -.6) - .3, 2.9, go, c);
  // porter's barrow, piled high
  K.at(g, -.12, y, .3, .15, () => { for (const x of [-.45, .45]) for (const m of [-1, 1]) K.at(g, x, 0, 0, 0, () => face0(g, 0, .2, .37, .2, C.iron, 7)); g.box(0, .3, 0, 1.35, .1, .7, c); K.beam(g, [-.66, .36, -.28], [-.84, 1.05, -.28], .07, p.iron); K.beam(g, [-.66, .36, .28], [-.84, 1.05, .28], .07, p.iron); trunks(g, -.28, 0, .4, LUG); g.box(.36, .4, 0, .5, .42, .46, '#a8443a'); g.box(.36, .52, 0, .52, .06, .48, C.cloth) });
} });
}
