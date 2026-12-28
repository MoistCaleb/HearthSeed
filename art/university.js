// The University town: a college round its quad, a domed library, an anatomy theatre, a physic garden and a bronze scholar.
// Shared signs of learning: copper-green tops, ink-blue banners with a gold book, and little scholars in dark gowns and square caps.
{
const K = ART.K, C = K.C, PI = Math.PI, SNOW = '#eef3f6';
const GOWN = '#2f3358', GOWN2 = '#6b2f45', SKIN = '#e8b894', PAGE = '#f8f1df', BONE = '#f4ecd8', LAWN = '#7ba348', HEDGE = '#4f7f3f', SPINES = ['#b5432f', '#2f6a78', '#d9a33c', '#5d7f42', '#7a4a7c'];
const mix = (a, b, t) => '#' + [1, 3, 5].map(i => { const p = parseInt(a.slice(i, i + 2), 16), q = parseInt(b.slice(i, i + 2), 16); return Math.round(p + (q - p) * t).toString(16).padStart(2, '0') }).join('');
const look = o => { const p = K.late(o); return { ...p, blue: ['#33467a', '#2f5277', '#4a3a72'][Math.floor(o.b.v * 1733) % 3], lawn: o.snow ? '#e4ecef' : LAWN, path: mix(p.trim, o.stone, .25), step: mix(p.trim, o.stone, .35) } };
// Call f(i) once for each side of an n-sided tower, with +z pointing straight out of that side
const sides = (g, x, z, n, f, a0 = 0) => { for (let i = 0; i < n; i++) K.at(g, x, 0, z, a0 + i / n * 2 * PI, () => f(i)) };
// n-sided drum with a flat side facing the street. top: closed or not
const drum = (g, x, y, z, r0, r1, h, n, c, top = 1) => K.at(g, x, 0, z, PI / n, () => g.cyl(0, y, 0, r0, r1, h, n, c, top));
const disc = (g, x, y, z, r, c, n = 10) => K.face(g, Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 2 * PI) * r, y + Math.sin(i / n * 2 * PI) * r, z]), c, [0, 0, 1]);
// Flat patch on level ground
const flat = (g, x, y, z, w, d, c) => K.face(g, [[x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2]], c, [0, 1, 0]);
const pond = (g, x, y, z, r, c, n = 10) => K.face(g, Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 2 * PI) * r, y, z + Math.sin(i / n * 2 * PI) * r]), c, [0, 1, 0]);
// A scholar in a gown and square cap, about 30 triangles
const scholar = (g, x, y, z, a, gown = GOWN, cap = 1) => K.at(g, x, y, z, a, () => { g.cyl(0, 0, 0, .23, .1, .72, 5, gown); g.cyl(0, .7, 0, .1, .12, .24, 5, SKIN); if (cap) g.box(0, .94, 0, .36, .05, .36, gown, .6); g.quad([-.13, .4, .2], [.13, .4, .2], [.13, .56, .24], [-.13, .56, .24], PAGE) });
// A big open book standing up and leaning back, spine at the middle, bottom at y
const openBook = (g, x, y, z, s, cover, a = 0, lean = .25, lines = 1) => K.at(g, x, y, z, a, () => { const up = [0, Math.cos(lean), -Math.sin(lean)], h = s * .72;
  for (const m of [-1, 1]) { const u = [m * .94, 0, .34], P = (p, q, t) => [u[0] * p * s / 2 , up[1] * q * h, u[2] * p * s / 2 + up[2] * q * h + t]; const slab = (e, b, t0, t1, c) => { const q = [[-.02, b], [1 + e, b], [1 + e, 1 + e * .7], [-.02, 1 + e * .7]], F = q.map(v => P(...v, t1)), B = q.map(v => P(...v, t0)); K.face(g, F, c, [0, 0, 1]); K.face(g, B, c, [0, 0, -1]); for (const [i, j, d] of [[1, 2, [m, 0, 0]], [2, 3, [0, 1, 0]]]) K.face(g, [F[i], F[j], B[j], B[i]], c, d) };
    slab(.1, -.05, -.06 * s, 0, cover); slab(0, 0, .01, .07 * s, PAGE); if (lines) for (let i = 0; i < 3; i++) { const q = .78 - i * .22; K.face(g, [P(.16, q, .09 * s), P(i === 2 ? .6 : .86, q, .09 * s), P(i === 2 ? .6 : .86, q - .08, .09 * s), P(.16, q - .08, .09 * s)], i || m > 0 ? '#8d8068' : '#b5432f', [0, 0, 1]) } } });
