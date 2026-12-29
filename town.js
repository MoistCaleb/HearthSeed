// Town model: a site rolled from a seed, and a log of growth steps.
// The same seed and log always give the same town, so old towns can be rebuilt.
const RNG = s => { let a = s >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 } };
const mix = (a, b) => { let h = Math.imul(a ^ 0x9E3779B9, 0x85EBCA6B) ^ Math.imul(b + 0x7F4A7C15 | 0, 0xC2B2AE35); h ^= h >>> 15; h = Math.imul(h, 0x27D4EB2F); return (h ^ h >>> 13) >>> 0 };
const pick = (r, a) => a[Math.floor(r() * a.length)];
const shuffle = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a };
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, v) => { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v) };
const RAD = 60, WIDE = 76; // towns founded with v 2 get the wide map and joined-up streets

const CLIMES = {
  meadow: { name: 'green country', sky: '#9fd0c8', grass: ['#7ba34a', '#92b356', '#6c9443'], earth: ['#8f6240', '#6f4a33'], sand: '#d9c48c', water: '#2f8c98', trees: ['#4a7a3a', '#68954a', '#3b6a3c', '#87a84c'], pine: .2, dens: .5, sheet: '#1d4640', sheet2: '#2a5a51', accent: '#ffc64a', road: '#c9a877' },
  autumn: { name: 'autumn woods', sky: '#efc48c', grass: ['#b59a48', '#a68d43', '#c4a553'], earth: ['#7d4a30', '#5f3727'], sand: '#dcbc83', water: '#33798a', trees: ['#c94f26', '#dd8a26', '#a93a28', '#e2ad3b'], pine: .12, dens: .85, sheet: '#5c2618', sheet2: '#763523', accent: '#ffb63d', road: '#d3b384' },
  snow: { name: 'snow country', sky: '#a9c8df', grass: ['#e8eff1', '#dbe6ea', '#f3f6f5'], earth: ['#6f6a70', '#55525b'], sand: '#c8d2d3', water: '#4688ad', trees: ['#33594f', '#456d5f', '#2a4b47', '#7f9f97'], pine: 1, dens: .7, sheet: '#1c3a57', sheet2: '#2a4f72', accent: '#ffcf6b', road: '#a99b8c' },
  heath: { name: 'purple heath', sky: '#dcb9cf', grass: ['#94648f', '#7f6a5e', '#a5779b'], earth: ['#5c4540', '#473533'], sand: '#cbb59f', water: '#4a6f9c', trees: ['#5c6c46', '#7a8450', '#4b5a42', '#8b4f7d'], pine: .35, dens: .28, sheet: '#472450', sheet2: '#5e3368', accent: '#ffc2a1', road: '#cdb498' },
  gold: { name: 'dry gold hills', sky: '#f5cf95', grass: ['#d6b05f', '#c99f51', '#dfbe74'], earth: ['#b5643a', '#94492d'], sand: '#ecd5a0', water: '#1f98a3', trees: ['#6c8040', '#8a9147', '#566d3a', '#9a9a55'], pine: .55, dens: .25, sheet: '#7a3218', sheet2: '#964325', accent: '#ffdc7c', road: '#ecd3a4' },
  fen: { name: 'misty fen', sky: '#bccda5', grass: ['#6d8450', '#7f8f55', '#5c754a'], earth: ['#4d4434', '#3a3429'], sand: '#a59a6c', water: '#43705f', trees: ['#50663a', '#77803f', '#3f5838', '#94924c'], pine: .1, dens: .55, sheet: '#2f3f22', sheet2: '#40532f', accent: '#f0df6c', road: '#b49d74' }
};
const LANDS = {
  river: 'A river bend', lake: 'A lakeshore', coast: 'A sea coast', hill: 'A lone hill', island: 'An island', vale: 'A ringed valley'
};
const PLANS = { crooked: 'crooked lanes', grid: 'straight streets', star: 'roads like a star', ribbon: 'one long road' };
const WALLS = [['#f0e2c4', '#e5cda0', '#d8b483'], ['#efe6d8', '#cf7650', '#dda56a'], ['#e4e8df', '#86aca6', '#c9d2b0'], ['#f4dcc7', '#dd907c', '#b9655b'], ['#f7f0e1', '#ebc957', '#84a3c2'], ['#ece9e4', '#bdb6ad', '#d8c7b2']];
const ROOFS = [['#b04a30', '#c45f3a', '#963d2c'], ['#41566c', '#587086', '#354759'], ['#64793f', '#7d8d49', '#53682f'], ['#7b4d30', '#97663d', '#643e29'], ['#236f6c', '#358980', '#1c5b5c'], ['#cf8d2b', '#b97722', '#dda244'], ['#7c3553', '#94456a', '#652a45']];
const WOODS = ['#4b3223', '#70492c', '#2d292b', '#803a28', '#35493f'];
const TRADES = ['Woodcutters', 'Farmers', 'Millers', 'Smiths', 'Merchants', 'Masons', 'Scholars'];
const TBUILD = [['Woodcutters\' yard', 5, 4], ['Field', 9, 7], ['Windmill', 4.4, 4.4], ['Smithy', 5, 4], ['Market', 7, 6], ['Masons\' yard', 5.4, 5], ['Chapel', 4.4, 7.4]];
const MARKS = {
  cathedral: ['cathedral', 8, 14], keep: ['keep', 10, 10], oak: ['great oak', 6, 6], stones: ['standing stones', 9, 9], light: ['lighthouse', 5, 5], baths: ['domed baths', 8, 8],
  giant: ['giant\'s head', 7, 7], observatory: ['observatory', 6, 6], garden: ['walled garden', 10, 9], aqueduct: ['old aqueduct', 15, 3.4], clock: ['clock tower', 4, 4], ship: ['stranded ship', 11, 5]
};
const FAM = 'Harrow Tansy Wick Orme Pell Garrick Loam Thessaly Brindle Voss Catchpole Rook Merrin Ashdown Quill Bramley Stokes Fenner Hob Larkin Mudge Sorrel Tarn Udall Yarrow Penhale Coker Drake Ivory Nettle Sallow Wren'.split(' ');
const N1 = 'Ash Wolf Thorn Mill Raven Stone Elder Frost Copper Hare Lantern Salt Otter Bram Kestrel Candle Oxen Moss Bell Crow Honey Iron Dun Winter Barrow Fox Heron Amber'.split(' '), N2 = ['ford', 'wick', 'stead', 'holm', 'ham', 'bury', 'combe', 'mere', 'gate', 'thorpe', 'hollow', 'watch', 'reach', 'cross'];
const S1 = 'Tallow Cooper Goose Widow Pudding Crooked Lantern Fuller Honey Cat Penny Needle Barrel Salt Friar Bakers Rope Copper Shambles Apple Drum Magpie'.split(' '), S2 = ['Lane', 'Row', 'Street', 'Walk', 'Way', 'Steps', 'End', 'Alley'];
const TRAITS = [
  { t: 'Good timber', d: 'Woodcutters ×3', trade: 0, x: 3 }, { t: 'Black soil', d: 'Farmers ×3', trade: 1, x: 3 }, { t: 'Steady wind', d: 'Millers ×3', trade: 2, x: 3 }, { t: 'Ore in the rock', d: 'Smiths ×4', trade: 3, x: 4 }, { t: 'On the trade road', d: 'Merchants ×5', trade: 4, x: 5 }, { t: 'Fine pale stone', d: 'Masons ×6', trade: 5, x: 6 }, { t: 'Old library ruins', d: 'Scholars ×8', trade: 6, x: 8 },
  { t: 'Restless settlers', d: 'Town grows 12% bigger', grow: .12 }, { t: 'Busy crossroads', d: 'Visitors come twice as often', visit: 2 }, { t: 'Haunted ground', d: 'All trades ×0.7, stories +50%', all: .7, story: .5 }, { t: 'Land of ruins', d: 'Landmarks come sooner', marks: .65 }, { t: 'Close families', d: 'People count double', pop: 2 }
];

