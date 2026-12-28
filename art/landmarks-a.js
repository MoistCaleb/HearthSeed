// Random landmarks, first six: cathedral, keep, great oak, standing stones, lighthouse, domed baths.
{
const K = ART.K, C = K.C, TAU = Math.PI * 2, PALE = C.pale, DARK = '#3a2f2a';
// ---- flat shapes on a wall. face: 0 front, 1 right, 2 back, 3 left. colour null = a pane that glows at night
const on = (f, off) => f === 0 ? (u, v) => [u, v, off] : f === 1 ? (u, v) => [off, v, -u] : f === 2 ? (u, v) => [-u, v, -off] : (u, v) => [-off, v, u];
const panel = (g, f, off, pts, h) => { const P = on(f, off), q = pts.map(p => P(p[0], p[1])); for (let i = 1; i < q.length - 1; i++) if (h) g.tri(q[0], q[i], q[i + 1], h); else { g.v(g.w, q[0]); g.v(g.w, q[i]); g.v(g.w, q[i + 1]) } };
const archPts = (s, y, w, h, e, round) => round ? [[s - w / 2 - e, y - e], [s + w / 2 + e, y - e], [s + w / 2 + e, y + h - w / 2], [s + w * .3 + e * .7, y + h - w * .14 + e * .7], [s, y + h + e], [s - w * .3 - e * .7, y + h - w * .14 + e * .7], [s - w / 2 - e, y + h - w / 2]] : [[s - w / 2 - e, y - e], [s + w / 2 + e, y - e], [s + w / 2 + e, y + h - w * .8], [s, y + h + e * 1.6], [s - w / 2 - e, y + h - w * .8]];
// arched window, pointed or round, with a pale surround
const arch = (g, f, s, y, off, w, h, frame, { round = 0, fill = null, e = .09 } = {}) => { panel(g, f, off + .03, archPts(s, y, w, h, e, round), frame); panel(g, f, off + .06, archPts(s, y, w, h, 0, round), fill) };
const disc = (g, f, s, y, off, r, n, h) => panel(g, f, off, Array.from({ length: n }, (_, i) => { const a = (i + .5) / n * TAU; return [s + Math.cos(a) * r, y + Math.sin(a) * r] }), h);
const rose = (g, f, s, y, off, r, trim, cols) => { disc(g, f, s, y, off + .03, r * 1.18, 12, trim); disc(g, f, s, y, off + .06, r, 12, null); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, P = (k, b) => [s + Math.cos(a + b) * r * k, y + Math.sin(a + b) * r * k]; panel(g, f, off + .09, [P(.34, 0), P(.72, -.27), P(.95, 0), P(.72, .27)], cols[i % cols.length]) } disc(g, f, s, y, off + .1, r * .24, 6, C.gold) };
// many-sided drum turned so that flat sides face the four walls
const drum = (g, x, y, z, r0, r1, H, n, h, top = 1) => K.at(g, x, y, z, Math.PI / n, () => g.cyl(0, 0, 0, r0, r1, H, n, h, top));
const turned = (g, x, z, n, f) => K.at(g, x, 0, z, Math.PI / n, f);
// round, uneven lump of leaves: dark below, light on top. 6n triangles
const lump = (g, r, x, y, z, R, Y, h, n = 7, top) => {
  const off = r() * 6, rings = [[-.72, .62], [-.08, 1], [.62, .74]].map(([v, k], i) => Array.from({ length: n }, (_, j) => { const a = off - (j + (i & 1) * .5) / n * TAU, q = k * R * (.9 + r() * .2); return [x + Math.cos(a) * q, y + v * Y + (r() - .5) * .12 * Y, z + Math.sin(a) * q] })), k0 = g.k, hi = [x, y + Y, z], lo = [x, y - Y * .85, z];
  for (let j = 0; j < n; j++) { const m = (j + 1) % n, [A, B, D] = rings; g.k = k0 * .62; g.tri(lo, A[m], A[j], h); g.k = k0 * .78; g.tri(A[j], A[m], B[j], h); g.tri(B[j], A[m], B[m], h); g.k = k0 * 1; g.tri(B[j], B[m], D[m], h); g.tri(B[j], D[m], D[j], h); g.k = k0 * 1.13; g.tri(D[j], D[m], hi, top || h) } g.k = k0 };
// rough boulder standing in the ground
const rock = (g, r, x, z, R, y0, top, h, n = 6) => { const a0 = r() * 6, ring = (k, y, j0) => Array.from({ length: n }, (_, j) => { const a = a0 - (j + j0) / n * TAU, q = R * k * (.85 + r() * .3); return [x + Math.cos(a) * q, y + (r() - .5) * R * .3, z + Math.sin(a) * q] }), A = ring(1, y0, 0), B = ring(.72, top, .2), k0 = g.k, c = [x, top + R * .12, z]; for (let j = 0; j < n; j++) { const m = (j + 1) % n; g.k = k0 * (.88 + r() * .2); g.quad(A[j], A[m], B[m], B[j], h); g.k = k0 * 1.1; g.tri(B[j], B[m], c, h) } g.k = k0 };
// lean-to roof in courses between a low edge and a high edge, running along z
const lean = (g, x0, y0, x1, y1, z, len, n, t, h) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l * Math.sign(dx), ny = Math.abs(dx) / l, k0 = g.k; for (let i = 0; i < n; i++) { const u = (i + .5) / n, v = t * (n - i) * .5; g.k = k0 * (i % 2 ? .93 : 1.03); K.block(g, [x0 + dx * u + nx * v, y0 + dy * u + ny * v, z], [dx / n / 2 * 1.08, dy / n / 2 * 1.08, 0], [nx * t / 2, ny * t / 2, 0], [0, 0, len / 2], h) } g.k = k0 };
const spike = (g, x, y, z, w, H, h) => { const a = w / 2, p = [[x - a, y, z + a], [x + a, y, z + a], [x + a, y, z - a], [x - a, y, z - a]]; for (let i = 0; i < 4; i++) g.tri(p[i], p[(i + 1) % 4], [x, y + H, z], h) };
const flag = (g, x, y, z, L, H, h, pole = DARK) => { g.box(x, y, z, .09, H, .09, pole); for (const m of [0, 1]) { const q = [[x, y + H - .75, z + .01], [x + L * .55, y + H - .62, z + .12], [x + L, y + H - .42, z], [x + L * .55, y + H - .16, z + .12], [x, y + H - .05, z + .01]]; if (m) q.reverse(); for (let i = 1; i < 4; i++) g.tri(q[0], q[i], q[i + 1], h) } };
const banner = (g, f, s, y, off, w, h, c, trim) => { panel(g, f, off, [[s - w / 2, y], [s, y - w * .5], [s + w / 2, y], [s + w / 2, y + h], [s - w / 2, y + h]], c); disc(g, f, s, y + h * .55, off + .025, w * .27, 6, trim); K.strip(g, f, off + .03, s - w / 2 - .08, y + h, s + w / 2 + .08, y + h, .1, DARK) };
// odd stones showing in a plain wall
const ashlar = (g, r, f, off, s0, s1, y0, y1, n, h) => { const k = g.k; for (let i = 0; i < n; i++) { const w = .3 + r() * .25, s = lerp(s0 + w / 2, s1 - w / 2, r()), y = lerp(y0, y1, r()); g.k = k * (i % 2 ? .87 : 1.1); K.strip(g, f, off + .02, s - w / 2, y, s + w / 2, y, .2, h) } g.k = k };
const roofOf = o => o.hi.style === 'thatch' ? { style: 'tile', color: o.tint } : o.hi;

