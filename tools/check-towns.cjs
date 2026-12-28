// Old towns must never change. Rebuilds 60 towns from fixed seeds and growth logs using only the original letters,
// and compares every road, building and wall with the fingerprints in towns.json, recorded from the first version.
// node tools/check-towns.cjs          (never re-record unless you mean to change every saved town: --record)
const { Town, makeSite, RNG } = require('../town.js'), fs = require('fs'), path = require('path'), crypto = require('crypto'), F = path.join(__dirname, 'towns.json');
const LANDS = ['river', 'lake', 'coast', 'hill', 'island', 'vale'], CL = ['meadow', 'autumn', 'snow', 'heath', 'gold', 'fen'], n = v => Math.round(v * 1e4) / 1e4, out = {};
for (let k = 0; k < 60; k++) {
  const r = RNG(k * 977 + 13), mood = 'gsuw'[k % 4], len = [60, 140, 260][k % 3]; let log = 'gggg'; while (log.length < len) log += r() < .1 ? Math.floor(r() * 7) : r() < .85 ? mood : 'gsuw'[Math.floor(r() * 4)];
  const t = new Town(makeSite(k * 7919 + 5, k % 5 ? undefined : LANDS[k % 6], k % 7 ? undefined : CL[k % 6])); let news = ''; for (const ch of log) news += t.place(ch).news.join('|');
  const s = JSON.stringify([t.site.name, t.year, t.people(), t.marks, t.tc, t.b.map(b => [b.kind, b.id, b.level, n(b.x), n(b.z), n(b.a), n(b.w), n(b.d), n(b.v), b.fam, b.street]), t.segs.map(s => [s.p, s.q, s.name, !!s.bridge]), t.nodes.map(q => [n(q.x), n(q.z)]), t.ring && t.ring.map(R => [n(R.x), n(R.z), n(R.d)]), news]);
  out[k] = crypto.createHash('sha1').update(s).digest('hex').slice(0, 16);
}
if (process.argv.includes('--record')) { fs.writeFileSync(F, JSON.stringify(out, null, 1)); console.log('recorded', Object.keys(out).length) }
else { const want = JSON.parse(fs.readFileSync(F)), bad = Object.keys(want).filter(k => want[k] !== out[k]); console.log(bad.length ? 'CHANGED: ' + bad.join(' ') : `ok: ${Object.keys(want).length} old towns rebuild exactly`); process.exitCode = bad.length ? 1 : 0 }