// ---- ages. Towns started with these rules carry `age`; older towns don't, and everything below leaves them alone.
// Growth letters. Frozen: 0-6 trade building, g s u w moods. Added: A founding, G great work begun, F next stage of it,
// B the age turns, M Y K the big choice, P-V a trade's building goes up a tier.
// Industrial: W the age turns, I J X the big choice, m-q trade building, t v x y z its next tier, \u00d0 onwards a station.
// Renaissance: C the age turns, H L D E the big choice, a-e trade building, h-l its next tier, \u00c0 onwards a discovery comes ashore.
const WORKS = { 1: ['hearth-hall', 'Hearth-hall', 9, 12], 2: ['minster', 'Minster', 10, 16], 3: ['exhibition-hall', 'Exhibition hall', 12, 16], 4: ['power-station', 'Power station', 12, 16] };
const CHOICES = {
  M: { n: 'Market town', d: 'Every trade \u00d73', see: 'Pavilions, a guildhall and a festival green', b: [['fairground', 'Fairground', 9, 7], ['guildhall', 'Guildhall', 6, 8], ['festival-green', 'Festival green', 8, 8]] },
  Y: { n: 'Abbey town', d: 'Stories +50% when you move on', see: 'Cloisters, a scriptorium and healing gardens', b: [['cloister', 'Cloister', 9, 9], ['scriptorium', 'Scriptorium', 5, 6], ['physic-garden', 'Physic garden', 6, 5], ['graveyard', 'Old graveyard', 6, 5]] },
  K: { n: 'Stronghold', d: 'Great works cost 75% less, bold gambles pay double', see: 'An armoury, barracks and tall watchtowers', b: [['armoury', 'Armoury', 5, 5], ['barracks', 'Barracks', 7, 6], ['watchtower', 'Watchtower', 3, 3.2], ['drillyard', 'Training ground', 8, 6], ['banner-post', 'Town banner', 1, 1]] },
  H: { age: 3, n: 'Port', d: 'One more ship, and voyages take a quarter less time', see: 'Warehouses, a customs house and a great crane', b: [['customs-house', 'Customs house', 7, 6], ['harbour-crane', 'Harbour crane', 4, 5.4], ['port-warehouse', 'Warehouses', 6, 7], ['fish-market', 'Fish market', 7, 5], ['sailors-inn', 'Sailors\' inn', 5.6, 5.2], ['quay-stack', 'Quayside clutter', 2.4, 2]] },
  E: { age: 3, n: 'Hill fair', d: 'One more caravan, and voyages take a quarter less time', see: 'A playhouse, a carousel and a balloon', b: [['balloon', 'Balloon field', 6, 6], ['playhouse', 'Playhouse', 8, 8], ['carousel', 'Carousel', 5, 5], ['fair-tents', 'Fair tents', 7, 6], ['puppet-stage', 'Puppet stage', 3, 3]] },
  L: { age: 3, n: 'University', d: 'Research takes half as long', see: 'A college, a domed library and a glasshouse', b: [['library', 'Great library', 7, 8.4], ['botanic-garden', 'Botanic garden', 7, 6.4], ['college', 'College', 10.4, 10.8], ['anatomy-theatre', 'Anatomy theatre', 6, 6.2], ['scholar-statue', 'Scholar\'s statue', 1.4, 1.4]] },
  D: { age: 3, n: 'Banking house', d: 'The more coin you hold, the more you earn', see: 'An exchange, a mint and a bank like a palace', b: [['exchange', 'Exchange', 9.4, 7], ['mint', 'Mint', 5, 6], ['bank-palace', 'Bank palace', 7, 7.2], ['strongroom-tower', 'Strongroom', 4, 4.6], ['coin-fountain', 'Coin fountain', 2.4, 2.4]] },
  I: { age: 4, n: 'Steel town', d: 'Every tenth-hire jump is a third bigger', see: 'Furnaces, a rolling mill and a red sky at night', b: [['blast-furnace', 'Blast furnace', 7, 8], ['steelworks', 'Steelworks', 10, 8], ['rolling-mill', 'Rolling mill', 8, 6], ['ore-gantry', 'Ore gantry', 6, 5], ['steel-gate', 'Works gate', 3, 1.4], ['slag-heap', 'Slag heap', 3, 3]] },
  J: { age: 4, n: 'Mill town', d: 'Trades train each other three times as fast', see: 'A great mill, a cloth market and a wharf', b: [['great-mill', 'Great mill', 10, 8], ['weaving-shed', 'Weaving shed', 9, 8], ['cloth-market', 'Cloth market', 7, 6], ['canal-wharf', 'Canal wharf', 7, 5], ['workers-hall', 'Workers\' hall', 6, 6], ['bale-cart', 'Bale cart', 1.4, 2.4]] },
  X: { age: 4, n: 'Rail hub', d: 'A second train, and links between stations are half as strong again', see: 'A grand station, a roundhouse and a railway hotel', b: [['grand-station', 'Grand station', 11, 12], ['roundhouse', 'Roundhouse', 9, 9], ['railway-hotel', 'Railway hotel', 7, 6], ['goods-shed', 'Goods shed', 8, 6], ['water-tower', 'Water tower', 3, 3], ['signal-box', 'Signal box', 3, 3]] }
};
const DETAILS = [['signpost', 'Signpost', 1.4, 1.4], ['bench', 'Bench', 1.9, 1.2], ['handcart', 'Handcart', 1.3, 2.1], ['haycart', 'Hay cart', 1.7, 2.2], ['trough', 'Horse trough', 2.2, 1.4], ['flowerbed', 'Flowerbed', 1.8, 1.2], ['laundry', 'Washing line', 2.2, 1], ['notice-board', 'Notice board', 1.8, 1], ['goat', 'Somebody\'s goat', 1.5, 1.5], ['geese', 'Angry geese', 1.8, 1.8], ['well', 'Well', 2.2, 2.2], ['wood-extra', 'Timber stack', 3, 3, 0], ['farm-extra', 'Animal pen', 3, 3, 1], ['mill-extra', 'Miller\'s cart', 2, 2, 2], ['smith-extra', 'Spare anvil', 2, 2, 3], ['merchant-extra', 'Market stall', 2.4, 2.4, 4], ['mason-extra', 'Unfinished statue', 2, 2, 5], ['scholar-extra', 'Wayside shrine', 1.6, 1.6, 6]];
const TIER0 = [1, 1, 1, 3, 1, 2, 3]; // how a trade building from before tiers is drawn
const TNAMES = [['Woodcutters\' store', 'Charcoal burners', 'Sawmill'], ['Field', 'Granary farm', 'Farmstead'], ['Windmill', 'Bakehouse', 'Storehouse'], ['Bog iron diggings', 'Bloomery', 'Smithy'], ['Market', 'Tavern', 'Cloth hall'], ['Quarry', 'Masons\' yard', 'Masons\' hall'], ['Shrine', 'Healer\'s house', 'Chapel']];
const TUP = 'PQRSTUVhijkltvxyz', TNEW = '0123456abcdemnopq';
// the Renaissance's trades carry on the numbering, 7 to 11
const TRADES3 = ['Weavers', 'Shipwrights', 'Printers', 'Bankers', 'Architects'];
TBUILD.push(['Dye yard', 6, 5], ['Boat shed', 9, 7], ['Press shop', 5, 5], ['Money changer', 6, 6], ['Drawing office', 6, 6]);
TNAMES.push(['Dye yard', 'Loom house', 'Silk hall'], ['Boat shed', 'Shipyard', 'Great slipway'], ['Press shop', 'Printing house', 'Publisher'], ['Money changer', 'Counting house', 'Domed bank'], ['Drawing office', 'Builders\' yard', 'Academy']);
const DETAILS3 = [['lamp-3', 'Street lamp', 1, 1], ['statue', 'Somebody on a horse', 1.4, 1.4], ['topiary', 'Clipped trees', 2, 1.4], ['sundial', 'Sundial', 1.4, 1.4], ['book-stall', 'Book stall', 2.2, 1.6], ['market-cross', 'Market cross', 2.2, 2.2], ['sedan-chair', 'Sedan chair', 1.2, 2.2], ['orange-trees', 'Orange trees', 2.2, 1.4], ['weaver-extra', 'Drying silk', 2.2, 2, 7], ['shipwright-extra', 'Rowing boat', 2.4, 2.2, 8], ['printer-extra', 'Hand press', 2, 1.8, 9], ['banker-extra', 'Weighing scales', 1.8, 1.8, 10], ['architect-extra', 'Model dome', 2, 2, 11]];
// the Industrial age's trades, 12 to 16
const TRADES4 = ['Miners', 'Mill hands', 'Railwaymen', 'Engineers', 'Industrialists'];
TBUILD.push(['Pit head', 7, 6], ['Water mill', 7, 6], ['Halt', 9, 6], ['Tinkers\' shed', 6, 6], ['Counting office', 6, 6]);
TNAMES.push(['Pit head', 'Coal mine', 'Deep mine'], ['Water mill', 'Cotton mill', 'Steam mill'], ['Engine halt', 'Engine shed', 'Railway works'], ['Tinkers\' shed', 'Machine shop', 'Engine works'], ['Counting office', 'Company house', 'Magnate\'s tower']);
const DETAILS4 = [['lamp-4', 'Gas lamp', 1, 1], ['post-box', 'Post box', 1, 1], ['bandstand', 'Bandstand', 3.4, 3.4], ['street-clock', 'Street clock', 1, 1], ['poster-column', 'Poster column', 1.2, 1.2], ['coal-cart', 'Coal cart', 1.4, 2.4], ['penny-farthing', 'Penny-farthing', 1.6, .9], ['drinking-fountain', 'Drinking fountain', 1.4, 1.4], ['pretzel-cart', 'Pretzel cart', 1.4, 1.8], ['iron-bench', 'Iron bench', 1.9, 1], ['steam-lorry', 'Steam lorry', 1.5, 3.2], ['miner-extra', 'Coal tubs', 2, 2, 12], ['millhand-extra', 'Cotton bales', 2.2, 2, 13], ['railway-extra', 'Porter\'s barrow', 2.2, 2, 14], ['engineer-extra', 'Spare engine', 2, 2, 15], ['industrialist-extra', 'Statue of the owner', 2, 2, 16]];
const HALT0 = 0xD0, HALTS = [...TRADES4, 'Old Town'];
// What ships bring home: [id, name, w, d, collection, how rare 1 to 3, what it does here, the line when it's unloaded]. The order is frozen.
const FINDS = [
  ['tortoise', 'Giant tortoise', 3, 3, 0, 1, { t: 0, x: 3 }, 'It has not moved since it got here. Everyone adores it.'],
  ['parrots', 'Parrots', 2.4, 2.4, 0, 1, { t: 2, x: 3 }, 'They already know every swear word on the ship.'],
  ['giraffe', 'Giraffe', 3.4, 3.4, 0, 2, { t: 1, x: 6 }, 'The builders asked if it could hold a ladder.'],
  ['elephant', 'Elephant', 4, 4, 0, 3, { x: 4 }, 'It lifted the harbour gate off, very politely.'],
  ['tulips', 'Striped tulips', 3, 2.4, 1, 1, { t: 3, x: 3 }, 'One bulb was swapped for a house. The house was not a bad one.'],
  ['pineapple', 'Pineapple', 2.4, 2.4, 1, 1, { t: 0, x: 4 }, 'Nobody dares eat it. It has been given its own pavilion.'],
  ['coffee', 'Coffee trees', 3, 2.6, 1, 2, { t: 2, x: 6 }, 'The printers have not slept for three days.'],
  ['lily', 'Giant lilies', 4, 4, 1, 3, { x: 4 }, 'A child sat on one for a portrait. It held.'],
  ['obelisk', 'Obelisk', 2.4, 2.4, 2, 1, { t: 4, x: 3 }, 'The writing on it turns out to be a shopping list.'],
  ['mask', 'Golden mask', 2.4, 2.4, 2, 1, { t: 3, x: 4 }, 'It smiles a little more at night.'],
  ['jade-lion', 'Jade lions', 3.4, 2.4, 2, 2, { t: 4, x: 6 }, 'There are two, and they do not get on.'],
  ['moon-stone', 'Moon stone', 3.4, 3.4, 2, 3, { x: 4 }, 'It fell from the sky. The crew insist they saw where from.'],
  ['star-globe', 'Star globe', 2.6, 2.6, 3, 1, { t: 1, x: 3 }, 'It turns by itself, always to the same star.'],
  ['duck', 'Clockwork duck', 2.4, 2.4, 3, 1, { t: 0, x: 3 }, 'It eats, it quacks, and nobody will say what else.'],
  ['whale', 'Whale bones', 5, 3.4, 3, 2, { t: 1, x: 6 }, 'Lovers meet under the ribs already.'],
  ['submarine', 'Wooden submarine', 4, 3, 3, 3, { x: 4 }, 'It came up beside the ship and asked for directions.']
];
const FIND0 = 0xC0;

