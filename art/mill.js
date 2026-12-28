// The Millers: tower mill, bakehouse, storehouse, and their yard clutter. Every lot is 4.4 × 4.4.
// The mill's sails are a separate mesh: the piece sets o.b.sails = { y, z } (the hub) and the game spins ART.sails there.
{
const K = ART.K, C = K.C, TAU = Math.PI * 2, FLOUR = '#efe7d6', LOAF = '#d08a3c', DARK = '#33261f', BOARD = '#a98459';
// Draw at ground level at a spot in the yard, sunk a touch so slopes never show a gap
const yard = (g, o, x, z, a, f) => K.at(g, x, o.H(x, z) - .04, z, a, f);
// A flat filled rectangle on a wall, centred on s, from y0 to y1
const panel = (g, f, off, s, w, y0, y1, h) => K.strip(g, f, off, s - w / 2, (y0 + y1) / 2, s + w / 2, (y0 + y1) / 2, y1 - y0, h);
// A millstone standing on its edge, leaning back; its face looks to +z
const millstone = (g, r, t, lean, h, n = 10) => {
  const c = Math.cos(lean), s = Math.sin(lean), P = (a, k, q) => { const u = Math.cos(a) * r * q, v = Math.sin(a) * r * q + r; return [u, v * c + k * s, -v * s + k * c] };
  for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU; g.quad(P(a, t, 1), P(a, 0, 1), P(b, 0, 1), P(b, t, 1), h); if (i && i < n - 1) g.tri(P(0, t, 1), P(a, t, 1), P(b, t, 1), '#d3cabb') }
  g.quad(...[.25, .5, .75, 1].map(k => P(k * TAU + .785, t + .02, .26)), DARK);
};
// Tilted roof slab from the high edge (x0, y0) to the low edge (x1, y1), running along z
const leanTo = (g, x0, y0, x1, y1, z, L, t, h) => { const l = Math.hypot(x1 - x0, y1 - y0), u = [(x1 - x0) / l, (y1 - y0) / l], n = [-u[1], u[0]]; for (let i = 0; i < 2; i++) { const k = (i + .5) / 2 * l, v = t / 2 + i * .04; K.shade(g, i ? .93 : 1.03, () => K.block(g, [x0 + u[0] * k + n[0] * v, y0 + u[1] * k + n[1] * v, z], [u[0] * (l / 4 + .03), u[1] * (l / 4 + .03), 0], [n[0] * t / 2, n[1] * t / 2, 0], [0, 0, L / 2], h, 'V')) } };
// A plump sack with a tied neck
const sack = (g, x, z, y = 0, s = 1, h = C.sack) => { g.cyl(x, y, z, .19 * s, .25 * s, .26 * s, 5, h, 0); g.cyl(x, y + .26 * s, z, .25 * s, .06 * s, .17 * s, 5, h, 0); K.shade(g, .9, () => g.cyl(x, y + .42 * s, z, .06 * s, .12 * s, .1 * s, 5, h)) };
const loaf = (g, x, y, z, s = 1, h = LOAF) => g.cyl(x, y, z, .14 * s, .07 * s, .13 * s, 6, h);

// Four lattice sails round the origin, facing +z, good from both sides. The hub's shaft runs back to meet the cap.
ART.sails = (g, o) => {
  const R = 3.15, wood = o.wood, rail = BOARD;
  for (let i = 0; i < 4; i++) {
    const a = i * TAU / 4 + .4, c = Math.cos(a), s = Math.sin(a), P = (u, v, z) => [u * c - v * s, u * s + v * c, z];
    const flat = (x0, y0, x1, y1, z, h) => { g.quad(P(x0, y0, z), P(x1, y0, z), P(x1, y1, z), P(x0, y1, z), h); g.quad(P(x1, y0, -z), P(x0, y0, -z), P(x0, y1, -z), P(x1, y1, -z), h) };
    K.beam(g, P(0, .1, 0), P(0, R + .05, 0), .15, wood);
    flat(.05, .85, .84, R - .5, .012, '#fbf3e2');
    flat(.8, .8, .88, R, .055, rail); flat(-.32, .8, -.25, R, .055, rail);
    for (let k = 0; k < 5; k++) { const y = .83 + k * (R - .87) / 4; flat(-.32, y - .035, .88, y + .035, .045, rail) }
  }
  const n = 6, q = (i, z, r) => [Math.cos(i / n * TAU) * r, Math.sin(i / n * TAU) * r, z];
  for (let i = 0; i < n; i++) { g.quad(q(i, .2, .24), q(i, -.2, .24), q(i + 1, -.2, .24), q(i + 1, .2, .24), wood); g.tri([0, 0, .34], q(i, .2, .24), q(i + 1, .2, .24), C.iron) }
};

