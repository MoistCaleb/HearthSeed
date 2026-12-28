// Draws art pieces and saves a picture of each: node tools/shoot.cjs <file> <outdir> [piece[@stage] ...]
// Top row front, middle row back, bottom row at the distance the game is played. Columns: meadow, snow, dry gold, heath (sloping).
// Needs Playwright, and three r160 at THREE_JS (or it loads from the web).
const { chromium } = require('playwright'), path = require('path'), fs = require('fs');
(async () => {
  const [file, out, ...want] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1200, height: 1000 } });
  p.on('pageerror', e => console.log('ERROR', e.message, (e.stack || '').split('\n')[1] || '')); if (process.env.THREE_JS) await p.route('**/three.min.js', r => r.fulfill({ path: process.env.THREE_JS, contentType: 'text/javascript' }));
  await p.goto('file://' + path.resolve(__dirname, '../art/gallery.html') + '?f=' + file); await p.waitForFunction('window.READY', null, { timeout: 20000 });
  const names = want.length ? want : await p.evaluate(() => Object.keys(ART.list)); let bad = 0;
  for (const n of names) { const [k, s] = n.split('@'), r = await p.evaluate(([k, s]) => { try { return show(k, s === undefined ? undefined : +s) } catch (e) { return { name: k, error: e.stack.split('\n').slice(0, 3).join(' ') } } }, [k, s]); const f = path.join(out, n + '.png'); if (r.error) { bad++; console.log('ERROR', n, r.error); continue }
    const url = await p.evaluate(() => document.getElementById('c').toDataURL('image/png')); fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64')); const T = Math.max(...r.tris), w = []; if (T > r.budget) w.push('OVER BUDGET'); if (r.over.length) w.push('OUTSIDE LOT on ' + r.over.join(',')); if (r.nan) w.push('NaN'); if (w.length) bad++; console.log(`${n}: tris ${r.tris.join('/')} of ${r.budget}, lot ${r.lot}, ${r.box[0]} ${w.length ? '<<< ' + w.join('; ') : 'ok'} -> ${f}`) }
  await b.close(); process.exitCode = bad ? 1 : 0;
})();
