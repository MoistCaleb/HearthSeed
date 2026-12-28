{
const $ = i => document.getElementById(i), KEY = 'hearthseed-1', esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const fmt = n => { if (n < 1e3) return n < 10 && n % 1 ? n.toFixed(1) : String(Math.floor(n)); const e = Math.floor(Math.log10(n) + 1e-9), u = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No'][Math.floor(e / 3)]; if (u) { const v = n / 10 ** (Math.floor(e / 3) * 3); return (v < 10 ? v.toFixed(2) : v < 100 ? v.toFixed(1) : Math.floor(v)) + ' ' + u } return (n / 10 ** e).toFixed(2) + 'e' + e };
const BASE = [10, 120, 3e3, 1.5e5, 1e8, 1e14, 1e22], GROW = [60, 200, 900, 8e3, 2e5, 1e7, 1e9], MAKES = ['coin', 'Woodcutters', 'Farmers', 'Millers', 'Smiths', 'Merchants', 'Masons'];
const MOODS = { g: ['Let it be', 'A bit of everything'], s: ['Spread out', 'New homes, further apart. Coin ×1.5'], u: ['Build up', 'Homes grow taller. People count for more'], w: ['Wander', 'More roads, landmarks sooner'] };
const SONGS = [
  { id: 'songs', n: 'Old songs', d: l => `Every trade ×${(1.5 ** l).toFixed(l ? 1 : 0)}`, c: l => Math.ceil(3 * 1.45 ** l), max: 60 },
  { id: 'cart', n: 'Loaded carts', d: l => `Arrive with ${fmt(startCoin(l))} coin`, c: l => Math.ceil(2 * 1.8 ** l), max: 12 },
  { id: 'build', n: 'Master builders', d: l => `Towns grow ${l * 8}% bigger`, c: l => Math.ceil(4 * 1.7 ** l), max: 10 },
  { id: 'steward', n: 'Stewards', d: l => l ? `${TRADES.slice(0, l).join(', ')} hire themselves` : 'Trades hire themselves, one trade per level', c: l => Math.ceil(3 * 1.8 ** l), max: 7 },
  { id: 'scout', n: 'Scouts', d: l => `Choose from ${3 + l} places to settle`, c: l => 6 * 3 ** l, max: 3 },
  { id: 'home', n: 'Letters home', d: l => `Earn ${30 + l * 14}% while you're away`, c: l => Math.ceil(3 * 1.7 ** l), max: 5 }];
const startCoin = l => l ? 10 ** (1 + l * .8) : 10;
const PERKS = [
  ...TRADES.map((t, i) => ({ d: `${t} ×${2 + i}`, trade: i, x: 2 + i })), { d: 'Every trade ×2', all: 2 }, { d: 'Every trade ×2', all: 2 }, { d: 'Town grows 10% bigger', grow: .1 }, { d: 'Prices rise more slowly', cheap: 1 }, { d: '+4 stories when you leave', story: 4 }, { d: 'Woodcutters ×5', trade: 0, x: 5 }];
let S, town, view = null, tab = 'trades', free = [], queue = [], paceT = 0, saveT = 0, preview = null, offer = null, sites = null, news = [];
const fresh = () => ({ v: 1, stories: 0, told: 0, up: {}, past: [], n: 0, run: null });
const newRun = (seed, land, clime) => { const c = startCoin(S.up.cart || 0); return { seed, land, clime, log: '', coin: c, tot: c, a: [0, 0, 0, 0, 0, 0, 0], b: [0, 0, 0, 0, 0, 0, 0], gift: [1, 1, 1, 1, 1, 1, 1], bonus: 0, more: 0, mood: 'g', grown: 0, visit: 45, t: 0 } };
const up = id => S.up[id] || 0;
const perks = () => { const p = shuffle(RNG(mix(S.run.seed, 4242)), PERKS); return town.marks.map((m, i) => ({ m, ...p[i % p.length] })) };
let M = {}; // multipliers, worked out again when something changes
function calc() {
  const R = S.run, T = town.site.traits, P = perks(), all = P.reduce((a, p) => a * (p.all || 1), 1) * T.reduce((a, t) => a * (t.all || 1), 1) * 1.5 ** up('songs');
  let ppl = town.people() * T.reduce((a, t) => a * (t.pop || 1), 1); const folk = 1 + ppl * (R.mood === 'u' ? .0065 : .005);
  M = { ppl, folk, m: R.b.map((b, i) => 2 ** Math.floor(b / 10) * all * folk * R.gift[i] * [...T, ...P].reduce((a, t) => t.trade === i ? a * t.x : a, 1) * (i === 0 && R.mood === 's' ? 1.5 : 1)), grow: 1 + up('build') * .08 + [...T, ...P].reduce((a, t) => a + (t.grow || 0), 0), cheap: P.some(p => p.cheap), visit: T.reduce((a, t) => a * (t.visit || 1), 1), story: T.reduce((a, t) => a + (t.story || 0), 1), more: P.reduce((a, p) => a + (p.story || 0), 0) + R.more };
}
const cost = i => { const k = Math.floor(S.run.b[i] / 10); return BASE[i] * GROW[i] ** (k + Math.max(0, k - 1) ** 2 * (M.cheap ? .07 : .09)) };
const shown = i => !i || S.run.b[i - 1] > 0 && (S.run.b[i] > 0 || S.run.tot > BASE[i] * .02 || S.run.b[i - 1] >= 5);
const level = () => Math.log10(S.run.tot + 1), wants = () => Math.min(460, Math.floor(4 * level() ** 1.2 * M.grow)) + S.run.bonus;
const gain = () => { const L = level(); return L < 9 ? 0 : Math.floor(((L - 8) ** 1.45 / 1.6 + town.marks.length + 1) * M.story) + M.more };
function buy(i, max) { const R = S.run; let n = 0; for (let k = 0; k < max; k++) { if (R.b[i] >= 990 || i && !R.b[i - 1]) break; const c = cost(i); if (R.coin < c) break; R.coin -= c; R.a[i]++; R.b[i]++; n++; if (R.b[i] % 10 === 0 || R.b[i] === 1) { if (town.tc[i] + queue.filter(q => q === String(i)).length < 6) queue.push(String(i)); calc() } } return n }
function earn(dt, k = 1) { const R = S.run, m = M.m; for (let i = 6; i > 0; i--)R.a[i - 1] += R.a[i] * m[i] * .035 * dt * k; const g = R.a[0] * m[0] * dt * k; R.coin = Math.min(1e300, R.coin + g); R.tot = Math.min(1e300, R.tot + g); R.t += dt }
function grow(n, show) { // let the town take n steps
  const R = S.run; for (let i = 0; i < n; i++) { let ch; if (queue.length) ch = queue.shift(); else if (R.grown < wants()) { ch = R.mood; R.grown++ } else return i; const c = town.place(ch); R.log = town.log; if (show) { V.change(c.changes); const t = c.news.at(-1); if (t) say(t) } else if (c.news.length) news.push(...c.news.slice(-1)); news = news.slice(-14); calc() } return n
}
const say = t => { news.push(t); const e = $('line'); e.textContent = t; e.style.animation = 'none'; e.offsetWidth; e.style.animation = ''; if (tab === 'town') draw() };
function save() { try { localStorage.setItem(KEY, JSON.stringify({ ...S, at: Date.now() })) } catch (e) { } }
function theme(site) { const c = CLIMES[site.clime], r = document.documentElement.style; r.setProperty('--s', c.sheet); r.setProperty('--s2', c.sheet2); r.setProperty('--ac', c.accent) }
function open(run) { town = new Town(makeSite(run.seed, run.land, run.clime)); for (const ch of run.log) town.place(ch); }
function show(t) { V.load(t); V.orbit.tx = V.orbit.tz = 0; V.orbit.dist = V.orbit.want * 1.35; theme(t.site); $('name').textContent = t.site.name }
function start(run) { S.run = run; preview = null; view = null; queue = []; news = []; open(run); calc(); if (!run.log) { R0(); } show(town); draw() }
const R0 = () => { grow(4, false); S.run.grown = Math.max(S.run.grown, 4) };

// ---- drawing the panel
const pips = b => `<i class="pips" style="--n:${b % 10}"></i>`;
function draw() {
  for (const b of document.querySelectorAll('nav button')) b.setAttribute('aria-selected', b.dataset.t === tab); const p = $('panel'), R = S.run; p.dataset.t = tab; let h = '';
  if (tab === 'trades') {
    h = TRADES.map((t, i) => `<li id="r${i}" ${shown(i) ? '' : 'hidden'}><div><b>${t}</b><span class="n" id="a${i}"></span><small id="m${i}"></small>${`<i class="pips" id="p${i}"></i>`}</div><button class="buy" data-b="${i}" id="b${i}"></button></li>`).join('');
    h = `<ul class="trades">${h}</ul><p class="hint" id="hint"></p><button class="wide" id="all">Hire everyone you can afford</button>`;
  }
  if (tab === 'town') {
    const P = perks(); h = `<h2>How should it grow?</h2><div class="moods">${Object.entries(MOODS).map(([k, m]) => `<button data-m="${k}" aria-pressed="${R.mood === k}"><b>${m[0]}</b><small>${m[1]}</small></button>`).join('')}</div>
    <h2>This place</h2><p>${LANDS[town.site.land]} in ${CLIMES[town.site.clime].name}, laid out on ${PLANS[town.site.plan]}.</p><dl>${town.site.traits.map(t => `<div><dt>${t.t}</dt><dd>${t.d}</dd></div>`).join('')}${P.map(p => `<div><dt>The ${MARKS[p.m][0]}</dt><dd>${p.d}</dd></div>`).join('')}</dl>${P.length ? '' : '<p class="dim">No landmarks yet. The town builds its own, and each one helps in a different way every time.</p>'}
    <h2>Lately</h2><ul class="news">${news.slice(-10).reverse().map(n => `<li>${esc(n)}</li>`).join('')}</ul>`;
  }
  if (tab === 'legacy') {
    const g = gain(); if (sites) h = `<h2>Where next?</h2><p>Tap a place to look at it. ${esc(town.site.name)} will be kept in your atlas.</p><div class="sites">${sites.map((s, i) => `<button data-s="${i}" aria-pressed="${preview === i}" style="--c:${CLIMES[s.clime].sky};--g:${CLIMES[s.clime].grass[0]};--w:${CLIMES[s.clime].water}"><b>${s.name}</b><small>${LANDS[s.land]}, ${CLIMES[s.clime].name}</small>${s.traits.map(t => `<span>${t.t}: ${t.d}</span>`).join('')}</button>`).join('')}</div><div class="two"><button class="wide ghost" id="back">Stay here</button><button class="wide" id="settle" ${preview === null ? 'disabled' : ''}>${preview === null ? 'Pick a place' : 'Settle ' + sites[preview].name}</button></div>`;
    else h = `<div class="leave"><div><b class="big" id="gain">${g}</b><span id="gt"></span></div><button class="wide" id="go" ${g ? '' : 'disabled'}>Move on</button></div><h2>Spend stories <em>${S.stories} to spend</em></h2><ul class="ups">${SONGS.map(u => { const l = up(u.id), c = u.c(l); return `<li><div><b>${u.n}</b><small>${u.d(l)}</small></div>${l >= u.max ? '<span class="done">Done</span>' : `<button class="buy" data-u="${u.id}" ${S.stories < c ? 'disabled' : ''}>${c}<small>${c === 1 ? 'story' : 'stories'}</small></button>`}</li>` }).join('')}</ul>`;
  }
  if (tab === 'atlas') h = (S.past.length ? `<h2>Towns you've left <em>${S.n} so far</em></h2><div class="atlas">${S.past.map((q, i) => `<button data-p="${i}" aria-pressed="${view === i}">${q.pic ? `<img src="${esc(q.pic)}" alt="">` : ''}<b>${esc(q.name)}</b><small>${Math.floor(q.ppl)} people, ${q.marks} landmark${q.marks === 1 ? '' : 's'}</small></button>`).join('')}</div>${view !== null ? `<button class="wide" id="home">Back to ${esc(town.site.name)}</button>` : ''}` : `<h2>Your atlas is empty</h2><p>When you move on, the town you leave is kept here exactly as it stood. You can come back and look around it any time.</p>`) + `<h2>Your save</h2><p class="dim">The game saves in this browser. Copy the code to move it to another device.</p><div class="two"><button class="wide ghost" id="copy">Copy save code</button><button class="wide ghost" id="load">Load a code</button></div><label class="code" id="codebox" hidden>Save code<textarea id="code" rows="3" spellcheck="false"></textarea><button class="wide" id="loadgo">Load this save</button></label>`;
  p.innerHTML = h; tick();
}
const set = (id, v) => { const e = $(id); if (e && e.textContent !== v) e.textContent = v };
function tick() {
  const looking = view !== null || preview !== null; for (const i of ['coin', 'rate', 'line']) $(i).hidden = looking;
  const R = S.run; set('coin', fmt(R.coin)); set('rate', `+${fmt(R.a[0] * M.m[0])} a second`); set('ppl', view === null && preview === null ? `${fmt(M.ppl)} people` : 'Just looking');
  if (tab === 'trades') { TRADES.forEach((t, i) => { const e = $('r' + i); if (!e) return; const s = shown(i); if (e.hidden === s) e.hidden = !s; if (!s) return; const c = cost(i); set('a' + i, fmt(R.a[i])); set('m' + i, `×${fmt(M.m[i])}, ${i ? 'train ' + MAKES[i] : 'earn coin'}`); $('p' + i).style.setProperty('--n', R.b[i] % 10); const b = $('b' + i), can = R.coin >= c; set('b' + i, 'Hire ' + fmt(c)); if (b.disabled === can) b.disabled = !can }); const nx = R.b[0] < 10 ? 'Hire 10 of a trade to double it. The town builds itself as you earn.' : ''; set('hint', nx); $('hint').hidden = !nx }
  if (tab === 'legacy' && !sites) { const g = gain(), b = $('go'); set('gain', String(g)); set('gt', g ? ' stories to carry to the next town. Your coin and trades stay behind.' : ` stories yet. Earn ${fmt(1e9)} coin in this town first (${fmt(R.tot)} so far).`); if (b.disabled === !!g) b.disabled = !g }
  const dot = gain() > 0 && !S.n; $('legacydot').hidden = !dot;
}
// ---- visitors
const V_ = [
  () => { const c = Math.max(50, S.run.a[0] * M.m[0] * 150); return { d: `Take ${fmt(c)} coin`, f: () => { S.run.coin += c; S.run.tot += c } } },
  () => { const n = S.run.b.filter(b => b > 0).length || 1, i = Math.floor(Math.random() * n); return { d: `${TRADES[i]} ×2 in this town`, f: () => { S.run.gift[i] *= 2; calc() } } },
  () => ({ d: 'Raise 5 buildings now', f: () => { S.run.bonus += 5; paceT = 0 } }),
  () => ({ d: '+1 story when you leave', f: () => { S.run.more++; calc() } })];
const WHO = [['A cloth merchant', 'Her cart has lost a wheel and she needs a favour.'], ['A band of masons', 'They are between cathedrals and bored.'], ['A travelling player', 'He knows every song about every town but yours.'], ['An old soldier', 'She wants a quiet room and will pay for it.'], ['Two runaway monks', 'They brought the good books with them.'], ['A mapmaker', 'He insists that you are not on the map.']];
function visitor() { const o = shuffle(Math.random, V_).slice(0, 2).map(f => f()); offer = { who: pick(Math.random, WHO), o }; $('visit').hidden = false; set('visit', offer.who[0] + ' is at the gate') }
function hideOffer() { $('offer').hidden = true; $('visit').hidden = true; offer = null; S.run.visit = (80 + Math.random() * 60) / M.visit }
// ---- moving on
function scout() { const n = 3 + up('scout'), L = shuffle(Math.random, Object.keys(LANDS)), C2 = shuffle(Math.random, Object.keys(CLIMES).filter(c => c !== town.site.clime)); sites = Array.from({ length: n }, (_, i) => makeSite(Math.floor(Math.random() * 2 ** 31), L[i % 6], C2[i % 5])); preview = null; draw() }
function settle() { const s = sites[preview], g = gain(), old = town; show(old); V.orbit.dist = V.orbit.want; V.time(.27); V.frame(.001); let pic = ''; try { pic = V.snap() } catch (e) { } S.past.unshift({ seed: S.run.seed, land: S.run.land, clime: S.run.clime, log: S.run.log, name: old.site.name, ppl: M.ppl, marks: old.marks.length, pic }); S.past = S.past.slice(0, 40); S.n++; S.stories += g; S.told += g; sites = null; tab = 'trades'; start(newRun(s.seed, s.land, s.clime)); say(`${s.name}. Nothing here yet but a crossroads and four families.`); save() }

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset, id = b.id;
  if (d.t) { if (tab === d.t && !$('app').classList.contains('look')) return; tab = d.t; $('app').classList.remove('look'); if (tab !== 'legacy' && sites) { sites = null; if (preview !== null) { preview = null; show(town) } } if (tab !== 'atlas' && view !== null) { view = null; show(town) } size(); $('panel').scrollTop = 0; return draw() }
  if (d.b) { buy(+d.b, 1); return tick() } if (id === 'all') { for (let i = 6; i >= 0; i--) buy(i, 400); return tick() }
  if (d.m) { S.run.mood = d.m; calc(); return draw() }
  if (d.u) { const u = SONGS.find(x => x.id === d.u), c = u.c(up(u.id)); if (S.stories >= c && up(u.id) < u.max) { S.stories -= c; S.up[u.id] = up(u.id) + 1; calc(); draw(); save() } return }
  if (id === 'go') return scout(); if (id === 'back') { sites = null; if (preview !== null) { preview = null; show(town) } return draw() }
  if (d.s) { preview = +d.s; show(new Town(sites[preview])); V.orbit.want = V.orbit.dist = 210 * Math.max(1, .8 / ($('c').clientWidth / $('c').clientHeight)); V.orbit.user = 1; return draw() } if (id === 'settle') return settle();
  if (d.p) { view = +d.p; const q = S.past[view], t = new Town(makeSite(q.seed, q.land, q.clime)); for (const ch of q.log) t.place(ch); show(t); return draw() } if (id === 'home') { view = null; show(town); return draw() }
  if (id === 'look') { $('app').classList.toggle('look'); set('look', $('app').classList.contains('look') ? 'Back to work' : 'Look around'); return size() }
  if (id === 'visit' && offer) { $('offer').innerHTML = `<b>${offer.who[0]}</b><p>${offer.who[1]}</p><div class="two">${offer.o.map((o, i) => `<button class="wide" data-o="${i}">${o.d}</button>`).join('')}</div>`; $('offer').hidden = false; $('visit').hidden = true; return }
  if (d.o && offer) { offer.o[+d.o].f(); hideOffer(); return tick() }
  if (id === 'copy') { save(); const t = btoa(unescape(encodeURIComponent(JSON.stringify({ ...S, past: S.past.map(p => ({ ...p, pic: '' })), at: Date.now() })))), box = () => { $('codebox').hidden = false; $('code').value = t; $('code').select() }; try { navigator.clipboard.writeText(t).then(() => { b.textContent = 'Copied' }, box) } catch (x) { box() } return }
  if (id === 'load') { $('codebox').hidden = false; return $('code').focus() }
  if (id === 'loadgo') { try { const o = JSON.parse(decodeURIComponent(escape(atob($('code').value.trim())))); if (!o.run || o.v !== 1) throw 0; S = o; tab = 'trades'; start(S.run); save() } catch (x) { b.textContent = 'That code did not work' } }
});
let tipT = 0; const LV = ['A hut', 'A cottage', 'A timber house', 'A stone house', 'A grand house'];
V.onTap = h => { const e = $('tip'); if (!h) { e.hidden = true; return } const b = h.b; e.innerHTML = b.kind === 'h' ? `<b>The ${b.fam}s</b>${LV[b.level]} on ${b.street}, here since ${b.year}` : `<b>${b.name}</b>${b.kind === 'm' ? 'Built' : 'Opened'} in ${b.year}, by ${b.street}`; e.style.left = clamp(h.x, 96, $('c').clientWidth - 96) + 'px'; e.style.top = Math.max(120, h.y - 14) + 'px'; e.hidden = false; tipT = 3.5 };
function size() { const c = $('scene'); V.size(c.clientWidth, c.clientHeight) }
// ---- boot
function boot(d) {
  let s = d && d.S; if (!s) try { s = JSON.parse(localStorage.getItem(KEY)) } catch (e) { } S = s && s.v === 1 ? s : fresh(); V.calm = matchMedia('(prefers-reduced-motion:reduce)').matches; V.init($('c'));
  const c = $('scene'), first = !S.run; if (first) { const seed = Math.floor(Math.random() * 2 ** 31); S.run = newRun(seed) } start(S.run); size(); V.orbit.want = V.orbit.want; V.time(.16);
  if (first) { save(); say(`${town.site.name}. A crossroads and four families.`) } else { away((Date.now() - (S.at || Date.now())) / 1e3) }
  new ResizeObserver(size).observe(c); window.claude?.hot?.snapshot(() => ({ S: { ...S, at: Date.now() } })); draw(); $('wait').hidden = true; last = performance.now(); next()
}
function away(sec) { sec = Math.min(12 * 3600, sec); if (!(sec > 20)) return; const c0 = S.run.coin, k = .3 + up('home') * .14, n = 300, b0 = town.b.length; for (let i = 0; i < n; i++) { earn(sec / n, k); auto() } calc(); grow(60, false); if (view === null && preview === null) show(town); if (S.run.coin > c0 * 1.01) { const nb = town.b.length - b0; say(`While you were away: ${fmt(S.run.coin - c0)} coin${nb ? ` and ${nb} new building${nb === 1 ? '' : 's'}` : ''}.`) } }
let raf = 0, hid = 0; const next = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop) };
const auto = () => { for (let i = Math.min(7, up('steward')) - 1; i >= 0; i--) buy(i, 10) };
let last = 0, tk = 0, au = 0;
function loop(t) {
  const raw = Math.max(0, Math.min(3600, (t - last) / 1e3 || 0)), dt = Math.min(.1, raw); last = t; earn(Math.min(5, raw)); au += raw; if (au > 1) { au = 0; auto() }
  const idle = view === null && preview === null; if ((paceT -= dt) < 0 && idle) { const back = queue.length + wants() - S.run.grown; if (grow(1, true)) paceT = back > 30 ? .35 : back > 8 ? .7 : 1.1; else paceT = .3 }
  if (!offer && S.run.b[0] >= 10 && idle && (S.run.visit -= dt) < 0) visitor(); if (tipT > 0 && (tipT -= dt) <= 0) $('tip').hidden = true;
  V.frame(dt); if ((tk += dt) > .12) { tk = 0; tick() } if ((saveT += dt) > 8) { saveT = 0; save() } if (!document.hidden) next()
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { hid = Date.now(); save() } else { last = performance.now(); if (hid) away((Date.now() - hid) / 1e3); hid = 0; next() } }); addEventListener('pagehide', save);
window.HS = { get S() { return S }, get town() { return town }, buy, earn, grow, calc, draw, gain, auto, tick, get M() { return M }, wants, scout, settle: i => { preview = i; settle() }, level };
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data ?? {});
}
