// The Millhands: water-powered workshop, brick mill, giant steam mill, and cotton bales for the streets. Lot 7 × 6.
// What ties them together: a bobbin of bright thread, gold cogs, one bright paint for each site, and always a wheel.
{
const K = ART.K, C = K.C, TAU = Math.PI * 2, DARK = '#33261f', SNOW = '#eef3f6', FOAM = '#cfe6e6', THREAD = ['#d9523f', '#e8b23a', '#3f93a0', '#7a5ea8', '#5f9a4c'];
const PAINT = { meadow: '#2f8f86', autumn: '#dd9f36', snow: '#3f7fb0', heath: '#dba53f', gold: '#2c8f95', fen: '#d3983c' };
const late = o => ({ ...K.late(o), paint: PAINT[o.S.clime] || PAINT.meadow });
const yard = (g, o, x, z, a, f) => K.at(g, x, o.H(x, z) - .04, z, a, f);
const panel = (g, f, off, s, w, y0, y1, h) => K.strip(g, f, off, s - w / 2, (y0 + y1) / 2, s + w / 2, (y0 + y1) / 2, y1 - y0, h);
// Gold cog lying flat on a wall
const cog = (g, f, s, y, off, r, h = C.gold, hole = DARK) => { const n = 4, out = K.on(f, 0, 0, 1); for (let i = 0; i < n; i++) { const a = i / n * Math.PI + .2, u = Math.cos(a) * r * 1.28, v = Math.sin(a) * r * 1.28; K.strip(g, f, off, s - u, y - v, s + u, y + v, r * .36, h) } const disc = (q, e, c) => K.face(g, Array.from({ length: 8 }, (_, i) => K.on(f, s + Math.cos(i / 8 * TAU) * q, y + Math.sin(i / 8 * TAU) * q, off + e)), c, out); disc(r, .02, h); disc(r * .4, .045, hole) };
// Bobbin of thread, standing up
const bobbin = (g, x, y, z, s, c, n = 7) => { g.cyl(x, y, z, .3 * s, .3 * s, .1 * s, n, C.logEnd); g.cyl(x, y + .1 * s, z, .23 * s, .2 * s, .55 * s, n, c, 0); g.cyl(x, y + .65 * s, z, .3 * s, .3 * s, .1 * s, n, C.logEnd); g.cyl(x, y + .75 * s, z, .08 * s, .08 * s, .06 * s, 4, DARK) };
// Bale of cotton in its cloth, tied with two bands, white fluff showing on top
const bale = (g, x, y, z, a, s, band, h = C.canvas) => K.at(g, x, y, z, a, () => { g.box(0, 0, 0, .8 * s, .52 * s, .54 * s, h); for (const m of [-.22, .22]) { K.strip(g, 0, .27 * s + .02, m * s, 0, m * s, .54 * s, .08, band); K.strip(g, 2, .27 * s + .02, m * s, 0, m * s, .54 * s, .08, band); g.quad([m * s - .04, .52 * s + .02, .29 * s], [m * s + .04, .52 * s + .02, .29 * s], [m * s + .04, .52 * s + .02, -.29 * s], [m * s - .04, .52 * s + .02, -.29 * s], band) } });
// Water wheel, axle along x: two flat painted rims, spokes and a paddle at each joint
const waterWheel = (g, x, y, z, r, w, rim, wood, { n = 12, spokes = 3 } = {}) => {
  const a = w / 2, P = (i, q, u) => { const t = i / n * TAU; return [x + u, y + Math.sin(t) * q, z + Math.cos(t) * q] }, r0 = r * .8;
  for (let i = 0; i < n; i++) {
    for (const m of [-1, 1]) for (const [u, d] of [[a, 1], [a - .07, -1]]) K.face(g, [P(i, r, m * u), P(i + 1, r, m * u), P(i + 1, r0, m * u), P(i, r0, m * u)], rim, [m * d, 0, 0]);
    K.shade(g, .8, () => { for (const m of [-1, 1]) { const u = m * a, v = m * (a - .1); K.face(g, [P(i, r, u), P(i + 1, r, u), P(i + 1, r, v), P(i, r, v)], rim, [0, Math.sin((i + .5) / n * TAU), Math.cos((i + .5) / n * TAU)]) } });
    const p = P(i, r * .9, 0), t = i / n * TAU; K.block(g, p, [a - .02, 0, 0], [0, Math.sin(t) * r * .14, Math.cos(t) * r * .14], [0, Math.cos(t) * .035, -Math.sin(t) * .035], wood, 'uU');
  }
  for (const m of [-1, 1]) for (let i = 0; i < spokes; i++) K.beam(g, P(i * n / spokes / 2, r * .86, m * (a - .04)), P(i * n / spokes / 2 + n / 2, r * .86, m * (a - .04)), .11, wood);
  for (const m of [-1, 1]) K.log(g, x + m * a, y, z, .14, r * .17, 0, C.iron, C.brass, 6);
};
// Mill window: brick arch or straight pale lintel, iron glazing bars
const pane = (g, p, f, s, y, off, w, h, round) => { if (round) K.arch(g, f, s, y, off, w, h, { seg: 4, ring: round > 1 ? p.brickTrim : null, t: .09, bar: p.iron }); else { g.win(f, s, y, off, w, h, p.brickTrim); K.strip(g, f, off + .07, s, y, s, y + h, .05, p.iron); K.strip(g, f, off + .07, s - w / 2, y + h * .55, s + w / 2, y + h * .55, .05, p.iron) } };
// Hoist beam over a loading door with a bale on the rope; reaches out over +z from (x, y, z)
const hoist = (g, x, y, z, len, drop, wood, band) => { K.beam(g, [x, y, z - .3], [x, y, z + len], .15, wood, 1); K.log(g, x, y - .17, z + len - .14, .1, .14, 0, C.log, C.plank, 6); K.beam(g, [x, y - .2, z + len - .14], [x, y - drop, z + len - .14], .05, '#d9c08a'); bale(g, x, y - drop - .4, z + len - .14, 0, .8, band) };
// Double doors with iron straps
const doors = (g, x, y, z, w, h, paint, frame) => { K.at(g, x, 0, 0, 0, () => { panel(g, 0, z + .03, 0, w + .28, y, y + h + .14, frame); panel(g, 0, z + .06, 0, w, y, y + h, paint); panel(g, 0, z + .08, 0, .06, y, y + h, DARK); for (const q of [.25, .75]) for (const m of [-1, 1]) K.strip(g, 0, z + .085, m * w * .48, y + h * q, m * w * .12, y + h * q, .08, C.iron) }) };

ART.add('millhand-1', { age: 4, w: 7, d: 6, budget: 1400, draw(g, o) {
  const p = late(o), w = 4, d = 3.4, cx = -1.1, cz = -.55, f = d / 2, y0 = .25, h1 = 1.95, y1 = y0 + h1, h2 = 1.65, top = y1 + h2, c = Math.floor(o.r() * 5), thread = THREAD[c], thread2 = THREAD[(c + 2) % 5], wx = 1.72, wy = 2.02, wz = .15, R = 1.82, fy = wy + R + .16;
  K.at(g, cx, 0, cz, 0, () => {
    K.footing(g, o, w, d, y0, o.stone); K.brick(g, w, y0, d, h1, p, { bays: 3, bands: [0] });
    g.box(0, y1 - .06, 0, w + .2, .16, d + .2, o.wood);
    g.box(0, y1, 0, w + .06, h2, d + .06, o.wall); // boarded weaving loft with a long run of windows for the light
    for (const q of [0, 1, 2, 3]) { const L = q % 2 ? d : w, off = (q % 2 ? w : d) / 2 + .055, S = (...e) => K.strip(g, q, off, ...e, .13, o.wood); for (const m of [-1, 1]) S(m * (L / 2 - .04), y1, m * (L / 2 - .04), top); S(-L / 2, top - .07, L / 2, top - .07); for (const k of [.32, .6]) K.strip(g, q, off - .012, -L / 2, y1 + h2 * k, L / 2, y1 + h2 * k, .045, K.shift(o.wall, .8)) }
    for (const s of [-1.5, -.98, .98, 1.5]) pane(g, { ...p, brickTrim: p.paint }, 0, s, y1 + .52, f + .05, .4, .78);
    for (const s of [-1.2, -.4, .4, 1.2]) pane(g, { ...p, brickTrim: p.paint }, 2, s, y1 + .52, f + .05, .5, .78);
    for (const s of [-.75, .75]) pane(g, { ...p, brickTrim: p.paint }, 3, s, y1 + .52, w / 2 + .05, .5, .78);
    pane(g, p, 0, -1.32, .85, f + .03, .6, .9, 2); pane(g, p, 0, 1.32, .85, f + .03, .6, .9, 2); pane(g, p, 3, .0, .85, w / 2 + .03, .6, .9, 2); pane(g, p, 2, .7, .85, f + .03, .6, .9, 2);
    K.roof(g, { y: top, w, d, h: 1.65, ridge: 'x', style: 'slate', color: p.slate, cap: p.paint, wall: o.wall, wood: o.wood, over: .3, gable: .2 });
    // loading bay standing forward, gable to the street, bale swinging from the hoist
    const bw = 1.3, bz = f + .22, by = top + .35; g.box(0, y1, bz - .45, bw, by - y1, .9, o.wall); g.box(0, y1 - .1, bz - .3, bw + .14, .14, .8, o.wood);
    K.roof(g, { y: by, z: f - .32, w: bw, d: 1.3, h: .8, ridge: 'z', style: 'slate', color: p.slate, cap: p.paint, wall: o.wall, over: .2, gable: .2, courses: 2 });
    for (const m of [-1, 1]) K.strip(g, 0, bz + .025, m * (bw / 2 - .06), y1, m * (bw / 2 - .06), by, .12, o.wood); K.strip(g, 0, bz + .025, -bw / 2, by, bw / 2, by, .12, o.wood);
    panel(g, 0, bz + .03, 0, .74, y1 + .06, y1 + 1.3, DARK); K.at(g, -.42, y1 + .06, bz + .03, -.7, () => g.box(0, 0, .2, .07, 1.2, .4, p.paint)); bobbin(g, .16, y1 + .06, bz - .1 + .16, .7, thread, 6);
    hoist(g, 0, by + .22, bz, .75, .95, o.wood, thread2);
    doors(g, 0, y0 - .05, f, 1, 1.4, p.paint, p.brickTrim); g.box(0, o.base, f + .28, 1.4, .16 - o.base, .55, C.stoneDark);
    K.chimney(g, -w / 2 + .5, -.75, top + .3, top + 2.25, p.brick, .5);
  });
  // tail race: a stone trough with the wheel dipping in it
  const rx = 1.72, rw = 1.24, z0 = -1.75, z1 = 2.72, rt = .42; for (const m of [-1, 1]) g.box(rx + m * (rw / 2 - .1), o.base, (z0 + z1) / 2, .2, rt - o.base, z1 - z0, o.stone); g.box(rx, o.base, z1, rw + .1, rt + .05 - o.base, .26, C.stoneDark);
  g.quad([rx - .55, .3, z1], [rx + .55, .3, z1], [rx + .55, .3, z0], [rx - .55, .3, z0], C.water); for (const [z, s] of [[1.95, .34], [2.3, .24]]) g.quad([rx - s, .325, z + .06], [rx + s, .325, z + .06], [rx + s, .325, z - .06], [rx - s, .325, z - .06], FOAM);
  waterWheel(g, wx, wy, wz, R, .8, p.paint, C.plank);
  // outer pier carrying the axle, and the post holding up the flume
  g.box(2.62, o.base, wz, .5, wy - .2 - o.base, .7, p.brick); g.box(2.62, wy - .2, wz, .6, .12, .8, p.brickTrim); g.box(2.62, wy - .08, wz, .3, .34, .36, C.iron); K.beam(g, [.9, wy, wz], [2.86, wy, wz], .18, C.iron, 1);
  g.box(2.62, wy + .2, wz, .15, fy - .2 - wy, .15, o.wood); K.beam(g, [.95, fy - .06, wz], [2.7, fy - .06, wz], .13, o.wood, 1); K.beam(g, [2.62, fy - .75, wz], [2.1, fy - .1, wz], .09, o.wood);
  // water tank on its stone tower, feeding a wooden flume to the top of the wheel
  const tz = -2.3; g.cyl(wx, o.base, tz, .78, .62, fy - .5 - o.base, 8, o.stone); g.cyl(wx, 1.9, tz, .74, .74, .14, 8, C.stoneDark); g.cyl(wx, fy - .52, tz, .86, .86, .12, 8, o.wood);
  g.cyl(wx, fy - .42, tz, .74, .78, 1.05, 9, C.log, 0); for (const y of [-.25, .3]) g.cyl(wx, fy + y, tz, .8, .8, .09, 9, p.paint, 0); g.cyl(wx, fy + .6, tz, .84, .84, .08, 9, C.plank); g.cyl(wx, fy + .66, tz, .68, .68, .05, 9, o.snow ? '#b9dbe0' : C.water);
  const f0 = tz + .7, f1 = wz + .25, fm = (f0 + f1) / 2; g.box(wx, fy, fm, .66, .08, f1 - f0, C.plank); for (const m of [-1, 1]) g.box(wx + m * .33, fy, fm, .07, .34, f1 - f0, C.log); g.quad([wx - .3, fy + .22, f1 + .02], [wx + .3, fy + .22, f1 + .02], [wx + .3, fy + .22, f0], [wx - .3, fy + .22, f0], C.water);
  { const a = [[f1 + .02, fy + .22], [f1 + .3, fy + .08], [f1 + .52, fy - .4]]; for (let i = 0; i < 2; i++) g.quad([wx - .28, a[i + 1][1], a[i + 1][0]], [wx + .28, a[i + 1][1], a[i + 1][0]], [wx + .28, a[i][1], a[i][0]], [wx - .28, a[i][1], a[i][0]], FOAM) }
  // yard: bales in, bobbins out
  yard(g, o, -2.75, 1.75, .12, () => { bale(g, 0, 0, 0, 0, 1, thread); bale(g, .06, .52, 0, .25, .9, thread2) }); yard(g, o, .25, 1.85, .2, () => { bobbin(g, 0, 0, 0, 1.05, thread); bobbin(g, .5, 0, .35, .85, thread2) });
  K.sign(g, -2.75, 2.0, cz + f, p.paint, C.iron); for (const q of [1, 3]) K.at(g, -2.75, 0, cz + f + .42, 0, () => cog(g, q, 0, 1.675, .04, .13));
} });

ART.add('millhand-2', { age: 4, w: 7, d: 6, budget: 1400, draw(g, o) {
  const p = late(o), w = 3.8, d = 4.7, cx = -1.35, cz = -.3, f = d / 2, y0 = .3, S = 1.62, H = S * 3, top = y0 + H, gh = 1.75, c = Math.floor(o.r() * 5), thread = THREAD[c], thread2 = THREAD[(c + 2) % 5];
  K.at(g, cx, 0, cz, 0, () => {
    K.footing(g, o, w, d, y0, o.stone); K.brick(g, w, y0, d, H, p, { bays: 3, bands: [0, 1 / 3, 2 / 3, 1] });
    K.roof(g, { y: top, w, d, h: gh, ridge: 'z', style: 'slate', color: p.slate, cap: p.brickTrim, wall: p.brick, over: .2, gable: .02 });
    for (const m of [-1, 1]) for (const z of [f + .06, -f - .06]) { K.beam(g, [m * (w / 2 + .1), top - .02, z], [0, top + gh + .22, z], .24, p.brickTrim); g.box(m * (w / 2 + .02), top - .3, z, .4, .42, .3, p.brickTrim) } // pale coping
    for (const z of [f + .06, -f - .06]) { g.box(0, top + gh, z, .36, .4, .34, p.brickTrim); } bobbin(g, 0, top + gh + .4, f + .06, .75, p.paint, 6);
    // front: loading doors up the middle, windows either side
    for (let i = 0; i < 3; i++) for (const s of [-1.27, 1.27]) pane(g, p, 0, s, y0 + S * i + .45, f + .035, .66, .95, 2);
    for (const i of [1, 2]) { const y = y0 + S * i + .18; panel(g, 0, f + .06, 0, .96, y, y + 1.24, p.brickTrim); panel(g, 0, f + .08, 0, .74, y, y + 1.12, DARK); for (const m of [-1, 1]) K.at(g, m * .39, y, f + .07, m * .8, () => g.box(0, 0, .17, .06, 1.12, .34, p.paint)); g.box(0, y - .14, f + .2, 1, .14, .4, o.wood); bobbin(g, i % 2 ? .13 : -.13, y, f + .17, .6, i % 2 ? thread : thread2, 6) }
    // hoist hood in the gable
    g.box(0, top + .25, f + .2, .86, .62, .7, p.paint); K.roof(g, { y: top + .86, z: f + .2, w: .86, d: .7, h: .42, ridge: 'z', style: 'slate', color: p.slate, wall: p.paint, over: .14, gable: .1, courses: 2 }); hoist(g, 0, top + .2, f + .3, .62, 1.0, o.wood, thread);
    doors(g, 0, y0 - .06, f, 1.05, 1.36, p.paint, p.brickTrim); g.box(0, o.base, f + .26, 1.5, .18 - o.base, .5, C.stoneDark);
    for (let i = 0; i < 3; i++) for (const s of [-1.55, 0, 1.55]) pane(g, p, 3, s, y0 + S * i + .45, w / 2 + .035, .72, .95, 1);
    for (const i of [1, 2]) for (const s of [-1.55, 0, 1.55]) pane(g, p, 1, s, y0 + S * i + .45, w / 2 + .035, .72, .95, 1);
    for (let i = 0; i < 3; i++) for (const s of [-1.1, 0, 1.1]) if (i || s) pane(g, p, 2, s, y0 + S * i + .45, f + .035, .62, .95, 1);
    cog(g, 2, 0, top + .62, f + .03, .34, p.brickTrim, p.brickDark);
  });
  // engine house with its boiler tank on the roof, and a square stack
  const ex = 1.85, ez = -1.5, ew = 2.55, ed = 2.3, eh = 2.35; K.at(g, ex, 0, ez, 0, () => { K.footing(g, o, ew, ed, y0, o.stone); K.brick(g, ew, y0, ed, eh, p, { bands: [0, 1] }); K.ledge(g, ew, y0 + eh, ed, p.brickTrim, .1, .16); g.box(0, y0 + eh + .16, 0, ew - .2, .06, ed - .2, o.snow ? SNOW : p.slate);
    pane(g, p, 1, .0, .85, ew / 2 + .03, 1.0, 1.45, 2); pane(g, p, 2, .1, .85, ed / 2 + .03, .9, 1.35, 2); });
  const wx = 1.42, wz = 1.0, R = 1.42, wy = 1.62, ty = y0 + eh + .75; K.stack(g, 2.62, -2.35, o.base, 10.2, .5, p, { square: 1 });
  for (const z of [-1.75, -.75]) g.box(1.42, y0 + eh + .2, z, .9, .14, .16, C.iron); K.tank(g, 1.42, ty + .1, -1.25, .5, 1.55, C.copper, 'z', p.paint);
  // the old wheel lives on in iron, fed from the tank
  K.pipe(g, [[1.42, ty + .1, -.5], [1.42, ty + .1, .1], [1.42, ty - .18, .55]], .22, C.brass); K.face(g, [[1.2, ty - .15, .66], [1.64, ty - .15, .66], [1.7, wy + R * .72, 1.35], [1.14, wy + R * .72, 1.35]], FOAM, [0, 1, 1]);
  waterWheel(g, wx, wy, wz, R, .76, p.paint, C.steel); g.box(2.22, o.base, wz, .42, wy - .16 - o.base, .6, p.brick); g.box(2.22, wy - .16, wz, .52, .12, .7, p.brickTrim); g.box(2.22, wy - .04, wz, .28, .3, .32, C.iron); K.beam(g, [.5, wy, wz], [2.46, wy, wz], .18, C.iron, 1);
  const z0 = -.35, z1 = 2.7, rw = 1.2; for (const m of [-1, 1]) g.box(wx + m * (rw / 2 - .1), o.base, (z0 + z1) / 2, .2, .44 - o.base, z1 - z0, o.stone); g.box(wx, o.base, z1, rw + .1, .5 - o.base, .26, C.stoneDark); g.quad([wx - .52, .32, z1], [wx + .52, .32, z1], [wx + .52, .32, z0], [wx - .52, .32, z0], C.water); g.quad([wx - .34, .345, 2.4], [wx + .34, .345, 2.4], [wx + .34, .345, 2.25], [wx - .34, .345, 2.25], FOAM);
  // yard
  K.heap(g, 2.88, -.02, .5, .6, C.coal, o.H(2.88, 0)); yard(g, o, 2.8, 2.05, .1, () => { bale(g, 0, 0, 0, 0, 1, thread); bale(g, 0, .52, -.02, -.3, .9, thread2) }); yard(g, o, -2.75, 2.5, .15, () => bale(g, 0, 0, 0, 0, .95, thread2)); yard(g, o, .3, 2.55, 0, () => bobbin(g, 0, 0, 0, .95, thread));
} });

ART.add('millhand-3', { age: 4, w: 7, d: 6, budget: 1400, draw(g, o) {
  const p = late(o), w = 5.4, d = 3.8, cx = .5, cz = -.35, f = d / 2, y0 = .35, S = 1.46, n = 5, H = S * n, top = y0 + H, c = Math.floor(o.r() * 5), thread = THREAD[c], thread2 = THREAD[(c + 2) % 5];
  K.at(g, cx, 0, cz, 0, () => {
    K.footing(g, o, w, d, y0, o.stone); K.brick(g, w, y0, d, H, p, { bays: 5, bands: [0, .2, .8] });
    K.ledge(g, w, top - .1, d, p.brickTrim, .16, .26);
    K.sawtooth(g, { y: top + .16, w: w - .1, d: d - .1, h: 1, n: 3, color: p.slate, wall: p.brick, frame: p.paint });
    const B = (L, k) => Array.from({ length: k }, (_, i) => -L / 2 + .12 + (L - .24) * (i + .5) / k);
    for (let i = 0; i < n; i++) { const y = y0 + S * i + .36, last = i === n - 1 ? 1 : 0, P = (q, s, off) => last ? pane(g, p, q, s, y, off + .035, .66, .96, 1) : pane(g, p, q, s, y, off + .035, .66, .92);
      B(w, 5).forEach((s, j) => { if (j && (i > 1 || j < 2)) P(0, s, f) }); B(w, 5).forEach((s, j) => { if (j) P(2, s, f) }); for (const q of [1, 3]) B(d, 4).forEach((s, j) => { if (q === 1 || j < 3) P(q, s, w / 2) }) }
  });
  // stair tower with a copper cap and the works bell
  const tx = -2.42, tz = 1.25, tw = 1.6, th = top + 1.3; K.at(g, tx, 0, tz, 0, () => {
    K.footing(g, o, tw, tw, y0, o.stone); K.brick(g, tw, y0, tw, th - y0, p, { bands: [0, .165, .67, 1] }); K.quoins(g, tw, y0 + 1.75, tw, th - y0 - 2.1, p.brickTrim, [0, 1, 2, 3]);
    for (const [q, k] of [[0, 1], [3, 0]]) for (let i = k; i < 4; i++) pane(g, p, q, 0, y0 + S * i + .72 + .15 * i, tw / 2 + .035, .5, .85, 1);
    for (const q of [0, 1, 2, 3]) cog(g, q, 0, th - .75, tw / 2 + .04, .36);
    doors(g, 0, y0 - .05, tw / 2, .84, 1.2, p.paint, p.brickTrim); K.arch(g, 0, 0, y0 + 1.33, tw / 2 + .03, .8, .42, { seg: 4, ring: p.brickTrim }); g.box(0, o.base, tw / 2 + .2, 1.2, .2 - o.base, .42, C.stoneDark);
    K.ledge(g, tw, th, tw, p.brickTrim, .16, .18); for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(a * .55, th + .18, b * .55, .2, .85, .2, p.brickTrim); g.cyl(0, th + .4, 0, .34, .16, .42, 7, C.brass); g.box(0, th + 1.0, 0, 1.5, .12, 1.5, p.brickTrim);
    K.dome(g, 0, th + 1.12, 0, .74, .95, C.copper, { n: 8, seg: 3 }); g.cyl(0, th + 1.95, 0, .05, .03, .8, 4, C.gold); g.ball(0, th + 2.2, 0, .13, C.gold);
  });
  // engine house in front: the great flywheel turning behind an open arch
  const ex = 1.55, ew = 3.1, eh = 2.45, z0 = cz + f, z1 = 2.72, zm = (z0 + z1) / 2, ed = z1 - z0; K.at(g, ex, 0, 0, 0, () => {
    g.box(0, o.base, zm, ew + .14, y0 - o.base, ed + .14, o.stone); g.box(0, y0, zm - .2, ew - .06, eh, ed - .4, p.brickDark);
    K.arcade(g, { y: y0, z: z1, w: ew, h: eh, n: 1, d: .3, pier: .56, color: p.brick, trim: p.brickTrim }); for (const m of [-1, 1]) K.face(g, [[m * ew / 2, y0, z0], [m * ew / 2, y0, z1 - .3], [m * ew / 2, y0 + eh, z1 - .3], [m * ew / 2, y0 + eh, z0]], p.brick, [m, 0, 0]);
    pane(g, p, 1, -zm + .1, .8, ew / 2 + .03, .55, 1.4, 2);
    g.box(0, y0 + eh + .1, zm, ew + .1, .1, ed + .05, o.snow ? SNOW : p.slate);
  });
  K.arch(g, 0, ex, y0 + .12, z1 - .4, 2.2, 2.0, { seg: 6, ring: p.brickDark }); K.spokes(g, ex, 1.55, z1 - .1, 1.0, p.paint, { n: 10, spokes: 3, t: .17 }); g.box(ex, y0, z1 - .1, .5, 1.05, .24, C.iron);
  bobbin(g, 2.35, y0 + eh + .2, (z0 + z1) / 2, 1.35, thread, 8); for (const [x, t] of [[1.45, thread2], [.75, THREAD[(c + 3) % 5]]]) bobbin(g, x, y0 + eh + .2, (z0 + z1) / 2 + .1, .85, t, 7);
  K.stack(g, 2.62, -2.36, o.base, 14, .56, p);
  // cotton in, thread out
  yard(g, o, -.8, 2.35, .08, () => { bale(g, 0, 0, 0, 0, 1, thread); bale(g, .05, .52, 0, .25, .9, thread2) }); yard(g, o, -.1, 2.7, 0, () => bobbin(g, -.15, 0, .05, .7, thread2, 6));
} });

ART.add('millhand-extra', { age: 4, w: 2.2, d: 2, budget: 220, draw(g, o) {
  const p = late(o), c = Math.floor(o.r() * 5), m = o.r() < .5 ? -1 : 1, t = i => THREAD[(c + i) % 5];
  yard(g, o, -m * .5, -.35, m * .12, () => { bale(g, 0, 0, 0, 0, 1.1, t(0)); bale(g, .04, .57, 0, m * .3, .95, t(1), C.cloth) });
  yard(g, o, m * .55, -.3, 0, () => bobbin(g, 0, 0, 0, 1.45, t(2), 8)); yard(g, o, m * .15, .58, 0, () => bobbin(g, 0, 0, 0, .8, t(1), 6)); yard(g, o, -m * .62, .55, 0, () => bobbin(g, 0, 0, 0, .62, p.paint, 6));
} });
}
