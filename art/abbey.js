// Buildings from the Abbey town and Market town choices: cloister, library, herb garden, graveyard, fairground, guildhall, festival green.
{
const K = ART.K, C = K.C, TAU = 6.2832, FAIR = ['#c8452f', '#e2a832', '#3f7f9c', '#5d8a3c', '#a24a7c'], HERBS = ['#8d62b0', '#e2b23a', '#7fa04a', '#d06a86', '#e8e2ee', '#4f86a8'];
// highest ground under a w × d rectangle, so floors never sink into a slope
const high = (o, w, d) => Math.max(0, ...[-1, 0, 1].flatMap(i => [-1, 1].map(j => o.H(i * w / 2, j * d / 2))));
const on = (g, o, x, z, a, f) => K.at(g, x, o.H(x, z), z, a, f);
// seen from both sides: flags, cloth, ribbons
const flat = (g, h, ...p) => { for (let i = 1; i < p.length - 1; i++) { g.tri(p[0], p[i], p[i + 1], h); g.tri(p[0], p[i + 1], p[i], h) } };
// a point on a wall: face, distance out, along, up
const FP = (f, off, u, v) => f === 0 ? [u, v, off] : f === 1 ? [off, v, -u] : f === 2 ? [-u, v, -off] : [-off, v, u];
const fbox = (g, f, off, s, y, w, h, t, c) => { const p = FP(f, off - t / 2, s, y); f % 2 ? g.box(p[0], y, p[2], t, h, w, c) : g.box(p[0], y, p[2], w, h, t, c) };
// pointed window that glows
const lancet = (g, f, s, y, off, w, h, frame = C.pale, lit = 1) => { const q = (e, o) => [[-w / 2 - e, -e], [w / 2 + e, -e], [w / 2 + e, h * .74], [0, h + e * 1.6], [-w / 2 - e, h * .74]].map(p => FP(f, off + o, s + p[0], y + p[1])), a = q(.09, .025), b = q(0, .05); for (let i = 1; i < 4; i++) { g.tri(a[0], a[i], a[i + 1], frame); if (lit) for (const p of [b[0], b[i], b[i + 1]]) g.v(g.w, p); else g.tri(b[0], b[i], b[i + 1], C.timber) } };
// row of round arches on piers. The front of the stone is at `off`
const arcade = (g, f, off, s0, s1, n, y, spring, top, pier, t, h, back) => {
  const b = (s1 - s0) / n, r = (b - pier) / 2, rise = Math.min(r, top - spring - .12);
  for (let i = 0; i <= n; i++) fbox(g, f, off, s0 + i * b, y, pier, top, t, h);
  for (let i = 0; i < n; i++) { const c = s0 + (i + .5) * b, p = j => [c - r * Math.cos(j / 4 * Math.PI), y + spring + rise * Math.sin(j / 4 * Math.PI)];
    for (let j = 0; j < 4; j++) { const [u, v] = p(j), [u2, v2] = p(j + 1), T = y + top; g.quad(FP(f, off, u, v), FP(f, off, u2, v2), FP(f, off, u2, T), FP(f, off, u, T), h); if (n < 5 || j % 3 === 0) g.quad(FP(f, off, u, v), FP(f, off - t, u, v), FP(f, off - t, u2, v2), FP(f, off, u2, v2), C.stoneDark); if (back) g.quad(FP(f, off - t, u2, v2), FP(f, off - t, u, v), FP(f, off - t, u, T), FP(f, off - t, u2, T), h) } }
};
// low wall that follows the ground, with a coping
const lowWall = (g, o, x0, z0, x1, z1, h, t, c, cap, n = 2, ends = 1) => {
  const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, P = (i, s, y) => { const x = lerp(x0, x1, i / n), z = lerp(z0, z1, i / n); return [x - uz * s, o.H(x, z) + y, z + ux * s] };
  const a = t / 2, e = a + .06, side = (i, j, s, y0, y1, k) => s > 0 ? g.quad(P(i, s, y0), P(j, s, y0), P(j, s, y1), P(i, s, y1), k) : g.quad(P(j, s, y0), P(i, s, y0), P(i, s, y1), P(j, s, y1), k);
  for (let i = 0; i < n; i++) { for (const m of [1, -1]) { side(i, i + 1, m * a, -.5, h, c); side(i, i + 1, m * e, h, h + .1, cap) } g.quad(P(i, e, h + .1), P(i + 1, e, h + .1), P(i + 1, -e, h + .1), P(i, -e, h + .1), cap) }
  if (ends) g.quad(P(0, -e, -.5), P(0, e, -.5), P(0, e, h + .1), P(0, -e, h + .1), c); if (ends) g.quad(P(n, e, -.5), P(n, -e, -.5), P(n, -e, h + .1), P(n, e, h + .1), c);
};
// a patch that lies on the ground
const patch = (g, o, x, z, w, d, h, y = .05) => { const p = (a, b) => [x + a * w / 2, o.H(x + a * w / 2, z + b * d / 2) + y, z + b * d / 2]; g.quad(p(-1, 1), p(1, 1), p(1, -1), p(-1, -1), h) };
const bunting = (g, a, b, n, sag, cols = FAIR) => { const p = i => { const u = i / n; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - Math.sin(u * Math.PI) * sag, lerp(a[2], b[2], u)] }; for (let i = 0; i < n; i++) { const q = p(i), s = p(i + 1), m = [(q[0] + s[0]) / 2, (q[1] + s[1]) / 2 - .34, (q[2] + s[2]) / 2]; flat(g, cols[i % cols.length], q, m, s); flat(g, C.timber, q, s, [s[0], s[1] + .04, s[2]]) } };
const pennant = (g, x, y, z, s, h, pole = C.timber) => { g.box(x, y, z, .07, s * 1.5, .07, pole); flat(g, h, [x, y + s * 1.45, z], [x, y + s * .85, z], [x + s * 1.1, y + s * 1.1, z + s * .25]) };
// skep: a domed straw beehive
const skep = (g, x, y, z) => { g.cyl(x, y, z, .22, .2, .2, 7, C.straw, 0); g.cyl(x, y + .2, z, .2, 0, .24, 7, '#c9a24c'); g.quad([x - .06, y + .03, z + .225], [x + .06, y + .03, z + .225], [x + .06, y + .14, z + .22], [x - .06, y + .14, z + .22], C.soot) };
const bench = (g, o, x, z, a, L = 1.3) => on(g, o, x, z, a, () => { g.box(0, .36, 0, L, .08, .32, C.plank); for (const m of [-1, 1]) g.box(m * L * .38, -.15, 0, .1, .52, .26, C.timber) });

