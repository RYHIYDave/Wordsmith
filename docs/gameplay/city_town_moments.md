# THE CITY TOWN'S MOMENTS: IDEAS ON PAPER (nothing built)

The Design lane's, 4 Dec 2026, on branch `design/city-town-moments` from `main` at cc5a372f. Paper only: nothing of the game is
changed. The stills on his page are from a short Godot run of the coming city town (build/clear-the-city-town, 424604b6, its
switch on for the run only), at phone size.

His words, 3 Dec 2026, by 21:12 (his clock):

> “We definitely don't have enough usage but I'd like to get some ideas for the city town and, like the prison town, have moments that interact with the town to move the story and the levels around.  Like the stairs crumbling, the cage coming up, the gate opening, all that stuff.  We don't have it for the city town.”

THE SHORT OF IT
- The prison town changes five times as the story moves. The city town (the camp inside Vellum's gate) changes once: the bell
  hung by the forge when the armourer gets his clapper.
- Eight ideas below, one or two for each step of act 2, from the night he first walks in to the way up to the High City.
- My picks to do first: 1 (the gate drops behind him), 3 (the Order's banner comes down), 7 and 8 together (the words fly home
  and break the chains on a new stair up the hill to the High City). Cheapest first: 3, then 1, then 7 with 8.

---

## 1. WHAT THE PRISON TOWN DOES (how its moments are made)

Each is a picture or film in the town that changes once, kept in the save so it never plays twice.

| Moment | When | What he sees | How it is made |
|---|---|---|---|
| The ring lights | The master rune-stone handed to the wordsmith | The stone laid in the slab, light runs round the six stones, the ring burns from then on | `godot/scripts/town.gd`, the ring's moments (`assets/town/ring_fx`) |
| Night, then morning | Night until the cage ride up from floor 5; morning after | The hall by moonlight, then by day; the gate in wood | `godot/scripts/night.gd` (`loot.morning`, saved) |
| The stairs crumble | His first walk down to floor 1 | Floor 1's arch caves in behind him (a film); in town the stairwell lies full of rubble, with a line: "The stairs have caved in. Take the WAYPOINT down." | `cave_in.gd` (the film below), `town_stairs.gd` (one still laid over the town's look, the top step shut), `main.gd STAIRS_BLOCKED` |
| The cage comes up | His first ride up from floor 5 | A shut hatch in the corner until then; the hatch's leaves burst open, the cage rises with him in it, he steps out; the cage stands there after | `town_cage.gd` (stills before and after, a 4 s film), `town_cage_ride.gd` (sounds by its jolts), `loot.cage_up` (saved) |
| The gate unbarred | The Meldstone given, floor 5 beaten | The bars across the back gate struck off (a film, "The gate is unbarred. Beyond it, the mountain road."), then it rises as he comes near | `town.gd` (the gate, `UNBAR_SECS`), `main.gd unbar_due` |

The pattern every one follows, and every idea below follows too:
- A BEFORE still and an AFTER still, laid over the town's recorded look (as `town_stairs.gd` lays its rubble), and the tiles
  they stand on opened or shut in the walk grid.
- A short FILM the first time only, played as he comes near or as he arrives, his hands off him while it plays if it is long.
- ONE FLAG in the save that says it has happened (as `cage_up`, `morning`, `caved`).
- At most ONE LINE of words, once.

## 2. WHAT THE CITY TOWN HOLDS TODAY

The camp inside Vellum's gate (`godot/assets/camp/layout.json`, `godot/scripts/town.gd` with `camp`; the art's layout
`src/art/hub2_camp.ts`): the yard just inside the city's broken gate where the siege's survivors camp, at dusk, 20 tiles by 18.
His town from floor 10 on.

- THE CITY GATE, held, on the left: he comes in through it from floor 10 (the Fen), and it leads nowhere back. It is drawn as the
  camp keeps it: the city's slate-blue banner with its cream book, the ink scrubbed off the arms, the dome's shard pulled out
  (`src/art/floor11.ts cityGate(k, held)`). The other look, the Order's black banner and a shard glowing pink, is floor 11's.