const closedBook = (g, x, y, z, w, h, d, c, a = 0) => { g.box(x, y + h * .14, z, w * .94, h * .72, d * .94, PAGE, a); g.box(x, y, z, w, h * .16, d, c, a); g.box(x, y + h * .84, z, w, h * .16, d, c, a); K.at(g, x, y, z, a, () => g.box(-w / 2, 0, 0, w * .09, h, d, c)) };
// Hanging ink-blue banner with a gold book, on a wall facing +z
const banner = (g, x, y, z, w, h, c) => { g.box(x, y, z + .06, w + .2, .08, .1, C.gold); K.face(g, [[x - w / 2, y, z + .08], [x + w / 2, y, z + .08], [x + w / 2, y - h, z + .08], [x, y - h * .84, z + .08], [x - w / 2, y - h, z + .08]].slice(0, 3).concat([[x - w / 2, y - h, z + .08]]), c, [0, 0, 1]); for (const m of [-1, 1]) K.face(g, [[x, y - h * .5, z + .1], [x + m * w * .36, y - h * .42, z + .1], [x + m * w * .36, y - h * .22, z + .1], [x, y - h * .3, z + .1]], C.gold, [0, 0, 1]) };
const steps = (g, o, x, z, w, y, c, n = 2, run = .26) => { for (let i = 0; i < n; i++) g.box(x, o.base, z + run * (n - i - .5), w + .3 * (n - 1 - i), y * (i + 1) / (n + 1) - o.base, run, c) };
const bush = (g, x, y, z, r, h, c = HEDGE) => { g.cyl(x, y, z, r * .8, r, h * .45, 6, c, 0); g.cyl(x, y + h * .45, z, r, r * .35, h * .55, 6, K.snow ? SNOW : K.shift(c, 1.12)) };
const tub = (g, x, y, z, c) => { g.cyl(x, y, z, .16, .22, .3, 6, C.clay, 0); g.cyl(x, y + .26, z, .24, 0, .95, 6, c) };
const flag = (g, x, y, z, c) => { g.cyl(x, y, z, .05, .03, 1, 4, C.gold, 0); for (const m of [1, -1]) K.face(g, [[x, y + .95, z], [x + .75, y + .78, z + .12], [x, y + .5, z]], c, [0, 0, m]) };

