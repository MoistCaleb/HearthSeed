// Rail hub, the choice in the Industrial age: grand station, roundhouse, signal box, goods shed, water tower and railway hotel.
{
const K = ART.K, C = K.C, PI = Math.PI, SNOW = '#eef3f6', WHITE = '#f7f0df', RED = '#b8392c', PAINT = ['#2f6b4a', '#a83a2c', '#2c5a8a', '#c98a2e', '#5b3a6e'];
// A level yard: gravel on a stone edge, high enough to clear sloping ground. f draws on top of it, with its own o
const yard = (g, o, w, d, f, top = C.gravel) => { const y = Math.max(...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => o.H(a * w / 2, b * d / 2))) + .08; g.box(0, o.base, 0, w, y - o.base, d, o.stone); g.box(0, y, 0, w - .24, .03, d - .24, o.snow ? '#dfe5e8' : top); K.at(g, 0, y + .03, 0, 0, () => f({ ...o, base: -.1, H: () => 0 })) };
const disc = (g, f, s, y, off, r, h, n = 8, a0 = 0) => K.face(g, Array.from({ length: n }, (_, i) => K.on(f, s + Math.cos(i / n * 2 * PI + a0) * r, y + Math.sin(i / n * 2 * PI + a0) * r, off)), h, [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]][f]);
const clock = (g, f, s, y, off, r, rim = C.gold) => { disc(g, f, s, y, off + .03, r * 1.2, rim, 10); disc(g, f, s, y, off + .06, r, WHITE, 10); K.strip(g, f, off + .09, s, y - r * .1, s, y + r * .78, r * .13, C.ink); K.strip(g, f, off + .09, s, y, s + r * .5, y + r * .22, r * .15, C.ink) };
const flag = (g, x, y, z, h, c) => { K.beam(g, [x, y, z], [x, y + h, z], .06, C.timber); for (const m of [1, -1]) { K.face(g, [[x, y + h, z], [x, y + h - .5, z], [x + .5, y + h - .42, z + .12], [x + .5, y + h + .04, z + .12]], c, [0, 0, m]); K.face(g, [[x + .5, y + h - .42, z + .12], [x + .5, y + h + .04, z + .12], [x + .95, y + h - .14, z]], c, [0, 0, m]) } };
// Little engine facing +z, y at the top of the rails, 2.7 long. nose: only the front half, for engines peeking out of a building
const engine = (g, x, y, z, a, c, { nose, smoke = 1 } = {}) => K.at(g, x, y, z, a, () => {
  const z0 = nose ? .1 : -1.3; g.box(0, .3, (z0 + 1.3) / 2, .84, .14, 1.3 - z0, C.soot);
  for (const [zz, r] of nose ? [[.82, .25]] : [[.82, .25], [.12, .34], [-.72, .34]]) for (const f of [1, 3]) { const s = f === 1 ? -zz : zz; disc(g, f, s, r, .45, r, C.steelDark); disc(g, f, s, r, .48, r * .66, RED, 6) }
  if (!nose) for (const f of [1, 3]) K.strip(g, f, .52, f === 1 ? .8 : -.8, .3, f === 1 ? -.2 : .2, .3, .08, C.steel);
  K.log(g, 0, .86, .3, 1.5, .37, 1, c, c, 9); K.log(g, 0, .86, 1.12, .32, .4, 1, C.soot, C.iron, 9); for (const b of [.28, .72]) K.log(g, 0, .86, b, .07, .395, 1, C.brass, C.brass, 9);
  disc(g, 0, 0, .86, 1.3, .25, C.steelDark); disc(g, 0, 0, .86, 1.32, .08, C.brass, 6);
  g.cyl(0, 1.18, 1.1, .12, .11, .42, 7, C.soot, 0); g.cyl(0, 1.58, 1.1, .13, .2, .16, 7, C.soot); g.cyl(0, 1.15, .5, .15, .08, .3, 7, C.brass); if (smoke) K.smoke(g, 0, 2, 1.1);
  g.box(0, .3, 1.36, 1.04, .2, .1, RED); for (const m of [-1, 1]) K.beam(g, [m * .36, .4, 1.38], [m * .36, .4, 1.54], .15, C.steelDark, 1); g.box(0, 1.24, 1.32, .14, .18, .1, C.brass);
  if (!nose) { g.box(0, .44, -.86, .96, .74, .9, c); for (const m of [-1, 1]) for (const q of [-.44, .4]) g.box(m * .43, 1.18, -.86 + q, .08, .42, .08, c); g.box(0, 1.18, -.42, .9, .4, .05, c); K.block(g, [0, 1.65, -.86], [.56, 0, 0], [0, .05, 0], [0, 0, .58], K.snow ? SNOW : C.soot); for (const f of [1, 3]) K.strip(g, f, .5, -.4 + (f === 1 ? .86 : -.86), .82, .4 + (f === 1 ? .86 : -.86), .82, .07, C.brass); g.box(0, 1.18, -1.2, .8, .16, .2, C.coal) }
});
const lampPost = (g, x, y, z, h, c) => { K.beam(g, [x, y, z], [x, y + h, z], .09, c); K.at(g, x, 0, z, 0, () => { for (const f of [0, 1, 2, 3]) g.win(f, 0, y + h, .1, .16, .24, c) }); g.cyl(x, y + h + .3, z, .22, 0, .2, 4, c) };
const trunk = (g, x, y, z, w, h, d, c, a = 0) => { g.box(x, y, z, w, h, d, c, a); g.box(x, y + h * .6, z, w + .03, .06, d + .03, C.brass, a) };

