// Age 1 homes. Lots vary: about 2.4 to 3.6 wide and 2.8 to 4.1 deep. No two in a street should match, so each home
// rolls its own ridge direction, pitch, height, chimney, paint and clutter. The site sets the rest (S.pitch, colours).
{
const K = ART.K, C = K.C, lot = r => [2.4 + r() * 1.2, 2.8 + r() * 1.3];
const blend = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), t)).toString(16).padStart(2, '0')).join('');
const PAINT = ['#3f7186', '#8f3f30', '#66803c', '#c48b35', '#7a4a66'], WATTLE = ['#a98a62', '#b8986c', '#9a7d5a'];
const paint = (o, k) => k < .3 ? o.accent : k < .5 ? o.tint : PAINT[Math.floor((k - .5) * 9.99)];
// Every home is a touch lighter or darker than its neighbour
const add = (name, p) => ART.add(name, { ...p, draw: (g, o) => K.shade(g, .94 + o.r() * .12, () => p.draw(g, o)) });
// Stand something on the ground at (x, z), turned by a
const put = (g, o, x, z, a, f) => K.at(g, x, o.H(x, z), z, a, f);
// Closes the underside of a cone, so it casts a full shadow
const under = (g, x, y, z, r, n, h) => { const p = g.ring(x, z, r, n).map(q => [q[0], y, q[1]]); for (let i = 1; i < n - 1; i++) g.tri(p[0], p[i + 1], p[i], h) };
// A fence line of woven wattle that follows the ground
const wattle = (g, o, pts, h = .42) => pts.forEach((p, i) => {
  g.cyl(p[0], o.H(...p) - .15, p[1], .06, .05, h + .3, 4, C.timber, 0); const q = pts[i + 1]; if (!q) return;
  const a = o.H(...p), b = o.H(...q), D = [(q[0] - p[0]) / 2, (b - a) / 2, (q[1] - p[1]) / 2], l = Math.hypot(D[0], D[2]);
  K.block(g, [(p[0] + q[0]) / 2, (a + b) / 2 + h / 2 - .06, (p[1] + q[1]) / 2], D, [0, h / 2 + .06, 0], [-D[2] / l * .035, 0, D[0] / l * .035], '#a3845a', 'uUV');
});
const blob = (g, x, y, z, s, h) => g.cyl(x, y, z, s, s * .3, s * 1.5, 5, h);
// Shuttered window. open: shutters folded back; closed ones still show a slit of light
const win = (g, f, s, y, off, w, h, o, c, open = 1, only = 0) => { g.win(f, s, y, off + .02, open ? w : w * .3, h, o.wood); for (const m of only && open ? [only] : [-1, 1]) { const u = s + m * (open ? w / 2 + .17 : w * .4 + .02); K.strip(g, f, off + .07, u, y - .06, u, y + h + .06, open ? .19 : w * .5, c) } };
const door = (g, o, s, z, c, step = 1) => { K.strip(g, 0, z + .045, s, .0, s, 1.12, .72, o.wood); K.strip(g, 0, z + .07, s, .02, s, 1.03, .54, c); K.strip(g, 0, z + .09, s - .27, .74, s + .16, .74, .07, C.iron); if (step) g.box(s, o.base - .2, z + .2, .8, .06 - o.base + .2, .3, C.stoneDark) };
const flowers = (g, s, y, z, w, c) => { g.box(s, y - .2, z + .1, w + .1, .14, .16, C.log); g.box(s, y - .06, z + .1, w, .09, .12, c) };
const bench = g => { g.box(0, .3, 0, .95, .07, .28, C.plank); for (const m of [-.36, .36]) g.box(m, -.1, 0, .08, .4, .22, C.timber) };
const bound = (o, c) => blend(C.thatchDark, c, .5); // ridge binding in the family's colour, as in the civ house

