// Shared parts for every building in ages 1 and 2, after the civ builder's kit: stone footings, timber frames,
// layered roofs, chimneys and yard props. Parts draw into a Geo (view.js): one merged, vertex-coloured mesh.
// Local coordinates in metres: +z is the door side facing the street, y is up, 0 is the ground at the lot's centre.
const ART = { list: {} };
{
const K = ART.K = {};
const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l) }, cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mul = (v, k) => v.map(x => x * k), sum = (...v) => [0, 1, 2].map(i => v.reduce((a, b) => a + b[i], 0));

// Colours that don't change with the site. Site colours (wall, roof, wood, stone, thatch) come in `o`.
K.C = { timber: '#6b4a30', log: '#8a633f', logEnd: '#c49a68', plank: '#a57d55', stone: '#b5ab9d', stoneDark: '#8a8278', thatch: '#c2a05a', thatchDark: '#94733a', earth: '#7a5a3e', mud: '#5f4632', sack: '#d8c49a', iron: '#4a4a50', soot: '#322c29', ember: '#ff8a30', flame: '#ffc84a', clay: '#b87248', leaf: '#6b8f3f', leafDark: '#4a7a3a', straw: '#dcb95e', cloth: '#f3e8d2', slate: '#5f6b78', pale: '#f1e8d7', glass: '#5a6b76', gold: '#e0b64f', water: '#3f8f98' };
const SNOW = '#eef3f6';
const ROOF = { thatch: { t: .2, n: 3, lip: .05 }, tile: { t: .09, n: 4, lip: .04 }, slate: { t: .07, n: 4, lip: .03 }, shingle: { t: .1, n: 3, lip: .04 } };

