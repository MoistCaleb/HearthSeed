// The hearth, street life, a galleon and the town walls of the Renaissance.
{
const K = ART.K, C = K.C, PI = Math.PI, TAU = PI * 2, WET = '#5fbcc6', FOAM = '#d3f1f0', FIRE = ['#ff7a22', C.ember], HOT = '#ffdf6b', SNOW = '#eef3f6';
const LEAF = ['#5f8f45', '#4d7d3c'];
const put = (g, o, x, z, a, f) => K.at(g, x, o.H(x, z), z, a, f);
// Highest ground under a w × d patch, so slabs never sink into a slope
const high = (o, w, d) => { let m = 0; for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) m = Math.max(m, o.H(x, z)); return m };
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, '0')).join('');
const sheet = (g, a, b, c, d, h) => { g.quad(a, b, c, d, h); g.quad(d, c, b, a, h) };
const flap = (g, a, b, c, h) => { g.tri(a, b, c, h); g.tri(c, b, a, h) };
const disc = (g, y, r, n, h, o = 0) => { const A = g.ring(0, 0, r, n, o); for (let i = 1; i < n - 1; i++) g.tri([A[0][0], y, A[0][1]], [A[i][0], y, A[i][1]], [A[i + 1][0], y, A[i + 1][1]], h) };
// Eight-sided block that sits square to the streets, and a square one with sloping sides
const oct = (g, y0, y1, r, h, top = 1) => g.prism(g.ring(0, 0, r, 8, TAU / 16), y0, y1, h, top);
const taper = (g, x, y, z, w0, w1, H, h, top = 1) => K.at(g, x, y, z, PI / 4, () => g.cyl(0, 0, 0, w0 * .7071, w1 * .7071, H, 4, h, top));
const spike = (g, a, b, r, h) => { const A = g.ring(a[0], a[2], r, 3); for (let i = 0; i < 3; i++) { const p = [A[i][0], a[1], A[i][1]], q = [A[(i + 1) % 3][0], a[1], A[(i + 1) % 3][1]]; if (b[1] > a[1]) g.tri(p, q, b, h); else g.tri(q, p, b, h) } };
// Skin along a path in the x = 0 plane. P: [z, y, half-width, half-height]; bodies, necks, dolphins
const tube = (g, P, n, h, o = 0) => { const R = P.map((p, k) => { const a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nz = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, e = p[3] ?? p[2]; return i => { const t = i / n * TAU + o, s = Math.sin(t) * e; return [Math.cos(t) * p[2], p[1] + ny * s, p[0] + nz * s] } }); for (let k = 1; k < P.length; k++) for (let i = 0; i < n; i++) { const A = R[k - 1], B = R[k]; if (P[k - 1][2] < .01) g.tri(A(0), B(i + 1), B(i), h); else if (P[k][2] < .01) g.tri(A(i), A(i + 1), B(0), h); else g.quad(A(i), A(i + 1), B(i + 1), B(i), h) } };
// Side outline [z, y] pushed out across x
const slab = (g, pts, x0, x1, h, edge = h) => { const cz = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length; for (const [x, m] of [[x0, -1], [x1, 1]]) K.face(g, pts.map(p => [x, p[1], p[0]]), h, [m, 0, 0]); pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; K.face(g, [[x0, p[1], p[0]], [x1, p[1], p[0]], [x1, q[1], q[0]], [x0, q[1], q[0]]], edge, [0, (p[1] + q[1]) / 2 - cy, (p[0] + q[0]) / 2 - cz]) }) };
// Round leafy ball, 5n triangles
const bush = (g, x, y, z, r, c, n = 6) => { g.cyl(x, y - r * .85, z, r * .5, r, r * .65, n, c, 0); K.shade(g, 1.08, () => { g.cyl(x, y - r * .2, z, r, r * .75, r * .7, n, c, 0); g.cyl(x, y + r * .5, z, r * .75, 0, r * .45, n, K.snow ? SNOW : c) }) };
const berry = (g, x, y, z, r, c) => { g.cyl(x, y - r, z, r * .3, r, r, 4, c, 0); g.cyl(x, y, z, r, 0, r, 4, c) };
// Garden tub with a lip, 20 triangles; returns the height of its soil
const tub = (g, x, y, z, s, c, lip) => { taper(g, x, y, z, s * .72, s * .94, s * .7, c, 0); taper(g, x, y + s * .7, z, s * 1.08, s * 1.08, s * .16, lip); return y + s * .86 };
// Wheel facing out along x (side m): thick rim, coloured spokes. 22 triangles
const wheel = (g, m, x, y, z, r, rim, face) => { const n = 8, P = (i, s) => { const a = (i + .5) / n * TAU; return [m * (x + s), y + Math.sin(a) * r, z - m * Math.cos(a) * r] }; for (let i = 0; i < n; i++) { g.quad(P(i, .05), P(i, -.05), P(i + 1, -.05), P(i + 1, .05), rim); if (i > 0 && i < n - 1) g.tri(P(0, .05), P(i, .05), P(i + 1, .05), i % 2 ? face : rim) } };
// Teardrop flame, 3n triangles. It glows at night, so it only ever uses the fire colours
const flame = (g, x, y, z, r, h, n, lx, lz, k = 0) => { const A = g.ring(x, z, r * .66, n, k), B = g.ring(x + lx * .15, z + lz * .15, r, n, k), t = y + h * .3; for (let i = 0; i < n; i++) { const j = (i + 1) % n; g.quad([A[i][0], y, A[i][1]], [A[j][0], y, A[j][1]], [B[j][0], t, B[j][1]], [B[i][0], t, B[i][1]], i % 2 ? C.flame : HOT); g.tri([B[i][0], t, B[i][1]], [B[j][0], t, B[j][1]], [x + lx, y + h, z + lz], FIRE[(i + (k ? 1 : 0)) % 2]) } };
// Little townsperson, about 34 triangles. sit: no legs
const person = (g, x, y, z, coat, hat, { sit, a = 0, skin = '#e2ab84' } = {}) => K.at(g, x, y, z, a, () => { const b = sit ? 0 : .3; if (!sit) for (const m of [-1, 1]) g.cyl(m * .08, 0, m * .06, .06, .07, .32, 3, C.cloth, 0); g.cyl(0, b, 0, .2, .12, .42, 5, coat, 0); g.box(0, b + .4, 0, .17, .19, .17, skin); g.cyl(0, b + .57, 0, .19, .1, .06, 5, hat, 0); g.cyl(0, b + .62, 0, .12, .09, .1, 4, hat) });

