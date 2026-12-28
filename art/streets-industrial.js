// The hearth in age 4, and the small things that fill an industrial street.
{
const K = ART.K, C = K.C, TAU = 6.2832, HOT = '#ffdf6b', FIRE = '#ff7a22', RED = '#c63a2c', SNOW = '#eef3f6';
const put = (g, o, x, z, a, f) => K.at(g, x, o.H(x, z), z, a, f);
// Highest ground under a w × d patch, so slabs never sink into a slope
const high = (o, w, d) => { let m = 0; for (const x of [-w / 2, 0, w / 2]) for (const z of [-d / 2, 0, d / 2]) m = Math.max(m, o.H(x, z)); return m };
const disc = (g, x, y, z, r, n, h, o = 0) => { const A = g.ring(x, z, r, n, o); for (let i = 1; i < n - 1; i++) g.tri([A[0][0], y, A[0][1]], [A[i][0], y, A[i][1]], [A[i + 1][0], y, A[i + 1][1]], h) };
// Eight-sided block that sits square to the streets
const oct = (g, y0, y1, r, h, top = 1) => g.prism(g.ring(0, 0, r, 8, TAU / 16), y0, y1, h, top);
// Flat shape seen from both sides
const sheet = (g, a, b, c, d, h) => { g.quad(a, b, c, d, h); g.quad(d, c, b, a, h) };
// Teardrop flame, yellow at its foot and hot at the tip; lx, lz lean it. 3n triangles
const flame = (g, x, y, z, r, h, n = 5, lx = 0, lz = 0, tip = FIRE, foot = HOT) => { const A = g.ring(x, z, r * .7, n), B = g.ring(x + lx * .15, z + lz * .15, r, n), t = y + h * .3; for (let i = 0; i < n; i++) { const j = (i + 1) % n; g.quad([A[i][0], y, A[i][1]], [A[j][0], y, A[j][1]], [B[j][0], t, B[j][1]], [B[i][0], t, B[i][1]], foot); g.tri([B[i][0], t, B[i][1]], [B[j][0], t, B[j][1]], [x + lx, y + h, z + lz], i % 2 ? tip : C.ember) } };
// Rough field stone, 10 triangles
const rock = (g, x, y, z, r, h, a, c) => { const A = g.ring(x, z, r, 4, a), B = g.ring(x, z, r * .68, 4, a + .15); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; g.quad([A[i][0], y, A[i][1]], [A[j][0], y, A[j][1]], [B[j][0], y + h, B[j][1]], [B[i][0], y + h, B[i][1]], c) } g.quad(...B.map(p => [p[0], y + h, p[1]]), c) };
// Spoked wheel rolling along z, axle along x. 6n + 4 per spoke pair
const hoop = (g, x, y, z, R, { n = 9, rim = .09, w = .035, color = C.timber, spokes = 3, sc = color } = {}) => {
  const P = (a, r, s) => [x + s, y + Math.sin(a) * r, z + Math.cos(a) * r], r = R - rim;
  for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, m = (a + b) / 2; for (const s of [-w, w]) K.face(g, [P(a, R, s), P(b, R, s), P(b, r, s), P(a, r, s)], color, [s, 0, 0]); K.face(g, [P(a, R, w), P(b, R, w), P(b, R, -w), P(a, R, -w)], color, [0, Math.sin(m), Math.cos(m)]) }
  for (let i = 0; i < spokes; i++) { const a = i / spokes * TAU / 2 + .3, e = rim * .32 / r; for (const s of [-1, 1]) K.face(g, [P(a - e, r, s * .01), P(a + e, r, s * .01), P(a + TAU / 2 - e, r, s * .01), P(a + TAU / 2 + e, r, s * .01)], sc, [s, 0, 0]) }
};
// Pigeon looking along +z, feet at y. 21 triangles
const pigeon = (g, x, y, z, a, c = '#8d95a8') => K.at(g, x, y, z, a, () => { g.cyl(0, .02, 0, .07, .1, .1, 5, c, 0); g.cyl(0, .12, .02, .1, .03, .16, 5, c, 0); g.tri([-.05, .1, -.06], [0, .16, -.02], [0, .06, -.28], c); g.tri([.05, .1, -.06], [0, .06, -.28], [0, .16, -.02], c); g.box(0, .24, .05, .1, .1, .12, '#5e7f86') });
// A fan of cloth or painted tin in n panels of two colours, from radius r at y up to a point; hem hangs below
const fan = (g, y, r, h, n, a, b, hem = 0, r1 = 0, turn = 0) => { const A = g.ring(0, 0, r, n, turn), B = g.ring(0, 0, r1, n, turn); for (let i = 0; i < n; i++) { const j = (i + 1) % n, c = K.snow && !hem ? SNOW : i % 2 ? b : a, p = [A[i][0], y, A[i][1]], q = [A[j][0], y, A[j][1]]; if (r1) g.quad(p, q, [B[j][0], y + h, B[j][1]], [B[i][0], y + h, B[i][1]], c); else g.tri(p, q, [0, y + h, 0], c); if (hem) g.quad([p[0], y - hem, p[2]], [q[0], y - hem, q[2]], q, p, i % 2 ? a : b) } };

