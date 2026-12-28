// The Weavers' trade (age 3): dye yard, loom house, silk hall, and a drying frame for the streets. Dyed cloth is its flag.
{
const K = ART.K, C = K.C, PI = Math.PI, DYE = ['#d63a2f', '#2272c3', '#f2b01e', '#8e3fa0', '#17a08f', '#e8662a', '#d43d7f'];
const at = (g, o, x, z, a, f) => K.at(g, x, o.H(x, z), z, a, f);
const quad2 = (g, a, b, c, d, h) => { g.quad(a, b, c, d, h); g.quad(d, c, b, a, h) };
// Cloth hanging from the line a-b, in soft folds, seen from both sides. drop: length; band: colour of a stripe near the hem
const cloth = (g, a, b, drop, h, { n = 4, sag = .1, fold = .07, band, flare = 0, end = 0 } = {}) => {
  const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
  const P = (i, v) => { const t = i / n, e = (i % 2 ? 1 : -1) * fold * (.35 + v) + flare * v * v; return [lerp(a[0], b[0], t) + nx * e, lerp(a[1], b[1], t) - Math.sin(t * PI) * sag - v * (drop + (i % 2 ? .06 : 0) + end * t), lerp(a[2], b[2], t) + nz * e] };
  for (let i = 0; i < n; i++) K.shade(g, i % 2 ? .86 : 1.06, () => { const v = band ? .78 : 1; quad2(g, P(i, v), P(i + 1, v), P(i + 1, 0), P(i, 0), h); if (band) quad2(g, P(i, 1), P(i + 1, 1), P(i + 1, v), P(i, v), band) });
};
// A long ribbon of silk swooping from a to b, its width lying level
const ribbon = (g, a, b, w, h, sag = .5, n = 4) => { const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, nx = -dz / l * w / 2, nz = dx / l * w / 2, P = (i, m) => { const t = i / n; return [lerp(a[0], b[0], t) + nx * m, lerp(a[1], b[1], t) - Math.sin(t * PI) * sag, lerp(a[2], b[2], t) + nz * m] }; for (let i = 0; i < n; i++) K.shade(g, i % 2 ? .93 : 1.05, () => quad2(g, P(i, 1), P(i + 1, 1), P(i + 1, -1), P(i, -1), h)) };
// Open tub of dye: staves, an iron hoop, a rim, and the colour inside
const vat = (g, x, z, r, h, dye, { y = 0, wood = C.log, hoop = C.iron, n = 8 } = {}) => {
  const e = r - .09, A = g.ring(x, z, r, n), B = g.ring(x, z, e, n), t = y + h, s = t - .1; g.cyl(x, y - .25, z, r * .9, r, h + .25, n, wood, 0); g.cyl(x, y + h * .6, z, r + .015, r + .03, .09, n, hoop, 0);
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; g.quad([A[i][0], t, A[i][1]], [A[j][0], t, A[j][1]], [B[j][0], t, B[j][1]], [B[i][0], t, B[i][1]], C.logEnd); g.quad([B[j][0], s, B[j][1]], [B[i][0], s, B[i][1]], [B[i][0], t, B[i][1]], [B[j][0], t, B[j][1]], dye) }
  for (let i = 1; i < n - 1; i++) g.tri([B[0][0], s, B[0][1]], [B[i][0], s, B[i][1]], [B[i + 1][0], s, B[i + 1][1]], dye);
};
const bolt = (g, x, y, z, len, h, alongZ, r = .13) => K.log(g, x, y + r * .87, z, len, r, alongZ, h, C.cloth, 5);
const skein = (g, x, y, z, h) => { g.cyl(x, y - .58, z, .07, .17, .24, 4, h, 0); g.cyl(x, y - .34, z, .17, 0, .4, 4, h, 0) };
const post = (g, x, z, y0, y1, h, t = .13) => K.beam(g, [x, y0, z], [x, y1, z], t, h, 1);
// Flagstones that follow the ground, splashed here and there with dye
const pave = (g, o, x0, z0, x1, z1, nx, nz, cols) => { const P = (i, j) => { const x = lerp(x0, x1, i / nx), z = lerp(z0, z1, j / nz); return [x, o.H(x, z) + .05, z] }; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) g.quad(P(i, j + 1), P(i + 1, j + 1), P(i + 1, j), P(i, j), cols[(i * 3 + j * 2 + (i * j) % 3) % cols.length]) };
const splash = (g, o, x, z, r, h) => { const p = g.ring(x, z, r, 6, r * 9); for (let i = 1; i < 5; i++) g.tri(...[p[0], p[i], p[i + 1]].map(([a, b], k) => { const q = k === 1 && i % 2 ? .8 : 1, u = x + (a - x) * q, v = z + (b - z) * q; return [u, o.H(u, v) + .08, v] }), h) };
// An upright loom, facing +z: bands of finished cloth below, pale warp threads above. 1.3 wide
const loom = (g, wood, cols) => {
  for (const m of [-.62, .62]) K.beam(g, [m, 0, 0], [m, 1.72, 0], .12, wood); for (const y of [.28, 1.6]) K.beam(g, [-.7, y, .02], [.7, y, .02], .17, C.logEnd, 1);
  const web = (y, y1, h) => g.quad([-.5, y, .06], [.5, y, .06], [.5, y1, .06], [-.5, y1, .06], h); cols.forEach((h, i) => web(.3 + i * .25, .55 + i * .25, h)); web(1.05, 1.55, C.cloth); for (const x of [-.3, -.1, .1, .3]) K.strip(g, 0, .08, x, 1.05, x, 1.52, .04, C.sack);
  g.box(0, 0, .5, .5, .4, .26, C.plank);
};
// Striped cloth awning on a wall whose face is at z
const awning = (g, x, y, z, w, out, h, n = 4) => { for (let i = 0; i < n; i++) { const a = x - w / 2 + w * i / n, b = a + w / n, c = i % 2 ? C.cloth : h; quad2(g, [a, y - .4, z + out], [b, y - .4, z + out], [b, y, z], [a, y, z], c); quad2(g, [a, y - .6, z + out + .02], [b, y - .6, z + out + .02], [b, y - .4, z + out], [a, y - .4, z + out], c) } };
const tub = (g, x, z, h, leaf) => { g.box(x, -.2, z, .46, .58, .46, h); g.cyl(x, .38, z, .05, .05, .35, 4, C.timber, 0); g.ball(x, 1.02, z, .4, leaf) };