ART.add('cloister', { age: 2, w: 9, d: 9, budget: 1500, draw(g, o) {
  const { r } = o, A = 4.1, B = 2.75, y = high(o, 8.4, 8.4) + .12, st = o.stone, R = o.hi, grass = o.clime.grass[0], fountain = r() < .5;
  g.box(0, o.base, 0, A * 2 + .24, y - o.base, A * 2 + .24, C.stoneDark);
  // garth: lawn in four beds between crossing paths
  for (const a of [-1, 1]) for (const b of [-1, 1]) { g.box(a * 1.45, y, b * 1.45, 1.9, .1, 1.9, o.snow ? grass : '#7ba34a'); const c = HERBS[Math.floor(r() * 6)]; for (let i = 0; i < 3; i++) g.cyl(a * (.95 + (i % 2) * 1.05), y + .1, b * (.95 + (i > 1) * 1.05), .24, 0, .42, 4, c) }
  if (fountain) { g.cyl(0, y, 0, .85, .85, .42, 8, C.pale); g.cyl(0, y + .42, 0, .7, .7, .03, 8, C.water); g.cyl(0, y + .4, 0, .15, .12, .8, 6, st, 0); g.cyl(0, y + 1.1, 0, .16, .45, .2, 8, C.pale); g.cyl(0, y + 1.3, 0, .34, .34, .03, 8, C.water); g.cyl(0, y + 1.3, 0, .1, 0, .5, 5, '#d5eef0') }
  else { g.cyl(0, y, 0, .7, .7, .3, 8, C.pale); K.tree(g, 0, 0, 1.15, o.clime.trees, 0, y + .3) }
  // outer walls, shut on three sides, arches to the street
  const H = 2.2; for (const f of [1, 2, 3]) { fbox(g, f, A, 0, y, A * 2, H, .3, o.wall); K.strip(g, f, A + .03, -A, y + .18, A, y + .18, .36, st); for (const s of [-3.95, -1.35, 1.35, 3.95]) { fbox(g, f, A + .22, s, o.base, .36, y + 1.45 - o.base, .24, st) } for (const s of [-2.6, 0, 2.6]) lancet(g, f, s, y + .75, A, .34, .9) }
  for (const m of [-1, 1]) { arcade(g, 0, A, m < 0 ? -A + .16 : 1.15, m < 0 ? -1.15 : A - .16, 2, y, 1.1, H, .32, .3, o.wall); fbox(g, 0, A - .04, m * 2.55, y, 2.6, .4, .2, st) }
  // inner arches, each side with a way in at the middle
  for (let f = 0; f < 4; f++) { arcade(g, f, -B, -B, B, 5, y, 1, 1.72, .2, .22, C.pale, f === 2); for (const m of [-1, 1]) K.strip(g, f, -B - .06, m * .55, y + .18, m * B, y + .18, .36, st) }
  // roof ring: short slope out, long slope in, corners mitred
  const ring = (a0, y0, a1, y1, h) => { for (let i = 0; i < 4; i++) K.at(g, 0, 0, 0, i * Math.PI / 2, () => { const p = [[-a0, y0, a0], [a0, y0, a0], [a1, y1, a1], [-a1, y1, a1]]; g.quad(...(a0 > a1 || (a0 === a1 && y1 > y0) ? p : p), h) }) };
  const M = 3.6, T = y + 2.85, k0 = g.k, slope = (a, ya, n) => { for (let i = 0; i < n; i++) { const u = i / n, v = (i + 1) / n, s = Math.sign(a - M), p = lerp(a, M, u) + s * .05, q = lerp(a, M, v), yp = lerp(ya, T, u), yq = lerp(ya, T, v); g.k = k0 * (i % 2 ? .93 : 1.04); if (s > 0) { ring(p, yp, p + .001, yp + .13, R.color); ring(p, yp + .13, q, yq + .05, R.color) } else for (let j = 0; j < 4; j++) K.at(g, 0, 0, 0, j * Math.PI / 2, () => { g.quad([p, yp, p], [-p, yp, p], [-p, yp + .13, p], [p, yp + .13, p], R.color); g.quad([p, yp + .13, p], [-p, yp + .13, p], [-q, yq + .05, q], [q, yq + .05, q], R.color) }) } g.k = k0 };
  slope(A + .3, y + H - .12, 2); slope(B - .16, y + 1.66, 2);
  for (let i = 0; i < 4; i++) K.at(g, 0, 0, 0, i * Math.PI / 2, () => K.beam(g, [-M, T + .06, M], [M, T + .06, M], .17, o.wood));
  // gatehouse
  K.at(g, 0, 0, 3.5, 0, () => { g.box(0, y, 0, 2.1, 2.75, 1.6, st); K.roof(g, { y: y + 2.75, w: 2.1, d: 1.6, h: 1.5, ...R, courses: 3, wall: st, over: .22, gable: .1 }); lancet(g, 0, 0, y, .8, 1, 1.85, C.pale, 0); lancet(g, 0, 0, y + 2.35, .8, .34, .75); g.box(0, o.base, 1, 1.5, y - .02 - o.base, .5, C.pale) });
  // bell turret on the back corner
  K.at(g, -3.4, 0, -3.4, 0, () => { g.box(0, o.base, 0, 1.7, y + 3.9 - o.base, 1.7, st); g.box(0, y + 3.9, 0, 1.9, .14, 1.9, C.pale); for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(a * .68, y + 4.04, b * .68, .26, 1.15, .26, st); g.cyl(0, y + 4.3, 0, .46, .2, .65, 7, C.gold); K.hip(g, { y: y + 5.19, w: 1.62, d: 1.62, h: 2, ...R, courses: 3, over: .14, knob: 0 }); g.box(0, y + 7.1, 0, .09, .75, .09, C.gold); g.box(0, y + 7.5, 0, .4, .09, .09, C.gold) });
} });

