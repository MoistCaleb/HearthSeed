// Age 4 homes: patterned brick, slate, chimney pots and bright front doors. Each household picks its own brick, paint, pattern and roofline, so a street stays mixed.
{
const K = ART.K, C = K.C, PI = Math.PI, lot = r => [2.4 + r() * 1.2, 2.8 + r() * 1.3], wide = r => [5.2 + r() * 1.4, 3 + r() * 1.2];
const DOORS = ['#2b7a94', '#c2412d', '#3c8052', '#dfa22f', '#6a4f96', '#e2764a', '#f0e2c0'], BLOOM = ['#e0523f', '#f0b840', '#e88aa8', '#f4ead2', '#8f6cc0'], WASH = ['#f7f0e0', '#d9614a', '#7fb0c4', '#f0c65a', '#f7f0e0'];
// A household's bricks, trim, slates and paint. Always 7 rolls
const skin = o => {
  const { r } = o, p = K.late(o), a = r(), b = r(), c = r(), pale = ['#d6ae74', '#dcc08e'], red = p.brick; let brick = red, brickTrim = p.brickTrim, dark = p.brickDark;
  if (a > .84) { brick = pick(() => c, ['#efe2c8', '#e6cfa8', '#cfdcd6', '#ecc9b0']); brickTrim = K.shift(red, .95); dark = '#d2bd98' } // painted front
  else if (a > .6 && o.S.clime !== 'gold') { brick = pale[c < .5 ? 0 : 1]; brickTrim = K.shift(red, .95); dark = K.shift(brick, .8) } // buff brick with red bands
  else if (a > .4) { brick = K.shift(red, .84); dark = K.shift(red, .6) }
  const roof = b < .6 ? p.slate : b < .8 ? p.tile : pick(() => c, ['#6a6482', '#55706c', '#75615c']);
  return { ...p, brick, brickTrim, brickDark: dark, trim: p.trim, roof, roof2: r() < .5 ? K.shift(roof, 1.28) : roof, door: pick(r, DOORS), door2: pick(r, DOORS), bloom: pick(r, BLOOM), red };
};
// Slate gable roof, lighter than K.roof: only the faces you can see. The middle course can be another colour
const slates = (g, { x = 0, z = 0, y, w, d, h, ridge = 'z', p, n = 3, over = .2, gable = .14, wall, cap = 1 }) => {
  const X = ridge === 'x', s = (X ? d : w) / 2, L = (X ? w : d) / 2, t = .09, k = Math.hypot(s, h), len = k * (s + over) / s, c = len / n;
  K.at(g, x, y, z, X ? PI / 2 : 0, () => {
    if (wall) { g.tri([-s, 0, L], [s, 0, L], [0, h, L], wall); g.tri([s, 0, -L], [-s, 0, -L], [0, h, -L], wall) }
    for (const m of [1, -1]) for (let i = 0; i < n; i++) { const u = (i + .5) * c, v = t / 2 + .04 * (n - 1 - i), dx = m * s / k, dy = -h / k, nx = m * h / k, ny = s / k; K.block(g, [dx * u + nx * v, h + dy * u + ny * v, 0], [0, 0, L + gable], [dx * (c / 2 + .03), dy * (c / 2 + .03), 0], [nx * t / 2, ny * t / 2, 0], K.snow && i < n / 2 ? '#eef3f6' : n > 2 && i === 1 ? p.roof2 : p.roof, i === n - 1 ? 'V' : 'VN') }
    if (cap) K.block(g, [0, h + .1 + .04 * (n - 1), 0], [0, 0, L + gable + .03], [.07, .07, 0], [-.07, .07, 0], K.snow ? '#eef3f6' : p.red, 'VN');
  });
};
// Sash window: frame, glass, meeting rail, stone lintel and sill. 10 triangles
const sash = (g, f, s, y, off, w, h, p, bar = p.trim) => { g.win(f, s, y, off, w, h, bar); K.strip(g, f, off + .07, s - w / 2, y + h * .52, s + w / 2, y + h * .52, .06, bar); K.strip(g, f, off + .06, s - w / 2 - .14, y + h + .13, s + w / 2 + .14, y + h + .13, .14, p.brickTrim); K.strip(g, f, off + .06, s - w / 2 - .12, y - .12, s + w / 2 + .12, y - .12, .1, p.trim) };
// Round-headed front door with a fanlight and brass knob
const door = (g, x, y, off, h, col, p, w = .6) => { K.arch(g, 0, x, y, off, w, h, { color: col, ring: p.trim, seg: 4 }); K.face(g, [[x - w * .36, y + h * .72, off + .075], [x + w * .36, y + h * .72, off + .075], [x + w * .2, y + h * .92, off + .075], [x - w * .2, y + h * .92, off + .075]], null, [0, 0, 1]); K.strip(g, 0, off + .075, x + w * .22, y + h * .4, x + w * .36, y + h * .4, .09, C.brass) };
const step = (g, o, x, z, w, y, p, d = .36) => { g.box(x, o.base, z, w, y - o.base, d, p.trim) };
// Stack with a pale band and a row of clay pots, longer along x (or z)
const stack = (g, x, z, y0, y1, p, n = 3, alongZ = 0) => { const L = .2 + n * .2, W = alongZ ? .4 : L, D = alongZ ? L : .4; g.box(x, y0, z, W, y1 - y0, D, p.red); g.box(x, y1 - .42, z, W + .08, .1, D + .08, p.brickTrim === p.red ? p.trim : C.pale); g.box(x, y1, z, W + .14, .12, D + .14, K.snow ? '#eef3f6' : p.brickDark); for (let i = 0; i < n; i++) { const s = (i - (n - 1) / 2) * .22, u = alongZ ? 0 : s, v = alongZ ? s : 0; g.cyl(x + u, y1 + .12, z + v, .095, .075, .26 + .1 * (i % 2), 5, i % 2 ? '#d09060' : C.clay) } K.smoke(g, x, y1 + .6, z) };
// Bay window with slanted sides, standing out dz from a wall at z. floors: [sill, height] of each row of glass
const bay = (g, x, z, y0, y1, w, dz, col, p, floors, { hat = .4, spire } = {}) => {
  const a = w / 2, c = dz * .7, q = a - c, Q = [[-a, 0], [-q, dz], [q, dz], [a, 0]], len = Math.hypot(c, dz), A = Math.atan2(dz, c), k = q * 2;
  K.at(g, x, 0, z, 0, () => {
    for (let i = 0; i < 3; i++) g.quad([Q[i][0], y0, Q[i][1]], [Q[i + 1][0], y0, Q[i + 1][1]], [Q[i + 1][0], y1, Q[i + 1][1]], [Q[i][0], y1, Q[i][1]], col);
    for (const [y, h] of floors) { g.win(0, 0, y, dz, k - .2, h, p.trim); K.strip(g, 0, dz + .07, 0, y, 0, y + h, .06, p.trim); for (const m of [-1, 1]) K.at(g, m * (a + q) / 2, 0, dz / 2, m * A, () => g.win(0, 0, y, 0, len - .2, h, p.trim)) }
    const E = e => [[-a - e, -.02], [-q - e * .5, dz + e], [q + e * .5, dz + e], [a + e, -.02]], B = E(.09), ring = (y, h, col) => { for (let i = 0; i < 3; i++) g.quad([B[i][0], y, B[i][1]], [B[i + 1][0], y, B[i + 1][1]], [B[i + 1][0], y + h, B[i + 1][1]], [B[i][0], y + h, B[i][1]], col) };
    ring(y1, .13, p.trim); const y = y1 + .13, top = K.snow ? '#eef3f6' : p.roof, T = spire ? [[0, -dz * .1], [0, dz * .3], [0, dz * .3], [0, -dz * .1]] : [[-q, 0], [-q * .8, .02], [q * .8, .02], [q, 0]];
    for (let i = 0; i < 3; i++) g.quad([B[i][0], y, B[i][1]], [B[i + 1][0], y, B[i + 1][1]], [T[i + 1][0], y + hat, T[i + 1][1]], [T[i][0], y + hat, T[i][1]], top);
    if (spire) { g.tri([B[3][0], y, 0], [B[0][0], y, 0], [0, y + hat, -.02], top); g.ball(0, y + hat, dz * .2, .09, C.brass) }
  });
};
// Pale brick patterns on a wall between y and y + h
const pattern = (g, f, off, L, y, h, kind, col) => {
  const S = (...q) => K.strip(g, f, off, ...q, .1, col), a = L / 2;
  if (kind === 'zig') { const n = Math.max(3, Math.round(L / .55)); for (let i = 0; i < n; i++) { const u = -a + L * i / n, v = L / n; S(u, y, u + v / 2, y + h); S(u + v / 2, y + h, u + v, y) } }
  else if (kind === 'dots') { const n = Math.max(4, Math.round(L / .36)); for (let i = 0; i < n; i++) K.strip(g, f, off, -a + L * (i + .28) / n, y + h * (i % 2 ? .3 : .7), -a + L * (i + .72) / n, y + h * (i % 2 ? .3 : .7), h * .4, col) }
  else { S(-a, y + .05, a, y + .05); S(-a, y + h - .05, a, y + h - .05) }
};
const PATS = ['zig', 'dots', 'lines'];
// Washing pegged along a line between two points, seen from both sides
const washing = (g, a, b, n, k = 0) => { K.beam(g, a, b, .035, C.cloth); for (let i = 0; i < n; i++) { const P = (t, y) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - y, lerp(a[2], b[2], t)], u = (i + .2) / n, v = (i + .82) / n, h = [.55, .4, .62, .36][(i + k) % 4], c = WASH[(i * 2 + k) % 5], q = [P(u, h), P(v, h), P(v, 0), P(u, 0)]; g.quad(...q, c); g.quad(q[1], q[0], q[3], q[2], c) } };
const post = (g, o, x, z, h, w = C.timber, t = .09) => g.box(x, o.base, z, t, h - o.base, t, w);
const flowers = (g, x, y, z, w, p) => { K.block(g, [x, y, z], [w / 2, 0, 0], [0, .07, 0], [0, 0, .09], p.door, 'NV'); for (let i = 0; i < 2; i++) K.block(g, [x + (i - .5) * w * .48, y + .12, z], [w * .2, 0, 0], [0, .08, 0], [0, 0, .07], i ? p.bloom : C.leaf, 'NV') };
// Little gable standing on the front wall and running back into a roof
const gablet = (g, x, y, z, w, h, len, p, wall) => { slates(g, { x, y, z: z - len / 2, w, d: len, h, n: 1, over: .12, gable: .1, p }); K.face(g, [[x - w / 2, y, z + .01], [x + w / 2, y, z + .01], [x, y + h, z + .01]], wall, [0, 0, 1]) };
const barge = (g, x, y, z, w, h, col, e = .14) => { for (const m of [-1, 1]) K.beam(g, [x + m * (w / 2 + e), y - e * h / (w / 2) + .04, z], [x, y + h + .1, z], .11, col); K.beam(g, [x, y + h - .18, z], [x, y + h + .5, z], .08, col, 1) };
// Striped awning on the front wall, or on another face through K.at
const awning = (g, x, y, z, w, out, a, b) => { const n = Math.max(3, Math.round(w / .3) | 1); for (let i = 0; i < n; i++) { const u = x - w / 2 + w * i / n, v = u + w / n, c = i % 2 ? b : a; g.quad([u, y - out * .55, z + out], [v, y - out * .55, z + out], [v, y, z], [u, y, z], c); g.quad([u, y - out * .55 - .13, z + out], [v, y - out * .55 - .13, z + out], [v, y - out * .55, z + out], [u, y - out * .55, z + out], c) } g.quad([x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y - out * .55, z + out], [x - w / 2, y - out * .55, z + out], K.shift(a, .7)) };

