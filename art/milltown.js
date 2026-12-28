// Mill town (Industrial choice): brick, sawtooth roofs, rows of windows, dyed cloth and cotton bales everywhere.
{
const K = ART.K, C = K.C, PI = Math.PI;
const DYE = ['#d2503f', '#e8b23a', '#2f8f9a', '#c95a86', '#6f9a45', '#4a62a8', '#e8823c'];
const dye = o => { const n = Math.floor(o.r() * 7); return i => DYE[(n + i * 3) % 7] };
// Flat things seen from both sides
const both = (g, a, b, c, d, h) => { g.quad(a, b, c, d, h); g.quad(d, c, b, a, h) };
// Cotton bale: white cotton, sacking over the ends, two straps
const bale = (g, x, y, z, a = 0, s = 1) => K.at(g, x, y, z, a, () => { const w = .84 * s, h = .5 * s, d = .54 * s; g.box(0, 0, 0, w, h, d, '#f6eedb'); for (const f of [1, 3]) K.strip(g, f, w / 2 + .02, -d / 2, h / 2, d / 2, h / 2, h, '#cba873'); for (const m of [-.24, .24]) { for (const f of [0, 2]) K.strip(g, f, d / 2 + .02, m * w, 0, m * w, h + .02, .08, C.timber); K.face(g, [[m * w - .04, h + .02, -d / 2], [m * w + .04, h + .02, -d / 2], [m * w + .04, h + .02, d / 2], [m * w - .04, h + .02, d / 2]], C.timber, [0, 1, 0]) } });
const bolt = (g, x, y, z, len, r, c, alongZ) => K.log(g, x, y, z, len, r, alongZ, c, '#f6ecd8', 5);
// Bolt lying on a counter, only the parts a customer sees
const bolt1 = (g, x, y, z, len, r, c) => { const P = (i, s) => { const t = -.35 + i / 4 * (PI + .7); return [x + Math.cos(t) * r, y + Math.sin(t) * r, z + s * len / 2] }; for (let i = 0; i < 4; i++) g.quad(P(i, 1), P(i, -1), P(i + 1, -1), P(i + 1, 1), c); for (let i = 1; i < 4; i++) g.tri(P(0, 1), P(i, 1), P(i + 1, 1), '#f6ecd8') };
const disc = (g, f, s, y, off, r, h, n = 9) => K.face(g, Array.from({ length: n }, (_, i) => K.on(f, s + Math.cos(i / n * 2 * PI) * r, y + Math.sin(i / n * 2 * PI) * r, off)), h, [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]][f]);
// Giant cotton reel standing up; returns its top
const reel = (g, x, y, z, r, h, thread, wood) => { g.cyl(x, y, z, r, r, h * .13, 10, wood); K.shade(g, 1.04, () => g.cyl(x, y + h * .13, z, r * .6, r * .76, h * .37, 10, thread, 0)); K.shade(g, .92, () => g.cyl(x, y + h * .5, z, r * .76, r * .6, h * .37, 10, thread, 0)); g.cyl(x, y + h * .87, z, r, r, h * .13, 10, K.snow ? '#eef3f6' : wood); return y + h };
// Goods hoist: a little hut poking out under the eaves with a bale on its rope. Front wall at z
const hoist = (g, o, x, y, z, yb, p, h, w = .95) => { g.box(x, y, z + .3, w, .95, .8, h); hatch(g, x, y + .12, z + .73, .5, .7, p.iron, p.brickTrim); K.at(g, x, y + .95, z + .28, 0, () => g.gable(0, 0, 0, w, .45, .8, K.snow ? '#eef3f6' : p.slate, h, 0, .1)); for (const m of [-1, 1]) K.beam(g, [x + m * w * .4, y - .5, z], [x + m * w * .4, y, z + .6], .09, p.iron); K.beam(g, [x, y, z + .62], [x, yb + .5, z + .62], .05, C.soot); bale(g, x, yb, z + .62, 0, .85) };
// Taking-in door on the front wall
const hatch = (g, x, y, off, w, h, c, trim) => { g.win(0, x, y, off, w, h, trim, 0); K.strip(g, 0, off + .05, x, y, x, y + h, w, c); K.strip(g, 0, off + .07, x, y, x, y + h, .05, trim) };

