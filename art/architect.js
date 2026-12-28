// The Architects' trade: drawing office, builders' yard and academy. Miniature domes and arches, plans on tables, a treadwheel crane.
{
const K = ART.K, C = K.C, PI = Math.PI, INK = '#2f4f86', SHEET = '#f6efdc';
// Stand something on the sloping ground
const on = (g, o, x, z, a, f) => K.at(g, x, o.H(x, z), z, a, f);
// A sheet of drawings in any plane: centre, right and up directions (unit), size, and lines in -1..1 both ways
const sheet = (g, c, U, V, w, h, lines, t = .045, paper = SHEET, ink = INK) => {
  const N = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]], P = (u, v, n) => [0, 1, 2].map(i => c[i] + U[i] * u + V[i] * v + N[i] * n);
  K.face(g, [P(-w / 2, -h / 2, .02), P(w / 2, -h / 2, .02), P(w / 2, h / 2, .02), P(-w / 2, h / 2, .02)], paper, N);
  for (const [a, b, d, e] of lines) { const x0 = a * w / 2, y0 = b * h / 2, x1 = d * w / 2, y1 = e * h / 2, l = Math.hypot(x1 - x0, y1 - y0), p = -(y1 - y0) / l * t / 2, q = (x1 - x0) / l * t / 2; K.face(g, [P(x0 - p, y0 - q, .04), P(x1 - p, y1 - q, .04), P(x1 + p, y1 + q, .04), P(x0 + p, y0 + q, .04)], ink, N) }
};
const arc = (n, x, y, rx, ry, a = PI) => Array.from({ length: n }, (_, i) => [x + Math.cos(a * i / n) * rx, y + Math.sin(a * i / n) * ry, x + Math.cos(a * (i + 1) / n) * rx, y + Math.sin(a * (i + 1) / n) * ry]);
const FRONT = [[-.8, -.72, .8, -.72], [-.55, -.72, -.55, -.12], [.55, -.72, .55, -.12], [-.18, -.72, -.18, -.12], [.18, -.72, .18, -.12], [-.72, -.12, .72, -.12], ...arc(5, 0, -.12, .52, .72), [0, .6, 0, .85]]; // a domed front
const PLAN = [[-.75, -.7, .75, -.7], [.75, -.7, .75, .7], [.75, .7, -.75, .7], [-.75, .7, -.75, -.7], ...arc(6, 0, 0, .42, .5, 2 * PI)]; // the same from above
// Drawing on an easel, facing +z
const easel = (g, w, h, lines, wood, y = .55) => { const k = .2, V = [0, Math.cos(k), -Math.sin(k)], c = [0, y + h / 2, 0]; for (const m of [-1, 1]) K.beam(g, [m * w * .36, -.15, .22], [m * w * .2, y + h + .12, -.16], .08, wood); K.beam(g, [0, -.15, -.6], [0, y + h * .8, -.12], .07, wood); K.block(g, c, [w / 2 + .06, 0, 0], V.map(v => v * (h / 2 + .06)), [0, Math.sin(k) * .03, Math.cos(k) * .03], wood, 'V'); sheet(g, [0, c[1] + .006, .03], [1, 0, 0], V, w, h, lines); K.beam(g, [-w / 2, y - .03, .16], [w / 2, y - .03, .16], .08, wood) };
// Trestle table with a plan spread on it, top at y = .72
const table = (g, w, d, wood, lines = PLAN, px = 0) => { for (const m of [-1, 1]) { K.beam(g, [m * w * .36, -.15, d * .4], [m * w * .36, .66, 0], .08, wood); K.beam(g, [m * w * .36, -.15, -d * .4], [m * w * .36, .66, 0], .08, wood) } K.block(g, [0, .68, 0], [w / 2, 0, 0], [0, .04, 0], [0, 0, d / 2], C.plank); sheet(g, [px, .72, 0], [1, 0, 0], [0, 0, -1], Math.min(w * .8, 1), d * .8, lines) };
const roll = (g, x, y, z, a, len = .6) => K.at(g, x, y, z, a, () => { K.log(g, 0, .07, 0, len, .07, 0, SHEET, INK, 5) });
// A miniature domed temple. s: its radius
const temple = (g, x, y, z, s, dome, wall = C.marble, tip = 1) => {
  g.cyl(x, y, z, s * 1.35, s * 1.35, s * .18, 8, wall); g.cyl(x, y + s * .18, z, s * .98, s * .98, s * 1.05, 8, wall, 0); const R = s * .98 * .924 + .015;
  for (let i = 0; i < 8; i++) K.at(g, x, 0, z, (i + .5) / 8 * 2 * PI, () => { const a = s * .2, t = y + s * .9; K.face(g, [[-a, y + s * .2, R], [a, y + s * .2, R], [a, t - s * .1, R], [a * .5, t, R], [-a * .5, t, R], [-a, t - s * .1, R]], '#7d6a63', [0, 0, 1]) });
  g.cyl(x, y + s * 1.23, z, s * 1.16, s * 1.16, s * .15, 8, wall); K.dome(g, x, y + s * 1.38, z, s * .98, s * .98, dome, { n: 8, seg: 3 }); if (tip) g.cyl(x, y + s * 2.28, z, s * .14, 0, s * .55, 4, C.gold);
};
// The guild's sign: gold dividers on a blue disc. f, s, y, off as in g.win
const badge = (g, f, s, y, off, r) => { const O = [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]][f], disc = (q, e, c) => K.face(g, Array.from({ length: 10 }, (_, i) => K.on(f, s + Math.cos(i / 10 * 2 * PI) * q, y + Math.sin(i / 10 * 2 * PI) * q, off + e)), c, O); disc(r, .03, C.gold); disc(r * .84, .05, '#2d4a6e'); const L = (...q) => K.strip(g, f, off + .07, ...q.map((v, i) => (i % 2 ? y : s) + v * r), r * .17, C.gold); L(0, .5, -.42, -.6); L(0, .5, .42, -.6); K.strip(g, f, off + .09, s - r * .17, y + r * .5, s + r * .17, y + r * .5, r * .34, C.gold) };
// Cut stone block in the site's own colour
const cut = (g, o, x, y, z, w, h, d, a = 0, k = 1.15) => K.shade(g, k, () => g.box(x, y, z, w, h, d, o.stone, a));