ART.add('scriptorium', { age: 2, w: 5, d: 6, budget: 900, draw(g, o) {
  const { r } = o, w = 3.3, d = 4.7, X = -.6, y = high(o, 4.6, 5.4) + .1, st = o.stone, F = 1.5, H = 3.9, h = 2.7, R = o.hi, hide = pick(r, ['#ead9b4', '#f1e6cd']);
  K.at(g, X, 0, -.2, 0, () => {
    g.box(0, o.base, 0, w + .22, y + F - o.base, d + .22, st); g.box(0, y + F, 0, w, H - F, d, o.wall); g.box(0, y + F, 0, w + .34, .12, d + .34, C.pale);
    // tall windows down each side between buttresses, three in the street gable
    for (const f of [1, 3]) { for (const s of [-1.5, 0, 1.5]) if (f === 3 || s < 1) lancet(g, f, s, y + F + .32, w / 2, .5, 1.85); for (const s of [-2.2, -.75, .75, 2.2]) if (f === 3) { fbox(g, f, w / 2 + .4, s, o.base, .3, y + 2.2 - o.base, .3, st); fbox(g, f, w / 2 + .22, s, y + 2.2, .3, 1, .24, st) } }
    lancet(g, 0, 0, y + F + .3, d / 2, .56, 2.7); for (const m of [-1, 1]) { lancet(g, 0, m * .82, y + F + .3, d / 2, .48, 2); g.box(m * (w / 2 - .02), o.base, d / 2, .4, y + 3.1 - o.base, .4, st); lancet(g, 2, m * .7, y + F + .3, d / 2, .48, 2) }
    K.roof(g, { y: y + H, w, d: d - .3, h, ...R, wall: o.wall, over: .26, gable: .02 });
    // stone gables standing proud of the roof
    for (const m of [-1, 1]) { for (const s of [-1, 1]) K.beam(g, [s * (w / 2 + .22), y + H - .12, m * d / 2], [0, y + H + h + .28, m * d / 2], .3, C.pale); g.tri([m * -w / 2, y + H, m * d / 2], [m * w / 2, y + H, m * d / 2], [0, y + H + h, m * d / 2], o.wall) }
    g.box(0, y + H + h + .2, d / 2, .16, .5, .16, C.gold);
    // the open book over the undercroft door
    lancet(g, 0, 0, y, d / 2 + .11, .8, 1.25, C.pale, 0); K.at(g, 0, y + 5, d / 2 + .05, 0, () => { for (const m of [-1, 1]) K.block(g, [m * .27, 0, .06], [.26, 0, m * .07], [0, .25, 0], [0, 0, .04], C.cloth, 'N'); g.box(0, -.28, .04, .1, .56, .08, C.gold); g.box(0, -.4, .02, 1.16, .1, .12, o.accent) });
    K.chimney(g, -w / 2 + .3, -d / 2 + .75, y + H, y + H + h + .3, st);
    for (const m of [-1, 1]) K.at(g, m * .98, y + H + .62, .35, m * Math.PI / 2, () => { g.box(0, 0, 0, .75, .72, .9, o.wall); g.gable(0, .72, -.3, .75, .6, 1.3, R.color, o.wall, false, .13); g.win(0, 0, .14, .45, .36, .42, C.pale) });
    // outside stair to the reading room
    const n = 6, sx = w / 2 + .56, z0 = d / 2 - .1; for (let i = 0; i < n; i++) g.box(sx, o.base, z0 - i * .36, .9, y + F * (i + 1) / n - o.base, .37, i & 1 ? st : C.pale);
    g.box(sx, o.base, z0 - n * .36 - .45, .9, y + F - .01 - o.base, 1.3, st); const rz = z0 - n * .36 - .5;
    K.beam(g, [sx + .4, y + .95, z0 + .1], [sx + .4, y + F + .8, z0 - n * .36 + .2], .1, o.wood); g.box(sx + .4, y, z0 + .1, .1, .98, .1, o.wood);
    for (const m of [-.5, .5]) g.box(sx + .4, y + F, rz + m, .12, 1.65, .12, o.wood);
    g.quad([w / 2 + .04, y + F, rz + .33], [w / 2 + .04, y + F, rz - .33], [w / 2 + .04, y + F + 1.35, rz - .33], [w / 2 + .04, y + F + 1.35, rz + .33], o.accent);
    for (let i = 0; i < 2; i++) K.block(g, [sx - .22 + i * .5, y + F + 1.98 - i * .2, rz], [.28, -.13, 0], [0, .05, 0], [0, 0, .8], R.color);
  });
  // parchment stretched to dry, by the stair foot
  on(g, o, -1.75, 2.62, .12, () => { for (const m of [-.42, .42]) K.beam(g, [m, -.1, .1], [m, 1.3, -.1], .08, o.wood); for (const v of [.2, 1.2]) K.beam(g, [-.5, v, .08 - v * .14], [.5, v, .08 - v * .14], .07, o.wood); flat(g, hide, [-.33, .32, .05], [.33, .28, .05], [.27, .7, -.02], [.35, 1.12, -.08], [-.3, 1.14, -.08], [-.27, .7, -.02]) });
} });