const HUB = { y: 6.5, z: 1.98 };
const towerMill = (g, o) => {
  const H = 6, R0 = 1.72, R1 = 1.2, N = 10, rad = y => R0 + (R1 - R0) * y / H, flat = Math.cos(Math.PI / N), side = o.r() < .5 ? -1 : 1, GY = 1.55, GR = 2.12;
  o.b.sails = { y: HUB.y, z: HUB.z };
  const band = (y, h, e, c) => g.cyl(0, y, 0, rad(y) + e, rad(y) + e, h, N, c);
  { // ten sides, a flat one to the front and back
    g.cyl(0, o.base, 0, R0 + .2, R0 + .2, .22 - o.base, N, C.stoneDark); g.cyl(0, .2, 0, R0 + .06, rad(1) + .04, .8, N, o.stone, 0);
    g.cyl(0, 1, 0, rad(1), R1, H - 1, N, o.wall, 0); band(3.75, .13, .06, o.stone);
    // the reefing stage
    g.cyl(0, GY - .12, 0, GR, GR, .12, N, C.plank);
    for (let i = 0; i < N; i++) { const a = i / N * TAU, b = (i + 1) / N * TAU, p = (t, r, y) => [Math.cos(t) * r, y, Math.sin(t) * r], r = GR - .06;
      if (i % 2) K.beam(g, p(a, rad(.7), .75), p(a, GR - .14, GY - .08), .12, o.wood);
      K.beam(g, p(a, r, GY), p(a, r, GY + .62), .08, o.wood); K.beam(g, p(a, r, GY + .6), p(b, r, GY + .6), .08, o.wood) }
    // the layered cap
    const ring = [[1.6, 1.62, 1.14, .6], [1.24, 1.26, .84, .5], [.92, .94, .46, .5], [.54, .56, .06, .5]]; let y = H + .06;
    ring.forEach(([a, b, c, h], i) => K.shade(g, i % 2 ? .9 : 1.04, () => { g.cyl(0, y, 0, a, b, .13, N, o.thatch, 0); g.cyl(0, y + .13, 0, b, c, h, N, o.thatch, 0); y += h - .04 }));
  }
  // cap top: a bound knob and a weather vane in the site's colour
  g.cyl(0, 7.98, 0, .2, .12, .24, 6, C.thatchDark); K.beam(g, [0, 8.1, 0], [0, 8.75, 0], .06, C.iron);
  g.quad([.03, 8.42, 0], [.5, 8.5, 0], [.5, 8.62, 0], [.03, 8.72, 0], o.accent); g.quad([.03, 8.72, 0], [.5, 8.62, 0], [.5, 8.5, 0], [.03, 8.42, 0], o.accent);
  // the boarded breast the windshaft comes out of
  g.box(0, H + .06, R1 + .08, 1.05, .82, .66, BOARD); g.box(0, H + .86, R1 + .1, 1.2, .1, .8, o.wood); K.beam(g, [0, HUB.y, R1 + .2], [0, HUB.y, HUB.z - .1], .26, o.wood);
  // tail pole down the back to a wheel that runs round the stage
  K.beam(g, [0, H + .06, -R1 - .16], [0, GY + .22, -1.84], .14, o.wood); for (const m of [-1, 1]) K.beam(g, [m * .7, H + .02, -R1 - .02], [0, 3.1, -1.7], .08, o.wood);
  K.wheel(g, .1, GY + .22, -1.84, .22, 0, o.wood);
  // door in a stone surround, windows climbing round the tower
  K.at(g, 0, 0, R0 * flat, 0, () => { g.box(0, 0, 0, .96, 1.32, .26, C.stoneDark); g.box(0, o.base, .3, 1, .14 - o.base, .5, o.stone); K.at(g, 0, .14, 0, 0, () => g.door(0, 0, .12, o.accent)) });
  for (const [y, i] of [[2.75, 1], [2.75, 6], [4.55, 0], [4.55, 3], [4.55, 7]]) K.at(g, 0, 0, 0, i * TAU / N, () => g.win(0, 0, y, rad(y) * flat + .01, .32, .48, o.wood));
  // sacks of flour by the door, a worn millstone against the wall
  yard(g, o, side * .85, 2.0, 0, () => sack(g, 0, 0, 0, 1.1, FLOUR)); 
  yard(g, o, -side * 1.25, 1.72, -side * .62, () => millstone(g, .46, .17, .2, o.stone, 9));
};
ART.add('mill-1', { age: 1, w: 4.4, d: 4.4, budget: 700, draw: towerMill });
ART.add('mill-1-preview', { age: 1, w: 4.4, d: 4.4, budget: 900, draw(g, o) { towerMill(g, o); K.at(g, 0, HUB.y, HUB.z, 0, () => ART.sails(g, o)) } });

