// Steel town: blast furnace, steelworks, rolling mill, ore gantry, slag heap and the works' gate. Molten metal and fire are the only ember and flame.
{
const K = ART.K, C = K.C, PI = Math.PI, SNOW = '#eef3f6', EM = C.ember, FL = C.flame, CINDER = '#6f6563', SAND = '#b58f63', LINING = '#3a302d', OXIDE = '#a5492f', ORE = ['#a4552c', '#8c4524', '#bb6a36'], LIME = '#d9cfb8';
const V = { sub: (a, b) => a.map((v, i) => v - b[i]), add: (a, b, k = 1) => a.map((v, i) => v + b[i] * k), x: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], n: a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l) } };
// Turned shape round any axis. prof: [distance along, radius, colour of the band that ends here]. Ends are closed: cap0 and cap1 colours, or none
const lathe = (g, c, dir, prof, n = 9, cap1, cap0) => { const N = V.n(dir), u = Math.abs(N[1]) > .99 ? [1, 0, 0] : V.n(V.x([0, 1, 0], N)), v = V.x(N, u), P = ([t, r], i) => { const a = i / n * 2 * PI, p = V.add(c, N, t), q = V.add(p, u, Math.cos(a) * r); return V.add(q, v, Math.sin(a) * r) };
  for (let k = 1; k < prof.length; k++) for (let i = 0; i < n; i++) { const A = prof[k - 1], B = prof[k], h = B[2]; if (B[1] < .02) g.tri(P(A, i), P(A, i + 1), P(B, i), h); else if (A[1] < .02) g.tri(P(A, i), P(B, i + 1), P(B, i), h); else g.quad(P(A, i), P(A, i + 1), P(B, i + 1), P(B, i), h) }
  const L = prof[prof.length - 1], F = prof[0]; for (let i = 1; i < n - 1; i++) { if (cap1) g.tri(P(L, 0), P(L, i), P(L, i + 1), cap1); if (cap0) g.tri(P(F, 0), P(F, i + 1), P(F, i), cap0) } };
// Fat round pipe through points, overlapping a little at the bends
const tube = (g, pts, r, h, n = 7) => { for (let i = 0; i < pts.length - 1; i++) { const d = V.sub(pts[i + 1], pts[i]), l = Math.hypot(...d); lathe(g, pts[i], d, [[i ? -r * .35 : 0, r], [l + (i < pts.length - 2 ? r * .35 : 0), r, h]], n, h, h) } };
// Roaring flame: a wide orange skirt, a tall yellow heart and leaning tongues
const blaze = (g, x, y, z, r, h) => { g.cyl(x, y, z, r, r * .75, h * .22, 7, EM, 0); g.cyl(x, y + h * .22, z, r * .75, 0, h * .55, 7, EM); g.cyl(x + r * .12, y + h * .15, z + r * .3, r * .52, 0, h * .85, 5, FL); for (const [a, k] of [[.4, .62], [2.5, .5], [4.4, .7]]) { const p = [x + Math.cos(a) * r * .55, y + h * .1, z + Math.sin(a) * r * .55]; lathe(g, p, [Math.cos(a) * .3, 1, Math.sin(a) * .3], [[0, r * .4], [h * k, 0, k > .55 ? EM : FL]], 4) } K.smoke(g, x, y + h, z) };
// Level the whole works on a plinth that clears the highest corner of a sloping lot
const level = (g, o, w, d, h, f) => { let Y = .16; for (const x of [-1, 1]) for (const z of [-1, 1]) Y = Math.max(Y, o.H(x * w / 2, z * d / 2) + .06); g.box(0, o.base, 0, w, Y - o.base, d, h); K.at(g, 0, Y, 0, 0, f) };
const hoop = (g, x, y, z, r, h, t = .13, n = 10) => g.cyl(x, y, z, r, r, t, n, h);
const rail = (g, a, b, y, h, n = 3) => { K.beam(g, [a[0], y + .55, a[1]], [b[0], y + .55, b[1]], .07, h); for (let i = 0; i <= n; i++) { const x = lerp(a[0], b[0], i / n), z = lerp(a[1], b[1], i / n); g.box(x, y, z, .07, .55, .07, h) } };
// Metal colours that stay cheerful: painted ironwork in the site's colour, and a second paint that contrasts with it
const paints = o => { const p = K.late(o), red = p.iron === '#6b2f2a'; return { ...p, iron: K.shift(p.iron, red ? 1.35 : 1.3), dark: K.shift(p.iron, .85), second: red ? '#4f7480' : OXIDE } };

