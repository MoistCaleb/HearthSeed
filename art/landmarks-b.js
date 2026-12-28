// Random landmarks, second half: giant's head, observatory, walled garden, old aqueduct, clock tower, stranded ship.
{
const K = ART.K, C = K.C, { PI, sin, cos, abs, sign, hypot, max, min } = Math;
const mix3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
// Bend everything drawn inside f through a point function: all of Geo's output goes through g.v
const warp = (g, fn, f) => { const v = g.v; g.v = (out, q) => v.call(g, out, fn(q)); f(); g.v = v };
const quad2 = (g, a, b, c, d, h, h2 = h) => { g.quad(a, b, c, d, h); g.quad(d, c, b, a, h2) };
const tri2 = (g, a, b, c, h) => { g.tri(a, b, c, h); g.tri(c, b, a, h) };
// Skin over closed rings, bottom to top, each running the same way as g.ring. h: colour or (row, column) => colour (null skips)
const loft = (g, R, h, cap) => { const f = typeof h === 'function' ? h : () => h; for (let i = 0; i + 1 < R.length; i++) for (let j = 0, n = R[i].length; j < n; j++) { const k = (j + 1) % n, q = f(i, j); if (q) g.quad(R[i][j], R[i][k], R[i + 1][k], R[i + 1][j], q) } if (cap) { const T = R[R.length - 1]; for (let i = 1; i < T.length - 1; i++) g.tri(T[0], T[i], T[i + 1], cap) } };
// Round tube between any two points; cap colours the far end
const tube = (g, a, b, r0, r1, n, h, cap) => { const d = b.map((v, i) => v - a[i]), l = hypot(...d), N = d.map(v => v / l), s = hypot(N[0], N[2]), U = s < .01 ? [1, 0, 0] : [N[2] / s, 0, -N[0] / s], W = [N[1] * U[2] - N[2] * U[1], N[2] * U[0] - N[0] * U[2], N[0] * U[1] - N[1] * U[0]], P = (c, r, i) => { const t = i / n * 2 * PI; return c.map((v, k) => v + (U[k] * cos(t) + W[k] * sin(t)) * r) };
  for (let i = 0; i < n; i++) { g.quad(P(a, r0, i), P(a, r0, i + 1), P(b, r1, i + 1), P(b, r1, i), h); if (cap && i > 0 && i < n - 1) g.tri(P(b, r1, 0), P(b, r1, i), P(b, r1, i + 1), cap) } };
// Points on a wall, as K.strip counts them, and a flat shape drawn there. lit sends it to the windows that glow
const on = (f, off) => (u, v) => f === 0 ? [u, v, off] : f === 1 ? [off, v, -u] : f === 2 ? [-u, v, -off] : [-off, v, u];
const shape = (g, f, off, pts, h, lit) => { const W = on(f, off), q = pts.map(p => W(...p)); for (let i = 1; i < q.length - 1; i++) if (lit) for (const p of [q[0], q[i], q[i + 1]]) g.v(g.w, p); else g.tri(q[0], q[i], q[i + 1], h) };
const disc = (s, y, r, n, o = 0) => Array.from({ length: n }, (_, i) => [s + cos(i / n * 2 * PI + o) * r, y + sin(i / n * 2 * PI + o) * r]);
const archPts = (s, y, w, h) => [[s - w / 2, y], [s + w / 2, y], [s + w / 2, y + h - w / 2], [s + w * .35, y + h - w * .15], [s, y + h], [s - w * .35, y + h - w * .15], [s - w / 2, y + h - w / 2]];
const lancet = (g, f, s, y, off, w, h, frame) => { shape(g, f, off + .03, archPts(s, y - .09, w + .22, h + .2), frame); shape(g, f, off + .06, archPts(s, y, w, h), 0, 1) };
const arched = (g, f, s, y, off, w, h, frame, door) => { shape(g, f, off + .03, archPts(s, y, w + .28, h + .14), frame); shape(g, f, off + .06, archPts(s, y, w, h), door) };
// Cheap leafy clump, 15 or 25 triangles
const tuft = (g, x, y, z, r, h, n = 5) => { g.cyl(x, y - r * .5, z, r * .6, r, r * .5, n, h, 0); g.cyl(x, y, z, r, 0, r * .95, n, h) };
const bird = (g, x, y, z, a, h = '#f6f3ea') => K.at(g, x, y, z, a, () => { const b = [[0, .1, .2], [.12, .2, 0], [0, .28, .02], [-.12, .2, 0], [0, .06, 0], [0, .2, -.38]]; for (const [i, j] of [[1, 2], [2, 3], [3, 4], [4, 1]]) { g.tri(b[0], b[i], b[j], h); g.tri(b[5], b[j], b[i], '#8d949b') } g.box(0, .22, .15, .13, .13, .13, h); g.tri([-.05, .27, .21], [.05, .27, .21], [0, .29, .36], '#e39a35') });
// the kit's round tree has a gap between trunk and crown, so give it a taller trunk
const tree = (g, x, z, s, colors, pine, y) => { K.tree(g, x, z, s, colors, pine, y); if (!pine) g.cyl(x, y + .5 * s, z, .125 * s, .1 * s, .7 * s, 5, '#5d4431', 0) };
const mossOf = o => o.snow ? ['#eef4f5', '#dde7ea', '#5b7f68'] : o.S.clime === 'gold' ? ['#8a9147', '#77853f', '#a3a350'] : o.S.clime === 'heath' ? ['#74834a', '#8b5f86', '#66763f'] : ['#6f9440', '#5d8339', '#86a84a'];
const BLOOM = ['#e0506a', '#f2c14b', '#f6efe2', '#9c6bc0', '#e8823a'];

ART.add('mark-giant', { age: 2, w: 7, d: 7, budget: 1100, draw(g, o) {
  const { r } = o, st = o.stone, M = mossOf(o), dark = '#4b453f', n = 16, roll = r() < .5 ? .09 : -.09;
  // height, half width, depth to the face, depth to the back
  const rows = [[o.base, 1.85, 1.55, 1.9], [.45, 2, 1.72, 2.1], [1.6, 2.2, 1.68, 2.3], [2.7, 2.34, 1.78, 2.4], [3.12, 2.26, 1.36, 2.42], [3.55, 2.3, 1.42, 2.42], [3.72, 2.38, 1.98, 2.42], [4.7, 2.24, 1.78, 2.3], [5.45, 1.8, 1.3, 1.85], [5.85, 1, .7, 1]];
  const ring = ([y, a, f, b], k = 1, dy = () => 0) => Array.from({ length: n }, (_, i) => { const t = -i / n * 2 * PI, c = cos(t), s = sin(t); return [sign(c) * abs(c) ** .75 * a * k, y + dy(i), sign(s) * abs(s) ** .62 * (s > 0 ? f : b) * k - .3] });
  // the ground heaved up around the neck
  loft(g, [g.ring(0, -.3, 3.05, 12).map(([x, z]) => [x, o.H(x, z) - .25, z]), g.ring(0, -.3, 2.2, 12).map(([x, z], i) => [x, o.H(x, z) + .3 + (i % 3) * .1, z])], (_, j) => o.clime.grass[j % 3]);
  warp(g, ([x, y, z]) => { const Y = y + z * -.05; return [x * cos(roll) - Y * sin(roll), Y * cos(roll) + x * sin(roll) - .1, z - y * .06 + .12] }, () => {
    loft(g, rows.map(q => ring(q)), (i, j) => { g.k = i === 4 ? .8 : .96 + ((i * 5 + j * 3) % 4) * .035; return st }, st); g.k = 1;
    // carved band with a sun over the brow
    loft(g, [ring([4.02, 2.35, 1.92, 2.4], 1.03), ring([4.42, 2.3, 1.86, 2.36], 1.03)], (_, j) => { g.k = j % 2 ? .82 : 1.1; return st }); g.k = 1;
    shape(g, 0, 1.76, disc(0, 4.24, .42, 8, PI / 8), C.gold); shape(g, 0, 1.79, disc(0, 4.24, .2, 6), o.accent);
    // nose
    { const a = [-.24, 3.62, 1.6], b = [.24, 3.62, 1.6], c = [-.4, 1.98, 2.3], d = [.4, 1.98, 2.3], e = [-.66, 1.86, 1.3], f = [.66, 1.86, 1.3], m = [0, 1.74, 1.98]; g.quad(c, d, b, a, st); K.shade(g, .92, () => { g.quad(e, c, a, [-.36, 3.62, 1], st); g.quad(d, f, [.36, 3.62, 1], b, st) }); K.shade(g, .6, () => { g.tri(e, m, c, st); g.tri(c, m, d, st); g.tri(d, m, f, st) }) }
    for (const m of [-1, 1]) {
      const x = m * 1.12, P = (u, v, z) => [x + m * u, v, z], Q = (a, b, c, d, h) => m > 0 ? g.quad(a, b, c, d, h) : g.quad(b, a, d, c, h);
      // eye: dark almond that glows at night, under a heavy lid
      const eye = (pts, e, lit) => { const q = pts.map(([u, v]) => [x + u, v, 1.7 - (v - 2.85) * .55 + e]); for (let i = 1; i < q.length - 1; i++) if (lit) for (const p of [q[0], q[i], q[i + 1]]) g.v(g.w, p); else g.tri(q[0], q[i], q[i + 1], dark) };
      eye([[-.68, 3.08], [-.32, 2.86], [.32, 2.86], [.68, 3.08], [.6, 3.4], [-.6, 3.4]], 0); eye([[-.46, 3.08], [-.16, 2.94], [.16, 2.94], [.46, 3.08], [.38, 3.36], [-.38, 3.36]], .04, 1);
      K.shade(g, 1.08, () => { Q(P(-.72, 3.24, 1.72), P(.72, 3.18, 1.64), P(.66, 3.62, 1.5), P(-.66, 3.64, 1.56), st) }); K.shade(g, .6, () => Q(P(-.72, 3.24, 1.4), P(.72, 3.18, 1.3), P(.72, 3.18, 1.64), P(-.72, 3.24, 1.72), st));
      // brow
      K.shade(g, 1.05, () => K.block(g, [m * 1.0, 3.74, 1.42], [.82, m * -.07, m * -.2], [0, .13, 0], [m * .08, 0, .3], st));
      // long ear with a ring
      K.block(g, [m * 2.4, 2.85, -.35], [.18, 0, 0], [0, .72, 0], [0, -.06, .42], st); K.shade(g, .72, () => K.block(g, [m * 2.55, 2.95, -.33], [.06, 0, 0], [0, .42, 0], [0, 0, .22], st)); K.block(g, [m * 2.42, 1.95, -.32], [.14, 0, 0], [0, .24, 0], [0, 0, .24], C.gold);
    }
    g.box(0, 3.55, 1.44, .56, .3, .6, st);
    // mouth, just clear of the ground
    { const X = [-.98, -.45, 0, .45, .98], Y = [[1.36, 1.46, 1.38, 1.46, 1.36], [1.27, 1.26, 1.2, 1.26, 1.27], [1.24, 1.08, 1.04, 1.08, 1.24], [1.18, .86, .8, .86, 1.18], [1.1, .62, .55, .62, 1.1]], Z = [1.36, 1.72, 1.5, 1.7, 1.38], ZE = [1.22, 1.3, 1.28, 1.3, 1.22]; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const p = (a, b) => [X[b], Y[a][b], b % 4 ? Z[a] : ZE[a]]; g.k = [1.05, .62, .7, 1][i]; g.quad(p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), p(i, j), st) } g.k = 1 }
    // an old crack, and moss for hair
    for (const [a, b, c, d] of [[-1.5, 2.6, -1.25, 2.15], [-1.25, 2.15, -1.42, 1.75], [-1.42, 1.75, -1.2, 1.3]]) K.strip(g, 0, 1.52, a, b, c, d, .08, dark);
    const jag = i => [0, -.3, .1, -.55, .1, -.2, .3, -.1, -.45, 0, -.7, -.2, -.6, .1, -.5, -.1][i];
    loft(g, [ring([4.95, 2.12, 1.66, 2.18], 1.05, jag), ring([5.5, 1.78, 1.28, 1.83], 1.07), ring([5.95, 1, .7, 1], 1.05)], (i, j) => M[(i + j * 3) % (o.snow ? 2 : 3)], M[0]);
    tuft(g, .2, 5.95, -.9, .5, M[2]); tuft(g, 2.05, 4.75, .3, .36, M[2]);
    tree(g, .75, -.35, 1.05, o.clime.trees, o.snow, 5.75);
    bird(g, .02, 2.02 + .02, 1.98, .5); bird(g, -.75, 5.6, .35, -.4); bird(g, -1.25, 5.46, .45, .8);
  });
  // fingers of a buried hand, and offerings
  const hx = roll > 0 ? 2.55 : -2.55, s = sign(hx); [[-.62, .75, .1], [-.2, 1.25, 0], [.22, 1.4, 0], [.62, 1.05, .1]].forEach(([u, h, z], i) => { const X = hx + u, Z = 2.45 + z, y = o.H(X, Z); g.k = i % 2 ? .95 : 1.05; tube(g, [X, y - .5, Z], [X, y + h * .6, Z + .05], .22, .21, 6, st); tube(g, [X, y + h * .6, Z + .05], [X, y + h, Z + .3], .21, .15, 6, st, st) }); g.k = 1;
  tuft(g, hx - s * .95, o.H(hx, 0) + .2, 2.5, .34, M[1]);
  for (let i = 0; i < 4; i++) { const x = -s * (.7 + i * .42), z = 2.55 + (i % 2) * .3, y = o.H(x, z); if (i % 2) { g.box(x, y - .1, z, .16, .42, .16, '#f4ead0'); g.cyl(x, y + .32, z, .08, 0, .22, 4, C.flame) } else tuft(g, x, y + .2, z, .24, BLOOM[i]) }
} });