- THE WAYPOINT at the gate's mouth; THE WAY ON into the city (drawn as a waypoint) to floor 11.
- THE ARMOURER at his field forge on its cart, THE MYSTIC at the painted caravan, THE WORDSMITH in his ring of stones, THE
  STRANGER in the gatehouse's shadow, THE STASH.
- THE FIRE and three logs, the porter, the goodwife and the baker sat on them talking: floor 11's Hushed with their voices back.
  His pick for them (22 Oct 2026): “No, they keep to themselves”.
- Tents, bedrolls, crates, sacks, hay, braziers, lamps, washing and paper lanterns on the house fronts. The cart barricade,
  hauled aside down the street off to the right.
- THE ONE MOMENT TODAY: the armourer's clapper quest (`godot/scripts/act2/quest1115.gd`): brought the clapper, he hangs it in the
  camp's bell by his forge and it rings.

THE COMING LAYOUT (build/clear-the-city-town, 424604b6, off until his yes), taken as the one these ideas are placed in: the fire
and its three logs two tiles toward the eye; the brazier by the ring moved to its north; the stash up into the open at (30, 27);
the way on out of the narrow street to the yard's open corner by the street's mouth, (33.5, 23); the houses toward the eye
standing whole, seen through round him. Its point, in his words of 3 Dec 2026, by 21:15: “Also it's kind of hard to get around in
the city town.  Just a lot of stuff in the way and you can't get between the guy on the log and the mystic's shop”. So NOTHING
BELOW PUTS NEW THINGS IN THE OPEN YARD: what is added goes on the house fronts, in the gatehouse, or in the streets off it.

## 3. ACT 2'S STORY, AS THE GAME HAS IT

- Vellum is under the Hush. The Silent Order has stolen the city's voices and bottles them in jars, has torn the clappers out of
  every bell, and binds the city's words into a book in the Great Library.
- Floor 10's win: "The siege is broken." He comes in through the city gate to the survivors' camp.
- 11 the Gate Ward, the Crier. 12 the Undercity, the sewers, the Rat King. 13 the Millrace, its fields and mill, the Palimpsest.
  14 the House of Quiet, its wards, the Physician. 15 the Great Library, the Censor. A Muffled Bell on every floor.
- The mystic's quest: the Crier's voice in a jar (12), then the three unstruck pages (13, 14, 15) to wipe away the Censor's ink.
  The armourer's: the clapper, hung in the camp's bell.
- Floor 15's win: "The stolen words fly home. High above, the gates of the High City swing shut." He goes home to the camp, and
  from there only the waypoint takes him up to floor 16, the Swan Gardens, "on up the hill". His words, 4 Dec 2026: “There's no
  way to get to the high city from town after you've defeated level 15”.
- His rule for the ways between floors (22 Oct 2026, 11:21): “Then have exits that lead to the next zone in a natural way as
  opposed to just a waypoint being plopped down.”

## 4. THE EIGHT MOMENTS

Sizes: SMALL is a still swapped by a saved flag (as the blocked stairs); MEDIUM adds a first-time film and its sounds (as the
cage); LARGE also opens new ground in the camp's layout and its recorded look. Every line of words is a stand-in for the Story
lane to write.

### Moment 1. THE GATE DROPS BEHIND HIM (PICK)
- WHEN: his first time into the camp, from floor 10.
- WHAT HE SEES: he comes in under the gatehouse's portcullis, raised. A few steps in, it crashes down behind him, and the bar is
  run across. From then on it stands down, as today. One line: "The gate falls shut behind you. The camp is yours now."
- STORY: the siege is broken and the survivors shut the city behind him. The mountain is behind him for good, as the crumbled
  stairs put floor 1 behind him: from here the waypoint is his way back. It tells him, without a word more, that this is his
  town now.
