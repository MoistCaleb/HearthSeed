// The Scholars: a wayside shrine in a walled garden, the healer's cottage among herb beds, then the stone chapel.
// All three share pale dressed stone, slate, lavender and a candle in a pointed niche, so they read as one calling.
{
const K = ART.K, LAV = '#8f6cc0', LAV2 = '#a98ad6', SAGE = '#8aa86a', HERB = '#557f38', YEW = ['#34563a', '#3d6340', '#2f4d33'], CANDLE = '#fff0c4';
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix2 = (a, b, t) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join('') };
// Pale stone that leans towards the site's own stone, and slate that leans towards the site's roofs
const look = o => ({ lime: mix2('#dcd0b4', o.stone, .3), light: mix2('#eee4cb', o.stone, .12), dark: mix2(K.C.stoneDark, o.stone, .3), slate: mix2(pick(o.r, ['#5f6b78', '#6a7480', '#59687a']), o.tint, .14) });
const blooms = o => o.clime === undefined || o.snow ? [LAV2, '#f4f0ff', '#d86a7c'] : pick(o.r, [[LAV2, '#f2d25a', '#f6efe2'], [LAV2, '#e2664f', '#f6efe2'], [LAV2, '#f0a2b8', '#f2d25a']]);
// Something that glows at night, any polygon (fan), facing the way its points turn
const glow = (g, ...p) => { for (let i = 1; i < p.length - 1; i++) for (const q of [p[0], p[i], p[i + 1]]) g.v(g.w, q) };
const fan = (g, h, ...p) => { for (let i = 1; i < p.length - 1; i++) g.tri(p[0], p[i], p[i + 1], h) };
// Pointed shape facing +z: sill y, straight height h, point p above that
const point = (x, y, z, w, h, p) => [[x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x, y + h + p, z], [x - w / 2, y + h, z]];
const lancet = (g, x, y, z, w, h, light, bar = 1) => { const p = w * .95; fan(g, light, ...point(x, y - .09, z + .025, w + .2, h + .1, p + .16)); glow(g, ...point(x, y, z + .05, w, h, p)); if (bar) K.strip(g, 0, z + .075, x, y, x, y + h + p * .8, .05, light) };
// Two-step buttress against a wall facing +z, with sloped tops. 16 triangles
const buttress = (g, x, z, y0, h, w, dep, c, light) => { const st = (a, b, top, up) => { const l = x - w / 2, r = x + w / 2; g.quad([l, y0, z + b], [r, y0, z + b], [r, top, z + b], [l, top, z + b], c); g.quad([l, top, z + b], [r, top, z + b], [r, top + up, z + a], [l, top + up, z + a], light); g.quad([r, y0, z + b], [r, y0, z + a], [r, top + up, z + a], [r, top, z + b], c); g.quad([l, y0, z + a], [l, y0, z + b], [l, top, z + b], [l, top + up, z + a], c) }; st(dep * .55, dep, h * .55, .28); st(0, dep * .55, h, .34) };
// Low garden wall that follows the ground, with an overhanging cap. 18 triangles, 10 when its ends are hidden
const wall = (g, o, x0, z0, x1, z1, h, c, light, ends = 1, t = .26) => { const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, ya = o.H(x0, z0) + h, yb = o.H(x1, z1) + h;
  const run = (t, lo, hi, e, c, top) => { const P = (s, m, y) => [(s ? x1 : x0) + ux * (s ? e : -e) - uz * m * t / 2, y === null ? o.base : (s ? yb : ya) + y, (s ? z1 : z0) + uz * (s ? e : -e) + ux * m * t / 2]; g.quad(P(0, 1, lo), P(1, 1, lo), P(1, 1, hi), P(0, 1, hi), c); g.quad(P(1, -1, lo), P(0, -1, lo), P(0, -1, hi), P(1, -1, hi), c); if (ends) { g.quad(P(1, 1, lo), P(1, -1, lo), P(1, -1, hi), P(1, 1, hi), c); g.quad(P(0, -1, lo), P(0, 1, lo), P(0, 1, hi), P(0, -1, hi), c) } if (top) g.quad(P(0, 1, hi), P(1, 1, hi), P(1, -1, hi), P(0, -1, hi), c) };
  run(t, null, 0, 0, c, 0); run(t + .12, -.02, .1, .03, light, 1) };
