// The Masons' trade: quarry, yard and guild hall.
{
const K = ART.K, PI = Math.PI;
// Cut stone in the site's own colour. k: lighter or darker
const cut = (g, o, x, y, z, w, h, d, a = 0, k = 1.1) => K.shade(g, k, () => g.box(x, y, z, w, h, d, o.stone, a));
// Stand something on the sloping ground
const on = (g, o, x, z, a, f) => K.at(g, x, o.H(x, z), z, a, f);
// Three, two, one: squared blocks waiting for the carter
const stack = (g, o, n = 3, s = 1) => { for (let i = 0; i < n; i++) for (let j = 0; j < n - i; j++) cut(g, o, (j - (n - 1 - i) / 2) * .56 * s, i ? i * .35 * s : -.25, 0, .53 * s, i ? .33 * s : .25 + .33 * s, .48 * s, (o.r() - .5) * .12, .98 + (i + j) % 3 * .09) };
// A robed figure in pale stone, feet at y. rough: still a block from the waist down
const statue = (g, o, y, s = 1, rough = 0) => K.shade(g, 1.22, () => {
  const c = (h, a, b, H, n = 6, top = 0) => g.cyl(0, y + h * s, 0, a * s, b * s, H * s, n, o.stone, top);
  if (rough) K.shade(g, .84, () => g.box(0, y, 0, .6 * s, .6 * s, .5 * s, o.stone)); else c(0, .27, .14, .62);
  c(.6, .14, .22, .24); c(.84, .22, .08, .12); c(.94, .075, .12, .08, 5); c(1.02, .12, .075, .15, 5, 1);
  K.shade(g, .92, () => { for (const m of [-1, 1]) rough ? g.box(m * .165 * s, y + .55 * s, .03 * s, .1 * s, .3 * s, .17 * s, o.stone) : K.beam(g, [m * .15 * s, y + .88 * s, .02], [m * .05 * s, y + .66 * s, .2 * s], .1 * s, o.stone) });
});
// A block on a rope, with its sling
const hung = (g, o, x, top, y, z, s = .5, a = .3) => { K.beam(g, [x, top, z], [x, y + s * .7, z], .05, K.C.straw); cut(g, o, x, y, z, s, s * .66, s * .8, a, 1.2); g.box(x, y - .02, z, .08, s * .66 + .05, s * .8 + .06, K.C.timber, a) };
const mallet = (g, x, y, z, a) => K.at(g, x, y, z, a, () => { g.box(0, 0, 0, .2, .13, .13, K.C.log); g.box(0, .03, .2, .055, .06, .32, K.C.logEnd) });
const pick = (g, x, y, z, a) => K.at(g, x, y, z, a, () => { K.beam(g, [0, 0, .2], [0, .85, 0], .06, K.C.logEnd); K.beam(g, [-.3, .72, .03], [0, .86, 0], .07, K.C.iron); K.beam(g, [0, .86, 0], [.3, .72, .03], .07, K.C.iron) });
// Pointed arch: half-width and height both 1
const ARCH = [[-1, 0], [-.9, .42], [-.56, .78], [0, 1], [.56, .78], [.9, .42], [1, 0]];
// A flat pointed-arch panel on a wall. f as in K.strip; lit panels glow at night
const panel = (g, f, s, y, off, w, h, color, lit) => {
  const P = (u, v) => f === 0 ? [u, v, off] : f === 1 ? [off, v, -u] : f === 2 ? [-u, v, -off] : [-off, v, u], q = Math.min(h * .5, w * .75), a = [[s - w / 2, y], [s + w / 2, y], ...ARCH.map(p => [s - p[0] * w / 2, y + h - q + p[1] * q])].map(p => P(...p));
  for (let i = 1; i < a.length - 1; i++) lit ? [a[0], a[i], a[i + 1]].forEach(p => g.v(g.w, p)) : g.tri(a[0], a[i], a[i + 1], color);
};
const lancet = (g, o, f, s, y, off, w, h) => { K.shade(g, 1.25, () => panel(g, f, s, y - .08, off + .025, w + .2, h + .19, o.stone)); panel(g, f, s, y, off + .05, w, h, 0, 1) };

ART.add('mason-1', { age: 1, w: 5.4, d: 5, budget: 1000, draw(g, o) {
  const { r } = o, cz = -.3, grass = o.clime.grass[0], at = (a, q) => { const c = Math.cos(a), n = Math.sin(a); q /= (c ** 4 + n ** 4) ** .2; return [c * q, cz - n * q * .84] }; // a rounded square
  // the pit floor: dust, darker where it is deepest
  const disc = (q, y, h, k) => K.shade(g, k, () => { for (let i = 0; i < 10; i++) { const p = j => { const [x, z] = at(j / 10 * 2 * PI, q); return [x, o.H(x, z) + y, z] }; g.tri([0, o.H(0, cz) + y, cz], p(i), p(i + 1), h) } });
  disc(1.75, .05, o.stone, .8); disc(1.05, .08, K.C.stoneDark, .62);
  // the uncut hill behind: bare crag with the turf still on top
  const n = 11, rim = []; for (let i = 0; i <= n; i++) { const a = -.5 + (PI + 1) * i / n, t = Math.max(0, Math.cos((a - 1.85) * .72)), h = .55 + 2.3 * t * t + (i % 2 - .5) * .24 + (r() - .5) * .4, j = r() * .14; const P = (q, y) => { const [x, z] = at(a, q); return [x, y, z] }; rim.push([P(2.62, o.base), P(2.55 - j, h * .42), P(2.32 - j, h * .8), P(2.06, h), P(1.86, h * .96), P(1.82, o.base)]) }
  for (let i = 0; i < n; i++) { const A = rim[i], B = rim[i + 1]; [[.72 + i % 2 * .1, o.stone], i % 3 === 1 ? [.82, o.stone] : [.86, grass], [.94, grass], [1, grass], [.95, o.stone]].forEach(([k, c], j) => K.shade(g, k, () => g.quad(A[j], B[j], B[j + 1], A[j + 1], c))) }
  for (const [A, m] of [[rim[0], 0], [rim[n], 1]]) K.shade(g, .85, () => { for (let j = 1; j < 5; j++) m ? g.tri(A[0], A[j], A[j + 1], o.stone) : g.tri(A[0], A[j + 1], A[j], o.stone) });
  // cut ledges, stepping up and back in squared blocks
  const ledge = (a0, a1, n, q0, y0, y1, k) => { for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / n + .012, b = a0 + (a1 - a0) * (i + 1) / n - .012, q = q0 + (r() - .5) * .16, t = y1 + (r() - .5) * .14; K.shade(g, k + (i * 2 % 3) * .07, () => g.prism([at(a, 1.92), at(b, 1.92), at(b, q), at(a, q)], y0, t, o.stone)) } };
  ledge(-.4, PI + .4, 9, 1.12, o.base, .5, 1.02); ledge(.35, PI + .05, 7, 1.34, .4, 1.02, 1.1); ledge(.95, PI - .3, 4, 1.53, .9, 1.62, 1.16); ledge(1.4, 2.4, 2, 1.7, 1.5, 2.2, 1.22);
  { const [x, y, z] = rim[8][3], T = o.clime.trees; if (o.clime.pine > .3) K.tree(g, x, z, .52, T, 1, y - .1); else { g.cyl(x, y - .3, z, .08, .06, .75, 5, '#5d4431', 0); g.ball(x, y + .75, z, .5, T[0]) } }
  // a line of iron wedges splitting the next block
  for (let i = 0; i < 4; i++) { const [x, z] = at(1.25 + i * .13, 1.44); g.box(x, .95, z, .07, .26, .07, K.C.iron) }
  // sheerlegs: two legs on the ledges, a stay to the front, a windlass
  const top = [0, 3.75, .1], L = o.wood; K.beam(g, [-1.6, .35, .2], [.1, 3.95, .1], .15, K.C.log, 1); K.beam(g, [1.6, .35, .2], [-.1, 3.95, .1], .15, K.C.log, 1); K.beam(g, [0, o.H(0, 2) - .1, 1.95], top, .12, K.C.log);
  g.box(0, 3.5, .1, .3, .22, .3, K.C.straw); K.beam(g, [-1.15, 1.35, .17], [1.15, 1.35, .17], .1, L); hung(g, o, 0, 3.55, 1.75, .1, .68);
  on(g, o, 0, 1.55, 0, () => { K.log(g, 0, .55, 0, 1, .13, 0); for (const m of [-.5, .5]) { g.box(m, -.2, 0, .1, .95, .16, L); K.beam(g, [m * 1.22, .3, 0], [m * 1.22, .8, 0], .06, K.C.logEnd) } });
  // ready to go: a stack, and a block on the banker being squared
  on(g, o, 1.75, 1.85, -.1, () => stack(g, o));
  on(g, o, -1.6, 1.8, .25, () => { for (const m of [-.38, .38]) g.box(m, -.2, 0, .14, .62, .46, K.C.timber); g.box(0, .42, 0, 1.1, .1, .6, K.C.plank); cut(g, o, -.12, .52, 0, .56, .36, .42, .1, 1.22); mallet(g, .36, .52, -.05, .5) });
  on(g, o, -2.32, 1.55, .5, () => pick(g, 0, 0, 0, 0));
  for (let i = 0; i < 5; i++) { const x = -.9 + i * .42, z = .95 + r() * .35 + (i % 2) * 1; on(g, o, x, z, r() * 3, () => g.cyl(0, -.05, 0, .16, .08, .2, 5, o.stone)) }
  // ladder up the ledges
  const [lx, lz] = at(2.75, 1.05), [mx, mz] = at(2.75, 1.62); for (const m of [-.15, .15]) K.beam(g, [lx + m * .4, o.H(lx, lz), lz + m], [mx + m * .4, 1.45, mz + m], .07, K.C.logEnd); for (let i = 1; i < 5; i++) { const t = i / 5, x = lerp(lx, mx, t), z = lerp(lz, mz, t), y = 1.45 * t; K.beam(g, [x - .06, y, z - .15], [x + .06, y, z + .15], .05, K.C.logEnd) }
} });