ART.add('blast-furnace', { age: 4, w: 7, d: 8, budget: 1600, draw(g, o) {
  const p = paints(o), m = o.r() < .5 ? -1 : 1, cx = -.65 * m, cz = -.35;
  level(g, o, 7, 8, CINDER, () => {
    // the furnace: brick hearth, swelling belly, tapering iron shaft
    g.cyl(cx, 0, cz, 2.05, 2.05, .45, 10, p.brickDark); g.cyl(cx, .45, cz, 1.35, 1.3, 1.5, 10, p.brick, 0); hoop(g, cx, 1.1, cz, 1.42, C.steelDark);
    g.cyl(cx, 1.95, cz, 1.25, 1.75, 1.15, 10, C.steelDark, 0); g.cyl(cx, 3.1, cz, 2.08, 2.08, .24, 10, p.brickTrim); g.cyl(cx, 3.34, cz, 1.76, 1.02, 4.9, 10, p.second, 0);
    for (let i = 0; i < 4; i++) hoop(g, cx, 4.2 + i * 1.02, cz, 1.7 - i * .155, i % 2 ? C.brass : K.shift(p.second, .7), .14);
    for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * 2 * PI, x = cx + Math.cos(a) * 1.85, z = cz + Math.sin(a) * 1.85; g.box(x, .4, z, .2, 2.72, .2, p.iron, -a) }
    const R = i => { const a = i / 8 * 2 * PI + PI / 8; return [cx + Math.cos(a) * 1.68, 1.95, cz + Math.sin(a) * 1.68] }; for (let i = 0; i < 8; i++) K.beam(g, R(i), R(i + 1), .3, C.copper); // blast pipe round the hearth
    // charging deck, hopper and the fire at the top
    g.cyl(cx, 8.05, cz, 1.55, 1.7, .16, 10, p.iron); const D = i => { const a = i / 8 * 2 * PI; return [cx + Math.cos(a) * 1.58, cz + Math.sin(a) * 1.58] }; for (let i = 0; i < 8; i++) rail(g, D(i), D(i + 1), 8.2, C.brass, 0);
    g.cyl(cx, 8.2, cz, .95, .8, .6, 9, C.steelDark, 0); g.cyl(cx, 8.8, cz, .8, 1.08, .5, 9, p.second, 0); g.cyl(cx, 9.3, cz, 1.12, 1.12, .12, 9, C.brass); blaze(g, cx, 9.42, cz, .8, 1.9);
    // gas main swoops down to the dust catcher
    const dx = -2.55 * m, dz = -2.7; tube(g, [[cx - .5 * m, 7.3, cz - .3], [cx - 1.25 * m, 7.9, cz - .85], [cx - 1.6 * m, 7.5, cz - 1.45], [dx, 4.7, dz]], .3, p.iron, 7);
    lathe(g, [dx, 1.05, dz], [0, 1, 0], [[0, .16], [.8, .8, C.steelDark], [2.7, .8, p.iron], [3.55, .3, p.iron], [3.75, .3, C.brass]], 9); hoop(g, dx, 3.55, dz, .85, C.brass, .12, 9); for (const a of [.8, 2.35, 3.95, 5.5]) { const x = Math.cos(a) * .78, z = Math.sin(a) * .78; g.box(dx + x, 0, dz + z, .14, 2.1, .14, C.steelDark) } K.heap(g, dx, dz, .5, .5, '#8a7f7c');
    // three hot stoves in a row, joined by the blast main
    [-3.05, -1.35, .35].forEach((z, i) => { const x = 2.55 * m, h = 5.7 + (i === 1 ? .5 : 0); g.cyl(x, 0, z, .84, .84, .5, 10, p.brickDark); g.cyl(x, .5, z, .74, .74, h - .5, 10, i % 2 ? K.shift(p.iron, 1.12) : p.iron, 0); for (const f of [.36, .68]) hoop(g, x, h * f, z, .79, p.brickTrim, .12); hoop(g, x, h - .1, z, .86, C.brass, .14); K.dome(g, x, h, z, .76, .75, C.copper, { n: 10, seg: 3 }) });
    tube(g, [[1.62 * m, 1.95, -3.4], [1.62 * m, 1.95, .9]], .24, C.copper, 6); for (const z of [-3.05, -1.35, .35]) K.beam(g, [1.62 * m, 1.95, z], [2.1 * m, 1.95, z], .24, C.copper); K.beam(g, [1.62 * m, 1.95, cz], [cx + 1.6 * m, 1.95, cz], .32, C.copper); for (const z of [-3.2, .7]) g.box(1.62 * m, 0, z, .16, 1.8, .16, C.steelDark);
    // skip hoist up the back
    const A = [cx, .2, -3.95], B = [cx, 9, cz - 1], P = (f, s, d = 0) => [cx + s, lerp(A[1], B[1], f) - d, lerp(A[2], B[2], f)]; for (const s of [-.42, .42]) { K.beam(g, P(0, s), P(1, s), .15, C.steelDark, 1); K.beam(g, P(.42, s, .1), [cx + s, 0, -2.6], .13, C.steelDark) } for (let i = 1; i < 9; i++) K.beam(g, P(i / 9, -.42), P(i / 9, .42), .1, C.steelDark); 
    { const q = P(.55, 0), n = V.n(V.sub(B, A)), up = V.x([1, 0, 0], n).map(v => -v); K.block(g, V.add(q, up, up[1] > 0 ? .4 : -.4), [.42, 0, 0], up.map(v => v * .28), n.map(v => v * .5), C.brass); K.block(g, V.add(q, up, up[1] > 0 ? .72 : -.72), [.33, 0, 0], up.map(v => v * .08), n.map(v => v * .38), ORE[0]) }
    // tapping arch, and iron running into rows of moulds in the sand
    g.box(cx, 0, cz + 1.55, 1.5, 1.75, .9, p.brick); K.arch(g, 0, cx, .45, cz + 2, .8, .95, { color: EM, ring: p.brickTrim, t: .16 }); g.box(cx, 1.75, cz + 1.55, 1.7, .16, 1.1, p.brickTrim);
    const bx = cx - .15 * m, z0 = 1.72, z1 = 3.92; g.box(bx, 0, (z0 + z1) / 2, 4.9, .3, z1 - z0, p.brickDark); g.box(bx, .3, (z0 + z1) / 2, 4.6, .06, z1 - z0 - .24, SAND);
    K.beam(g, [cx, .62, cz + 2.04], [cx, .4, 2.1], .3, FL, 1); K.beam(g, [cx, .38, 1.95], [cx, .38, 3.7], .24, FL, 1); for (const q of [2.35, 3.35]) K.beam(g, [bx - 2.1, .37, q], [bx + 2.1, .37, q], .17, EM, 1);
    for (const q of [2.35, 3.35]) for (let i = 0; i < 7; i++) { const x = bx + (i - 3) * .62 + .02; if (Math.abs(x - cx) > .25) g.box(x, .3, q + .4, .24, .13, .46, i % 3 === 1 ? FL : EM) }
    // foreman's hut
    K.at(g, 2.55 * m, 0, 2.55, 0, () => { g.box(0, 0, 0, 1.5, 1.7, 1.7, p.brick); for (const f of [0, 1, 3]) K.strip(g, f, f ? .77 : .87, -.75, 1.6, .75, 1.6, .16, p.brickTrim); g.door(0, -.3, .85, p.iron); g.win(0, .38, .75, .85, .36, .55, p.brickTrim); g.win(m > 0 ? 1 : 3, 0, .7, .75, .5, .6, p.brickTrim); K.hip(g, { y: 1.7, w: 1.5, d: 1.7, h: .8, style: 'slate', color: p.slate, over: .18, courses: 2, knob: 0 }); K.chimney(g, .4 * m, -.4, 1.9, 3, p.brickDark, .3) });
  }) } });