// The first campfire still burns under four iron arches that carry the town's flame high above the roofs
ART.add('hearth-5', { age: 4, w: 3.8, d: 3.8, budget: 700, draw(g, o) {
  const p = K.late(o), y = high(o, 2.8, 2.8) + .14, st = o.stone, ir = p.iron, br = C.brass;
  K.shade(g, .84, () => oct(g, o.base, y, 1.98, st)); K.shade(g, 1.02, () => oct(g, y, y + .2, 1.68, p.brickTrim));
  const b = y + .2, L = [[1.2, .95], [1.13, 1.75], [.92, 2.55], [.6, 3.2], [.46, 3.8]];
  for (let i = 0; i < 4; i++) {
    // corner pier with a brass cap, and the leg springing from it
    K.at(g, 0, b, 0, TAU / 8 + i * TAU / 4, () => { g.box(0, -.02, 1.22, .58, .74, .58, p.brick); K.shade(g, 1.08, () => g.box(0, .72, 1.22, .72, .14, .72, p.brickTrim)); g.cyl(0, .84, 1.2, .24, .13, .18, 4, br);
      for (let k = 0; k < 4; k++) { const [r0, y0] = L[k], [r1, y1] = L[k + 1]; K.beam(g, [0, y0 - .03, r0], [0, y1 + .03, r1], .2 - k * .015, ir) } });
    // arch between two legs with a gilded flame shield at its crown
    K.at(g, 0, b, 0, i * TAU / 4, () => { K.beam(g, [-.78, 1.82, .78], [0, 2.52, .66], .11, ir); K.beam(g, [.78, 1.82, .78], [0, 2.52, .66], .11, ir); K.beam(g, [-.64, 2.6, .64], [.64, 2.6, .64], .12, ir);
      const z = .76, c = i % 2 ? o.accent : o.tint; g.quad([-.27, 2.42, z], [.27, 2.42, z], [.27, 2.86, z], [-.27, 2.86, z], c); g.tri([-.27, 2.42, z], [0, 2.14, z], [.27, 2.42, z], c); g.tri([-.13, 2.42, z + .02], [.13, 2.42, z + .02], [.03, 2.8, z + .02], C.gold); g.tri([-.13, 2.42, z + .02], [0, 2.26, z + .02], [.13, 2.42, z + .02], C.gold); g.quad([.27, 2.42, z - .02], [-.27, 2.42, z - .02], [-.27, 2.86, z - .02], [.27, 2.86, z - .02], c) });
  }
  // the old fire: field stones, kindling and the settlers' own pot on a chain
  oct(g, b, b + .22, .72, st); const f = b + .22;
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; rock(g, Math.cos(a) * .47, f - .02, Math.sin(a) * .47, .2, .2 + i % 3 * .03, a + .7, i & 1 ? C.stoneDark : o.stone) }
  flame(g, 0, f, 0, .3, .8, 5, .12, .06); K.beam(g, [0, f + 1.2, 0], [0, b + 3.75, 0], .05, C.soot); g.cyl(0, f + .82, 0, .15, .25, .2, 6, C.iron, 0); g.cyl(0, f + 1.02, 0, .25, .2, .1, 6, C.iron); 
  // brass bowl in its iron crown, and the flame that never goes out
  const t = b + 3.7; g.cyl(0, t, 0, .52, .4, .22, 8, ir); g.cyl(0, t + .2, 0, .4, .98, .52, 8, br, 0); K.shade(g, 1.15, () => g.cyl(0, t + .72, 0, 1.06, 1.06, .13, 8, br)); disc(g, 0, t + .87, 0, .84, 8, C.ember);
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU, c = Math.cos(a), s = Math.sin(a), A = g.ring(c * .98, s * .98, .12, 3, a), h = i % 2 ? .34 : .56; for (let k = 0; k < 3; k++) { const u = A[k], v = A[(k + 1) % 3]; g.tri([u[0], t + .83, u[1]], [v[0], t + .83, v[1]], [c * 1.14, t + .85 + h, s * 1.14], C.gold) } }
  const q = t + .84; flame(g, 0, q, 0, .56, 2.35, 6, .2, .1); for (let i = 0; i < 4; i++) { const a = .5 + i / 4 * TAU, c = Math.cos(a), s = Math.sin(a); flame(g, c * .44, q, s * .44, .28, 1 + i % 3 * .24, 4, c * .24, s * .24, FIRE, C.flame) } K.smoke(g, 0, q + 2.5, 0);
} });