ART.add('mark-cathedral', { age: 2, w: 8, d: 14, budget: 2400, draw(g, o) {
  const { r, stone: st, base } = o, R = roofOf(o), P = .35, glass = ['#d2503f', '#3f7fb5', '#e0a93a', '#4f9a62'];
  // ground: plinth and steps
  g.box(0, base, -.55, 6.6, P - base, 11.6, C.stoneDark); drum(g, 0, base, -4.5, 2.65, 2.65, P - base, 12, C.stoneDark); g.box(0, base, -2, 7.7, P - base, 3, C.stoneDark);
  for (let i = 0; i < 3; i++) g.box(0, base, 5.4 + i * .1, 7.2 - i * .3, .3 - i * .1 - base, 2.4 + i * .28, i % 2 ? st : PALE);
  // nave, aisles, flying buttresses
  g.box(0, P, .6, 3.3, 5.3, 9.2, st); K.roof(g, { y: 5.65, z: .3, w: 3.3, d: 8.8, h: 2.7, ...R, over: .22, gable: 0, courses: 4 });
  for (const m of [-1, 1]) {
    const f = m > 0 ? 1 : 3, S = z => -m * z;
    g.box(m * 2.2, P, 1.6, 1.3, 2.3, 5, st); lean(g, m * 3.05, 2.6, m * 1.62, 3.75, 1.6, 5, 3, .1, R.color); K.strip(g, f, 1.68, S(-.7), 5.5, S(3.9), 5.5, .2, PALE);
    for (let i = 0; i < 4; i++) { const z = -.55 + i * 1.45; g.box(m * 3.35, base, z, .62, 3.5 - base, .4, st); g.box(m * 3.35, 3.5, z, .74, .14, .5, PALE); spike(g, m * 3.35, 3.64, z, .5, 1, PALE); K.beam(g, [m * 3.3, 3.35, z], [m * 1.6, 5.05, z], .24, PALE); if (i < 3) { arch(g, f, S(z + .72), 4, 1.65, .5, 1.3, PALE); arch(g, f, S(z + .72), .85, 2.85, .55, 1.45, PALE) } }
  }
  // transept with a rose window at each end
  g.box(0, P, -2, 7, 5, 2.3, st); K.roof(g, { y: 5.35, z: -2, w: 7, d: 2.3, h: 2.3, ridge: 'x', ...R, over: .2, gable: -.12, wall: st, courses: 3 });
  for (const m of [-1, 1]) { const f = m > 0 ? 1 : 3; rose(g, f, m * 2, 4.55, 3.5, .62, PALE, glass); for (const s of [-.5, .5]) arch(g, f, m * 2 + s, 1.1, 3.5, .45, 1.9, PALE); for (const z of [-3.1, -.9]) { g.box(m * 3.4, base, z, .5, 5.5 - base, .44, st); spike(g, m * 3.4, 5.5, z, .56, 1.5, PALE) } }
  // crossing spire
  drum(g, 0, 7, -2, .78, .7, 1.7, 8, st, 0); drum(g, 0, 8.7, -2, .88, .88, .14, 8, PALE); for (let f = 0; f < 4; f++) K.at(g, 0, 0, -2, 0, () => arch(g, f, 0, 7.65, .69, .3, .9, PALE)); drum(g, 0, 8.84, -2, .78, 0, 3.4, 8, R.color); g.box(0, 12.1, -2, .1, .75, .1, C.gold); g.box(0, 12.45, -2, .42, .1, .1, C.gold);
  // round east end: chapels low, choir high
  drum(g, 0, P, -4.5, 2.4, 2.4, 2, 12, st, 0); drum(g, 0, 2.35, -4.5, 2.6, 1.55, 1, 12, R.color, 0); drum(g, 0, P, -4.3, 1.62, 1.62, 5, 12, st, 0); drum(g, 0, 5.25, -4.3, 1.74, 1.74, .16, 12, PALE); drum(g, 0, 5.42, -4.1, 2, 1, 1.5, 12, R.color, 0); K.shade(g, 1.05, () => drum(g, 0, 6.86, -4.1, 1.1, 0, 1.62, 12, R.color)); g.box(0, P, -3.8, 4.6, 2, 1.4, st); for (const m of [-1, 1]) lean(g, m * 2.5, 2.4, m * 1.55, 3.32, -3.8, 1.5, 2, .08, R.color);
  for (let i = -2; i < 3; i++) { K.at(g, 0, 0, -4.5, i * Math.PI / 6, () => arch(g, 2, 0, .9, 2.32, .5, 1.2, PALE)); if (i % 2 === 0) K.at(g, 0, 0, -4.3, i * Math.PI / 6, () => arch(g, 2, 0, 3.7, 1.57, .5, 1.35, PALE)) }
  // twin towers, one a little taller, as if built by father and son
  for (const m of [-1, 1]) K.at(g, m * 2.35, 0, 5, 0, () => {
    const T = 8.6 + (m > 0 ? .9 : 0), a = 1.1; g.box(0, P, 0, 2.2, T - P, 2.2, st);
    for (const x of [-1, 1]) for (const z of [-1, 1]) { g.box(x * a, base, z * a, .42, T - 2.6 - base, .42, st); spike(g, x * a, T - 2.6, z * a, .42, .6, PALE); g.box(x * .98, T, z * .98, .36, .7, .36, st); spike(g, x * .98, T + .7, z * .98, .46, 1.1, PALE) }
    for (const y of [3.3, T - 2.75]) g.box(0, y, 0, 2.36, .16, 2.36, PALE); g.box(0, T - .1, 0, 2.5, .2, 2.5, PALE);
    for (const f of [0, 1, 2, 3]) for (const s of [-.42, .42]) arch(g, f, s, T - 2.3, a, .45, 1.8, PALE, { fill: DARK }); K.log(g, -.42 * m, T - 1.55, 1.18, .14, .19, 1, C.gold, C.gold, 5);
    arch(g, 0, 0, 3.8, a, .6, 1.8, PALE); arch(g, m > 0 ? 1 : 3, 0, 3.8, a, .6, 1.8, PALE); arch(g, 0, 0, P, a, .85, 1.9, PALE, { fill: o.accent, e: .16 }); ashlar(g, r, 0, a, -.8, .8, 2.7, 6, 5, st); ashlar(g, r, m > 0 ? 1 : 3, a, -.8, .8, .8, 6, 6, st);
    drum(g, 0, T + .1, 0, 1.12, .78, 1.6, 8, R.color, 0); K.shade(g, .93, () => drum(g, 0, T + 1.65, 0, .86, .42, 1.6, 8, R.color, 0)); drum(g, 0, T + 3.2, 0, .5, 0, 1.7, 8, R.color); g.box(0, T + 4.75, 0, .1, .6, .1, C.gold); g.box(0, T + 5, 0, .36, .1, .1, C.gold);
  });
  // west front: great door, rose window, gable with a gallery of little kings
  g.box(0, P, 5.2, 2.6, 6.8, 1.5, st); g.tri([-1.3, 7.15, 5.9], [1.3, 7.15, 5.9], [0, 9, 5.9], st); g.tri([1.3, 7.15, 5], [-1.3, 7.15, 5], [0, 9, 5], st); for (const m of [-1, 1]) K.beam(g, [m * 1.35, 7.1, 5.83], [0, 9.05, 5.83], .3, PALE); g.box(0, 9, 5.75, .12, .8, .12, C.gold); g.box(0, 9.4, 5.75, .46, .12, .12, C.gold);
  rose(g, 0, 0, 5.75, 5.95, .95, PALE, glass); g.box(0, 3.85, 6, 2.4, .14, .3, PALE); for (let i = 0; i < 5; i++) { g.box(-.84 + i * .42, 3.99, 6.05, .17, .42, .15, i % 2 ? PALE : '#d8c39a') }
  g.box(0, P, 6.15, 1.9, 2.2, .5, st); g.tri([-1.05, 2.55, 6.42], [1.05, 2.55, 6.42], [0, 3.8, 6.42], st); for (const m of [-1, 1]) K.beam(g, [m * 1.1, 2.45, 6.4], [0, 3.8, 6.4], .24, PALE, 1);
  panel(g, 0, 6.44, archPts(0, P, 1.25, 2.55, .1), PALE); panel(g, 0, 6.47, archPts(0, P, 1.1, 2.4, 0), C.stoneDark); panel(g, 0, 6.5, archPts(0, P, .95, 2.2, 0), C.gold); panel(g, 0, 6.53, [[-.47, P], [.47, P], [.47, P + 1.35], [-.47, P + 1.35]], '#6b3b2a'); K.strip(g, 0, 6.56, 0, P, 0, P + 1.35, .07, DARK);
} });