// The cottage body around (0, 0), floor at .2. Returns the ridge height. c: paint; ch: chimney end; ds: door side
const house = (g, o, { w, d, H, ridge, pitch, c, ch, ds, open, roof = o.lo, side = 1, loft = 0, brace = 1, over = .26, chim = 1 }) => {
  const X = ridge === 'x', h = (X ? d : w) / 2 * pitch, y = .2 + H, top = y + h, thatch = roof.style === 'thatch';
  K.footing(g, o, w, d, .2); K.framed(g, w, .2, d, H, o.wall, o.wood, { studs: 1.05, brace });
  K.roof(g, { y, w, d, h, ridge, ...roof, cap: thatch ? bound(o, c) : undefined, wall: o.wall, wood: o.wood, over, gable: .2 });
  K.at(g, 0, .2, 0, 0, () => {
    const s = ds * (w < 1.65 ? w / 2 - .56 : w * .22); door(g, o, s, d / 2, c); if (w >= 1.65) win(g, 0, -ds * w * (w < 2.35 ? .27 : .23), .62, d / 2, w < 2 ? .32 : .36, .46, o, c, open, w < 2.35 ? -ds : 0); // a narrow front has room for one shutter
    
    if (side) win(g, ch > 0 ? 3 : 1, 0, .62, w / 2, .36, .46, o, c, open);
    if (loft && !X) win(g, 0, 0, H + h * .2, d / 2, .3, .36, o, c, 1);
  });
  if (!chim) return top;
  if (X) { // a stone breast against the gable end, as on the civ house
    const x = ch * (w / 2 + .06); g.box(x, o.base, -.05, .42, 1.25 - o.base, .86, o.stone); K.chimney(g, x, -.05, 1.25, top + .42, o.stone, .4);
  } else K.chimney(g, ch * w * .24, -d * .22, y, top + .4, o.stone, .42);
  return top;
};
// Window dormer in a front slope: strong outline for the bigger cottages
const dormer = (g, o, x, y, z, c) => K.at(g, x, y, z, 0, () => { g.box(0, -.3, -.45, .74, .82, .9, o.wall); K.roof(g, { z: -.45, y: .5, w: .74, d: .9, h: .42, ...o.lo, cap: o.lo.style === 'thatch' ? bound(o, c) : undefined, wall: o.wall, over: .16, gable: .12, courses: 1 }); g.win(0, 0, .02, .02, .36, .36, o.wood) });

