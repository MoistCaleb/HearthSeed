// Becoming a Port, age 3: customs house with a signal mast, a row of tall warehouses, the great harbour crane,
// the fish market, an inn roofed with an upturned ship, and quayside stacks for the streets.
{
const K = ART.K, C = K.C, { PI, sin, cos } = Math;
const SNOW = '#eef3f6', ROPE = '#cdb07a', FISH = ['#a9c3cc', '#8fb0bd', '#c9d6d6', '#d98a6a'], NAVY = '#2f4a66', RED = '#c4472f', TAR = '#5a4334';
const quad2 = (g, a, b, c, d, h) => { g.quad(a, b, c, d, h); g.quad(d, c, b, a, h) }, tri2 = (g, a, b, c, h) => { g.tri(a, b, c, h); g.tri(c, b, a, h) };
const disc = (g, x, y, z, r, n, h, dir = [0, 0, 1]) => K.face(g, Array.from({ length: n }, (_, i) => { const t = i / n * 2 * PI; return dir[0] ? [x, y + sin(t) * r, z + cos(t) * r] : [x + cos(t) * r, y + sin(t) * r, z] }), h, dir);
// Signal flag flying along +x from (x, y, z), its top at y; two colours
const flag = (g, x, y, z, w, h, a, b, cut) => { const m = x + w / 2, e = z + w * .12; if (cut) { tri2(g, [x, y - h, z], [x + w, y - h / 2, e], [x, y, z], a); return } quad2(g, [x, y - h, z], [m, y - h, e], [m, y, e], [x, y, z], a); quad2(g, [m, y - h, e], [x + w, y - h, z], [x + w, y, z], [m, y, e], b) };
// Line of square signal flags hung between two points
const signals = (g, a, b, n, cols, s = .34, sag = .3) => { const P = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) - sin(t * PI) * sag, lerp(a[2], b[2], t)]; for (let i = 0; i < n; i++) { const p = P((i + .14) / n), q = P((i + .86) / n), c = cols[i % cols.length], lo = v => [v[0], v[1] - s, v[2]]; if (i % 3 === 2) tri2(g, p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 - s * 1.2, (p[2] + q[2]) / 2], q, c); else quad2(g, lo(p), lo(q), q, p, c) } K.beam(g, a, P(.5), .035, ROPE); K.beam(g, P(.5), b, .035, ROPE) };
// Anchor standing up, crown at y, height h, seen from +z
const anchor = (g, x, y, z, h, c = C.iron, t = h * .085) => { const p = (u, v) => [x + u * h, y + v * h, z]; K.beam(g, p(0, .04), p(0, .9), t, c, 1); K.beam(g, p(-.24, .76), p(.24, .76), t, c === C.iron ? C.log : c, 1); for (const m of [-1, 1]) { K.beam(g, p(0, .04), p(m * .26, .12), t, c); K.beam(g, p(m * .24, .1), p(m * .39, .36), t, c); tri2(g, p(m * .23, .28), p(m * .47, .2), p(m * .42, .5), c); K.beam(g, p(0, .88), p(m * .08, .97), t * .7, c); K.beam(g, p(m * .08, .97), p(0, 1.06), t * .7, c) } };
const gull = (g, x, y, z, a) => K.at(g, x, y, z, a, () => { const b = [[0, .12, .2], [.12, .2, 0], [0, .3, .02], [-.12, .2, 0], [0, .04, 0], [0, .2, -.36]]; for (const [i, j] of [[1, 2], [2, 3], [3, 4], [4, 1]]) { g.tri(b[0], b[i], b[j], '#f6f3ea'); g.tri(b[5], b[j], b[i], '#8d949b') } g.box(0, .24, .15, .13, .14, .13, '#f6f3ea'); g.tri([-.05, .29, .2], [.05, .29, .2], [0, .3, .36], '#e39a35') });
// A fish lying flat, nose to +z
const fish = (g, x, y, z, l, c, a = 0) => K.at(g, x, y, z, a, () => { const w = l * .2, t = [0, l * .13, 0], n = [0, 0, l * .5], e = [0, .02, -l * .3]; g.tri([-w, 0, 0], n, t, c); g.tri(n, [w, 0, 0], t, c); g.tri([w, 0, 0], e, t, c); g.tri(e, [-w, 0, 0], t, c); g.tri([0, .03, -l * .22], [l * .16, .04, -l * .5], [-l * .16, .04, -l * .5], c) });
const coil = (g, x, z, y = 0, r = .3, n = 2) => { for (let i = 0; i < n; i++) g.cyl(x, y + i * .11, z, r - i * .03, r - i * .03, .1, 7, i % 2 ? '#b89a64' : ROPE, i === n - 1); disc2(g, x, y + n * .11, z, r * .45) };
const disc2 = (g, x, y, z, r) => K.face(g, Array.from({ length: 5 }, (_, i) => [x + cos(i * 1.2566) * r, y, z + sin(i * 1.2566) * r]), TAR, [0, 1, 0]);
const post = (g, o, x, z, top, w, h) => g.box(x, o.base, z, w, top - o.base, w, h);
const rest = (g, o, x, z, f) => K.at(g, x, o.H(x, z), z, 0, f); // things that sit on the ground
// Upturned hull, keel up, bow to +x, gunwale at y = 0 amidships. rows: planks per side. Returns a function giving points on its skin
const hull = (g, L, W, H, cols, { seg = 6, rows = 3, keel = TAR, sheer = .12, stern } = {}) => {
  const Q = (u, v, m) => { const t = u * 2 - 1, hw = W / 2 * (t < 0 ? 1 - .3 * t * t : Math.sqrt(Math.max(0, 1 - t ** 2.6))), e = v * PI / 2, sh = -sheer * t * t; return [L / 2 * (t - (t > 0 ? t ** 4 * .2 * v * v : 0)), sh + (H * (1 - .1 * t * t) - sh) * (.35 * v + .65 * sin(e)), m * hw * (.4 * (1 - v) + .6 * cos(e))] };
  for (const m of [-1, 1]) for (let i = 0; i < seg; i++) for (let j = 0; j < rows; j++) { const a = Q(i / seg, j / rows, m), b = Q((i + 1) / seg, j / rows, m), c = Q((i + 1) / seg, (j + 1) / rows, m), d = Q(i / seg, (j + 1) / rows, m), h = K.snow && j >= rows - 2 && rows > 2 ? SNOW : cols[j % cols.length]; K.shade(g, .95 + ((i * 3 + j * 5) % 3) * .05, () => { if (m > 0) { g.quad(a, b, c, d, h) } else g.quad(b, a, d, c, h) }) }
  const T = []; for (let j = 0; j <= rows; j++) T.push(Q(0, j / rows, 1)); for (let j = rows - 1; j >= 0; j--) T.push(Q(0, j / rows, -1)); K.face(g, T, stern || cols[0], [-1, 0, 0]);
  if (keel) for (let i = 0; i < seg; i++) K.beam(g, Q(i / seg, 1, 0), Q((i + 1) / seg, 1, 0), H * .09, keel, i % (seg - 1) ? 0 : 1);
  return Q };
