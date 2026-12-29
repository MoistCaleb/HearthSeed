// Charters and oaths: what they are called and what they say. What they do is in game.js, looked up by id with law('id').
// A charter changes a rule and always has a cost or a condition. `oath` marks the ones only won by keeping that oath.
const LAWS = {
  master: { n: 'One Master', d: 'Only your biggest trade gets its every-tenth-hire jumps, but they count four times over' },
  stairs: { n: 'Stair Steps', d: 'A trade with 4 to 6 fewer hires than the one above it is ×{stairs}' },
  twins: { n: 'Twin Guilds', d: 'Trades with exactly the same number of hires are ×{twins} each' },
  patience: { n: 'Patience', d: 'Everything speeds up the longer you go without hiring, up to ×{patience} after 2 minutes. Any hire starts it over' },
  rush: { n: 'Hiring Fair', d: 'Every hire makes everything {rush}% faster, up to 25 hires. Go 20 seconds without one and it all ends' },
  small: { n: 'Small Town', d: 'The fewer people you have, the more they are worth. No new homes are built' },
  night: { n: 'Night Shift', d: 'Earn ×{night} while you are away, and a third while you play' },
  gates: { n: 'Open Gates', d: 'Visitors come four times as often and offer twice as much. Trades train each other a third slower' },
  fest: { n: 'Endless Festival', d: 'Festivals last four times as long and pay ×{fest}. In between, you earn a third less' },
  young: { n: 'Young Masters', d: 'People who matter are worth twice as much, but live half as long' },
  pilgrims: { n: 'Pilgrim Road', d: 'What your landmarks give is squared, but people who matter count for half' },
  toll: { n: 'Bridge Toll', d: 'Everything ×{toll} for each bridge in town, but no more festivals' },
  loop: { age: 4, n: 'Ring Line', d: 'The last station links back to the first, however far. Arriving trains pay nothing' },
  freight: { age: 4, n: 'Heavy Freight', d: 'Arriving trains pay ×{freight}. Links between stations are half as strong' },
  shuttle: { age: 4, n: 'The Shuttle', d: 'A line of exactly two stations links them ×{shuttle} as strongly' },
  school: { n: 'Night School', oath: 'nofarm', d: 'Your newest trade trains itself, doubling every 2 minutes until it has 500 workers for each hire' },
  closed: { n: 'Closed Shop', oath: 'four', d: 'Everything ×{closed} for each trade you have never hired from' },
  hearth: { n: 'Keepers of the Flame', oath: 'winter', d: 'A roaring fire pays up to ×{hearth}, and burns three times as long. A cold one halves your coin' },
  echo: { n: 'Echo', oath: 'silence', d: 'Counts as a second copy of the charter signed just before it' },
  cheap: { n: 'Cheap Hands', oath: 'dear', d: 'Hires cost a millionth, but each one improves its trade half as much' },
  grand: { n: 'Grand Leaps', oath: 'flat', d: 'The jumps come every 20th hire instead of every 10th, but cubed' },
  fresh: { n: 'Fresh Start', oath: 'clock', d: 'Everything is ×{fresh} in a new town, fading over its first 20 minutes' },
  level: { n: 'Level Ground', oath: 'guild', d: 'Every trade gets the jumps of the trade with the most hires. Prices climb faster' }
};
const LAW = { stairs: 5, twins: 4, patience: 5, rush: 4, night: 12, fest: 12, toll: 1.5, closed: 3, hearth: 8, fresh: 2.5, freight: 4, shuttle: 6 };
// Oaths are sworn when settling and last until the minster is finished
const OATHS = {
  nofarm: { n: 'No farmers', d: 'Nobody here will work the fields. Millers train woodcutters directly' },
  silence: { n: 'Vow of silence', d: 'No charters can be signed' },
  winter: { n: 'Endless winter', d: 'It always snows, and your people are no help at all', clime: 'snow' },
  dear: { n: 'Hard bargains', d: 'Prices climb twice as fast' },
  flat: { n: 'No great leaps', d: 'The tenth hire is just another hire' },
  clock: { n: 'Against the clock', d: 'Finish the minster within 30 minutes of play' },
  four: { n: 'Four trades', d: 'Merchants, masons and scholars never come' },
  guild: { n: 'Small guilds', d: 'No trade may have more than 20 hires' }
};
const OATH_SLOTS = [2, 5]; // oaths kept for a fourth and a fifth charter
// Helpers come with the oaths you keep (`at` is how many different ones). They do nothing until given orders, which are kept in S.help. OATH_SLOTS fills the numbers in between
const HELPERS = {
  foreman: { at: 1, n: 'The foreman', d: 'Hires in every trade, in the shape you choose', q: [['shape', [['', 'Off'], ['all', 'All he can'], ['stairs', 'Stairs, 5 apart'], ['pairs', 'Even pairs'], ['even', 'All level']]]] },
  purser: { at: 3, n: 'The purser', d: 'Pays for great works. Saving up stops all automatic hiring once the next stage is 5 minutes away', q: [['works', [['', 'Off'], ['pay', 'Pay when he can'], ['save', 'Save up too']]]] },
  porter: { at: 4, n: 'The gatekeeper', d: 'Answers visitors while the game is open', q: [['guest', [['', 'Off'], ['trade', 'Better trades'], ['coin', 'Coin'], ['homes', 'Buildings'], ['story', 'Stories']], 'Choose first'], ['bold', [['', 'Play safe'], ['1', 'Take the chance']], 'When trouble comes']] },
  harbour: { at: 6, n: 'The harbourmaster', d: 'Unloads and sends out every ship or caravan, even while you are away', q: [['trip', [['', 'Off'], ['0', 'Short trips'], ['1', 'Long trips'], ['2', 'The longest']]], ['study', [['', 'Ask me'], ['1', 'Pick for me']], 'Research']] },
  timer: { at: 7, n: 'The timekeeper', d: 'Makes your stewards and foreman hire all at once, then wait. Made for Patience', q: [['beat', [['', 'All the time'], ['120', 'Every 2 minutes'], ['300', 'Every 5 minutes']]]] },
  clerk: { at: 8, n: 'The clerk', d: 'Swaps to a second set of charters whenever you leave, and back when you return', q: [] }
};
const CAPS = [0, 10, 20, 30, 40, 50, -1]; // a trade's orders for the foreman: 0 is no limit, -1 is leave alone