// Draw something at an offset and turned: K.at(g, x, y, z, angle, () => { ... })
K.at = (g, x, y, z, a, f) => { const s = [g.x, g.y, g.z, g.ca, g.sa]; g.x = s[0] + x * s[3] + z * s[4]; g.y = s[1] + y; g.z = s[2] - x * s[4] + z * s[3]; const c = Math.cos(a), n = Math.sin(a); g.ca = s[3] * c - s[4] * n; g.sa = s[4] * c + s[3] * n; f(); [g.x, g.y, g.z, g.ca, g.sa] = s };
// Draw with a lighter or darker shade
K.shade = (g, k, f) => { const s = g.k; g.k *= k; f(); g.k = s };
// A block from its centre and three half-axes. skip: string of faces to leave out, from 'u','U','v','V','n','N' (capital = negative side)
K.block = (g, c, U, V, N, h, skip = '') => {
  if (cross(U, V).reduce((a, x, i) => a + x * N[i], 0) < 0) U = mul(U, -1); const p = (u, v, n) => sum(c, mul(U, u), mul(V, v), mul(N, n)), q = (k, ...a) => { if (!skip.includes(k)) g.quad(...a.map(x => p(...x)), h) };
  q('u', [1, -1, -1], [1, 1, -1], [1, 1, 1], [1, -1, 1]); q('U', [-1, -1, 1], [-1, 1, 1], [-1, 1, -1], [-1, -1, -1]);
  q('v', [-1, 1, -1], [-1, 1, 1], [1, 1, 1], [1, 1, -1]); q('V', [1, -1, -1], [1, -1, 1], [-1, -1, 1], [-1, -1, -1]);
  q('n', [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]); q('N', [-1, 1, -1], [1, 1, -1], [1, -1, -1], [-1, -1, -1]);
};
// A square beam between two points, any direction. 8 triangles, 12 with ends
K.beam = (g, a, b, t, h, ends = 0) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], n = norm(d), u = Math.abs(n[1]) > .99 ? [1, 0, 0] : norm(cross([0, 1, 0], n)), v = cross(n, u); K.block(g, mul(sum(a, b), .5), mul(u, t / 2), mul(v, t / 2), mul(d, .5), h, ends ? '' : 'nN') };
// A round log lying along local x (or z)
K.log = (g, x, y, z, len, r, alongZ, h = K.C.log, end = K.C.logEnd, n = 6) => { const P = (k, s) => { const a = k / n * 6.2832, u = Math.cos(a) * r, v = Math.sin(a) * r; return alongZ ? [x + u, y + v, z + s * len / 2] : [x + s * len / 2, y + v, z - u] }; for (let i = 0; i < n; i++) { g.quad(P(i, 1), P(i, -1), P(i + 1, -1), P(i + 1, 1), h); if (i > 0 && i < n - 1) { g.tri(P(0, 1), P(i, 1), P(i + 1, 1), end); g.tri(P(0, -1), P(i + 1, -1), P(i, -1), end) } } };
// A flat strip on a wall (2 triangles): how to draw timbers cheaply. face 0 front, 1 right, 2 back, 3 left; from (s0,y0) to (s1,y1) on that wall
K.strip = (g, face, off, s0, y0, s1, y1, t, h) => { const P = (u, v) => face === 0 ? [u, v, off] : face === 1 ? [off, v, -u] : face === 2 ? [-u, v, -off] : [-off, v, u], l = Math.hypot(s1 - s0, y1 - y0) || 1, a = -(y1 - y0) / l * t / 2, b = (s1 - s0) / l * t / 2; g.quad(P(s0 - a, y0 - b), P(s1 - a, y1 - b), P(s1 + a, y1 + b), P(s0 + a, y0 + b), h) };
// Stone footing from the buried base up to `top`
K.footing = (g, o, w, d, top = .2, h = o.stone) => g.box(0, o.base, 0, w + .16, top - o.base, d + .16, h);
// Lime-washed, timber-framed box centred on the lot. Frame is flat strips, so it stays cheap. studs: spacing; brace: corner braces
K.framed = (g, w, y, d, H, wall, wood, { studs = 1, brace = 1, mid = 1, t = .14, faces = [0, 1, 2, 3] } = {}) => {
  g.box(0, y, 0, w, H, d, wall);
  for (const f of faces) { const L = f % 2 ? d : w, off = (f % 2 ? w : d) / 2 + .025, a = L / 2; const S = (...q) => K.strip(g, f, off, ...q, t, wood);
    S(-a, y + t / 2, a, y + t / 2); S(-a, y + H - t / 2, a, y + H - t / 2); S(-a + t / 2, y, -a + t / 2, y + H); S(a - t / 2, y, a - t / 2, y + H); if (mid) S(-a, y + H * .5, a, y + H * .5);
    if (studs) { const n = Math.max(1, Math.round(L / studs)); for (let i = 1; i < n; i++) { const s = -a + L * i / n; S(s, y, s, y + H) } } if (brace) for (const m of [-1, 1]) S(m * a, y + H * .5, m * (a - H * .4), y) }
};
// Layered gable roof sitting on walls of w × d at height y. ridge: 'z' (gable to the street) or 'x'. style: thatch, tile, slate, shingle.
// Each course overlaps the one below it. wall: gable colour (null leaves them open); wood adds gable timbers.
K.roof = (g, { x = 0, z = 0, y, w, d, h, ridge = 'z', style = 'thatch', color: tone = K.C.thatch, cap, wall, wood, over = .3, gable = .22, courses }) => {
  const X = ridge === 'x', s = (X ? d : w) / 2, L = (X ? w : d) / 2, R = ROOF[style], n = courses || R.n, P = (a, b, c) => X ? [x + c, y + b, z - a] : [x + a, y + b, z + c], D = (a, b, c) => X ? [c, b, -a] : [a, b, c];
  if (wall) { g.tri(P(-s, 0, L), P(s, 0, L), P(0, h, L), wall); g.tri(P(s, 0, -L), P(-s, 0, -L), P(0, h, -L), wall) }
  if (wall && wood) K.at(g, x, 0, z, X ? Math.PI / 2 : 0, () => { for (const f of [0, 2]) { K.strip(g, f, L + .025, 0, y, 0, y + h * .9, .12, wood); K.strip(g, f, L + .025, -s * .52, y + h * .45, s * .52, y + h * .45, .12, wood) } });
  const k = Math.hypot(s, h), len = k * (s + over) / s, c = len / n, k0 = g.k;
  for (const m of [1, -1]) { const dn = [m * s / k, -h / k], nm = [m * h / k, s / k]; for (let i = 0; i < n; i++) { const u = (i + .5) * c, v = R.t / 2 + R.lip * (n - 1 - i); g.k = k0 * (i % 2 ? .93 : 1.03); const color = K.snow && i < n / 2 ? SNOW : tone; K.block(g, P(dn[0] * u + nm[0] * v, h + dn[1] * u + nm[1] * v, 0), D(dn[0] * (c / 2 + .04), dn[1] * (c / 2 + .04), 0), D(nm[0] * R.t / 2, nm[1] * R.t / 2, 0), D(0, 0, L + gable), color) } }
  g.k = k0; const q = style === 'thatch' ? .11 : .07; K.block(g, P(0, h + R.t * 1.15 + R.lip * (n - 1), 0), D(q, q, 0), D(-q, q, 0), D(0, 0, L + gable + .05), K.snow ? SNOW : cap || (style === 'thatch' ? K.C.thatchDark : tone)); return y + h;
};
// Layered pyramid or hipped roof over w × d. For square stores, towers and porches
K.hip = (g, { x = 0, z = 0, y, w, d, h, style = 'thatch', color: tone = K.C.thatch, over = .35, courses, knob = 1 }) => {
  const R = ROOF[style], n = courses || R.n, k0 = g.k, W = w / 2 + over, D = d / 2 + over, m = Math.min(W, D), r = (f, e = 0) => { const a = W - m * f + e, b = D - m * f + e; return [[-a, b], [a, b], [a, -b], [-a, -b]].map(p => [p[0] + x, p[1] + z]) }, y0 = y - over * h / m * .6;
  for (let i = 0; i < n; i++) { const a = r(i / n, R.lip * 1.5), b = r((i + 1) / n), ya = y0 + (h + y - y0) * i / n, yb = y0 + (h + y - y0) * (i + 1) / n + R.t * .5, color = K.snow && i >= n / 2 ? SNOW : tone; g.k = k0 * (i % 2 ? .93 : 1.03); for (let j = 0; j < 4; j++) { const p = a[j], q = a[(j + 1) % 4], s = b[(j + 1) % 4], t = b[j]; g.quad([p[0], ya, p[1]], [q[0], ya, q[1]], [q[0], ya + R.t, q[1]], [p[0], ya + R.t, p[1]], color); g.quad([p[0], ya + R.t, p[1]], [q[0], ya + R.t, q[1]], [s[0], yb + R.t * .5, s[1]], [t[0], yb + R.t * .5, t[1]], color) } }
  g.k = k0; if (knob) g.box(x, y + h, z, .22, .35, .22, style === 'thatch' ? K.C.thatchDark : tone);
};
// Layered cone, for round huts and turrets
K.cone = (g, { x = 0, z = 0, y, r, h, n = 9, style = 'thatch', color: tone = K.C.thatch, courses = 3 }) => { const R = ROOF[style], k0 = g.k; for (let i = 0; i < courses; i++) { const a = r * (1 - i / courses), b = r * (1 - (i + 1) / courses); g.k = k0 * (i % 2 ? .93 : 1.03); const ya = y + h * i / courses, color = K.snow && i >= courses / 2 ? SNOW : tone; g.cyl(x, ya, z, a + R.lip, a + R.lip, R.t * .6, n, color, 0); g.cyl(x, ya + R.t * .6, z, a + R.lip, i === courses - 1 ? 0 : b, h / courses, n, color, 0) } g.k = k0 };
// Stone chimney with a cap; smokes. y0: where it starts, top: where it ends
K.chimney = (g, x, z, y0, top, h = K.C.stone, w = .46) => { g.box(x, y0, z, w, top - y0, w, h); g.box(x, top, z, w + .14, .12, w + .14, K.C.stoneDark); K.smoke(g, x, top + .3, z) };
K.smoke = (g, x, y, z) => { const a = []; g.v(a, [x, y, z]); g.smoke.push(a) };
// ---- props
K.barrel = (g, x, z, h = .6, y = 0) => { g.cyl(x, y, z, h * .36, h * .4, h * .5, 7, K.C.plank, 0); g.cyl(x, y + h * .5, z, h * .4, h * .35, h * .5, 7, K.C.log) };
K.crate = (g, x, z, s = .5, y = 0, a = 0) => { g.box(x, y, z, s, s * .85, s, K.C.plank, a); g.box(x, y + s * .85, z, s * .7, .04, s * .7, K.C.log, a) };
K.sack = (g, x, z, y = 0, s = 1, h = K.C.sack) => { g.cyl(x, y, z, .2 * s, .24 * s, .2 * s, 6, h, 0); g.cyl(x, y + .2 * s, z, .24 * s, .07 * s, .24 * s, 6, h) };
K.woodpile = (g, x, z, len = 1.2, rows = 3, alongZ = 1, r = .13) => { for (let i = 0; i < rows; i++) for (let j = 0; j < rows + 1 - i; j++) { const s = (j - (rows - i) / 2) * r * 2; K.log(g, alongZ ? x + s : x, r + i * r * 1.75, alongZ ? z : z + s, len, r, alongZ, i + j & 1 ? K.C.log : '#9a7048', K.C.logEnd, 5) } };
K.fence = (g, x0, z0, x1, z1, h = .55, wood = K.C.timber, y = () => 0) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.1)), p = i => { const x = lerp(x0, x1, i / n), z = lerp(z0, z1, i / n); return [x, y(x, z), z] }; for (let i = 0; i <= n; i++) { const q = p(i); g.box(q[0], q[1] - .1, q[2], .1, h + .15, .1, wood) } for (let i = 0; i < n; i++) for (const k of [.4, .85]) { const a = p(i), b = p(i + 1); K.beam(g, [a[0], a[1] + h * k, a[2]], [b[0], b[1] + h * k, b[2]], .07, wood) } };
K.wallRun = (g, x0, z0, x1, z1, h = .7, t = .32, stone = K.C.stone, base = -.6) => { const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0), x = (x0 + x1) / 2, z = (z0 + z1) / 2; g.box(x, base, z, L, h - base, t, stone, a); K.shade(g, 1.08, () => g.box(x, h, z, L + .06, .1, t + .12, stone, a)) };
K.sign = (g, x, y, z, color, wood = K.C.timber) => { K.beam(g, [x, y, z], [x, y, z + .7], .08, wood, 1); g.box(x, y - .55, z + .42, .06, .45, .45, color) }; // hangs out over +z
K.fire = (g, x, z, s = 1, y = 0) => { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.2832; g.box(x + Math.cos(a) * .42 * s, y, z + Math.sin(a) * .42 * s, .2 * s, .15 * s, .2 * s, K.C.stoneDark, -a) } g.cyl(x, y, z, .27 * s, 0, .7 * s, 5, K.C.ember); g.cyl(x + .05 * s, y, z + .1 * s, .16 * s, 0, .95 * s, 4, K.C.flame); K.smoke(g, x, y + 1 * s, z) };
K.wheel = (g, x, y, z, r = .35, alongZ = 0, h = K.C.timber) => K.log(g, x, y, z, .09, r, alongZ, h, K.C.plank, 8);
K.cart = (g, x, z, a = 0, load) => K.at(g, x, 0, z, a, () => { g.box(0, .42, 0, .8, .1, 1.4, K.C.plank); for (const m of [-1, 1]) { g.box(m * .4, .5, 0, .06, .26, 1.4, K.C.log); K.wheel(g, m * .5, .36, -.1, .36); K.beam(g, [m * .3, .46, .7], [m * .25, .3, 1.5], .07, K.C.timber) } if (load) g.box(0, .52, 0, .7, .3, 1.2, load) });
K.stall = (g, x, z, a, color, wood = K.C.timber, goods = ['#c8452f', '#e2a832', '#5d8a3c']) => K.at(g, x, 0, z, a, () => { g.box(0, 0, 0, 1.5, .65, .7, K.C.plank); for (const m of [-.7, .7]) for (const [n, h] of [[.45, 1.45], [-.45, 1.85]]) g.box(m, 0, n, .08, h, .08, wood); for (let i = 0; i < 4; i++) { const u = -.88 + i * .44, c = i % 2 ? K.C.cloth : color; K.block(g, [u + .22, 1.7, 0], [.22, 0, 0], [0, .03, 0], [0, -.24, .7], c, 'V') } goods.forEach((c, i) => g.box((i - (goods.length - 1) / 2) * .45, .65, 0, .34, .16, .5, c)) });
K.tree = (g, x, z, s, colors, pine, y = 0) => { g.cyl(x, y - .3, z, .16 * s, .11 * s, 1.5 * s, 5, '#5d4431', 0); if (pine) for (let i = 0; i < 3; i++) g.cyl(x, y + (.6 + i * .7) * s, z, (1 - i * .24) * s, i === 2 ? 0 : .25 * s, 1.1 * s, 7, colors[i % colors.length]); else { g.ball(x, y + 1.7 * s, z, .95 * s, colors[0]); g.ball(x + .45 * s, y + 1.3 * s, z + .3 * s, .58 * s, colors[1 % colors.length]) } };
K.plants = (g, x, z, w, d, colors, rows = 3, y = 0) => { g.box(x, y - .1, z, w, .2, d, K.C.mud); const n = Math.max(2, Math.round(w / .42)); for (let i = 0; i < rows; i++) for (let j = 0; j < n; j++) g.cyl(x - w / 2 + (j + .5) * w / n, y + .1, z - d / 2 + (i + .5) * d / rows, .16, 0, .32, 4, colors[(i + j) % colors.length]) };