ART.add('lamp-4', { age: 4, w: 1, d: 1, budget: 150, draw(g, o) {
  const p = K.late(o), y = high(o, .4, .4) + .08, i = p.iron; g.box(0, o.base, 0, .5, y - o.base, .5, o.stone); g.cyl(0, y, 0, .2, .1, .42, 6, i); g.cyl(0, y + .36, 0, .075, .055, 1.95, 5, i, 0); g.cyl(0, y + .85, 0, .12, .12, .09, 5, C.brass);
  const t = y + 2.42; K.beam(g, [-.36, t - .32, 0], [.36, t - .32, 0], .06, i, 1); g.cyl(0, t - .18, 0, .06, .21, .18, 4, C.brass);
  // glass box wider at the top, with a peaked hood
  const r = .16, R = .27, h = .52, Q = [[-1, 1], [1, 1], [1, -1], [-1, -1]]; for (let k = 0; k < 4; k++) { const [a, b] = Q[k], [c, d] = Q[(k + 1) % 4], N = [a + c, 0, b + d], P = (q, y, e = 0, m = 0) => [q[0] * (y ? R : r) - e * (q === Q[k] ? a - c : c - a) / 2 + N[0] * m, t + (y ? h - e : e), q[1] * (y ? R : r) - e * (q === Q[k] ? b - d : d - b) / 2 + N[2] * m]; K.face(g, [P(Q[k], 0), P(Q[(k + 1) % 4], 0), P(Q[(k + 1) % 4], 1), P(Q[k], 1)], i, N); K.face(g, [P(Q[k], 0, .05, .01), P(Q[(k + 1) % 4], 0, .05, .01), P(Q[(k + 1) % 4], 1, .05, .01), P(Q[k], 1, .05, .01)], null, N) }
  g.cyl(0, t + h, 0, .48, .16, .24, 4, o.snow ? SNOW : o.tint); g.cyl(0, t + h + .24, 0, .12, 0, .24, 4, C.brass);
  // a basket of flowers from the ladder bar
  g.cyl(.3, t - .74, 0, .06, .17, .2, 5, i, 0); g.cyl(.3, t - .55, 0, .2, .1, .16, 5, C.leaf); g.cyl(.3, t - .4, 0, .12, 0, .1, 5, o.accent); K.beam(g, [.3, t - .42, 0], [.3, t - .32, 0], .03, i);
} });

