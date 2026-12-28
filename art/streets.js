// The hearth through ages 1 and 2, the settlers' camp, and small street details.
{
const K = ART.K, C = K.C, TAU = 6.2832, HOT = '#ffdf6b', FIRE = '#ff7a22';
// Set something down on the ground at x, z, turned by a (follows slopes)
const clamp01 = v => Math.max(0, Math.min(1, v));
const put = (g, o, x, z, a, f) => K.at(g, x, o.H(x, z), z, a, f);
// Highest ground under a w × d patch, so slabs never sink into a slope
const high = (o, w, d) => { let m = 0; for (const x of [-w / 2, w / 2]) for (const z of [-d / 2, d / 2]) m = Math.max(m, o.H(x, z)); return m };
// Teardrop flame, yellow at its foot and orange at the tip; lean moves the tip. Faces away from the sun are brightened so it seems lit from inside. 3n triangles
const flame = (g, x, y, z, r, h, n = 5, lx = 0, lz = 0, tip = FIRE) => { const A = g.ring(x, z, r * .7, n), B = g.ring(x + lx * .15, z + lz * .15, r, n), t = y + h * .3; for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = -(i + .5) / n * TAU, s = Math.sin(a) * g.ca - Math.cos(a) * g.sa; K.shade(g, 1.3 + 1.1 * clamp01((.45 - s) / .9), () => { g.quad([A[i][0], y, A[i][1]], [A[j][0], y, A[j][1]], [B[j][0], t, B[j][1]], [B[i][0], t, B[i][1]], HOT); g.tri([B[i][0], t, B[i][1]], [B[j][0], t, B[j][1]], [x + lx, y + h, z + lz], tip) }) } };
// A tall flame with three lower tongues round it. 42 triangles
const blaze = (g, y, s, turn = 0) => { flame(g, 0, y, 0, .37 * s, 1.25 * s, 5, .12 * s, .05 * s); for (let i = 0; i < 3; i++) { const a = turn + i / 3 * TAU, c = Math.cos(a) * s, n = Math.sin(a) * s; flame(g, c * .27, y, n * .27, .2 * s, (.62 + i * .12) * s, 3, c * .16, n * .16, '#ff9a30') } K.smoke(g, 0, y + 1.3 * s, 0) };
// Rough field stone, 10 triangles
const rock = (g, x, y, z, r, h, a, c) => { const A = g.ring(x, z, r, 4, a), B = g.ring(x, z, r * .68, 4, a + .15); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; g.quad([A[i][0], y, A[i][1]], [A[j][0], y, A[j][1]], [B[j][0], y + h, B[j][1]], [B[i][0], y + h, B[i][1]], c) } g.quad(...B.map(p => [p[0], y + h, p[1]]), c) };
// Skin over rings along z: [z, y, halfwidth, halfheight], z going up. For animals, canvas and hay
const loft = (g, S, n, h, o = 0) => { const P = (i, s) => { const a = i / n * TAU + o; return [Math.cos(a) * s[2], s[1] + Math.sin(a) * s[3], s[0]] }; for (let k = 1; k < S.length; k++) for (let i = 0; i < n; i++) { const a = S[k - 1], b = S[k]; if (a[2] < .01) g.tri(P(0, a), P(i + 1, b), P(i, b), h); else if (b[2] < .01) g.tri(P(i, a), P(i + 1, a), P(0, b), h); else g.quad(P(i, a), P(i + 1, a), P(i + 1, b), P(i, b), h) } };
// Flat sheet seen from both sides
const sheet = (g, a, b, c, d, h) => { g.quad(a, b, c, d, h); g.quad(d, c, b, a, h) };
// Wheel facing out along x (side m), without the hidden inner face. 22 triangles
const wheel = (g, m, x, y, z, r) => { const n = 8, P = (i, s) => { const a = (i + .5) / n * TAU; return [m * (x + s), y + Math.sin(a) * r, z - m * Math.cos(a) * r] }; for (let i = 0; i < n; i++) { g.quad(P(i, .05), P(i, -.05), P(i + 1, -.05), P(i + 1, .05), C.timber); if (i > 0 && i < n - 1) g.tri(P(0, .05), P(i, .05), P(i + 1, .05), i % 2 ? C.plank : C.log) } };
// Three-sided spike from a to its tip b: horns, beards. 3 triangles
const spike = (g, a, b, r, h) => { const A = g.ring(a[0], a[2], r, 3); for (let i = 0; i < 3; i++) { const p = [A[i][0], a[1], A[i][1]], q = [A[(i + 1) % 3][0], a[1], A[(i + 1) % 3][1]]; if (b[1] > a[1]) g.tri(p, q, b, h); else g.tri(q, p, b, h) } };
const disc = (g, y, r, n, h, o = 0) => { const A = g.ring(0, 0, r, n, o); for (let i = 1; i < n - 1; i++) g.tri([A[0][0], y, A[0][1]], [A[i][0], y, A[i][1]], [A[i + 1][0], y, A[i + 1][1]], h) };
// Eight-sided block that sits square to the streets
const oct = (g, y0, y1, r, h, top = 1) => g.prism(g.ring(0, 0, r, 8, TAU / 16), y0, y1, h, top);
const pot = (g, y, s = 1) => { g.cyl(0, y, 0, .15 * s, .24 * s, .2 * s, 5, C.iron, 0); g.cyl(0, y + .2 * s, 0, .24 * s, .2 * s, .08 * s, 5, C.iron, 0); K.at(g, 0, y + .27 * s, 0, 0, () => disc(g, 0, .2 * s, 5, '#d98a3c')) };
const tripod = (g, o, r, h, a0, hang) => { for (let i = 0; i < 3; i++) { const a = a0 + i / 3 * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r; K.beam(g, [x, o.H(x, z) - .05, z], [-x * .12, h, -z * .12], .075, C.timber) } K.beam(g, [0, h - .1, 0], [0, hang, 0], .035, C.iron) };

