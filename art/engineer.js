// The Engineers' trade: an inventor's shed with a flying machine on its roof, an engine works, the hall of the great beam engine, and a little portable engine.
{
const K = ART.K, C = K.C, PI = Math.PI, SNOW = '#eef3f6', DARK = '#2b2623', COPPER = '#cc7d4a', // polished, not weathered
  PAINT = ['#c4402f', '#d2662c', '#2f8a94'];
// Shape on an upright plane, pushed out to thickness t. axis 'z': seen from the front (u = x); 'x': seen from the side (u = -z).
// pts run anticlockwise and can be any star shape round their middle
const plate = (g, x, y, z, pts, t, h, { axis = 'z', rim = h, back = 1 } = {}) => { const P = (q, o) => axis === 'z' ? [x + q[0], y + q[1], z + o] : [x + o, y + q[1], z - q[0]], n = pts.length, a = t / 2;
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; g.tri(P([0, 0], a), P(p, a), P(q, a), h); if (back) g.tri(P([0, 0], -a), P(q, -a), P(p, -a), h); if (t > .03) g.quad(P(p, a), P(p, -a), P(q, -a), P(q, a), rim) } };
// Toothed brass wheel: 12 triangles a tooth, or 8 with no back
const gear = (g, x, y, z, r, h = C.brass, { n = 8, t = .12, axis = 'z', back = 1, hub = C.steelDark, turn = 0 } = {}) => { const pts = [], w = PI / n, q = r * .8; for (let i = 0; i < n; i++) { const a = turn + i * 2 * w; for (const [d, R] of [[-.52, r], [.52, r], [1, q]]) pts.push([Math.cos(a + d * w) * R, Math.sin(a + d * w) * R]) }
  plate(g, x, y, z, pts, t, h, { axis, back, rim: K.shift(h, .72) }); const oct = k => Array.from({ length: 6 }, (_, i) => [Math.cos(i * PI / 3) * k, Math.sin(i * PI / 3) * k]); plate(g, x, y, z, oct(r * .34), t + .1, hub, { axis, back }) };
const railing = (g, a, b, n, h, color) => { const P = (f, y) => [lerp(a[0], b[0], f), a[1] + y, lerp(a[2], b[2], f)]; for (let i = 0; i <= n; i++) K.beam(g, P(i / n, 0), P(i / n, h), .07, color); K.beam(g, P(0, h), P(1, h), .08, C.brass, 1) };
// Two-sided panel
const cloth = (g, a, b, c, d, h) => { g.quad(a, b, c, d, h); g.quad(d, c, b, a, h) };
// Polished boiler lying along x or z, with brass bands
const boiler = (g, x, y, z, r, len, axis, h = COPPER) => { const Z = axis === 'z'; K.log(g, x, y, z, len, r, Z, h, C.steelDark, 8); for (const f of [-.3, .3]) K.log(g, Z ? x : x + len * f, y, Z ? z + len * f : z, .1, r + .035, Z, C.brass, C.brass, 8) };
const fires = (g, x, y, z, w, h) => { g.box(x, y - .06, z, w + .16, h + .14, .06, DARK); g.box(x, y, z + .02, w, h, .06, C.ember); g.box(x, y, z + .04, w * .55, h * .55, .06, C.flame) };