ART.add('grand-station', { age: 4, w: 11, d: 12, budget: 2600, draw(g, o0) { yard(g, o0, 10.9, 11.9, o => {
  const p = K.late(o), X = .75, W = 7.2, Y = 3.2, VH = 3.5, zF = 3.9, zB = -5.2, i1 = p.iron, c1 = PAINT[Math.floor(o.r() * 5)], c2 = PAINT[Math.floor(o.r() * 4)], c3 = c1 === c2 ? '#3c4f6b' : c2;
  // ---- the shed: glass vault on brick walls, open at the back
  K.at(g, X, 0, 0, 0, () => {
    const L = zF - .3 - zB, zm = (zF - .3 + zB) / 2;
    K.vault(g, { z: zm, y: Y, w: W, d: L, h: VH, n: 6, seg: 8, ribs: i1, lit: 0, ends: 0 });
    // glazed ridge that lets the smoke out
    g.box(0, Y + VH - .05, zm - .2, 1.2, .5, L - .9, i1); for (const f of [1, 3]) for (let i = 0; i < 5; i++) g.win(f, (f === 1 ? 1 : -1) * (-zm + .2) + (i - 2) * 1.5, Y + VH + .12, .6, 1.15, .24, i1); for (const m of [-1, 1]) K.block(g, [m * .4, Y + VH + .62, zm - .2], [.46, m * -.2, 0], [.03 * m, .05, 0], [0, 0, L / 2 - .3], o.snow ? SNOW : p.slate);
    for (const m of [-1, 1]) { g.box(m * (W / 2 - .1), 0, zm, .4, Y, L, p.brick); g.box(m * (W / 2 - .06), Y - .12, zm, .62, .2, L + .1, p.brickTrim); g.box(m * (W / 2 - .06), 0, zB, .7, Y + .5, .6, p.brickDark); g.box(m * (W / 2 - .06), Y + .5, zB, .86, .18, .76, p.brickTrim); g.cyl(m * (W / 2 - .06), Y + .68, zB, .24, .02, .5, 4, i1) }
    for (let i = 0; i < 5; i++) { const z = 2.7 - i * 1.72; K.arch(g, 1, -z, .8, W / 2 + .1, .95, 1.75, { ring: p.brickTrim, bar: i1 }); if (i) g.box(W / 2 + .16, 0, z + .86, .22, Y - .3, .3, p.brickDark) }
    // back screen: a fan of glass over the tracks
    const F = (t, r, z) => [-Math.cos(t) * W / 2 * r, Y + Math.sin(t) * VH * r, z], n = 8; for (let i = 0; i < n; i++) { const a = i / n * PI, b = (i + 1) / n * PI; K.face(g, [F(a, .46, zB), F(b, .46, zB), F(b, 1, zB), F(a, 1, zB)], i % 2 ? C.glasshouse : null, [0, 0, -1]); if (i) K.beam(g, F(a, .44, zB - .04), F(a, 1, zB - .04), .1, i1); K.beam(g, F(a, .46, zB - .06), F(b, .46, zB - .06), .13, i1) }
    disc(g, 2, 0, Y + .72, -zB + .09, .6, i1, 10); clock(g, 2, 0, Y + .72, -zB + .1, .46); K.girder(g, [-W / 2 + .2, Y + .08, zB - .06], [W / 2 - .2, Y + .08, zB - .06], .42, i1, 10, .13);
    // tracks, platforms, trains
    for (const m of [-1, 1]) { K.track(g, m * 1.72, zB - .62, m * 1.72, -.5); g.box(m * 3, 0, -1.2, .75, .42, 8, '#cdbfa8') } g.box(0, 0, -1.2, 1.7, .42, 8, '#cdbfa8'); g.box(0, .42, -1.2, 1.74, .03, 8.04, p.brickTrim); lampPost(g, 0, .42, zB + .5, 1.3, i1); trunk(g, .35, .45, zB + .55, .4, .28, .3, '#8a4f32', .3);
    engine(g, -1.72, .15, zB + .75, PI, c1); engine(g, 1.72, .15, zB + 1.5, PI, c3, { smoke: 0 }); for (const [m, z, c] of [[-1, zB + 3.6, '#7c2f2a'], [1, zB + 4.35, '#e4cf9c']]) { g.box(m * 1.72, .5, z, 1.1, 1.3, 2.4, c); g.box(m * 1.72, 1.8, z, 1.2, .1, 2.5, C.slate) }
    // ---- the great arched front
    const A = (t, rx, ry, z) => [-Math.cos(t) * rx, Y + Math.sin(t) * ry, z], R = W / 2 + .3, Q = VH + .62, seg = 10, T = i => i / seg * PI, wall = z => [[-R, -.1, z], ...Array.from({ length: seg + 1 }, (_, i) => A(T(i), R, Q, z)), [R, -.1, z]];
    K.face(g, wall(zF), p.brick, [0, 0, 1]); K.face(g, wall(zF - .7), p.brick, [0, 0, -1]); for (const m of [-1, 1]) K.face(g, [[m * R, -.1, zF], [m * R, Y, zF], [m * R, Y, zF - .7], [m * R, -.1, zF - .7]], p.brick, [m, 0, 0]);
    for (let i = 0; i < seg; i++) { const a = A(T(i), R + .06, Q + .06, 0), b = A(T(i + 1), R + .06, Q + .06, 0), mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, zF - .33], c = [(b[0] - a[0]) / 2 * 1.03, (b[1] - a[1]) / 2 * 1.03, 0], l = Math.hypot(c[0], c[1]); K.block(g, mid, c, [-c[1] / l * .1, c[0] / l * .1, 0], [0, 0, .45], o.snow && i > 1 && i < 8 ? SNOW : p.brickTrim, 'uU') }
    const rx = 2.75, ry = 2.75, zw = zF + .05; K.face(g, [...Array.from({ length: seg + 1 }, (_, i) => A(T(i), rx, ry, zw)), [rx, Y - .02, zw]], null, [0, 0, 1]);
    for (let i = 0; i < 11; i++) { const a = i / 11 * PI, b = (i + 1) / 11 * PI; K.face(g, [A(a, rx - .02, ry - .02, zF + .1), A(b, rx - .02, ry - .02, zF + .1), A(b, rx + .5, ry + .5, zF + .1), A(a, rx + .5, ry + .5, zF + .1)], i % 2 ? p.brickDark : p.brickTrim, [0, 0, 1]) }
    for (let i = 1; i < 8; i++) K.strip(g, 0, zF + .09, 0, Y, -Math.cos(i / 8 * PI) * rx, Y + Math.sin(i / 8 * PI) * ry, i % 2 ? .07 : .12, i % 2 ? WHITE : i1); for (const k of [.36, .7]) for (let i = 0; i < 8; i++) { const a = A(i / 8 * PI, rx * k, ry * k), b = A((i + 1) / 8 * PI, rx * k, ry * k); K.strip(g, 0, zF + .11, a[0], a[1], b[0], b[1], .1, i1) }
    g.box(0, Y - .22, zF + .02, W + .7, .24, .3, p.brickTrim); K.arch(g, 0, 0, Y - .02, zF + .1, 1.3, .98, { color: C.gold, seg: 7 }); clock(g, 0, 0, Y + .4, zF + .14, .32, i1);
    // gold wheel with wings, the railway's badge
    const wy = Y + Q + .62; g.box(0, Y + Q - .05, zF - .33, 1.1, .26, .7, p.brickTrim); K.spokes(g, 0, wy, zF - .33, .42, C.gold, { n: 8, spokes: 3, t: .12 }); for (const m of [-1, 1]) for (let i = 0; i < 3; i++) K.block(g, [m * (.82 + (2 - i) * -.06), wy - .12 + i * .17, zF - .33], [.3 + i * .09, m * (.1 + i * .05) * m * (m > 0 ? 1 : -1), 0], [0, .06, 0], [0, 0, .05], C.gold);
    // doors and the iron and glass canopy
    for (const m of [-1, 0, 1]) { K.arch(g, 0, m * 2, 0, zF, 1.25, 1.95, { ring: p.brickTrim, bar: i1 }); g.win(0, m * 2, 0, zF + .06, .84, 1.1, c1, 0) }
    const cw = 7, nb = 6, cz = zF + 1.65, bw = cw / nb; for (let i = 0; i < nb; i++) { const x = -cw / 2 + (i + .5) * bw, e = bw / 2, y = 2.3; for (const m of [-1, 1]) K.face(g, [[x + m * e, y, cz], [x, y + .42, cz], [x, y + .42, zF], [x + m * e, y, zF]], o.snow && m < 0 ? SNOW : C.glasshouse, [m, 1, 0]); K.face(g, [[x - e, y, cz], [x + e, y, cz], [x, y + .42, cz]], i % 2 ? WHITE : p.brickTrim, [0, 0, 1]); for (const m of [-1, 1]) K.beam(g, [x + m * e, y, cz + .02], [x, y + .44, cz + .02], .08, i1); if (i < 5 && i % 2 === 0 || i === 5) K.beam(g, [x, y + .44, cz], [x, y + .44, zF], .07, i1) }
    K.block(g, [0, 2.2, cz], [cw / 2 + .05, 0, 0], [0, .11, 0], [0, 0, .06], i1); for (const m of [-1, 1]) K.block(g, [m * cw / 2, 2.2, zF + .82], [.06, 0, 0], [0, .11, 0], [0, 0, .82], i1); for (const m of [-3.4, -1.1, 1.1, 3.4]) { g.cyl(m, 0, cz - .05, .13, .07, .4, 6, i1, 0); g.cyl(m, .4, cz - .05, .07, .07, 1.7, 6, i1, 0); for (const q of [-1, 1]) K.beam(g, [m, 1.75, cz - .05], [m + q * .35, 2.15, cz - .05], .06, C.gold) }
  });
  // ---- clock tower
  K.at(g, -4.15, 0, 3.75, 0, () => { const w = 2.1, D = p.brickDark, t = p.brickTrim; g.box(0, -.1, 0, w + .3, .7, w + .3, t); g.box(0, .5, 0, w, 8, w, p.brick);
    for (const f of [0, 1, 2, 3]) { for (const m of [-1, 1]) K.strip(g, f, w / 2 + .03, m * (w / 2 - .16), .6, m * (w / 2 - .16), 8.5, .32, D); for (const y of [3.25, 3.65, 5.7, 6.1]) K.strip(g, f, w / 2 + .05, -w / 2, y, w / 2, y, .14, t); clock(g, f, 0, 7.45, w / 2 + .04, .62); K.arch(g, f, 0, 4.1, w / 2, .5, 1.3, { ring: t }); K.arch(g, f, 0, 9, w / 2 - .1, .95, 1.05, { color: C.soot, ring: t }) }
    K.arch(g, 0, 0, .55, w / 2, .8, 1.8, { color: c1, ring: t }); K.ledge(g, w, 6.45, w, t, .1, .14); K.ledge(g, w, 8.45, w, t, .22, .26); g.box(0, 8.7, 0, w - .2, 1.5, w - .2, p.brick); K.ledge(g, w - .2, 10.15, w - .2, t, .22, .2); for (const a of [-1, 1]) for (const b of [-1, 1]) { g.box(a * .95, 8.7, b * .95, .34, 1.1, .34, t); g.cyl(a * .95, 9.8, b * .95, .24, .02, .55, 4, C.copper) }
    K.hip(g, { y: 10.35, w: w - .2, d: w - .2, h: 2.5, style: 'slate', color: C.copper, over: .22, knob: 0 }); g.cyl(0, 12.75, 0, .1, .1, .35, 5, C.gold, 0); flag(g, 0, 12.9, 0, 1.1, c1); for (const f of [0, 1, 2, 3]) g.ball(0, 9.65, 0, .01, C.gold) });
  // ---- ticket office down the left side, and a pavilion on the right front corner
  K.at(g, -4.05, 0, -1.05, 0, () => { const w = 2.3, d = 7.2; K.brick(g, w, -.1, d, 3.5, p, { bands: [.02, .52, 1], faces: [2, 3] }); K.hip(g, { y: 3.4, w, d, h: 1.1, style: 'slate', color: p.slate, over: .25, courses: 3, knob: 0 }); K.wins(g, 3, w / 2, .55, 6.8, 5, .6, 1.05, p.brickTrim, { arch: 1 }); K.wins(g, 3, w / 2, 2.15, 6.8, 5, .55, .85, p.brickTrim); K.wins(g, 2, d / 2, 2.15, w, 2, .5, .85, p.brickTrim); K.at(g, 0, 0, 0, PI, () => g.door(0, 0, d / 2 + .02, c1)); for (const z of [-2, 1.6]) K.chimney(g, -.1, z, 3.8, 5.3, p.brick, .5) });
  K.at(g, 4.75, 0, 3.4, 0, () => { const w = 1.25; K.brick(g, w, -.1, 1.7, 5, p, { bands: [.02, .6, 1] }); K.arch(g, 0, 0, 3.2, .85, .55, 1.2, { ring: p.brickTrim }); K.arch(g, 1, 0, 3.2, w / 2, .55, 1.2, { ring: p.brickTrim }); K.arch(g, 1, 0, .6, w / 2, .7, 1.5, { ring: p.brickTrim }); K.hip(g, { y: 4.9, w, d: 1.7, h: 1.4, style: 'slate', color: C.copper, over: .16, courses: 3, knob: 0 }); g.cyl(0, 6.2, 0, .07, .02, .6, 5, C.gold) });
  // luggage waiting under the canopy
  K.at(g, 4.6, 0, 5.1, -.4, () => { g.box(0, .24, 0, 1, .08, .6, C.plank); for (const m of [-.32, .32]) K.wheel(g, m, .17, .26, .17, 1, C.iron); trunk(g, -.2, .32, 0, .5, .34, .42, '#8a4f32'); trunk(g, .28, .32, .05, .34, .24, .36, c3); trunk(g, -.12, .66, 0, .36, .2, .3, '#c9a45c', .3) });
}) } });

