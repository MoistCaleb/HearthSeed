// A simulated player for tuning, no browser needed: node tools/play.cjs [seed] [towns] [minutes per town]
// Add 'ren' at the end to carry on into the Renaissance once the minster is done, for the given minutes.
// Hires whatever it can afford 4 times a second, funds great works, picks a choice, and moves on when told to.
const fs = require('fs'), vm = require('vm'), path = require('path'), D = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(D, f), 'utf8');
function world(seed, saved) {
  const el = () => new Proxy(function () { }, { get: (t, k) => k === 'classList' ? { contains: () => false, remove() { }, toggle() { } } : k === 'style' ? { setProperty() { } } : k === Symbol.toPrimitive ? () => '' : el(), set: () => true, apply: () => el() });
  let s = seed; const store = saved ? { 'hearthseed-1': saved } : {}, M = Object.create(Math); for (const k of Object.getOwnPropertyNames(Math)) M[k] = Math[k]; M.random = () => { s = s * 16807 % 2147483647; return s / 2147483647 };
  const c = { console, Math: M, Date, JSON, performance, document: { getElementById: el, documentElement: { style: { setProperty() { } } }, querySelectorAll: () => [], addEventListener() { }, hidden: true }, localStorage: { getItem: k => store[k] ?? null, setItem(k, v) { store[k] = v } }, matchMedia: () => ({ matches: true }), ResizeObserver: class { observe() { } }, requestAnimationFrame() { }, cancelAnimationFrame() { }, addEventListener() { }, V: { init() { }, load() { }, orbit: {}, time() { }, size() { }, change() { }, frame() { }, stoke() { }, warm() { }, cheer() { }, fleet() { }, sea: () => true, snap: () => '' } };
  c.window = c; vm.createContext(c); vm.runInContext(read('town.js') + '\n' + read('laws.js') + '\n' + read('game.js'), c); return { H: c.HS, store };
}
// the Renaissance, starting from a town whose minster is finished
function ren(H, mins, seed) {
  const R = H.S.run, at = {}, m = t => t === undefined ? '-' : (t / 60).toFixed(1); H.reborn(H.picks3()[seed % 3]); let t = 0, last = 0, wait = 0, hires = 0, found = 0;
  const dt = .5; for (; t < mins * 60; t += dt) {
    H.earn(dt); H.clocks(dt); let any = 0; for (let i = 11; i > 6; i--) for (let q = 0; q < 3; q++) if (H.buy(i, 1)) { any++; hires++; at['t' + i] ??= t } else break; if (any) { wait = Math.max(wait, t - last); last = t } H.auto();
    if (t % 1 === 0) { H.plan(); H.grow(1, false); H.live(1) } if (R.work && H.fund()) at['w' + R.work.n] = t; if (R.work) at.plan ??= t;
    if (t % 5 === 0) { for (let i = R.ships.length - 1; i >= 0; i--) if (R.ships[i].left <= 0) { const n = R.finds.length; H.unload(i); found += R.finds.length - n } H.send(t < 3 * 3600 ? 0 : 1); const k = R.res.done.length; if (!R.res.now && H.ROUNDS[k]) H.study(H.ROUNDS[k][1 + (seed >> k) % 2][0]) }
    if (t % 1800 === 0 && t) at['h' + t / 3600] = Math.log10(R.tot / R.unit).toFixed(1);
  }
  console.log(`  Renaissance ${R.choice3}: trades ${[7, 8, 9, 10, 11].map(i => m(at['t' + i])).join(' ')} | plan ${m(at.plan)}, wings ${[1, 2, 3, 4, 5].map(n => m(at['w' + n])).join(' ')} | total/unit by half hour 1e ${Object.entries(at).filter(([k]) => k[0] === 'h').map(e => e[1]).join(' ')} | hires ${R.b.slice(7).join(' ')}, longest wait ${(wait / 60).toFixed(1)}m, research ${R.res.done.length}, finds ${found}, people ${H.town.people()}, ${H.town.b.length} buildings, stories ${H.gain()}`);
}
module.exports = { world, ren };
if (require.main === module) {
  const [seed, towns, mins] = [+process.argv[2] || 1, +process.argv[3] || 3, +process.argv[4] || 25], { H } = world(seed * 7919), dt = .25, m = t => t === undefined ? '-' : (t / 60).toFixed(1);
  for (let n = 0; n < towns; n++) {
    const R = H.S.run, at = {}, eff = []; let t = 0, hires = 0, last = 0, wait = 0;
    for (; t < mins * 60; t += dt) {
      H.earn(dt); if (!R.b[0] && R.coin < 10 || t < 40) H.stoke(); let any = 0;
      for (let i = 6; i >= 0; i--) for (let q = 0; q < 3; q++) { const a0 = R.a[i], m0 = H.M.m[i], ten = R.b[i] % 10 === 9; if (!H.buy(i, 1)) break; any++; hires++; if (a0 && !ten && !at.leave) eff.push(R.a[i] * H.M.m[i] / (a0 * m0)) }
      if (any) { wait = Math.max(wait, t - last); last = t } if (H.S.up.steward) H.auto();
      if (Math.abs(t % 1) < .01) { H.plan(); H.grow(1, false); H.live(1) } if (R.work && H.fund()) at['w' + R.age + R.work.n] = t; if (R.age === 1 && R.work && R.work.n > 4) { H.choose('MYK'[(seed + n) % 3]); at.turn = t }
      if (process.argv[5] && H.ready3()) break; if (at.leave === undefined && H.gain() > 0) at.leave = t; if (at.leave !== undefined && t > at.leave * 1.7 + 60) break;
    }
    eff.sort((a, b) => a - b); console.log(`seed ${seed} town ${n + 1}: plan ${m(at.w11)}, age turns ${m(at.turn)}, can leave ${m(at.leave)}, left ${m(t)} with 1e${Math.log10(R.tot).toFixed(1)} for ${H.gain()} stories, minster ${R.work && R.age > 1 ? R.work.n : 0}/5, hires ${hires}, typical hire ×${(eff[eff.length >> 1] || 0).toFixed(2)}, longest wait ${wait.toFixed(0)}s, folk ${R.folk.map(f => f.n + ' x' + f.x).join(' ')}, ${H.town.b.length} buildings`);
    if (process.argv[5] && H.ready3()) { if (process.env.KEEP) fs.writeFileSync(process.env.KEEP, JSON.stringify(H.S)); ren(H, +process.argv[6] || 240, seed); break } if (!H.gain()) break; H.scout(); H.settle(0); const U = [['songs', 3, 1.45], ['steward', 3, 1.8], ['build', 4, 1.7]]; for (let k = 0; k < 60; k++) for (const [id, b, g] of U) { const c = Math.ceil(b * g ** (H.S.up[id] || 0)); if (H.S.stories >= c && (H.S.up[id] || 0) < 7) { H.S.stories -= c; H.S.up[id] = (H.S.up[id] || 0) + 1 } } H.calc();
  }
}