// A two-storey terrace: bay window, slate roof along the street, scullery and washing behind
ART.add('ind-terrace', { age: 4, size: lot, budget: 550, draw(g, o) {
  const p = skin(o), { r } = o, W = o.w - .1, D = o.d - 1.35, z = .02, side = r() < .5 ? -1 : 1, kind = Math.floor(r() * 3), pat = pick(r, PATS), h = 1.72 + r() * .2, y0 = .3, y1 = y0 + h, y2 = y1 + h, rh = D * .42 + .5 + r() * .3, F = D / 2, bw = Math.min(1.45, W * .5), bx = -side * (W / 2 - bw / 2 - .14), dx = side * (W / 2 - .52), washK = Math.floor(r() * 5), pots = r() < .5 ? 3 : 4;
  K.at(g, 0, 0, z, 0, () => {
    K.footing(g, o, W - .1, D, y0, C.stone); g.box(0, y0, 0, W, y2 - y0, D, p.brick);
    for (const f of [0, 1, 2, 3]) K.strip(g, f, (f % 2 ? W : D) / 2 + .035, -(f % 2 ? D : W) / 2, y1 + .02, (f % 2 ? D : W) / 2, y1 + .02, .14, p.brickTrim);
    pattern(g, 0, F + .03, W, y2 - .3, .24, pat, p.brickTrim); K.quoins(g, W, y0, D, y2 - y0 - .3, p.brickTrim, [0]);
    slates(g, { y: y2, w: W, d: D, h: rh, ridge: 'x', p, wall: p.brick, over: .18, gable: .05 });
    door(g, dx, y0, F, 1.42, p.door, p); step(g, o, dx, F + .2, .9, .2, p, .4); step(g, o, dx, F + .5, .9, .08, p, .24);
    const s1 = y1 + .55, sh = .78;
    if (kind === 0) { bay(g, bx, F, o.base, y1 - .28, bw, .46, p.brick, p, [[y0 + .52, .78]], { hat: .32 }); sash(g, 0, bx, s1, F + .01, .72, sh, p); sash(g, 0, dx, s1, F + .01, .4, sh, p); gablet(g, bx, y2 - .02, F, bw * .9, bw * .62, F * .9, p, p.brick); K.face(g, Array.from({ length: 6 }, (_, i) => [bx + Math.cos(i / 6 * 2 * PI) * .17, y2 + bw * .22 + Math.sin(i / 6 * 2 * PI) * .17, F + .06]), null, [0, 0, 1]) }
    else if (kind === 1) { bay(g, bx, F, o.base, y2 + .02, bw, .46, p.brick, p, [[y0 + .52, .8], [s1, sh]], { hat: 1.15, spire: 1 }); K.block(g, [bx, y1 + .02, F + .48], [bw * .28, 0, 0], [0, .08, 0], [0, 0, .04], p.brickTrim, 'N'); sash(g, 0, dx, s1, F + .01, .4, sh, p) }
    else { const w = W * .98; gablet(g, 0, y2, F, w, W * .5, F * .98, p, p.brick); barge(g, 0, y2, F + .16, w, W * .5, p.door, .1); K.arch(g, 0, 0, y2 + .18, F + .02, .42, .74, { ring: p.trim, bar: p.trim }); g.win(0, bx, y0 + .55, F + .02, bw * .72, .78, p.trim); for (const m of [-.17, .17]) K.strip(g, 0, F + .09, bx + m * bw, y0 + .55, bx + m * bw, y0 + 1.33, .06, p.trim); flowers(g, bx, y0 + .4, F + .12, bw * .8, p); for (const m of [-1, 1]) sash(g, 0, m * W * .24, s1, F + .01, .5, sh, p) }
    stack(g, side * (W / 2 - .24), -.1, y2 + rh * .4, y2 + rh + .75, p, pots, 1);
    // scullery out the back
    const sw = W * .5, sx = side * (W / 2 - sw / 2 - .04), B = -F - .38; g.box(sx, o.base, B, sw, 1.75 - o.base, .8, p.brick); K.block(g, [sx, 2, B - .02], [sw / 2 + .06, 0, 0], [0, .04, .01], [0, -.26, -.48].map(v => -v), K.snow ? '#eef3f6' : p.roof); g.win(2, -sx, .8, .4 - B, sw * .4, .5, p.trim);
    g.win(2, side * W * .24, s1, F + .01, .5, sh - .1, p.trim); g.win(2, side * W * .26, y0, F + .01, .5, 1.15, p.door, 0);
    const lx = -side * (W / 2 - .06), ex = sx - side * sw / 2; post(g, o, lx, -F - .62, 1.75); washing(g, [lx, 1.7, -F - .62], [ex, 1.6, -F - .62], 3, washK);
  });
} });