ART.add('roundhouse', { age: 4, w: 9, d: 9, budget: 1700, draw(g, o0) { yard(g, o0, 8.95, 8.95, o => {
  const p = K.late(o), cz = 1.85, N = 5, ST = 33 * PI / 180, Ri = 2.95, A = k => (k - N / 2) * ST, Ro = a => Math.min(6.35, 4.35 / Math.abs(Math.sin(a) || .01)), P = (a, r, y) => [Math.sin(a) * r, y, cz - Math.cos(a) * r], Rm = a => lerp(Ri, Ro(a), .42), hi = 2.75, hr = 4.1, ho = 2.15, off = Math.floor(o.r() * 5), empty = 1 + Math.floor(o.r() * 3), slate = o.snow ? SNOW : p.slate;
  for (let k = 0; k < N; k++) { const a = A(k), b = A(k + 1), m = (a + b) / 2, out = [Math.sin(m), 0, -Math.cos(m)], inn = [-out[0], 0, -out[2]], up = s => [out[0] * s, 2, out[2] * s], ha = Math.cos(ST / 2) * Ri;
    K.face(g, [P(a, Ri, -.1), P(b, Ri, -.1), P(b, Ri, hi), P(a, Ri, hi)], p.brick, inn); K.face(g, [P(a, Ro(a), -.1), P(b, Ro(b), -.1), P(b, Ro(b), ho), P(a, Ro(a), ho)], p.brick, out);
    // roof: inner slope, outer slope in two courses, both with thick eaves
    const i0 = [P(a, Ri - .28, hi - .12), P(b, Ri - .28, hi - .12)], R1 = [P(a, Rm(a), hr), P(b, Rm(b), hr)], e = .3, mid = q => lerp(Rm(q), Ro(q) + e, .52), M = [P(a, mid(a), 3.05), P(b, mid(b), 3.05)], M2 = [P(a, mid(a) - .05, 3.16), P(b, mid(b) - .05, 3.16)], E = [P(a, Ro(a) + e, ho - .05), P(b, Ro(b) + e, ho - .05)], dn = q => [q[0], q[1] - .16, q[2]];
    K.face(g, [i0[0], i0[1], R1[1], R1[0]], p.slate, up(-1)); K.face(g, [i0[0], i0[1], dn(i0[1]), dn(i0[0])], p.iron, inn); K.face(g, [R1[0], R1[1], M2[1], M2[0]], slate, up(1)); K.face(g, [M2[0], M2[1], dn(M2[1]), dn(M2[0])], p.slate, out); K.shade(g, .92, () => K.face(g, [M[0], M[1], E[1], E[0]], p.slate, up(1))); K.face(g, [E[0], E[1], dn(E[1]), dn(E[0])], p.brickDark, out);
    K.beam(g, R1[0], R1[1], .2, p.iron);
    K.at(g, 0, 0, cz, -m, () => { // this stall, seen from the turntable
      const z = -ha, rr = (Rm(a) + Rm(b)) / 2 * Math.cos(ST / 2), op = k !== empty || 1; K.arch(g, 0, 0, -.02, z, 1.2, 2.25, { color: C.soot, ring: p.brickTrim, seg: 7, t: .16 }); disc(g, 0, 0, 2.48, z + .06, .13, C.gold, 6);
      if (k === empty) for (const s of [-1, 1]) K.block(g, [s * .82, .82, z + .3], [.2, 0, .28], [0, .82, 0], [.03, 0, -.03 * s], p.iron); else engine(g, 0, .13, z - (k % 2 ? .72 : .5), 0, PAINT[(k + off) % 5], { nose: 1, smoke: k % 2 });
      for (const s of [-.45, .45]) K.beam(g, [s, .1, z + .05], [s, .1, -1.98], .09, C.rail); g.box(0, -.04, z + .35, 1.2, .1, .24, C.sleeper); g.box(0, -.04, z + .7, 1.1, .1, .24, C.sleeper);
      // glowing skylight in the inner slope, smoke vent on the ridge
      const q = (x, t, u) => [x, lerp(hi - .12, hr, t) + u, lerp(-ha + .27, -rr, t) + u * .6]; for (const [w, t, u, c] of [[.66, .14, .03, p.iron], [.56, .2, .06, null]]) K.face(g, [q(-w, t, u), q(w, t, u), q(w, 1 - t, u), q(-w, 1 - t, u)], c, [0, 1, 1]); K.strip(g, 0, 0, 0, 0, 0, .01, .01, p.iron);
      g.box(0, hr - .3, -rr, .56, .75, .56, p.brickTrim); for (const f of [1, 3]) K.at(g, 0, 0, -rr, 0, () => K.strip(g, f, .3, -.2, hr + .22, .2, hr + .22, .2, C.soot)); K.at(g, 0, 0, -rr, 0, () => K.strip(g, 0, .3, -.2, hr + .22, .2, hr + .22, .2, C.soot)); g.cyl(0, hr + .45, -rr, .55, .06, .32, 4, slate); if (k % 2 === 0) K.smoke(g, 0, hr + 1, -rr)
    });
    // back: window, bands and corner piers
    { const s = P(a, Ro(a), 0), t = P(b, Ro(b), 0), dx = t[0] - s[0], dz = t[2] - s[2], L = Math.hypot(dx, dz), an = Math.atan2(-dx, -dz) - PI / 2; K.at(g, (s[0] + t[0]) / 2, 0, (s[2] + t[2]) / 2, Math.atan2(-dz, dx) + PI, () => { const n = L > 2.9 ? 2 : 1; for (let i = 0; i < n; i++) K.arch(g, 0, (i - (n - 1) / 2) * L / 2.2, .5, 0, .8, 1.3, { ring: p.brickTrim, bar: p.iron }); K.strip(g, 0, .03, -L / 2, .12, L / 2, .12, .3, p.brickDark) }) }
    if (k) { const q = P(a, Ro(a), 0); g.box(q[0], -.1, q[2], .34, ho, .34, p.brickDark, -a) }
  }
  for (const k of [0, N]) { const a = A(k), s = k ? 1 : -1, d = [Math.cos(a) * s, 0, Math.sin(a) * s]; K.face(g, [P(a, Ri, -.1), P(a, Ro(a), -.1), P(a, Ro(a), ho), P(a, Rm(a), hr - .05), P(a, Ri, hi)], p.brick, d); for (const [q0, q1] of [[P(a, Ri - .28, hi - .14), P(a, Rm(a), hr)], [P(a, Rm(a), hr), P(a, Ro(a) + .3, ho - .06)]]) K.beam(g, q0, q1, .2, p.brickTrim, 1); K.at(g, 0, 0, cz, 0, () => {}); const w = P(a, (Ri + Ro(a)) / 2, 0); K.at(g, w[0], 0, w[2], Math.atan2(d[0], d[2]), () => K.arch(g, 0, 0, .7, 0, .6, 1.5, { ring: p.brickTrim, bar: p.iron })) }
  // ---- turntable in its pit
  K.at(g, 0, 0, cz, 0, () => { const r0 = 1.72, r1 = 2, n = 14, o1 = g.ring(0, 0, r1, n), i1 = g.ring(0, 0, r0, n), h = .2; for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = o1[i], b = o1[j], c = i1[j], d = i1[i]; g.quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], h * .6, b[1]], [a[0], h * .6, a[1]], C.stoneDark); g.quad([a[0], h * .6, a[1]], [b[0], h * .6, b[1]], [c[0], h, c[1]], [d[0], h, d[1]], i % 2 ? o.stone : p.brickTrim); g.quad([c[0], .02, c[1]], [d[0], .02, d[1]], [d[0], h, d[1]], [c[0], h, c[1]], C.stoneDark) } K.face(g, i1.map(q => [q[0], .025, q[1]]), '#4d4744', [0, 1, 0]) });
  K.at(g, 0, 0, cz, -(A(empty) + A(empty + 1)) / 2 , () => { g.box(0, .03, 0, 1.3, .14, 3.36, C.plank); for (const m of [-1, 1]) { K.beam(g, [m * .45, .21, -1.7], [m * .45, .21, 1.7], .09, C.rail, 1); K.block(g, [m * .74, .22, 0], [.05, 0, 0], [0, .15, 0], [0, 0, 1.68], o.S.roofs2[0] === p.iron ? RED : '#d9a33a'); K.beam(g, [m * .74, .3, -m * 1.5], [m * 1.35, .62, -m * 1.62], .08, C.log, 1) } engine(g, 0, .25, .05, 0, PAINT[(empty + off) % 5]) });
  // ---- forge stack, coal and a driver's water crane
  const s = o.r() < .5 ? -1 : 1; g.box(s * 3.55, -.1, -3.45, 1.5, 1.9, 1.5, p.brickDark); g.box(s * 3.55, 1.8, -3.45, 1.7, .14, 1.7, p.brickTrim); g.win(2, -s * 3.55, .55, 4.2, .5, .7, p.brickTrim); K.stack(g, s * 3.55, -3.45, 1.9, 9, .55, p); K.heap(g, -s * 3.55, -3.5, .8, 1, C.coal);
  g.cyl(-3.6, 0, 3.6, .2, .11, 1.9, 6, p.iron); K.beam(g, [-3.6, 1.85, 3.6], [-2.7, 1.95, 3.3], .14, p.iron, 1); K.beam(g, [-2.72, 1.95, 3.31], [-2.72, 1.2, 3.31], .13, '#6b4a30', 1); K.barrel(g, 3.55, 3.75, .65); g.cyl(3.0, 0, 3.95, .3, .3, .16, 7, C.steelDark); lampPost(g, 3.95, 0, 3.2, 1.7, p.iron);
}) } });