ART.add('great-mill', { age: 4, w: 10, d: 8, budget: 1800, draw(g, o) {
  const p = K.late(o), c = dye(o), W = 8.1, D = 4, st = 1.62, y0 = .25, H = st * 5, X = .5, Z = -1.8, F = D / 2, top = y0 + H;
  K.at(g, X, 0, Z, 0, () => {
    K.footing(g, o, W, D, y0, o.stone); K.brick(g, W, y0, D, H, p, { bays: 7, bands: [0, .8, 1] });
    const bay = W / 7;
    for (let s = 0; s < 5; s++) { const y = y0 + st * s + .42; for (let i = 0; i < 7; i++) { const x = -W / 2 + bay * (i + .5); if (i > 2 && s || i === 6 && 0) g.win(0, x, y, F, .6, .88, p.brickTrim); g.win(2, x, y, F, .6, .88, p.brickTrim) } K.wins(g, 1, W / 2, y, D, 4, .55, .88, p.brickTrim); if (s) K.wins(g, 3, W / 2, y, D, 4, .55, .88, p.brickTrim) }
    for (let s = 0; s < 4; s++) hatch(g, -W / 2 + bay * 2.5, y0 + st * s + .2, F + .03, .72, 1.12, c(0), p.brickTrim);
    K.ledge(g, W, top, D, p.brickTrim, .16, .2); K.hip(g, { y: top + .2, w: W, d: D, h: 1.25, style: 'slate', color: p.slate, over: .02, courses: 2, knob: 0 });
    for (const m of [-.1, .22]) g.box(m * W, top + .9, 0, .5, .95, .5, p.iron), K.hip(g, { x: m * W, y: top + 1.85, w: .5, d: .5, h: .35, over: .12, style: 'slate', courses: 1, color: C.copper, knob: 0 });
  });
  hoist(g, o, X - W / 2 + W / 7 * 2.5, y0 + st * 4 + .3, Z + F, 4.3, p, c(0));
  // stair tower, crowned with a giant cotton reel and needle
  K.at(g, -2.75, 0, .35, 0, () => { const w = 2.1, h = 10.3; K.footing(g, o, w, w, y0, o.stone); K.brick(g, w, y0, w, h, p, { bays: 1, bands: [0, .34, .67, 1] }); K.arch(g, 0, 0, y0, w / 2 + .03, .95, 1.6, { color: p.iron, ring: p.brickTrim, bar: C.brass });
    for (const [f, a] of [[0, [2.5, 4.4, 6.3]], [3, [2.5, 4.4, 6.3]], [1, [6.6]]]) for (const y of a) K.arch(g, f, 0, y, w / 2, .55, 1.25, { ring: p.brickTrim, seg: 4 }); for (const f of [0, 1, 2, 3]) for (const m of [-.42, .42]) K.arch(g, f, m, 8.65, w / 2, .42, 1.2, { ring: p.brickTrim, seg: 4 });
    K.ledge(g, w, y0 + h, w, p.brickTrim, .2, .22); const t = reel(g, 0, y0 + h + .22, 0, 1.2, 2.1, c(1), '#d9ae74'); g.cyl(0, t, 0, .13, .02, 2.1, 5, C.gold); for (const q of [[[.8, t - .5, .5], [.95, t + .1, .55]], [[.95, t + .1, .55], [.05, t + 1.25, .05]], [[.05, t + 1.25, .05], [-.7, t + .55, .2]]]) K.beam(g, ...q, .08, c(1)) });
  // stack, with its flue
  K.stack(g, -4.25, -2.7, o.base, 15.6, .58, p); for (const [y, q] of [[12.6, .42], [13.2, .41]]) g.cyl(-4.25, y, -2.7, q, q, .34, 8, y < 13 ? C.cloth : c(1)); g.box(-3.7, o.base, -2.7, 1, 1.5 - o.base, .8, p.brickDark);
  // spinning shed
  K.at(g, 2.45, 0, 1.85, 0, () => { K.footing(g, o, 4.6, 3.1, .2, o.stone); K.brick(g, 4.6, .2, 3.1, 1.95, p, { bays: 4, bands: [0, 1] }); K.sawtooth(g, { y: 2.15, w: 4.6, d: 3.1, h: .95, n: 2, color: p.slate, wall: p.brick, frame: p.iron }); K.wins(g, 0, 1.55, .75, 4.36, 4, .62, .95, p.brickTrim, { arch: 1 }); K.wins(g, 1, 2.3, .75, 2.8, 2, .62, .95, p.brickTrim) });
  // yard
  const B = (x, z, y, a) => bale(g, x, o.H(x, z) + y - .05, z, a); B(-1.05, 2.45, 0, .1); B(-1.05, 3.1, 0, -.08); B(-1.05, 2.78, .5, .05); B(-4.25, 1.4, 0, 1.6); B(-4.25, .5, 0, 1.5); B(-4.25, .95, .5, 1.57); B(-3.5, 2.6, 0, .9);
  for (const m of [-4.6, -1.7 - .2]) { g.box(m, o.base, 3.6, .42, 1.7 - o.base, .42, p.brick); g.box(m, 1.7, 3.6, .56, .14, .56, p.brickTrim); g.cyl(m, 1.84, 3.6, .2, 0, .4, 5, C.gold) }
  K.wallRun(g, -.35, 3.6, -1.7, 3.6, .7, .24, p.brick, o.base);
} });

