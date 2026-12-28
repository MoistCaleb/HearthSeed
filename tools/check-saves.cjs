// Loads saves written by the first published version and checks nothing is lost and the game still moves.
const { world } = require('./play.cjs'), saves = require('./old-saves.json'); let bad = 0; const no = m => { bad++; console.log('FAIL', m) };
for (const [i, old] of saves.entries()) {
  const raw = JSON.stringify(old), { H, store } = world(99 + i, raw), R = H.S.run, r = old.run;
  if (H.S.stories !== old.stories || JSON.stringify(H.S.up) !== JSON.stringify(old.up) || H.S.past.length !== old.past.length) no(i + ' lost progress'); if (r.b.some((b, j) => R.b[j] < b)) no(i + ' lost hires'); if (R.coin < r.coin) no(i + ' lost coin'); if (!R.log.startsWith(r.log)) no(i + ' town changed');
  if (store['hearthseed-1-before-ages'] !== raw) no(i + ' no backup'); if (R.age !== 2) no(i + ' wrong age'); const g = H.gain(); H.choose('M'); const h = R.b.reduce((a, b) => a + b); let t = 0, first; for (; t < 300; t += .25) { H.earn(.25); for (let j = 6; j >= 0; j--) H.buy(j, 3); if (first === undefined && R.b.reduce((a, b) => a + b) > h) first = t }
  if (first === undefined || first > 90) no(i + ' stuck, first hire after ' + first); if (!Number.isFinite(R.coin) || !Number.isFinite(H.M.m[0])) no(i + ' broken numbers'); H.grow(5, false); if (H.gain() > 0) { H.scout(); H.settle(0); if (H.S.run.age !== 1 || H.town.age !== 1) no(i + ' next town is not a new one') }
  console.log(`save ${i}: level 1e${Math.log10(r.tot).toFixed(1)}, ${old.stories} stories, could leave for ${g}; next hire after ${first}s, 1e${Math.log10(R.tot).toFixed(1)} after 5 min`);
}
for (const raw of ['{broken', '{"v":2,"run":{}}']) { const { H, store } = world(5, raw); if (store['hearthseed-1-unread'] !== raw) no('unreadable save not kept'); if (!H.S.run) no('no fresh start') }
console.log(bad ? bad + ' failures' : 'ok: old saves load whole'); process.exitCode = bad ? 1 : 0;