ART.add('mason-2', { age: 2, w: 5.4, d: 5, budget: 1000, draw(g, o) {
  const { r } = o, L = o.wood, lx = -1.05, lz = -1.15, w = 2.9, d = 2;
  // the lodge: open to the street, walled at the back, a banker inside
  K.at(g, lx, 0, lz, 0, () => {
    K.footing(g, o, w, d, .22); g.box(0, .2, -d / 2 + .1, w - .1, 1.6, .14, o.wall); K.strip(g, 2, d / 2 + .02, -w / 2 + .1, 1, w / 2 - .1, 1, .12, L); K.strip(g, 0, -d / 2 + .2, -w / 2 + .1, 1.05, w / 2 - .1, 1.05, .12, L);
    for (const x of [-1, 0, 1]) { for (const z of [-1, 1]) if (x || z > 0) g.box(x * (w / 2 - .1), .2, z * (d / 2 - .1), .16, 1.65, .16, L); for (const m of [-1, 1]) if (x + m && Math.abs(x + m) < 2) K.beam(g, [x * (w / 2 - .1), 1.35, d / 2 - .1], [x * (w / 2 - .1) + m * .4, 1.8, d / 2 - .1], .09, L) }
    g.box(0, 1.78, d / 2 - .1, w + .1, .15, .18, L); K.roof(g, { y: 1.9, w, d, h: 1.25, ridge: 'x', ...o.lo, wall: o.wall, wood: L, over: .3, gable: .18 });
    g.box(-.7, .2, .1, .9, .42, .6, K.C.plank); cut(g, o, -.7, .62, .1, .62, .42, .44, .12, 1.2); mallet(g, -.98, 1.04, .1, .7); g.box(.7, .2, .15, .5, .5, .5, K.C.plank);
    K.shade(g, 1.25, () => { g.box(.7, .7, .15, .44, .1, .44, o.stone); g.cyl(.7, .8, .15, .15, .24, .3, 6, o.stone); g.box(.7, 1.1, .15, .52, .1, .52, o.stone) }); // a finished capital
  });
  // treadwheel crane: mast, jib and strut, and the wheel a man walks in
  const x = 1.72, z = -1.35, R = .92, wy = 1.3 + Math.max(0, o.H(x, z)); cut(g, o, x, o.base, z, 1.75, .16 + Math.max(0, o.H(2.6, z)) - o.base, 1.7, 0, .92);
  g.box(x, .1, z - .55, .24, 4.4, .24, L); for (const m of [-1, 1]) { K.beam(g, [x + m * .72, .15, z - .55], [x, 2.6, z - .55], .13, L); K.beam(g, [x + m * .72, .15, z + .5], [x, wy + .12, z + .5], .13, L) }
  { const n = 12, a = i => i / n * 2 * PI, P = (i, q, e) => [x + Math.cos(a(i)) * q, wy + Math.sin(a(i)) * q, z + e], e = .3;
    for (let i = 0; i < n; i++) { g.quad(P(i, R, e), P(i, R, -e), P(i + 1, R, -e), P(i + 1, R, e), i & 1 ? K.C.plank : K.C.log); g.quad(P(i + 1, R - .1, e), P(i + 1, R - .1, -e), P(i, R - .1, -e), P(i, R - .1, e), K.C.log); g.quad(P(i, R - .14, e), P(i, R, e), P(i + 1, R, e), P(i + 1, R - .14, e), K.C.logEnd); g.quad(P(i + 1, R - .14, -e), P(i + 1, R, -e), P(i, R, -e), P(i, R - .14, -e), K.C.logEnd) }
    for (const s of [-e + .03, e - .03]) for (const t of [.4, .4 + PI / 2]) K.beam(g, [x - Math.cos(t) * (R - .08), wy - Math.sin(t) * (R - .08), z + s], [x + Math.cos(t) * (R - .08), wy + Math.sin(t) * (R - .08), z + s], .08, L); K.log(g, x, wy, z, 1.25, .11, 1, K.C.timber) }
  // the jib swings out over the front of the yard
  const jz = z - .55, tip = [1.05, 5.05, 1.05]; K.beam(g, [x + .22, 4.05, jz - .55], tip, .2, L, 1); K.beam(g, [x, 2.95, jz], [1.36, 4.62, .02], .13, L); K.beam(g, [x, wy + .1, z - .3], [x + .1, 4.25, jz - .3], .05, K.C.straw); K.wheel(g, tip[0], tip[1] - .08, tip[2], .2, 0); hung(g, o, tip[0], 5, 2.35, tip[2], .66);
  // half-carved column: fluted below, still a square block above
  on(g, o, -1.75, 1.35, .12, () => { cut(g, o, 0, -.4, 0, .84, .6, .84, 0, 1); cut(g, o, 0, .2, 0, .68, .12, .68, 0, 1.2); K.shade(g, 1.25, () => g.cyl(0, .32, 0, .28, .25, 1.15, 8, o.stone, 0)); for (let i = 0; i < 8; i += 1) { const a = (i + .5) / 8 * 2 * PI, c = Math.cos(a), s = Math.sin(a); K.shade(g, .8, () => g.quad([c * .262 - s * .045, .36, s * .262 + c * .045], [c * .262 + s * .045, .36, s * .262 - c * .045], [c * .24 + s * .04, 1.46, s * .24 - c * .04], [c * .24 - s * .04, 1.46, s * .24 + c * .04], o.stone)) } cut(g, o, 0, 1.46, 0, .6, .72, .6, .06, 1.02) });
  // the statue, climbing out of its block
  on(g, o, -.3, 1.45, .15, () => { g.box(0, -.2, 0, .9, .34, .8, K.C.plank); statue(g, o, .14, 1.15, 1); mallet(g, .36, .14, .26, .4) });
  on(g, o, 1.7, 1.75, -.08, () => stack(g, o)); on(g, o, .75, 2.05, .4, () => cut(g, o, 0, -.2, 0, .5, .5, .42, 0, 1.05));
  for (let i = 0; i < 4; i++) { const u = -1.1 + r() * 1.4, v = 1.95 + r() * .35; on(g, o, u, v, r() * 3, () => g.cyl(0, -.05, 0, .12, .06, .15, 5, o.stone)) }
} });