ART.add('signal-box', { age: 4, w: 3, d: 3, budget: 600, draw(g, o0) { yard(g, o0, 2.95, 2.95, o => {
  const p = K.late(o), wd = o.r() < .5 ? '#f1e4c2' : '#e8dcc6', W = 1.95, D = 1.35, x = -.28, z = -.45, y1 = 1.75, h = 1.2, tr = p.iron;
  K.track(g, -1.47, .86, 1.47, .86);
  K.at(g, x, 0, z, 0, () => {
    K.brick(g, W, -.1, D, y1 + .1, p, { bands: [.03, 1] }); K.wins(g, 0, D / 2, .5, W, 2, .42, .8, p.brickTrim, { arch: 1 }); K.arch(g, 2, 0, .4, D / 2, .5, .95, { ring: p.brickTrim }); K.arch(g, 3, 0, .5, W / 2, .42, .8, { ring: p.brickTrim });
    // cabin that leans out over the line, windows all round
    const w = W + .34, d = D + .3; g.box(0, y1, .06, w + .12, .12, d + .12, tr); K.at(g, 0, 0, .06, 0, () => { g.box(0, y1 + .1, 0, w, h, d, wd); for (const [f, n, L] of [[0, 4, w], [1, 2, d], [2, 3, w], [3, 2, d]]) { const q = (f % 2 ? w : d) / 2; if (f !== 1) K.wins(g, f, q, y1 + .5, L - .1, n, L / n - .22, .62, WHITE); else g.win(1, -.3, y1 + .5, q, .4, .62, WHITE); K.strip(g, f, q + .02, -L / 2, y1 + .27, L / 2, y1 + .27, .2, tr); for (const m of [-1, 1]) K.strip(g, f, q + .03, m * (L / 2 - .05), y1 + .1, m * (L / 2 - .05), y1 + h, .1, tr) } });
    K.roof(g, { y: y1 + h + .08, z: .06, w, d, h: .85, ridge: 'x', style: 'slate', color: p.slate, wall: wd, over: .24, gable: .2, courses: 3 });
    for (const m of [-1, 1]) { const X = m * (w / 2 + .21); for (const q of [-1, 1]) K.beam(g, [X, y1 + h - .05, .06 + q * (d / 2 + .2)], [X, y1 + h + 1.02, .06], .11, tr); g.cyl(X, y1 + h + .85, .06, .06, .02, .5, 4, C.gold) }
    K.block(g, [0, y1 + .02, D / 2 + .3], [.85, 0, 0], [0, .16, 0], [0, 0, .04], C.ink); K.strip(g, 0, D / 2 + .36, -.65, y1 + .02, .65, y1 + .02, .1, WHITE); K.chimney(g, -.6, -.25, y1 + h + .3, y1 + h + 1.3, p.brick, .28);
    // stair up the side to the door
    K.at(g, w / 2, 0, 0, 0, () => { K.at(g, 0, y1 + .12, -.1, PI / 2, () => g.win(0, -.3, 0, .02, .42, .95, RED, 0)); g.box(.24, y1, .4, .5, .1, .5, C.plank); for (let i = 0; i < 6; i++) g.box(.24, y1 - .29 - i * .28, .06 - i * .19, .46, .07, .24, C.plank); for (const X of [.03, .47]) K.beam(g, [X, y1 - .03, .2], [X, 0, -1], .09, tr); K.beam(g, [.48, y1 + .6, .62], [.48, y1 + .6, .16], .06, WHITE); K.beam(g, [.48, y1 + .6, .16], [.48, .65, -.98], .06, WHITE); for (const [q, y, l] of [[.62, 0, y1 + .62], [-.98, 0, .67]]) K.beam(g, [.48, y, q], [.48, l, q], .07, WHITE) })
  });
  // semaphore signals
  const a = o.r() < .5; K.beam(g, [1.24, 0, .1], [1.24, 5.4, .1], .15, WHITE); g.cyl(1.24, 5.4, .1, .12, .02, .4, 5, RED); g.box(1.24, -.05, .1, .34, .5, .34, C.soot);
  for (const [y, c, up] of [[4.95, RED, a], [3.95, '#e0a92e', !a]]) { const q = up ? .32 : 0, L = 1.05; K.block(g, [1.24 - L / 2 - .02, y + q * .55, .24], [L / 2, -q * .55, 0], [.03, .13, 0], [0, 0, .035], c); K.strip(g, 0, .295, 1.24 - L + .15, y + q * .98 - .12, 1.24 - L + .22, y + q * .98 + .13, .13, WHITE); disc(g, 0, 1.4, y, .22, .13, RED, 6); disc(g, 2, -1.4, y, -.0, .13, RED, 6) }
  g.box(-1.15, 0, .2, .5, .18, .24, C.timber); for (let i = 0; i < 3; i++) g.cyl(-1.32 + i * .17, .18, .2, .12, 0, .22, 4, i % 2 ? '#e8b53c' : o.accent);
}) } });