ART.add('physic-garden', { age: 2, w: 6, d: 5, budget: 500, draw(g, o) {
  const { r } = o, W = 2.8, D = 2.3, st = o.stone, cap = o.tint, j = Math.floor(r() * 6);
  lowWall(g, o, -W - .18, -D, W + .18, -D, 1.15, .24, o.wall, cap); for (const m of [-1, 1]) { lowWall(g, o, m * W, -D + .17, m * W, D - .17, .7, .24, o.wall, cap, 1, 0); lowWall(g, o, m * (W + .18), D, m * .65, D, .7, .24, o.wall, cap, 1) }
  patch(g, o, 0, 0, 1, 4.5, o.clime.road); patch(g, o, 0, .25, 5.2, .7, o.clime.road, .06);
  // four raised beds, a herb to a row
  let k = 0; for (const [x, z, d] of [[-1.55, 1.3, 1.3], [1.55, 1.3, 1.3], [-1.55, -.9, 1.45], [1.55, -.9, 1.45]]) { const w = 1.9, q = (a, b, e) => [x + a * w / 2, o.H(x + a * w / 2, z + b * d / 2) + e, z + b * d / 2]; for (const [a, b, c, e] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]]) g.quad(q(a, b, -.3), q(c, e, -.3), q(c, e, .24), q(a, b, .24), C.plank); g.quad(q(-1, 1, .24), q(1, 1, .24), q(1, -1, .24), q(-1, -1, .24), C.mud);
    for (let a = 0; a < 3; a++) { const h = HERBS[(j + k++) % 6], tall = .34 + r() * .26, pz = z + (a - 1) * d * .31; if (a === 1) { const p = (u, v, e) => [x + u, o.H(x + u, pz) + e, pz + v]; g.quad(p(-.85, .2, .2), p(.85, .2, .2), p(.75, 0, .46), p(-.75, 0, .46), h); g.quad(p(.85, -.2, .2), p(-.85, -.2, .2), p(-.75, 0, .46), p(.75, 0, .46), h); g.tri(p(.85, .2, .2), p(.85, -.2, .2), p(.75, 0, .46), h); g.tri(p(-.85, -.2, .2), p(-.85, .2, .2), p(-.75, 0, .46), h) } else for (let b = 0; b < 4; b++) { const px = x + (b - 1.5) * .46; g.cyl(px, o.H(px, pz) + .2, pz, .23, 0, tall, 4, h) } } }
  // well in the middle under its own little roof
  on(g, o, 0, .2, 0, () => { g.cyl(0, -.3, 0, .5, .48, .85, 8, st); g.cyl(0, .55, 0, .34, .34, .02, 6, C.soot); for (const m of [-1, 1]) g.box(m * .45, .3, 0, .1, 1.35, .1, o.wood); K.beam(g, [-.45, 1.25, 0], [.45, 1.25, 0], .13, C.log); for (const m of [1, -1]) K.block(g, [0, 1.83, m * .26], [.68, 0, 0], [0, -.25, m * .32], [0, .05, m * .04], o.lo.color, 'N') });
  // bee skeps on a shelf at the back
  on(g, o, 0, -1.95, 0, () => { g.box(0, -.3, 0, 1.7, .8, .42, C.plank); for (const m of [-.55, 0, .55]) skep(g, m, .5, 0) });
  // rose arch over the gate
  on(g, o, 0, D, 0, () => { const p = [[-.6, -.2], [-.6, 1.35], [0, 1.95], [.6, 1.35], [.6, -.2]]; for (let i = 0; i < 4; i++) K.beam(g, [...p[i], 0], [...p[i + 1], 0], .2, i % 3 ? '#5d8a3c' : C.leafDark) ; for (const [x, y] of [[-.6, .7], [-.4, 1.6], [.05, 1.95], [.45, 1.5], [.6, .95]]) g.cyl(x, y - .02, .13, .13, 0, .2, 4, '#d8506a') });
} });

