// Age 4: the industrialist. One firm growing from an office over a workshop to a headquarters. Each owner has a name, in gold, wherever it will fit.
{
const K = ART.K, C = K.C, PI = Math.PI, LOT = { age: 4, w: 6, d: 6, budget: 1400 }, DARK = '#46525c', SNOW = '#eef3f6';
// Gold letters built from bars, each a list of [x0, y0, x1, y1] in a unit square
const ABC = { A: [[0, 0, .5, 1], [.5, 1, 1, 0], [.22, .36, .78, .36]], C: [[0, 0, 0, 1], [0, 1, 1, 1], [0, 0, 1, 0]], E: [[0, 0, 0, 1], [0, 1, 1, 1], [0, .5, .8, .5], [0, 0, 1, 0]], F: [[0, 0, 0, 1], [0, 1, 1, 1], [0, .5, .8, .5]], H: [[0, 0, 0, 1], [1, 0, 1, 1], [0, .5, 1, .5]], L: [[0, 0, 0, 1], [0, 0, 1, 0]], N: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 1, 1, 0]], O: [[0, 0, 0, 1], [1, 0, 1, 1], [0, 1, 1, 1], [0, 0, 1, 0]], P: [[0, 0, 0, 1], [0, 1, 1, 1], [1, .45, 1, 1], [0, .45, 1, .45]], T: [[.5, 0, .5, 1], [0, 1, 1, 1]], V: [[0, 1, .5, 0], [.5, 0, 1, 1]], '&': [[1, 0, .15, .8], [.15, .8, .5, 1], [.5, 1, .75, .75], [.75, .75, 0, .25], [0, .25, .45, 0], [.45, 0, 1, .45]] };
const firm = o => { const l = ['HOLT', 'PELL', 'COLE', 'VANE', 'TOFT', 'HALE', 'LOPE'], v = o.b.v * 613.7; return l[Math.floor((v - Math.floor(v)) * l.length)] };
const text = (g, f, off, s, y, str, w, h, t, color = C.gold, gap = .5) => { const n = str.length, step = w * (1 + gap), x0 = s - (n - 1) * step / 2 - w / 2, a = t / 2; [...str].forEach((ch, i) => { for (const [p, q, u, v] of ABC[ch] || []) { const X = k => x0 + i * step + a + k * (w - t), Y = k => y + a + k * (h - t), e = p === u ? [0, a] : q === v ? [a, 0] : [0, 0]; K.strip(g, f, off, X(p) - e[0], Y(q) - e[1], X(u) + e[0], Y(v) + e[1], t, color) } }) };
// The firm's paint: polished granite, always richer than the brick
const looks = o => { const p = K.late(o); p.gran = { gold: '#7a3f3a', heath: '#3f4f5e', snow: '#3d5468', fen: '#5a3f45' }[o.S.clime] || '#54404a'; p.shine = K.shift(p.gran, 1.45); p.top = K.shift(p.slate, .82); return p };
const turn = (g, x, z, f, fn) => K.at(g, x, 0, z, f * PI / 2, fn);
// Window with a bar, pale ledge and sill; lit = 0 leaves it dark at night
const win = (g, f, s, y, off, w, h, p, { lit = 1, hood = 1 } = {}) => { g.win(f, s, y, off, w, h, p.brickTrim, lit); if (!lit) K.strip(g, f, off + .05, s - w / 2, y + h / 2, s + w / 2, y + h / 2, h, DARK); K.strip(g, f, off + .07, s, y, s, y + h, .05, p.iron); K.strip(g, f, off + .07, s - w / 2, y + h * .6, s + w / 2, y + h * .6, .05, p.iron); if (hood) K.block(g, [...K.on(f, s, y + h + .15, off + .08)], f % 2 ? [0, 0, w / 2 + .16] : [w / 2 + .16, 0, 0], [0, .06, 0], f % 2 ? [.08, 0, 0] : [0, 0, .08], p.brickTrim, 'V') };
// Dormer on a mansard whose foot is at local z = off, y
const dormer = (g, x, off, y, w, h, p, lit = 1) => { const z = off + .02, a = w / 2 + .14, L = 1, t = y + h; K.block(g, [x, y + h / 2, z - L / 2], [w / 2, 0, 0], [0, h / 2, 0], [0, 0, L / 2], p.brickTrim, 'vVN'); g.win(0, x, y + .16, z + .01, w * .56, h - .28, p.iron, lit); if (!lit) K.strip(g, 0, z + .05, x - w * .28, y + h / 2 + .02, x + w * .28, y + h / 2 + .02, h - .28, DARK); K.face(g, [[x - a, t, z + .08], [x + a, t, z + .08], [x, t + w * .55, z + .08]], p.brickTrim, [0, 0, 1]); for (const m of [-1, 1]) K.face(g, [[x + m * a, t, z + .1], [x, t + w * .55, z + .1], [x, t + w * .55, z - L], [x + m * a, t, z - L]], K.snow ? SNOW : p.top, [m, 1, 0]) };
// Iron cresting along a line: a rail and a row of spikes seen from both sides
const crest = (g, a, b, y, n, color) => { K.beam(g, [a[0], y + .1, a[1]], [b[0], y + .1, b[1]], .07, color); for (let i = 0; i < n; i++) { const P = t => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], l = P((i + .28) / n), r = P((i + .72) / n), c = P((i + .5) / n), T = [[l[0], y, l[1]], [r[0], y, r[1]], [c[0], y + .42, c[1]]]; g.tri(T[0], T[1], T[2], color); g.tri(T[1], T[0], T[2], color) } };
const crestRound = (g, w, d, y, color) => { const a = w / 2, b = d / 2, nw = Math.round(w / .5), nd = Math.round(d / .5); crest(g, [-a, b], [a, b], y, nw, color); crest(g, [a, b], [a, -b], y, nd, color); crest(g, [a, -b], [-a, -b], y, nw, color); crest(g, [-a, -b], [-a, b], y, nd, color) };
// Flat cog standing up, facing +z and seen from both sides: the firm's badge
const cog = (g, x, y, z, r, color, hub, n = 8) => { K.log(g, x, y, z, .12, r, 1, color, color, n); for (let i = 0; i < n; i++) { const a = (i + .5) / n * 2 * PI, u = Math.cos(a), v = Math.sin(a), q = r * 1.08; K.block(g, [x + u * q, y + v * q, z], [-v * r * .17, u * r * .17, 0], [u * r * .17, v * r * .17, 0], [0, 0, .055], color, 'V') } K.log(g, x, y, z, .18, r * .42, 1, hub, hub, 6) };
const pots = (g, x, z, y, top, p, along) => { g.box(x, y, z, along ? .5 : .85, top - y, along ? .85 : .5, p.brick); g.box(x, top, z, along ? .64 : 1, .14, along ? 1 : .64, p.brickTrim); for (const m of [-.22, .22]) { const X = along ? x : x + m, Z = along ? z + m : z; g.cyl(X, top + .14, Z, .13, .1, .34, 6, C.clay) } K.smoke(g, along ? x : x + .22, top + .6, along ? z + .22 : z) };
const tub = (g, o, x, z, s = 1) => { const y = o.H(x, z); g.box(x, y - .2, z, .42 * s, .55 * s, .42 * s, o.wood); g.cyl(x, y + .35 * s, z, .33 * s, 0, 1.1 * s, 6, C.leafDark) };
const steps = (g, o, x, z, w, n, top, h) => { for (let i = 0; i < n; i++) g.box(x, o.base, z + i * .26, w + i * .24, top * (n - i) / (n + .3) - o.base, .3, h) };