const post = (g, o, x, z, h, c, light) => { const y = o.H(x, z); g.box(x, o.base, z, .36, y + h - o.base, .36, c); g.cyl(x, y + h, z, .32, 0, .26, 4, light) };
// Flat paving that follows the ground
const slab = (g, o, x, z, w, d, c) => { const P = (u, v) => [x + u, o.H(x + u, z + v) + .06, z + v]; g.quad(P(-w / 2, d / 2), P(w / 2, d / 2), P(w / 2, -d / 2), P(-w / 2, -d / 2), c) };
const tuft = (g, o, x, z, r, h, c, y = o.H(x, z)) => g.cyl(x, y - .04, z, r, 0, h, 4, c);
const candle = (g, x, y, z, h = .2) => { g.cyl(x, y, z, .07, .06, h, 4, CANDLE, 0); g.cyl(x, y + h - .02, z, .065, 0, .2, 4, K.C.flame) };
const cross = (g, x, y, z, h, c, t = .1) => { g.box(x, y, z, t, h, t, c); g.box(x, y + h * .55, z, h * .62, t, t * .9, c) };
const yew = (g, o, x, z, s) => { const y = o.H(x, z); g.cyl(x, y - .3, z, .16 * s, .13 * s, .9 * s, 5, '#5a4030', 0); g.cyl(x, y + .42 * s, z, .62 * s, .8 * s, .28 * s, 6, YEW[2], 0); g.cyl(x, y + .7 * s, z, .8 * s, .4 * s, .75 * s, 6, YEW[0]); g.cyl(x + .06 * s, y + 1.2 * s, z, .64 * s, .28 * s, .7 * s, 6, YEW[1]); g.cyl(x - .03 * s, y + 1.72 * s, z + .04 * s, .46 * s, 0, 1 * s, 6, YEW[0], 0) };

// ---- 1: a stepped shrine under a slate gable, in a walled garden with a yew
ART.add('scholar-1', { age: 1, w: 4.4, d: 7.4, budget: 500, draw(g, o) {
  const { r } = o, c = look(o), F = blooms(o), m = r() < .5 ? 1 : -1, z = -1.25, W = 2.02, zb = -3.45, zf = 3.35;
  wall(g, o, -W - .13, zb, W + .13, zb, .62, c.lime, c.light); for (const s of [-1, 1]) { wall(g, o, s * W, zb + .1, s * W, zf - .1, .62, c.lime, c.light, 0); wall(g, o, s * (W + .13), zf, s * .8, zf, .62, c.lime, c.light); post(g, o, s * .72, zf, .95, c.lime, c.light) }
  for (let i = 0; i < 4; i++) slab(g, o, (i % 2 ? .06 : -.06), 2.95 - i * .72, .8, .58, c.light);
  // three steps, then the shrine itself
  [[2.75, 2.5, .26], [2.3, 2.05, .48], [1.9, 1.65, .7]].forEach(([w, d, y], i) => g.box(0, i ? .2 : o.base, z, w, i ? y - .2 : y - o.base, d, i % 2 ? c.lime : c.light));
  const y = .7, H = 1.85; g.box(0, y, z - .22, 1.4, H, .9, c.lime); for (const s of [-1, 1]) g.box(s * .58, y, z + .5, .24, H, .24, c.light);
  g.box(0, y, z + .36, .86, .42, .34, c.light); fan(g, c.light, ...point(0, y + .4, z + .25, .9, .86, .5)); glow(g, ...point(0, y + .44, z + .275, .7, .8, .4));
  g.cyl(0, y + .42, z + .4, .16, .08, .5, 4, '#fbf6ea', 0); g.cyl(0, y + .9, z + .4, .11, 0, .24, 4, '#fbf6ea', 0);
  g.box(0, y + H, z, 1.6, .16, 1.4, c.light);
  K.roof(g, { y: y + H + .16, z, w: 1.42, d: 1.3, h: 1.2, style: 'slate', color: c.slate, courses: 3, over: .27, gable: .14, wall: c.lime });
  cross(g, 0, y + H + 1.36, z + .55, .78, c.light, .13);
  candle(g, -.95, .48, z + .85, .26); candle(g, .97, .48, z + .82, .2);
  yew(g, o, m * 1.2, -2.6, 1.2);
  // flower beds either side of the path
  for (const s of [-1, 1]) { slab(g, o, s * 1.2, 1.9, .95, 2.1, K.C.mud); for (let i = 0; i < 12; i++) { const k = i >> 1, q = i % 2; tuft(g, o, s * (.98 + q * .45) + r() * .08, 2.75 - k * .34, .19, (q ? .5 : .36) + r() * .08, q ? (k % 2 ? LAV : HERB) : k % 2 ? HERB : F[(k >> 1) % 3]) } }
} });

