// The Farmers. A ploughed field with a scarecrow, then the same field with a granary on staddle stones, then a
// farmstead: great barn, hop kiln and hop poles. farm-extra is a small animal pen. Soil, crops and fences follow o.H.
{
const K = ART.K, C = K.C, WATTLE = ['#a07a50', '#7f5c3a', '#b08a5c'];
const T = h => new THREE.Color(h), mix = (a, b, t) => '#' + T(a).lerp(T(b), t).getHexString();

// Woven hurdle fence through a list of points: posts, and two bands per span that pass in front of and behind them
const wattle = (g, o, pts, h = .5, step = 1.15) => { let n = 0; pts.forEach((p, i) => {
  const q = pts[i + 1], post = (x, z) => g.cyl(x, o.H(x, z) - .25, z, .085, .06, h + .38, 3, C.timber); if (!q) return post(...p);
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.round(L / step)), dx = (q[0] - p[0]) / L, dz = (q[1] - p[1]) / L;
  for (let j = 0; j < m; j++, n++) { const a = [lerp(p[0], q[0], j / m), lerp(p[1], q[1], j / m)], b = [lerp(p[0], q[0], (j + 1) / m), lerp(p[1], q[1], (j + 1) / m)], ha = o.H(...a), hb = o.H(...b); post(...a);
    for (const k of [0, 1]) { const s = (n + k) % 2 ? .045 : -.045, y0 = k ? h * .5 : -.12, y1 = k ? h : h * .5, c = WATTLE[(n * 2 + k) % 3], P = (e, y, t) => [e[0] - dz * (s + t), (e === a ? ha : hb) + y, e[1] + dx * (s + t)], u = .03, I = (e, y) => [e[0] + dz * .08, (e === a ? ha : hb) + y, e[1] - dx * .08];
      g.quad(P(a, y0, u), P(b, y0, u), P(b, y1, u), P(a, y1, u), c); if (k) { g.quad(P(a, y1, u), P(b, y1, u), I(b, y1), I(a, y1), c); g.quad(I(b, -.12), I(a, -.12), I(a, y1), I(b, y1), c) } } } }) };

