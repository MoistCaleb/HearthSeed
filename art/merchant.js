// The Merchants' trade: market square, coaching inn, cloth hall, and a single stall.
{
const K = ART.K, C = K.C, DYE = ['#c8452f', '#2f78a8', '#e2a832', '#4c8f57', '#8d4a86', '#d9743a', '#2f8f8a'];
// Stand something on the ground at x, z whatever the slope
const at = (g, o, x, z, a, f) => K.at(g, x, o.H(x, z), z, a, f);
// Paving or trodden earth that follows the ground
const pave = (g, o, x0, z0, x1, z1, nx, nz, cols) => { const P = (i, j) => { const x = lerp(x0, x1, i / nx), z = lerp(z0, z1, j / nz); return [x, o.H(x, z) + .05, z] }; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) g.quad(P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j), cols[(i * 3 + j * 2 + (i * j) % 3) % cols.length]) };
// Floor level that clears the ground at every corner
const floor = (o, x, z, w, d, min) => { let m = min; for (const i of [-1, 1]) for (const j of [-1, 1]) m = Math.max(m, o.H(x + i * w / 2, z + j * d / 2) + .1); return m };
const post = (g, x, z, h, wood, y = -.25) => g.cyl(x, y, z, .07, .06, h - y, 4, wood, 0);
// ---- goods, each about .4 wide, standing at y
const heap = (g, x, y, z, h) => { g.cyl(x, y, z, .17, .22, .1, 6, C.plank, 0); g.cyl(x, y + .1, z, .21, .07, .17, 6, h) };
const bolt = (g, x, y, z, len, h, alongZ = 1, r = .1) => K.log(g, x, y + r * .85, z, len, r, alongZ, h, C.cloth, 5);
const pot = (g, x, y, z, h, s = 1) => { g.cyl(x, y, z, .09 * s, .16 * s, .17 * s, 6, h, 0); g.cyl(x, y + .17 * s, z, .16 * s, .08 * s, .13 * s, 6, h) };
const cheese = (g, x, y, z) => { g.cyl(x, y, z, .19, .19, .13, 6, '#e8bd4c'); g.cyl(x + .03, y + .13, z, .15, .15, .11, 5, '#f0d58a') };
const GOODS = [
  (g, y, z) => ['#c23a2c', '#7fa03c', '#e59a2c'].forEach((h, i) => heap(g, (i - 1) * .47, y, z, h)),
  (g, y, z) => ['#2f78a8', '#e2a832', '#8d4a86'].forEach((h, i) => bolt(g, (i - 1) * .42, y, z, .6, h, 1, .13)),
  (g, y, z) => { pot(g, -.5, y, z, C.clay, 1.15); pot(g, -.1, y, z + .1, '#8f5236'); pot(g, .3, y, z, '#3f7f88', 1.25) },
  (g, y, z) => { cheese(g, -.45, y, z); cheese(g, .02, y, z + .05); heap(g, .5, y, z, '#c98a4a') },
  (g, y, z) => ['#6f9a45', '#e07a30', '#8c4a78'].forEach((h, i) => heap(g, (i - 1) * .47, y, z, h)),
];
// A market stall facing +z, 1.7 wide. tent: a pitched awning rather than one sloping to the front
const stall = (g, wood, color, goods, { w = 1.7, tent = 0, n = 6 } = {}) => {
  const a = w / 2 - .06, hb = tent ? 1.6 : 2.05, hf = 1.6, zf = .5, zb = -.5;
  for (const m of [-a, a]) { post(g, m, zf, hf, wood); post(g, m, zb, hb, wood) }
  g.box(0, .62, .08, w - .16, .09, .74, C.plank); g.quad([-a + .06, .05, .43], [a - .06, .05, .43], [a - .06, .66, .43], [-a + .06, .66, .43], color); g.quad([a - .06, .05, -.25], [-a + .06, .05, -.25], [-a + .06, .66, -.25], [a - .06, .66, -.25], C.log);
  for (const m of [-1, 1]) { const x = m * (a - .1); g.quad([x, .02, m * .42], [x, .02, m * -.26], [x, .66, m * -.26], [x, .66, m * .42], C.log) }
  const E = w / 2 + .1, F = .74, B = tent ? -.74 : -.62, R = 2.2, top = z => tent ? lerp(R, hf - .02, Math.abs(z) / .74) : lerp(hb + .06, hf - .04, (z - B) / (F - B)) + .04;
  for (let i = 0; i < n; i++) { const x0 = -E + 2 * E * i / n, x1 = x0 + 2 * E / n, h = i % 2 ? C.pale : color, Q = (p, q) => g.quad([x0, top(q), q], [x1, top(q), q], [x1, top(p), p], [x0, top(p), p], h);
    if (tent) { Q(0, F); Q(B, 0) } else Q(B, F);
    g.quad([x0, top(F) - .2, F + .01], [x1, top(F) - .2, F + .01], [x1, top(F), F], [x0, top(F), F], h); if (tent) g.quad([x1, top(B) - .2, B - .01], [x0, top(B) - .2, B - .01], [x0, top(B), B], [x1, top(B), B], h) }
  K.shade(g, .62, () => { for (const [p, q] of tent ? [[0, F], [B, 0]] : [[B, F]]) g.quad([-E, top(p) - .03, p], [E, top(p) - .03, p], [E, top(q) - .03, q], [-E, top(q) - .03, q], C.pale) });
  if (tent) for (const m of [-1, 1]) g.tri([m * a, hf - .03, m * .7], [m * a, hf - .03, m * -.7], [m * a, R - .06, 0], color);
  else K.beam(g, [-a, hb - .04, zb], [a, hb - .04, zb], .08, wood);
  goods(g, .71, .08);
};
// A string of flags between two points, seen from both sides
const flags = (g, a, b, n, cols) => { const P = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - Math.sin(t * Math.PI) * .22, lerp(a[2], b[2], t)]; for (let i = 0; i < n; i++) { const p = P(i / n), q = P((i + 1) / n), m = P((i + .5) / n), h = cols[i % cols.length]; m[1] -= .3; g.tri(p, m, q, h); g.tri(p, q, m, h) } };
// A plump tied sack; a pier without its hidden top
const wool = (g, x, z, s, h) => { g.cyl(x, -.08, z, .23 * s, .29 * s, .24 * s, 6, h, 0); g.cyl(x, .24 * s - .08, z, .29 * s, .08 * s, .2 * s, 6, h, 0); g.cyl(x, .43 * s - .08, z, .06 * s, .13 * s, .12 * s, 5, h) };
const pierBox = (g, x, y, z, w, H, d, h) => g.prism([[x - w / 2, z + d / 2], [x + w / 2, z + d / 2], [x + w / 2, z - d / 2], [x - w / 2, z - d / 2]], y, y + H, h, 0);
// The underside of an overhanging storey: keeps sunlight from leaking through it into the shadow
const under = (g, w, y, z, d) => g.quad([-w / 2, y, z - d / 2], [w / 2, y, z - d / 2], [w / 2, y, z + d / 2], [-w / 2, y, z + d / 2], C.timber);
// Round pavilion with a pointed striped roof and a pennant
const pavilion = (g, color, flag, r = .95, n = 8) => {
  const w = 1.25, p = g.ring(0, 0, r, n, Math.PI / 8), q = g.ring(0, 0, r * .86, n, Math.PI / 8);
  for (let i = 0; i < n; i++) { const A = p[i], B = p[(i + 1) % n], a = q[i], b = q[(i + 1) % n], h = i % 2 ? C.pale : color, front = (a[1] + b[1]) / 2 > r * .7;
    if (!front) g.quad([a[0], -.2, a[1]], [b[0], -.2, b[1]], [b[0], w + .1, b[1]], [a[0], w + .1, a[1]], h); // cloth walls, open to the front
    if (!front) K.shade(g, .6, () => g.quad([b[0] * .98, 0, b[1] * .98], [a[0] * .98, 0, a[1] * .98], [a[0] * .98, w, a[1] * .98], [b[0] * .98, w, b[1] * .98], C.pale));
    g.quad([A[0], w, A[1]], [B[0], w, B[1]], [B[0], w + .2, B[1]], [A[0], w + .2, A[1]], h); g.tri([A[0], w + .2, A[1]], [B[0], w + .2, B[1]], [0, w + 1.35, 0], h) }
  g.cyl(0, w + 1.25, 0, .04, .03, .6, 4, C.timber, 0); g.tri([.03, w + 1.83, 0], [.03, w + 1.5, 0], [.55, w + 1.66, .05], flag); g.tri([.03, w + 1.5, 0], [.03, w + 1.83, 0], [.55, w + 1.66, .05], flag);
};