// ---- the hearth: fire over falling water
ART.add('hearth-4', { age: 3, w: 3.8, d: 3.8, budget: 700, draw(g, o) {
  const y = high(o, 2.8, 2.8) + .1, st = mix(o.stone, '#f0dfc0', .35), mb = C.marble, R = 1.42;
  K.shade(g, .9, () => oct(g, o.base, y, 1.98, st)); K.shade(g, 1.04, () => oct(g, y, y + .15, 1.7, st));
  // the pool, with painted tiles round its side
  const b = y + .15, wy = b + .4; oct(g, b, b + .46, R, mb, 0);
  { const A = g.ring(0, 0, R + .1, 8, TAU / 16), B = g.ring(0, 0, R - .16, 8, TAU / 16), P = (q, h) => [q[0], b + h, q[1]]; for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; g.quad(P(A[i], .46), P(A[j], .46), P(A[j], .58), P(A[i], .58), mb); g.quad(P(A[i], .58), P(A[j], .58), P(B[j], .58), P(B[i], .58), mb); K.shade(g, .8, () => g.quad(P(B[j], .4), P(B[i], .4), P(B[i], .58), P(B[j], .58), mb)) } }
  K.at(g, 0, wy, 0, 0, () => disc(g, 0, R - .15, 8, WET, TAU / 16));
  for (let i = 0; i < 8; i++) K.at(g, 0, b, 0, i * TAU / 8, () => { const f = R * .924 + .02, c = i % 2 ? o.accent : o.tint; K.strip(g, 0, f, -.38, .24, .38, .24, .26, c); K.strip(g, 0, f + .02, -.09, .24, .09, .24, .18, C.gold) });
  // pedestal, and four copper dolphins diving round it
  taper(g, 0, wy - .1, 0, .86, .66, .95, mb, 0); taper(g, 0, wy + .8, 0, .82, .82, .1, mb);
  for (let i = 0; i < 4; i++) K.at(g, 0, wy, 0, TAU / 8 + i * TAU / 4, () => { tube(g, [[1.02, .1, 0], [.88, .16, .11], [.66, .3, .17], [.5, .58, .11], [.56, .82, .035]], 4, C.copper, PI / 4); flap(g, [0, .78, .55], [-.2, 1, .6], [.2, 1, .6], C.copperDark); flap(g, [0, .42, .7], [0, .6, .86], [0, .24, .88], C.copperDark) });
  // the upper bowl, spilling from every corner
  const u = wy + .9; g.prism(g.ring(0, 0, .3, 8, TAU / 16), u, u + .1, mb, 0); { const A = g.ring(0, 0, .3, 8, TAU / 16), B = g.ring(0, 0, .96, 8, TAU / 16), D = g.ring(0, 0, 1.02, 8, TAU / 16); for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; g.quad([A[i][0], u + .1, A[i][1]], [A[j][0], u + .1, A[j][1]], [B[j][0], u + .42, B[j][1]], [B[i][0], u + .42, B[i][1]], mb); g.quad([B[i][0], u + .42, B[i][1]], [B[j][0], u + .42, B[j][1]], [D[j][0], u + .54, D[j][1]], [D[i][0], u + .54, D[i][1]], mb) } K.at(g, 0, u + .54, 0, 0, () => { disc(g, 0, 1.02, 8, mb, TAU / 16); disc(g, .02, .86, 8, WET, TAU / 16) }) }
  for (let i = 0; i < 8; i++) K.at(g, 0, 0, 0, i * TAU / 8, () => { const e = .945, w = .1; sheet(g, [-w * .7, wy, e + .17], [w * .7, wy, e + .17], [w, u + .3, e + .1], [-w, u + .3, e + .1], FOAM); g.quad([-w, u + .3, e + .1], [w, u + .3, e + .1], [w, u + .57, e - .06], [-w, u + .57, e - .06], FOAM); });
  // the fire bowl: a turned stem, green copper and a gold rim, and the same old fire
  const t = u + .54; g.cyl(0, t, 0, .32, .14, .3, 6, mb, 0); g.cyl(0, t + .3, 0, .14, .25, .22, 6, mb, 0); g.cyl(0, t + .5, 0, .2, .64, .4, 8, C.copper, 0); g.cyl(0, t + .9, 0, .72, .72, .12, 8, C.gold); K.at(g, 0, t + 1.04, 0, 0, () => disc(g, 0, .6, 8, C.ember));
  const f = t + 1.03; flame(g, 0, f, 0, .42, 1.85, 6, .14, .06); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .4, c = Math.cos(a), s = Math.sin(a); flame(g, c * .33, f, s * .33, .2, .78 + (i * 2 % 5) * .1, 3, c * .16, s * .16, a) } K.smoke(g, 0, f + 1.95, 0);
  // clipped trees in tubs at the four corners
  for (const [i, x, z] of [[0, 1.52, 1.52], [1, -1.52, 1.52], [2, -1.52, -1.52], [3, 1.52, -1.52]]) { const h = o.H(x, z), q = tub(g, x, h - .06, z, .4, C.clay, C.pale); if (i % 2) g.cyl(x, q, z, .24, 0, .85, 5, LEAF[1]); else bush(g, x, q + .24, z, .28, LEAF[0], 5) }
} });

// ---- street furniture
ART.add('lamp-3', { age: 3, w: 1, d: 1, budget: 150, draw(g, o) {
  const y = high(o, .5, .5) + .06, p = K.late(o), i = p.iron; taper(g, 0, o.base, 0, .62, .62, y + .1 - o.base, o.stone); taper(g, 0, y + .1, 0, .42, .32, .42, C.marble); g.cyl(0, y + .52, 0, .1, .06, 1.75, 5, i, 0); g.cyl(0, y + 1.3, 0, .1, .1, .1, 4, C.gold);
  K.at(g, 0, y + 2.2, 0, 0, () => { g.cyl(0, 0, 0, .07, .13, .12, 4, C.gold); spike(g, [0, .12, 0], [0, .5, 0], .1, C.gold) });
  // two lanterns hang from curling arms
  for (const m of [-1, 1]) { K.beam(g, [m * .03, y + 1.62, 0], [m * .24, y + 2.08, 0], .06, i); K.beam(g, [m * .22, y + 2.08, 0], [m * .46, y + 1.98, 0], .06, i); K.at(g, m * .42, y + 1.4, 0, 0, () => { taper(g, 0, 0, 0, .1, .22, .07, i, 0); for (let f = 0; f < 4; f++) g.win(f, 0, .12, .11, .15, .28, i); taper(g, 0, .47, 0, .4, .06, .17, m > 0 ? o.accent : o.tint, 0) }) }
} });