// One bed of a crop, centre cx, cz. Rows run away from the street, or along it when `along`
const bed = (g, o, cx, cz, w, d, crop, along) => {
  const { r } = o, soil = o.clime.earth, W = along ? d : w, D = along ? w : d;
  const P = (u, y, v) => { const x = along ? cx + v : cx + u, z = along ? cz - u : cz + v; return [x, o.H(x, z) + y, z] };
  const nx = Math.max(1, Math.round(W / 2.2)), nv = Math.max(1, Math.round(D / 2)), gu = i => -W / 2 + W * i / nx, gv = j => -D / 2 + D * j / nv, S = .09; // the soil, with an edge
  for (let i = 0; i < nx; i++) for (let j = 0; j < nv; j++) g.quad(P(gu(i), S, gv(j + 1)), P(gu(i + 1), S, gv(j + 1)), P(gu(i + 1), S, gv(j)), P(gu(i), S, gv(j)), soil[1]);
  for (let i = 0; i < nx; i++) { g.quad(P(gu(i), -.25, D / 2), P(gu(i + 1), -.25, D / 2), P(gu(i + 1), S, D / 2), P(gu(i), S, D / 2), soil[0]); g.quad(P(gu(i + 1), -.25, -D / 2), P(gu(i), -.25, -D / 2), P(gu(i), S, -D / 2), P(gu(i + 1), S, -D / 2), soil[0]) }
  for (let j = 0; j < nv; j++) { g.quad(P(W / 2, -.25, gv(j + 1)), P(W / 2, -.25, gv(j)), P(W / 2, S, gv(j)), P(W / 2, S, gv(j + 1)), soil[0]); g.quad(P(-W / 2, -.25, gv(j)), P(-W / 2, -.25, gv(j + 1)), P(-W / 2, S, gv(j + 1)), P(-W / 2, S, gv(j)), soil[0]) }
  // a long row with a given half-section [[half width, height], ...] from the soil up; lumpy by `j`
  const row = (u, L, prof, cols, segs, jit, v0 = 0) => { const K2 = Array.from({ length: segs + 1 }, () => 1 + (r() - .5) * jit), pt = (m, k, i) => P(u + m * prof[k][0] * K2[i], prof[k][1] * K2[i], v0 - L / 2 + L * i / segs), e = prof.length - 1;
    for (let k = 0; k < e; k++) { for (let i = 0; i < segs; i++) { g.quad(pt(1, k, i + 1), pt(1, k, i), pt(1, k + 1, i), pt(1, k + 1, i + 1), cols[k]); g.quad(pt(-1, k, i), pt(-1, k, i + 1), pt(-1, k + 1, i + 1), pt(-1, k + 1, i), cols[k]) } g.quad(pt(-1, k, segs), pt(1, k, segs), pt(1, k + 1, segs), pt(-1, k + 1, segs), cols[k]); g.quad(pt(1, k, 0), pt(-1, k, 0), pt(-1, k + 1, 0), pt(1, k + 1, 0), cols[k]) }
    if (prof[e][0] > .02) for (let i = 0; i < segs; i++) g.quad(pt(-1, e, i + 1), pt(1, e, i + 1), pt(1, e, i), pt(-1, e, i), cols[e]) };
  const rows = s => { const n = Math.max(2, Math.round((W - .15) / s)); return Array.from({ length: n }, (_, i) => -W / 2 + .08 + (i + .5) * (W - .16) / n) }, L = D - .3;
  // tufts standing along a row: ears of wheat, lavender bushes
  const tufts = (u, i, step, y, rad, h, n, cols) => { const k = Math.round(L / step); for (let j = 0; j < k; j++) { const q = P(u + (r() - .5) * .07, y, -L / 2 + (j + .5) * L / k), e = .85 + r() * .35; K.at(g, q[0], q[1], q[2], r() * 3, () => g.cyl(0, 0, 0, rad * e, 0, h * e, n, cols[(i + j) % cols.length], 0)) } };
  if (crop === 'wheat') rows(.5).forEach((u, i) => { row(u, L, [[.15, .05], [.2, .44]], [i % 2 ? '#c39a3c' : '#b58c34', '#d6aa44'], nv, .12); tufts(u, i, .52, .38, .31, .42, 3, ['#f3d36c', '#e6bd52', '#eec95f']) });
  if (crop === 'lavender') rows(.62).forEach((u, i) => { row(u, L, [[.16, .05], [.2, .2]], ['#5f8048', '#6f8a52'], nv, .1); tufts(u, i, .52, .14, .33, .4, 4, ['#8a62b8', '#a07ccc', '#7a55a8']) });
  if (crop === 'greens') rows(.68).forEach((u, i) => { row(u, L, [[.24, .05], [.12, .17]], [soil[0], soil[0]], nv, 0); const n = Math.round(L / .64); for (let j = 0; j < n; j++) { const q = P(u, 0, -L / 2 + (j + .5) * L / n), k = .9 + r() * .25; g.cyl(q[0], q[1] + .13, q[2], .29 * k, 0, .13, 5, i % 2 ? '#5f9440' : '#4a8250'); g.cyl(q[0], q[1] + .17, q[2], .19 * k, 0, .16 * k, 5, i % 2 ? '#b4d469' : '#8fc07a') } });
  if (crop === 'pumpkins') rows(.95).forEach((u, i) => { row(u, L, [[.34, .05], [.2, .15]], [soil[0], '#5d8a3c'], nv, 0); const n = Math.round(L / .95); for (let j = 0; j < n; j++) { const v = -L / 2 + (j + .5) * L / n, s = r() < .5 ? -1 : 1, a = P(u + s * .14, 0, v), b = P(u - s * .16, 0, v + .3), k = .85 + r() * .45, c = (i + j) % 2 ? '#e8812a' : '#d96a1e';
    g.cyl(a[0], a[1] + .09, a[2], .17 * k, .27 * k, .13 * k, 6, c, 0); g.cyl(a[0], a[1] + .09 + .13 * k, a[2], .27 * k, 0, .15 * k, 6, c); if (v + .3 < D / 2 - .2) g.cyl(b[0], b[1] + .1, b[2], .27, 0, .2, 4, j % 2 ? '#4f7f38' : '#6f9c46') } });
  if (crop === 'stubble') { rows(.6).forEach((u, i) => row(u, L, [[.2, .05], [.05, .16]], ['#c9a552', '#dcbc6a'], nv, 0)); const a = Math.max(1, Math.round(W / 1.5)), b = Math.max(1, Math.round(L / 1.5)); for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) stook(g, P(-W / 2 + (i + .5) * W / a + (r() - .5) * .3, .05, -L / 2 + (j + .5) * L / b)) }
};
// Sheaves stood up together
const stook = (g, p, s = 1) => { g.cyl(p[0], p[1], p[2], .34 * s, .13 * s, .5 * s, 6, '#d9b24c', 0); g.cyl(p[0], p[1] + .46 * s, p[2], .15 * s, .27 * s, .24 * s, 6, '#f0cd62') };
const CROPS = ['wheat', 'greens', 'lavender', 'pumpkins'];