ART.add('goods-shed', { age: 4, w: 8, d: 6, budget: 1300, draw(g, o0) { yard(g, o0, 7.95, 5.95, o => {
  const p = K.late(o), W = 6.2, D = 3.3, H = 2.8, x = .45, z = -1.1, s = p.brickTrim, c = PAINT[Math.floor(o.r() * 5)], iron = p.iron;
  K.at(g, x, 0, z, 0, () => {
    K.brick(g, W, -.1, D, H + .1, p, { bays: 5, bands: [.02, 1], faces: [0, 2] }); K.roof(g, { y: H, w: W, d: D, h: 1.55, ridge: 'x', style: 'slate', color: p.slate, wall: p.brick, over: .3, gable: .18 });
    // glazed ridge
    g.box(0, H + 1.35, 0, W - 1.6, .5, .8, iron); for (const f of [0, 2]) K.wins(g, f, .4, H + 1.58, W - 1.7, 5, .72, .22, iron); for (const m of [-1, 1]) K.block(g, [0, H + 1.94, m * .27], [W / 2 - .65, 0, 0], [0, .04, .02 * m], [0, -.12, m * .33], o.snow ? SNOW : p.slate);
    // the railway goes in at one end
    K.arch(g, 3, 0, -.02, W / 2, 1.75, 2.5, { color: C.soot, ring: s, t: .2, seg: 7 }); disc(g, 3, 0, H + .55, W / 2 + .03, .32, s, 8); disc(g, 3, 0, H + .55, W / 2 + .06, .22, null, 8);
    K.arch(g, 1, 0, .4, W / 2, 1.1, 1.9, { ring: s, bar: iron }); disc(g, 1, 0, H + .55, W / 2 + .03, .32, s, 8); disc(g, 1, 0, H + .55, W / 2 + .06, .22, null, 8);
    for (let i = 0; i < 5; i++) if (i !== 2) K.arch(g, 2, (i - 2) * 1.2, .9, D / 2, .72, 1.3, { ring: s, bar: iron }); K.at(g, 0, 0, 0, PI, () => { g.win(0, 0, 0, D / 2 + .02, .9, 1.7, s, 0); g.win(0, 0, 0, D / 2 + .06, .8, 1.6, c, 0) });
  });
  K.track(g, -3.95, z, -2.4, z); K.wagon(g, -2.75, .13, z, PI / 2, c, { roof: p.slate, len: 1.9, h: .75 }); K.strip(g, 0, z + .63, -3.6, 1.35, -2.75, 1.35, .16, WHITE);
  // front: hoist gable over the great door, loading deck and awning
  const zf = z + D / 2, X = x; K.at(g, X, 0, zf, 0, () => {
    g.box(0, 0, .02, 1.9, 4, .5, p.brick); K.at(g, 0, 0, -.55, 0, () => K.roof(g, { y: 4, w: 1.9, d: 1.7, h: .95, ridge: 'z', style: 'slate', color: p.slate, wall: p.brick, over: .2, gable: .16, courses: 3 })); for (const m of [-1, 1]) K.strip(g, 0, .3, m * .85, 0, m * .85, 4, .2, p.brickDark); K.strip(g, 0, .32, -.95, 4, .95, 4, .16, s);
    K.arch(g, 0, 0, 2.6, .28, .8, 1.2, { color: c, ring: s }); K.strip(g, 0, .35, 0, 2.6, 0, 3.78, .05, s); K.arch(g, 0, 0, .55, .28, 1.2, 1.55, { color: C.soot, ring: s }); K.beam(g, [0, 4.32, .2], [0, 4.32, 1.25], .15, C.timber, 1); K.beam(g, [0, 4.3, 1.15], [0, 3.1, 1.15], .05, C.soot); trunk(g, 0, 2.62, 1.15, .5, .45, .45, C.plank, .4);
    for (const m of [-1, 1]) { K.arch(g, 0, m * 2.05, .5, .02, 1.25, 1.65, { color: m > 0 ? c : C.soot, ring: s }); if (m > 0) for (const q of [-.3, 0, .3]) K.strip(g, 0, .09, 2.05 + q, .5, 2.05 + q, 1.7, .05, s) }
    g.box(0, -.1, .85, 6, .58, 1.4, C.stoneDark); g.box(0, .48, .85, 6.1, .08, 1.5, C.plank);
    for (const m of [-1, 1]) { const a = m * 2.02, w = 1.02; K.block(g, [a, 2.45, .72], [w, 0, 0], [0, .045, .01], [0, -.17, .72], o.snow ? SNOW : C.glasshouse); K.block(g, [a, 2.18, 1.45], [w + .02, 0, 0], [0, .13, 0], [0, 0, .04], iron); for (let i = 0; i < 5; i++) K.strip(g, 0, 1.5, a - w + .2 + i * .41, 2.06, a - w + .2 + i * .41, 2.3, .2, WHITE); for (const q of [-.9, .9]) K.beam(g, [a + q, 1.6, .05], [a + q, 2.3, 1.3], .08, iron) }
    K.at(g, 0, .56, 0, 0, () => { K.crate(g, -2.6, .7, .55); K.crate(g, -2.05, .85, .5, 0, .3); K.crate(g, -2.55, .72, .42, .5, .2); K.barrel(g, 1.55, .6, .62); K.barrel(g, 2.0, .9, .62); K.sack(g, 2.55, .75, 0, 1.2); K.sack(g, 2.7, 1.15, 0, 1.1, '#c9b27a') }); for (let i = 0; i < 2; i++) g.box(-1.15, -.1, 1.7 + i * .24, .9, .45 - i * .2, .26, C.stoneDark)
  });
  // yard crane, and a dray waiting
  K.at(g, 3.1, 0, 2, .5, () => { g.cyl(0, 0, 0, .5, .42, .3, 8, C.stoneDark); g.cyl(0, .3, 0, .14, .11, 2.1, 6, iron); K.beam(g, [0, .8, 0], [0, 3.3, 1.15], .15, iron, 1); K.beam(g, [0, 2.35, 0], [0, 3.25, 1.12], .06, C.soot); g.box(0, .5, -.28, .45, .5, .35, c); K.spokes(g, .3, .75, -.28, .26, C.brass, { alongZ: 0, n: 6, spokes: 2, t: .07 }); K.beam(g, [0, 3.2, 1.12], [0, 1.7, 1.12], .05, C.soot); K.log(g, 0, 1.45, 1.12, .75, .24, 0, C.sack, C.cloth, 7) });
  K.at(g, -1.9, 0, 2.15, PI / 2, () => { g.box(0, .5, -.5, .85, .1, 1.5, C.plank); for (const m of [-1, 1]) { g.box(m * .42, .6, -.5, .06, .22, 1.5, c); K.wheel(g, m * .5, .36, -.75, .36, 0, RED); K.beam(g, [m * .28, .52, .2], [m * .26, .62, 1.35], .06, C.timber) } trunk(g, 0, .6, -.75, .6, .45, .6, C.plank); K.sack(g, .1, 0, .6, 1.1);
    const hc = ['#6e4a32', '#8d8a86', '#3d302a'][Math.floor(o.r() * 3)]; g.box(0, .62, 1.05, .38, .44, .95, hc); for (const m of [-.12, .12]) for (const q of [.68, 1.42]) g.box(m, 0, q, .11, .64, .12, hc); K.beam(g, [0, .92, 1.42], [0, 1.4, 1.72], .24, hc, 1); K.beam(g, [0, 1.42, 1.62], [0, 1.28, 2.02], .19, hc, 1); K.beam(g, [0, 1, 1.3], [0, 1.5, 1.6], .1, C.soot); K.beam(g, [0, 1, .58], [0, .5, .48], .1, C.soot); g.box(0, .95, 1.42, .44, .2, .12, RED) });
}) } });