add('tent', { age: 1, level: 0, size: lot, budget: 120, draw(g, o) {
  const { r } = o, bell = r() < .3, w = Math.min(o.w - .5, 1.9 + r() * .4), d = Math.min(o.d - 1.1, 2 + r() * .5), h = 1.55 + r() * .35, m = r() < .5 ? -1 : 1, z0 = -.35, c = blend(paint(o, r()), C.cloth, .25), cl = blend(C.cloth, C.sack, r() * .8), n = r() < .5 ? 3 : 5, dark = blend(cl, C.mud, .55);
  if (bell) { // round tent: striped cone over a short skirt
    const R = Math.min(o.w / 2 - .15, 1.2), S = (a, q, y) => [Math.cos(a) * q, y, z0 + Math.sin(a) * q];
    for (let i = 0; i < 10; i++) { const a = (i - .5) * -.62832 + 1.5708, b = a - .62832, k = i % 2 ? c : cl, A = S(a, R, 0), B = S(b, R, 0); A[1] = o.H(A[0], A[2]) - .06; B[1] = o.H(B[0], B[2]) - .06; g.quad(A, B, S(b, R * .93, .62), S(a, R * .93, .62), i ? cl : dark); g.tri(S(a, R * 1.03, .6), S(b, R * 1.03, .6), [0, h + .55, z0], k) }
    under(g, 0, .6, z0, R * 1.03, 10, cl); K.beam(g, [0, h + .4, z0], [0, h + 1.05, z0], .07, C.timber); g.tri([0, h + 1.02, z0], [0, h + .7, z0], [m * .5, h + .86, z0], c); g.tri([0, h + .7, z0], [0, h + 1.02, z0], [m * .5, h + .86, z0], c);
    put(g, o, m * .1, o.d / 2 - .3, 0, () => { for (const s of [-1, 1]) K.beam(g, [-.22, .05, s * .13], [.22, .05, -s * .13], .1, C.log); g.cyl(0, .04, 0, .15, 0, .42, 5, C.ember); K.smoke(g, 0, .7, 0) });
  } else { // ridge tent, cloth sagging between ridge and pegs, one flap thrown back
    const a = w / 2, z1 = z0 + d / 2, y = (x, z) => o.H(x, z) - .04;
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const za = z1 - d * i / n, zb = z1 - d * (i + 1) / n, k = i % 2 ? c : cl, T1 = [0, h, za], T2 = [0, h, zb], M1 = [s * a * .42, h * .47, za], M2 = [s * a * .42, h * .47, zb], B1 = [s * a, y(s * a, za), za], B2 = [s * a, y(s * a, zb), zb];
      if (s > 0) { g.quad(B1, B2, M2, M1, k); g.quad(M1, M2, T2, T1, k) } else { g.quad(B2, B1, M1, M2, k); g.quad(M2, M1, T1, T2, k) } }
    const zf = z1 - .1, e = .96, tri = (z, k, s) => { const L = [-a * e, y(-a, z), z], R = [a * e, y(a, z), z], ML = [-a * .42 * e, h * .46, z], MR = [a * .42 * e, h * .46, z], T = [0, h * .98, z]; if (s) { g.quad(L, R, MR, ML, k); g.tri(ML, MR, T, k) } else { g.quad(R, L, ML, MR, k); g.tri(MR, ML, T, k) } };
    tri(zf, dark, 1); tri(z0 - d / 2 + .02, cl, 0);
    for (const [q, inn] of [[-1, m > 0 ? .3 : .55], [1, m < 0 ? .3 : .55]]) { const p = [[q * a * inn, 0, zf + .04], [q * a * .94, y(q * a, zf), zf + .04], [q * a * .39, h * .45, zf + .04], [0, h * .95, zf + .04]]; if (q > 0) g.quad(...p, cl); else { g.tri(p[0], p[2], p[1], cl); g.tri(p[0], p[3], p[2], cl) } } // flaps
    for (const s of [-1, 1]) K.beam(g, [s * a * .55, y(s * a * .55, z1) - .1, z1 + .06], [-s * .16, h + .28, z1 + .02], .08, C.timber);
  }
  const fz = o.d / 2 - .32; put(g, o, m * (o.w / 2 - .4), fz - .1, .3, () => K.crate(g, 0, 0, .42)); put(g, o, -m * (bell ? .72 : .35), fz, .25 * m, () => { K.log(g, 0, .15, 0, .75, .15, 0, c, C.cloth) });
} });

add('hut-round', { age: 1, level: 0, size: lot, budget: 200, draw(g, o) {
  const { r } = o, R = Math.min(o.w, o.d) / 2 - .12 - r() * .12, H = .85 + r() * .35, h = R * (1.25 + o.S.pitch * .3 + r() * .35), z0 = o.d / 2 - R - .2, m = r() < .5 ? -1 : 1, wc = blend(pick(r, WATTLE), o.wall, r() * .7), k = r(), c = paint(o, r()), ex = r();
  K.at(g, 0, 0, z0, 0, () => {
    g.cyl(0, o.base, 0, R * .84, R * .84, H + .3 - o.base, 8, wc, 0);
    for (let i = 0; i < 4; i++) { const a = i * 1.0472 + 3.1416, q = R * .85; g.cyl(Math.cos(a) * q, .02, Math.sin(a) * q, .065, .065, H + .1, 3, o.wood, 0) }
    K.cone(g, { y: H, r: R * 1.1, h, n: 8, color: o.thatch, courses: 3 }); under(g, 0, H, 0, R * 1.1 + .05, 8, C.thatchDark);
    g.cyl(0, H + h * .82, 0, R * .25, R * .1, h * .26, 8, bound(o, c)); K.smoke(g, 0, H + h * 1.1, 0);
    for (const s of [-1, 1]) K.beam(g, [s * .36, -.2, R * .93], [s * .36, H + .03, R * .93], .11, o.wood); K.strip(g, 0, R * .87, 0, 0, 0, H + .05, .64, k < .5 ? c : C.soot);
  });
  const bx = m * (o.w / 2 - .32); put(g, o, bx, o.d / 2 - .3, 0, () => g.cyl(0, 0, 0, .17, ex < .5 ? .1 : .24, .36, 6, ex < .5 ? C.sack : C.clay));
} });

