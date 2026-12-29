{
const $ = i => document.getElementById(i), KEY = 'hearthseed-1', esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const fmt = n => { if (n < 1e3) return n < 10 && n % 1 ? n.toFixed(1) : String(Math.floor(n)); const e = Math.floor(Math.log10(n) + 1e-9), u = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No'][Math.floor(e / 3)]; if (u) { const v = n / 10 ** (Math.floor(e / 3) * 3); return (v < 10 ? v.toFixed(2) : v < 100 ? v.toFixed(1) : Math.floor(v)) + ' ' + u } return (n / 10 ** e).toFixed(2) + 'e' + e };
const BASE = [10, 120, 3e3, 1.5e5, 1e8, 1e14, 1e22], GROW = [60, 200, 900, 8e3, 2e5, 1e7, 1e9], MAKES = ['coin', 'Woodcutters', 'Farmers', 'Millers', 'Smiths', 'Merchants', 'Masons'];
// The Renaissance's five trades carry on the same lists as numbers 7 to 11. Their prices are in units of what the town earned a second when the age turned.
// The Industrial age's are 12 to 16, in units of their own.
const ALL = [...TRADES, ...TRADES3, ...TRADES4], AGES = ['', 'Hearth', 'Medieval', 'Renaissance', 'Industrial'], NEW = { 3: TRADES3, 4: TRADES4 }, NT = 17;
BASE.push(5, 1e4, 1e8, 1e12, 1e17); GROW.push(300, 2e4, 1e6, 1e8, 1e10); MAKES.push('coin', 'Weavers', 'Shipwrights', 'Printers', 'Bankers');
BASE.push(5, 1e4, 1e8, 1e12, 1e17); GROW.push(300, 2e4, 1e6, 1e8, 1e10); MAKES.push('coin', 'Miners', 'Mill hands', 'Railwaymen', 'Engineers');
const MOODS = { g: ['Let it be', 'A bit of everything'], s: ['Spread out', 'New homes, further apart. Coin ×1.5'], u: ['Build up', 'Homes grow taller. People count for more'], w: ['Wander', 'More roads, landmarks sooner'] };
const SONGS = [
  { id: 'songs', n: 'Old songs', d: l => `Every trade ×${(1.5 ** l).toFixed(l ? 1 : 0)}`, c: l => Math.ceil(3 * 1.45 ** l), max: 60 },
  { id: 'cart', n: 'Loaded carts', d: l => `Arrive with ${fmt(startCoin(l))} coin`, c: l => Math.ceil(2 * 1.8 ** l), max: 12 },
  { id: 'build', n: 'Master builders', d: l => `Towns grow ${l * 8}% bigger`, c: l => Math.ceil(4 * 1.7 ** l), max: 10 },
  { id: 'steward', n: 'Stewards', d: l => l ? `${TRADES.slice(0, l).join(', ')} hire themselves` : 'Trades hire themselves, one trade per level', c: l => Math.ceil(3 * 1.8 ** l), max: 7 },
  { id: 'scout', n: 'Scouts', d: l => `Choose from ${3 + l} places to settle`, c: l => 6 * 3 ** l, max: 3 },
  { id: 'home', n: 'Letters home', d: l => `Earn ${30 + l * 14}% while you're away`, c: l => Math.ceil(3 * 1.7 ** l), max: 5 },
  { id: 'guild', age: 3, n: 'Guild charters', d: l => l ? `${TRADES3.slice(0, l).join(', ')} hire themselves` : 'Renaissance trades hire themselves, one trade per level', c: l => Math.ceil(200 * 2.5 ** l), max: 5 },
  { id: 'harbour', age: 3, n: 'Bigger harbours', d: l => l ? `${l} more ship${l === 1 ? '' : 's'} in every Renaissance town` : 'One more ship in every Renaissance town', c: l => 500 * 6 ** l, max: 2 },
  { id: 'school', age: 3, n: 'Schools', d: l => l ? `Research takes ${Math.round((1 - .85 ** l) * 100)}% less time` : 'Research takes 15% less time per level', c: l => 150 * 2 ** l, max: 5 },
  { id: 'union', age: 4, n: 'Unions', d: l => l ? `${TRADES4.slice(0, l).join(', ')} hire themselves` : 'Industrial trades hire themselves, one trade per level', c: l => Math.ceil(3000 * 2.5 ** l), max: 5 },
  { id: 'track', age: 4, n: 'Railway company', d: l => l ? `Trains run ${l * 25}% faster` : 'Trains run 25% faster per level', c: l => 2500 * 3 ** l, max: 4 }];
const startCoin = l => l ? 10 ** (1 + l * .8) : 0;
const PERKS = [
  ...TRADES.map((t, i) => ({ d: `${t} ×${2 + i}`, trade: i, x: 2 + i })), { d: 'Every trade ×2', all: 2 }, { d: 'Every trade ×2', all: 2 }, { d: 'Town grows 10% bigger', grow: .1 }, { d: 'Prices rise more slowly', cheap: 1 }, { d: '+4 stories when you leave', story: 4 }, { d: 'Woodcutters ×5', trade: 0, x: 5 }];
let S, town, view = null, tab = 'trades', free = [], queue = [], paceT = 0, saveT = 0, preview = null, offer = null, sites = null, news = [], mate = 0;
// Great works: what each of the five stages costs, and when the plan first appears
const GREAT = { 1: { cost: [2e4, 2e5, 2e6, 1.2e7, 6e7], opens: 4e3 }, 2: { cost: [1e15, 1e17, 1e20, 1e23, 1e27], opens: 1e13 }, 3: { cost: [1e7, 1e14, 1e21, 1e28, 1e34], opens: 1e5 }, 4: { cost: [1e8, 1e16, 1e23, 1e30, 1e36], opens: 1e6 } }; // the last two in units again
const NAMES = 'Marta Tobin Isolde Perrin Agnes Wilmot Sabra Corwin Hester Aldo Bettany Osric Linnet Jory Maud Fenn Rosalind Barnaby Thea Gideon Wenna Piers Odile Hugh'.split(' ');
const CRAFT = ['master woodcutter', 'champion farmer', 'master miller', 'master smith', 'famous merchant', 'master mason', 'great scholar', 'master weaver', 'master shipwright', 'famous printer', 'great banker', 'great architect', 'legendary miner', 'champion weaver', 'famous engine driver', 'great engineer', 'captain of industry'];
const YEAR = 14; // seconds of play in a year of a townsperson's life
const fresh = () => ({ v: 1, stories: 0, told: 0, up: {}, past: [], n: 0, run: null, met: {}, turns: 0, turns3: 0, turns4: 0, logbook: {}, sailed: 0, laws: [], drafts: 0, offer: null, oaths: {}, help: {} });
const newRun = (seed, land, clime) => { const c = startCoin(S.up.cart || 0); return { seed, land, clime, map: 4, one: 1, log: '', coin: c, tot: c, a: Array(NT).fill(0), b: Array(NT).fill(0), gift: Array(NT).fill(1), bonus: 0, more: 0, mood: 'g', grown: 0, visit: 45, t: 0, age: 1, work: null, choice: '', folk: [], fest: 0, nextFest: 150, ...LATER() } };
const LATER = () => ({ choice3: '', unit: 0, lift: 1, tot3: 0, minster: 0, ships: [], finds: [], res: { done: [], now: null }, laws: [], oldLaws: [], ink: 0, still: 0, rush: 0, rushT: 0, oath: '', here: 0, rest: 0, choice4: '', unit4: 0, lift4: 1, hall: 0, oldLaws4: [], rail: { built: [], line: [], s: 0, dir: 1, wait: 0 } });
// Saves from before ages load as Medieval towns, with their big choice still to make. Nothing is taken away.
function mend(s) { if (!s || s.v !== 1) return null; s.met ||= {}; s.turns ||= 0; const R = s.run; if (R) { if (!R.age) { R.ease = R.b.map(b => rise(b) - Math.floor(b / 10)); R.age = 2; R.work = null; R.choice = '' } else if (!R.one) R.ease = R.b.map((b, i) => rise(b) - wasRise(b) + (R.ease ? R.ease[i] : 0)); if (!R.one) { R.one = 1; R.a = R.a.map((a, i) => a && Math.max(1, a / skill(R.b[i]))) } R.folk ||= []; R.fest ||= 0; R.nextFest ??= 150; for (const [k, v] of Object.entries(LATER())) R[k] ??= v; for (let i = 0; i < NT; i++) { R.a[i] ??= 0; R.b[i] ??= 0; R.gift[i] ??= 1; if (R.ease) R.ease[i] ??= 0 } } s.turns3 ||= 0; s.turns4 ||= 0; s.logbook ||= {}; s.sailed ||= 0; if (!s.laws) { s.laws = []; s.drafts = R && R.age > 1 ? clamp(s.turns + s.turns3, 1, 5) : Math.min(5, s.turns); s.offer = null } s.oaths ||= {}; s.help ||= {}; return s }
const up = id => S.up[id] || 0;
const perks = () => { const p = shuffle(RNG(mix(S.run.seed, 4242)), PERKS); return town.marks.map((m, i) => ({ m, ...p[i % p.length] })) };
// ---- charters and oaths. law(id) says how many copies are in force: 0, 1, or more with an Echo. Trades folded into Old Town keep the charters they turned with
const echoed = L => { const out = []; for (const id of L) { const k = id === 'echo' ? out.at(-1) : id; if (k) out.push(k) } return out };
let inForce = [], inOld = [], inOld4 = []; const law = (id, i = 99) => { let n = 0; for (const k of S.run.age > 2 && i < 7 ? inOld : S.run.age > 3 && i < 12 ? inOld4 : inForce) if (k === id) n++; return n };
const oath = id => S.run.oath === id, kept = () => Object.keys(S.oaths).length, slots = () => oath('silence') ? 0 : 3 + OATH_SLOTS.filter(n => kept() >= n).length;
const words = (T, id) => T[id].d.replace(/\{(\w+)\}/g, (_, k) => LAW[k]);
// lo to hi: the trades this age hires. unit(): what prices are counted in
const lo = () => S.run.age > 3 ? 12 : S.run.age > 2 ? 7 : 0, unit = (i = lo()) => i > 11 ? S.run.unit4 : i > 6 ? S.run.unit : 1, hi = () => S.run.age > 3 ? 17 : S.run.age > 2 ? 12 : S.run.age > 1 ? 7 : 4, allowed = i => !(oath('nofarm') && i === 1 || oath('four') && i > 3), above = i => { do i--; while (i > 0 && !allowed(i)); return i };
const guilds = () => Array.from({ length: hi() - lo() }, (_, k) => lo() + k).filter(allowed);
// what a trade's own hires make of it, before anything else is counted
function worth(i) {
  const R = S.run, b = R.b[i], team = i < 7 ? [0, 1, 2, 3, 4, 5, 6] : i < 12 ? [7, 8, 9, 10, 11] : [12, 13, 14, 15, 16], st = i > 11 && R.choice4 === 'I' ? 4 / 3 : 1, top = Math.max(...team.map(j => R.b[j])), big = team.find(j => R.b[j] === top), g = law('grand', i), c = law('master', i);
  let J = 1; if (!oath('flat')) for (let j = Math.floor((law('level', i) ? top : b) / 10) - 1; j >= 0; j--) J *= g ? j % 2 ? (mile(j) * st) ** (1 + 2 * g) : 1 : mile(j) * st;
  return skill(b) ** (.5 ** law('cheap', i)) * (c ? i === big ? J ** (1 + 3 * c) : 1 : J);
}
const newest = () => { let i = hi() - 1; while (i > lo() && !S.run.b[i]) i--; return i }, room4 = () => S.run.laws.length < slots() && S.laws.length > S.run.laws.length;
// the next tenth-hire jump of a trade, as its row shows it
const jumpAt = i => { const R = S.run, j = Math.floor(R.b[i] / 10), g = law('grand', i), c = law('master', i), top = Math.max(...guilds().map(k => R.b[k])); if (oath('flat') || c && guilds().find(k => R.b[k] === top) !== i || g && !(j % 2)) return 1; const x = mile(j) * (i > 11 && R.choice4 === 'I' ? 4 / 3 : 1); return fmt((g ? x ** (1 + 2 * g) : x) ** (c ? 1 + 3 * c : 1)) };
const onStair = i => i > lo() && S.run.b[i] > 0 && Math.abs(S.run.b[above(i)] - S.run.b[i] - 5) < 2, isTwin = i => S.run.b[i] > 0 && guilds().some(j => j !== i && S.run.b[j] === S.run.b[i]);
// how fast everything runs right now, from charters that change by the second
const calm = () => 1 + (LAW.patience - 1) * Math.min(1, S.run.still / 120), fair = () => S.run.rushT > 0 ? (1 + LAW.rush / 100) ** S.run.rush : 1, young = () => 1 + (LAW.fresh - 1) * Math.max(0, 1 - S.run.t / 1200);
const tide = () => calm() ** law('patience') * fair() ** law('rush') * young() ** law('fresh');
function sign(id) { const R = S.run; if (!S.laws.includes(id) || R.laws.includes(id) || R.laws.length >= slots()) return; R.laws.push(id); R.ink = 180; R.still = 0; calc(); draw(); save() }
function strike(id) { const R = S.run; if (R.ink > 0 || !R.laws.includes(id)) return; R.laws.splice(R.laws.indexOf(id), 1); calc(); draw(); save() }
// a finished minster or exhibition hall (and the very first hearth-hall) earns a draft: three charters to pick from, and one stays with you for good
const undrafted = () => Object.keys(LAWS).filter(k => !LAWS[k].oath && !S.laws.includes(k) && (!LAWS[k].age || S.turns4));
function deal() { if (S.drafts > 0 && !S.offer) { const L = undrafted(); if (L.length) S.offer = shuffle(Math.random, L).slice(0, 3); else S.drafts = 0 } return S.offer }
function draft(id) { if (!S.offer || !S.offer.includes(id)) return; S.laws.push(id); S.drafts--; S.offer = null; deal(); if (S.run.laws.length < slots()) sign(id); else draw(); save() }
function earned() { if (undrafted().length > S.drafts) { S.drafts++; deal() } }
function keep() { const id = S.run.oath, O = OATHS[id]; if (!O) return; S.run.oath = ''; const won = Object.keys(LAWS).find(k => LAWS[k].oath === id), had = kept(); S.oaths[id] = (S.oaths[id] || 0) + 1; if (!S.laws.includes(won)) S.laws.push(won); calc(); say(`The oath is kept. ${LAWS[won].n} is yours for good${OATH_SLOTS.includes(kept()) && kept() > had ? ', and there is room for one more charter' : ''}${kept() > had ? Object.values(HELPERS).filter(h => h.at === kept()).map(h => `. ${h.n} is waiting for orders in Town`).join('') : ''}.`) }
function forswear(why) { if (!S.run.oath) return; S.run.oath = ''; calc(); if (why) say(why); draw(); save() }
const skill = b => { let x = 1; for (let k = 0; k * 10 < b; k++) x *= (1 + share(k)) ** Math.min(10, b - k * 10); return x }; // every hire adds one worker and makes the whole trade this much better
const miles = b => { let x = skill(b); for (let j = Math.floor(b / 10) - 1; j >= 0; j--) x *= mile(j); return x }, mile = j => Math.min(5, 2 + j * .5); // every 10th hire: ×2, ×2.5, ×3 ...
let heat = 0; // how well stoked the hearth is, 0 to 1
const boost = () => (law('hearth') ? (.5 + heat * (LAW.hearth - .5)) ** law('hearth') : 1 + heat * .25) * (S.run.fest > 0 ? (2 + (S.run.cheer || 0)) * (LAW.fest / 2) ** law('fest') : .67 ** law('fest')) * 3 ** -law('night');
let M = {}; // multipliers, worked out again when something changes
function calc() {
  inForce = echoed(S.run.laws.slice(0, slots())); inOld = echoed(S.run.oldLaws); inOld4 = echoed(S.run.oldLaws4); const R = S.run, T = town.site.traits, P = perks().map(p => { const q = 1 + law('pilgrims'); return { ...p, x: p.x && p.x ** q, all: p.all && p.all ** q } }), F = R.finds.map(i => FINDS[i][6]), all = (knows('perspective') ? 3 : 1) * (setDone(1) ? 3 : 1) * F.reduce((a, f) => a * (f.t === undefined ? f.x : 1), 1) * P.reduce((a, p) => a * (p.all || 1), 1) * T.reduce((a, t) => a * (t.all || 1), 1) * 1.5 ** up('songs');
  let ppl = town.people() * T.reduce((a, t) => a * (t.pop || 1), 1) * (knows('microscope') ? 2 : 1) * (setDone(0) ? 2 : 1); const folk = oath('winter') ? 1 : law('small') ? (1 + 2500 / (250 + ppl)) ** law('small') : 1 + ppl * (R.mood === 'u' ? .0065 : .005), wide = LAW.closed ** (law('closed') * guilds().filter(i => !R.b[i]).length) * LAW.toll ** (town.bridges * law('toll'));
  relink(); M = { ppl, folk, all: all * folk, m: R.b.map((b, i) => worth(i) * (i >= lo() ? wide * (onStair(i) ? LAW.stairs ** law('stairs') : 1) * (isTwin(i) ? LAW.twins ** law('twins') : 1) : 1) / (i > 11 ? R.lift4 : i > 6 ? R.lift : 1) * (R.age > 3 && i > 11 ? railLift(i) : 1) * all * folk * R.gift[i] * R.folk.reduce((a, f) => f.j === i ? a * (1 + (f.x - 1) * .5 ** law('pilgrims', i)) * (knows('anatomy') ? 2 : 1) * 2 ** law('young', i) : a, 1) * F.reduce((a, f) => i > 6 && f.t === (i - 7) % 5 ? a * (i > 11 ? late(f.x) : f.x) : a, 1) * (i === 9 && knows('type') ? 15 : 1) * (i > 11 && knows('telegraph') ? 5 : 1) * (R.choice === 'M' ? 3 : 1) * [...T, ...P].reduce((a, t) => t.trade === i ? a * t.x : i > 6 && t.trade % 5 === (i - 7) % 5 ? a * late(t.x) : a, 1) * (i === 0 && R.mood === 's' ? 1.5 : 1)), grow: 1 + up('build') * .08 + [...T, ...P].reduce((a, t) => a + (t.grow || 0), 0), cheap: P.some(p => p.cheap), visit: T.reduce((a, t) => a * (t.visit || 1), 1) * 4 ** law('gates'), story: T.reduce((a, t) => a + (t.story || 0), 1) * (R.choice === 'Y' ? 1.5 : 1) * (R.minster || R.work && R.age === 2 && R.work.n >= 5 ? 2 : 1) * (R.hall || R.age === 3 && R.work && R.work.n >= 5 ? 3 : 1) * (R.age === 4 && R.work && R.work.n >= 5 ? 4 : 1) * (knows('museum') ? 1.5 : 1) * (knows('encyclopaedia') ? 1.5 : 1) * (setDone(2) ? 1.5 : 1), more: P.reduce((a, p) => a + (p.story || 0), 0) + R.more };
}
// What the town earns a second. From the Renaissance on, everything older is one row, Old Town: it runs by itself and lifts the Weavers
const oldest = () => S.run.a[0] * M.m[0], grav = () => knows('gravity') ? 3 : 1, bank = u => S.run.choice3 === 'D' ? 1 + Math.log10(1 + S.run.coin / u / 100) * .5 : 1;
const ren = () => S.run.a[7] * M.m[7] * S.run.unit * .05 * (1 + Math.log10(1 + oldest() / S.run.unit) * grav()) * bank(S.run.unit);
const old = () => S.run.age > 3 ? oldest() + ren() : oldest(), oldHelp = () => 1 + Math.log10(1 + old() / unit()) * grav();
const rate = () => S.run.age > 3 ? old() + S.run.a[12] * M.m[12] * S.run.unit4 * .05 * oldHelp() * bank(S.run.unit4) : S.run.age > 2 ? old() + ren() : oldest();
const flow = () => rate() * tide();
const name = i => S.run.age > 2 ? NEW[S.run.age][i % 5] : TRADES[i], says = p => p.trade === undefined ? p.d : `${name(p.trade)} \u00d7${S.run.age > 2 ? late(p.x) : p.x}`, late = x => Math.round(Math.sqrt(x) * 10) / 10; // what the land and the landmarks give an old trade, they give a new one more gently
// Prices follow what hires are worth: ten hires that multiply a trade by 8 move the price as far as three plain doublings would.
// The first ten stay flat; after that the price also climbs a little inside each ten.
const share = k => Math.min(.2, .08 + .02 * k), rung = [0]; for (let k = 0; k < 100; k++) rung.push(rung[k] + 1 + (Math.log2((1 + share(k)) ** 10 * mile(k)) - 1) * (k ? 1.1 : 1.2));
const rise = b => { const k = Math.floor(b / 10); return rung[k] + (k ? (rung[k + 1] - rung[k]) * (b % 10) / 10 * .5 : 0) };
// what rise() was in the preview, so those saves keep the prices they had
const wasRise = b => { const f = k => 1 + (Math.log2((1 + Math.min(.25, .1 + .03 * k)) ** 10 * mile(k)) - 1) * (k ? .8 : .3), k = Math.floor(b / 10); let x = 0; for (let j = 0; j < k; j++) x += f(j); return x + (k ? f(k) * (b % 10) / 10 * .5 : 0) };
const cost = i => { const q = rise(S.run.b[i]) - (S.run.ease ? S.run.ease[i] : 0); return 1e-6 ** law('cheap') * BASE[i] * unit(i) * GROW[i] ** (q + Math.max(0, q - 1) ** 2 * (M.cheap ? .07 : .09) * (oath('dear') ? 2 : 1) * 1.35 ** law('level')) };
const shown = i => !allowed(i) ? false : i < lo() || i >= Math.max(7, hi()) ? false : S.run.age > 2 ? i === lo() || S.run.b[i - 1] > 0 && (S.run.b[i] > 0 || S.run.tot - S.run.tot3 > BASE[i] * unit() * .02 || S.run.b[i - 1] >= 5) : !i || (S.run.age > 1 || i < 4) && S.run.b[above(i)] > 0 && (S.run.b[i] > 0 || S.run.tot > BASE[i] * .02 || S.run.b[above(i)] >= 5);
const level = () => Math.log10(S.run.tot + 1), wants = () => Math.min(540, Math.floor(4.7 * level() ** 1.2 * M.grow)) + S.run.bonus + (S.run.age > 2 ? Math.min(150, Math.floor(7 * Math.log10(1 + S.run.tot / S.run.unit))) : 0) + (S.run.age > 3 ? Math.min(150, Math.floor(7 * Math.log10(1 + S.run.tot / S.run.unit4))) : 0);
const gain = () => { const L = level(); return L < 9 || S.run.age < 2 ? 0 : Math.floor(((L - 8) ** 1.45 / 1.6 + town.marks.length + 1) * M.story) + M.more };
function buy(i, max) { const R = S.run; let n = 0; for (let k = 0; k < max; k++) { if (R.b[i] >= 990 || i < lo() || i >= hi() || i > lo() && !R.b[above(i)] || !allowed(i) || oath('guild') && R.b[i] >= 20) break; const c = cost(i); if (R.coin < c) break; R.coin -= c; R.a[i]++; R.b[i]++; n++; R.still = 0; R.rush = R.rushT > 0 ? Math.min(25, R.rush + 1) : 1; R.rushT = 20; calc(); if (R.b[i] % 10 === 0 || R.b[i] === 1) { queue.push(String(i)); if (R.b[i] === 10) meet(i) } } return n }
function earn(dt, k = 1) { // k is 1 while you play and smaller while you're away
  const R = S.run, m = M.m, sp = tide() * dt * k * .67 ** law('gates'), T = R.age > 2 ? [[6, 0, .01], [11, 7, .003 * (knows('calculus') ? 2 : 1)]] : [[6, 0, .01]]; if (R.age > 3) T.push([16, 12, .003 * (knows('calculus') ? 2 : 1) * (R.choice4 === 'J' ? 3 : 1)]);
  for (const [top, end, f] of T) { for (let i = top; i > end; i--) { if (!R.a[i]) continue; const x = R.a[i] * m[i] * f * sp, j = end ? i - 1 : above(i); R.a[j] += oath('nofarm') && i === 2 ? x * 25 : x; } }
  if (law('school')) { const i = newest(); if (R.b[i] && R.a[i] < R.b[i] * 500) R.a[i] = Math.min(R.b[i] * 500, R.a[i] * 2 ** (dt * k * law('school') / 120)) }
  const g = flow() * dt * k * (k === 1 ? boost() : LAW.night ** law('night')); R.coin = Math.min(1e300, R.coin + g); R.tot = Math.min(1e300, R.tot + g); if (R.age > 3) trains(dt, k); R.t += dt; R.still += dt; R.ink = Math.max(0, R.ink - dt); if (R.rushT > 0) R.rushT -= dt; if (k === 1) R.here += dt;
}
function grow(n, show) { // let the town take n steps
  const R = S.run; for (let i = 0; i < n; i++) { let ch; while (queue.length && !ch) ch = town.step(+queue.shift()); if (!ch) { if (R.grown >= wants() || law('small') && R.age > 1) return i; ch = R.mood; R.grown++ } step(ch, show) } return n
}
function step(ch, show) { const c = town.place(ch); S.run.log = town.log; if (show) { V.change(c.changes); const t = c.news.at(-1); if (t) say(t) } else if (c.news.length) news.push(...c.news.slice(-1)); news = news.slice(-14); calc() }
let lineT = 0; // seconds until the message over the town goes away. Lately, in Town, keeps the last ten
const say = t => { t = t.replace(/The (\w+[^s])ss\b/, 'The $1s'); news.push(t); const e = $('line'); e.textContent = t; e.classList.remove('gone'); lineT = 3.5 + t.length * .045; e.style.animation = 'none'; e.offsetWidth; e.style.animation = ''; const u = $('news'); if (tab === 'town' && u) u.innerHTML = lately() }; // never redraw the whole tab here: it would swallow taps while the town grows
const lately = () => news.slice(-10).reverse().map(n => `<li>${esc(n)}</li>`).join('');
const townSig = () => [town.marks.length, S.run.folk.length, S.run.age, S.offer ? 1 : 0, S.run.oath, guilds().filter(shown).length].join();
function save() { try { localStorage.setItem(KEY, JSON.stringify({ ...S, at: Date.now() })) } catch (e) { } }
function theme(site) { const c = CLIMES[site.clime], r = document.documentElement.style; r.setProperty('--s', c.sheet); r.setProperty('--s2', c.sheet2); r.setProperty('--ac', c.accent) }
function open(run) { town = new Town(makeSite(run.seed, run.land, run.clime, run.map)); for (const ch of run.log) town.place(ch); }
function show(t) { V.load(t); if (t === town && S.run.age > 2) V.fleet(inPort(), true); lay.at = null; V.orbit.tx = V.orbit.tz = 0; V.orbit.dist = V.orbit.want * 1.35; theme(t.site); $('name').textContent = t.site.name }
function start(run) { S.run = run; preview = null; view = null; queue = []; news = []; open(run); calc(); if (!run.log) { step('A', false); R0() } show(town); draw() }
const R0 = () => { grow(4, false); S.run.grown = Math.max(S.run.grown, 4) };

// ---- great works and the turn of an age
const great = () => GREAT[S.run.age], past = () => 10 ** (2.6 * (S.turns - (S.run.age > 1 && S.run.turned ? 1 : 0))), scale = () => S.run.age > 2 ? unit() : past(), price = () => great().cost[S.run.work.n] * scale() * (S.run.choice === 'K' ? .25 : 1) * (S.run.age === 3 && knows('steam') || S.run.age > 3 && knows('turbine') ? .001 : 1);
function plan() { const R = S.run; if (!R.work && R.tot - R.tot3 >= great().opens * scale() && (R.age < 2 || R.choice)) { R.work = { n: 0 }; step('G', true); draw() } }
function fund() { const R = S.run; if (!R.work || R.work.n > 4 || R.coin < price()) return false; R.coin -= price(); R.work.n++; step('F', view === null && preview === null); V.stoke(25); if (R.work.n > 4) { if (R.age > 1) party(); if (R.age > 1 || !S.n) earned(); if (R.age === 2) keep() } calc(); save(); return true }
function choose(c) { const R = S.run; if (CHOICES[c] && CHOICES[c].age === 3) return reborn(c); if (CHOICES[c] && CHOICES[c].age === 4) return steam(c); if (R.choice || !CHOICES[c] || R.age === 1 && !(R.work && R.work.n > 4)) return; if (R.age === 1) { step('B', true); R.age = 2; R.work = null; R.turned = 1; S.turns++ } R.choice = c; step(c, true); calc(); V.stoke(60); V.orbit.tx = V.orbit.tz = 0; party(); draw(); save() }
const ready3 = () => { const R = S.run; return R.age === 2 && R.choice && R.work && R.work.n > 4 }, picks3 = () => [['hill', 'vale'].includes(town.site.land) ? 'E' : 'H', 'L', 'D'];
function reborn(c) { // the Renaissance begins. Coin and town stay; the seven trades fold into Old Town, and the people who matter learn new ones
  const R = S.run; if (!ready3() || !picks3().includes(c)) return; calc(); const was = M.m; step('C', true); calc(); R.lift = M.all / (setDone(1) ? 3 : 1) / 3 ** S.turns3; R.unit = Math.max(1, old(), R.coin / 300); R.tot3 = R.tot; R.age = 3; R.oldLaws = R.laws.slice(0, slots()); R.work = null; R.minster = 1; R.choice3 = c; S.turns3++; queue = []; R.folk.forEach((f, k) => { f.j = 7 + k });
  step(c, true); hold(was); V.stoke(60); V.orbit.tx = V.orbit.tz = 0; V.fleet(inPort(), true); party(); say(`The Renaissance reaches ${town.site.name}. ${V.sea() ? 'A ship is' : 'A caravan is'} waiting for orders.`); tab = 'trades'; draw(); $('panel').scrollTop = 0; save()
}
const ready4 = () => { const R = S.run; return R.age === 3 && R.work && R.work.n > 4 }, picks4 = () => ['I', 'J', 'X'];
// When an age turns, townsfolk and some charters leave the old trades for the new. Old Town keeps what they gave it, so income never falls
const hold = was => { calc(); const R = S.run; for (let i = 0; i < lo(); i++) if (R.a[i] && M.m[i] < was[i]) R.gift[i] *= was[i] / M.m[i]; calc() };
function steam(c) { // the Industrial age begins, the same way: the Renaissance's trades join Old Town
  const R = S.run; if (!ready4() || !picks4().includes(c)) return; calc(); const was = M.m; step('W', true); calc(); R.lift4 = M.all / (setDone(1) ? 3 : 1) / 3 ** S.turns4; R.unit4 = Math.max(1, rate(), R.coin / 300); R.tot3 = R.tot; R.oldLaws4 = R.laws.slice(0, slots()); R.age = 4; R.work = null; R.hall = 1; R.choice4 = c; S.turns4++; queue = []; R.folk.forEach((f, k) => { f.j = 12 + k });
  step(c, true); hold(was); V.stoke(60); V.orbit.tx = V.orbit.tz = 0; party(); say(`The Industrial age reaches ${town.site.name}. Hire some miners, then build two stations.`); V.refit?.(); tab = 'trades'; draw(); $('panel').scrollTop = 0; save()
}
// ---- the railway. Stops 0 to 4 are the five trades, 5 is Old Town. R.rail.line is the order you chose; the town finds the way through its streets.
// Stations near each other lift both their trades. Far apart they lift little, but the train pays far more when it gets there
const STOP = [50, 5e3, 1e7, 1e13, 1e20, 1e27], OLDT = 15, HALF = 5; // prices in units; what Old Town counts as in hires; half a train
const way = () => town.rail(S.run.rail.line), crew = k => k > 4 ? OLDT : S.run.b[12 + k], stopCost = () => STOP[S.run.rail.built.length] * S.run.unit4, sites4 = () => HALTS.map((_, k) => k).filter(k => !S.run.rail.built.includes(k) && (k > 4 || S.run.b[12 + k] > 0));
const near = d => 1 / (1 + (d / 40) ** 2), linkOf = (a, b, d) => 1 + near(d) * (crew(a) + crew(b)) / 2 * .14 * (S.run.choice4 === 'X' ? 1.5 : 1) * (knows('signals') ? 1.5 : 1) * .5 ** law('freight') * (S.run.rail.line.length === 2 ? LAW.shuttle ** law('shuttle') : 1);
const payOf = d => law('loop') ? 0 : 80 * (d / 40) ** 1.8 * LAW.freight ** law('freight'); // seconds of income
const pace = () => 5 * (1 + S.run.b[14] * .02) * (knows('rails') ? 2 : 1) * (1 + .25 * up('track')), fleet4 = () => S.run.choice4 === 'X' ? 2 : 1, WAIT = 3;
// each pair of neighbours on the line: [stop, stop, metres, link, seconds of income]
function hops() { const W = way(), L = W.ids, out = []; for (let i = 1; i < L.length; i++) { const d = W.stops[i] - W.stops[i - 1]; out.push([L[i - 1], L[i], d, linkOf(L[i - 1], L[i], d), payOf(d)]) } if (law('loop') && L.length > 2) { const d = 30; out.push([L.at(-1), L[0], d, linkOf(L.at(-1), L[0], d), 0]) } return out }
let links = {}; const railLift = i => links[i - 12] || 1;
function relink() { links = {}; if (S.run.age > 3) for (const [a, b, , x] of hops()) { links[a] = (links[a] || 1) * x; links[b] = (links[b] || 1) * x } }
// how much the trains add on average, as a share of income
const railPay = () => { const H = hops().filter(h => h[4]); if (!H.length) return 0; return fleet4() * H.reduce((a, h) => a + h[4], 0) / H.reduce((a, h) => a + h[2] / pace() + WAIT, 0) };
function trains(dt, k) {
  const R = S.run, T = R.rail; if (T.line.length < 2) return; if (k !== 1 || dt > 5) { const g = flow() * dt * k * railPay() * LAW.night ** law('night'); R.coin = Math.min(1e300, R.coin + g); R.tot = Math.min(1e300, R.tot + g); return }
  const W = way(), n = W.stops.length; if (n < 2) return; for (let left = dt, q = 0; left > 0 && q < 40; q++) {
    if (T.wait > 0) { const w = Math.min(left, T.wait); T.wait -= w; left -= w; continue } T.s = clamp(T.s, 0, W.total); let to = -1; for (let i = 0; i < n; i++) if ((W.stops[i] - T.s) * T.dir > .01 && (to < 0 || (W.stops[to] - W.stops[i]) * T.dir > 0)) to = i;
    if (to < 0) { T.dir = -T.dir; continue } const d = Math.abs(W.stops[to] - T.s), m = Math.min(d, left * pace()); T.s += m * T.dir; left -= m / pace(); if (m < d - 1e-6) continue; T.s = W.stops[to]; T.wait = WAIT; const from = to - T.dir, g = flow() * boost() * payOf(from >= 0 && from < n ? Math.abs(W.stops[to] - W.stops[from]) : 0) * fleet4(); R.coin = Math.min(1e300, R.coin + g); R.tot = Math.min(1e300, R.tot + g); if (g) paid(W.ids[to], g);
  }
}
let lastPay = ''; const paid = (k, g) => { lastPay = `${HALTS[k]}: ${fmt(g)} coin`; V.whistle?.() };
function station(k) { const R = S.run, T = R.rail; if (R.age < 4 || !sites4().includes(k) || R.coin < stopCost()) return; R.coin -= stopCost(); T.built.push(k); step(String.fromCharCode(HALT0 + k), true); if (town.b.some(b => b.halt === k)) relay([...T.line, k]); else relay(T.line) }
function relay(line) { const T = S.run.rail; T.line = line.filter(k => T.built.includes(k) && town.b.some(b => b.halt === k)); T.s = 0; T.dir = 1; T.wait = 1; lay(); calc(); draw(); save() }
const lay = () => { if (view === null && preview === null) V.rail?.(S.run.age > 3 && S.run.rail.line.length > 1 ? way() : null) };
// ---- research: five questions, each with two answers, and only one can be followed in this town
const ROUNDS = [
  [300, ['perspective', 'Perspective', 'Every trade \u00d73'], ['type', 'Movable type', 'Printers \u00d715']],
  [1200, ['telescope', 'The telescope', 'Voyages take a quarter less time'], ['microscope', 'The microscope', 'People count double']],
  [3600, ['navigation', 'Navigation', 'One more ship'], ['anatomy', 'Anatomy', 'People who matter are worth twice as much']],
  [10800, ['gravity', 'Gravity', 'Old Town helps three times as much'], ['calculus', 'Calculus', 'Trades train each other twice as fast']],
  [28800, ['encyclopaedia', 'The encyclopaedia', 'Stories +50% when you move on'], ['steam', 'A steam engine', 'The exhibition hall costs a thousandth']]];
const ROUNDS4 = [
  [7200, ['rails', 'Steel rails', 'Trains run twice as fast'], ['signals', 'Signals', 'Links between stations are half as strong again']],
  [14400, ['telegraph', 'The telegraph', 'Every Industrial trade \u00d75'], ['ironship', 'Iron ships', 'One more ship, and voyages take a quarter less time']],
  [28800, ['museum', 'A museum', 'Stories +50% when you move on'], ['turbine', 'Turbines', 'The power station costs a thousandth']]];
const rounds = () => S.run.age > 3 ? [...ROUNDS, ...ROUNDS4] : ROUNDS;
const knows = id => S.run.res.done.includes(id), project = id => [...ROUNDS, ...ROUNDS4].flatMap(r => r.slice(1)).find(o => o[0] === id);
const resTime = k => rounds()[k][0] * (S.run.choice3 === 'L' ? .5 : 1) * .85 ** up('school');
function study(id) { const Q = S.run.res, k = Q.done.length; if (S.run.age < 3 || Q.now || !rounds()[k] || !rounds()[k].slice(1).some(o => o[0] === id)) return; Q.now = { id, left: resTime(k), of: resTime(k) }; draw(); save() }
// ---- voyages: real time, always come home, and bring back things that stay in the town and in the logbook
const TRIPS = [{ sea: 'Along the coast', land: 'To the next market', t: 1200, d: 'Often a small discovery', coin: 600 }, { sea: 'Across the sea', land: 'Over the mountains', t: 7200, d: 'Always a discovery, sometimes a rare one', coin: 2400 }, { sea: 'Off the edge of the map', land: 'Down the silk road', t: 28800, d: 'Always a discovery, usually the best', coin: 7200 }];
const SETS = [['The menagerie', 'People count double'], ['The hothouse', 'Every trade \u00d73'], ['The treasury', 'Stories +50%'], ['The cabinet of wonders', 'Voyages take 20% less time']];
const DUDS = ['Forty barrels of pickled herring', 'A very long story about a sandbank', 'Somebody else\u2019s anchor', 'One extremely surprised goat', 'A map of where they had just been', 'Nine hundred left shoes'];
const setDone = c => FINDS.every(f => f[4] !== c || S.logbook[f[0]]);
const tripTime = k => S.sailed ? TRIPS[k].t * (/[HE]/.test(S.run.choice3 || '-') ? .75 : 1) * (knows('telescope') ? .75 : 1) * (knows('ironship') ? .75 : 1) * (setDone(3) ? .8 : 1) : 120; // the very first one is a quick hop
const ships = () => 1 + (/[HE]/.test(S.run.choice3 || '-') ? 1 : 0) + (knows('navigation') ? 1 : 0) + (knows('ironship') ? 1 : 0) + up('harbour'), inPort = () => S.run.age < 3 ? 0 : ships() - S.run.ships.filter(s => s.left > 0).length;
let haul = null;
function send(k, quiet) { const R = S.run; if (R.age < 3 || !TRIPS[k] || R.ships.length >= ships()) return; const t = tripTime(k); R.ships.push({ k, left: t, of: t, first: !S.sailed }); S.sailed++; if (quiet) return; haul = null; V.fleet(inPort()); draw(); save() }
function unload(i, helper, quiet) { // a helper leaves the camera and the panel alone
  const R = S.run, s = R.ships[i]; if (!s || s.left > 0) return; R.ships.splice(i, 1); const T = TRIPS[s.k], open = FINDS.map((f, j) => j).filter(j => !R.finds.includes(j) && FINDS[j][5] <= s.k + 1), lucky = s.first || s.k > 0 || Math.random() < .7; let c = rate() * T.coin;
  if (lucky && open.length) {
    const w = open.map(j => (FINDS[j][5] === s.k + 1 ? 4 : 1) * (S.logbook[FINDS[j][0]] ? 1 : 3)); let x = Math.random() * w.reduce((a, b) => a + b, 0), q = 0; while (q < w.length - 1 && (x -= w[q]) > 0) q++; const j = open[q], F = FINDS[j], full = setDone(F[4]), isNew = !S.logbook[F[0]]; S.logbook[F[0]] = (S.logbook[F[0]] || 0) + 1; R.finds.push(j); step(String.fromCharCode(FIND0 + j), !quiet);
    haul = { n: F[1], line: F[7], d: gives(F), isNew, set: !full && setDone(F[4]) ? SETS[F[4]] : null }; const b = town.b.find(b => b.id === 'find-' + F[0]); if (b && !helper) { V.orbit.tx = b.x; V.orbit.tz = b.z; V.orbit.want = 42; V.orbit.user = 1 }
  } else { c *= 2; haul = { n: pick(Math.random, DUDS), line: open.length ? 'No discovery this time, but they sold well on the way home.' : 'This town already has everything they could find out there.' } }
  haul.coin = c; R.coin = Math.min(1e300, R.coin + c); R.tot = Math.min(1e300, R.tot + c); calc(); if (helper) { if (haul.d) say(`${haul.n}${haul.isNew ? ', new in the logbook' : ''}. ${haul.d}.`); haul = null; if (quiet) return } V.stoke(20); V.fleet(inPort()); draw(); if (!helper) $('panel').scrollTop = 0; save();
}
const gives = F => F[6].t === undefined ? `Every trade \u00d7${F[6].x}` : `${NEW[S.run.age][F[6].t]} \u00d7${S.run.age > 3 ? late(F[6].x) : F[6].x}`;
// clocks that keep going while the game is closed, for as long as it takes
function clocks(sec, quiet) {
  const R = S.run; if (R.age < 3) return; let hit = 0; for (const s of R.ships) if (s.left > 0 && (s.left -= sec) <= 0) { s.left = 0; hit = 1; if (!quiet) say(`${V.sea() ? 'A ship is' : 'A caravan is'} back. ${TRIPS[s.k][V.sea() ? 'sea' : 'land']}, and home again.`) }
  const Q = R.res; if (Q.now && (Q.now.left -= sec) <= 0) { const o = project(Q.now.id); Q.done.push(o[0]); Q.now = null; hit = 1; calc(); say(`${o[1]} is understood at last. ${o[2]}.`) } if (hit && !quiet) { if (view === null && preview === null) V.fleet(inPort()); if (tab === 'explore') draw() }
}
const span = t => t >= 3600 ? `${Math.floor(t / 3600)}h ${Math.floor(t % 3600 / 60)}m` : t >= 60 ? `${Math.floor(t / 60)}m ${Math.floor(t % 60)}s` : `${Math.ceil(t)}s`;
const waiting = () => S.run.age > 2 && (S.run.ships.length < ships() || S.run.ships.some(s => s.left <= 0) || !S.run.res.now && S.run.res.done.length < rounds().length);
// how the map is framed: round the stations and the line, with a margin
function frame() { const P = [...town.b.filter(b => b.kind === 'r').map(b => [b.x, 0, b.z]), ...(S.run.rail.line.length > 1 ? way().pts : [])]; if (!P.length) P.push([-40, 0, -40], [40, 0, 40]); let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const p of P) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[2]); d = Math.max(d, p[2]) } const k = 200 / Math.max(30, b - a, d - c); return { X: x => ((x - (a + b) / 2) * k + 134).toFixed(1), Y: z => ((z - (c + d) / 2) * k + 134).toFixed(1) } }
// the railway, as a map of the town's own streets and a list you put in order
function railway() {
  const R = S.run, T = R.rail, L = T.line, W = way(), H = hops(), N = town.nodes, { X, Y } = frame(), off = T.built.filter(q => !L.includes(q)), can = sites4(), dots = town.b.filter(b => b.kind === 'r');
  const taken = dots.map(b => [+X(b.x), +Y(b.z), 11, 11]), label = b => { const x = +X(b.x), y = +Y(b.z), w = HALTS[b.halt].length * 3.4; let best, bk = 1e9; for (const [dx, dy] of [[0, -14], [0, 23], [w + 13, 4], [-w - 13, 4], [w * .7, -17], [-w * .7, -17], [w * .7, 26], [-w * .7, 26]]) { const u = clamp(x + dx, w + 3, 265 - w), v = clamp(y + dy, 12, 262), n = taken.reduce((a, q) => a + Math.max(0, w + q[2] - Math.abs(u - q[0])) * Math.max(0, 6 + q[3] - Math.abs(v - 4 - q[1])), 0) + Math.abs(dx) * .01; if (n < bk) { bk = n; best = [u, v] } } taken.push([best[0], best[1] - 4, w, 6]); return `x="${best[0]}" y="${best[1]}"` };
  const map = `<svg class="rmap" viewBox="0 0 268 268" role="img" aria-label="Map of the railway"><path d="${town.segs.map(s => `M${X(N[s.p].x)} ${Y(N[s.p].z)}L${X(N[s.q].x)} ${Y(N[s.q].z)}`).join('')}" class="st"/>${L.length > 1 ? `<path d="${W.pts.filter((_, i) => i % 2 === 0 || i === W.pts.length - 1).map((p, i) => (i ? 'L' : 'M') + X(p[0]) + ' ' + Y(p[2])).join('')}" class="ln"/>` : ''}${dots.map(b => { const i = L.indexOf(b.halt), x = +X(b.x), y = +Y(b.z); return `<g data-stop="${b.halt}"><circle cx="${x}" cy="${y}" r="17" fill="transparent"/><circle cx="${x}" cy="${y}" r="9" class="${i < 0 ? 'of' : 'on'}"/><text x="${x}" y="${y + 4.5}">${i < 0 ? '' : i + 1}</text><text ${label(b)} class="nm">${HALTS[b.halt]}</text></g>` }).join('')}<circle r="4.5" class="tr" id="tr"/></svg>`;
  return `<h2>The railway <em id="rpay"></em></h2>${dots.length ? map : ''}<p class="dim">${T.built.length < 2 ? 'Build two stations and the first train runs. The town puts each one near its trade.' : 'Stations close together lift both their trades. Far apart they lift less, but the train pays much more on arrival. The order is yours to change, any time, for free.'}</p>
  ${L.map((q, i) => `<div class="stop"><b>${i + 1}. ${HALTS[q]}<small id="sl${q}"></small></b><button data-mv="${i}" aria-label="Move ${HALTS[q]} up" ${i ? '' : 'disabled'}>\u25b2</button><button data-off="${q}" aria-label="Take ${HALTS[q]} off the line">\u2715</button></div>${H[i] && (i < L.length - 1 || law('loop')) ? `<p class="hop" id="hop${i}"></p>` : ''}`).join('')}
  ${off.map(q => `<div class="stop idle"><b>${HALTS[q]}<small>Not on the line</small></b><button class="mini" data-on="${q}">Add</button></div>`).join('')}
  ${can.length ? `<p class="dim">${T.built.length ? 'Another station' : 'First station'}, <span id="scost"></span> coin</p><div class="segs">${can.map(q => `<button data-build="${q}">${HALTS[q]}</button>`).join('')}</div>` : T.built.length < 6 ? '<p class="dim">Hire from the next trade to build it a station.</p>' : ''}`;
}
function railTick() {
  const R = S.run, H = hops(), W = way(); set('rpay', R.rail.line.length > 1 && railPay() ? `coin ×${(1 + railPay()).toFixed(1)}` : ''); H.forEach((h, i) => set('hop' + i, `${Math.round(h[2] * 4)} m, both \u00d7${h[3].toFixed(2)}${h[4] ? `, an arrival pays ${span(h[4]).replace(/ 0s$/, '')} of earnings` : ''}`)); for (const q of R.rail.line) set('sl' + q, q > 4 ? 'Lifts whatever it is next to' : `Now \u00d7${(links[q] || 1).toFixed(1)}`);
  if ($('scost')) { set('scost', fmt(stopCost())); for (const b of document.querySelectorAll('[data-build]')) { const no = R.coin < stopCost(); if (b.disabled !== no) b.disabled = no } }
  const t = $('tr'); if (t && W && W.pts.length > 1 && R.rail.line.length > 1) { let i = W.len.findIndex(d => d >= R.rail.s); if (i < 0) i = W.pts.length - 1; const p = W.pts[i], { X, Y } = frame(); t.setAttribute('cx', X(p[0])); t.setAttribute('cy', Y(p[2])) }
}
function explore() {
  const R = S.run, sea = V.sea(), w = sea ? 'ship' : 'caravan', free = ships() - R.ships.length, Q = R.res, k = Q.done.length, chart = Object.keys(S.logbook).length;
  return `${haul ? `<div class="work haul"><b>${esc(haul.n)}</b><p>${esc(haul.line)}</p>${haul.d ? `<p><strong>${haul.d}</strong>${haul.isNew ? ' New in the logbook.' : ''}</p>` : ''}${haul.set ? `<p><strong>${haul.set[0]} is complete, for good. ${haul.set[1]}.</strong></p>` : ''}<p>And ${fmt(haul.coin)} coin.</p></div>` : ''}
  ${R.age > 3 ? railway() : ''}<h2>Voyages <em>${free ? `${free} ${w}${free === 1 ? '' : 's'} in ${sea ? 'port' : 'town'}` : `all ${w}s are out`}</em></h2>${R.ships.map((s, i) => `<div class="trip"><div><b>${TRIPS[s.k][sea ? 'sea' : 'land']}</b><small id="st${i}"></small><i class="bar" id="sb${i}"></i></div>${s.left > 0 ? '' : `<button class="buy" data-un="${i}">Unload</button>`}</div>`).join('')}
  ${free ? `<div class="picks">${TRIPS.map((t, i) => S.sailed || !i ? `<button class="pick" data-go="${i}"><b>${S.sailed ? t[sea ? 'sea' : 'land'] : 'A first try'} <i>${span(tripTime(i)).replace(/ 0[ms]$/, '')}</i></b><small>${S.sailed ? t.d : 'Just to see if it floats. After this they go further.'}</small></button>` : '').join('')}</div>` : ''}
  <h2>Research <em>${k} of ${rounds().length}</em></h2>${Q.now ? `<div class="trip"><div><b>${project(Q.now.id)[1]}</b><small id="rt"></small><i class="bar" id="rb"></i></div></div>` : rounds()[k] ? `<p class="dim">Pick one to follow. The other is lost to this town.</p><div class="two res">${rounds()[k].slice(1).map(o => `<button class="pick" data-st="${o[0]}"><b>${o[1]}</b><small>${o[2]}</small></button>`).join('')}</div><p class="dim">Takes ${span(resTime(k)).replace(/ 0[ms]$/, '')}.</p>` : '<p>Every question has been answered. For now.</p>'}
  ${k ? `<dl>${Q.done.map(id => { const o = project(id); return `<div><dt>${o[1]}</dt><dd>${o[2]}</dd></div>` }).join('')}</dl>` : ''}
  <h2>The logbook <em>${chart} of ${FINDS.length}</em></h2><p class="dim">Every discovery is written down here for good. Finish a collection and its reward goes with you to every town.</p>${SETS.map((q, c) => `<div class="set ${setDone(c) ? 'full' : ''}"><b>${q[0]}</b><small>${q[1]}</small><p>${FINDS.map((f, j) => f[4] !== c ? '' : `<span class="${S.logbook[f[0]] ? 'got' : ''} ${R.finds.includes(j) ? 'here' : ''}">${S.logbook[f[0]] ? f[1] : '?'}</span>`).join('')}</p></div>`).join('')}`;
}
// ---- people who matter: each lifts a trade, grows old, and passes it to an apprentice who is better still
const someone = () => { const homes = town.b.filter(b => b.kind === 'h'); return { n: pick(Math.random, NAMES.filter(n => !S.run.folk.some(f => f.n === n))), fam: homes.length ? pick(Math.random, homes).fam : pick(Math.random, FAM) } };
function meet(i) { const R = S.run; if (R.folk.length > 3 || R.folk.some(f => f.j === i)) return; const f = { ...someone(), j: i, x: 1.5, y: 22 + Math.random() * 16, to: 62 + Math.random() * 14 }; R.folk.push(f); calc(); say(`${f.n} ${f.fam} turns out to be a ${CRAFT[i]}. ${ALL[i]} ×${f.x}.`); if (tab === 'town') draw() }
function live(dt) { for (const f of S.run.folk) if ((f.y += dt / YEAR * 2 ** law('young')) >= f.to) { const was = `Old ${f.n} ${f.fam} has died at ${Math.floor(f.y)}`, q = someone(); f.old = f.n; f.n = q.n; f.fam = q.fam; f.x = Math.min(10, f.x + .25); f.y = 19 + Math.random() * 8; f.to = 62 + Math.random() * 14; calc(); say(`${was}. The apprentice, ${f.n}, is better still: ${ALL[f.j]} ×${f.x}.`); if (tab === 'town') draw() } }
// ---- the fire, and festivals
function stoke() { const R = S.run, c = Math.max(1, rate() * .03); R.coin += c; R.tot += c; heat = Math.min(1, heat + .07); V.stoke(4); cheer(); tick() }
function cheer() { if (S.run.fest > 0) { S.run.cheer = Math.min(2, (S.run.cheer || 0) + .05); V.cheer() } }
function party() { S.run.fest = 30 * 4 ** law('fest'); S.run.cheer = 0; S.run.nextFest = 300 + Math.random() * 120 }