// ---- 2: the healer's cottage, all purple and green in front
ART.add('scholar-2', { age: 1, w: 4.4, d: 7.4, budget: 900, draw(g, o) {
  const { r } = o, c = look(o), m = r() < .5 ? 1 : -1, w = 3.3, d = 2.7, z = -1.95, H = 1.75, y = .3, sage = mix2(mix2(o.wall, '#f4f1e2', .55), '#a3c07e', .32), h = 1.75, paint = '#7657a6';
  K.at(g, 0, 0, z, 0, () => {
    K.footing(g, o, w, d, y, c.dark); K.framed(g, w, y, d, H, sage, o.wood, { studs: 1.1 });
    K.roof(g, { y: y + H, w, d, h, ridge: 'x', ...o.lo, wall: sage, wood: o.wood, over: .32, gable: .2 });
    K.at(g, 0, y, 0, 0, () => { for (const s of [-1, 1]) g.win(0, s * 1.08, .6, d / 2 + .02, .44, .55, paint); g.win(m > 0 ? 1 : 3, 0, .6, w / 2 + .02, .44, .55, paint); g.win(2, .55, .6, d / 2 + .02, .44, .55, paint) });
    K.at(g, 0, y, 0, 0, () => g.door(0, 0, d / 2 + .02, paint));
    K.chimney(g, -m * 1.05, -.5, 1.8, y + H + h + .4, c.lime, .5);
  });
  // porch: two posts and a steep little gable
  const pz = z + d / 2 + .5; g.box(0, o.base, pz, 1.35, .22 - o.base, 1, c.light); for (const s of [-1, 1]) g.box(s * .56, .2, pz + .38, .13, 1.42, .13, o.wood);
  K.roof(g, { y: 1.6, z: pz - .1, w: 1.24, d: 1.1, h: .85, ...o.lo, courses: 2, over: .2, gable: .1, wall: sage, wood: o.wood });
  // bundles drying in the porch
  for (let i = -1; i < 2; i++) g.cyl(i * .3, 1.24, pz + .5, .02, .13, .38, 4, i ? LAV2 : SAGE);
  // raised beds each side of the path
  const beds = [[-1, 1.05], [1, 1.05], [-1, 2.55], [1, 2.55]], cols = [[LAV, LAV2], [SAGE, HERB], ['#e8cf5c', HERB], [LAV2, LAV]];
  for (let i = 0; i < 4; i++) slab(g, o, i % 2 ? .05 : -.05, .85 + i * .72, .66, .58, c.light);
  beds.forEach(([s, bz], i) => { const skip = s === m && i > 1, x = s * 1.2, y0 = o.H(x, bz); if (skip) return; const D = 1.25; g.box(x, y0 - .3, bz, 1.3, .52, D, K.C.plank); g.box(x, y0 + .1, bz, 1.14, .15, D - .16, K.C.mud);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) { const q = cols[(i + a) % 4]; g.cyl(x - .42 + b * .28, y0 + .24, bz + (a - 1) * .37, .19, 0, q[0] === LAV || q[0] === LAV2 ? .52 : .36, 4, q[b % 2]) } });
  // the last quarter: bee skeps on a bench, and a drying rack behind
  { const x = m * 1.3, bz = 2.75, y0 = o.H(x, bz); g.box(x, y0 - .2, bz, 1.25, .58, .5, K.C.plank); for (const s of [-1, 1]) { const u = x + s * .32; g.cyl(u, y0 + .38, bz, .25, .27, .22, 7, K.C.straw, 0); g.cyl(u, y0 + .6, bz, .25, .17, .2, 7, '#c9a24c', 0); g.cyl(u, y0 + .8, bz, .17, 0, .14, 7, K.C.straw, 0); K.strip(g, 0, bz + .27, u - .06, y0 + .45, u + .06, y0 + .45, .1, K.C.soot) } }
  { const x = m * 1.25, bz = 2.02, y0 = o.H(x, bz); for (const s of [-1, 1]) K.beam(g, [x + s * .6, y0 - .2, bz], [x + s * .6, y0 + 1.3, bz], .1, o.wood); for (const q of [.75, 1.24]) K.beam(g, [x - .7, y0 + q, bz], [x + .7, y0 + q, bz], .07, o.wood); for (let i = 0; i < 4; i++) for (const q of [.4, .88]) g.cyl(x - .42 + i * .28, y0 + q, bz, .02, .12, .34, 4, [LAV, '#b9a95a', SAGE][(i + (q > .5)) % 3]) }
  for (const s of [-1, 1]) { wall(g, o, s * 2.02, 3.45, s * .72, 3.45, .5, c.lime, c.light); post(g, o, s * .66, 3.45, .8, c.lime, c.light) }
} });