const scarecrow = (g, o, x, z, a, s = 1.15) => K.at(g, x, o.H(x, z), z, a, () => {
  const S = v => v * s; g.box(0, -.2, 0, .1, S(1.5) + .2, .1, C.timber); K.beam(g, [S(-.72), S(1.22), 0], [S(.72), S(1.3), 0], .08, C.timber, 1);
  K.block(g, [0, S(1.02), 0], [S(.24), 0, 0], [0, S(.32), 0], [0, 0, S(.13)], o.accent); for (const m of [-1, 1]) K.block(g, [m * S(.4), S(1.2 + m * .03), 0], [S(.2), 0, 0], [0, S(.11), 0], [0, 0, S(.1)], o.accent, m > 0 ? 'U' : 'u'); g.cyl(0, S(.55), 0, S(.32), S(.2), S(.2), 6, C.straw, 0);
  g.cyl(0, S(1.36), 0, S(.13), S(.17), S(.28), 6, C.sack, 0); g.cyl(0, S(1.62), 0, S(.38), S(.16), S(.09), 7, C.thatchDark); g.cyl(0, S(1.69), 0, S(.17), S(.03), S(.3), 6, C.thatchDark, 0);
  K.at(g, S(.6), S(1.33), 0, .6, () => { g.box(0, 0, 0, .12, .14, .26, '#2c2a30'); g.box(0, .11, .13, .1, .11, .12, '#2c2a30'); g.box(0, .13, .22, .04, .04, .08, '#e2a832') }); // the crow isn't fooled
});
// Round hay rick under a thatched cap
const rick = (g, o, x, z, s = 1) => { const y = o.H(x, z); g.cyl(x, y - .35, z, .72 * s, .95 * s, 1.35 * s + .35, 8, '#d9b65a', 0); K.cone(g, { x, z, y: y + 1.25 * s, r: 1.12 * s, h: 1.25 * s, n: 8, color: o.thatch, courses: 2 }); g.box(x, y + 2.4 * s, z, .09, .5, .09, C.timber); K.beam(g, [x + .5 * s, y, z + 1.12 * s], [x + .3 * s, y + 1.5 * s, z + .8 * s], .06, C.plank); };
// Lift a building so the highest ground under it is its floor level; footings still reach the buried base
const stand = (g, o, x, z, w, d, f) => { const y = Math.max(...[-1, 0, 1].flatMap(i => [-1, 1].map(j => o.H(x + i * w / 2, z + j * d / 2)))); K.at(g, x, y, z, 0, () => f({ ...o, base: o.base - y }, y)) };

ART.add('farm-1', { age: 1, w: 9, d: 7, budget: 1300, draw(g, o) {
  const { r } = o, m = r() < .5 ? -1 : 1, main = pick(r, ['wheat', 'wheat', 'lavender']), c = pick(r, main === 'wheat' ? ['greens', 'lavender', 'pumpkins'] : ['greens', 'pumpkins']);
  bed(g, o, -m * 2.15, 0, 3.8, 6, main, 0); bed(g, o, m * 2.3, 1.75, 3.6, 2.5, c, 1); bed(g, o, m * 1.35, -1.75, 1.8, 2.3, c === 'pumpkins' ? 'stubble' : 'pumpkins', 0);
  rick(g, o, m * 3.3, -2.05, .92); scarecrow(g, o, m * .45, .1, .35, 1.25);
  const X = 4.35, Z = 3.35; wattle(g, o, [[m * .9, Z], [m * X, Z], [m * X, -Z], [-m * X, -Z], [-m * X, Z], [-m * .2, Z]], .5, 1.75);
} });

