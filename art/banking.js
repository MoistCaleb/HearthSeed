// The Banking house: a merchants' exchange, the bankers' own palace, the mint, a strongroom tower and a fountain of coins.
// Marble, warm stucco and a great deal of gold leaf.
{
const K = ART.K, C = K.C, PI = Math.PI, GOLD = '#f0bd3e', GOLDDK = '#c98f2c', SNOW = '#eef3f6';
// A coin standing on edge, facing +z (n * 4 + 2 triangles or so). back: also finish the other side
const coin = (g, x, y, z, r, t = .12, n = 12) => {
  const P = (i, q, zz) => { const a = i / n * PI * 2; return [x + Math.cos(a) * q, y + Math.sin(a) * q, zz] }, R = (q, zz) => Array.from({ length: n }, (_, i) => P(i, q, zz));
  for (let i = 0; i < n; i++) g.quad(P(i, r, z - t / 2), P(i + 1, r, z - t / 2), P(i + 1, r, z + t / 2), P(i, r, z + t / 2), GOLDDK);
  for (const m of [1, -1]) { K.face(g, R(r, z + m * t / 2), GOLD, [0, 0, m]); const f = m * (t / 2 + .025), c = r * .42; K.face(g, [[x - c, y, z + f], [x, y + c * 1.25, z + f], [x + c, y, z + f], [x, y - c * 1.25, z + f]], GOLDDK, [0, 0, m]) }
};
// Pile of coins, slightly crooked: 19 triangles a stack
const stack = (g, x, y, z, h, r = .15) => { g.cyl(x, y, z, r, r, h * .5, 6, GOLDDK, 0); g.cyl(x + .02, y + h * .5, z - .02, r * 1.04, r * 1.04, h * .5, 6, GOLD) };
// Iron-bound chest, open and brimming. Opens towards +z
const chest = (g, x, y, z, a, wood, s = 1) => K.at(g, x, y, z, a, () => { g.box(0, 0, 0, .8 * s, .42 * s, .5 * s, wood); g.cyl(0, .38 * s, .02, .3 * s, .1 * s, .22 * s, 5, GOLD); K.block(g, [0, .62 * s, -.3 * s], [.4 * s, 0, 0], [0, .22 * s, -.07 * s], [0, .02, .05 * s], wood); for (const m of [-1, 1]) K.strip(g, 0, .27 * s, m * .24 * s, 0, m * .24 * s, .42 * s, .09 * s, C.brass) });
// Flat-fronted ornamental gable with curved shoulders. pts: [half width, height] from the bottom up; edges get the trim colour
const gable = (g, x, y, z, t, pts, color, trim) => { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = pts[i], [c, d] = pts[i + 1]; if (d > b) for (const m of [1, -1]) K.face(g, (c < .02 ? [[-a, b], [a, b], [0, d]] : [[-a, b], [a, b], [c, d], [-c, d]]).map(p => [x + p[0], y + p[1], z + (m > 0 ? 0 : -t)]), color, [0, 0, m]); for (const m of [-1, 1]) K.face(g, [[x + m * a, y + b, z + .06], [x + m * c, y + d, z + .06], [x + m * c, y + d, z - t - .06], [x + m * a, y + b, z - t - .06]], trim, [m * (d - b), Math.abs(a - c) + .001, 0]) } };
const disc = (g, f, s, y, off, r, h, n = 8) => K.face(g, Array.from({ length: n }, (_, i) => K.on(f, s + Math.cos(i / n * PI * 2 + .39) * r, y + Math.sin(i / n * PI * 2 + .39) * r, off)), h, K.on(f, 0, 0, 1));
// Two-sided pennant on a pole
const flag = (g, x, y, z, h, color, s = 1, l = .75) => { g.cyl(x, y, z, .045, .03, h, 4, GOLDDK, 0); const a = [x, y + h, z], b = [x, y + h - .42, z], c = [x + s * l, y + h - .25, z + .12]; g.tri(a, b, c, color); g.tri(c, b, a, color) };
// Striped awning on a wall facing +z
const awning = (g, x, y, z, w, out, drop, color, n = 5) => { for (let i = 0; i < n; i++) { const a = x - w / 2 + w * i / n, b = a + w / n, h = i % 2 ? C.cloth : color, y1 = y - drop; g.quad([a, y1, z + out], [b, y1, z + out], [b, y, z], [a, y, z], K.snow ? SNOW : h); g.quad([a, y, z], [b, y, z], [b, y1, z + out], [a, y1, z + out], h); g.quad([a, y1 - .16, z + out], [b, y1 - .16, z + out], [b, y1, z + out], [a, y1, z + out], h) } };
// Great gilded balance. y: foot of the post
const scales = (g, x, y, z, h, tilt = .1) => { const L = h * .62; g.cyl(x, y, z, h * .1, h * .045, h, 6, GOLD, 0); g.cyl(x, y + h, z, h * .1, 0, h * .24, 5, GOLD, 0); K.beam(g, [x - L, y + h * (.9 + tilt), z], [x + L, y + h * (.9 - tilt), z], h * .08, GOLD, 1); for (const m of [-1, 1]) { const px = x + m * L, py = y + h * (.9 - m * tilt), r = h * .27, q = py - h * .5; for (const n of [-1, 1]) K.beam(g, [px, py, z], [px + n * r * .85, q + .06, z], h * .035, GOLDDK); g.cyl(px, q - h * .1, z, r * .4, r, h * .14, 6, GOLD); if (m > 0) g.cyl(px, q + h * .04, z, r * .7, r * .3, h * .12, 5, GOLDDK) } };
// Sitting gilt lion facing +z on a marble block
const lion = (g, x, y, z, base, trim) => { g.box(x, base, z, .56, y + .5 - base, .95, trim); y += .5; K.beam(g, [x, y + .16, z - .3], [x, y + .5, z + .12], .34, GOLD, 1); g.box(x, y, z - .25, .42, .3, .4, GOLD); for (const m of [-1, 1]) g.box(x + m * .12, y, z + .27, .12, .4, .14, GOLD); g.cyl(x, y + .42, z + .16, .29, .2, .42, 6, GOLDDK); g.box(x, y + .52, z + .36, .22, .22, .22, GOLD) };