const dinghy = (g, o, x, z, a, c) => rest(g, o, x, z, () => K.at(g, 0, .08, 0, a, () => hull(g, 1.9, .85, .42, [c, C.cloth], { seg: 5, rows: 2, sheer: .06 })));
const cloth = (g, x, y, z, w, n, c, out = .8, drop = .42) => { for (let i = 0; i < n; i++) K.block(g, [x + (i + .5 - n / 2) * w / n, y - drop / 2, z + out / 2], [w / n / 2, 0, 0], [0, .025, 0], [0, -drop / 2, out / 2], i % 2 ? C.cloth : c, 'VN') };

ART.add('customs-house', { age: 3, w: 7, d: 6, budget: 1200, draw(g, o) {
  const p = K.late(o), side = o.r() < .5 ? -1 : 1, W = 4.7, D = 4.1, y1 = 2.45, h = 2.1, x = side * .95, tx = -side * 2.45, tz = -.2, wood = o.wood;
  K.at(g, x, 0, -.55, 0, () => {
    g.box(0, o.base, 0, W + .3, .16 - o.base, D + .3, p.trim); g.box(0, .16, -.55, W - .1, y1 - .1, D - 1.1, p.stucco2);
    K.at(g, 0, 0, D / 2, 0, () => K.arcade(g, { w: W, h: y1 - .16, y: .16, n: 4, d: .45, pier: .3, color: p.stucco, trim: p.trim }));
    for (const m of [-1, 1]) K.at(g, m * W / 2, 0, D / 2 - .7, 0, () => g.box(-m * .11, .16, 0, .22, y1 - .1, .5, p.stucco));
    g.box(0, y1 + .08, 0, W, h, D, p.stucco); K.quoins(g, W, y1 + .1, D, h, p.trim, [0, 1, 2, 3]); K.ledge(g, W, y1, D, p.trim, .12, .16); K.ledge(g, W, y1 + h, D, p.trim, .24, .18);
    for (const m of [-1, 1]) K.arch(g, 0, m * 1.72, y1 + .55, D / 2, .5, 1.1, { ring: p.trim, bar: wood }); K.arch(g, 0, 0, y1 + .2, D / 2, .72, 1.45, { ring: p.trim, bar: wood });
    // balcony under the royal arms
    g.box(0, y1 + .1, D / 2 + .25, 1.5, .12, .5, p.trim); K.strip(g, 0, D / 2 + .48, -.75, y1 + .62, .75, y1 + .62, .1, p.iron); for (let i = 0; i < 5; i++) K.strip(g, 0, D / 2 + .48, -.7 + i * .35, y1 + .2, -.7 + i * .35, y1 + .6, .06, p.iron);
    K.wins(g, 1, W / 2, y1 + .6, D, 2, .5, .95, p.trim, { hood: p.trim }); K.wins(g, 3, W / 2, y1 + .6, D, 2, .5, .95, p.trim, { hood: p.trim }); K.wins(g, 2, D / 2, y1 + .6, W, 2, .5, .95, p.trim, { shut: p.iron });
    K.arch(g, 0, 0, .16, D / 2 - 1.1, .8, 1.6, { color: p.iron, ring: p.trim }); K.arch(g, 2, 0, .16, D / 2, .9, 1.7, { color: p.iron, ring: p.trim });
    K.hip(g, { y: y1 + h + .2, w: W, d: D, h: 1.35, style: 'tile', color: p.tile, over: .3, knob: 0 });
    // arms: a gold anchor on a painted panel, breaking the eaves
    K.pediment(g, 0, y1 + h + .3, D / 2 + .3, 1.9, .85, .9, NAVY, p.trim); K.at(g, 0, 0, D / 2 + .36, 0, () => { const s = (...q) => K.strip(g, 0, 0, ...q, .08, C.gold), y = y1 + h + .36; s(0, y, 0, y + .55); s(-.15, y + .42, .15, y + .42); s(0, y, -.24, y + .17); s(0, y, .24, y + .17) });
  });
  // lookout tower with the port's signal mast
  K.at(g, tx, 0, tz, 0, () => {
    const w = 1.6, T = 6.6; g.box(0, o.base, 0, w + .2, .5 - o.base, w + .2, p.trim); g.box(0, .5, 0, w, T - .5, w, p.stucco); K.quoins(g, w, .5, w, T - .6, p.trim, [0, 2]); for (const y of [y1, y1 + h]) K.ledge(g, w, y, w, p.trim, .08, .14);
    K.arch(g, 0, 0, .5, w / 2, .62, 1.35, { color: wood, ring: p.trim }); for (const f of [0, 2]) K.arch(g, f, 0, 3.2, w / 2, .4, .85, { ring: p.trim }); disc(g, 0, 5.6, w / 2 + .03, .5, 10, p.trim); disc(g, 0, 5.6, w / 2 + .06, .4, 10, C.cloth); K.strip(g, 0, w / 2 + .09, 0, 5.58, 0, 5.92, .06, C.iron); K.strip(g, 0, w / 2 + .09, 0, 5.6, .22, 5.5, .06, C.iron);
    K.ledge(g, w, T, w, p.trim, .28, .18); for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(a * .62, T + .18, b * .62, .2, 1.05, .2, p.stucco); g.box(0, T + .18, 0, 1.3, .32, 1.3, p.stucco2); g.box(0, T + .5, 0, .5, .55, .5, C.brass);
    K.ledge(g, 1.44, T + 1.2, 1.44, p.trim, .12, .12); K.dome(g, 0, T + 1.3, 0, .82, .8, C.copper, { n: 8, seg: 3 });
    const m = T + 2, q = T + 3.9; K.beam(g, [0, m, 0], [0, q, 0], .11, C.pale, 1); K.beam(g, [-.95, q - .75, 0], [.95, q - .75, 0], .08, C.pale, 1); g.box(0, q, 0, .18, .12, .18, C.gold);
    flag(g, .06, q - .02, 0, .95, .5, o.accent, C.cloth); for (const [u, c] of [[-.9, RED], [.62, C.gold]]) flag(g, u, q - .85, 0, .34, .34, c, NAVY);
  });
  const q = 6.6 + 3.15; signals(g, [tx + side * .95, q, tz], [side * 3.15, 5, .1], 8, [RED, C.cloth, C.gold, NAVY, C.cloth, o.accent]);
  // the king's beam: everything landed is weighed
  const sx = side * 1.9, sz = 2.35; rest(g, o, sx, sz, () => { g.box(0, -.25, 0, .5, .35, .4, C.stoneDark); K.beam(g, [0, .1, 0], [0, 1.6, 0], .12, wood); K.beam(g, [-.75, 1.42, 0], [.75, 1.56, 0], .1, C.brass, 1); for (const [m, y] of [[-1, .42], [1, .56]]) { for (const e of [-.2, .2]) K.beam(g, [m * .72, y + .98, 0], [m * .72 + e, y, 0], .035, C.iron); g.cyl(m * .72, y, 0, .24, .32, .08, 6, C.brass) } g.box(-.72, .5, 0, .34, .3, .3, C.log); g.cyl(.72, .64, 0, .13, .1, .26, 6, C.iron) });
  rest(g, o, -side * .2, 2.4, () => { K.barrel(g, 0, 0, .7); K.crate(g, -side * .62, .05, .55, 0, .2) });
} });