// Horse facing +z, about 70 triangles
const horse = (g, c, mane, plume) => {
  tube(g, [[-.5, .82, 0], [-.44, .8, .15, .17], [.02, .74, .16, .18], [.3, .8, .15, .2], [.5, 1.16, .07, .12], [.54, 1.3, .06, .07]], 4, c, PI / 4); tube(g, [[.42, 1.34, .075], [.86, 1.1, .055]], 4, c, PI / 4); K.face(g, [[-.04, 1.15, .87], [.04, 1.15, .87], [.04, 1.05, .83], [-.04, 1.05, .83]], mane, [0, 0, 1]);
  for (const m of [-1, 1]) { for (const [z, k] of [[-.36, -.05], [.26, .07]]) { const A = g.ring(m * .1, z, .075, 3), B = g.ring(m * .1, z + k * m, .045, 3); for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; g.quad([B[i][0], -.05, B[i][1]], [B[j][0], -.05, B[j][1]], [A[j][0], .72, A[j][1]], [A[i][0], .72, A[i][1]], c) } } }
  flap(g, [0, .92, .2], [0, 1.46, .4], [0, 1.2, .27], mane); flap(g, [0, .93, -.46], [0, .3, -.66], [0, .72, -.44], mane); if (plume) spike(g, [0, 1.36, .47], [0, 1.72, .38], .06, plume);
};
ART.add('coach', { age: 3, w: 1.6, d: 3.4, budget: 350, draw(g, o) {
  const y = high(o, .9, 0) * .4, paint = o.r() < .5 ? o.tint : o.accent, white = o.r() < .5, hc = white ? '#efe6d8' : '#8a5838', mane = white ? '#b9a892' : '#3f2d24', gold = C.gold; K.at(g, 0, y, 0, 0, () => {
    K.at(g, 0, 0, -.92, 0, () => { slab(g, [[-.42, .5], [.34, .5], [.5, .78], [.55, 1.5], [-.62, 1.5], [-.58, .8]], -.44, .44, paint);
      g.box(0, 1.5, -.04, 1.02, .08, 1.3, gold); g.box(0, 1.58, -.04, .84, .1, 1.08, o.snow ? SNOW : K.shift(paint, .7)); for (const x of [-.45, .45]) for (const z of [-.62, .54]) spike(g, [x, 1.58, z], [x, 1.78, z], .07, gold);
      for (const f of [1, 3]) { const m = f === 1 ? -1 : 1; for (const s of [-.3, .3]) g.win(f, s, 1.02, .44, .3, .34, gold); K.strip(g, f, .46, -.52, .88, .52, .88, .06, gold); K.strip(g, f, .47, -.1, .69, .1, .69, .2, gold) } g.win(2, 0, 1.05, .6, .34, .28, gold);
      g.box(0, .62, -.68, .66, .34, .24, C.log);
      for (const m of [-1, 1]) { wheel(g, m, .56, .46, -.5, .46, C.timber, gold); wheel(g, m, .56, .34, .72, .34, C.timber, gold) } });
    // coachman up front with his whip, then the pair
    g.box(0, .5, -.22, .62, .42, .3, C.timber); person(g, 0, .92, -.22, o.accent === paint ? o.tint : o.accent, C.ink, { sit: 1 }); K.beam(g, [.16, 1.16, -.1], [.42, 1.95, .3], .035, C.log);
    K.beam(g, [0, .55, -.1], [0, .62, 1.2], .07, C.timber); for (const m of [-1, 1]) { K.at(g, m * .3, 0, .82, 0, () => horse(g, hc, mane, paint)); K.strip(g, m > 0 ? 1 : 3, .49, -m * 0 + (m > 0 ? .12 : -.12), 1.12, m > 0 ? -1.2 : 1.2, 1.12, .03, C.timber) } });
} });

ART.add('statue', { age: 3, w: 1.4, d: 1.4, budget: 220, draw(g, o) {
  const y = high(o, 1.1, 1.1) + .08, c = o.r() < .7 ? C.copper : '#b98a4a', dk = K.shift(c, .78), p = K.late(o), mb = mix(C.marble, o.stone, .25);
  g.box(0, o.base, 0, 1.34, y - o.base, 1.34, o.stone); g.box(0, y, 0, 1.04, .2, 1.16, mb); g.box(0, y + .2, 0, .76, .95, .92, mb); g.box(0, y + 1.15, 0, .94, .14, 1.12, mb); for (const f of [1, 3]) { K.strip(g, f, .4, -.32, y + .68, .32, y + .68, .5, p.tile); K.strip(g, f, .42, -.18, y + .68, .18, y + .68, .12, C.gold) } K.strip(g, 0, .48, -.16, y + .7, .16, y + .7, .4, C.gold);
  // a captain on a rearing horse, sword up
  K.at(g, 0, y + 1.27, -.08, 0, () => { tube(g, [[-.5, .44, 0], [-.44, .5, .17, .19], [-.08, .74, .17, .2], [.2, .98, .15, .2], [.3, 1.36, .08, .12], [.3, 1.5, .06, .08]], 5, c); tube(g, [[.2, 1.52, .075], [.6, 1.36, .055]], 4, c, PI / 4); K.face(g, [[-.05, 1.41, .61], [.05, 1.41, .61], [.05, 1.3, .59], [-.05, 1.3, .59]], dk, [0, 0, 1]);
    for (const m of [-1, 1]) { K.beam(g, [m * .12, .5, -.36], [m * .13, 0, -.22], .11, c); K.beam(g, [m * .1, .88, .24], [m * .11, .98 - m * .08, .56], .09, c); K.beam(g, [m * .11, 1 - m * .08, .54], [m * .11, .72 - m * .08, .62], .07, c) } spike(g, [0, .46, -.5], [0, 0, -.62], .09, dk); flap(g, [0, 1.62, .22], [0, 1.16, .02], [0, 1.3, .24], dk);
    const q = .92; g.cyl(0, q, -.1, .19, .14, .46, 5, c, 0); g.box(0, q + .46, -.09, .17, .19, .17, c); g.cyl(0, q + .63, -.09, .19, .07, .1, 5, dk); flap(g, [-.14, q + .42, -.2], [.14, q + .42, -.2], [0, q - .2, -.62], dk); K.beam(g, [.12, q + .36, -.08], [.36, q + .62, .06], .09, c); K.beam(g, [.35, q + .5, .05], [.5, q + 1.12, .16], .05, C.gold, 1); for (const m of [-1, 1]) K.beam(g, [m * .18, q + .06, -.08], [m * .2, q - .34, .1], .1, dk) });
} });

ART.add('topiary', { age: 3, w: 2, d: 1.4, budget: 160, draw(g, o) {
  const { r } = o, k = r() < .5 ? 1 : -1, pot = [C.clay, C.marble][Math.floor(r() * 2)], lip = pot === C.clay ? C.pale : C.gold, s = r() * .1;
  // three puffs on a stem, a clipped cone and a rabbit
  put(g, o, -.66 * k, -.2, 0, () => { const y = tub(g, 0, -.1, 0, .46, pot, lip); bush(g, 0, y + .28, 0, .32, LEAF[0], 5); bush(g, 0, y + .8 + s, 0, .25, LEAF[1], 5); g.cyl(0, y + 1.05 + s, 0, .2, 0, .32, 5, o.snow ? SNOW : LEAF[0]) });
  put(g, o, .66 * k, -.2, 0, () => { const y = tub(g, 0, -.1, 0, .46, pot, lip); for (let i = 0; i < 3; i++) K.at(g, 0, 0, 0, i * .5, () => g.cyl(0, y + i * .38, 0, .32 - i * .08, i === 2 ? 0 : .16 - i * .05, .4, 5, o.snow && i > 1 ? SNOW : LEAF[i % 2], 0)) });
  put(g, o, 0, .3, .25 * k, () => { const y = tub(g, 0, -.08, 0, .52, pot, lip), c = '#74a550'; g.cyl(0, y, 0, .24, .15, .38, 6, c, 0); g.cyl(0, y + .34, .06, .12, .17, .14, 5, c, 0); g.cyl(0, y + .48, .06, .17, .08, .14, 5, c); for (const m of [-1, 1]) spike(g, [m * .08, y + .58, .02], [m * .15, y + 1.02, -.05], .07, c); g.box(0, y + .43, .2, .06, .05, .06, C.clay) });
} });