ART.add('mill-2', { age: 1, w: 4.4, d: 4.4, budget: 800, draw(g, o) {
  const w = 2.7, d = 2.5, H = 1.85, cx = -.74, cz = -.42, f = d / 2, sacks = o.r() < .5, top = .2 + H;
  K.at(g, cx, 0, cz, 0, () => {
    K.footing(g, o, w, d, .2); K.framed(g, w, .2, d, H, o.wall, o.wood, { studs: 1.3 });
    K.roof(g, { y: top, w, d, h: 1.75, ridge: 'x', ...o.lo, wall: o.wall, wood: o.wood, over: .3, gable: .16 });
    // door, and the shop window: top shutter propped as an awning, bottom one let down as the counter
    K.at(g, 0, .2, 0, 0, () => g.door(0, -.85, f + .04, o.accent)); g.box(-.85, o.base, f + .3, .8, .13 - o.base, .5, o.stone);
    g.win(0, .42, .98, f + .03, 1.2, .62, o.wood);
    K.block(g, [.42, 1.72, f + .36], [.72, 0, 0], [0, .03, .01], [0, -.13, .34], o.accent);
    K.block(g, [.42, .86, f + .36], [.72, 0, 0], [0, .04, 0], [0, 0, .34], C.plank, 'VN');
    for (const m of [-.2, 1.04]) K.beam(g, [m, .84, f + .62], [m, .3, f + .04], .08, o.wood);
    for (let i = 0; i < 5; i++) loaf(g, -.12 + i * .27, .9, f + (i % 2 ? .28 : .5), 1.1, i % 2 ? '#b8712c' : LOAF);
    g.win(3, .1, .95, w / 2 + .03, .4, .5, o.accent); g.win(2, -.3, .95, f + .03, .4, .5, o.accent);
    // the sign, hung from an iron arm: a golden loaf on the site's colour
    K.beam(g, [-w / 2 + .02, 2.0, f], [-w / 2 + .02, 2.0, f + .95], .07, C.iron, 1); g.box(-w / 2 + .02, 1.38, f + .62, .07, .56, .56, o.accent); for (const m of [1, 3]) K.at(g, -w / 2 + .02, 0, f + .62, 0, () => { K.strip(g, m, .06, -.17, 1.62, .17, 1.62, .2, C.gold); K.strip(g, m, .06, -.1, 1.75, .1, 1.75, .08, C.gold) });
  });
  // the chimney stands on the ground between house and oven
  const chx = cx + w / 2 + .28; g.box(chx, o.base, cz - .3, .68, 2.1 - o.base, .8, o.stone); K.chimney(g, chx, cz - .3, 2.1, 4.35, o.stone, .5);
  K.at(g, chx, 0, cz - .3, 0, () => { for (const [q, x, y] of [[0, -.08, 2.6], [0, .1, 3.5], [1, .08, 3.0], [1, -.08, 3.9], [2, .06, 3.7]]) panel(g, q, .27, x, .26, y, y + .16, C.stoneDark) });
  // clay oven dome on its plinth, mouth to the street
  const ox = 1.3, oz = .42, py = .5, R = .84; g.box(ox, o.base, oz + .02, 1.72, py - .08 - o.base, 1.95, o.stone); g.box(ox, py - .08, oz + .02, 1.8, .1, 2.03, C.stoneDark);
  g.cyl(ox, py, oz, R + .05, R + .05, .12, 10, '#96593a', 0); g.dome(ox, py + .1, oz, R, .84, 10, C.clay); g.cyl(ox, py + .84, oz, .17, .13, .26, 6, '#96593a');
  K.at(g, ox, 0, oz + R - .06, 0, () => { g.box(0, py, 0, .8, .62, .3, C.stoneDark); g.box(0, py + .6, 0, .5, .12, .3, C.stoneDark); panel(g, 0, .17, 0, .54, py + .02, py + .5, '#5a1f12'); panel(g, 0, .19, 0, .42, py + .02, py + .38, C.ember); panel(g, 0, .21, 0, .22, py + .02, py + .24, C.flame) });
  // the baker's peel leans on the plinth; firewood; flour
  const px = 1.95, pz = 1.62, py0 = o.H(px, pz); K.beam(g, [px, py0, pz], [px + .02, py0 + 1.55, pz - .52], .07, C.plank); K.block(g, [px, py0 + 1.62, pz - .545], [.17, 0, 0], [0, .2, -.067], [0, .012, .035], C.plank);
  yard(g, o, 1.35, -1.35, 0, () => K.woodpile(g, 0, 0, 1.2, 2, 0, .14));
  yard(g, o, .25, 1.75, .3, () => sack(g, 0, 0, 0, 1.1, FLOUR)); if (sacks) yard(g, o, -1.0, 1.95, 0, () => sack(g, 0, 0, 0, 1, C.sack));
} });