ART.add('mark-keep', { age: 2, w: 10, d: 10, budget: 2200, draw(g, o) {
  const { r, stone: st, base, wall, wood } = o, R = roofOf(o), cones = o.S.turrets, dk = C.stoneDark, Y = .2;
  const merlon = (x, y, z, a, w = .46) => g.box(x, y, z, w, .5, .3, st, a);
  g.box(0, base, 0, 8.4, Y - base, 8.4, '#9d8766');
  // curtain walls with battlements
  for (let f = 0; f < 4; f++) K.at(g, 0, 0, 0, f * Math.PI / 2, () => { const T = 3; g.box(0, base, 4, 6, T - base, .62, st); g.box(0, T, 4.06, 6, .14, .8, PALE); for (let i = 0; i < 6; i++) if (f || i < 1 || i > 4) merlon(-2.35 + i * .94, T + .14, 4.28, 0); if (f) { ashlar(g, r, 0, 4.31, -2.3, 2.3, .4, 2.7, 5, st); for (const s of [-1.2, 1.2]) K.strip(g, 0, 4.34, s, 1.3, s, 2.1, .12, DARK) } });
  // corner towers
  [[-3.75, 3.75, 4.7], [3.75, 3.75, 4.3], [3.75, -3.75, 5.2], [-3.75, -3.75, 4.6]].forEach(([x, z, T], i) => {
    drum(g, x, base, z, 1.38, 1.1, 1.2 - base, 8, st, 0); drum(g, x, 1.2, z, 1.1, 1.05, T - 1.2, 8, st, 0); K.shade(g, .85, () => drum(g, x, T - .35, z, 1.05, 1.3, .4, 8, st, 0)); drum(g, x, T + .05, z, 1.3, 1.3, .5, 8, st);
    if (cones) { K.cone(g, { x, z, y: T + .5, r: 1.48, h: 2.3, n: 8, style: R.style, color: R.color, courses: 2 }); g.box(x, T + 2.75, z, .1, .5, .1, C.gold) } else for (let j = 0; j < 8; j++) { const a = j / 8 * TAU; merlon(x + Math.sin(a) * 1.08, T + .55, z + Math.cos(a) * 1.08, a, .5) }
    K.at(g, x, 0, z, 0, () => { for (const f of [z > 0 ? 0 : 2, x > 0 ? 1 : 3]) arch(g, f, 0, T - 1.6, 1.0, .24, .75, PALE, { e: .06 }) });
  });
  // gatehouse: twin drums, portcullis, lowered bridge
  g.box(0, base, 3.9, 2.1, 4.1 - base, 1.3, st); g.box(0, 4.1, 3.9, 2.2, .14, 1.45, PALE); for (const s of [-.35, .35]) merlon(s, 4.24, 4.45, 0, .4);
  for (const m of [-1, 1]) { drum(g, m * 1.2, base, 4.2, .72, .62, 4.6 - base, 8, st, 0); K.shade(g, .85, () => drum(g, m * 1.2, 4.4, 4.2, .62, .78, .3, 8, st)); if (cones) K.cone(g, { x: m * 1.2, z: 4.2, y: 4.7, r: .88, h: 1.7, n: 8, style: R.style, color: R.color, courses: 2 }); else for (let j = 0; j < 6; j++) { const a = (j + .5) / 6 * TAU; g.box(m * 1.2 + Math.sin(a) * .62, 4.7, 4.2 + Math.cos(a) * .62, .36, .42, .24, st, a) } K.at(g, m * 1.2, 0, 4.2, 0, () => banner(g, 0, 0, 2.1, .68, .5, 1.5, o.accent, C.gold)) }
  arch(g, 0, 0, Y, 4.55, 1.1, 2.3, PALE, { fill: DARK, e: .1 }); for (const s of [-.3, 0, .3]) K.strip(g, 0, 4.64, s, 1.1, s, 2.2, .07, C.iron); for (const y of [1.25, 1.7]) K.strip(g, 0, 4.66, -.5, y, .5, y, .07, C.iron); arch(g, 0, 0, 2.95, 4.55, .36, .75, PALE);
  K.block(g, [0, Y / 2 + .02, 4.98], [.55, 0, 0], [0, .05, .01], [0, -.06, .42], C.plank); for (const m of [-.5, .5]) K.beam(g, [m, 1.9, 4.6], [m, .2, 5.3], .05, C.iron);
  // the great tower, with a timber fighting gallery under its roof
  K.at(g, -.7, 0, -1.3, 0, () => {
    const T = 7.6, a = 1.8; const q = [[-1, 1], [1, 1], [1, -1], [-1, -1]]; q.forEach((p, i) => { const n = q[(i + 1) % 4]; g.quad([p[0] * 2.15, Y, p[1] * 2.15], [n[0] * 2.15, Y, n[1] * 2.15], [n[0] * a, 1.6, n[1] * a], [p[0] * a, 1.6, p[1] * a], dk) }); g.box(0, 1.5, 0, a * 2, T - 1.5, a * 2, st);
    for (const x of [-1, 1]) for (const z of [-1, 1]) if (x < 0 || z > 0) g.box(x * a, Y, z * a, .5, T - Y, .5, st); g.box(0, 4.2, 0, a * 2 + .14, .16, a * 2 + .14, PALE);
    for (let f = 0; f < 4; f++) { for (const s of [-.75, .75]) { arch(g, f, s, 5, a, .42, 1.25, PALE); K.beam(g, on(f, a)(s * 1.6, T - .75), on(f, a + .42)(s * 1.6, T), .14, wood) } if (f !== 1) arch(g, f, 0, 2.6, a, .36, 1.05, PALE); ashlar(g, r, f, a, -1.5, 1.5, 1.9, 7, 5, st) }
    K.framed(g, 4.4, T, 4.4, 1.25, wall, wood, { studs: .88, brace: 0, mid: 0, t: .13 }); for (let f = 0; f < 4; f++) for (const s of [-.88, .88]) panel(g, f, 2.24, [[s - .25, T + .45], [s + .25, T + .45], [s + .25, T + .9], [s - .25, T + .9]], f % 2 ? DARK : null);
    K.hip(g, { y: T + 1.25, w: 4.4, d: 4.4, h: 2.7, ...R, over: .35, knob: 0, courses: 4 }); spike(g, 0, T + 3.85, 0, .24, .8, C.gold);
    // stair turret
    drum(g, a, Y, -a, .85, .8, 10.4 - Y, 8, st, 0); drum(g, a, 10.3, -a, .95, .95, .2, 8, PALE); K.cone(g, { x: a, z: -a, y: 10.5, r: 1.02, h: 2.1, n: 8, style: R.style, color: R.color, courses: 2 }); K.at(g, a, 0, -a, 0, () => { for (const [f, y] of [[1, 3], [1, 5.6], [2, 4.3], [1, 8.9], [2, 8.9], [0, 9.2]]) arch(g, f, 0, y, .75, .22, .7, PALE, { e: .05 }) }); flag(g, a, 12.3, -a, 1.5, 1.7, o.accent);
  });
  // great hall, well and a brazier in the yard
  K.at(g, 2.45, 0, -.5, 0, () => { g.box(0, Y, 0, 1.9, .5, 4, st); K.framed(g, 1.86, .7, 3.96, 1.5, wall, wood, { studs: 1, mid: 0, faces: [0, 1] }); K.roof(g, { y: 2.2, w: 1.9, d: 4, h: 1.7, ...R, wall, wood, over: .22, gable: .15, courses: 3 }); for (const s of [-1, 0, 1]) g.win(1, s, 1.05, .95, .36, .65, wood); K.at(g, 0, Y, 0, 0, () => g.door(0, 0, 2.02, o.accent)); K.chimney(g, .45, -1.1, 2, 4.4, dk) });
  g.cyl(-2.3, Y, 2.2, .5, .5, .5, 8, st); g.cyl(-2.3, .71, 2.2, .36, .36, .02, 8, C.water); for (const m of [-.45, .45]) g.box(-2.3 + m, Y, 2.2, .1, 1.3, .1, wood); K.roof(g, { x: -2.3, z: 2.2, y: 1.45, w: .9, d: .7, h: .45, style: 'shingle', color: R.color, courses: 1, over: .12, gable: .1, ridge: 'x' }); K.fire(g, 1.1, 2.3, .7, Y);
} });