ART.add('port-warehouse', { age: 3, w: 6, d: 7, budget: 1200, draw(g, o) {
  const p = K.late(o), { r } = o, flip = r() < .5 ? -1 : 1, cols = [p.stucco2, r() < .5 ? RED : '#b5533a', o.S.walls[1]], doors = [p.iron, C.cloth, o.accent === '#64793f' ? NAVY : o.accent], y0 = .45, wood = o.wood, w = 1.9;
  [[-1.94, 3.7, 1.75, 5.3, 2], [0, 4.9, 2, 5.7, 3], [1.94, 3.15, 1.65, 5.1, 2]].forEach(([X, H, rh, D, fl], i) => { const x = X * flip, z0 = 2.15 + (i === 1 ? .2 : 0), zc = z0 - D / 2, c = cols[i], dc = doors[i], fh = (H - y0) / fl, lite = C.pale;
    K.at(g, x, 0, zc, 0, () => { const F = D / 2, S = (f, off, ...q) => K.strip(g, f, off, ...q); g.box(0, o.base, 0, w, y0 - o.base, D, o.stone); g.box(0, y0, 0, w, H - y0, D, c);
      K.shade(g, .84, () => { for (let k = 0; k < 6; k++) { const s = -w / 2 + w * (k + .5) / 6; S(0, F + .015, s, y0, s, H, .05, c); if (k % 2) S(2, F + .015, s, y0, s, H, .05, c) } });
      for (const m of [-1, 1]) { S(0, F + .03, m * (w / 2 - .07), y0, m * (w / 2 - .07), H, .14, lite); S(2, F + .03, m * (w / 2 - .07), y0, m * (w / 2 - .07), H, .14, wood) }
      K.roof(g, { y: H, w, d: D, h: rh, style: 'tile', color: i === 1 ? p.tile : o.hi.color, wall: c, over: .13, gable: .16, courses: 3 });
      for (const m of [-1, 1]) K.beam(g, [m * (w / 2 + .1), H - .14, F + .2], [0, H + rh + .1, F + .2], .13, lite); // bargeboards
      // one loading door above another, and small windows beside them
      K.arch(g, 0, 0, y0, F, .92, fh * .84, { color: wood, ring: lite }); S(0, F + .07, 0, y0, 0, y0 + fh * .82, .05, lite);
      for (let k = 1; k <= fl; k++) { const y = y0 + k * fh, top = k === fl, dw = .62, dh = top ? .85 : fh * .7; S(0, F + .035, -w / 2, y, w / 2, y, .12, lite); if (k === 1 && i === 1 || k === fl - 1 && i === 0) { g.win(0, 0, y + .1, F, dw, dh, wood); for (const m of [-1, 1]) S(0, F + .06, m * (dw / 2 + .17), y + .08, m * (dw / 2 + .17), y + .1 + dh, .3, dc) } else { S(0, F + .045, 0, y + .06, 0, y + .1 + dh, dw + .16, lite); S(0, F + .065, 0, y + .1, 0, y + .06 + dh, dw, dc); S(0, F + .08, -dw / 2, y + .14, dw / 2, y + dh, .06, lite) } if (!top && k !== 1) for (const m of [-1, 1]) g.win(0, m * .68, y + .35, F, .2, .42, lite) }
      // hoist under its own little hood
      K.beam(g, [0, H + rh - .42, F], [0, H + rh - .42, F + .72], .13, wood, 1); for (const m of [-1, 1]) K.block(g, [m * .24, H + rh - .02, F + .42], [.27, -m * .24, 0], [m * .03, .035, 0], [0, 0, .36], i === 1 ? p.tile : o.hi.color, 'N');
      g.win(2, 0, H + .2, F + .02, .36, .5, lite); g.win(2, 0, y0 + fh + .3, F, .5, .6, lite); if (i === 1) K.arch(g, 2, 0, y0, F, .9, fh * .85, { color: dc, ring: lite });
      const f = x > 0 ? 1 : 3; if (i !== 1) { for (const s of [-D * .3, 0, D * .3]) { S(f, w / 2 + .03, s, y0 + fh + .3, s, y0 + fh + .85, .5, lite); S(f, w / 2 + .05, s, y0 + fh + .34, s, y0 + fh + .81, .4, dc) } S(f, w / 2 + .03, -F, y0 + fh, F, y0 + fh, .12, wood) }
    });
    // ropes and what they are lifting
    const hz = z0 + .64, hy = H + rh - .45, ly = [2.6, 3.2, 1.3][i]; if (i < 2) { K.beam(g, [x, hy, hz], [x, ly + .6, hz], .05, ROPE); if (i) { for (const m of [-1, 1]) K.beam(g, [x, ly + .75, hz], [x + m * .27, ly + .42, hz], .04, ROPE); g.box(x, ly, hz, .56, .45, .5, C.plank); g.box(x, ly + .16, hz, .6, .1, .54, C.timber) } else { g.cyl(x, ly, hz, .22, .3, .3, 6, C.sack); g.cyl(x, ly + .3, hz, .3, .06, .34, 6, C.sack) } }
  });
  // the quay in front
  g.box(0, o.base, 2.75, 5.8, .3 - o.base, 1.1, o.stone); g.box(0, .3, 2.77, 5.9, .08, 1.14, C.plank);
  const y = .38; K.crate(g, flip * -2.45, 2.85, .62, y, .1); K.crate(g, flip * -2.4, 2.85, .42, y + .56, .5); K.barrel(g, flip * 2.5, 2.8, .72, y); K.barrel(g, flip * 1.95, 2.95, .62, y); K.sack(g, flip * 1.02, 2.92, y, 1.1); K.sack(g, flip * -1.05, 2.95, y, 1.1, '#c9a77c'); gull(g, flip * -.02, y, 3.02, .9);
} });