// ---- what each piece is given. Everything varies by site and by the building's own random numbers, never Math.random().
const STYLE = { meadow: ['thatch', 'tile'], autumn: ['shingle', 'thatch'], snow: ['shingle', 'slate'], heath: ['thatch', 'slate'], gold: ['tile', 'tile'], fen: ['thatch', 'shingle'] };
// Green roofs vanish into green country, so those sites roof in their second colour, or red tile
const seen = new WeakMap, site = S => { let q = seen.get(S); if (!q) { const green = a => a[0] === '#64793f'; q = green(S.roofs) && ['meadow', 'fen', 'autumn'].includes(S.clime) ? { ...S, roofs: green(S.roofs2) ? ['#b04a30', '#c45f3a', '#963d2c'] : S.roofs2 } : S; seen.set(S, q) } return q };
// These came out taller than their importance; drawn a little squatter
const SQUASH = { guildhall: .84, 'mark-clock': .8, 'mark-cathedral': .9 };
ART.ctx = (b, S, H) => {
  S = site(S); K.snow = S.clime === 'snow';
  const r = RNG(Math.floor(b.v * 1e9)), st = STYLE[S.clime], base = b.lo - b.y - .8, ca = Math.cos(b.a), sa = Math.sin(b.a);
  const tint = pick(r, S.roofs), thatch = pick(r, S.clime === 'snow' ? ['#c9b68a', '#b8a67e'] : S.clime === 'fen' ? ['#a89556', '#97874e'] : ['#c2a05a', '#b08e4c', '#cfae68']), of = s => s === 'thatch' ? thatch : s === 'shingle' ? pick(r, ['#8f6d4c', '#7d5f44']) : s === 'slate' ? pick(r, ['#5f6b78', '#6d7682']) : tint;
  // rural roof (thatch or the local cheap roof) and town roof (tile, slate or shingle in the site's colours)
  const lo = { style: st[0], color: of(st[0]) }, hi = { style: st[1], color: st[1] === 'thatch' ? thatch : tint };
  return { b, S, r, w: b.w, d: b.d, base, wall: pick(r, S.walls), wood: S.wood, stone: S.stone, tint, accent: S.roofs2[0], thatch, lo, hi, clime: CLIMES[S.clime], snow: S.clime === 'snow', stage: b.stage ?? 9, H: (x, z) => H(b.x + x * ca + z * sa, b.z - x * sa + z * ca) - b.y };
};
// Register a piece: name, footprint, triangle budget, draw(g, o). Optional: age, size(r) for lots that vary, stages for things built up in steps
ART.add = (name, p) => { ART.list[name] = { name, ...p } };
ART.draw = (name, g, b, S, H) => {
  const n = [g.p.length, g.w.length, g.f.length, g.smoke.length], y = g.y; ART.list[name].draw(g, ART.ctx(b, S, H)); K.snow = false; const q = SQUASH[name];
  if (q) { const f = v => v > y ? y + (v - y) * q : v; [g.p, g.w, g.f].forEach((a, i) => { for (let j = n[i] + 1; j < a.length; j += 3) a[j] = f(a[j]) }); for (let i = n[3]; i < g.smoke.length; i++) g.smoke[i][1] = f(g.smoke[i][1]) }
};
}