ART.add('mark-oak', { age: 2, w: 6, d: 6, budget: 900, draw(g, o) {
  const { r, H } = o, c = o.clime.trees, bark = '#6d4c34', bark2 = '#7e5a3d', n = 8, spin = r() * 6;
  // trunk: roots flare out and follow the ground, then a slight twist
  const ring = (R, y, k, tw) => Array.from({ length: n }, (_, i) => { const a = -(i + tw) / n * TAU + spin, q = R * (i % 2 ? 1 : k); const x = Math.cos(a) * q, z = Math.sin(a) * q; return [x, y === null ? H(x, z) - .15 : y, z] }), rg = [ring(1.75, null, .55, 0), ring(.88, .75, .86, .1), ring(.66, 1.9, .95, .3), ring(.8, 3, .9, .5)];
  for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { const m = (i + 1) % n; g.k = i % 2 ? .92 : 1.08; g.quad(rg[j][i], rg[j][m], rg[j + 1][m], rg[j + 1][i], bark) } g.k = 1;
  // boughs and crown: a wide ring of lumps, a shoulder ring, a top
  const N = 7; for (let i = 0; i < N; i++) { const a = i / N * TAU + .45, R = 2.05 + (i % 2) * .15, y = 4.05 + (i % 3) * .28 + r() * .15; K.beam(g, [Math.sin(a) * .35, 2.3 + (i % 2) * .3, Math.cos(a) * .35], [Math.sin(a) * R * .85, y - .35, Math.cos(a) * R * .85], .3, bark2); lump(g, r, Math.sin(a) * R, y, Math.cos(a) * R, 1.12, .86, c[i % 3], 6) }
  for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .1 + r() * .3; lump(g, r, Math.sin(a) * 1.15, 5.15 + (i % 2) * .35, Math.cos(a) * 1.15, 1.45, .95, c[(i + 1) % 3], 7) } lump(g, r, .15, 6.05, -.1, 1.25, .85, c[1], 7);
  // seat round the trunk
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; if (i === 0 || i === 7) continue; const x = Math.sin(a) * 1.5, z = Math.cos(a) * 1.5, y = Math.max(.45, H(x, z) + .35); K.block(g, [x, y, z], [Math.cos(a) * .6, 0, -Math.sin(a) * .6], [0, .05, 0], [Math.sin(a) * .2, 0, Math.cos(a) * .2], C.plank, 'V'); K.beam(g, [x, H(x, z) - .1, z], [x, y, z], .14, C.timber) }
  // a very small front door, and nobody says whose
  K.at(g, 0, 0, 0, 0, () => { arch(g, 0, 0, .12, 1.18, .5, .92, C.stoneDark, { round: 1, fill: o.accent, e: .1 }); g.box(0, H(0, 1.3) - .2, 1.3, .7, .3, .5, C.stoneDark); disc(g, 0, .13, .5, 1.27, .05, 5, C.gold); arch(g, 0, .05, 1.42, .82, .3, .4, PALE, { round: 1, e: .07 }) });
  // swing and lanterns under the boughs
  const sx = 2.25, sy = H(sx, .9) + .55; for (const m of [-.3, .3]) K.beam(g, [sx, 3.9, .9 + m], [sx + .25, sy, .9 + m], .05, '#d9c79a'); g.box(sx + .25, sy - .04, .9, .34, .08, .8, o.accent);
  for (let i = 0; i < 5; i++) { const a = [.45, 2.24, 3.14, 4.04, 5.83][i], R = 2.2, x = Math.sin(a) * R, z = Math.cos(a) * R, y = 2.35 + r() * .35; K.beam(g, [x, y + .3, z], [x, 4, z], .04, DARK); g.box(x, y, z, .24, .3, .24, C.flame, a); spike(g, x, y + .3, z, .34, .2, DARK) }
} });