ART.add('industrialist-1', { ...LOT, draw(g, o) {
  const p = looks(o), name = firm(o), W = 5.2, D = 3.7, z = -.95, f = D / 2, y1 = 2.45, OW = 3.3, ox = -.95, y2 = 4.65, doors = pick(o.r, [p.iron, o.tint, p.iron]);
  K.at(g, 0, 0, z, 0, () => {
    K.footing(g, o, W, D, .22); K.brick(g, W, .2, D, y1 - .2, p, { bays: 3, bands: [.05, 1] });
    // workshop: a wide lit arch with its painted doors thrown open, and a great cog under repair just inside
    K.arch(g, 0, -1.3, .22, f + .03, 1.7, 1.85, { ring: p.brickTrim, t: .16, seg: 6 }); for (const m of [-1, 1]) K.at(g, -1.3 + m * .9, 0, f + .05, m * .55, () => { g.box(m * .33, .22, .05, .66, 1.45, .09, doors); K.strip(g, 0, .12, m * .33 - .28, .4, m * .33 + .28, 1.5, .09, p.brickTrim) });
    // sawtooth roof over the machines
    K.sawtooth(g, { x: 1.65, y: y1, w: 1.9, d: D, h: .95, n: 2, color: p.slate, wall: p.brick, frame: p.iron });
    win(g, 0, 1.75, .7, f + .03, .7, .8, p, { hood: 0 }); for (const s of [-.85, .85]) win(g, 1, s, .85, W / 2 + .03, .8, .95, p); win(g, 2, -1.4, .85, f + .03, .8, .95, p); win(g, 2, 1.4, .85, f + .03, .8, .95, p, { lit: 0 }); win(g, 3, 0, .85, W / 2 + .03, .8, .95, p);
  });
  // the office upstairs: neat stucco-pale walls, granite corners, a mansard far too grand for it
  K.at(g, ox, 0, z + .12, 0, () => { const d = D + .24, F = d / 2;
    g.box(0, y1, 0, OW, y2 - y1, d, p.brickTrim); K.ledge(g, OW, y1, d, p.gran, .07, .16); for (const e of [0, 1, 2, 3]) { const L = (e % 2 ? d : OW) / 2; for (const m of [-1, 1]) K.strip(g, e, (e % 2 ? OW : d) / 2 + .03, m * (L - .13), y1 + .16, m * (L - .13), y2, .26, p.brick) }
    for (const s of [-1.02, -.2]) { g.win(0, s, 2.98, F, .52, .9, p.gran); K.strip(g, 0, F + .07, s, 2.98, s, 3.88, .05, p.gran) } g.win(1, 0, 3.7, OW / 2 + .02, .8, .6, p.gran); for (const s of [-.9, .9]) g.win(2, s, 3, F, .52, .9, p.gran, 1); for (const s of [-.9, .9]) g.win(3, s, 3, OW / 2, .52, .9, p.gran, 1);
    g.box(1.02, y1 + .16, F + .02, .62, 1.36, .08, doors); K.strip(g, 0, F + .08, .84, 3.55, 1.2, 3.55, .32, C.gold);
    g.box(0, 4.12, F + .03, OW - .06, .5, .1, p.gran); text(g, 0, F + .11, 0, 4.21, name + ' & CO', .22, .33, .07);
    K.ledge(g, OW, y2, d, p.gran, .14, .14); K.mansard(g, { y: y2 + .12, w: OW, d, h: 1.35, color: p.slate, trim: p.top, inset: .6 }); crestRound(g, OW - 1.3, d - 1.3, y2 + 1.55, p.iron);
    dormer(g, -.62, F, y2 + .25, .72, .78, p); dormer(g, .62, F, y2 + .25, .72, .78, p); for (const e of [1, 3]) turn(g, 0, 0, e, () => dormer(g, 0, OW / 2, y2 + .25, .72, .78, p, 0)); turn(g, 0, 0, 2, () => dormer(g, 0, F, y2 + .25, .72, .78, p, 0));
    pots(g, -OW / 2 + .5, -1.05, y2, 7, p, 1);
  });
  // iron stair up the front to the office door
  const zs = 1.42, yb = o.H(2.5, zs), P = t => [lerp(2.62, .72, t), lerp(yb, y1, t)]; for (const m of [-.32, .32]) { K.beam(g, [...P(0), zs + m], [...P(1), zs + m], .1, p.iron); } for (let i = 0; i < 9; i++) { const q = P((i + .6) / 9.4); g.box(q[0], q[1], zs, .26, .06, .62, C.steel) }
  g.box(.2, y1 - .04, zs, 1.15, .1, .74, p.iron); K.beam(g, [-.32, y1 + .75, zs + .34], [.72, y1 + .75, zs + .34], .07, C.brass); K.beam(g, [2.62, yb + .8, zs + .34], [.72, y1 + .75, zs + .34], .07, C.brass); K.beam(g, [-.32, y1 + .75, zs + .34], [-.32, y1 + .75, 1.05], .07, C.brass); for (const t of [0, .5, 1]) { const q = P(t); K.beam(g, [q[0], q[1], zs + .34], [q[0], q[1] + .78, zs + .34], .07, p.iron) } K.beam(g, [-.32, o.base, zs + .34], [-.32, y1 + .75, zs + .34], .09, p.iron); K.beam(g, [.72, o.base, zs + .34], [.72, y1, zs + .34], .09, p.iron);
  // yard: a cog waiting for delivery, crates and the firm's hanging badge
  K.beam(g, [-2.35, 3.05, 1], [-2.35, 3.05, 1.75], .08, p.iron, 1); K.at(g, -2.35, 0, 1.55, PI / 2, () => cog(g, 0, 2.68, 0, .26, C.gold, p.gran));
  const h = o.H(-2.3, 2.3); g.box(-2.2, h - .2, 2.3, 1.05, .42, .8, C.plank); K.at(g, -2.2, h, 2.3, .35, () => cog(g, 0, .76, 0, .48, C.brass, C.steelDark));
  K.crate(g, 1.5, 2.45, .55, o.H(1.5, 2.45) - .06, .2); K.crate(g, 2.15, 2.4, .62, o.H(2.15, 2.4) - .06, -.1); K.crate(g, 1.9, 2.4, .42, o.H(2.15, 2.4) + .5, .5);
} });