// Corner shop: the door is cut across the corner, under a turret or a giant trade sign
ART.add('ind-corner', { age: 4, size: lot, budget: 550, draw(g, o) {
  const p = skin(o), { r } = o, m = r() < .5 ? -1 : 1, tur = r() < .5, sign = Math.floor(r() * 4), h1 = 1.95, h = 1.75, W = o.w - .22, D = o.d - .5, a = W / 2, b = D / 2, c = .78, y0 = .22, y1 = y0 + h1, y2 = y1 + h, rh = 1 + r() * .5, goods = pick(r, [['#c8452f', '#e2a832', '#5d8a3c'], ['#d29a55', '#c07f3e', '#e6c587'], ['#7fb0c4', '#e88aa8', '#f0c65a']]), paint = p.door === '#f0e2c0' ? p.iron : p.door, z = -.08;
  // outline with the cut corner, grown by e, scaled by f towards the middle
  const poly = (e = 0, f = 1) => { const q = [[-a - e, b + e], [a - c + e * .4, b + e], [a + e, b - c + e * .4], [a + e, -b - e], [-a - e, -b - e]].map(([u, v]) => [m * u * f, v * f]); return m > 0 ? q : q.reverse() };
  const loft = (A, B, ya, yb, col) => { for (let i = 0; i < 5; i++) { const j = (i + 1) % 5; g.quad([A[i][0], ya, A[i][1]], [A[j][0], ya, A[j][1]], [B[j][0], yb, B[j][1]], [B[i][0], yb, B[i][1]], col) } };
  K.at(g, 0, 0, z, 0, () => {
    g.prism(poly(.07), o.base, y0, C.stone); g.prism(poly(), y0, y1, paint, 0); g.prism(poly(), y1, y2, p.brick, 0); g.prism(poly(.1), y1 - .3, y1, K.shift(paint, .72)); g.prism(poly(.13), y1, y1 + .09, p.trim); g.prism(poly(.13), y2 - .06, y2 + .1, p.trim);
    // shop windows on the street and round the corner, with awnings and goods
    const ww = W - c - .3, wx = -m * (a - .14 - ww / 2), sl = D - c - .7, sz = b - c - .12 - sl / 2; g.win(0, wx, .82, b + .01, ww, .74, p.trim); for (const e of [-.17, .17]) K.strip(g, 0, b + .08, wx + e * ww, .82, wx + e * ww, 1.56, .06, p.trim);
    awning(g, wx, y1 - .3, b + .12, ww + .1, .44, paint === '#c2412d' ? '#2b7a94' : '#c2412d', C.cloth); K.strip(g, 0, b + .115, wx - ww * .38, y1 - .15, wx + ww * .38, y1 - .15, .1, C.gold);
    K.at(g, 0, 0, 0, m * PI / 2, () => { g.win(0, -m * sz, .82, a + .01, sl, .74, p.trim); K.strip(g, 0, a + .08, -m * sz, .82, -m * sz, 1.56, .06, p.trim) });
    g.box(wx, o.base, b + .2, ww, .42 - o.base, .3, C.plank); goods.forEach((q, i) => g.box(wx + (i - 1) * ww * .32, .42, b + .2, ww * .27, .14 + .05 * (i % 2), .26, q));
    // the corner itself
    K.at(g, m * (a - c / 2), 0, b - c / 2, m * PI / 4, () => { door(g, 0, y0, .01, 1.36, '#f0e2c0', { trim: p.trim }, .66); step(g, o, 0, .1, .9, .14, p, .34) });
    const s1 = y1 + .5, sh = .8, n = W > 2.9 ? 2 : 1; for (let i = 0; i < n; i++) sash(g, 0, wx + (i - (n - 1) / 2) * ww * .55, s1, b + .01, .5, sh, p); sash(g, m > 0 ? 1 : 3, -m * sz, s1, a + .01, .5, sh, p); sash(g, m > 0 ? 3 : 1, 0, s1, a + .01, .46, sh, p);
    pattern(g, 0, b + .03, W - c, y2 - .3, .2, 'lines', p.brickTrim);
    for (const e of [-1, 1]) g.win(2, e * W * .25, s1, b + .01, .46, sh - .1, p.trim); g.win(2, -m * W * .22, y0, b + .01, .56, 1.15, C.timber, 0);
    // steep two-pitch roof following the outline
    const S = K.snow ? '#eef3f6' : null; loft(poly(.12), poly(-.34), y2 + .1, y2 + rh, p.roof); loft(poly(-.27), poly(0, .3), y2 + rh - .03, y2 + rh + .5, S || p.roof2); g.prism(poly(0, .3), y2 + rh + .4, y2 + rh + .5, S || p.roof2);
    stack(g, -m * (a - .5), -b + .55, y2 + rh * .4, y2 + rh + 1.15, p, 3);
    const tx = m * (a - c / 2 - .12), tz = b - c / 2 - .12;
    if (tur) { const R = .56, ty = y2 + 1.05; g.cyl(tx, y1 + .05, tz, .3, R, .5, 8, p.brickTrim, 0); g.cyl(tx, y1 + .55, tz, R, R, ty - y1 - .55, 8, p.brick, 0); g.cyl(tx, ty, tz, R + .12, R + .12, .12, 8, p.trim, 0); K.at(g, tx, 0, tz, m * PI / 4, () => { for (const y of [s1 + .1, y2 + .3]) for (const e of y < y2 ? [0] : [-PI / 2, 0, PI / 2]) K.at(g, 0, 0, 0, e, () => g.win(0, 0, y, R * .93, .27, .58, p.trim)) }); g.cyl(tx, ty + .1, tz, R + .2, R * .55, .55, 8, p.roof, 0); g.cyl(tx, ty + .65, tz, R * .55, 0, 1.1, 8, S || p.roof2, 0); g.ball(tx, ty + 1.72, tz, .11, C.gold) }
    else K.at(g, tx, y2 + .1, tz, m * PI / 4, () => { // giant sign on a brick stand
      g.box(0, -.1, 0, .86, .75, .7, p.brick); g.box(0, .65, 0, 1, .1, .84, p.trim); g.win(0, 0, -h + .5, .16, .4, .78, p.trim); const y = .75;
      if (sign === 0) { g.cyl(0, y, 0, .52, .52, .08, 8, C.ink); g.cyl(0, y + .08, 0, .33, .4, .74, 8, C.ink); g.cyl(0, y + .1, 0, .36, .37, .16, 8, '#c2412d', 0) }
      else if (sign === 1) { g.ball(0, y + .42, 0, .5, '#5fa8b8'); g.cyl(0, y + .82, 0, .12, .05, .18, 5, C.gold); K.beam(g, [.4, y + .3, 0], [.78, y + .72, 0], .16, '#5fa8b8', 1); K.pipe(g, [[-.42, y + .65, 0], [-.76, y + .6, 0], [-.7, y + .28, 0], [-.42, y + .2, 0]], .1, C.gold) }
      else if (sign === 2) { g.box(-.14, y + .1, 0, .42, .85, .4, '#a04a2c'); g.box(.08, y + .1, 0, .84, .34, .42, '#a04a2c'); g.box(.08, y, 0, .9, .1, .46, C.ink); g.box(-.14, y + .9, 0, .5, .12, .46, C.gold) }
      else { K.beam(g, [0, y - .1, 0], [0, y + .5, 0], .1, C.cloth, 1); for (const [q, d, c] of [[.44, .2, '#e0523f'], [.3, .26, C.cloth], [.15, .32, '#e0523f']]) K.log(g, 0, y + .72, 0, d, q, 1, c, c, 8) }
    });
  });
} });