ART.add('mark-stones', { age: 2, w: 9, d: 9, budget: 700, draw(g, o) {
  const { r, H } = o, S = ['#a9a59d', '#96928c', '#b7b1a4'], moss = o.snow ? '#eef4f6' : o.clime.trees[1], pt = (x, z, u = .05) => [x, H(x, z) + u, z];
  // worn circle of ground, following the slope
  const worn = (R, h, u) => { for (let i = 0; i < 12; i++) { const a = -i / 12 * TAU, b = -(i + 1) / 12 * TAU; g.tri(pt(0, 0, u), pt(Math.cos(a) * R, Math.sin(a) * R, u), pt(Math.cos(b) * R, Math.sin(b) * R, u), h) } }; worn(2.5, o.clime.road, .05);
  // one upright: tapered, a little crooked, chipped top with moss
  const up = (x, z, a, w, t, y1, h, flat, tip = 0) => K.at(g, x, 0, z, a, () => { const y0 = H(x, z) - .5, k = flat ? .88 : .7, s = flat ? 0 : (r() - .5) * .5, q = [[-1, 1], [1, 1], [1, -1], [-1, -1]], A = q.map(p => [p[0] * w / 2, y0, p[1] * t / 2]), B = q.map(p => [p[0] * w / 2 * k + tip, y1 + p[0] * s, p[1] * t / 2 * k]); const t0 = .35 + r() * .3, M = q.map((p, i) => { const e = .97 + r() * .16; return [lerp(A[i][0], B[i][0], t0) * e, lerp(y0, y1, t0) + (r() - .5) * .5, lerp(A[i][2], B[i][2], t0) * e] }); for (let i = 0; i < 4; i++) { const m = (i + 1) % 4; K.shade(g, i % 2 ? .9 : 1, () => g.quad(A[i], A[m], M[m], M[i], h)); K.shade(g, i % 2 ? .96 : 1.08, () => g.quad(M[i], M[m], B[m], B[i], h)) } g.quad(B[0], B[1], B[2], B[3], flat ? h : moss) });
  // rough-hewn lintel, mossy on top; and a crow keeping watch
  const lintel = (a, T, h, b, col) => { const e = () => .9 + r() * .1, A = [[-a, b], [a, b], [a, -b], [-a, -b]], B = A.map(p => [p[0] * e(), T + h * (.92 + r() * .16), p[1] * e()]), k = [.62, .5, .7, .45]; for (let i = 0; i < 4; i++) { const m = (i + 1) % 4; g.quad([A[i][0], T, A[i][1]], [A[m][0], T, A[m][1]], B[m], B[i], col) } g.quad(B[0], B[1], B[2], B[3], S[2]); g.quad(...B.map((p, i) => [p[0] * (k[i] + .22), p[1] + .05, p[2] * .82]), moss) };
  const crow = (x, y) => { K.block(g, [x, y + .24, 0], [.24, .08, 0], [-.05, .13, 0], [0, 0, .11], '#26262c'); g.box(x + .24, y + .36, 0, .2, .2, .18, '#26262c'); g.box(x + .38, y + .42, 0, .14, .07, .07, C.gold); K.beam(g, [x - .2, y + .2, 0], [x - .48, y + .1, 0], .1, '#26262c') };
  // spiral carving that glows at night
  const spiral = (x, z, a, y, off, s, dir = 1) => K.at(g, x, 0, z, a, () => { let p = null; for (let i = 0; i < 9; i++) { const q = i * .95, R = s * (.12 + i * .11), n = [Math.cos(q) * R * dir, y + Math.sin(q) * R]; if (p) { const L = Math.hypot(n[0] - p[0], n[1] - p[1]), dx = -(n[1] - p[1]) / L * .045, dy = (n[0] - p[0]) / L * .045, P = [[p[0] - dx, p[1] - dy], [n[0] - dx, n[1] - dy], [n[0] + dx, n[1] + dy], [p[0] + dx, p[1] + dy]]; panel(g, 0, off, P, null) } p = n } });
  // outer ring of twelve places: three doorways with lintels, lone stones, two fallen
  const N = 12, R = 3.65, at = i => [Math.sin(i / N * TAU) * R, Math.cos(i / N * TAU) * R, i / N * TAU];
  for (const [i, j] of [[11.5, .5], [3, 4], [8, 9]]) { const [x0, z0, a0] = at(i), [x1, z1, a1] = at(j), T = 2.75 + H((x0 + x1) / 2, (z0 + z1) / 2); up(x0, z0, a0, .85, .6, T, S[0], 1); up(x1, z1, a1, .85, .6, T, S[2], 1); const am = i > j ? 0 : (a0 + a1) / 2; K.at(g, (x0 + x1) / 2, 0, (z0 + z1) / 2, am, () => { lintel(1.48, T, .55, .36, S[1]) }) }
  for (const i of [1.6, 5, 7, 10.2]) { const [x, z, a] = at(i); up(x, z, a + (r() - .5) * .3, .95, .55, H(x, z) + 2 + r() * .8, S[Math.floor(i) % 3], 0, i === 7 ? .7 : (r() - .5) * .25) }
  for (const [i, k, t] of [[6, 2.6, .5], [2.35, 3.75, 1.2]]) { const [, , a] = at(i), x = Math.sin(a) * k, z = Math.cos(a) * k; K.at(g, x, 0, z, a + t, () => { const y = Math.max(H(x, z), H(x + .9, z), H(x - .9, z)); g.box(0, y - .55, 0, 1.9, .95, .75, S[2]); g.quad([-.8, y + .42, .3], [.1, y + .42, .3], [.3, y + .42, -.3], [-.8, y + .42, -.3], moss) }) }
  // two great doorways inside, taller, facing the altar
  for (const m of [-1, 1]) { const x = m * 1.75, z = -.75, a = -m * .85, T = 3.9, c = Math.cos(a) * .68, s = Math.sin(a) * .68; up(x - c, z + s, a, .8, .65, T, S[2], 1); up(x + c, z - s, a, .8, .65, T, S[0], 1); K.at(g, x, 0, z, a, () => { lintel(1.27, T, .62, .44, S[1]); if (m > 0) crow(.7, T + .6) }); spiral(x + c, z - s, a, 2.75, .37, .4); spiral(x - c, z + s, a, 2.4, .37, .4, -1) }
  // altar with flowers, candles and a bowl
  g.box(0, H(0, 0) - .5, .5, 1.7, 1, .9, S[2]); g.box(0, .5, .5, 2, .22, 1.1, S[0]); K.at(g, 0, 0, .5, 0, () => { K.strip(g, 0, .575, -.5, .61, .5, .61, .07, C.gold) });
  g.cyl(0, .72, .5, .16, .3, .2, 6, C.gold); g.cyl(0, .9, .5, .2, 0, .5, 4, C.flame); [-.75, -.5, .55, .8].forEach((x, i) => g.box(x, .72, .35 + (i % 2) * .3, .1, .24 + (i % 2) * .12, .1, C.cloth));
  for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + r() * .4, x = Math.sin(a) * 1.35, z = .5 + Math.cos(a) * 1.05; K.at(g, x, H(x, z), z, 0, () => g.cyl(0, 0, 0, .06, .16, .26, 4, ['#e0506a', '#f2c14b', '#f1ece0'][i % 3])) }
} });