add('hut-long', { age: 1, level: 0, size: lot, budget: 200, draw(g, o) {
  const { r } = o, w = o.w - .45 - r() * .35, d = Math.min(o.d - .6, w * (1.1 + r() * .4)), z0 = o.d / 2 - d / 2 - .45, y = .3 + r() * .25, h = w * .5 * (1.15 + o.S.pitch * .25 + r() * .3), m = r() < .5 ? -1 : 1, wc = blend(pick(r, WATTLE), o.wall, r() * .6), c = paint(o, r()), turf = r() < (o.clime === 'heath' || o.snow || o.clime === 'fen' ? .4 : .15), k = r(), twin = r() < .4, top = y + h, cap = bound(o, c);
  K.at(g, 0, 0, z0, 0, () => {
    g.box(0, o.base, 0, w, y - o.base, d, o.stone);
    K.roof(g, { y, w, d, h, color: turf ? blend('#7d8f4a', o.thatch, .25) : o.thatch, cap, wall: wc, over: .22, gable: .24 });
    const z = d / 2; K.strip(g, 0, z + .03, -w * .34, y + h * .3, w * .34, y + h * .3, .1, o.wood);
    const H = Math.min(1.15, y + h * .55); for (const s of [-1, 1]) K.beam(g, [s * .33, o.base + .5, z + .06], [s * .33, H, z + .06], .12, o.wood); K.beam(g, [-.46, H, z + .06], [.46, H, z + .06], .13, o.wood, 1);
    K.strip(g, 0, z + .05, 0, .0, 0, H, .56, k < .6 ? c : C.soot);
    K.strip(g, 2, z + .03, 0, y, 0, top - .1, .1, o.wood); K.strip(g, 2, z + .03, -w * .28, y + h * .42, w * .28, y + h * .42, .1, o.wood);
    for (const e of twin ? [1, -1] : [1]) for (const s of [-1, 1]) K.beam(g, [s * .3, top - .3 * h / w * 2 + .3, e * (z + .29)], [-s * .22, top + .62, e * (z + .29)], .09, o.wood, +!twin); // crossed horns
    K.smoke(g, 0, top + .4, -d * .2);
  });
  put(g, o, m * .72, o.d / 2 - .14, 0, () => k < .5 ? g.cyl(0, 0, 0, .17, .24, .34, 6, C.clay) : K.sack(g, 0, 0, 0, .9));
} });

// What a cottage rolls for itself
const roll = o => { const { r } = o, f = r() < .72, X = o.S.front ? !f : f; return { ridge: X ? 'x' : 'z', H: (r() < .3 ? 1.95 : 1.5 + r() * .2) + (X ? .14 : 0), pitch: .95 + o.S.pitch * .3 + r() * .42, c: paint(o, r()), ch: r() < .5 ? -1 : 1, ds: r() < .5 ? -1 : 1, open: r() < .7, brace: r() < .6 } };