ART.add('industrialist-2', { ...LOT, draw(g, o) {
  const p = looks(o), name = firm(o), W = 5.2, D = 4, z = -.75, f = D / 2, yg = 2.25, y2 = 5.55, n = 3;
  K.at(g, 0, 0, z, 0, () => {
    K.footing(g, o, W + .1, D + .1, .3, p.gran); g.box(0, .3, 0, W, yg - .3, D, p.brickTrim); for (const e of [0, 1, 2, 3]) for (const y of [.75, 1.25, 1.75]) K.strip(g, e, (e % 2 ? W : D) / 2 + .02, -(e % 2 ? D : W) / 2, y, (e % 2 ? D : W) / 2, y, .06, K.shift(p.brickTrim, .76));
    K.at(g, 0, 0, 0, 0, () => g.box(0, yg, 0, W - .1, y2 - yg, D - .1, p.brick)); K.ledge(g, W, yg, D, p.brickTrim, .1, .16);
    const w = W - .1, d = D - .1, F = d / 2, S = w / 2; K.quoins(g, w, yg + .16, d, y2 - yg - .7, p.brickTrim, [0, 1, 2, 3]);
    for (const s of [-1.75, 1.75]) { K.arch(g, 0, s, .8, f + .02, .95, 1.25, { ring: p.gran, bar: p.iron }); win(g, 0, s, 2.75, F, .74, .85, p); win(g, 0, s, 4.05, F, .74, .72, p, { lit: s < 0 }) }
    K.arch(g, 0, 0, yg + .14, F + .02, .95, 1.35, { ring: p.brickTrim, bar: p.iron }); win(g, 0, 0, 4.05, F, .8, .72, p);
    for (const e of [1, 3]) for (const s of [-.95, .95]) { win(g, e, s, 2.75, S, .66, .85, p, { lit: e === 1 && s < 0 }); win(g, e, s, 4.05, S, .66, .72, p, { lit: 0 }); K.arch(g, e, s, .8, W / 2 + .02, .75, 1.15, { ring: p.gran, color: DARK }) }
    for (const s of [-1.6, 0, 1.6]) { win(g, 2, s, 2.75, F, .7, .85, p, { lit: !s, hood: 0 }); win(g, 2, s, 4.05, F, .7, .72, p, { lit: s > 0, hood: 0 }) } g.box(0, .3, -f - .02, .9, 1.5, .1, p.iron); g.box(0, o.base, -f - .2, 1.2, .28 - o.base, .34, p.brickTrim);
    // the name along the top, in gold on granite
    g.box(0, 4.97, 0, w + .14, .58, d + .14, p.gran); text(g, 0, F + .1, 0, 5.07, name + ' & CO', .34, .4, .085, C.gold, .55);
    g.box(0, y2, 0, W + .5, .14, D + .5, p.brickTrim); g.box(0, y2 + .14, 0, W + .2, .12, D + .2, p.brickTrim);
    const ym = y2 + .24; K.mansard(g, { y: ym, w: W, d: D, h: 1.5, color: p.slate, trim: p.top, inset: .72 }); crestRound(g, W - 1.55, D - 1.55, ym + 1.6, C.brass);
    for (const s of [-1.6, 1.6]) dormer(g, s, f, ym + .1, .8, .85, p); turn(g, 0, 0, 2, () => { for (const s of [-1.1, 1.1]) dormer(g, s, f, ym + .1, .8, .85, p, 0) }); for (const e of [1, 3]) turn(g, 0, 0, e, () => dormer(g, 0, W / 2, ym + .1, .8, .85, p, 0));
    // clock gable breaking the roof line, a gold cog round its face
    K.block(g, [0, ym + .62, f - .4], [.72, 0, 0], [0, .62, 0], [0, 0, .52], p.brick, 'VN'); K.pediment(g, 0, ym + 1.3, f + .14, 1.5, .55, 1.05, p.brick, p.brickTrim); cog(g, 0, ym + .64, f + .15, .4, C.gold, C.gold, 8); K.log(g, 0, ym + .64, f + .2, .1, .32, 1, C.marble, C.marble, 8); K.strip(g, 0, f + .27, 0, ym + .64, 0, ym + .88, .06, C.ink); K.strip(g, 0, f + .27, 0, ym + .64, .17, ym + .7, .06, C.ink);
    for (const m of [-1, 1]) pots(g, m * (W / 2 - .35), -.75, y2 + .1, 8.15, p, 1);
  });
  // porch of polished columns carrying a balcony
  const zf = z + f; g.box(0, o.base, zf + .45, 2.2, .3 - o.base, .95, p.brickTrim); steps(g, o, 0, zf + 1.05, 2, 2, .3, p.brickTrim); for (const m of [-.78, .78]) { K.column(g, m, .3, zf + .62, 1.75, .17, p.shine, 7) } g.box(0, 2.05, zf + .43, 2.05, .24, .82, p.gran); g.box(0, 2.29, zf + .43, 2.2, .1, .92, p.brickTrim);
  K.at(g, 0, 0, zf + .02, 0, () => { K.arch(g, 0, 0, .3, 0, 1, 1.6, { ring: p.gran }); K.strip(g, 0, .08, 0, .3, 0, 1.45, .9, p.iron); K.strip(g, 0, .1, 0, .3, 0, 1.45, .05, C.brass); for (const m of [-.12, .12]) K.strip(g, 0, .1, m, .8, m, 1, .06, C.gold) });
  for (const [a, b] of [[[-1.02, zf + .82], [1.02, zf + .82]], [[-1.02, zf + .82], [-1.02, zf + .1]], [[1.02, zf + .82], [1.02, zf + .1]]]) K.beam(g, [a[0], 2.85, a[1]], [b[0], 2.85, b[1]], .08, C.brass); for (const x of [-1.02, -.34, .34, 1.02]) K.beam(g, [x, 2.39, zf + .82], [x, 2.85, zf + .82], .07, p.iron);
  // house flag over the door
  K.beam(g, [0, 2.8, zf + .8], [0, 4.1, 2.75], .07, C.brass, 1); { const a = [0, 4.05, 2.72], b = [0, 3.35, zf + 1.09], c = [.75, 3.2, zf + 1.25], d = [.75, 3.88, 2.85]; for (const q of [[a, b, c, d], [d, c, b, a]]) g.quad(...q, o.tint) }
  for (const m of [-1, 1]) { tub(g, o, m * 1.55, 2.3); const x = m * 2.25; for (const q of [-.5, 0, .5]) { const y = o.H(x + q, 2.75); K.beam(g, [x + q, y - .15, 2.75], [x + q, y + .7, 2.75], .08, p.iron, 1) } for (const k of [.25, .6]) K.beam(g, [x - .5, o.H(x - .5, 2.75) + k, 2.75], [x + .5, o.H(x + .5, 2.75) + k, 2.75], .06, p.iron) }
} });

