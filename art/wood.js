// The Woodcutters' trade: log store, charcoal burner, sawmill, and a loose timber stack.
{
const K = ART.K, C = K.C, BARK = ['#8a633f', '#7a5536', '#96704a'], CUT = ['#d3a873', '#c49a68', '#dfba88'], CHIP = '#e6c795', DARK = '#3d2b1f';
const unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l) }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// Everything drawn inside follows the ground: each point is lifted by the slope under it, so uprights stay upright and nothing floats
const drape = (g, o, f) => { const s = [g.x, g.z, g.ca, g.sa], v = g.v; g.v = function (out, q) { v.call(this, out, q); const n = out.length, x = out[n - 3] - s[0], z = out[n - 1] - s[1]; out[n - 2] += o.H(x * s[2] - z * s[3], x * s[3] + z * s[2]) }; f(); delete g.v };
// A trunk between any two points, tapering, with pale cut ends. caps: 1 far end, 2 near end, 3 both
const trunk = (g, a, b, r, i = 0, { n = 6, caps = 3, taper = .9, bark = BARK[i % 3], cut = CUT[i % 3] } = {}) => {
  const d = unit([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), u = Math.abs(d[1]) > .95 ? [1, 0, 0] : unit(cross([0, 1, 0], d)), v = cross(d, u), R = (c, r) => Array.from({ length: n }, (_, j) => { const t = (j + .5) / n * 6.2832, p = Math.cos(t) * r, q = Math.sin(t) * r; return c.map((x, k) => x + u[k] * p + v[k] * q) }), A = R(a, r), B = R(b, r * taper);
  for (let j = 0; j < n; j++) { const k = (j + 1) % n; g.quad(A[j], A[k], B[k], B[j], bark) }
  for (let j = 1; j < n - 1; j++) { if (caps & 1) g.tri(B[0], B[j], B[j + 1], cut); if (caps & 2) g.tri(A[0], A[j + 1], A[j], cut) }
};
// Flat cut end facing the street
const disc = (g, x, y, z, r, h, n = 6) => { const p = j => [x + Math.cos(j / n * 6.2832 + .4) * r, y + Math.sin(j / n * 6.2832 + .4) * r, z]; for (let j = 1; j < n - 1; j++) g.tri(p(0), p(j), p(j + 1), h) };
// Cordwood stacked with its cut ends to the street: a dark core, a disc for each end and round logs along the top
const cordwood = (g, o, x, y, z, w, rows, depth, r = .15) => { const n = Math.floor(w / (r * 2)), dx = w / n, dy = r * 1.86; g.box(x, y, z, w - .08, rows * dy - .1, depth - .06, DARK);
  for (let i = 0; i < rows; i++) for (let j = 0; j < n; j++) { const c = CUT[Math.floor(o.r() * 3)], X = x - w / 2 + (j + .5) * dx, Y = y + r + i * dy; if (i === rows - 1) trunk(g, [X, Y, z - depth / 2], [X, Y, z + depth / 2], r, j, { n: 5, caps: 1, taper: 1, cut: c }); else disc(g, X, Y, z + depth / 2, r * 1.02, c) } };
// One slope of roof in courses, from the high edge (z0, y0) down to the low edge (z1, y1)
const slope = (g, x0, x1, z0, y0, z1, y1, color, n = 3, t = .17) => { const L = Math.hypot(z1 - z0, y1 - y0), dz = (z1 - z0) / L, dy = (y1 - y0) / L, s = Math.sign(dz), nz = -dy * s, ny = dz * s, c = L / n; for (let i = 0; i < n; i++) K.shade(g, i % 2 ? .93 : 1.03, () => { const u = (i + .5) * c, v = t / 2 + .05 * i; K.block(g, [(x0 + x1) / 2, y0 + dy * u + ny * v, z0 + dz * u + nz * v], [0, dy * (c / 2 + .04), dz * (c / 2 + .04)], [0, ny * t / 2, nz * t / 2], [(x1 - x0) / 2, 0, 0], color) }) };
const axe = (g, x, y, z, m = 1) => { K.beam(g, [x, y, z], [x + .5 * m, y + .52, z + .16], .07, C.plank, 1); K.block(g, [x + .02 * m, y + .04, z], [.13, .1 * m, 0], [-.05 * m, .06, 0], [0, 0, .045], '#8d939b') };
const block = (g, x, z, m) => { g.cyl(x, -.1, z, .38, .33, .6, 8, C.log, 0); g.cyl(x, .5, z, .33, .31, .03, 8, CUT[2]); axe(g, x, .52, z, m) };
const chips = (g, o, x, z, n, rx = .8, rz = .5) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + o.r(), d = .55 + o.r() * .45, X = x + Math.cos(a) * d * rx, Z = z + Math.sin(a) * d * rz, s = .1, y = .05, c = Math.cos(a * 3) * s, e = Math.sin(a * 3) * s; g.quad([X - c, y, Z + e], [X + e, y, Z + c], [X + c, y + .03, Z - e], [X - e, y + .03, Z - c], CHIP) } };
const sawhorse = (g, x, z, m) => { for (const s of [-.45, .45]) for (const q of [-1, 1]) K.beam(g, [x + s, -.05, z + q * .32], [x + s, .95, z - q * .14], .09, C.plank); trunk(g, [x - .85, .86, z], [x + .85, .86, z], .17, 0);
  const X = x + .18 * m; K.beam(g, [X, 1.02, z - .42], [X, 1.02, z + .42], .05, '#aab0b6'); K.beam(g, [X, 1.38, z - .42], [X, 1.38, z + .42], .07, C.log); for (const q of [-.42, .42]) K.beam(g, [X, .96, z + q], [X, 1.46, z + q], .07, C.log) }; // the bow saw, part way through