ART.add('sundial', { age: 3, w: 1.4, d: 1.4, budget: 160, draw(g, o) {
  const y = high(o, 1, 1) + .06, st = mix(o.stone, '#f0dfc0', .4), mb = C.marble; oct(g, o.base, y, .74, st); g.cyl(0, y, 0, .4, .24, .16, 6, mb, 0); g.cyl(0, y + .16, 0, .24, .13, .32, 6, mb, 0); g.cyl(0, y + .48, 0, .13, .24, .26, 6, mb, 0);
  // a broad tilted face: numerals, a painted sun, the gold fin and a robin sitting on it
  const T = .42, c = Math.cos(T), s = Math.sin(T), P = (x, u, h = 0) => [x, y + 1.0 - u * s + h * c, u * c + h * s], n = 10, ring = (r, h) => Array.from({ length: n }, (_, i) => P(Math.cos(i / n * TAU) * r, Math.sin(i / n * TAU) * r, h)), up = [0, c, s];
  const A = ring(.6, -.1), B = ring(.6, .02), D = ring(.5, .04); for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = (i + .5) / n * TAU; K.face(g, [A[i], A[j], B[j], B[i]], C.gold, [Math.cos(a), 0, Math.sin(a)]) } K.face(g, B, C.gold, up); K.face(g, D, '#fbf4e4', up); K.face(g, ring(.6, -.1), st, [0, -1, -.1]);
  for (let i = 0; i < 9; i++) { const a = (i / 8) * PI + 0, u = Math.sin(a), x = Math.cos(a), w = .028, q = r => m => P(x * r - u * w * m, u * r * .98 + x * w * m, .06), a0 = q(.33), b0 = q(.46); K.face(g, [a0(-1), b0(-1), b0(1), a0(1)], i % 4 ? C.ink : o.accent, up) }
  K.face(g, [0, 1, 2, 3, 4, 5].map(i => P(Math.cos(i * PI / 3) * .15, -.25 + Math.sin(i * PI / 3) * .15, .06)), '#f0b43c', up); for (const m of [-1, 1]) K.face(g, [P(m * .025, -.36, .06), P(m * .025, .27, .06), P(m * .025, -.36, .56)], K.shift(C.gold, .85), [m, 0, 0]); K.face(g, [P(-.025, .27, .06), P(.025, .27, .06), P(.025, -.36, .56), P(-.025, -.36, .56)], C.gold, [0, 0, 1]); K.face(g, [P(-.025, -.36, .06), P(.025, -.36, .06), P(.025, -.36, .56), P(-.025, -.36, .56)], C.gold, [0, 0, -1]);
  const q = P(0, -.36, .56); K.at(g, 0, q[1], q[2], .5, () => { tube(g, [[-.26, .08, 0], [-.05, .08, .075], [.1, .13, .07], [.17, .16, 0]], 4, '#7a5a42', PI / 4); g.quad([-.05, .02, .09], [.05, .02, .09], [.04, .14, .165], [-.04, .14, .165], '#d9502e') });
} });

ART.add('book-stall', { age: 3, w: 2.2, d: 1.6, budget: 220, draw(g, o) {
  const y = high(o, 1.8, 1) * .5, p = K.late(o), wood = o.wood, cv = [o.accent, o.tint, '#d9a93c', '#3f6f8f', '#8e3b4a', '#efe2c4'], k = Math.floor(o.r() * 6), cl = o.r() < .5 ? o.tint : o.accent; K.at(g, 0, y, 0, 0, () => {
    for (const x of [-.92, .92]) { g.box(x, -.4, -.5, .1, 2.6, .1, wood); g.box(x, -.4, .5, .08, 2.15, .08, wood) }
    g.box(0, -.4, .18, 1.72, .98, .6, C.plank); K.block(g, [0, .72, .2], [.93, 0, 0], [0, .05, 0], [0, -.05, .38], C.log);
    // shelves of spines behind, a printed picture on the back
    g.box(0, .1, -.5, 1.76, 1.75, .12, C.timber); for (const [r, h] of [[0, .95], [1, 1.4]]) { K.strip(g, 0, -.42, -.84, h - .04, .84, h - .04, .07, C.plank); for (let i = 0; i < 8; i++) { const l = .24 + (i * 7 + r * 3 + k) % 4 * .035; K.strip(g, 0, -.4, -.73 + i * .208, h, -.73 + i * .208 + (i % 5 === 3 ? .05 : 0), h + l, .15, cv[(i * 5 + r * 2 + k) % 6]) } }
    K.strip(g, 2, .58, -.42, .66, -.42, 1.4, .6, C.cloth); K.strip(g, 2, .6, -.42, .9, -.42, 1.3, .36, p.tile); K.strip(g, 2, .58, .4, .8, .4, 1.36, .44, '#efd98f'); K.strip(g, 2, .6, .24, 1.14, .56, 1.14, .05, C.ink); K.strip(g, 2, .6, .24, 1.0, .56, 1.0, .05, C.ink);
    // on the counter: a great open book and two stacks
    for (const m of [-1, 1]) K.block(g, [m * .15 - .05, .84, .24], [.15, m * .045, 0], [-m * .01, .025, 0], [0, -.03, .2], '#fbf5e6', 'V'); K.block(g, [-.05, .79, .24], [.34, 0, 0], [0, .015, 0], [0, -.03, .23], o.accent, 'V');
    [[.6, .77, .4, .3, 0], [.62, .87, .34, .28, .3], [.59, .97, .28, .24, -.2], [-.62, .77, .4, .3, .2], [-.6, .87, .32, .26, -.15]].forEach(([x, h, w, d, a], i) => g.box(x, h, .2, w, .1, d, cv[(i * 2 + k + 1) % 6], a));
    // striped awning with a scalloped edge
    for (let i = 0; i < 6; i++) { const x0 = -1.05 + i * .35, x1 = x0 + .35, c = i % 2 ? C.cloth : cl, s = o.snow && i >= 0; K.block(g, [(x0 + x1) / 2, 2.02, .06], [.175, 0, 0], [0, .03, 0], [0, -.2, .74], c); flap(g, [x0, 1.82, .8], [(x0 + x1) / 2, 1.6, .82], [x1, 1.82, .8], c) } if (o.snow) K.block(g, [0, 2.15, -.28], [1.04, 0, 0], [0, .03, 0], [0, -.1, .36], SNOW) });
} });

ART.add('market-cross', { age: 3, w: 2.2, d: 2.2, budget: 300, draw(g, o) {
  const y = high(o, 1.8, 1.8) + .08, p = K.late(o), st = mix(o.stone, '#f0dfc0', .35), A = .78, S = 1.5, R = .56, top = S + R + .2; g.box(0, o.base, 0, 2.16, y - o.base, 2.16, st); K.shade(g, 1.06, () => g.box(0, y, 0, 1.86, .16, 1.86, st));
  K.at(g, 0, y + .16, 0, 0, () => {
    for (let f = 0; f < 4; f++) K.at(g, 0, 0, 0, f * PI / 2, () => { g.box(A - .11, 0, A - .11, .24, S, .24, p.trim); g.box(A - .11, S - .06, A - .11, .33, .1, .33, p.trim);
      const q = i => { const a = i / 4 * PI; return [-Math.cos(a) * R, S + Math.sin(a) * R] }; for (let i = 0; i < 4; i++) { const [a, b] = q(i), [c, d] = q(i + 1), l = i ? a : -A, r = i < 3 ? c : A; K.face(g, [[a, b, A], [c, d, A], [r, top, A], [l, top, A]], p.stucco, [0, 0, 1]); K.shade(g, .7, () => K.face(g, [[a, b, A], [c, d, A], [c, d, A - .24], [a, b, A - .24]], p.stucco, [0, -1, 0])) } for (const m of [-1, 1]) K.face(g, [[m * A, S, A], [m * R, S, A], [m * A, top, A]], p.stucco, [0, 0, 1]);
      // a little gable with a painted shield on every side
      K.face(g, [[-.6, top + .14, A + .04], [.6, top + .14, A + .04], [0, top + .66, A + .04]], p.stucco, [0, 0, 1]); for (const m of [-1, 1]) K.block(g, [m * .32, top + .43, A - .16], [.34, -m * .29, 0], [m * .028, .034, 0], [0, 0, .26], o.snow ? SNOW : p.tile, 'V'); K.strip(g, 0, A + .07, 0, top + .2, 0, top + .44, .22, f % 2 ? o.accent : o.tint); K.at(g, A, top + .12, A, 0, () => spike(g, [0, 0, 0], [0, .5, 0], .12, C.gold)) });
    g.box(0, top, 0, A * 2 + .16, .14, A * 2 + .16, p.trim); K.at(g, 0, top + .1, 0, TAU / 16, () => { g.cyl(0, 0, 0, .56, .56, .46, 8, p.trim, 0); K.dome(g, 0, .44, 0, .64, .62, C.copper, { n: 8, seg: 3 }) });
    const t = top + 1.1; g.cyl(0, t, 0, .13, .08, .2, 4, p.trim); g.box(0, t + .18, 0, .09, .72, .09, C.gold); g.box(0, t + .54, 0, .42, .09, .09, C.gold);
    // market-day baskets in the shade
    g.cyl(.2, 0, .1, .17, .24, .24, 6, C.straw, 0); K.at(g, .2, .2, .1, 0, () => disc(g, 0, .21, 6, '#d9502e')); g.cyl(-.24, 0, .24, .15, .2, .2, 5, C.straw, 0); K.at(g, -.24, .17, .24, 0, () => disc(g, 0, .18, 5, '#8fb84e')) });
} });