// A Bessemer converter: a great riveted pear on trunnions, axle along z. dir: which way its mouth points
const converter = (g, x, y, z, dir, body, p, fire) => {
  lathe(g, [x, y, z], dir, [[-1.45, .5], [-1.2, .95, C.steelDark], [-.35, 1.12, body], [.45, 1.12, body], [1.2, .72, body], [1.55, .56, C.steelDark]], 10, fire, C.steelDark); for (const t of [-.4, .36]) lathe(g, [x, y, z], dir, [[t, 1.13], [t, 1.21, C.brass], [t + .16, 1.21, C.brass], [t + .16, 1.13, C.brass]], 10);
  for (const s of [-1, 1]) { const q = z + s * 1.3; K.log(g, x, y, q, .4, .34, 1, C.steelDark, C.brass, 8); for (const e of [-1, 1]) K.beam(g, [x + e * .85, 0, q], [x + e * .12, y, q], .26, p.iron); K.beam(g, [x - .6, y * .38, q], [x + .6, y * .38, q], .18, p.iron) } };
ART.add('steelworks', { age: 4, w: 10, d: 8, budget: 1600, draw(g, o) {
  const p = paints(o), m = o.r() < .5 ? -1 : 1, D = 3.7, zc = -2.05, zf = zc + D / 2, tall = o.r() * .8;
  level(g, o, 10, 8, CINDER, () => {
    // three gabled halls side by side, the middle one tallest
    for (const [x, w, h, aw, ah, rh] of [[-3.25, 3, 3.7, 1.8, 2.7, 1.25], [3.25, 3, 3.7, 1.8, 2.7, 1.25], [0, 3.7, 5, 2.5, 4, 1.6]]) K.at(g, x, 0, zc, 0, () => {
      const mid = !x, f = D / 2, s = x > 0 ? 1 : 3; g.box(0, 0, 0, w, h, D, p.brick); for (const F of mid ? [0, 2] : [0, 2, s]) { const L = F % 2 ? D : w, e = (F % 2 ? w : D) / 2 + .03; for (const q of [-1, 1]) K.strip(g, F, e, q * (L / 2 - .14), 0, q * (L / 2 - .14), h, .28, p.brickDark); K.strip(g, F, e + .02, -L / 2, h - .1, L / 2, h - .1, .2, p.brickTrim) }
      K.arch(g, 0, 0, .1, f, aw, ah, { ring: p.brickTrim, bar: p.iron, t: .2, seg: 6 }); for (const q of [-1, 1]) K.strip(g, 0, f + .08, q * aw / 4, .1, q * aw / 4, ah * .92, .06, p.iron); K.strip(g, 0, f + .08, -aw / 2, ah * .33, aw / 2, ah * .33, .06, p.iron);
      if (mid) K.wins(g, 2, f, 1.2, w, 2, .9, 2.4, p.brickTrim, { arch: 1, bar: p.iron }); else { K.arch(g, 2, 0, .9, f, 1.2, 2, { ring: p.brickTrim, bar: p.iron }); K.wins(g, s, w / 2, 1, D, 2, .8, 1.8, p.brickTrim, { arch: 1, bar: p.iron }) }
      K.roof(g, { y: h, w, d: D, h: rh, style: 'slate', color: mid ? p.slate : K.shift(p.slate, 1.1), wall: p.brick, over: .14, gable: .16, courses: 2 });
      if (mid) { K.face(g, Array.from({ length: 8 }, (_, i) => [Math.cos(i / 8 * 2 * PI) * .38, h + .55 + Math.sin(i / 8 * 2 * PI) * .38, f + .05]), C.brass, [0, 0, 1]); g.box(0, h + rh - .25, 0, .9, .6, D - .8, p.iron); for (const F of [1, 3]) for (const q of [-.85, 0, .85]) g.win(F, q, h + rh - .02, .45, .6, .26, p.iron); K.block(g, [0, h + rh + .42, 0], [.6, 0, 0], [0, .07, 0], [0, 0, D / 2 - .25], o.snow ? SNOW : p.slate) } });
    K.stack(g, -1.85, -3.2, 3, 12.4 + tall, .62, p); K.stack(g, 1.85, -3.2, 3, 11 + tall, .62, p); 
    // the pour: one converter tips its steel into the ladle, the other is at full blow
    const z = 1.35, y = 3.15, X = 2.95, a = .13, dir = [m * Math.cos(a), -Math.sin(a), 0], bx = -X * m; g.box(0, 0, z, 9.4, .14, 3.3, p.brickDark);
    converter(g, bx, y, z, dir, p.second, p, FL); converter(g, X * m, y, z, [-.12 * m, 1, 0], p.second, p, EM); blaze(g, X * m - .19 * m, y + 1.55, z, .56, 2.1);
    const s = V.add([bx, y, z], dir, 1.5), lx = s[0] + m * .72, pt = t => [s[0] + m * .72 * Math.sqrt(t) - m * .05, s[1] - .12 - t * (s[1] - 1.35), z]; for (let i = 0; i < 4; i++) K.beam(g, pt((i / 4) ** 1.5), pt(((i + 1) / 4) ** 1.5), .42 - i * .045, i % 2 ? FL : FL, 1);
    lathe(g, [lx, .3, z], [0, 1, 0], [[0, .55], [.95, .78, p.iron], [1.12, .88, C.brass], [1.12, .7, C.brass], [1.02, .7, LINING]], 10); g.cyl(lx, 1.28, z, .7, .7, .06, 10, EM); for (const q of [.6, 2.5, 4, 5.3]) lathe(g, [lx + Math.cos(q) * .3, 1.33, z + Math.sin(q) * .3], [Math.cos(q) * .9, 1, Math.sin(q) * .9], [[0, .13], [.62, 0, q > 3 ? EM : FL]], 4);
    for (const q of [-1, 1]) { g.box(lx + q * .55, .1, z, .2, .3, 1.3, C.steelDark); K.log(g, lx, .9, z + q * .8, .22, .14, 1, C.brass, C.brass, 6) }
    // hot ingots rolling away on their bogies
    K.track(g, -4.95, 3.42, 4.95, 3.42); for (const x of [-2.6, .4]) K.at(g, x * m, .1, 3.42, PI / 2, () => { for (const q of [-.7, .7]) for (const e of [-.45, .45]) K.wheel(g, e, .26, q, .2, 0, C.steelDark); g.box(0, .4, 0, 1.05, .16, 2.3, p.iron); for (const q of [-.75, 0, .75]) { g.box(0, .56, q, .5, .56, .46, C.steelDark); g.box(0, 1.12, q, .36, .16, .33, q ? EM : FL) } });
  }) } });

