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
const startCoin = l => l ? 10 ** (1 + l * .8) : 0;
const PERKS = [
  ...TRADES.map((t, i) => ({ d: `${t} ×${2 + i}`, trade: i, x: 2 + i })), { d: 'Every trade ×2', all: 2 }, { d: 'Every trade ×2', all: 2 }, { d: 'Town grows 10% bigger', grow: .1 }, { d: 'Prices rise more slowly', cheap: 1 }, { d: '+4 stories when you leave', story: 4 }, { d: 'Woodcutters ×5', trade: 0, x: 5 }];
let S, town, view = null, tab = 'trades', free = [], queue = [], paceT = 0, saveT = 0, preview = null, offer = null, sites = null, news = [], mate = 0;
// Great works: what each of the five stages costs, and when the plan first appears
const GREAT = { 1: { cost: [2e4, 2e5, 2e6, 1.2e7, 6e7], opens: 4e3 }, 2: { cost: [1e15, 1e17, 1e20, 1e23, 1e27], opens: 1e13 } };
const NAMES = 'Marta Tobin Isolde Perrin Agnes Wilmot Sabra Corwin Hester Aldo Bettany Osric Linnet Jory Maud Fenn Rosalind Barnaby Thea Gideon Wenna Piers Odile Hugh'.split(' ');
const CRAFT = ['master woodcutter', 'champion farmer', 'master miller', 'master smith', 'famous merchant', 'master mason', 'great scholar'];
const YEAR = 14; // seconds of play in a year of a townsperson's life
const fresh = () => ({ v: 1, stories: 0, told: 0, up: {}, past: [], n: 0, run: null, met: {}, turns: 0 });
const newRun = (seed, land, clime) => { const c = startCoin(S.up.cart || 0); return { seed, land, clime, map: 2, one: 1, log: '', coin: c, tot: c, a: [0, 0, 0, 0, 0, 0, 0], b: [0, 0, 0, 0, 0, 0, 0], gift: [1, 1, 1, 1, 1, 1, 1], bonus: 0, more: 0, mood: 'g', grown: 0, visit: 45, t: 0, age: 1, work: null, choice: '', folk: [], fest: 0, nextFest: 150 } };
// Saves from before ages load as Medieval towns, with their big choice still to make. Nothing is taken away.
function mend(s) { if (!s || s.v !== 1) return null; s.met ||= {}; s.turns ||= 0; const R = s.run; if (R) { if (!R.age) { R.ease = R.b.map(b => rise(b) - Math.floor(b / 10)); R.age = 2; R.work = null; R.choice = '' } else if (!R.one) R.ease = R.b.map((b, i) => rise(b) - wasRise(b) + (R.ease ? R.ease[i] : 0)); if (!R.one) { R.one = 1; R.a = R.a.map((a, i) => a && Math.max(1, a / skill(R.b[i]))) } R.folk ||= []; R.fest ||= 0; R.nextFest ??= 150 } return s }
const up = id => S.up[id] || 0;
const perks = () => { const p = shuffle(RNG(mix(S.run.seed, 4242)), PERKS); return town.marks.map((m, i) => ({ m, ...p[i % p.length] })) };
const skill = b => { let x = 1; for (let k = 0; k * 10 < b; k++) x *= (1 + share(k)) ** Math.min(10, b - k * 10); return x }; // every hire adds one worker and makes the whole trade this much better
const miles = b => { let x = skill(b); for (let j = Math.floor(b / 10) - 1; j >= 0; j--) x *= mile(j); return x }, mile = j => Math.min(5, 2 + j * .5); // every 10th hire: ×2, ×2.5, ×3 ...
let heat = 0; // how well stoked the hearth is, 0 to 1
const boost = () => (1 + heat * .25) * (S.run.fest > 0 ? 2 + (S.run.cheer || 0) : 1);
let M = {}; // multipliers, worked out again when something changes
function calc() {
  const R = S.run, T = town.site.traits, P = perks(), all = P.reduce((a, p) => a * (p.all || 1), 1) * T.reduce((a, t) => a * (t.all || 1), 1) * 1.5 ** up('songs');
  let ppl = town.people() * T.reduce((a, t) => a * (t.pop || 1), 1); const folk = 1 + ppl * (R.mood === 'u' ? .0065 : .005);
  M = { ppl, folk, m: R.b.map((b, i) => miles(b) * all * folk * R.gift[i] * R.folk.reduce((a, f) => f.j === i ? a * f.x : a, 1) * (R.choice === 'M' ? 3 : 1) * [...T, ...P].reduce((a, t) => t.trade === i ? a * t.x : a, 1) * (i === 0 && R.mood === 's' ? 1.5 : 1)), grow: 1 + up('build') * .08 + [...T, ...P].reduce((a, t) => a + (t.grow || 0), 0), cheap: P.some(p => p.cheap), visit: T.reduce((a, t) => a * (t.visit || 1), 1), story: T.reduce((a, t) => a + (t.story || 0), 1) * (R.choice === 'Y' ? 1.5 : 1) * (R.work && R.age === 2 && R.work.n >= 5 ? 2 : 1), more: P.reduce((a, p) => a + (p.story || 0), 0) + R.more };
}
// Prices follow what hires are worth: ten hires that multiply a trade by 8 move the price as far as three plain doublings would.
// The first ten stay flat; after that the price also climbs a little inside each ten.
const share = k => Math.min(.2, .08 + .02 * k), rung = [0]; for (let k = 0; k < 100; k++) rung.push(rung[k] + 1 + (Math.log2((1 + share(k)) ** 10 * mile(k)) - 1) * (k ? 1.1 : 1.2));
const rise = b => { const k = Math.floor(b / 10); return rung[k] + (k ? (rung[k + 1] - rung[k]) * (b % 10) / 10 * .5 : 0) };
// what rise() was in the preview, so those saves keep the prices they had
const wasRise = b => { const f = k => 1 + (Math.log2((1 + Math.min(.25, .1 + .03 * k)) ** 10 * mile(k)) - 1) * (k ? .8 : .3), k = Math.floor(b / 10); let x = 0; for (let j = 0; j < k; j++) x += f(j); return x + (k ? f(k) * (b % 10) / 10 * .5 : 0) };
const cost = i => { const q = rise(S.run.b[i]) - (S.run.ease ? S.run.ease[i] : 0); return BASE[i] * GROW[i] ** (q + Math.max(0, q - 1) ** 2 * (M.cheap ? .07 : .09)) };
const shown = i => !i || (S.run.age > 1 || i < 4) && S.run.b[i - 1] > 0 && (S.run.b[i] > 0 || S.run.tot > BASE[i] * .02 || S.run.b[i - 1] >= 5);
const level = () => Math.log10(S.run.tot + 1), wants = () => Math.min(540, Math.floor(4.7 * level() ** 1.2 * M.grow)) + S.run.bonus;
const gain = () => { const L = level(); return L < 9 || S.run.age < 2 ? 0 : Math.floor(((L - 8) ** 1.45 / 1.6 + town.marks.length + 1) * M.story) + M.more };
function buy(i, max) { const R = S.run; let n = 0; for (let k = 0; k < max; k++) { if (R.b[i] >= 990 || i && !R.b[i - 1] || i > 3 && R.age < 2) break; const c = cost(i); if (R.coin < c) break; R.coin -= c; R.a[i]++; R.b[i]++; n++; calc(); if (R.b[i] % 10 === 0 || R.b[i] === 1) { queue.push(String(i)); if (R.b[i] === 10) meet(i) } } return n }
function earn(dt, k = 1) { const R = S.run, m = M.m; for (let i = 6; i > 0; i--)R.a[i - 1] += R.a[i] * m[i] * .01 * dt * k; const g = R.a[0] * m[0] * dt * k * (k === 1 ? boost() : 1); R.coin = Math.min(1e300, R.coin + g); R.tot = Math.min(1e300, R.tot + g); R.t += dt }
function grow(n, show) { // let the town take n steps
  const R = S.run; for (let i = 0; i < n; i++) { let ch; while (queue.length && !ch) ch = town.step(+queue.shift()); if (!ch) { if (R.grown >= wants()) return i; ch = R.mood; R.grown++ } step(ch, show) } return n
}
function step(ch, show) { const c = town.place(ch); S.run.log = town.log; if (show) { V.change(c.changes); const t = c.news.at(-1); if (t) say(t) } else if (c.news.length) news.push(...c.news.slice(-1)); news = news.slice(-14); calc() }
const say = t => { news.push(t); const e = $('line'); e.textContent = t; e.style.animation = 'none'; e.offsetWidth; e.style.animation = ''; if (tab === 'town') draw() };
function save() { try { localStorage.setItem(KEY, JSON.stringify({ ...S, at: Date.now() })) } catch (e) { } }
function theme(site) { const c = CLIMES[site.clime], r = document.documentElement.style; r.setProperty('--s', c.sheet); r.setProperty('--s2', c.sheet2); r.setProperty('--ac', c.accent) }
function open(run) { town = new Town(makeSite(run.seed, run.land, run.clime, run.map)); for (const ch of run.log) town.place(ch); }
function show(t) { V.load(t); V.orbit.tx = V.orbit.tz = 0; V.orbit.dist = V.orbit.want * 1.35; theme(t.site); $('name').textContent = t.site.name }
function start(run) { S.run = run; preview = null; view = null; queue = []; news = []; open(run); calc(); if (!run.log) { step('A', false); R0() } show(town); draw() }
const R0 = () => { grow(4, false); S.run.grown = Math.max(S.run.grown, 4) };