ART.add('water-tower', { age: 4, w: 3, d: 3, budget: 600, draw(g, o0) { yard(g, o0, 2.95, 2.95, o => {
  const p = K.late(o), Y = 3.9, tc = [p.iron, RED, '#2c5a8a'][Math.floor(o.r() * 3)], R = 1.32, th = 1.75, s = p.brickTrim, z = -.25, n = 8, ap = Math.cos(PI / n);
  K.at(g, 0, 0, z, 0, () => {
    K.at(g, 0, 0, 0, PI / 8, () => { g.cyl(0, -.1, 0, 1.18, 1.12, .55, n, s); g.cyl(0, .45, 0, .98, .88, Y - .45, n, p.brick, 0); for (const y of [2.1, 2.35]) g.cyl(0, y, 0, .97, .97, .12, n, s); g.cyl(0, Y - .45, 0, .9, 1.3, .45, n, p.brickDark, 0); g.cyl(0, Y, 0, 1.5, 1.5, .1, n, s); 
      g.cyl(0, Y + .1, 0, R, R, th, n, tc, 0); for (const y of [.1, .92, th - .06]) g.cyl(0, Y + y, 0, R + .06, R + .06, .11, n, y === .92 ? C.brass : C.steelDark, 1); K.cone(g, { y: Y + th + .12, r: R + .22, h: 1.05, n, style: 'slate', color: p.slate, courses: 2 }) });
    for (const f of [0, 1, 2, 3]) K.at(g, 0, 0, 0, PI / 4 + f * PI / 2, () => { K.arch(g, 0, 0, 2.62, .89 * ap + .02, .34, .75, { ring: s, seg: 4 }); for (const m of [-.45, .45]) K.strip(g, 0, R * ap + .02, m, Y + .15, m, Y + th, .09, C.steelDark) });
    for (const f of [1, 2, 3]) K.arch(g, f, 0, .75, .95 * ap - .01, .42, 1.05, { ring: s }); K.arch(g, 0, 0, .3, .95 * ap + .02, .55, 1.4, { color: tc, ring: s });
    g.cyl(0, Y + th + 1.1, 0, .12, .12, .3, 5, C.gold); g.ball(0, Y + th + 1.55, 0, .17, C.gold);
    // how full it is: a pale board and a red marker
    K.strip(g, 0, R * ap + .04, -.02, Y + .28, -.02, Y + 1.7, .3, WHITE); for (let i = 0; i < 4; i++) K.strip(g, 0, R * ap + .06, -.12, Y + .45 + i * .32, .06, Y + .45 + i * .32, .05, C.ink); K.strip(g, 0, R * ap + .08, -.17, Y + 1.15, .13, Y + 1.15, .13, tc === RED ? C.ink : RED);
    // ladder up the back
    for (const m of [-.17, .17]) K.beam(g, [m, 0, -1.58], [m, Y + th + .2, -1.4], .06, C.steelDark); for (let i = 0; i < 9; i++) K.block(g, [0, .4 + i * .6, -1.57 + i * .018], [.17, 0, 0], [0, .03, 0], [0, 0, .03], C.steelDark, 'uUV')
  });
  // swinging spout with its leather hose, dripping into a trough
  const m = o.r() < .5 ? -1 : 1; K.pipe(g, [[m * .95, Y + .05, .55], [m * .95, Y - .75, .8], [m * 1, Y - .75, 1.25]], .17, C.steelDark); K.beam(g, [m * 1, Y - .7, 1.22], [m * 1, 1.55, 1.12], .2, '#6b4a30', 1); K.beam(g, [m * 1, 1.6, 1.12], [m * 1, 1.35, 1.12], .26, C.brass, 1); g.box(m * 1, 1, 1.12, .07, .35, .07, '#7fc0c9'); g.box(m * .95, 0, 1.12, .8, .36, .55, C.stoneDark); g.box(m * .95, .36, 1.12, .64, .02, .4, C.water); K.heap(g, -m * .98, 1, .4, .45, C.coal); K.beam(g, [-m * .95, .1, .95], [-m * .62, .85, .62], .06, C.log);
}) } });