ART.add('rolling-mill', { age: 4, w: 8, d: 6, budget: 1600, draw(g, o) {
  const p = paints(o), m = o.r() < .5 ? -1 : 1, zc = -1.2, D = 3.5, W = 7.6, zf = zc + D / 2, z = 1.75;
  level(g, o, 8, 6, CINDER, () => {
    // long hall under one barrel roof of painted sheet iron
    K.brick(g, W, 0, D, 2.7, p, { bays: 5, bands: [0, 1], z: zc }); K.at(g, 0, 0, zc, 0, () => { K.wins(g, 0, D / 2, .55, W - .2, 5, .85, 1.7, p.brickTrim, { arch: 1, bar: p.iron }); K.wins(g, 2, D / 2, .55, W - .2, 5, .85, 1.7, p.brickTrim, { arch: 1, bar: p.iron }); });
    K.at(g, 0, 0, zc, PI / 2, () => { K.vault(g, { y: 2.7, w: D + .2, d: W + .1, h: 1.75, n: 5, glass: o.snow ? K.shift(p.iron, 1.2) : p.iron, ribs: p.brickTrim, lit: 0 }) }); K.at(g, 0, 0, zc, 0, () => { g.box(0, 4.3, 0, W - 1.6, .5, .8, p.brick); for (const f of [0, 2]) for (let i = 0; i < 4; i++) g.win(f, (i - 1.5) * 1.42, 4.45, .4, 1, .24, p.brickTrim); K.block(g, [0, 4.85, 0], [W / 2 - .65, 0, 0], [0, .07, 0], [0, 0, .58], o.snow ? SNOW : p.slate) });
    // heating furnace with its stack: slabs come out white hot
    K.at(g, -3.2 * m, 0, z, 0, () => { g.box(0, 0, 0, 1.45, 1.9, 1.7, p.brick); g.box(0, 1.9, 0, 1.6, .16, 1.85, p.brickTrim); g.box(0, 2.06, 0, 1.1, .3, 1.3, p.brickDark); K.arch(g, m > 0 ? 1 : 3, 0, .55, .725, .95, 1, { color: EM, ring: p.brickTrim, t: .16 }); K.arch(g, 0, 0, .3, .85, .7, .85, { color: EM, ring: p.brickTrim, t: .14 }); for (const y of [.5, 1.35]) K.strip(g, 2, .88, -.72, y, .72, y, .14, C.steelDark) }); K.stack(g, -3.2 * m, z - .1, 2, 9.4, .5, p);
    // the line: rollers, two mill stands, and one bar drawn longer and thinner by each
    const x0 = -2.45 * m, x1 = 3.85 * m; for (const e of [-.5, .5]) { K.beam(g, [x0, .55, z + e], [x1, .55, z + e], .16, C.steelDark, 1); for (const x of [-2.2, .05, 2, 3.7]) g.box(x * m, 0, z + e, .18, .5, .18, C.steelDark) } for (let i = 0; i < 9; i++) K.log(g, (-2.1 + i * .71) * m, .66, z, .9, .13, 1, C.steel, C.steelDark, 5);
    g.box(-1.75 * m, .8, z, 1.45, .4, .66, FL); g.box(.1 * m, .8, z, 2.1, .24, .56, EM); g.box(2.45 * m, .8, z, 2.7, .13, .46, EM); g.box(2.45 * m, .93, z, 2.68, .03, .2, FL);
    for (const [x, h] of [[-.85, 2.5], [1.2, 2.2]]) K.at(g, x * m, 0, z, 0, () => { for (const e of [-1, 1]) { g.box(0, 0, e * .74, .72, h, .32, p.second); K.log(g, 0, h * .5, e * .92, .1, .24, 1, C.brass, C.brass, 8); g.cyl(0, h + .24, e * .74, .1, .1, .38, 5, C.steel, 0); g.cyl(0, h + .55, e * .74, .3, .3, .09, 8, C.brass) } g.box(0, h, 0, .84, .26, 1.9, p.second); K.log(g, 0, 1.38, 0, 1.2, .3, 1, C.steel, C.steelDark, 8); K.log(g, 0, .52, 0, 1.2, .28, 1, C.steel, C.steelDark, 8) });
    // flywheel beside the hall, and finished girders stacked by the street
    K.spokes(g, 2.6 * m, 1.72, .95, 1.4, p.second, { n: 12, spokes: 3, t: .2 }); g.box(2.6 * m, 0, .95, .4, 1.6, .25, p.brickDark); K.beam(g, [2.6 * m, 1.72, .5], [2.6 * m, 1.72, 1.2], .24, C.brass, 1);
    for (let i = 0; i < 5; i++) { const y = i < 3 ? .02 : .3, x = 1.6 * m, q = 2.42 + (i < 3 ? i * .22 : (i - 3) * .22 + .11); g.box(x, y, q + .02, 3.6, .24, .16, i % 2 ? C.steel : C.rust) }
  }) } });