ART.add('exchange', { age: 3, w: 9, d: 7, budget: 1600, draw(g, o) {
  const p = K.late(o), { r, wood } = o, sd = r() < .5 ? -1 : 1, hx = -sd * 1.1, W = 6.5, F = 2.5, B = -3.15, fl = .3, y1 = 2.95, h2 = 2.35, y2 = y1 + h2, zc = (F + B) / 2, D = F - B, tilt = r() < .5 ? .1 : -.1, th = 8.4 + r() * .7, cols = [p.tile, '#3f7f9c', GOLD, p.iron, '#b8433a'];
  g.box(0, o.base, .1, 8.8, fl - o.base, 6.7, p.trim); g.box(hx, o.base, 3.1, 6.1, .15 - o.base, .8, o.stone);
  K.at(g, hx, 0, 0, 0, () => {
    // trading floor behind an open arcade that turns the corner
    const bd = D - 1.35; g.box(0, fl, B + bd / 2, W, y1 - fl, bd, p.stucco2);
    K.arcade(g, { y: fl, z: F, w: W, h: y1 - fl - .1, n: 5, d: .4, pier: .32, color: p.trim }); K.arcade(g, { x: -sd * W / 2, y: fl, z: F - .88, a: -sd * PI / 2, w: 1.75, h: y1 - fl - .1, n: 1, d: .3, pier: .4, color: p.trim });
    for (const i of [-1, 0, 1]) K.arch(g, 0, i * 2.6, fl, B + bd, .95, 1.9, { color: i ? null : wood, ring: p.trim });
    for (const i of [-2, 0, 2]) awning(g, i * 1.3, 2.36, F + .02, 1.24, .7, .42, i ? p.tile : p.iron, 5);
    // floor of rooms above
    K.at(g, 0, 0, zc, 0, () => {
      g.box(0, y1, 0, W, h2, D, p.stucco); K.ledge(g, W, y1 - .02, D, p.trim, .12, .16); K.ledge(g, W, y2 - .05, D, p.trim, .28, .2); K.ledge(g, W, y2 - .2, D, GOLD, .12, .14);
      K.quoins(g, W, y1 + .15, D, h2 - .35, p.trim, [0, 2, sd > 0 ? 3 : 1]);
      K.wins(g, 0, D / 2, y1 + .45, W - .3, 5, .62, 1.4, p.trim, { arch: 1, bar: wood }); K.wins(g, 2, D / 2, y1 + .45, W - .3, 4, .6, 1.3, p.trim, { arch: 1 }); K.wins(g, 2, D / 2, fl + .7, W - .3, 4, .6, .9, p.trim, { hood: p.trim }); K.wins(g, sd > 0 ? 3 : 1, W / 2, y1 + .45, D - .4, 3, .6, 1.3, p.trim, { arch: 1 });
      for (const i of [-1.5, -.5, .5, 1.5]) disc(g, 0, i * 1.24, y1 + 1.1, D / 2 + .06, .2, GOLD, 6);
      K.hip(g, { y: y2 + .15, w: W, d: D, h: 1.65, style: 'tile', color: p.tile, over: .2, knob: 0 });
    });
    // gilded balance over the door
    gable(g, 0, y2 + .1, F + .12, .5, [[1.5, 0], [1.4, .3], [1.05, .45], [.88, .85], [.6, 1.15], [.34, 1.28]], p.stucco, p.trim); disc(g, 0, 0, y2 + .68, F + .16, .4, p.trim); disc(g, 0, 0, y2 + .68, F + .19, .29, GOLD); g.box(0, y2 + 1.36, F - .13, .8, .16, .62, p.trim); scales(g, 0, y2 + 1.5, F - .13, 1.55, tilt);
    for (const i of [-2.95, -2.1, 2.1, 2.95]) flag(g, i, y2 + .15, F + .1, 1.25, cols[Math.round(i + 3) % 5], 1, .7);
    // money changers at their tables
    for (const [x, c] of [[-1.3, p.iron], [1.3, p.tile]]) { g.box(x, .14, F + .55, 1, .62, .5, c); stack(g, x - .3, .76, F + .5, .3, .11); stack(g, x, .76, F + .62, .18, .11); g.box(x + .3, .76, F + .55, .26, .07, .32, C.pale) }
    K.chimney(g, -sd * 2.5, -2.2, y2 + .2, y2 + 1.9, p.stucco2, .5);
  });
  // bell tower
  K.at(g, sd * 3.2, 0, 1.6, 0, () => {
    const w = 2.1, a = w / 2; g.box(0, o.base, 0, w + .25, 1 - o.base, w + .25, p.trim); g.box(0, 1, 0, w, th - 1, w, p.stucco); K.ledge(g, w, y1 - .02, w, p.trim); K.ledge(g, w, y2, w, p.trim, .14, .16); K.quoins(g, w, y1 + .15, w, y2 - y1 - .2, p.trim, [0, sd > 0 ? 1 : 3]);
    K.arch(g, 0, 0, 1, a, .85, 1.5, { ring: p.trim, bar: wood }); for (const f of [0, sd > 0 ? 1 : 3]) K.arch(g, f, 0, y1 + .5, a, .6, 1.35, { ring: p.trim, bar: wood });
    for (let f = 0; f < 4; f++) { const y = (y2 + th) / 2 + .1; disc(g, f, 0, y, a + .03, .82, GOLD, 8); disc(g, f, 0, y, a + .06, .66, C.pale, 8); K.strip(g, f, a + .09, 0, y - .04, 0, y + .5, .09, C.ink); K.strip(g, f, a + .09, 0, y, .32, y - .1, .09, C.ink) }
    K.ledge(g, w, th, w, p.trim, .25, .2); g.box(0, th + .2, 0, 1.75, 1.75, 1.75, p.stucco2); for (let f = 0; f < 4; f++) K.arch(g, f, 0, th + .35, .875, .85, 1.4, { ring: p.trim }); g.box(0, th + 1.95, 0, 2.15, .18, 2.15, GOLD);
    const t = K.dome(g, 0, th + 2.13, 0, .98, 1.15, C.copper, { n: 8, seg: 4, ribs: GOLD, lantern: .24 }); g.box(0, t - .1, 0, .24, .24, .24, GOLD); const s = [[-.5, 0], [-.35, -.24], [.35, -.24], [.55, .02]].map(q => [q[0], t + .35 + q[1], 0]), v = [[-.28, t + .36, 0], [.34, t + .36, 0], [.02, t + .95, 0]]; g.box(0, t, 0, .05, .4, .05, GOLDDK); for (const m of [1, -1]) { K.face(g, s, GOLD, [0, 0, m]); K.face(g, v, C.cloth, [0, 0, m]) }
  });
} });