const plankStack = (g, x, y, z, w, rows, d) => { g.box(x, y, z, w - .2, rows * .19 - .08, d - .12, DARK); for (let i = 0; i < rows; i++) { const e = i % 2 * .1; g.box(x + e / 2, y + .03 + i * .19, z, w - e, .13, d - e / 2, i % 2 ? '#d9b480' : '#c99e68') } for (const s of [-.24, .24]) g.box(x + s * .4, y + rows * .19 + .03, z + s * d, w - .1, .13, d * .42, '#e2bf8d') };

ART.add('wood-1', { age: 1, w: 5, d: 4, budget: 900, draw(g, o) {
  const m = o.r() < .5 ? 1 : -1, hB = 2.75 + o.r() * .2, hF = 2.05, zB = -1.7, zF = -.25, X = 2;
  g.box(0, o.base, -.98, 4.3, .14 - o.base, 1.7, o.stone);
  for (const x of [-X, 0, X]) { g.box(x, o.base, zF, .17, hF - o.base, .17, o.wood); g.box(x, o.base, zB, .16, hB - o.base, .16, o.wood) }
  K.beam(g, [-X - .2, hF, zF], [X + .2, hF, zF], .17, o.wood, 1);
  for (const x of [-X, 0, X]) for (const s of [-1, 1]) if (Math.abs(x + s * .5) < X) K.beam(g, [x + s * .5, hF - .06, zF], [x, hF - .55, zF], .1, o.wood);
  // boarded back and ends
  g.box(0, .14, zB, X * 2, hB - .2, .08, C.plank); for (let i = 0; i < 6; i++) K.strip(g, 2, -zB + .06, -1.67 + i * .667, .16, -1.67 + i * .667, hB - .1, .06, C.timber); K.strip(g, 2, -zB + .07, -X, 1.3, X, 1.3, .13, o.wood);
  for (const x of [-X, X]) { K.beam(g, [x, hF - .02, zF], [x, hB, zB], .14, o.wood); for (const y of [.65, 1.35]) K.beam(g, [x, y, zB], [x, y, zF], .12, C.plank) }
  slope(g, -X - .32, X + .32, zB - .28, hB + .16, zF + .42, hF - .05, o.lo.color, 3, o.lo.style === 'thatch' ? .2 : .12);
  cordwood(g, o, -m * 1, .14, -.98, 1.75, 6, 1.2); cordwood(g, o, m * 1, .14, -.98, 1.75, 3 + Math.floor(o.r() * 2), 1.2);
  drape(g, o, () => {
    for (const z of [.35, 1.45]) g.box(m * 1.55, -.1, z, 1.65, .22, .18, C.timber);
    for (let i = 0; i < 6; i++) { const t = i < 3 ? 0 : i < 5 ? 1 : 2, x = m * 1.55 + (i - [1, 3.5, 5][t]) * .52, y = .37 + t * .44, e = o.r() * .22; trunk(g, [x, y, 1.85 - e], [x, y, .02 + e * .5], .27, i); disc(g, x, y, 1.87 - e, .11, '#a97a4c', 5) }
    sawhorse(g, -m * .35, .75, m); block(g, -m * 1.75, 1.2, m);
    chips(g, o, -m * 1.6, 1.25, 6); chips(g, o, -m * .3, .8, 4, .6, .6);
    for (let i = 0; i < 4; i++) { const x = -m * (1.05 + i % 2 * .32), z = 1.62 - (i >> 1) * .25; K.block(g, [x, .07, z], [.13, 0, .03], [0, .1, 0], [-.05, 0, .2], CUT[i % 3], 'V') }
  });
} });