// ---- drawing the panel
const pips = b => `<i class="pips" style="--n:${b % 10}"></i>`;
function draw() {
  for (const b of document.querySelectorAll('nav button')) b.setAttribute('aria-selected', b.dataset.t === tab); const p = $('panel'), R = S.run; p.dataset.t = tab; let h = '';
  if (tab === 'trades') {
    h = (R.age > 2 ? `<li class="old"><div><b>Old Town</b><span class="n" id="oldx"></span><small id="oldn"></small></div></li>` : '') + ALL.map((t, i) => `<li id="r${i}" ${shown(i) ? '' : 'hidden'}><div><b>${t}</b><span class="n" id="a${i}"></span><small id="m${i}"></small>${`<i class="pips" id="p${i}"></i>`}</div><button class="buy" data-b="${i}" id="b${i}"><span id="h${i}"></span><small id="c${i}"></small></button></li>`).join('');
    h = `<div id="work"></div>${R.oath || chartered() ? `<button class="chips" data-t="town">${R.oath ? `<i class="sworn">${OATHS[R.oath].n}</i>` : ''}${R.laws.slice(0, slots()).map(k => `<i>${LAWS[k].n}</i>`).join('')}${S.offer || S.drafts ? '<i class="new">New charter to pick</i>' : room4() ? '<i class="new">Room for another</i>' : ''}</button>` : ''}<ul class="trades">${h}</ul><p class="hint" id="hint"></p><button class="wide" id="all">Hire everyone you can afford</button>${foreman() || up(R.age > 3 ? 'union' : R.age > 2 ? 'guild' : 'steward') ? `<button class="wide ghost" id="rest">${R.rest ? 'Automatic hiring is resting. Wake it' : 'Hiring for you. Let it rest'}</button>` : ''}`;
  }
  if (tab === 'town') {
    const P = perks(); h = `${charters()}${helpers()}<h2>How should it grow?</h2><div class="moods">${Object.entries(MOODS).map(([k, m]) => `<button data-m="${k}" aria-pressed="${R.mood === k}"><b>${m[0]}</b><small>${m[1]}</small></button>`).join('')}</div>
    <h2>This place</h2><p>${LANDS[town.site.land]} in ${CLIMES[town.site.clime].name}, laid out on ${PLANS[town.site.plan]}.${R.choice ? ` ${R.choice === 'Y' ? 'An' : 'A'} ${CHOICES[R.choice].n.toLowerCase()}: ${CHOICES[R.choice].d.toLowerCase()}.` : ''}${R.choice3 ? ` And ${R.choice3 === 'H' || R.choice3 === 'E' || R.choice3 === 'L' || R.choice3 === 'D' ? 'a' : ''} ${CHOICES[R.choice3].n.toLowerCase()}: ${CHOICES[R.choice3].d.toLowerCase()}.` : ''}${R.choice4 ? ` And a ${CHOICES[R.choice4].n.toLowerCase()}: ${CHOICES[R.choice4].d.toLowerCase()}.` : ''}</p><dl>${town.site.traits.map(t => `<div><dt>${t.t}</dt><dd>${says(t)}</dd></div>`).join('')}${P.map(p => `<div><dt>The ${MARKS[p.m][0]}</dt><dd>${says(p)}</dd></div>`).join('')}</dl>${P.length ? '' : '<p class="dim">No landmarks yet. The town builds its own, and each one helps in a different way every time.</p>'}
    ${R.folk.length ? `<h2>People who matter</h2><dl>${R.folk.map(f => `<div><dt>${f.n} ${f.fam}, ${Math.floor(f.y)}<small>${CRAFT[f.j]}${f.old ? ', learned from ' + f.old : ''}</small></dt><dd>${ALL[f.j]} ×${f.x * (knows('anatomy') ? 2 : 1)}</dd></div>`).join('')}</dl>` : ''}
    <h2>Lately</h2><ul class="news" id="news">${lately()}</ul>`;
  }
  if (tab === 'legacy') {
    const g = gain(); if (sites) h = `<h2>Where next?</h2><p>Tap a place to look at it. ${esc(town.site.name)} will be kept in your atlas.</p><div class="sites">${sites.map((s, i) => `<button data-s="${i}" aria-pressed="${preview === i}" style="--c:${CLIMES[s.clime].sky};--g:${CLIMES[s.clime].grass[0]};--w:${CLIMES[s.clime].water}"><b>${s.name}</b><small>${LANDS[s.land]}, ${CLIMES[s.clime].name}</small>${s.traits.map(t => `<span>${t.t}: ${t.d}</span>`).join('')}</button>`).join('')}</div>${R.folk.length ? `<h2>Who comes with you?</h2><div class="moods">${R.folk.map((f, i) => `<button data-f="${i}" aria-pressed="${mate === i}"><b>${f.n} ${f.fam}</b><small>${CRAFT[f.j]}, ${ALL[f.j]} ×${f.x}</small></button>`).join('')}</div>` : ''}${vows()}<div class="two"><button class="wide ghost" id="back">Stay here</button><button class="wide" id="settle" ${preview === null ? 'disabled' : ''}>${preview === null ? 'Pick a place' : 'Settle ' + sites[preview].name + (vow ? ', sworn' : '')}</button></div>`;
    else h = `<div class="leave"><div><b class="big" id="gain">${g}</b><span id="gt"></span></div><button class="wide" id="go" ${g ? '' : 'disabled'}>Move on</button></div><h2>Spend stories <em>${S.stories} to spend</em></h2><ul class="ups">${SONGS.filter(u => !u.age || (u.age > 3 ? S.turns4 : S.turns3)).map(u => { const l = up(u.id), c = u.c(l); return `<li><div><b>${u.n}</b><small>${u.d(l)}</small></div>${l >= u.max ? '<span class="done">Done</span>' : `<button class="buy" data-u="${u.id}" ${S.stories < c ? 'disabled' : ''}>${c}<small>${c === 1 ? 'story' : 'stories'}</small></button>`}</li>` }).join('')}</ul>`;
  }
  if (tab === 'atlas') h = (S.past.length ? `<h2>Towns you've left <em>${S.n} so far</em></h2><div class="atlas">${S.past.map((q, i) => `<button data-p="${i}" aria-pressed="${view === i}">${q.pic ? `<img src="${esc(q.pic)}" alt="">` : ''}<b>${esc(q.name)}</b><small>${Math.floor(q.ppl)} people, ${q.marks} landmark${q.marks === 1 ? '' : 's'}</small></button>`).join('')}</div>${view !== null ? `<button class="wide" id="home">Back to ${esc(town.site.name)}</button>` : ''}` : `<h2>Your atlas is empty</h2><p>When you move on, the town you leave is kept here exactly as it stood. You can come back and look around it any time.</p>`) + `<h2>Your save</h2><p class="dim">The game saves in this browser. Copy the code to move it to another device.</p><div class="two"><button class="wide ghost" id="copy">Copy save code</button><button class="wide ghost" id="load">Load a code</button></div><label class="code" id="codebox" hidden>Save code<textarea id="code" rows="3" spellcheck="false"></textarea><button class="wide" id="loadgo">Load this save</button></label>`;
  if (tab === 'explore') h = explore();
  { const n = $('nx'); if (n.firstChild) n.firstChild.textContent = R.age > 3 ? 'Travel' : 'Explore' } p.innerHTML = h; p.sig = townSig(); tick();
}
function workCard() {
  const R = S.run; if (ready4()) return `<div class="work"><b>The exhibition hall is open. There is smoke on the horizon.</b><p>Choose what this town becomes, and the Industrial age begins. Your coin and your town stay. Everything so far runs itself as Old Town, five new trades take over, and the railway arrives.</p>${picks4().map(k => `<button class="pick" data-c="${k}"><b>${CHOICES[k].n}</b><span>${CHOICES[k].d}</span><small>${CHOICES[k].see}</small></button>`).join('')}</div>`; if (ready3()) return `<div class="work"><b>The minster is finished. The world is getting bigger.</b><p>Choose what this town becomes, and the Renaissance begins. Your coin and your town stay. The seven trades run themselves as Old Town, and five new ones take over.</p>${picks3().map(k => `<button class="pick" data-c="${k}"><b>${CHOICES[k].n}</b><span>${CHOICES[k].d}</span><small>${CHOICES[k].see}</small></button>`).join('')}</div>`;
  if (R.age > 1 && !R.choice || R.work && R.age === 1 && R.work.n > 4) return `<div class="work"><b>${R.age > 1 ? 'What kind of town is this?' : 'The hearth-hall is finished. What will this town be?'}</b><p>You choose once, and the town builds to match.</p>${Object.entries(CHOICES).filter(([, c]) => !c.age).map(([k, c]) => `<button class="pick" data-c="${k}"><b>${c.n}</b><span>${c.d}</span><small>${c.see}</small></button>`).join('')}</div>`;
  if (!R.work) return R.age === 1 && R.b[0] >= 10 ? `<div class="work"><b>The hearth-hall</b><p>Earn ${fmt(great().opens * past())} coin in this town and the elders will draw up a plan.</p></div>` : R.age > 2 ? `<div class="work"><b>The ${R.age > 3 ? 'power station' : 'exhibition hall'}</b><p>Earn ${fmt(great().opens * scale())} coin in this age and the ${R.age > 3 ? 'engineers' : 'architects'} will unroll something enormous.</p></div>` : '';
  const n = R.work.n, name = ['', 'hearth-hall', 'minster', 'exhibition hall', 'power station'][R.age]; if (n > 4) return `<div class="work"><b>The power station is humming</b><p>Stories are multiplied by four when you move on from here. The Electric age is the next one to be built.</p></div>`;
  return `<div class="work prog"><b>The ${name}</b><i class="stages">${[0, 1, 2, 3, 4].map(k => `<i class="${k < n ? 'on' : ''}"></i>`).join('')}</i><p>${R.age === 1 ? 'Finish it and the town enters the Medieval age.' : R.age === 2 ? 'Finish it to double your stories, and to open the way to the Renaissance.' : R.age === 3 ? 'A palace of glass, bigger than anything before it. Finish it to triple your stories, and to open the way to the Industrial age.' : 'A brick cathedral, for something nobody can see. Finish it to multiply your stories by four.'}</p><button class="wide" id="fund">${['Break ground', 'Raise the frame', 'Build higher', 'Close the roof', 'Finish it'][n]} for ${fmt(price())}</button></div>`;
}
// ---- helpers. has(id) says whether one has joined, order(id, key) what you told them, empty for nothing
const has = id => kept() >= HELPERS[id].at, order = (id, key) => has(id) && S.help[key] || '';
const foreman = () => order('foreman', 'shape'), capOf = i => (S.help.caps || {})[i] || 0;
const roomFor = i => capOf(i) === 0 || capOf(i) > S.run.b[i]; // the foreman's limit for one trade
// may the foreman hire one more here and keep the shape? Nobody waits for a neighbour he can't hire for or couldn't pay within two minutes
function fits(i, shape) {
  const R = S.run, g = guilds(), k = g.indexOf(i), b = R.b[i], free = j => cost(j) <= R.coin + flow() * 120 && roomFor(j) && willing(j) && !(oath('guild') && R.b[j] >= 20);
  if (shape === 'stairs') return !k || b < R.b[g[k - 1]] - 5;
  const mates = (shape === 'pairs' ? [g[k ^ 1]] : shape === 'even' ? g : []).filter(j => j !== undefined && j !== i && free(j)); return mates.every(j => b <= R.b[j]);
}
const saving = () => { const R = S.run; return order('purser', 'works') === 'save' && R.work && R.work.n < 5 && price() <= R.coin + flow() * 300 };
function auto() {
  const R = S.run; if (order('purser', 'works')) fund(); if (R.rest || saving() || R.still < +order('timer', 'beat')) return; const shape = foreman(), [n, f] = R.age > 3 ? [up('union'), 12] : R.age > 2 ? [up('guild'), 7] : [Math.min(7, up('steward')), 0], burst = !!order('timer', 'beat');
  // stewards never open a trade for you while Closed Shop is signed, and everyone rests when told to
  for (let q = 0, more = 1; more && q < (burst ? 60 : shape ? 10 : 1); q++) { more = 0; if (shape) { for (const i of guilds().reverse()) if (willing(i) && roomFor(i) && fits(i, shape)) more += buy(i, 1) } else for (let i = n - 1; i >= 0; i--) if (willing(f + i)) more += buy(f + i, 10) }
}
function porter() { // answers whoever is at the gate
  const want = order('porter', 'guest'); if (!offer || !want || !$('offer').hidden) return; const o = offer.o[0].t ? [want, 'trade', 'story', 'coin', 'homes'].map(t => offer.o.find(x => x.t === t)).find(Boolean) : offer.o[S.help.bold ? 1 : 0], who = offer.who[0], known = !!offer.met;
  if (known) S.met[offer.met] = (S.met[offer.met] || 0) + 1; o.f(); hideOffer(); if (known) say(`${who}. The gatekeeper chose: ${o.d}.`); else if (!S.help.bold) say(`${who}. The gatekeeper chose: ${o.d}.`);
}
function harbour(quiet) {
  const R = S.run; if (R.age < 3) return; const t = order('harbour', 'trip'), st = order('harbour', 'study'), k = R.res.done.length;
  if (t) { for (let i = R.ships.length - 1; i >= 0; i--) if (R.ships[i].left <= 0) unload(i, true, quiet); while (R.ships.length < ships()) { const n = R.ships.length; send(S.sailed ? +t : 0, quiet); if (R.ships.length === n) break } }
  if (st && !R.res.now && rounds()[k]) study(pick(Math.random, rounds()[k].slice(1))[0]);
}
// time passing for ships and research while the game is closed, in steps short enough for the harbourmaster to turn ships around
function pass(sec) { if (S.run.age < 3 || !order('harbour', 'trip') && !order('harbour', 'study')) return clocks(sec); const n = Math.min(3000, Math.ceil(sec / 60)); harbour(true); for (let i = 0; i < n; i++) { clocks(sec / n, true); harbour(true) } V.fleet(inPort()); draw(); save() }
const seg = (key, opts, title) => `${title ? `<small>${title}</small>` : ''}<div class="segs">${opts.map(([v, n]) => `<button data-h="${key}:${v}" aria-pressed="${(S.help[key] || '') === v}">${n}</button>`).join('')}</div>`;
function helpers() {
  const L = Object.keys(HELPERS), mine = L.filter(has), next = L.find(k => !has(k)); if (!mine.length && !chartered()) return '';
  return `<h2>Helpers <em>${mine.length} of ${L.length}</em></h2>${mine.map(k => { const H = HELPERS[k]; let x = H.q.map(q => seg(...q)).join('');
    if (k === 'foreman' && foreman()) x += `<small>Tap a trade to change its limit</small><div class="segs">${guilds().filter(shown).map(i => `<button data-cap="${i}" aria-pressed="${capOf(i) >= 0}">${ALL[i]}: ${capOf(i) < 0 ? 'leave alone' : capOf(i) ? 'stop at ' + capOf(i) : 'no limit'}</button>`).join('')}</div>`;
    if (k === 'clerk') { const A = S.help.away; x += `<div class="segs"><button id="same" aria-pressed="${!A}">Off</button><button id="split" aria-pressed="${!!A}">Use a set for away</button></div>${A ? `<small>Signed while you are away, ${A.length} of ${slots()}</small><div class="segs">${S.laws.map(l => `<button data-aw="${l}" aria-pressed="${A.includes(l)}" ${!A.includes(l) && A.length >= slots() ? 'disabled' : ''}>${LAWS[l].n}</button>`).join('')}</div>` : ''}` }
    return `<div class="law"><b>${H.n}</b><small>${H.d}</small>${x}</div>` }).join('')}${next ? `<p class="dim">Keep ${HELPERS[next].at - kept()} more oath${HELPERS[next].at - kept() === 1 ? '' : 's'} and ${HELPERS[next].n.toLowerCase()} joins you. ${HELPERS[next].d}.</p>` : ''}`;
}
// ---- charters and oaths on the panel
const chartered = () => S.laws.length || S.drafts || S.offer;
const lawCard = (id, extra = '') => `<b>${LAWS[id].n}</b><small>${words(LAWS, id)}</small>${extra}`;
function charters() {
  const R = S.run, D = deal(), n = slots(), on = R.laws.slice(0, n), idle = S.laws.filter(k => !on.includes(k)), O = OATHS[R.oath], more = (OATH_SLOTS.find(x => x > kept()) || 0) - kept(); let h = '';
  if (O) h += `<div class="work"><b>Sworn: ${O.n}</b><p>${O.d}. Finish the minster to keep the oath.</p><p id="oathT"></p><button class="wide ghost" id="drop">Set the oath aside</button></div>`;
  if (!chartered()) return h;
  if (D) h += `<div class="work"><b>A new charter</b><p>Pick one to keep for good${S.drafts > 1 ? `. ${S.drafts} picks left` : ''}.</p>${D.map(k => `<button class="pick" data-draft="${k}">${lawCard(k)}</button>`).join('')}</div>`;
  h += `<h2>Charters <em>${on.length} of ${n} signed</em></h2>${on.map(k => `<div class="law on">${lawCard(k, `<small class="now" id="now-${k}"></small>`)}<button class="mini" data-strike="${k}">Strike out</button></div>`).join('')}`;
  if (on.length < n) h += `<p class="dim">Room for ${n - on.length} more. ${idle.length ? 'Sign one below.' : 'Finish minsters and keep oaths to win charters.'}</p>`;
  if (idle.length) h += `<h2>In the drawer</h2>${idle.map(k => `<div class="law">${lawCard(k)}<button class="mini" data-sign="${k}" ${on.length >= n ? 'disabled' : ''}>Sign</button></div>`).join('')}`;
  return h + `<p class="dim">${S.laws.length} of ${Object.keys(LAWS).filter(k => !LAWS[k].age || S.turns4).length} found.${more > 0 ? ` Keep ${more} more oath${more === 1 ? '' : 's'} for room for another charter.` : ''} After signing, the ink needs 3 minutes to dry before anything can be struck out.</p>`;
}
// what a signed charter is doing at this moment
const times = x => `Now ×${x < 10 ? x.toFixed(1) : fmt(x)}`, list = a => `Now: ${a.length ? a.map(i => ALL[i]).join(', ') : 'nobody yet'}`;
const NOW = {
  master: () => { const g = guilds(), t = Math.max(...g.map(i => S.run.b[i])); return list([g.find(i => S.run.b[i] === t)]) }, stairs: () => list(guilds().filter(onStair)), twins: () => list(guilds().filter(isTwin)),
  patience: () => times(calm()), rush: () => times(fair()), fresh: () => times(young()), small: () => times(1 + 2500 / (250 + M.ppl)), closed: () => times(LAW.closed ** guilds().filter(i => !S.run.b[i]).length), toll: () => town.bridges ? times(LAW.toll ** town.bridges) : 'No bridge in this town yet',
  hearth: () => times(.5 + heat * (LAW.hearth - .5)), fest: () => S.run.fest > 0 ? `Festival, ${Math.ceil(S.run.fest)}s left` : S.run.age > 1 ? `Next festival in ${span(Math.max(0, S.run.nextFest))}` : 'Festivals begin in the Medieval age', pilgrims: () => `${town.marks.length} landmark${town.marks.length === 1 ? '' : 's'} here`,
  school: () => { const i = newest(); return S.run.b[i] ? `Now: ${ALL[i]}, ${fmt(S.run.a[i])} of ${fmt(S.run.b[i] * 500)}` : 'Nobody to teach yet' }, echo: () => { const k = S.run.laws[S.run.laws.indexOf('echo') - 1]; return k ? `Copying ${LAWS[k].n}` : 'Nothing before it to copy' } };