ART.add('bank-palace', { age: 3, w: 7, d: 7, budget: 1500, draw(g, o) {
  const p = K.late(o), { r, wood } = o, W = 6.2, D = 5.1, F = 1.85, zc = F - D / 2, y0 = .6, y1 = 3.1, y2 = 5.5, y3 = 7, wing = 1.35, L = W - wing * 2, rec = 1, ban = r() < .5 ? '#a8323a' : '#2f5f96', back = D - rec, ch = r() < .5 ? -1 : 1;
  g.box(0, o.base, zc, W + .3, y0 - o.base, D + .3, p.trim);
  g.box(0, y0, F - rec - back / 2, W, y2 - y0, back, p.stucco); for (const m of [-1, 1]) g.box(m * (W - wing) / 2, y0, F - rec / 2, wing, y2 - y0, rec, p.stucco);
  // two storeys of open loggia, the upper one gilded
  g.box(0, y0 - .3, F - .4, L, .32, 1, p.trim); K.arcade(g, { y: y0, z: F + .06, w: L, h: y1 - y0 - .1, n: 3, d: .34, pier: .26, color: p.trim }); K.arcade(g, { y: y1, z: F + .06, w: L, h: y2 - y1 - .1, n: 4, d: .26, pier: .2, color: C.marble });
  g.box(0, y1 - .04, F - .45, L, .08, 1, p.trim); g.box(0, y1 + .42, F + .02, L, .1, .16, GOLD); for (let i = 0; i < 8; i++) K.strip(g, 0, F + .02, -L / 2 + (i + .5) * L / 8, y1, -L / 2 + (i + .5) * L / 8, y1 + .42, .13, GOLD);
  for (let i = 0; i < 4; i++) disc(g, 0, -L / 2 + (i + .5) * L / 4, y2 - .2, F + .09, .1, GOLD, 5); for (let i = 1; i < 4; i++) disc(g, 0, -L / 2 + i * L / 4, y2 - .52, F + .1, .17, GOLD, 6); for (let i = 1; i < 3; i++) disc(g, 0, -L / 2 + i * L / 3, y1 - .58, F + .1, .24, GOLD, 8);
  K.arch(g, 0, 0, y0, F - rec, 1, 1.95, { color: GOLDDK, ring: GOLD, bar: wood }); for (const m of [-1, 1]) K.arch(g, 0, m * 1.17, y0 + .4, F - rec, .55, 1.4, { ring: p.trim }); for (const m of [-1, 0, 1]) K.arch(g, 0, m * 1.05, y1 + .2, F - rec, .62, 1.7, { ring: p.trim });
  K.at(g, 0, 0, zc, 0, () => {
    // attic, cornice and gold cresting
    g.box(0, y2, 0, W, y3 - y2, D, p.stucco2); K.quoins(g, W, y0, D, y2 - y0, p.trim, [0, 1, 2, 3]);
    for (const m of [-1, 1]) K.at(g, m * (W - wing) / 2, 0, 0, 0, () => g.box(0, y1 - .06, D / 2, wing + .14, .14, .24, p.trim));
    K.ledge(g, W, y2 - .06, D, p.trim, .16, .18); K.ledge(g, W, y3 - .28, D, GOLD, .16, .16); K.ledge(g, W, y3 - .1, D, p.trim, .4, .24);
    for (const f of [0, 1, 2, 3]) { const l = f % 2 ? D : W, off = (f % 2 ? W : D) / 2 + .24, n = f % 2 ? 7 : 9; for (let i = 0; i < n; i++) { const s = (i + .5 - n / 2) * (l + .1) / n, a = K.on(f, s - .24, y3 + .14, off), b = K.on(f, s + .24, y3 + .14, off), c = K.on(f, s, y3 + .72, off); g.tri(a, b, c, GOLD); g.tri(b, a, c, GOLDDK) } }
    for (const x of [-1, 1]) for (const z of [-1, 1]) { const u = x * (W / 2 + .16), v = z * (D / 2 + .16); g.box(u, y3 + .12, v, .5, .5, .5, p.trim); g.cyl(u, y3 + .62, v, .22, .06, 1.35, 4, C.marble); g.cyl(u, y3 + 1.95, v, .05, .17, .15, 5, GOLD, 0); g.cyl(u, y3 + 2.1, v, .17, 0, .2, 5, GOLD) }
    for (const f of [1, 3]) { K.wins(g, f, W / 2, y0 + .55, D - .5, 3, .6, 1.4, p.trim, { arch: 1 }); K.wins(g, f, W / 2, y1 + .35, D - .5, 3, .6, 1.5, p.trim, { arch: 1, bar: wood }); K.wins(g, f, W / 2, y2 + .42, D - .5, 3, .5, .55, p.trim) }
    K.wins(g, 2, D / 2, y1 + .35, W - .5, 4, .6, 1.5, p.trim, { arch: 1 }); K.wins(g, 2, D / 2, y0 + .55, W - .5, 4, .6, 1.2, p.trim, { hood: p.trim }); K.wins(g, 2, D / 2, y2 + .42, W - .5, 4, .5, .55, p.trim);
    K.wins(g, 0, D / 2, y2 + .42, W - .6, 5, .5, .55, p.trim); for (let i = 1; i < 5; i++) disc(g, 0, -(W - .6) / 2 + i * (W - .6) / 5, y2 + .7, D / 2 + .05, .2, ban, 6);
    for (const m of [-1, 1]) { const x = m * (W - wing) / 2; K.arch(g, 0, x, y0 + .55, D / 2, .55, 1.4, { ring: p.trim }); K.arch(g, 0, x, y1 + .35, D / 2, .6, 1.6, { ring: GOLD, bar: wood }) }
    K.hip(g, { y: y3 + .3, w: W - .5, d: D - .5, h: 1.45, style: 'tile', color: p.tile, over: .1, courses: 3, knob: 0 });
    // look-out room with a gold dome, and flared chimneys
    const b = y3 + 1; g.box(0, b, 0, 1.9, 1.85, 1.9, p.stucco); for (let f = 0; f < 4; f++) K.arch(g, f, 0, b + .65, .95, .85, 1.05, { ring: p.trim }); g.box(0, b + 1.85, 0, 2.3, .18, 2.3, p.trim); K.dome(g, 0, b + 2.03, 0, 1.02, 1.1, GOLD, { n: 8, seg: 4, ribs: GOLDDK, lantern: .22 });
    for (const [x, z] of [[ch * 2.1, -1.5], [-ch * 2.2, -.9]]) { g.cyl(x, y3 + .3, z, .2, .2, 1.5, 6, p.stucco2, 0); g.cyl(x, y3 + 1.8, z, .2, .42, .5, 6, p.trim); K.smoke(g, x, y3 + 2.6, z) }
  });
  for (const m of [-1, 1]) K.at(g, m * (W - wing) / 2, 0, F, 0, () => { g.quad([-.3, .85 + y0 + 1.55, .14], [.3, .85 + y0 + 1.55, .14], [.3, y1 + .2, .14], [-.3, y1 + .2, .14], ban) });
  // steps, gilt lions
  for (let i = 0; i < 3; i++) g.box(0, o.base, F + .3 + (2 - i) * .2, 2.9 , .16 * (i + 1) - o.base, .8 , i % 2 ? p.trim : C.marble);
  for (const m of [-1, 1]) lion(g, m * 1.85, .1, F + .85, o.base, p.trim);
  for (const m of [-1, 1]) { const x = m * 2.85, z = F + .85, y = o.H(x, z); g.cyl(x, y - .3, z, .25, .3, .7, 6, C.clay); g.cyl(x, y + .4, z, .4, 0, 1.3, 6, C.leafDark, 0) }
} });