ART.add('graveyard', { age: 1, w: 6, d: 5, budget: 450, draw(g, o) {
  const { r } = o, W = 2.8, D = 2.25, st = o.stone, moss = o.snow ? '#eef3f4' : '#6f8a45';
  lowWall(g, o, -W - .15, -D, W + .15, -D, .55, .3, st, moss); for (const m of [-1, 1]) { lowWall(g, o, m * W, -D + .2, m * W, D - .2, .55, .3, st, C.stoneDark, 1, 0); lowWall(g, o, m * (W + .15), D, m === 1 ? .15 : -1.35, D, .55, .3, st, C.stoneDark, 1) }
  // lychgate
  on(g, o, -.6, D - .28, 0, () => { for (const a of [-1, 1]) for (const b of [-1, 1]) K.beam(g, [a * .66, -.3, b * .36], [a * .66, 1.5, b * .36], .14, o.wood); K.roof(g, { y: 1.5, w: 1.4, d: .85, h: .85, ridge: 'x', ...o.lo, courses: 2, wall: o.wall, wood: o.wood, over: .25, gable: .18 }); for (const m of [-1, 1]) g.box(m * .58, .1, -.5, .07, .75, .6, C.plank, m * .4) });
  patch(g, o, -.6, .5, .85, 3.3, o.clime.road);
  // the old yew: dark, wide and heavy, on a red trunk
  on(g, o, 1.75, -1.15, .3, () => { g.cyl(0, -.3, 0, .32, .22, 1.2, 6, '#7a4634', 0); g.cyl(0, .75, 0, .75, 1.15, .5, 8, '#2c4a35', 0); g.cyl(0, 1.25, 0, 1.15, .8, .75, 8, '#345640', 0); g.cyl(0, 2, 0, .8, .1, 1, 8, '#3f644a'); g.cyl(-.75, .95, .5, .42, .62, .4, 6, '#2c4a35', 0); g.cyl(-.75, 1.35, .5, .62, .12, .8, 6, '#3f644a'); if (o.snow) g.cyl(0, 2.4, 0, .66, 0, .85, 8, '#eef3f4') });
  // headstones, a little crooked, mossed on top
  for (const [x, z, k] of [[-2.1, .95, 0], [-1.45, .35, 1], [.35, .8, 0], [1.15, 1, 2], [-2.2, -.75, 2], [-1.4, -1.35, 0], [-.25, -1.5, 1], [.45, -.6, 0]]) { const t = (r() - .5) * .24, h = .62 + r() * .28, c = r() < .5 ? C.stoneDark : '#a8a59c'; on(g, o, x, z, (r() - .5) * .35, () => {
    if (k === 1) { K.beam(g, [0, -.2, 0], [t, 1.15, 0], .15, C.pale, 1); K.beam(g, [-.32 + t * .7, .78 - t * .3, 0], [.32 + t * .7, .78 + t * .3, 0], .14, C.pale, 1); return }
    const w = k ? .3 : .24, p = [[-w, -.2], [w, -.2], [w + t * h, h * .75], [t * h, h + .08], [-w + t * h, h * .75]], F = i => [p[i][0], p[i][1], .08], N = i => [p[i][0], p[i][1], -.08]; for (let i = 1; i < 4; i++) { g.tri(F(0), F(i), F(i + 1), c); g.tri(N(0), N(i + 1), N(i), c) } for (let i = 1; i < 5; i++) { const n = (i + 1) % 5; g.quad(F(i), N(i), N(n), F(n), i === 2 || i === 3 ? moss : c) } }) ;
    if (k !== 1) patch(g, o, x, z + .42, .5, .62, k ? C.earth : moss, .07) }
} });