ART.add('hearth-1', { age: 1, w: 3, d: 3, budget: 220, draw(g, o) {
  const a0 = o.r() * TAU, st = [o.stone, C.stoneDark];
  K.at(g, 0, .05, 0, 0, () => disc(g, 0, .5, 5, C.soot));
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = Math.cos(a) * .62, z = Math.sin(a) * .62; rock(g, x, o.H(x, z) - .08, z, .26, .2 + i % 3 * .04, a + .7, st[i & 1]) }
  for (const s of [.5, 2.1]) K.beam(g, [Math.cos(s) * .5, .22, Math.sin(s) * .5], [-Math.cos(s) * .5, .12, -Math.sin(s) * .5], .14, C.timber);
  flame(g, .06, .08, .05, .42, 1.3, 5, .34, .2); flame(g, -.2, .08, .16, .25, 1.12, 4, -.2, .16, '#ff9a30'); flame(g, -.02, .08, -.24, .26, 1.18, 3, -.1, -.22, '#ff9a30');
  tripod(g, o, .9, 1.9, .45, 1.3); pot(g, 1.02, 1.1); K.smoke(g, 0, 1.6, 0);
  for (let i = 0; i < 3; i++) { const a = a0 * .1 + .95 + i / 3 * TAU, x = Math.cos(a) * 1.16, z = Math.sin(a) * 1.16; put(g, o, x, z, Math.PI / 2 - a, () => K.log(g, 0, .15, 0, 1.05, .19, 0, C.log, C.logEnd, 5)) }
} });

ART.add('hearth-2', { age: 1, w: 3.4, d: 3.4, budget: 320, draw(g, o) {
  const y = high(o, 2.4, 2.4) + .1;
  K.shade(g, .88, () => oct(g, o.base, y, 1.72, o.stone));
  oct(g, y, y + .5, .92, o.stone, 0); K.shade(g, 1.12, () => { oct(g, y + .5, y + .66, 1.02, o.stone) }); K.at(g, 0, y + .68, 0, 0, () => disc(g, 0, .74, 8, C.soot, TAU / 16));
  // a dark arch on each side where kindling goes in
  for (let i = 0; i < 4; i++) K.at(g, 0, y, 0, i * TAU / 4, () => { K.strip(g, 0, .87, 0, 0, 0, .36, .36, C.soot); K.strip(g, 0, .89, 0, 0, 0, .15, .26, C.ember) });
  for (const s of [.4, 1.45, 2.5]) K.beam(g, [Math.cos(s) * .58, y + .72, Math.sin(s) * .58], [-Math.cos(s) * .1, y + 1.15, -Math.sin(s) * .1], .15, C.log, 1);
  blaze(g, y + .66, 1.3, .5); K.at(g, .62, y + .66, -.62, 0, () => { g.cyl(0, 0, 0, .17, .1, .2, 5, C.iron, 1); g.cyl(0, .2, 0, .05, 0, .09, 3, C.gold); g.tri([.12, .06, .04], [.12, .06, -.04], [.28, .2, 0], C.iron); g.tri([.12, .06, -.04], [.12, .06, .04], [.28, .2, 0], C.iron) });
  for (let i = 0; i < 4; i++) K.at(g, 0, y, 0, TAU / 8 + i * TAU / 4, () => { K.at(g, 0, 0, 1.4, 0, () => { K.shade(g, .85, () => g.box(0, 0, 0, .7, .24, .24, o.stone)); K.shade(g, 1.08, () => g.box(0, .24, 0, 1, .11, .38, o.stone)); if (i % 2) g.box(.22, .33, 0, .36, .07, .42, i > 1 ? o.accent : o.tint) }) });
} });