ART.add('farm-2', { age: 1, w: 9, d: 7, budget: 1300, draw(g, o) {
  const { r } = o, m = r() < .5 ? -1 : 1, c = pick(r, [['wheat', 'greens'], ['lavender', 'greens'], ['wheat', 'pumpkins'], ['lavender', 'pumpkins']]), gx = m * 2.35, gz = -1.05, w = 3, d = 2.8;
  bed(g, o, -m * 2.3, -1.5, 3.7, 3.3, c[0], 0); bed(g, o, -m * 2.3, 1.8, 3.7, 2.5, c[1], 1);
  stand(g, o, gx, gz, w, d, (o) => {
    for (const x of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || z) { g.cyl(x * 1.25, o.base, z * 1.15, .3, .15, .5 - o.base, 4, o.stone, 0); g.cyl(x * 1.25, .5, z * 1.15, .34, .2, .2, 5, C.stone) }
    const y = .92, H = 2, bd = pick(r, ['#96704a', '#86613f', '#a57d55']), t = o.wood; g.box(0, .3, 0, 1.9, .4, 1.7, '#3a2c22'); g.box(0, .7, 0, w + .3, .22, d + .3, t);
    K.framed(g, w, y, d, H, bd, mix(bd, '#2a1c12', .42), { studs: .5, brace: 0, mid: 0, t: .05 });
    for (const x of [-1, 1]) for (const z of [-1, 1]) g.box(x * w / 2, y, z * d / 2, .2, H, .2, t); for (const f of [0, 1, 2, 3]) K.strip(g, f, (f % 2 ? w : d) / 2 + .05, -(f % 2 ? d : w) / 2, y + H * .52, (f % 2 ? d : w) / 2, y + H * .52, .15, t);
    { const a = w / 2 + .5, b = d / 2 + .5, q = y + H - .3; g.quad([-a, q, -b], [a, q, -b], [a, q, b], [-a, q, b], '#5b4630') } K.hip(g, { y: y + H, w, d, h: 2.15, ...o.lo, over: .5, courses: 4 });
    K.at(g, 0, y, 0, 0, () => { g.door(0, 0, d / 2 + .05, o.accent); K.strip(g, 0, d / 2 + .1, -.3, .25, .3, .25, .07, C.iron); K.strip(g, 0, d / 2 + .1, -.3, .75, .3, .75, .07, C.iron); g.win(0, 0, 1.34, d / 2 + .05, .5, .36, t); for (const f of [1, 2, 3]) g.win(f, 0, 1.34, (f === 2 ? d : w) / 2 + .05, .6, .3, t) });
    for (let i = 0; i < 3; i++) g.box(0, o.base, d / 2 + 1.05 - i * .3, 1.05, .25 + i * .25 - o.base, .32, i % 2 ? o.stone : C.stone);
    K.at(g, .28, .5, d / 2 + .72, 1.1, () => { g.box(0, .25, 0, .15, .2, .3, '#d98a3c'); g.box(0, .4, .17, .15, .15, .13, '#d98a3c'); K.beam(g, [0, .3, -.15], [0, .55, -.3], .05, '#f1e8d7', 1) }); // the granary cat, on the steps
  });
  const at = (x, z, f) => f(x, z, o.H(x, z)), s = r() < .5 ? -1 : 1; at(gx + s * .95, 1.15, (x, z, y) => K.sack(g, x, z, y - .03, 1.25)); at(gx + s * 1.42, 1.0, (x, z, y) => K.sack(g, x, z, y - .03, 1.25, '#c9b184'));
  at(gx - s * 1.2, 1.75, (x, z, y) => K.at(g, 0, y, 0, 0, () => K.cart(g, x, z, s * .5, C.straw)));
  const X = 4.35, Z = 3.35; wattle(g, o, [[-m * .25, Z], [-m * X, Z], [-m * X, -Z], [-m * .3, -Z]], .5, 1.75);
} });

// Hop poles: bines climbing in bunches, strings from pole to pole
const hop = (g, o, x, z, h, c) => { const y = o.H(x, z), pale = mix(c, '#dbe47c', .55); g.cyl(x, y - .2, z, .07, .05, h + .2, 4, C.log, 0); [[.1, .27], [.75, .33], [1.45, .25]].forEach(([b, w], i) => K.at(g, i % 2 ? .05 : -.05, y + b, 0, 0, () => K.at(g, x, 0, z, i * .8 + z, () => { g.cyl(0, 0, 0, .06, w, .5, 4, c, 0); g.cyl(0, .5, 0, w, 0, .24, 4, pale, 0) }))) };
const apple = (g, o, x, z, s) => { const y = o.H(x, z), c = o.snow ? '#7f9a5a' : '#6f9a45', R = .85 * s; g.cyl(x, y - .3, z, .14, .1, 1.1 * s + .3, 4, '#6d4c34', 0); g.cyl(x, y + .85 * s, z, R * .5, R, .5 * s, 7, c, 0); g.cyl(x, y + 1.35 * s, z, R, R * .62, .55 * s, 7, c, 0); g.cyl(x, y + 1.9 * s, z, R * .62, 0, .28 * s, 7, c, 0); for (let i = 0; i < 4; i++) { const a = i * 1.571 + z, f = i % 2 ? .82 : .72; K.block(g, [x + Math.cos(a) * R * f, y + (i % 2 ? 1.62 : 1.12) * s, z + Math.sin(a) * R * f], [.09, 0, 0], [0, .09, 0], [0, 0, .09], '#d8402c', 'V') } };