ART.add('wood-2', { age: 1, w: 5, d: 4, budget: 900, draw(g, o) {
  const m = o.r() < .5 ? 1 : -1, R = 1.5, cx = -m * .9, cz = .1, H = 2.05, turf = ['#6f7a3c', '#7d6a42', '#5d6b35'], earth = ['#6b5138', '#5d4530', '#77593c'];
  drape(g, o, () => {
    // the clamp: a dome of sods and earth, scorched black at the crown, coals showing through the vents
    const n = 11, lv = 5, P = (i, j) => { const a = -(j + (i % 2) * .5) / n * 6.2832, e = i / lv * 1.42; return [cx + Math.cos(a) * Math.cos(e) * R, i ? Math.sin(e) * H : -.15, cz + Math.sin(a) * Math.cos(e) * R] };
    for (let i = 0; i < lv; i++) for (let j = 0; j < n; j++) { const s = i % 2, a = P(i, j), b = P(i, j + 1), c = P(i + 1, j + s), d = P(i + 1, j + s + 1), u = o.r(), h = i === lv - 1 ? C.soot : i === lv - 2 ? (u < .6 ? '#443a30' : earth[1]) : i === 0 ? (u < .5 ? turf[j % 3] : earth[0]) : u < .42 ? turf[j % 3] : earth[(i + j) % 3], h2 = i > 2 ? h : (i + j) % 3 ? h : earth[2]; g.tri(a, b, c, h); g.tri(b, d, c, h2) }
    g.cyl(cx, H - .06, cz, .34, .27, .16, 7, '#1d1917', 0); g.cyl(cx, H + .07, cz, .24, 0, .12, 5, C.ember); K.smoke(g, cx, H + .4, cz);
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.2832 + .5, e = .36, r = R * Math.cos(e), y = H * Math.sin(e) - .1; K.at(g, cx + Math.sin(a) * (r - .07), y, cz + Math.cos(a) * (r - .07), a, () => { K.block(g, [0, .1, .04], [.17, 0, 0], [0, .13, 0], [0, 0, .08], '#1d1917', 'NV'); g.quad([-.1, .03, .135], [.1, .03, .135], [.1, .18, .135], [-.1, .18, .135], C.ember) }); if (i % 3 === 0) K.smoke(g, cx + Math.sin(a) * r, y + .3, cz + Math.cos(a) * r) }
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.2832 + .2; g.box(cx + Math.cos(a) * (R - .06), -.1, cz + Math.sin(a) * (R - .06), .34, .26 + o.r() * .1, .5, i % 2 ? C.stoneDark : o.stone, -a) }
    // ladder up the side for tending it
    const la = m * .75, lx = Math.sin(la), lz = Math.cos(la); for (const s of [-.2, .2]) K.beam(g, [cx + lx * (R + .32) + lz * s, -.05, cz + lz * (R + .32) - lx * s], [cx + lx * .5 + lz * s, H + .3, cz + lz * .5 - lx * s], .08, C.plank);
    for (let i = 1; i < 6; i++) { const t = i / 6, q = R + .32 - t * (R - .18), y = t * (H + .3); K.beam(g, [cx + lx * q + lz * .2, y, cz + lz * q - lx * .2], [cx + lx * q - lz * .2, y, cz + lz * q + lx * .2], .06, CUT[1]) }
    // the collier's hut: poles crossed at the top, covered with thatch or turf, a curtain for a door
    const hx = m * 1.42, hz = .3, hr = 1.02, hh = 1.95, cover = o.thatch;
    g.cyl(hx, -.1, hz, hr + .06, .62, 1, 8, turf[0], 0); g.cyl(hx, .68, hz, .83, .8, .14, 8, cover, 0); g.cyl(hx, .82, hz, .8, 0, hh - .72, 8, cover);
    for (let i = 0; i < 5; i++) { const a = i / 5 * 6.2832 + .5, c = Math.cos(a), s = Math.sin(a); K.beam(g, [hx + c * .2, hh - .4, hz + s * .2], [hx - c * .15, hh + .28, hz - s * .15], .1, o.wood, 1) }
    K.at(g, hx, 0, hz, 0, () => { for (const s of [-1, 1]) { K.beam(g, [s * .42, -.05, 1.12], [0, 1.3, .84], .12, o.wood, 1); const c = [[s * .4, 0, 1.08], [s * .5, 0, .7], [0, 1.24, .82]]; g.tri(...(s > 0 ? c : c.reverse()), cover) } g.tri([-.4, 0, 1.09], [.4, 0, 1.09], [0, 1.25, .83], '#241a14'); g.tri([-.4, .02, 1.12], [-.06, .02, 1.12], [0, 1.22, .86], o.accent) });
    // cordwood for the next burn; charcoal in a black heap and sacks
    for (const s of [-1, 1]) g.box(m * 1.6 + s * .84, -.1, -1.35, .11, 1.95, .11, o.wood); cordwood(g, o, m * 1.6, 0, -1.35, 1.56, 5, .8, .155); K.at(g, m * 1.6, 0, -1.35, Math.PI, () => { for (let i = 0; i < 4; i++) for (let j = 0; j < 5; j++) disc(g, -.62 + j * .31, .16 + i * .288, .4, .165, CUT[(i * 2 + j) % 3], 4) });
    g.cyl(m * .5, -.05, 1.68, .38, .1, .4, 6, '#2a2628'); g.cyl(m * .12, -.05, 1.75, .26, .08, .26, 5, '#353034');
    K.sack(g, m * 2.2, 1.5, 0, 1.25); K.sack(g, m * 1.98, 1.78, 0, 1.25, '#4a4038');
    // wattle hurdle against the wind
    const f = [[-m * 2.35, -1.2], [-m * 1.55, -1.75], [-m * .6, -1.85], [m * .45, -1.8]]; for (let i = 0; i < 4; i++) g.box(f[i][0], -.1, f[i][1], .11, 1.4, .11, o.wood); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const [a, b] = [f[i], f[i + 1]]; K.beam(g, [a[0], .25 + j * .38, a[1]], [b[0], .25 + j * .38, b[1]], .3, (i + j) % 2 ? '#9a7a50' : '#86673f') }
  });
} });