ART.add('hearth-3', { age: 2, w: 3.8, d: 3.8, budget: 500, draw(g, o) {
  const y = high(o, 2.8, 2.8) + .12, st = o.stone;
  K.shade(g, .84, () => oct(g, o.base, y, 1.95, st)); K.shade(g, .95, () => oct(g, y, y + .2, 1.55, st)); K.shade(g, 1.04, () => oct(g, y + .2, y + .4, 1.17, st));
  const b = y + .4; g.box(0, b, 0, 1.05, .85, 1.05, st); K.shade(g, 1.12, () => g.box(0, b + .85, 0, 1.25, .13, 1.25, st));
  // each side carries a coloured shield with a golden flame; four little buttresses at the corners
  for (let i = 0; i < 4; i++) K.at(g, 0, b, 0, i * TAU / 4, () => { const c = i % 2 ? o.accent : o.tint; g.quad([-.27, .36, .55], [.27, .36, .55], [.27, .74, .55], [-.27, .74, .55], c); g.tri([-.27, .36, .55], [0, .1, .55], [.27, .36, .55], c); g.tri([-.13, .38, .57], [.13, .38, .57], [.03, .7, .57], C.gold); g.tri([-.13, .38, .57], [0, .23, .57], [.13, .38, .57], C.gold); K.at(g, 0, 0, 0, TAU / 8, () => { g.box(0, -.02, .84, .28, .42, .28, st); K.shade(g, 1.12, () => g.cyl(0, .4, .84, .24, 0, .36, 4, st)); K.at(g, 0, -.2, 1.34, 0, () => { g.cyl(0, 0, 0, .13, .18, .2, 4, C.clay, 0); g.cyl(0, .2, 0, .25, .12, .16, 4, C.leaf, 0); g.cyl(0, .33, 0, .19, 0, .16, 4, i % 2 ? '#e4574c' : '#f4c542') }) }) });
  // shaft, then the open crown: a bowl held in six ribs with gilded points
  const t = b + .98; oct(g, t, t + 1, .29, st, 0); K.shade(g, 1.12, () => oct(g, t + .42, t + .54, .37, st)); g.cyl(0, t + .9, 0, .3, .68, .4, 8, st, 0);
  K.shade(g, 1.12, () => g.cyl(0, t + 1.3, 0, .74, .74, .12, 8, st)); K.at(g, 0, t + 1.44, 0, 0, () => disc(g, 0, .56, 8, C.ember));
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + TAU / 12, c = Math.cos(a), s = Math.sin(a); K.beam(g, [c * .68, t + 1.36, s * .66], [c * .84, t + 2.0, s * .84], .15, st); K.at(g, c * .84, t + 1.96, s * .84, 0, () => g.cyl(0, 0, 0, .14, 0, .42, 4, C.gold)) }
  blaze(g, t + 1.42, 1.45, .3);
} });

// Ridge tent, open to +z: striped canvas, pole ends crossing at the top, flaps folded back
const tent = (g, w, h, d, c, stripe) => {
  const a = w / 2, l = d / 2; for (const m of [-1, 1]) { const q = (z0, z1, k, e) => { const P = [[m * (a + e), -.12, z1], [m * (a + e), -.12, z0], [e * m * .5, h + e, z0], [e * m * .5, h + e, z1]]; if (m < 0) P.reverse(); g.quad(...P, k) }; q(-l, l, c, 0); if (stripe) { q(-l * .75, -l * .35, stripe, .03); q(l * .35, l * .75, stripe, .03) } }
  K.shade(g, .85, () => g.tri([a, -.12, -l], [-a, -.12, -l], [0, h, -l], c)); g.tri([-a * .93, -.12, l - .3], [a * .93, -.12, l - .3], [0, h * .92, l - .3], '#4a3a30');
  for (const m of [-1, 1]) { sheet(g, [m * a, -.12, l], [m * a * .5, -.12, l + .18], [m * a * .28, h * .5, l + .1], [0, h, l], c); K.beam(g, [m * a * 1.02, -.1, l], [-m * .14, h + .24, l + .02], .07, C.log) } K.beam(g, [0, h + .02, -l - .15], [0, h + .02, l + .12], .08, C.log);
};
// A line of washing between two posts along x
const washing = (g, o, L, h, cloths, ya = 0, yb = 0) => {
  const p = (x, y) => [x, y + lerp(ya, yb, x / L + .5), 0], Y = x => h - .16 * (1 - (2 * x / L) ** 2);
  for (const m of [-1, 1]) { const y = m < 0 ? ya : yb; g.box(m * L / 2, y - .2, 0, .11, h + .3, .11, C.log); K.beam(g, [m * L / 2, y + h - .02, -.26], [m * L / 2, y + h - .02, .26], .07, C.log) } K.beam(g, p(-L / 2, h), p(0, Y(0)), .03, C.pale); K.beam(g, p(0, Y(0)), p(L / 2, h), .03, C.pale);
  let x = -L / 2 + .16; for (const [w, d, c, z] of cloths) { const a = p(x, Y(x)), b = p(x + w, Y(x + w)); const n = [b[0] + .02, b[1] - d, z], q = [a[0] - .02, a[1] - d, z * .7]; sheet(g, q, n, b, a, c); x += w + .07 }
};