// ---- 3: the chapel
ART.add('scholar-3', { age: 2, w: 4.4, d: 7.4, budget: 1300, draw(g, o) {
  const { r } = o, c = look(o), F = blooms(o), m = r() < .5 ? 1 : -1, W = 3.1, zf = 2.55, zb = -1.35, L = zf - zb, nz = (zf + zb) / 2, T = 3.3, R = 2.3, CW = 2.3, cb = -3.45, CL = zb - cb, cz = (zb + cb) / 2, CT = 2.5, CR = 1.65, door = mix2(o.accent, '#5a3322', .35);
  K.at(g, 0, 0, nz, 0, () => { K.footing(g, o, W, L, .4, c.dark) }); K.at(g, 0, 0, cz, 0, () => K.footing(g, o, CW, CL, .4, c.dark));
  g.box(0, .4, nz, W, T - .4, L, c.lime); g.box(0, .4, cz, CW, CT - .4, CL, c.lime);
  K.roof(g, { y: T, z: nz, w: W, d: L, h: R, style: 'slate', color: c.slate, courses: 5, over: .3, gable: -.2 });
  K.roof(g, { y: CT, z: cz + .1, w: CW, d: CL, h: CR, style: 'slate', color: c.slate, courses: 4, over: .26, gable: -.1 });
  // stone gables standing proud of the slates
  const gab = (z, w, y, h, f) => { const s = w / 2, k = Math.hypot(s, h); f > 0 ? g.tri([-s, y, z], [s, y, z], [0, y + h, z], c.lime) : g.tri([s, y, z], [-s, y, z], [0, y + h, z], c.lime); for (const q of [-1, 1]) K.beam(g, [q * (s + .2), y - .02, z - f * .13], [0, y + h + .24, z - f * .13], .34, c.light); };
  gab(zf, W, T, R, 1); gab(zb, W, T, R, -1); gab(cb, CW, CT, CR, -1); cross(g, 0, CT + CR + .3, cb + .13, .7, c.light, .12);
  // buttresses and lancets down each side
  for (const s of [-1, 1]) { K.at(g, s * W / 2, 0, nz, s * Math.PI / 2, () => { for (const q of [-1.7, 0, 1.7]) buttress(g, q, 0, o.base, 2.6, .36, .58, c.lime, c.light); for (const q of [-.85, .85]) lancet(g, q, 1.1, 0, .5, 1.25, c.light) });
    K.at(g, s * CW / 2, 0, cz, s * Math.PI / 2, () => lancet(g, 0, 1, 0, .38, .8, c.light)); buttress(g, s * (W / 2 - .18), zf, o.base, 2.6, .36, .46, c.lime, c.light) }
  K.at(g, 0, 0, cb, Math.PI, () => { for (const q of [-1, 0, 1]) lancet(g, q * .56, 1.05, 0, .32, q ? .85 : 1.2, c.light, 0) });
  // west front: steps, arched door in two orders, rose window
  g.box(0, o.base, zf + .45, 1.9, .16 - o.base, .8, c.light); g.box(0, 0, zf + .3, 1.6, .32, .5, c.lime);
  fan(g, c.light, ...point(0, .32, zf + .03, 1.5, 1.3, .95)); fan(g, c.dark, ...point(0, .32, zf + .055, 1.16, 1.27, .76)); fan(g, door, ...point(0, .32, zf + .08, .92, 1.24, .62)); for (const q of [.7, 1.3]) K.strip(g, 0, zf + .105, -.42, q, .42, q, .07, K.C.iron); K.strip(g, 0, zf + .105, 0, .32, 0, 2.1, .04, K.C.iron);
  const ry = T + .55, ring = (R, z, n = 12) => Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * 6.2832; return [Math.cos(a) * R, ry + Math.sin(a) * R, z] }), A = ring(.66, zf + .03), B = ring(.52, zf + .06);
  fan(g, c.light, ...A); const mid = [0, ry, zf + .06], jew = [o.accent, LAV, '#e2b344']; for (let i = 0; i < 12; i++) { const p = B[i], q = B[(i + 1) % 12]; if (i % 2) g.tri(mid, p, q, jew[(i >> 1) % 3]); else glow(g, mid, p, q) } fan(g, c.light, ...ring(.15, zf + .09, 6));
  // bell-cote on the front apex
  const by = T + R - .25, bz = zf - .2; g.box(0, by, bz, 1.3, .6, .56, c.lime); g.box(0, by + .6, bz, 1.5, .12, .72, c.light); for (const s of [-1, 1]) g.box(s * .55, by + .72, bz, .2, 1.1, .44, c.lime); g.box(0, by + 1.82, bz, 1.46, .12, .62, c.light);
  K.roof(g, { y: by + 1.94, z: bz, w: 1.28, d: .5, h: .72, style: 'slate', color: c.slate, courses: 2, over: .14, gable: .08, wall: c.lime }); cross(g, 0, by + 2.72, bz, .66, K.C.gold, .1);
  g.box(0, by + 1.5, bz, .9, .12, .13, o.wood); [[.95, .32, .29, .1, '#e3b550'], [1.05, .26, .19, .3, '#b9832f'], [1.35, .19, .1, .16, '#d29c3e']].forEach(([y, a, b, h, q]) => g.cyl(0, by + y, bz, a, b, h, 8, q)); g.box(0, by + .84, bz, .1, .14, .1, K.C.iron);
  K.strip(g, 0, zf + .03, -W / 2, 2.98, W / 2, 2.98, .12, c.light);
  // churchyard: yew by the chancel, a few old stones, lavender along the front
  yew(g, o, m * 1.72, -2.75, .95);
  for (const [x, z, h] of [[-m * 1.62, -2, .5], [-m * 1.7, -2.75, .62], [-m * 1.6, -3.4, .45]]) { const y = o.H(x, z); g.box(x, y - .2, z, .1, h + .2, .36, c.light, r() * .3 - .15) }
  for (const s of [-1, 1]) { wall(g, o, s * 2.1, 3.5, s * 1.1, 3.5, .36, c.lime, c.light); post(g, o, s * 1.04, 3.5, .62, c.lime, c.light); for (let i = 0; i < 6; i++) tuft(g, o, s * (1.1 + (i >> 1) * .36), i % 2 ? 3.02 : 3.2, .19, i % 2 ? .66 : .5, i % 2 ? (i % 4 > 1 ? LAV : LAV2) : F[i >> 1]) }
} });