// ---- great works and the turn of an age
const great = () => GREAT[S.run.age], past = () => 10 ** (2.6 * (S.turns - (S.run.age > 1 && S.run.turned ? 1 : 0))), price = () => great().cost[S.run.work.n] * past() * (S.run.choice === 'K' ? .25 : 1);
function plan() { const R = S.run; if (!R.work && R.tot >= great().opens * past() && (R.age < 2 || R.choice)) { R.work = { n: 0 }; step('G', true); draw() } }
function fund() { const R = S.run; if (!R.work || R.work.n > 4 || R.coin < price()) return false; R.coin -= price(); R.work.n++; step('F', true); V.stoke(25); if (R.work.n > 4 && R.age === 2) party(); calc(); save(); return true }
function choose(c) { const R = S.run; if (R.choice || !CHOICES[c] || R.age === 1 && !(R.work && R.work.n > 4)) return; if (R.age === 1) { step('B', true); R.age = 2; R.work = null; R.turned = 1; S.turns++ } R.choice = c; step(c, true); calc(); V.stoke(60); V.orbit.tx = V.orbit.tz = 0; party(); draw(); save() }
// ---- people who matter: each lifts a trade, grows old, and passes it to an apprentice who is better still
const someone = () => { const homes = town.b.filter(b => b.kind === 'h'); return { n: pick(Math.random, NAMES.filter(n => !S.run.folk.some(f => f.n === n))), fam: homes.length ? pick(Math.random, homes).fam : pick(Math.random, FAM) } };
function meet(i) { const R = S.run; if (R.folk.length > 3 || R.folk.some(f => f.j === i)) return; const f = { ...someone(), j: i, x: 1.5, y: 22 + Math.random() * 16, to: 62 + Math.random() * 14 }; R.folk.push(f); calc(); say(`${f.n} ${f.fam} turns out to be a ${CRAFT[i]}. ${TRADES[i]} ×${f.x}.`); if (tab === 'town') draw() }
function live(dt) { for (const f of S.run.folk) if ((f.y += dt / YEAR) >= f.to) { const was = `Old ${f.n} ${f.fam} has died at ${Math.floor(f.y)}`, q = someone(); f.old = f.n; f.n = q.n; f.fam = q.fam; f.x = Math.min(10, f.x + .25); f.y = 19 + Math.random() * 8; f.to = 62 + Math.random() * 14; calc(); say(`${was}. The apprentice, ${f.n}, is better still: ${TRADES[f.j]} ×${f.x}.`); if (tab === 'town') draw() } }
// ---- the fire, and festivals
function stoke() { const R = S.run, c = Math.max(1, R.a[0] * M.m[0] * .03); R.coin += c; R.tot += c; heat = Math.min(1, heat + .07); V.stoke(4); cheer(); tick() }
function cheer() { if (S.run.fest > 0) { S.run.cheer = Math.min(2, (S.run.cheer || 0) + .05); V.cheer() } }
function party() { S.run.fest = 30; S.run.cheer = 0; S.run.nextFest = 300 + Math.random() * 120 }