ART.add('architect-1', { age: 3, w: 5.4, d: 5, budget: 1000, draw(g, o) {
  const p = K.late(o), L = o.wood, r = o.r, m = r() < .5 ? -1 : 1, w = 2.9, d = 3.2, hx = -m * 1.02, hz = -.6, F = d / 2, y1 = 2.35, y2 = 4.35, side = m > 0 ? 1 : 3, out = m > 0 ? 3 : 1;
  K.at(g, hx, 0, hz, 0, () => {
    K.footing(g, o, w, d, .25); g.box(0, .25, 0, w, y2 - .25, d, p.stucco); K.quoins(g, w, .25, d, y1 - .25, p.trim, [0]); K.ledge(g, w, y1, d, p.trim, .1, .13);
    K.hip(g, { y: y2, w, d, h: 1.15, style: 'tile', color: p.tile, over: .32, courses: 3 });
    // the studio: one great window for the light
    K.wins(g, 0, F, y1 + .5, 2.5, 3, .58, 1.2, p.trim, { arch: 1, bar: L }); K.strip(g, 0, F + .09, -1.3, y1 + .4, 1.3, y1 + .4, .13, p.trim);
    K.arch(g, 0, -m * .7, .25, F, .78, 1.6, { color: o.accent, ring: p.trim }); cut(g, o, -m * .7, o.base, F + .22, 1.15, .22 - o.base, .5); 
    K.arch(g, 0, m * .62, .85, F, .6, 1, { ring: p.trim, bar: L }); badge(g, 0, -m * .02, 1.95, F, .3);
    K.wins(g, out, w / 2, y1 + .55, d, 2, .5, 1, p.trim, { shut: p.iron }); K.wins(g, 2, F, y1 + .55, w, 2, .5, 1, p.trim, { shut: p.iron }); K.arch(g, 2, 0, .8, F, .55, 1, { ring: p.trim });
    K.arch(g, side, m * .1, y1 + .1, w / 2, .7, 1.5, { color: o.accent, ring: p.trim }); K.chimney(g, -m * .8, -.9, y2, y2 + 1.5, p.stucco2, .42);
  });
  // the loggia, open to the street, with the great model on its roof
  const lw = 2, ld = 2.5, lx = m * 1.43, lz = -.55, top = 2.3;
  K.at(g, lx, 0, lz, 0, () => {
    g.box(0, o.base, 0, lw, .25 - o.base, ld, o.stone); K.arcade(g, { w: lw, h: top - .25, y: .25, z: ld / 2, n: 1, d: .3, pier: .5, color: p.stucco2, trim: p.trim });
    K.arcade(g, { x: m * lw / 2, z: 0, a: m * PI / 2, w: ld - .02, h: top - .25, y: .25, n: 2, d: .28, pier: .3, color: p.stucco2 });
    g.box(0, .25, -ld / 2 + .1, lw, top - .25, .18, p.stucco2); g.box(0, top, 0, lw + .2, .16, ld + .2, p.trim);
    for (const [x, z, a, b] of [[0, ld / 2, lw + .12, .12], [0, -ld / 2, lw + .12, .12], [m * lw / 2, 0, .12, ld - .12]]) g.box(x, top + .16, z, a, .3, b, p.stucco2);
    g.cyl(0, top + .16, .1, .98, .9, .42, 8, p.trim, 0); temple(g, 0, top + .5, .1, .74, C.copper); K.arch(g, 2, 0, .8, ld / 2 - .01, .6, 1, { ring: p.trim }); K.at(g, 0, .25, 0, .1, () => table(g, 1.2, .8, L, FRONT));
  });
  // outside: a drawing on the easel, and a small arch with its plan
  on(g, o, m * .15, 1.75, -m * .12, () => easel(g, .85, 1, FRONT, L));
  on(g, o, m * 1.75, 1.75, m * .1, () => { g.box(0, -.3, 0, 1.25, .75, .75, C.plank); g.box(0, .45, 0, 1.35, .06, .85, L); K.arcade(g, { x: 0, y: .51, z: .16, w: 1.05, h: .72, n: 1, d: .34, pier: .4, color: C.marble, }) });
  on(g, o, -m * 2.2, 1.65, 0, () => { K.barrel(g, 0, 0, .55); for (let i = 0; i < 3; i++) K.beam(g, [i * .1 - .1, .4, 0], [(i - 1) * .22, 1.05 - i % 2 * .12, .05], .1, SHEET, 1) });
} });