ART.add('industrialist-3', { ...LOT, draw(g, o) {
  const p = looks(o), name = firm(o), W = 4.9, D = 4.7, cx = -.4, cz = -.45, S = W / 2, F = D / 2, yg = 2.3, y2 = 5.7, tx = 1.62, tz = 1.6, R = 1.32, A = R * Math.cos(PI / 8);
  const oct = (y, r, r1, h, c, top = 1) => K.at(g, tx, 0, tz, PI / 8, () => g.cyl(0, y, 0, r, r1, h, 8, c, top)), facet = (k, fn) => K.at(g, tx, 0, tz, k * PI / 4, fn);
  K.at(g, cx, 0, cz, 0, () => {
    // polished granite below, brick above
    K.footing(g, o, W + .06, D + .06, .35, p.brickTrim); g.box(0, .35, 0, W, yg - .35, D, p.gran); g.box(0, yg, 0, W - .08, y2 - yg, D - .08, p.brick); K.ledge(g, W, yg, D, p.brickTrim, .1, .18); K.ledge(g, W - .08, 4.02, D - .08, p.brickTrim, .05, .1);
    const w = S - .04, d = F - .04;
    for (const s of [-1.55, -.1]) { K.arch(g, 0, s, .55, F + .01, 1.02, 1.5, { ring: p.shine, bar: C.brass, t: .1 }) } for (const s of [-1.62, -.62, .3]) { win(g, 0, s, 2.75, d, .6, .95, p, { hood: 0, lit: s !== -.62 }); win(g, 0, s, 4.42, d, .6, .85, p, { lit: s === -.62 }) }
    // right side runs back from the tower, left side and back are plainer
    for (const s of [.15, 1.55]) { K.arch(g, 1, s, .55, S + .01, 1, 1.5, { ring: p.shine, bar: C.brass, t: .1 }); win(g, 1, s, 2.75, w, .7, .95, p, { hood: 0, lit: s > 1 }); win(g, 1, s, 4.42, w, .7, .85, p, { lit: s < 1 }) }
    for (const s of [-1.45, 0, 1.45]) { win(g, 3, s, 2.75, w, .66, .95, p, { hood: 0, lit: s < 0 }); win(g, 3, s, 4.42, w, .66, .85, p, { hood: 0, lit: s > 0 }) } K.arch(g, 3, 0, .55, S + .01, 1.02, 1.5, { ring: p.shine, color: DARK, t: .1 });
    for (const s of [-1.5, 1.5]) { win(g, 2, s, 2.75, d, .66, .95, p, { hood: 0, lit: s > 0 }); win(g, 2, s, 4.42, d, .66, .85, p, { hood: 0, lit: s < 0 }) } g.box(0, .35, -F - .02, 1.5, 1.5, .1, p.iron); K.strip(g, 2, F + .09, 0, .35, 0, 1.85, .06, C.brass); K.quoins(g, W - .08, yg + .18, D - .08, y2 - yg - .2, p.brickTrim, [2, 3]);
    g.box(0, y2, 0, W + .4, .16, D + .4, p.brickTrim); g.box(0, y2 + .16, 0, W + .14, .12, D + .14, p.gran);
    const ym = y2 + .27; K.mansard(g, { y: ym, w: W, d: D, h: 1.4, color: p.slate, trim: p.top, inset: .75 });
    for (const s of [-1.5, -.2]) dormer(g, s, F, ym + .08, .78, .82, p); turn(g, 0, 0, 1, () => { for (const s of [.2, 1.45]) dormer(g, s, S, ym + .08, .78, .82, p, s < 1) }); turn(g, 0, 0, 2, () => { for (const s of [-1.2, 1.2]) dormer(g, s, F, ym + .08, .78, .82, p, 0) }); turn(g, 0, 0, 3, () => { for (const s of [-1.2, 1.2]) dormer(g, s, S, ym + .08, .78, .82, p, 0) });
    // the owner's name against the sky, readable from the front and the back
    const yt = ym + 1.5, zl = F - 1.1; for (const m of [-1.75, .55]) K.beam(g, [m, yt - .1, zl], [m, yt + .3, zl], .09, p.iron); K.beam(g, [-1.95, yt + .24, zl], [.75, yt + .24, zl], .1, p.iron, 1); text(g, 0, zl + .04, -.6, yt + .29, name, .52, .88, .15, C.gold, .3); text(g, 2, -zl + .04, .6, yt + .29, name, .52, .88, .15, C.brass, .3); for (const m of [-1.6, .4]) K.beam(g, [m, yt, zl - .8], [m, yt + .3, zl], .07, p.iron);
    pots(g, -S + .55, -1.5, y2 + .1, 8.35, p, 1); pots(g, S - .55, -1.5, y2 + .1, 8.35, p, 1);
  });
  // corner tower: door, tall windows, clock room and a copper dome with a gold cog on top
  oct(o.base, R + .08, R + .08, .35 - o.base, p.brickTrim); oct(.35, R, R, yg - .35, p.gran, 0); oct(yg, R + .12, R + .12, .18, p.brickTrim); oct(yg + .18, R - .03, R - .03, y2 + .1 - yg - .18, p.brick, 0); oct(4.02, R + .06, R + .06, .1, p.brickTrim, 0);
  oct(y2 + .1, R + .2, R + .2, .2, p.brickTrim); oct(y2 + .3, R - .1, R - .1, 1.15, p.brickTrim, 0); oct(y2 + 1.45, R + .16, R + .16, .16, p.gran);
  for (const k of [-1, 0, 1, 2, 3]) facet(k, () => { if (k > -1 && k < 3) { K.arch(g, 0, 0, 2.72, A - .02, .56, 1.15, { ring: p.brickTrim, bar: p.iron, t: .09, seg: 4 }); win(g, 0, 0, 4.42, A - .02, .5, .85, p, { hood: 0, lit: k !== 1 }) } if (k % 2 === 0) { K.face(g, Array.from({ length: 10 }, (_, i) => [Math.cos(i / 10 * 2 * PI) * .45, y2 + .87 + Math.sin(i / 10 * 2 * PI) * .45, A - .06]), C.gold, [0, 0, 1]); K.face(g, Array.from({ length: 10 }, (_, i) => [Math.cos(i / 10 * 2 * PI) * .36, y2 + .87 + Math.sin(i / 10 * 2 * PI) * .36, A - .03]), C.marble, [0, 0, 1]); K.strip(g, 0, A, 0, y2 + .85, 0, y2 + 1.15, .06, C.ink); K.strip(g, 0, A, 0, y2 + .87, .2, y2 + .95, .06, C.ink) } else K.arch(g, 0, 0, y2 + .45, A - .11, .46, .85, { ring: p.brick, t: .08, seg: 4 }) });
  const yd = y2 + 1.6; K.at(g, tx, 0, tz, PI / 8, () => K.dome(g, 0, yd, 0, R + .02, 1.5, C.copper, { n: 8, seg: 4, ribs: C.gold })); g.cyl(tx, yd + 1.42, tz, .26, .2, .3, 6, C.marble); K.at(g, tx, 0, tz, PI / 4, () => cog(g, 0, yd + 2.12, 0, .36, C.gold, p.gran));
  // the front door faces both streets, under a brass and glass canopy
  facet(1, () => { K.arch(g, 0, 0, .35, A + .01, .84, 1.6, { ring: C.gold, t: .08 }); K.strip(g, 0, A + .08, 0, .35, 0, 1.4, .72, p.iron); K.strip(g, 0, A + .1, 0, .35, 0, 1.4, .05, C.brass); K.block(g, [0, 2.12, A + .3], [.62, 0, 0], [0, .04, 0], [0, -.1, .32], C.brass); g.box(0, o.base, A + .08, 1.1, .24 - o.base, .5, p.brickTrim); g.box(0, o.base, A + .28, 1.25, .12 - o.base, .5, p.brickTrim) });
  for (const x of [-2.5, -1.2]) tub(g, o, x, 2.45, .9); { const x = -.1, z = 2.45, y = o.H(x, z); K.beam(g, [x, y - .2, z], [x, y + 1.5, z], .1, p.iron); g.box(x, y + 1.5, z, .28, .32, .28, C.flame); g.box(x, y + 1.82, z, .38, .1, .38, p.iron) }
} });