ART.add('mint', { age: 3, w: 5, d: 6, budget: 1200, draw(g, o) {
  const p = K.late(o), { r, wood } = o, sd = 1, W = 3, D = 4.4, x0 = -.85, z0 = -.55, h = 3.5, F = z0 + D / 2, y0 = .2, yt = y0 + h, sh = 1.75, sx = x0 + W / 2 + sh / 2, rh = 1.9, sz = .1, sl = 3.1, wh = 2.5 + r() * .2;
  g.box(x0, o.base, z0, W + .2, y0 - o.base, D + .2, p.trim); g.box(sx, o.base, z0, sh + .1, y0 - o.base, D + .2, o.stone);
  K.at(g, x0, 0, z0, 0, () => {
    g.box(0, y0, 0, W, h, D, p.stucco); K.quoins(g, W, y0, D, h - .1, p.trim, [0, 2, 3]); K.ledge(g, W, y0 + 1.95, D, p.trim, .08, .13);
    K.roof(g, { y: yt, w: W, d: D - .5, h: rh, ridge: 'z', style: 'tile', color: p.tile, over: .25, gable: .1 });
    // curling gables front and back; the town knows this place by its coin
    const G = [[1.66, 0], [1.62, .3], [1.3, .42], [1.16, .8], [1.2, 1.2], [.98, 1.6], [.62, 1.85], [.5, 2.3], [0, 2.62]]; gable(g, 0, yt - .05, D / 2 + .05, .34, G, p.stucco, p.trim); gable(g, 0, yt - .05, -D / 2 + .3, .34, G, p.stucco, p.trim);
    coin(g, 0, yt + .72, D / 2 + .16, .92, .16, 14); g.ball(0, yt + 2.72, D / 2 - .12, .17, GOLD); for (const m of [-1, 1]) { g.ball(m * 1.42, yt + .56, D / 2 - .12, .17, GOLD) }
    K.wins(g, 0, D / 2, y0 + 2.25, W - .2, 3, .5, .8, p.trim, { bar: wood }); K.wins(g, 3, W / 2, y0 + 2.25, D - .4, 3, .55, .85, p.trim, { shut: p.iron }); K.wins(g, 3, W / 2, y0 + .6, D - .4, 3, .55, 1, p.trim, { arch: 1 }); K.wins(g, 2, D / 2, y0 + 2.25, W - .3, 2, .5, .8, p.trim, { shut: p.iron }); K.arch(g, 2, 0, yt + .3, D / 2 - .02, .6, .95, { ring: p.trim }); K.wins(g, 1, W / 2, y0 + 2.5, D - .4, 3, .5, .6, p.trim);
    // iron-bound door
    K.arch(g, 0, 0, y0, D / 2, 1.15, 1.65, { color: wood, ring: p.trim }); for (const y of [.4, .85]) K.strip(g, 0, D / 2 + .08, -.55, y0 + y, .55, y0 + y, .09, GOLD); K.strip(g, 0, D / 2 + .07, 0, y0, 0, y0 + 1.6, .05, C.soot);
  });
  // open striking shed with the great screw press
  K.at(g, sx, 0, 0, 0, () => {
    for (const z of [F - .15, F - 2.1]) { g.box(sh / 2 - .15, y0, z, .3, 1.95, .3, p.trim) } K.beam(g, [sh / 2 - .15, y0 + 2.05, F], [sh / 2 - .15, y0 + 2.05, F - 2.3], .22, wood, 1);
    g.box(0, y0, F - 3.3, sh, 2.1, 2.1 , p.stucco2);
    const a = [-sh / 2, wh + .5], b = [sh / 2 + .28, wh - .42]; for (let i = 0; i < 3; i++) { const t = (i + .5) / 3, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); K.shade(g, i % 2 ? .93 : 1.03, () => K.block(g, [a[0] + dx * t, a[1] + dy * t + .05 * (2 - i), (F + z0 - D / 2) / 2], [dx / 6 * 1.12, dy / 6 * 1.12, 0], [-dy / l * .05, dx / l * .05, 0], [0, 0, D / 2 + .12], K.snow && i < 2 ? SNOW : p.tile)) }
    K.at(g, -.08, y0, F - .75, .35, () => { g.box(0, 0, 0, 1.05, .4, .7, o.stone); for (const m of [-1, 1]) g.box(m * .38, .4, 0, .16, 1, .3, p.iron); g.box(0, 1.2, 0, .96, .22, .36, p.iron); g.box(0, .4, 0, .34, .16, .34, C.steelDark); g.cyl(0, .68, 0, .09, .09, 1.05, 6, C.brass); K.beam(g, [-.62, 1.66, .16], [.62, 1.66, -.16], .1, C.steelDark, 1); for (const m of [-1, 1]) g.box(m * .62, 1.55, -m * .16, .24, .24, .24, GOLD) });
  });
  // melting furnace: round stack at the back with its mouth glowing on the side
  const fx = sx + .02, fz = z0 - D / 2 + 1; g.cyl(fx, y0 + 1.5, fz, .72, .42, 2.2, 8, p.brick, 0); g.cyl(fx, y0 + 3.7, fz, .42, .36, 1.9, 8, p.brick, 0); for (const y of [3.65, 5.3]) g.cyl(fx, y0 + y, fz, .53, .53, .16, 8, p.trim); g.cyl(fx, y0 + 5.46, fz, .4, .52, .28, 8, C.copper); K.smoke(g, fx, y0 + 6.1, fz);
  K.arch(g, 1, -fz, y0 + .35, sx + sh / 2, .8, .95, { color: C.ember, ring: p.brickDark }); K.arch(g, 1, -fz, y0 + .35, sx + sh / 2 + .03, .42, .55, { color: C.flame }); 
  // the day's work, stacked by the door
  const yy = (x, z) => o.H(x, z); { const x = .5, z = 2.45; g.box(x, o.base, z, 1.5, .16 - o.base, .8, o.stone); stack(g, x - .5, .16, z - .1, .75, .19); stack(g, x - .1, .16, z - .15, 1.05, .19); stack(g, x + .3, .16, z - .1, .55, .19); stack(g, x - .3, .16, z + .2, .35, .17); stack(g, x + .1, .16, z + .22, .2, .17) }
  chest(g, 1.85, yy(1.85, 2.3), 2.3, -.35, wood, 1.05); K.at(g, -2, yy(-2, 2.35), 2.35, .3, () => { for (let i = 0; i < 3; i++) g.box((i - 1) * .28, 0, 0, .22, .16, .6, GOLD); for (let i = 0; i < 2; i++) g.box((i - .5) * .28, .16, 0, .22, .16, .6, GOLDDK); g.box(0, .32, 0, .22, .16, .6, GOLD) });
} });