ART.add('weaver-1', { age: 3, w: 6, d: 5, budget: 1200, draw(g, o) {
  const { r, wood } = o, p = K.late(o), k = Math.floor(r() * 7), dye = i => DYE[(k + i) % 7], m = r() < .5 ? -1 : 1, hh = 2.5 + r() * .3;
  pave(g, o, -2.9, -2.4, 2.9, 2.4, 4, 3, ['#bfae92', '#b1a086', '#c9b99d']);
  [[-1.1, 2.05, .3, 0], [.45, .75, .34, 1], [2.3, .6, .28, 2], [-.05, 2.1, .2, 1]].forEach(([x, z, s, i]) => splash(g, o, x * m, z, s, dye(i)));
  // The dyers' workshop
  K.at(g, -1.55 * m, 0, -1.2, 0, () => {
    K.footing(g, o, 2.5, 2.2, .35, p.trim); g.box(0, .3, 0, 2.5, hh, 2.2, p.stucco); K.quoins(g, 2.5, .35, 2.2, hh - .1, p.trim, [0, 1, 3]);
    K.roof(g, { y: .3 + hh, w: 2.5, d: 2.2, h: 1.35, style: 'tile', color: p.tile, wall: p.stucco, wood });
    K.arch(g, 0, -.45 * m, .35, 1.1, .8, 1.75, { color: p.iron, ring: p.trim }); K.arch(g, 0, .6 * m, 1.15, 1.1, .5, .85, { ring: p.trim, bar: wood });
    K.wins(g, 1, 1.25, 1.35, 2.2, 2, .42, .75, p.trim, { shut: dye(3) }); K.wins(g, 3, 1.25, 1.35, 2.2, 2, .42, .75, p.trim, { shut: dye(3) }); K.wins(g, 2, 1.1, 1.35, 2.5, 2, .42, .75, p.trim, { shut: dye(3) });
    awning(g, 0, .3 + hh - .1, 1.12, 2.3, .75, dye(0)); K.chimney(g, .75 * -m, -.55, hh, hh + 2.1, p.stucco2);
  });
  // Tall drying frames behind and beside, hung with long wet cloth
  const frame = (x0, x1, z, top, n, s, drops) => { const Y = x => o.H(x, z); for (let i = 0; i <= 2; i++) { const x = lerp(x0, x1, i / 2); post(g, x, z, Y(x) - .3, top + .25, wood) } K.beam(g, [x0 - .15, top, z], [x1 + .15, top, z], .11, wood, 1); for (let i = 0; i < n; i++) { const a = lerp(x0, x1, (i + .1) / n), b = lerp(x0, x1, (i + .92) / n); cloth(g, [a, top + .06, z + .09], [b, top + .06, z + .09], drops[i], dye(s + i), { sag: 0, band: i % 2 ? null : dye(s + i + 3) }) } };
  const f = (x0, ...q) => frame(...(m > 0 ? [x0, q.shift()] : [-q.shift(), -x0]), ...q); f(.15, 2.85, -2.1, 4.5, 3, 1, [3.4, 2.9, 3.6]); f(.55, 2.75, -.75, 3.3, 2, 4, [2.3, 2.6]);
  // Vats of colour: one simmering in copper on a fire, two wooden tubs with cloth going in
  at(g, o, -1.95 * m, 1.35, 0, () => { for (const [a, q] of [[-.6, C.ember], [.35, C.flame], [1.3, C.ember], [2.4, C.flame], [4, C.ember]]) g.cyl(Math.sin(a) * .5, -.05, Math.cos(a) * .5, .15, 0, .5, 4, q); K.smoke(g, 0, 1.2, 0); K.shade(g, .9, () => { for (let i = 0; i < 3; i++) { const a = i * 2.1 + .55 * PI; g.box(Math.cos(a) * .52, -.2, Math.sin(a) * .52, .24, .6, .24, o.stone, -a) } }); vat(g, 0, 0, .68, .55, dye(0), { y: .38, wood: '#c4743f', hoop: '#a35a30' }) });
  at(g, o, -.3 * m, 1.35, 0, () => { vat(g, 0, 0, .7, .75, dye(1)); K.beam(g, [-.15, .6, .1], [.5, 1.75, -.25], .08, C.logEnd, 1) });
  at(g, o, 1.35 * m, 1.45, 0, () => { vat(g, 0, 0, .74, .8, dye(2)); for (const q of [-.85, .85]) post(g, q, 0, -.3, 1.95, wood, .1); K.beam(g, [-.95, 1.9, 0], [.95, 1.9, 0], .1, wood, 1); cloth(g, [-.4, 1.96, .07], [.4, 1.96, .07], 1.2, dye(2), { sag: 0 }) });
  at(g, o, 2.55 * m, 1.75, 0, () => { g.cyl(0, -.2, 0, .24, .32, .5, 6, C.plank, 0); g.ball(-.08, .34, 0, .2, dye(5)); g.ball(.12, .36, .08, .17, dye(3)) });
} });