ART.add('mark-light', { age: 2, w: 5, d: 5, budget: 1000, draw(g, o) {
  const { r, base, wood, H } = o, R = o.lo, x = -.75, z = -.75, red = o.tint, white = '#f4efe4', Rk = ['#8a8580', '#77726f', '#9b958c'];
  // rocks heaped up around a stone platform
  drum(g, x, base, z, 1.8, 1.6, .75 - base, 10, o.stone); g.box(1, base, 1, 2.6, .4 - base, 2.2, o.stone);
  [[-1.9, .95, .75, .6], [-.8, 1.6, .65, .35], [-2, -.7, .6, .95], [-1.3, -2, .72, .8], [.3, -2, .75, .6], [1.5, -1.4, .85, .7], [2, -.45, .6, .35], [-1.75, 1.95, .5, .25]].forEach(([a, b, q, t], i) => rock(g, r, a, b, q, Math.min(base, H(a, b) - .3), H(a, b) + t, Rk[i % 3], 5));
  // striped tower
  K.at(g, x, 0, z, 0, () => {
    const n = 10, y0 = .75, B = 5, h = 1.35, rad = i => 1.12 - i * .1 + (i ? 0 : .1); for (let i = 0; i < B; i++) g.cyl(0, y0 + i * h, 0, rad(i), rad(i + 1), h, n, i % 2 ? red : white, 0); const T = y0 + B * h;
    K.shade(g, .9, () => g.cyl(0, T - .3, 0, .64, 1, .35, n, white, 0)); g.cyl(0, T + .05, 0, 1.08, 1.08, .14, n, DARK);
    // gallery rail, lamp room and the light
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, b = (i + 1) / 10 * TAU, p = [Math.cos(a) * 1, T + .19, Math.sin(a) * 1], q = [Math.cos(b) * 1, T + .19, Math.sin(b) * 1]; if (i % 2 === 0) g.box(p[0], p[1], p[2], .07, .5, .07, white); K.beam(g, [p[0], T + .66, p[2]], [q[0], T + .66, q[2]], .07, white) }
    drum(g, 0, T + .19, 0, .6, .6, .28, 8, red); drum(g, 0, T + .47, 0, .5, .5, .95, 8, '#ffdc6a', 0); for (let i = 0; i < 4; i++) K.at(g, 0, 0, 0, i * Math.PI / 2, () => { panel(g, 0, .5, [[-.07, T + .7], [.07, T + .7], [.07, T + 1.2], [-.07, T + 1.2]], null) }); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + .3927; g.box(Math.cos(a) * .55, T + .47, Math.sin(a) * .55, .08, .95, .08, DARK, -a) }
    K.cone(g, { y: T + 1.4, r: .82, h: .95, n: 8, style: 'tile', color: red, courses: 2 }); g.cyl(0, T + 2.25, 0, .16, .16, .2, 6, C.gold); g.box(0, T + 2.4, 0, .06, .6, .06, C.gold);
    g.win(0, 0, 3, .93, .34, .55, wood); g.win(0, 0, 5.4, .75, .3, .5, wood); g.win(2, 0, 4.2, .84, .34, .55, wood); K.at(g, 0, 0, 0, -Math.PI * .4, () => g.win(0, 0, 3.8, .87, .3, .5, wood));
  });
  // keeper's cottage tucked against it
  K.at(g, 1.05, .4, .95, 0, () => { const w = 2, d = 1.6; K.framed(g, w, 0, d, 1.15, o.wall, wood, { studs: 0, mid: 0, brace: 0, faces: [0, 1, 3] }); K.roof(g, { y: 1.15, w, d, h: 1.05, ridge: 'x', ...R, wall: o.wall, wood, over: .25, gable: .12, courses: 3 }); K.at(g, -.45, 0, 0, 0, () => g.door(0, 0, d / 2 + .02, o.accent)); g.win(0, .45, .4, d / 2 + .02, .4, .42, o.accent); g.win(1, 0, .4, w / 2 + .02, .4, .42, o.accent); K.chimney(g, .7, -.35, 1.3, 2.7, o.stone, .34) });
  g.box(.6, base, 2.2, .8, .22 - base, .35, o.stone);
  // a gull on the ridge
  g.box(1.55, 2.98, .95, .22, .2, .46, '#fbf8f0'); g.box(1.55, 3.15, 1.2, .17, .17, .17, '#fbf8f0'); g.box(1.55, 3.19, 1.33, .06, .06, .16, C.flame);
  // rowing boat pulled up, with an oar
  const by = Math.max(H(-.7, 2.1), H(-1.2, 2.1), H(-.2, 2.1)); K.at(g, -.75, by, 2.08, .25, () => { const P = [[-.75, 0], [-.4, .3], [.45, .28], [.8, 0], [.45, -.28], [-.4, -.3]]; P.forEach((p, i) => { const q = P[(i + 1) % 6]; g.quad([p[0] * .75, -.15, p[1] * .5], [q[0] * .75, -.15, q[1] * .5], [q[0], .36, q[1]], [p[0], .36, p[1]], o.accent) }); g.prism(P.map(p => [p[0] * .86, p[1] * .8]), .3, .33, '#5a3e2a'); g.box(.1, .34, 0, .16, .05, .5, C.plank); K.beam(g, [-.6, .4, .2], [.75, .42, -.12], .06, C.plank) });
} });