// Wheel you walk in, axle along z
const tread = (g, x, y, z, R, e, L) => {
  const n = 12, P = (i, q, s) => [x + Math.cos(i / n * 2 * PI) * q, y + Math.sin(i / n * 2 * PI) * q, z + s];
  for (let i = 0; i < n; i++) { g.quad(P(i, R, e), P(i, R, -e), P(i + 1, R, -e), P(i + 1, R, e), i & 1 ? C.plank : C.log); g.quad(P(i + 1, R - .12, e), P(i + 1, R - .12, -e), P(i, R - .12, -e), P(i, R - .12, e), i & 1 ? C.log : C.plank); g.quad(P(i, R - .17, e), P(i, R, e), P(i + 1, R, e), P(i + 1, R - .17, e), C.logEnd); g.quad(P(i + 1, R - .17, -e), P(i + 1, R, -e), P(i, R, -e), P(i, R - .17, -e), C.logEnd) }
  for (const s of [e - .04]) for (const t of [.35, .35 + PI / 2]) K.beam(g, [x - Math.cos(t) * (R - .1), y - Math.sin(t) * (R - .1), z + s], [x + Math.cos(t) * (R - .1), y + Math.sin(t) * (R - .1), z + s], .1, L); K.log(g, x, y, z, e * 2 + .6, .13, 1, C.timber);
};