ART.add('harbour-crane', { age: 3, w: 4, d: 5, budget: 700, draw(g, o) {
  const p = K.late(o), wood = o.wood, z = -1, w = 2, d = 2.3, y1 = 1.5, y2 = 5, side = o.r() < .5 ? -1 : 1, clad = '#9a6f48';
  g.box(0, o.base, z, w + .5, y1 - o.base, d + .4, o.stone); g.box(0, y1, z, w + .7, .16, d + .6, p.trim); K.at(g, 0, 0, z, 0, () => { K.quoins(g, w + .5, .1, d + .4, y1 - .1, p.trim, [0, 1, 2, 3]); K.arch(g, 0, 0, 0, d / 2 + .2, .8, 1.25, { color: wood, ring: p.trim });
    g.box(0, y1 + .16, 0, w, y2 - y1 - .16, d, clad); for (const f of [0, 1, 2, 3]) { const L = (f % 2 ? d : w) / 2, off = (f % 2 ? w : d) / 2 + .025; for (const s of [-L + .08, L - .08]) K.strip(g, f, off, s, y1 + .16, s, y2, .16, wood); for (const y of [y2 - .1, 3.3]) K.strip(g, f, off, -L, y, L, y, .16, wood); if (!(f % 2)) for (const m of [-1, 1]) K.strip(g, f, off, m * L, 3.3, m * .1, y1 + .2, .13, wood) }
    g.win(2, 0, 3.7, d / 2 + .02, .6, .7, C.pale); g.win(0, 0, 2, d / 2 + .03, .5, .7, C.pale);
    // treadwheels, one each side, with the men who walk them
    for (const m of [-1, 1]) { const n = 12, R = 1.34, y = 3.1, x0 = m * 1.06, x1 = m * 1.72, P = (i, q, x) => { const t = i / n * 2 * PI; return [x, y + sin(t) * q, cos(t) * q] }; for (let i = 0; i < n; i++) { const e = (i + .5) / n * 2 * PI, u = [0, sin(e), cos(e)]; K.shade(g, i % 2 ? .92 : 1.05, () => K.face(g, [P(i, R, x0), P(i + 1, R, x0), P(i + 1, R, x1), P(i, R, x1)], C.plank, u)); K.face(g, [P(i, R * .86, x0), P(i + 1, R * .86, x0), P(i + 1, R * .86, x1), P(i, R * .86, x1)], C.timber, u.map(v => -v)); K.face(g, [P(i, R, x1), P(i + 1, R, x1), P(i + 1, R * .86, x1), P(i, R * .86, x1)], i % 2 ? '#c99a5e' : '#b98a50', [m, 0, 0]) }
      for (let i = 0; i < 2; i++) K.beam(g, P(1.5 + i * 3, R * .88, m * 1.62), P(7.5 + i * 3, R * .88, m * 1.62), .11, wood); K.beam(g, [m, y, 0], [m * 1.85, y, 0], .24, C.iron, 1);
      g.cyl(m * 1.36, 1.98, .28 * m, .17, .12, .52, 5, m > 0 ? RED : NAVY); g.box(m * 1.36, 2.5, .28 * m, .2, .22, .2, '#e8b894') }
  });
  // the hooded jib: a long tapering snout with its own roof
  const ring = (y, zz, a, b) => [[-a, y - b, zz + b * .75], [a, y - b, zz + b * .75], [a, y + b, zz - b * .75], [-a, y + b, zz - b * .75]], R = [ring(4.7, -.7, .62, .62), ring(6.5, .85, .44, .42), ring(8.2, 2.25, .24, .24)];
  for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) { const k = (j + 1) % 4; K.shade(g, i ? 1.06 : 1, () => g.quad(R[i][j], R[i][k], R[i + 1][k], R[i + 1][j], clad)) } g.quad(...R[2], wood);
  for (let i = 0; i < 2; i++) { const a = R[i], b = R[i + 1], up = v => [0, v[1] + .3 - i * .06, v[2] - .24 + i * .05]; for (const m of [-1, 1]) { const q = m > 0 ? 2 : 3, e = v => [v[0] + m * .15, v[1] - .06, v[2] + .06], A = e(a[q]), B = e(b[q]), A2 = up(a[q]), B2 = i ? [0, b[q][1] + .2, b[q][2] - .1] : [0, b[q][1] + .24, b[q][2] - .19]; m > 0 ? g.quad(A, A2, B2, B, o.snow ? SNOW : p.tile) : g.quad(A, B, B2, A2, o.snow ? SNOW : p.tile); K.beam(g, A, B, .1, wood, 1) } }
  for (const m of [-1, 1]) K.beam(g, [m * .5, 3.2, .1], [m * .36, 6.1, .85], .15, wood);
  K.hip(g, { y: y2, z, w, d, h: 1.7, style: 'tile', color: p.tile, over: .3, knob: 0 }); K.beam(g, [0, y2 + 1.6, z], [0, y2 + 2.9, z], .08, C.iron); flag(g, .03, y2 + 2.9, z, .8, .42, o.accent, C.cloth);
  // pulley, rope and a bundle of wine casks on the way up
  K.log(g, 0, 8.2, 2.42, .3, .26, 0, C.iron, C.brass, 8); K.beam(g, [0, 8, 2.6], [0, 4.3, 2.6], .06, ROPE); for (const m of [-1, 1]) K.beam(g, [0, 4.35, 2.6], [m * .5, 3.6, 2.6], .05, ROPE); g.box(0, 3.02, 2.55, 1.2, .1, .75, C.plank); for (const m of [-.29, .29]) K.log(g, m, 3.4, 2.55, .74, .28, 1, C.log, C.logEnd, 7);
  rest(g, o, side * 1.35, 1.5, () => { K.crate(g, 0, 0, .6, -.05, .2) }); rest(g, o, -side * 1.35, 1.35, () => coil(g, 0, 0, -.04, .36, 2));
} });