ART.add('weaving-shed', { age: 4, w: 9, d: 8, budget: 1500, draw(g, o) {
  const p = K.late(o), c = dye(o), W = 8.5, D = 5.2, Z = -1.3, h = 2.6, y0 = .2, y1 = y0 + h, n = 5, s = W / n, th = 1.45, F = D / 2;
  K.at(g, 0, 0, Z, 0, () => {
    K.footing(g, o, W, D, y0, o.stone); K.brick(g, W, y0, D, h, p, { bays: n, bands: [0, 1] });
    K.at(g, 0, 0, 0, PI / 2, () => K.sawtooth(g, { y: y1, w: D, d: W, h: th, n, color: p.slate, wall: p.brick, frame: p.iron }));
    for (let i = 0; i < n; i++) { const x = -W / 2 + s * i, e = x + s; K.strip(g, 0, F + .03, x + .05, y1 + .06, e, y1 + th - .06, .16, p.brickTrim); K.strip(g, 2, F + .03, -x - .05, y1 + .06, -e, y1 + th - .06, .16, p.brickTrim); disc(g, 0, e - .5, y1 + .48, F + .03, .36, p.brickTrim, 8); disc(g, 0, e - .5, y1 + .48, F + .05, .26, null, 8) }
    K.wins(g, 2, F, .85, W, n, .85, 1.35, p.brickTrim, { arch: 1, bar: p.iron }); K.wins(g, 3, W / 2, .85, D, 3, .8, 1.35, p.brickTrim, { arch: 1 }); K.wins(g, 1, W / 2, .85, D, 3, .8, 1.35, p.brickTrim, { arch: 1 });
    K.arch(g, 0, 0, y0, F + .03, 1.2, 2.1, { color: c(5), ring: p.brickTrim, bar: C.brass });
    // dyed lengths run out from the wall over a rail and hang down to dry
    for (const [i, k] of [[0, 0], [1, 1], [3, 2], [4, 3]]) { const x = -W / 2 + s * (i + .5), a = .6, zz = F + 1.75, q = i % 2 ? .25 : 0, P = [[y1 - .1, F + .04], [2.2 + q, F + .9], [2 + q, zz], [.85 + q, zz + .06], [.6 + q, zz + .2]]; for (let j = 0; j < 4; j++) K.shade(g, [1, 1.06, .95, 1.04][j], () => both(g, [x - a, P[j + 1][0], P[j + 1][1]], [x + a, P[j + 1][0], P[j + 1][1]], [x + a, P[j][0], P[j][1]], [x - a, P[j][0], P[j][1]], j === 3 ? C.cloth : c(k))); K.beam(g, [x - .78, 1.96 + q, zz - .05], [x + .78, 1.96 + q, zz - .05], .1, C.timber); for (const m of [-.72, .72]) g.box(x + m, o.base, zz - .05, .1, 1.95 + q - o.base, .1, C.timber); g.win(0, x, .85, F, .8, 1.1, p.brickTrim); if (i % 3) for (const t of [.25, .7]) { const u = lerp(P[2][0], P[3][0], t); K.strip(g, 0, zz + .1, x - a, u, x + a, u, .2, C.cloth) } }
    // skylights and copper vents along the teeth, so the back isn't bare
    for (let i = 0; i < n; i++) { const e = -W / 2 + s * (i + 1), at = (t, q) => [e - s * t, y1 + th * (1 - t) + .17, q]; for (const q of [-1.55, 0, 1.55]) { const u = .5, U = (t0, t1, k, d) => [[t0, q - k], [t1, q - k], [t1, q + k], [t0, q + k]].map(([t, z]) => { const v = at(t, z); v[1] += d; return v }); K.face(g, U(.32, .74, .5, 0), p.brickTrim, [-1, 1, 0]); K.face(g, U(.37, .69, .42, .03), null, [-1, 1, 0]) } for (const q of [-.8, .8]) { g.cyl(e - .28, y1 + th - .3, q, .13, .13, .62, 5, p.iron, 0); g.cyl(e - .28, y1 + th + .32, q, .24, 0, .24, 5, C.copper) } }
  });
  K.stack(g, -3.4, -3.35, o.base, 9.2, .42, p, { square: 1 });
  // bolts and bales by the door
  const y = o.H(0, 2.9); for (const [i, x, u] of [[0, -.3, 0], [4, 0, 0], [5, .3, 0], [6, -.15, .26], [1, .15, .26]]) bolt(g, x + 1.2, y + .14 + u, 3.35, 1, .15, c(i), 1);
  // a hand loom brought out into the light, halfway through a striped cloth
  K.at(g, -1.05, o.H(-1.05, 2.9), 2.95, .25, () => { for (const m of [-.42, .42]) { g.box(m, -.15, -.35, .1, 1.65, .1, C.timber); g.box(m, -.15, .4, .1, .95, .1, C.timber); K.beam(g, [m, .72, .45], [m, .72, -.4], .09, C.timber) } K.beam(g, [-.55, 1.42, -.35], [.55, 1.42, -.35], .12, C.plank, 1); bolt(g, 0, .72, .42, .72, .13, c(1)); for (let i = 0; i < 5; i++) { const t = i / 5, u = (i + 1) / 5, y = q => lerp(.86, 1.36, q), z = q => lerp(.4, -.3, q); K.face(g, [[-.36, y(t), z(t)], [.36, y(t), z(t)], [.36, y(u), z(u)], [-.36, y(u), z(u)]], [c(1), C.cloth, c(4), C.cloth, '#fffaf0'][i], [0, 1, .5]) } });
  bale(g, -4, o.H(-4, 3.55) - .04, 3.6, .1); bale(g, 3.95, o.H(3.95, 3.6) - .04, 3.6, .1);
} });