ART.add('post-box', { age: 4, w: 1, d: 1, budget: 100, draw(g, o) {
  const y = high(o, .5, .5) + .06; g.cyl(0, o.base, 0, .4, .4, y - o.base, 8, C.soot); g.cyl(0, y, 0, .3, .3, 1.14, 8, RED, 0); K.shade(g, 1.1, () => { g.cyl(0, y + 1.12, 0, .38, .38, .13, 8, RED, 0); g.cyl(0, y + 1.25, 0, .38, .1, .2, 8, o.snow ? SNOW : RED) });
  // slot, letter not quite in, collection plate and keyhole; faces turned to a flat side
  K.at(g, 0, y, 0, TAU / 16, () => { const z = .3; K.strip(g, 0, z, -.1, .96, .1, .96, .09, C.soot); K.block(g, [.01, .97, z + .05], [.08, 0, 0], [.01, .05, 0], [0, .02, .1], C.pale, 'N'); K.strip(g, 0, z, -.09, .62, .09, .62, .24, C.pale); K.strip(g, 0, z, -.06, .3, .06, .3, .05, C.brass) }); pigeon(g, 0, y + 1.44, 0, .5 + o.r() * 5);
} });

ART.add('bandstand', { age: 4, w: 3.4, d: 3.4, budget: 450, draw(g, o) {
  const p = K.late(o), y = high(o, 2.4, 2.4) + .5, R = 1.52, A = g.ring(0, 0, R - .1, 8, TAU / 16), i = p.iron; oct(g, o.base, y - .12, R, p.brick, 0); K.shade(g, 1.05, () => oct(g, y - .12, y, R + .09, p.brickTrim));
  for (const [z, h] of [[1.58, .33], [1.5, .2]]) g.box(0, o.base, z - (h > .3 ? .12 : 0), .84, y - (h > .3 ? .17 : .33) - o.base, .3, p.brickTrim);
  const T = y + 1.85; for (let k = 0; k < 8; k++) { const a = A[k], b = A[(k + 1) % 8], front = (a[1] + b[1]) / 2 > 1; K.beam(g, [a[0], y, a[1]], [a[0], T, a[1]], .09, i); if (!front) { K.beam(g, [a[0], y + .52, a[1]], [b[0], y + .52, b[1]], .07, i); K.beam(g, [a[0], y + .1, a[1]], [b[0], y + .46, b[1]], .04, i) }
    const m = f => lerp(a[0], b[0], f), n = f => lerp(a[1], b[1], f); for (const [f, e] of [[0, .28], [1, .72]]) { const q = [m(f), T - .4, n(f)], r = [m(e), T, n(e)], s = [m(f), T, n(f)]; g.tri(q, r, s, C.brass); g.tri(s, r, q, C.brass) } }
  // painted tin roof, two colours by turns, swelling to a little gilded crown
  const tu = TAU / 16, c = [o.tint, C.cloth]; K.shade(g, .7, () => { const B = g.ring(0, 0, R + .2, 8, tu); for (let k = 0; k < 8; k++) g.tri([B[(k + 1) % 8][0], T - .02, B[(k + 1) % 8][1]], [B[k][0], T - .02, B[k][1]], [0, T + .3, 0], C.cloth) });
  { const s = K.snow; K.snow = false; fan(g, T + .06, R + .24, .5, 8, ...c, .22, .95, tu); K.snow = s } fan(g, T + .56, .95, .62, 8, ...c, 0, .3, tu); g.cyl(0, T + 1.16, 0, .22, .22, .26, 6, i, 0); g.cyl(0, T + 1.4, 0, .36, 0, .36, 6, o.accent); g.cyl(0, T + 1.7, 0, .06, 0, .5, 4, C.gold);
  // the band has gone for tea: big drum, tuba and a music stand
  K.at(g, -.62, y, -.45, .5, () => { K.log(g, 0, .42, 0, .34, .42, 1, RED, C.pale, 8); }); K.at(g, .62, y, -.4, -.5, () => { g.cyl(0, 0, 0, .13, .16, .42, 5, C.brass); g.cyl(.03, .42, 0, .07, .3, .5, 7, C.brass, 0); disc(g, .03, .86, 0, .25, 7, '#8a6424') }); K.at(g, .12, y, .3, 2.8, () => { K.beam(g, [0, 0, 0], [0, .72, 0], .05, i); sheet(g, [-.2, .68, .08], [.2, .68, .08], [.2, .98, -.06], [-.2, .98, -.06], C.pale) });
} });

