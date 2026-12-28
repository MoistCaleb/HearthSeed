// Age 2 homes, levels 2 to 4. Same narrow, varying lots as the cottage; each piece rolls its own shape so a street of one kind still looks mixed.
{
const K = ART.K, lot = r => [2.4 + r() * 1.2, 2.8 + r() * 1.3], PALE = '#efe6d6', T = .13;
const rise = (span, S) => Math.min(2.3, span * .4 * S.pitch + .6);
// Window with a glazing bar and, given a colour, shutters
const win = (g, f, s, y, off, w, h, fr, sh) => { g.win(f, s, y, off, w, h, fr); K.strip(g, f, off + .06, s, y, s, y + h, .05, fr); if (sh) for (const m of [-1, 1]) K.strip(g, f, off + .045, s + m * (w / 2 + .17), y - .06, s + m * (w / 2 + .17), y + h + .06, .17, sh) };
// Round-headed flat shape on the front wall: doors, arches, windows (lit)
const arch = (g, x, y, off, w, h, c, lit) => { const a = w / 2, p = [[x + a, y, off]]; for (let i = 0; i <= 4; i++) { const t = i / 4 * Math.PI; p.push([x + Math.cos(t) * a, y + h - a + Math.sin(t) * a, off]) } p.push([x - a, y, off]); for (let i = 1; i < p.length - 1; i++) if (lit) for (const q of [p[0], p[i], p[i + 1]]) g.v(g.w, q); else g.tri(p[0], p[i], p[i + 1], c) };
const archDoor = (g, x, y, off, w, h, c, ring) => { arch(g, x, y, off + .03, w + .3, h + .15, ring); arch(g, x, y, off + .06, w, h, c); K.strip(g, 0, off + .08, x, y, x, y + h - .04, .05, K.C.iron) };
const archWin = (g, x, y, off, w, h, ring) => { arch(g, x, y - .08, off + .03, w + .2, h + .18, ring); arch(g, x, y, off + .06, w, h, 0, 1); K.strip(g, 0, off + .08, x, y, x, y + h, .05, ring) };
// Block with sloping sides, for bell gables and corbels: half-widths and depths at bottom and top, front face flush at z1
const slab = (g, x, y0, y1, w0, w1, z0, z1, h, zb = z1) => { const a = w0 / 2, b = w1 / 2; g.quad([x - a, y0, zb], [x + a, y0, zb], [x + b, y1, z1], [x - b, y1, z1], h); g.quad([x + a, y0, z0], [x - a, y0, z0], [x - b, y1, z0], [x + b, y1, z0], h); g.quad([x + a, y0, zb], [x + a, y0, z0], [x + b, y1, z0], [x + b, y1, z1], h); g.quad([x - a, y0, z0], [x - a, y0, zb], [x - b, y1, z1], [x - b, y1, z0], h); g.quad([x - b, y1, z1], [x + b, y1, z1], [x + b, y1, z0], [x - b, y1, z0], h) };
// Timbers for one storey, all flat strips. The band under the windows carries the pattern: x, v, dia, close or plain
const frame = (g, W, D, y, h, wood, pat, n) => {
  const a = W / 2, f = D / 2 + .025, s = W / 2 + .025, b = D / 2, m = y + h * .4, F = (...q) => K.strip(g, 0, f, ...q, T, wood);
  F(-a, y + T / 2, a, y + T / 2); F(-a, y + h - T / 2, a, y + h - T / 2); F(-a, m, a, m);
  for (let i = 0; i <= n; i++) { const x = i === 0 ? -a + T / 2 : i === n ? a - T / 2 : -a + W * i / n; F(x, y, x, y + h) }
  for (let i = 0; i < n; i++) { const l = -a + W * i / n + .06, r = l + W / n - .12, c = (l + r) / 2, q = (...e) => K.strip(g, 0, f, ...e, .09, wood);
    if (pat === 'x') { q(l, y, r, m); q(l, m, r, y) } else if (pat === 'v') i * 2 < n - 1 ? q(l, y, r, m) : i * 2 > n - 1 ? q(l, m, r, y) : (q(l, y, c, m), q(c, m, r, y)); else if (pat === 'dia') { const u = (y + m) / 2; q(l, u, c, m); q(c, m, r, u); q(r, u, c, y); q(c, y, l, u) } else if (pat === 'close') { q(l + (r - l) / 3, y, l + (r - l) / 3, m); q(r - (r - l) / 3, y, r - (r - l) / 3, m) } }
  for (const e of [1, 2, 3]) { const L = e === 2 ? a : b, o = e === 2 ? f : s, S = (...q) => K.strip(g, e, o, ...q, T, wood); S(-L, y + T / 2, L, y + T / 2); S(-L, y + h - T / 2, L, y + h - T / 2); S(-L, m, L, m); S(-L + T / 2, y, -L + T / 2, y + h); S(L - T / 2, y, L - T / 2, y + h); S(0, y, 0, y + h); if (pat !== 'plain') for (const k of [-1, 1]) S(k * L, m, k * (L - h * .4), y) }
};
// Overhang: shadowed beam, joist ends and corner brackets under an upper floor whose front is at z
const jetty = (g, W, y, z, jut, wood, n = 5) => { K.block(g, [0, y, z - jut / 2 + .02], [W / 2 + .03, 0, 0], [0, .07, 0], [0, 0, jut / 2 + .03], wood, 'N'); for (let i = 0; i < n; i++) K.block(g, [(i / (n - 1) - .5) * (W - .3), y - .13, z - jut / 2 - .02], [.06, 0, 0], [0, .06, 0], [0, 0, jut / 2], wood, 'Nv'); for (const m of [-1, 1]) K.beam(g, [m * (W / 2 - .1), y - .5, z - jut], [m * (W / 2 - .1), y - .06, z - .04], .1, wood) };
// Dormer on a slope of half-span s and height h that starts at y, facing +z. f: how far down the slope
const dormer = (g, o, x, s, h, y, { w = .62, hh = .55, f = .66, wall = o.wall, fr = o.wood } = {}) => { const z = s * f, y0 = y + h * (1 - f) + .12 * Math.hypot(s, h) / s, rh = w * .6, L = Math.min(z, hh * s / h + .2), M = Math.min(z, L + rh * s / h); g.box(x, y0 - .35, z - L / 2, w, hh + .35, L, wall); K.at(g, x, y0 + hh, z - M / 2, 0, () => g.gable(0, 0, 0, w, rh, M, o.hi.color, wall, 0, .1)); g.win(0, x, y0 + .12, z + .01, w * .48, hh - .16, fr) };
const quoins = (g, W, D, y, h, c) => { for (const m of [-1, 1]) for (let i = 0; i < 3; i++) { const q = y + h * (i + .5) / 3, l = i % 2 ? .2 : .32; K.strip(g, 0, D / 2 + .025, m * W / 2, q, m * (W / 2 - l), q, h / 3 - .05, c); } };
// A few odd stones so big stone walls don't look like plaster
const stones = (g, r, W, D, y, h) => { for (const f of [0, 1, 2, 3]) for (let i = 0; i < 3; i++) { const L = f % 2 ? D : W, s = (r() - .5) * (L - .7), q = y + .15 + r() * (h - .3); K.strip(g, f, (f % 2 ? W : D) / 2 + .015, s - .15, q, s + .15, q, .13, i % 2 ? K.C.stoneDark : '#cbc2b4') } };
const pots = (g, x, z, y) => { for (const m of [-.11, .11]) g.cyl(x + m, y + .12, z, .09, .07, .26, 5, K.C.clay) };
const flowers = (g, x, y, z, w, c) => { K.block(g, [x, y, z], [w / 2, 0, 0], [0, .06, 0], [0, 0, .08], K.C.timber, 'NV'); K.block(g, [x, y + .1, z], [w / 2 - .03, 0, 0], [0, .06, 0], [0, 0, .07], c, 'NV') };
const step = (g, o, x, z, w, y) => g.box(x, o.base, z, w, y - o.base, .34, K.C.stoneDark);
// Each household picks its own paint for doors, shutters and awnings from the site's colours
const paint = o => ({ ...o, accent: pick(o.r, [o.accent, o.accent, o.S.roofs2[1], o.S.roofs2[2], o.tint, '#8a5a3a']) });
const PATS = ['x', 'v', 'dia', 'close'];

// The shared body of the two level 2 homes: ground floor, jettied upper floor, roof
const timber = (g, o, W, D, z, shop) => {
  const { r, S } = o, h = S.storey * .84, jut = .3, y1 = .2 + h, side = r() < .5 ? -1 : 1, pat = pick(r, PATS), n = W > 2.5 ? 3 : 2, front = r() < .3 ? !S.front : S.front, roof = r() < .4 ? o.hi : o.lo, D2 = D + jut, W2 = W + .12, z2 = z + jut / 2, tall = r(), sh = r() < .6 ? o.accent : 0, y2 = y1 + h;
  K.at(g, 0, 0, z, 0, () => { K.footing(g, o, W, D, .2); g.box(0, .2, 0, W, h, D, o.wall); frame(g, W, D, .2, h, o.wood, 'plain', shop ? 1 : 2); win(g, side > 0 ? 1 : 3, 0 - D * .22, .75, W / 2 + .02, .4, .48, o.wood) });
  K.at(g, 0, 0, z2, 0, () => {
    g.box(0, y1, 0, W2, h, D2, o.wall); frame(g, W2, D2, y1, h, o.wood, pat, n); jetty(g, W2, y1, D2 / 2, jut, o.wood, shop ? 3 : 5);
    for (let i = 0; i < n; i++) win(g, 0, (i + .5 - n / 2) * W2 / n, y1 + h * .48, D2 / 2 + .02, .36, h * .36, o.wood, W2 / n > .95 && sh);
    win(g, 2, W * .22, y1 + h * .48, D2 / 2 + .02, .38, h * .36, o.wood); for (const f of [1, 3]) win(g, f, D * .25, y1 + h * .48, W2 / 2 + .02, .36, h * .36, o.wood);
    const span = front ? W2 : D2, rh = rise(span, S) + tall * .25; K.roof(g, { y: y2, w: W2, d: D2, h: rh, ridge: front ? 'z' : 'x', ...roof, wall: o.wall, wood: o.wood, over: front ? .26 : .18, gable: front ? .2 : .16 });
    if (front) { win(g, 0, 0, y2 + rh * .1, D2 / 2 + .03, .34, rh * .27, o.wood); for (const m of [-1, 1]) K.strip(g, 0, D2 / 2 + .025, m * W2 * .26, y2 + rh * .45, m * W2 * .4, y2, .1, o.wood) }
    else { const f = .7, x = -side * W2 * .2, s = D2 / 2; const c = { ...o, hi: roof }; dormer(g, c, x, s, rh, y2, { w: .66, f }) }
    K.chimney(g, side * W2 * .27, -D2 * .24, y2, y2 + rh + .4, o.stone, .42);
  });
  return { side, h, y1, zf: z + D / 2 };
};
ART.add('timber-house', { age: 2, level: 2, size: lot, budget: 550, draw(g, o) {
  o = paint(o);
  const W = o.w - .42, D = o.d - .7, t = timber(g, o, W, D, -.05), x = t.side * W * .25, z = t.zf;
  K.at(g, x, .2, 0, 0, () => g.door(0, 0, z + .02, o.accent)); step(g, o, x, z + .2, .75, .14);
  win(g, 0, -x, .2 + t.h * .46, z + .02, .46, t.h * .36, o.wood); flowers(g, -x, .2 + t.h * .32, z + .13, .62, o.accent);
  if (o.r() < .5) K.barrel(g, t.side * (W / 2 - .12), z + .28, .55, o.H(t.side * (W / 2 - .12), z + .28) - .04); else { K.block(g, [-x, .36, z + .25], [.4, 0, 0], [0, .04, 0], [0, 0, .13], K.C.plank, 'V'); for (const m of [-1, 1]) K.block(g, [-x + m * .3, (.33 + o.base) / 2, z + .25], [.04, 0, 0], [0, (.33 - o.base) / 2, 0], [0, 0, .1], K.C.timber, 'vV') }
} });
ART.add('timber-shop', { age: 2, level: 2, size: lot, budget: 600, draw(g, o) {
  o = paint(o);
  const W = o.w - .42, D = o.d - .75, t = timber(g, o, W, D, -.1, 1), z = t.zf, x = t.side * (W / 2 - .42), ww = W - 1.15, c = -t.side * (W / 2 - .16 - ww / 2), { r } = o, goods = pick(r, [['#c8452f', '#e2a832', '#5d8a3c'], ['#d29a55', '#c07f3e', '#e6c587'], ['#3f7f8c', '#b2543c', '#e0c060'], ['#b87248', '#8a5a3a', '#d8c49a']]);
  K.at(g, x, .2, 0, 0, () => g.door(0, 0, z + .02, o.accent)); step(g, o, x, z + .2, .72, .14);
  g.win(0, c, .72, z + .03, ww, t.h * .42, o.wood); K.strip(g, 0, z + .1, c, .72, c, .72 + t.h * .42, .07, o.wood);
  K.block(g, [c, .64, z + .2], [ww / 2 + .08, 0, 0], [0, .04, 0], [0, 0, .22], K.C.plank); for (const m of [-1, 1]) K.beam(g, [c + m * ww * .4, .3, z], [c + m * ww * .4, .6, z + .34], .07, o.wood);
  goods.forEach((h, i) => g.box(c + (i - 1) * ww * .31, .68, z + .22, ww * .24, .13 + .05 * (i % 2), .26, h));
  const yA = .72 + t.h * .42 + .12, n = 4, aw = ww + .2; for (let i = 0; i < n; i++) K.block(g, [c + (i + .5 - n / 2) * aw / n, yA - .08, z + .27], [aw / n / 2, 0, 0], [0, .025, .01], [0, -.12, .27], i % 2 ? K.C.cloth : o.accent, 'N');
  // hanging sign, square or round, from the upper floor's corner
  const sx = t.side * (W / 2 - .02), sy = t.y1 - .02, sz = z + .36; K.beam(g, [sx, sy + .2, sz - .1], [sx, sy + .2, sz + .4], .07, K.C.iron, 1); if (r() < .5) { K.log(g, sx, sy - .1, sz + .18, .08, .23, 0, o.accent, K.C.gold, 8) } else { g.box(sx, sy - .3, sz + .18, .08, .44, .4, o.accent); for (const f of [1, 3]) K.at(g, sx, 0, sz + .18, 0, () => K.strip(g, f, .06, -.1, sy - .08, .1, sy - .08, .2, K.C.gold)) }
} });

ART.add('stone-house', { age: 2, level: 3, size: lot, budget: 550, draw(g, o) {
  o = paint(o);
  const { r, S } = o, W = o.w - .34, D = o.d - .55, z = -.08, h = S.storey * .9, y0 = .25, y1 = y0 + h, h2 = h * .92, y2 = y1 + h2, side = r() < .5 ? -1 : 1, front = r() < .35 ? !S.front : S.front, big = r() < .5, n = W > 2.5 ? 3 : 2, F = D / 2 + .02, pat = pick(r, ['plain', 'x', 'dia']), W2 = W + .1, D2 = D + .16, lite = K.C.pale;
  K.at(g, 0, 0, z, 0, () => {
    K.footing(g, o, W, D, y0, K.C.stoneDark); g.box(0, y0, 0, W, h, D, o.stone); quoins(g, W, D, y0, h, lite); stones(g, r, W, D, y0, h);
    const x = side * W * .24; archDoor(g, x, y0, D / 2, .62, h * .78, o.accent, lite); step(g, o, x, D / 2 + .2, .9, .16);
    g.win(0, -x, y0 + h * .36, F, Math.min(.8, W * .3), h * .38, lite); K.strip(g, 0, F + .06, -x, y0 + h * .36, -x, y0 + h * .74, .06, lite); flowers(g, -x, y0 + h * .24, F + .1, .85, o.accent);
    K.block(g, [0, y1, 0], [W2 / 2 + .05, 0, 0], [0, .08, 0], [0, 0, D2 / 2 + .05], S.beams ? o.wood : lite);
    g.box(0, y1, 0, W2, h2, D2, o.wall); if (S.beams) frame(g, W2, D2, y1, h2, o.wood, pat, n); else quoins(g, W2, D2, y1, h2, lite);
    for (let i = 0; i < n; i++) win(g, 0, (i + .5 - n / 2) * W2 / n, y1 + h2 * .46, D2 / 2 + .02, .38, h2 * .4, S.beams ? o.wood : lite, W2 / n > .95 && o.accent);
    for (const f of [1, 3]) win(g, f, -D * .22, y1 + h2 * .46, W2 / 2 + .02, .38, h2 * .38, o.wood); win(g, 2, 0, y1 + h2 * .46, D2 / 2 + .04, .4, h2 * .38, o.wood);
    const s = (front ? W2 : D2) / 2, rh = rise(s * 2, S) + .3; K.roof(g, { y: y2, w: W2, d: D2, h: rh, ridge: front ? 'z' : 'x', ...o.hi, wall: o.wall, wood: S.beams && o.wood, over: front ? .26 : .17, gable: .16 });
    if (front) { win(g, 0, 0, y2 + rh * .12, D2 / 2 + .03, .4, rh * .28, S.beams ? o.wood : lite); for (const m of [-1, 1]) K.at(g, 0, 0, 0, m * Math.PI / 2, () => dormer(g, o, m * -D * .16, s, rh, y2, { w: .6, hh: .42, f: .88 })) }
    else if (big || W2 < 2.4) dormer(g, o, 0, s, rh, y2, { w: 1.05, hh: .62, f: .86 }); else for (const m of [-1, 1]) dormer(g, o, m * W2 * .24, s, rh, y2, { w: .6 });
    K.chimney(g, side * (front ? W2 * .28 : W2 / 2 - .34), -D * .27, y2 - .1, y2 + rh + .45, o.stone, .48);
  });
} });
ART.add('stone-hall', { age: 2, level: 3, size: lot, budget: 550, draw(g, o) {
  o = paint(o);
  const { r, S } = o, stair = r() < .55, W = o.w - .24, D = o.d - (stair ? 1.05 : .6), z = stair ? -.32 : -.08, h = S.storey * (stair ? .78 : .95), y0 = .2, y1 = y0 + h, h2 = S.storey * .85, y2 = y1 + h2, side = r() < .5 ? -1 : 1, F = D / 2, lite = K.C.pale, rh = Math.min(1.7, rise(D, S)), wall2 = r() < .5 ? o.stone : o.wall;
  K.at(g, 0, 0, z, 0, () => {
    K.footing(g, o, W, D, y0, K.C.stoneDark); g.box(0, y0, 0, W, h, D, o.stone); g.box(0, y1, 0, W - .06, h2, D - .06, wall2); stones(g, r, W, D, y0, h);
    K.block(g, [0, y1, 0], [W / 2 + .04, 0, 0], [0, .06, 0], [0, 0, D / 2 + .04], lite); if (wall2 === o.wall) quoins(g, W - .06, D - .06, y1, h2, o.stone);
    K.roof(g, { y: y2, w: W - .5, d: D - .06, h: rh, ridge: 'x', ...o.hi, over: .17, gable: .1 });
    // stone gable ends standing proud of the roof
    for (const m of [-1, 1]) K.at(g, m * (W / 2 - .14), 0, 0, Math.PI / 2, () => { const s = D / 2 + .1; if (S.stepped) for (let i = 0; i < 4; i++) slab(g, 0, y2 + i * rh / 4 - (i ? 0 : .1), y2 + (i + 1) * rh / 4 + .22, 2 * s * (1 - i * .24), 2 * s * (1 - i * .24), -.12, .12, wall2); else { slab(g, 0, y2 - .1, y2 + rh + .22, 2 * s + .1, .3, -.12, .12, wall2) } });
    // chimney stack climbing the outside of one gable, stepping in as it goes
    const cx = side * (W / 2 + .02), ct = y2 + rh + .7; g.box(cx, o.base, -D * .12, .34, y1 + h2 * .45 - o.base, .95, o.stone); slab(g, cx, y1 + h2 * .45, y1 + h2 * .45 + .3, .34, .34, -D * .12 - .22, -D * .12 + .22, o.stone, -D * .12 + .475); K.chimney(g, cx - side * .03, -D * .12, y1 + h2 * .45, ct, o.stone, .44);
    const n = W > 2.6 ? 2 : 1, dx = side * (W / 2 - .5);
    if (stair) {
      // stair climbs along the front to the hall's own door, over the undercroft arch
      const N = 5, x1 = dx - side * .42, x0 = -side * (W / 2 - .02), run = Math.abs(x1 - x0) / N; g.box(dx, o.base, F + .33, .86, y1 - o.base, .62, o.stone); for (let i = 0; i < N; i++) g.box(x0 + side * run * (i + .5), o.base, F + .33, run, y0 + (h - 0) * (i + .6) / (N + .6) - o.base, .62, i % 2 ? o.stone : K.C.stoneDark);
      K.beam(g, [x0 + side * .06, .95, F + .6], [x1, y1 + .68, F + .6], .08, o.wood); K.beam(g, [x1, y1 + .68, F + .6], [dx + side * .4, y1 + .68, F + .6], .08, o.wood); for (const p of [[x0 + side * .06, 0, .98], [x1, y1, y1 + .7], [dx + side * .4, y1, y1 + .7]]) K.beam(g, [p[0], p[1], F + .6], [p[0], p[2], F + .6], .08, o.wood);
      arch(g, dx, y0 - .1, F + .66, .5, h * .75, K.C.soot); archDoor(g, dx, y1 + .06, F - .03, .56, h2 * .76, o.accent, lite);
      for (let i = 0; i < n; i++) archWin(g, -side * (W / 2 - .45 - i * .62), y1 + h2 * .36, F - .03, .34, h2 * .44, lite);
    } else {
      archDoor(g, 0, y0, F, .95, h * .84, o.accent, lite); step(g, o, 0, F + .2, 1.2, .14); for (const m of [-1, 1]) { archWin(g, m * (W / 2 - .36), y0 + h * .4, F, .28, h * .36, lite); archWin(g, m * W * .27, y1 + h2 * .3, F - .03, .46, h2 * .52, lite) }
      K.block(g, [0, y1 + h2 * .52, F + .02], [.2, 0, 0], [0, .24, 0], [0, 0, .05], o.accent, 'N'); K.strip(g, 0, F + .09, 0, y1 + h2 * .4, 0, y1 + h2 * .64, .14, K.C.gold);
    }
    g.win(2, 0, y1 + h2 * .35, F - .01, .42, h2 * .42, lite); if (r() < .6) dormer(g, o, -side * W * .1, D / 2, rh, y2, { w: .6, hh: .45, wall: wall2 });
  });
} });

ART.add('town-house', { age: 2, level: 4, size: lot, budget: 750, draw(g, o) {
  o = paint(o);
  const { r, S } = o, W = o.w - .26, D = o.d - .5, z = -.06, st = r() < .5 ? 4 : 3, h = S.storey * (st > 3 ? .78 : .86), y0 = .28, side = r() < .5 ? -1 : 1, roll = r(), kind = S.stepped ? (roll < .65 ? 'step' : 'bell') : S.beams ? (roll < .6 ? 'timber' : 'bell') : roll < .5 ? 'bell' : 'step', n = W > 2.55 ? 3 : 2, lite = K.C.pale, brick = r() < .35 && kind !== 'timber' ? '#a85f48' : o.wall, ground = r() < .6 ? o.stone : brick, ys = y0 + st * h, rh = W * .5 * Math.max(1, S.pitch) + .75, trim = kind === 'timber' ? o.wood : lite;
  K.at(g, 0, 0, z, 0, () => {
    K.footing(g, o, W, D, y0, K.C.stoneDark); g.box(0, y0, 0, W, h, D, ground); g.box(0, y0 + h, 0, W, ys - y0 - h, D, brick); const F = D / 2;
    const x = side * W * .24; archDoor(g, x, y0, F, .62, h * .84, o.accent, lite); step(g, o, x, F + .2, .95, .18); g.win(0, -x, y0 + h * .3, F + .02, W * .32, h * .46, trim); K.strip(g, 0, F + .08, -x, y0 + h * .3, -x, y0 + h * .76, .06, trim);
    for (let i = 1; i < st; i++) { const y = y0 + i * h, top = i === st - 1;
      if (kind === 'timber') frame(g, W, D, y, h, o.wood, i % 2 ? 'x' : 'v', n); K.block(g, [0, y, 0], [W / 2 + .07, 0, 0], [0, .06, 0], [0, 0, F + .07], trim);
      for (let k = 0; k < n; k++) if (st < 4 || n < 3 || !top || k !== 1) win(g, 0, (k + .5 - n / 2) * W / n * .96, y + h * .42, F + .02, .34, h * .42, trim, i === 1 && W / n > .9 && o.accent); }
    if (st < 4) win(g, side > 0 ? 3 : 1, 0, y0 + h * 1.42, W / 2 + .02, .36, h * .42, trim); win(g, 2, 0, y0 + h * 1.42, F + .02, .4, h * .42, trim);
    const timber = kind === 'timber'; K.roof(g, { z: timber ? 0 : -.08, y: ys, w: W, d: timber ? D : D - .16, h: rh, ridge: 'z', ...o.hi, wall: brick, wood: timber && o.wood, over: .2, gable: timber ? .24 : 0 });
    const a = F - .16, b = F + .05;
    if (kind === 'step') { const N = 5; for (let i = 0; i < N; i++) { const w = (W + .12) * (1 - i / N) + (i === N - 1 ? .12 : 0), y = ys + i * rh / N; g.box(0, y, F - .055, w, rh / N + .2, .21, brick); g.box(0, y + rh / N + .2, F - .055, w + .08, .07, .3, lite) } }
    else if (kind === 'bell') { const q = [[W + .14, 0], [W * .8, .3], [W * .66, .62], [W * .46, .92], [.42, 1.12]]; for (let i = 0; i < 4; i++) slab(g, 0, ys + q[i][1] * rh, ys + q[i + 1][1] * rh + .04, q[i][0], q[i + 1][0], a, b, brick); for (const k of [0, 2]) K.block(g, [0, ys + q[k][1] * rh, F - .055], [q[k][0] / 2 + .06, 0, 0], [0, .05, 0], [0, 0, .16], lite); g.box(0, ys + rh * 1.12 + .04, F - .055, .56, .1, .3, lite); g.ball(0, ys + rh * 1.12 + .3, F - .055, .15, K.C.gold) }
    else for (const m of [-1, 1]) K.beam(g, [m * (W / 2 + .16), ys - .12, F + .27], [0, ys + rh + .22, F + .27], .1, o.accent);
    if (st > 3 || kind !== 'timber') archWin(g, 0, ys + rh * .16, timber ? F + .02 : b, .4, rh * .38, trim); else win(g, 0, 0, ys + rh * .14, F + .03, .36, rh * .26, trim);
    K.beam(g, [0, ys + rh * .68, F], [0, ys + rh * .68, F + .42], .09, o.wood, 1); // hoist for goods kept in the loft
    K.chimney(g, -side * W * .3, -D * .22, ys, ys + rh + .3, '#a5695a', .44); pots(g, -side * W * .3, -D * .22, ys + rh + .3);
  });
} });
ART.add('merchant-house', { age: 2, level: 4, size: lot, budget: 800, draw(g, o) {
  o = paint(o);
  const { r, S } = o, W = o.w - .34, D = o.d - .7, z = -.12, h = S.storey * .88, y0 = .3, y1 = y0 + h, y2 = y1 + h, y3 = y2 + h, side = r() < .5 ? -1 : 1, tur = S.turrets ? r() < .75 : r() < .3, front = r() < .5, pat = pick(r, ['x', 'dia', 'v']), lite = K.C.pale, W2 = W + .1, D2 = D + .24, F = D / 2, F2 = D2 / 2, n = W > 2.5 ? 3 : 2, fr = S.beams ? o.wood : lite;
  K.at(g, 0, 0, z, 0, () => {
    K.footing(g, o, W, D, y0, K.C.stoneDark); g.box(0, y0, 0, W, h, D, o.stone); quoins(g, W, D, y0, h, lite);
    const x = -side * W * .22; archDoor(g, x, y0, F, .74, h * .82, o.accent, lite); step(g, o, x, F + .22, 1.15, .2); archWin(g, -x, y0 + h * .28, F, .62, h * .54, lite);
  });
  K.at(g, 0, 0, z + .12, 0, () => {
    g.box(0, y1, 0, W2, h * 2, D2, o.wall); jetty(g, W2, y1, F2, .24, o.wood, 4); K.block(g, [0, y2, 0], [W2 / 2 + .05, 0, 0], [0, .06, 0], [0, 0, F2 + .05], fr);
    for (const y of [y1, y2]) if (S.beams) frame(g, W2, D2, y, h, o.wood, y === y1 ? pat : 'plain', n); else quoins(g, W2, D2, y, h, lite);
    const ox = tur ? null : side * W2 * .2;
    for (const y of [y1, y2]) for (let k = 0; k < n; k++) { const s = (k + .5 - n / 2) * W2 / n; if (tur ? s * side > W2 * .2 : Math.abs(s - ox) < .62) continue; win(g, 0, s, y + h * .46, F2 + .02, .38, h * .4, fr, W2 / n > .95 && o.accent) }
    win(g, side > 0 ? 3 : 1, 0, y2 + h * .46, W2 / 2 + .04, .38, h * .38, fr); win(g, 2, W * .2, y1 + h * .46, F2 + .02, .4, h * .38, fr);
    const s = (front ? W2 : D2) / 2, rh = rise(s * 2, S) + .45; K.roof(g, { y: y3, w: W2, d: D2, h: rh, ridge: front ? 'z' : 'x', ...o.hi, wall: o.wall, wood: S.beams && o.wood, over: front ? .22 : .16, gable: .14 });
    if (front) win(g, 0, 0, y3 + rh * .13, F2 + .03, .38, rh * .26, fr); else dormer(g, o, tur ? -side * W2 * .2 : -side * W2 * .24, s, rh, y3, { w: .74, hh: .6, f: .8, fr });
    if (tur) { // round corner turret on a corbel, taller than the roof
      const tx = side * (W2 / 2 - .2), tz = F2 - .2, R = .52, ty = y3 + rh * .45; g.cyl(tx, y1 - .5, tz, .12, R, .6, 8, o.stone, 0); g.cyl(tx, y1 + .1, tz, R, R, ty - y1 - .1, 8, o.wall, 0); g.cyl(tx, y2 - .05, tz, R + .05, R + .05, .12, 8, fr); g.cyl(tx, ty - .1, tz, R + .06, R + .06, .14, 8, fr, 0);
      K.at(g, tx, 0, tz, side * Math.PI / 8, () => { for (const y of [y1 + h * .42, y2 + h * .5]) g.win(0, 0, y, R * .93, .24, h * .42, fr) }); K.cone(g, { x: tx, z: tz, y: ty, r: R + .16, h: 1.7, n: 8, ...o.hi, courses: 3 }); K.beam(g, [tx, ty + 1.6, tz], [tx, ty + 2.3, tz], .06, K.C.iron); K.block(g, [tx + .2, ty + 2.12, tz], [.2, 0, 0], [0, .1, 0], [0, 0, .02], K.C.gold);
    } else { // two-storey oriel under its own little gable
      const w = .86, dz = .32, top = y3 + .28; slab(g, ox, y1 - .02, y1 + .3, .3, w, F2 - .1, F2 + dz, o.stone, F2 + .04); g.box(ox, y1 + .3, F2 + dz / 2 - .05, w, top - y1 - .3, dz + .1, o.wall);
      K.at(g, ox, top, F2 - .2, 0, () => g.gable(0, 0, 0, w, .75, dz * 2 + .4, o.hi.color, o.wall, 0, .1)); for (const y of [y1 + h * .42, y2 + h * .42]) { win(g, 0, ox, y, F2 + dz + .02, .5, h * .44, fr); K.strip(g, 0, F2 + dz + .03, ox - w / 2, y - .17, ox + w / 2, y - .17, .13, o.accent) } g.ball(ox, top + 1.02, F2 + dz + .05, .13, K.C.gold);
    }
    for (const [m, k] of [[-side, -.28], [side, -.3]]) { const x = m * (W2 / 2 - .3), t = y3 + rh + (m === side ? .35 : .55); K.chimney(g, x, D2 * k, y3, t, '#a5695a', .42); pots(g, x, D2 * k, t) }
  });
} });
}