// Four floors of flats: iron balconies hung with bedding, and a mansard, pigeon loft or water tank on top
ART.add('ind-tenement', { age: 4, size: lot, budget: 550, draw(g, o) {
  const p = skin(o), { r } = o, side = r() < .5 ? -1 : 1, top = Math.floor(r() * 3), st = r() < .7 ? 4 : 3, h = 1.5 + r() * .12, W = o.w - .14, D = o.d - .95, y0 = .3, y1 = y0 + h, ys = y0 + st * h, F = D / 2, pat = pick(r, PATS), k0 = Math.floor(r() * 5), centre = r() < .4, bx = centre ? 0 : -side * W * .2, bw = centre ? W * .62 : W * .54, z = .03, lower = K.shift(p.red, .82);
  K.at(g, 0, 0, z, 0, () => {
    K.footing(g, o, W - .06, D, y0, C.stone); g.box(0, y0, 0, W, h, D, p.brick === lower ? p.brickDark : lower); g.box(0, y1, 0, W, ys - y1, D, p.brick); K.ledge(g, W, y1 - .06, D, p.trim, .07, .13);
    for (const f of [0, 1, 3]) for (let i = 2; i < st; i++) K.strip(g, f, (f % 2 ? W : D) / 2 + .03, -(f % 2 ? D : W) / 2, y0 + i * h + .02, (f % 2 ? D : W) / 2, y0 + i * h + .02, .12, p.brickTrim);
    const dx = centre ? 0 : side * W * .27; door(g, dx, y0, F, 1.24, p.door, p, .62); step(g, o, dx, F + .2, .95, .18, p, .4); for (const s of centre ? [-1, 1] : [-side]) K.arch(g, 0, s * W * (centre ? .33 : .2), y0 + .42, F, centre ? .42 : W * .32, .8, { ring: p.trim, bar: p.trim, seg: 4 });
    // balconies: a pair of tall glazed doors on each, and bedding over the rail
    for (let i = 1; i < st; i++) { const y = y0 + i * h, q = F + .4; g.box(bx, y, F + .2, bw, .08, .4, p.iron); g.win(0, bx, y + .1, F + .01, bw * .46, 1.02, p.trim); K.strip(g, 0, F + .08, bx, y + .1, bx, y + 1.12, .07, p.trim);
      K.beam(g, [bx - bw / 2, y + .52, q], [bx + bw / 2, y + .52, q], .06, p.iron, 1); for (const m of [-1, 1]) K.beam(g, [bx + m * bw / 2, y + .5, q], [bx + m * bw / 2, y + .5, F], .06, p.iron); const n = 6; for (let j = 0; j <= n; j++) { const u = bx + (j / n - .5) * (bw - .05); K.strip(g, 0, q, u, y + .08, u, y + .52, .05, p.iron) }
      const e = ((i + k0) % 3 - 1) * bw * .28; if ((i + k0) % 4) K.block(g, [bx + e, y + .36, q + .03], [bw * .15, 0, 0], [0, .2, 0], [0, 0, .05], WASH[(i + k0) % 5]); else flowers(g, bx + e, y + .5, q + .02, bw * .34, p);
      if (!centre) sash(g, 0, side * W * .28, y + .42, F + .01, .38, .74, p); }
    for (const f of [1, 3]) g.win(f, 0, y1 + h * (f === 1 ? .35 : 1.35), W / 2 + .01, .42, .74, p.trim); for (let i = 1; i < st; i++) g.win(2, (i % 2 ? 1 : -1) * W * .22, y0 + i * h + .4, F + .01, .44, .74, p.trim); g.win(2, 0, y0, F + .01, .56, 1.1, p.door2, 0);
    // washing strung across the back
    for (const y of [y1 + .95, y1 + h + .75]) { for (const m of [-1, 1]) K.beam(g, [m * (W / 2 - .15), y, -F], [m * (W / 2 - .15), y, -F - .5], .06, C.timber, 1); washing(g, [W / 2 - .15, y - .02, -F - .44], [-W / 2 + .15, y - .02, -F - .44], 4, k0 + (y > 3 ? 2 : 0)) }
    pattern(g, 0, F + .03, W, ys - .26, .2, pat, p.brickTrim); K.ledge(g, W, ys, D, p.trim, .16, .15); const t = ys + .15;
    if (top === 0) { K.mansard(g, { y: t, w: W, d: D, h: 1.35, color: p.roof, trim: p.roof, inset: .5 }); for (const m of W > 2.7 ? [-1, 1] : [0]) { const x = m * W * .24; g.box(x, t + .1, F - .3, .56, .72, .5, p.trim); g.win(0, x, t + .22, F - .04, .32, .46, p.door); K.face(g, [[x - .36, t + .82, F], [x + .36, t + .82, F], [x, t + 1.12, F]], p.trim, [0, 0, 1]); for (const s of [-1, 1]) K.face(g, [[x + s * .36, t + .82, F], [x, t + 1.12, F], [x, t + 1.12, F - .7], [x + s * .36, t + .82, F - .7]], K.snow ? '#eef3f6' : p.roof2, [s, 1, 0]) } stack(g, side * (W / 2 - .3), -F * .45, t + .3, t + 1.95, p, 4, 1) }
    else { for (const m of [-1, 1]) g.box(m * (W / 2 - .06), t, 0, .14, .34, D, p.brick); g.box(0, t, -F + .07, W, .34, .14, p.brick); g.box(0, t, F - .07, W, .34, .14, p.brick); const pw = W * .5; g.box(0, t + .3, F - .07, pw, .38, .2, p.brick); K.pediment(g, 0, t + .74, F + .02, pw, .36, .2, p.brick, p.trim, C.gold); g.box(0, t - .02, 0, W - .2, .08, D - .2, K.snow ? '#eef3f6' : C.asphalt); stack(g, side * (W / 2 - .36), -F * .4, t, t + 1.35, p, 3, 1); const x = -side * W * .2, zz = -F * .3;
      if (top === 1) { for (const [u, v] of [[-.3, -.3], [.3, -.3], [.3, .3], [-.3, .3]]) K.beam(g, [x + u, t, zz + v], [x + u * .9, t + .66, zz + v * .9], .08, p.iron); g.cyl(x, t + .62, zz, .5, .5, .85, 8, C.plank, 0); g.cyl(x, t + .92, zz, .53, .53, .08, 8, p.iron, 0); g.cyl(x, t + 1.46, zz, .6, 0, .46, 8, K.snow ? '#eef3f6' : p.roof, 0) }
      else { g.box(x, t, zz, .95, .85, .7, p.door2); K.strip(g, 0, zz + .38, x - .32, t + .5, x + .32, t + .5, .36, C.cloth); for (const u of [-.16, .16]) K.strip(g, 0, zz + .4, x + u - .07, t + .48, x + u + .07, t + .48, .2, C.soot); slates(g, { x, y: t + .85, z: zz, w: .95, d: .7, h: .4, ridge: 'x', n: 1, p, wall: p.door2, over: .12, gable: .1 }); g.ball(x - .2, t + 1.42, zz, .1, C.marble); g.ball(x + .3, t + .42, F - .07, .1, '#8d95a8') } }
  });
} });