ART.add('merchant-1', { age: 1, w: 7, d: 6, budget: 1300, draw(g, o) {
  const { r, wood } = o, k = Math.floor(r() * 7), dye = i => DYE[(k + i) % 7], s = Math.floor(r() * 5), G = i => GOODS[(s + i) % 5], j = () => (r() - .5) * .16, flip = r() < .5 ? -1 : 1;
  pave(g, o, -3.4, -2.9, 3.4, 2.95, 4, 3, ['#b9a98c', '#ab9a7e', '#c3b498']);
  // The market cross on its steps
  const cx = .15 * flip, cz = .1, y = o.H(cx, cz); K.at(g, cx, y, cz, 0, () => {
    [[1.05, .22], [.75, .44], [.45, .66]].forEach(([R, t], i) => K.shade(g, 1 + i * .06, () => g.cyl(0, i ? t - .22 : -.4, 0, R, R, i ? .22 : .62, 8, o.stone)));
    K.shade(g, 1.18, () => { g.cyl(0, .66, 0, .18, .12, 2.1, 6, o.stone, 0); g.box(0, 2.7, 0, .34, .14, .34, o.stone); g.box(0, 2.84, 0, .16, .75, .16, o.stone); g.box(0, 3.14, 0, .62, .17, .15, o.stone) });
  });
  const Y = (x, z, h) => [x, o.H(x, z) + h, z], c = Y(cx, cz, 2.85); [Y(-1.55, -1.7, 1.75), Y(1.75, -1.6, 1.6), Y(-2.1, 1.1, 1.7), Y(2.2, 1.25, 1.75)].forEach((e, i) => flags(g, c, e, 5, [dye(i), C.cloth, dye(i + 2)]));
  // Stalls round the square
  at(g, o, -2.35, -2.2, .12 + j(), () => stall(g, wood, dye(0), G(0)));
  at(g, o, -.25 * flip, -2.3, 0, () => stall(g, wood, dye(1), G(1), { tent: 1 }));
  at(g, o, 2.4, -1.95, -.35, () => { pavilion(g, dye(2), dye(4)); g.box(0, 0, .55, .9, .55, .4, C.plank); [-.25, .2].forEach((x, i) => pot(g, x, .55, .55, i ? '#3f7f88' : C.clay)) });
  at(g, o, -2.75, .35, Math.PI / 2 + j(), () => stall(g, wood, dye(3), G(2), { tent: 1 }));
  at(g, o, 2.75, .45, -Math.PI / 2 + j(), () => stall(g, wood, dye(5), G(3)));
  // In front: a loaded handcart, crates and sacks, a gap left to walk in
  at(g, o, -1.95, 2.25, 1.25 + j(), () => { K.cart(g, 0, 0, 0); [['#7fa03c', -.4], ['#e07a30', .05], ['#c23a2c', .48]].forEach(([h, z]) => g.cyl(0, .5, z, .32, .1, .42, 6, h)) });
  at(g, o, 2.2, 2.2, 0, () => { K.crate(g, 0, 0, .55, -.05, .2); K.crate(g, .62, .12, .5, -.05, -.3); K.crate(g, .25, .05, .42, .43, .5); g.cyl(.25, .8, .05, .17, .05, .15, 5, '#c23a2c'); K.sack(g, -.5, .2, -.03, 1.2); K.barrel(g, 1.05, -.2, .7, -.08) });
} });

