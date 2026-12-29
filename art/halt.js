// A small station for the railway through the streets. The line runs along the street in front (+z), so there is no track here:
// a platform, an iron canopy on posts, a waiting room and a clock, painted a different colour for each trade it serves (b.halt).
{
const K = ART.K, C = K.C, PAINT = ['#4a4f5c', '#a83a2c', '#2f6b4a', '#c98a2e', '#5b3a6e', '#2c5a8a'];
ART.add('halt', { age: 4, w: 4.4, d: 2.2, budget: 420, draw(g, o) {
  const p = PAINT[(o.b.halt === undefined ? Math.floor(o.b.v * 6) : o.b.halt) % 6], y = Math.max(o.H(-2, .9), o.H(2, .9), o.H(-2, -.9), o.H(2, -.9), 0) + .28, top = o.snow ? '#eef3f6' : p;
  g.box(0, o.base, 0, 4.3, y - o.base, 2.1, o.stone); g.box(0, y, .98, 4.3, .05, .14, '#f3e6c8');
  // waiting room at the back, in brick with a slate roof
  g.box(-.75, y, -.5, 2.2, 1.35, .95, '#a8583f'); g.box(-.75, y + 1.35, -.5, 2.36, .1, 1.1, '#f0e2c4');
  K.at(g, -.75, y, -.5, 0, () => { g.win(0, -.72, .5, .475, .42, .52, '#f0e2c4'); g.win(0, .72, .5, .475, .42, .52, '#f0e2c4'); g.win(0, 0, .02, .475, .5, 1, p, 0); g.win(3, 0, .5, 1.1, .4, .5, '#f0e2c4') });
  // canopy: a pitched sheet with a painted valance, carried out over the platform
  for (const x of [-1.8, 0, 1.8]) { g.box(x, y, .62, .1, 1.62, .1, C.steelDark); K.beam(g, [x, y + 1.2, .62], [x, y + 1.62, .2], .07, C.steelDark) }
  g.gable(0, y + 1.62, -.1, 4.2, .55, 1.7, top, '#f0e2c4', 1, .1); for (let i = 0; i < 9; i++) g.box(-1.92 + i * .48, y + 1.45, .84, .3, .2, .04, i % 2 ? '#f7f0df' : p);
  // a clock, a bench, somebody's luggage
  g.box(1.5, y, -.55, .1, 2.0, .1, C.steelDark); g.cyl(1.5, y + 1.02, -.45, .24, .24, .06, 8, '#f7f0df'); g.box(1.25, y + .3, -.2, .95, .07, .34, p); for (const x of [.88, 1.62]) g.box(x, y, -.2, .07, .3, .3, C.steelDark);
  g.box(-1.75, y, .4, .42, .3, .3, '#8a5a34'); g.box(-1.75, y + .3, .4, .32, .2, .24, '#a8443a');
  g.chim(-1.5, y + 1.7, -.72, .75, '#8f4a36');
} });
}