// striped round tent
const pavilion = (g, R, H, h, col, flag, n = 10) => {
  const p = (i, q, y) => { const a = (i + .5) / n * TAU; return [Math.sin(a) * q, y, Math.cos(a) * q] };
  for (let i = 0; i < n; i++) { const c = i % 2 ? C.cloth : col, c2 = i % 2 ? col : C.cloth, j = i + 1, q = i === n - 1; if (q) { flat(g, C.soot, p(i, R * .96, -.3), p(j, R * .96, -.3), p(j, R * .96, H), p(i, R * .96, H)); g.tri(p(i, R, -.3), [...p(i + .35, R, -.3)], p(i, R, H), c); g.tri(p(j - .35, R, -.3), p(j, R, -.3), p(j, R, H), c) } else g.quad(p(i, R, -.3), p(j, R, -.3), p(j, R, H), p(i, R, H), c);
    const E = R + .16; g.quad(p(i, E, H - .02), p(j, E, H - .02), p(j, R * .45, H + h * .5), p(i, R * .45, H + h * .5), c); g.tri(p(i, R * .45, H + h * .5), p(j, R * .45, H + h * .5), [0, H + h, 0], c); flat(g, c2, p(i, E, H), p(i + .5, E, H - .3), p(j, E, H)) }
  pennant(g, 0, H + h - .1, 0, .75, flag);
};
const booth = (g, w, H, h, col, flag) => {
  g.box(0, -.3, 0, w, H + .3, w, C.cloth); const a = w / 2, e = a + .16; for (let f = 0; f < 4; f++) { for (const s of [-.33, .33]) K.strip(g, f, a + .025, s * w, -.2, s * w, H, w * .17, col); K.at(g, 0, 0, 0, f * Math.PI / 2, () => { for (let i = 0; i < 4; i++) { const u = -1 + i / 2, v = u + .5, c = i % 2 ? col : C.cloth, m = .42; g.quad([u * e, H, e], [v * e, H, e], [v * m * a, H + h * .55, m * a], [u * m * a, H + h * .55, m * a], c); flat(g, i % 2 ? C.cloth : col, [u * e, H, e], [(u + v) / 2 * e, H - .26, e], [v * e, H, e]) } g.tri([-.42 * a, H + h * .55, .42 * a], [.42 * a, H + h * .55, .42 * a], [0, H + h, 0], col) }) }
  g.tri([-.35, -.2, a + .05], [.35, -.2, a + .05], [0, H * .9, a + .05], C.soot); pennant(g, 0, H + h - .1, 0, .7, flag);
};
const stand = (g, col, goods) => { g.box(0, -.2, 0, 1.5, .85, .6, C.plank); for (const a of [-.7, .7]) for (const b of [[.42, 1.48], [-.42, 1.8]]) g.box(a, -.2, b[0], .08, b[1] + .2, .08, C.timber); for (let i = 0; i < 4; i++) { const u = -.88 + i * .44, c = i % 2 ? C.cloth : col, q = [[u, 1.45, .75], [u + .44, 1.45, .75], [u + .44, 1.95, -.6], [u, 1.95, -.6]]; flat(g, c, ...q); g.quad([u, 1.25, .75], [u + .44, 1.25, .75], q[1], q[0], i % 2 ? col : C.cloth) } goods.forEach((c, i) => g.box((i - 1) * .46, .65, 0, .36, .16, .46, c)) };

ART.add('fairground', { age: 2, w: 9, d: 7, budget: 1200, draw(g, o) {
  const { r } = o, s = Math.floor(r() * 5), c = i => FAIR[(s + i) % 5];
  patch(g, o, 0, .9, 7.6, 3.6, o.clime.road);
  on(g, o, -2.6, -1.4, .35, () => pavilion(g, 1.65, 1.7, 1.9, c(0), c(1), 12));
  on(g, o, 3, -1.75, -.2, () => booth(g, 2, 1.6, 1.6, c(2), c(0)));
  on(g, o, -3.35, 2.1, .8, () => pavilion(g, .85, 1.25, 1.15, c(4), c(3), 8));
  // the stage: painted backcloth with a sun, curtains, two steps
  const sy = high(o, 3, 2) + .55; K.at(g, .35, 0, -1.7, 0, () => { g.box(0, o.base, 0, 2.6, sy - o.base, 1.8, C.plank); K.strip(g, 0, .92, -1.3, sy - .2, 1.3, sy - .2, .22, c(0)); g.box(0, o.base, 1.1, .8, sy - .28 - o.base, .4, C.log);
    for (const m of [-1.25, 1.25]) g.box(m, sy, -.75, .13, 2.5, .13, o.wood); flat(g, '#7fb3c4', [-1.2, sy, -.75], [1.2, sy, -.75], [1.2, sy + 2.2, -.75], [-1.2, sy + 2.2, -.75]);
    g.tri([-1.1, sy, -.7], [.5, sy, -.7], [-.35, sy + .95, -.7], '#5d8a3c'); g.tri([-.3, sy, -.67], [1.1, sy, -.67], [.5, sy + .7, -.67], '#7ba34a'); K.at(g, .25, sy + 1.4, -.7, 0, () => { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, b = a + .785; g.tri([0, 0, 0], [Math.cos(a) * .36, Math.sin(a) * .36, 0], [Math.cos(b) * .36, Math.sin(b) * .36, 0], '#ffc84a') } });
    for (const m of [-1, 1]) { g.box(m * 1.02, sy, -.58, .36, 2.1, .14, c(0)); pennant(g, m * 1.25, sy + 2.45, -.75, .5, c(1 + m)) } for (let i = 0; i < 4; i++) flat(g, i % 2 ? C.cloth : c(0), [-1.3 + i * .65, sy + 2.3, -.45], [-.975 + i * .65, sy + 1.8, -.45], [-.65 + i * .65, sy + 2.3, -.45]);
    K.barrel(g, -.45, -.1, .5, sy); g.box(.5, sy, 0, .3, .3, .3, c(3)) });
  on(g, o, -.9, 2.35, 0, () => stand(g, c(1), ['#c8452f', '#e2a832', '#5d8a3c'])); on(g, o, 1.25, 2.35, 0, () => stand(g, c(3), ['#d9a066', '#8c5a3c', '#ead9b4'])); on(g, o, 3.5, 1.4, -1.2, () => stand(g, c(0), ['#7a4a8c', '#3f7f9c', '#d06a86']));
  bench(g, o, -.35, .35, 0, 1.1); bench(g, o, 1.15, .35, 0, 1.1);
  // bunting from the big tent across to a striped pole, then the booth
  const px = .3, pz = .95, y = o.H(px, pz); for (let i = 0; i < 5; i++) g.box(px, y - .2 + i * .76, pz, .15, .76, .15, i % 2 ? C.cloth : c(0)); pennant(g, px, y + 3.55, pz, .6, c(2));
  bunting(g, [px, y + 3.5, pz], [-2.6, o.H(-2.6, 0) + 3.1, -1.1], 7, .5); bunting(g, [px, y + 3.5, pz], [3, o.H(3, 0) + 2.9, -1.5], 7, .5); bunting(g, [px, y + 3.5, pz], [-3.35, o.H(-3.35, 0) + 2.3, 2.1], 7, .4);
} });