// ---- a little shrine for the roadside
ART.add('scholar-extra', { age: 1, w: 1.6, d: 1.6, budget: 160, draw(g, o) {
  const c = look(o), F = blooms(o); g.box(0, o.base, 0, 1.3, .16 - o.base, 1.3, c.light); g.box(0, .1, -.05, .95, .24, .95, c.lime);
  g.box(0, .34, -.05, .62, 1.3, .56, c.lime); fan(g, c.light, ...point(0, .82, .255, .54, .42, .3)); glow(g, ...point(0, .9, .28, .36, .32, .22)); g.box(0, .76, .3, .56, .08, .24, c.light);
  K.roof(g, { y: 1.64, z: -.05, w: .66, d: .66, h: .5, style: 'slate', color: c.slate, courses: 1, over: .2, gable: .12, wall: c.lime }); cross(g, 0, 2.15, -.05, .5, c.light, .09);
  g.cyl(0, .84, .36, .1, .05, .26, 4, '#fbf6ea', 0); g.cyl(0, 1.08, .36, .075, 0, .15, 4, '#fbf6ea', 0); candle(g, .34, .34, .32, .16); for (let i = 0; i < 5; i++) { const a = -1 + i * .5; tuft(g, o, Math.sin(a) * .57, Math.cos(a) * .12 + .39, .12, .3, F[i % 3], .16) }
} });
}