// The flying machine: planked hull, bat wings of canvas, brass propeller. Nose to +z, keel at y = 0
const flyer = (g, wing, paint) => {
  const L = [[-.05, .5, 1.05], [.3, .42, .5], [.32, .4, -.3], [.1, .5, -1.35]]; // half-width at the top, top height, z
  for (let i = 0; i < 3; i++) { const [a, ya, za] = L[i].map(Math.abs).map((v, k) => k === 2 ? L[i][2] : v), [b, yb, zb] = L[i + 1], ka = [0, i ? 0 : .25, za], kb = [0, i === 2 ? .3 : 0, zb]; for (const m of [-1, 1]) K.face(g, [[m * a, ya, za], [m * b, yb, zb], kb, ka], i === 1 ? C.logEnd : C.plank, [m, -.3, 0]); K.face(g, [[-a, ya, za], [a, ya, za], [b, yb, zb], [-b, yb, zb]], i === 1 ? DARK : C.log, [0, 1, 0]) }
  for (const m of [-1, 1]) { const R = [.12 * m, .95, .5], T = (u, y, z) => [m * u, y, z], tip = [T(1.25, 1.3, .62), T(2.75, 1.12, .1)], tr = [T(.12, .9, -.75), T(1, 1.12, -.55), T(1.85, 1.1, -.62), T(2.75, 1.12, .1)];
    cloth(g, R, tip[0], tr[1], tr[0], wing); K.shade(g, .93, () => { cloth(g, tip[0], T(1.95, 1.23, .4), tr[2], tr[1], wing) }); g.tri(T(1.95, 1.23, .4), tip[1], tr[2], wing); g.tri(tr[2], tip[1], T(1.95, 1.23, .4), wing);
    K.beam(g, R, tip[0], .09, C.timber); K.beam(g, tip[0], tip[1], .08, C.timber, 1); K.beam(g, tip[0], tr[1], .06, C.timber); K.beam(g, T(1.95, 1.23, .4), tr[2], .06, C.timber); K.beam(g, [m * .2, .42, .35], tip[0], .06, C.brass); K.beam(g, [m * .12, .4, .3 - (m > 0 ? .5 : 0)], [m * .12, .95, .3 - (m > 0 ? .5 : 0)], .07, C.timber);
    cloth(g, [0, .5, -1.15], [m * .75, .72, -1.75], [m * .4, .62, -2], [0, .52, -1.85], paint) }
  cloth(g, [0, .5, -1.2], [0, .55, -1.85], [0, 1.15, -1.95], [0, 1, -1.6], paint);
  for (let i = 0; i < 2; i++) { const a = .5 + i * PI / 2, u = Math.cos(a) * .55, v = Math.sin(a) * .55; K.block(g, [0, .5, 1.17], [u, v, 0], [-v * .16, u * .16, 0], [0, 0, .025], C.brass, '') } K.beam(g, [0, .5, 1], [0, .5, 1.28], .14, C.steelDark, 1);
};