add('cottage', { age: 1, level: 1, size: lot, budget: 420, draw(g, o) {
  const { r } = o, q = roll(o), X = q.ridge === 'x', gap = o.w > 2.75 ? .5 : .1, w = o.w - .3 - gap, d = Math.min(o.d - .55, X ? 2.05 + r() * .45 : 2.5 + r() * .7), k = r(), k2 = r(), k3 = r(), x0 = q.ch * gap / 2, z0 = o.d / 2 - d / 2 - .35; if (X) q.ds = -q.ch;
  K.at(g, x0, 0, z0, 0, () => {
    house(g, o, { ...q, w, d, loft: 1 }); if (X && k3 < .45) dormer(g, o, q.ch * w * .2, .2 + q.H + .5, d / 2 - .14, q.c);
    if (k2 < .5 && q.open) K.at(g, 0, .2, 0, 0, () => flowers(g, -q.ds * w * .23, .55, d / 2, .4, pick(r, ['#d8524e', '#e9b93c', '#c77fb0', '#f0e6d8'])));
  });
  const back = z0 - d / 2 + o.d / 2; if (back > .75 && !(X && k3 < .45)) put(g, o, 0, z0 - d / 2 - back / 2, 0, () => K.plants(g, 0, 0, w, .5, [C.leaf, C.leafDark, '#8ea84a'], 1));
  const sx = -q.ch * (o.w / 2 - .22); // the free side: wood stacked under the eaves, or a butt and crate
  if (gap > .2) { if (k < .55) put(g, o, sx, z0 - .15, 0, () => K.woodpile(g, 0, 0, 1.2, 2, 1, .125)); else if (k < .8) put(g, o, sx, z0 + d * .3, 0, () => { K.barrel(g, 0, 0, .62); K.crate(g, 0, -.6, .38, 0, .2) }); else put(g, o, sx, z0, Math.PI / 2, () => bench(g)) }
  else if (k < .6 && back > .5 && back <= .75) put(g, o, q.ds * w * .1, z0 - d / 2 - .3, 0, () => K.woodpile(g, 0, 0, 1, 2, 0, .12));
} });