ART.add('mark-observatory', { age: 2, w: 6, d: 6, budget: 1300, draw(g, o) {
  const pale = C.pale, brass = '#d6a13c', brassD = '#94682a', blue = o.r() < .5 ? '#2f4a78' : '#27606b', n = 12, tx = -.65, tz = -.55;
  const cyl = (y, r0, r1, H, h, top = 0) => K.at(g, tx, 0, tz, PI / n, () => g.cyl(0, y, 0, r0, r1, H, n, h, top));
  // terrace with the star instruments
  g.box(1.75, o.base, .2, 2.1, 1.7 - o.base, 3.6, o.stone); g.box(1.75, 1.7, .2, 2.3, .16, 3.8, pale);
  for (const [x, z] of [[.75, 1.98], [1.75, 1.98], [2.75, 1.98], [2.75, .7], [2.75, -.5], [2.75, -1.55]]) g.box(x, 1.86, z, .16, .5, .16, pale); g.box(1.75, 2.34, 1.98, 2.2, .1, .22, pale); g.box(2.75, 2.34, .2, .22, .1, 3.75, pale);
  arched(g, 0, 1.75, .1, 2, .72, 1.35, pale, o.wood); lancet(g, 1, -.9, .55, 2.8, .4, .8, pale); lancet(g, 1, .5, .55, 2.8, .4, .8, pale);
  { // armillary sphere: a brass globe of rings on a stone foot
    const c = [1.75, 3.2, .35], R = .82, hoop = (U, W, N, r, h) => { for (let i = 0; i < 12; i++) { const p = (t, k) => { const a = t / 12 * 2 * PI; return c.map((v, q) => v + (U[q] * cos(a) + W[q] * sin(a)) * r + N[q] * k) }; quad2(g, p(i, -.07), p(i + 1, -.07), p(i + 1, .07), p(i, .07), h) } };
    g.cyl(1.75, 1.86, .35, .42, .26, .55, 6, o.stone); hoop([1, 0, 0], [0, 1, 0], [0, 0, 1], R, brass); hoop([0, 0, 1], [0, 1, 0], [1, 0, 0], R * .95, brassD); hoop([.94, .34, 0], [0, 0, 1], [-.34, .94, 0], R * 1.06, C.gold);
    tube(g, [1.42, 2.3, .35], [2.1, 4.15, .35], .04, .04, 4, brassD); g.ball(...c, .25, o.accent) }
  // tower: battered foot, lime-washed drum, dentilled gallery
  cyl(o.base, 2.2, 2.05, .9 - o.base, o.stone); cyl(.9, 2.14, 2.14, .16, pale, 1); cyl(1.06, 1.9, 1.76, 3.2, o.wall); cyl(2.95, 1.9, 1.9, .16, o.tint, 1); cyl(4.05, 1.8, 2.2, .32, o.stone); cyl(4.37, 2.25, 2.25, .16, pale, 1);
  K.at(g, tx, 0, tz, 0, () => {
    arched(g, 0, 0, .1, 2.12, .8, 1.5, pale, o.accent); g.box(0, o.base, 2.3, 1.3, .12 - o.base, .7, o.stone);
    for (const a of [-1, 1, 2, 3.142, 4.2]) K.at(g, 0, 0, 0, Math.round(a / (PI / 6)) * PI / 6, () => lancet(g, 0, 0, 1.7, 1.79, .42, .95, pale)); for (const a of [0, 2, 4, 6, 8, 10]) K.at(g, 0, 0, 0, a * PI / 6, () => shape(g, 0, 1.77, disc(0, 3.5, .24, 4), C.gold));
    for (let i = 0; i < n; i++) { const a = (i + .5) / n * 2 * PI, b = a + 2 * PI / n, p = (t, y) => [sin(t) * 2.1, y, cos(t) * 2.1]; g.box(sin(a) * 2.1, 4.5, cos(a) * 2.1, .1, .5, .1, brassD, a); quad2(g, p(a, 4.92), p(b, 4.92), p(b, 5.04), p(a, 5.04), brass) }
    // dome, one gore open, turned to the street corner
    K.at(g, 0, 0, 0, -PI / 6, () => {
      const R = 1.72, H = 1.85, y0 = 5.05, m = 5, p = (i, j, k = 1) => { const a = (i - .5) / n * 2 * PI, t = j / m * PI / 2 * .97; return [sin(a) * cos(t) * R * k, y0 + sin(t) * H * k, cos(a) * cos(t) * R * k] };
      K.at(g, 0, 0, 0, PI / n, () => { g.cyl(0, 4.5, 0, 1.62, 1.62, .4, n, o.wall, 0); g.cyl(0, 4.88, 0, 1.84, 1.84, .18, n, brass) });
      for (let i = 1; i < n; i++) for (let j = 0; j < m; j++) { g.k = i % 2 ? 1.06 : .94; g.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), blue); g.k = 1; if (i > 3 && i < 10 && j < 4) g.quad(p(i + 1, j, .95), p(i, j, .95), p(i, j + 1, .95), p(i + 1, j + 1, .95), '#2a2a38') }
      for (const i of [0, 1]) for (let j = 0; j < m; j++) K.beam(g, p(i, j, 1.02), p(i, j + 1, 1.02), .13, brass);
      for (const [i, j] of [[2, 1.3], [3, 2.5], [4, .9], [5, 2], [7, 1.2], [8, 2.6], [10, 1], [11, 2.2]]) { const c = p(i + .5, j, 1.0), k = .15, a = i / n * 2 * PI, u = [cos(a) * k, 0, -sin(a) * k], t = j / m * PI / 2, v = [-sin(a) * sin(t) * k, cos(t) * k, -cos(a) * sin(t) * k], q = (s, w) => [0, 1, 2].map(e => c[e] * 1 + u[e] * s + v[e] * w + (e === 1 ? sin(t) : e ? cos(a) * cos(t) : sin(a) * cos(t)) * .03); g.quad(q(0, -1.3), q(1, 0), q(0, 1.3), q(-1, 0), C.gold) }
      // the telescope
      const D = t => [0, 5.5 + t * .62, t * .785]; tube(g, D(-.3), D(1.9), .3, .3, 8, brassD); tube(g, D(1.55), D(1.8), .42, .42, 8, C.gold, C.gold); tube(g, D(1.8), D(3.1), .36, .4, 8, brass); tube(g, D(3), D(3.35), .52, .56, 8, C.gold, '#9fd4e0'); K.beam(g, [0, 5, .9], [0, 6.2, 1.1], .16, brassD);
      g.cyl(0, y0 + H - .06, 0, .3, .2, .16, 6, brass); g.cyl(0, y0 + H + .1, 0, .05, 0, .75, 4, C.gold)
    });
  });
  // sundial and rolled charts by the door
  { const y = o.H(-2.3, 2.3); g.cyl(-2.3, y - .2, 2.3, .22, .16, .95, 6, o.stone); g.cyl(-2.3, y + .75, 2.3, .38, .38, .1, 8, pale); tri2(g, [-2.5, y + .85, 2.3], [-2.05, y + .85, 2.3], [-2.05, y + 1.2, 2.3], brass) }
} });