- ART: the gatehouse with its portcullis raised (a still), and its drop (a film of about 1 s: the drop, a bounce, dust).
- BUILD: MEDIUM-SMALL. A flag in the save; the film begun as he crosses a line a few tiles in; the screen kicked as it lands
  (as the cage's landing). The gate's tiles are already shut.

### Moment 2. THE CARTS HAULED OPEN
- WHEN: the first time he comes within about 5 tiles of the way on, before he has gone to floor 11.
- WHAT HE SEES: the cart barricade stands across the mouth of the street off to the right, wedged and roped. As he comes near,
  the ropes are cut and the carts roll back and tip aside to where they lie today. The way on lights only then. Line: "The carts
  are hauled aside. The way into the city is open."
- STORY: the camp kept the Hushed out with those carts. Opening them is the camp sending him into the city.
- ART: the barricade across the street's mouth exists (where it stood before it was hauled aside); the film of it rolling aside
  is new.
- BUILD: MEDIUM. The barricade's tiles shut until the film; the way on asleep until it ends.
- A NOTE: it could also take the place of the way on drawn as a waypoint, which he called “super awkward” (3 Dec, by 21:17):
  the open street mouth itself would be the way on. That is his call, not this one's.

### Moment 3. THE ORDER'S BANNER COMES DOWN (PICK)
- WHEN: the Crier (floor 11) beaten; the next time he is in the camp.
- WHAT HE SEES: until then the gatehouse still flies the Silent Order's black banner, the city's arms inked over, and a shard of
  the dome glows pink in the right tower: the camp holds the yard, but nobody has dared climb up there. After the Crier falls,
  the black banner is torn down (it drops, fluttering, a short film), the city's slate-blue banner with its cream book is up in
  its place, and the shard's pink light goes out. One line: "The Order's banner is down. Vellum flies its own colours."
- STORY: the Gate Ward is free. The first of the city given back, shown where he comes in every time.
- ART: BOTH STILLS EXIST already: floor 11's gate and the camp's held gate are the same gate (`src/art/floor11.ts cityGate`,
  `held` false and true). New: only the banner's fall, about a second, and optional.
- BUILD: SMALL. The gate cut out of the camp's recorded look as a picture of its own, the right one shown by floors cleared.
  Pink before and none after keeps his rule: pink glows are the enemy's.

### Moment 4. WATER IN THE CAMP
- WHEN: the Rat King (floor 12) beaten.
- WHAT HE SEES: a stone spout on a house front at the back of the yard, its trough cracked and dry. After, it coughs, spits brown
  water, then runs clear into the trough, and keeps running.
- STORY: the Rat King's nest choked the sluices (floor 12's floods and sluice bells). The water comes back to the city.
- ART: the spout and trough, dry (a still); running (a loop of a few frames); the first gush (a short film).
- BUILD: SMALL. On a house front, so nothing new stands in the yard.

### Moment 5. THE BREAD OVEN LIT
- WHEN: the Palimpsest (floor 13) beaten.
- WHAT HE SEES: a clay oven built against a house front by the tents, cold. After, fire in its mouth, smoke from its flue, loaves
  cooling on a board beside it.
- STORY: the mill on the Millrace turns again, and flour reaches the camp. The baker by the fire has bread to bake.
- ART: the oven cold, and lit (its fire a loop, its smoke), the board of loaves.
- BUILD: SMALL. Against a front, as 4.

### Moment 6. THE SHUTTERS THROWN OPEN
- WHEN: the Physician (floor 14) beaten.
- WHAT HE SEES: round the yard some of the house fronts have stood shuttered and dark since the Hush. As he comes in after the
  Physician falls, the shutters are thrown open one after another round the yard and lamplight comes on behind them.
- STORY: the Physician kept the Hushed in his wards. Freed, they come home to their own houses round the gate.
- ART: shutters for the windows of the fronts round the yard, shut (stills); their opening (a short film each, played in turn).
- BUILD: MEDIUM. Many small pictures laid over the recorded look, and the houses toward the eye are wall pieces seen through in
  the coming layout.