ART.add('mark-baths', { age: 2, w: 8, d: 8, budget: 1500, draw(g, o) {
  const { r, base, wall, tint } = o, Y = .5, st = o.stone, water = '#4fb9b8', shaft = '#efe3cf';
  const dome = (x, y, z, R, h, n) => { drum(g, x, y, z, R + .1, R + .1, .16, n, PALE); turned(g, x, z, n, () => { const k = g.k; let a = R, b = 0; for (let i = 1; i <= 5; i++) { const t = i / 5 * Math.PI / 2, a1 = Math.cos(t) * R, b1 = Math.sin(t) * h; g.k = k * (i % 2 ? 1 : .93); g.cyl(0, y + .16 + b, 0, a, i === 5 ? 0 : a1, b1 - b, n, tint, 0); a = a1; b = b1 } g.k = k }); g.cyl(x, y + h + .1, z, .13, .1, .3, 6, C.gold); g.cyl(x, y + h + .38, z, .17, 0, .5, 6, C.gold) };
  // terrace with the pool let into it
  g.box(0, base, -1.75, 7.6, Y - base, 4.1, st); for (const m of [-1, 1]) g.box(m * 2.9, base, 1.95, 1.8, Y - base, 3.3, st); g.box(0, base, 3.2, 4, Y - base, .8, st); for (let i = 0; i < 2; i++) g.box(0, base, 3.68 + i * .13, 2.4 + i * .3, .34 - i * .16 - base, .3, PALE);
  g.box(0, base, 1.55, 4.1, .2 - base, 2.7, '#3f9fa3'); g.quad([-2, .33, 2.8], [2, .33, 2.8], [2, .33, .3], [-2, .33, .3], water);
  // tiled rim in the site's colours, underwater steps, ripples
  for (const m of [-1, 1]) { g.box(m * 2.12, Y, 1.55, .26, .1, 2.8, m > 0 ? tint : tint); g.box(m * 1.0 + m * .5, Y, 2.92, 1.5, .1, .26, tint) } g.box(0, Y, .2, 4.5, .1, .26, tint); g.box(0, base, 2.6, 1, .4 - base, .4, PALE); for (const [x, z, w] of [[-1.2, 1.1, .7], [.9, 1.9, .9], [-.6, 2.2, .5], [1.2, .8, .5]]) g.quad([x - w / 2, .35, z + .04], [x + w / 2, .35, z + .04], [x + w / 2, .35, z - .04], [x - w / 2, .35, z - .04], '#c9efe9');
  // bathers: heads and shoulders, one with a towel on
  [[-1.3, 1.75, '#e8b894'], [-.65, .75, '#b77b55'], [1.35, 1.25, '#e2a981'], [.55, 1.0, '#8a5a3c']].forEach(([x, z, h], i) => { g.cyl(x, .345, z, .36, .36, .01, 6, '#c9efe9'); g.cyl(x, .3, z, .24, .1, .27, 6, h, 0); g.cyl(x, .56, z, .11, .13, .15, 6, h, 0); g.cyl(x, .7, z, .15, .07, .13, 6, ['#4a2f20', o.accent, '#c98a3a', '#2b2422'][i]) });
  // hall: high middle with the great dome, low wings with small ones
  g.box(0, Y, -1.95, 6.9, 1.9, 3.3, wall); g.box(0, Y + 1.9, -1.95, 7.15, .2, 3.55, PALE); g.box(0, Y + 2.1, -1.95, 3.7, 1, 3.3, wall); g.box(0, Y + 3.1, -1.95, 3.95, .18, 3.55, PALE);
  drum(g, 0, Y + 3.28, -1.95, 1.62, 1.62, .65, 12, wall, 0); for (let i = 0; i < 12; i += 1) if (i % 2 === 0) K.at(g, 0, 0, -1.95, i * TAU / 12, () => arch(g, 0, 0, Y + 3.4, 1.565, .3, .45, PALE, { round: 1, e: .06 })); dome(0, Y + 3.93, -1.95, 1.7, 1.6, 12);
  // star lights in the dome
  for (let i = 0; i < 6; i++) K.at(g, 0, 0, -1.95, (i + .5) * TAU / 6, () => { const y = Y + 4.09 + .94 * 1.6 * .62, q = 1.36; const P = (u, v) => [u, y + v * .8, q - v * .62]; const a = [P(0, -.16), P(.13, 0), P(0, .16), P(-.13, 0)].map(p => [p[0], p[1] + .03, p[2] + .03]); for (const t of [0, 1, 2, 0, 2, 3]) g.v(g.w, a[t]) });
  for (const m of [-1, 1]) { drum(g, m * 2.65, Y + 2.1, -1.95, .82, .82, .3, 8, wall, 0); dome(m * 2.65, Y + 2.4, -1.95, .85, .85, 8); arch(g, m > 0 ? 1 : 3, m * 1.95, 1.1, 3.45, .5, 1, PALE, { round: 1 }); arch(g, 2, m * 2.6, 1.1, 3.6, .5, 1, PALE, { round: 1 }); arch(g, 2, m * .8, 1.1, 3.6, .55, 1.9, PALE, { round: 1 }) }
  // colonnade: both sides of the pool under tiled roofs, and a porch before the doors
  const col = (x, z, h) => { g.box(x, Y, z, .4, .14, .4, PALE); g.cyl(x, Y + .14, z, .15, .12, h - .28, 6, shaft, 0); g.box(x, Y + h - .14, z, .38, .14, .38, PALE) };
  for (const m of [-1, 1]) { for (let i = 0; i < 4; i++) col(m * 2.55, .35 + i * 1, 1.6); g.box(m * 2.55, Y + 1.6, 1.8, .42, .18, 3.7, PALE); g.box(m * 3.6, Y, 1.62, .26, 1.6, 3.86, wall); lean(g, m * 3.85, Y + 1.62, m * 2.4, Y + 2.12, 1.65, 3.95, 3, .08, tint); K.at(g, 0, 0, 0, 0, () => { for (const z of [.9, 2.5]) arch(g, m > 0 ? 1 : 3, -m * z, 1, 3.73, .4, .85, PALE, { round: 1 }) }) }
  arch(g, 0, 0, Y, -.3, .95, 1.9, PALE, { round: 1, fill: '#6b3b2a', e: .16 }); for (const m of [-1, 1]) arch(g, 0, m * 1.15, Y + .5, -.3, .5, 1.1, PALE, { round: 1 }); arch(g, 0, 0, Y + 2.2, -.3, .7, .75, PALE, { round: 1 });
  // towels on a rail, and a lion's spout pouring into the pool
  for (const [z, c] of [[1, o.accent], [1.6, C.cloth], [2.2, '#e2a832']]) g.box(3.2, Y, z, .5, .35, .4, c); g.box(-1.2, Y, .2, .42, .5, .3, C.gold); K.beam(g, [-1.2, .85, .35], [-1.2, .33, .65], .14, '#c9efe9');
  K.smoke(g, -.9, .9, 1.6); K.smoke(g, .9, 1, 1.2); K.smoke(g, 0, Y + 6.3, -1.95);
} });
}