ART.add('mark-garden', { age: 2, w: 10, d: 9, budget: 1600, draw(g, o) {
  const { r, H } = o, X = 4.75, Z = 4.25, st = o.stone, hedge = o.snow ? '#4c7560' : o.S.clime === 'heath' ? '#5c7443' : '#4f7f3c', hedge2 = o.snow ? '#e9f0f1' : '#6b9a4a', lawn = o.snow ? '#f4f8f8' : '#84ad50', path = o.snow ? '#cfc8bd' : '#e3cfa3', bloom = shuffle(r, BLOOM), blos = o.snow ? ['#f3f7f8', '#dbe6ea'] : r() < .5 ? ['#f0a9bd', '#f7cbd6'] : ['#f6ead6', '#f3c9cf'];
  const lay = (x0, z0, x1, z1, e, h) => { const n = max(1, Math.round((x1 - x0) / 2.6)); for (let i = 0; i < n; i++) { const a = lerp(x0, x1, i / n), b = lerp(x0, x1, (i + 1) / n), p = (x, z) => [x, H(x, z) + e, z]; g.quad(p(a, z1), p(b, z1), p(b, z0), p(a, z0), h) } };
  // a bar of wall or hedge that follows the ground
  const bar = (x0, z0, x1, z1, y0, y1, t, h, ends) => { const l = hypot(x1 - x0, z1 - z0), nx = (z1 - z0) / l * -t / 2, nz = (x1 - x0) / l * t / 2, p = (e, s, y) => { const x = e ? x1 : x0, z = e ? z1 : z0; return [x + nx * s, H(x, z) + y, z + nz * s] }; g.quad(p(0, 1, y0), p(1, 1, y0), p(1, 1, y1), p(0, 1, y1), h); g.quad(p(1, -1, y0), p(0, -1, y0), p(0, -1, y1), p(1, -1, y1), h); g.quad(p(0, 1, y1), p(1, 1, y1), p(1, -1, y1), p(0, -1, y1), h); if (ends) { g.quad(p(1, 1, y0), p(1, -1, y0), p(1, -1, y1), p(1, 1, y1), h); g.quad(p(0, -1, y0), p(0, 1, y0), p(0, 1, y1), p(0, -1, y1), h) } };
  lay(-X, -Z, X, Z, .07, path);
  // walls and piers
  const run = (x0, z0, x1, z1, n) => { for (let i = 0; i < n; i++) { const a = [lerp(x0, x1, i / n), lerp(z0, z1, i / n)], b = [lerp(x0, x1, (i + 1) / n), lerp(z0, z1, (i + 1) / n)]; bar(...a, ...b, -.7, 1.05, .28, st); K.shade(g, 1.13, () => bar(...a, ...b, 1.05, 1.19, .44, st)) } };
  run(-X, -Z, X, -Z, 3); run(-X, -Z, -X, Z, 3); run(X, Z, X, -Z, 3); run(-X, Z, -1.1, Z, 1); run(1.1, Z, X, Z, 1);
  for (const [x, z] of [[-X, -Z], [X, -Z], [-X, Z], [X, Z]]) { const y = H(x, z); g.box(x, y - .8, z, .56, 2.25, .56, st); g.box(x, y + 1.45, z, .72, .12, .72, C.pale); g.cyl(x, y + 1.57, z, .2, .3, .22, 6, C.pale, 0); g.cyl(x, y + 1.79, z, .3, 0, .4, 6, hedge2) }
  // gate: stone piers, a rose arch, green leaves standing open
  for (const m of [-1, 1]) { const x = m * 1.1, y = H(x, Z); g.box(x, y - .7, Z, .5, 2.7, .54, st); g.box(x, y + 2, Z, .66, .13, .7, C.pale); const q = (u, v) => [m * (.86 - u * .12), H(m * .8, Z) + v, Z - .15 - u * .8]; quad2(g, q(0, .15), q(1, .15), q(1, 1.25), q(0, 1.6), o.accent) }
  for (let i = 0; i < 6; i++) { const p = t => [-cos(t / 6 * PI) * 1.1, H(0, Z) + 2.1 + sin(t / 6 * PI) * 1, Z]; K.beam(g, p(i), p(i + 1), .2, hedge) } for (let i = 0; i < 5; i++) { const t = (i + 1) / 6 * PI; tuft(g, -cos(t) * 1.1, H(0, Z) + 2.15 + sin(t), Z + .05, .27, i % 2 ? bloom[0] : bloom[2]) }
  // four parterres: clipped hedge, lawn, a diamond of flowers, a clipped cone
  for (const mx of [-1, 1]) for (const mz of [-1, 1]) {
    const cx = mx * 2.65, cz = mz * 1.95, a = 1.45, b = 1.35, f = bloom[(mx + 1) / 2 + (mz + 1)]; lay(cx - a, cz - b, cx + a, cz + b, .13, lawn);
    for (const [x0, z0, x1, z1] of [[-a, b, a, b], [-a, -b, a, -b], [-a, -b, -a, b], [a, b, a, -b]]) bar(cx + x0, cz + z0, cx + x1, cz + z1, 0, .42, .28, hedge);
    if (mz > 0 || !o.snow) for (let i = 0; i < 8; i++) { const t = (i + .5) * PI / 4, x = cx + cos(t) * .84, z = cz + sin(t) * .78; tuft(g, x, H(x, z) + .24, z, .27, i % 2 ? f : bloom[4], 4) }
    if (mz > 0) { const y = H(cx, cz); g.cyl(cx, y, cz, .42, 0, 1.55, 6, hedge); g.cyl(cx, y + 1.35, cz, .1, .2, .14, 5, hedge2, 0); g.cyl(cx, y + 1.49, cz, .2, 0, .2, 5, hedge2) }
    else if (o.snow) K.tree(g, cx + mx * .3, cz - .1, 1.25, o.clime.trees, 1, H(cx, cz)); else { const y = H(cx, cz), tx = cx + mx * .3, tz = cz - .2; g.cyl(tx, y - .2, tz, .22, .13, 1.7, 5, '#5d4431', 0); g.ball(tx, y + 2.35, tz, 1.15, blos[0]); g.ball(tx - mx * .65, y + 1.85, tz + .5, .72, blos[1]) }
  }
  // fountain
  { const y = H(0, 0), w = o.snow ? '#a9d3e2' : '#58b3bf'; const n = 10, B = R => g.ring(0, 0, R, n); loft(g, [B(1.12).map(([x, z]) => [x, y - .5, z]), B(1.12).map(([x, z]) => [x, y + .48, z]), B(.9).map(([x, z]) => [x, y + .48, z]), B(.88).map(([x, z]) => [x, y + .34, z])], C.pale, w);
    g.cyl(0, y + .3, 0, .2, .14, .8, 6, C.pale, 0); g.cyl(0, y + 1.05, 0, .16, .62, .22, 8, C.pale, 0); g.cyl(0, y + 1.25, 0, .55, .55, .03, 8, w); g.cyl(0, y + 1.25, 0, .1, .08, .5, 5, C.pale, 0); g.cyl(0, y + 1.7, 0, .07, .16, .4, 5, '#d8f1f4', 0); g.cyl(0, y + 2.1, 0, .16, 0, .22, 5, '#eefafb');
    for (let i = 0; i < 6; i++) { const t = i / 6 * 2 * PI + .3, p = (R, v, e) => [cos(t + e) * R, y + v, sin(t + e) * R]; quad2(g, p(.76, .34, -.09), p(.76, .34, .09), p(.58, 1.3, .1), p(.58, 1.3, -.1), '#d8f1f4') } }
  // summerhouse at the end of the walk
  { const z = -3.3, y = H(0, z); g.cyl(0, y - .7, z, 1.02, 1.02, .92, 8, C.pale); for (let i = 0; i < 6; i++) { const t = i / 6 * 2 * PI; g.box(cos(t) * .78, y + .2, z + sin(t) * .78, .13, 1.75, .13, C.pale, -t) } g.cyl(0, y + 1.95, z, 1.02, 1.02, .16, 8, C.pale, 0); g.dome(0, y + 2.1, z, .98, .85, 8, o.tint); g.cyl(0, y + 2.9, z, .08, 0, .5, 4, C.gold); g.box(0, y + .2, z - .1, .9, .32, .35, o.wood) }
} });