// ---- the college: gate tower, cloister screen, two gabled wings and a great hall round a lawn
ART.add('college', { age: 3, w: 10, d: 10, budget: 2200, draw(g, o) {
  const p = look(o), { r } = o, y = .4, tree = r() < .5, ogee = r() < .6, m = r() < .5 ? 1 : -1, wall = p.stucco, hallC = mix(p.stucco2, p.trim, .45);
  g.box(0, o.base, 0, 9.72, y - o.base, 9.72, p.step);
  // the quad: lawn in four, pale paths
  for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(a * 1.35, y, .82 + b * 1.35, 1.95, .07, 1.95, p.lawn); flat(g, 0, y + .02, .82, 5.2, 5.3, p.path);
  if (tree) { g.cyl(0, y, .82, .2, .13, 1.2, 5, '#5d4431', 0); g.cyl(0, y, .82, .62, .62, .22, 8, p.trim); g.ball(0, y + 1.75, .82, .85, o.snow ? '#dfe9ea' : o.clime.tree?.[0] || C.leaf); g.ball(.42, y + 1.45, 1.1, .5, o.snow ? SNOW : C.leafDark) }
  else { g.cyl(0, y, .82, .8, .8, .34, 8, p.trim); pond(g, 0, y + .36, .82, .66, C.water); g.cyl(0, y, .82, .13, .1, 1, 6, p.trim, 0); g.cyl(0, y + .95, .82, .12, .42, .16, 8, p.trim); g.cyl(0, y + 1.1, .82, .1, 0, .4, 5, C.gold) }
  scholar(g, -m * 1.5, y + .06, 1.9, .7); scholar(g, -m * 1.05, y + .06, 2.25, -2, GOWN2); scholar(g, m * 1.4, y + .02, -.55, 2.4);
  // great hall across the back
  const HH = 4.7, hz = -3.42, hd = 2.6, hw = 9.5; K.at(g, 0, 0, hz, 0, () => {
    g.box(0, y, 0, hw, HH, hd, hallC); K.ledge(g, hw, y, hd, p.trim, .08, .22); K.ledge(g, hw, y + HH - .16, hd, p.trim, .1, .18);
    K.roof(g, { y: y + HH, w: hw, d: hd, h: 1.9, ridge: 'x', style: 'tile', color: p.tile, over: .26, gable: .1, courses: 4, wall: hallC });
    for (const f of [1, 3]) { K.arch(g, f, 0, 1.7, hw / 2, 1.15, 2.7, { ring: p.trim, bar: p.trim, seg: 6 }); K.at(g, 0, 0, 0, f * PI / 2, () => { disc(g, 0, y + HH + .7, hw / 2 + .03, .36, p.trim, 8); disc(g, 0, y + HH + .7, hw / 2 + .05, .24, null, 8) }) }
    K.wins(g, 0, hd / 2, 2.35, 4.9, 3, .72, 2.1, p.trim, { arch: 1, bar: p.trim }); K.wins(g, 2, hd / 2, 2, 9, 5, .72, 2.4, p.trim, { arch: 1, bar: p.trim });
    for (let i = 0; i < 6; i++) { const x = -4.5 + i * 1.8; g.box(x, o.base, -hd / 2 - .14, .3, 3.6 - o.base, .32, p.trim); g.cyl(x, 3.6, -hd / 2 - .14, .24, 0, .55, 4, p.trim) }
    // spirelet on the ridge
    const q = y + HH + 1.75; g.box(0, q, 0, .75, .4, .75, p.trim); g.cyl(0, q + .4, 0, .34, .34, .7, 6, p.trim, 0); g.cyl(0, q + 1.1, 0, .5, .1, .95, 6, o.snow ? SNOW : C.copper); g.cyl(0, q + 2, 0, .1, 0, .7, 4, C.gold) });
  // door from the quad into the hall
  K.arch(g, 0, 0, y, -2.1, .8, 1.55, { color: p.blue, ring: p.trim });
  // wings with crow-stepped gables to the street
  const WW = 2.2, WL = 6.8, WH = 3.4, wz = 1.3; for (const s of [-1, 1]) K.at(g, s * 3.65, 0, wz, 0, () => {
    g.box(0, y, 0, WW, WH, WL, wall); K.ledge(g, WW, y + 1.62, WL, p.trim, .05, .12); K.roof(g, { y: y + WH, z: -.12, w: WW, d: WL, h: 1.35, style: 'tile', color: p.tile, over: .24, gable: -.02, courses: 3 });
    const zf = WL / 2, yt = y + WH; for (let i = 0; i < 4; i++) { const w = WW + .16 - i * .56; g.box(0, yt - .05 + i * .42, zf - .14, w, .44, .3, wall); for (const e of [-1, 1]) g.box(e * (w / 2 - .13), yt + .37 + i * .42, zf - .14, .34, .08, .4, o.snow ? SNOW : p.trim) } g.cyl(0, yt + 1.7, zf - .14, .13, 0, .5, 4, C.gold);
    K.quoins(g, WW, y, WL, WH, p.trim, [0]); g.box(0, y + 1.9, zf + .12, 1.24, 1.15, .3, p.trim); for (const e of [-1, 0, 1]) K.at(g, 0, 0, 0, 0, () => g.win(0, e * .38, y + 2.05, zf + .27, .24, .8, p.trim)); g.cyl(0, y + 1.5, zf, .06, .5, .42, 6, p.trim); g.cyl(0, y + 3.05, zf + .1, .72, .1, .35, 4, C.copper);
    g.win(0, 0, y + .55, zf + .02, .6, .72, p.trim); g.win(0, 0, yt + .42, zf + .02, .34, .5, p.trim);
    const out = s > 0 ? 1 : 3, inn = 4 - out; K.wins(g, out, WW / 2, y + .5, WL, 4, .46, .7, p.trim); K.wins(g, out, WW / 2, y + 2.15, WL, 4, .46, .8, p.trim); K.wins(g, inn, WW / 2, y + 2.15, WL - 1, 3, .46, .8, p.trim);
    for (let i = 0; i < 3; i++) K.arch(g, inn, (i - 1) * 1.9, y, WW / 2, .9, 1.4, { color: K.shift(wall, .55), ring: p.trim });
    for (const e of [-1.7, 1.7]) K.chimney(g, s * .82, e, y + WH - .2, y + WH + 1.95, p.brick, .42) });
  // cloister screen
  for (const s of [-1, 1]) K.at(g, s * 1.82, 0, 4.45, 0, () => { K.arcade(g, { w: 1.62, y, h: 1.95, n: 1, d: .5, pier: .34, color: wall, trim: p.trim }); for (const e of [-.5, 0, .5]) g.cyl(e, y + 2.05, -.25, .12, 0, .42, 4, p.trim) });
  // gate tower
  const T = 2.1, tz = 3.85, ty = 2.75; K.at(g, 0, 0, tz, 0, () => {
    K.arcade(g, { z: T / 2, y, w: T, h: ty - y, n: 1, d: T, pier: .7, color: hallC, trim: p.trim }); g.box(0, ty + .1, 0, T, 3.3, T, hallC); K.quoins(g, T, ty + .1, T, 3.3, p.trim, [0, 1, 2, 3]); K.ledge(g, T, ty + 1.75, T, p.trim, .08, .13); K.ledge(g, T, ty + 3.3, T, p.trim, .2, .2);
    banner(g, 0, ty + 1.62, T / 2 + .02, .8, 1.25, p.blue); for (const e of [-1, 1]) K.arch(g, 0, e * .72, ty + .45, T / 2, .26, .85, { ring: p.trim, t: .07 }); K.arch(g, 2, 0, ty + .4, T / 2, .6, 1.05, { ring: p.trim, bar: p.trim });
    for (let i = 0; i < 4; i++) K.at(g, 0, 0, 0, i * PI / 2, () => { disc(g, 0, ty + 2.6, T / 2 + .06, .6, C.gold, 10); disc(g, 0, ty + 2.6, T / 2 + .08, .5, p.blue, 10); K.strip(g, 0, T / 2 + .1, 0, ty + 2.6, 0, ty + 3, .08, PAGE); K.strip(g, 0, T / 2 + .1, 0, ty + 2.6, .25, ty + 2.45, .08, PAGE) });
    const q = ty + 3.5; for (const a of [-1, 1]) for (const b of [-1, 1]) { g.box(a * .98, q, b * .98, .28, .4, .28, p.trim); g.cyl(a * .98, q + .4, b * .98, .2, 0, .6, 4, p.trim) }
    drum(g, 0, q, 0, .86, .82, 1.2, 8, hallC, 0); sides(g, 0, 0, 8, i => { if (i % 2 === 0) K.arch(g, 0, 0, q + .2, .77, .36, .85, { ring: p.trim, t: .07, seg: 4 }) }); drum(g, 0, q + 1.2, 0, 1, 1, .14, 8, p.trim);
    let yy = q + 1.34; for (const [a, b, h] of ogee ? [[.88, 1, .3], [1, .82, .35], [.82, .4, .4], [.4, .16, .4], [.16, .05, .5]] : [[.92, .86, .3], [.86, .62, .35], [.62, .26, .28], [.24, .24, .35], [.34, .04, .45]]) { drum(g, 0, yy, 0, a, b, h, 8, o.snow && yy > q + 1.6 && yy < q + 2.3 ? SNOW : yy > q + 1.9 ? C.copper : K.shift(C.copper, .93), 0); yy += h } g.ball(0, yy, 0, .13, C.gold); flag(g, 0, yy, 0, p.blue) });
  steps(g, o, 0, 4.9, 1.6, y, p.step, 2, .24); for (const s of [-1, 1]) tub(g, s * 1.15, o.H(s * 1.2, 5) , 5.1, HEDGE);
} });