// A stalled horse looking out over +z
const horse = (g, h, mane) => { for (const [x, z] of [[-.16, .3], [.16, .3], [-.16, -.5], [.16, -.5]]) g.box(x, -.1, z, .12, .75, .13, h); g.box(0, .6, -.1, .46, .5, 1.15, h); K.beam(g, [0, .9, .36], [0, 1.42, .68], .27, h, 1); K.beam(g, [0, 1.42, .62], [0, 1.22, 1.02], .21, h, 1); K.beam(g, [0, 1.06, .24], [0, 1.6, .56], .1, mane, 1) };
const bench = (g, len, y, d) => { g.box(0, y, 0, len, .08, d, C.plank); for (const m of [-1, 1]) g.box(m * (len / 2 - .15), -.2, 0, .1, y + .2, d * .8, C.timber) };

ART.add('merchant-2', { age: 2, w: 7, d: 6, budget: 1300, draw(g, o) {
  const { r, wood, wall, accent } = o, coat = pick(r, ['#8a5a38', '#5d4030', '#b9a78e']), X = -1.05, Z = -.85, w = 4, d = 3, H1 = 1.6, H2 = 1.5, h = 2.1 + r() * .2, bx = pick(r, [-.75, .75]), F = floor(o, X, Z, w, d, .25), y2 = F + H1 + .14, top = y2 + H2;
  pave(g, o, -3.4, .4, 3.4, 2.95, 4, 2, ['#a58f70', '#998365', '#b09a7a']);
  // Ground floor, then a wider storey jettied out over the street, then a gabled bay further still
  K.at(g, X, 0, Z, 0, () => {
    K.footing(g, o, w, d, F); K.framed(g, w, F, d, H1, wall, wood, { studs: 1.35, brace: 0 });
    const W = w + .3, D = d + .5, zc = .15, f = D / 2; g.box(0, F + H1, zc, W + .06, .14, D + .06, wood); under(g, W + .06, F + H1, zc, D + .06);
    K.at(g, 0, 0, zc, 0, () => { K.framed(g, W, y2, D, H2, wall, wood, { studs: 1.1 });
      K.roof(g, { y: top, w: W, d: D, h, ridge: 'x', ...o.hi, wall, wood, over: .16, gable: .16 });
      for (const [f2, s, off] of [[0, -bx * 1.6, f], [1, .6, W / 2], [3, -.55, W / 2], [2, -1.1, f], [2, 1.1, f]]) g.win(f2, s, y2 + .3, off + .04, .5, .6, accent);
    });
    // The bay, with the best room behind it
    const bw = 1.9, bd = 1.6, bz = zc + f + .44 - bd / 2; K.at(g, bx, 0, bz, 0, () => { under(g, bw, y2 - .06, 0, bd); K.framed(g, bw, y2 - .06, bd, H2 + .06, wall, wood, { studs: 0, mid: 0, brace: 1, faces: [0, 1, 3] }); K.roof(g, { y: top, w: bw, d: bd, h: 1.55, z: -.1, ridge: 'z', ...o.hi, wall, wood, over: .2, gable: .26, courses: 3 }); for (const s of [-.36, .36]) g.win(0, s, y2 + .5, bd / 2 + .04, .5, .65, accent) });
    for (const s of [-.85, .85]) K.beam(g, [bx + s, F + .95, d / 2], [bx + s, y2 - .05, bz + bd / 2 - .06], .13, wood);
    K.at(g, bx, F, 0, 0, () => { K.at(g, 0, 0, 0, 0, () => g.door(0, 0, d / 2 + .05, accent)); g.box(0, -.5, d / 2 + .28, 1, .4, .5, o.stone) });
    g.win(0, bx - Math.sign(bx) * 1.35, F + .5, d / 2 + .04, .75, .6, accent); g.win(0, bx - Math.sign(bx) * 2.25, F + .5, d / 2 + .04, .5, .6, accent); g.win(2, 0, F + .55, d / 2 + .04, .5, .5, accent);
    K.chimney(g, -W / 2 + .02, -.35, o.base, top + h + .55, o.stone, .56);
  });
  // The ale-stake: a green bush hung over the door says there's ale for sale
  K.at(g, X + bx, y2 + .1, 1.5, 0, () => { K.beam(g, [.62, .1, -.3], [.62, .3, .75], .08, wood, 1); g.cyl(.62, -.42, .66, .12, .28, .3, 6, C.leafDark, 0); g.cyl(.62, -.12, .66, .28, .08, .3, 6, C.leaf) });
  // Stable lean-to with a guest's horse looking out
  const sx = X + w / 2, sw = 3.3 - sx, z0 = Z - d / 2 + .1, z1 = .1, zc = (z0 + z1) / 2, L = z1 - z0, ye = 1.55, yt = 2.35;
  g.box(sx + sw / 2, o.base, z0 + .06, sw, ye - o.base, .12, C.plank); g.box(3.24, o.base, zc, .12, ye - o.base, L, C.plank); g.tri([3.3, ye, z0], [sx, ye, z0], [sx, yt, z0], C.plank);
  for (const x of [sx + .15, 3.22]) g.box(x, o.base, z1, .14, ye + (x < 3 ? .65 : 0) - o.base, .14, wood); K.beam(g, [sx, .62 + o.H(2, 0), z1 + .02], [3.25, .62 + o.H(2, 0), z1 + .02], .1, wood);
  const u = [sw + .3, ye - yt - .1], ul = Math.hypot(...u), n = [-u[1] / ul, u[0] / ul]; for (let i = 0; i < 3; i++) K.shade(g, i % 2 ? .92 : 1.04, () => { const t = (i + .5) / 3, v = .1 + (i * .04); K.block(g, [sx + u[0] * t + n[0] * v, yt + .05 + u[1] * t + n[1] * v, zc + .1], [u[0] / 6 + .03, u[1] / 6 - .01, 0], [n[0] * .07, n[1] * .07, 0], [0, 0, L / 2 + .3], o.lo.color) });
  at(g, o, 2.1, -.75, 0, () => horse(g, coat, C.soot)); at(g, o, 2.85, -.35, 0, () => g.cyl(0, 0, 0, .3, .08, .55, 6, C.straw));
  // Yard: a traveller's cart, table and benches, ale casks
  at(g, o, 2.45, 1.55, -.35, () => { K.cart(g, 0, 0, 0); g.box(0, .52, -.3, .6, .4, .55, C.log); K.sack(g, 0, .3, .5, 1.2); bolt(g, .02, .92, -.3, .55, accent, 0, .12) });
  at(g, o, -2.15, 2.05, 0, () => { bench(g, 1.5, .62, .55); for (const m of [-1, 1]) K.at(g, 0, 0, m * .55, 0, () => bench(g, 1.4, .32, .24)); for (const x of [-.4, .3]) g.cyl(x, .7, x * .3, .08, .07, .17, 5, C.gold) });
  at(g, o, X - Math.sign(bx) * 1.0 + (bx < 0 ? .75 : 0), .98, 0, () => { K.barrel(g, 0, 0, .72, -.05); K.barrel(g, .58, .05, .72, -.05) });
  // The sign on its post by the road: a foaming tankard
  at(g, o, -3.25, 2.7, 0, () => { g.box(0, -.3, 0, .15, 3.1, .15, wood); K.beam(g, [-.1, 2.6, 0], [1.05, 2.6, 0], .1, wood, 1); K.beam(g, [.05, 2.15, 0], [.42, 2.57, 0], .08, wood); g.box(.6, 1.62, 0, .8, .85, .08, '#6e2f2a');
    for (const f of [0, 2]) { const m = f ? -1 : 1; K.strip(g, f, .06, m * .56, 1.72, m * .56, 2.12, .34, C.gold); K.strip(g, f, .065, m * .56 - .21, 2.18, m * .56 + .21, 2.18, .16, C.pale); K.strip(g, f, .06, m * .56 + .24, 1.8, m * .56 + .24, 2.04, .08, C.gold) } });
} });