// Cottage with something built on: a wood store down one side, a long catslide, or a gabled porch
add('cottage-lean', { age: 1, level: 1, size: lot, budget: 450, draw(g, o) {
  const { r } = o, q = roll(o), kind = Math.floor(r() * 3), k = r(), m = -q.ch; q.ds = m;
  const slab = (x0, y0, x1, y1, z, L, rf, n = 2) => { const t = rf.style === 'thatch' ? .17 : .09; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n + .03, dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), N = [-dy / l * Math.sign(dx), Math.abs(dx) / l], e = t / 2 + .04 * i; K.shade(g, i % 2 ? .93 : 1.03, () => K.block(g, [x0 + dx * (a + b) / 2 + N[0] * e, y0 + dy * (a + b) / 2 + N[1] * e, z], [dx * (b - a) / 2, dy * (b - a) / 2, 0], [N[0] * t / 2, N[1] * t / 2, 0], [0, 0, L / 2], rf.color)) } };
  if (kind === 2) { // porch: a little gable on posts over the door, with a bench inside
    const w = o.w - .35, d = Math.min(o.d - 1.35, 2.5), z0 = o.d / 2 - d / 2 - .95, X = 1; q.ridge = 'x'; q.H = Math.max(1.75, q.H);
    K.at(g, 0, 0, z0, 0, () => { house(g, o, { ...q, w, d });
      const px = q.ds * w * .22, pz = d / 2 + .42, y = 1.5; g.box(px, o.base, pz, 1.2, .14 - o.base, .84, o.stone); for (const s of [-1, 1]) { g.box(px + s * .5, .1, pz + .3, .12, y - .1, .12, o.wood); K.beam(g, [px + s * .5, .62, pz + .3], [px + s * .5, .62, d / 2], .07, o.wood) }
      K.roof(g, { x: px, z: pz - .25, y, w: 1.12, d: 1.3, h: .72, ...o.lo, cap: o.lo.style === 'thatch' ? bound(o, q.c) : undefined, over: .16, gable: .1, courses: 2 }); g.tri([px - .56, y, pz + .38], [px + .56, y, pz + .38], [px, y + .7, pz + .38], o.wall); K.beam(g, [px - .6, y, pz + .36], [px + .6, y, pz + .36], .12, o.wood) });
    put(g, o, -q.ds * (o.w / 2 - .5), o.d / 2 - .6, 0, () => k < .5 ? K.barrel(g, 0, 0, .62) : bench(g)); return;
  }
  const L = .66 + (o.w - 2.4) * .34, w = o.w - .35 - L, d = Math.min(o.d - .5, 2.4 + r() * .6), z0 = o.d / 2 - d / 2 - .3, x0 = q.ch * (L / 2 - .02); q.ridge = 'z'; q.ch = -m; q.pitch += .3;
  K.at(g, x0, 0, z0, 0, () => {
    house(g, o, { ...q, w, d, loft: 1, side: 0, over: .2 });
    const a = m * w / 2, b = m * (w / 2 + L), y = .2 + q.H;
    if (kind) { // catslide: the main roof sweeps on down over a closed outshot
      const H = .95; g.box((a + b) / 2, o.base, -.12, L, H - o.base, d - .3, o.wall); g.box((a + b) / 2, o.base, -.12, L + .1, .16 - o.base, d - .2, o.stone);
      for (const z of [d / 2 - .27, -d / 2 + .03]) { const A = [a, H, z], B = [b, H, z], T = [a, y - .02, z]; (z > 0) === (m > 0) ? g.tri(A, B, T, o.wall) : g.tri(B, A, T, o.wall) }
      const f = d / 2 - .27 + .025; K.strip(g, 0, f, Math.min(a, b), H, Math.max(a, b), H, .12, o.wood); K.strip(g, 0, f, b - m * .06, .16, b - m * .06, H, .12, o.wood); K.strip(g, 2, d / 2, -a, H, -b, H, .12, o.wood); K.strip(g, 2, d / 2, -b + m * .06, .16, -b + m * .06, H, .12, o.wood); K.strip(g, 0, f, a + m * .5 * L, .2, a + m * .5 * L, H, .46, blend(C.plank, q.c, .3)); K.at(g, 0, 0, -.12, 0, () => win(g, m > 0 ? 1 : 3, 0, .4, Math.abs(b), .3, .3, o, q.c, q.open));
      slab(a - m * .02, y + .02, b + m * .24, H - .24 * (y - H) / L, -.12, d + .05, o.lo);
    } else { // open wood store on posts
      const H = 1.12, rf = { style: 'shingle', color: o.lo.style === 'thatch' ? '#8b6b4c' : o.thatch }; for (const z of [d / 2 - .25, -d / 2 + .25]) { g.box(b - m * .08, o.base, z, .11, H - o.base, .11, o.wood); K.beam(g, [a, H + .32, z], [b, H - .02, z], .09, o.wood) }
      slab(a, y - .22, b + m * .14, H - .02, 0, d + .05, rf); K.at(g, a + m * L * .46, o.H(x0 + a + m * L * .5, z0), -.1, 0, () => K.woodpile(g, 0, 0, d - .75, 2, 1, .14));
    }
  });
} });