ART.add('farm-3', { age: 2, w: 9, d: 7, budget: 1300, draw(g, o) {
  const { r } = o, m = r() < .5 ? -1 : 1, orchard = r() < .4, w = 4.3, d = 2.9, H = 2.05, bx = -m * 2.05, bz = -1.6;
  stand(g, o, bx, bz, w + 2, d, (o) => {
    K.footing(g, o, w, d, .35); K.framed(g, w, .35, d, H, o.wall, o.wood, { studs: 1.05, faces: [0, 1, 2, 3] });
    const top = K.roof(g, { y: .35 + H, w, d, h: 2, ridge: 'x', ...o.hi, wall: o.wall, wood: o.wood, over: .32, gable: .2, courses: 3 }), cap = mix(o.hi.color, '#2a1c16', .3), ridge = (y, D, z) => K.block(g, [0, y + .16, z], [.12, .12, 0], [-.12, .12, 0], [0, 0, D / 2], cap);
    K.at(g, 0, 0, 0, Math.PI / 2, () => ridge(top, w + .52, 0));
    // the great porch, tall enough for a loaded wagon, doors thrown open on the hay
    const px = m * -.45, pw = 1.75, pz = d / 2 + .3, ph = 2.75; K.at(g, px, 0, 0, 0, () => {
      g.box(0, o.base, pz, pw + .14, .3 - o.base, 1.1, o.stone); g.box(0, .3, pz, pw, ph - .3, 1, o.wall); const f = pz + .5;
      K.roof(g, { y: ph, z: pz - .35, w: pw, d: 1.7, h: 1.15, ...o.hi, wall: o.wall, wood: o.wood, over: .25, gable: .2, courses: 2 }); ridge(ph + 1.15, 2, pz - .2);
      g.win(0, 0, .32, f, 1.2, 1.75, o.wood, 0); K.strip(g, 0, f + .04, -.6, 1.2, .6, 1.2, 1.7, '#3a2a20'); K.strip(g, 0, f + .06, -.55, .62, .55, .62, .6, C.straw); K.strip(g, 0, f + .07, -.4, 1.05, .3, 1.05, .3, '#c9a044');
      for (const s of [-1, 1]) { K.strip(g, 0, f + .025, s * (pw / 2 - .07), .3, s * (pw / 2 - .07), ph, .14, o.wood); K.at(g, s * .66, .34, f + .04, -s * .95, () => K.block(g, [s * .3, .84, 0], [.3, 0, 0], [0, .84, 0], [0, 0, .035], o.accent, 'V')) } g.win(0, 0, ph - .32, f, .4, .36, o.wood);
    });
    K.at(g, 0, .35, 0, 0, () => { g.win(0, m * 1.35, .75, d / 2 + .02, .5, .55, o.accent); g.win(0, m * -1.75, .75, d / 2 + .02, .4, .55, o.accent); g.win(2, -1.1, .75, d / 2 + .02, .5, .55, o.accent); g.win(2, 1.1, .75, d / 2 + .02, .5, .55, o.accent); g.win(m > 0 ? 3 : 1, 0, .75, w / 2 + .02, .5, .55, o.accent) });
    // the hop kiln on the end: round, with a tall cone and a white cowl that turns from the wind
    const kx = m * (w / 2 + .95), kr = 1.12, kh = 2.75; K.at(g, kx, 0, -.15, 0, () => {
      g.cyl(0, o.base, 0, kr + .1, kr + .1, .45 - o.base, 10, C.stoneDark); g.cyl(0, .45, 0, kr, kr - .06, kh - .45, 10, o.stone, 0); K.cone(g, { y: kh - .08, r: kr + .26, h: 2.5, n: 9, style: 'tile', color: o.tint, courses: 2 });
      const y = kh + 1.95; g.cyl(0, y, 0, .34, .3, .3, 7, C.pale, 0); g.cyl(0, y + .3, 0, .36, 0, .8, 7, C.pale, 0); K.beam(g, [0, y + .35, .1], [m * .5, y + .45, .4], .07, C.timber, 1); K.smoke(g, 0, y + 1.1, 0);
      g.door(0, 0, kr + .02, o.accent); g.win(0, 0, 1.6, kr, .4, .5, C.pale) });
  });
  const hc = pick(r, ['#7fa83e', '#6f9c46', '#8fae3a']); for (const x of [2.95, 3.95]) if (orchard) for (let i = 0; i < 3; i++) apple(g, o, m * (x + (i % 2 ? .1 : -.1)), -2.55 + i * 1.85 + (x > 3 ? .5 : 0), .95);
  else { const Z = i => -2.9 + i * 1.4; for (let i = 0; i < 4; i++) { hop(g, o, m * x, Z(i), 2.75, hc); if (i) { const X = m * x, a = Z(i - 1), b = Z(i), A = [X, o.H(X, a) + 2.62, a], B = [X, o.H(X, b) + 2.62, b], A2 = [X, A[1] - .06, a], B2 = [X, B[1] - .06, b]; g.quad(A2, B2, B, A, C.sack); g.quad(B2, A2, A, B, C.sack) } } }
  bed(g, o, -m * 3.05, 2.45, 2.6, 1.7, orchard ? 'lavender' : 'greens', 1);
  const at = (x, z, f) => K.at(g, x, o.H(x, z) - .03, z, 0, f); at(m * .35, 1.05, () => K.barrel(g, 0, 0, .85)); at(m * 1.0, .95, () => K.barrel(g, 0, 0, .85)); at(m * .67, 1.0, () => { g.cyl(0, .85, 0, .3, .3, .55, 7, C.log) });
  at(m * .55, 2.35, () => K.cart(g, 0, 0, m * -.9, C.straw));
} });