ART.add('fish-market', { age: 3, w: 7, d: 5, budget: 1200, draw(g, o) {
  const p = K.late(o), { r } = o, side = r() < .5 ? -1 : 1, W = 5.6, D = 3.2, z = -.35, x = -side * .5, H = 2.5, wood = o.wood, y0 = .16, blue = ['#2f6f86', '#2c6a70', NAVY][Math.floor(r() * 3)];
  K.at(g, x, 0, z, 0, () => {
    g.box(0, o.base, 0, W + .2, y0 - o.base, D + .2, p.trim); g.box(0, y0, 0, W - 1.2, .9, .5, p.stucco2);
    for (const e of [-1, 1]) for (let i = 0; i < 4; i++) { const u = -W / 2 + .2 + i * (W - .4) / 3, v = e * (D / 2 - .2); g.box(u, y0, v, .38, .5, .38, p.trim); g.cyl(u, y0 + .5, v, .16, .13, H - .75, 6, p.stucco, 0); g.box(u, H - .22, v, .4, .24, .4, p.trim) }
    for (const f of [0, 2]) for (let i = 0; i < 3; i++) for (const m of [-1, 1]) { const c = (i - 1) * (W - .4) / 3; K.strip(g, f, D / 2 - .12, c + m * .82, H - .5, c + m * .45, H - .02, .12, wood) }
    g.box(0, H, 0, W, .2, D, wood); K.hip(g, { y: H + .2, w: W, d: D, h: 1.1, style: 'tile', color: p.tile, over: .3, courses: 3, knob: 0 });
    // raised lantern to let the smell out
    const L = 2.7, y = H + .85; g.box(0, y, 0, L, .95, 1.15, p.stucco); K.wins(g, 0, .575, y + .38, L, 4, .36, .36, wood); K.wins(g, 2, .575, y + .38, L, 3, .36, .36, wood); K.hip(g, { y: y + .95, w: L, d: 1.15, h: .7, style: 'tile', color: p.tile, over: .24, courses: 2, knob: 0 });
    // the great golden fish that turns with the wind
    const fy = y + 2.65; K.beam(g, [0, y + 1.5, 0], [0, fy, 0], .1, C.iron); K.at(g, 0, fy, 0, -.25 * side, () => { const S = [[-.62, .07, .05], [-.25, .28, .15], [.2, .36, .19], [.62, .24, .14], [.95, .03, .03]], Q = i => { const [u, h, t] = S[i]; return [[u, h, 0], [u, 0, t], [u, -h * .85, 0], [u, 0, -t]] }; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const a = Q(i), b = Q(i + 1), k = (j + 1) % 4; K.face(g, [a[j], a[k], b[k], b[j]], j % 3 ? '#cf8f35' : C.gold, [0, j === 0 || j === 3 ? 1 : -1, j < 2 ? 1 : -1]) } for (const e of [-1, 1]) tri2(g, [-.55, 0, 0], [-1.08, e * .42, 0], [-.88, 0, 0], C.gold); tri2(g, [-.2, .24, 0], [.0, .58, 0], [.45, .3, 0], '#cf8f35'); disc(g, .66, .07, .15, .055, 5, C.ink); disc(g, .66, .07, -.15, .055, 5, C.ink, [0, 0, -1]) });
  });
  // slabs heaped with the catch, front and back, under striped cloths
  for (const [zz, a] of [[z + D / 2 + .2, 0], [z - D / 2 - .1, PI]]) K.at(g, x, 0, zz, a, () => { for (const m of a ? [0] : [-1, 1]) K.at(g, m * 1.35, 0, 0, 0, () => { g.box(0, o.base, 0, 2.1, .74 - o.base, .7, a ? C.plank : blue); g.box(0, .74, .02, 2.26, .1, .86, '#e9f2f2'); for (let i = 0; i < 6; i++) fish(g, -.9 + i * .36, .84, .02 + (i % 2) * .1, .72, FISH[(i + (m > 0 ? 1 : 0)) % 4], .25) }) });
  for (const m of [-1, 1]) cloth(g, x + m * 1.35, 2.42, z + D / 2 + .02, 2.3, 5, m > 0 ? RED : blue, .95, .5);
  // drying rack at the open end
  const rx = side * 2.95; K.at(g, rx, 0, -.4, 0, () => { for (const e of [-1.2, 1.2]) { post(g, o, 0, e, 2.05, .12, wood) } for (const y of [1.95, 1.15]) { K.beam(g, [0, y, -1.3], [0, y, 1.3], .08, C.log, 1); for (let i = 0; i < 6; i++) { const e = -.95 + i * .38, c = FISH[(i + (y > 1.5 ? 0 : 2)) % 4]; tri2(g, [0, y - .02, e - .06], [0, y - .3, e - .15], [0, y - .3, e + .15], c); tri2(g, [0, y - .62, e], [0, y - .3, e + .15], [0, y - .3, e - .15], c) } } });
  rest(g, o, side * 2.6, 1.75, () => { g.cyl(0, -.1, 0, .3, .38, .48, 7, ROPE); for (const [u, v] of [[-.13, .1], [.14, .02], [-.02, -.16]]) g.box(u, .36, v, .2, .12, .16, '#d9512f', u * 7) });
  rest(g, o, -side * 3.05, 2.05, () => K.barrel(g, 0, 0, .62)); gull(g, x + side * 1.9, H + .78, z + .55, -side * 1.2); gull(g, side * 2.95, 2, .5, .6);
} });

