# Hearthseed: game design

Status: **draft for Caleb's approval.** No game code changes until this is approved.

Labels: **[DECIDED]** Caleb has said yes. **[PROPOSED]** my recommendation; approving this document approves it. **[OPEN]** needs testing or a later decision.

## 1. The game in one paragraph

You light a fire at an empty crossroads. A town builds itself around it, and over months of play it grows from huts to a launchpad. You run the economy and make one big choice per age; the town decides where everything goes. No two towns match. When a town stalls, you carry its stories to a new site and get further. The same hearth burns in the middle of every town, and in the end you carry an ember of it to another planet.

## 2. Ground rules

- [DECIDED] It lasts **months**, and goes all the way to the space age.
- [DECIDED] The town places its own roads and buildings, randomly. You don't place anything.
- [DECIDED] You make **one big choice per age** (section 6).
- [DECIDED] A single town can reach space, but only after many resets.
- [DECIDED] Ages 1 and 2 use the look of the civ builder's buildings. Its game design is not copied.
- [PROPOSED] Every purchase must be felt. If a hire barely changes the numbers, that's a bug.
- [PROPOSED] Time away is never punished. Nothing burns down, starves or decays while the game is closed.
- [PROPOSED] The oldest part of a town survives inside the newest.

## 3. The seven ages

| Age | What you see | New mechanic | Target: first reached |
|---|---|---|---|
| 1. Hearth | tents, huts, fields, a palisade | hiring crews | first minute |
| 2. Medieval | cottages, mill, chapel, stone walls | evolving buildings, landmarks, moving on | day 1 |
| 3. Renaissance | tall stone houses, harbour, university | research, voyages | week 1 |
| 4. Industrial | factories, rail, smokestacks | the railway, the kingdom | weeks 2 to 3 |
| 5. Electric | street lights, trams, first towers | the power grid | month 2 |
| 6. Modern | skyscrapers, highways, airport | districts | month 3 |
| 7. Space | launchpad, tracking dishes, an elevator to orbit | launching, new planets | month 4 or later |

Times are targets for someone who checks in several times a day. They need tuning with simulated play first, then your real play. [OPEN]

### Moving up an age
1. Earn enough coin to open the age's **great work** (a huge landmark, section 6).
2. Fund it in stages. It rises on the map as you pay.
3. Finishing it makes your big choice available. Choose, and the age turns.

Turning an age is not a reset: coin, trades and town all stay. Prices jump at each age, so a town with too few stories slows to a crawl there. That is the nudge to move on, not a locked door.

## 4. Making purchases feel bigger

**The problem, measured.** In simulated play up to the first move, a typical hire raised its trade's output by 2.3%, and 34% of hires raised it by under 1%. Each hire adds one worker, while the trade above is already training thousands. Only every 10th hire matters.

**Options tested** (three simulated towns each, up to 1 billion coin, when moving on opens):

| Option | Typical hire | Every 10th hire | Time to first move |
|---|---|---|---|
| Today | +2.3% | ×2.0 | 8.4 min |
| Growing crews | +25% | ×2.4 | 4.5 min |
| Every hire multiplies | +16% | no jump | 6.0 min |
| Bigger milestones only | +2.5% | ×2.5 | 7.0 min |
| **Growing crews and bigger milestones** | **+25%** | **×3.0** | **4.0 min** |

The simulated player buys the instant it can afford to, so a person takes longer. Compare the rows with each other rather than reading the minutes as real.

**[DECIDED] Better hires and bigger milestones:**
- **One hire per purchase** [DECIDED after playing, replaces crews]. Each purchase is one hire and counts one toward the next ten. It also makes the whole trade better, by 8% for the first ten and up to 20% later. The row shows it: "+10% a hire, 4 more for ×2.5".
- **Milestones.** Every 10th hire multiplies the trade by ×2, then ×2.5, ×3, and so on up to ×6. The button shows the next one coming.
- **Something visible.** Every 10th hire also changes the map: the trade's building goes up a tier, or gains an addition.
- **Prices go up** to bring the first move back to 10 to 15 minutes of real play. This is most of the tuning work.

## 5. Trades through the ages

Today each trade trains the one below it, and Woodcutters earn coin. That stays.

A list of forty trades would be unplayable on a phone, so **the list renews each age**. [PROPOSED]
- Ages 1 and 2 share the current seven trades.
- Each later age brings five new ones.
- The older trades fold into one row, **Old Town**. It keeps running on its own and boosts the new age's first trade.