ART.add('camp', { age: 1, w: 8, d: 6, budget: 700, draw(g, o) {
  const { r } = o, v = r() * .16 - .08, cv = [C.pale, '#dcc79f'];
  // the covered cart the families came with, shafts down
  put(g, o, -2.35, 1.45, .12 + v, () => { g.box(0, .72, 0, 2.5, .12, 1.2, C.plank); for (const m of [-1, 1]) { g.box(0, .84, m * .58, 2.5, .34, .08, C.log); K.wheel(g, .1, .5, m * .74, .56, 1); K.beam(g, [1.2, .76, m * .4], [2.15, .1, m * .32], .09, C.log) } g.box(-1.22, .84, 0, .08, .34, 1.1, C.log); K.beam(g, [.1, .5, -.7], [.1, .5, .7], .1, C.timber);
    K.at(g, 0, 0, 0, Math.PI / 2, () => { const arc = (z0, z1, e, h) => { let p; for (let i = 0; i <= 6; i++) { const a = i / 6 * Math.PI, q = [Math.cos(a) * (.7 + e), 1.12 + Math.sin(a) * (.98 + e)]; if (p) { g.quad([p[0], p[1], z1], [p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z1], h); if (!e) g.quad([p[0] * .96, p[1] - .03, z0], [p[0] * .96, p[1] - .03, z1], [q[0] * .96, q[1] - .03, z1], [q[0] * .96, q[1] - .03, z0], '#a8926c') } p = q } }; arc(-1.15, 1.2, 0, C.pale); arc(-.75, -.5, .035, o.tint); arc(.55, .8, .035, o.tint) });
    K.sack(g, .75, .1, .84, 1.4); K.sack(g, .8, -.3, .84, 1.2, '#c9ad74') });
  put(g, o, -2.2, -1.55, .15 + v, () => tent(g, 2.1, 1.75, 2.3, cv[0], o.accent)); put(g, o, .55, -1.75, -.1 - v, () => tent(g, 1.8, 1.5, 2, cv[1])); put(g, o, 2.8, -1.5, -.42, () => tent(g, 1.75, 1.5, 1.9, cv[0], o.tint));
  // the first fire, with a pot on and logs to sit on
  const fx = .75, fz = .8, F = { H: (x, z) => o.H(x + fx, z + fz) - o.H(fx, fz) };
  put(g, o, fx, fz, 0, () => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; rock(g, Math.cos(a) * .48, F.H(Math.cos(a) * .48, 0) - .06, Math.sin(a) * .48, .19, .25, a + .7, i & 1 ? o.stone : C.stoneDark) } flame(g, 0, .04, 0, .3, .9, 5, .22, .1); flame(g, -.16, .04, .12, .17, .65, 4, -.12, .08, '#ff9a30'); tripod(g, F, .68, 1.5, .5, .95); pot(g, .72, .9); K.smoke(g, 0, 1.2, 0) });
  put(g, o, fx + .1, fz + 1.2, .08, () => K.log(g, 0, .15, 0, 1.2, .18, 0, C.log, C.logEnd, 5)); put(g, o, fx - 1.1, fz - .35, 1.35, () => K.log(g, 0, .15, 0, 1, .18, 0, C.log, C.logEnd, 5));
  // unloaded by the cart, and firewood
  put(g, o, -3.55, .1, .3, () => { K.crate(g, 0, 0, .6, -.05); K.crate(g, .04, 0, .42, .5, .4) }); put(g, o, -2.85, .15, 0, () => K.barrel(g, 0, 0, .7, -.05)); put(g, o, -.35, 2.45, 0, () => K.sack(g, 0, 0, -.04, 1.4));
  // washing already out to dry
  const lx = 2.85, L = 1.9; put(g, o, lx, 1.5, .5, () => { const k = Math.cos(.5) * L / 2, y = m => o.H(lx + m * k, 1.5) - o.H(lx, 1.5); washing(g, o, L, 1.45, [[.42, .62, o.tint, .08], [.36, .45, C.cloth, -.06], [.5, .7, o.accent, .1]], y(-1), y(1)) });
} });