ART.add('ore-gantry', { age: 4, w: 6, d: 5, budget: 1600, draw(g, o) {
  const p = paints(o), m = o.r() < .5 ? -1 : 1, Y = 5.7, S = K.shift(p.second, 1.12);
  level(g, o, 6, 5, '#8d857c', () => {
    // brick bins of ore, coal and limestone
    g.box(0, 0, -2.3, 5.9, 1.25, .3, p.brick); g.box(0, 1.25, -2.3, 6, .12, .42, p.brickTrim); for (const x of [-2.8, -.95, .95, 2.8]) { g.box(x, 0, -1.05, .28, 1, 2.3, p.brick); g.box(x, 1, -1.05, .38, .12, 2.4, p.brickTrim) }
    [[-1.88, ORE[0], 1.5], [0, C.coal, 1.25], [1.88, LIME, 1.4]].forEach(([x, c, h]) => { K.at(g, x * m, 0, -1.15, .4, () => { K.heap(g, 0, 0, .86, h, c); K.heap(g, .1, .75, .6, h * .5, K.shift(c, .9)) }) });
    K.track(g, -2.95, 1.25, 2.95, 1.25); K.wagon(g, -1.55 * m, .1, 1.25, PI / 2, p.iron, { load: ORE[0], len: 2.3, h: .75 }); K.wagon(g, 1.15 * m, .1, 1.25, PI / 2, C.brass, { load: C.coal, len: 2.3, h: .75 });
    // the gantry strides over it all
    for (const x of [-2.6, 2.6]) { for (const s of [-1, 1]) { K.beam(g, [x, .1, s * 2.15], [x, Y, s * .62], .26, S); g.box(x, 0, s * 2.15, .55, .3, .5, C.steelDark); K.beam(g, [x, 2.9, s * 1.4], [x, Y - .9, -s * .85], .12, S) } K.beam(g, [x, 2.9, -1.4], [x, 2.9, 1.4], .18, S) }
    for (const z of [-.6, .6]) { K.girder(g, [-3.35, Y + .9, z], [3.35, Y + .9, z], .9, S, 10, .2); for (const x of [-2.6, 2.6]) { K.beam(g, [x, Y + .9, z], [x, Y + 2.2, z * .4], .17, S); K.beam(g, [x, Y + 2.2, z * .4], [Math.sign(x) * 3.3, Y + .95, z], .1, C.steelDark); K.beam(g, [x, Y + 2.2, z * .4], [0, Y + .95, z], .1, C.steelDark) } } for (const x of [-3.3, -2.6, 2.6, 3.3]) for (const y of [0, .9]) K.beam(g, [x, Y + y, -.6], [x, Y + y, .6], .15, S);
    for (const x of [-2.6, 2.6]) g.box(x, Y + 2.2, 0, .3, .14, .6, C.brass);
    // winch house on its trolley, driver's cab, and the grab dripping ore
    const t = .55 * m; g.box(t, Y + .98, 0, 1.7, .14, 1.5, C.steelDark); g.box(t, Y + 1.12, 0, 1.4, .95, 1.1, p.iron); for (const f of [0, 2]) g.win(f, 0, Y + 1.4, .55 + 0, .7, .42, C.cloth); K.roof(g, { x: t, y: Y + 2.07, w: 1.4, d: 1.1, h: .45, ridge: 'x', style: 'slate', color: p.slate, wall: p.iron, over: .14, gable: .12, courses: 2 }); g.cyl(t - .45 * m, Y + 2.1, -.2, .13, .13, .95, 6, C.steelDark); g.cyl(t - .45 * m, Y + 3.05, -.2, .2, .2, .12, 6, C.brass); K.smoke(g, t - .45 * m, Y + 3.3, -.2);
    K.at(g, t + 1.05 * m, 0, 0, 0, () => { g.box(0, Y - 1.05, 0, .85, .95, .9, p.iron); g.box(0, Y - .1, 0, 1, .1, 1.05, C.brass); for (const f of [0, 1, 2, 3]) g.win(f, 0, Y - .68, f % 2 ? .425 : .45, .5, .42, C.cloth) });
    const gx = t - .35 * m, gy = 3.35; for (const s of [-.2, .2]) K.beam(g, [gx + s, Y + .95, 0], [gx + s, gy + .5, 0], .07, C.steelDark); g.box(gx, gy + .35, 0, .62, .24, .5, C.brass);
    for (const s of [-1, 1]) { K.beam(g, [gx + s * .2, gy + .4, 0], [gx + s * .62, gy - .05, 0], .12, C.steelDark); K.face(g, [[gx, gy - .7, .42], [gx + s * .66, gy - .05, .42], [gx + s * .5, gy - .55, .42]], C.steelDark, [0, 0, 1]); for (const f of [1, -1]) K.face(g, [[gx, gy - .7, f * .42], [gx + s * .5, gy - .55, f * .42], [gx + s * .68, gy - .05, f * .42], [gx, gy - .05, f * .42]], p.iron, [0, 0, f]); K.face(g, [[gx + s * .5, gy - .55, .42], [gx + s * .68, gy - .05, .42], [gx + s * .68, gy - .05, -.42], [gx + s * .5, gy - .55, -.42]], C.steelDark, [s, -.3, 0]); K.face(g, [[gx, gy - .7, .42], [gx + s * .5, gy - .55, .42], [gx + s * .5, gy - .55, -.42], [gx, gy - .7, -.42]], C.steelDark, [0, -1, 0]) }
    g.cyl(gx, gy - .06, 0, .56, .2, .26, 6, ORE[2]);
  }) } });