// The founder, in bronze, top hat and all, looking over the street
ART.add('industrialist-extra', { age: 4, w: 2, d: 2, budget: 220, draw(g, o) {
  const p = looks(o), B = '#a8743c', H = '#8a5c2e';
  g.box(0, o.base, 0, 1.5, .18 - o.base, 1.5, p.brickTrim); g.box(0, .18, 0, .92, .16, .92, p.shine); g.box(0, .34, 0, .74, .9, .74, p.gran); g.box(0, 1.24, 0, .88, .12, .88, p.shine);
  text(g, 0, .39, 0, .68, firm(o), .12, .24, .045); 
  for (const m of [-.11, .11]) K.block(g, [m, 1.58, 0], [.085, 0, 0], [0, .24, 0], [0, 0, .1], H, 'vV'); g.cyl(0, 1.72, 0, .27, .2, .32, 7, B, 0); g.cyl(0, 2.04, 0, .2, .25, .32, 7, B); g.cyl(0, 2.34, 0, .13, .13, .24, 6, B, 0); g.cyl(0, 2.56, 0, .24, .24, .05, 7, H); g.cyl(0, 2.61, 0, .15, .17, .3, 7, H);
  K.beam(g, [.24, 2.28, 0], [.4, 1.98, .1], .11, B); K.beam(g, [.4, 1.98, .1], [.36, 1.98, .32], .1, B, 1); K.beam(g, [.36, 2.04, .32], [.4, 1.36, .36], .05, C.gold); K.beam(g, [-.23, 2.28, 0], [-.4, 2.02, -.02], .11, B); K.beam(g, [-.4, 2.02, -.02], [-.2, 1.88, .15], .1, B, 1); K.strip(g, 0, .245, -.13, 2.12, .13, 2.06, .05, C.gold);
} });
}