ART.add('cloth-market', { age: 4, w: 7, d: 6, budget: 1300, draw(g, o) {
  const p = K.late(o), c = dye(o), X = 2.6, Z = 2.1;
  g.box(0, o.base, 0, 6.8, .2 - o.base, 5.7, o.stone);
  for (const x of [-1, 1]) for (const z of [-1, 1]) K.at(g, x * X, 0, z * Z, 0, () => { K.brick(g, 1.4, .2, 1.4, 3.6, p, { bands: [0, .62, 1], faces: [z > 0 ? 0 : 2, x > 0 ? 1 : 3] }); for (const f of [z > 0 ? 0 : 2, x > 0 ? 1 : 3]) { K.arch(g, f, 0, .55, .7, .6, 1.4, { ring: p.brickTrim, seg: 4 }); disc(g, f, 0, 3.1, .73, .3, c(x + z + f + 2), 8) } K.hip(g, { y: 3.8, w: 1.4, d: 1.4, h: 1.5, style: 'slate', color: C.copper, over: .16, courses: 2, knob: 0 }); g.cyl(0, 5.2, 0, .06, .05, 1, 4, C.gold); both(g, [.04, 5.75, 0], [.7, 5.8, .08], [.7, 6.12, .08], [.04, 6.15, 0], c(x + z * 2 + 3)) });
  // iron hall with a glazed lantern along the top
  for (const m of [-1, 1]) { for (const x of [-.95, .95]) g.cyl(x, .2, m * 2.3, .1, .08, 3, 6, p.iron, 0); g.cyl(m * 2.8, .2, 0, .1, .08, 3, 6, p.iron, 0); g.box(0, 3.1, m * 2.3, 3.9, .26, .16, p.iron); g.box(m * 2.8, 3.1, 0, .16, .26, 2.9, p.iron) }
  K.hip(g, { y: 3.4, w: 5.5, d: 4.5, h: 1.5, style: 'slate', color: p.slate, over: .15, courses: 3, knob: 0 });
  g.box(0, 3.9, 0, 3.2, 1.35, 1.7, p.iron); for (const f of [0, 2]) K.wins(g, f, .85, 4.45, 3.2, 5, .5, .68, C.cloth); for (const f of [1, 3]) K.wins(g, f, 1.6, 4.45, 1.7, 2, .55, .68, C.cloth);
  K.roof(g, { y: 5.25, w: 3.2, d: 1.7, h: .8, ridge: 'x', style: 'slate', color: p.slate, wall: p.iron, over: .2, gable: .18, courses: 2 });
  // new cloth hung out from the lantern, over the slates
  for (const m of [-1, 1]) for (const x of [-1, 0, 1]) { const a = .36, X = x * 1.05, h = c(x + 1 + (m > 0 ? 0 : 3)), P = [[4.47, .84], [3.57, 2.5], [3.12, 2.56]]; for (let i = 0; i < 2; i++) K.face(g, [[X - a, P[i][0], m * P[i][1]], [X + a, P[i][0], m * P[i][1]], [X + a, P[i + 1][0], m * P[i + 1][1]], [X - a, P[i + 1][0], m * P[i + 1][1]]], h, [0, 1, m]) }
  // striped awnings with a rainbow of bolts beneath, on all four sides
  const side = (z, a, W, back) => K.at(g, 0, 0, 0, a, () => { const n = Math.round(W / .42); for (let i = 0; i < n; i++) { const x = -W / 2 + W * (i + .5) / n, e = W / n / 2, h = i % 2 ? C.cloth : c(back); K.face(g, [[x - e, 2.75, z - .05], [x + e, 2.75, z - .05], [x + e, 2.3, z + .8], [x - e, 2.3, z + .8]], h, [0, 1, .5]); K.face(g, [[x - e, 2.3, z + .8], [x + e, 2.3, z + .8], [x, 2.02, z + .8]], h, [0, 0, 1]) }
    g.box(0, .2, z + .2, W - .3, .6, .62, C.plank); const k = Math.floor((W - .3) / .4); for (let i = 0; i < k; i++) bolt1(g, (i - (k - 1) / 2) * .4, .92, z + .2, .72, .18, c(i + back)) });
  side(2, 0, 3.7, 0); side(2, PI, 3.7, 1); side(2.42, PI / 2, 2.7, 2); side(2.42, -PI / 2, 2.7, 3);
  for (const m of [-1, 0, 1]) g.box(m * 1.15, .2, 0, .8, 1.5 + (m ? 0 : .3), 1.3, c(m + 4));
} });