// Inventor's shed: the flying machine waits on the ridge, a home-made boiler turns the shop
ART.add('engineer-1', { age: 4, w: 6, d: 6, budget: 1400, draw(g, o) {
  const { r, H } = o, p = K.late(o), f = r() < .5 ? 1 : -1, paint = PAINT[Math.floor(r() * 3)], x = -f * .55, z = -.55, w = 3.4, d = 4, Y = .2, b = .85, h = 2.3 + r() * .2, top = Y + h, rise = 1.55;
  K.at(g, x, 0, z, 0, () => {
    K.footing(g, o, w, d, Y); g.box(0, Y, 0, w, b, d, p.brick); g.box(0, Y + b, 0, w + .1, .12, d + .1, p.brickTrim); K.framed(g, w - .08, Y + b, d - .08, h - b, p.stucco, o.wood, { studs: 1.15, mid: 0, brace: 1 });
    K.roof(g, { y: top, w, d, h: rise, style: 'slate', color: p.slate, wall: p.stucco, wood: o.wood, over: .32, gable: .3, courses: 3 });
    // wide-open doors, the workshop glowing inside
    g.box(0, Y, d / 2, 1.9, 2.02, .1, o.wood); K.face(g, [[-.8, Y, d / 2 + .08], [.8, Y, d / 2 + .08], [.8, Y + 1.87, d / 2 + .08], [-.8, Y + 1.87, d / 2 + .08]], null, [0, 0, 1]);
    gear(g, -.3, Y + .75, d / 2 + .1, .42, C.brass, { back: 0, t: .04, n: 7 }); gear(g, .32, Y + 1.22, d / 2 + .1, .3, C.steel, { back: 0, t: .04, n: 6, turn: .3 }); g.box(0, Y, d / 2 + .12, 1.6, .12, .1, C.plank);
    for (const m of [-1, 1]) K.at(g, m * .86, 0, d / 2 + .08, m * -.95, () => { g.box(m * .38, Y - .02, 0, .8, 1.9, .07, p.iron); for (const q of [0, 2]) K.strip(g, q, .045, (q ? -m : m) * .06, Y + .1, (q ? -m : m) * .7, Y + 1.75, .1, p.brickTrim) });
    // loft window and the sign
    K.arch(g, 0, 0, top + .28, d / 2 + .03, .5, .75, { ring: p.brickTrim, bar: o.wood });
    for (const q of [1, 3]) K.wins(g, q, w / 2, Y + b + .32, d - .4, 2, .7, .72, p.brickTrim, { bar: o.wood }); K.wins(g, 2, d / 2, Y + b + .32, w - .5, 2, .62, .72, p.brickTrim, { bar: o.wood }); gear(g, 0, top + .55, -d / 2 - .06, .4, paint, { n: 7, t: .1 });
    // cradle over the ridge, and the machine
    const R = top + rise, c = R + .42; for (const q of [-.75, .75]) { for (const m of [-1, 1]) K.beam(g, [m * .75, R - .72, q], [m * .2, c, q], .13, o.wood); g.box(0, c - .06, q, .95, .12, .16, o.wood) } for (const m of [-1, 1]) K.beam(g, [m * .3, c + .1, -1.6], [m * .3, c + .02, 2.55], .1, C.logEnd, 1);
    K.at(g, 0, c + .1, .25, 0, () => flyer(g, o.snow ? '#e8c98f' : C.canvas, paint));
  });
  // boiler in the side yard, belted to a wheel on the wall
  const e = x + f * w / 2, bx = f * 2.2, bz = -1.35, y = H(bx, bz); g.box(bx, o.base, bz, 1.25, y + .28 - o.base, 1.25, p.brickDark); K.tank(g, bx, y + .28, bz, .5, 1.45, COPPER, 0, C.brass); K.at(g, bx, y, bz, 0, () => fires(g, 0, .42, .5, .4, .36));
  K.pipe(g, [[bx, y + 1.8, bz], [bx, y + 2.95, bz], [bx + f * .22, y + 3.2, bz], [bx + f * .22, y + 4.1, bz]], .24, C.steelDark); g.cyl(bx + f * .22, y + 4.05, bz, .28, .1, .28, 6, C.steelDark); K.smoke(g, bx + f * .22, y + 4.6, bz);
  K.spokes(g, e + f * .32, Y + 1.15, .35, .72, paint, { alongZ: 0, n: 10, spokes: 3, t: .12 }); K.beam(g, [e + f * .32, Y + 1.88, .35], [bx - f * .32, y + 1.62, bz], .07, DARK); K.beam(g, [e + f * .32, Y + .5, .1], [bx - f * .32, y + 1.4, bz], .07, DARK);
  // bench with the next idea on it, a blueprint board, spare cogs
  const nx = f * 2.15, nz = 1.5, ny = H(nx, nz); g.box(nx, ny + .62, nz, 1.2, .1, .7, C.plank); for (const m of [-1, 1]) g.box(nx + m * .48, ny - .25, nz, .12, .9, .56, C.timber); gear(g, nx - .25, ny + 1.02, nz + .05, .3, C.brass, { n: 7 }); K.log(g, nx + .28, ny + .86, nz, .4, .14, 0, COPPER, C.brass);
  const ex = -f * 2.6, ey = H(ex, 1.75); K.at(g, ex + f * .1, ey, 1.75, f * .35, () => { for (const m of [-1, 1]) K.beam(g, [m * .32, -.15, .12], [m * .2, 1.5, -.1], .07, C.timber); K.block(g, [0, .98, .06], [.42, 0, 0], [0, .33, -.05], [0, .005, .03], C.ink); K.strip(g, 0, .14, -.28, .86, .28, .86, .05, C.pale); K.strip(g, 0, .14, -.28, .9, 0, 1.18, .05, C.pale); K.strip(g, 0, .14, 0, 1.18, .28, .9, .05, C.pale) });
  const cx = f * 1.2, cz = 2.45; K.crate(g, cx, cz, .5, H(cx, cz) - .02, .3);
} });