ART.add('weaver-2', { age: 3, w: 6, d: 5, budget: 1200, draw(g, o) {
  const { r, wood } = o, p = K.late(o), k = Math.floor(r() * 7), dye = i => DYE[(k + i) % 7], m = r() < .5 ? -1 : 1, W = 4.4, D = 3.5, y0 = .35, y1 = 2.6, y2 = 4.75, y3 = 7.1;
  K.at(g, -.5 * m, 0, -.45, 0, () => {
    K.footing(g, o, W, D, y0, p.trim);
    // Open workshop below, with the looms going where the street can watch
    g.box(0, y0, -.6, W, y1 - y0, D - 1.2, p.stucco); K.at(g, 0, 0, D / 2, 0, () => K.arcade(g, { y: y0, w: W, h: y1 - y0 - .1, n: 2, d: .35, pier: .36, color: p.stucco, trim: p.trim }));
    for (const q of [-1, 1]) g.box(q * (W / 2 - .09), y0, .85, .18, y1 - y0, 1.2, p.stucco);
    for (const q of [-1, 1]) K.at(g, q * 1.08, y0, .8, 0, () => loom(g, wood, [q + 1, q + 4, q + 2].map(dye)));
    K.arch(g, 0, 0, y0, .56, .75, 1.7, { color: p.iron, ring: p.trim });
    // Weaving floor: a wall of tall windows for the light
    g.box(0, y1, 0, W + .2, y2 - y1, D + .2, p.stucco2); K.ledge(g, W + .2, y1 - .02, D + .2, p.trim, .08, .16); K.ledge(g, W + .2, y2 - .1, D + .2, p.trim, .12, .16);
    K.wins(g, 0, D / 2 + .1, y1 + .5, W, 5, .5, 1.25, p.trim, { bar: wood }); K.wins(g, 1, W / 2 + .1, y1 + .5, D - .3, 2, .5, 1.2, p.trim, { shut: dye(1) }); K.wins(g, 3, W / 2 + .1, y1 + .5, D - .3, 2, .5, 1.2, p.trim, { shut: dye(1) }); K.wins(g, 2, D / 2 + .1, y1 + .5, W, 3, .5, 1.2, p.trim, { shut: dye(1) });
    K.wins(g, 2, D / 2, y0 + .7, W, 2, .45, .7, p.trim); 
    // One end has a low roof; the other climbs to an open drying loft, cloth blowing out on every side
    K.roof(g, { x: 1.2 * m, y: y2, w: 2.2, d: D + .2, h: 1.3, ridge: 'x', style: 'tile', color: p.tile, wall: p.stucco2, wood, gable: .12, courses: 3 });
    K.at(g, -.78 * m, 0, 0, 0, () => {
      const w = 2.8, a = w / 2 - .05, b = D / 2 - .05; g.box(0, y2, 0, w + .1, .3, D + .1, p.stucco2); for (const x of [-a, a]) for (const z of [-b, 0, b]) K.beam(g, [x, y2 + .2, z], [x, y3 + .1, z], .16, wood);
      for (const z of [-b, b]) K.beam(g, [-a, y3, z], [a, y3, z], .16, wood, 1); for (const x of [-a, a]) K.beam(g, [x, y3, -b], [x, y3, b], .16, wood, 1);
      const line = (P, n, s, L) => { for (let i = 0; i < n; i++) cloth(g, P((i + .05) / n), P((i + .95) / n), L[i % L.length], dye(s + i), { n: 3, sag: 0, flare: .2, fold: .06 }) };
      const e = m * (a + .22); line(t => [lerp(a, -a, t), y3 - .02, -b - .22], 3, 3, [1.7, 2.1, 1.5]); line(t => [lerp(-a, a, t), y3 - .02, b + .22], 3, 0, [1.6, 2.2, 1.8]); line(t => [-e, y3 - .02, lerp(-b * m, b * m, t)], 3, 4, [1.9, 1.5, 2.1]); line(t => [e, y3 - .02, lerp(b * m, -b * m, t)], 3, 5, [.7, .55]);
      K.hip(g, { y: y3 + .1, w, d: D, h: 1.35, style: 'tile', color: p.tile, over: .42, knob: 0, courses: 3 });
      // A gilded shuttle for a weathervane
      const ty = y3 + 1.4; K.beam(g, [0, ty, 0], [0, ty + .8, 0], .08, C.iron); K.block(g, [0, ty + .8, 0], [.3, 0, 0], [0, .1, 0], [0, 0, .06], C.gold); for (const q of [-1, 1]) for (const z of [-1, 1]) K.face(g, [[q * .3, ty + .9, z * .06], [q * .3, ty + .7, z * .06], [q * .62, ty + .8, 0]], C.gold, [q * .2, 0, z]);
    });
  });
  // Side yard: skeins drying on a rail, bolts stacked for the carrier
  at(g, o, 2.45 * m, -.6, 0, () => { for (const z of [-1, 1]) post(g, 0, z, -.4, 2, wood, .11); K.beam(g, [0, 1.95, -1.12], [0, 1.95, 1.12], .1, wood, 1); K.beam(g, [0, 1.1, -1], [0, 1.1, 1], .08, wood); for (let i = 0; i < 3; i++) { skein(g, 0, 1.92, -.66 + i * .66, dye(i * 2 + 1)); skein(g, 0, 1.08, -.66 + i * .66, dye(i * 2 + 2)) } });
  at(g, o, 2.15 * m, 1.75, 0, () => { g.box(0, -.3, 0, 1.1, .65, .8, C.plank); [[-.3, 0], [0, 0], [.3, 0], [-.15, .24], [.15, .24]].forEach(([x, y], i) => bolt(g, x, .35 + y, 0, .95, dye(i), 1, .15)) });
  at(g, o, -.5 * m, 1.85, 0, () => { g.box(0, -.5, -.3, 1.3, .7, .5, p.trim); g.box(0, -.5, .1, 1.5, .55, .4, p.trim) });
  at(g, o, -2.45 * m, 1.85, 0, () => { vat(g, 0, 0, .4, .5, dye(1), { n: 7 }) });
} });