ART.add('street-clock', { age: 4, w: 1, d: 1, budget: 180, draw(g, o) {
  const p = K.late(o), y = high(o, .5, .5) + .1, i = p.iron, h1 = o.r() * TAU, h2 = o.r() * TAU; g.box(0, o.base, 0, .66, y - o.base, .66, o.stone); g.box(0, y, 0, .44, .5, .44, i); g.cyl(0, y + .5, 0, .24, .08, .22, 4, C.brass, 0); g.cyl(0, y + .6, 0, .09, .07, 1.62, 6, i, 0); g.cyl(0, y + 1.3, 0, .13, .13, .1, 6, C.brass);
  const t = y + 2.2, s = .74, m = t + .06 + s / 2; g.cyl(0, t - .22, 0, .08, .4, .22, 4, C.brass); g.box(0, t, 0, s, s + .12, s, i);
  // four faces that light up, so nobody is ever late
  const F = (f, r, off, c) => K.face(g, Array.from({ length: 8 }, (_, k) => { const a = (k + .5) / 8 * TAU; return K.on(f, Math.cos(a) * r, m + Math.sin(a) * r, off) }), c, [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]][f]);
  for (let f = 0; f < 4; f++) { F(f, .35, s / 2 + .02, C.brass); F(f, .29, s / 2 + .04, C.pale); K.strip(g, f, s / 2 + .06, 0, m, Math.sin(h1) * .16, m + Math.cos(h1) * .16, .06, C.soot); K.strip(g, f, s / 2 + .07, 0, m, Math.sin(h2) * .24, m + Math.cos(h2) * .24, .04, C.soot) }
  g.cyl(0, t + s + .12, 0, .66, .2, .3, 4, o.snow ? SNOW : o.tint); g.cyl(0, t + s + .42, 0, .15, .19, .16, 4, C.brass); g.cyl(0, t + s + .58, 0, .19, 0, .34, 4, C.brass);
} });