// ---- the library: a round reading room under a great dome, its shelves glowing in the windows
ART.add('library', { age: 3, w: 7, d: 8, budget: 1500, draw(g, o) {
  const p = look(o), { r } = o, y = .55, st = mix(p.stucco, p.trim, .35), z0 = -.15, N = 12, m = r() < .5 ? 1 : -1, cover = pick(r, [p.blue, '#8e3a34', '#2f6a5c']), ap = Math.cos(PI / N);
  drum(g, 0, o.base, z0, 3.3, 3.3, .3 - o.base, N, p.step); drum(g, 0, o.base, z0, 3.08, 3.08, y - o.base, N, p.trim);
  drum(g, 0, y, z0, 2.85, 2.85, 1.75, N, p.stucco2, 0); drum(g, 0, y + 1.75, z0, 3.02, 3.02, .2, N, p.trim);
  const y2 = y + 1.95, h2 = 2.75, R = 2.4; drum(g, 0, y2, z0, R, R, h2, N, st, 0);
  sides(g, 0, z0, N, i => { const back = i > 4 && i < 8; if (i && !back) K.arch(g, 0, 0, y + .45, 2.85 * ap, .6, .9, { ring: p.trim, seg: 4 });
    const f = R * ap; K.arch(g, 0, 0, y2 + .3, f, .74, 1.95, { ring: p.trim, seg: 4 }); // rows of books inside
    for (let k = 0; k < 2; k++) { const b = y2 + .34 + k * .56; for (let j = 0; j < 4; j++) K.strip(g, 0, f + .07, -.27 + j * .18, b, -.27 + j * .18, b + [.42, .34, .4, .3][(i + j + k) % 4], .15, SPINES[(i * 2 + j * 3 + k) % 5]); K.strip(g, 0, f + .08, -.37, b - .02, .37, b - .02, .07, o.wood) } });
  for (let i = 0; i < N; i++) { const a = (i + .5) / N * 2 * PI, x = Math.sin(a) * 2.72, z = z0 + Math.cos(a) * 2.72; g.cyl(x, y2, z, .2, .15, h2, 6, C.marble, 0); g.cyl(x, y2, z, .27, .2, .2, 4, C.marble, 0); g.cyl(x, y2 + h2 - .22, z, .15, .27, .22, 4, C.marble, 0) }
  const y3 = y2 + h2; drum(g, 0, y3, z0, 3, 3.1, .34, N, p.trim); drum(g, 0, y3 + .34, z0, 2.85, 2.85, .3, N, st); for (let i = 0; i < N; i++) { const a = (i + .5) / N * 2 * PI; g.cyl(Math.sin(a) * 2.75, y3 + .64, z0 + Math.cos(a) * 2.75, .15, .06, .42, 4, p.trim) }
  drum(g, 0, y3 + .6, z0, 2.15, 2.15, .75, N, st, 0); sides(g, 0, z0, N, i => { if (i % 2 === 0) { disc(g, 0, y3 + 1, 2.15 * ap + .03, .23, p.trim, 7); disc(g, 0, y3 + 1, 2.15 * ap + .05, .15, null, 7) } }); drum(g, 0, y3 + 1.3, z0, 2.32, 2.32, .14, N, p.trim);
  K.at(g, 0, 0, z0, PI / N, () => K.dome(g, 0, y3 + 1.42, 0, 2.2, 1.9, C.copper, { n: N, seg: 4, ribs: C.copperDark, lantern: .42, stone: C.marble }));
  // reading room behind
  K.at(g, 0, 0, -3.1, 0, () => { K.footing(g, o, 4.5, 1.6, .4, p.trim); g.box(0, .4, 0, 4.5, 2.1, 1.6, p.stucco2); K.quoins(g, 4.5, .4, 1.6, 2.1, p.trim, [1, 2, 3]); K.ledge(g, 4.5, 2.4, 1.6, p.trim, .12, .14); K.wins(g, 2, .8, 1, 4.3, 3, .6, 1, p.trim, { arch: 1, bar: p.trim }); for (const f of [1, 3]) K.arch(g, f, 0, 1, 2.25, .5, 1, { ring: p.trim }); K.hip(g, { y: 2.52, w: 4.5, d: 1.6, h: .85, style: 'tile', color: p.tile, over: .2, courses: 2, knob: 0 }) });
  // portico with a great open book on top
  const pz = 3.35; g.box(0, o.base, pz - .35, 3.5, y - o.base, 1.3, p.trim); g.box(0, y, 2.55, 2.7, 2.35, .7, p.stucco2); K.arch(g, 0, 0, y, 2.9, 1, 1.85, { color: cover, ring: C.marble, bar: K.shift(cover, .7) });
  for (const x of [-1.4, -.62, .62, 1.4]) K.column(g, x, y, pz - .05, 2.35, .16, C.marble, 6);
  g.box(0, y + 2.35, 2.85, 3.3, .3, 1.35, p.trim); K.pediment(g, 0, y + 2.75, pz + .15, 3.2, .85, 1.3, st, p.trim, C.gold);
  openBook(g, 0, y + 3.62, pz - .35, 1.75, cover, 0, .2); steps(g, o, 0, 3.55 + .1, 2.8, y, p.step, 2, .3);
  // returns: a barrow-load of books and a scholar who can't wait to get home
  { const x = -m * 2.75, z = 3.2, h = o.H(x, z); g.box(x, h - .15, z, .95, .6, .55, C.plank); closedBook(g, x - .15, h + .45, z, .5, .17, .4, SPINES[0], .2); closedBook(g, x - .1, h + .62, z, .46, .15, .36, SPINES[1], -.2); g.box(x + .3, h + .45, z, .1, .42, .34, SPINES[2]) } scholar(g, m * 2.6, o.H(m * 2.6, 3.2), 3.2, -m * .6);
} });

