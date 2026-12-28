// Age 1 homes. Lots vary: about 2.4 to 3.6 wide and 2.8 to 4.1 deep.
{
const K = ART.K, lot = r => [2.4 + r() * 1.2, 2.8 + r() * 1.3];
ART.add('cottage', { age: 1, level: 1, size: lot, budget: 420, draw(g, o) {
  const { r } = o, w = o.w - .4, d = o.d - .5, H = 1.45 + r() * .2, h = w * .55 + .55, front = o.S.front;
  K.footing(g, o, w, d, .2); K.framed(g, w, .2, d, H, o.wall, o.wood, { studs: 1.1 });
  K.roof(g, { y: .2 + H, w, d, h: front ? h : d * .5 + .5, ridge: front ? 'z' : 'x', ...o.lo, wall: o.wall, wood: o.wood, over: .28, gable: .18 });
  K.at(g, 0, .2, 0, 0, () => { g.door(0, -w * .2, d / 2 + .02, o.accent); g.win(0, w * .24, .55, d / 2 + .02, .4, .45, o.accent); g.win(1, 0, .55, w / 2 + .02, .4, .45, o.accent) });
  K.chimney(g, w * .3, -d * .28, 1.2, .2 + H + h + .35, o.stone);
} });
}