// Tall and thin, striped like a stick of rock, with a steep gable and a chimney climbing its side
ART.add('ind-narrow', { age: 4, size: lot, budget: 550, draw(g, o) {
  const p = skin(o), { r } = o, side = r() < .5 ? -1 : 1, W = Math.min(o.w - .56, 1.75 + r() * .55), D = o.d - .75, x0 = -side * .2, top = Math.floor(r() * 3), pat = pick(r, PATS), h = 1.62 + r() * .16, y0 = .34, y1 = y0 + h, y2 = y1 + h, y3 = y2 + h, rh = W * .75 + .75, F = D / 2, bands = r() < .6, sp = r() < .5, z = -.06;
  // pointed window
  const lancet = (f, s, y, off, w, h) => { const a = w / 2, P = (e, o) => [[-a - e, y - e], [a + e, y - e], [a + e, y + h * .62], [0, y + h + e * 1.5], [-a - e, y + h * .62]].map(([u, v]) => K.on(f, s + u, v, off + o)), out = K.on(f, 0, 0, 1); K.face(g, P(.1, .025), p.trim, out); K.face(g, P(0, .05), null, out); K.strip(g, f, off + .07, s, y, s, y + h, .05, p.trim); K.strip(g, f, off + .07, s - a, y + h * .5, s + a, y + h * .5, .05, p.trim) };
  K.at(g, x0, 0, z, 0, () => {
    K.footing(g, o, W, D, y0, C.stone); g.box(0, y0, 0, W, y3 - y0, D, p.brick);
    const Y = bands ? [y1 - .1, y1 + h * .33, y1 + h * .67, y2 - .02, y2 + h * .33, y2 + h * .67] : [y1 - .02, y2 - .02]; for (const f of [0, 1, 2, 3]) for (const y of Y) K.strip(g, f, (f % 2 ? W : D) / 2 + .03, -(f % 2 ? D : W) / 2, y, (f % 2 ? D : W) / 2, y, .15, p.brickTrim); if (!bands) { K.quoins(g, W, y0, D, y3 - y0, p.brickTrim, [0]); pattern(g, 0, F + .035, W - .7, y3 - .36, .3, pat, p.brickTrim) }
    const dx = side * (W / 2 - .42), wx = -side * (W / 2 - .42); door(g, dx, y0, F, 1.3, p.door, p, .56); step(g, o, dx, F + .22, .84, .22, p, .44); step(g, o, dx, F + .52, .84, .1, p, .2); lancet(0, wx, y0 + .42, F, .46, .92);
    // oriel on a corbel, one floor or two
    const bw = W * .66, two = sp, oy = y1 + .3, ot = two ? y3 - .5 : y2 - .12, dz = .4, a = bw / 2, q = a - dz * .7; K.face(g, [[-q, oy, F + dz], [q, oy, F + dz], [0, oy - .5, F]], p.trim, [0, -1, 1]); for (const m of [-1, 1]) K.face(g, [[m * a, oy, F], [m * q, oy, F + dz], [0, oy - .5, F]], p.trim, [m, -1, .5]);
    bay(g, 0, F, oy, ot, bw, dz, p.door2 === '#f0e2c0' ? p.iron : p.door2, p, two ? [[oy + .24, .76], [y2 + .24, .76]] : [[oy + .2, .72]], { hat: two ? .42 : .3 }); if (!two) for (const m of [-1, 1]) lancet(0, m * W * .23, y2 + .42, F + .01, .36, .9);
    for (const f of [1, 3]) if ((f === 1 ? 1 : -1) !== side) { lancet(f, 0, y2 + .4, W / 2 + .01, .38, .85); lancet(f, F * .4, y1 + .4, W / 2 + .01, .38, .85) } lancet(2, 0, y2 + .4, F + .01, .44, .9); g.win(2, W * .2, y1 + .4, F + .01, .44, .72, p.trim); g.win(2, -W * .2, y0, F + .01, .54, 1.12, p.door, 0);
    slates(g, { y: y3, w: W, d: top === 1 ? D - .1 : D, h: rh, p, wall: p.brick, over: .2, gable: top === 1 ? 0 : .22 }); const G = F + .015;
    if (top === 0) { barge(g, 0, y3, F + .24, W, rh, p.door); K.strip(g, 0, F + .27, -W * .26, y3 + rh * .5, W * .26, y3 + rh * .5, .1, p.door); lancet(0, 0, y3 + rh * .04, G, .36, rh * .34) }
    else if (top === 1) { const N = 5; for (let i = 0; i < N; i++) { const w = (W + .3) * (1 - i / N) + .1, y = y3 - .12 + i * (rh + .15) / N, u = (rh + .15) / N; g.box(0, y, F - .05, w, u + .1, .24, i % 2 ? p.brickTrim : p.brick); g.box(0, y + u + .1, F - .05, w + .06, .07, .32, K.snow ? '#eef3f6' : p.trim) } lancet(0, 0, y3 + rh * .1, F + .08, .36, rh * .36); g.ball(0, y3 + rh + .42, F - .05, .15, C.gold) }
    else { // clipped gable with a tiny balcony door and hoist
      lancet(0, 0, y3 + .06, G, .44, rh * .44); g.box(0, y3 - .02, F + .15, .85, .07, .32, p.trim); K.beam(g, [-.4, y3 + .38, F + .28], [.4, y3 + .38, F + .28], .06, p.iron, 1); for (const u of [-.38, -.19, 0, .19, .38]) K.strip(g, 0, F + .28, u, y3, u, y3 + .38, .05, p.iron); K.block(g, [0, y3 + rh * .86, F + .14], [W * .24, 0, 0], [0, rh * .2, -.2], [0, .03, .04], K.snow ? '#eef3f6' : p.roof2); for (const m of [-1, 1]) K.beam(g, [m * (W / 2 + .12), y3 - .1, F + .24], [m * W * .16, y3 + rh * .7, F + .24], .1, p.door) }
    // chimney breast up the side, two weatherings on the way
    const cx = side * (W / 2 + .14), ct = y3 + rh + .5; g.box(cx, o.base, -D * .08, .3, y1 + .3 - o.base, 1.05, p.red); g.box(cx, y1 + .3, -D * .08, .28, h, .75, p.red); for (const [y, d] of [[y1 + .3, 1.12], [y1 + .3 + h, .82]]) g.box(cx + side * .02, y, -D * .08, .32, .1, d, p.trim); K.at(g, 0, 0, 0, 0, () => stack(g, cx - side * .04, -D * .08, y1 + .4 + h, ct, p, 2, 1));
  });
  // coal box and a bright pail in the side passage
  const sx = side * (o.w / 2 - .28); g.box(sx, o.base, o.d / 2 - .75, .44, .5 - o.base, .6, p.iron); K.block(g, [sx, .54, o.d / 2 - .75], [.26, 0, 0], [0, .03, 0], [0, .06, .34], C.coal);
} });