ART.add('mark-aqueduct', { age: 2, w: 15, d: 3.4, budget: 1500, draw(g, o) {
  const { r, H } = o, st = o.stone, M = mossOf(o), G = M[o.snow || o.S.clime === 'heath' ? 2 : 1], water = o.snow ? '#a9d3e2' : '#4fb0bd', foam = '#d8f1f4';
  const stoneAt = i => { g.k = [.94, 1.05, 1, .9, 1.08][(i % 5 + 5) % 5] };
  // wall with a round arch through it, from x0 to x1. from/to: which of the ring's n stones still stand
  const arch = (x0, x1, spring, top, t, n, from = 0, to = n) => {
    const c = (x0 + x1) / 2, R = (x1 - x0) / 2, p = (i, k = 1) => { const a = PI - i / n * PI; return [c + cos(a) * R * k, spring + sin(a) * R * k] };
    for (let i = from; i < to; i++) { const [ax, ay] = p(i), [bx, by] = p(i + 1), [cx, cy] = p(i, 1.24), [dx, dy] = p(i + 1, 1.24); g.k = 1;
      for (const m of [1, -1]) { const q = (A, B, C2, D, z, h) => { const f = v => [v[0], v[1], m * z]; m > 0 ? g.quad(f(A), f(B), f(C2), f(D), h) : g.quad(f(B), f(A), f(D), f(C2), h) }; g.k = 1; q([ax, ay], [bx, by], [bx, top], [ax, top], t / 2, st); g.k = i % 2 ? 1.2 : 1.05; const cl = v => max(x0 - .1, min(x1 + .1, v)); q([ax, ay], [bx, by], [cl(dx), min(dy, top - .04)], [cl(cx), min(cy, top - .04)], t / 2 + .05, st) }
      g.k = .72; g.quad([bx, by, t / 2 + .05], [ax, ay, t / 2 + .05], [ax, ay, -t / 2 - .05], [bx, by, -t / 2 - .05], st); g.k = 1 }
    // broken ends show the stones' raw side
    g.k = .85; if (to < n) { const [x, y] = p(to); g.quad([x, y, t / 2], [x, y, -t / 2], [x, top, -t / 2], [x, top, t / 2], st) } if (from > 0) { const [x, y] = p(from); g.quad([x, y, -t / 2], [x, y, t / 2], [x, top, t / 2], [x, top, -t / 2], st) } g.k = 1 };
  const bay = 2.68, pw = .82, x0 = -7.1 + pw / 2, px = i => x0 + i * bay, T = 1.7, sp = 2.35, top = 3.85;
  // great piers, with plinth and impost
  for (let i = 0; i < 6; i++) { const x = px(i), h = i === 5 ? 3.5 : top; stoneAt(i); g.box(x, o.base, 0, pw, h - o.base, T, st); g.box(x, o.base, 0, pw + .26, H(x, 0) + .45 - o.base, T + .26, st); if (i < 5) { g.k = 1.13; g.box(x, sp - .16, 0, pw + .16, .17, T + .16, st) } } g.k = 1;
  for (const i of [0, 1, 2]) arch(px(i) + pw / 2, px(i + 1) - pw / 2, sp, top, T, 8); arch(px(3) + pw / 2, px(4) - pw / 2, sp, top, T, 8, 0, 3); arch(px(3) + pw / 2, px(4) - pw / 2, sp, top - .3, T, 8, 5, 8); arch(px(4) + pw / 2, px(5) - pw / 2, sp, top - .15, T, 8, 0, 2); arch(px(4) + pw / 2, px(5) - pw / 2, sp, 3.5, T, 8, 5, 8);
  // string course, broken with the arch
  const e1 = px(3) + pw / 2 + .45; K.shade(g, 1.13, () => g.box((px(0) - pw / 2 + e1) / 2, top, 0, e1 - px(0) + pw / 2 + .1, .18, T + .24, st));
  // upper tier: two small arches to a bay, falling away toward the break
  const y1 = top + .18, s2 = y1 + .85, t2 = y1 + 1.72, tt = 1.15, half = bay / 2, w2 = .4; for (let i = 0; i < 5; i++) { const x = px(0) + i * half - .2, h = t2; stoneAt(i + 2); g.box(x, y1, 0, w2, h - y1, tt, st); if (i < 4) { g.k = 1; arch(x + w2 / 2, x + half - w2 / 2, s2, t2, tt, 6) } } for (const [z, h] of [[-.46, 1.15], [.46, .5]]) g.box(px(0) + 5 * half - .2, y1, z, w2, h, .3, st); g.k = 1; arch(px(0) + 4 * half - .2 + w2 / 2, px(0) + 5 * half - .2 - w2 / 2, s2, t2, tt, 6, 0, 2);
  // the water channel on top, still running
  const a = px(0) - .4, b = px(0) + 4 * half + .25, L = b - a, m = (a + b) / 2; K.shade(g, 1.13, () => g.box(m, t2, 0, L, .16, tt + .3, st)); for (const k of [-1, 1]) g.box(m, t2 + .16, k * .5, L - .1, .42, .24, st); g.box(m, t2 + .16, 0, L - .12, .24, .76, water);
  // it spills onto the lower deck, runs along, and falls through the broken arch into a pool
  { const f = (P, h, w) => { for (let i = 0; i + 1 < P.length; i++) { const p = (q, z) => [q[0], q[1], z]; quad2(g, p(P[i + 1], w), p(P[i + 1], -w), p(P[i], -w), p(P[i], w), h) } }; f([[b - .06, t2 + .4], [b + .3, t2 + .24], [b + .48, y1 + .9], [b + .5, y1]], foam, .3); g.box((b + .3 + e1) / 2, y1 - .02, 0, e1 - b - .3, .07, .7, water); f([[e1, y1 + .06], [e1 + .28, y1 - .12], [e1 + .4, 2], [e1 + .42, H(e1, 0) + .1]], foam, .32);
    const c = e1 + .5, R = (q, y) => g.ring(0, 0, q, 9).map(([x, z]) => [c + x * .82, H(c, 0) + y, z * 1.3]); loft(g, [R(1.15, -.4), R(1.12, .16), R(.95, .16), R(.93, .08)], (i, j) => { g.k = j % 2 ? .9 : 1.05; return st }, water); g.k = 1; g.cyl(e1 + .42, H(c, 0) + .08, 0, .5, .28, .1, 7, foam) }
  // fallen stones, a wedge of the old arch among them
  for (const [x, z, s, t] of [[4.6, 1.2, .6, .4], [5.4, 1.1, .42, 1], [2.35, 1.35, .45, .8], [6.1, -1.2, .5, .2], [3.2, -1.3, .55, 1.2], [.9, 1.35, .32, .5]]) { stoneAt(Math.round(x * 3)); g.box(x, H(x, z) - .25, z, s * 1.3, s * .7 + .25, s, st, t) } g.k = 1;
  // ivy: leafy tongues down the faces, clumps along the ledges
  const ivy = (f, x, y, w, l, off, h) => shape(g, f, off, [[x - w / 2, y], [x - w * .42, y - l * .45], [x - w * .12, y - l * .5], [x, y - l], [x + w * .18, y - l * .55], [x + w * .5, y - l * .3], [x + w * .45, y]], h);
  for (const [x, y, w, l, off] of [[px(0), top, .9, 2.6, T / 2 + .1], [px(2) + .1, top, 1, 1.5, T / 2 + .1], [px(3), top, .8, 2.3, T / 2 + .1], [px(4) + .1, 3.4, .95, 1.8, T / 2 + .1], [px(5), 3.5, .85, 1.7, T / 2 + .1], [px(0) + 1.2, t2, .7, 1.2, tt / 2 + .08], [px(1) + 1.25, t2, .8, 1.4, tt / 2 + .08]]) { ivy(0, x, y, w, l, off, G); ivy(2, -x, y, w * 1.1, l * .7, off, G); ivy(0, x + .16, y - .05, w * .6, l * .55, off + .03, o.snow ? '#7fa38c' : o.S.clime === 'heath' ? M[0] : M[2]) }
  tuft(g, px(0) + .1, top + .4, .65, .36, M[0]); tuft(g, px(2) + .3, top + .4, .7, .4, M[0]); tuft(g, px(3) - .1, top + .4, .62, .34, M[2]); tuft(g, px(4), top + .15, .4, .5, M[0]);
  // a tree rooted on the last pier, a goat that has no idea how it got there
  tree(g, px(5), 0, .85, o.clime.trees, o.snow, 3.55); if (!o.snow) tuft(g, px(5) - .3, 3.75, .55, .4, M[0]);
  K.at(g, px(4) + .02, top, 0, .5, () => { const w = '#f6f0e4', d = '#4a3f38'; g.box(0, .3, 0, .8, .4, .34, w); for (const x of [-.3, .3]) for (const z of [-.11, .11]) g.box(x, 0, z, .09, .32, .09, d); K.beam(g, [.34, .6, 0], [.55, .95, 0], .2, w, 1); g.box(.64, .86, 0, .34, .2, .2, w); for (const z of [-.07, .07]) K.beam(g, [.55, 1.04, z], [.38, 1.3, z * 1.8], .06, d); g.tri([-.4, .62, .06], [-.4, .62, -.06], [-.56, .84, 0], w); g.tri([.7, .87, .05], [.78, .87, -.05], [.74, .66, 0], d) });
} });