const legs = (g, w, l, h, c) => { for (const z of [-l, l]) for (const x of [-w, w]) g.cyl(x, 0, z, .045, .05, h, 3, c, 0) };
const BEAST = {
  sheep(g) { legs(g, .12, .2, .24, '#3b332e'); g.cyl(0, .2, 0, .24, .34, .2, 5, '#e9e2d2', 0); g.cyl(0, .4, 0, .34, .16, .24, 5, '#f6f1e6'); g.box(0, .38, .38, .18, .22, .22, '#3b332e') },
  pig(g) { legs(g, .12, .22, .18, '#c98a80'); K.log(g, 0, .35, -.02, .74, .24, 1, '#e8a79c', '#e09a8f', 5); K.block(g, [0, .36, .47], [.13, 0, 0], [0, .13, 0], [0, 0, .12], '#e8a79c', 'VN'); K.block(g, [0, .34, .6], [.07, 0, 0], [0, .06, 0], [0, 0, .04], '#c47a72', 'VN'); for (const m of [-1, 1]) g.tri([m * .13 - .05, .46, .5], [m * .13 + .05, .46, .5], [m * .16, .62, .53], '#d08a80') },
  hen(g, c = '#b5683a') { g.cyl(0, .02, 0, .1, .26, .22, 5, c, 0); g.cyl(0, .24, 0, .26, 0, .18, 5, c); g.box(0, .24, .2, .13, .27, .13, c); g.box(0, .48, .21, .06, .11, .13, '#d8402c') }
};
ART.add('farm-extra', { age: 1, w: 3, d: 3, budget: 250, draw(g, o) {
  const { r } = o, k = pick(r, ['pig', 'sheep', 'hen']), n = k === 'hen' ? 3 : 2, m = r() < .5 ? -1 : 1, q = 1.3, y = (x, z) => o.H(x, z);
  const S = .05; g.quad([-q, y(-q, q) + S, q], [q, y(q, q) + S, q], [q, y(q, -q) + S, -q], [-q, y(-q, -q) + S, -q], k === 'pig' ? C.mud : mix(o.clime.grass[0], C.earth, .55));
  wattle(g, o, [[m * .3, q], [m * q, q], [m * q, -q], [-m * q, -q], [-m * q, q], [-m * .35, q]], .46, 1.35);
  const p = [[-.45, .35], [.55, .1], [.05, .75], [-.7, -.25]]; for (let i = 0; i < n; i++) { const x = m * p[i][0], z = p[i][1]; K.at(g, x, y(x, z) + S, z, r() * 2.4 - 1.2, () => K.shade(g, 1 - i * .05, () => BEAST[k](g))) }
} });
}