// ---- drawing the panel
const pips = b => `<i class="pips" style="--n:${b % 10}"></i>`;
function draw() {
  for (const b of document.querySelectorAll('nav button')) b.setAttribute('aria-selected', b.dataset.t === tab); const p = $('panel'), R = S.run; p.dataset.t = tab; let h = '';
  if (tab === 'trades') {
    h = TRADES.map((t, i) => `<li id="r${i}" ${shown(i) ? '' : 'hidden'}><div><b>${t}</b><span class="n" id="a${i}"></span><small id="m${i}"></small>${`<i class="pips" id="p${i}"></i>`}</div><button class="buy" data-b="${i}" id="b${i}"><span id="h${i}"></span><small id="c${i}"></small></button></li>`).join('');
    h = `<div id="work"></div><ul class="trades">${h}</ul><p class="hint" id="hint"></p><button class="wide" id="all">Hire everyone you can afford</button>`;
  }
  if (tab === 'town') {
    const P = perks(); h = `<h2>How should it grow?</h2><div class="moods">${Object.entries(MOODS).map(([k, m]) => `<button data-m="${k}" aria-pressed="${R.mood === k}"><b>${m[0]}</b><small>${m[1]}</small></button>`).join('')}</div>
    <h2>This place</h2><p>${LANDS[town.site.land]} in ${CLIMES[town.site.clime].name}, laid out on ${PLANS[town.site.plan]}.${R.choice ? ` ${R.choice === 'Y' ? 'An' : 'A'} ${CHOICES[R.choice].n.toLowerCase()}: ${CHOICES[R.choice].d.toLowerCase()}.` : ''}</p><dl>${town.site.traits.map(t => `<div><dt>${t.t}</dt><dd>${t.d}</dd></div>`).join('')}${P.map(p => `<div><dt>The ${MARKS[p.m][0]}</dt><dd>${p.d}</dd></div>`).join('')}</dl>${P.length ? '' : '<p class="dim">No landmarks yet. The town builds its own, and each one helps in a different way every time.</p>'}
    ${R.folk.length ? `<h2>People who matter</h2><dl>${R.folk.map(f => `<div><dt>${f.n} ${f.fam}, ${Math.floor(f.y)}<small>${CRAFT[f.j]}${f.old ? ', learned from ' + f.old : ''}</small></dt><dd>${TRADES[f.j]} ×${f.x}</dd></div>`).join('')}</dl>` : ''}
    <h2>Lately</h2><ul class="news">${news.slice(-10).reverse().map(n => `<li>${esc(n)}</li>`).join('')}</ul>`;
  }
  if (tab === 'legacy') {
    const g = gain(); if (sites) h = `<h2>Where next?</h2><p>Tap a place to look at it. ${esc(town.site.name)} will be kept in your atlas.</p><div class="sites">${sites.map((s, i) => `<button data-s="${i}" aria-pressed="${preview === i}" style="--c:${CLIMES[s.clime].sky};--g:${CLIMES[s.clime].grass[0]};--w:${CLIMES[s.clime].water}"><b>${s.name}</b><small>${LANDS[s.land]}, ${CLIMES[s.clime].name}</small>${s.traits.map(t => `<span>${t.t}: ${t.d}</span>`).join('')}</button>`).join('')}</div>${R.folk.length ? `<h2>Who comes with you?</h2><div class="moods">${R.folk.map((f, i) => `<button data-f="${i}" aria-pressed="${mate === i}"><b>${f.n} ${f.fam}</b><small>${CRAFT[f.j]}, ${TRADES[f.j]} ×${f.x}</small></button>`).join('')}</div>` : ''}<div class="two"><button class="wide ghost" id="back">Stay here</button><button class="wide" id="settle" ${preview === null ? 'disabled' : ''}>${preview === null ? 'Pick a place' : 'Settle ' + sites[preview].name}</button></div>`;
    else h = `<div class="leave"><div><b class="big" id="gain">${g}</b><span id="gt"></span></div><button class="wide" id="go" ${g ? '' : 'disabled'}>Move on</button></div><h2>Spend stories <em>${S.stories} to spend</em></h2><ul class="ups">${SONGS.map(u => { const l = up(u.id), c = u.c(l); return `<li><div><b>${u.n}</b><small>${u.d(l)}</small></div>${l >= u.max ? '<span class="done">Done</span>' : `<button class="buy" data-u="${u.id}" ${S.stories < c ? 'disabled' : ''}>${c}<small>${c === 1 ? 'story' : 'stories'}</small></button>`}</li>` }).join('')}</ul>`;
  }
  if (tab === 'atlas') h = (S.past.length ? `<h2>Towns you've left <em>${S.n} so far</em></h2><div class="atlas">${S.past.map((q, i) => `<button data-p="${i}" aria-pressed="${view === i}">${q.pic ? `<img src="${esc(q.pic)}" alt="">` : ''}<b>${esc(q.name)}</b><small>${Math.floor(q.ppl)} people, ${q.marks} landmark${q.marks === 1 ? '' : 's'}</small></button>`).join('')}</div>${view !== null ? `<button class="wide" id="home">Back to ${esc(town.site.name)}</button>` : ''}` : `<h2>Your atlas is empty</h2><p>When you move on, the town you leave is kept here exactly as it stood. You can come back and look around it any time.</p>`) + `<h2>Your save</h2><p class="dim">The game saves in this browser. Copy the code to move it to another device.</p><div class="two"><button class="wide ghost" id="copy">Copy save code</button><button class="wide ghost" id="load">Load a code</button></div><label class="code" id="codebox" hidden>Save code<textarea id="code" rows="3" spellcheck="false"></textarea><button class="wide" id="loadgo">Load this save</button></label>`;
  p.innerHTML = h; tick();
}
function workCard() {
  const R = S.run; if (R.age > 1 && !R.choice || R.work && R.age === 1 && R.work.n > 4) return `<div class="work"><b>${R.age > 1 ? 'What kind of town is this?' : 'The hearth-hall is finished. What will this town be?'}</b><p>You choose once, and the town builds to match.</p>${Object.entries(CHOICES).map(([k, c]) => `<button class="pick" data-c="${k}"><b>${c.n}</b><span>${c.d}</span><small>${c.see}</small></button>`).join('')}</div>`;
  if (!R.work) return R.age === 1 && R.b[0] >= 10 ? `<div class="work"><b>The hearth-hall</b><p>Earn ${fmt(great().opens * past())} coin in this town and the elders will draw up a plan.</p></div>` : '';
  const n = R.work.n, name = R.age === 1 ? 'hearth-hall' : 'minster'; if (n > 4) return `<div class="work"><b>The minster stands</b><p>Stories are doubled when you move on from here. The Renaissance is the next age to be built.</p></div>`;
  return `<div class="work"><b>The ${name}</b><i class="stages">${[0, 1, 2, 3, 4].map(k => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</i><p>${R.age === 1 ? 'Finish it and the town enters the Medieval age.' : 'The greatest building of the age. Finish it to double your stories.'}</p><button class="wide" id="fund">${['Break ground', 'Raise the frame', 'Build higher', 'Close the roof', 'Finish it'][n]} for ${fmt(price())}</button></div>`;
}
const set = (id, v) => { const e = $(id); if (e && e.textContent !== v) e.textContent = v };
function tick() {
  const looking = view !== null || preview !== null; for (const i of ['coin', 'rate', 'line']) $(i).hidden = looking;
  const R = S.run; set('coin', fmt(R.coin)); set('rate', `+${fmt(R.a[0] * M.m[0] * boost())} a second`); const st = $('stoke'); st.hidden = looking; st.style.setProperty('--h', Math.round(heat * 100) + '%'); set('stokeT', R.fest > 0 ? `Festival ×${(2 + (R.cheer || 0)).toFixed(1)}` : 'Stoke'); st.classList.toggle('fest', R.fest > 0); set('ppl', view === null && preview === null ? `${fmt(M.ppl)} people, ${R.age === 1 ? 'Hearth' : 'Medieval'} age` : 'Just looking');
  if (tab === 'trades') { TRADES.forEach((t, i) => { const e = $('r' + i); if (!e) return; const s = shown(i); if (e.hidden === s) e.hidden = !s; if (!s) return; const c = cost(i); set('a' + i, fmt(R.a[i])); set('m' + i, `×${fmt(M.m[i])}, ${R.b[i] ? `+${Math.round(share(Math.floor(R.b[i] / 10)) * 100)}% a hire, ${10 - R.b[i] % 10} more for ×${mile(Math.floor(R.b[i] / 10))}` : i ? 'train ' + MAKES[i] : 'earn coin'}`); $('p' + i).style.setProperty('--n', R.b[i] % 10); const b = $('b' + i), can = R.coin >= c; set('h' + i, 'Hire 1'); set('c' + i, fmt(c)); if (b.disabled === can) b.disabled = !can }); const nx = !R.b[0] && R.coin < 10 ? 'Tap the fire to earn your first coins.' : R.b[0] < 10 ? 'Every hire makes the whole trade better. Every tenth is a big jump, and the town shows it.' : ''; const wk = workCard(); if (wk !== $('work').was) { $('work').was = wk; $('work').innerHTML = wk } const fb = $('fund'); if (fb && R.work && R.work.n < 5) { const no = R.coin < price(); if (fb.disabled !== no) fb.disabled = no } set('hint', nx); $('hint').hidden = !nx }
  if (tab === 'legacy' && !sites) { const g = gain(), b = $('go'); set('gain', String(g)); set('gt', g ? ' stories to carry to the next town. Your coin and trades stay behind.' : S.run.age < 2 ? ' stories yet. Finish the hearth-hall first, and the town will have stories worth telling.' : ` stories yet. Earn ${fmt(1e9)} coin in this town first (${fmt(R.tot)} so far).`); if (b.disabled === !!g) b.disabled = !g }
  const dot = gain() > 0 && !S.n; $('legacydot').hidden = !dot;
}
// ---- visitors
const V_ = [ // k is 1 for a stranger, 3 for a friend who has come back
  k => { const c = Math.max(50, S.run.a[0] * M.m[0] * 150 * k); return { d: `Take ${fmt(c)} coin`, f: () => { S.run.coin += c; S.run.tot += c } } },
  k => { const n = S.run.b.filter(b => b > 0).length || 1, i = Math.floor(Math.random() * n); return { d: `${TRADES[i]} ×${1 + k} in this town`, f: () => { S.run.gift[i] *= 1 + k; calc() } } },
  k => ({ d: `Raise ${5 * k} buildings now`, f: () => { S.run.bonus += 5 * k; paceT = 0 } }),
  k => ({ d: k > 1 ? '+3 stories when you leave' : '+1 story when you leave', f: () => { S.run.more += k; calc() } })];