// ---- the anatomy theatre: steep rings of benches under a dome of ribs, open so you can look in
ART.add('anatomy-theatre', { age: 3, w: 6, d: 6, budget: 1200, draw(g, o) {
  const p = look(o), { r } = o, N = 10, z0 = -.45, y = .35, R = 2.5, H = 3.55, top = y + H, ap = Math.cos(PI / N), m = r() < .5 ? 1 : -1, wall = p.stucco;
  drum(g, 0, o.base, z0, R + .14, R + .14, y - o.base, N, p.step); drum(g, 0, y, z0, R, R, H, N, wall, 0); drum(g, 0, y + 1.55, z0, R + .07, R + .07, .14, N, p.trim, 0);
  sides(g, 0, z0, N, i => { if (i) g.win(0, 0, y + .5, R * ap, .42, .62, p.trim); K.arch(g, 0, 0, y + 2, R * ap, .56, 1.05, { ring: p.trim, bar: p.trim, seg: 4 }); K.strip(g, 0, R * ap + .03, -R * Math.sin(PI / N) + .1, y, -R * Math.sin(PI / N) + .1, top, .2, p.trim); K.strip(g, 0, R * ap + .03, R * Math.sin(PI / N) - .1, y, R * Math.sin(PI / N) - .1, top, .2, p.trim) });
  // a skirt of tiles round the open middle
  const ring = (r0, y0, r1, y1, c, dir) => sides(g, 0, z0, N, () => { const s = Math.sin(PI / N); K.face(g, [[-r0 * s, y0, r0 * ap], [r0 * s, y0, r0 * ap], [r1 * s, y1, r1 * ap], [-r1 * s, y1, r1 * ap]], c, [0, dir[0], dir[1]]) });
  drum(g, 0, top - .04, z0, R + .3, R + .3, .1, N, p.trim, 0); ring(R + .3, top + .06, 2.3, top + .42, p.tile, [1, 1]); K.shade(g, .8, () => ring(2.3, top + .42, 2.3, top + .5, p.tile, [0, 1])); ring(2.34, top + .5, 1.98, top + .85, o.snow ? SNOW : K.shift(p.tile, 1.06), [1, 1]);
  drum(g, 0, top + .8, z0, 2.05, 2.05, .16, N, p.trim, 0); ring(2.05, top + .96, 1.8, top + .96, p.trim, [1, 0]);
  // rings of benches going down to the table
  const wd = mix(C.plank, o.wood, .25), tiers = [[1.8, top + .45], [1.45, top - .05], [1.1, top - .5]]; ring(1.8, top + .96, 1.8, top + .45, K.shift(wall, .85), [0, -1]);
  tiers.forEach(([a, h], i) => { const b = a - .35, low = i < 2 ? tiers[i + 1][1] : top - 1; ring(a, h, b, h, i % 2 ? K.shift(wd, 1.15) : wd, [1, 0]); K.shade(g, .72, () => ring(b, h, b, low, wd, [0, -1])) }); K.at(g, 0, 0, z0, PI / N, () => pond(g, 0, top - 1, 0, .8, '#d9c7a0', N));
  // the subject of the lecture, and its audience
  g.box(0, top - 1, z0, .4, .42, .3, C.timber); g.box(0, top - .58, z0, 1.05, .09, .5, PAGE); g.cyl(m * .38, top - .5, z0, .13, .1, .2, 6, BONE); for (let i = 0; i < 4; i++) g.box(m * (.16 - i * .12), top - .49, z0, .06, .1, .34 - i * .03, BONE); g.box(-m * .05, top - .49, z0, .6, .06, .07, BONE); g.box(-m * .42, top - .49, z0, .3, .05, .22, BONE);
  for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI + .3 + r() * .25, q = i % 3 === 2 ? 1 : 0, u = q ? 1.27 : 1.6; K.at(g, Math.sin(a) * u, (q ? tiers[1] : tiers[0])[1], z0 + Math.cos(a) * u, a + PI, () => { g.cyl(0, 0, 0, .17, .09, .4, 5, [GOWN, GOWN2, '#3f5a44'][i % 3]); g.cyl(0, .38, 0, .09, .1, .2, 5, SKIN, 0); g.box(0, .58, 0, .28, .05, .28, GOWN) }) }
  // rib dome
  const P = t => [Math.cos(t) * 1.92, top + .9 + Math.sin(t) * 1.75], K0 = 4; for (let i = 0; i < N; i++) { const a = (i + .5) / N * 2 * PI; for (let k = 0; k < K0; k++) { const [u, v] = P(k / K0 * 1.35), [u2, v2] = P((k + 1) / K0 * 1.35); K.beam(g, [Math.sin(a) * u, v, z0 + Math.cos(a) * u], [Math.sin(a) * u2, v2, z0 + Math.cos(a) * u2], .15, BONE) } }
  const ct = P(1.35)[1]; drum(g, 0, ct - .08, z0, .55, .55, .14, N, p.trim); drum(g, 0, ct, z0, .4, .4, .5, 6, p.trim, 0); sides(g, 0, z0, 6, () => g.win(0, 0, ct + .12, .35, .2, .28, p.trim)); drum(g, 0, ct + .5, z0, .6, .1, .55, 6, o.snow ? SNOW : C.copper); g.cyl(0, ct + 1.02, z0, .08, 0, .6, 4, C.gold);
  // porch with a skull in the gable
  const zf = 2.55; g.box(0, o.base, 2.15, 2, y - o.base, 1.25, p.step); g.box(0, y, 1.95, 1.7, 2.1, .9, p.stucco2); K.quoins(g, 1.7, y, 4.8, 2.1, p.trim, []); K.arch(g, 0, 0, y, 2.4, .85, 1.6, { color: p.blue, ring: p.trim, bar: K.shift(p.blue, .7) });
  K.pediment(g, 0, y + 2.22, 2.5, 2, 1.15, 1, p.stucco2, p.trim); steps(g, o, 0, 2.77, 1.2, y, p.step, 1, .3);
  { const q = y + 2.62, z = 2.56; disc(g, 0, q + .06, z, .3, BONE, 8); g.quad([-.17, q - .34, z], [.17, q - .34, z], [.17, q, z], [-.17, q, z], BONE); for (const s of [-1, 1]) disc(g, s * .12, q + .02, z + .03, .08, C.soot, 5); K.strip(g, 0, z + .03, 0, q - .32, 0, q - .2, .06, C.soot) }
  // the professor's skeleton on its stand, and jars on a bench
  K.at(g, m * 1.75, o.H(m * 1.75, 2.5), 2.5, m * .3, () => { g.box(0, -.2, 0, .62, .32, .5, o.wood); g.box(0, .1, -.16, .07, 1.95, .07, o.wood); g.cyl(0, 1.64, 0, .1, .17, .16, 6, BONE, 0); g.cyl(0, 1.8, 0, .17, .1, .16, 6, BONE); for (const s of [-1, 1]) K.face(g, [[s * .1, 1.74, .16], [s * .03, 1.74, .16], [s * .03, 1.84, .16], [s * .1, 1.84, .16]], C.soot, [0, 0, 1]); g.box(0, .8, 0, .07, .85, .07, BONE); for (let i = 0; i < 3; i++) g.box(0, 1.12 + i * .15, .02, .3 + i * .06, .07, .2, BONE); g.box(0, .78, 0, .32, .12, .16, BONE); for (const s of [-1, 1]) { K.beam(g, [s * .11, .8, 0], [s * .14, .12, .04], .075, BONE); K.beam(g, [s * .2, 1.5, 0], [s * .34, 1.12, .05], .065, BONE); K.beam(g, [s * .34, 1.12, .05], [s * (s > 0 ? .5 : .28), s > 0 ? 1.55 : .8, .12], .065, BONE) } });
  { const x = -m * 1.8, h = o.H(x, 2.45); g.box(x, h - .3, 2.45, 1.05, .85, .42, C.plank); ['#5d9a8c', '#d9a33c', '#b5546a'].forEach((c, i) => { g.cyl(x + (i - 1) * .33, h + .55, 2.45, .13, .13, .3, 6, c, 0); g.cyl(x + (i - 1) * .33, h + .85, 2.45, .15, .1, .08, 6, PAGE) }) }
} });