// Engine works: glass-toothed roof, a wall-high flywheel, and a new boiler swinging out on the crane
ART.add('engineer-2', { age: 4, w: 6, d: 6, budget: 1400, draw(g, o) {
  const { r, H } = o, p = K.late(o), f = r() < .5 ? 1 : -1, paint = PAINT[Math.floor(r() * 3)], w = 4, d = 4.5, x = -f * .85, z = -.6, Y = .2, h = 3.3 + r() * .3, top = Y + h;
  K.at(g, x, 0, z, 0, () => {
    K.footing(g, o, w, d, Y); K.brick(g, w, Y, d, h, p, { bays: 3, bands: [0, .62, 1] }); K.sawtooth(g, { y: top, w, d, h: 1.25, n: 3, color: p.slate, wall: p.brick, frame: p.iron });
    // front: great arch, half open, with an engine being built inside
    K.arch(g, 0, 0, Y, d / 2 + .05, 2, 2.45, { ring: p.brickTrim, t: .2, seg: 7 }); { const m = f; K.at(g, m * 1.02, 0, d / 2 + .12, m * -.8, () => { g.box(m * .42, Y, 0, .86, 1.75, .08, p.iron); for (const q of [0, 2]) K.strip(g, q, .05, (q ? -m : m) * .06, Y + .85, (q ? -m : m) * .8, Y + .85, .1, C.brass) }) }
    gear(g, .3, Y + .72, d / 2 + .13, .62, C.brass, { back: 0, t: .03, n: 8 }); gear(g, -.42, Y + 1.5, d / 2 + .13, .42, C.steel, { back: 0, t: .03, n: 7, turn: .2 });
    // the sign stands above the wall
    gear(g, 0, top + .25, d / 2 + .16, .82, C.brass, { n: 10, t: .16, hub: paint });
    const q = f > 0 ? 3 : 1; K.wins(g, q, w / 2 + .02, Y + .75, d, 3, .72, 1.5, p.brickTrim, { arch: 1, bar: p.iron }); K.wins(g, 2, d / 2 + .02, Y + .75, w, 3, .7, 1.5, p.brickTrim, { arch: 1, bar: p.iron }); gear(g, 0, top - .1, -d / 2 - .12, .5, paint, { n: 7, t: .14 });
  });
  // the engine on the side: flywheel, cylinder, crank, belt to the line shaft
  const e = x + f * w / 2, ex = e + f * .75, y = .42; g.box(ex, o.base, -.35, 1.35, y - o.base, 4, p.brickTrim);
  const fz = -1.05, fy = y + 1.35; K.spokes(g, e + f * .42, fy, fz, 1.45, paint, { alongZ: 0, n: 12, spokes: 3, t: .2 }); g.box(ex + f * .22, y, fz, .3, 1.2, .34, p.iron); K.beam(g, [e, fy, fz], [ex + f * .5, fy, fz], .16, C.steelDark, 1);
  K.beam(g, [ex + f * .42, fy, fz], [ex + f * .42, fy - .42, fz + .1], .14, C.brass, 1); K.beam(g, [ex + f * .42, fy - .42, fz + .1], [ex + f * .3, y + .7, .5], .1, C.steel, 1); g.box(ex + f * .2, y, .95, .6, .3, 1.1, p.iron); boiler(g, ex + f * .2, y + .7, .95, .42, 1.1, 'z');
  gear(g, e + f * .3, top - .45, .65, .48, C.brass, { axis: 'x', n: 8, t: .12 }); K.beam(g, [e + f * .42, fy + 1.4, fz], [e + f * .3, top - .1, .65], .08, DARK); K.beam(g, [e + f * .42, fy - .8, fz + 1.2], [e + f * .3, top - .9, .65], .08, DARK);
  K.pipe(g, [[ex + f * .2, y + 1.05, 1.15], [ex + f * .2, top - .9, 1.15], [e, top - .9, 1.15]], .16, C.brass);
  K.stack(g, e + f * .72, -2.3, o.base, 8.6 + r() * .8, .52, p, { square: 1 });
  // jib crane with a finished boiler on the hook
  const jx = -f * 2.55, jz = 2.05, jy = H(jx, jz); g.box(jx, jy - .3, jz, .5, .5, .5, C.stoneDark); K.beam(g, [jx, jy, jz], [jx, jy + 3.3, jz], .2, '#d9a636', 1); const tx = jx + f * 1.05, tz = jz + .5; K.beam(g, [jx - f * .1, jy + 3.15, jz - .03], [tx + f * .2, jy + 3.15, tz + .07], .16, '#d9a636', 1); K.beam(g, [jx, jy + 1.9, jz], [jx + f, jy + 3.1, jz + .37], .12, '#d9a636');
  K.beam(g, [tx, jy + 1.85, tz], [tx, jy + 3.1, tz], .06, DARK); boiler(g, tx, jy + 1.5, tz, .36, 1.1, 'x', paint); g.cyl(tx + f * .3, jy + 1.8, tz, .1, .16, .42, 6, C.steelDark);
  const cx = f * 1.65, cz = 2.45, cy = H(cx, cz); K.crate(g, cx, cz, .6, cy - .04, .2); gear(g, cx - f * .75, cy + .36, cz + .1, .42, C.steel, { n: 8 }); K.heap(g, f * 2.5, 2.35, .42, .5, C.coal, H(f * 2.5, 2.35));
} });