ART.add('sedan-chair', { age: 3, w: 1.2, d: 2.2, budget: 200, draw(g, o) {
  const paint = o.r() < .5 ? o.tint : o.accent, livery = paint === o.tint ? o.accent : o.tint, gold = C.gold, h = z => o.H(0, z); K.at(g, 0, .12, 0, 0, () => {
    slab(g, [[-.3, .1], [.3, .1], [.4, .5], [.4, 1.18], [-.4, 1.18], [-.4, .5]], -.36, .36, paint); g.box(0, 1.18, 0, .86, .07, .94, gold); taper(g, 0, 1.25, 0, .84, .26, .24, o.snow ? SNOW : K.shift(paint, .7)); spike(g, [0, 1.49, 0], [0, 1.74, 0], .09, gold);
    for (const f of [1, 3]) { g.win(f, 0, .68, .36, .4, .36, gold); K.strip(g, f, .39, -.16, .38, .16, .38, .26, gold); K.strip(g, f, .41, -.09, .38, .09, .38, .15, livery) } g.win(0, 0, .68, .4, .4, .36, gold); g.win(2, 0, .74, .4, .26, .26, gold);
    for (const m of [-1, 1]) K.beam(g, [m * .4, .5, -1.18], [m * .4, .5, 1.18], .07, C.log, 1) });
  for (const m of [-1, 1]) { person(g, 0, h(m * .82), m * .84, livery, C.ink, { a: 0 }); for (const s of [-1, 1]) K.face(g, [[s * .1, .68, m * .84 - .05], [s * .1, .68, m * .84 + .07], [s * .4, .6, m * .84 + .04]], livery, [0, 1, 0]) }
} });

ART.add('orange-trees', { age: 3, w: 2.2, d: 1.4, budget: 200, draw(g, o) {
  const { r } = o, v = r() * .16, OR = '#f08a24', box = r() < .5 ? C.marble : mix(o.tint, C.cloth, .25), tree = (x, z, s, a) => put(g, o, x, z, a, () => { g.box(0, -.12, 0, .56, .58, .56, box); g.box(0, .46, 0, .64, .07, .64, C.gold); g.cyl(0, .5, 0, .06, .05, .5, 4, C.log, 0); const y = 1.38 + s; bush(g, 0, y, 0, .5, LEAF[1], 7); for (const [t, u] of [[.3, .05], [1.5, -.2], [2.6, .1], [3.8, -.14], [5, .12], [.95, .3], [4.3, .34]]) { const q = .5 * (u > .25 ? .72 : .93); berry(g, Math.cos(t) * q, y + u, Math.sin(t) * q, .095, OR) } });
  tree(-.62, -.12, v, .1); tree(.62, -.12, .16 - v, -.12);
  put(g, o, .02, .44, 0, () => { g.cyl(0, -.08, 0, .15, .22, .28, 6, C.straw, 0); K.at(g, 0, .17, 0, 0, () => disc(g, 0, .2, 6, OR)); berry(g, .02, .2, .02, .1, '#ffa23e') });
} });

