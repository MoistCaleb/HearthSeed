// Loads saves written by the first published version and checks nothing is lost and the game still moves.
const { world } = require('./play.cjs'), saves = require('./old-saves.json'); let bad = 0; const no = m => { bad++; console.log('FAIL', m) };
for (const [i, old] of saves.entries()) {
  const raw = JSON.stringify(old), { H, store } = world(99 + i, raw), R = H.S.run, r = old.run;
  if (H.S.stories !== old.stories || JSON.stringify(H.S.up) !== JSON.stringify(old.up) || H.S.past.length !== old.past.length) no(i + ' lost progress'); if (r.b.some((b, j) => R.b[j] < b)) no(i + ' lost hires'); if (R.coin < r.coin) no(i + ' lost coin'); if (!R.log.startsWith(r.log)) no(i + ' town changed');
  if (store['hearthseed-1-before-ages'] !== raw) no(i + ' no backup'); if (R.age !== 2) no(i + ' wrong age'); const g = H.gain(); H.choose('M'); const h = R.b.reduce((a, b) => a + b); let t = 0, first; for (; t < 300; t += .25) { H.earn(.25); for (let j = 6; j >= 0; j--) H.buy(j, 3); if (first === undefined && R.b.reduce((a, b) => a + b) > h) first = t }
  if (first === undefined || first > 90) no(i + ' stuck, first hire after ' + first); if (!Number.isFinite(R.coin) || !Number.isFinite(H.M.m[0])) no(i + ' broken numbers'); H.grow(5, false); if (H.gain() > 0) { H.scout(); H.settle(0); if (H.S.run.age !== 1 || H.town.age !== 1) no(i + ' next town is not a new one') }
  console.log(`save ${i}: level 1e${Math.log10(r.tot).toFixed(1)}, ${old.stories} stories, could leave for ${g}; next hire after ${first}s, 1e${Math.log10(R.tot).toFixed(1)} after 5 min`);
}
// saves from the preview, where a hire brought a crew: same town, same hires, same income
const sum = t => { let a = 7; for (const c of t.b.map(b => [b.kind, b.x.toFixed(2), b.z.toFixed(2), b.w.toFixed(2)].join()).join(';') + t.segs.length) a = Math.imul(a, 31) + c.charCodeAt(0) | 0; return a };
for (const [i, { save, rate, town }] of require('./preview-saves.json').entries()) {
  const { H } = world(300 + i, JSON.stringify(save)), R = H.S.run, off = R.a.map((a, j) => rate[j] ? a * H.M.m[j] / rate[j] : 1), tot = R.tot; if (sum(H.town) !== town) no('preview ' + i + ' town changed'); if (save.run.b.some((b, j) => R.b[j] !== b)) no('preview ' + i + ' lost hires'); if (off.some(x => x < .99 || x > 1.6)) no('preview ' + i + ' income changed ' + off.map(x => x.toFixed(2)));
  const h = R.b.reduce((a, b) => a + b); let first; for (let t = 0; t < 300; t += .25) { H.earn(.25); for (let j = 6; j >= 0; j--) if (H.buy(j, 1) && first === undefined) first = t } if (first === undefined || first > 90) no('preview ' + i + ' stuck, first hire after ' + first); console.log(`preview ${i}: ${h} hires, income kept, next hire after ${first}s`);
}
for (const raw of ['{broken', '{"v":2,"run":{}}']) { const { H, store } = world(5, raw); if (store['hearthseed-1-unread'] !== raw) no('unreadable save not kept'); if (!H.S.run) no('no fresh start') }
console.log(bad ? bad + ' failures' : 'ok: old saves load whole'); process.exitCode = bad ? 1 : 0;