ART.add('guildhall', { age: 2, w: 6, d: 8, budget: 1300, draw(g, o) {
  const { r } = o, w = 4.9, d = 6.8, y = high(o, 5.4, 7.4) + .22, st = o.stone, wd = o.wood, R = o.hi, G = 1.95, F1 = 1.75, F2 = 1.5, h = 4, z = -.2, plaster = o.wall;
  K.at(g, 0, 0, z, 0, () => {
    g.box(0, o.base, 0, w + .3, y - o.base, d + .3, C.stoneDark); g.box(0, o.base, d / 2 + .3, 2.4, y - .12 - o.base, .5, C.pale);
    // stone arches below, open like a market hall, with a lit wall behind
    g.box(0, y, -.6, w - 1, G, d - 1.6, C.pale); arcade(g, 0, d / 2, -w / 2 + .2, w / 2 - .2, 3, y, 1.05, G, .4, .4, st); for (const f of [1, 3]) arcade(g, f, w / 2, -d / 2 + .2, d / 2 - .2, 4, y, 1.05, G, .4, .4, st); fbox(g, 2, d / 2, 0, y, w, G, .3, st);
    lancet(g, 0, 0, y, d / 2 - 1.4, 1, 1.6, wd, 0); for (const m of [-1, 1]) K.sack(g, m * 1.45, d / 2 - .8, y, 1.4); K.crate(g, 1.5, d / 2 - 1.15, .5, y); K.barrel(g, -1.6, d / 2 - 1.15, .65, y);
    // two jettied framed floors
    const y1 = y + G, y2 = y1 + F1, W = w + .3, D = d + .3, W2 = w + .55, D2 = d + .6, top = y2 + F2;
    K.framed(g, W, y1, D, F1, plaster, wd, { studs: 1.25, brace: 0, mid: 0, t: .15 }); K.framed(g, W2, y2, D2, F2, plaster, wd, { studs: 1.3, brace: 1, mid: 0, t: .15 });
    for (const [a, b, c] of [[W, D, y1], [W2, D2, y2]]) g.box(0, c - .13, 0, a + .12, .2, b + .12, wd);
    for (let i = 0; i < 5; i++) { const s = -1.92 + i * .96; g.box(s, y1 - .3, d / 2 + .06, .16, .3, .24, C.gold) }
    // carved panels: crosses in the front frame, bands of colour under the sills
    for (const m of [-1, 1]) { const s = m * 2.05; for (const q of [-1, 1]) K.strip(g, 0, D / 2 + .035, s - q * .42, y1 + .15, s + q * .42, y1 + F1 - .15, .11, wd) } K.strip(g, 0, D / 2 + .035, -1.5, y1 + .32, 1.5, y1 + .32, .26, o.accent); K.strip(g, 0, D2 / 2 + .035, -2.5, y2 + .27, 2.5, y2 + .27, .2, o.accent);
    for (const s of [-.95, 0, .95]) g.win(0, s, y1 + .62, D / 2 + .02, .62, .85, C.pale); for (const s of [-1.35, -.45, .45, 1.35]) g.win(0, s, y2 + .5, D2 / 2 + .02, .48, .72, C.pale); for (const f of [1, 3]) for (const s of [-1.8, .6]) g.win(f, s, y1 + .55, W / 2 + .02, .55, .8, C.pale);
    // the tall roof and its show gable
    K.roof(g, { y: top, w: W2, d: D2, h, ...R, wall: plaster, over: .22, gable: .1 }); const L = D2 / 2 + .035, S = (...q) => K.strip(g, 0, L, ...q, .13, wd), hw = v => W2 / 2 * (1 - v / h);
    for (const v of [.08, 1.15, 2.2]) S(-hw(v), top + v, hw(v), top + v); for (let i = -2; i <= 2; i++) S(i * .85, top + .08, i * .85, top + Math.min(1.15, h)); for (const m of [-1, 1]) { S(m * .85, top + .1, m * 1.7, top + 1.1); S(m * .55, top + 1.2, 0, top + 2.15); S(m * .55, top + 1.2, m * 1.05, top + 2.1); S(m * .5, top + 2.25, 0, top + 3.2); for (const f of [1]) K.beam(g, [m * (W2 / 2 + .2), top - .18, L + .12], [0, top + h + .12, L + .12], .17, C.gold) }
    g.win(0, 0, top + .35, L + .01, .55, .6, C.pale); K.at(g, 0, 0, 0, 0, () => { for (const q of [-1, 1]) K.strip(g, 2, L, q * 1.3, top + .1, q * .5, top + 1.7, .13, wd); K.strip(g, 2, L, 0, top, 0, top + h * .9, .14, wd); for (const q of [-1.3, 1.3]) g.win(2, q, y2 + .5, D2 / 2 + .02, .5, .72, C.pale); K.strip(g, 2, L, -1.3, top + 1.7, 1.3, top + 1.7, .14, wd) });
    g.box(0, top + h, L + .05, .14, .8, .14, C.gold);
    // dormers
    for (const m of [-1, 1]) for (const q of [-1.9, .5]) K.at(g, m * 1.85, top + .55, q, m * Math.PI / 2, () => { g.box(0, 0, 0, .9, .9, 1, plaster); g.gable(0, .9, -.25, .9, .65, 1.4, R.color, plaster, false, .14); g.win(0, 0, .2, .5, .42, .5, wd) });
    // lantern turret
    const ty = top + h - .5; K.at(g, 0, 0, -.7, 0, () => { g.box(0, ty, 0, 1, 1, 1, wd); g.box(0, ty + 1, 0, .8, .7, .8, plaster); for (let f = 0; f < 4; f++) g.win(f, 0, ty + 1.12, .4, .34, .42, wd); g.cyl(0, ty + 1.7, 0, .75, .4, .35, 8, R.color, 0); g.cyl(0, ty + 2.05, 0, .4, 0, 1.3, 8, R.color); g.ball(0, ty + 3.3, 0, .17, C.gold) });
    // gilded sign: a merchant's scales on a round board
    const zz = D / 2 + .9; K.beam(g, [1.75, y1 + .15, D / 2], [1.75, y1 + .15, zz], .1, C.iron, 1); K.log(g, 1.75, y1 - .42, zz - .42, .09, .44, 0, C.timber, C.gold, 8);
    for (const m of [-1, 1]) { const f = m > 0 ? 1 : 3, L = m > 0 ? 1.82 : -1.68, t = m * -(zz - .42); K.strip(g, f, m * L, t - .26, y1 - .3, t + .26, y1 - .3, .07, C.timber); K.strip(g, f, m * L, t, y1 - .68, t, y1 - .16, .07, C.timber); for (const q of [-.22, .22]) K.strip(g, f, m * L, t + q - .11, y1 - .5, t + q + .11, y1 - .5, .11, C.timber) }
  });
} });