// Hall of the great engine: the rocking beam, copper cylinder and flywheel stand out front under the sky
ART.add('engineer-3', { age: 4, w: 6, d: 6, budget: 1400, draw(g, o) {
  const { r, H } = o, p = K.late(o), f = r() < .5 ? 1 : -1, paint = PAINT[Math.floor(r() * 3)], w = 4.5, d = 2.8, x = -f * .65, z = -1.5, Y = .3, h = 4.3, top = Y + h;
  K.at(g, x, 0, z, 0, () => {
    K.footing(g, o, w, d, Y, p.brickTrim); K.brick(g, w, Y, d, h, p, { bays: 3, bands: [0, .48] }); K.ledge(g, w, top - .1, d, p.brickTrim, .16, .24); K.vault(g, { y: top + .12, w: w - .1, d: d - .1, h: 2, n: 2, seg: 6, ribs: p.iron, lit: 4 });
    K.arch(g, 0, 0, Y, d / 2 + .04, 1.3, 2.1, { ring: p.brickTrim, color: p.iron, t: .16 }); K.wins(g, 2, d / 2 + .02, Y + .5, w, 3, .75, 1.35, p.brickTrim, { arch: 1 }); K.wins(g, 2, d / 2 + .02, Y + 2.5, w, 3, .75, 1.25, p.brickTrim, { arch: 1 });
    for (const q of [1, 3]) K.wins(g, q, w / 2 + .02, Y + 2.45, d, 2, .7, 1.35, p.brickTrim, { arch: 1 }); gear(g, 0, top + 2.1, -d / 2 - .04, .55, C.brass, { n: 8, t: .14 });
  });
  // plinth and the entablature on four columns
  const ez = 1.3, y = .5, py = 5.25; g.box(0, o.base, ez, 5.9, y - o.base, 2.1, p.brickTrim); g.box(0, o.base, ez, 6.04, .22 - o.base, 2.26, p.brickDark);
  for (const m of [-1, 1]) for (const q of [-1, 1]) { g.cyl(m * .5, y, ez + q * .5, .17, .12, 3.8, 6, p.iron, 0); g.box(m * .5, y, ez + q * .5, .42, .25, .42, C.brass) } g.box(0, y + 3.8, ez, 1.7, .26, 1.6, p.iron); g.box(0, y + 4.06, ez, 1.9, .1, 1.8, C.brass);
  for (const q of [-1, 1]) K.at(g, 0, 0, ez + q * .42, 0, () => K.face(g, [[-.5, y + 4.16, q * .06], [.5, y + 4.16, q * .06], [.16, py + .2, q * .06], [-.16, py + .2, q * .06]], p.iron, [0, 0, q])); K.beam(g, [0, py, ez - .62], [0, py, ez + .62], .26, C.brass, 1);
  // the great beam, caught mid-stroke
  const t = f * (.13 + r() * .06) * (r() < .5 ? 1 : -1), B = 2.35, R = (u, v) => [u * Math.cos(t) - v * Math.sin(t), u * Math.sin(t) + v * Math.cos(t)]; plate(g, 0, py, ez, [[-B, -.22], [0, -.62], [B, -.22], [B, .22], [0, .62], [-B, .22]].map(q => R(...q)), .36, paint, { rim: C.brass });
  const L = R(-f * 2.15, 0), M = R(f * 2.15, 0); for (const e of [L, M]) K.beam(g, [e[0], py + e[1], ez - .3], [e[0], py + e[1], ez + .3], .24, C.brass, 1);
  // cylinder and piston rod
  const cx = -f * 2.15; g.cyl(cx, y, ez, .72, .72, .2, 9, p.iron); g.cyl(cx, y + .2, ez, .58, .58, 1.9, 9, COPPER, 0); for (const q of [.75, 1.35]) g.cyl(cx, y + q, ez, .62, .62, .1, 9, C.brass, 0); g.cyl(cx, y + 2.1, ez, .7, .7, .14, 9, C.brass); g.cyl(cx, y + 2.24, ez, .36, .12, .25, 7, p.iron); K.beam(g, [cx, y + 2.3, ez], [L[0], py + L[1], ez], .13, C.steel);
  K.pipe(g, [[cx + f * .5, y + 1.8, ez - .3], [cx + f * .5, y + 1.8, ez - 1.35]], .22, COPPER); K.smoke(g, cx, y + 2.7, ez);
  // flywheel, crank and connecting rod
  const wx = f * 1.38, wy = y + 1.55, wz = ez + .55; K.spokes(g, wx, wy, wz, 1.48, paint, { n: 14, spokes: 4, t: .22 }); K.beam(g, [wx, wy, ez - .5], [wx, wy, wz], .2, C.steelDark); g.box(wx, y, ez - .5, .5, 1.6, .26, p.iron); const k = [wx + f * .5, wy + .2, ez]; K.beam(g, [wx, wy, ez], k, .2, C.brass, 1); K.beam(g, k, [M[0], py + M[1], ez], .15, C.steel);
  // boiler and smokestack at the side
  const bx = f * 2.38, bz = -.72; g.box(bx, o.base, bz, 1.1, .6 - o.base, 1.7, p.brickDark); boiler(g, bx, 1.02, bz, .5, 1.6, 'z'); K.stack(g, f * 2.3, -2.3, o.base, 11 + r() * 1, .56, p);
  railing(g, [-2.85, y, ez + .95], [-.1, y, ez + .95], 4, .55, p.iron);
} });