ART.add('slag-heap', { age: 4, w: 3, d: 3, budget: 250, draw(g, o) {
  const { r, H } = o, p = paints(o), n = 9, a0 = r() * 6, cols = ['#5a5054', '#6a5d5c', '#4c4549', '#75655f'], R = [[1.5, -.15], [1.12, .62], [.62, 1.35], [.34, 1.62]].map(([q, y], k) => Array.from({ length: n }, (_, i) => { const a = -i / n * 2 * PI + a0, f = q * (1 - r() * .16), x = Math.cos(a) * f, z = Math.sin(a) * f; return [x, (k ? 0 : H(x, z)) + y * (1 + (k ? (r() - .5) * .16 : 0)), z] }));
  for (let k = 0; k < 3; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n; g.quad(R[k][i], R[k][j], R[k + 1][j], R[k + 1][i], o.snow && k === 1 && i % 3 === 0 ? SNOW : cols[(i * 2 + k) % 4]) } for (let i = 1; i < n - 1; i++) g.tri(R[3][0], R[3][i], R[3][i + 1], cols[i % 4]);
  // slag running down in glowing streams, over the front, cooling at the edges
  const near = [...Array(n).keys()].sort((a, b) => (R[1][b][2] + R[1][b][0] * .3) - (R[1][a][2] + R[1][a][0] * .3)); for (const [e, i] of [near[0], near[1], near[3]].entries()) { const L = e ? 2 : 1, w = [.12, .1, .08][e]; for (let k = 3; k >= L; k--) { const A = R[k][i], B = R[k - 1][i], d = V.n(V.sub(B, A)), s = V.n(V.x(d, [A[0], 0, A[2]])), up = [A[0] * .12, .05, A[2] * .12], q = (P, f) => V.add(V.add(P, up), s, f); K.face(g, [q(A, -w), q(A, w), q(B, w * (k === L ? .5 : 1.25)), q(B, -w * (k === L ? .5 : 1.25))], k === 3 || (e === 0 && k === 2) ? FL : EM, [A[0], 1, A[2]]) } }
  // tipping bucket on its stand at the top
  const x = -.12, y = 1.55; for (const s of [-1, 1]) { K.beam(g, [x - .3, y, s * .5 - .25], [x, y + .75, s * .5 - .25], .1, C.steelDark); K.beam(g, [x + .3, y, s * .5 - .25], [x, y + .75, s * .5 - .25], .1, C.steelDark) } lathe(g, [x, y + .72, -.25], [.25, .42, .9], [[-.42, .2], [.1, .42, p.second], [.38, .46, p.second], [.46, .5, C.brass]], 8, FL, p.second); K.beam(g, [x + .1, y + .72, .22], [x + .14, y + .1, .42], .2, FL); K.smoke(g, 0, 2.6, 0);
  for (const [u, v, s] of [[1.15, .95, .3], [-1.2, 1.05, .24]]) g.box(u, H(u, v) - .15, v, s, s + .1, s, cols[1], u) } });