const vows = () => `<h2>Swear an oath? <em>${kept()} of ${Object.keys(OATHS).length} kept</em></h2><p class="dim">Optional. An oath lasts until the minster is finished. Set it aside any time and you lose nothing. Each one wins a charter you can't get any other way, and every new one also brings a helper or room for another charter.</p>${Object.keys(OATHS).map(k => { const w = Object.keys(LAWS).find(l => LAWS[l].oath === k); return `<button class="law" data-oath="${k}" aria-pressed="${vow === k}"><b>${OATHS[k].n}${S.oaths[k] ? ', kept' : ''}</b><small>${OATHS[k].d}</small><small class="now">Wins ${LAWS[w].n}: ${words(LAWS, w)}</small></button>` }).join('')}`;
const set = (id, v) => { const e = $(id); if (e && e.textContent !== v) e.textContent = v };
function tick() {
  const looking = view !== null || preview !== null; for (const i of ['coin', 'rate', 'line']) $(i).hidden = looking;
  const R = S.run; set('coin', fmt(R.coin)); set('rate', `+${fmt(flow() * boost())} a second`); const st = $('stoke'); st.hidden = looking; st.style.setProperty('--h', Math.round(heat * 100) + '%'); set('stokeT', R.fest > 0 ? `Festival ×${(2 + (R.cheer || 0)).toFixed(1)}` : 'Stoke'); st.classList.toggle('fest', R.fest > 0); set('ppl', view === null && preview === null ? `${fmt(M.ppl)} people, ${AGES[R.age]}${R.age === 3 ? '' : ' age'}` : 'Just looking');
  $('nx').hidden = R.age < 3; if (view === null && preview === null && R.age > 3 && R.rail.line.length > 1 && way() !== lay.at) { lay.at = way(); lay(); calc() } $('xdot').hidden = !waiting() || tab === 'explore';
  if (tab === 'explore') { if (R.age > 3) railTick(); R.ships.forEach((s, i) => { set('st' + i, s.left > 0 ? `Back in ${span(s.left)}` : 'Home, with something aboard'); const e = $('sb' + i); if (e) e.style.setProperty('--n', 1 - s.left / s.of) }); const q = R.res.now; if (q) { set('rt', `${project(q.id)[2]}, in ${span(q.left)}`); $('rb').style.setProperty('--n', 1 - q.left / q.of) } }
  $('towndot').hidden = tab === 'town' || !(S.offer || S.drafts > 0 || room4());
  if (tab === 'town' && $('panel').sig !== townSig()) return draw();
  if (tab === 'town') { for (const k of R.laws) if (NOW[k]) set('now-' + k, NOW[k]()); for (const b of document.querySelectorAll('[data-strike]')) { const w = R.ink > 0, t = w ? `Ink dries in ${span(R.ink)}` : 'Strike out'; if (b.disabled !== w) b.disabled = w; if (b.textContent !== t) b.textContent = t } if (R.oath) set('oathT', oath('clock') ? `${span(Math.max(0, 1800 - R.here))} left` : `Minster: ${R.age > 1 && R.work ? R.work.n : 0} of 5`) }
  if (tab === 'trades') { if (R.age > 2) { set('oldx', `${ALL[lo()]} ×${oldHelp().toFixed(1)}`); set('oldn', `Everything built before now. Runs itself, +${fmt(old())} a second`) } ALL.forEach((t, i) => { const e = $('r' + i); if (!e) return; const s = shown(i); if (e.hidden === s) e.hidden = !s; if (!s) return; const c = cost(i); set('a' + i, fmt(R.a[i])); const tag = (law('stairs') && onStair(i) ? ' on the stair,' : '') + (law('twins') && isTwin(i) ? ' a twin,' : ''); set('m' + i, `×${fmt(M.m[i] * tide())},${tag} ${R.b[i] ? `+${Math.round(share(Math.floor(R.b[i] / 10)) * 100)}% a hire, ${10 - R.b[i] % 10} more for ×${jumpAt(i)}` : i % 7 ? 'train ' + (oath('nofarm') && i === 2 ? 'Woodcutters' : MAKES[i]) : 'earn coin'}`); $('p' + i).style.setProperty('--n', R.b[i] % 10); const b = $('b' + i), can = R.coin >= c && !(oath('guild') && R.b[i] >= 20); const full = oath('guild') && R.b[i] >= 20; set('h' + i, full ? 'Full' : 'Hire 1'); set('c' + i, full ? '20 of 20' : fmt(c)); if (b.disabled === can) b.disabled = !can }); const nx = R.age > 2 ? (R.b[lo()] < 1 ? `Old Town keeps earning by itself. Hire your first ${ALL[lo()].toLowerCase()} to begin again, bigger.` : R.age > 3 && R.rail.built.length < 2 ? 'Now build two stations in Travel, and the first train runs.' : '') : !R.b[0] && R.coin < 10 ? 'Tap the fire to earn your first coins.' : R.b[0] < 10 ? 'Every hire makes the whole trade better. Every tenth is a big jump, and the town shows it.' : ''; const wk = workCard(); if (wk !== $('work').was) { $('work').was = wk; $('work').innerHTML = wk } const fb = $('fund'); if (fb && R.work && R.work.n < 5) { const no = R.coin < price(); if (fb.disabled !== no) fb.disabled = no } set('hint', nx); $('hint').hidden = !nx }
  if (tab === 'legacy' && !sites) { const g = gain(), b = $('go'); set('gain', String(g)); set('gt', g ? ' stories to carry to the next town. Your coin and trades stay behind.' : S.run.age < 2 ? ' stories yet. Finish the hearth-hall first, and the town will have stories worth telling.' : ` stories yet. Earn ${fmt(1e9)} coin in this town first (${fmt(R.tot)} so far).`); if (b.disabled === !!g) b.disabled = !g }
  const dot = gain() > 0 && !S.n; $('legacydot').hidden = !dot;
}
// ---- visitors
const V_ = [ // k is 1 for a stranger, 3 for a friend who has come back, and doubles with Open Gates
  k => { const c = Math.max(50, rate() * 150 * k); return { t: 'coin', d: `Take ${fmt(c)} coin`, f: () => { S.run.coin += c; S.run.tot += c } } },
  k => { const from = lo(), n = S.run.b.slice(from).filter(b => b > 0).length || 1, i = from + Math.floor(Math.random() * n); return { t: 'trade', d: `${ALL[i]} ×${1 + k} in this town`, f: () => { S.run.gift[i] *= 1 + k; calc() } } },
  k => ({ t: 'homes', d: `Raise ${5 * k} buildings now`, f: () => { S.run.bonus += 5 * k; paceT = 0 } }),
  k => ({ t: 'story', d: k > 1 ? '+3 stories when you leave' : '+1 story when you leave', f: () => { S.run.more += k; calc() } })];