ART.add('mark-clock', { age: 2, w: 4, d: 4, budget: 1100, draw(g, o) {
  const { r } = o, st = o.stone, pale = C.pale, F = [0, 1, 2, 3], hour = 1 + Math.floor(r() * 11), minute = Math.floor(r() * 12) * 5;
  // stepped foot and shaft
  g.box(0, o.base, 0, 3.7, .16 - o.base, 3.7, st); K.shade(g, 1.08, () => g.box(0, .16, 0, 3.2, .22, 3.2, st)); g.box(0, .38, 0, 2.7, 1.75, 2.7, st); g.box(0, 2.13, 0, 2.95, .16, 2.95, pale); g.box(0, 2.29, 0, 2.3, 3.2, 2.3, o.wall);
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.box(x * 1.08, 2.29, z * 1.08, .42, 3.2, .42, st);
  arched(g, 0, 0, .38, 1.35, .85, 1.45, pale, o.accent); for (const f of [1, 2, 3]) lancet(g, f, 0, .85, 1.35, .42, .9, pale);
  for (const f of F) { lancet(g, f, 0, 2.75, 1.15, .42, 1.15, pale); for (const s of [-1, 1]) K.strip(g, f, 1.175, s * .84, 4.05, 0, 4.8, .14, o.wood); K.strip(g, f, 1.18, -.88, 4.05, .88, 4.05, .14, o.wood); shape(g, f, 1.2, disc(0, 4.38, .16, 4), C.gold) }
  // clock stage, jettied out, with a gable over each face
  K.at(g, 0, -.55, 0, 0, () => {
  { const R = a => [[-a, a], [a, a], [a, -a], [-a, -a]]; loft(g, [R(1.15).map(([x, z]) => [x, 5.6, z]), R(1.48).map(([x, z]) => [x, 6.05, z])], st) }
  g.box(0, 6.05, 0, 3, 2.7, 3, o.wall); for (const x of [-1, 1]) for (const z of [-1, 1]) g.box(x * 1.42, 5.95, z * 1.42, .34, 2.72, .34, st);
  for (const f of F) {
    const y = 7.4, off = 1.5, hand = (t, l, w, e, h) => { const u = sin(t), v = cos(t); shape(g, f, e, [[-u * .2 - v * w, y - v * .2 + u * w], [-u * .2 + v * w, y - v * .2 - u * w], [u * l * .75 + v * w, y + v * l * .75 - u * w], [u * l, y + v * l], [u * l * .75 - v * w, y + v * l * .75 + u * w]], h) };
    shape(g, f, off + .04, disc(0, y, 1.24, 12, PI / 12), C.gold); shape(g, f, off + .07, disc(0, y, 1.1, 12, PI / 12), '#fbf6e8');
    for (let i = 0; i < 12; i++) if (i % 3 === 0 || f < 2) { const t = i / 6 * PI, a = i % 3 ? .9 : .76; K.strip(g, f, off + .1, sin(t) * a, y + cos(t) * a, sin(t) * 1.02, y + cos(t) * 1.02, i % 3 ? .08 : .14, i % 3 ? '#7a6a58' : '#2d3b57') }
    hand((hour + minute / 60) / 6 * PI, .62, .085, off + .13, '#2b2a33'); hand(minute / 30 * PI, .93, .055, off + .16, '#b5382a'); shape(g, f, off + .19, disc(0, y, .1, 6), C.gold);
    // gable: roof pair over a painted triangle
    K.at(g, 0, 0, 0, f * PI / 2, () => { g.tri([-1.4, 8.75, 1.56], [1.4, 8.75, 1.56], [0, 10.05, 1.56], o.wall); shape(g, 0, 1.6, disc(0, 9.2, .26, 6), C.gold); for (const m of [-1, 1]) K.block(g, [m * .71, 9.46, 1.15], [.74, m * -.69, 0], [m * .05, .055, 0], [0, 0, .62], o.tint, 'N'); });
  }
   });
  K.at(g, 0, -.1, 0, 0, () => {
  // bell stage: open arches, a bronze bell
  g.box(0, 8.3, 0, 2, 1.55, 2, st); g.box(0, 9.85, 0, 2.2, .12, 2.2, pale); for (const x of [-1, 1]) for (const z of [-1, 1]) g.box(x * .84, 9.97, z * .84, .32, 1.5, .32, o.wall);
  g.cyl(0, 10.2, 0, .5, .32, .4, 8, '#c08a34', 0); g.cyl(0, 10.6, 0, .32, .12, .28, 8, '#dba445'); K.beam(g, [-.8, 11, 0], [.8, 11, 0], .14, o.wood); g.box(0, 10.05, 0, .14, .16, .14, '#4a3a2a');
  for (const f of F) { const W = on(f, .98), A = [[.68, 0], [.42, .34], [0, .5], [-.42, .34], [-.68, 0]]; for (let i = 0; i < 4; i++) { const [a, b] = A[i], [c, d] = A[i + 1]; g.quad(W(c, 10.97 + d), W(a, 10.97 + b), W(a, 11.5), W(c, 11.5), o.wall) } }
  // spire with corner pinnacles and a golden cock
  g.box(0, 11.47, 0, 2.3, .14, 2.3, pale); K.at(g, 0, 0, 0, PI / 8, () => { const R = o.hi.color; g.cyl(0, 11.6, 0, 1.36, .82, .9, 8, R, 0); K.shade(g, .9, () => g.cyl(0, 12.44, 0, .9, .8, .1, 8, R, 0)); g.cyl(0, 12.54, 0, .82, 0, 3.3, 8, R) });
  for (const x of [-1, 1]) for (const z of [-1, 1]) g.cyl(x * 1.0, 11.6, z * 1.0, .2, 0, 1.15, 4, C.gold);
  g.cyl(0, 15.5, 0, .04, .04, .95, 4, C.gold, 0); g.cyl(0, 15.75, 0, .15, .15, .2, 6, C.gold); K.at(g, 0, 16.3, 0, .5, () => { tri2(g, [-.42, .3, 0], [0, 0, 0], [.1, .22, 0], C.gold); tri2(g, [0, 0, 0], [.3, .15, 0], [.3, .5, 0], C.gold); tri2(g, [.3, .3, 0], [.52, .36, 0], [.3, .5, 0], '#b5382a') });
  });
  // the little king and queen who come out on the hour
  K.at(g, 0, -.55, 0, 0, () => { g.box(0, 5.62, 1.55, 1.7, .12, .75, o.wood); for (const [x, h] of [[-.42, '#b5382a'], [.42, '#2f6f86']]) { g.cyl(x, 5.74, 1.72, .19, .11, .42, 6, h, 0); g.box(x, 6.16, 1.72, .17, .17, .17, '#eabf98'); g.cyl(x, 6.33, 1.72, .09, .13, .1, 5, C.gold, 0) } });
} });