ART.add('railway-hotel', { age: 4, w: 7, d: 6, budget: 1500, draw(g, o) {
  const p = K.late(o), W = 5.5, D = 3.9, x = .45, z = -.75, G = 1.85, F = 1.3, H = G + F * 3, s = p.brickTrim, cl = [o.accent, RED, '#2f6b4a', '#2c5a8a'][Math.floor(o.r() * 4)], fy = .22;
  K.at(g, x, fy, z, 0, () => {
    g.box(0, o.base - fy, 0, W + .25, -o.base + .28 + .0, D + .25, C.stoneDark); g.box(0, 0, 0, W + .06, G, D + .06, s); g.box(0, G, 0, W, F * 3, D, p.brick); K.ledge(g, W, G - .08, D, WHITE, .16, .2); K.ledge(g, W, G + F * 2, D, s, .07, .12); K.ledge(g, W, H - .06, D, WHITE, .24, .22); K.quoins(g, W, G + .1, D, F * 3 - .2, s, [0, 1, 2, 3]);
    for (let k = 0; k < 3; k++) { const y = G + k * F + .28; K.wins(g, 0, D / 2, y, W - .5, 5, .48, .8, WHITE, { hood: k === 0 ? s : 0, bar: k < 2 ? C.ink : 0 }); K.wins(g, 2, D / 2, y, W - .5, 4, .46, .78, WHITE, { sill: s }); K.wins(g, 1, W / 2, y, D - .4, 3, .46, .8, WHITE, { hood: s }); K.wins(g, 3, W / 2, y, D - .4, 2, .46, .8, WHITE, { sill: s }) }
    // mansard with dormers
    const mh = 1.55, my = H + .16; K.mansard(g, { y: my, w: W, d: D, h: mh, color: p.slate, trim: C.copper, inset: .7 }); const dorm = (f, q) => K.at(g, 0, 0, 0, f * PI / 2, () => { const e = (f % 2 ? W : D) / 2; g.box(q, my + .1, e - .42, .66, .8, .7, WHITE); g.win(0, q, my + .24, e - .06, .36, .5, cl); g.cyl(q, my + .9, e - .4, .56, .04, .42, 4, o.snow ? SNOW : C.copper) }); for (const q of [-1, 0.35, 1.7]) dorm(0, q); for (const q of [-1.6, 0, 1.6]) dorm(2, q); dorm(1, -.7); dorm(1, .7); dorm(3, -.6);
    for (const [a, b] of [[1.4, -.75], [-1.3, -.75]]) { K.chimney(g, a, b, my + mh - .1, my + mh + .95, p.brick, .5) }
    // balcony over the door, ground floor windows with striped awnings
    g.box(.35, G - .02, D / 2 + .3, 2.2, .1, .6, WHITE); K.block(g, [.35, G + .24, D / 2 + .56], [1.08, 0, 0], [0, .16, 0], [0, 0, .025], p.iron); K.strip(g, 0, D / 2 + .61, -.7, G + .24, 1.4, G + .24, .08, C.gold);
    for (const q of [-1.65, 2.05]) { K.arch(g, 0, q, .25, D / 2 + .03, .8, 1.15, { ring: WHITE, bar: C.ink }); for (let i = 0; i < 4; i++) K.block(g, [q - .45 + i * .3, 1.32, D / 2 + .3], [.15, 0, 0], [0, .03, .01], [0, -.14, .3], i % 2 ? WHITE : cl, 'V') }
    K.wins(g, 1, W / 2 + .03, .3, D - .4, 2, .7, 1.1, WHITE, { arch: 1 }); K.wins(g, 2, D / 2 + .03, .4, W - 1, 4, .55, .95, WHITE, { arch: 1 }); K.wins(g, 3, W / 2 + .03, .4, D - .6, 2, .55, .95, WHITE, { arch: 1 });
    // entrance: glass porch, carpet, tubs
    K.arch(g, 0, .35, .02, D / 2 + .03, 1.15, 1.5, { ring: WHITE, bar: C.gold }); const pz = D / 2 + 1.55; for (const m of [-1, 1]) { K.beam(g, [.35 + m * .95, -fy + o.H(x + .35 + m * .95, z + pz) - .1, pz - .08], [.35 + m * .95, 1.42, pz - .08], .1, p.iron); K.face(g, [[.35, 1.72, D / 2], [.35 + m * 1.1, 1.45, D / 2], [.35 + m * 1.1, 1.45, pz], [.35, 1.72, pz]], o.snow ? SNOW : C.glasshouse, [m * .2, 1, 0]); K.beam(g, [.35, 1.74, pz], [.35 + m * 1.12, 1.45, pz], .12, C.gold); K.beam(g, [.35 + m * 1.1, 1.45, D / 2], [.35 + m * 1.1, 1.45, pz], .11, p.iron) } K.beam(g, [.35, 1.74, D / 2], [.35, 1.74, pz], .1, p.iron);
    g.box(.35, o.base - fy, D / 2 + .5, 1.7, -o.base + fy - .02, 1, s); g.box(.35, -.02, D / 2 + .5, .85, .04, 1.03, RED); g.box(.35, o.base - fy, D / 2 + 1.12, 1.5, -o.base + fy - .12, .3, s); K.block(g, [.35, -.1, D / 2 + 1.12], [.425, 0, 0], [0, .025, 0], [0, 0, .16], RED)
  });
  // ---- corner turret
  const tx = -2.25, tz = 1.15, R = 1.0; K.at(g, tx, fy, tz, 0, () => { K.at(g, 0, 0, 0, PI / 8, () => { g.cyl(0, o.base - fy, 0, R + .14, R + .14, -o.base + fy + .1, 8, C.stoneDark); g.cyl(0, .1, 0, R + .03, R + .03, G - .1, 8, s, 0); g.cyl(0, G, 0, R, R, F * 3 + .7, 8, p.brick, 0); for (const [y, e] of [[G - .08, .16], [G + F * 2, .08], [H + .6, .24]]) g.cyl(0, y, 0, R + e, R + e, .18, 8, y === G + F * 2 ? s : WHITE) });
    const ap = R * Math.cos(PI / 8); for (let i = 0; i < 6; i++) K.at(g, 0, 0, 0, (i - 3.5) * PI / 4 + PI / 4, () => { for (let k = 0; k < 3; k++) g.win(0, 0, G + k * F + .28, ap, .4, .8, WHITE); K.arch(g, 0, 0, .35, ap + .03, .5, 1.1, { ring: WHITE, seg: 4 }) });
    const top = K.dome(g, 0, H + .78, 0, R + .08, 1.35, C.copper, { n: 8, ribs: C.copperDark, lantern: .24 }); flag(g, 0, top - .15, 0, 1.05, cl);
    // hanging sign: a gold key on a coloured board
    K.at(g, 0, 0, 0, -PI / 4, () => { const q = ap + .5; K.beam(g, [0, G + 2.55, ap], [0, G + 2.55, q + .4], .08, p.iron, 1); g.box(0, G + 1.2, q, .1, 1.3, .62, cl); for (const f of [1, 3]) { const e = f === 1 ? -q : q; disc(g, f, e, G + 2.12, .08, .19, C.gold); disc(g, f, e, G + 2.12, .1, .08, cl, 6); K.strip(g, f, .08, e, G + 1.35, e, G + 1.98, .08, C.gold); K.strip(g, f, .08, e, G + 1.42, e + .17, G + 1.42, .08, C.gold); K.strip(g, f, .08, e, G + 1.6, e + .14, G + 1.6, .08, C.gold) } }) });
  // clipped trees, and a porter's trolley of trunks
  for (const a of [-.35, 1.95]) { const y = o.H(a, 1.75); g.box(a, y - .2, 1.75, .36, .5, .36, C.plank); g.ball(a, y + .62, 1.75, .3, C.leafDark); g.ball(a, y + 1.03, 1.75, .19, C.leaf) }
  K.at(g, 2.85, o.H(2.85, 2.1), 2.1, -.5, () => { g.box(0, .22, 0, 1, .07, .55, C.brass); for (const m of [-.32, .32]) K.wheel(g, m, .16, .24, .17, 1, C.iron); for (const m of [-.46, .46]) K.beam(g, [m, .25, 0], [m, 1.3, 0], .06, C.brass); K.beam(g, [-.48, 1.3, 0], [.48, 1.3, 0], .06, C.brass, 1); trunk(g, -.12, .29, 0, .62, .34, .44, '#8a4f32'); trunk(g, -.08, .63, 0, .44, .24, .36, cl); trunk(g, .33, .29, 0, .2, .4, .4, '#c9a45c') })
} });
}