// One long building, three or four little homes, every door its own colour
ART.add('ind-row', { age: 4, size: wide, budget: 900, draw(g, o) {
  const p = skin(o), { r } = o, W = o.w - .16, D = o.d - 1.2, n = W > 5.6 ? 4 : 3, cw = W / n, kind = Math.floor(r() * 3), dir = r() < .5 ? -1 : 1, white = Math.floor(r() * n), d0 = Math.floor(r() * 7), pat = pick(r, PATS), k0 = Math.floor(r() * 5), h = 1.58 + r() * .14, rh = D * .36 + .55, F = D / 2, y0 = .26, z = .12, whiten = r() < .75, S = K.snow ? '#eef3f6' : null;
  K.at(g, 0, 0, z, 0, () => {
    K.footing(g, o, W - .08, D, y0, C.stone);
    for (let i = 0; i < n; i++) K.at(g, (i + .5 - n / 2) * cw, 0, 0, 0, () => {
      const up = kind === 2 ? (dir > 0 ? i : n - 1 - i) * .36 : 0, y1 = y0 + h, y2 = y1 + h + up, wall = whiten && i === white ? '#f1e6d0' : p.brick, trim = wall === p.brick ? p.brickTrim : p.red, q = { ...p, brickTrim: trim }, dc = DOORS[(d0 + i * 2) % 7], m = i % 2 ? 1 : -1, dx = m * cw * .24, wx = -m * cw * .2, su = y1 + up + .5;
      g.box(0, y0, 0, cw, y2 - y0, D, wall); K.strip(g, 0, F + .03, -cw / 2, y1 + up + .1, cw / 2, y1 + up + .1, .13, trim); K.strip(g, 0, F + .05, -cw / 2, y0, -cw / 2, y2, .1, p.brickDark);
      door(g, dx, y0, F, 1.24, dc, p, .5); step(g, o, dx, F + .18, .66, .16, p, .34); sash(g, 0, wx, y0 + .5, F + .01, cw * .32, .72, q);
      if (kind === 1) { const gh = cw * .62; slates(g, { y: y2, w: cw, d: D, h: gh, n: 2, over: .02, gable: .14, p, wall }); K.arch(g, 0, 0, y1 + .5, F, .62, 1.06, { ring: p.trim, bar: p.trim, seg: 4 }); K.strip(g, 0, F + .17, -cw / 2 + .05, y2 + .05, 0, y2 + gh + .02, .12, dc); K.strip(g, 0, F + .17, 0, y2 + gh + .02, cw / 2 - .05, y2 + .05, .12, dc) }
      else { slates(g, { y: y2, w: cw, d: D, h: rh, ridge: 'x', n: 2 + (kind === 0), over: .16, gable: kind === 2 ? .03 : .01, p, wall: (kind === 2 || i % (n - 1) === 0) && wall, cap: 1 });
        if (kind === 0 && (n === 3 ? i === 1 : i % 3 !== 1)) { gablet(g, 0, y2, F, cw * .7, cw * .42, F, p, wall); sash(g, 0, 0, su, F + .01, .6, .74, q) } else sash(g, 0, 0, su, F + .01, .44, .74, q) }
      if (i % 2 === 0 || kind === 2) stack(g, kind === 2 ? -dir * (cw / 2 - .2) * 0 + dir * (cw / 2 - .22) : i === n - 1 ? cw / 2 - .22 : cw / 2, kind === 1 ? -F * .4 : 0, y2 + .2, y2 + (kind === 1 ? cw * .62 : rh) + .62, p, 2, 1);
      // back door, back window and front garden
      g.win(2, -wx, su, F + .01, .42, .66, p.trim); if (i % 2) g.win(2, -dx, y0, F + .01, .46, 1.1, dc, 0);
      if ((i + k0) % 2) flowers(g, wx, y0 + .34, F + .13, cw * .36, { door: dc, bloom: BLOOM[(i + k0) % 5] });
    });
    if (kind !== 1) pattern(g, 0, F + .035, W, y0 + h - .02 - .24, .18, pat === 'lines' ? 'dots' : pat, p.brickTrim);
    // wash-house and shared lines behind
    const B = -F - .5, bx = dir * (W / 2 - .55); g.box(bx, o.base, B + .05, .95, 1.35 - o.base, .75, p.brick); K.block(g, [bx, 1.45, B + .03], [.56, 0, 0], [0, .05, 0], [0, .16, .48], S || p.roof); g.win(2, -bx, y0 - .1, .33 - B, .42, .95, p.door2, 0);
    const xa = bx - dir * .5, xb = -dir * (W / 2 - .15), xm = (xa + xb) / 2; for (const x of [xm, xb]) post(g, o, x, B, 1.65); washing(g, [xa, 1.3, B], [xm, 1.6, B], 3, k0); washing(g, [xm, 1.6, B], [xb, 1.6, B], 4, k0 + 1);
  });
} });