### Moment 7. THE WORDS FLY HOME (PICK, WITH 8)
- WHEN: the Censor (floor 15) beaten; as he comes into the camp after it.
- WHAT HE SEES: the line he already gets, "The stolen words fly home...", shown. Letters of light stream in over the roofs from
  the library's side of the city. They pour down into the houses' windows and chimneys, swirl once round the wordsmith's ring
  (it flares, as it did when it was lit), and the last of them sweep to the back of the yard to the stair of moment 8. The camp's
  bell rings by itself if it is hung. About 5 s; his hands off him while it plays.
- STORY: the book of stolen words burst in the Censor's hall. This is the city getting its words back, seen from home.
- COLOUR: the words are the city's, given back, so they glow cyan, his colour for a friend. (The Censor's book shows them pink
  going pale as they leave it; by the time they reach the camp they are cyan.)
- ART: the letters' flight over the camp (the ring's swirling letters, `assets/town/ring_fx`, are a start for their look).
- BUILD: MEDIUM. A film over the place, as the ring's moments are; a flag in the save.

### Moment 8. THE STAIR UP THE HILL UNCHAINED (PICK)
- WHEN: from his first time in the camp it is there, chained; the Censor (floor 15) beaten, it opens.
- WHAT HE SEES: an opening in the back row of houses, between the tents and the mystic's caravan, with steps going up the hill
  (up the screen, away from the eye). Until floor 15 it is shut by the Silent Order's black chains and a seal glowing pink; once a
  visit, as he comes near: "The hill stair is chained. The Order's seal holds it." Then the last of moment 7's words strike the
  seal, its pink goes pale and it cracks, and the chains fall. Walking up the steps takes him to floor 16, the Swan Gardens. The
  waypoint still goes there too.
- STORY: the Order held the city's one stair up to the High City. With its book burst, its seal fails. Above, the High City
  shuts its own gates against him (the line he is already told), so the way up stops at its gardens: floor 16.
- WHY: it is the act's "the gate opening" moment, and it answers his words of 4 Dec, “There's no way to get to the high city
  from town after you've defeated level 15”, with a real way out of town, his rule of 22 Oct: “exits that lead to the next zone
  in a natural way as opposed to just a waypoint being plopped down.”
- ART: the stair's mouth in the back row with its first steps; the chains and the seal (a still); the seal breaking and the
  chains falling (a film of about 2 s); the open stair (a still).
- BUILD: LARGE. A two-tile opening in the back row of houses, in the layout and in the recorded look (as the cleared town
  re-records its look); its tiles shut until the flag; its top step a way on to floor 16, as floor 10's way on is to the camp.
  The tents or sacks there may move a tile, as the cleared town already moves things.

## 5. MY PICKS TO DO FIRST

1. MOMENT 3, the banner (SMALL, the art already exists): the first win of the act shown at home, every visit after.
2. MOMENT 1, the gate drops behind him (MEDIUM-SMALL): the act's first moment, the city town's match for the crumbling stairs.
3. MOMENTS 7 AND 8 TOGETHER, the words come home and break the chains on the hill stair (MEDIUM and LARGE): the act's ending
   shown in town, and a real way to the High City. The biggest piece of work, and the one that answers what he found on 4 Dec.

Left for later, in this order: 4 (water), 5 (bread), 2 (the carts), 6 (the shutters).

FOR HIM TO DECIDE (each a tap, when he picks): which moments to do; whether the hill stair's spot is the back of the yard (my
pick) or elsewhere; whether the three by the fire should look up at the words in moment 7 (his pick of 22 Oct keeps them to
themselves, so as written they go on talking).

Floors 16 to 20 (the High City, the camp still his town) could have their own later: the songbird mended, the Quiet Tower seen
lit from the camp. Not written here.