// ---- the galleon. Bow to +z, y = 0 is the waterline
ART.add('galleon', { age: 3, w: 3, d: 8, budget: 900, draw(g, o) {
  const { r } = o, paint = r() < .5 ? o.tint : o.accent, flag = paint === o.tint ? o.accent : o.tint, wood = '#8f5f3c', dark = '#5a3c2a', gold = C.gold, sail = '#f6ecd6';
  // hull stations: z, half-width, height of the main rail
  const Z = [[-3.5, .78, 1.55], [-2.3, 1.05, 1.3], [-.6, 1.2, 1.12], [1.2, 1.12, 1.16], [2.5, .72, 1.42], [3.35, .06, 1.75]], X = (k, t) => { const [z, w, h] = Z[k], b = -.55, f = [[0, .5], [.42, 1.06], [.72, 1.03], [1, .94]], y = b + (h - b) * f[t][0]; return [w * f[t][1], y, z - (t ? 0 : k === 5 ? .75 : k ? 0 : -.35) - (t === 1 && k === 5 ? .22 : 0)] };
  const cols = [dark, wood, paint], q = (m, a, b, c, d, h) => K.face(g, [a, b, c, d].map(p => [m * p[0], p[1], p[2]]), h, [m, 0, .15]);
  for (const m of [-1, 1]) for (let k = 0; k < 5; k++) { for (let t = 0; t < 3; t++) q(m, X(k, t), X(k + 1, t), X(k + 1, t + 1), X(k, t + 1), cols[t]); const a = X(k, 3), b = X(k + 1, 3); K.beam(g, [m * a[0], a[1], a[2]], [m * b[0], b[1], b[2]], .11, gold) }
  for (let k = 0; k < 5; k++) { const a = X(k, 3), b = X(k + 1, 3); g.quad([-a[0], a[1] - .3, a[2]], [a[0], a[1] - .3, a[2]], [b[0], b[1] - .3, b[2]], [-b[0], b[1] - .3, b[2]].map((v, i) => i ? v : v), C.plank); }
  // castles: raised decks fore and aft, narrowing as they rise
  const castle = (z0, z1, w0, w1, y0, y1, c) => { const e = .92, P = (z, w, y, m) => [m * w * (y > y0 ? e : 1), y, z]; for (const m of [-1, 1]) { K.face(g, [P(z0, w0, y0, m), P(z1, w1, y0, m), P(z1, w1, y1, m), P(z0, w0, y1, m)], c, [m, 0, 0]); K.beam(g, P(z0, w0, y1 + .04, m), P(z1, w1, y1 + .04, m), .1, gold, 1) } for (const [z, w, s] of [[z0, w0, -1], [z1, w1, 1]]) { K.face(g, [P(z, w, y0, -1), P(z, w, y0, 1), P(z, w, y1, 1), P(z, w, y1, -1)], c, [0, 0, s]); K.beam(g, P(z, w, y1 + .04, -1), P(z, w, y1 + .04, 1), .1, gold) } K.face(g, [P(z0, w0, y1, -1), P(z0, w0, y1, 1), P(z1, w1, y1, 1), P(z1, w1, y1, -1)], C.plank, [0, 1, 0]) };
  castle(-3.6, -1.35, .8, 1.06, 1.1, 2.0, wood); castle(-3.7, -2.55, .74, .88, 2.0, 2.72, paint); castle(1.75, 2.85, .9, .5, 1.1, 1.92, wood);
  // the stern: tall windows, a gilded crest and a great lantern
  K.face(g, [[-.76, -.3, -3.2], [.76, -.3, -3.2], [.8, 1.6, -3.56], [-.8, 1.6, -3.56]], dark, [0, 0, -1]); for (const x of [-.44, 0, .44]) g.win(2, x, 1.32, 3.62, .28, .46, gold); for (const x of [-.24, .24]) g.win(2, x, 2.14, 3.72, .26, .36, gold); K.block(g, [0, 1.16, -3.68], [.84, 0, 0], [0, .06, 0], [0, 0, .12], gold); K.face(g, [[-.5, 2.76, -3.72], [.5, 2.76, -3.72], [0, 3.1, -3.72]], gold, [0, 0, -1]); K.face(g, [[-.5, 2.76, -3.71], [.5, 2.76, -3.71], [0, 3.1, -3.71]], gold, [0, 0, 1]);
  K.at(g, 0, 3.02, -3.62, 0, () => { for (let f = 0; f < 4; f++) g.win(f, 0, .1, .11, .16, .22, gold); taper(g, 0, .38, 0, .36, .05, .16, gold, 0) }); for (const m of [-1, 1]) for (const z of [-2.9, -2.1]) g.win(m > 0 ? 1 : 3, m > 0 ? -z : z, 1.42, m > 0 ? 1.0 : 1.0, .26, .3, gold);
  // gun ports with painted lids
  for (const m of [-1, 1]) for (const z of [-1.0, -.35, .3, .95]) { const x = 1.27 - Math.abs(z - .1) * .05; K.strip(g, m > 0 ? 1 : 3, x, -m * z - .13, .52, -m * z + .13, .52, .22, C.soot); K.block(g, [m * (x + .08), .69, z], [.09, m * .02, 0], [0, .02, 0], [0, 0, .15], flag, 'V'); K.beam(g, [m * (x - .05), .52, z], [m * (x + .17), .52, z], .1, gold, 1) }
  // masts, yards and full sails, wind from astern
  const spar = '#7a5232', canvas = (z, y0, y1, w0, w1, b, stripe) => { const P = (i, j) => { const u = i / 3, v = j / 2, w = lerp(w0, w1, v); return [(u - .5) * w, lerp(y0, y1, v) + (j ? 0 : Math.sin(u * PI) * .16), z + .08 + Math.sin(u * PI) * b * (j === 1 ? 1 : j ? .08 : .55) + (j === 1 ? b * .35 : 0)] }; for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) sheet(g, P(i, j), P(i + 1, j), P(i + 1, j + 1), P(i, j + 1), i === 1 ? stripe : sail); K.beam(g, [-w1 / 2 - .14, y1 + .04, z + .05], [w1 / 2 + .14, y1 + .04, z + .05], .1, spar, 1) };
  const mast = (z, y, h) => { g.cyl(0, y, z, .12, .07, h - y, 5, spar, 0); spike(g, [0, h, z], [0, h + .2, z], .1, gold) };
  mast(.25, .8, 6.7); mast(2.15, 1.7, 5.9); mast(-1.85, 1.9, 5.3);
  canvas(.25, 1.95, 4.1, 3.0, 2.6, .55, paint); canvas(.25, 4.35, 5.95, 2.4, 1.7, .42, sail); canvas(2.15, 2.35, 4.0, 2.4, 2.1, .45, sail); canvas(2.15, 4.2, 5.35, 1.9, 1.35, .34, paint); g.cyl(0, 4.12, .25, .2, .3, .2, 6, wood);
  { const a = [0, 2.75, -.75], b = [0, 4.95, -2.35], c = [.1, 2.95, -3.1], e = [.3, 3.6, -2.05]; K.beam(g, [0, 2.45, -.55], [0, 5.15, -2.5], .08, spar, 1); for (const [p, s, h] of [[a, b, sail], [b, c, flag], [c, a, sail]]) flap(g, p, s, e, h) }
  // bowsprit with its little sail, a gold figurehead, pennants
  K.beam(g, [0, 1.55, 2.8], [0, 2.5, 4.4], .12, spar, 1); { const p = [[-.42, 1.35, 4.05], [.42, 1.35, 4.05], [.46, 1.98, 3.9], [-.46, 1.98, 3.9]]; sheet(g, ...p, flag); K.beam(g, [-.55, 2.0, 3.9], [.55, 2.0, 3.9], .07, spar) } K.at(g, 0, 0, 0, 0, () => tube(g, [[3.15, 1.0, .1], [3.62, 1.22, .13], [3.78, 1.5, .09], [3.98, 1.55, 0]], 4, gold));
  for (const [z, y, l, c] of [[.25, 6.55, 1.15, paint], [2.15, 5.75, .85, flag], [-1.85, 5.15, .85, paint]]) { flap(g, [0, y + .16, z], [0, y - .26, z], [.12, y - .02, z + l * .55], c); flap(g, [0, y + .06, z + l * .3], [0, y - .14, z + l * .3], [-.12, y + .08, z + l], c) }
  // rigging, drawn as thin flat lines
  for (const m of [-1, 1]) for (const [z, y, x, b] of [[.25, 4.1, 1.18, 1.1], [2.15, 4.0, .85, 1.45], [-1.85, 3.9, .95, 2.05]]) for (const d of [-.45, -.12]) { const u = [m * x, b, z + d], v = [0, y, z]; sheet(g, [u[0], u[1], u[2] - .02], [u[0], u[1], u[2] + .025], [v[0], v[1], v[2] + .015], [v[0], v[1], v[2] - .015], dark) }
} });