ART.add('canal-wharf', { age: 4, w: 7, d: 5, budget: 1200, draw(g, o) {
  const p = K.late(o), c = dye(o), q = .5, wy = .28;
  // stone quay with the canal let into it
  const Q = (x0, x1, z0, z1, y = q, h = o.stone) => g.box((x0 + x1) / 2, o.base, (z0 + z1) / 2, x1 - x0, y - o.base, z1 - z0, h);
  Q(-3.5, 3.5, -2.5, .45); Q(-3.5, 3.5, 2.15, 2.5); Q(-3.42, 3.42, .45, 2.15, wy, C.water);
  for (const m of [-1, 1]) Q(m * 3.38 - .12, m * 3.38 + .12, .45, 2.15, q, C.stoneDark); g.box(0, q, .36, 7, .07, .2, p.brickTrim); g.box(0, q, 2.24, 7, .07, .2, p.brickTrim);
  // twin-gabled warehouse
  const W = 5.5, D = 2.5, X = -.6, Z = -1.15, H = 4.6;
  K.at(g, X, q, Z, 0, () => { K.brick(g, W, 0, D, H, p, { bays: 6, bands: [0, .34, .67, 1] }); const F = D / 2;
    for (const m of [-1, 1]) { const x = m * W / 4; K.roof(g, { x, y: H, w: W / 2, d: D, h: 1.9, ridge: 'z', style: 'slate', color: p.slate, wall: p.brick, over: m ? .1 : 0, gable: .16, courses: 3 }); for (const f of [0, 2]) { disc(g, f, x, H + .75, F + .03, .38, p.brickTrim, 8); disc(g, f, x, H + .75, F + .05, .27, null, 8) }
      for (let s = 0; s < 3; s++) { const y = .25 + s * 1.52; hatch(g, x, y, F + .03, .74, 1.08, c(m + 1), p.brickTrim); for (const k of [-.92, .92]) g.win(0, x + k, y + .22, F, .42, .75, p.brickTrim); for (const k of [-.7, .7]) g.win(2, x + k, y + .22, F, .5, .75, p.brickTrim) } }
    for (const f of [1, 3]) for (const s of [0, 1, 2]) K.wins(g, f, W / 2, .47 + s * 1.52, D, 2, .45, .75, p.brickTrim) });
  hoist(g, o, X - W / 4, q + 3.75, Z + D / 2, 2.6, p, c(0), .9);
  // quayside crane
  K.at(g, 2.95, q, -.35, -.5, () => { g.cyl(0, 0, 0, .34, .3, .35, 7, C.stoneDark); g.box(0, .35, 0, .22, 2.1, .22, p.iron); K.beam(g, [0, .7, 0], [0, 3.1, 1.75], .15, p.iron, 1); K.beam(g, [0, 2.4, 0], [0, 3.1, 1.75], .07, C.steelDark); K.spokes(g, .2, 1, 0, .34, C.brass, { alongZ: 0, n: 7, spokes: 2, t: .07 }); K.beam(g, [0, 3.1, 1.72], [0, 1.95, 1.72], .05, C.soot); bale(g, 0, 1.45, 1.72, .4, .85) });
  // painted narrowboat, loaded
  K.at(g, .15, wy, 1.32, 0, () => { const hull = c(3), P = (y, e) => [[-2.3, .42 + e], [1.9, .42 + e], [2.75 + e, 0], [1.9, -.42 - e], [-2.3, -.42 - e], [-2.6, 0]]; g.prism(P(0, 0), -.05, .34, hull, 0); g.prism(P(0, .05), .34, .46, C.cloth); g.box(-1.5, .46, 0, 1.35, .72, .7, p.iron); g.box(-1.5, 1.18, 0, 1.5, .09, .84, K.snow ? '#eef3f6' : c(1)); for (const f of [0, 2]) for (const m of [-.32, .32]) g.win(f, f ? 1.5 + m : -1.5 + m, .72, .35, .3, .28, C.gold); g.cyl(-1.15, 1.25, 0, .09, .09, .45, 5, C.soot); K.smoke(g, -1.15, 1.9, 0); for (const x of [-.25, .65]) bale(g, x, .46, 0, 0, .95); bale(g, .2, .93, 0, .06, .95); bolt(g, 1.45, .6, 0, .6, .15, c(0), 1); K.beam(g, [-2.2, .75, 0], [-2.65, .95, .1], .07, c(1), 1) });
  bale(g, 1.2 + 1.35, q, -1.4, 1.5); bale(g, 2.55, q, -2.05, 1.6); bale(g, 2.55, q + .5, -1.75, 1.57);
  for (const x of [-3.2, 3.1]) g.cyl(x, q + .05, 2.3, .1, .13, .3, 6, p.iron);
} });