ART.add('architect-2', { age: 3, w: 5.4, d: 5, budget: 1000, draw(g, o) {
  const p = K.late(o), L = o.wood, r = o.r, w = 2.6, d = 1.9;
  // the office, tucked in the corner
  K.at(g, -1.25, 0, -1.4, 0, () => {
    const H = 3.1; K.footing(g, o, w, d, .25); g.box(0, .25, 0, w, H - .25, d, p.stucco); K.ledge(g, w, 1.9, d, p.trim, .08, .12); K.hip(g, { y: H, w, d, h: .95, style: 'tile', color: p.tile, over: .28, courses: 3 });
    K.arch(g, 0, .1, .25, d / 2, .7, 1.4, { color: o.accent, ring: p.trim }); K.wins(g, 0, d / 2, 2.12, w - .2, 3, .42, .68, p.trim, { arch: 1 }); K.wins(g, 3, w / 2, 1, d, 1, .5, .7, p.trim, { shut: p.iron }); K.wins(g, 2, d / 2, 1, w, 2, .5, .75, p.trim, { shut: p.iron }); badge(g, 0, .92, 1.42, d / 2, .28);
  });
  // the crane: a wheel in a stout frame, and a long jib under a little roof
  const x = 1.45, z = -.95, wz = -.2, R = 1.12, wy = 1.5 + Math.max(0, o.H(x, 0)); cut(g, o, x, o.base, -.5, 2.2, .3 + Math.max(0, o.H(2.5, 0)) - o.base, 1.7, 0, 1);
  tread(g, x, wy, wz, R, .34, L); g.box(x, .2, z, .3, 4.5, .3, L);
  for (const m of [-1, 1]) { K.beam(g, [x + m * .95, .3, wz + .5], [x, wy + .2, wz + .5], .15, L); K.beam(g, [x + m * .95, .3, z], [x, 3.4, z], .15, L) }
  const tip = [-.95, 6, 1.1], tail = [x + .5, 4.05, z - .42]; K.beam(g, tail, tip, .24, L, 1); K.beam(g, [x, 3, z], [.35, 4.93, .02], .16, L); K.hip(g, { x, z, y: 4.85, w: .9, d: .9, h: .75, style: 'tile', color: p.tile, over: .22, courses: 2, knob: 0 });
  K.block(g, [tail[0], 3.7, tail[2]], [.28, 0, .2], [0, .32, 0], [-.18, 0, .25], o.stone); K.beam(g, [x, wy + .1, wz - .1], [x - .1, 4.55, z + .2], .06, C.straw); K.wheel(g, tip[0], tip[1] - .12, tip[2], .24, 1);
  // the arch going up on its timber centring; the keystone is on its way down
  const ax = -.95, az = 1.1, ri = .93, ro = 1.42, sp = 1.35, e = .34, q = (a, s, zz) => [ax - Math.cos(a) * s, sp + Math.sin(a) * s, az + zz], wedge = (a, b, dy, k) => { const A = [q(a, ri, e), q(b, ri, e), q(b, ro, e), q(a, ro, e)], B = [q(a, ri, -e), q(b, ri, -e), q(b, ro, -e), q(a, ro, -e)], up = v => v.map(t => [t[0], t[1] + dy, t[2]]), a1 = up(A), b1 = up(B), M = (a + b) / 2, D = [-Math.cos(M), Math.sin(M), 0], T = [Math.sin(M), Math.cos(M), 0]; K.shade(g, k, () => { K.face(g, a1, o.stone, [0, 0, 1]); K.face(g, b1, o.stone, [0, 0, -1]); const S = (i, j, n) => K.face(g, [a1[i], a1[j], b1[j], b1[i]], o.stone, n); S(2, 3, D); S(0, 1, D.map(v => -v)); S(0, 3, T.map(v => -v)); S(1, 2, T) }) };
  for (const m of [-1, 1]) { const c = ax + m * (ri + ro) / 2; cut(g, o, c, o.base, az, .66, .28 - o.base, .84, 0, 1); cut(g, o, c, .28, az, .49, .5, .68, 0, 1.2); cut(g, o, c, .78, az, .49, .47, .68, 0, 1.1); cut(g, o, c, 1.22, az, .6, .13, .8, 0, 1.3) }
  for (let i = 0; i < 9; i++) wedge(i / 9 * PI + .012, (i + 1) / 9 * PI - .012, i === 4 ? .95 : 0, i === 4 ? 1.35 : [1.2, 1.08, 1.24, 1.12][i % 4]);
  K.beam(g, [ax, sp + ro + .85, az], [tip[0], tip[1] - .1, tip[2]], .06, C.straw); g.box(ax, sp + ri + .93, az, .1, ro - ri + .08, .74, C.timber);
  for (let i = 0; i < 6; i++) { const a = q(i / 6 * PI, ri - .05, 0), b = q((i + 1) / 6 * PI, ri - .05, 0); K.beam(g, a, b, .09, C.plank) } K.beam(g, [ax - ri, sp, az], [ax + ri, sp, az], .13, C.plank); for (const a of [.7, PI / 2, PI - .7]) K.beam(g, [ax, sp, az], q(a, ri - .05, 0), .1, C.plank); for (const m of [-1, 1]) K.beam(g, [ax + m * .6, o.base + .4, az], [ax + m * .6, sp, az], .12, C.log);
  // the model it is copied from, on a table with the plans
  on(g, o, 1.6, 1.65, -.12, () => { table(g, 1.7, .95, L, PLAN, -.36); temple(g, .48, .72, 0, .27, C.copper); roll(g, -.35, .74, -.36, .15) });
} });