ART.add('mill-3', { age: 2, w: 4.4, d: 4.4, budget: 900, draw(g, o) {
  const w = 3.2, d = 2.7, cx = -.5, cz = -.55, f = d / 2, sH = 1.75, y1 = .25 + sH + .14, uH = 1.45, top = y1 + uH, side = o.r() < .5, R = o.hi;
  K.at(g, cx, 0, cz, 0, () => {
    K.footing(g, o, w, d, .25, C.stoneDark); g.box(0, .25, 0, w, sH, d, o.stone);
    for (const q of [0, 1, 2, 3]) { const L = (q % 2 ? d : w) / 2, off = (q % 2 ? w : d) / 2 + .025; for (const m of [-1, 1]) for (let i = 0; i < 3; i++) { const l = i % 2 === q % 2 ? .5 : .28; panel(g, q, off, m * (L - l / 2 + .02), l, .36 + i * .54, .66 + i * .54, C.stoneDark) } }
    g.box(0, .25 + sH, 0, w + .2, .14, d + .2, o.wood); // the beam the loft stands on
    K.framed(g, w, y1, d, uH, o.wall, o.wood, { studs: .85 });
    K.roof(g, { y: top, w, d, h: 2, ridge: 'x', ...R, wall: o.wall, wood: o.wood, over: .32, gable: .18 });
    // big doors standing open on sacks in the dark
    const dw = 1.35, dh = 1.5; panel(g, 0, f + .03, 0, dw, .25, .25 + dh, DARK); K.strip(g, 0, f + .06, -dw / 2 - .16, .25 + dh + .06, dw / 2 + .16, .25 + dh + .06, .18, o.wood);
    for (const m of [-1, 1]) { K.strip(g, 0, f + .06, m * (dw / 2 + .06), .25, m * (dw / 2 + .06), .25 + dh, .14, o.wood); K.at(g, m * (dw / 2 + .1), .22, f + .05, m * .75, () => { g.box(0, 0, .33, .08, dh, .66, o.accent); for (const y of [.3, 1.15]) for (const q of [1, 3]) K.strip(g, q, .06, q === 1 ? -.6 : .06, y, q === 1 ? -.06 : .6, y, .09, C.iron) }) }
    g.box(0, o.base, f + .3, dw + .3, .2 - o.base, .6, C.stoneDark); sack(g, -.3, f + .2, .2, 1.1); sack(g, .22, f + .22, .2, 1);
    // the hoist hood: a gabled bay over the doors, its beam reaching out with a sack on the rope
    const hw = 1.25, hz = f + .5, hy = top + .28; g.box(0, y1, f + .15, hw, hy - y1, .7, o.wall);
    K.roof(g, { y: hy, z: f - .12, w: hw, d: 1.24, h: .85, ridge: 'z', ...R, wall: o.wall, over: .22, gable: .16, courses: 2 });
    for (const m of [-1, 1]) { K.strip(g, 0, hz + .025, m * (hw / 2 - .06), y1, m * (hw / 2 - .06), hy, .13, o.wood); K.strip(g, m > 0 ? 1 : 3, hw / 2 + .025, m > 0 ? -hz + .07 : hz - .07, y1, m > 0 ? -hz + .07 : hz - .07, hy, .13, o.wood) }
    K.strip(g, 0, hz + .025, -hw / 2, hy, hw / 2, hy, .13, o.wood); g.box(0, y1 - .1, f + .2, hw + .12, .12, .74, o.wood);
    panel(g, 0, hz + .03, 0, .66, y1 + .08, y1 + 1.12, DARK); K.at(g, .36, y1 + .08, hz + .03, .9, () => g.box(0, 0, .2, .07, 1.04, .4, o.accent));
    const by = hy + .3, bz = hz + .52; K.beam(g, [0, by, hz - .1], [0, by, bz + .12], .15, o.wood, 1); K.log(g, 0, by - .16, bz, .1, .14, 0, C.log, C.plank, 6); K.beam(g, [0, by - .2, bz], [0, 2.35, bz], .05, '#d9c08a'); sack(g, 0, bz, 1.9, 1.15);
    g.win(3, 0, y1 + .5, w / 2 + .03, .42, .55, o.accent); g.win(2, -.42, y1 + .5, f + .03, .42, .55, o.accent); g.win(2, .42, .95, f + .03, .4, .5, C.stoneDark); g.win(3, 0, .95, w / 2 + .03, .4, .5, C.stoneDark);
  });
  // lean-to on the end wall, full of barrels and crates
  const x0 = cx + w / 2, x1 = 2.08; for (const z of [-1.7, .65]) g.box(x1, o.base, z, .13, 1.62 - o.base, .13, o.wood); g.box(x1, 1.56, -.52, .14, .13, 2.6, o.wood); leanTo(g, x0, 2.3, 2.4, 1.58, -.52, 2.8, .1, R.color);
  yard(g, o, 1.6, .5, 0, () => K.barrel(g, 0, 0, .85)); yard(g, o, 1.62, -.25, 0, () => { K.crate(g, 0, 0, .66); K.crate(g, 0, 0, .46, .58, .4) }); yard(g, o, 1.62, -1.15, 0, () => K.crate(g, 0, 0, .7, 0, .1));
  // just unloaded in the yard
  yard(g, o, -1.72, 1.25, .2, () => { K.crate(g, 0, 0, .62); side ? K.crate(g, .02, 0, .42, .53, .5) : sack(g, 0, 0, .53, .9) }); yard(g, o, 1.55, 1.5, 0, () => K.barrel(g, 0, 0, .8));
} });