ART.add('strongroom-tower', { age: 3, w: 4, d: 4, budget: 900, draw(g, o) {
  const p = K.late(o), { r } = o, T = 7.6 + r() * .6, z = -.35, st = K.shift(p.trim, .9), a0 = 1.55, a1 = 1.28, A = y => a0 + (a1 - a0) * (y - .4) / (T - .4), q2 = Math.SQRT2, turn = r() < .5 ? -1 : 1;
  K.at(g, 0, 0, z, 0, () => {
    // battered walls with iron belts
    g.box(0, o.base, 0, 3.4, .5 - o.base, 3.4, o.stone); const S = [[-1, 1], [1, 1], [1, -1], [-1, -1]], R = (a, b, y0, y1, h) => { for (let i = 0; i < 4; i++) { const m = S[i], n = S[(i + 1) % 4]; g.quad([m[0] * a, y0, m[1] * a], [n[0] * a, y0, n[1] * a], [n[0] * b, y1, n[1] * b], [m[0] * b, y1, m[1] * b], h) } };
    R(a0, a1, .4, T, st); for (const y of [3.35, 5.15]) { R(A(y) + .07, A(y + .22) + .07, y, y + .22, p.iron); g.box(0, y + .2, 0, A(y) * 2 + .13, .02, A(y) * 2 + .13, p.iron); for (const f of [0, 1, 2, 3]) for (const s of [-.95, -.32, .32, .95]) disc(g, f, s, y + .11, A(y) + .1, .09, GOLD, 4) }
    for (let f = 0; f < 4; f++) for (const m of [-1, 1]) for (let i = 0; i < 9; i++) { const y = .85 + i * (T - 1) / 9, l = i % 2 ? .24 : .4; if ((y > 3 && y < 3.8) || (y > 4.8 && y < 5.6)) continue; const b = A(y) + .02; K.strip(g, f, A(y - .25) + .03, m * b, y, m * (b - l), y, .5, o.stone) }
    // barred slits
    for (let f = 0; f < 4; f++) { for (const y of f ? [1.5, 3.95, 5.8] : [3.95, 5.8]) { const c = A(y) + .02; g.win(f, 0, y, c, .46, .85, p.iron); for (const s of [-.1, .1]) K.strip(g, f, c + .08, s, y, s, y + .85, .05, p.iron); K.strip(g, f, c + .09, -.23, y + .42, .23, y + .42, .06, p.iron) } }
    // counting room on brackets under a gold roof
    const w = 3.35; for (let f = 0; f < 4; f++) for (const s of [-1.2, -.4, .4, 1.2]) { const P = (u, y, d) => K.on(f, u, y, d); for (const m of [-1, 1]) K.face(g, [P(s + m * .13, T - .6, a1 + .02), P(s + m * .13, T, a1), P(s + m * .13, T, w / 2 - .06)], p.trim, f % 2 ? [0, 0, m * (f === 1 ? -1 : 1)] : [m * (f ? -1 : 1), 0, 0]); K.face(g, [P(s - .13, T - .6, a1 + .02), P(s + .13, T - .6, a1 + .02), P(s + .13, T, w / 2 - .06), P(s - .13, T, w / 2 - .06)], p.trim, K.on(f, 0, -.5, 1)) }
    g.box(0, T, 0, w, 1.5, w, p.stucco); g.box(0, T - .04, 0, w + .14, .16, w + .14, p.trim); g.box(0, T + 1.42, 0, w + .3, .18, w + .3, p.trim); for (let f = 0; f < 4; f++) K.wins(g, f, w / 2, T + .35, w - .7, 3, .46, .8, p.trim, { arch: 1 });
    K.hip(g, { y: T + 1.65, w, d: w, h: 2.1, style: 'slate', color: C.copper, over: .22, courses: 3, knob: 0 });
    for (const [x, zz] of [[turn, 1], [-turn, -1]]) { const u = x * 1.5, v = zz * 1.5; g.cyl(u, T - .7, v, .1, .5, .8, 7, p.trim, 0); g.cyl(u, T + .1, v, .5, .5, 2, 7, p.stucco2, 0); g.cyl(u, T + 2.1, v, .58, .58, .14, 7, GOLD); g.cyl(u, T + 2.24, v, .6, 0, 1.35, 7, K.snow ? SNOW : GOLD, 0) }
    // the banker's golden key turns in the wind
    const k = T + 3.75; g.box(0, k - .1, 0, .3, .2, .3, GOLD); g.box(0, k, 0, .08, .8, .08, GOLDDK); const ky = k + .8; K.at(g, 0, 0, 0, turn * .35, () => { K.beam(g, [-.5, ky, 0], [.85, ky, 0], .13, GOLD, 1); for (const s of [.8, .52]) K.beam(g, [s, ky, 0], [s, ky - .36, 0], .13, GOLD, 1); for (let i = 0; i < 6; i++) { const t = i / 6 * 2 * PI, u = t + PI / 3; K.beam(g, [-.78 + Math.cos(t) * .3, ky + Math.sin(t) * .3, 0], [-.78 + Math.cos(u) * .3, ky + Math.sin(u) * .3, 0], .13, GOLD) } });
    // round vault door
    const D = a0 + .02, y = 1.72; g.box(0, .4, D, 2.3, 2.55, .3, o.stone); disc(g, 0, 0, y, D + .18, 1.08, p.trim, 12); K.log(g, 0, y, D + .22, .16, .9, 1, C.steelDark, C.steel, 12); for (let i = 0; i < 8; i++) { const t = i / 8 * 2 * PI; disc(g, 0, Math.cos(t) * .74, y + Math.sin(t) * .74, D + .32, .08, GOLD, 4) } K.spokes(g, 0, y, D + .42, .42, GOLD, { n: 8, spokes: 3, t: .1 });
  });
  g.box(0, o.base, 1.6, 2, .4 - o.base, .5, p.trim); g.box(0, o.base, 1.78, 2.2, .2 - o.base, .5, o.stone);
  const x = turn * 1.55; chest(g, x, o.H(x, 1.65), 1.65, -turn * .3, o.wood, .9);
} });