// Small cottage on the street with a working yard behind it
const YARD = {
  pen(g, o, w, m, r) { g.box(0, -.12, 0, w, .15, 1.1, C.straw); K.at(g, m * w * .28, 0, -.2, 0, () => { g.box(0, 0, 0, .62, .42, .5, C.plank); g.gable(0, .42, 0, .62, .3, .5, o.thatch, C.plank, 1, .1) }); K.at(g, -m * w * .2, 0, .1, .4, () => { g.box(0, .12, 0, .52, .28, .3, '#dba08c'); g.box(.32, .16, 0, .16, .18, .2, '#c98672') }); for (let i = 0; i < 2; i++) { const x = (r() - .3) * m * w * .3, z = .3 + i * .15; g.cyl(x, .05, z, .09, .04, .16, 5, i ? '#f1eadb' : '#a4582e') } },
  oven(g, o) { g.box(0, -.4, 0, 1.05, .7, .9, o.stone); g.dome(0, .3, 0, .46, .46, 8, C.clay); K.strip(g, 1, .47, 0, .3, 0, .56, .28, C.soot); K.strip(g, 1, .49, 0, .32, 0, .42, .18, C.ember); g.cyl(-.15, .62, 0, .1, .08, .42, 6, C.clay); K.smoke(g, -.15, 1.3, 0); K.beam(g, [.75, 0, .35], [.5, 1.05, .3], .05, C.plank); },
  herbs(g, o, w, m) { g.box(0, -.12, 0, w, .2, .95, C.mud); for (let i = 0; i < 6; i++) blob(g, -w / 2 + .24 + (i >> 1) * (w - .85) / 2, .06, i % 2 ? .22 : -.22, .2, ['#8d6cb8', '#7f9c62', '#8d6cb8', '#c9d16a'][(i >> 1) + i & 3]); g.box(w / 2 - .22, 0, 0, .34, .36, .34, C.timber); g.dome(w / 2 - .22, .36, 0, .21, .36, 6, C.straw) },
  wood(g, o, w, m) { K.woodpile(g, -m * w * .16, -.22, Math.min(1.3, w * .6), 2, 0, .14); K.at(g, m * w * .3, 0, .15, 0, () => { g.cyl(0, -.1, 0, .22, .2, .45, 7, C.log); K.beam(g, [0, .36, 0], [m * -.3, .78, .1], .06, C.plank); g.box(0, .34, 0, .07, .16, .24, C.iron) }) },
  brew(g, o, w, m) { K.barrel(g, -m * w * .3, -.2, .75); K.barrel(g, -m * w * .02, -.25, .62); K.at(g, m * w * .28, 0, 0, 0, () => { g.cyl(0, -.1, 0, .36, .4, .56, 9, C.plank, 0); g.cyl(0, .4, 0, .36, .36, .01, 9, '#c98f3a') }); K.sack(g, -m * w * .15, .3) },
  joiner(g, o, w, m) { for (const s of [-.4, .4]) for (const z of [-.22, .22]) K.beam(g, [s, -.1, z], [s, .52, 0], .07, C.timber); K.at(g, 0, .5, 0, .12, () => { g.box(0, 0, 0, Math.min(1.7, w), .07, .32, C.straw); g.box(-.2, .07, 0, .3, .1, .1, C.iron) }); for (let i = 0; i < 3; i++) g.box(m * .1, -.04 + i * .09, -.42, 1.3 - i * .15, .07, .26, i % 2 ? C.plank : C.logEnd, i * .05); },
  garden(g, o, w) { g.box(0, -.12, 0, w, .2, 1, C.mud); const l = [C.leaf, C.leafDark, '#8ea84a']; for (let i = 0; i < 8; i++) blob(g, -w / 2 + .26 + (i % 4) * (w - .52) / 3, .05, i < 4 ? -.24 : .24, .19, l[i < 4 ? 0 : i % 4 === 2 ? 2 : 1]) },
};
add('cottage-yard', { age: 1, level: 1, size: lot, budget: 450, draw(g, o) {
  const { r } = o, q = roll(o), m = -q.ch, kind = pick(r, Object.keys(YARD)), yd = Math.min(1.45, o.d - 1.85), d = Math.min(o.d - yd - .3, 2.3), w = Math.min(o.w - .45, 2.75), z0 = o.d / 2 - d / 2 - .28, X = q.ridge === 'x'; if (X) q.ds = m; q.H = Math.min(q.H, 1.65);
  K.at(g, 0, 0, z0, 0, () => house(g, o, { ...q, w, d, loft: 1, side: kind === 'joiner' || kind === 'herbs', brace: 0 }));
  const zb = -o.d / 2 + .08, zf = z0 - d / 2 - .05, X1 = o.w / 2 - .08, zc = (zb + zf) / 2 - .05;
  put(g, o, 0, zc, 0, () => YARD[kind](g, o, o.w - .5, m, r));
  wattle(g, o, [[-X1, zf + .1], [-X1, zb], [0, zb], [X1, zb], ...(kind === 'pen' || kind === 'garden' ? [[X1, zf + .1]] : [])]);
} });
}