ART.add('festival-green', { age: 1, w: 8, d: 8, budget: 700, draw(g, o) {
  const { r } = o, px = -.9, pz = .7, s = Math.floor(r() * 5), c = i => FAIR[(s + i) % 5], y = o.H(px, pz), H = 5.6;
  // ring worn by the dancers
  const n = 14, q = (i, R) => { const a = i / n * TAU, x = px + Math.sin(a) * R, z = pz + Math.cos(a) * R; return [x, o.H(x, z) + .05, z] }; for (let i = 0; i < n; i++) g.quad(q(i, 2.35), q(i + 1, 2.35), q(i + 1, 1.35), q(i, 1.35), o.clime.road);
  // maypole
  for (let i = 0; i < 7; i++) g.cyl(px, y - .3 + i * .85, pz, .16 - i * .008, .152 - i * .008, .85, 5, i % 2 ? c(0) : C.cloth, 0);
  g.cyl(px, y + H - .55, pz, .55, .7, .18, 7, C.leafDark, 0); g.cyl(px, y + H - .37, pz, .7, .2, .28, 7, '#e88aa0', 0); pennant(g, px, y + H, pz, .75, c(1));
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .2, x = Math.sin(a), z = Math.cos(a), P = (R, h, m) => [px + x * R + z * m, y + h, pz + z * R - x * m], b = q(a / TAU * n, 1.85); flat(g, c(i), P(.6, H - .5, -.07), P(.6, H - .5, .07), P(1.05, H * .5, .1), P(1.05, H * .5, -.1)); flat(g, c(i), P(1.05, H * .5, -.1), P(1.05, H * .5, .1), [b[0] + z * .1, b[1] + .2, b[2] - x * .1], [b[0] - z * .1, b[1] + .2, b[2] + x * .1]) }
  // spreading oak
  const T = o.clime.trees, ox = 2.1, oz = -2.05; on(g, o, ox, oz, r() * 6, () => { g.cyl(0, -.3, 0, .42, .26, 1.7, 7, '#5d4431', 0); for (const a of [.4, 2.6]) K.beam(g, [0, 1.1, 0], [Math.cos(a) * 1, 2.1, Math.sin(a) * 1], .2, '#5d4431'); [[0, 3.4, 0, 1.4, 0], [1, 2.6, .5, 1.05, 1], [-1, 2.65, .5, 1.05, 2], [0, 2.6, -1, 1.05, 0]].forEach(([a, b, e, R, k]) => g.ball(a, b, e, R, T[k], .8)) });
  // bunting from the oak to two poles
  const pole = (x, z) => { g.box(x, o.H(x, z) - .2, z, .11, 2.9, .11, o.wood); return [x, o.H(x, z) + 2.65, z] }, A = [ox - 1.2, o.H(ox, oz) + 2.8, oz], P1 = pole(-3.6, -3.3), P2 = pole(3.55, 2); bunting(g, A, P1, 9, .5); bunting(g, [ox + .5, A[1], oz + 1], P2, 6, .4);
  // feast table and benches, ale
  on(g, o, 2.3, 2.95, .1, () => { g.box(0, .72, 0, 1.9, .08, .65, C.plank); for (const m of [-.7, .7]) g.box(m, -.2, 0, .1, .92, .5, C.timber); g.box(-.4, .8, 0, .4, .14, .3, '#d9a066'); g.box(.4, .8, .05, .25, .2, .25, c(0)) });
  bench(g, o, 2.2, 3.6, .1); bench(g, o, -3.5, .6, Math.PI / 2, 1.5); on(g, o, -3.1, -2.3, 0, () => { K.barrel(g, 0, 0, .8) });
} });
}
