// Shipwrights (Renaissance): a boat shed, then a yard with a ribbed hull, then a great slipway with a ship nearly ready to launch.
{
const K = ART.K, C = K.C, PI = Math.PI, SNOW = '#eef3f6', TAR = '#4d3a2e';
// The curved hull. Returns P(t, v, side, out): t runs 0 stern to 1 bow, v 0 keel to 1 rail (over 1 is a castle on top), side 1 or -1.
// L length, B beam, y0 keel height, mid height amidships, us/ub how much stern and bow sweep up, rs/rb rake of stern and stem,
// tr stern width, tum how much the sides lean in at the top, em roundness amidships, h1 metres per v above the rail, tilt slope of the slip, flip: turned over at this height
const hull = ({ L, B, y0 = 0, mid, us = .3, ub = .4, rs = .3, rb = .9, tr = .6, tum = 0, em = .4, pw = 2.4, h1 = 1.8, tilt = 0, flip = 0 }) => {
  const P = (t, v, s = 1, e = 0) => { const u = Math.min(v, 1), aft = t < .4, a = aft ? Math.sin(t / .4 * PI / 2) : (t - .4) / .6, b = aft ? lerp(tr, 1, a) : 1 - Math.pow(a, pw), ex = aft ? lerp(1.1, em, a) : lerp(em, 1, a * a), w = Math.max(.04, B / 2 * b) * Math.pow(u, ex) * (1 - tum * Math.max(0, v - .7)), x = lerp(-L / 2 + rs * (1 - u), L / 2 - rb * Math.pow(1 - u, 1.7), t), y = y0 + (mid + (aft ? us * (1 - t / .4) ** 2 : ub * a * a)) * u + Math.max(0, v - 1) * h1 + tilt * x; return [x, flip ? flip - y : y, s * (w + e)] };
  P.flip = flip ? -1 : 1; return P };
const span = (n, a = 0, b = 1) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
// Planked skin over the hull. color(row, i) gives the colour, or null for no plank there. inn: draw the inner face, set in a little
const skin = (g, P, ts, vs, color, inn = 0) => { const k0 = g.k; for (let j = 0; j < vs.length - 1; j++) for (let i = 0; i < ts.length - 1; i++) { const c = color(j, i); if (!c) continue; g.k = k0 * (inn ? .82 : j % 2 ? .95 : 1.04); for (const s of [1, -1]) { const e = inn ? -.07 : 0, q = [P(ts[i], vs[j], s, e), P(ts[i + 1], vs[j], s, e), P(ts[i + 1], vs[j + 1], s, e), P(ts[i], vs[j + 1], s, e)]; if (inn) for (const p of q) if (p[2] * s < 0) p[2] = 0; if (s * (inn ? -1 : 1) * P.flip < 0) q.reverse(); g.quad(...q, c) } } g.k = k0 };
// Flat floor between the two sides at height v
const deck = (g, P, ts, v, c, dy = 0) => { for (let i = 0; i < ts.length - 1; i++) K.face(g, [[ts[i], 1], [ts[i + 1], 1], [ts[i + 1], -1], [ts[i], -1]].map(([t, s]) => { const p = P(t, v, s, -.03); p[1] += dy; return p }), c, [0, 1, 0]) };
// Cross-section closed off: a transom at the stern (dir -1) or the front of a castle (dir 1)
const bulk = (g, P, t, vs, c, dir) => { for (let j = 0; j < vs.length - 1; j++) K.face(g, [P(t, vs[j], 1), P(t, vs[j + 1], 1), P(t, vs[j + 1], -1), P(t, vs[j], -1)], typeof c === 'string' ? c : c[j], [dir, 0, 0]) };
// A small panel lying on both sides of the hull: ports, windows (c null), painted bands
const patch = (g, P, t0, t1, v0, v1, c, e = .035) => { for (const s of [1, -1]) K.face(g, [P(t0, v0, s, e), P(t1, v0, s, e), P(t1, v1, s, e), P(t0, v1, s, e)], c, [0, 0, s]) };
// Rail along the top edge
const rail = (g, P, ts, v, c, t = .1) => { for (const s of [1, -1]) for (let i = 0; i < ts.length - 1; i++) K.beam(g, P(ts[i], v, s, -.02), P(ts[i + 1], v, s, -.02), t, c) };
// Keel, curved stem and sternpost
const spine = (g, P, c, t = .16, top = 1.06) => { const S = [0, .12, .35, .65, 1].map(v => { const p = P(1, v); p[2] = 0; return p }), a = P(0, 0), b = P(0, 1); a[2] = b[2] = 0; S.push([S[4][0] + .02, S[4][1] + (top - 1) * 2 * P.flip, 0]); K.beam(g, a, S[0], t, c, 1); for (let i = 0; i < S.length - 1; i++) K.beam(g, S[i], S[i + 1], t, c, i === S.length - 2 ? 1 : 0); K.beam(g, a, b, t, c, 1) };
// One pair of ribs, bent to the hull
const rib = (g, P, t, top, c, w = .15) => { const V = [0, .07, .28, .62, 1].map(v => v * top); for (const s of [1, -1]) for (let i = 0; i < V.length - 1; i++) { const q = (v, x, e) => { const p = P(t, v, s, e); p[0] += x; if (p[2] * s < 0) p[2] = 0; if (e < 0) p[1] += v < top * .2 ? .13 : .02; return p }, h = w / 2, [a, b] = [V[i], V[i + 1]], F = (...z) => { if (s < 0) z.reverse(); g.quad(...z, c) };
  F(q(a, -h, -.02), q(a, h, -.02), q(b, h, -.02), q(b, -h, -.02)); F(q(a, h, -.16), q(a, -h, -.16), q(b, -h, -.16), q(b, h, -.16)); F(q(a, h, -.02), q(a, h, -.16), q(b, h, -.16), q(b, h, -.02)); F(q(a, -h, -.16), q(a, -h, -.02), q(b, -h, -.02), q(b, -h, -.16)); if (i === V.length - 2) F(q(b, -h, -.02), q(b, h, -.02), q(b, h, -.16), q(b, -h, -.16)) } };
// Rowing boat about L long. paint: outer colour; band: top plank; from: only planks behind this t are painted
const dinghy = (g, L, y0, paint, band, { n = 7, flip = 0, from = 1, seats = 2 } = {}) => {
  const P = hull({ L, B: L * .4, y0, mid: L * .17, us: L * .045, ub: L * .1, rs: .12, rb: L * .16, tr: .62, em: .42, flip }), ts = span(n), wood = C.log; skin(g, P, ts, [0, .2, .6, 1], (j, i) => i / n >= from ? j === 2 ? C.plank : wood : j === 2 ? band : paint); bulk(g, P, 0, [0, .6, 1], band, -1); rail(g, P, span(4), 1, C.timber, .07);
  if (!flip) { skin(g, P, ts, [.2, 1], () => C.plank, 1); deck(g, P, ts, .22, C.log); bulk(g, P, .02, [.2, 1], C.plank, 1); for (let i = 0; i < seats; i++) { const t = .28 + i * .3, p = P(t, .72); K.block(g, [p[0], p[1], 0], [.1, 0, 0], [0, .03, 0], [0, 0, p[2]], C.logEnd, 'nN') } }
  const s = [0, .4, 1].map(v => { const p = P(1, v); p[2] = 0; return p }); s[2][1] += .1 * P.flip; for (let i = 0; i < 2; i++) K.beam(g, s[i], s[i + 1], .08, C.timber, i); return P };
const trestle = (g, o, x, z, y, w = .9, along = 0) => K.at(g, x, 0, z, along, () => { K.block(g, [0, y - .05, 0], [.07, 0, 0], [0, .05, 0], [0, 0, w / 2], C.timber); for (const m of [-1, 1]) for (const k of [-1, 1]) K.beam(g, [k * .2, o.base + .3, m * w * .4], [0, y - .06, m * w * .36], .07, C.timber) });
const oar = (g, a, b, c) => { K.beam(g, a, b, .06, C.logEnd); const d = b.map((v, i) => (v - a[i])), l = Math.hypot(...d); const e = b.map((v, i) => v + d[i] / l * .45); K.block(g, b.map((v, i) => (v + e[i]) / 2), [.09, 0, 0], d.map(v => v / l * .24), [0, .01, .025], c) };
// Anchor standing upright in the xy plane, h high
const anchor = (g, x, y, z, h, c = C.iron) => { K.beam(g, [x, y, z], [x, y + h * .9, z], h * .09, c, 1); K.beam(g, [x - h * .26, y + h * .76, z], [x + h * .26, y + h * .76, z], h * .08, c, 1); for (const m of [-1, 1]) { K.beam(g, [x, y + .02, z], [x + m * h * .26, y + h * .1, z], h * .1, c); K.beam(g, [x + m * h * .26, y + h * .1, z], [x + m * h * .4, y + h * .34, z], h * .1, c, 1) } };
const coil = (g, x, z, y, r = .3) => { g.cyl(x, y, z, r, r, .13, 8, C.sack); g.cyl(x, y + .13, z, r * .82, r * .78, .11, 8, C.straw, 0); g.cyl(x, y + .16, z, r * .45, r * .45, .085, 6, C.timber) };
// Stack of sawn planks along local x
const planks = (g, o, x, z, a, len, rows = 3) => K.at(g, x, 0, z, a, () => { const y = Math.max(o.H(x - len / 2, z), o.H(x + len / 2, z), o.H(x, z)); for (const m of [-.32, .32]) g.box(m * len, o.base, 0, .14, y + .12 - o.base, .8, C.timber); for (let i = 0; i < rows; i++) g.box((i % 2 - .5) * .14, y + .12 + i * .15, (i % 2 - .5) * .08, len, .12, .76 - i * .1, i % 2 ? C.logEnd : C.plank) });
const flag = (g, x, y, z, l, c, c2) => { for (const s of [1, -1]) { K.face(g, [[x, y, z], [x, y - .42, z], [x - l * .5, y - .38, z + .1], [x - l * .5, y - .06, z + .1]], c, [0, 0, s]); K.face(g, [[x - l * .5, y - .06, z + .1], [x - l * .5, y - .38, z + .1], [x - l, y - .24, z - .02]], c2, [0, 0, s]) } };
const paints = o => { const p = K.late(o); p.band = [o.accent, p.iron, o.tint][Math.floor(o.b.v * 311 % 3)]; p.coat = ['#3f7f8c', '#c9573b', '#e8dcc0', '#4f7d5a', '#d9a23c'][Math.floor(o.b.v * 137 % 5)]; p.plank = ['#b08050', '#a5744a', '#bd8d5a'][Math.floor(o.b.v * 71 % 3)]; return p };
const door = (g, s, y, z, h, p) => K.arch(g, 0, s, y, z, .8, h, { color: p.iron, ring: p.trim });

ART.add('shipwright-1', { age: 3, w: 9, d: 7, budget: 1500, draw(g, o) {
  const p = paints(o), W = 4.4, D = 4.6, h = 2.7, rh = 1.9 + o.r() * .4;
  // the shed: thick walls, one great arch, and a boat sliding out on rollers
  K.at(g, -2, 0, -.85, 0, () => {
    g.box(0, o.base, 0, W + .2, .16 - o.base, D + .2, o.stone); for (const m of [-1, 1]) { g.box(m * (W / 2 - .13), .16, 0, .26, h, D, p.stucco); g.box(m * (W / 2 - .02), o.base, 0, .36, .7 - o.base, D + .12, o.stone) } g.box(0, .16, -D / 2 + .13, W, h, .26, p.stucco);
    K.arcade(g, { w: W, y: .16, h: h - .1, n: 1, d: .3, pier: .75, z: D / 2, color: p.stucco, trim: p.trim }); g.box(0, h + .04, 0, W - .3, .1, D - .3, C.plank); K.quoins(g, W, .75, D, h - .7, p.trim, [0]);
    K.roof(g, { y: h + .16, w: W, d: D, h: rh, ridge: 'z', style: 'tile', color: p.tile, wall: p.stucco2, wood: o.wood, over: .4, gable: .3 });
    K.arch(g, 0, 0, h + .42, D / 2 + .03, .6, .95, { ring: p.trim, bar: o.wood }); K.beam(g, [0, h + rh - .35, D / 2 - .1], [0, h + rh - .35, D / 2 + .72], .13, o.wood, 1);
    K.wins(g, 1, W / 2, 1.3, D, 2, .55, .8, p.trim, { shut: p.iron, sill: p.trim }); K.wins(g, 3, W / 2, 1.3, D, 2, .55, .8, p.trim, { shut: p.iron }); K.wins(g, 2, D / 2, 1.2, W, 2, .6, .9, p.trim, { arch: 1, bar: o.wood });
  });
  // slip of logs, with the boat that gives the shed its business
  for (const m of [-.42, .42]) K.beam(g, [-2 + m, .24, -2.4], [-2 + m, o.H(-2, 3.3) + .06, 3.35], .16, C.timber, 1); for (let i = 0; i < 4; i++) K.log(g, -2, .27 - i * .035, -1 + i * 1.2, 1.5, .09, 0, C.log, C.logEnd, 5);
  K.at(g, -2, 0, .95, -PI / 2, () => dinghy(g, 3.5, .42, p.coat, C.cloth, {}));
  // the one being painted, up on trestles
  const bx = 2.35, bz = 1.35, by = Math.max(.7, o.H(3, 1) + .55); K.at(g, bx, 0, bz, .16, () => { const P = dinghy(g, 3.5, by, p.band, p.coat, { from: .57, n: 8 }); oar(g, [-.9, by + .62, .1], [.75, by + .85, -.25], p.band) }); for (const m of [-.85, .85]) trestle(g, o, bx + m, bz - m * .16, by + .02, 1.1, .16);
  const px = 3.2, pz = 2.75, py = o.H(px, pz); g.cyl(px, py - .1, pz, .15, .17, .38, 7, C.steel, 0); g.cyl(px, py + .24, pz, .15, .15, .02, 7, p.band); K.crate(g, px + .5, pz - .15, .42, o.H(px + .5, pz) - .05, .3);
  // hull turned over at the back, oars against the wall
  const ux = 2.5, uz = -2; for (const m of [-.8, .8]) g.box(ux + m, o.base, uz, .18, o.H(ux + m, uz) + .3 - o.base, 1.1, C.timber); K.at(g, ux, 0, uz, -.12, () => dinghy(g, 3.1, 0, o.snow ? SNOW : TAR, p.plank, { flip: o.H(ux + 1, uz) + .92, n: 6 }));
  for (let i = 0; i < 2; i++) oar(g, [.75 + i * .1, o.H(1, .5) - .05, .75 - i * .5], [.36, 2.05 + i * .2, .5 - i * .42], i ? p.coat : p.band);
  coil(g, .75, 2.6, o.H(.75, 2.6) - .03); planks(g, o, 2.6, -.35, 0, 2.6, 2);
  // sign: a gold anchor
  g.box(-3.95, 1.95, 1.72, .07, .07, .5, C.iron); K.at(g, -3.95, 0, 2.1, PI / 2, () => { g.box(0, 1.15, 0, .74, .8, .06, p.band); anchor(g, 0, 1.24, .06, .66, C.gold); anchor(g, 0, 1.24, -.06, .66, C.gold) });
} });

ART.add('shipwright-2', { age: 3, w: 9, d: 7, budget: 1500, draw(g, o) {
  const p = paints(o), W = 6.6, D = 2.4, h1 = 2, h2 = 1.5, fresh = '#d2a466';
  // mould loft: arched workshop below, planked drawing floor above
  K.at(g, -.95, 0, -2.15, 0, () => { K.footing(g, o, W, D, .2); g.box(0, .2, 0, W, h1, D, p.stucco); K.quoins(g, W, .2, D, h1, p.trim); g.box(0, .2 + h1, 0, W + .2, h2, D + .2, p.stucco2); K.ledge(g, W + .2, .16 + h1, D + .2, o.wood, .05, .14);
    for (const f of [0, 2]) { const L = W + .2, q = D / 2 + .125; for (let i = 0; i <= 6; i++) K.strip(g, f, q, -L / 2 + .07 + i * (L - .14) / 6, .2 + h1, -L / 2 + .07 + i * (L - .14) / 6, .2 + h1 + h2, .13, o.wood); K.wins(g, f, D / 2 + .12, .2 + h1 + .5, L, 6, .5, .62, o.wood, {}) }
    for (const f of [1, 3]) { K.strip(g, f, W / 2 + .125, -D / 2, .2 + h1 + .75, D / 2, .2 + h1 + .1, .13, o.wood); g.win(f, 0, .9, W / 2, .55, .8, p.trim) }
    for (const s of [-2.2, 0, 2.2]) K.arch(g, 0, s, .2, D / 2, 1.3, 1.65, { color: s ? p.iron : null, ring: p.trim, bar: o.wood }); K.wins(g, 2, D / 2, .9, W, 3, .55, .8, p.trim, { shut: p.iron });
    K.roof(g, { y: .2 + h1 + h2, w: W + .2, d: D + .2, h: 1.55, ridge: 'x', style: 'tile', color: p.tile, wall: p.stucco2, wood: o.wood, over: .3, gable: .25 }); K.chimney(g, -W * .33, -.5, 4.4, 5.9, o.stone, .5) });
  // the ship in frame, planked from the keel up
  K.at(g, -.1, 0, 1.25, 0, () => { const y0 = Math.max(.62, o.H(3.5, 0) + .3), P = hull({ L: 7.6, B: 2.7, y0, mid: 1.85, us: .75, ub: .85, rs: .5, rb: 1.6, tr: .5, em: .4, tum: .25 }), ts = span(9), reach = [9, 9, 6, 3];
    skin(g, P, ts, [0, .12, .27, .42, .56], (j, i) => i < reach[j] ? j === 3 ? fresh : p.plank : null); skin(g, P, ts, [.03, .27, .42], (j, i) => i < (j ? 6 : 9) ? p.plank : null, 1); spine(g, P, TAR, .2, 1.18);
    for (let i = 0; i < 10; i++) rib(g, P, .04 + i * .098, i > 7 ? .94 : 1, i % 2 ? fresh : '#c08f56', .17);
    for (const s of [1, -1]) for (let i = 0; i < 4; i++) K.beam(g, P(i * .23, .8, s, .03), P(i * .23 + .23, .8, s, .03), .09, C.timber); K.beam(g, P(0, 1, 1), P(0, 1, -1), .16, TAR, 1); K.beam(g, P(0, .6, 1), P(0, .6, -1), .14, TAR, 1);
    for (const t of [.12, .37, .62, .86]) { const q = P(t, 0); g.box(q[0], o.base, 0, .34, q[1] - o.base - .04, .8, C.timber) }
    for (const s of [1, -1]) for (const t of [.2, .48, .74]) { const q = P(t, .6, s, .02), z = q[2] + s * .72; K.beam(g, [q[0], o.H(q[0], z + 1.25) - .1, z], q, .12, C.log) } });
  // shear legs lifting the next rib
  const ax = 3.95, T = 6.6; for (const m of [-1, 1]) K.beam(g, [ax + .1, o.H(ax, 0) - .2, -1.3 + m * 1.2], [ax - .55, T, -.6 + m * .1], .17, C.log, 1); K.beam(g, [ax - .13, 2.3, -1.92], [ax - .13, 2.3, -.15], .1, C.timber); K.beam(g, [ax - .55, T - .1, -.6], [ax + .3, o.H(ax, -3) - .1, -3.3], .05, C.sack);
  g.box(ax - .55, T - .42, -.6, .22, .3, .3, C.iron); K.beam(g, [ax - .55, T - .35, -.6], [ax - .62, 4.75, -.45], .05, C.sack); { const R = [[-.75, 5], [-.7, 4.2], [-.35, 3.65], [.2, 3.6]].map(([a, b]) => [ax - .62 + a * .3, b, -.55 + a]); K.beam(g, [ax - .62, 4.8, -.45], R[0], .04, C.sack); K.beam(g, [ax - .62, 4.8, -.45], R[3], .04, C.sack); for (let i = 0; i < 3; i++) K.beam(g, R[i], R[i + 1], .16, fresh, 1) } flag(g, ax - .55, T + .5, -.6, 1, p.band, C.cloth); K.beam(g, [ax - .55, T - .1, -.6], [ax - .55, T + .55, -.6], .06, C.timber, 1);
  // timber and a steaming pitch pot
  K.at(g, 3.3, 0, 3, 0, () => { }); planks(g, o, -3.2, 3.05, .05, 2, 2); const fx = 3.5, fz = 2.7, fy = o.H(fx, fz); g.cyl(fx, fy - .1, fz, .3, 0, .5, 5, C.ember); for (const m of [-1, 1]) K.beam(g, [fx + m * .42, fy - .1, fz], [fx, fy + .95, fz], .06, C.iron); g.cyl(fx, fy + .32, fz, .2, .3, .34, 7, C.iron, 0); g.cyl(fx, fy + .6, fz, .26, .26, .02, 7, C.soot); K.smoke(g, fx, fy + 1, fz); 
} });

ART.add('shipwright-3', { age: 3, w: 9, d: 7, budget: 1500, draw(g, o) {
  const p = paints(o), W = 7.4, D = 2.1, H = 3.5;
  // the builders' hall behind
  K.at(g, -.55, 0, -2.4, 0, () => { K.footing(g, o, W, D, .25, p.trim); g.box(0, .25, 0, W, H, D, p.stucco); K.quoins(g, W, .25, D, H, p.trim, [1, 3]); K.ledge(g, W, 1.98, D, p.trim, .07, .14); K.ledge(g, W, H + .2, D, p.trim, .2, .18);
    K.wins(g, 0, D / 2, 2.4, W, 5, .55, .95, p.trim, { arch: 1 }); K.wins(g, 2, D / 2, 2.4, W, 4, .55, .95, p.trim, { shut: p.iron }); door(g, 0, .25, D / 2, 1.5, p); K.arch(g, 2, 0, .25, D / 2, 1.1, 1.45, { color: p.iron, ring: p.trim }); K.wins(g, 1, W / 2, .8, D, 1, .55, .8, p.trim, { shut: p.iron });
    K.hip(g, { y: H + .38, w: W, d: D, h: 1.15, style: 'tile', color: p.tile, over: .3, courses: 3, knob: 0 }); g.cyl(-2.1, H + .9, 0, .62, .62, 1.15, 8, p.stucco2, 0); g.cyl(-2.1, H + 2, 0, .74, .74, .12, 8, p.trim); K.dome(g, -2.1, H + 2.12, 0, .66, .75, C.copper, { n: 8, seg: 3 }); K.beam(g, [-2.1, H + 2.7, 0], [-2.1, H + 3.4, 0], .07, C.gold, 1) });
  K.at(g, -.15, 0, 1.25, 0, () => {
    // the slipway: a stone ramp with greased timber ways
    const tilt = .055, y0 = .98, R = (x, dy = 0) => .5 + dy + x * tilt, w = 1.02; K.face(g, [[-4.1, R(-4.1), w], [4.1, R(4.1), w], [4.1, R(4.1), -w], [-4.1, R(-4.1), -w]], o.stone, [0, 1, 0]); for (const s of [1, -1]) { K.face(g, [[-4.1, o.base, s * w], [4.1, o.base, s * w], [4.1, R(4.1), s * w], [-4.1, R(-4.1), s * w]], C.stoneDark, [0, 0, s]); K.face(g, [[s * 4.1, o.base, w], [s * 4.1, o.base, -w], [s * 4.1, R(s * 4.1), -w], [s * 4.1, R(s * 4.1), w]], C.stoneDark, [s, 0, 0]); K.beam(g, [-4.2, R(-4.2, .09), s * .6], [4.2, R(4.2, .09), s * .6], .2, C.timber, 1) }
    const P = hull({ L: 7.5, B: 2.5, y0, mid: 1.8, us: .45, ub: .7, rs: .55, rb: 1.5, tr: .62, em: .36, tum: .3, h1: 1.8, tilt }), ts = span(10), v3 = [0, .14, .34, .5, .57, .74, .8, 1], tone = [C.pale, C.pale, p.plank, TAR, p.plank, TAR, p.band];
    skin(g, P, ts, v3, j => tone[j]); skin(g, P, ts.slice(3, 9), [.8, 1], () => C.plank, 1); deck(g, P, ts.slice(3, 9), .8, C.logEnd); bulk(g, P, 0, [0, .34, .57, .8, 1], [C.pale, p.plank, p.plank, p.band], -1); spine(g, P, TAR, .15, 1); rail(g, P, ts.slice(3, 8), 1, C.gold, .09);
    // stern and bow castles
    const A = [0, .1, .2, .3], a = [1, 1.42], F = [.76, .84, .92, 1], f = [1, 1.3]; skin(g, P, A, a, () => p.plank); bulk(g, P, 0, a, p.plank, -1); bulk(g, P, .3, [.8, 1.42], p.plank, 1); deck(g, P, A, 1.42, C.logEnd); rail(g, P, [0, .3], 1.44, C.gold, .11);
    skin(g, P, [0, .08, .16], [1.42, 1.78], () => p.band); bulk(g, P, 0, [1.42, 1.78], p.band, -1); bulk(g, P, .16, [1.42, 1.78], p.plank, 1); deck(g, P, [0, .16], 1.78, C.logEnd); rail(g, P, [0, .16], 1.8, C.gold, .1);
    skin(g, P, F, f, () => p.band); bulk(g, P, .76, [.8, 1.3], p.plank, 1); bulk(g, P, .76, [.8, 1.3], p.plank, -1); deck(g, P, F, 1.3, C.logEnd); rail(g, P, [.76, .88, 1], 1.32, C.gold, .1);
    for (const t of [.05, .13, .21]) patch(g, P, t, t + .05, 1.12, 1.32, null); for (let i = 0; i < 4; i++) patch(g, P, .34 + i * .11, .385 + i * .11, .6, .71, p.band); 
    const sx = P(0, 1)[0] - .04, sy = P(0, 1)[1]; for (const z of [-.42, 0, .42]) K.face(g, [[sx, sy + .18, z - .14], [sx, sy + .18, z + .14], [sx, sy + .56, z + .14], [sx, sy + .56, z - .14]], null, [-1, 0, 0]); K.beam(g, [sx - .02, sy + .02, -.7], [sx - .02, sy + .02, .7], .1, C.gold, 1); g.box(sx - .12, sy + 1.42, 0, .2, .34, .2, C.gold);
    // bowsprit and golden figurehead
    const b = P(1, 1); K.beam(g, [b[0] - .5, b[1] + .35, 0], [b[0] + .95, b[1] + 1.05, 0], .12, C.log, 1); K.beam(g, [b[0] - .02, b[1] - .3, 0], [b[0] + .3, b[1] + .2, 0], .2, C.gold, 1); g.box(b[0] + .32, b[1] + .16, 0, .2, .22, .2, C.gold);
    // masts, tops and yards; the foresail is up for a try, the others furled
    const dk = t => P(t, .8), mast = (t, top, yards, tw) => { const m = dk(t), x = m[0], y = m[1] - .1; g.cyl(x, y, 0, .13, .06, top - y, 5, C.log, 0); if (tw) g.cyl(x, y + (top - y) * .62, 0, .16, .3, .24, 7, C.timber); K.at(g, x, 0, 0, .45, () => { for (const [yy, l, sail] of yards) { K.beam(g, [.14, yy, -l], [.14, yy, l], .09, C.timber); if (!sail) K.log(g, .16, yy + .08, 0, l * 1.7, .13, 1, C.cloth, C.sack, 5); else { const Q = [[yy, .16, l * .9], [yy - sail * .3, .52, l * .95], [yy - sail * .7, .6, l], [yy - sail, .3, l * 1.02]]; for (let i = 0; i < 3; i++) for (const s of [1, -1]) K.shade(g, i % 2 ? 1 : .96, () => K.face(g, [[Q[i][1] + s * .012, Q[i][0], -Q[i][2]], [Q[i][1] + s * .012, Q[i][0], Q[i][2]], [Q[i + 1][1] + s * .012, Q[i + 1][0], Q[i + 1][2]], [Q[i + 1][1] + s * .012, Q[i + 1][0], -Q[i + 1][2]]], i === 1 ? p.band : C.cloth, [s, 0, 0])) } } }); return [x, y] };
    const M = mast(.46, 10.2, [[7.9, .95], [5.7, 1.35]], 1), Fm = mast(.77, 8.9, [[7.6, .85], [6.7, 1.25, 1.75]], 0), Z = mast(.2, 7.9, [[6.4, .85]], 0); flag(g, M[0], 10.2, 0, 1.3, p.band, C.cloth); flag(g, Fm[0], 8.9, 0, .9, C.cloth, p.band); flag(g, Z[0], 7.9, 0, .9, C.cloth, p.band);
    for (const s of [1, -1]) for (const d of [-.055, .055]) { K.beam(g, P(.45 + d, 1, s), [M[0], 6.9, s * .1], .045, TAR) } K.beam(g, [b[0] + .85, b[1] + 1, 0], [Fm[0], 8.3, 0], .04, TAR); K.beam(g, [Fm[0], 8.3, 0], [M[0], 9.6, 0], .04, TAR);
    // shores, and a painters' stage at the bow
    for (const s of [1, -1]) for (const t of [.14, .36]) { const q = P(t, .53, s, .02), z = q[2] + s * .55; K.beam(g, [q[0], o.H(q[0], z + 1.25) - .1, z], q, .11, C.log) }
    const y = 2.15; g.box(1.75, y, 1.65, 2.5, .08, .6, C.plank); for (const m of [.6, 2.9]) for (const z of [1.42, 1.9]) K.beam(g, [m, o.H(m, z + 1.25) - .1, z], [m, y + (z > 1.6 ? .65 : 0), z], .08, C.timber); K.beam(g, [.5, y + .6, 1.9], [3, y + .6, 1.9], .07, C.timber); for (const m of [-.14, .14]) K.beam(g, [-.15 + m * 0, o.H(0, 3) - .05, 1.75 + m], [.5, y + .2, 1.75 + m], .06, C.logEnd); g.cyl(1.3, y + .08, 1.65, .11, .13, .24, 6, p.band);
  });
} });

ART.add('shipwright-extra', { age: 3, w: 2.4, d: 2.2, budget: 220, draw(g, o) {
  const p = paints(o), y = Math.max(.2, o.H(.8, 0) + .12); K.at(g, 0, 0, -.35, .12, () => { dinghy(g, 2.1, y, p.coat, p.band, { n: 5, seats: 1 }); for (const m of [-.5, .5]) g.box(m, o.base, 0, .14, y + .06 - o.base, .6, C.timber) });
  K.at(g, .45, 0, .72, -.25, () => anchor(g, 0, o.H(.45, .7) + .02, 0, 1.05)); const x = -.55, h = o.H(x, .7); g.cyl(x, h - .1, .7, .27, .25, .24, 7, C.sack); 
} });
}