// ---- walls. A piece runs along local z and the outside of the town is +x, as in walls.js
const lot = r => [1.6, 3 + r() * 4], LAP = .16;
const line = o => { const a = o.H(0, -o.d / 2), b = o.H(0, o.d / 2); return z => a + (b - a) * (z / o.d + .5) };
const crest = (o, z) => { let m = -9; for (const x of [-.8, 0, .8]) for (const s of [-1, 0, 1]) m = Math.max(m, o.H(x, z * s)); return m };
// Colours fixed by the site alone, so every length of wall matches its neighbours
const RAMP = o => ({ wall: mix(o.stone, '#f3c48e', .55), trim: mix(o.stone, '#fff3dc', .72), roof: o.S.roofs[0], cap: o.snow ? SNOW : mix(o.stone, '#fff3dc', .72) });
const run = (g, x0, x1, z0, z1, lo, hi, h, f = 'oit') => {
  const L = z => lo.call ? lo(z) : lo, T = z => hi.call ? hi(z) : hi, a = L(z0), b = L(z1), c = T(z0), d = T(z1);
  if (f.includes('o')) g.quad([x1, b, z1], [x1, a, z0], [x1, c, z0], [x1, d, z1], h);
  if (f.includes('i')) g.quad([x0, a, z0], [x0, b, z1], [x0, d, z1], [x0, c, z0], h);
  if (f.includes('t')) g.quad([x0, d, z1], [x1, d, z1], [x1, c, z0], [x0, c, z0], h);
  if (f.includes('r')) g.quad([x0, b, z1], [x1, b, z1], [x1, d, z1], [x0, d, z1], h);
  if (f.includes('l')) g.quad([x1, a, z0], [x0, a, z0], [x0, c, z0], [x1, c, z0], h);
};
// Swallow-tailed battlement along z, 14 triangles
const tail = (g, x0, x1, z, w, lo, hi, h, cap) => { const a = z - w, b = z + w, V = (x, u, y) => [x, y(u), u], dip = u => hi(u) - .24; for (const [x, m] of [[x0, -1], [x1, 1]]) { const c = V(x, z, dip); for (const t of [[V(x, a, lo), V(x, b, lo), c], [V(x, b, lo), V(x, b, hi), c], [V(x, a, hi), V(x, a, lo), c]]) K.face(g, t, h, [m, 0, 0]) } for (const [u, m] of [[a, -1], [b, 1]]) { K.face(g, [V(x0, u, lo), V(x1, u, lo), V(x1, u, hi), V(x0, u, hi)], h, [0, 0, m]); K.face(g, [V(x0, u, hi), V(x1, u, hi), V(x1, z, dip), V(x0, z, dip)], cap, [0, 1, 0]) } };
// Town colours on a wall facing out (m 1) or in (m -1): a shield with a gold band
const crestOn = (g, x, y, s, m, c) => { const P = (z, v, e = 0) => [x + m * e, y + v * s, z * s]; K.face(g, [P(-.62, .75), P(.62, .75), P(.62, -.05), P(0, -.8), P(-.62, -.05)], C.marble, [m, 0, 0]); K.face(g, [P(-.46, .6, .025), P(.46, .6, .025), P(.46, 0, .025), P(0, -.58, .025), P(-.46, 0, .025)], c, [m, 0, 0]); K.face(g, [P(-.46, .36, .05), P(.46, .36, .05), P(.46, .1, .05), P(-.46, .1, .05)], C.gold, [m, 0, 0]) };
// Bronze gun on the parapet pointing to +z
const gun = (g, y, z) => { g.box(0, y - .12, z - .32, .3, .14, .6, C.timber); K.log(g, 0, y + .1, z, 1.0, .1, 1, C.brass, C.soot, 5); K.log(g, 0, y + .1, z + .46, .1, .14, 1, C.brass, C.soot, 5) };

ART.add('ren-wall', { age: 3, size: lot, budget: 160, draw(g, o) {
  const { r, d } = o, E = d / 2 + LAP, y = line(o), at = k => z => y(z) + k, p = RAMP(o), lo = Math.min(o.base, y(-E) - .8, y(E) - .8);
  // leaning outer face, plain inner one, and a pale rounded course where the parapet starts
  g.quad([.76, lo, E], [.76, lo, -E], [.5, y(-E) + 2, -E], [.5, y(E) + 2, E], p.wall); for (const m of [-1, 1]) K.face(g, [[-.5, lo, m * E], [.76, lo, m * E], [.5, y(m * E) + 2, m * E], [.5, y(m * E) + 2.3, m * E], [-.5, y(m * E) + 2.3, m * E]], p.wall, [0, 0, m]);
  run(g, -.5, .5, -E, E, lo, at(2.3), p.wall, 'it'); run(g, -.58, -.3, -E, E, at(2.26), at(2.4), p.cap, 'oitlr'); run(g, .4, .64, -E, E, at(1.96), at(2.16), p.trim, 'otlr'); run(g, .24, .52, -E, E, at(2.14), at(2.66), p.wall, 'oitlr');
  const n = Math.max(2, Math.round(d / 1.15)), s = d / n; for (let i = 0; i < n; i++) { const z = -d / 2 + (i + .5) * s; tail(g, .22, .54, z, .33, at(2.62), at(3.36), p.wall, p.cap); run(g, 0, .555, z - .11, z + .11, at(2.3), at(2.52), i % 2 ? o.accent : p.roof, 'o') }
  // pale stones low on the face, and a shield, ivy or steps to tell one length from the next
  const e = r(), f = r(), z1 = (r() < .5 ? -1 : 1) * (d / 2 - .85), lean = k => .76 - (.26 * (k - (lo - y(0))) / (2 - (lo - y(0))));
  for (let i = 0; i < 4; i++) { const z = ((i + .5) / 4 - .5) * (d - .8) + (r() - .5) * .4, k = .35 + r() * .85, w = .2 + r() * .1; K.shade(g, i % 2 ? .9 : 1, () => g.quad([lean(k) + .02, y(z + w) + k, z + w], [lean(k) + .02, y(z - w) + k, z - w], [lean(k + .22) + .02, y(z - w) + k + .22, z - w], [lean(k + .22) + .02, y(z + w) + k + .22, z + w], i % 2 ? p.wall : p.trim)) }
  if (f < .45) K.at(g, 0, y(z1), z1, 0, () => crestOn(g, .66, 1.38, .5, 1, r() < .5 ? o.tint : o.accent));
  if (e < .4) for (let i = 0; i < 4; i++) run(g, -.76, -.48, z1 - .8 + i * .42, z1 - .36 + i * .42, y(z1) - .4, y(z1) + .55 + i * .56, p.trim, i === 3 ? 'itlr' : 'itl');
  else if (e < .75) for (const [u, h, w] of [[-.34, 1.5, .3], [.1, 2, .34], [.46, 1.1, .26]]) K.face(g, [[-.54, y(z1) - .3, z1 + u - w], [-.54, y(z1) - .3, z1 + u + w], [-.54, y(z1) + h * .6, z1 + u + w * .8], [-.54, y(z1) + h, z1 + u], [-.54, y(z1) + h * .5, z1 + u - w * .9]], LEAF[h === 2 ? 1 : 0], [-1, 0, 0]);
} });