ART.add('well', { age: 1, w: 2.2, d: 2.2, budget: 180, draw(g, o) {
  const y = high(o, 1.4, 1.4) + .04, n = 8, R = .68, top = y + 1.75; K.shade(g, .82, () => g.box(0, o.base, 0, 1.9, y - o.base, 1.9, o.stone));
  const A = g.ring(0, 0, R + .06, n), B = g.ring(0, 0, R - .16, n); g.cyl(0, y, 0, R, R, .55, n, o.stone, 0); K.shade(g, 1.14, () => { for (let i = 0; i < n; i++) { const j = (i + 1) % n, P = (q, h) => [q[0], y + h, q[1]]; g.quad(P(A[i], .55), P(A[j], .55), P(A[j], .68), P(A[i], .68), o.stone); g.quad(P(A[i], .68), P(A[j], .68), P(B[j], .68), P(B[i], .68), o.stone) } });
  K.shade(g, .6, () => { for (let i = 0; i < n; i++) { const j = (i + 1) % n; g.quad([B[j][0], y + .4, B[j][1]], [B[i][0], y + .4, B[i][1]], [B[i][0], y + .68, B[i][1]], [B[j][0], y + .68, B[j][1]], o.stone) } }); K.at(g, 0, y + .42, 0, 0, () => disc(g, 0, R - .15, n, C.water));
  for (const m of [-1, 1]) K.beam(g, [m * .84, y - .02, 0], [m * .84, top + .1, 0], .15, o.wood); K.beam(g, [-.8, y + 1.25, 0], [.8, y + 1.25, 0], .13, C.plank);
  K.roof(g, { y: top, w: 1.75, d: 1.3, h: .66, ridge: 'x', ...o.lo, over: .16, gable: .12, courses: 2 });
  sheet(g, [.07, y + .95, .08], [.13, y + .95, .08], [.13, y + 1.2, .08], [.07, y + 1.2, .08], C.straw); g.cyl(.1, y + .72, .08, .12, .17, .25, 4, C.plank);
} });

// Pointing board: a plank with an arrow end, 16 triangles, plus a painted line
const arrow = (g, y, a, L, c, line) => K.at(g, 0, y, 0, a, () => { const P = [[-.22, -.13], [L - .2, -.13], [L, 0], [L - .2, .13], [-.22, .13]], z = .1, t = .05; for (const s of [1, -1]) { const q = P.map(p => [p[0], p[1], z + s * t]); if (s < 0) q.reverse(); for (let i = 1; i < 4; i++) g.tri(q[0], q[i], q[i + 1], c) } for (let i = 0; i < 5; i++) { const p = P[i], q = P[(i + 1) % 5]; g.quad([p[0], p[1], z - t], [q[0], q[1], z - t], [q[0], q[1], z + t], [p[0], p[1], z + t], c) } K.strip(g, 0, z + t + .02, -.08, 0, L - .28, 0, .06, line) });
ART.add('signpost', { age: 1, w: 1.4, d: 1.4, budget: 120, draw(g, o) {
  const v = o.r() * .4 - .2; g.box(0, -.3, 0, .15, 2.5, .15, o.wood); g.cyl(0, 2.2, 0, .16, 0, .2, 4, C.gold);
  arrow(g, 1.92, .4 + v, .74, C.pale, o.wood); arrow(g, 1.58, 3.5 + v, .74, o.tint, C.pale); arrow(g, 1.24, -.9 + v, .66, o.accent, C.pale);
  rock(g, .17, -.12, .1, .24, .32, .4, o.stone); rock(g, -.18, -.12, .06, .2, .27, 1, C.stoneDark); rock(g, .02, -.12, -.2, .2, .25, .2, o.stone);
} });

ART.add('bench', { age: 1, w: 1.9, d: 1, budget: 110, draw(g, o) {
  const y = high(o, 1.4, .4), side = o.r() < .5 ? 1 : -1;
  for (const m of [-1, 1]) { g.box(m * .58, -.3, 0, .16, y + .7, .42, o.stone); K.beam(g, [m * .58, y + .4, -.2], [m * .58, y + 1, -.34], .1, o.wood, 1) } g.box(0, y + .4, .02, 1.6, .1, .5, C.plank); K.block(g, [0, y + .84, -.24], [.8, 0, 0], [0, .13, -.045], [0, .012, .035], C.plank);
  // a cat sitting in the sun, tail over the edge
  K.at(g, side * .4, y + .5, .06, side * .45, () => { const c = '#e08a38', dk = '#b5652a'; g.cyl(0, 0, -.02, .16, .08, .32, 5, c, 0); g.box(0, .28, .02, .19, .16, .17, c); for (const m of [-1, 1]) spike(g, [m * .06, .43, .02], [m * .075, .55, .01], .055, dk); g.quad([-.05, .04, .15], [.05, .04, .15], [.04, .26, .11], [-.04, .26, .11], C.pale); K.beam(g, [.1, .04, .08], [.2, -.2, .24], .06, dk, 1) });
} });