ART.add('mason-3', { age: 2, w: 5.4, d: 5, budget: 1000, draw(g, o) {
  const cx = -.5, cz = -.3, w = 3.6, d = 4, F = d / 2, y0 = .32, y1 = 1.95, y2 = 3.5, h = 2.15, pale = 1.22, roof = { style: o.hi.style === 'slate' ? 'slate' : 'tile', color: o.hi.color === o.thatch ? o.tint : o.hi.color };
  K.at(g, cx, 0, cz, 0, () => {
    K.footing(g, o, w + .1, d + .1, y0); cut(g, o, 0, o.base, F + .3, 1.5, .2 - o.base, .5, 0, 1.05);
    // ground floor, set back behind an open arcade
    cut(g, o, 0, y0, -.4, w, y1 - y0, d - .8, 0, 1); K.shade(g, .5, () => g.quad([-w / 2 + .1, y0, F - .78], [w / 2 - .1, y0, F - .78], [w / 2 - .1, y1, F - .78], [-w / 2 + .1, y1, F - .78], o.stone)); for (const m of [-1, 1]) cut(g, o, m * (w / 2 - .09), y0, F - .4, .18, y1 - y0, .8, 0, 1);
    const bay = w / 3, rw = .44, sp = y0 + .85, rise = .58; for (const m of [-.5, .5]) { K.shade(g, 1.1, () => g.cyl(m * bay, y0, F - .16, .15, .13, sp - y0, 6, o.stone, 0)); cut(g, o, m * bay, sp - .1, F - .16, .34, .12, .34, 0, pale) }
    for (const m of [-1, 0, 1]) { const x = m * bay; for (let i = 0; i < 6; i++) { const a = ARCH[i], b = ARCH[i + 1], p = q => [x + q[0] * rw, sp + q[1] * rise]; const A = p(a), B = p(b); g.quad([...A, F], [...B, F], [B[0], y1, F], [A[0], y1, F], o.stone); K.shade(g, pale, () => { const e = q => [x + q[0] * (rw + .1), sp + q[1] * (rise + .11)], C = e(a), D = e(b); g.quad([...A, F + .03], [...B, F + .03], [...D, F + .03], [...C, F + .03], o.stone) }); K.shade(g, .8, () => g.quad([...A, F - .32], [...B, F - .32], [...B, F], [...A, F], o.stone)) } }
    for (const m of [-.5, .5]) g.quad([m * bay - .18, sp, F], [m * bay + .18, sp, F], [m * bay + .18, y1, F], [m * bay - .18, y1, F], o.stone);
    // inside the arcade: the door, and work in hand
    panel(g, 0, 0, y0, F - .75, .84, 1.3, K.C.pale); panel(g, 0, 0, y0, F - .72, .64, 1.18, o.accent); cut(g, o, bay, y0, F - .45, .5, .5, .4, .2, pale);
    // the hall above
    cut(g, o, 0, y1, 0, w, y2 - y1, d, 0, 1); cut(g, o, 0, y1 - .02, 0, w + .16, .13, d + .16, 0, pale); cut(g, o, 0, y2 - .1, 0, w + .14, .13, d + .14, 0, pale);
    K.roof(g, { y: y2, w, d: d - .3, h, ...roof, over: .26, gable: 0 });
    // crow-stepped gables, each step capped
    for (const m of [1, -1]) for (let i = 0; i < 5; i++) { const ww = w + .3 - i * .78, y = y2 + i * .48; cut(g, o, 0, y, m * (F - .13), ww, .48, .3, 0, 1); if (m > 0) cut(g, o, 0, y + .46, m * (F - .13), ww + .1, .09, .4, 0, pale) }
    // front: two tall windows and the guild's arms, compasses over a square
    for (const m of [-1, 1]) lancet(g, o, 0, m * 1.12, y1 + .3, F, .5, 1.02);
    const S = (q, z, c) => [1, 2, 3].forEach(i => g.tri(...[q[0], q[i], q[i + 1]].map(p => [p[0], p[1], z]), c)), sh = k => [[0, 2.12 - k], [.42 + k, 2.55], [.42 + k, 3.2 + k], [-.42 - k, 3.2 + k], [-.42 - k, 2.55]]; S(sh(.07), F + .03, K.C.gold); S(sh(0), F + .06, '#2d4a6e');
    const T = (...q) => K.strip(g, 0, F + .09, ...q, .08, K.C.gold); T(0, 3.12, -.26, 2.5); T(0, 3.12, .26, 2.5); K.strip(g, 0, F + .11, -.2, 2.62, 0, 2.4, .08, K.C.pale); K.strip(g, 0, F + .11, 0, 2.4, .2, 2.62, .08, K.C.pale);
    // the founder in a niche, and a finial
    K.shade(g, pale, () => panel(g, 0, 0, y2 + .2, F + .09, .96, 1.5, o.stone)); K.shade(g, .5, () => panel(g, 0, 0, y2 + .28, F + .115, .72, 1.28, o.stone)); cut(g, o, 0, y2 + .12, F + .12, .84, .14, .46, 0, pale); K.at(g, 0, 0, F + .2, 0, () => statue(g, o, y2 + .26, .86));
    { cut(g, o, 0, y2 + 2.45, F - .13, .24, .2, .24, 0, pale); K.shade(g, pale, () => g.cyl(0, y2 + 2.65, F - .13, .15, 0, .45, 4, o.stone)) }
    // sides and back
    for (const f of [1, 3]) for (const s of [-1, .2]) lancet(g, o, f, f === 1 ? s : -s, y1 + .3, w / 2, .4, .95); lancet(g, o, 2, 0, y1 + .35, F, .6, 1.3);
    for (const m of [-1, 1]) for (const z of [-F + .2, F - .2]) { cut(g, o, m * (w / 2 + .12), o.base, z, .3, 1.5 - o.base, .36, 0, 1.08); K.shade(g, pale, () => K.block(g, [m * (w / 2 + .09), 1.66, z], [m * .16, -.17, 0], [m * .05, .05, 0], [0, 0, .21], o.stone, 'V')) }
  });
  // the yard's own small crane
  const x = 2.02, z = -.5; on(g, o, x, z, 0, () => { g.box(0, -.4, 0, .2, 3.5, .2, o.wood); for (const m of [-1, 1]) K.beam(g, [0, .1, m * .6], [0, 1, 0], .1, o.wood); K.beam(g, [0, 3, -.5], [0, 3.35, 1.55], .16, o.wood, 1); K.beam(g, [0, 1.95, 0], [0, 3.12, .85], .11, o.wood); K.wheel(g, .16, 1.3, 0, .36, 0); hung(g, o, 0, 3.3, 1.45, 1.45, .56) });
  on(g, o, 1.98, 1.55, PI / 2, () => stack(g, o, 2));
} });

ART.add('mason-extra', { age: 1, w: 2, d: 2, budget: 180, draw(g, o) {
  on(g, o, -.15, -.62, .06, () => stack(g, o, 3, .85));
  on(g, o, .42, .35, .3, () => { g.box(0, -.25, 0, .8, .35, .7, K.C.plank); statue(g, o, .1, 1.2, 1) });
  on(g, o, -.5, .45, -.3, () => { cut(g, o, 0, -.25, 0, .5, .55, .42, 0, 1.05); mallet(g, -.05, .3, -.05, .6) });
} });
}