ART.add('weaver-3', { age: 3, w: 6, d: 5, budget: 1200, draw(g, o) {
  const { r } = o, p = K.late(o), k = Math.floor(r() * 7), dye = i => DYE[(k + i) % 7], W = 5.3, D = 3.7, Z = -.4, y0 = .4, y1 = 2.75, y2 = 5.5, F = D / 2;
  K.at(g, 0, 0, Z, 0, () => {
    K.footing(g, o, W, D, y0, p.trim); g.box(0, y0, -.45, W - .1, y1 - y0, D - .9, p.stucco);
    K.at(g, 0, 0, F, 0, () => K.arcade(g, { y: y0, w: W, h: y1 - y0, n: 3, d: .9, pier: .3, color: p.stucco, trim: p.trim }));
    K.arch(g, 0, 0, y0, F - .9, .85, 1.8, { color: p.iron, ring: p.trim }); for (const m of [-1, 1]) K.at(g, m * 1.75, y0, F - .6, 0, () => { g.box(0, 0, 0, 1.1, .55, .5, C.plank); for (const q of [-1, 1]) bolt(g, q * .24, .55, 0, .5, dye(q + m + 3), 1, .22) });
    // The show rooms, hung with the season's silks
    g.box(0, y1 + .1, 0, W, y2 - y1 - .1, D, p.stucco); for (const f of [0, 1, 2, 3]) for (const q of [-1, 1]) { const L = (f % 2 ? D : W) / 2 - .12; K.strip(g, f, (f % 2 ? W : D) / 2 + .03, q * L, y1 + .1, q * L, y2, .24, p.trim) } K.ledge(g, W, y2, D, p.trim, .3, .2); K.ledge(g, W, y1 + .04, D, p.trim, .1, .12);
    for (const x of [-1.72, 0, 1.72]) K.arch(g, 0, x, y1 + .5, F, .82, 1.75, { ring: p.trim, bar: p.trim }); K.wins(g, 2, F, y1 + .6, W, 3, .52, 1.45, p.trim, { arch: 1 }); for (const f of [1, 3]) K.wins(g, f, W / 2, y1 + .6, D - .5, 2, .52, 1.45, p.trim, { arch: 1 }); K.wins(g, 2, F - .0, y0 + .7, W, 2, .5, .8, p.trim);
    [-2.4, -.86, .86, 2.4].forEach((x, i) => cloth(g, [x - .25, y2 - .05, F + .2], [x + .25, y2 - .05, F + .2], i % 3 ? 2.5 : 3.3, dye(i), { n: 2, sag: 0, fold: .05, band: C.gold }));
    for (const m of [-1, 1]) cloth(g, [m * (W / 2 + .2), y2 - .05, m * .32], [m * (W / 2 + .2), y2 - .05, m * -.32], 3.1, dye(m + 5), { n: 2, sag: 0, fold: .05, band: C.gold }); for (const [x, i] of [[.88, 2], [-.88, 6]]) cloth(g, [x + .28, y2 - .05, -F - .2], [x - .28, y2 - .05, -F - .2], 3.1, dye(i), { n: 2, sag: 0, fold: .05, band: C.gold });
    // A gable over the middle with a golden silk moth
    K.pediment(g, 0, y2 + .32, F + .2, 1.9, .85, .5, p.stucco2, p.trim); for (const m of [-1, 1]) { K.face(g, [[m * .03, y2 + .62, F + .26], [m * .42, y2 + .88, F + .26], [m * .36, y2 + .56, F + .26]], C.gold, [0, 0, 1]); K.face(g, [[m * .03, y2 + .6, F + .26], [m * .3, y2 + .5, F + .26], [m * .16, y2 + .38, F + .26]], C.gold, [0, 0, 1]) }
    // Roof, lantern tower and copper dome
    K.hip(g, { y: y2 + .2, w: W, d: D, h: 1.35, style: 'tile', color: p.tile, over: .2, knob: 0, courses: 3 });
    g.cyl(0, y2 + .7, 0, 1.02, 1.02, 1.9, 8, p.stucco2, 0); g.cyl(0, y2 + 2.5, 0, 1.2, 1.2, .16, 8, p.trim);
    for (let i = 0; i < 4; i++) K.at(g, 0, 0, 0, PI / 8 + i * PI / 2, () => K.arch(g, 0, 0, y2 + 1.4, .945, .42, .95, { ring: p.trim, seg: 4 }));
    const top = K.dome(g, 0, y2 + 2.66, 0, 1.08, 1.15, C.copper, { n: 8, seg: 3, ribs: C.copperDark, lantern: .2 });
    // Great silks swooping from the tower to gilded poles at the corners
    [[-1, 1], [1, 1], [1, -1], [-1, -1]].forEach(([u, v], i) => { const x = u * (W / 2 + .05), z = v * (F + .05); post(g, x, z, y2 + .1, y2 + 1.35, C.gold, .11); ribbon(g, [u * .8, y2 + 2.45, v * .75], [x, y2 + 1.25, z], .85, dye(i), .4, 4); cloth(g, [x - .02 * u, y2 + 1.27, z - .3], [x - .02 * u, y2 + 1.27, z + .3], .75, dye(i), { n: 2, sag: 0, fold: .04 }) });
  });
  // Steps with a length of silk rolled out to the street, and clipped trees either side
  const Zs = Z + F, h = o.H(0, 2), s = i => lerp(y0, h + .05, i / 3); for (let i = 0; i < 3; i++) g.box(0, o.base, Zs + .22 + i * .27, 2.3 - .1 * (2 - i), s(i + .5) - o.base, .28, p.trim);
  const R = [[Zs - .85, y0 + .04], [Zs + .1, y0 + .04], [Zs + .38, s(.5) + .05], [Zs + .65, s(1.5) + .05], [Zs + .92, s(2.5) + .05], [2.42, h + .06]]; for (let i = 0; i < 5; i++) { const [a, b] = R[i], [c, d] = R[i + 1]; K.shade(g, i % 2 ? .92 : 1.05, () => g.quad([-.36, d, c], [.36, d, c], [.36, b, a], [-.36, b, a], dye(0))) }
  for (const m of [-1, 1]) at(g, o, m * 2.3, 1.95, 0, () => tub(g, 0, 0, p.trim, C.leafDark));
} });

ART.add('weaver-extra', { age: 3, w: 2.2, d: 2, budget: 220, draw(g, o) {
  const { r, wood } = o, k = Math.floor(r() * 7), dye = i => DYE[(k + i) % 7], t = 2.2 + r() * .25, m = r() < .5 ? -1 : 1, z = -.35;
  for (const x of [-.95, .95]) { const y = o.H(x, z); post(g, x, z, y - .3, t + .15, wood, .11) } K.beam(g, [-1.08, t, z], [1.08, t, z], .1, wood, 1);
  for (let i = 0; i < 3; i++) cloth(g, [-.87 + i * .6, t + .06, z + .08], [-.33 + i * .6, t + .06, z + .08], [1.6, 1.25, 1.75][i], dye(i), { n: 3, sag: 0, flare: .15 });
  at(g, o, -.5 * m, .5, 0, () => vat(g, 0, 0, .4, .5, dye(1), { n: 7 }));
  at(g, o, .5 * m, .55, 0, () => { g.cyl(0, -.2, 0, .2, .3, .45, 6, C.plank, 0); g.cyl(-.05, .22, 0, .26, .1, .2, 5, dye(5)); g.cyl(.1, .3, .05, .15, .05, .2, 5, dye(3)) });
} });
}