// ---- the botanic garden: a domed glasshouse with a palm that has outgrown it, above patterned beds
ART.add('botanic-garden', { age: 3, w: 7, d: 6, budget: 1200, draw(g, o) {
  const p = look(o), { r } = o, y = .4, m = r() < .5 ? 1 : -1, fr = mix(p.iron, '#f4ecdc', .75), glass = C.glasshouse, F = [['#d8574a', '#f0c24e'], ['#8f6cc0', '#f3e8f4'], ['#e58a3a', '#f6efe2'], ['#d86a9c', '#f2d25a']], f0 = Math.floor(r() * 4), gz = -1.7, D = 2;
  g.box(0, o.base, 0, 6.7, y - o.base, 5.7, p.trim); flat(g, 0, y + .02, .1, 6.4, 5.4, mix('#d8c394', p.trim, .3));
  // wings of glass on a low wall
  for (const s of [-1, 1]) K.at(g, s * 2.12, 0, gz, PI / 2, () => { g.box(0, y, 0, D, .5, 2.2, p.stucco); g.box(0, y + .5, 0, D + .1, .1, 2.26, p.trim); g.box(0, y + .6, 0, D - .04, 1, 2.16, glass); for (const f of [1, 3]) for (let i = 0; i < 4; i++) K.strip(g, f, D / 2 + .01, -1.05 + i * .7, y + .6, -1.05 + i * .7, y + 1.6, .1, fr); K.wins(g, 1, D / 2 - .04, y + .72, 2.1, 3, .42, .76, glass); K.wins(g, 3, D / 2 - .04, y + .72, 2.1, 3, .42, .76, glass);
    for (const f of s > 0 ? [0] : [2]) { K.strip(g, f, 1.12, -.35, y + .6, -.35, y + 1.6, .1, fr); K.strip(g, f, 1.12, .35, y + .6, .35, y + 1.6, .1, fr) } K.vault(g, { y: y + 1.6, w: D, d: 2.2, h: .85, n: 3, seg: 5, ribs: fr, glass, lit: 3, ends: 0 }); K.face(g, Array.from({ length: 6 }, (_, i) => [-Math.cos(i / 5 * PI), y + 1.6 + Math.sin(i / 5 * PI) * .85, s * 1.1]), glass, [0, 0, s]) });
  // middle pavilion: eight sides, tall arched panes, a glass dome
  const R = 1.42, N = 8, ap = Math.cos(PI / N), h = 2.6; drum(g, 0, y, gz, R + .08, R + .08, .5, N, p.stucco); drum(g, 0, y + .5, gz, R, R, h - .5, N, glass, 0); drum(g, 0, y + h, gz, R + .12, R + .12, .18, N, p.trim);
  sides(g, 0, gz, N, i => { const s = R * Math.sin(PI / N); for (const e of [-1, 1]) K.strip(g, 0, R * ap + .03, e * (s - .05), y, e * (s - .05), y + h, .15, p.trim); if (i) K.arch(g, 0, 0, y + .62, R * ap - .02, .62, 1.7, { bar: fr, seg: 4 }) }); K.arch(g, 0, 0, y, gz + R * ap + .02, .74, 1.95, { color: '#3f7a62', ring: p.trim, bar: fr });
  const dy = y + h + .18, dr = 1.36; for (let i = 0; i < 3; i++) { const P = k => [Math.cos(k / 3 * 1.2) * dr, Math.sin(k / 3 * 1.2) * 1.35], [a, b] = P(i), [c, d] = P(i + 1); sides(g, 0, gz, N, j => { const s = Math.sin(PI / N); K.shade(g, (i + j) % 2 ? .95 : 1.05, () => K.face(g, [[-a * s, dy + b, a * ap], [a * s, dy + b, a * ap], [c * s, dy + d, c * ap], [-c * s, dy + d, c * ap]], (i + j * 2) % 5 === 0 ? null : o.snow && i === 2 ? SNOW : glass, [0, 1, 1])); K.beam(g, [a * s, dy + b, a * ap], [c * s, dy + d, c * ap], .09, fr) }) }
  // the palm, out through the top
  const pt = dy + 1.26; drum(g, 0, pt - .04, gz, .54, .54, .12, N, fr); g.cyl(0, pt, gz, .15, .11, .95, 5, '#8a6a44', 0); const leaf = [o.snow ? '#6f9a6c' : '#5f9a45', '#447f3b']; for (let i = 0; i < 8; i++) K.at(g, 0, pt + .92, gz, i / 8 * 2 * PI + .2, () => { const L = i % 2 ? 1 : .82, u = i % 2 ? .38 : .62, c = leaf[i % 2], a = [0, 0, 0], b = [.2, u - .06, L * .5], b2 = [-.2, u - .06, L * .5], k = [0, u + .06, L * .52], e = [0, i % 2 ? -.25 : .25, L * 1.2]; for (const q of [b, b2]) { K.face(g, [a, q, k], c, [0, 1, 0]); K.face(g, [q, e, k], c, [0, 1, 0]); K.face(g, [a, q, k], c, [0, -1, 0]); K.face(g, [q, e, k], c, [0, -1, 0]) } });
  // round lily pond in the crossing of the paths, four beds of different plants
  const cz = 1.1; g.cyl(0, y, cz, .72, .72, .28, 10, p.trim); pond(g, 0, y + .3, cz, .58, C.water); for (const [a, b, c] of [[.25, .15, .2], [-.25, .22, .16], [-.05, -.28, .19]]) pond(g, a, y + .33, cz + b, c, LAWN, 6); g.cyl(.25, y + .33, cz + .15, .05, .13, .13, 5, '#f0a2b8');
  for (const s of [-1, 1]) for (const e of [-1, 1]) { const x = s * 1.98, z = cz + e * .9, i = (s > 0 ? 1 : 0) + (e > 0 ? 2 : 0), [a, b] = F[(f0 + i) % 4], w = 2.1, d = 1.25; g.box(x, y, z, w, .26, d, HEDGE); g.box(x, y + .2, z, w - .32, .08, d - .32, C.mud);
    for (let k = 0; k < 8; k++) g.cyl(x - .66 + (k % 4) * .44, y + .26, z + (k > 3 ? .24 : -.24), .19, i % 2 ? 0 : .1, i % 2 ? .46 : .3, 4, k % 4 % 3 ? a : b); bush(g, x, y + .2, z, .26, .85, C.leafDark); g.box(x - s * .92, y + .2, z + e * .5, .22, .34, .05, PAGE) }
  // front wall with its gate piers
  for (const s of [-1, 1]) { g.box(s * 1.98, y, 2.76, 2.5, .3, .18, p.trim); g.box(s * .68, y, 2.72, .32, .95, .32, p.trim); g.cyl(s * .68, y + .95, 2.72, .13, .2, .2, 6, C.clay); g.ball(s * .68, y + 1.28, 2.72, .2, HEDGE) } steps(g, o, 0, 2.85, .8, y, p.step, 2, .22);
  scholar(g, m * .95, y + .02, 1.1, -m * PI / 2, GOWN2);
} });