ART.add('ren-gate', { age: 3, w: 2.4, d: 5, budget: 600, draw(g, o) {
  const p = RAMP(o), G = crest(o, 1.4), X = .72, Z = 1.35, spring = G + 2.05, crownY = spring + Z * .78, top = G + 3.75, n = 6, arc = i => { const a = i / n * PI; return [-Math.cos(a) * Z, spring + Math.sin(a) * (crownY - spring)] };
  for (let i = 0; i < n; i++) { const [a, ya] = arc(i), [b, yb] = arc(i + 1), m = (i + .5) / n * PI, V = (z, y) => [z - Math.cos(m) * .26, y + .24];
    g.quad([X, yb, b], [X, ya, a], [X, top, a], [X, top, b], p.wall); g.quad([-X, ya, a], [-X, yb, b], [-X, top, b], [-X, top, a], p.wall); K.shade(g, .7, () => g.quad([X, ya, a], [X, yb, b], [-X, yb, b], [-X, ya, a], p.wall));
    const [c, yc] = V(a, ya), [e, ye] = V(b, yb); K.shade(g, i % 2 ? 1 : .9, () => { g.quad([X + .04, yb, b], [X + .04, ya, a], [X + .04, yc, c], [X + .04, ye, e], p.trim); g.quad([-X - .04, ya, a], [-X - .04, yb, b], [-X - .04, ye, e], [-X - .04, yc, c], p.trim) }) }
  for (const m of [-1, 1]) { const [a, b] = [m * Z, m * 2.5].sort((u, v) => u - v); run(g, -X, X, a, b, o.base, top, p.wall, 'oilr'); g.box(-.05, G + .02, m * (Z - .05), 1.2, 2.1, .1, o.accent); for (const k of [.45, 1.5]) g.box(-.05, G + k, m * (Z - .08), 1.22, .1, .1, C.iron) }
  // outside: paired columns on tall plinths; inside: niches with shields
  for (const m of [-1, 1]) { g.box(.93, o.base, m * 1.98, .52, G + .75 - o.base, 1.02, p.trim); for (const z of [1.72, 2.24]) K.column(g, .93, G + .75, m * z, 2.62, .15, p.trim, 6); K.at(g, 0, 0, m * 1.95, 0, () => { crestOn(g, -X - .03, G + 2.5, .5, -1, m > 0 ? o.accent : o.tint); K.arch(g, 3, 0, G + .3, X, .55, 1.3, { ring: p.trim, color: C.timber, seg: 4 }) }) }
  g.box(.12, top - .38, 0, 2.3, .16, 5.1, p.trim); g.box(.1, top - .22, 0, 2.02, .3, 4.96, p.wall); g.box(.12, top + .08, 0, 2.4, .16, 5.2, p.cap);
  // upper room with a gable front, big town arms, and a green dome
  const a = top + .24; g.box(0, a, 0, 1.3, 1.15, 2.7, p.wall); K.at(g, .62, 0, 0, PI / 2, () => { K.pediment(g, 0, a + 1.18, .22, 2.8, .66, .3, p.wall, p.cap, C.gold) }); K.at(g, 0, 0, 0, 0, () => crestOn(g, .7, a + .62, .62, 1, o.accent)); g.box(-.06, a + 1.12, 0, 1.36, .14, 2.86, p.cap);
  for (const z of [-.86, .86]) K.arch(g, 1, z, a + .2, .65, .4, .7, { ring: p.trim, seg: 4 }); for (const z of [-.86, 0, .86]) K.arch(g, 3, z, a + .2, .65, .4, .7, { ring: p.trim, seg: 4 }); for (const f of [0, 2]) K.arch(g, f, 0, a + .2, 1.35, .4, .7, { ring: p.trim, seg: 4 });
  K.at(g, -.06, a + 1.26, 0, TAU / 16, () => { g.cyl(0, 0, 0, .68, .68, .42, 8, p.trim, 0); K.dome(g, 0, .4, 0, .78, .8, C.copper, { n: 8, seg: 3, lantern: .17, stone: p.trim }) });
  for (const m of [-1, 1]) { taper(g, .35, a, m * 2.12, .44, .44, .3, p.trim); taper(g, .35, a + .3, m * 2.12, .32, .14, 1.05, p.trim); berry(g, .35, a + 1.46, m * 2.12, .15, C.gold) }
} });

ART.add('ren-bastion', { age: 3, w: 3, d: 3, budget: 350, draw(g, o) {
  // an arrowhead pointing out of town, with guns along both leading edges
  const p = RAMP(o), T = 2.75, Q = [[-1.18, 1.22], [.5, 1.42], [1.46, 0], [.5, -1.42], [-1.18, -1.22]], at = (k, y) => Q.map(([x, z]) => [.02 + (x - .02) * k, y, z * k]), skirt = (A, B, h, f = [0, 1, 2, 3, 4]) => { for (const i of f) { const j = (i + 1) % 5; g.quad(A[i], A[j], B[j], B[i], h) } };
  skirt(at(1.12, o.base), at(.96, T - .1), p.wall); skirt(at(1.07, T - .14), at(1.07, T + .08), p.trim); K.face(g, at(1.07, T + .08), p.trim, [0, 1, 0]);
  // parapet with a gap for each gun
  const wall = (a, b, h0, h1) => { const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = -dz / l * -1 * .13, nz = dx / l * -1 * .13; K.block(g, [(a[0] + b[0]) / 2, (h0 + h1) / 2, (a[1] + b[1]) / 2], [dx / 2, 0, dz / 2], [0, (h1 - h0) / 2, 0], [nx, 0, nz], p.wall, 'V'); K.block(g, [(a[0] + b[0]) / 2, h1 + .04, (a[1] + b[1]) / 2], [dx / 2 + dx / l * .03, 0, dz / 2 + dz / l * .03], [0, .05, 0], [nx * 1.35, 0, nz * 1.35], p.cap, 'V') };
  const S = Q.map(([x, z]) => [x * .92, z * .92]), L = (i, t) => { const a = S[i], b = S[(i + 1) % 5]; return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)] }, y = T + .06, h = y + .62; wall(L(0, 0), L(0, 1), y, h); wall(L(3, 0), L(3, 1), y, h); for (const i of [1, 2]) { wall(L(i, 0), L(i, .34), y, h); wall(L(i, .66), L(i, 1), y, h); const q = L(i, .5); K.at(g, q[0], 0, q[1], Math.atan2(1.42, (i === 1 ? .96 : -.96)), () => gun(g, y + .24, .08)) }
  // sentry box hung out on the very point
  K.at(g, 1.22, 0, 0, 0, () => { g.cyl(0, T - .75, 0, .06, .42, .75, 6, p.trim, 0); g.cyl(0, T, 0, .42, .42, 1.3, 6, p.wall, 0); g.cyl(0, T + 1.26, 0, .5, .5, .12, 6, p.trim); K.dome(g, 0, T + 1.36, 0, .47, .55, o.S.turrets ? p.roof : C.copper, { n: 6, seg: 3 }); spike(g, [0, T + 1.86, 0], [0, T + 2.3, 0], .08, C.gold); for (const a of [-1, 1]) K.at(g, 0, 0, 0, a * PI / 6, () => K.strip(g, 1, .385, 0, T + .55, 0, T + .95, .14, C.soot)) });
  // town side: a door, two lit windows and the flag
  const X = 1.24; K.arch(g, 3, 0, o.H(-1.3, 0), X + .02, .66, 1.35, { ring: p.trim, color: o.accent, seg: 4 }); K.at(g, 0, 0, 0, 0, () => { for (const z of [-.72, .72]) g.win(3, z, 1.62, X - .0, .28, .4, p.trim) }); for (const m of [-1, 1]) K.at(g, m * 0, 0, 0, 0, () => { for (const i of m > 0 ? [1] : [2]) { const q = [(Q[i][0] + Q[(i + 1) % 5][0]) / 2 * 1.02, (Q[i][1] + Q[(i + 1) % 5][1]) / 2 * 1.02]; K.at(g, q[0], 0, q[1], Math.atan2(1.42, m * .96) - PI / 2, () => crestOn(g, .06, 1.62, .5, 1, m > 0 ? o.tint : o.accent)) } });
  g.box(-.7, T, .7, .09, 2.5, .09, C.timber); spike(g, [-.7, T + 2.5, .7], [-.7, T + 2.72, .7], .09, C.gold); { const y1 = T + 2.42, c = p.roof; flap(g, [-.7, y1, .7], [-.7, y1 - .72, .7], [-.6, y1 - .22, -.02], c); flap(g, [-.7, y1 - .72, .7], [-.62, y1 - .66, -.12], [-.6, y1 - .22, -.02], c); flap(g, [-.7, y1, .7], [-.6, y1 - .22, -.02], [-.62, y1 - .02, -.12], c) }
} });
}