ART.add('steel-gate', { age: 4, w: 3, d: 1.4, budget: 300, draw(g, o) {
  const p = paints(o), T = 2.9, at = [-1.17, 1.17];
  for (const x of at) { g.box(x, o.base, 0, .72, .35 - o.base, .82, p.brickDark); g.box(x, .3, 0, .56, T - .3, .62, p.brick); K.strip(g, 0, .33, x - .28, 1.55, x + .28, 1.55, .15, p.brickTrim); K.strip(g, 2, .33, -x - .28, 1.55, -x + .28, 1.55, .15, p.brickTrim); g.box(x, T, 0, .76, .16, .82, p.brickTrim); g.cyl(x, T + .16, 0, .14, .3, .28, 6, C.steelDark); g.cyl(x, T + .42, 0, .24, 0, .5, 5, EM); g.cyl(x + .04, T + .42, .08, .13, 0, .72, 4, FL) }
  // riveted arch, two ribs deep, carrying the works' cog and crossed hammers
  const n = 6, P = (i, e) => { const a = PI * (1 - i / n); return [Math.cos(a) * (.92 + e), T - .35 + Math.sin(a) * (.85 + e), 0] }; for (let i = 0; i < n; i++) { K.beam(g, P(i, 0), P(i + 1, 0), .15, p.iron); K.beam(g, P(i, .3), P(i + 1, .3), .15, p.iron); K.beam(g, P(i, i % 2 ? .3 : 0), P(i + 1, i % 2 ? 0 : .3), .08, p.iron) }
  const cy = T + 1.02; K.log(g, 0, cy, 0, .2, .5, 1, p.second, p.second, 10); for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI + .2; K.beam(g, [Math.cos(a) * .45, cy + Math.sin(a) * .45, 0], [Math.cos(a) * .64, cy + Math.sin(a) * .64, 0], .18, p.second, 1) }
  for (const f of [0, 2]) for (const s of [-1, 1]) { K.strip(g, f, .13 + (s > 0 ? .02 : 0), -s * .28, cy - .3, s * .2, cy + .22, .09, C.cloth); K.strip(g, f, .14 + (s > 0 ? .02 : 0), s * .06, cy + .32, s * .34, cy + .08, .17, FL === 0 ? 0 : C.gold) }
} });
}