// Two-wheeled barrow resting on its handles, which point to +z
const barrow = (g, c, L = 1.2, w = .74) => { g.box(0, .44, -.1, w, .09, L, c); for (const m of [-1, 1]) { wheel(g, m, w / 2 + .1, .36, -.15, .4); K.beam(g, [m * w * .42, .46, L / 2 - .12], [m * w * .4, .1, L / 2 + .5], .075, C.timber, 1) } };
ART.add('handcart', { age: 1, w: 1.3, d: 2.1, budget: 180, draw(g, o) {
  const y = high(o, .9, 0) * .3; K.at(g, 0, y, -.15, o.r() * .24 - .12, () => { barrow(g, C.plank); for (const m of [-1, 1]) g.box(m * .37, .53, -.1, .06, .2, 1.2, o.tint); g.box(0, .53, -.68, .68, .2, .06, o.tint);
    for (const [x, z, q, c] of [[-.12, -.42, .23, '#e8842c'], [.13, -.04, .2, '#8fb84e'], [-.1, .28, .2, '#e8842c']]) { g.cyl(x, .53, z, q * .7, q, q * .7, 5, c, 0); g.cyl(x, .53 + q * .7, z, q, q * .45, q * .75, 5, c) } });
} });

ART.add('haycart', { age: 1, w: 1.7, d: 2.2, budget: 170, draw(g, o) {
  const y = high(o, 1, 0) * .3; K.at(g, 0, y, -.2, o.r() * .16 - .08, () => { barrow(g, C.plank, 1.4, .9); for (const m of [-1, 1]) { K.beam(g, [m * .44, .5, -.72], [m * .6, 1.05, -.8], .08, C.log); }
    loft(g, [[-.95, .85, 0, 0], [-.82, .85, .4, .3], [-.3, .98, .56, .52], [.5, .9, .46, .36], [.78, .8, 0, 0]], 6, C.straw); K.beam(g, [.05, 1.1, .1], [.26, 1.86, -.06], .055, C.log); K.beam(g, [.1, 1.9, -.06], [.42, 1.81, -.06], .055, C.iron); for (const m of [-1, 0, 1]) spike(g, [.26 + m * .13, 1.85 - m * .04, -.06], [.33 + m * .13, 2.13 - m * .04, -.12], .035, C.iron) });
  put(g, o, .52, .82, 0, () => g.cyl(0, -.08, 0, .26, .05, .3, 5, C.straw));
} });

ART.add('trough', { age: 1, w: 2.2, d: 1.2, budget: 130, draw(g, o) {
  const y = high(o, 1.6, .6), L = 1.6, D = .62; for (const m of [-1, 1]) K.shade(g, .85, () => g.box(m * .5 - .1, -.35, .08, .28, y + .47, .5, o.stone));
  K.at(g, -.1, y + .1, .08, 0, () => { for (const m of [-1, 1]) { g.box(0, 0, m * (D / 2 - .05), L, .46, .1, o.stone); g.box(m * (L / 2 - .05), 0, 0, .1, .46, D - .2, o.stone) } g.quad([-L / 2 + .08, .36, D / 2 - .08], [L / 2 - .08, .36, D / 2 - .08], [L / 2 - .08, .36, -D / 2 + .08], [-L / 2 + .08, .36, -D / 2 + .08], '#58b4c0') });
  // wooden spout post, water falling in
  g.box(.45, -.35, -.38, .2, y + 1.62, .2, o.wood); g.cyl(.45, y + 1.27, -.38, .2, 0, .18, 4, o.tint); K.beam(g, [.45, y + 1, -.3], [.45, y + .93, .06], .11, C.plank, 1); K.beam(g, [.45, y + .92, .05], [.45, y + .44, .08], .06, '#a5dde2');
  put(g, o, .9, .3, 0, () => { g.cyl(0, -.08, 0, .13, .18, .36, 6, C.plank, 0); K.at(g, 0, .24, 0, 0, () => disc(g, 0, .16, 6, '#58b4c0')) });
} });

