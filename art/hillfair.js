// The Hill fair (age 3): what inland towns get instead of a port. A round playhouse, a hot-air balloon, a carousel, a puppet booth and striped tents.
{
const K = ART.K, C = K.C, PI = Math.PI, SNOW = '#eef3f6', CREAM = '#f6ead0', DARK = '#3b2a26';
const SKIN = ['#e8b98f', '#c98f62', '#8a5a3c', '#f0c9a4'];
// Fair colours for the site: first cloth, second cloth, and a third for flags. Bright everywhere, but never the same fair twice
const GAY = { meadow: [['#cf3f2e', '#2f6fa3', '#e8b23a'], ['#2f74a8', '#d2452f', '#e8b23a']], autumn: [['#2f7f78', '#d8722a', '#e8bf4a'], ['#7c3550', '#e09a2c', '#3f8a80']], snow: [['#c93a3a', '#2f5f9a', '#edb93c'], ['#2f5f9a', '#c93a3a', '#edb93c']], heath: [['#7a3f8c', '#dd9a2c', '#3d8f86'], ['#c2385a', '#4a5aa0', '#e6b23c']], gold: [['#1f8088', '#cc4730', '#7a3f7c'], ['#c03a3f', '#1f7f88', '#e9a92f']], fen: [['#cf4a34', '#3a7d5a', '#ecc04c'], ['#d98a26', '#8a3560', '#3a7d6a']] };
const paint = o => { const l = GAY[o.S.clime] || GAY.meadow; return l[Math.floor(o.r() * l.length)] };

// Something turned on a lathe: prof is a list of [radius, height] going up; col(side, row) gives each panel's colour. Side 0 faces +z. Going down instead draws the inside
const ringPt = (n, i, r, y) => { const a = (i - .5) / n * 2 * PI; return [Math.sin(a) * r, y, Math.cos(a) * r] };
const lathe = (g, x, y, z, n, prof, col) => K.at(g, x, y, z, 0, () => { for (let j = 0; j < prof.length - 1; j++) { const [a, b] = prof[j], [c, d] = prof[j + 1]; for (let i = 0; i < n; i++) { const h = typeof col === 'string' ? col : col(i, j); if (!h) continue; const A = ringPt(n, i, a, b), B = ringPt(n, i + 1, a, b); if (c < .01) g.tri(A, B, [0, d, 0], h); else if (a < .01) g.tri([0, b, 0], ringPt(n, i + 1, c, d), ringPt(n, i, c, d), h); else g.quad(A, B, ringPt(n, i + 1, c, d), ringPt(n, i, c, d), h) } } });
const two = (g, a, b, c, h) => { g.tri(a, b, c, h); g.tri(a, c, b, h) };
// Pointed scallops hanging from a tent's edge
const scallops = (g, x, y, z, n, r, drop, col) => K.at(g, x, y, z, 0, () => { for (let i = 0; i < n; i++) { const a = ringPt(n, i, r, 0), b = ringPt(n, i + 1, r, 0); two(g, a, [(a[0] + b[0]) / 2, -drop, (a[2] + b[2]) / 2], b, col(i)) } });
// Swallow-tailed or pointed flag on a gold-tipped pole. Flies towards angle a
const flag = (g, x, y, z, H, len, h, a = .4, tail) => K.at(g, x, y, z, a, () => { g.cyl(0, 0, 0, .05, .035, H, 4, C.timber, 0); g.cyl(0, H - .02, 0, .1, 0, .2, 4, C.gold, 0); const t = H - .08, w = len * .5, m = [len * .5, t - w * .12, .12], q = [len * .5, t - w * .82, .12]; const F = (...p) => { g.quad(...p, h); g.quad(...p.slice().reverse(), h) }; F([0, t - w, 0], q, m, [0, t, 0]); if (tail) { two(g, q, [len, t - w * 1, 0], [len * .72, t - w * .5, .06], h); two(g, m, q, [len * .72, t - w * .5, .06], h); two(g, m, [len * .72, t - w * .5, .06], [len, t - w * .06, 0], h) } else two(g, q, [len, t - w * .5, 0], m, h) });
// A little peg person. up: one arm in the air; hat: pointed hat colour
const folk = (g, x, y, z, s, coat, skin, { a = 0, hat, up } = {}) => K.at(g, x, y, z, a, () => { g.cyl(0, 0, 0, .24 * s, .13 * s, .72 * s, 5, coat, 0); g.box(0, .7 * s, 0, .22 * s, .24 * s, .22 * s, skin); if (hat) { g.cyl(0, .9 * s, 0, .2 * s, 0, .26 * s, 4, hat) } else g.box(0, .9 * s, -.02 * s, .25 * s, .08 * s, .25 * s, '#5a3a28'); if (up) K.beam(g, [.1 * s, .6 * s, 0], [.32 * s, 1.05 * s, .06 * s], .09 * s, coat, 1) });
// Upright stripes on a wall that is already base colour
const stripes = (g, f, off, L, y0, y1, n, h) => { for (let i = 0; i < n; i += 2) { const s = -L / 2 + L * (i + .5) / n; K.strip(g, f, off, s, y0, s, y1, L / n, h) } };
// Striped square tent top, curving up to a point. m stripes on each side
const peak = (g, x, y, z, w, d, h, m, col, over = .15) => { const Q = (f, u, k) => { const W = (w / 2 + over) * k, D = (d / 2 + over) * k, s = u * 2 - 1; return f === 0 ? [x + s * W, z + D] : f === 1 ? [x + W, z - s * D] : f === 2 ? [x - s * W, z - D] : [x - W, z + s * D] }, P = (f, u, k, q) => { const p = Q(f, u, k); return [p[0], y + q, p[1]] }; for (let f = 0; f < 4; f++) for (let i = 0; i < m; i++) { const u = i / m, v = (i + 1) / m, c = col(i + f * (m % 2)); g.quad(P(f, u, 1, 0), P(f, v, 1, 0), P(f, v, .45, h * .42), P(f, u, .45, h * .42), c); g.tri(P(f, u, .45, h * .42), P(f, v, .45, h * .42), [x, y + h, z], K.snow ? SNOW : c); two(g, P(f, u, 1, .01), P(f, (u + v) / 2, 1, -.24), P(f, v, 1, .01), col(i + 1 + f * (m % 2))) } };

ART.add('playhouse', { age: 3, w: 8, d: 8, budget: 1600, draw(g, o) {
  const p = K.late(o), [c1, c2, c3] = paint(o), { r } = o, N = 12, R = 3.55, ap = R * Math.cos(PI / N), side = 2 * R * Math.sin(PI / N), y0 = .3, top = 4.1, mid = 2.15, ri = 2.2, ai = ri * Math.cos(PI / N), si = 2 * ri * Math.sin(PI / N), th = o.thatch, wood = o.wood, spin = r() < .5 ? 1 : -1;
  lathe(g, 0, 0, 0, N, [[R + .12, o.base], [R + .12, y0], [R, y0 + .001]], o.stone); lathe(g, 0, 0, 0, N, [[R, y0], [R, top]], (i, j) => i % 2 ? p.stucco : K.shift(p.stucco, .97));
  g.cyl(0, .1, 0, ri + .1, ri + .1, .1, N, '#c9ab78');
  for (let i = 0; i < N; i++) K.at(g, 0, 0, 0, i / N * 2 * PI, () => {
    const S = (a, b, c, d, t = .13) => K.strip(g, 0, ap + .025, a, b, c, d, t, wood), a = side / 2, tower = i === 2 || i === 10;
    S(-a, y0 + .07, a, y0 + .07); S(-a, mid, a, mid, .17); S(-a, top - .16, a, top - .16); S(-a + .06, y0, -a + .06, top); S(a - .06, y0, a - .06, top);
    if (i && !tower) { if (i % 2) { S(-a, y0, 0, mid, .1); S(a, y0, 0, mid, .1); K.strip(g, 0, ap + .06, 0, mid + .22, 0, top - .3, .66, i % 4 === 1 ? c1 : c2); K.strip(g, 0, ap + .08, 0, mid + .55, 0, mid + .95, .3, i % 4 === 1 ? C.gold : CREAM); two(g, [-.33, mid + .22, ap + .06], [0, mid - .06, ap + .06], [.33, mid + .22, ap + .06], i % 4 === 1 ? c1 : c2) } else { g.win(0, 0, mid + .6, ap + .02, .5, .8, wood); S(-a, mid + .3, a, mid + .3, .1); S(-a, mid, 0, y0, .1); S(a, mid, 0, y0, .1) } }
  });
  // Galleries round the yard, packed with people
  lathe(g, 0, 0, 0, N, [[ri, top + .3], [ri, .15]], '#5b3c2b');
  for (let i = 0; i < N; i++) if (i < 5 || i > 7) K.at(g, 0, 0, 0, i / N * 2 * PI + PI, () => { const z = -ai, S = (a, b, c, d, t, h, q = .03) => K.strip(g, 0, z + q, a, b, c, d, t, h), a = si / 2; for (const [y, c] of [[2.6, c1], [1, c2]]) { S(-a, y, a, y, .42, c, .08); S(-a, y + .24, a, y + .24, .08, C.gold, .09); if (y > 2) for (let k = 0; k < 3; k++) { const s = (k - 1) * .36 + (r() - .5) * .1, h = y + .46 + r() * .1; S(s, y + .2, s, h, .26, [c2, c3, CREAM, '#7a8f4a'][Math.floor(r() * 4)]); S(s, h, s, h + .24, .2, SKIN[Math.floor(r() * 4)]) } } S(-a, .2, -a, top + .2, .16, wood, .1) });
  // Thatch in a ring, sloping both ways
  const sn = K.snow, tc = (i, j) => j === 0 ? K.shift(th, .62) : j === 1 || j === 3 || j === 5 ? K.shift(th, .78) : j === 8 ? K.shift(th, .8) : sn && j > 3 ? SNOW : K.shift(th, (i + j) % 2 ? .97 : 1.04);
  lathe(g, 0, 0, 0, N, [[R - .05, top - .04], [R + .37, top - .12], [R + .39, top + .08], [3.47, 4.62], [3.52, 4.72], [3.16, 5.12], [3.2, 5.2], [2.86, 5.52], [2.72, 5.52], [2.3, 4.98], [2.26, 4.86], [1.9, 4.42], [1.9, 4.22], [2.25, 4.3]], tc);
  // Stair towers either side of the door
  for (const m of [-1, 1]) K.at(g, 0, 0, 0, m * PI / 3, () => K.at(g, 0, 0, ap + .1, 0, () => { g.box(0, o.base, 0, 1.2, y0 - o.base, 1.06, o.stone); g.box(0, y0, 0, 1.1, 4.5, .96, p.stucco2); for (const f of [0, 1, 3]) { const w = f ? .96 : 1.1, off = (f ? 1.1 : .96) / 2 + .025; for (const q of [-1, 1]) K.strip(g, f, off, q * (w / 2 - .06), y0, q * (w / 2 - .06), 4.8, .12, wood); for (const y of [mid, 3.6]) K.strip(g, f, off, -w / 2, y, w / 2, y, .12, wood) } g.win(0, 0, 2.6, .5, .34, .6, wood); g.win(0, 0, 1, .5, .34, .6, wood); g.win(0, 0, 3.86, .5, .5, .5, wood); peak(g, 0, 4.75, 0, 1.1, .96, 1.35, 2, i => i % 2 ? p.tile : K.shift(p.tile, 1.1), .2); flag(g, 0, 6, 0, .9, .8, m > 0 ? c1 : c2, m * -PI / 3 + .3) }));
  // Front door under a porch, with the laughing and the weeping mask
  g.box(0, o.base, ap + .3, 1.7, .22 - o.base, .7, C.stoneDark); K.arch(g, 0, 0, .3, ap + .04, 1.05, 1.5, { color: c1, ring: p.trim }); K.strip(g, 0, ap + .12, 0, .3, 0, 1.75, .05, DARK); 
  g.box(0, 2.06, ap + .24, 1.95, .12, .62, wood); for (const m of [-1, 1]) K.beam(g, [m * .84, .2, ap + .46], [m * .84, 2.08, ap + .46], .12, wood);
  K.block(g, [0, 2.78, ap + .2], [.92, 0, 0], [0, .58, 0], [0, 0, .06], c2, 'N'); K.strip(g, 0, ap + .28, -.92, 3.33, .92, 3.33, .1, C.gold); K.strip(g, 0, ap + .28, -.92, 2.23, .92, 2.23, .1, C.gold);
  for (const m of [-1, 1]) { const x = m * .43, z = ap + .29, y = 2.82, F = (pts, h, q) => K.face(g, pts.map(([a, b]) => [x + a, y + b, z + q]), h, [0, 0, 1]); F([[-.31, .33], [.31, .33], [.33, 0], [.19, -.31], [0, -.4], [-.19, -.31], [-.33, 0]], m < 0 ? CREAM : C.gold, 0); const e = m < 0 ? 1 : -1; for (const q of [-1, 1]) { K.strip(g, 0, z + .02, x + q * .07, y + .13 - .03 * e, x + q * .23, y + .13 - .03 * -e * (e > 0 ? 0 : 1), .09, DARK); K.strip(g, 0, z + .02, x, y - .17 - .06 * e, x + q * .19, y - .17 + .06 * e, .09, DARK) } }
  // The stage: painted posts, striped skirt, curtain, players
  g.box(0, .15, -.85, 2.5, 1.35, 2.2, C.plank); K.at(g, 0, 0, -.85, 0, () => { for (let i = 0; i < 6; i++) K.strip(g, 0, 1.13, -1.25 + (i + .5) * 2.5 / 6, .2, -1.25 + (i + .5) * 2.5 / 6, 1.42, 2.5 / 6, i % 2 ? CREAM : c1) });
  g.box(0, 1.5, -1.9, 2.6, 3.4, .5, p.stucco2); K.strip(g, 0, -1.6, 0, 1.5, 0, 3.5, 1.5, c1); K.strip(g, 0, -1.58, -.3, 1.5, -.3, 3.5, .12, K.shift(c1, .75)); K.strip(g, 0, -1.58, .3, 1.5, .3, 3.5, .12, K.shift(c1, .75)); K.strip(g, 0, -1.57, -.85, 3.55, .85, 3.55, .16, C.gold);
  for (const m of [-1, 1]) g.cyl(m * 1.1, 1.5, -.75, .13, .11, 2.6, 6, m > 0 ? c2 : c2, 0);
  K.roof(g, { z: -1.35, y: 4.1, w: 2.4, d: 1.4, h: .95, style: 'tile', color: p.tile, wall: '#35558c', over: .25, gable: .12, courses: 2 }); K.face(g, Array.from({ length: 8 }, (_, i) => [Math.cos(i * PI / 4) * .27, 4.45 + Math.sin(i * PI / 4) * .27, -.6]), C.gold, [0, 0, 1]);
  folk(g, -.45, 1.5, -.05, 1.1, c3, SKIN[0], { up: 1, hat: C.gold, a: .3 }); folk(g, .55, 1.5, -.1, 1.05, c2, SKIN[2], { a: -.6 });
  // The hut above, its trumpeter and the flag that says "play today"
  const zh = -2.35; g.box(0, 4.6, zh, 1.9, 2.1, 1.3, p.stucco); K.at(g, 0, 0, zh, 0, () => { for (const f of [0, 1, 2, 3]) { const w = f % 2 ? 1.3 : 1.9, off = (f % 2 ? 1.9 : 1.3) / 2 + .025; for (const s of [-w / 2 + .06, w / 2 - .06]) K.strip(g, f, off, s, 5, s, 6.7, .12, wood); K.strip(g, f, off, -w / 2, 6.62, w / 2, 6.62, .12, wood) } g.win(2, 0, 5.75, .67, .5, .55, wood); K.arch(g, 0, spin * .45, 5.5, .66, .5, .95, { color: DARK, ring: wood }); g.win(0, -spin * .45, 5.75, .67, .42, .5, wood) });
  K.roof(g, { z: zh, y: 6.7, w: 1.9, d: 1.3, h: 1.05, ridge: 'x', style: 'tile', color: p.tile, wall: p.stucco, over: .25, gable: .2, courses: 2 }); flag(g, 0, 7.7, zh, 2.3, 1.9, c1, .35, 1);
  g.box(0, 5.35, zh + .95, 1.7, .12, .7, wood); for (const m of [-1, 1]) K.beam(g, [m * .8, 5.4, zh + 1.25], [m * .8, 5.9, zh + 1.25], .08, wood); K.beam(g, [-.85, 5.88, zh + 1.25], [.85, 5.88, zh + 1.25], .08, wood);
  folk(g, spin * .4, 5.47, zh + .98, .95, c2, SKIN[1], { hat: c3 }); g.cyl(0, 0, 0, 0, 0, 0, 3, wood, 0); K.beam(g, [spin * .4, 6.24, zh + 1.1], [spin * .3, 6.42, zh + 1.75], .07, C.gold, 1); K.beam(g, [spin * .3, 6.42, zh + 1.75], [spin * .285, 6.45, zh + 1.88], .2, C.gold, 1);
} });

ART.add('balloon', { age: 3, w: 6, d: 6, budget: 900, draw(g, o) {
  const [c1, c2, c3] = paint(o), { r } = o, N = 14, spiral = r() < .45, m = r() < .5 ? 1 : -1, yb = 2 + r() * .4, drift = 0;
  const pr = [[.62, 0], [1.25, .75], [2.0, 1.75], [2.5, 2.9], [2.62, 3.85], [2.3, 5], [1.45, 5.9], [.45, 6.3], [0, 6.35]], ye = yb + 1.95;
  // Envelope: stripes or a twist, with a band of gold suns at its widest
  lathe(g, drift, ye, 0, N, pr, (i, j) => K.snow && j > 5 ? SNOW : j === 3 ? c2 : j === 0 ? C.gold : (spiral ? (i + j) % 2 : i % 2) ? CREAM : c1); lathe(g, 0, ye, 0, 7, [[.45, .5], [.6, .02]], DARK);
  K.at(g, 0, ye, 0, 0, () => { for (let i = 0; i < N; i++) { const q = (u, f, e = .04) => { const [a, b] = pr[3], [c, d] = pr[4], R = a + (c - a) * f + e, A = ringPt(N, i, R, b + (d - b) * f), B = ringPt(N, i + 1, R, 0); return [A[0] + (B[0] - A[0]) * u, A[1], A[2] + (B[2] - A[2]) * u] }; if (i % 2) g.quad(q(.5, .1), q(.86, .5), q(.5, .9), q(.14, .5), C.gold); else g.quad(q(.5, .28), q(.68, .5), q(.5, .72), q(.32, .5), CREAM); const a = ringPt(N, i, 2.55, 2.93), b = ringPt(N, i + 1, 2.55, 2.93); g.tri(a, [(a[0] + b[0]) * .475, 2.2, (a[2] + b[2]) * .475], b, i % 2 ? C.gold : c3); g.tri(a, b, [(a[0] + b[0]) * .475, 2.2, (a[2] + b[2]) * .475], C.gold) } g.cyl(0, 6.3, 0, .16, 0, .35, 5, C.gold) });
  // Basket, ropes, burner and passengers
  g.box(0, yb, 0, 1.25, .75, 1.05, '#b98448'); for (const f of [0, 1, 2, 3]) { const L = f % 2 ? 1.05 : 1.25, off = (f % 2 ? 1.25 : 1.05) / 2 + .02; K.strip(g, f, off, -L / 2, yb + .2, L / 2, yb + .2, .1, '#8f6030'); K.strip(g, f, off, -L / 2, yb + .44, L / 2, yb + .44, .1, '#d9a765') } g.box(0, yb + .72, 0, 1.4, .13, 1.2, c1); 
  for (const x of [-1, 1]) for (const z of [-1, 1]) { K.beam(g, [x * .58, yb + .8, z * .48], [x * .5, ye + .12, z * .42], .06, C.timber); g.box(x * .42, yb + .1, z * .62, .22, .3, .16, C.sack) }
  g.cyl(0, yb + 1.25, 0, .16, .2, .2, 6, C.brass); g.cyl(0, yb + 1.45, 0, .17, 0, .85, 5, C.flame, 0); K.smoke(g, 0, ye + 6.8, 0);
  folk(g, m * .34, yb + .42, .2, 1, c2, SKIN[Math.floor(r() * 4)], { up: 1, hat: c3 }); folk(g, -m * .32, yb + .42, .1, .95, c3, SKIN[Math.floor(r() * 4)], { a: .4 });
  // Launch deck with a ladder, and four guy ropes strung with pennants
  const deck = .55; for (const z of [-.95, 0, .95]) g.box(0, o.base, z, 2.3, deck - .1 - o.base, .16, C.timber); for (let i = 0; i < 5; i++) g.box(0, deck - .1, -1 + i * .5, 2.6, .12, .46, i % 2 ? C.plank : C.log);
  for (const s of [-.22, .22]) K.beam(g, [s, deck, 1], [s, yb + .75, .62], .07, C.timber); for (let i = 1; i < 4; i++) { const t = i / 4; K.beam(g, [-.22, lerp(deck, yb + .75, t), 1 - .38 * t], [.22, lerp(deck, yb + .75, t), 1 - .38 * t], .06, C.logEnd) } g.box(0, o.base, 1.45, 1, .28 - o.base, .5, C.stoneDark);
  for (const x of [-1, 1]) for (const z of [-1, 1]) { const px = x * 2.7, pz = z * 2.6, py = o.H(px, pz); g.box(px, py - .3, pz, .2, .75, .2, C.timber, .7); K.beam(g, [px, py + .35, pz], [x * .62, yb + .3, z * .5], .05, C.canvas); K.bunting(g, [px, py + .4, pz], [x * .62, yb + .35, z * .5], [c1, CREAM, c2, C.gold], 6, .05) }
  // Ticket booth and the next flight waiting
  const bx = -m * 2.15, bz = 1.2, by = o.H(bx, bz); K.at(g, bx, 0, bz, 0, () => { g.box(0, o.base, 0, .95, 1 - o.base, .8, c2); stripes(g, 0, .42, .95, by, .95, 5, CREAM); g.box(0, 1, 0, 1.05, .07, .9, C.plank); g.box(0, 1.07, -.3, .9, .75, .1, DARK); for (const q of [-.44, .44]) g.box(q, 1, .3, .07, .85, .07, C.timber); peak(g, 0, 1.85, 0, .9, .75, .8, 3, i => i % 2 ? CREAM : c1); folk(g, 0, .75, -.05, .8, c3, SKIN[1]) });
  folk(g, m * 1.75, o.H(m * 1.75, 1.5), 1.5, 1, c1, SKIN[2], { a: PI + m * .5, up: 1 }); folk(g, m * 2.2, o.H(m * 2.2, 1.05), 1.05, .7, c3, SKIN[3], { a: PI + .7, hat: c2 });
} });

// Carousel horse, nose towards local +x, on a gold pole reaching y = top
const horse = (g, coat, mane, cloth, y, top, bottom) => { K.block(g, [0, y, 0], [.36, 0, 0], [0, .15, 0], [0, 0, .12], coat, ''); K.block(g, [.42, y + .26, 0], [.1, .22, 0], [-.11, .05, 0], [0, 0, .08], coat, 'V'); K.block(g, [.6, y + .43, 0], [.17, -.09, 0], [.04, .08, 0], [0, 0, .07], coat); K.beam(g, [.26, y + .2, 0], [.42, y + .58, 0], .1, mane, 1); K.beam(g, [-.36, y + .08, 0], [-.56, y - .2, 0], .1, mane, 1); K.block(g, [-.02, y + .13, 0], [.16, 0, 0], [0, .06, 0], [0, 0, .15], cloth, 'V'); for (const m of [-1, 1]) { K.beam(g, [.27, y - .1, m * .07], [.52, y - .28, m * .07], .08, coat, 1); K.beam(g, [-.27, y - .1, m * .07], [-.46, y - .38, m * .07], .08, coat, 1) } K.beam(g, [0, bottom, 0], [0, top, 0], .06, C.gold) };
ART.add('carousel', { age: 3, w: 5, d: 5, budget: 1000, draw(g, o) {
  const [c1, c2, c3] = paint(o), { r } = o, N = 12, turn = r() * PI, R = 2.42, col = i => i % 2 ? CREAM : c1, ye = 3;
  lathe(g, 0, 0, 0, N, [[2.38, o.base], [2.38, .16], [2.2, .17], [2.2, .38], [0, .38]], (i, j) => j === 0 ? o.stone : j === 1 ? C.stone : j === 2 ? (i % 2 ? C.gold : c2) : i % 2 ? C.plank : '#b98d62');
  // Centre drum with painted panels and mirrors
  lathe(g, 0, 0, 0, 8, [[.72, .38], [.72, .8], [.62, .8], [.62, 2.5], [.95, 3.05]], (i, j) => j === 0 ? c1 : j === 1 ? C.gold : j === 2 ? (i % 2 ? CREAM : c2) : i % 2 ? c1 : CREAM); for (let i = 0; i < 8; i += 2) K.at(g, 0, 0, 0, (i + 1) / 8 * 2 * PI, () => { const a = .62 * Math.cos(PI / 8); K.arch(g, 0, 0, 1.05, a, .3, 1.15, { ring: C.gold, t: .06, seg: 3 }) });
  // Six horses, galloping
  const coats = ['#f7f1e4', '#8a5a3c', '#3f3a44', '#d9b27a', '#f7f1e4', '#a86a48'], cl = [c1, c2, c3];
  for (let i = 0; i < 6; i++) { const a = turn + i / 6 * 2 * PI; K.at(g, Math.sin(a) * 1.62, 0, Math.cos(a) * 1.62, a, () => { const y = 1.18 + (i % 2 ? .28 : 0); horse(g, coats[i], i % 3 === 0 ? C.gold : i % 3 === 1 ? '#f0e0c0' : c1, cl[i % 3], y, ye + .2, .38); if (i % 3 === 0) folk(g, -.03, y + .1, 0, .62, cl[(i + 1) % 3], SKIN[i % 4], { a: PI / 2, up: 1 }) }) }
  // Striped top: ceiling, painted board with gold studs, scallops, swooping roof and a crown
  lathe(g, 0, ye, 0, N, [[.9, .1], [R, 0]], (i) => i % 2 ? '#f3dca4' : CREAM); lathe(g, 0, ye, 0, N, [[R, 0], [R + .06, .38], [R + .2, .42], [R + .2, .52]], (i, j) => j ? C.gold : i % 2 ? c2 : K.shift(c2, 1.12)); scallops(g, 0, ye + .02, 0, 24, R + .02, .24, i => i % 2 ? C.gold : c1);
  for (let i = 0; i < N; i++) K.at(g, 0, ye, 0, i / N * 2 * PI, () => { const z = (R + .03) * Math.cos(PI / N) + .03; g.quad([0, .06, z - .01], [.16, .19, z], [0, .33, z + .01], [-.16, .19, z], C.gold) });
  lathe(g, 0, ye, 0, N, [[R + .2, .52], [1.55, .98], [.8, 1.6], [.42, 2.3]], (i, j) => K.snow && j > 0 ? (j > 1 || i % 2 ? SNOW : c1) : col(i)); lathe(g, 0, ye, 0, 8, [[.42, 2.22], [.56, 2.3], [.5, 2.46], [.3, 2.75], [0, 2.95]], (i, j) => j < 2 ? C.gold : i % 2 ? CREAM : c2); flag(g, 0, ye + 2.9, 0, 1.2, 1, c3, .4, 1);
  // Steps to the front, and a child with a toy balloon who is next
  g.box(0, o.base, 2.45, 1.2, .2 - o.base, .5, C.stoneDark);
  const s = r() < .5 ? 1 : -1, kx = s * 2.1, kz = 2.15, ky = o.H(kx, kz); folk(g, kx, ky, kz, .75, c2, SKIN[Math.floor(r() * 4)], { a: PI, up: 1 }); K.beam(g, [kx - .24, ky + .78, kz - .04], [kx - .1, ky + 1.7, kz], .03, CREAM); lathe(g, kx - .1, ky + 1.65, kz, 6, [[0, 0], [.27, .22], [.27, .48], [0, .7]], c1);
} });

ART.add('puppet-stage', { age: 3, w: 3, d: 3, budget: 500, draw(g, o) {
  const [c1, c2, c3] = paint(o), { r } = o, W = 1.9, D = 1.05, z = -.7, m = r() < .5 ? 1 : -1;
  K.at(g, 0, 0, z, 0, () => {
    g.box(0, o.base, 0, W + .16, .15 - o.base, D + .16, C.timber); g.box(0, .15, 0, W, 1.25, D, CREAM); g.box(0, 1.4, -D / 2 + .1, W, 1.4, .2, CREAM); for (const s of [-1, 1]) g.box(s * (W / 2 - .13), 1.4, .08, .26, 1.4, D - .16, CREAM); g.box(0, 2.62, 0, W, .2, D, CREAM);
    stripes(g, 0, D / 2 + .025, W, .15, 1.38, 7, c1); for (const f of [1, 3]) stripes(g, f, W / 2 + .025, D, .15, 2.8, 5, c1); stripes(g, 2, D / 2 + .025, W, .15, 2.8, 7, c1);
    // Backcloth: a painted hill, sun and sky
    const bz = -D / 2 + .22; K.strip(g, 0, bz, 0, 1.4, 0, 2.62, 1.4, '#7db4cf'); K.face(g, [[-.7, 1.4, bz + .02], [.7, 1.4, bz + .02], [.7, 1.75, bz + .02], [.1, 2.02, bz + .02], [-.7, 1.7, bz + .02]], '#6f9a4a', [0, 0, 1]); K.face(g, Array.from({ length: 6 }, (_, i) => [m * .4 + Math.cos(i * PI / 3) * .15, 2.33 + Math.sin(i * PI / 3) * .15, bz + .03]), C.gold, [0, 0, 1]);
    // Playboard, drawn curtains and a curly painted top
    K.block(g, [0, 1.42, D / 2 + .06], [W / 2 + .08, 0, 0], [0, .06, 0], [0, 0, .17], C.gold); for (const s of [-1, 1]) { const a = s * (W / 2), F = (p, h, q) => K.face(g, p.map(([u, v]) => [a - s * u, v, D / 2 + q]), h, [0, 0, 1]); F([[0, 1.48], [.32, 1.48], [.26, 1.95], [.62, 2.66], [0, 2.66]], c2, .04); K.strip(g, 0, D / 2 + .06, a - s * .02, 1.95, a - s * .3, 1.95, .1, C.gold) }
    const cz = D / 2 + .1, T = [[-1.08, 2.6], [1.08, 2.6], [1.08, 2.92], [.8, 3.08], [.52, 3.05], [.36, 3.38], [0, 3.55], [-.36, 3.38], [-.52, 3.05], [-.8, 3.08], [-1.08, 2.92]]; const fan = (P, q, h, dir) => { for (let i = 1; i < P.length; i++) K.face(g, [[0, 2.65, q], [...P[i - 1], q], [...P[i], q]], h, [0, 0, dir]); K.face(g, [[0, 2.65, q], [...P[P.length - 1], q], [...P[0], q]], h, [0, 0, dir]) }; fan(T, cz, C.gold, 1); fan(T, cz - .02, c2, -1); fan(T.map(([x, y]) => [x * .9, 2.66 + (y - 2.6) * .84]).slice(1), cz + .03, c2, 1);
    K.face(g, [[-.2, 3], [0, 2.8], [.2, 3], [0, 3.22]].map(p => [...p, cz + .06]), CREAM, [0, 0, 1]); scallops; for (let i = 0; i < 6; i++) { const w = 1.7 / 6, x = -.85 + i * w; g.tri([x, 2.64, cz + .04], [x + w / 2, 2.44, cz + .04], [x + w, 2.64, cz + .04], i % 2 ? C.gold : c1) }
    peak(g, 0, 2.82, -.1, W, D - .1, 1.15, 5, i => i % 2 ? CREAM : c1, .1); flag(g, 0, 3.9, -.1, 1.05, .95, c3, .4, 1);
    // Mr Punch with his stick, and the crocodile
    const px = m * -.4; g.cyl(px, 1.42, .3, .2, .13, .5, 5, c1, 0); g.box(px, 1.92, .3, .25, .25, .24, SKIN[0]); g.box(px + m * .05, 1.99, .45, .1, .09, .14, '#d9694a'); K.beam(g, [px, 2.14, .3], [px - m * .1, 2.42, .27], .17, c3, 1); K.beam(g, [px + m * .1, 1.75, .36], [px + m * .42, 2.2, .4], .07, C.timber, 1);
    const q = m * .4, G = '#4f8f45'; K.beam(g, [q + m * .12, 1.4, .3], [q + m * .06, 1.85, .32], .25, G, 1); K.beam(g, [q + m * .14, 1.98, .32], [q - m * .32, 2.16, .38], .16, G, 1); K.beam(g, [q + m * .12, 1.82, .32], [q - m * .28, 1.8, .38], .13, G, 1); K.beam(g, [q + m * .02, 1.9, .34], [q - m * .24, 1.98, .39], .08, CREAM, 1); g.box(q + m * .03, 2.1, .34, .12, .1, .22, CREAM);
  });
  // Two benches of children
  let i = 0; for (const [bz, n] of [[.55, 3], [1.15, 3]]) { const y = Math.max(o.H(-1, bz), o.H(1, bz)) + .28; g.box(0, y, bz, 2.3, .09, .3, C.plank); for (const s of [-.9, .9]) g.box(s, o.base, bz, .12, y - o.base, .22, C.timber); const gap = Math.floor(r() * 3); for (let k = 0; k < n; k++) { if (bz > 1 && k === gap) continue; folk(g, (k - 1) * .72 + (r() - .5) * .16, y + .08, bz, .62 + r() * .14, [c2, c3, c1, '#6f8f4a', c2][i], SKIN[(i + 1) % 4], { a: PI, hat: i % 2 ? [c1, c3][i >> 1 & 1] : 0, up: i === 2 }); i++ } }
} });

ART.add('fair-tents', { age: 3, w: 7, d: 6, budget: 1000, draw(g, o) {
  const [c1, c2, c3] = paint(o), { r } = o, m = r() < .5 ? 1 : -1, N = 14, bx = -m * 1.55, bz = -.95, col = i => i % 2 ? CREAM : c1;
  // The big round tent
  lathe(g, bx, 0, bz, N, [[1.72, o.base], [1.6, 1.9]], (i) => i === 0 ? DARK : col(i)); lathe(g, bx, 1.88, bz, N, [[1.55, 0], [1.88, 0]].reverse(), CREAM);
  lathe(g, bx, 1.88, bz, N, [[1.88, 0], [1.12, .85], [.5, 1.85], [0, 3.05]], (i, j) => K.snow && j > 0 ? (j > 1 || i % 2 ? SNOW : c1) : col(i)); scallops(g, bx, 1.92, bz, N, 1.9, .34, i => i % 2 ? c1 : C.gold); flag(g, bx, 4.75, bz, 1.5, 1.35, c2, .4, 1);
  K.at(g, bx, 0, bz, 0, () => { const y = o.H(bx, bz + 1.7); for (const s of [-1, 1]) { two(g, [s * .1, 1.75, 1.66], [s * .72, y, 1.95], [s * .42, y, 1.72], c1); two(g, [s * .1, 1.75, 1.66], [s * .45, 1.7, 1.62], [s * .72, y, 1.95], C.gold) } }); folk(g, bx, Math.max(0, o.H(bx, bz + 1.95)), bz + 1.98, 1.05, c2, SKIN[1], { up: 1, hat: c3 });
  // The fortune teller's square tent, crystal ball in the doorway
  const tx = m * 2.05, tz = -1.55; K.at(g, tx, 0, tz, 0, () => { const w = 2.1, d = 1.9; g.box(0, o.base, 0, w, 1.55 - o.base, d, c2); for (const f of [0, 1, 2, 3]) stripes(g, f, (f % 2 ? w : d) / 2 + .025, f % 2 ? d : w, f % 2 ? o.H(tx, tz) - .2 : -.35, 1.55, 5, C.gold); K.face(g, [[-.5, o.H(tx, tz), d / 2 + .06], [.5, o.H(tx, tz), d / 2 + .06], [0, 1.45, d / 2 + .06]], DARK, [0, 0, 1]); peak(g, 0, 1.55, 0, w, d, 1.75, 5, i => i % 2 ? C.gold : c2); flag(g, 0, 3.2, 0, .95, .9, c1, .3); const y = o.H(tx, tz + 1.25); g.cyl(0, y - .2, d / 2 + .3, .34, .26, .7, 6, c1); lathe(g, 0, y + .5, d / 2 + .3, 6, [[.06, 0], [.17, .12], [.13, .28], [0, .34]], '#bfe4ee') });
  // Try your strength: hammer, tower and bell
  const sx = m * .55, sz = .75, sy = o.H(sx, sz); K.at(g, sx, sy, sz, 0, () => { g.box(0, -.3, 0, .8, .45, .7, C.timber); g.box(0, .15, -.12, .42, 3.5, .16, CREAM); for (let i = 0; i < 6; i++) K.strip(g, 0, -.02, 0, .5 + i * .5, 0, .8 + i * .5, .3, [c2, c3, c1][i % 3]); g.box(0, 2.15, -.02, .3, .14, .1, C.iron); K.face(g, [[-.42, 3.62, .02], [.42, 3.62, .02], [.42, 4.05, .02], [0, 4.3, .02], [-.42, 4.05, .02]], c1, [0, 0, 1]); K.face(g, [[-.42, 3.62, -.22], [.42, 3.62, -.22], [.42, 4.05, -.22], [0, 4.3, -.22], [-.42, 4.05, -.22]], c1, [0, 0, -1]); g.cyl(0, 3.68, .16, .23, .1, .32, 7, C.gold) }); folk(g, sx + m * .72, o.H(sx + m * .72, sz + .3), sz + .3, 1.15, c1, SKIN[2], { a: -m * 1.4 }); K.beam(g, [sx + m * .7, sy + .75, sz + .4], [sx + m * 1.05, sy + 1.6, sz + .35], .07, C.logEnd); K.beam(g, [sx + m * .9, sy + 1.66, sz + .35], [sx + m * 1.25, sy + 1.52, sz + .35], .22, C.timber, 1);
  // Gingerbread stall, apple barrel, and pennants from pole to pole
  const gx = -m * 1.5, gz = 2.2; K.at(g, 0, o.H(gx, gz) - .04, 0, 0, () => K.stall(g, gx, gz, 0, c2, C.timber, ['#a8622f', '#e2a832', '#c8452f'])); const ax = m * 2.5, az = 1.95, ay = o.H(ax, az) - .03; K.barrel(g, ax, az, .6, ay); g.cyl(ax, ay + .58, az, .2, .06, .14, 6, '#c8372c');
  const px = m * 3.2, pz = 2.7, py = o.H(px, pz), qx = -m * 3.2, qy = o.H(qx, pz); for (const [x, y, h] of [[px, py, c2], [qx, qy, c3]]) { g.box(x, y - .4, pz, .11, 3.3, .11, C.timber); g.cyl(x, y + 2.9, pz, .13, 0, .24, 4, C.gold) }
  const cs = [c1, CREAM, c2, C.gold]; K.bunting(g, [px, py + 2.8, pz], [sx, sy + 3.75, sz], cs, 7, .35); K.bunting(g, [sx, sy + 3.75, sz], [qx, qy + 2.8, pz], cs, 9, .5); K.bunting(g, [sx, sy + 3.75, sz], [tx, 3.3, tz], cs, 6, .3);
} });
}