function makeSite(seed, land, clime, v) {
  const r = RNG(mix(seed, 11)), P = a => pick(r, a);
  const l = P(Object.keys(LANDS)), c = P(Object.keys(CLIMES));
  const tr = shuffle(r, TRAITS).slice(0, 2);
  return {
    v2: v > 1, v3: v > 2, v4: v > 3, rad: v > 1 ? WIDE : RAD, seed, land: land || l, clime: clime || c, plan: P(Object.keys(PLANS)), name: P(N1) + P(N2), traits: tr, ang: r() * 6.283, p1: r() * 6.283, p2: r() * 6.283,
    walls: P(WALLS), roofs: P(ROOFS), roofs2: P(ROOFS), wood: P(WOODS), pitch: .75 + r() * .6, storey: 1.45 + r() * .4, front: r() < .5, round: r() < .45, stepped: r() < .4, turrets: r() < .45, beams: r() < .7,
    ring: r() < .6, ringAt: 95 + Math.floor(r() * 50), hilly: .5 + r(), marks: shuffle(r, Object.keys(MARKS)), stone: P(['#b9b1a4', '#a9a49f', '#c9b593', '#9b9aa3', '#cda98a'])
  };
}
function mkNoise(seed) {
  const T = new Float32Array(65536).fill(-1), g = (x, y) => { const i = (x & 255) << 8 | y & 255; return T[i] >= 0 ? T[i] : T[i] = (mix(mix(seed, x & 255), y & 255) & 65535) / 65535 };
  const n = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = smooth(0, 1, x - i), b = smooth(0, 1, y - j); return lerp(lerp(g(i, j), g(i + 1, j), a), lerp(g(i, j + 1), g(i + 1, j + 1), a), b) };
  return (x, y) => n(x, y) * .6 + n(x * 2.1 + 9, y * 2.1) * .28 + n(x * 4.3, y * 4.3 + 5) * .12;
}
function mkHeight(s) {
  const n = mkNoise(s.seed), ca = Math.cos(s.ang), sa = Math.sin(s.ang), sc = RAD / s.rad;
  return (x, z) => {
    x *= sc; z *= sc;
    const u = x * ca + z * sa, v = -x * sa + z * ca, R = Math.hypot(x, z);
    let h = 1.5 + (n(x * .035 + 50, z * .035 + 50) - .42) * 9 * s.hilly * smooth(6, 42, R), t = 1;
    if (s.land === 'river') { const c = 13 + Math.sin(u * .05 + s.p1) * 9 + Math.sin(u * .11 + s.p2) * 2.5 - Math.sin(s.p1) * 9; t = smooth(4.6, 13, Math.abs(v - c)) }
    if (s.land === 'lake') t = smooth(16, 26, Math.hypot(u - 31, v * .8) + (n(x * .08, z * .08) - .5) * 12);
    if (s.land === 'coast') t = 1 - smooth(14, 25, v + (n(u * .06 + 7, 3) - .5) * 24);
    if (s.land === 'island') t = 1 - smooth(42, 53, R + (n(x * .06, z * .06) - .5) * 26);
    if (s.land === 'hill') h += 10 * Math.exp(-R * R / 620);
    if (s.land === 'vale') h += (clamp((R - 30) / 30, 0, 1) ** 1.7) * (1 - smooth(48, 61, R) * .75) * 17 * (.6 + n(x * .05, z * .05));
    if (s.clime === 'fen') h = lerp(h, 1, .55);
    return lerp(-2, Math.max(h, .75), t);
  };
}
// rectangles: {x,z,a,w,d}; a turns local +z toward the road
function corners(o, m = 0) { const c = Math.cos(o.a), s = Math.sin(o.a), w = o.w / 2 + m, d = o.d / 2 + m; return [[-w, -d], [w, -d], [w, d], [-w, d]].map(([x, z]) => [o.x + x * c + z * s, o.z - x * s + z * c]) }
function hit(a, b, m = 0) {
  const R = (Math.hypot(a.w, a.d) + Math.hypot(b.w, b.d)) / 2 + m; if ((a.x - b.x) ** 2 + (a.z - b.z) ** 2 > R * R) return false;
  // the four corners of each, then a gap along any side. Written out flat because this runs millions of times
  const c = Math.cos(a.a), s = Math.sin(a.a), w = a.w / 2 + m, d = a.d / 2 + m, e = Math.cos(b.a), f = Math.sin(b.a), v = b.w / 2, u = b.d / 2;
  const x0 = a.x + -w * c + -d * s, z0 = a.z - -w * s + -d * c, x1 = a.x + w * c + -d * s, z1 = a.z - w * s + -d * c, x2 = a.x + w * c + d * s, z2 = a.z - w * s + d * c, x3 = a.x + -w * c + d * s, z3 = a.z - -w * s + d * c;
  const X0 = b.x + -v * e + -u * f, Z0 = b.z - -v * f + -u * e, X1 = b.x + v * e + -u * f, Z1 = b.z - v * f + -u * e, X2 = b.x + v * e + u * f, Z2 = b.z - v * f + u * e, X3 = b.x + -v * e + u * f, Z3 = b.z - -v * f + u * e;
  for (let q = 0; q < 4; q++) {
    const ax = q === 0 ? c : q === 1 ? s : q === 2 ? e : f, az = q === 0 ? -s : q === 1 ? c : q === 2 ? -f : e;
    const p0 = x0 * ax + z0 * az, p1 = x1 * ax + z1 * az, p2 = x2 * ax + z2 * az, p3 = x3 * ax + z3 * az, q0 = X0 * ax + Z0 * az, q1 = X1 * ax + Z1 * az, q2 = X2 * ax + Z2 * az, q3 = X3 * ax + Z3 * az;
    const a0 = Math.min(p0, p1, p2, p3), a1 = Math.max(p0, p1, p2, p3), b0 = Math.min(q0, q1, q2, q3), b1 = Math.max(q0, q1, q2, q3);
    if (a1 < b0 || b1 < a0) return false;
  }
  return true;
}
const segRect = (p, q, w) => ({ x: (p.x + q.x) / 2, z: (p.z + q.z) / 2, a: Math.atan2(q.x - p.x, q.z - p.z), w, d: Math.hypot(q.x - p.x, q.z - p.z) });