const WHO = [['A cloth merchant', 'Her cart has lost a wheel and she needs a favour.'], ['A band of masons', 'They are between cathedrals and bored.'], ['A travelling player', 'He knows every song about every town but yours.'], ['An old soldier', 'She wants a quiet room and will pay for it.'], ['Two runaway monks', 'They brought the good books with them.'], ['A mapmaker', 'He insists that you are not on the map.']];
// Trouble: a sure small gain or a bold even chance at a big one. You never lose anything you have.
const TROUBLE = [['Wolves by the fields', 'Yellow eyes beyond the last fence, and the sheep know it.', 'Bang pots at them', 'Hunt them for pelts', 'The hunters come home singing', 'The wolves were gone by dawn'], ['Bandits on the road', 'They have a chest they clearly did not buy.', 'Shut the gate and wait', 'Take the chest back', 'The chest is yours, and so is their cart', 'They ran, and took the chest along'], ['Smoke in the woods', 'Something is burning that should not be.', 'Dig a firebreak', 'Go and look', 'An abandoned camp, stuffed with silver', 'Only a very embarrassed charcoal burner'], ['Lights in the old barrow', 'Nobody has opened it in four hundred years.', 'Leave out some milk', 'Go inside', 'The dead king was generous', 'Just foxes, with a lantern somehow'], ['A flood coming', 'The water is up to the second step.', 'Stack sandbags', 'Ride it for driftwood', 'Half a merchant ship floats in', 'It went down as fast as it came']];
function visitor() {
  if (Math.random() < .36) { const t = pick(Math.random, TROUBLE), rate = Math.max(1, S.run.a[0] * M.m[0]), a = Math.max(40, rate * 60), b = Math.max(300, rate * 420) * (S.run.choice === 'K' ? 2 : 1); offer = { who: t, o: [{ d: `${t[2]}: ${fmt(a)} coin`, f: () => { S.run.coin += a; S.run.tot += a } }, { d: `${t[3]}: even chance of ${fmt(b)}`, f: () => { if (Math.random() < .5) { S.run.coin += b; S.run.tot += b; V.stoke(30); say(`${t[4]}. ${fmt(b)} coin!`) } else say(`${t[5]}. No harm done.`) } }] }; $('visit').hidden = false; return set('visit', t[0]) }
  const w = pick(Math.random, WHO), again = (S.met[w[0]] || 0) > 0 && Math.random() < .6; offer = { who: again ? [w[0], 'You helped once before, and it was not forgotten.'] : w, met: w[0], o: shuffle(Math.random, V_).slice(0, 2).map(f => f(again ? 3 : 1)) }; $('visit').hidden = false; set('visit', again ? w[0].replace(/^An? |^Two /, 'The ') + (w[0].startsWith('Two') ? ' are back' : ' is back') : w[0] + (w[0].startsWith('Two') ? ' are at the gate' : ' is at the gate'))
}
function hideOffer() { $('offer').hidden = true; $('visit').hidden = true; offer = null; S.run.visit = (80 + Math.random() * 60) / M.visit }
// ---- moving on
function scout() { const n = 3 + up('scout'), L = shuffle(Math.random, Object.keys(LANDS)), C2 = shuffle(Math.random, Object.keys(CLIMES).filter(c => c !== town.site.clime)); sites = Array.from({ length: n }, (_, i) => makeSite(Math.floor(Math.random() * 2 ** 31), L[i % 6], C2[i % 5], 2)); preview = null; mate = 0; draw() }
function settle() { const s = sites[preview], g = gain(), old = town, pal = S.run.folk[mate]; show(old); V.orbit.dist = V.orbit.want; V.time(.27); V.frame(.001); let pic = ''; try { pic = V.snap() } catch (e) { } S.past.unshift({ seed: S.run.seed, land: S.run.land, clime: S.run.clime, map: S.run.map, log: S.run.log, name: old.site.name, ppl: M.ppl, marks: old.marks.length, pic }); S.past = S.past.slice(0, 40); S.n++; S.stories += g; S.told += g; sites = null; tab = 'trades'; const run = newRun(s.seed, s.land, s.clime); if (pal) { pal.y = Math.min(pal.y, 50); run.folk = [pal] } heat = 0; start(run); say(pal ? `${s.name}. ${pal.n} lights the first fire.` : `${s.name}. Nothing here yet but a crossroads and a fire.`); save() }

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset, id = b.id;
  if (d.t) { if (tab === d.t && !$('app').classList.contains('look')) return; tab = d.t; $('app').classList.remove('look'); if (tab !== 'legacy' && sites) { sites = null; if (preview !== null) { preview = null; show(town) } } if (tab !== 'atlas' && view !== null) { view = null; show(town) } size(); $('panel').scrollTop = 0; return draw() }
  if (d.b) { buy(+d.b, 1); return tick() } if (id === 'all') { for (let i = 6; i >= 0; i--) buy(i, 400); return tick() }
  if (d.m) { S.run.mood = d.m; calc(); return draw() }
  if (d.u) { const u = SONGS.find(x => x.id === d.u), c = u.c(up(u.id)); if (S.stories >= c && up(u.id) < u.max) { S.stories -= c; S.up[u.id] = up(u.id) + 1; calc(); draw(); save() } return }
  if (id === 'stoke') return stoke(); if (id === 'fund') { fund(); return tick() } if (d.c) return choose(d.c); if (d.f) { mate = +d.f; return draw() }
  if (id === 'go') return scout(); if (id === 'back') { sites = null; if (preview !== null) { preview = null; show(town) } return draw() }
  if (d.s) { preview = +d.s; show(new Town(sites[preview])); V.orbit.want = V.orbit.dist = 3.5 * sites[preview].rad * Math.max(1, .8 / ($('c').clientWidth / $('c').clientHeight)); V.orbit.user = 1; return draw() } if (id === 'settle') return settle();
  if (d.p) { view = +d.p; const q = S.past[view], t = new Town(makeSite(q.seed, q.land, q.clime, q.map)); for (const ch of q.log) t.place(ch); show(t); return draw() } if (id === 'home') { view = null; show(town); return draw() }
  if (id === 'fly') return fly(true);
  if (id === 'look') { $('app').classList.toggle('look'); set('look', $('app').classList.contains('look') ? 'Back to work' : 'Look around'); return size() }
  if (id === 'visit' && offer) { $('offer').innerHTML = `<b>${offer.who[0]}</b><p>${offer.who[1]}</p><div class="two">${offer.o.map((o, i) => `<button class="wide" data-o="${i}">${o.d}</button>`).join('')}</div>`; $('offer').hidden = false; $('visit').hidden = true; return }
  if (d.o && offer) { if (offer.met) S.met[offer.met] = (S.met[offer.met] || 0) + 1; offer.o[+d.o].f(); hideOffer(); return tick() }
  if (id === 'copy') { save(); const t = btoa(unescape(encodeURIComponent(JSON.stringify({ ...S, past: S.past.map(p => ({ ...p, pic: '' })), at: Date.now() })))), box = () => { $('codebox').hidden = false; $('code').value = t; $('code').select() }; try { navigator.clipboard.writeText(t).then(() => { b.textContent = 'Copied' }, box) } catch (x) { box() } return }
  if (id === 'load') { $('codebox').hidden = false; return $('code').focus() }
  if (id === 'loadgo') { try { const o = JSON.parse(decodeURIComponent(escape(atob($('code').value.trim())))); if (!o.run || o.v !== 1) throw 0; S = mend(o); tab = 'trades'; start(S.run); save() } catch (x) { b.textContent = 'That code did not work' } }
});
// the camera floats through the town by itself until the screen is touched
let awake = null;
function fly(on) {
  $('app').classList.toggle('fly', on); $('tip').hidden = true; size(); V.fly(on); $('fade').style.opacity = on ? 1 : 0; if (on) { const e = $('flytip'); e.hidden = false; setTimeout(() => { e.hidden = true }, 3500) }
  if (on) try { navigator.wakeLock?.request('screen').then(w => { if ($('app').classList.contains('fly')) awake = w; else w.release() }, () => { }) } catch (e) { } else if (awake) { awake.release(); awake = null }
}
V.onFade = k => { $('fade').style.opacity = k }; V.onLand = () => fly(false);
let tipT = 0; const LV = ['A hut', 'A cottage', 'A timber house', 'A stone house', 'A grand house'];
V.onTap = h => { const e = $('tip'), idle = view === null && preview === null; if (idle && S.run.fest > 0) cheer(); if (!h) { e.hidden = true; return } const b = h.b; if (b.kind === 'f' && idle) return stoke(); e.innerHTML = b.kind === 'h' ? `<b>The ${b.fam}s</b>${b.tent ? 'A tent' : LV[b.level]} on ${b.street}, here since ${b.year}${idle ? S.run.folk.filter(f => f.fam === b.fam).map(f => `<br>${f.n}, ${CRAFT[f.j]}, lives here`)[0] || '' : ''}` : b.kind === 'f' ? '<b>The hearth</b>Lit on the first night, and never once let go out' : b.kind === 'd' ? `<b>${b.name}</b>On ${b.street}` : `<b>${b.name}</b>${b.kind === 'w' && b.stage < 5 ? 'Still being built' : (b.kind === 'm' || b.kind === 'w' ? 'Built' : 'Opened') + ' in ' + b.year}, by ${b.street}`; e.style.left = clamp(h.x, 96, $('c').clientWidth - 96) + 'px'; e.style.top = Math.max(120, h.y - 14) + 'px'; e.hidden = false; tipT = 3.5 };
function size() { const c = $('scene'); V.size(c.clientWidth, c.clientHeight) }
// ---- boot
function boot(d) {
  let s = d && d.S; if (!s) try { const raw = localStorage.getItem(KEY); if (raw) { try { s = JSON.parse(raw) } catch (e) { } if (!s || s.v !== 1) localStorage.setItem(KEY + '-unread', raw); else if (s.run && !s.run.age && !localStorage.getItem(KEY + '-before-ages')) localStorage.setItem(KEY + '-before-ages', raw) } } catch (e) { } S = mend(s) || fresh(); V.calm = matchMedia('(prefers-reduced-motion:reduce)').matches; V.init($('c'));
  const c = $('scene'), first = !S.run; if (first) { const seed = Math.floor(Math.random() * 2 ** 31); S.run = newRun(seed) } start(S.run); if (S.run.age > 1 && !S.run.folk.length) for (let i = 0; i < 4; i++) if (S.run.b[i] >= 10) meet(i); size(); V.orbit.want = V.orbit.want; V.time(.16);
  if (first) { save(); say(`${town.site.name}. A cart, a crossroads and a fire. Tap it.`) } else { away((Date.now() - (S.at || Date.now())) / 1e3) }
  new ResizeObserver(size).observe(c); window.claude?.hot?.snapshot(() => ({ S: { ...S, at: Date.now() } })); draw(); $('wait').hidden = true; last = performance.now(); next()
}
function away(sec) { sec = Math.min(12 * 3600, sec); if (!(sec > 20)) return; const c0 = S.run.coin, k = .3 + up('home') * .14, n = 300, b0 = town.b.length; for (let i = 0; i < n; i++) { earn(sec / n, k); auto() } calc(); grow(60, false); if (view === null && preview === null) show(town); if (S.run.coin > c0 * 1.01) { const nb = town.b.length - b0; say(`While you were away: ${fmt(S.run.coin - c0)} coin${nb ? ` and ${nb} new building${nb === 1 ? '' : 's'}` : ''}.`) } }
let raf = 0, hid = 0; const next = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop) };
const auto = () => { for (let i = Math.min(7, up('steward')) - 1; i >= 0; i--) buy(i, 10) };
let last = 0, tk = 0, au = 0;
function loop(t) {
  const raw = Math.max(0, Math.min(3600, (t - last) / 1e3 || 0)), dt = Math.min(.1, raw); last = t; earn(Math.min(5, raw)); au += raw; if (au > 1) { au = 0; auto(); if (S.turns >= 3 && S.run.age === 1) fund() } heat = Math.max(0, heat - dt / 25); V.warm(heat); const R = S.run; if (R.fest > 0) { if ((R.fest -= dt) <= 0) say('The festival winds down. Someone is asleep in the fountain.') }
  const idle = view === null && preview === null; if (idle) { live(dt); if (R.age > 1 && R.choice && !(R.fest > 0) && (R.nextFest -= dt) < 0) { party(); say('Festival! Tap the town to make it bigger.') } } if ((paceT -= dt) < 0 && idle) { plan(); const back = queue.length + wants() - S.run.grown; if (grow(1, true)) paceT = back > 30 ? .35 : back > 8 ? .7 : 1.1; else paceT = .3 }
  if (!offer && S.run.b[0] >= 10 && idle && (S.run.visit -= dt) < 0) visitor(); if (tipT > 0 && (tipT -= dt) <= 0) $('tip').hidden = true;
  V.frame(dt); if ((tk += dt) > .12) { tk = 0; tick() } if ((saveT += dt) > 8) { saveT = 0; save() } if (!document.hidden) next()
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { hid = Date.now(); save() } else { last = performance.now(); if (hid) away((Date.now() - hid) / 1e3); hid = 0; next() } }); addEventListener('pagehide', save);
window.HS = { get S() { return S }, get town() { return town }, buy, earn, grow, calc, draw, gain, auto, tick, get M() { return M }, wants, scout, settle: i => { preview = i; settle() }, level, fund, choose, plan, price, stoke, live, party, visitor, mend, get offer() { return offer } };
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data ?? {});
}
