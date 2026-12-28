// Plays the growth of new towns through ages 1 and 2 and checks that the big things find room and nothing overlaps.
const { Town, makeSite, RNG, hit } = require('../town.js'); let N = 0, bad = 0; const miss = {};
const part = +process.argv[2] || 0, parts = +process.argv[3] || 1; // node tools/check-ages.cjs 0 4 : first quarter only
for (let k = part; k < 80; k += parts) {
  const r = RNG(k * 31 + 7), t = new Town(makeSite(k * 104729 + 11)), go = c => t.place(c); go('A'); for (let i = 0; i < 40; i++) { go('gsuw'[k % 4]); if (i % 7 === 0) { const c = t.step(i / 7 % 4 | 0); if (c) go(c) } }
  go('G'); const hall = t.work; for (let i = 0; i < 5; i++) { go('g'); go('F') } go('B'); go('MYK'[k % 3]); for (let i = 0; i < 130; i++) { go('gsuw'[k % 4]); if (i % 9 === 0) { const c = t.step(i / 9 % 7 | 0); if (c) go(c) } } go('G'); for (let i = 0; i < 5; i++) go('F'); N++;
  const want = { hall: hall && hall.stage === 5, minster: t.work !== hall && t.work.stage === 5, camp: t.b.some(b => b.kind === 'c'), choice: t.b.filter(b => b.kind === 'x').length >= 3, details: t.b.some(b => b.kind === 'd'), marks: t.marks.length > 0 }; for (const w in want) if (!want[w]) miss[w] = (miss[w] || 0) + 1;
  for (let i = 0; i < t.b.length; i++) { if (hit(t.b[i], t.hearth, 0)) bad++; for (let j = 0; j < i; j++) if (hit(t.b[i], t.b[j], -.05)) bad++ }
  const u = new Town(makeSite(k * 104729 + 11)); for (const c of t.log) u.place(c); if (JSON.stringify(u.b) !== JSON.stringify(t.b)) { bad++; console.log('rebuild differs', k) }
}
console.log(`${N} towns, overlaps or differences: ${bad}, no room for: ${JSON.stringify(miss)}`); process.exitCode = bad ? 1 : 0;