class Town {
  constructor(site) {
    this.site = site; this.rad = site.rad; this.h = mkHeight(site); this.log = ''; this.gb = {}; this.gs = {}; this.nodes = []; this.segs = []; this.tips = []; this.b = []; this.ring = null; this.marks = []; this.bridges = 0; this.moods = 0;
    this.nextMark = 14; this.year = 612 + site.seed % 90; this.size = 10; this.tc = [0, 0, 0, 0, 0, 0, 0]; this.changes = []; this.news = [];
    const r = RNG(mix(site.seed, 77)); this.nodes.push({ x: 0, z: 0, k: 0 });
    const a0 = r() * 6.28, n = site.plan === 'star' ? 5 : site.plan === 'grid' ? 4 : site.plan === 'ribbon' ? 2 : 3;
    this.a0 = a0; for (let i = 0; i < n; i++) this.tips.push({ n: 0, a: a0 + i * 6.283 / n + (site.plan === 'crooked' ? (r() - .5) * .7 : 0), main: 1 });
    for (let i = 0; i < 10; i++) this.road(r);
    this.changes = []; this.news = [];
  }
  place(ch) { this.apply(ch); const c = this.changes, n = this.news; this.changes = []; this.news = []; return { changes: c, news: n } }
  street(r) { return pick(r, S1) + ' ' + pick(r, S2) }
  // a town boxed in by water and its own houses: try every corner for the street that gets furthest out.
  // If there is none, one or two homes make way for it
  escape(r) {
    if (!(this.site.v3 || this.age >= 3) || this.segs.length > Math.min(100, this.log.length * .3)) return;
    const H = this.h; let best = null, bk = -1e9; const off = r() * .4;
    this.nodes.forEach((p, n) => { if (p.k > 3 || !this.segs.some(s => s.p === n || s.q === n)) return; const d0 = Math.hypot(p.x, p.z); for (let i = 0; i < 16; i++) { const a = off + i * .3927; for (const L of [6, 9, 12]) { const x = p.x + Math.sin(a) * L, z = p.z + Math.cos(a) * L, d = Math.hypot(x, z), k = Math.min(d - d0, 6) - L * .3 - d * .08; if (k <= bk || d > this.rad - 8 || H(x, z) < .75 || H(p.x + Math.sin(a) * L / 2, p.z + Math.cos(a) * L / 2) < .6 || Math.abs(H(x, z) - H(p.x, p.z)) / L > .5) continue; const q = { x, z, k: 0 }, R = segRect(p, q, 1.7); let gone = []; if (!this.clearSeg(R, n)) { if (this.hearth && hit(R, this.hearth, .3)) continue; const F = new Set; let bad = 0; this.cells(R, c => { for (const b of this.gb[c] || []) if (hit(R, b, .3)) { if (b.kind !== 'h' && b.kind !== 'd' || b.old) return bad = 1; F.add(b) } return F.size > 2 }); if (bad || F.size > 2 || !F.size || k - F.size * 5 <= bk || (this.plots || []).some(p => p && hit(R, p, .3)) || this.ring && this.ring.some(g => hit(R, g, .3)) || this.segs.some(s => s.p !== n && s.q !== n && hit(R, s.rect, 1.7))) continue; gone = [...F] } bk = k - gone.length * 5; best = { n, q, R, a, gone } } } });
    if (!best) return; const { n, q, R, a, gone } = best; for (const b of gone) this.raze(b); this.nodes.push(q); const to = this.nodes.length - 1, seg = { p: n, q: to, w: 1.7, bridge: false, rect: R, name: this.street(r) }; this.segs.push(seg); this.file(this.gs, R, seg); this.nodes[n].k++; q.k++; this.tips.push({ n: to, a }); this.size = Math.max(this.size, Math.hypot(q.x, q.z)); this.changes.push({ k: 'road', seg }); if (this.site.v2) this.join(to); return seg;
  }
  fan(n, a) { return this.segs.some(s => { if (s.p !== n && s.q !== n) return false; const p = this.nodes[n], q = this.nodes[s.p === n ? s.q : s.p]; return Math.cos(Math.atan2(q.x - p.x, q.z - p.z) - a) > (s.bridge ? .6 : .9) }) }
  clearSeg(R, from) {
    if (this.hitsB(R, .3)) return false;
    for (const s of this.segs) if (s.p !== from && s.q !== from && hit(R, s.rect, 1.7)) return false;
    return true;
  }
  road(r, wander) {
    const S = this.site, H = this.h, lim = S.v2 ? 19 + 2.9 * Math.sqrt(this.b.length) : 1e9; if (S.v2 && this.segs.length > 9 && r() < .62) { const s = this.side(r); if (s) return s }
    for (let tr = 0; tr < 70; tr++) {
      let tip, branch = false; const wantB = S.plan === 'ribbon' ? .22 : S.plan === 'star' ? .35 : .45;
      if (this.tips.length && r() > wantB) { tip = this.tips[Math.floor(r() * this.tips.length)] }
      else {
        const i = Math.floor(r() * this.nodes.length), nd = this.nodes[i], sg = this.segs.find(s => s.p === i || s.q === i); if (nd.k > 3 || !sg || sg.bridge) continue;
        let base = sg.rect.a + (r() < .5 ? 1 : -1) * Math.PI / 2; if (S.plan === 'crooked') base += (r() - .5) * .8; tip = { n: i, a: base }; branch = true;
      }
      const p = this.nodes[tip.n]; let a = tip.a;
      if (S.plan === 'grid') a = this.a0 + Math.round((a - this.a0) / (Math.PI / 2)) * Math.PI / 2 + (r() - .5) * .05; else a += (r() - .5) * (S.plan === 'crooked' ? .75 : .32);
      const L = 5 + r() * 2.6; let x = p.x + Math.sin(a) * L, z = p.z + Math.cos(a) * L, bridge = false;
      const drop = () => { if (!branch && r() < .3) this.tips.splice(this.tips.indexOf(tip), 1) };
      if (Math.hypot(x, z) > this.rad - 6) { drop(); continue } if (tr < 45 && Math.hypot(x, z) > lim) continue;
      if (H(x, z) < .6) {
        if (this.bridges > 4 || r() < .4) { continue }
        let k = L; while (k < 27 && (H(p.x + Math.sin(a) * k, p.z + Math.cos(a) * k) < .75)) k += 1.5; k += 1.5; x = p.x + Math.sin(a) * k; z = p.z + Math.cos(a) * k;
        if (k > 27 || Math.hypot(x, z) > this.rad - 6 || H(x, z) < .7) { drop(); continue } bridge = true;
      } else if (Math.abs(H(x, z) - H(p.x, p.z)) / L > .5) { drop(); continue }
      // two bridges never leave the same corner side by side
      if (S.v4 && bridge && this.fan(tip.n, Math.atan2(x - p.x, z - p.z))) { drop(); continue }
      // join a nearby crossroads instead of stopping short of it
      let to = -1; for (let i = 0; i < this.nodes.length; i++) { const q = this.nodes[i]; if (i !== tip.n && q.k < 4 && Math.hypot(q.x - x, q.z - z) < 3.6 && Math.hypot(q.x - p.x, q.z - p.z) > 3.5 && !this.segs.some(s => (s.p === i && s.q === tip.n) || (s.q === i && s.p === tip.n))) { to = i; break } }
      const q = to >= 0 ? this.nodes[to] : { x, z, k: 0 }, w = bridge ? 2.2 : tip.main ? 2.3 : 1.7, R = segRect(p, q, w);
      if (S.v4 && bridge && to >= 0 && (this.fan(tip.n, Math.atan2(q.x - p.x, q.z - p.z)) || this.fan(to, Math.atan2(p.x - q.x, p.z - q.z)))) continue;
      if (to >= 0) { let ok = true; for (const b of this.b) if (hit(R, b, .3)) { ok = false; break } if (ok) for (const s of this.segs) if (s.p !== tip.n && s.q !== tip.n && s.p !== to && s.q !== to && hit(R, s.rect, 1.5)) { ok = false; break } if (!ok) continue }
      else if (!this.clearSeg(R, tip.n)) { drop(); continue }
      if (to < 0) { this.nodes.push(q); to = this.nodes.length - 1 }
      const from = tip.n, prev = this.segs.find(s => s.q === from || s.p === from);
      const seg = { p: from, q: to, w, bridge, rect: R, name: branch || !prev ? this.street(r) : prev.name }; this.segs.push(seg); this.file(this.gs, R, seg); p.k++; q.k++;
      if (branch) this.tips.push({ n: to, a }); else { tip.n = to; tip.a = a }
      if (this.tips.length > 14) this.tips.shift();
      this.size = Math.max(this.size, Math.hypot(q.x, q.z)); this.changes.push({ k: 'road', seg });
      if (bridge) { this.bridges++; this.news.push(`A bridge now carries ${seg.name} over the water.`) }
      if (S.v2) this.join(to);
      return seg;
    }
  }
  // ---- joined-up streets (v2 towns)
  // the nearest point on a street: [distance along it 0 to 1, x, z, distance]
  near(s, x, z) { const p = this.nodes[s.p], q = this.nodes[s.q], dx = q.x - p.x, dz = q.z - p.z, f = clamp(((x - p.x) * dx + (z - p.z) * dz) / (dx * dx + dz * dz), 0, 1), X = p.x + dx * f, Z = p.z + dz * f; return [f, X, Z, Math.hypot(x - X, z - Z)] }
  dry(p, q, steep = .5) { const L = Math.hypot(q.x - p.x, q.z - p.z), n = Math.ceil(L / 1.2); let a = this.h(p.x, p.z); for (let i = 1; i <= n; i++) { const b = this.h(lerp(p.x, q.x, i / n), lerp(p.z, q.z, i / n)); if (b < .6 || Math.abs(b - a) > steep * L / n + .12) return false; a = b } return true }
  // a crossroads at that point of a street, splitting it in two if need be
  cross(s, f, x, z) {
    const L = s.rect.d; if (f * L < 1.9) return s.p; if ((1 - f) * L < 1.9) return s.q; const nd = { x, z, k: 2 }, i = this.nodes.push(nd) - 1, two = { ...s, p: i }; s.q = i;
    for (const t of [s, two]) t.rect = segRect(this.nodes[t.p], this.nodes[t.q], t.w); this.segs.push(two); this.file(this.gs, two.rect, two); return i;
  }
  lay(i, j, w, name) { const p = this.nodes[i], q = this.nodes[j], R = segRect(p, q, w), seg = { p: i, q: j, w, bridge: false, rect: R, name, link: 1 }; this.segs.push(seg); this.file(this.gs, R, seg); p.k++; q.k++; this.changes.push({ k: 'road', seg }); return seg }
  // walking distance between two crossroads, giving up past `max`
  walk(i, j, max) { const D = new Map([[i, 0]]), Q = [i]; while (Q.length) { let b = 0; for (let k = 1; k < Q.length; k++) if (D.get(Q[k]) < D.get(Q[b])) b = k; const n = Q.splice(b, 1)[0], d = D.get(n); if (n === j) return d; if (d > max) return max; for (const s of this.links(n)) { const m = s.p === n ? s.q : s.p, e = d + s.rect.d; if (e < (D.get(m) ?? 1e9)) { if (!D.has(m) || !Q.includes(m)) Q.push(m); D.set(m, e) } } } return max }
  links(n) { return this.segs.filter(s => s.p === n || s.q === n) }
  // run a street from crossroads i to another nearby street, when walking there is a long way round
  join(i) {
    const nd = this.nodes[i], mine = this.links(i), reach = nd.k < 2 ? 17 : 12; if (nd.k > 3) return; const c = [];
    for (const s of this.segs) { if (s.bridge || mine.includes(s)) continue; let [f, x, z, D] = this.near(s, nd.x, nd.z); if (D > reach || D < 2) continue; for (const [e, q] of [[0, this.nodes[s.p]], [1, this.nodes[s.q]]]) if (Math.hypot(q.x - x, q.z - z) < 3.4 && q.k < 4) { f = e; x = q.x; z = q.z; D = Math.hypot(x - nd.x, z - nd.z) } if ((f === 0 ? this.nodes[s.p].k : f === 1 ? this.nodes[s.q].k : 0) > 3) continue; c.push([D, s, f, x, z]) }
    c.sort((a, b) => a[0] - b[0]);
    for (const [D, s, f, x, z] of c.slice(0, 6)) {
      const a = Math.atan2(x - nd.x, z - nd.z), turn = (n, b) => this.links(n).some(t => { const o = this.nodes[t.p === n ? t.q : t.p], q = this.nodes[n]; return Math.cos(Math.atan2(o.x - q.x, o.z - q.z) - b) > .8 }); if (turn(i, a)) continue;
      const end = f === 0 ? s.p : f === 1 ? s.q : -1; if (end >= 0 ? turn(end, a + Math.PI) : Math.abs(Math.cos(s.rect.a - a)) > .8) continue; const R = segRect(nd, { x, z }, 1.7);
      if (this.hitsB(R, .12) || this.hearth && i && end && hit(R, this.hearth, .2) || !this.dry(nd, { x, z })) continue;
      if (this.segs.some(t => t !== s && !mine.includes(t) && !(end >= 0 && (t.p === end || t.q === end)) && hit(R, t.rect, t.p === s.p || t.q === s.q || t.p === s.q || t.q === s.p ? 0 : 1.2))) continue;
      const w = Math.min(this.walk(i, s.p, 70) + f * s.rect.d, this.walk(i, s.q, 70) + (1 - f) * s.rect.d); if (w < D * 2.1 + 5) continue;
      return this.lay(i, end >= 0 ? end : this.cross(s, f, x, z), 1.7, mine[0] ? mine[0].name : s.name);
    }
  }
  // a side street off the middle of a street, close to the centre first. It runs through to the next street if there is one
  side(r) {
    const L = this.segs.filter(s => !s.bridge && s.w > 1.5).map(s => ({ s, k: Math.hypot(s.rect.x, s.rect.z) + r() * 14 })).sort((a, b) => a.k - b.k).slice(0, 34);
    for (const { s } of L) for (let t = 0; t < 4; t++) {
      const f = t < 2 ? t : .25 + r() * .5, p = this.nodes[s.p], q = this.nodes[s.q], x = lerp(p.x, q.x, f), z = lerp(p.z, q.z, f), at = t < 2 ? (t ? s.q : s.p) : -1; if (at === 0 || at > 0 && this.nodes[at].k > 3) continue;
      const a = s.rect.a + (r() < .5 ? 1 : -1) * Math.PI / 2 + (this.site.plan === 'grid' ? 0 : (r() - .5) * .3), sn = Math.sin(a), cs = Math.cos(a); if (at > 0 && this.links(at).some(o => { const n = this.nodes[o.p === at ? o.q : o.p]; return Math.cos(Math.atan2(n.x - x, n.z - z) - a) > .6 })) continue;
      const D = 7.5 + r() * 3, e = { x: x + sn * D, z: z + cs * D, k: 0 }, R = segRect({ x, z }, e, 1.7); if (Math.hypot(e.x, e.z) > this.rad - 7 || this.hitsB(R, .2) || this.hearth && hit(R, this.hearth, .3) || !this.dry({ x, z }, e)) continue;
      const own = o => o === s || o.p === s.p || o.q === s.q || o.p === s.q || o.q === s.p; if (this.segs.some(o => !own(o) && hit(R, o.rect, 3)) || this.segs.some(o => o !== s && own(o) && this.near(o, e.x, e.z)[3] < 5.5)) continue;
      const i = at >= 0 ? at : this.cross(s, f, x, z), j = this.nodes.push(e) - 1, g = this.lay(i, j, 1.7, this.street(r)); g.link = 0; this.size = Math.max(this.size, Math.hypot(e.x, e.z)); this.tips.push({ n: j, a }); if (this.tips.length > 14) this.tips.shift(); this.join(j); return g;
    }
  }
  // a path from the front door of something built off the street. Returns false when there's no way through
  path(o, max) {
    const sn = Math.sin(o.a), cs = Math.cos(o.a), c = []; for (const u of [0, -o.w / 4, o.w / 4]) { const D = { x: o.x + sn * (o.d / 2 + .75) + cs * u, z: o.z + cs * (o.d / 2 + .75) - sn * u, k: 0 }; for (const s of this.segs) { if (s.bridge) continue; const [f, x, z, L] = this.near(s, D.x, D.z); if (L < max) c.push([L, D, s, f, x, z]) } } c.sort((a, b) => a[0] - b[0]);
    for (const [L, D, s, f, x, z] of c.slice(0, 5)) { if (L < s.w / 2 + .8) return true; if ((x - D.x) * sn + (z - D.z) * cs < L * .25) continue; const R = segRect(D, { x, z }, 1.2); if (this.hitsB(R, .08) || !this.dry(D, { x, z }, .7) || this.segs.some(t => t !== s && t.p !== s.p && t.q !== s.q && t.p !== s.q && t.q !== s.p && hit(R, t.rect, .3))) continue; const j = this.cross(s, f, x, z), i = this.nodes.push(D) - 1; this.lay(i, j, 1.2, s.name); return true }
    return false;
  }
  // open ground close to a street, facing it, with a path to it
  off(r, w, d, reach) {
    for (let t = 0; t < 140; t++) {
      const n = pick(r, this.nodes), g = r() * 6.283, k = 3 + r() * reach, x = n.x + Math.sin(g) * k, z = n.z + Math.cos(g) * k; if (Math.hypot(x, z) > this.rad - 3 - Math.max(w, d) / 2) continue; let b = [0, 0, 0, 1e9], bs; for (const s of this.segs) { if (s.bridge) continue; const q = this.near(s, x, z); if (q[3] < b[3]) { b = q; bs = s } } if (!bs || b[3] < d / 2) continue;
      const o = { x, z, a: Math.atan2(b[1] - x, b[2] - z), w, d }; if (this.hearth && hit(o, this.hearth, .3) || this.hitsB(o, .15) || this.hitsS(o, .15) || this.ring && this.ring.some(g => hit(o, g, .3))) continue; let lo = 1e9, hi = -1e9; for (const c of corners(o)) { const h = this.h(c[0], c[1]); lo = Math.min(lo, h); hi = Math.max(hi, h) } if (lo < .55 || hi - lo > (w > 6 ? 4 : 2)) continue;
      if (!this.path(o, d / 2 + reach)) continue; o.y = this.h(x, z); o.lo = lo; o.street = bs.name; return o;
    }
  }
  lot(r, w, d, spread, test) {
    const H = this.h, F = this.hearth, order = this.segs.filter(s => !s.bridge).map(s => ({ s, k: Math.hypot(s.rect.x, s.rect.z) * (spread < 0 ? -1 : 1) + r() * (spread < 0 ? 26 : spread) })).sort((a, b) => a.k - b.k);
    for (const { s } of order) for (let t = 0; t < (this.age >= 3 ? 4 : 12); t++) {
      const side = r() < .5 ? 1 : -1, f = r(), p = this.nodes[s.p], q = this.nodes[s.q], a = s.rect.a + side * Math.PI / 2, off = s.w / 2 + d / 2 + .35;
      const x = lerp(p.x, q.x, f) - Math.sin(a) * off, z = lerp(p.z, q.z, f) - Math.cos(a) * off, o = { x, z, a, w, d };
      if (Math.hypot(x, z) > this.rad - 3 - Math.max(w, d) / 2) continue;
      if (F && hit(o, F, .3)) continue;
      if (this.hitsB(o, .12) || this.hitsS(o, .15, s)) continue;
      let lo = 1e9, hi = -1e9; for (const c of corners(o)) { const h = H(c[0], c[1]); lo = Math.min(lo, h); hi = Math.max(hi, h) } if (lo < .55 || hi - lo > (w > 6 ? 3 : 2)) continue;
      if (test && !test(x, z)) continue;
      if (this.ring && this.ring.some(g => hit(o, g, .3))) continue;
      o.y = H(x, z); o.lo = lo; o.street = s.name; return o;
    }
  }
  open(r, w, d, reach) { // no room on a street: build on open ground nearby
    if (this.site.v2) return this.off(r, w, d, reach); const H = this.h; for (let t = 0; t < 160; t++) {
      const n = pick(r, this.nodes), g = r() * 6.283, k = 3 + r() * reach, x = n.x + Math.sin(g) * k, z = n.z + Math.cos(g) * k, o = { x, z, a: Math.atan2(n.x - x, n.z - z), w, d };
      if (Math.hypot(x, z) > this.rad - 3 - Math.max(w, d) / 2 || this.hearth && hit(o, this.hearth, .3) || this.hitsB(o, .15) || this.hitsS(o, .15)) continue; let lo = 1e9, hi = -1e9; for (const c of corners(o)) { const h = H(c[0], c[1]); lo = Math.min(lo, h); hi = Math.max(hi, h) } if (lo < .55 || hi - lo > (w > 6 ? 4 : 2)) continue;
      if (this.ring && this.ring.some(g => hit(o, g, .3))) continue;
      const sg = this.segs.find(s => this.nodes[s.p] === n || this.nodes[s.q] === n); o.y = H(x, z); o.lo = lo; o.street = sg ? sg.name : 'the green'; return o;
    }
  }
  add(o, props) { Object.assign(o, props); this.b.push(o); this.file(this.gb, o, o); this.size = Math.max(this.size, Math.hypot(o.x, o.z) + o.w / 2); this.changes.push({ k: 'add', b: o }); return o }
  seek(r, w, d, spread, test, n = 6) { let o; for (let i = 0; i < n && !(o = this.lot(r, w, d, spread, test)); i++) this.road(r); return o }
  apply(ch) {
    const i = this.log.length, r = RNG(mix(this.site.seed, 1000 + i)); this.log += ch; const S = this.site, H = this.h; if (i % 3 === 0) this.year++;
    if ('AGFBMYKPQRSTUV'.includes(ch)) return this.turnOf(ch, r, i); if ('CHLDEabcdehijklWIJXmnopqtvxyz'.includes(ch) || ch.charCodeAt(0) >= FIND0) return this.age3(ch, r, i);
    if (ch >= '0' && ch <= '6') {
      const t = +ch, T = TBUILD[t], o = this.seek(r, T[1], T[2], t === 1 || t === 0 ? -1 : 14, null, 4) || this.open(r, T[1], T[2], 14); this.tc[t]++;
      if (o) { this.add(o, { kind: 't' + t, name: T[0], fam: pick(r, FAM), year: this.year, v: r() }); if (this.age) { o.tier = t === 2 ? (this.tc[2] - 1) % 3 + 1 : this.age === 1 ? 1 : 2; o.name = TNAMES[t][o.tier - 1] } this.news.push([`The ${o.fam}s clear ground for a yard on ${o.street}.`, `A new field is ploughed off ${o.street}.`, `Sails turn above ${o.street} for the first time.`, `${o.fam}'s forge is lit on ${o.street}.`, `Stalls go up on ${o.street}. The noise is terrible.`, `Masons take over a corner of ${o.street}.`, `A bell rings from the new chapel on ${o.street}.`][t]) }
      return;
    }
    const roadP = ch === 'w' ? .55 : ch === 's' ? .45 : .32; if (r() < roadP) this.road(r) || this.escape(r);
    if (S.v2) { let n = 0; const N = this.nodes.length; for (let k = 0; k < Math.min(N, 24) && n < 1; k++) if (this.join((i * 24 + k) % N)) n++ }
    if (this.age && r() < .34) this.detail(r);
    if (this.choice && --this.nextX < 0) { const X = CHOICES[this.choice].b[this.xs]; this.nextX = 16; if (X) { this.xs++; if (this.big(r, X, 'x', 20)) return } }
    if (this.age === 2 && S.ring && this.ringKind === 1 && i > this.turn + 55) { this.ring = null; return this.wall(r) }
    this.moods += ch === 'w' ? 1.6 : 1;
    if (S.ring && !this.ring && i >= S.ringAt && !(this.age > 3)) return this.wall(r);
    if (this.moods >= this.nextMark && this.marks.length < 12 && this.age !== 1) {
      const quick = S.traits.some(t => t.marks) ? .65 : 1, id = S.marks[this.marks.length], M = MARKS[id];
      const wet = id === 'light' || id === 'ship' ? (x, z) => { for (let a = 0; a < 6.2; a += .8) if (H(x + Math.sin(a) * 9, z + Math.cos(a) * 9) < 0) return true } : null;
      const o = (wet && this.seek(r, M[1], M[2], 30, wet, 2)) || this.seek(r, M[1], M[2], id === 'cathedral' || id === 'clock' ? 8 : 30, null, 6) || this.open(r, M[1], M[2], 22);
      this.nextMark = this.moods + (17 + r() * 10) * quick; this.marks.push(id);
      if (o) { this.add(o, { kind: 'm', id, name: 'The ' + M[0], year: this.year, v: r() }); }
      this.changes.push({ k: 'mark', id }); this.news.push(`The town has a ${M[0]}. ${o ? 'You can see it from ' + o.street + '.' : 'It stands out past the fields.'}`); return;
    }
    const cap = this.age >= 3 ? this.age + 2 : this.age === 1 ? 0 : this.age ? Math.min(4, 2 + Math.floor((i - this.turn) / 34)) : Math.min(4, 1 + Math.floor(i / 38)), up = ch === 'u' ? .68 : ch === 's' ? .2 : .42;
    const raise = () => {
      if (this.age === 1) { const t = this.b.find(b => b.tent); if (!t) return false; t.tent = 0; t.v = r(); this.changes.push({ k: 'up', b: t }); this.news.push(`The ${t.fam}s swap their tent for a proper hut.`); return true }
      let best, bk = 1e9; for (const b of this.b) if (b.kind === 'h' && b.level < cap && !b.old) { const k = Math.hypot(b.x, b.z) + b.level * 9 + r() * 16; if (k < bk) { bk = k; best = b } }
      if (!best) return false; if (this.age >= 3) best.level = this.age + 1; best.level++; best.v = r(); if (r() < .25) best.fam = pick(r, FAM); this.changes.push({ k: 'up', b: best });
      this.news.push([, `The ${best.fam}s trade their hut for a cottage on ${best.street}.`, `The ${best.fam}s add an upper floor on ${best.street}.`, `The ${best.fam} house on ${best.street} is rebuilt in stone.`, `The ${best.fam}s now have the tallest house on ${best.street}.`, `The ${best.fam}s plaster over the beams on ${best.street} and add a balcony.`, `The ${best.fam} house on ${best.street} comes down, and brick goes up.`][best.level]); return true;
    };
    if (r() < up && raise()) return;
    if (this.age >= 3 && r() < .22) { const o = this.lot(r, 5.2 + r() * 1.4, 3 + r() * 1.2, 26); if (o) { this.add(o, { kind: 'h', level: this.age + 2, wide: 1, fam: pick(r, FAM), year: this.year, v: r() }); this.news.push(`The ${o.fam}s are building something very grand on ${o.street}.`); return } }
    const w = 2.4 + r() * 1.2, d = 2.8 + r() * 1.3, full = (S.v2 || this.age >= 3) && i < this.full, o = full ? null : this.seek(r, w, d, ch === 's' ? 34 : 12, null, this.age >= 3 ? 2 : S.v2 ? 8 : 4) || this.open(r, w, d, 9) || this.open(r, 2.4, 2.8, 22);
    if (!o) { if (S.v2 && !full) this.full = i + 7; if (this.age >= 3 && !full) this.full = i + 20; if (!raise()) this.road(r); return }
    this.add(o, { kind: 'h', level: Math.floor(r() * Math.max(1, cap - .4)), fam: pick(r, FAM), year: this.year, v: r() }); if (this.age === 1 && i < 9) o.tent = 1; if (this.age === 2) o.level = Math.max(1, o.level); if (this.age >= 3) o.level = this.age + 2;
    this.news.push(pick(r, [`The ${o.fam}s settle on ${o.street}.`, `A new roof on ${o.street}, for the ${o.fam}s.`, `The ${o.fam}s arrive with a cart and a goat.`, `${o.street} gets a new neighbour: the ${o.fam}s.`]));
  }
  // ---- the rules for ages
  turnOf(ch, r, i) {
    const up = TUP.indexOf(ch);
    if (up >= 0) { // the plainest building of this trade goes up a tier
      let best; for (const b of this.b) if (b.kind === 't' + up && (b.tier || TIER0[up]) < 3 && (!best || (b.tier || TIER0[up]) < (best.tier || TIER0[up]))) best = b;
      if (best) { best.tier = (best.tier || TIER0[up]) + 1; const was = best.name; best.name = TNAMES[up][best.tier - 1]; this.changes.push({ k: 'up', b: best }); this.news.push(`${best.fam}'s ${was.toLowerCase()} on ${best.street} is now a ${best.name.toLowerCase()}.`.replace('a charcoal burners', 'home to the charcoal burners')) } return;
    }
    if (ch === 'A') { this.age = 1; this.xs = 0; this.nextX = 0; this.turn = 0; this.hearth = { x: 0, z: 0, a: this.a0, w: 3.8, d: 3.8 }; this.plots = []; // keep room for the great works from the first day
      for (const k of [1, 2]) { const W = WORKS[k], o = this.space(r, W[2], W[3], k === 1 ? 10 : 18, 1); if (o) { this.plots[k] = o; this.file(this.gb, o, o) } }
      this.big(r, ['camp', 'First camp', 8, 6], 'c', 10); this.news = ['A cart, three tents and a fire. It will have to do.']; return }
    if (ch === 'G') { const W = WORKS[this.age || 2]; const o = this.big(r, W, 'w', 12); if (o) { o.stage = 0; this.work = o } else if (this.age >= 3) this.work = null; if (this.age === 1 && this.site.ring && !this.ring) this.wall(r); this.news.push(`Ground is marked out for the ${W[1].toLowerCase()}${o ? ' on ' + o.street : ''}.`); return }
    if (ch === 'F') { const o = this.work; if (o) { o.stage++; o.v2 = i; this.changes.push({ k: 'up', b: o }); this.news.push([, 'The first great posts and stones go in.', `The ${o.name.toLowerCase()} is taller than anything else here.`, 'You can see it from the fields now.', 'Only the finishing touches are left.', `The ${o.name.toLowerCase()} is finished. Nobody goes to bed.`][o.stage]) } return }
    if (ch === 'B') { this.age = 2; this.turn = i; for (const b of this.b) { const wait = 1.5 + Math.hypot(b.x, b.z) * .22; if (b.kind === 'h' && b.level === 0) { b.level = 1; b.tent = 0; b.v = r(); this.changes.push({ k: 'up', b, wait }) } if (b.kind === 'c') { b.id = 'merchant-1'; b.name = 'Old camp market'; this.changes.push({ k: 'up', b, wait }) } } this.news.push('Street by street, the huts come down and proper houses go up.'); return }
    this.choice = ch; this.xs = 0; this.nextX = 0; this.news.push({ M: 'Carts are already queuing. This will be a market town.', Y: 'The first monks arrive on foot. This will be an abbey town.', K: 'The masons start measuring for arrow slits. This will be a stronghold.' }[ch]);
  }
  // ---- the Renaissance
  age3(ch, r, i) {
    const t = TNEW.indexOf(ch), c = ch.charCodeAt(0);
    if (c >= HALT0) return this.halt(c - HALT0, r); if (c >= FIND0) { const F = FINDS[c - FIND0], o = this.room(r, F[2], F[3], 14); if (o) this.add(o, { kind: 'v', id: 'find-' + F[0], name: F[1], line: F[7], year: this.year, v: r() }); this.news.push(`${F[1]}: ${F[7]}`); return }
    if (TUP.includes(ch)) return this.turnOf(ch, r, i);
    if (t > 6) {
      const T = TBUILD[t], o = this.room(r, T[1], T[2], 16); this.tc[t] = (this.tc[t] || 0) + 1; if (!o) return; this.add(o, { kind: 't' + t, name: T[0], tier: 1, fam: pick(r, FAM), year: this.year, v: r() });
      this.news.push([`Vats bubble on ${o.street}. The gutters run purple.`, `Keels are laid on ${o.street}, whether or not there is a sea.`, `The ${o.fam}s set up a press on ${o.street}. Everyone has opinions now.`, `${o.fam} opens a bench on ${o.street} and will hold your money for you.`, `${o.fam} unrolls the first drawings on ${o.street}.`, `The ground shakes a little near ${o.street}. They have hit coal.`, `The looms on ${o.street} start at six, and so does everyone who lives there.`, `Somebody on ${o.street} has built an engine, and it nearly stays on the rails.`, `Hammering at all hours on ${o.street}. The ${o.fam}s say it will be worth it.`, `${o.fam} takes an office on ${o.street} and a very large cigar.`][t - 7]); return;
    }
    if (ch === 'C') {
      this.age = 3; this.turn = i; this.nextX = 1e9; let kept = 0; if (this.ring) { this.ringKind = 3; this.changes.push({ k: 'wall' }) }
      for (const b of this.b) if (b.kind === 'h') { const k = Math.hypot(b.x, b.z); if (kept < 4) { kept++; b.old = 1; continue } const l = k < this.size * .55 || r() < .3 ? 5 : Math.max(2, b.level); if (l !== b.level) { b.level = l; b.v = r(); this.changes.push({ k: 'up', b, wait: 1.5 + k * .22 }) } }
      this.news.push('Plaster over beams, arches over doors. The four oldest houses are left exactly as they are.'); return;
    }
    if (ch === 'W') { // the walls come down and brick goes up, except round the four oldest houses
      this.age = 4; this.turn = i; this.nextX = 1e9; if (this.ring) { this.ring = null; this.changes.push({ k: 'wall' }) }
      for (const b of this.b) if (b.kind === 'h' && !b.old) { const k = Math.hypot(b.x, b.z); if (k < this.size * .5 || r() < .3) { b.level = 6; b.v = r(); this.changes.push({ k: 'up', b, wait: 1.5 + k * .22 }) } }
      this.news.push('The old walls come down for good. There is a whistle in the distance.'); return;
    }
    this.choice = ch; this.xs = 0; this.nextX = 0; this.news.push({ I: 'The first furnace is lit, and nobody can sleep for the light. This will be a steel town.', J: 'A bell rings at half past five in the morning. This will be a mill town.', X: 'Surveyors argue over a very large map. This will be a rail hub.', H: 'Someone has painted a sea monster on the town map. This will be a port.', E: 'There is a queue for something, and nobody knows what yet. This will be a fair town.', L: 'Four new students arrive and ask where the good inns are. This will be a university town.', D: 'The first ledger is opened. This will be a banking town.' }[ch]);
  }
  // a station beside the street nearest its trade, away from the other stations. One or two homes may make way
  halt(k, r) {
    if (this.b.some(b => b.halt === k)) return; const T = this.b.find(b => b.kind === 't' + (12 + k)) || { x: 0, z: 0 }, w = 4.4, d = 2.2, off = r(), others = this.b.filter(b => b.kind === 'r'); let o, bk = 1e9, gone = [];
    for (const s of this.segs) { if (s.bridge || s.w < 1.5) continue; const p = this.nodes[s.p], q = this.nodes[s.q]; for (const side of [1, -1]) for (const e of [0, .33, .67]) {
      const f = (e + off * .33), a = s.rect.a + side * Math.PI / 2, u = s.w / 2 + d / 2 + .25, c = { x: lerp(p.x, q.x, f) - Math.sin(a) * u, z: lerp(p.z, q.z, f) - Math.cos(a) * u, a, w, d }; let n = Math.hypot(c.x - T.x, c.z - T.z); for (const b of others) n += Math.max(0, 16 - Math.hypot(c.x - b.x, c.z - b.z)) * 3; if (n >= bk || Math.hypot(c.x, c.z) > this.rad - 5 || this.hearth && hit(c, this.hearth, .3)) continue;
      let l = 1e9, h = -1e9; for (const v of corners(c)) { const y = this.h(v[0], v[1]); l = Math.min(l, y); h = Math.max(h, y) } if (l < .5 || h - l > 1.6 || this.hitsS(c, .1, s)) continue;
      const L = new Set; if (this.cells(c, g => { for (const b of this.gb[g] || []) if (!L.has(b) && hit(c, b, .1)) { const z = b.kind === 'h' && !b.old ? 5 : b.kind === 'd' ? 1 : b.kind === 't1' ? 8 : 0; if (!z) return true; L.add(b); n += z } return n >= bk })) continue; c.lo = l; c.street = s.name; bk = n; o = c; gone = [...L];
    } }
    if (!o) return; for (const b of gone) this.raze(b); o.y = this.h(o.x, o.z); this.add(o, { kind: 'r', id: 'halt', halt: k, name: HALTS[k] + (k < 5 ? '\u2019 station' : ' station').replace('n\u2019', 'n\u2019s'), year: this.year, v: r() }); this.news.push(`A station opens on ${o.street}, for ${k < 5 ? 'the ' + HALTS[k].toLowerCase() : 'Old Town'}.`);
  }
  // the way a train runs through the streets, stop by stop: every point as [x, y, z], and where along it each stop is
  rail(ids) {
    const key = ids.join() + '/' + this.segs.length + '/' + this.b.filter(b => b.kind === 'r').length; if (this.railKey === key) return this.railWay; this.railKey = key; const N = this.nodes, S = this.segs, at = [], link = N.map(() => []);
    for (const s of S) { link[s.p].push([s.q, s]); link[s.q].push([s.p, s]) }
    for (const k of ids) { const b = this.b.find(b => b.halt === k); if (!b) continue; const x = b.x + Math.sin(b.a) * b.d / 2, z = b.z + Math.cos(b.a) * b.d / 2; let best = [0, 0, 0, 1e9], on; for (const s of S) if (!s.bridge && s.w > 1.4) { const n = this.near(s, x, z); if (n[3] < best[3]) { best = n; on = s } } at.push({ k, s: on, f: best[0], x: best[1], z: best[2] }) }
    const P = [], stop = [], lift = (x, z, s, f) => s.bridge ? lerp(this.h(N[s.p].x, N[s.p].z), this.h(N[s.q].x, N[s.q].z), f) + Math.sin(f * Math.PI) * 1.1 : this.h(x, z);
    const run = (s, f, g) => { const p = N[s.p], q = N[s.q], n = Math.max(1, Math.round(Math.abs(g - f) * s.rect.d)); for (let i = P.length ? 1 : 0; i <= n; i++) { const t = lerp(f, g, i / n), x = lerp(p.x, q.x, t), z = lerp(p.z, q.z, t); P.push([x, lift(x, z, s, t), z]) } };
    at.forEach((B, i) => {
      if (!i) { stop.push(0); return } const A = at[i - 1]; if (A.s === B.s) run(A.s, A.f, B.f); else {
        const D = Array(N.length).fill(1e9), from = [], open = new Set, La = A.s.rect.d, Lb = B.s.rect.d; D[A.s.p] = A.f * La; D[A.s.q] = (1 - A.f) * La; open.add(A.s.p); open.add(A.s.q);
        while (open.size) { let u, d = 1e9; for (const n of open) if (D[n] < d) { d = D[n]; u = n } open.delete(u); for (const [v, s] of link[u]) { const e = d + s.rect.d * (s.w < 1.5 ? 3 : 1); if (e < D[v] - 1e-9) { D[v] = e; from[v] = [u, s]; open.add(v) } } }
        let n = D[B.s.p] + B.f * Lb < D[B.s.q] + (1 - B.f) * Lb ? B.s.p : B.s.q; const end = n, W = []; while (from[n]) { W.unshift([from[n][1], n]); n = from[n][0] } run(A.s, A.f, n === A.s.p ? 0 : 1); for (const [s, to] of W) run(s, to === s.q ? 0 : 1, to === s.q ? 1 : 0); run(B.s, end === B.s.p ? 0 : 1, B.f);
      } stop.push(P.length - 1);
    });
    // round the corners off, but keep the stops where they are
    const fix = new Set(stop), Q = P.map((p, i) => { if (fix.has(i)) return p; let x = 0, y = 0, z = 0, n = 0; for (let j = -2; j <= 2; j++) { const q = P[clamp(i + j, 0, P.length - 1)], g = 3 - Math.abs(j); x += q[0] * g; y += q[1] * g; z += q[2] * g; n += g } return [x / n, Math.max(y / n, p[1] - .05), z / n] });
    let d = 0; const L = Q.map((p, i) => i ? d += Math.hypot(p[0] - Q[i - 1][0], p[2] - Q[i - 1][2]) : 0); return this.railWay = { pts: Q, len: L, stops: stop.map(i => L[i] || 0), ids: at.map(a => a.k), total: d };
  }
  // room in a full town: a free lot, else the lot that costs the fewest old homes, which are cleared away
  room(r, w, d, spread, must) {
    let o = this.lot(r, w, d, spread) || w < 5 && this.open(r, w, d, 14); if (o) return o; const lim = this.rad - 3 - Math.max(w, d) / 2, S = this.segs.filter(s => !s.bridge); let bk = 1e9, gone = []; const all = [];
    const soft = b => b.kind === 'h' && !b.old ? b.wide ? 2 : 1 : b.kind === 'd' ? .3 : b.kind === 't1' ? 1.5 : must && (b.kind[0] === 't' || b.kind === 'v' || b.kind === 'c') ? 5 : must && b.kind === 'x' ? 9 : 0;
    for (let t = 0; t < (this.age > 3 ? must ? 5000 : 1100 : must ? 900 : 260); t++) {
      let p; if (must && t % 3 === 0) { const g = r() * 6.283, k = 8 + r() * (lim - 8); const x = Math.sin(g) * k, z = Math.cos(g) * k; let b = [0, 0, 0, 1e9]; for (const s of S) { const q = this.near(s, x, z); if (q[3] < b[3]) b = q } if (b[3] < d / 2 + 1 || b[3] > d / 2 + 14) continue; p = { x, z, a: Math.atan2(b[1] - x, b[2] - z), w, d } }
      else { const s = pick(r, S), n = this.nodes[s.p], q = this.nodes[s.q], f = r(), a = s.rect.a + (r() < .5 ? 1 : -1) * Math.PI / 2, off = s.w / 2 + d / 2 + .35; p = { x: lerp(n.x, q.x, f) - Math.sin(a) * off, z: lerp(n.z, q.z, f) - Math.cos(a) * off, a, w, d, street: s.name } }
      const R = Math.hypot(p.x, p.z); if (R > lim || this.hearth && hit(p, this.hearth, .3)) continue; let lo = 1e9, hi = -1e9; for (const c of corners(p)) { const h = this.h(c[0], c[1]); lo = Math.min(lo, h); hi = Math.max(hi, h) } if (lo < .4) continue; let k = R * .03 + Math.max(0, hi - lo - 1.5) * 2 + (p.street ? 0 : 4); if (k >= bk) continue;
      const L = new Set; let bad = 0; this.cells(p, c => { for (const b of this.gb[c] || []) if (!L.has(b) && hit(p, b, .12)) { const q = soft(b); if (!q) return bad = 1; L.add(b); k += q } return k >= bk }); if (bad || k >= bk || this.hitsS(p, .1) || this.ring && this.ring.some(g => hit(p, g, .3))) continue; p.lo = lo; if (must) { all.push([k, p, L]); continue } bk = k; o = p; gone = [...L];
    }
    // the great work stands on a street, or gets an avenue of its own
    for (const [, p, L] of all.sort((a, b) => a[0] - b[0])) if (p.street || this.path(p, 30)) { o = p; gone = [...L]; break }
    if (!o && all.length) { o = all[0][1]; gone = [...all[0][2]] }
    if (!o) return null; for (const b of gone) this.raze(b); o.y = this.h(o.x, o.z); o.street ||= 'the new avenue'; return o;
  }
  raze(b) { this.b.splice(this.b.indexOf(b), 1); this.cells(b, k => { const L = this.gb[k], i = L ? L.indexOf(b) : -1; if (i >= 0) L.splice(i, 1) }); this.changes.push({ k: 'gone', b }) }
  // room for something large: on a street if it fits, else open ground, else (must) the best ground there is
  space(r, w, d, spread, must) {
    let o = this.seek(r, w, d, spread, null, w > 5 ? 5 : 2) || this.open(r, w, d, 24); if (o || !must) return o;
    let bk = 1e9; for (let t = 0; t < 700; t++) { const g = r() * 6.283, k = 8 + r() * (this.rad - 18), p = { x: Math.sin(g) * k, z: Math.cos(g) * k, a: g + Math.PI, w, d }; if (this.hearth && hit(p, this.hearth, .3) || this.hitsB(p, .15) || this.hitsS(p, .15)) continue; let lo = 1e9, hi = -1e9; for (const c of corners(p)) { const h = this.h(c[0], c[1]); lo = Math.min(lo, h); hi = Math.max(hi, h) } if (lo < .3) continue; const q = (hi - lo) * 10 + k; if (q < bk) { bk = q; p.y = this.h(p.x, p.z); p.lo = lo; p.street = 'the high ground'; o = p } } if (o && this.site.v2) this.path(o, 40); return o;
  }
  big(r, [id, name, w, d], kind, spread) {
    const k = kind === 'w' ? this.age || 2 : 0, o = this.plots && this.plots[k] || (this.age >= 3 ? this.room(r, w, d, spread, kind === 'w') || this.age > 3 && kind === 'w' && this.space(r, w, d, spread, 1) : this.space(r, w, d, spread, kind === 'w')); if (o) { if (this.plots) this.plots[k] = null; this.add(o, { kind, id, name, year: this.year, v: r() }); if (kind === 'x') this.news.push(`The ${name.toLowerCase()} ${/[^s]s$/.test(name) ? 'open' : 'opens'} on ${o.street}.`) } return o;
  }
  detail(r) { const D = pick(r, this.age >= 3 && r() < .8 ? this.age > 3 ? DETAILS4 : DETAILS3 : DETAILS); if (D[4] !== undefined && !this.tc[D[4]]) return; const o = this.lot(r, D[2], D[3], 26); if (o) this.add(o, { kind: 'd', id: D[0], name: D[1], year: this.year, v: r() }) }
  // the letter for a trade's next visible step: a better building, or another one
  step(t) { const max = this.age === 1 ? 2 : 3; if (t !== 2 && this.b.some(b => b.kind === 't' + t && (b.tier || TIER0[t]) < max)) return TUP[t]; return (this.tc[t] || 0) < (t > 6 ? 2 : 6) ? TNEW[t] : null }
  wall(r) {
    this.ringKind = this.age >= 3 ? 3 : this.age === 1 ? 1 : 2;
    const N = 40, rad = Array(N).fill(15), all = this.plots ? this.b.concat(this.plots.filter(Boolean)) : this.b; for (const b of all) { if (b.kind === 't1' || b.kind === 't0') continue; const R = Math.hypot(b.x, b.z) + Math.hypot(b.w, b.d) / 2 + 1.6; if (R > (this.site.v2 ? 58 : 42)) continue; const k = Math.round((Math.atan2(b.x, b.z) / 6.2832 + 1) * N) % N; for (const j of [-2, -1, 0, 1, 2]) rad[(k + j + N) % N] = Math.max(rad[(k + j + N) % N], R) }
    const sm = rad.map((v, i) => Math.max(v, (rad[(i + 1) % N] + v + rad[(i + N - 1) % N]) / 3)), P = sm.map((v, i) => ({ x: Math.sin(i / N * 6.2832) * v, z: Math.cos(i / N * 6.2832) * v }));
    this.ring = []; for (let i = 0; i < N; i++) { const p = P[i], q = P[(i + 1) % N], R = segRect(p, q, 1); if (this.h(p.x, p.z) < .5 || this.h(q.x, q.z) < .5 || this.h(R.x, R.z) < .5 || Math.max(Math.hypot(p.x, p.z), Math.hypot(q.x, q.z)) > this.rad - 3) continue; if (all.some(b => hit(R, b, .1))) continue; R.p = p; R.q = q; R.i = i; this.ring.push(R) }
    this.changes.push({ k: 'wall' }); this.news.push(this.ringKind === 1 ? 'A palisade goes up. The wolves are on the other side of it now.' : 'The town walls are closed. Everyone sleeps better, and pays for it.');
  }
  // buckets of nearby things, so a big town stays quick to rebuild
  cells(o, f) { const R = Math.hypot(o.w, o.d) / 2 + 1, a = Math.floor((o.x - R) / 7), b = Math.floor((o.x + R) / 7), c = Math.floor((o.z - R) / 7), d = Math.floor((o.z + R) / 7); for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) if (f(i * 64 + j)) return true; return false }
  file(map, o, v) { this.cells(o, k => { (map[k] || (map[k] = [])).push(v) }) }
  hitsB(o, m) { return this.cells(o, k => { const L = this.gb[k]; if (L) for (const b of L) if (hit(o, b, m)) return true }) }
  hitsS(o, m, but) { return this.cells(o, k => { const L = this.gs[k]; if (L) for (const s of L) if (s !== but && hit(o, s.rect, m)) return true }) }
  people() { let n = 4; for (const b of this.b) n += b.kind === 'h' ? b.wide ? b.level > 5 ? 110 : 70 : [3, 5, 9, 15, 26, 42, 60][b.level] : b.kind === 'd' || b.kind === 'v' ? 0 : 2; return n }
}
if (typeof module !== 'undefined') module.exports = { Town, makeSite, RNG, mix, hit, TRADES, MARKS, WORKS, CHOICES, DETAILS, DETAILS3, DETAILS4, FINDS, FIND0, TRADES3, TRADES4, HALT0 };
