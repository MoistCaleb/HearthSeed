// The Printers: a press shop with its press under a lean-to, a printing house with a loft full of drying sheets, then the great
// publisher under a giant open book. All three share honey-brown presses, ink-blue paintwork, white sheets and a big letter A.
{
const K = ART.K, C = K.C, PI = Math.PI, INK = '#33457f', PAPER = '#fdf7e8', PRINT = '#5a5c70', RED = '#c9432f', OAK = '#a8713d', OAKD = '#7d5029', DARK = '#3a3134';
// A fat letter A on a front wall, centred on x, foot at y. 6 triangles
const letter = (g, x, y, off, h, color, t = h * .2) => { const a = h * .4; K.strip(g, 0, off, x - a, y, x - t * .1, y + h, t, color); K.strip(g, 0, off, x + a, y, x + t * .1, y + h, t, color); K.strip(g, 0, off + .015, x - a * .62, y + h * .33, x + a * .62, y + h * .33, t * .8, color) };
// A hanging sheet facing +z, top edge at y, seen from both sides. sw: how far the wind has it. mark 0 blank, 1 printed in front, 2 both sides
const sheet = (g, x, y, z, w, h, sw = 0, mark = 0, red = 0) => { const P = (u, v, o) => [x + u * w, y - v * h, z + v * v * sw + o], q = (a, v0, b, v1, o, c) => o >= 0 ? g.quad(P(a, v1, o), P(b, v1, o), P(b, v0, o), P(a, v0, o), c) : g.quad(P(b, v1, o), P(a, v1, o), P(a, v0, o), P(b, v0, o), c);
  q(-.5, 0, .5, 1, 0, PAPER); q(-.5, 0, .5, 1, -.004, PAPER); for (const o of mark ? mark > 1 ? [.025, -.03] : [.025] : []) { q(-.34, .14, .34, .3, o, red ? RED : INK); q(-.34, .42, .34, .82, o, '#a5a3a8') } };
const line = (g, a, b, h = '#cdb98f') => K.beam(g, a, b, .035, h);
// A wrapped ream or a pile of printed sheets
const ream = (g, x, z, y, w, h, d, a, wrap) => { g.box(x, y, z, w, h, d, PAPER, a); if (wrap) g.box(x, y - .005, z, w * .32, h + .025, d + .03, wrap, a) };
// The wooden screw press, facing +z with its bed run out towards the street. About 1 wide, 2.05 high, bed from z -.55 to 1.2
const press = (g, x, y, z, s, side = 1, lite = 0, wood = OAK) => { const B = (X, Y, Z, w, h, d, c) => g.box(x + X * s, y + Y * s, z + Z * s, w * s, h * s, d * s, c), V = (X, Y, Z) => [x + X * s, y + Y * s, z + Z * s];
  for (const m of [-1, 1]) { B(m * .56, 0, 0, .24, .13, .95, OAKD); B(m * .56, .13, 0, .2, 1.72, .34, wood) }
  B(0, 1.5, 0, 1, .22, .28, wood); B(0, 1.82, 0, 1.5, .18, .5, OAKD); if (!lite) { B(0, 2, 0, 1.2, .1, .34, INK); B(0, .42, 0, .96, .16, .26, OAKD); B(0, 1.18, 0, .27, .15, .27, C.iron) }
  g.cyl(x, y + 1.02 * s, z, .1 * s, .1 * s, .5 * s, lite ? 4 : 6, C.brass, 0); K.beam(g, V(0, 1.25, 0), V(side * .5, 1.3, .8), .08 * s, OAKD, 1);
  B(0, .9, .02, .66, .13, .52, OAKD);
  B(0, .6, .32, .7, .1, 1.76, wood); B(0, 0, 1.06, .56, .6, .14, OAKD); B(0, .7, .72, .62, .09, .72, C.iron); g.quad(V(-.25, .81, 1.02), V(.25, .81, 1.02), V(.25, .81, .42), V(-.25, .81, .42), PAPER);
  // the paper frame, hinged up at the front end
  K.block(g, V(0, 1.02, 1.32), [.31 * s, 0, 0], [0, .31 * s, .15 * s], [0, -.02 * s, .035 * s], INK, 'V'); const f = (u, v, n) => V(u, 1.02 + v * .31 - n * .05, 1.32 + v * .15 + n * .095); g.quad(f(-.23, -.75, .62), f(.23, -.75, .62), f(.23, .8, .62), f(-.23, .8, .62), PAPER); K.face(g, [f(-.24, -.8, -.6), f(.24, -.8, -.6), f(.24, .8, -.6), f(-.24, .8, -.6)], PAPER, [0, .4, -1]); K.face(g, [f(-.15, .15, .8), f(.15, .15, .8), f(.15, .55, .8), f(-.15, .55, .8)], RED, [0, 0, 1]); K.face(g, [f(-.15, -.5, .8), f(.15, -.5, .8), f(.15, 0, .8), f(-.15, 0, .8)], PRINT, [0, 0, 1]) };
// Striped cloth awning on a wall facing +z, dropping towards the street
const awning = (g, x, y, z, w, out, n, c = INK) => { for (let i = 0; i < n; i++) { const e = w / n / 2, u = x - w / 2 + e * (2 * i + 1), h = i % 2 ? PAPER : c; g.quad([u - e, y - .42, z + out], [u + e, y - .42, z + out], [u + e, y, z], [u - e, y, z], h); g.quad([u + e, y - .44, z + out], [u - e, y - .44, z + out], [u - e, y - .02, z], [u + e, y - .02, z], K.shift(h, .8)); g.tri([u - e, y - .42, z + out], [u, y - .66, z + out + .02], [u + e, y - .42, z + out], h) } };
const inkpot = (g, x, z, y, s = 1) => { g.cyl(x, y, z, .24 * s, .27 * s, .4 * s, 7, OAKD, 0); g.cyl(x, y + .4 * s, z, .21 * s, .21 * s, .02, 7, '#20243a'); g.cyl(x, y + .18 * s, z, .28 * s, .28 * s, .07 * s, 7, C.iron, 0) };
const slab = (g, o, x, z, w, d, c, t = .1) => { const y = Math.max(o.H(x - w / 2, z), o.H(x + w / 2, z)) + t; g.box(x, o.base, z, w, y - o.base, d, c); return y };

// ---- 1: gable to the street with a great A hung on it, and the press busy under the lean-to
ART.add('printer-1', { age: 3, w: 5, d: 5, budget: 1200, draw(g, o) {
  const { r } = o, p = K.late(o), m = r() < .5 ? 1 : -1, W = 2.75, D = 3.7, cx = -m * .92, cz = -.45, y = .25, H = 2.35, h = 2.15, zf = cz + D / 2;
  K.at(g, cx, 0, cz, 0, () => {
    K.footing(g, o, W, D, y, o.stone); g.box(0, y, 0, W, H, D, p.stucco); K.quoins(g, W, y, D, H, p.trim, [0, m > 0 ? 3 : 1]);
    K.roof(g, { y: y + H, w: W, d: D, h, style: 'tile', color: p.tile, wall: p.stucco2, over: .3, gable: .26 });
    K.strip(g, 0, D / 2 + .03, -W / 2, y + H, W / 2, y + H, .16, o.wood); K.strip(g, 2, D / 2 + .03, -W / 2, y + H, W / 2, y + H, .16, o.wood);
    K.arch(g, 0, m * .62, y, D / 2, .72, 1.45, { color: INK, ring: p.trim }); K.strip(g, 0, D / 2 + .08, m * .62, y, m * .62, y + 1.42, .04, DARK);
    K.arch(g, 0, -m * .5, y + .62, D / 2, .85, 1.05, { ring: p.trim, bar: INK }); g.box(-m * .5, y + .5, D / 2 + .12, 1.15, .1, .3, p.trim);
    for (const [a, q] of [[-.75, .16], [-.42, .24], [-.15, .12]]) g.box(m * a, y + .6, D / 2 + .15, .2, q, .2, q > .2 ? RED : PAPER);
    for (const f of [m > 0 ? 3 : 1]) K.wins(g, f, W / 2, y + .8, D, 2, .5, .75, p.trim, { shut: INK });
    K.wins(g, 2, D / 2, y + .75, W, 2, .5, .8, p.trim, { arch: 1 }); g.win(2, 0, y + H + .5, D / 2, .45, .5, p.trim);
    // the sign: one printed page as big as a door
    K.block(g, [0, y + H + .72, D / 2 + .16], [.52, 0, 0], [0, .6, 0], [0, 0, .06], PAPER, 'N'); K.block(g, [0, y + H + .72, D / 2 + .1], [.6, 0, 0], [0, .68, 0], [0, 0, .05], INK, 'N'); letter(g, 0, y + H + .32, D / 2 + .25, .8, RED, .19);
    K.chimney(g, -m * .8, -1.1, y + H, y + H + h + .35, p.trim, .44);
  });
  // lean-to: tiles on oak posts, open to the street and the side
  const x0 = cx + m * W / 2, x1 = m * 2.38, xm = (x0 + x1) / 2, w = Math.abs(x1 - x0), zb = -2.2, z1 = .62, yt = slab(g, o, xm + m * .02, -.1, w - .04, 4.7, p.trim, .12);
  for (const z of [zb + .1, z1 - .1]) g.box(x1 - m * .12, yt, z, .2, 2.3 - yt, .2, o.wood); K.beam(g, [x1 - m * .12, 2.3, zb], [x1 - m * .12, 2.3, z1], .2, o.wood, 1); K.beam(g, [x0, 2.72, z1 - .1], [x1, 2.36, z1 - .1], .14, o.wood);
  g.box(xm, yt, zb + .06, w - .1, 2.3 - yt, .12, p.stucco2);
  { const X0 = x0 - m * .3, run = w + .55, drop = .85, k = Math.hypot(run, drop), L = k / 6 + .03; for (let i = 0; i < 3; i++) { const t = (i + .5) / 3; K.shade(g, i % 2 ? .93 : 1.03, () => K.block(g, [X0 + m * run * t, 3.16 - drop * t - i * .035, (zb + z1) / 2], [m * run / k * L, -drop / k * L, 0], [m * .02, .045, 0], [0, 0, (z1 - zb) / 2 + .18], o.snow && i < 2 ? '#eef3f6' : p.tile)) } }
  press(g, xm - m * .06, yt, 1.05, .98, m);
  // sheets drying down the open side and paper stacked behind the press
  line(g, [x1 - m * .12, 1.95, zb + .1], [x1 - m * .12, 1.95, z1 - .1]); K.at(g, x1 - m * .12, 0, 0, m * PI / 2, () => { for (let i = 0; i < 3; i++) sheet(g, m * (1.7 - i * .7), 1.95, 0, .5, .72, .07 - r() * .14, 1, i === 1) });
  ream(g, xm, -1.55, yt, .75, .5, .6, .1, INK); ream(g, xm + .1, -1.5, yt + .52, .6, .3, .45, -.15, RED);
  // front yard: flagstones, the ink barrel and a bale ready to go
  const s = slab(g, o, cx + m * .62, zf + .45, 1.1, .9, p.trim, .08); const yl = o.H(-m * 1.85, 1.95); g.box(-m * 1.75, yl - .25, 2, 1.1, .4, .62, C.plank); ream(g, -m * 1.95, 2, yl + .15, .5, .42, .46, .08, INK); ream(g, -m * 1.42, 2, yl + .15, .38, .26, .4, -.1, RED); inkpot(g, -m * .72, 2.12, o.H(-m * .72, 2.12) - .06, 1.05);
} });

// ---- 2: the printing house, its open top floor hung with sheets, the press in a porch below
ART.add('printer-2', { age: 3, w: 5, d: 5, budget: 1200, draw(g, o) {
  const { r } = o, p = K.late(o), m = r() < .5 ? 1 : -1, W = 4.5, D = 3.2, cz = -.75, y = .3, H1 = 2.35, H2 = 1.6, L = 1.85, zf = cz + D / 2, y1 = y + H1, y2 = y1 + H2, y3 = y2 + L;
  K.at(g, 0, 0, cz, 0, () => {
    K.footing(g, o, W, D, y, o.stone); g.box(0, y, 0, W, H1 + H2, D, p.stucco); K.quoins(g, W, y, D, H1 + H2, p.trim, [0, 1, 2, 3]); K.ledge(g, W, y1 - .07, D, p.trim, .1); K.ledge(g, W, y2 - .06, D, o.wood, .2, .2);
    // the loft: posts, rail and rows of sheets
    const T = y2 + .14, px = W / 2 - .02, pz = D / 2 - .02; for (const a of [-1, -.34, .34, 1]) for (const b of [-1, 1]) g.box(a * px, T, b * pz, .17, y3 - T, .17, o.wood); for (const a of [-1, 1]) { g.box(a * px, T, 0, .17, y3 - T, .17, o.wood); K.beam(g, [a * px, T + .42, -pz], [a * px, T + .42, pz], .1, INK) } for (const b of [-1, 1]) K.beam(g, [-px, T + .42, b * pz], [px, T + .42, b * pz], .1, INK);
    g.box(0, y3 - .12, 0, W + .16, .16, D + .16, o.wood);
    const row = [-1.87, -1.12, -.375, .375, 1.12, 1.87]; for (const [j, a] of [[0, 0], [1, 0], [2, PI]]) K.at(g, 0, 0, 0, a, () => row.forEach((x, i) => { const q = r(); if (j === 1 && i % 2) return; sheet(g, x, y3 - .1, j === 1 ? 0 : D / 2 + .13, .54, 1.16 + q * .16, .04 + q * .14, j === 1 ? 0 : 1, i % 3 === 1) }));
    for (const s of [-1, 1]) K.at(g, s * (W / 2 + .12), 0, 0, s * PI / 2, () => { for (const u of [-1.1, -.42, .42, 1.1]) sheet(g, u, y3 - .1, 0, .5, 1.2 + u * .05, .08 + .04 * u, 1, u === .42) });
    K.roof(g, { y: y3, w: W, d: D, h: 1.75, ridge: 'x', style: 'tile', color: p.tile, wall: p.stucco2, wood: o.wood, over: .24, gable: .24 });
    K.chimney(g, -m * 1.5, -.75, y3 + .7, y3 + 2.1, p.trim, .46);
    K.wins(g, 0, D / 2, y1 + .42, W, 4, .5, .85, p.trim, { arch: 1 }); K.wins(g, 2, D / 2, y1 + .42, W, 3, .5, .85, p.trim, { arch: 1 }); for (const f of [1, 3]) K.wins(g, f, W / 2, y1 + .42, D, 2, .5, .8, p.trim, { shut: INK });
    K.arch(g, 2, m * .9, y, D / 2, .85, 1.55, { color: INK, ring: p.trim }); g.win(2, -m * .9, y + .75, D / 2, .6, .75, p.trim);
    // front: a dark workshop arch behind the press, the shop window beside it
    K.arch(g, 0, m * .9, y, D / 2, 1.85, 2.05, { color: DARK, ring: p.trim }); K.arch(g, 0, -m * 1.45, y, D / 2, .72, 1.5, { color: INK, ring: p.trim });
    // hoist beam and a bale of paper going up to the loft
    const hx = m * (W / 2); K.beam(g, [hx - m * .3, y3 - .2, -.8], [hx + m * .58, y3 - .2, -.8], .15, o.wood, 1);
  });
  // the press on the front step under a striped awning
  const px = m * .9, z1 = 2.35, yt = slab(g, o, 0, (zf + 2.4) / 2, 4.5, 2.4 - zf, p.trim, .14);
  awning(g, px, 2.95, zf + .04, 2.4, .72, 7); press(g, px, yt, 1.3, .95, m);
  // swinging sign over the door
  const sx = -m * 1.45; K.beam(g, [sx, 2.62, zf], [sx, 2.62, zf + .95], .1, o.wood, 1); K.at(g, sx, 0, zf + .55, .5, () => { K.block(g, [0, 2.12, 0], [.36, 0, 0], [0, .42, 0], [0, 0, .06], INK); g.box(0, 1.78, 0, .58, .68, .17, PAPER); letter(g, 0, 1.87, .11, .48, RED, .12); K.at(g, 0, 0, 0, PI, () => letter(g, 0, 1.87, .11, .48, RED, .12)) });
  ream(g, -m * .72, 1.95, yt, .55, .55, .5, .1, INK); ream(g, -m * .75, 1.95, yt + .56, .42, .25, .4, -.2, RED); inkpot(g, -m * 2, 1.95, yt, 1);
} });

// A giant open book facing +z, spine foot at (x, y, z), each page w × h. Printed on both sides
const book = (g, x, y, z, w, h) => { for (const s of [-1, 1]) K.at(g, x, y, z, -s * .3, () => { const c = s * w / 2; g.box(c, 0, -.08, w + .1, h, .12, INK); g.box(c, 0, -.08, w + .1, .001, .3, INK); K.block(g, [c - s * .02, h / 2 + .02, .06], [w / 2 - .05, 0, 0], [0, h / 2 - .08, 0], [0, 0, .09], PAPER, 'N');
  if (s < 0) { letter(g, c - .02, h * .3, .18, h * .52, RED, h * .13); K.strip(g, 0, .18, c - w * .32, h * .17, c + w * .32, h * .17, .07, PRINT) } else for (let i = 0; i < 5; i++) K.strip(g, 0, .18, c - w * .34, h * (.82 - i * .155), c + w * (i === 4 ? .08 : .34), h * (.82 - i * .155), .085, i ? PRINT : INK);
  K.strip(g, 2, .16, -c - w * .36, h * .2, -c + w * .36, h * .2, .09, C.gold); K.strip(g, 2, .16, -c - w * .36, h * .8, -c + w * .36, h * .8, .09, C.gold) }); g.box(x, y - .02, z - .1, .2, h + .06, .2, C.gold) };
// A quill standing nib down, leaning, seen from both sides
const quill = (g, x, y, z, h, lean) => { const P = (u, v, o = 0) => [x + lean * v * h + u * h, y + v * h, z + o], w = Math.sign(lean); K.beam(g, P(0, 0), P(0, .99), .075, C.gold, 1); for (const d of [1, -1]) { K.face(g, [P(0, .3), P(-w * .15, .46), P(-w * .17, .78), P(w * .03, 1.06)], PAPER, [0, 0, d]); K.face(g, [P(0, .3), P(w * .1, .42), P(w * .12, .8), P(w * .03, 1.06)], '#dfe4ee', [0, 0, d]) } };

// ---- 3: the publisher, best in the land
ART.add('printer-3', { age: 3, w: 5, d: 5, budget: 1200, draw(g, o) {
  const { r } = o, p = K.late(o), m = r() < .5 ? 1 : -1, W = 4.6, D = 3.4, cz = -.7, y = .3, H1 = 2.7, H2 = 1.9, H3 = 1.45, zf = cz + D / 2, y1 = y + H1, y2 = y1 + H2, y3 = y2 + H3, hw = D / 2;
  K.at(g, 0, 0, cz, 0, () => {
    K.footing(g, o, W, D, y, o.stone); g.box(0, y, 0, W, H1, D, p.trim); g.box(0, y1, 0, W - .1, H2 + H3, D - .1, p.stucco); K.quoins(g, W - .1, y1, D - .1, H2 + H3, p.trim, [0, 1, 2, 3]);
    K.ledge(g, W, y1 - .08, D, p.trim, .14, .16); K.ledge(g, W - .1, y2 - .05, D - .1, p.trim, .08, .12); K.ledge(g, W, y3 - .06, D, p.trim, .2, .2);
    K.mansard(g, { y: y3 + .14, w: W, d: D, h: 1.35, color: p.tile, trim: p.trim, inset: .75 });
    // big press-room arch in the middle, shop windows under awnings either side
    K.arch(g, 0, 0, y, hw, 1.75, 2.35, { color: DARK, ring: p.stucco2, t: .16 }); for (const s of [-1, 1]) { K.arch(g, 0, s * 1.6, y + .5, hw, .8, 1.5, { ring: INK, bar: INK }); awning(g, s * 1.6, y + 2.4, hw + .03, 1.15, .5, 5) }
    K.wins(g, 0, hw - .05, y1 + .4, W, 3, .62, 1.15, p.trim, { arch: 1, bar: INK }); for (const f of [1, 3]) { K.wins(g, f, W / 2 - .05, y1 + .4, D, 2, .55, 1.05, p.trim, { arch: 1 }); K.wins(g, f, W / 2 - .05, y2 + .35, D, 2, .5, .65, p.trim, { shut: INK }); K.arch(g, f, 0, y + .6, W / 2, .8, 1.3, { ring: INK }) }
    K.wins(g, 0, hw - .05, y2 + .35, W, 3, .5, .65, p.trim); K.wins(g, 2, hw - .05, y2 + .35, W, 3, .5, .65, p.trim); g.win(2, -.9, y + .8, hw, .8, .95, p.stucco2); K.wins(g, 2, hw - .05, y1 + .4, W, 3, .55, 1.05, p.trim, { arch: 1 }); K.arch(g, 2, m * 1, y, hw, .95, 1.75, { color: INK, ring: p.stucco2 });
    // long ink-blue banners with a golden A
    for (const s of [-1, 1]) { const x = s * .77; K.block(g, [x, y2 + .15, hw + .1], [.22, 0, 0], [0, .92, 0], [0, 0, .04], INK, 'N'); g.tri([x - .22, y2 - .77, hw + .14], [x, y2 - 1.02, hw + .14], [x + .22, y2 - .77, hw + .14], INK); letter(g, x, y2 + .2, hw + .165, .42, C.gold, .11); K.strip(g, 0, hw + .165, x - .13, y2 - .2, x + .13, y2 - .2, .08, C.gold) }
    // the sign everyone knows: a giant open book on the cornice, with its quill
    g.box(0, y3 + .1, hw - .22, 2.5, .3, .62, p.trim); book(g, 0, y3 + .42, hw - .38, 1.34, 1.7); quill(g, m * .8, y3 + .5, hw - .8, 2.85, m * .3);
    g.cyl(-m * .55, y3 + 1.4, -.45, .56, .56, .55, 8, p.trim, 0); K.dome(g, -m * .55, y3 + 1.95, -.45, .66, .7, C.copper, { n: 8, seg: 3, lantern: .15 });
    // sheets drying on the back wall, strung from window to window
    line(g, [-W / 2, y2 + .02, -hw - .32], [W / 2, y2 + .02, -hw - .32]); for (const s of [-1, 1]) K.beam(g, [s * W / 2 * .98, y2, -hw], [s * W / 2 * .98, y2, -hw - .4], .1, o.wood, 1); K.at(g, 0, 0, -hw - .32, PI, () => { for (let i = 0; i < 5; i++) sheet(g, -1.7 + i * .85, y2, 0, .52, .72, .06, 1, i % 2) });
    K.chimney(g, m * 1.3, -.8, y3 + .4, y3 + 2.05, p.trim, .48);
  });
  const yt = slab(g, o, 0, (zf + 2.45) / 2, 4.7, 2.45 - zf, p.trim, .14); press(g, 0, yt, 1.27, 1.02, m);
  for (const s of [-1, 1]) { ream(g, s * 1.75, 1.75, yt, .6, s === m ? .62 : .36, .5, s * .12, INK); ream(g, s * 1.72, 1.75, yt + (s === m ? .64 : .38), .44, .26, .38, -.2, RED) }
} });

// ---- a small press on the pavement, printing the news as you wait
ART.add('printer-extra', { age: 3, w: 2, d: 1.8, budget: 220, draw(g, o) {
  const { r } = o, m = r() < .5 ? 1 : -1, x = -m * .38, y = slab(g, o, 0, 0, 1.9, 1.7, o.stone, .08); press(g, x, y, -.28, .78, -m, 1);
  const X = m * .82, Z = .45; g.box(X, y, -.6, .11, 1.62, .11, INK); g.box(X, y, .72, .11, 1.62, .11, INK); K.beam(g, [X, y + 1.55, -.66], [X, y + 1.55, .78], .08, INK, 1);
  K.at(g, X, 0, .06, m * PI / 2, () => { sheet(g, -.31, y + 1.52, 0, .5, .72, .08, 2, 0); sheet(g, .31, y + 1.52, 0, .5, .72, -.06, 2, 1) }); ream(g, m * .4, .5, y, .4, .3, .34, .15);
} });
}