ART.add('mill-extra', { age: 1, w: 2, d: 2, budget: 200, draw(g, o) {
  const m = o.r() < .5 ? -1 : 1;
  yard(g, o, -m * .38, -.05, m * .12, () => { // handcart tipped forward onto its shafts
    K.block(g, [0, .47, -.15], [.36, 0, 0], [0, .045, .009], [0, -.11, .55], C.plank, 'VuU'); for (const s of [-1, 1]) { K.block(g, [s * .36, .62, -.12], [.03, 0, 0], [0, .12, .024], [0, -.11, .55], o.accent, 'VnN'); K.log(g, s * .47, .36, -.2, .09, .36, 0, o.wood, C.plank, 7); K.block(g, [s * .27, .23, .67], [.035, 0, 0], [0, .032, .015], [0, -.15, .31], o.wood, 'nNV') }
    sack(g, -.02, -.32, .54, 1.15, FLOUR); sack(g, .02, .12, .44, 1.1, C.sack);
  });
  yard(g, o, m * .58, -.3, -m * .15, () => { g.cyl(0, 0, 0, .4, .4, .22, 7, o.stone); g.quad([-.1, .235, .1], [.1, .235, .1], [.1, .235, -.1], [-.1, .235, -.1], DARK) });
  yard(g, o, m * .62, .5, 0, () => sack(g, 0, 0, 0, 1.15, FLOUR));
} });
}