// A little portable engine, puffing away
ART.add('engineer-extra', { age: 4, w: 2, d: 2, budget: 220, draw(g, o) {
  const { r, H } = o, p = K.late(o), f = r() < .5 ? 1 : -1, paint = PAINT[Math.floor(r() * 3)];
  g.box(0, o.base, 0, 1.75, .3 - o.base, .95, p.brickDark); g.box(0, .3, 0, 1.85, .1, 1.05, p.brickTrim);
  K.log(g, f * .15, .98, -.08, 1.25, .34, 0, paint, C.steelDark, 8); K.log(g, f * .3, .98, -.08, .1, .375, 0, C.brass, C.brass, 8); g.box(f * .45, .4, -.08, .3, .4, .5, p.iron); g.box(-f * .52, .4, -.08, .52, 1.02, .72, COPPER); g.box(-f * .79, .56, -.08, .04, .34, .38, C.ember);
  g.cyl(f * .56, 1.24, -.08, .12, .11, .8, 6, C.steelDark, 0); g.cyl(f * .56, 2.04, -.08, .11, .22, .22, 6, C.brass); K.smoke(g, f * .56, 2.55, -.08);
  K.spokes(g, -f * .02, 1.02, .44, .5, C.brass, { n: 8, spokes: 2, t: .11 });
} });
}