ART.add('merchant-3', { age: 2, w: 7, d: 6, budget: 1300, draw(g, o) {
  const { r, wood, wall, accent } = o, k = Math.floor(r() * 7), dye = i => DYE[(k + i) % 7], Z = -.6, w = 5.8, d = 3.7, A = 2.05, H = 1.65, h = 2.4 + r() * .3, F = floor(o, 0, Z, w, d, .3), y1 = F + A, y2 = y1 + .16, top = y2 + H, pale = '#d9cfbd';
  pave(g, o, -3.4, 1.2, 3.4, 2.95, 4, 1, [C.stone, '#a89e90', '#c0b6a7']);
  K.at(g, 0, 0, Z, 0, () => {
    K.footing(g, o, w + .1, d + .1, F); g.box(0, o.base, d / 2 + .3, w * .7, F - .14 - o.base, .5, o.stone);
    // Open arcade: piers with arches between
    const P = .36, px = [-1, -1 / 3, 1 / 3, 1].map(u => u * (w - P) / 2);
    const pier = (x, z) => pierBox(g, x, F, z, P, A, P, o.stone);
    for (const x of px) for (const m of [-1, 1]) pier(x, m * (d - P) / 2); for (const m of [-1, 1]) pier(m * (w - P) / 2, 0);
    const arch = (x0, x1, off, soffit) => { const c = (x0 + x1) / 2, a = (x1 - x0) / 2, N = soffit ? 6 : 4, sp = F + A - .22 - Math.min(a, .85), rise = Math.min(a, .85), p = i => { const t = Math.PI * (1 - i / N); return [c + Math.cos(t) * a, sp + Math.sin(t) * rise] };
      for (let i = 0; i < N; i++) { const [xa, ya] = p(i), [xb, yb] = p(i + 1); g.quad([xa, ya, off], [xb, yb, off], [xb, y1, off], [xa, y1, off], pale); if (soffit) K.shade(g, .8, () => g.quad([xa, ya, off - .28], [xb, yb, off - .28], [xb, yb, off], [xa, ya, off], pale)) } };
    for (let f = 0; f < 4; f++) K.at(g, 0, 0, 0, f * Math.PI / 2, () => { const S = f % 2 ? [-(d - P) / 2, 0, (d - P) / 2] : px, off = (f % 2 ? w : d) / 2 - .04; for (let i = 0; i < S.length - 1; i++) arch(S[i] + P / 2, S[i + 1] - P / 2, off, f !== 2) });
    // Trading floor beneath: tables of cloth
    px.slice(0, 3).forEach((x, i) => K.at(g, x + (w - P) / 6, F, .75, 0, () => { g.box(0, 0, 0, 1.15, .6, .6, [C.plank, C.log][i % 2]); for (let q = 0; q < 3; q++) bolt(g, (q - 1) * .36, .6, 0, .7, dye(i * 2 + q), 1, .14) }));
    // The hall above
    g.box(0, y1, 0, w + .2, .16, d + .2, wood); under(g, w + .2, y1, 0, d + .2); K.framed(g, w + .06, y2, d + .06, H, wall, wood, { studs: 1.2, brace: 0 });
    const z = d / 2 + .03; K.roof(g, { y: top, w: w + .06, d: d + .06, h, ridge: 'x', ...o.hi, wall, wood, over: .16, gable: .2 });
    for (const x of [-2.35, -1.4, 1.4, 2.35]) g.win(0, x, y2 + .36, z + .04, .5, .7, accent); for (const x of [-1.9, 0, 1.9]) g.win(2, x, y2 + .36, z + .04, .5, .7, accent); g.win(1, 0, y2 + .5, w / 2 + .07, .6, .65, accent); g.win(3, 0, y2 + .5, w / 2 + .07, .6, .65, accent);
    // Clock gable over the middle arch
    const bw = 1.85, bd = 1.5, bz = z + .44 - bd / 2; under(g, bw, y2 - .04, bz, bd); for (const s of [-.75, .75]) K.beam(g, [s, y1 - .42, d / 2 - .06], [s, y2 - .06, bz + bd / 2 - .08], .13, wood); K.at(g, 0, 0, bz, 0, () => { K.framed(g, bw, y2 - .04, bd, H + .5, wall, wood, { studs: 0, mid: 0, brace: 0, faces: [0, 1, 3] }); K.roof(g, { y: top + .46, w: bw, d: bd, h: 1.35, z: -.1, ridge: 'z', ...o.hi, wall, over: .2, gable: .26, courses: 3 });
      const e = bd / 2, cy = top + .38, D = (R, n, off, c) => { for (let i = 0; i < n; i++) { const a = i / n * 6.2832, b = (i + 1) / n * 6.2832; g.tri([0, cy, off], [Math.cos(a) * R, cy + Math.sin(a) * R, off], [Math.cos(b) * R, cy + Math.sin(b) * R, off], c) } };
      D(.52, 10, e + .05, C.gold); D(.42, 10, e + .08, C.pale); K.strip(g, 0, e + .11, 0, cy, 0, cy + .33, .07, C.soot); K.strip(g, 0, e + .11, 0, cy, .22, cy - .1, .07, C.soot);
      for (const s of [-.4, .4]) g.win(0, s, y2 + .42, e + .04, .45, .65, accent) });
    // Lengths of dyed cloth hung out over the arches
    [-2.85, -1.88, -.0, 1.88, 2.85].forEach((x, i) => { if (i === 2) return; const y = y2 + .3, s = i % 4 ? .25 : .19, zz = z + .13, c = dye(i), L = i % 4 ? 1.15 : 1.45; x *= i % 4 ? 1 : .955; g.quad([x - s, y - L, zz + .08], [x + s, y - L, zz + .08], [x + s, y + .1, zz - .04], [x - s, y + .1, zz - .04], c); g.quad([x - s, y - L + .12, zz + .1], [x + s, y - L + .12, zz + .1], [x + s, y - L + .3, zz + .09], [x - s, y - L + .3, zz + .09], C.pale) });
    // Bell turret on the ridge
    const ty = top + h; g.box(0, ty - .5, 0, 1, .8, 1, wall); g.box(0, ty + .3, 0, 1.12, .1, 1.12, wood); for (const a of [-.42, .42]) for (const b of [-.42, .42]) g.box(a, ty + .4, b, .13, .75, .13, wood); g.cyl(0, ty + .55, 0, .26, .13, .42, 6, C.gold);
    if (r() < .5) K.hip(g, { y: ty + 1.15, w: .95, d: .95, h: 1.35, ...o.hi, over: .2, courses: 2, knob: 0 }); else K.cone(g, { y: ty + 1.02, r: .8, h: 1.5, n: 8, ...o.hi, courses: 2 }); g.cyl(0, ty + 2.4, 0, .04, .03, .55, 4, C.iron, 0); g.box(0, ty + 2.62, 0, .16, .16, .16, C.gold, .78);
  });
  // Out front: a cart of new cloth, and wool sacks waiting
  at(g, o, 2.2, 2.3, 1.35, () => { K.cart(g, 0, 0, 0); for (let i = 0; i < 3; i++) bolt(g, (i - 1) * .25, .52, 0, 1.2, dye(i + 1), 1, .13); bolt(g, 0, .72, 0, 1.2, dye(5), 1, .13) });
  at(g, o, -2.35, 2.35, 0, () => { wool(g, -.35, 0, 1.45, C.cloth); wool(g, .42, .12, 1.25, C.sack) });
} });

ART.add('merchant-extra', { age: 1, w: 2.4, d: 2.4, budget: 250, draw(g, o) {
  const { r } = o, c = pick(r, DYE), i = Math.floor(r() * 5), tent = r() < .5, m = r() < .5 ? -1 : 1;
  K.at(g, 0, o.H(0, -.15), -.15, 0, () => stall(g, o.wood, c, GOODS[i], { w: 2, tent }));
  at(g, o, m * .75, .85, 0, () => { g.box(0, -.08, 0, .46, .42, .46, C.plank, .25); g.cyl(0, .34, 0, .2, .06, .16, 5, '#c23a2c') }); at(g, o, m * -.75, .8, 0, () => wool(g, 0, 0, 1, C.sack));
} });
}
