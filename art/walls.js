// Town walls: stakes in age 1, stone in age 2. A piece runs along local z and the outside of the town is +x.
// Curtains slope with the ground from end to end, so neighbours meet at the same height wherever they join.
{
const K = ART.K, lot = r => [1.6, 3 + r() * 4], LAP = .16;
// ground line from one end of a piece to the other
const line = o => { const a = o.H(0, -o.d / 2), b = o.H(0, o.d / 2); return z => a + (b - a) * (z / o.d + .5) };
// highest ground under a gate, so its opening is always tall enough
const crest = (o, z) => { let m = -9; for (const x of [-.8, 0, .8]) for (const s of [-1, 0, 1]) m = Math.max(m, o.H(x, z * s)); return m };
// A long block whose bottom and top follow lines (numbers or functions of z). f: faces to draw: o outer, i inner, t top, l and r ends
const run = (g, x0, x1, z0, z1, lo, hi, h, f = 'oit') => {
  const L = z => lo.call ? lo(z) : lo, T = z => hi.call ? hi(z) : hi, a = L(z0), b = L(z1), c = T(z0), d = T(z1);
  if (f.includes('o')) g.quad([x1, b, z1], [x1, a, z0], [x1, c, z0], [x1, d, z1], h);
  if (f.includes('i')) g.quad([x0, a, z0], [x0, b, z1], [x0, d, z1], [x0, c, z0], h);
  if (f.includes('t')) g.quad([x0, d, z1], [x1, d, z1], [x1, c, z0], [x0, c, z0], h);
  if (f.includes('r')) g.quad([x0, b, z1], [x1, b, z1], [x1, d, z1], [x0, d, z1], h);
  if (f.includes('l')) g.quad([x1, a, z0], [x0, a, z0], [x0, c, z0], [x1, c, z0], h);
};
// One split stake: a ridge outside, flat inside, tip cut pale. 9 triangles
const stake = (g, x, z, s, y0, y1, h) => {
  const u = x - .1, v = x + .17, ys = y1 - .42, tip = [x, y1, z], cut = K.C.logEnd;
  g.quad([v, y0, z], [u, y0, z - s], [u, ys, z - s], [v, ys, z], h); g.quad([u, y0, z + s], [v, y0, z], [v, ys, z], [u, ys, z + s], h);
  g.quad([u, y0, z - s], [u, y0, z + s], [u, ys, z + s], [u, ys, z - s], h);
  g.tri([v, ys, z], [u, ys, z - s], tip, cut); g.tri([u, ys, z + s], [v, ys, z], tip, cut); g.tri([u, ys, z - s], [u, ys, z + s], tip, cut);
};
const LOGS = ['#8a633f', '#7a5636', '#946c46', '#805c3c'];
const stakes = (g, o, z0, z1, n) => { const s = (z1 - z0) / n; for (let i = 0; i < n; i++) { const z = z0 + (i + .5) * s, h = 2.1 + o.r() * .5; stake(g, i % 2 ? .02 : -.02, z, s / 2 + .01, o.H(0, z) - .3, o.H(0, z) + h, LOGS[Math.floor(o.r() * 4)]) } };
const bank = (g, o, z0, z1, n) => { for (let i = 0; i < n; i++) { const a = z0 + (z1 - z0) * i / n, b = z0 + (z1 - z0) * (i + 1) / n, P = (x, z, y) => [x, o.H(x, z) + y, z]; g.quad(P(.78, b, -.06), P(.78, a, -.06), P(.1, a, .5), P(.1, b, .5), K.C.earth); g.quad(P(-.62, a, -.06), P(-.62, b, -.06), P(-.08, b, .36), P(-.08, a, .36), K.C.earth); const cap = (z, m) => { for (const [u, v, h] of [[.78, .1, .5], [-.62, -.08, .36]]) { const q = [P(u, z, -.06), P(v, z, h), P(v, z, -.06)]; if (m * u < 0) q.reverse(); g.tri(...q, K.C.earth) } }; if (!i) cap(a, -1); if (i === n - 1) cap(b, 1) } };
// a round shield hung on the outside
const shield = (g, x, y, z, r, h) => { const A = [0, 1, 2, 3, 4, 5].map(i => [x, y + Math.sin(i * 1.0472) * r, z - Math.cos(i * 1.0472) * r]); for (let i = 0; i < 6; i++) g.tri(A[i], A[(i + 1) % 6], [x + .1, y, z], i < 3 ? h : K.C.cloth) };
// a swallow-tailed flag flying along z
const flag = (g, x, y, z, h) => { g.box(x, y, z, .07, 1.05, .07, K.C.timber); for (const m of [1, -1]) { const P = (u, v) => [x + .01 * m, y + v, z + u], T = (a, b, c) => m > 0 ? g.tri(c, b, a, h) : g.tri(a, b, c, h); T(P(.03, .5), P(.8, .56), P(.03, 1.02)); T(P(.8, .56), P(.62, .77), P(.03, 1.02)); T(P(.62, .77), P(.8, 1), P(.03, 1.02)) } };
// a long banner on a wall facing out (m 1) or in (m -1)
const banner = (g, x, y, w, h, m, c) => { const q = (z0, z1, y0, y1, e, k) => m > 0 ? g.quad([x + e, y0, z1], [x + e, y0, z0], [x + e, y1, z0], [x + e, y1, z1], k) : g.quad([x - e, y0, z0], [x - e, y0, z1], [x - e, y1, z1], [x - e, y1, z0], k), t = (a, b, d) => m > 0 ? g.tri(b, a, d, c) : g.tri(a, b, d, c); q(-w / 2, w / 2, y - h, y, 0, c); for (const s of [-1, 1]) t([x, y - h, s * w / 4 + w / 4], [x, y - h, s * w / 4 - w / 4], [x, y - h - .22, s * w / 4 * 1.6]); q(-w * .16, w * .16, y - h * .72, y - h * .28, .03, K.C.gold); g.box(x, y, 0, .09, .08, w + .24, K.C.timber) };
const slit = (g, x, y, z, h = .62) => run(g, 0, x, z - .06, z + .06, y, y + h, K.C.soot, 'o');
// merlons round a tower top
const crown = (g, x, y, z, r, n, h, s = .46) => { for (let i = 0; i < n; i++) { const a = (i + .5) / n * 6.2832; g.box(x + Math.cos(a) * r, y, z - Math.sin(a) * r, .3, .5, s, h, a) } };

ART.add('palisade', { age: 1, size: lot, budget: 160, draw(g, o) {
  const { r, d } = o, E = d / 2, y = line(o), n = Math.min(14, Math.max(4, Math.round(d / .5)));
  stakes(g, o, -E - .06, E + .06, n); bank(g, o, -E - LAP, E + LAP, 2);
  for (const k of [.8, 1.6]) run(g, -.22, -.09, -E - .05, E + .05, z => y(z) + k, z => y(z) + k + .13, K.C.plank);
  const s = r(), c = r(), z = (r() - .5) * (d - 1.6); if (s < .4) shield(g, .2, o.H(0, z) + 1.4, z, .36, c < .5 ? o.tint : o.accent);
} });

ART.add('palisade-gate', { age: 1, w: 2, d: 4.4, budget: 260, draw(g, o) {
  const top = crest(o, 1.5), wood = o.wood, P = 1.6;
  for (const m of [-1, 1]) {
    const e = [m * 1.74, m * 2.27].sort((a, b) => a - b); stakes(g, o, e[0], e[1], 1); bank(g, o, ...[m * 1.85, m * 2.36].sort((a, b) => a - b), 1);
    g.cyl(0, o.base, m * P, .23, .19, top + 3.7 - o.base, 6, K.C.log); g.box(0, top + 3.6, m * P, .5, .12, .5, wood);
    // the leaf, swung in and back against the stakes
    const a = [-.16, m * 1.55], b = [-1.2, m * 2.12], y = top + .12, c = [(a[0] + b[0]) / 2, y + 1.05, (a[1] + b[1]) / 2], U = [(b[0] - a[0]) / 2, 0, (b[1] - a[1]) / 2], l = Math.hypot(U[0], U[2]), N = [-U[2] / l * .05, 0, U[0] / l * .05];
    K.block(g, c, U, [0, 1.05, 0], N, K.C.plank, 'V'); for (const k of [-.62, .62]) K.block(g, [c[0], c[1] + k, c[2]], U.map(v => v * .96), [0, .08, 0], N.map(v => v * 1.7), wood, 'uUV');
    flag(g, 0, top + 3.7, m * P, m > 0 ? o.tint : o.accent);
  }
  K.block(g, [0, top + 2.46, 0], [0, 0, 1.86], [0, .13, 0], [.12, 0, 0], K.C.log); K.block(g, [0, top + 3, 0], [0, 0, 1.45], [0, .07, 0], [.12, 0, 0], wood);
  K.roof(g, { y: top + 3.2, w: .6, d: 2.6, h: .46, ridge: 'z', ...o.lo, wall: K.C.plank, over: .2, gable: .1, courses: 2 });
  for (const m of [-1, 1]) shield(g, .22, top + 1.95, m * 1.64, .32, m > 0 ? o.tint : o.accent);
} });

ART.add('palisade-tower', { age: 1, w: 2.4, d: 2.4, budget: 260, draw(g, o) {
  const wood = o.wood, F = 3.25, a = .98, b = .8, C = [[-1, -1], [1, -1], [1, 1], [-1, 1]], at = (i, t) => { const s = a + (b - a) * t, y0 = o.H(C[i][0] * a, C[i][1] * a); return [C[i][0] * s, y0 + (F - y0) * t, C[i][1] * s] };
  for (let i = 0; i < 4; i++) { K.beam(g, at(i, -.1), at(i, 1), .2, K.C.log); K.beam(g, at(i, .3), at((i + 1) % 4, .92), .1, wood); K.beam(g, [C[i][0] * .95, F, C[i][1] * .95], [C[i][0] * .95, F + 1.75, C[i][1] * .95], .12, wood) }
  g.box(0, F - .02, 0, 2.2, .14, 2.2, wood);
  for (const m of [-1, 1]) { g.box(m * 1.03, F + .12, 0, .08, .68, 2.14, K.C.plank); g.box(0, F + .12, m * 1.03, 1.98, .68, .08, K.C.log) }
  K.hip(g, { y: F + 1.75, w: 2, d: 2, h: .95, style: 'thatch', color: o.thatch, over: .3, courses: 2, knob: 0 });
  const L = (s, t) => [-1.42 + .28 * t, lerp(o.H(-1.4, s) - .1, F + .7, t), s]; for (const s of [-.24, .24]) K.beam(g, L(s, 0), L(s, 1), .07, wood);
  for (let i = 1; i < 7; i++) { const p = L(-.24, i / 7), q = L(.24, i / 7); g.quad([p[0] - .04, p[1], p[2]], [q[0] - .04, q[1], q[2]], [q[0] - .04, q[1] + .09, q[2]], [p[0] - .04, p[1] + .09, p[2]], K.C.logEnd) }
  shield(g, 1.08, F + .46, 0, .34, o.tint);
} });

ART.add('stone-wall', { age: 2, size: lot, budget: 160, draw(g, o) {
  const { r, d } = o, E = d / 2 + LAP, y = line(o), at = k => z => y(z) + k, st = o.stone, lo = Math.min(o.base, y(-E) - .8, y(E) - .8);
  g.quad([.72, lo, E], [.72, lo, -E], [.5, y(-E) + .75, -E], [.5, y(E) + .75, E], st); // sloping foot
  g.tri([.5, lo, E], [.72, lo, E], [.5, y(E) + .75, E], st); g.tri([.72, lo, -E], [.5, lo, -E], [.5, y(-E) + .75, -E], st);
  run(g, -.5, .5, -E, E, lo, at(2.3), st, 'oitlr');
  K.shade(g, 1.1, () => { run(g, .3, .6, -E, E, at(2.2), at(2.36), st, 'ot'); run(g, .26, .54, -E, E, at(2.3), at(2.72), st, 'oitlr') });
  const n = Math.max(2, Math.round(d / 1.05)), s = d / n; for (let i = 0; i < n; i++) { const z = -d / 2 + (i + .5) * s; K.shade(g, i % 2 ? 1.02 : 1.14, () => run(g, .24, .56, z - .28, z + .28, at(2.7), at(3.2), st, 'oitlr')) }
  for (let i = 0; i < 9; i++) { const out = i < 6, w = .2 + r() * .14, z = ((i % (out ? 6 : 3) + .5) / (out ? 6 : 3) - .5) * (d - .7) + (r() - .5) * .3, k = (out ? .85 : .3) + r() * 1.1; K.shade(g, r() < .5 ? .84 : 1.12, () => run(g, -.52, .52, z - w, z + w, at(k), at(k + .22), st, out ? 'o' : 'i')) }
  const z = (r() - .5) * .5; run(g, 0, .535, z - .06, z + .06, at(1.25), at(1.95), K.C.soot, 'o');
  const e = r(), f = r(), side = e < .5 ? -1 : 1, z1 = side * (d / 2 - .75);
  if (e < .4) { for (const m of [-.2, .2]) run(g, -.64, -.55, z1 + m - .035, z1 + m + .035, at(-.1), at(2.65), K.C.timber, 'itlr'); for (let i = 1; i < 6; i++) run(g, -.6, 0, z1 - .2, z1 + .2, at(i * .42), at(i * .42 + .08), K.C.plank, 'i') } // ladder to the walkway
  if (f < .4) K.at(g, 0, y(z1), z1, 0, () => banner(g, .58, 2.1, .5, .95, 1, r() < .5 ? o.tint : o.accent)); // town colours
} });

// A gate tower or wall tower. top: where the wall ends
const tower = (g, o, x, z, r, top, n) => {
  const st = o.stone, cap = o.S.turrets; K.at(g, x, 0, z, Math.PI / n, () => { x = z = 0; g.cyl(x, o.base, z, r * 1.14, r, .9 - o.base, n, st, 0); g.cyl(x, .9, z, r, r * .97, top - .9, n, st, 0);
  if (cap) { K.shade(g, 1.12, () => g.cyl(x, top - .28, z, r * 1.02, r * 1.12, .28, n, st, 0)); K.cone(g, { x, z, y: top, r: r * 1.19, h: r * 1.3 + .6, n, ...o.hi, courses: 3 }) }
  else { K.shade(g, 1.12, () => g.cyl(x, top - .3, z, r * .97, r * 1.14, .3, n, st, 0)); g.cyl(x, top, z, r * 1.14, r * 1.14, .16, n, st); K.shade(g, 1.1, () => crown(g, x, top + .1, z, r * 1.14 - .16, n > 8 ? 10 : 8, st, n > 8 ? .42 : .34)) }
  });
};

ART.add('stone-gate', { age: 2, w: 2.4, d: 5, budget: 600, draw(g, o) {
  const st = o.stone, G = crest(o, 1.4), X = .75, Z = 1.4, spring = G + 2.25, crownY = G + 2.95, top = G + 4, n = 6, arc = i => { const a = i / n * Math.PI; return [-Math.cos(a) * Z, spring + Math.sin(a) * (crownY - spring)] };
  for (let i = 0; i < n; i++) { const [a, ya] = arc(i), [b, yb] = arc(i + 1), m = (i + .5) / n * Math.PI, V = (z, y, k) => [z + (k ? -Math.cos(m) * .24 : 0), y + (k ? .22 : 0)];
    g.quad([X, yb, b], [X, ya, a], [X, top, a], [X, top, b], st); g.quad([-X, ya, a], [-X, yb, b], [-X, top, b], [-X, top, a], st);
    K.shade(g, .62, () => g.quad([X, ya, a], [X, yb, b], [-X, yb, b], [-X, ya, a], st)); // underside of the arch
    const [c, yc] = V(a, ya, 1), [e, ye] = V(b, yb, 1); K.shade(g, i % 2 ? 1.2 : .88, () => { g.quad([X + .04, yb, b], [X + .04, ya, a], [X + .04, yc, c], [X + .04, ye, e], st); g.quad([-X - .04, ya, a], [-X - .04, yb, b], [-X - .04, ye, e], [-X - .04, yc, c], st) }) }
  run(g, -X, X, -Z, Z, 0, top, st, 't');
  for (const m of [-1, 1]) { const a = Math.min(m * Z, m * 2.55), b = Math.max(m * Z, m * 2.55); run(g, -X, X, a, b, o.base, top, st, 'oitlr') }
  // portcullis, drawn up, teeth showing
  for (let i = 0; i < 6; i++) { const z = -1.05 + i * .42, y = G + 2.25; g.box(.3, y + .2, z, .09, .62, .09, K.C.iron); K.at(g, .3, y + .2, z, 0, () => { for (const m of [-1, 1]) m > 0 ? g.tri([.045, 0, .07], [0, -.2, 0], [.045, 0, -.07], K.C.iron) : g.tri([-.045, 0, -.07], [0, -.2, 0], [-.045, 0, .07], K.C.iron) }) }
  K.block(g, [.3, G + 2.6, 0], [0, 0, 1.25], [0, .045, 0], [.065, 0, 0], K.C.iron, 'uU');
  for (const m of [-1, 1]) { run(g, m * (X - .13) - .16, m * (X - .13) + .16, m > 0 ? -1.75 : -2.55, m > 0 ? 1.75 : 2.55, top, top + .28, st, 'oitlr'); for (const z of m > 0 ? [-.9, 0, .9] : [-1.75, 0, 1.75]) K.shade(g, 1.12, () => run(g, m * (X - .13) - .18, m * (X - .13) + .18, z - .24, z + .24, top + .26, top + .72, st, 'oitlr')) }
  for (const m of [-1, 1]) { tower(g, o, .3, m * 2.11, .72, G + 4.75, 8); K.at(g, .3, 0, m * 2.11, 0, () => { slit(g, .685, G + 1.6, 0); g.win(1, 0, G + 3.3, .66, .24, .46, o.wood) }) }
  banner(g, X + .1, top - .02, .72, .62, 1, o.accent); banner(g, -X - .1, top - .02, .72, .62, -1, o.tint);
} });

ART.add('stone-tower', { age: 2, w: 3, d: 3, budget: 350, draw(g, o) {
  const T = 4.3, R = 1.25, A = R * .951, { r } = o; tower(g, o, 0, 0, R, T, 10);
  K.shade(g, 1.12, () => K.at(g, 0, 0, 0, Math.PI / 10, () => { g.cyl(0, 2.3, 0, R + .06, R + .06, .16, 10, o.stone, 0); g.cyl(0, 2.46, 0, R + .06, R - .04, .06, 10, o.stone, 0) }));
  slit(g, A + .01, 1.3, 0); g.win(1, 0, 2.95, A - .02, .34, .6, o.wood); g.win(3, 0, 2.95, A - .02, .34, .6, o.wood);
  K.at(g, 0, o.H(-R, 0), 0, 0, () => { g.box(-A - .06, -.6, 0, .3, 1.85, .95, K.C.stoneDark); g.door(3, 0, A + .21, o.accent) });
  for (const a of [1, 2, 4, 6, 8, 9].map(i => i * .62832)) K.at(g, 0, .9 + r() * 1.1, 0, a, () => K.shade(g, r() < .5 ? .84 : 1.12, () => run(g, 0, A + .02, -.2, .2, 0, .22, o.stone, 'o')));
  if (!o.S.turrets) flag(g, 0, T + .1, 0, o.accent);
} });
}