ART.add('sailors-inn', { age: 3, w: 5, d: 5, budget: 1200, draw(g, o) {
  const p = K.late(o), { r } = o, side = r() < .5 ? -1 : 1, W = 3.7, D = 3, z = -.65, y0 = .22, y1 = 2.1, y2 = 3.95, wood = o.wood, paint = [NAVY, '#2c6a70', '#8c3a2e'][Math.floor(r() * 3)], jut = .24, D2 = D + jut;
  // mirrored so the bow can point either way: turning the hull half round swaps bow and stern
  K.at(g, 0, 0, z, 0, () => {
    g.box(0, o.base, 0, W + .16, y0 - o.base, D + .16, C.stoneDark); g.box(0, y0, 0, W, y1 - y0, D, o.stone); K.quoins(g, W, y0, D, y1 - y0, C.pale, [0, 1, 2, 3]);
    const dx = side * 1.1; K.arch(g, 0, dx, y0, D / 2, .72, 1.4, { color: paint, ring: C.pale }); g.box(dx, o.base, D / 2 + .22, 1.1, .16 - o.base, .4, C.stoneDark);
    for (const s of [-side * .1, -side * 1.15]) { g.win(0, s, .95, D / 2 + .02, .66, .66, C.pale); K.strip(g, 0, D / 2 + .08, s, .95, s, 1.61, .06, C.pale); K.strip(g, 0, D / 2 + .08, s - .33, 1.28, s + .33, 1.28, .06, C.pale) }
    g.win(2, .6, .95, D / 2 + .02, .5, .6, C.pale); g.win(side > 0 ? 3 : 1, 0, .95, W / 2 + .02, .5, .6, C.pale); K.arch(g, 2, -.8, y0, D / 2, .6, 1.3, { color: wood, ring: C.pale });
  });
  K.at(g, 0, 0, z + jut / 2, 0, () => {
    g.box(0, y1, 0, W + .06, .14, D2 + .06, wood); K.framed(g, W, y1 + .1, D2, y2 - y1 - .1, o.wall, wood, { studs: 1.2, mid: 0 });
    // a gallery like the one across a ship's stern
    const F = D2 / 2, n = 4; for (let i = 0; i < n; i++) { const s = (i + .5 - n / 2) * .8; K.arch(g, 0, s, 2.62, F + .02, .5, .95, { ring: paint, bar: C.gold }) } K.strip(g, 0, F + .06, -1.72, 2.42, 1.72, 2.42, .2, paint); K.strip(g, 0, F + .08, -1.72, 2.42, 1.72, 2.42, .05, C.gold);
    for (const f of [1, 3]) g.win(f, .3, 2.7, W / 2 + .02, .5, .7, paint); g.win(2, -.8, 2.7, F + .02, .5, .7, paint); g.win(2, .8, 2.7, F + .02, .5, .7, paint);
    // upturned ship for a roof
    K.at(g, 0, y2 - .1, 0, side > 0 ? 0 : PI, () => { const Hh = 2.15, Q = hull(g, 5.5, 4.1, Hh, [paint, C.gold, C.log, '#7d5a3c', C.log], { seg: 8, rows: 5, sheer: .2, stern: C.log, keel: o.snow ? SNOW : TAR });
      for (const m of [-1, 1]) { for (let i = 0; i < 8; i++) K.beam(g, Q(i / 8, 0, m), Q((i + 1) / 8, 0, m), .13, C.pale); for (const u of [.25, .5, .72]) { const a = Q(u, .42, m); K.at(g, a[0], a[1] + .02, a[2] - m * .12, 0, () => { K.log(g, 0, 0, 0, .5, .3, 1, C.pale, C.pale, 8); disc(g, 0, 0, m * .27, .21, 8, null, [0, 0, m]) }) } }
      K.arch(g, 3, 0, .3, 2.75, .6, .95, { ring: paint, bar: C.pale }); // attic window in the transom
      K.beam(g, Q(1, 0, 0), [2.15, -.95, 0], .13, wood); // brace under the bow
      const b = Q(1, 0, 0); K.beam(g, [b[0] - .1, b[1] + .1, 0], [b[0] + .16, b[1] + .42, 0], .2, C.gold, 1); g.box(b[0] + .16, b[1] + .4, 0, .24, .26, .24, C.gold);
      // chimney, and a mast with a crow's nest
      K.chimney(g, -1.5, -.75, Hh * .55, Hh + 1, o.stone, .5); const mx = .35; K.beam(g, [mx, Hh - .1, 0], [mx + .12, Hh + 2.6, 0], .13, C.timber, 1); g.cyl(mx + .07, Hh + 1.35, 0, .24, .36, .36, 8, C.plank); K.beam(g, [mx + .06, Hh + 2, -.75], [mx + .06, Hh + 2, .75], .07, C.timber, 1) });
    const mx = side * .47; flag(g, mx, y2 + 4.6, 0, .95, .42, o.accent, 0, 1);
  });
  // hanging sign: a gold anchor
  const F = z + D / 2 + jut, sx = -side * 1.72; K.beam(g, [sx, 2.32, F], [sx, 2.32, F + .85], .09, C.iron, 1); K.log(g, sx, 1.86, F + .5, .09, .36, 0, C.gold, paint, 10); for (const f of [1, 3]) K.at(g, sx, 0, F + .5, 0, () => { const e = (...q) => K.strip(g, f, .065, ...q, .06, C.gold); e(0, 1.64, 0, 2.1); e(-.12, 2, .12, 2); e(0, 1.64, -.18, 1.78); e(0, 1.64, .18, 1.78) });
  // barrel tables, a bench, and a gull after the crumbs
  rest(g, o, -side * .55, 1.95, () => { K.barrel(g, 0, 0, .7); for (const [u, v] of [[-.1, .05], [.12, -.06]]) g.box(u, .7, v, .12, .15, .12, C.brass); for (const m of [-1, 1]) g.box(m * .6, -.2, 0, .3, .56, .3, C.log) }); rest(g, o, side * 2.05, 2, () => { K.log(g, 0, .3, 0, .7, .32, 1, C.log, C.logEnd, 7); gull(g, 0, .56, 0, .5) });
} });