ART.add('lamp-1', { age: 1, w: 1, d: 1, budget: 80, draw(g, o) {
  g.box(0, -.3, 0, .15, 2.05, .15, o.wood); for (const [x, z] of [[.33, .19], [-.33, .19], [0, -.38]]) K.beam(g, [x, o.H(x, z) - .1, z], [0, .62, 0], .09, o.wood);
  g.cyl(0, 1.7, 0, .1, .25, .28, 6, C.iron); g.cyl(0, 1.62, 0, .13, .13, .1, 4, C.gold, 0); flame(g, 0, 1.94, 0, .21, .72, 5, .08, .03); K.smoke(g, 0, 2.7, 0);
} });

ART.add('lamp-2', { age: 2, w: 1, d: 1, budget: 140, draw(g, o) {
  const y = high(o, .5, .5) + .1, i = '#3f4048'; g.box(0, o.base, 0, .5, y - o.base, .5, o.stone); g.cyl(0, y, 0, .19, .09, .3, 6, i); g.cyl(0, y + .25, 0, .07, .055, 1.7, 5, i, 0);
  const t = y + 1.9; g.cyl(0, t - .1, 0, .07, .24, .14, 4, i); K.at(g, 0, t, 0, 0, () => { for (let f = 0; f < 4; f++) g.win(f, 0, .1, .17, .22, .34, i); g.cyl(0, .5, 0, .37, .1, .22, 4, o.tint); g.cyl(0, .7, 0, .1, 0, .2, 4, C.gold) });
  K.beam(g, [-.42, t - .26, 0], [.42, t - .26, 0], .06, i, 1);
  // little town banners either side
  for (const m of [-1, 1]) { const a = m * .1, b = m * .4, c = m > 0 ? o.accent : o.tint, q = (y0, y1, z, h) => sheet(g, [Math.min(a, b), y0, z], [Math.max(a, b), y0, z], [Math.max(a, b), y1, 0], [Math.min(a, b), y1, 0], h); q(t - .74, t - .28, .05, c); g.tri([Math.min(a, b), t - .74, .05], [(a + b) / 2, t - .92, .06], [Math.max(a, b), t - .74, .05], c); g.tri([Math.max(a, b), t - .74, .05], [(a + b) / 2, t - .92, .06], [Math.min(a, b), t - .74, .05], c); for (const f of [0, 2]) K.at(g, m * .25, t - .5, .03, f ? Math.PI : 0, () => K.strip(g, 0, .03, 0, -.1, 0, .1, .12, C.gold)) }
} });

ART.add('flowerbed', { age: 1, w: 1.8, d: 1.2, budget: 160, draw(g, o) {
  const { r } = o, y = high(o, 1.5, .9) + .22, cs = ['#e4574c', '#f4c542', '#f6efe2', '#c969b4', '#6f7fd6']; g.box(0, o.base, 0, 1.6, y - o.base, 1, o.stone); g.quad([-.7, y + .02, .4], [.7, y + .02, .4], [.7, y + .02, -.4], [-.7, y + .02, -.4], C.mud);
  // leafy clumps dotted with blooms, taller at the back
  const k = Math.floor(r() * 5); [[-.36, -.15, .37, .36], [.34, -.15, .38, .42], [-.5, .2, .24, .26], [.0, .19, .27, .3], [.49, .2, .24, .24]].forEach(([x, z, q, h], i) => { h += r() * .08; const c = cs[(i * 2 + k) % 5], t = r() * 2; g.cyl(x, y, z, q, q * .55, h, 5, i & 1 ? C.leaf : C.leafDark); for (let j = 0; j < 4; j++) { const a = t + j * 2.1, d = j ? q * .58 : 0; g.cyl(x + Math.cos(a) * d, y + h * (j ? .62 : 1), z + Math.sin(a) * d, j ? .11 : .15, 0, .12, 4, j === 2 ? cs[(i * 2 + k + 1) % 5] : c) } });
} });

ART.add('laundry', { age: 1, w: 2.2, d: 1, budget: 90, draw(g, o) {
  const { r } = o, L = 1.95, c = [o.tint, C.cloth, o.accent, '#e2b040', '#5a8fa8'], k = Math.floor(r() * 5), z = r() * .06 + .06; washing(g, o, L, 1.6, [[.44, .78, c[k], z], [.3, .5, c[(k + 1) % 5], -z], [.5, .92, c[(k + 2) % 5], z], [.27, .45, c[(k + 3) % 5], -z]], o.H(-L / 2, 0), o.H(L / 2, 0));
  put(g, o, .5, .3, .3, () => { g.cyl(0, -.05, 0, .17, .24, .27, 5, C.plank, 0); g.cyl(0, .2, 0, .23, .08, .16, 4, C.cloth) });
} });