ART.add('poster-column', { age: 4, w: 1.2, d: 1.2, budget: 180, draw(g, o) {
  const p = K.late(o), y = high(o, .7, .7) + .06, R = .44, z = R * Math.cos(TAU / 16) + .015, W = R * 2 * Math.sin(TAU / 16), k = Math.floor(o.r() * 4), cs = ['#e2a832', '#3f8f98', '#d9573a', '#7a4f86', '#f3e8d2']; g.cyl(0, o.base, 0, .52, .52, y + .22 - o.base, 8, o.stone); g.cyl(0, y + .2, 0, R, R, 2.05, 8, '#d9c9a4', 0);
  // two rows of bills, each on its own flat side: a balloon, a strongman's moustache, a star, a train of headlines
  for (let i = 0; i < 8; i++) K.at(g, 0, y, 0, TAU / 16 + i * TAU / 8, () => { const c = cs[(i + k) % 5], d = cs[(i + k + 2) % 5], dk = C.ink, S = (a, b, e, f, t, h, q = .015) => K.strip(g, 0, z + q, a, b, e, f, t, h), lo = i % 2 ? .3 : .42, hi = i % 2 ? 1.28 : 1.42;
    S(0, lo, 0, hi - .06, W * .94, c, 0); S(0, hi, 0, 2.18, W * .94, d, 0); S(-.1, hi + .1, .1, hi + .1, .06, dk); const q = z + .02;
    if (i % 4 === 0) { K.face(g, [0, 1, 2, 3, 4, 5].map(n => [Math.cos(n * TAU / 6) * .13, .98 + Math.sin(n * TAU / 6) * .16, q]), RED, [0, 0, 1]); S(0, .62, 0, .72, .09, dk) } else if (i % 4 === 1) { S(-.12, .84, 0, .92, .07, dk); S(.12, .84, 0, .92, .07, dk); S(-.1, .5, .1, .5, .08, RED) } else if (i % 4 === 2) { g.tri([-.13, .8, q], [.13, .8, q], [0, 1.06, q], C.pale); g.tri([.13, .96, q], [-.13, .96, q], [0, .7, q], C.pale) } else { S(-.12, .98, .12, .98, .09, dk); S(-.12, .8, .12, .8, .05, dk) } });
  const t = y + 2.24; g.cyl(0, t, 0, .56, .56, .13, 8, p.iron, 0); g.cyl(0, t + .13, 0, .56, .3, .28, 8, o.snow ? SNOW : p.iron, 0); g.cyl(0, t + .41, 0, .3, 0, .2, 8, o.snow ? SNOW : C.brass); g.cyl(0, t + .56, 0, .06, 0, .3, 4, C.gold);
} });

ART.add('coal-cart', { age: 4, w: 1.4, d: 2.4, budget: 240, draw(g, o) {
  const y = high(o, 1, .4) * .5, c = o.tint; K.at(g, 0, y, -.3, o.r() * .16 - .08, () => {
    for (const m of [-1, 1]) hoop(g, m * .58, .46, -.02, .46, { color: o.accent === c ? C.timber : o.accent, rim: .1, n: 8 }); K.beam(g, [-.56, .46, -.02], [.56, .46, -.02], .09, C.iron);
    // tub with flared sides
    const B = [[-.36, .6], [.36, .6], [.36, -.6], [-.36, -.6]], T = [[-.48, .78], [.48, .78], [.48, -.78], [-.48, -.78]]; for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; g.quad([B[i][0], .5, B[i][1]], [B[j][0], .5, B[j][1]], [T[j][0], .98, T[j][1]], [T[i][0], .98, T[i][1]], c); const m = i % 2 ? .485 : .785, l = i % 2 ? .82 : .52; K.strip(g, i, m, -l, .98, l, .98, .08, C.pale) }
    // coal, heaped and glinting
    g.cyl(0, .9, -.3, .5, .2, .4, 6, C.coal); g.cyl(0, .9, .32, .47, .16, .3, 5, '#3a3840'); g.cyl(.12, .92, .02, .42, 0, .5, 5, '#45434c'); for (const [x, h, z] of [[-.24, 1.14, .1], [.24, 1.12, -.5], [-.1, 1.28, -.32]]) g.box(x, h, z, .17, .14, .17, '#56545f', x * 9);
    for (const m of [-1, 1]) { K.beam(g, [m * .34, .56, .5], [m * .3, .76, 1.42], .075, C.timber, 1); } K.beam(g, [-.34, .75, 1.36], [.34, .75, 1.36], .06, C.timber, 1); K.beam(g, [0, .5, .64], [0, .02, .74], .07, C.iron);
    K.beam(g, [.1, 1.0, -.3], [-.32, 1.72, -.66], .055, C.log); K.beam(g, [-.42, 1.68, -.61], [-.22, 1.76, -.71], .06, C.log, 1); });
  put(g, o, .44, 1, 0, () => K.sack(g, 0, 0, -.05, 1, '#5a4c40'));
} });

