// Age 3 homes. Warm stucco, pale trim, painted shutters, low tile roofs. Every piece rolls its own shape, colour and
// household clutter, so a street of one kind still looks mixed. Single homes keep the narrow, varying lots of ages 1 and 2.
{
const K = ART.K, C = K.C, PI = Math.PI, lot = r => [2.4 + r() * 1.2, 2.8 + r() * 1.3], wide = r => [5.2 + r() * 1.4, 3 + r() * 1.2];
const DARK = '#54423a', LEAF = { meadow: ['#4f7d38', '#6f9a45'], autumn: ['#b5502a', '#d08a35'], snow: ['#3f6a58', '#5a8670'], heath: ['#5c7046', '#7d8a55'], gold: ['#6c8040', '#8f9a4a'], fen: ['#50663a', '#7d8a45'] };
const DOORS = ['#3f7f78', '#38658c', '#a8432f', '#5f7f3a', '#7b4a68', '#8a5632'];
// This household's colours: some paint their front bolder than the neighbours
const house = o => { const { r } = o, p = K.late(o), roll = r(), bold = pick(r, ['#e3946f', '#e8b552', '#cf7a58', '#a9c0ae', '#e9a68e']), a = r(), sh = a < .3 ? o.accent : a < .45 ? p.iron : pick(r, DOORS); if (a >= .45) r(); else { r(); r() } return { ...p, wall: roll < .3 ? bold : roll < .7 ? p.stucco : p.stucco2, sh, leaf: LEAF[o.S.clime] || LEAF.meadow, side: r() < .5 ? -1 : 1 } };
const OUT = [[0, 0, 1], [1, 0, 0], [0, 0, -1], [-1, 0, 0]];
const facet = (g, f, off, pts, h) => K.face(g, pts.map(([s, y]) => K.on(f, s, y, off)), h, OUT[f]);
// Window with sill, glazing bar and, given a colour, open shutters: 10 to 14 triangles
const win = (g, f, s, y, off, w, h, c, sh) => { g.win(f, s, y, off, w, h, c.trim); K.strip(g, f, off + .06, s, y, s, y + h, .05, c.trim); if (sh) for (const m of [-1, 1]) K.strip(g, f, off + .05, s + m * (w / 2 + .15), y - .05, s + m * (w / 2 + .15), y + h + .05, .19, sh) };
const archWin = (g, f, s, y, off, w, h, c) => K.arch(g, f, s, y, off, w, h, { ring: c.trim, bar: c.trim, t: .1 });
// Round-headed door in a pale surround, with two steps down to the street
const door = (g, o, c, x, y, F, w = .62, h = 1.2, z = 0) => { K.arch(g, 0, x, y, F, w, h, { color: c.sh, ring: c.trim }); K.strip(g, 0, F + .07, x, y, x, y + h - .05, .05, C.iron); g.box(x, o.base, F + .17, w + .4, y - o.base - .02, .34, c.trim); if (z) g.box(x, o.base, F + .3, w + .6, y * .5 - o.base, .5, c.trim) };
// Little hood over a door: a flat ledge or a small pediment
const hood = (g, x, y, F, w, c, gable) => { g.box(x, y, F + .12, w, .09, .3, c.trim); if (gable) { facet(g, 0, F + .24, [[x - w / 2, y + .09], [x + w / 2, y + .09], [x, y + .36]], c.trim); for (const m of [-1, 1]) K.face(g, [[x, y + .36, F + .24], [x, y + .36, F - .02], [x + m * w / 2, y + .09, F - .02], [x + m * w / 2, y + .09, F + .24]], c.tile, [m, 2, 0]) } };
const quoins = (g, W, D, y, H, c, faces = [0]) => K.quoins(g, W, y, D, H, c.trim, faces);
// Flared chimney like the ones over the canals
const chimney = (g, x, z, y, top, c, w = .34) => { g.box(x, y, z, w, top - y, w, c.wall); K.at(g, x, 0, z, PI / 4, () => { g.cyl(0, top, 0, w * .72, w * 1.15, .34, 4, c.wall, 0); g.cyl(0, top + .34, 0, w * 1.2, .1, .16, 4, c.tile) }); K.smoke(g, x, top + .6, z) };
// Clipped tree in a tub: ball, or cone
const tub = (g, o, c, x, z, s = 1, cone) => { const y = o.H(x, z) - .08; g.cyl(x, y, z, .15 * s, .21 * s, .36 * s, 5, C.clay); if (cone) { g.cyl(x, y + .36 * s, z, .23 * s, 0, .95 * s, 6, c.leaf[0]) } else { g.cyl(x, y + .3 * s, z, .035, .035, .34 * s, 3, C.timber, 0); g.cyl(x, y + .56 * s, z, .12 * s, .27 * s, .2 * s, 6, c.leaf[0], 0); g.cyl(x, y + .76 * s, z, .27 * s, .1 * s, .26 * s, 6, c.leaf[1]) } };
// Climber on a wall: a stem and irregular leafy patches with a few blossoms. h: how high it gets
const vine = (g, f, s, y, off, h, m, c, bloom) => { K.strip(g, f, off + .02, s, y, s + m * .08, y + h * .7, .07, C.timber); const P = (a, q, w, t, k) => facet(g, f, off + k, [[a - w, q], [a - w * .4, q - t * .8], [a + w * .7, q - t * .6], [a + w, q + t * .3], [a + w * .2, q + t], [a - w * .7, q + t * .7]], k > .05 ? c.leaf[1] : c.leaf[0]); P(s, y + h * .45, .2, h * .2, .04); P(s + m * .16, y + h * .74, .36, h * .17, .055); P(s + m * .55, y + h * .9, .4, h * .1, .045); for (const [a, q] of [[.05, .52], [.3, .78], [.6, .92], [-.05, .7]]) facet(g, f, off + .075, [[s + m * a - .06, y + h * q], [s + m * a, y + h * q - .06], [s + m * a + .06, y + h * q], [s + m * a, y + h * q + .06]], bloom) };
const flowers = (g, x, y, z, w, h, c) => { K.block(g, [x, y, z], [w / 2, 0, 0], [0, .06, 0], [0, 0, .08], C.clay, 'NV'); K.block(g, [x, y + .11, z - .01], [w / 2 - .04, 0, 0], [0, .06, 0], [0, 0, .08], h, 'NV') };
// Balcony with a thin rail, and the best rug hung over it
const balcony = (g, x, y, F, w, c, rug, d = .36) => { g.box(x, y - .1, F + d / 2, w, .1, d, c.trim); const z = F + d - .05; K.beam(g, [x - w / 2, y + .42, z], [x + w / 2, y + .42, z], .07, C.iron); for (const m of [-1, 1]) K.beam(g, [x + m * (w / 2 - .035), y + .42, F], [x + m * (w / 2 - .035), y + .42, z], .06, C.iron); const n = Math.round(w / .24); for (let i = 0; i <= n; i++) K.strip(g, 0, z, x - w / 2 + .03 + (w - .06) * i / n, y, x - w / 2 + .03 + (w - .06) * i / n, y + .42, .04, C.iron); if (rug) { const s = x + w * .2; K.block(g, [s, y + .26, z + .05], [w * .19, 0, 0], [0, .22, 0], [0, 0, .035], rug, 'NV'); K.strip(g, 0, z + .1, s - w * .19, y + .14, s + w * .19, y + .14, .07, C.gold) } };
// Painted band under the eaves: a row of diamonds
const frieze = (g, W, F, y, t, h, c, n) => { K.strip(g, 0, F + .02, -W / 2, y, W / 2, y, t, h); for (let i = 0; i < n; i++) { const s = (i + .5 - n / 2) * W / n, a = t * .38; facet(g, 0, F + .035, [[s - a * 1.5, y], [s, y - a], [s + a * 1.5, y], [s, y + a]], c) } };
// Open pavilion on posts, each opening arched by its corner pieces. nx: openings along x
const pavilion = (g, x, y, z, w, d, h, color, nx = 1) => { const t = .16, post = (a, b) => K.block(g, [x + a, y + h / 2, z + b], [t / 2, 0, 0], [0, h / 2, 0], [0, 0, t / 2], color, 'vV'), a = w / 2 - t / 2, b = d / 2 - t / 2; for (let i = 0; i <= nx; i++) for (const m of [-1, 1]) post(-a + 2 * a * i / nx, m * b); for (const m of [-1, 1]) { K.block(g, [x, y + h - .07, z + m * b], [w / 2, 0, 0], [0, .07, 0], [0, 0, t / 2], color, 'v'); K.block(g, [x + m * a, y + h - .07, z], [t / 2, 0, 0], [0, .07, 0], [0, 0, b], color, 'vnN') }
  const q = (p, u, k) => { const s = Math.min(.26, k * .3); for (const e of [-1, 1]) { const A = p(-e * k), B = p(-e * (k - s)); g.tri([A[0], y + h - .14, A[1]], [B[0], y + h - .14, B[1]], [A[0], y + h - .14 - s, A[1]], color); g.tri([A[0], y + h - .14, A[1]], [A[0], y + h - .14 - s, A[1]], [B[0], y + h - .14, B[1]], color) } }; for (const m of [-1, 1]) { for (let i = 0; i < nx; i++) q(v => [x - a + 2 * a * (i + .5) / nx + v, z + m * (b + .04)], 0, a / nx - t / 2); q(v => [x + m * (a + .04), z + v], 0, b - t / 2) } };
// Row of true arches at z, going back d. Cheap: no backs. base: where the piers start
const arches = (g, { x = 0, y, z, w, h, n, d, pier = .24, color, trim, base = y }) => { const B = w / n, R = (B - pier) / 2, sp = y + h - R - .16, top = y + h, seg = 6; for (let i = 0; i <= n; i++) { const e = i && i < n, q = x - w / 2 + i * B + (i ? i === n ? -pier / 4 : 0 : pier / 4), k = e ? pier : pier / 2; K.block(g, [q, (sp + base) / 2, z - (e ? pier : d) / 2], [k / 2, 0, 0], [0, (sp - base) / 2, 0], [0, 0, (e ? pier : d) / 2], color, 'vV'); if (trim) g.box(q, sp - .1, z - (e ? pier : d) / 2 + .02, k + .1, .11, (e ? pier : d) + .08, trim) }
  for (let i = 0; i < n; i++) { const c = x - w / 2 + (i + .5) * B, P = k => { const t = k / seg * PI; return [c - Math.cos(t) * R, sp + Math.sin(t) * R] }; for (const m of [0, 1]) { const k = m * 3, e = m ? c + B / 2 : c - B / 2, f = [0, 1, 2, 3].map(j => P(k + j)); for (let j = 0; j < 3; j++) K.face(g, [[...f[j], z], [...f[j + 1], z], [e, top, z]], color, [0, 0, 1]); K.face(g, m ? [[e, top, z], [e, sp, z], [...f[3], z]] : [[e, top, z], [e, sp, z], [...f[0], z]], color, [0, 0, 1]); K.face(g, [[e, top, z], [c, top, z], [c, sp + R, z]], color, [0, 0, 1]) } K.shade(g, .78, () => { for (let k = 0; k < seg; k++) { const p = P(k), q = P(k + 1), b = Math.min(d, .3); K.face(g, [[...p, z], [...q, z], [...q, z - b], [...p, z - b]], color, [c - (p[0] + q[0]) / 2, sp - (p[1] + q[1]) / 2 - .01, 0]) } }) }
  for (const m of [-1, 1]) K.face(g, [[x + m * w / 2, sp, z], [x + m * w / 2, sp, z - d], [x + m * w / 2, top, z - d], [x + m * w / 2, top, z]], color, [m, 0, 0]) };
const hip = (g, c, y, w, d, h, over = .24, z = 0, x = 0, courses = 2) => K.hip(g, { x, y, z, w, d, h, style: 'tile', color: c.tile, over, courses, knob: 0 });
// Turned baluster rail along x, drawn as posts and a coping
const rail = (g, x, y, z, w, c, n) => { K.block(g, [x, y + .4, z], [w / 2, 0, 0], [0, .05, 0], [0, 0, .08], c, 'V'); for (let i = 0; i <= n; i++) K.block(g, [x - w / 2 + .06 + (w - .12) * i / n, y + .18, z], [i % n ? .045 : .07, 0, 0], [0, .18, 0], [0, 0, .06], c, 'vV') };
// Washing on a line across the back
const washing = (g, x0, x1, y, z, cols) => { K.beam(g, [x0, y, z], [x1, y, z], .03, C.iron); cols.forEach((h, i) => { const a = lerp(x0, x1, (i + .2) / cols.length), b = lerp(x0, x1, (i + .85) / cols.length), l = i % 2 ? .5 : .36; for (const m of [-1, 1]) K.face(g, [[a, y, z + m * .012], [b, y, z + m * .012], [b, y - l, z + m * .012], [a, y - l, z + m * .012]], h, [0, 0, m]) }) };
const bench = (g, o, x, z, w, wood = C.plank) => { const y = o.H(x, z); g.box(x, y + .3, z, w, .07, .26, wood); for (const m of [-1, 1]) g.box(x + m * w * .36, y - .1, z, .08, .4, .2, C.timber) };
// The things standing at the foot of a home front, clear of the door
const clutter = (g, o, c, x, z, w, roll) => { if (roll < .4) tub(g, o, c, x, z, 1.05, roll < .2); else if (roll < .7) bench(g, o, x, z, Math.min(.8, w)); else { tub(g, o, c, x - .16, z, .75, 1); tub(g, o, c, x + .22, z + .04, .62) } };

// A stucco town house: hipped with a belvedere, ridged with a front gablet, or plain and broad-eaved
ART.add('ren-house', { age: 3, level: 4, size: lot, budget: 550, draw(g, o) {
  const c = house(o), { r, S } = o, kind = r(), W = o.w - .34, D = o.d - .8, z = -.12, F = D / 2, st = r() < .45 ? 3 : 2, h = Math.max(1.5, S.storey * (st > 2 ? .92 : 1.04)), y0 = .24, Y = y0 + h * st, m = c.side, n = W > 2.5 ? 3 : 2, two = r() < .5, round = r() < .4, bal = r(), climb = r(), clut = r(), fr = r(), bloom = pick(r, ['#e2607a', '#f2c14e', '#f4efe4', '#b26bb5']), rug = pick(r, ['#a8432f', '#38658c', '#7b4a68']);
  K.at(g, 0, 0, z, 0, () => {
    K.footing(g, o, W, D, y0, c.trim); if (two) { g.box(0, y0, 0, W, h, D, K.shift(c.wall, .86)); g.box(0, y0 + h, 0, W, Y - y0 - h, D, c.wall) } else g.box(0, y0, 0, W, Y - y0, D, c.wall);
    quoins(g, W, D, y0, Y - y0, c); K.ledge(g, W, y0 + h - .05, D, c.trim, .06, .11); K.ledge(g, W, Y - .16, D, c.trim, .1, .16);
    const x = m * W * (n > 2 ? 1 / 3 : .24), B = bal < .5 && st + n < 6; door(g, o, c, x, y0, F); if (!B) hood(g, x, y0 + 1.36, F, .95, c, fr < .5);
    archWin(g, 0, -x, y0 + h * .34, F, .5, h * .46, c); if (climb > .45) flowers(g, -x, y0 + h * .24, F + .09, .72, bloom, c);
    for (let i = 1; i < st; i++) for (let k = 0; k < n; k++) { const s = (k + .5 - n / 2) * W / n * .96, y = y0 + h * i; if (B && i === 1 && Math.abs(s - x) < .3) { K.arch(g, 0, s, y + .08, F, .46, h * .72, { ring: c.trim, bar: c.trim, t: .1 }); balcony(g, s, y + .06, F, Math.min(1, W / n * .98), c, rug) } else if (round && i === 1) archWin(g, 0, s, y + h * .3, F, .38, h * .5, c); else win(g, 0, s, y + h * .3, F, .36, h * .42, c, W / n > .82 && c.sh) }
    if (fr > .6 && st < 3) frieze(g, W, F, Y - .3, .2, c.tile, c.trim, 6);
    win(g, m > 0 ? 3 : 1, D * .2, y0 + h * 1.3, W / 2, .36, h * .42, c, c.sh); win(g, m > 0 ? 1 : 3, -D * .2, y0 + h * (st - .7), W / 2, .36, h * .42, c);
    win(g, 2, W * .22, y0 + h * (st - .7), F, .38, h * .42, c, c.sh); g.win(2, -W * .22, y0, F, .54, 1.05, c.sh, 0); washing(g, -W * .42, W * .3, y0 + h * 1.2, -F - .2, [C.cloth, c.sh, '#e8b552', C.cloth]);
    if (climb < .45) vine(g, 0, -m * (W / 2 - .1), 0, F, h * 1.45, m, c, bloom);
    if (kind < .38) { // belvedere to catch the evening air
      const w = Math.min(1.25, W * .52), rh = .62, by = Y + .34; hip(g, c, Y, W, D, rh, .26); g.box(-m * W * .1, Y, -D * .06, w, .36, w, c.wall); pavilion(g, -m * W * .1, by, -D * .06, w, w, .86, c.wall); g.box(-m * W * .1, by - .02, -D * .06, w + .12, .09, w + .12, c.trim); hip(g, c, by + .86, w, w, .5, .2, -D * .06, -m * W * .1); chimney(g, m * W * .32, -D * .26, Y, Y + rh + .5, c);
    } else if (kind < .72) { // ridge along the street, broken by a gablet with a round window
      const rh = Math.min(1.15, D * .36); K.roof(g, { y: Y, w: W, d: D, h: rh, ridge: 'x', style: 'tile', color: c.tile, wall: c.wall, over: .24, gable: .1, courses: 2 }); const w = Math.min(1.35, W * .56), gh = w * .42; g.box(0, Y, F - .55, w, .5, 1.1, c.wall); K.pediment(g, 0, Y + .55, F + .02, w + .1, gh, D * .5, c.wall, c.trim); archWin(g, 0, 0, Y + .02, F + .01, .36, .56, c); chimney(g, m * W * .34, -D * .2, Y, Y + rh + .5, c);
    } else { const rh = .85; hip(g, c, Y, W, D, rh, .34, 0, 0, 3); chimney(g, m * W * .28, -D * .1, Y, Y + rh + .45, c); chimney(g, -m * W * .3, -D * .22, Y, Y + rh + .15, c, .28) }
  });
  clutter(g, o, c, -m * W * .24, z + F + .3, W * .4, clut);
} });

// A shop with its goods out: under an arcade with rooms over it, under an arcade with a roof garden, or behind a great striped awning
ART.add('ren-shop', { age: 3, level: 4, size: lot, budget: 550, draw(g, o) {
  const c = house(o), { r, S } = o, kind = r(), W = o.w - .26, D = o.d - .5, z = -.05, F = D / 2, h = Math.max(1.75, S.storey * 1.06), h2 = Math.max(1.45, S.storey * .9), y0 = .16, y1 = y0 + h, m = c.side, back = .72, st = kind > .4 && kind < .7 ? 2 : r() < .4 ? 2 : 1, n = W > 2.7 ? 3 : 2, trade = Math.floor(r() * 5), clut = r(), stripe = r() < .6 ? c.sh : '#c8452f', hipped = r() < .5;
  const GOODS = [['#d29a55', '#e6c587', '#c07f3e'], ['#c8452f', '#e2a832', '#6f9a45'], ['#38658c', '#a8432f', '#e8b552'], ['#5fa392', '#c99a3f', '#b87248'], ['#7b4a68', '#f1e8d7', '#3f7f78']][trade], arcade = kind < .7, terrace = kind >= .4 && kind < .7;
  // hanging sign: loaf, apple, bolt of cloth, kettle or book, as bold shapes
  const sign = (x, y, zz) => { K.beam(g, [x, y, zz - .05], [x, y, zz + .6], .06, C.iron, 1); if (trade < 2) K.log(g, x, y - .32, zz + .34, .09, .24, 0, GOODS[0], trade ? '#c8452f' : '#e6c587', 8); else g.box(x, y - .54, zz + .34, .1, .46, trade === 3 ? .3 : .42, GOODS[0]) };
  const counter = (x, zz, w) => { const y = o.H(x, zz); g.box(x, y - .1, zz, w, .62, .36, C.plank); GOODS.forEach((q, i) => { const s = x + (i - 1) * w * .31; if (trade < 2) g.cyl(s, y + .52, zz, w * .14, w * .07, .16, 5, q); else g.box(s, y + .52, zz, w * .24, .12 + .08 * (i % 2), .26, q) }) };
  K.at(g, 0, 0, z, 0, () => {
    K.footing(g, o, W, D, y0, c.trim); const up = terrace ? D - 1 : D, uz = terrace ? -.5 : 0, UF = up / 2, Y = y1 + h2 * st;
    if (arcade) { g.box(0, y0, -back / 2, W, h, D - back, K.shift(c.wall, .9)); arches(g, { y: y0, z: F, w: W, h, n, d: back, color: c.wall, trim: c.trim }) } else g.box(0, y0, 0, W, h, D, K.shift(c.wall, .88));
    K.at(g, 0, 0, uz, 0, () => { g.box(0, y1, 0, W, h2 * st, up, c.wall); K.ledge(g, W, Y - .15, up, c.trim, .1, .15) }); if (!terrace) K.ledge(g, W, y1 - .06, D, c.trim, .06, .12);
    const sf = arcade ? F - back : F, dx = m * W * (n > 2 && arcade ? 1 / 3 : .27);
    if (arcade) { g.win(0, dx, y0, sf, .56, 1.15, c.sh, 0); g.win(0, -m * W * .2, y0 + .55, sf, W * .42, h * .42, c.trim) } else { door(g, o, c, dx, y0, F, .6, 1.2); const w = W * .46, x = -m * W * .2; g.win(0, x, y0 + .52, F, w, h * .36, c.trim); K.strip(g, 0, F + .06, x, y0 + .52, x, y0 + .52 + h * .36, .06, c.trim) }
    for (let i = 0; i < st; i++) for (let k = 0; k < n; k++) { const s = (k + .5 - n / 2) * W / n * .96, y = y1 + h2 * i; if (terrace && !i && k === (m > 0 ? 0 : n - 1)) K.arch(g, 0, s, y1 + .1, uz + UF, .5, 1.15, { ring: c.trim, bar: c.trim, t: .1 }); else win(g, 0, s, y + h2 * .32, uz + UF, .36, h2 * .42, c, W / n > .82 && c.sh) }
    for (const f of [1, 3]) win(g, f, D * .16, y1 + h2 * .32, W / 2, .36, h2 * .42, c); K.at(g, 0, 0, uz, 0, () => { win(g, 2, 0, y1 + h2 * .32, UF, .4, h2 * .42, c, c.sh) }); g.win(2, m * W * .25, y0, F, .54, 1.05, c.sh, 0);
    if (terrace) { // roof garden over the arcade, with an awning of vines at one end
      g.box(0, y1, F - .5, W, .1, 1.02, c.trim); rail(g, 0, y1 + .08, F - .06, W, c.trim, n * 2); for (const q of [-1, 1]) K.block(g, [q * (W / 2 - .07), y1 + .48, F - .5], [.08, 0, 0], [0, .05, 0], [0, 0, .42], c.trim, 'V'); K.at(g, 0, y1 + .16, 0, 0, () => { const q = { ...o, H: () => 0 }; tub(g, q, c, m * W * .3, F - .36, 1); tub(g, q, c, -m * W * .02, F - .4, .8, 1) });
      hip(g, c, Y, W, up, .7, .22, uz); chimney(g, m * W * .28, uz - up * .1, Y, Y + 1.1, c);
    } else if (arcade || hipped) { hip(g, c, Y, W, D, .85, .24, 0, 0, 3); chimney(g, m * W * .28, -D * .15, Y, Y + 1.25, c) }
    else { const rh = Math.min(1.2, W * .42); K.roof(g, { y: Y, z: -.05, w: W, d: D - .1, h: rh, ridge: 'z', style: 'tile', color: c.tile, over: .2, gable: .02, courses: 2, wall: c.wall }); K.pediment(g, 0, Y, F + .03, W + .16, rh + .16, .2, c.wall, c.trim); facet(g, 0, F + .06, Array.from({ length: 8 }, (_, i) => [Math.cos(i * PI / 4) * .2, Y + rh * .38 + Math.sin(i * PI / 4) * .2]), GOODS[1]); chimney(g, m * W * .26, -D * .2, Y, Y + rh + .4, c) }
    if (!arcade) { const N = 6, aw = W * 1.02, ya = y1 - .16, dz = .3; for (let i = 0; i < N; i++) { const s = (i + .5 - N / 2) * aw / N, q = i % 2 ? C.cloth : stripe; K.block(g, [s, ya - .16, F + dz], [aw / N / 2, 0, 0], [0, .02, .008], [0, -.15, dz], q, 'NuUV'); facet(g, 0, F + dz * 2 + .01, [[s - aw / N / 2, ya - .3], [s + aw / N / 2, ya - .3], [s + aw / N / 4, ya - .45], [s - aw / N / 4, ya - .45]], q) } for (const q of [-1, 1]) K.beam(g, [q * (aw / 2 - .05), ya - .32, F + dz * 2 - .03], [q * (aw / 2 - .05), ya - .5, F], .05, C.iron) }
  });
  sign(m * (W / 2 - .02), arcade ? y1 + .42 : y1 + .5, z + F); const cw = arcade ? W / n * .72 : W * .46; counter(arcade ? -m * W / 2 + m * W / n * .5 : -m * W * .2, z + F + (arcade ? .12 : .24), cw);
} });

// Tall homes: a merchant's tower with an open loggia under its roof, a tower beside a lower wing, or a front with a copper-capped corner turret
ART.add('ren-tall', { age: 3, level: 4, size: lot, budget: 550, draw(g, o) {
  const c = house(o), { r, S } = o, kind = r(), W = o.w - .36, D = o.d - .75, z = -.1, F = D / 2, h = Math.max(1.45, S.storey * .92), y0 = .28, m = c.side, n = W > 2.5 ? 3 : 2, bal = r() < .6, rug = pick(r, ['#a8432f', '#38658c', '#7b4a68']), clut = r(), bloom = pick(r, ['#e2607a', '#f2c14e', '#f4efe4']), dome = r() < .5, q = r() < .5;
  K.at(g, 0, 0, z, 0, () => {
    K.footing(g, o, W, D, y0, c.trim);
    if (kind < .4) { // whole front rises; the top floor is open to the breeze
      const Y = y0 + h * 3; g.box(0, y0, 0, W, Y - y0, D, c.wall); quoins(g, W, D, y0, h, c, [0, 1, 3]); for (const i of [1, 2]) K.ledge(g, W, y0 + h * i - .05, D, c.trim, .05, .1); K.ledge(g, W, Y - .1, D, c.trim, .1, .15);
      const x = m * W * .24; door(g, o, c, x, y0, F); archWin(g, 0, -x, y0 + h * .36, F, .46, h * .44, c);
      for (const i of [1, 2]) for (let k = 0; k < n; k++) { const s = (k + .5 - n / 2) * W / n * .96, y = y0 + h * i; if (i === 1) { archWin(g, 0, s, y + h * .18, F, .4, h * .62, c) } else win(g, 0, s, y + h * .32, F, .34, h * .4, c, W / n > .82 && c.sh) } if (bal) balcony(g, 0, y0 + h * 1.08, F, W * .84, c, rug, .32);
      for (const f of [1, 3]) win(g, f, 0, y0 + h * (f > 1 ? 1.32 : 2.32), W / 2, .36, h * .42, c, c.sh); win(g, 2, 0, y0 + h * 2.32, F, .36, h * .42, c, c.sh); g.win(2, 0, y0 + h * 1.3, F, .36, h * .42, c.trim);
      const lh = 1.12; g.box(0, Y + .05, -D * .1, W * .42, lh, D * .42, K.shift(c.wall, .8)); pavilion(g, 0, Y + .05, 0, W, D, lh, c.wall, n); if (r() < .5) flowers(g, 0, Y + .14, F - .02, W * .5, bloom); hip(g, c, Y + lh + .05, W, D, .75, .34, 0, 0, 3); chimney(g, m * W * .26, -D * .2, Y + lh, Y + lh + 1.05, c);
    } else if (kind < .72) { // tower and wing
      const tw = Math.max(1.3, W * .56), ww = W - tw, tx = m * (W - tw) / 2, wx = -m * tw / 2, Y = y0 + h * 4, WY = y0 + h * 2, wd = D * .9, wz = -D * .05, WF = wz + wd / 2; g.box(tx, y0, 0, tw, Y - y0, D * .86, c.wall); g.box(wx, y0, wz, ww + .02, WY - y0, wd, K.shift(c.wall, .92)); const TF = D * .43;
      K.at(g, tx, 0, 0, 0, () => { K.quoins(g, tw, y0, D * .86, Y - y0, c.trim, [0]); for (const i of [2, 3]) K.ledge(g, tw, y0 + h * i - .05, D * .86, c.trim, .05, .1); door(g, o, c, 0, y0, TF); hood(g, 0, y0 + 1.36, TF, .95, c, 1); archWin(g, 0, 0, y0 + h * 1.28, TF, .42, h * .52, c); win(g, 0, 0, y0 + h * 2.3, TF, .38, h * .44, c, c.sh); for (const f of [0, 1, 2, 3]) for (const s of [-.22, .22]) K.arch(g, f, s * (f % 2 ? D * .86 : tw), y0 + h * 3.24, (f % 2 ? tw : D * .86) / 2, .28, h * .48, { ring: c.trim, t: .08 });
        K.ledge(g, tw, Y - .08, D * .86, c.trim, .14, .16); if (dome) { const rr = Math.min(tw, D * .86) * .52; g.box(0, Y + .08, 0, tw, .16, D * .86, c.wall); K.dome(g, 0, Y + .2, 0, rr, rr * 1.02, C.copper, { n: 8, seg: 3, lantern: .16 }) } else hip(g, c, Y + .06, tw, D * .86, .85, .24, 0, 0, 3); win(g, m > 0 ? 1 : 3, 0, y0 + h * 1.3, tw / 2, .34, h * .42, c); win(g, 2, 0, y0 + h * 2.3, TF, .36, h * .42, c, c.sh) });
      if (ww > .7) win(g, 0, wx, y0 + h * 1.3, WF, .34, h * .42, c, ww > .95 && c.sh); archWin(g, 0, wx, y0 + h * .34, WF, Math.min(.42, ww * .5), h * .46, c); win(g, m > 0 ? 3 : 1, 0, y0 + h * 1.3, W / 2, .36, h * .42, c, c.sh);
      // the wing's roof is a terrace with a pergola, or a tiled lean-to against the tower
      if (q) { K.at(g, wx, 0, wz, 0, () => { g.box(0, WY, 0, ww + .1, .1, wd + .12, c.trim); rail(g, 0, WY + .1, wd / 2 - .02, ww, c.trim, 3); K.block(g, [-m * (ww / 2 - .05), WY + .5, 0], [.07, 0, 0], [0, .05, 0], [0, 0, wd / 2 - .05], c.trim, 'V'); for (const e of [-1, 1]) K.beam(g, [-m * (ww / 2 - .06), WY, e * wd * .3], [-m * (ww / 2 - .06), WY + 1.15, e * wd * .3], .08, o.wood); K.block(g, [0, WY + 1.2, 0], [ww / 2 + .04, 0, 0], [0, .05, 0], [0, 0, wd * .36], c.leaf[0]); K.block(g, [m * ww * .1, WY + 1.29, .1], [ww * .28, 0, 0], [0, .05, 0], [0, 0, wd * .2], c.leaf[1], 'V') }) }
      else { const x0 = wx + m * ww / 2, x1 = wx - m * (ww / 2 + .2), a = wz + wd / 2 + .16, b = wz - wd / 2 - .16, top = WY + ww * .62 + .1, lo = WY - .1, tile = o.snow ? '#eef3f6' : c.tile, mid = (x0 + x1) / 2, my = (top + lo) / 2; for (const [p, t, u, v, k] of [[x0, top, mid, my, tile], [mid, my + .06, x1, lo + .06, c.tile]]) { K.face(g, [[p, t, a], [p, t, b], [u, v, b], [u, v, a]], k, [0, 1, 0]); K.face(g, [[p, t, a], [u, v, a], [u, v - .1, a], [p, t - .1, a]], c.tile, [0, 0, 1]) } K.face(g, [[x1, lo + .06, a], [x1, lo + .06, b], [x1, lo - .06, b], [x1, lo - .06, a]], c.tile, [-m, 0, 0]); for (const [zz, e] of [[WF, 1], [wz - wd / 2, -1]]) K.face(g, [[x0, WY, zz], [wx - m * ww / 2, WY, zz], [x0, top - .1, zz]], c.wall, [0, 0, e]) }
      chimney(g, wx - m * ww * .15, wz - wd * .3, WY, WY + 1.5, c, .3);
    } else { // four floors with a round turret on the corner
      const Y = y0 + h * 4; g.box(0, y0, 0, W, h, D, K.shift(c.wall, .86)); g.box(0, y0 + h, 0, W, h * 3, D, c.wall); for (const i of [1, 3]) K.ledge(g, W, y0 + h * i - .05, D, c.trim, .06, .11); K.ledge(g, W, Y - .1, D, c.trim, .1, .15);
      const tr = .44, tx = -m * (W / 2 - .16), tz = F - .16, ty = Y + .75, x = m * W * .2; door(g, o, c, x, y0, F); archWin(g, 0, -m * W * .2, y0 + h * .36, F, .42, h * .44, c);
      for (const i of [1, 2, 3]) for (const s of n > 2 ? [0, .34] : [.2]) win(g, 0, m * W * s, y0 + h * (i + .3), F, .36, h * .42, c, i < 3 && c.sh); if (bal) balcony(g, m * W * (n > 2 ? .17 : .2), y0 + h * 1.1, F, n > 2 ? W * .6 : W * .44, c, rug, .3);
      g.cyl(tx, y0 + h * 1 - .45, tz, .08, tr, .62, 8, c.trim, 0); g.cyl(tx, y0 + h + .17, tz, tr, tr, ty - y0 - h - .17, 8, c.wall, 0); for (const y of [y0 + h * 2 - .05, y0 + h * 3 - .05, ty - .1]) g.cyl(tx, y, tz, tr + .05, tr + .05, .12, 8, c.trim);
      K.at(g, tx, 0, tz, -m * PI / 8, () => { for (const y of [1.3, 2.3, 3.4]) g.win(0, 0, y0 + h * y, tr * .92, .2, h * .42, c.trim) }); K.dome(g, tx, ty, tz, tr + .1, .7, C.copper, { n: 8, seg: 3 }); K.beam(g, [tx, ty + .66, tz], [tx, ty + 1.3, tz], .05, C.gold);
      for (const f of [1, 3]) win(g, f, -D * .16, y0 + h * (f > 1 ? 2.3 : 1.3), W / 2, .34, h * .42, c, c.sh); win(g, 2, W * .2, y0 + h * 2.3, F, .36, h * .42, c, c.sh); g.win(2, -W * .2, y0, F, .54, 1.05, c.sh, 0); hip(g, c, Y + .04, W, D, .95, .22, 0, 0, 3); chimney(g, m * W * .28, -D * .22, Y, Y + 1.25, c);
    }
  });
  clutter(g, o, c, -m * W * .26, z + F + .28, W * .36, clut);
} });

// Street gables: stepped, curling, or a tall neck with scrolls. Kept steep where the other homes are low
ART.add('ren-gable', { age: 3, level: 4, size: lot, budget: 550, draw(g, o) {
  const c = house(o), { r, S } = o, kind = Math.floor(r() * 3), W = o.w - .28, D = o.d - .6, z = -.1, F = D / 2, st = r() < .5 ? 3 : 2, h = Math.max(1.45, S.storey * (st > 2 ? .88 : 1)), y0 = .26, Y = y0 + h * st, m = c.side, n = W > 2.55 ? 3 : 2, warm = r(), bands = r() < .5, clut = r(), rh = W * .5 + .55, hoist = r() < .6;
  if (warm < .4) c.wall = pick(r, ['#c4694c', '#b85f48', '#cc7c58']); else r();
  K.at(g, 0, 0, z, 0, () => {
    K.footing(g, o, W, D, y0, c.trim); g.box(0, y0, 0, W, Y - y0, D, c.wall); quoins(g, W, D, y0, Y - y0, c, [0]);
    const x = m * W * .25; door(g, o, c, x, y0, F, .62, 1.22, 1); hood(g, x, y0 + 1.38, F, .92, c, 0); { const w = W * .34, wy = y0 + h * .3; g.win(0, -x, wy, F, w, h * .48, c.trim); K.strip(g, 0, F + .06, -x, wy, -x, wy + h * .48, .06, c.trim); K.strip(g, 0, F + .065, -x - w / 2, wy + h * .3, -x + w / 2, wy + h * .3, .06, c.trim) }
    for (let i = 1; i < st; i++) { const y = y0 + h * i; K.ledge(g, W, y - .05, D, c.trim, .05, .1); for (let k = 0; k < n; k++) { const s = (k + .5 - n / 2) * W / n * .96; win(g, 0, s, y + h * .24, F, .4, h * .52, c, W / n > .86 && c.sh); if (bands) K.strip(g, 0, F + .03, s - .28, y + h * .88, s + .28, y + h * .88, .1, c.sh) } }
    K.ledge(g, W, Y - .1, D, c.trim, .05, .13); K.roof(g, { y: Y, z: -.1, w: W, d: D - .2, h: rh, ridge: 'z', style: 'tile', color: c.tile, wall: c.wall, over: .2, gable: .04, courses: 3 });
    for (const f of [1, 3]) win(g, f, D * .12, y0 + h * 1.28, W / 2, .36, h * .42, c, f === 1 && c.sh); win(g, 2, 0, y0 + h * 1.28, F, .4, h * .44, c, c.sh); g.win(2, -m * W * .27, y0, F, .54, 1.05, c.sh, 0); g.win(2, 0, Y + rh * .16, F - .16, .32, .42, c.trim);
    // gable wall: front and back in the wall colour, edges in pale stone
    const a = F - .2, b = F + .05, H = rh * 1.12, P = kind === 0 ? null : kind === 1 ? [[.54, 0], [.53, .1], [.47, .2], [.385, .28], [.345, .37], [.4, .37], [.37, .48], [.29, .6], [.2, .68], [.175, .76], [.23, .76], [.2, .88], [.12, .97], [.02, 1.02]] : [[.54, 0], [.54, .1], [.44, .17], [.34, .3], [.27, .46], [.24, .62], [.24, .86]];
    if (!P) { const N = W > 2.6 ? 5 : 4; for (let i = 0; i < N; i++) { const w = (W + .14) * (1 - i / N * .9), y = Y + i * H / N, t = H / N; K.block(g, [0, y + t / 2, (a + b) / 2], [w / 2, 0, 0], [0, t / 2, 0], [0, 0, (b - a) / 2], c.wall, 'vV'); g.box(0, y + t, (a + b) / 2, w + .06, .09, b - a + .08, c.trim) } K.at(g, 0, 0, (a + b) / 2, 0, () => { g.cyl(0, Y + H + .09, 0, .1, .06, .3, 5, c.trim); g.ball(0, Y + H + .5, 0, .13, C.gold) }) }
    else { for (let i = 0; i < P.length - 1; i++) { const [u, v] = P[i], [p, q] = P[i + 1], U = u * W, Q = p * W, A = Y + v * H, B = Y + q * H; if (B > A + .001) { g.quad([-U, A, b], [U, A, b], [Q, B, b], [-Q, B, b], c.wall); g.quad([U, A, a], [-U, A, a], [-Q, B, a], [Q, B, a], c.wall) } for (const e of [-1, 1]) { K.face(g, [[e * U, A, b + .04], [e * U, A, a], [e * Q, B, a], [e * Q, B, b + .04]], c.trim, B > A + .001 ? [e, .3, 0] : [0, Q > U ? -1 : 1, 0]); if (B > A + .001) K.strip(g, 0, b + .04, e * (U - .045), A, e * (Q - .045), B + .01, .1, c.trim) } }
      const top = Y + P[P.length - 1][1] * H; if (kind === 2) { const w = W * .48 + .24; K.pediment(g, 0, top + .1, b + .05, w, w * .34, b - a + .06, c.wall, c.trim); for (const e of [-1, 1]) facet(g, 0, b + .05, Array.from({ length: 7 }, (_, i) => [e * W * .43 + Math.cos(i / 7 * 6.283) * .17, Y + .3 + Math.sin(i / 7 * 6.283) * .17]), c.trim); g.ball(0, top + .1 + w * .34 + .22, (a + b) / 2, .11, C.gold) } else { g.ball(0, top + .1, (a + b) / 2, .13, C.gold) } }
    archWin(g, 0, 0, Y + rh * .1, b, Math.min(.44, W * .2), rh * .36, c); if (hoist) { const y = Y + rh * .62; K.beam(g, [0, y, b - .1], [0, y, b + .5], .09, o.wood, 1); } else facet(g, 0, b + .05, [[-.13, Y + rh * .62], [0, Y + rh * .5], [.13, Y + rh * .62], [0, Y + rh * .74]], c.sh);
    chimney(g, -m * W * .26, -D * .2, Y, Y + rh + .3, c);
  });
  clutter(g, o, c, -m * W * .27, z + F + .3, W * .36, clut);
} });

// A town palace: rough stone below, tall arched rooms above, a great cornice, and something different on top
ART.add('ren-palazzo', { age: 3, level: 4, size: wide, budget: 900, draw(g, o) {
  const c = house(o), { r, S } = o, kind = Math.floor(r() * 3), W = o.w - .5, D = o.d - .8, z = -.12, F = D / 2, k = Math.min(1.12, Math.max(.94, S.storey / 1.65)), h1 = 1.95 * k, h2 = 1.95 * k, h3 = 1.35 * k, y0 = .3, y1 = y0 + h1, y2 = y1 + h2, Y = y2 + h3, n = 5, m = c.side, rug = pick(r, ['#a8432f', '#38658c', '#7b4a68']), rock = K.shift(c.trim, .9), clut = r(), B = W / n * .94, X = i => (i + .5 - n / 2) * B;
  K.at(g, 0, 0, z, 0, () => {
    K.footing(g, o, W + .16, D + .1, y0, C.stone); g.box(0, y0, 0, W, h1, D, rock); g.box(0, y1, 0, W, h2 + (kind === 1 ? 0 : h3), D, c.wall);
    for (const f of [0, 1, 3]) for (const q of [.26, .5, .74]) { const L = (f % 2 ? D : W) / 2; K.strip(g, f, (f % 2 ? W : D) / 2 + .012, -L, y0 + h1 * q, L, y0 + h1 * q, .05, C.stoneDark) }
    K.ledge(g, W, y1 - .06, D, c.trim, .1, .16); K.ledge(g, W, y2 - .05, D, c.trim, .06, .11); K.quoins(g, W, y1, D, h2, c.trim, [0, 1, 3]);
    // great door with the family's arms over it, and the balcony the family waves from
    K.arch(g, 0, 0, y0, F, .95, h1 * .84, { color: c.sh, ring: c.trim, t: .18 }); K.strip(g, 0, F + .07, 0, y0, 0, y0 + h1 * .82, .06, C.iron); g.box(0, o.base, F + .2, 1.6, y0 - o.base - .02, .4, c.trim); 
    for (const i of [0, 1, 3, 4]) { const w = Math.min(.42, B * .46); g.win(0, X(i), y0 + h1 * .42, F + .02, w, h1 * .32, c.trim, 1); K.strip(g, 0, F + .09, X(i), y0 + h1 * .42, X(i), y0 + h1 * .74, .05, C.iron) }
    for (let i = 0; i < n; i++) K.arch(g, 0, X(i), y1 + (i === 2 ? .14 : h2 * .26), F, .46, i === 2 ? h2 * .74 : h2 * .55, { ring: c.trim, bar: c.trim, t: .12 });
    { const w = B * 1.5, d = .45; g.box(0, y1 + .02, F + d / 2, w, .12, d, c.trim); rail(g, 0, y1 + .14, F + d - .08, w, c.trim, 6); K.block(g, [0, y1 + .34, F + d + .02], [.26, 0, 0], [0, .26, 0], [0, 0, .03], rug, 'NV'); facet(g, 0, F + d + .06, [[-.13, y1 + .34], [0, y1 + .18], [.13, y1 + .34], [0, y1 + .5]], C.gold); for (const e of [-1, 1]) { K.beam(g, [e * (B * .5), y1 + h2 * .72, F], [e * (B * .5), y1 + h2 * .92, F + .55], .05, C.iron); const f = F + .32; for (const v of [-1, 1]) K.face(g, [[e * B * .5 - .13, y1 + h2 * .82, f], [e * B * .5 + .13, y1 + h2 * .82, f], [e * B * .5 + .13, y1 + h2 * .4, f], [e * B * .5, y1 + h2 * .3, f], [e * B * .5 - .13, y1 + h2 * .4, f]].map(p => [p[0], p[1], p[2] + v * .01]), e > 0 ? c.sh : rug, [0, 0, v]) } }
    for (const f of [1, 3]) for (const s of D > 2.4 ? [-.24, .24] : [0]) win(g, f, s * D, y1 + h2 * .3, W / 2, .4, h2 * .46, c, c.sh);
    for (const s of [-.32, 0, .32]) win(g, 2, s * W, y1 + h2 * .3, F, .4, h2 * .44, c, c.sh); K.arch(g, 2, 0, y0, F, .8, 1.3, { color: c.sh, ring: c.trim }); 
    const eave = y => { g.box(0, y - .2, 0, W + .16, .1, D + .16, c.trim); g.box(0, y - .1, 0, W + .42, .13, D + .42, c.trim) };
    if (kind === 1) { // open gallery along the top floor
      g.box(0, y2, -.3, W - .3, h3, D - .9, K.shift(c.wall, .82)); pavilion(g, 0, y2 + .05, 0, W, D, h3 - .1, c.wall, 6); K.block(g, [0, y2 + .2, F - .1], [W / 2 - .1, 0, 0], [0, .16, 0], [0, 0, .05], c.trim, 'V'); eave(Y); hip(g, c, Y, W, D, .95, .32, 0, 0, 3)
    } else { for (let i = 0; i < n; i++) if (kind || i % 2 === 0) g.win(0, X(i), y2 + h3 * .3, F, .34, h3 * .36, c.trim); else facet(g, 0, F + .03, Array.from({ length: 8 }, (_, j) => [X(i) + Math.cos(j * PI / 4) * .22, y2 + h3 * .47 + Math.sin(j * PI / 4) * .22]), rug); eave(Y); hip(g, c, Y, W, D, .85, .32, 0, 0, 3);
      if (!kind) { const w = Math.min(1.5, D * .62), q = Y + .52; g.box(0, Y + .1, 0, w * 1.25, .5, w, c.wall); g.box(0, q + .02, 0, w * 1.25 + .14, .1, w + .14, c.trim); pavilion(g, 0, q + .1, 0, w * 1.25, w, .95, c.wall, 2); hip(g, c, q + 1.05, w * 1.25, w, .55, .22) }
      else for (const e of [-1, 1]) { const w = 1.05, x = e * (W / 2 - w / 2 + .02), t = Y + .85, zf = F - w / 2 + .02; g.box(x, y2, zf, w, t - y2, w, c.wall); K.at(g, x, 0, zf, 0, () => { for (const f of [0, e > 0 ? 1 : 3]) K.arch(g, f, 0, Y + .12, w / 2, .34, .56, { ring: c.trim, t: .09 }); g.box(0, t - .05, 0, w + .2, .12, w + .2, c.trim); hip(g, c, t + .05, w, w, .62, .2) }) } }
    for (const [x, q] of [[m * W * .3, -.2], [-m * W * .33, -.28]]) chimney(g, x, D * q, Y, Y + 1.25, c);
  });
  for (const e of [-1, 1]) { tub(g, o, c, e * 1.02, z + F + .3, 1.15, clut < .5); bench(g, o, e * (W / 2 - .62), z + F + .28, .95, c.trim) }
} });

// A villa in its own garden: a columned porch under a pediment, low wings either side, clipped cones along the path
ART.add('ren-villa', { age: 3, level: 4, size: wide, budget: 900, draw(g, o) {
  const c = house(o), { r, S } = o, kind = Math.floor(r() * 3), W = o.w - .5, D = o.d - 1.45, z = -.42, F = D / 2, cw = Math.min(2.7, W * .47), ww = (W - cw) / 2, h1 = Math.max(1.6, S.storey), y0 = .55, wy = y0 + h1 * 1.08, cy = y0 + h1 * 1.75, m = c.side, P = .72, wd = D * .86, clut = r(), bloom = pick(r, ['#e2607a', '#f2c14e', '#f4efe4', '#b26bb5']);
  K.at(g, 0, 0, z, 0, () => {
    K.footing(g, o, W, D, y0, c.trim); g.box(0, y0, 0, cw, cy - y0, D + .1, c.wall); const CF = F + .05;
    // wings: garden arcade one side and windows the other, or the same both sides
    for (const e of [-1, 1]) K.at(g, e * (cw + ww) / 2, 0, 0, 0, () => { const WF = wd / 2, open = kind === 1 || kind === 2 && e === m; if (open) { g.box(0, y0, -.22, ww, wy - y0, wd - .44, K.shift(c.wall, .85)); arches(g, { y: y0, z: WF, w: ww, h: wy - y0, n: 2, d: .5, pier: .2, color: c.wall, trim: c.trim }); g.win(0, 0, y0, WF - .44, .5, 1.05, c.sh, 0) } else { g.box(0, y0, 0, ww, wy - y0, wd, c.wall); for (const s of ww > 1.5 ? [-.25, .25] : [0]) archWin(g, 0, s * ww, y0 + .42, WF, .42, h1 * .56, c) }
      K.ledge(g, ww, wy - .1, wd, c.trim, .1, .14); hip(g, c, wy + .04, ww, wd, .6, .2, 0, 0, 2); win(g, e > 0 ? 1 : 3, 0, y0 + .5, ww / 2, .4, h1 * .46, c, c.sh); win(g, 2, 0, y0 + .5, WF, .4, h1 * .46, c, c.sh) });
    // porch
    const pf = CF + P, ph = h1 * 1.36, py = y0 + ph; g.box(0, o.base, CF + P / 2, cw + .06, y0 - o.base, P + .1, c.trim); for (let i = 0; i < 3; i++) g.box(0, o.base, pf + .1 + i * .15, cw * .62, y0 * (.78 - i * .26) - o.base, .17, i % 2 ? c.trim : K.shift(c.trim, .94));
    for (const q of [-1, -.36, .36, 1]) { const x = q * (cw / 2 - .13); g.cyl(x, y0, pf - .14, .13, .1, ph - .1, 7, C.marble, 0); g.box(x, y0, pf - .14, .34, .1, .34, C.marble); g.box(x, py - .16, pf - .14, .32, .12, .32, C.marble) }
    g.box(0, py - .05, CF + P / 2, cw + .08, .2, P + .06, c.trim); K.pediment(g, 0, py + .27, pf + .04, cw + .1, cw * .24, P + .06, c.wall, o.snow ? '#eef3f6' : c.trim, C.gold);
    K.arch(g, 0, 0, y0, CF, .64, h1 * .92, { color: c.sh, ring: c.trim }); for (const e of [-1, 1]) g.win(0, e * cw * .33, y0 + .4, CF, .34, h1 * .5, c.trim);
    K.ledge(g, cw, cy - .1, D + .1, c.trim, .12, .16); for (const f of [1, 3]) win(g, f, 0, wy + .32, cw / 2, .36, .5, c); for (const s of [-.28, .28]) win(g, 2, s * cw, y0 + h1 * 1.06, CF, .36, h1 * .44, c, c.sh); K.arch(g, 2, 0, y0, CF, .64, 1.3, { color: c.sh, ring: c.trim });
    if (kind !== 1) { const R = Math.min(cw, D) * .4; hip(g, c, cy + .06, cw, D + .1, .5, .22); g.cyl(0, cy + .1, 0, R, R, .72, 8, c.wall, 0); g.cyl(0, cy + .78, 0, R + .07, R + .07, .1, 8, c.trim); K.dome(g, 0, cy + .88, 0, R, R * .95, kind ? c.tile : C.copper, { n: 8, seg: 3, ribs: kind ? 0 : C.copperDark, lantern: .15 }); K.at(g, 0, 0, 0, PI / 8, () => { for (const f of [0, 1, 2, 3]) g.win(f, 0, cy + .4, R * .925, .2, .26, c.trim) }) }
    else { hip(g, c, cy + .06, cw, D + .1, .85, .26, 0, 0, 3); g.box(0, cy + .5, 0, .74, .9, .74, c.wall); K.at(g, 0, 0, 0, 0, () => { for (const f of [0, 1, 2, 3]) K.arch(g, f, 0, cy + .92, .37, .3, .4, { ring: c.trim, t: .07 }) }); hip(g, c, cy + 1.42, .74, .74, .5, .16) }
    chimney(g, m * (cw / 2 + ww * .5), -wd * .24, wy, wy + 1.3, c); 
  });
  // garden: box hedges, beds and clipped cones either side of the path
  const zf = o.d / 2 - .22; for (const e of [-1, 1]) { const a = cw * .31 + .24, b = W / 2 + .1, x = e * (a + b) / 2, L = b - a, H = (u, v) => o.H(u, v); K.block(g, [x, H(x, zf) + .1, zf], [L / 2, H(L / 2, 0), 0], [0, .16, 0], [0, 0, .09], c.leaf[0], 'V'); K.block(g, [x + e * .1, H(x, 0) + .06, zf - .28], [L / 2 - .2, H(L / 2 - .2, 0), 0], [0, .1, 0], [0, 0, .1], bloom, 'V'); for (const q of [a + .05, b - .08]) { const u = e * q; g.cyl(u, H(u, 0) - .06, zf, .2, 0, 1, 6, c.leaf[1]) } }
} });
}