You never see more than about eight rows.

| Age | Trades, bottom to top |
|---|---|
| Hearth and Medieval | Woodcutters, Farmers, Millers, Smiths, Merchants, Masons, Scholars |
| Renaissance | Weavers, Shipwrights, Printers, Bankers, Architects |
| Industrial | Miners, Mill hands, Railwaymen, Engineers, Industrialists |
| Electric | Linemen, Tram crews, Chemists, Broadcasters, Inventors |
| Modern | Builders, Drivers, Programmers, Financiers, Researchers |
| Space | Welders, Technicians, Pilots, Astronomers, Mission planners |

### Each age's new mechanic
All of these are optional to optimise. Ignoring one makes you slower, never stuck.

- **Research (Renaissance).** A small tree. One project runs at a time, and keeps running while you're away. Branches exclude each other within a town, so towns differ.
- **Voyages (Renaissance)** [DECIDED]. Ships (caravans where there is no water) leave for 20 minutes up to overnight in real time and always come home. They bring discoveries: a permanent boost for that town, and a thing you can see on the map. Every find goes in a logbook that survives moving on, and finished sets pay a lasting bonus.
- **The railway (Industrial)** [DECIDED, built; replaces production lines]. Short hops lift both trades, long hops pay more coin. You choose which trades get a station, and in what order. Connected trades boost each other, trains are seen carrying the goods, and each arrival pays coin. Later, lines reach the old towns in the atlas and become the kingdom. The floating camera can ride a train.
- **Power grid (Electric).** Plants make power; trams, lights and factories use it. Spare power boosts everything. A shortage slows growth but breaks nothing.
- **Districts (Modern).** Parts of town become finance, tech, industry or culture. Neighbouring districts affect each other, and the random street plan makes each city a different puzzle.
- **Launch (Space).** Build a rocket in stages: engines, hull, crew, fuel. Finishing it opens the third reset.

## 6. The big choice, and great works

One choice per age, made when its great work is finished. It changes the numbers **and** how the town looks from then on. Choices last for that town only.

| Entering | Choose one | Effect |
|---|---|---|
| Medieval | **Market town**, **Abbey town** or **Stronghold** | more coin; more stories; cheaper great works |
| Renaissance | **Port**, **University** or **Banking house** | stronger visitors; faster research; coin earns interest |
| Industrial | **Steel town**, **Mill town** or **Rail hub** | bigger milestones; bigger crews; stronger kingdom links |
| Electric | **City of light**, **City of radio** or **City of motors** | more spare power; more stories; faster production |
| Modern | **Skyline**, **Garden city** or **Tech campus** | people count for more; districts get on better; faster research |
| Space | **Explorers**, **Builders** or **Listeners** | a new planet type; cheaper rocket stages; more embers |

Exact strengths come with each age. The rule is that each choice should be the best one for some town, depending on its site and traits. The Port also needs water, so hill and valley towns are offered a **Hill fair** instead.

**Great works**, one per age turned: standing hearth-hall (into Medieval), cathedral, grand exhibition hall, power station, broadcasting tower, spaceport. The town's 12 random landmarks stay as they are, as smaller surprises.

## 7. The three resets

| Reset | Opens | You give up | You gain | You keep |
|---|---|---|---|---|
| **Move on** (exists now) | Medieval | coin, trades, this town | **stories** | atlas, upgrades |
| **Found a kingdom** | first reaching Industrial | stories and what they bought | **crowns** | atlas, automation |
| **Launch** | finishing the rocket | crowns and the kingdom | **embers** | atlas, one heirloom upgrade |

**Move on.** Works as today: stories buy permanent upgrades, and you choose the next site. Towns that reached later ages earn more.

**Found a kingdom.** The atlas becomes a map. You place past towns on it and join them with roads, starting with 3 places and earning more. A town's age and big choices decide what it gives, such as a Port that boosts its neighbours' visitors. Your old towns finally do something, and a strange little one can still be useful.

**Launch.** You carry an ember of the hearth to a new planet. Each planet has its own land, sky, building materials and one rule change:
- **Red desert:** no water, so towns grow under domes.
- **Ocean moon:** towns build on platforms, joined by bridges.
- **Low-gravity moon:** everything grows twice as tall.

New planets can keep being added, so the game doesn't need a hard ending. Reaching the first one shows the credits.

### Charters and oaths [DECIDED, built]

These are what makes one town play differently from the next.