// ---- a bronze scholar on a pile of giant books
ART.add('scholar-statue', { age: 3, w: 1.4, d: 1.4, budget: 220, draw(g, o) {
  const p = look(o), { r } = o, a = r() * .3, B = C.copper, BD = C.copperDark, k = Math.floor(r() * 5); g.box(0, o.base, 0, 1.3, .16 - o.base, 1.3, p.step);
  closedBook(g, 0, .16, 0, 1.08, .32, .86, SPINES[k], a - .1); closedBook(g, .02, .48, 0, .92, .27, .74, SPINES[(k + 1) % 5], -.16); closedBook(g, -.02, .75, 0, .8, .24, .64, SPINES[(k + 2) % 5], a);
  const y = .99; g.cyl(0, y, 0, .3, .2, .62, 7, B, 0); g.cyl(0, y + .62, 0, .2, .25, .34, 7, B, 0); g.cyl(0, y + .96, 0, .25, .08, .1, 7, B, 0); g.cyl(0, y + 1.02, 0, .11, .15, .18, 6, B, 0); g.cyl(0, y + 1.2, 0, .15, .1, .12, 6, B, 0); g.box(0, y + 1.3, 0, .44, .06, .44, BD, .6); g.cyl(0, y + 1.1, .13, .09, .02, -.24, 4, BD, 0);
  K.beam(g, [.2, y + .86, 0], [.42, y + 1.08, .06], .13, B); K.beam(g, [.42, y + 1.04, .06], [.4, y + 1.5, .1], .11, B, 1); K.beam(g, [-.2, y + .84, 0], [-.26, y + .56, .2], .13, B);
  openBook(g, -.12, y + .5, .3, .46, C.gold, -.1, .75, 0);
} });
}