ART.add('wood-3', { age: 2, w: 5, d: 4, budget: 900, draw(g, o) {
  const m = o.r() < .5 ? 1 : -1, W = 4.6, D = 2.1, z0 = -.85, y = .2, H = 2.1, tx = -m * .6, tw = 1.9, zF = z0 + D / 2, zB = z0 - D / 2, top = 3.5 + o.r() * .15;
  g.box(0, o.base, -.47, W + .16, y - o.base, 2.95, o.stone);
  const ex = W / 2 - .1; for (const [x, z] of [[-ex, zF - .1], [-ex, zB + .1], [ex, zF - .1], [ex, zB + .1], [tx - tw / 2 + .1, .84], [tx + tw / 2 - .1, .84]]) g.box(x, y, z, .2, H, .2, o.wood);
  for (const z of [zF - .1, zB + .1]) K.beam(g, [-ex - .1, y + H, z], [ex + .1, y + H, z], .2, o.wood, 1);
  for (const s of [-1, 1]) K.beam(g, [tx + s * (tw / 2 - .1), y + H - .5, .84], [tx + s * .42, y + H - .02, .84], .12, o.wood);
  // boarded back wall and lime-washed far end
  g.box(0, y, zB + .1, W - .3, H, .08, C.plank); for (let i = 0; i < 6; i++) K.strip(g, 2, -zB - .03, -1.9 + i * .76, y, -1.9 + i * .76, y + H, .06, C.timber);
  K.roof(g, { z: z0, y: y + H, w: W, d: D, h: 1.15, ridge: 'x', courses: 3, ...o.hi, wall: o.wall, wood: o.wood, over: .3, gable: .15 });
  // the saw tower: a tall framed gable over the frame, facing the street
  const td = 2.55; K.at(g, tx, 0, .95 - td / 2, 0, () => { K.framed(g, tw, y + H - .05, td, top - y - H + .05, o.wall, o.wood, { studs: .65, mid: 0, brace: 0, faces: [0, 1, 2, 3] }); K.roof(g, { y: top, w: tw, d: td, h: 1.3, courses: 3, ...o.hi, wall: o.wall, wood: o.wood, over: .26, gable: .26 }); g.win(0, 0, y + H + .32, td / 2 + .03, .42, .62, o.accent); disc(g, 0, top + .52, td / 2 + .06, .33, o.accent, 9); disc(g, 0, top + .52, td / 2 + .085, .19, '#d5dade', 7) });
  // the saw frame, its long blade, and the great log on its carriage: bark on one side, sawn boards on the other
  const lz = .42, ly = 1.02, F = '#c98f4e';
  for (const s of [-.42, .42]) g.box(tx + s, y, lz + .02, .13, H - .1, .16, F); for (const h of [y + .15, y + H - .3]) g.box(tx, h, lz + .02, .95, .16, .2, F);
  K.block(g, [tx, y + 1.02, lz + .06], [.09, 0, 0], [0, .72, 0], [0, 0, .03], '#c3cad0', 'vV'); for (let i = 0; i < 6; i++) { const h = y + .4 + i * .23; g.tri([tx + m * .08, h, lz + .092], [tx + m * .2, h + .11, lz + .092], [tx + m * .08, h + .22, lz + .092], '#c3cad0') }
  trunk(g, [tx + m * .12, ly, lz], [m * 2.55, ly, lz], .37, 0, { n: 9, taper: .95 });
  for (let i = 0; i < 4; i++) { const h = [.24, .32, .32, .24][i]; K.block(g, [tx - m * .85, ly, lz - .27 + i * .18], [.75, 0, 0], [0, h, 0], [0, 0, .06], i % 2 ? '#d9b480' : '#e2bf8d') }
  for (const s of [-1, 1]) g.box(.05, y + .28, lz + s * .24, W - .3, .12, .1, C.timber); for (const x of [-1.9, -.1 * m, 1.9]) g.box(x, y, lz, .14, .3, .62, C.timber);
  drape(g, o, () => {
    // sheerlegs swinging in the next trunk
    const cx = m * 1.62, T = [cx, 4.55, 1.15]; for (const s of [-1, 1]) K.beam(g, [cx + s * .74, -.1, 1.8], [cx - s * .07, 4.75, 1.12], .15, o.wood, 1); K.beam(g, [cx - .55, 1.25, 1.61], [cx + .55, 1.25, 1.61], .11, o.wood);
    K.beam(g, T, [cx, 3.4, -.85], .06, C.sack); g.box(cx, 4.05, 1.15, .2, .34, .2, C.iron); const ry = 2.6; K.beam(g, [cx, 4.1, 1.15], [cx, ry + .65, 1.15], .06, C.sack); for (const s of [-.45, .45]) K.beam(g, [cx, ry + .65, 1.15], [cx + s, ry + .2, 1.15], .05, C.sack);
    trunk(g, [cx - .95, ry - .06, 1.15], [cx + .85, ry + .06, 1.15], .27, 2, { n: 7 });
    // trunks waiting, sawn boards seasoning, sawdust
    for (let i = 0; i < 3; i++) { const y = .2 + (i > 1) * .38, z = 1.2 + (i > 1 ? .23 : i * .46); trunk(g, [cx - .8, y, z], [cx + .7, y, z], .23, i) }
    plankStack(g, -m * 1.55, -.02, 1.45, 1.7, 4, .75); g.cyl(-m * .2, -.05, 1.4, .42, .06, .42, 7, CHIP);
  });
} });

ART.add('wood-extra', { age: 1, w: 3, d: 3, budget: 250, draw(g, o) {
  const a = (o.r() - .5) * .5, m = o.r() < .5 ? 1 : -1; drape(g, o, () => K.at(g, 0, 0, -.1, a, () => {
    for (const z of [-.7, .6]) g.box(0, -.1, z, 2.1, .24, .18, C.timber);
    for (let i = 0; i < 6; i++) { const t = i < 3 ? 0 : i < 5 ? 1 : 2, x = (i - [1, 3.5, 5][t]) * .62, y = .44 + t * .53, e = (o.r() - .5) * .3; trunk(g, [x, y, 1.12 + e], [x, y, -1.12 + e], .31, i); disc(g, x, y, 1.14 + e, .13, '#a97a4c', 5) }
    for (const s of [-1, 1]) for (const z of [-.7, .6]) K.beam(g, [s * 1.0, -.1, z], [s * 1.06, .95, z], .1, o.wood, 1);
    axe(g, -.1 * m, 1.78, .55, m); chips(g, o, 0, 1.2, 5, 1, .25);
  }));
} });
}