ART.add('coin-fountain', { age: 3, w: 2.4, d: 2.4, budget: 300, draw(g, o) {
  const p = K.late(o), { r } = o, t = r() * .8 - .4, W = '#5fb6c4';
  g.cyl(0, o.base, 0, 1.2, 1.2, .12 - o.base, 8, o.stone); g.cyl(0, .1, 0, 1, 1.05, .4, 8, p.trim, 0);
  { const A = g.ring(0, 0, 1.12, 8), B = g.ring(0, 0, .86, 8), I = g.ring(0, 0, .86, 8); for (let i = 0; i < 8; i++) { const j = (i + 1) % 8; g.quad([A[i][0], .54, A[i][1]], [A[j][0], .54, A[j][1]], [B[j][0], .54, B[j][1]], [B[i][0], .54, B[i][1]], C.marble); g.quad([A[i][0], .42, A[i][1]], [A[j][0], .42, A[j][1]], [A[j][0], .54, A[j][1]], [A[i][0], .54, A[i][1]], C.marble); g.quad([I[j][0], .38, I[j][1]], [I[i][0], .38, I[i][1]], [I[i][0], .54, I[i][1]], [I[j][0], .54, I[j][1]], p.trim) } K.face(g, B.map(q => [q[0], .4, q[1]]), C.water, [0, 1, 0]) }
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + t, q = .55 + (i % 3) * .09, x = Math.cos(a) * q, z = Math.sin(a) * q; K.face(g, [[x - .08, .43, z], [x, .43, z + .08], [x + .08, .43, z], [x, .43, z - .08]], GOLD, [0, 1, 0]) }
  // a tower of giant coins, water spilling over each
  g.cyl(0, .3, 0, .36, .3, .55, 7, C.marble, 0); g.cyl(0, .85, 0, .3, .62, .2, 8, GOLDDK, 0); g.cyl(0, 1.05, 0, .62, .62, .1, 8, GOLD); g.cyl(0, 1.12, 0, .52, .52, .05, 8, W);
  g.cyl(0, 1.1, 0, .17, .13, .5, 6, C.marble, 0); g.cyl(0, 1.58, 0, .15, .34, .14, 7, GOLDDK, 0); g.cyl(0, 1.72, 0, .34, .34, .07, 7, GOLD);
  for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + .26, c = Math.cos(a), s = Math.sin(a), n = .07, P = (q, y, m) => [c * q - s * n * m, y, s * q + c * n * m]; g.quad(P(.6, 1.14, 1), P(.6, 1.14, -1), P(.74, .4, -1), P(.74, .4, 1), W) }
  K.at(g, 0, 0, 0, t, () => coin(g, 0, 2.18, 0, .42, .12, 10));
} });
}