ART.add('workers-hall', { age: 4, w: 6, d: 6, budget: 1300, draw(g, o) {
  const p = K.late(o), c = dye(o), W = 5.6, D = 3.9, Z = -.85, y0 = .45, H = 3.9, F = D / 2, T = 2.1, tz = 1.35, th = 7.7;
  K.at(g, 0, 0, Z, 0, () => {
    K.footing(g, o, W, D, y0, o.stone); K.brick(g, W, y0, D, H, p, { bays: 5, bands: [0, .3, 1] }); K.ledge(g, W, y0 + H, D, p.brickTrim, .12, .16);
    K.roof(g, { y: y0 + H + .16, w: W, d: D, h: 1.9, ridge: 'x', style: 'slate', color: p.slate, wall: p.brick, over: .12, gable: .08, courses: 4 });
    for (const m of [-1, 1]) K.arch(g, 0, m * 1.95, 2, F, 1.05, 2.1, { ring: p.brickTrim, bar: p.iron }); K.wins(g, 2, F, 2, W, 4, .75, 1.9, p.brickTrim, { arch: 1, bar: p.iron });
    for (const f of [1, 3]) { K.wins(g, f, W / 2, 2, D, 2, .75, 1.9, p.brickTrim, { arch: 1 }); disc(g, f, 0, y0 + H + .85, W / 2 + .03, .46, p.brickTrim); disc(g, f, 0, y0 + H + .85, W / 2 + .05, .33, null) }
  });
  // clock tower over the door
  K.at(g, 0, 0, tz, 0, () => { K.footing(g, o, T, T, y0, o.stone); K.brick(g, T, y0, T, th, p, { bays: 1, bands: [0, .5, .67, 1] }); const y = y0 + th, a = T / 2;
    K.arch(g, 0, 0, y0, a + .03, 1.05, 1.9, { color: c(0), ring: p.brickTrim, bar: C.brass }); K.arch(g, 0, 0, 2.85, a, .8, 1.2, { ring: p.brickTrim, bar: p.iron });
    for (const f of [0, 1, 2, 3]) { const Y = 7.05; disc(g, f, 0, Y, a + .06, .98, p.iron, 12); disc(g, f, 0, Y, a + .09, .84, '#fff6dd', 12); for (let i = 0; i < 4; i++) { const t = i * PI / 2; K.strip(g, f, a + .11, Math.cos(t) * .62, Y + Math.sin(t) * .62, Math.cos(t) * .78, Y + Math.sin(t) * .78, .1, C.ink) } K.strip(g, f, a + .12, 0, Y, .3, Y + .36, .12, C.ink); K.strip(g, f, a + .13, 0, Y - .1, -.12, Y + .68, .09, C.ink) }
    K.ledge(g, T, y, T, p.brickTrim, .2, .2); for (const m of [-1, 1]) for (const n of [-1, 1]) g.cyl(m * 1.03, y + .2, n * 1.03, .16, 0, .8, 4, C.copper);
    g.box(0, y + .2, 0, 1.4, .8, 1.4, p.brick); for (const f of [0, 1, 2, 3]) K.arch(g, f, 0, y + .22, .7, .8, .72, { ring: p.brickTrim, seg: 4 }); K.hip(g, { y: y + 1, w: 1.4, d: 1.4, h: 2.3, style: 'slate', color: C.copper, over: .22, courses: 3, knob: 0 }); g.cyl(0, y + 3.2, 0, .06, .04, 1, 4, C.gold); both(g, [.04, y + 3.75, 0], [.95, y + 3.85, .1], [.95, y + 4.2, .1], [.04, y + 4.2, 0], c(0)) });
  for (const m of [-1, 1]) { K.bunting(g, [m * 1.1, 5.35, 2.3], [m * 2.72, 3.1, 2.15], [c(0), C.cloth, c(1)], 6, .25); K.bunting(g, [m * 1.1, 5.35, .5], [m * 2.75, 4.7, .95], [c(1), C.cloth, c(2)], 5, .1) }
  K.chimney(g, -1.9, -1.9, 4.6, 6.9, p.brick); K.chimney(g, 1.9, -1.9, 4.6, 6.9, p.brick);
  // steps, and the guild banners carried on parade days
  for (let i = 0; i < 3; i++) g.box(0, o.base, 2.4 + .16 * i + .05, 2.1 + i * .24, .45 - i * .14 - o.base, .36, i % 2 ? C.stoneDark : o.stone);
  for (const m of [-1, 1]) { const x = m * 2.05, z = 2.15, h = c(m + 2); for (const k of [-.62, .62]) g.box(x + k, o.base, z, .09, 3.05 - o.base, .09, C.timber); K.beam(g, [x - .72, 3.05, z], [x + .72, 3.05, z], .1, C.gold, 1); both(g, [x - .55, 1.35, z], [x + .55, 1.35, z], [x + .55, 3, z], [x - .55, 3, z], h); for (const k of [-.36, 0, .36]) { g.tri([x + k - .18, 1.35, z], [x + k, 1.08, z], [x + k + .18, 1.35, z], C.gold); g.tri([x + k + .18, 1.35, z], [x + k, 1.08, z], [x + k - .18, 1.35, z], C.gold) } for (const f of [0, 2]) { const u = f ? -x : x, q = f ? .03 - z : z + .03; disc(g, f, u, 2.2, q, .38, C.cloth, 8); K.strip(g, f, q + .02, u - .28, 2.2, u, 2.34, .1, c(m + 3)); K.strip(g, f, q + .02, u, 2.34, u + .28, 2.2, .1, c(m + 3)); K.strip(g, f, q + .02, u - .28, 2.2, u, 2.06, .1, c(m + 3)); K.strip(g, f, q + .02, u, 2.06, u + .28, 2.2, .1, c(m + 3)) } }
} });

ART.add('bale-cart', { age: 4, w: 1.4, d: 2.4, budget: 220, draw(g, o) {
  const c = dye(o), y = o.H(0, 0); K.at(g, 0, y, -.15, 0, () => { g.box(0, .48, 0, 1, .1, 1.85, c(0)); for (const m of [-1, 1]) for (const z of [-.55, .55]) K.log(g, m * .56, .34, z, .09, .34, 0, C.timber, c(1), 7);
    bale(g, 0, .58, -.45, PI / 2 * 0, 1.05); bale(g, 0, .58, .4, 0, 1.05); bale(g, 0, 1.1, -.05, .1, 1); bolt(g, 0, 1.73, -.12, 1.15, .15, c(2)); K.beam(g, [0, .5, .9], [0, .85, 1.5], .08, C.timber); K.beam(g, [-.3, .85, 1.5], [.3, .85, 1.5], .08, C.timber, 1) });
} });
}