ART.add('mark-ship', { age: 2, w: 11, d: 5, budget: 1400, draw(g, o) {
  const { r, H } = o, hull = ['#5a3c28', '#7a5236', '#8a5f3e', o.accent], deckC = '#b98f5f', wood = '#5c3d28', n = 9, cloth = shuffle(r, ['#c8452f', '#3f7f92', '#e2a832', '#f3e8d2', '#7f9a4a', '#8a5a94']);
  const X = t => -4.75 + t * 9.3, B = t => t < .45 ? 1.2 + .62 * sin(t / .45 * PI / 2) : 1.82 * (1 - ((t - .45) / .55) ** 2.4) + .05, sheer = t => 2.45 + 4.4 * (t - .46) ** 2 * (t < .46 ? 1.1 : 1.25), keel = t => .5 + max(0, t - .72) ** 1.6 * 9 + max(0, .12 - t) * 4;
  const U = [0, .2, .48, .8, 1], W = [.05, .6, .92, 1.02, 1], at = (t, j, m = 1) => [X(t) + (j - 2) * .09 * max(0, t - .5) * 4, lerp(keel(t), sheer(t), U[j]), m * B(t) * W[j]], deck = t => sheer(t) - .5;
  const lean = .075, tilt = ([x, y, z]) => [x, y * cos(lean) - z * sin(lean), z * cos(lean) + y * sin(lean) - .3];
  warp(g, tilt, () => {
    for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; for (const m of [1, -1]) { const q = (p1, p2, p3, p4, h) => m > 0 ? g.quad(p1, p2, p3, p4, h) : g.quad(p2, p1, p4, p3, h);
        for (let j = 0; j < 4; j++) { g.k = 1 + ((i * 3 + j) % 3 - 1) * .05; q(at(a, j, m), at(b, j, m), at(b, j + 1, m), at(a, j + 1, m), hull[j]) } g.k = 1;
        const In = (t, k, y) => { const p = at(t, 4, m); return [p[0], y, p[2] * k - m * .02] }; q(In(b, .93, deck(b)), In(a, .93, deck(a)), In(a, .9, sheer(a) + .07), In(b, .9, sheer(b) + .07), hull[1]);
        const O = (t, k, e) => { const p = at(t, 4, m); return [p[0], p[1] + e, p[2] * k + m * .06] }; q(O(a, 1, -.08), O(b, 1, -.08), O(b, 1, .07), O(a, 1, .07), deckC); q(O(a, 1, .07), O(b, 1, .07), In(b, .9, sheer(b) + .07), In(a, .9, sheer(a) + .07), deckC) }
      const D = (t, m) => { const p = at(t, 4, m); return [p[0], deck(t), p[2] * .94] }; g.k = i % 2 ? .96 : 1.04; g.quad(D(a, 1), D(b, 1), D(b, -1), D(a, -1), deckC); g.k = 1 }
    for (let j = 0; j < 4; j++) g.quad(at(0, j, -1), at(0, j, 1), at(0, j + 1, 1), at(0, j + 1, -1), hull[j]);
    lancet(g, 3, -.5, 2.35, 4.82, .5, .62, C.gold); lancet(g, 3, .5, 2.35, 4.82, .5, .62, C.gold);
    // portholes along the side
    for (const t of [.12, .27, .7, .83]) { const p = at(t, 3), q = at(t + .04, 3), a = Math.atan2(-(q[2] - p[2]), q[0] - p[0]); K.at(g, p[0], p[1] - .12, p[2], a, () => { shape(g, 0, .05, disc(0, 0, .27, 8, PI / 8), C.gold); shape(g, 0, .08, disc(0, 0, .17, 6), 0, 1) }) }
    // front door cut through the planks, under a scrap of awning
    K.block(g, [.15, 1.68, 1.78], [.46, 0, 0], [0, .66, 0], [0, 0, .12], deckC); shape(g, 0, 1.92, archPts(.15, 1.08, .66, 1.14), o.tint); g.box(.36, 1.5, 1.94, .08, .08, .06, C.gold); K.block(g, [.15, 2.5, 2.08], [.62, 0, 0], [0, .035, 0], [0, -.16, .36], cloth[0]);
    // the cabin
    K.at(g, X(.18), 2.55, 0, 0, () => { K.framed(g, 2.35, 0, 2.1, 1.65, o.wall, o.wood, { studs: 1.2, brace: 0, faces: [0, 1, 2, 3] }); K.roof(g, { y: 1.65, w: 2.35, d: 2.1, h: 1.15, ridge: 'x', ...o.hi, wall: o.wall, wood: o.wood, over: .25, gable: .2, courses: 3 }); g.win(0, -.6, .75, 1.08, .42, .5, C.pale); g.win(0, .6, .75, 1.08, .42, .5, C.pale); g.win(3, 0, .75, 1.2, .5, .5, C.pale); K.at(g, 0, .02, 0, 0, () => g.door(1, 0, 1.2, o.accent)); g.box(0, .55, 1.2, 1.7, .16, .2, C.log); for (let i = 0; i < 4; i++) tuft(g, -.66 + i * .44, .8, 1.2, .16, BLOOM[i]); K.chimney(g, -.65, -.5, 1.7, 3.35, o.stone, .4) });
    // mast, yard and patched sail, turned to catch the eye
    const mx = .75; tube(g, [mx, deck(.6), 0], [mx, 8.3, 0], .19, .1, 6, wood); g.cyl(mx, 7.1, 0, .3, .46, .45, 7, C.plank); K.at(g, mx, 0, 0, .55, () => {
      tube(g, [-2, 6.75, .22], [2, 6.75, .22], .1, .1, 5, wood); const S = (i, j) => { const u = i / 4, v = j / 3, w = 1.8 - v * .12; return [(u * 2 - 1) * w, 6.7 - v * 2.55 - sin(u * PI) * v * -.22, .3 + sin(v * PI * .85) * (.35 + .4 * sin(u * PI))] };
      const patch = { 1: cloth[1], 6: cloth[2], 11: cloth[0] }; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { g.k = i % 2 ? 1 : .94; quad2(g, S(i, j + 1), S(i + 1, j + 1), S(i + 1, j), S(i, j), patch[j * 4 + i] || '#efe2c6') } g.k = 1 });
    tri2(g, [mx, 8.3, 0], [mx, 7.8, 0], [mx - 1.3, 8.15, .15], o.accent);
    for (const t of [.5, .7]) K.beam(g, [X(t), sheer(t), B(t) * -.97], [mx, 7.05, 0], .06, '#3f3028'); K.beam(g, [-4.6, sheer(0), 0], [mx, 7.9, 0], .06, '#3f3028'); K.beam(g, [5.2, at(1, 4)[1] + .6, 0], [mx, 7.9, 0], .06, '#3f3028');
    // bowsprit and figurehead
    const b1 = at(1, 4); tube(g, [b1[0] - .5, b1[1], 0], [5.35, b1[1] + .7, 0], .13, .07, 5, wood); g.box(b1[0] + .16, b1[1] - .75, 0, .2, .55, .24, C.gold); g.box(b1[0] + .18, b1[1] - .2, 0, .18, .2, .18, '#eabf98');
    // washing strung from mast to bow
    const l0 = [mx, 4.05, .1], l1 = [b1[0] - .15, b1[1] + .95, 0]; K.beam(g, l0, l1, .045, '#f3e8d2'); tube(g, [l1[0], b1[1] - .2, 0], l1, .06, .05, 4, wood); for (let i = 0; i < 5; i++) { const p = mix3(l0, l1, .3 + i * .138), q = mix3(l0, l1, .41 + i * .138), h = [.62, .8, .5, .72, .55][i]; quad2(g, [p[0], p[1] - h, p[2] + .14], [q[0], q[1] - h, q[2] + .14], q, p, cloth[i]) }
    K.barrel(g, 2.1, -.7, .6, deck(.72)); g.box(2.6, deck(.78), .35, .8, .3, .5, C.log); tuft(g, 2.42, deck(.78) + .4, .35, .2, C.leaf); tuft(g, 2.8, deck(.78) + .4, .35, .2, BLOOM[0]);
  });
  // cradle: keel blocks and props
  for (const x of [-3.7, -1.6, .6, 2.4]) g.box(x, o.base, .0, .5, keel((x + 4.75) / 9.3) + .1 - o.base, .7, o.stone);
  for (const [t, m] of [[.12, 1], [.36, 1], [.66, 1], [.86, 1], [.15, -1], [.5, -1], [.8, -1]]) { const p = tilt(at(t, 2, m)), x = p[0] + (t - .5) * .5, z = max(-2.4, min(2.4, p[2] + m * .75)); K.beam(g, [x, H(x, z) - .25, z], [p[0], p[1] + .1, p[2]], .17, C.log) }
  // steps to the door, ladder to the deck
  for (let i = 0; i < 4; i++) { const h = .95 - i * .24, z = 1.88 + i * .2; g.box(.15, o.base * .6, z, 1, h - o.base * .6, .22, C.plank) }
  { const x = 1.55, p = tilt([x, sheer(.68) + .35, B(.68) + .12]), y = H(x, 2.45), a = [x, y - .1, 2.45]; for (const s of [-.2, .2]) K.beam(g, [x + s, a[1], a[2]], [x + s, p[1], p[2]], .08, C.logEnd); for (let i = 1; i < 7; i++) { const q = mix3(a, p, i / 7); K.strip(g, 0, q[2] + .05, x - .2, q[1], x + .2, q[1], .08, C.logEnd) } }
  // the old anchor, and a cabbage patch where the sea was
  { const x = 3.9, z = 1.9, y = H(x, z); K.beam(g, [x, y, z], [x + .25, y + 1.15, z - .3], .12, C.iron, 1); K.beam(g, [x - .5, y + .4, z], [x, y + .02, z], .12, C.iron, 1); K.beam(g, [x, y + .02, z], [x + .55, y + .3, z + .05], .12, C.iron, 1); K.beam(g, [x - .05, y + .95, z - .25], [x + .5, y + .87, z - .25], .1, wood, 1) }
  for (let i = 0; i < 5; i++) { const x = -3.9 + i * .5, z = 2.15; tuft(g, x, H(x, z) + .14, z, .2, i % 2 ? '#8fae5a' : C.leaf) }
} });
}