const WHO = [['A cloth merchant', 'Her cart has lost a wheel and she needs a favour.'], ['A band of masons', 'They are between cathedrals and bored.'], ['A travelling player', 'He knows every song about every town but yours.'], ['An old soldier', 'She wants a quiet room and will pay for it.'], ['Two runaway monks', 'They brought the good books with them.'], ['A mapmaker', 'He insists that you are not on the map.']];
// Trouble: a sure small gain or a bold even chance at a big one. You never lose anything you have.
const TROUBLE = [['Wolves by the fields', 'Yellow eyes beyond the last fence, and the sheep know it.', 'Bang pots at them', 'Hunt them for pelts', 'The hunters come home singing', 'The wolves were gone by dawn'], ['Bandits on the road', 'They have a chest they clearly did not buy.', 'Shut the gate and wait', 'Take the chest back', 'The chest is yours, and so is their cart', 'They ran, and took the chest along'], ['Smoke in the woods', 'Something is burning that should not be.', 'Dig a firebreak', 'Go and look', 'An abandoned camp, stuffed with silver', 'Only a very embarrassed charcoal burner'], ['Lights in the old barrow', 'Nobody has opened it in four hundred years.', 'Leave out some milk', 'Go inside', 'The dead king was generous', 'Just foxes, with a lantern somehow'], ['A flood coming', 'The water is up to the second step.', 'Stack sandbags', 'Ride it for driftwood', 'Half a merchant ship floats in', 'It went down as fast as it came']];
function visitor() {
  if (Math.random() < .36) { const t = pick(Math.random, TROUBLE), pay = Math.max(1, rate()), a = Math.max(40, pay * 60), b = Math.max(300, pay * 420) * (S.run.choice === 'K' ? 2 : 1); offer = { who: t, o: [{ d: `${t[2]}: ${fmt(a)} coin`, f: () => { S.run.coin += a; S.run.tot += a } }, { d: `${t[3]}: even chance of ${fmt(b)}`, f: () => { if (Math.random() < .5) { S.run.coin += b; S.run.tot += b; V.stoke(30); say(`${t[4]}. ${fmt(b)} coin!`) } else say(`${t[5]}. No harm done.`) } }] }; $('visit').hidden = false; return set('visit', t[0]) }
  const w = pick(Math.random, WHO), again = (S.met[w[0]] || 0) > 0 && Math.random() < .6; offer = { who: again ? [w[0], 'You helped once before, and it was not forgotten.'] : w, met: w[0], o: shuffle(Math.random, V_).slice(0, 2).map(f => f((again ? 3 : 1) * 2 ** law('gates'))) }; $('visit').hidden = false; set('visit', again ? w[0].replace(/^An? |^Two /, 'The ') + (w[0].startsWith('Two') ? ' are back' : ' is back') : w[0] + (w[0].startsWith('Two') ? ' are at the gate' : ' is at the gate'))
}
function hideOffer() { $('offer').hidden = true; $('visit').hidden = true; offer = null; S.run.visit = (80 + Math.random() * 60) / M.visit }
// ---- moving on
function scout() { const n = 3 + up('scout'), L = shuffle(Math.random, Object.keys(LANDS)), C2 = shuffle(Math.random, Object.keys(CLIMES).filter(c => c !== town.site.clime)); sites = Array.from({ length: n }, (_, i) => makeSite(Math.floor(Math.random() * 2 ** 31), L[i % 6], C2[i % 5], 4)); preview = null; mate = 0; vow = ''; draw() }
let vow = '';
function settle() { const s = sites[preview], g = gain(), old = town, pal = S.run.folk[mate]; show(old); V.orbit.dist = V.orbit.want; V.time(.27); V.frame(.001); let pic = ''; try { pic = V.snap() } catch (e) { } S.past.unshift({ seed: S.run.seed, land: S.run.land, clime: S.run.clime, map: S.run.map, log: S.run.log, name: old.site.name, ppl: M.ppl, marks: old.marks.length, pic }); S.past = S.past.slice(0, 40); S.n++; S.stories += g; S.told += g; sites = null; tab = 'trades'; const run = newRun(s.seed, s.land, OATHS[vow]?.clime || s.clime); run.oath = vow; run.laws = vow === 'silence' ? [] : S.run.laws.slice(0, slots()); if (pal) { pal.y = Math.min(pal.y, 50); pal.j %= 7; run.folk = [pal] } heat = 0; vow = ''; $('panel').scrollTop = 0; start(run); say(pal ? `${s.name}. ${pal.n} lights the first fire.` : `${s.name}. Nothing here yet but a crossroads and a fire.`); save() }

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset, id = b.id;
  if (d.t) { if (tab === d.t && !$('app').classList.contains('look')) return; tab = d.t; $('app').classList.remove('look'); if (tab !== 'legacy' && sites) { sites = null; if (preview !== null) { preview = null; show(town) } } if (tab !== 'atlas' && view !== null) { view = null; show(town) } size(); $('panel').scrollTop = 0; return draw() }
  if (d.b) { buy(+d.b, 1); return tick() } if (id === 'all') { for (let i = NT - 1; i >= 0; i--) if (willing(i)) buy(i, 400); return tick() }
  if (d.h) { const [k, v] = d.h.split(':'); S.help[k] = v; if (k === 'guest') porter(); harbour(); draw(); return save() } if (d.cap) { (S.help.caps ||= {})[d.cap] = CAPS[(CAPS.indexOf(capOf(+d.cap)) + 1) % CAPS.length]; draw(); return save() }
  if (id === 'same' || id === 'split') { S.help.away = id === 'split' ? S.run.laws.slice(0, slots()) : null; draw(); return save() } if (d.aw) { const A = S.help.away, j = A.indexOf(d.aw); if (j >= 0) A.splice(j, 1); else if (A.length < slots()) A.push(d.aw); draw(); return save() }
  if (id === 'rest') { S.run.rest = S.run.rest ? 0 : 1; return draw() } if (d.sign) return sign(d.sign); if (d.strike) return strike(d.strike); if (d.draft) return draft(d.draft); if (d.oath !== undefined) { vow = vow === d.oath ? '' : d.oath; return draw() } if (id === 'drop') return forswear('The oath is set aside. The town goes on as it was.');
  if (d.build) return station(+d.build); if (d.mv) { const L = [...S.run.rail.line], i = +d.mv; [L[i - 1], L[i]] = [L[i], L[i - 1]]; return relay(L) } if (d.off) return relay(S.run.rail.line.filter(k => k !== +d.off)); if (d.on) return relay([...S.run.rail.line, +d.on]);
  if (d.go) return send(+d.go); if (d.un) return unload(+d.un); if (d.st) return study(d.st);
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
let tipT = 0; const LV = ['A hut', 'A cottage', 'A timber house', 'A stone house', 'A grand house', 'A fine plastered house'];
V.onTap = h => { const e = $('tip'), idle = view === null && preview === null; if (idle && S.run.fest > 0) cheer(); if (!h) { e.hidden = true; return } const b = h.b; if (b.kind === 'f' && idle) return stoke(); e.innerHTML = b.kind === 'h' ? `<b>The ${b.fam}s</b>${b.tent ? 'A tent' : b.wide ? 'A palace of a house' : LV[b.level]} on ${b.street}, here since ${b.year}${b.old ? '. One of the four oldest in town' : ''}${idle ? S.run.folk.filter(f => f.fam === b.fam).map(f => `<br>${f.n}, ${CRAFT[f.j]}, lives here`)[0] || '' : ''}` : b.kind === 'f' ? '<b>The hearth</b>Lit on the first night, and never once let go out' : b.kind === 'd' ? `<b>${b.name}</b>On ${b.street}` : b.kind === 'v' ? `<b>${b.name}</b>${b.line}` : `<b>${b.name}</b>${b.kind === 'w' && b.stage < 5 ? 'Still being built' : (b.kind === 'm' || b.kind === 'w' ? 'Built' : 'Opened') + ' in ' + b.year}, by ${b.street}`; e.style.left = clamp(h.x, 96, $('c').clientWidth - 96) + 'px'; e.style.top = Math.max(120, h.y - 14) + 'px'; e.hidden = false; tipT = 3.5 };
function size() { const c = $('scene'); V.size(c.clientWidth, c.clientHeight) }
// ---- boot
// The live site stamps each version (see .github/workflows/deploy.yml). Phones hold on to old pages, so ask what the newest is, and move to it with everything saved
function fresher() {
  const mine = document.documentElement.dataset?.build; if (!mine) return;
  fetch('version.txt?' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.text() : '').then(t => { t = t.trim(); if (!/^[0-9a-f]{7,40}$/.test(t) || t === mine || new URLSearchParams(location.search).get('v') === t) return; save(); location.replace(location.pathname + '?v=' + t) }).catch(() => { });
}
function boot(d) {
  let s = d && d.S; if (!s) try { const raw = localStorage.getItem(KEY); if (raw) { try { s = JSON.parse(raw) } catch (e) { } if (!s || s.v !== 1) localStorage.setItem(KEY + '-unread', raw); else if (s.run && !s.run.age && !localStorage.getItem(KEY + '-before-ages')) localStorage.setItem(KEY + '-before-ages', raw) } } catch (e) { } S = mend(s) || fresh(); V.calm = matchMedia('(prefers-reduced-motion:reduce)').matches; V.init($('c'));
  const c = $('scene'), first = !S.run; if (first) { const seed = Math.floor(Math.random() * 2 ** 31); S.run = newRun(seed) } start(S.run); if (S.run.age > 1 && !S.run.folk.length) for (let i = 0; i < 4; i++) if (S.run.b[i] >= 10) meet(i); size(); V.orbit.want = V.orbit.want; V.time(.16);
  if (first) { save(); say(`${town.site.name}. A cart, a crossroads and a fire. Tap it.`) } else { away((Date.now() - (S.at || Date.now())) / 1e3) }
  new ResizeObserver(size).observe(c); window.claude?.hot?.snapshot(() => ({ S: { ...S, at: Date.now() } })); draw(); $('wait').hidden = true; last = performance.now(); next(); fresher()
}
function away(sec) { const here = S.run.laws, set = has('clerk') && S.help.away; if (set && sec > 20) { S.run.laws = set.filter(k => S.laws.includes(k)).slice(0, slots()); calc() } try { gone(sec) } finally { if (S.run.laws !== here) { S.run.laws = here; calc() } } }
function gone(sec) { if (sec > 0) pass(sec); sec = Math.min(12 * 3600, sec); if (!(sec > 20)) return; const c0 = S.run.coin, k = Math.min(.999, .3 + up('home') * .14), n = 300, b0 = town.b.length; for (let i = 0; i < n; i++) { earn(sec / n, k); auto() } calc(); grow(60, false); if (view === null && preview === null) show(town); if (S.run.coin > c0 * 1.01) { const nb = town.b.length - b0; say(`While you were away: ${fmt(S.run.coin - c0)} coin${nb ? ` and ${nb} new building${nb === 1 ? '' : 's'}` : ''}.`) } }
let raf = 0, hid = 0; const next = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop) };
const willing = i => !law('closed') || S.run.b[i] > 0 || i === lo();
let last = 0, tk = 0, au = 0;
function loop(t) {
  const raw = Math.max(0, Math.min(3600, (t - last) / 1e3 || 0)), dt = Math.min(.1, raw); last = t; earn(Math.min(5, raw)); clocks(raw); au += raw; if (au > 1) harbour(view !== null || preview !== null); if (au > 1) { au = 0; auto(); if (S.turns >= 3 && S.run.age === 1) fund() } heat = Math.max(0, heat - dt / 25 / 3 ** law('hearth')); V.warm(heat); const R = S.run; if (R.fest > 0) { if ((R.fest -= dt) <= 0) say('The festival winds down. Someone is asleep in the fountain.') }
  if (lineT > 0 && (lineT -= Math.min(1, raw)) <= 0) $('line').classList.add('gone');
  if (oath('clock') && S.run.here > 1800) forswear('The bell rings and the minster is not finished. The oath is over, and the town goes on.');
  const idle = view === null && preview === null; if (idle) { live(dt); if (R.age > 1 && R.choice && !law('toll') && !(R.fest > 0) && (R.nextFest -= dt) < 0) { party(); say('Festival! Tap the town to make it bigger.') } } if ((paceT -= dt) < 0 && idle) { plan(); const back = queue.length + wants() - S.run.grown; if (grow(1, true)) paceT = back > 30 ? .35 : back > 8 ? .7 : 1.1; else paceT = .3 }
  if (!offer && S.run.b[0] >= 10 && idle && (S.run.visit -= dt) < 0) { visitor(); porter() } if (tipT > 0 && (tipT -= dt) <= 0) $('tip').hidden = true;
  if (idle && R.age > 3 && R.rail.line.length > 1) V.trains?.(R.rail.s, R.rail.dir, fleet4()); V.frame(dt); if ((tk += dt) > .12) { tk = 0; tick() } if ((saveT += dt) > 8) { saveT = 0; save() } if (!document.hidden) next()
}
document.addEventListener('visibilitychange', () => { if (document.hidden) { hid = Date.now(); save() } else { last = performance.now(); if (hid) away((Date.now() - hid) / 1e3); hid = 0; next(); fresher() } }); addEventListener('pagehide', save);
window.HS = { get S() { return S }, get town() { return town }, buy, earn, grow, calc, draw, gain, auto, tick, get M() { return M }, wants, scout, settle: i => { preview = i; settle() }, level, fund, choose, plan, price, stoke, live, party, visitor, mend, reborn, picks3, ready3, study, station, relay, hops, railPay, way, stopCost, sites4, steam, ready4, rounds, sign, strike, draft, deal, law, forswear, slots, flow, cost, allowed, guilds, vow: v => { vow = v }, LAW, get offers() { return S.offer }, away, pass, harbour, porter, helpers, has, saving, send, unload, clocks, rate, ROUNDS, TRIPS, get offer() { return offer } };
if (window.claude?.hot?.ready) window.claude.hot.ready(boot); else boot(window.claude?.hot?.data ?? {});
}