- **Charters** are laws you own for good and sign for your town. A town has room for 3, then 4 after keeping 2 oaths and 5 after keeping 5. Each one changes a rule and has a cost or a condition, so the right set depends on the map, the age and how you like to play. There are 20: 12 are drafted (pick one of three), one for the first hearth-hall and one for every minster and exhibition hall. The other 8 are only won from oaths.
- Charters can be struck out and swapped at any time, once the ink has dried (3 minutes).
- **Oaths** are optional limits sworn when settling a new town, such as no farmers or endless winter. They last until the minster is finished and each wins its own charter. Setting one aside costs nothing.
- **Helpers** [DECIDED, built]. Each different oath kept brings something: at 1 the foreman (hires in a shape: stairs, pairs, level, with a limit per trade), 3 the purser (pays for great works, or saves up for them), 4 the gatekeeper (answers visitors), 6 the harbourmaster (voyages and research), 7 the timekeeper (hires in bursts), 8 the clerk (a second set of charters for while you're away). Oaths 2 and 5 bring a charter slot. All are off until given orders. Moving on is never automated.

### Keeping replays quick
- An age you've passed **once** can hire its own trades.
- Passed **three times**: it can also fund its own great work and repeat your last big choice.
- Passed **ten times**: new towns can start with it already built.

By month 3, a new town should reach the Industrial age in a few minutes, and the time goes into whatever is new.

## 8. The town through time

- **The hearth** stands at the first crossroads in every age: campfire, stone hearth, fountain square, monument.
- **Heritage.** At each age turn, the town protects the hearth, its great work and a few of its oldest buildings. They stay forever, tiny among the towers.
- **Rebuilding, not sprawling.** The map stays the same size. Later ages replace old homes, sometimes joining two lots into one bigger building, and grow upward.
- **Streets change too:** dirt, cobbles, rails, tarmac. Carts become trams, then cars.
- **Turning an age is a show.** The change spreads out from the hearth, street by street, over about 20 seconds.

## 9. Art

### What the civ builder has
Everything there is 3D and drawn in code, from shared parts such as timber frames, layered thatch, stone footings and chimneys. **The spinning camera can stay.** There are 30 building types. Sizes are width × depth × height in metres, measured from the running gallery; both games use roughly the same scale.

| Civ piece | Size | Use here |
|---|---|---|
| House | 5.4 × 5.1 × 5.8 | Main cottage. Without its garden it needs about 70% scale to fit the lots |
| Backyards (7 kinds) | behind the house | Extras on roomy lots: pen, oven, forge, brewing, herbs, joinery, woodpile |
| Camp | 7.9 × 6.3 × 2.1 | The first minute of every town: cart and tents |
| Woodcutter | 4.1 × 4.3 × 3.1 | Woodcutters, tier 1 |
| Charcoal pile | 4.1 × 3.9 × 2.4 | Woodcutters, tier 2 |
| Wheat field | 12.3 × 10.3 × 0.2 | Reference only; the crops already here suit hilly ground better |
| Granary | 4.9 × 5.1 × 5.9 | Farmers, tier 2 |
| Brewhouse | 5.2 × 4.6 × 4.8 | Farmers, tier 3 |
| Mill | 5 × 5 × 12.5 (sails 10 wide) | Millers, tier 1, at about 88%. A star piece |
| Bakehouse | 5.9 × 5.1 × 5.5 | Millers, tier 2 |
| Storehouse | 6.9 × 5.1 × 6.3 | Millers, tier 3 |
| Bog iron diggings | 4.9 × 4.7 × 1.2 | Smiths, tier 1 |
| Bloomery | 4.0 × 3.9 × 2.9 | Smiths, tier 2 |
| Smithy | 5.0 × 4.1 × 5.4 | Smiths, tier 3. Fits as it is |
| Silver mine | 4.6 × 4.8 × 3.5 | Smiths' addition on towns with ore |
| Market | 10.0 × 8.0 × 3.6 | Merchants, tier 1, at about 70% |
| Tavern | 5.9 × 5.7 × 7.5 | Merchants, tier 2; where visitors stay |
| Stone quarry | 6.3 × 6.0 × 3.4 | Masons, tier 1, at about 83% |
| Shrine | 1.6 × 1.6 × 3.0 | Scholars, tier 1; also small roadside detail |
| Healer's hut | 4.6 × 4.5 × 4.8 | Scholars, tier 2 |
| Chapel | 5.4 × 8.0 × 9.5 | Scholars, tier 3, at about 81% |
| Well | 2.2 × 2.4 × 3.2 | Street detail at crossroads |
| Festival green | 8.0 × 8.0 × 6.8 | Landmark-sized: maypole and oak |
| Cemetery | 9.8 × 7.7 × 3.6 | Appears beside chapels in old towns |
| Fire watch | 4.3 × 3.0 × 5.7 | Town detail |
| Watchtower | 3.0 × 3.3 × 10.5 | On the palisade; Stronghold choice |
| Barracks | 7.1 × 6.0 × 4.8 | Stronghold choice |
| Training ground | 7.8 × 5.8 × 2.5 | Stronghold choice |
| Palisade and stone wall | a ring, not measured | Town walls: stakes in Hearth, stone in Medieval |

Its trees, paths, snow and villagers are worth studying too, but this game already has its own.

### Bringing it over
- **It has to be redrawn, not copied.** The civ code uses a newer three.js, TypeScript and different materials. Its parts get rewritten as part of `view.js`'s own builder, keeping the shapes and proportions.
- **It has to be lighter.** A civ house is about 2,700 to 3,100 triangles. A whole test town here, land included, was about 66,000. Homes need to come in around 400, keeping the thatch layers, timber frame and chimney, and dropping what can't be seen from this camera.
- **It has to vary.** Civ roofs are nearly all thatch. Each piece needs to take the site's wall, roof and wood colours, plus tile and slate versions, so the six climates still look different.

### Ages 3 to 7
Nothing exists for these. My estimate is 20 to 25 new pieces per age: four or five homes, five trades with three tiers each, a great work and street details. That makes it the largest job in the project. Each age gets its own small set of shared parts, in the same chunky, handmade, flat-shaded style, so a skyscraper still looks like it belongs on the same tabletop.

## 10. The phone

- iPhone first, upright, one thumb. The wide layout with a side panel stays for the unfolded inner screen.
- **Tabs grow with you.** Trades, Town, Legacy and Atlas now. Research appears in the Renaissance. Atlas becomes Kingdom. Never more than five.
- **Daily rhythm:** a 2-minute check-in should always have something to spend and something to decide, and a 15-minute sitting should finish something.
- **Away earnings** stay (currently 30%, for up to 12 hours), with both limits upgradable.
- **Speed target:** a steady 60 frames a second on your phone in a full Modern city. Not measured on a real iPhone yet, so test this early. [OPEN]

## 11. Technical changes this needs

- **Bigger numbers.** Coin stops at 1e300 today. Months of growth needs a number type that stores the exponent separately.
- **Saves.** Today the game **discards any save whose version isn't 1**, so conversion has to be added before the version ever changes. Current towns, stories and atlas must carry over.
- **Old towns stay the same.** Towns are rebuilt from their seed and a letter per growth step. New behaviour only gets **new letters**; what the existing letters do is frozen. A test will compare rebuilt towns before and after every change.
- **Longer histories.** Homes stop at 460 steps plus gifts. Seven ages needs more, and large towns already took 1 to 3 seconds to rebuild. Turning an age should save a snapshot, so replay starts from there.
- **Drawing.** Finished buildings stay merged into batches, never one mesh each.
- **Simulated player.** The test script from section 4 becomes part of the project, so months of pacing can be checked in minutes.

## 12. Build order

Each step is playable, on a branch, with each change committed separately.

1. **Safety net.** Save conversion, old-town test, simulated player.
2. **Better purchases.** Growing crews, bigger milestones, new prices.
3. **Civ art.** Homes first, then the seven trades and their tiers, then walls and details. Speed check on your phone.
4. **Ages 1 and 2 complete.** The camp start, hearth, first great work, first big choice, the age-turning show.
5. **Stop and play.** You play it for a few days. If it isn't hard to put down, we fix that before adding anything.
6. **Renaissance,** with research and voyages.
7. **Charters and oaths** across the first three ages and **helpers** won from oaths (built).
8. **Industrial,** with the railway and the kingdom.
9. **Electric,** then **Modern,** then **Space** with the first new planet.

## 13. What could go wrong

- **Art volume.** Five new ages is a lot of buildings. If it drags, ages can ship with fewer trade tiers and be filled in later.
- **Too many systems.** Every age adds one. Automation must retire old ones as fast as new ones arrive.
- **Middle-game sag.** Weeks 2 to 6 are the danger zone, so the kingdom lands right there.
- **Heavy cities.** If a Modern city runs slowly, the limit is on building count before detail.
- **Pacing.** Real months can't be playtested quickly. Simulation catches walls and runaways, but only real play shows whether it's fun.