ART.add('notice-board', { age: 1, w: 1.8, d: 1, budget: 120, draw(g, o) {
  const y = high(o, 1.3, 0); for (const m of [-1, 1]) g.box(m * .62, -.35, 0, .13, y + 2, .13, o.wood); g.box(0, y + .62, 0, 1.2, .9, .08, C.plank);
  K.roof(g, { y: y + 1.72, w: 1.45, d: .3, h: .2, ridge: 'x', ...o.hi, over: .1, gable: .08, courses: 1 });
  const P = (f, s, h, w, l, c, t = 0) => K.strip(g, f, .065, s, y + h, s + t, y + h + l, w, c); P(0, -.36, .92, .3, .46, C.pale, .03); P(0, 0, .74, .34, .4, C.cloth, -.03); P(0, .37, .96, .28, .4, '#efd98f', .04); P(0, .36, .7, .22, .18, C.pale); P(2, -.25, .8, .36, .5, C.pale, .02); P(2, .25, .9, .3, .4, '#efd98f', -.03);
  // a red wax seal on the big one, a picture on another
  K.strip(g, 0, .09, 0, y + .8, 0, y + .9, .1, '#b3261e'); K.strip(g, 0, .09, -.35, y + 1.1, -.34, y + 1.26, .16, o.accent); for (const k of [.98, 1.05]) K.strip(g, 0, .09, -.1, y + k, .08, y + k, .03, C.iron);
} });

ART.add('goat', { age: 1, w: 1.5, d: 1.6, budget: 150, draw(g, o) {
  const c = pick(o.r, ['#f1ebdf', '#a9764a', '#d8c4a2']), dk = c === '#f1ebdf' ? '#8a6a4c' : '#f1ebdf', y0 = .5; put(g, o, .2, -.16, -.95, () => {
    for (const x of [-.13, .13]) for (const z of [-.27, .24]) K.beam(g, [x, -.12, z], [x, .5, z], .1, c);
    loft(g, [[-.42, .66, 0, 0], [-.36, .64, .17, .19], [.02, .6, .21, .22], [.33, .66, .16, .2], [.42, .7, 0, 0]], 6, c); K.beam(g, [0, .7, .28], [0, 1.05, .5], .17, c);
    K.block(g, [0, 1.08, .6], [.09, 0, 0], [0, .1, .03], [0, -.07, .2], c, 'n'); K.block(g, [0, 1.01, .8], [.065, 0, 0], [0, .06, .02], [0, -.02, .05], dk, 'N');
    for (const m of [-1, 1]) { spike(g, [m * .06, 1.12, .54], [m * .17, 1.5, .24], .065, C.timber); sheet(g, [m * .08, 1.12, .5], [m * .24, 1.04, .48], [m * .22, 1.1, .5], [m * .08, 1.18, .52], dk) }
    spike(g, [0, .97, .78], [0, .76, .74], .07, dk); K.beam(g, [0, .76, -.38], [0, .95, -.5], .08, dk, 1) });
  put(g, o, .52, .5, 0, () => { K.beam(g, [0, -.2, 0], [.04, .42, 0], .1, C.log, 1) }); { const h = .33 + o.H(.52, .5), H = o.H(.2, 0); sheet(g, [-.12, H + .8, .16], [.52, h, .5], [.52, h + .04, .5], [-.12, H + .85, .16], C.straw) };
} });

ART.add('geese', { age: 1, w: 1.8, d: 1.6, budget: 180, draw(g, o) {
  const { r } = o, goose = (x, z, a, c, up) => put(g, o, x, z, a, () => { const b = '#ee8a2a'; loft(g, [[-.42, .5, 0, 0], [-.16, .38, .17, .15], [.14, .34, .16, .17], [.28, .4, 0, 0]], 6, c); K.beam(g, [0, .38, .14], up ? [0, .84, .27] : [0, .5, .42], .1, c); const hy = up ? .86 : .46, hz = up ? .3 : .48; g.box(0, hy - .06, hz, .13, .13, .17, c); g.tri([-.05, hy - .03, hz + .08], [.05, hy - .03, hz + .08], [0, hy - .02, hz + .25], b); g.tri([-.05, hy - .03, hz + .08], [0, hy - .02, hz + .25], [0, hy + .05, hz + .08], b); g.tri([.05, hy - .03, hz + .08], [0, hy + .05, hz + .08], [0, hy - .02, hz + .25], b); for (const m of [-1, 1]) sheet(g, [m * .07, -.05, .06], [m * .07 + .05, -.05, .06], [m * .07 + .05, .26, 0], [m * .07, .26, 0], b) });
  const v = r(); goose(-.28, .3, .5 + v * .4, '#fbf8f0', 1); goose(.42, .1, -.5 - v * .4, '#fbf8f0', 1); goose(-.2, -.42, 1.9, '#b7aea2', 0);
} });
}