ART.add('penny-farthing', { age: 4, w: 1.6, d: .9, budget: 180, draw(g, o) {
  const p = K.late(o), c = o.tint, L = .06; K.at(g, 0, high(o, 1.1, 0) * .5, -.02, Math.PI / 2 + (o.r() - .5) * .1, () => {
    hoop(g, 0, .66, .12, .66, { n: 12, rim: .075, w: .03, color: C.soot, spokes: 4, sc: C.steel }); hoop(g, 0, .18, -.63, .18, { n: 6, rim: .06, w: .03, color: C.soot, spokes: 0 });
    // backbone sweeping over the big wheel, bars, sprung seat
    const S = [[1.46, .1], [1.3, -.28], [.86, -.57], [.18, -.63]]; for (let i = 0; i < 3; i++) K.beam(g, [0, S[i][0], S[i][1]], [0, S[i + 1][0], S[i + 1][1]], .075, c); for (const m of [-L, L]) K.face(g, [[m, 1.44, .16], [m, 1.44, .08], [m, .62, .08], [m, .62, .16]], c, [m, 0, 0]); K.beam(g, [-.3, 1.46, .16], [.3, 1.46, .16], .06, C.brass, 1); g.box(0, 1.47, -.14, .2, .09, .32, C.timber); K.beam(g, [-.2, .56, .12], [.2, .76, .12], .055, C.brass, 1) });
  // leaning post
  const h = o.H(.34, -.3); g.cyl(.34, o.base, -.3, .08, .07, h + 1.05 - o.base, 5, p.iron, 0); g.cyl(.34, h + 1.05, -.3, .1, 0, .16, 5, C.brass, 0);
} });

ART.add('drinking-fountain', { age: 4, w: 1.4, d: 1.4, budget: 200, draw(g, o) {
  const p = K.late(o), y = high(o, .9, .9) + .14, i = p.iron, aqua = '#7cc8d0'; K.shade(g, .9, () => oct(g, o.base, y, .72, o.stone)); g.cyl(0, y, 0, .16, .13, .62, 6, p.brickTrim, 0); K.shade(g, 1.08, () => g.cyl(0, y + .52, 0, .16, .42, .22, 8, p.brickTrim, 0)); disc(g, 0, y + .7, 0, .37, 8, aqua); g.cyl(0, y + .7, 0, .09, .07, .34, 5, C.brass, 0); g.cyl(0, y + 1.04, 0, .11, 0, .14, 5, C.brass);
  // two spouts, curving over
  for (const m of [-1, 1]) { K.beam(g, [m * .05, y + 1, 0], [m * .2, y + .94, 0], .045, aqua); K.beam(g, [m * .2, y + .95, 0], [m * .25, y + .7, 0], .045, aqua) }
  // iron canopy on four slim posts, with a green copper cap
  const T = y + 1.62; for (const [a, b] of [[-1, 1], [1, 1], [1, -1], [-1, -1]]) K.beam(g, [a * .43, y, b * .43], [a * .43, T, b * .43], .07, i); g.box(0, T, 0, 1.06, .13, 1.06, i); for (let f = 0; f < 4; f++) K.strip(g, f, .55, -.3, T + .065, .3, T + .065, .07, C.gold);
  g.cyl(0, T + .13, 0, .66, .5, .24, 4, C.copper, 0); g.cyl(0, T + .37, 0, .5, .14, .3, 4, o.snow ? SNOW : C.copper); g.cyl(0, T + .67, 0, .13, 0, .34, 4, C.gold); pigeon(g, .02, y + .02, .5, 1.9);
} });