// The mill owner's villa: slate-hatted tower, columned porch and a glass conservatory
ART.add('ind-mansion', { age: 4, size: wide, budget: 900, draw(g, o) {
  const p = skin(o), { r } = o, m = r() < .5 ? -1 : 1, hatK = Math.floor(r() * 3), roofK = r() < .5, pat = pick(r, PATS), gw = 1.35, W = o.w - .3, tw = 1.45, D = o.d - 1, mw = W - gw - .1, h = 1.95, y0 = .4, y1 = y0 + h, y2 = y1 + h, F = D / 2, z = -.05, mx = m * (W / 2 - mw / 2), S = K.snow ? '#eef3f6' : null, tall = r() * .5;
  K.at(g, mx, 0, z, 0, () => {
    K.footing(g, o, mw, D, y0, p.trim); g.box(0, y0, 0, mw, y2 - y0, D, p.brick); K.ledge(g, mw, y1 - .06, D, p.trim, .07, .13); K.ledge(g, mw, y2, D, p.trim, .14, .16); K.quoins(g, mw, y0, D, y2 - y0, p.brickTrim, [0, m > 0 ? 1 : 3]); pattern(g, 0, F + .03, mw, y2 - .3, .22, pat, p.brickTrim);
    // tower on the inner side, porch at its foot
    const tx = -m * (mw / 2 - tw / 2 + .06), tz = F - tw / 2 + .22, tt = y2 + 1.25 + tall, tf = tw / 2; K.at(g, tx, 0, tz, 0, () => {
      g.box(0, o.base, 0, tw, tt - o.base, tw, p.brick); for (const y of [y1 - .02, y2 + .06, tt - .16]) K.ledge(g, tw, y, tw, p.trim, .07, .14); K.arch(g, 0, 0, y1 + .5, tf, .56, 1.02, { ring: p.trim, bar: p.trim, seg: 4 });
      for (const f of [0, 1, 2, 3]) { K.arch(g, f, 0, y2 + .42, tf, .46, .62 + tall * .6, { ring: p.trim, seg: 4 }) }
      if (hatK === 0) { K.mansard(g, { y: tt, w: tw, d: tw, h: 1.25, color: p.roof, inset: .38 }); for (const a of [-.3, .3]) for (const b of [-.3, .3]) K.beam(g, [a, tt + 1.3, b], [a, tt + 1.75, b], .06, p.iron); for (const a of [-.3, .3]) { K.beam(g, [-.3, tt + 1.55, a], [.3, tt + 1.55, a], .05, p.iron); K.beam(g, [a, tt + 1.55, -.3], [a, tt + 1.55, .3], .05, p.iron) } }
      else { const Q = (e, y) => [[-e, y, e], [e, y, e], [e, y, -e], [-e, y, -e]], L = hatK === 1 ? [[tf + .2, 0], [.42, .55], [0, 2]] : [[tf + .2, 0], [tf * .95, .5], [.5, 1], [.16, 1.25], [0, 1.9]]; for (let i = 0; i < L.length - 1; i++) { const A = Q(L[i][0], tt + L[i][1]), B = Q(L[i + 1][0], tt + L[i + 1][1]); for (let j = 0; j < 4; j++) { const k = (j + 1) % 4; if (L[i + 1][0]) g.quad(A[j], A[k], B[k], B[j], i ? S || p.roof2 : p.roof); else g.tri(A[j], A[k], B[j], S || p.roof) } } g.ball(0, tt + L[L.length - 1][1], 0, .1, C.gold) }
      door(g, 0, y0, tf + .02, 1.42, p.door, p, .66); for (const [a, b, y] of [[.42, .5, y0], [.72, .3, y0 * .6], [.96, .2, .1]]) step(g, o, 0, tf + a - .12, 1.4, y, p, b); for (const a of [-1, 1]) K.column(g, a * .56, y0, tf + .36, 1.6, .09, p.trim, 5); g.box(0, y0 + 1.6, tf + .25, 1.5, .16, .62, p.trim); });
    // drawing-room bay, upstairs sashes
    const rx = m * (tw / 2 - .02), rw = mw - tw, bw = Math.min(1.5, rw - .2); bay(g, rx, F, o.base, y1 - .25, bw, .5, p.brick, p, [[y0 + .55, .85]], { hat: .32 }); const n = rw > 1.9 ? 2 : 1; for (let i = 0; i < n; i++) sash(g, 0, rx + (i - (n - 1) / 2) * rw * .46, y1 + .5, F + .01, .52, .9, p);
    sash(g, m > 0 ? 1 : 3, 0, y1 + .5, mw / 2 + .01, .52, .9, p); sash(g, m > 0 ? 1 : 3, 0, y0 + .5, mw / 2 + .01, .52, .9, p); for (const e of [-1, 1]) g.win(2, e * mw * .26, y1 + .5, F + .01, .5, .85, p.trim); g.win(2, m * mw * .2, y0, F + .01, .62, 1.3, p.door, 0);
    const t = y2 + .16; if (roofK) { K.mansard(g, { y: t, w: mw, d: D, h: 1.35, color: p.roof, trim: p.roof2 }); const x = rx; g.box(x, t + .1, F - .36, .66, .8, .6, p.trim); K.arch(g, 0, x, t + .22, F - .05, .36, .56, { seg: 4 }); K.at(g, x, t + .88, F - .4, 0, () => g.gable(0, 0, 0, .66, .32, .7, S || p.roof2, p.trim, 0, .08)) }
    else { slates(g, { y: t - .05, w: mw, d: D, h: D * .38 + .4, ridge: 'x', p, wall: p.brick, over: .2, gable: .16 }); const gw2 = Math.min(1.6, rw); gablet(g, rx, t - .02, F, gw2, gw2 * .62, F, p, p.brick); barge(g, rx, t - .02, F + .14, gw2, gw2 * .62, p.trim, .1); K.arch(g, 0, rx, t + .16, F + .01, .36, .5, { ring: p.trim, seg: 4 }) }
    stack(g, m * (mw / 2 - .32), -F * .3, t + .3, t + 2.05, p, 4, 1);
  });
  // conservatory full of palms
  const cx = -m * (W / 2 - gw / 2), cd = D - .5, H0 = 1.45, cz = z - .1; g.box(cx, o.base, cz, gw, .62 - o.base, cd, p.brick); K.at(g, cx, 0, cz, 0, () => { g.box(0, .62, 0, gw - .06, H0 - .62, cd - .06, C.glasshouse); for (const f of [0, 2, m > 0 ? 3 : 1]) { const L = f % 2 ? cd : gw, k = f % 2 ? 4 : 3, off = (f % 2 ? gw : cd) / 2; for (let i = 0; i <= k; i++) { const s = -L / 2 + .03 + (L - .06) * i / k; K.strip(g, f, off, s, .62, s, H0, .08, p.iron) } if (f % 2 === 0) { g.win(f, 0, .7, off - .02, gw * .24, .66, p.iron) } else K.strip(g, f, off - .015, -L * .36, .86, L * .36, .86, .4, C.leafDark) } });
  K.vault(g, { x: cx, z: cz, y: H0, w: gw + .06, d: cd, h: .72, n: 2, seg: 4, ribs: p.iron, lit: 5 });
  // clipped bushes along the front
  const fz = o.d / 2 - .3; for (const x of [m * (W / 2 - .3), cx]) { const y = o.H(x, fz); g.cyl(x, y - .1, fz, .2, .25, .34, 6, C.clay); g.ball(x, y + .5, fz, .32, C.leafDark) }
} });
}