ART.add('architect-3', { age: 3, w: 6, d: 6, budget: 1300, draw(g, o) {
  const p = K.late(o), L = o.wood, r = o.r, m = r() < .5 ? -1 : 1, w = 4.9, d = 3.8, bz = -.85, F = d / 2, y0 = .45, y1 = 3.75, dome = p.tile, on8 = (R, f) => { for (let i = 0; i < 8; i++) K.at(g, 0, 0, bz, (i + .5) / 8 * 2 * PI, () => f(R * .924, i)) };
  K.at(g, 0, 0, bz, 0, () => {
    K.footing(g, o, w, d, y0, o.stone); g.box(0, y0, 0, w, y1 - y0, d, p.stucco); K.ledge(g, w, y1, d, p.trim, .2, .18); for (const a of [-1, 1]) for (const b of [-1, 1]) { g.box(a * (w / 2 - .13), y0, b * (F - .13), .4, y1 - y0, .4, p.trim); g.cyl(a * (w / 2 - .05), y1 + .1, b * (F - .05), .26, 0, 1.15, 4, C.marble) }
    K.pediment(g, 0, y1 + .18, F + .16, 2.3, 1, .8, p.stucco2, p.trim); badge(g, 0, 0, y1 + .5, F + .16, .28);
    K.hip(g, { y: y1 + .18, w, d, h: 1, style: 'tile', color: p.tile, over: .12, courses: 2, knob: 0 });
    for (const f of [1, 3]) K.wins(g, f, w / 2, 1.5, d - .4, 2, .6, 1.5, p.trim, { arch: 1, bar: L }); K.wins(g, 2, F, 1.5, w - .4, 3, .6, 1.5, p.trim, { arch: 1 }); for (const s of [-1, 1]) K.arch(g, 0, s * 2.02, 1.4, F, .5, 1.4, { ring: p.trim, bar: L });
  });
  // the dome: eight sides, pale ribs, round windows in the drum
  const R = 1.72, yd = 5.35, hd = 2.15, prof = [[1, 0], [.93, .36], [.74, .67], [.47, .89], [.2, 1]]; g.cyl(0, y1, bz, R, R, yd - y1, 8, p.stucco2, 0); g.cyl(0, yd - .16, bz, R + .16, R + .16, .18, 8, p.trim);
  on8(R, (q, i) => K.face(g, Array.from({ length: 7 }, (_, j) => [Math.cos(j / 7 * 2 * PI) * .33, yd - .62 + Math.sin(j / 7 * 2 * PI) * .33, q + .03]), p.trim, [0, 0, 1])); on8(R, (q, i) => K.face(g, Array.from({ length: 7 }, (_, j) => [Math.cos(j / 7 * 2 * PI) * .22, yd - .62 + Math.sin(j / 7 * 2 * PI) * .22, q + .05]), null, [0, 0, 1]));
  for (let i = 0; i < 4; i++) { const [a, b] = prof[i], [c, e] = prof[i + 1]; K.shade(g, i % 2 ? .95 : 1.04, () => g.cyl(0, yd + b * hd, bz, a * R, c * R, (e - b) * hd, 8, o.snow && i > 1 ? '#eef3f6' : dome, 0)); for (let j = 0; j < 8; j++) K.at(g, 0, 0, bz, j / 8 * 2 * PI + PI / 2, () => K.face(g, [[-.1, yd + b * hd + .02, a * R + .04], [.1, yd + b * hd + .02, a * R + .04], [.08, yd + e * hd + .02, c * R + .04], [-.08, yd + e * hd + .02, c * R + .04]], p.trim, [0, .5, 1])) }
  { const t = yd + hd; g.cyl(0, t - .06, bz, .5, .5, .14, 8, p.trim); g.cyl(0, t + .08, bz, .28, .28, .62, 6, C.marble, 0); g.cyl(0, t + .7, bz, .42, 0, .55, 6, o.snow ? '#eef3f6' : dome, 0); g.ball(0, t + 1.35, bz, .14, C.gold) }
  // portico of three arches, its terrace set out with the masterpieces in miniature
  const pw = 3.3, pz = 2.15, back = bz + F, top = 2.85; g.box(0, o.base, (back + pz) / 2, pw + .3, y0 - o.base, pz - back + .1, o.stone); for (let i = 0; i < 2; i++) g.box(0, o.base, pz + .26 + i * .26, 2.6 - i * .02, .3 - i * .15 - o.base, .28, p.trim);
  K.arcade(g, { y: y0, z: pz, w: pw, h: top - y0, n: 3, d: .3, pier: .26, color: p.stucco2, trim: p.trim }); for (const s of [-1, 1]) K.at(g, s * pw / 2, 0, (back + pz - .3) / 2, 0, () => g.box(-s * .1, y0, 0, .2, top - y0, pz - .3 - back, p.stucco2)); g.box(0, top + .02, (back + pz) / 2, pw + .2, .14, pz - back + .1, p.trim);
  K.arch(g, 0, 0, y0, back, .95, 1.9, { color: o.accent, ring: p.trim });
  const mz = (back + pz) / 2 + .08; temple(g, 0, top + .16, mz + .05, .4, C.copper); K.at(g, -m * 1.12, top + .16, mz, 0, () => { K.arcade(g, { z: .17, w: .84, h: .68, n: 1, d: .34, pier: .3, color: C.marble }) });
  K.at(g, m * 1.12, top + .16, mz, 0, () => { g.box(0, 0, 0, .56, .22, .56, C.marble); g.cyl(0, .22, 0, .24, .15, .9, 4, C.marble); g.cyl(0, 1.12, 0, .15, 0, .22, 4, C.gold) });
  // drawings out in the light
  on(g, o, -m * 2.3, 2.15, m * .2, () => easel(g, .85, 1, FRONT, L));
} });

ART.add('architect-extra', { age: 3, w: 2, d: 2, budget: 220, draw(g, o) {
  const L = o.wood; on(g, o, .38, -.22, -.1, () => { g.box(0, -.25, 0, .72, .75, .72, L); g.box(0, .5, 0, 1.08, .1, 1.08, C.plank); temple(g, 0, .6, 0, .38, C.copper) });
  on(g, o, -.5, .42, .25, () => easel(g, .72, .85, [FRONT[0], FRONT[1], FRONT[2], ...FRONT.slice(5, 11)], L, .4));
} });
}