ART.add('pretzel-cart', { age: 4, w: 1.4, d: 1.8, budget: 220, draw(g, o) {
  const y = high(o, .9, .3) * .5, c = o.tint; K.at(g, 0, y, -.12, o.r() * .2 - .1, () => {
    for (const m of [-1, 1]) K.log(g, m * .5, .32, -.1, .07, .32, 0, RED, C.gold, 8); g.box(0, .34, 0, .84, .5, 1.06, c); K.shade(g, 1.08, () => g.box(0, .84, 0, 1, .08, 1.22, C.pale)); K.strip(g, 0, .55, -.4, .74, .4, .74, .08, C.gold); g.win(0, 0, .42, .54, .4, .2, C.brass);
    for (const m of [-1, 1]) K.beam(g, [m * .36, .62, -.5], [m * .36, .7, -.92], .06, C.timber, 1); K.beam(g, [-.2, .36, .42], [-.2, -.04, .5], .07, C.timber); K.beam(g, [.2, .36, .42], [.2, -.04, .5], .07, C.timber);
    // warm buns on the counter, under a striped parasol
    for (const [x, z] of [[-.3, .36], [0, .4], [.3, .36], [-.3, .04]]) g.cyl(x, .92, z, .13, .05, .1, 5, '#b8692c'); K.beam(g, [0, .9, -.15], [0, 1.9, -.15], .06, C.log); K.at(g, 0, 0, -.12, 0, () => { fan(g, 1.75, .92, .42, 8, RED, C.cloth, .1, 0, TAU / 16); K.shade(g, .7, () => { const A = g.ring(0, 0, .9, 8, TAU / 16); for (let i = 0; i < 8; i++) g.tri([A[(i + 1) % 8][0], 1.74, A[(i + 1) % 8][1]], [A[i][0], 1.74, A[i][1]], [0, 2.1, 0], C.cloth) }) });
    // the sign: one enormous pretzel
    const P = [[.2, 0], [.42, .3], [.38, .56], [.18, .62], [0, .42], [-.18, .62], [-.38, .56], [-.42, .3], [-.2, 0]], b = 2.2; const seg = (p, q, z, t = .085) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = -(q[1] - p[1]) / l * t, v = (q[0] - p[0]) / l * t; sheet(g, [p[0] - u, b + p[1] - v, z], [q[0] - u, b + q[1] - v, z], [q[0] + u, b + q[1] + v, z], [p[0] + u, b + p[1] + v, z], '#b8692c') }; for (let i = 0; i < 8; i++) seg(P[i], P[i + 1], -.12); seg([.2, 0], [-.22, .3], -.1); seg([-.2, 0], [.22, .3], -.14) });
} });

ART.add('iron-bench', { age: 4, w: 1.9, d: 1, budget: 140, draw(g, o) {
  const p = K.late(o), y = high(o, 1.4, .5), s = o.r() < .5 ? 1 : -1, i = p.iron; for (const m of [-1, 1]) { const x = m * .72; K.beam(g, [x, -.3, .22], [x, y + .66, .24], .08, i); K.beam(g, [x, -.3, -.2], [x, y + .5, -.2], .08, i); K.beam(g, [x, y + .45, -.2], [x, y + 1.02, -.34], .08, i, 1); K.beam(g, [x, y + .66, .28], [x, y + .74, -.26], .08, i, 1) }
  for (const z of [-.1, .16]) K.block(g, [0, y + .44, z], [.8, 0, 0], [0, .03, 0], [0, 0, .11], o.tint, 'V'); for (const [h, z] of [[.66, -.235], [.9, -.295]]) K.block(g, [0, y + h, z], [.8, 0, 0], [0, .085, -.02], [0, .008, .03], o.tint, 'V');
  // somebody has left a bowler hat and the morning paper
  K.at(g, s * .34, y + .47, .04, .3, () => { g.cyl(0, 0, 0, .21, .21, .03, 7, C.soot); g.cyl(0, .03, 0, .135, .1, .16, 7, C.soot); }); K.at(g, -s * .3, y + .49, .05, .35 * s, () => { g.quad([-.17, .01, .13], [.17, .01, .13], [.17, .01, -.13], [-.17, .01, -.13], C.pale); for (const z of [-.07, .05]) g.quad([-.13, .025, z + .025], [.13, .025, z + .025], [.13, .025, z - .025], [-.13, .025, z - .025], C.ink) });
} });
}
