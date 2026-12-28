// Shows every part in kit2.js. Workbench only, not in the game. node tools/shoot.cjs kit2-demo <outdir>
{
const K = ART.K, C = K.C;
ART.add('demo-ren', { age: 3, w: 10, d: 8, budget: 3000, draw(g, o) {
  const p = K.late(o); K.at(g, -2, 0, -1.2, 0, () => { K.footing(g, o, 5, 4, .2, p.trim); g.box(0, .2, 0, 5, 5, 4, p.stucco); K.quoins(g, 5, .2, 4, 5, p.trim); K.ledge(g, 5, 2.6, 4, p.trim); K.ledge(g, 5, 5.2, 4, p.trim, .25, .2); K.wins(g, 0, 2, 3.3, 4.4, 3, .55, 1.1, p.trim, { arch: 1, bar: o.wood }); K.wins(g, 1, 2.5, 3.3, 3.6, 2, .5, .9, p.trim, { hood: p.trim, sill: p.trim, shut: p.iron }); K.hip(g, { y: 5.4, w: 5, d: 4, h: 1.3, style: 'tile', color: p.tile }); K.dome(g, 0, 6.3, 0, 1, 1.2, C.copper, { ribs: C.copperDark, lantern: .22 }) });
  K.at(g, -2, 0, 1.9, 0, () => K.arcade(g, { w: 5, h: 2.3, n: 4, d: 1, base: o.base, color: p.stucco2, trim: p.trim }));
  K.at(g, 3, 0, 1.5, 0, () => { for (const m of [-1.1, -.37, .37, 1.1]) K.column(g, m, .1, 0, 2.4); K.pediment(g, 0, 2.62, .3, 2.7, .8, .8, p.stucco, p.trim, C.gold); g.box(0, o.base, 0, 3, .1 - o.base, 1, p.trim) }); K.statue(g, 3, 0, 3, 1.9);
  K.at(g, 3, 0, -2, 0, () => { g.box(0, o.base, 0, 2.6, 2.6 - o.base, 2.4, p.stucco2); K.mansard(g, { y: 2.6, w: 2.6, d: 2.4, h: 1.5, color: p.slate, trim: p.trim }) }); K.bunting(g, [.8, 4, 1], [4.6, 3.6, 1.6], [o.tint, C.cloth]) } });
ART.add('demo-ind', { age: 4, w: 14, d: 11, budget: 6000, draw(g, o) {
  const p = K.late(o); K.at(g, -3, 0, -1, 0, () => { K.footing(g, o, 6, 5); K.brick(g, 6, .2, 5, 3.2, p, { bays: 4, bands: [0, .5, 1] }); K.sawtooth(g, { y: 3.4, w: 6, d: 5, h: 1.2, n: 3, color: p.slate, wall: p.brick }); K.wins(g, 0, 2.5, 2, 5.6, 4, .7, .9, p.brickTrim, { arch: 1, bar: p.iron }) }); K.stack(g, -5.9, -4, o.base, 10, .7, p);
  K.at(g, 3.5, 0, -2, 0, () => { g.box(0, o.base, 0, 4, 1.6 - o.base, 5, p.brick); K.vault(g, { y: 1.6, w: 4, d: 5, h: 2, ribs: p.iron }) });
  K.pylon(g, 6, 3, o.base, 5, 1.4, .5, p.iron); K.spokes(g, 6, 5.3, 3, .8, C.steelDark); K.girder(g, [1, 3.4, 2.2], [5.6, 3.4, 2.2], .5, p.iron); K.tank(g, 1.6, .2, 2.6, .5, 1.4, C.copper); K.tank(g, 3.4, .8, 2.2, .45, 1.8, C.steel, 'x'); K.pipe(g, [[1.6, 1.8, 2.6], [1.6, 2.4, 2.6], [3.4, 2.4, 2.4], [3.4, 1.2, 2.4]]);
  K.track(g, -7, 4.2, 7, 4.2, o.H); K.wagon(g, -4.5, o.H(-4.5, 4.2) + .1, 4.2, Math.PI / 2, p.iron, { load: C.coal }); K.wagon(g, -1.6, o.H(-1.6, 4.2) + .1, 4.2, Math.PI / 2, p.brick, { roof: p.slate }); K.heap(g, .5, 3, .8, .9, C.coal, o.H(.5, 3)) } });
}