ART.add('quay-stack', { age: 3, w: 2.4, d: 2, budget: 220, draw(g, o) {
  const k = Math.floor(o.r() * 3), s = o.r() < .5 ? -1 : 1, Y = (x, z) => o.H(x, z) - .05;
  K.crate(g, -s * .65, -.4, .72, Y(-s * .65, -.4), .12); K.barrel(g, s * .7, -.5, .78, Y(s * .7, -.5));
  if (k === 0) { K.sack(g, -s * .65, -.4, Y(-s * .65, -.4) + .63, 1.1); fish(g, s * .7, Y(s * .7, -.5) + .8, -.5, .6, FISH[0], .8) } else if (k === 1) gull(g, -s * .65, Y(-s * .65, -.4) + .62, -.4, s * .5); else gull(g, s * .7, Y(s * .7, -.5) + .77, -.5, -s * .6);
  K.at(g, s * .02, Y(0, .12), .12, s * .25, () => anchor(g, 0, 0, 0, 1.55)); coil(g, -s * .62, .5, Y(-s * .62, .5), .32, 2);
  rest(g, o, s * .75, .45, () => { g.cyl(0, -.2, 0, .17, .14, .55, 6, C.iron, 0); g.cyl(0, .35, 0, .23, .19, .14, 6, C.iron) });
} });
}
