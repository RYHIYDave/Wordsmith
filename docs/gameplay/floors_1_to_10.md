# FLOORS 1 TO 10 BROUGHT UP TO FLOOR 9'S FUN: THE PLAN (nothing built)

The card: `bring-floors-1-to-10-up-to-floor-9s-fun` (the work queue). Lane: Design; then Build, with Art, Story and Sound where a
card below names them. Written by the Design agent, 2 Dec 2026, from the Godot game as it stands on `main` at 87afa39a. Nothing of
the game was run: this is the floors' own files read (`godot/assets/floor<N>/layout.json`, `monsters.json`, `holds.json`,
`land.json`; the remade floors 1, 7, 8 and 10 as `main.gd LEVELS2` has them on, `floor<N>v2/`), their map-makers
(`src/game/dungeon.ts`, `act1_layout.ts`, `f9_lairs.ts`, `levels2.ts`), `godot/README.md` and the gameplay papers, and a small
model of a run worked from them (how, at the end).

His words, as the card gives them:

> “okay.  i think thats all my thoughts on the first 10 levels.  floor 9 is the gold standard.  lets try to move things toward that level of fun.  i dont know how, and it doesnt need to be figured out today, but thats the goal.”

> “Level 9 is absolutely the best level.  It's really big, the mini-bosses and their areas are awesome.  The boss fight with the deer is really good too with the shrinking circle.”

> “Levels don't all need mini-bosses.  I just like being in the levels for a while and getting a feel for them.  XP might have to be adjusted if we're in levels for more time.”

Of the quarry, 30 Nov:

> “The quarry is way too small of a level.  You aren’t in it long enough.  I could say that about most levels besides maybe the first because your power is still pretty low.”

And once before, 17 Oct, as the map-maker keeps them (`act1_layout.ts`, over `CHAIN`): “The levels are very short in 6-7 so far”;
“8-10 need to be significantly longer as well”.

THE SHORT OF IT
- Floor 9 is not fun because of one trick. Measured, it is **twice the floor**: twice the ground of the other outdoor floors, about
  twice the packs (52 against 24 to 34) and about twice the monsters, its open areas two to three times as wide, and half its wood
  off the straight way, so he roams. Modelled for the floor's test hero, it takes **about 17 minutes; every other floor of the
  ten takes 9 to 10**. Then it has **two places of its own** (the chieftain's camp, the wolf's glade), each with a boss and a
  ward-stone piece that sends him there, and **a boss fight whose ground changes** (the wood closing in three times).
- What it does NOT have more of: quiet. A tenth of its ground is out of sight of every pack, as on most floors, and a fight comes
  every five seconds of walking, as on most. Nor more kinds of monster. The feel he names, “being in the levels for a while”, is
  room and time, not emptiness.
- THE PROPOSAL: every floor but the first made **about half as big again** (the quarry nearly twice), so each takes 13 to 15
  minutes at its test hero: most of the way to floor 9, inside the rulebook's “ten to fifteen minutes”. A place of its own where a
  floor has none (the quarry, the Ledge Road's lookouts, the Prison's cell row and the diggers' breach; not a mini-boss each). Three
  more bosses given a fight with a shape, once their tuning is done. And **the floor's experience held** as it grows, so the hero
  level per floor stays true.
- Nine cards, floor by floor, the quarry first. Three questions for him at the end.

---

## 1. WHAT MAKES FLOOR 9 FUN, MEASURED

THE HOLLOW WOOD, the Pinewood, Level 9 (`assets/floor9/`, laid by the map-maker's `planMassive`: `A1_OPEN.pine`, 76 by 34; its
side areas by `f9_lairs.ts`).

**Size.**
- 4,126 tiles he can walk on, on a map 187 by 142. The other outdoor floors: 1,653 (the Ledge Road) to 2,168 (Echo Canyon); the
  Prison's: 2,595 to 3,534. The outdoor floors are not all ground he could fill (the Ledge Road's drop, the Fen's water), so the
  fairer comparison is what he walks, below.
- Its open areas are **10 to 14 tiles across their half-widths** (the clearings, `sizer('pine')`), against 7 to 10 in the quarry,
  4.5 to 6.5 in the canyon, 3.4 to 4.6 on the ledge and 3 to 5.5 in the fen. A fight there has room to move in; packs are met from
  the side, not only head on.
- **The straight way from where he comes in to the Stag is short: 132 tiles** (floor 6's is 90, floor 7's 262). But **the walk
  that clears the floor is 1,266 tiles** (to within six steps of every pack and back, then on to the boss), **the longest of the ten
  by half** (the next, floor 1, 914; the quarry 540; the Ledge Road 320).
- **Half the wood (52%) lies more than 12 tiles off that straight way.** He goes out into it and comes back. The Ledge Road: 1%
  (a trail); Echo Canyon 19%; the Fen 21%; the quarry 39%.

**Time in it** (the model, at the floor's test hero, level 13; how, at the end):

| | walking | fights | stronghold | boss | in all |
|---|---|---|---|---|---|
| Floor 9 | 6.0 min | 8.5 | 1.3 | 1.1 | **about 17 min** |
| The other nine | 1.5 to 4.3 | 3.7 to 5.4 | 0 to 2.7 | 0.3 to 1.9 | **8.6 to 10.3 min** |

He plays over the test hero (he was 17 coming in, `levels_and_experience.md`), so his own times are shorter; the ratio is what
holds: **floor 9 is 1.7 to 2 times as long as any other floor of the ten.**

**Monsters and packs.**
- 347 monsters besides the Stag, in 52 packs; 36,129 life in all (floors 6, 8 and 10: 11,940 to 19,469).
- Ten kinds, as on floors 3 to 5 and 10: its own two (the fog wolves' pack strike, the twisted deer's bramble charge) and the cult's
  (dagger cultists, chanters, firepot throwers, cultists, mini fleshmancers, guardians). Its biggest kind is 37% of it (the wolves),
  as the quarry's golems are 36% of the quarry. **So floor 9 is not more varied in kind; it has more of everything.**
- 17 named or rare (leaders, guardians, the side bosses), as Echo Canyon; the quarry has 4.

**Places of their own.**
- THE TROLL CHIEFTAIN'S CAMP (the lair: grown to a boss's room, `LAIR9` 8 by 7; barricades, skull poles, palisade, fire, his
  seat) and THE MIST WOLF'S GLADE (the side area: moonbeam, standing stones, white dead trees, mist), each walked into along its
  own way off the main path, each dressed to its boss (his words of 13 Nov in `f9_lairs.ts`).
- **A reason to go**: each side boss and the Stag carries a piece of the ward-stone (DEFEAT, ticked as each falls: `quest610`).
  The quest sends him to the corners.
- Their fights are short today (about 18 s and 15 s: `bosses_and_barrier.md` part h, “made as elites”). So it is the **places**
  that carry them, as he said: “the mini-bosses and their areas”.
- And the cult's stronghold (its yard, the altar, five waves in the hall), as on floors 6 to 10.

**The boss fight's shape.** The Hollow Stag bounds round his clearing (10 by 9), stares, gores, charges, bellows up wolves; and at
three quarters, half and a quarter of his life **THE WOOD CLOSES IN**: the new edge marked, roots and thorny trunks bursting up,
whoever is caught thrown in, the clearing smaller each time until he dies (`stag.gd`). The ground itself changes in three steps:
the fight has a beginning, a middle and an end you can see.

**Quiet stretches.** Few, as everywhere: 11% of its ground is out of sight (9 tiles) of every pack (the other floors 6% to 36%; the
Fen the most, its water's edges); about 5 seconds of walking from one fight to the next (the others 2 to 6; the Ledge Road the
least, 2). **Not what sets it apart.**

**So, what to carry to the other floors:** (1) time, by more ground and more packs, in wider places; (2) ground off the straight
way, to roam; (3) a place of its own with a reason to go there (not always a boss); (4) a boss fight whose ground or shape changes
as it goes.

---

## 2. FLOORS 1 TO 10 AGAINST FLOOR 9

Each floor as the Godot game lays it today (seed 1). "Walk to clear": tiles walked to come within six steps of every pack and back,
then to the boss. "Off the way": the share of his ground more than 12 tiles from the straight way. "Minutes": the model, at the
floor's test hero.

| Floor | Ground (tiles) | Straight way | Walk to clear | Off the way | Packs | Monsters | Kinds | Named or rare | Strongholds | Places of its own | Boss fight's shape | Walk between fights | Minutes | Of floor 9's time |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 Warden's Tomb (remade) | 2,832 | 230 | 914 | 45% | 33 | 98 | 5 | 3 | 0 | side crypt, the fallen wordsmith, two guardians' lairs, a vault | the gate falls; the lockdown's bars; his dead | 6 s | 8.6 | 51% |
| 2 Headsman's Yard | 3,534 | 120 | 714 | 65% | 30 | 187 | 7 | 6 | 0 | the sealed vault | none: open yard | 5 s | 9.2 | 54% |
| 3 Chained One's Pit | 2,595 | 209 | 821 | 26% | 30 | 162 | 10 | 7 | 0 | **the Stoker's arena and the furnace** | his chains break twice, faster each time | 6 s | 9.6 | 57% |
| 4 Ossuary | 3,193 | 231 | 739 | 31% | 31 | 197 | 11 | 10 | 0 | lever gates, a room that locks | bone beasts burst out at each fifth | 5 s | 9.3 | 55% |
| 5 Fleshmancer's Lair | 2,915 | 263 | 601 | 14% | 32 | 177 | 12 | 11 | 0 | **the temple door and its two keybearers** | his heaps, his going under | 4 s | 9.5 | 56% |
| 6 Quarry | 2,162 | **90** | 540 | 39% | **24** | 143 | 7 | **4** | 1 | none | tears itself out of the wall | 5 s | 8.8 | 52% |
| 7 Ledge Road (remade) | 1,653 | 262 | **320** | **1%** | 34 | 181 | 8 | 14 | 2 | two side ledges; the eyrie's scene | the eclipse; the drop at her back | **2 s** | 10.1 | 60% |
| 8 Echo Canyon (remade) | 2,168 | 254 | 502 | 19% | 26 | 139 | 7 | 17 | 1 | side cave; high and low way; two lairs | his copies; the shout off the walls | 4 s | 9.8 | 58% |
| **9 Hollow Wood** | **4,126** | 132 | **1,266** | **52%** | **52** | **347** | 10 | 17 | 1 | **the chieftain's camp; the wolf's glade** | **the wood closes in three times** | 5 s | **16.9** | 100% |
| 10 Sunken Fen (remade) | 1,745 | 204 | 518 | 21% | 24 | 146 | 10 | 13 | 2 | the second way; the sunken shrine | **three phases on his stone; the pillars** | 5 s | 10.3 | 61% |

(The Prison's "ground" counts its rooms' and corridors' floor; the outdoor floors' leaves out the drop and the water. Compare the
minutes and the walk to clear, not the ground, across the two.)

### Floor by floor, in a few lines

- **1, THE WARDEN'S TOMB.** Lacks: nothing he named. Short in minutes, but he is weakest here, so it feels longer (“besides maybe the
  first because your power is still pretty low”), and the remake already gave it more fights and a side crypt. Does well: the
  longest walk to clear but floor 9's, its doors and lairs, the first quest, the Warden's gate and bars. **Leave it.**
- **2, THE HEADSMAN'S YARD.** Lacks: time (54%); the Headsman is only 120 tiles from where he comes in, the shortest way of the
  Prison; no place of its own beyond a sealed vault; a boss fight in an open yard with no shape. Does well: the most ground off the
  way (65%) in its courtyards and blocks, the night sky, its traps.
- **3, THE CHAINED ONE'S PIT.** Lacks: time (57%). Does well: a place of its own already (the Stoker in his arena, the furnace and the
  crank, the armourer's quest), and a boss who changes as his chains break. **Bigger only.**
- **4, THE OSSUARY.** Lacks: time (55%); no place of its own (gates and a locking room are mechanisms, not places); a boss whose
  ground does not change. Does well: eleven kinds, ten named or rare, the lever gates.
- **5, THE FLESHMANCER'S LAIR.** Lacks: time (56%); little off the way (14%). Does well: a place of its own already (the temple door and
  the two keybearers, mini-bosses with keys: floor 9's pattern), twelve kinds, a lair boss. **Bigger only.**
- **6, THE QUARRY.** Lacks the most: the shortest straight way of all (90 tiles), the fewest packs (24), four named or rare in all,
  no place of its own; 52% of floor 9's time. His words name it. Does well: the open pits he asked for, its own golems and rubblings,
  a boss who tears himself out of the wall (a fight with a shape; his look and his danger are on the queue already).
- **7, THE LEDGE ROAD.** Lacks: room. It is a trail (1% off the way, the shortest walk to clear, 320 tiles), and the densest floor of
  the ten: a fight every 2 seconds of walking. It has its fights (181 monsters, two strongholds) but no room to breathe or roam.
  Does well: the view, the two side ledges, the eyrie's scene, a Queen whose fight has a shape (the eclipse, the edge).
- **8, ECHO CANYON.** Lacks: time (58%). Does well: since its remake a side cave, a high and a low way, two lairs, seventeen named or
  rare, a stronghold; the Cantor's echoes. Its fight has patterns but its ground does not change.
- **10, THE SUNKEN FEN.** Lacks: time (61%). Does well: the act's finale already has the biggest shape of all (his stone, three
  phases, the pillars and the ward-stone pieces set), two strongholds, a second way and a shrine. **Bigger only.**

---

## 3. THE PROPOSAL, FLOOR BY FLOOR

### The aim

- **13 to 15 minutes a floor at its test hero** (the model): about four fifths of floor 9's time, and inside the rulebook's third
  pillar, “Ten to fifteen minutes on a phone, then town.” Floor 9 stays as it is (about 17: the act's high point, the one floor
  a little past fifteen). Floor 1 stays as it is.
- That is **half as much again** of everything (ground, the walk to clear, packs) on floors 2 to 5, 7, 8 and 10, and **nearly
  twice** on the quarry. Modelled: half as much again takes floors 2 to 10 from 9 to 10 minutes to 13.5; the quarry's
  1.85 takes it to 14.
- **More ground before more monsters**: the bigger floors' new packs are spread over new ground (wider areas, more of them, ways off
  the straight one), so the time between fights stays about 4 to 6 seconds; the Ledge Road gets more ground than packs.
- **No floor gets more monsters than floor 9 has today (347)**, so a phone that runs floor 9 runs every one of them (floor 4, the
  most, goes from 197 to about 295).
- **A place of its own where a floor has none**, with a reason to go there (a chest, a piece of a quest, a champion): the quarry, the
  Ledge Road, the Headsman's Yard, the Ossuary. Not a mini-boss each: “Levels don't all need mini-bosses.”
- **A boss fight with a shape** for the three bosses whose ground never changes and who need it most: the Headsman, the
  Amalgamation, the Cantor. After each one's tuning (`bosses_and_barrier.md` part h's order), never before.
- **The levers already exist**: the outdoor floors' sizes are single numbers of the map-maker (`A1_OPEN.quarry` 48 by 23, against
  the Pinewood's 76 by 34; `CHAIN`: the Ledge Road 15 legs, the canyon 14, the Fen 16), the Prison's are the main path's rooms
  (`PATH_MIN` 11 to `PATH_MAX` 15), the map's largest span (`SPAN_MAX` 160: floor 5 is 159 already, so it must grow) and the monster
  budget (`monsterBudget`: 120 + 8 a floor). The remake's way stands as the pattern: each floor laid anew beside the old
  (`assets/floor<N>v3/` and its look), a switch picking it, **off until his yes to its pictures** (PICTURES FIRST).

### The experience: held as the floors grow

The hero level per floor and experience by the gap (`levels_and_experience.md`, its `XP_BY_LEVEL`) keep a hero near his floor's band
by themselves, but that paper says it plainly: “Only a big change (a floor worth twice as much) wants this page looked at again.”
Half as much again on nine floors is near that. Left alone, a hero who plays each floor once would climb half again as fast, sit
over his band's top through most of each floor, and see his pay cut by a third or more while playing as meant. So:

- **THE FLOOR'S PAY HELD**: each floor made bigger has its kills pay (its old kills' pay ÷ its new kills' pay) × 1.15. Its monsters
  then pay 15% more than today's for the longer stay (a reward for being there longer, not a jump in level), and the bands stay true.
- Worked: half as much again, a kill pays 0.77 of today; the quarry at 1.85, 0.62. The strongholds' waves and the bosses as now (they
  do not grow).
- Today, played once, floors 1 to 10 pay 66,234 against the 47,385 that the climb from level 1 to the floor 11 hero's 16 takes:
  1.4 times, which the band rule trims to within a level (that paper, part c). The eight floors that grow pay 34,856 for their
  monsters today. Held at 1.15, about 5,200 more in all: under a level by floor 10 (a level there is 7,695), which the band rule
  takes. Not held, about 18,800 more: two levels and more by floor 10, and the band rule cutting his pay late in every floor.
- Floor 9 is not changed: it already pays 1.2 times its band's climb (13 to 15).

### The cards, in his order: time first, then places, then the bosses' shapes

Each card for the queue: title, lane, effort, what it is. Every card ends with pictures of the floor to him for his yes before it
goes live (PICTURES FIRST); its check is only its own floor (this paper's measures reach their targets, its pay is held, its look is
recorded, one playthrough), as CLAUDE.md asks.

**Card 1. Hold each floor's experience as the floors grow.** Lane: Design, then Build. Effort: low.
A switch beside `XP_BY_LEVEL` in `loot.gd`: a remade floor's kills pay (old pay ÷ new pay) × 1.15, its factor written with the floor
when it is laid (so it is right however big the floor came out). Strongholds, bosses, the Bells and endless untouched. Comes in with
the first bigger floor, not after. Check: a hero who plays each remade floor once comes into the next within its band.

**Card 2. THE QUARRY, nearly twice as big, with the carvers' floor.** Lane: Design, Build, Art, Story. Effort: high.
*This is the queued card `make-the-quarry-bigger-so-he-stays-in-levels-lon` (design, xhigh) made concrete: its numbers go there; it
is not a second card.*
- Bigger: `A1_OPEN.quarry` from 48 by 23 to about 66 by 31 (1.85 times the ground: about 4,000 tiles, floor 9's), its pits as wide as
  they are (7 to 10); packs from 24 to about 40, monsters from 143 to about 260; named or rare from 4 to about 12 (a pack's leader on
  every third pit). The straight way from 90 tiles to 150 or more (the boss on the far side of the cut, not round the corner).
- **THE CARVERS' FLOOR**, its place of its own: a side pit off the main way where the cult cuts its golems out of the rock. Half-cut
  golems standing in the walls that wake as he comes (golems and rubblings), the foreman golem (a champion of the quarry's own) at
  its back, a chest. A reason to go: the foreman carries the floor's word, and the Unfinished is the same work, unfinished: the
  place tells his story. Not a mini-boss fight of its own (his words: not needed); a champion's pack in a place dressed for it.
- With the queued boss cards (`redraw-the-stone-quarry-boss-he-looks-bad`, `make-the-stone-quarry-boss-able-to-actually-kill`): the
  bigger floor does not wait for them, nor they for it.
- Model: about 14 minutes (from 8.8). Art: the carvers' floor's pieces (half-cut golems in the rock, scaffolds, chisels, the
  foreman's mark), pictures first. Story: its name and the line on coming in. Sound: the chisels' ring in the pit (a loop), if the
  sound lane has one.

**Card 3. THE LEDGE ROAD, longer, with lookouts.** Lane: Build, Art. Effort: medium.
- More road: `CHAIN.ledge` from 15 legs to about 22, the trail's packs half as many again (181 to about 270), the two side ledges and
  the two strongholds as they are.
- **THE LOOKOUTS**, at three of the trail's turns: a wider ledge with no pack on it, the sky opening (his own pick of 13 Oct, “Mostly
  one way, views at turns (Recommended)”), a chest or a shrine of flasks. The only floor whose new ground is mostly quiet: it is the
  densest today (a fight every 2 seconds of walking), and the lookouts are its breaths.
- Model: about 13.5 minutes (from 10.1). Art: the lookouts' dressing, the sky at each; pictures first.

**Card 4. ECHO CANYON, longer.** Lane: Build. Effort: medium.
`CHAIN.canyon` from 14 to about 21, its packs half as many again (139 to about 210), a second hollow with a champion's pack where the
canyon turns across, the side cave, the high and low way, the lairs and the stronghold as they are. Model: about 13.5 minutes (from
9.8). Art: none new (the canyon's own pieces); its look recorded again, pictures first.

**Card 5. THE SUNKEN FEN, longer.** Lane: Build. Effort: medium.
`CHAIN.fen` from 16 to about 23, its islands' packs half as many again (146 to about 220), the second way and the shrine as they are;
the Colossus's stone, its jetty and his fight untouched. Model: about 13.5 minutes (from 10.3). Art: none new; pictures first.

**Card 6. THE HEADSMAN'S YARD, longer, with the cell row.** Lane: Design, Build, Art, Story. Effort: high.
- Bigger: more courtyards and blocks between the gaoler's house and the yard, the walk to clear half as much again (714 to about
  1,070), packs from 30 to about 45; the Headsman's yard at the far end of the grounds (from 120 tiles to about 220).
- **THE CELL ROW**, its place of its own: a long hall of cells, each a small room with its door (the Crypt's own change to its floors,
  his words in the rulebook: “Small rooms each with a door.”), the doors swinging open as he passes and their prisoners (skeletons,
  shades) spilling out in twos and threes; the turnkey (a skeleton champion's pack) at its end with the key of the sealed vault, so
  the vault is opened by the key as well as by POWER. Not a mini-boss.
- Model: about 13.5 minutes (from 9.2). Art: the cell row's look (the cells were promised him “as pictures first” in the rulebook).
  Story: the turnkey's name. The floor's own map-maker (`grounds_way.ts`, `yard.ts`) carries this, so Build is more than a number.

**Card 7. THE CHAINED ONE'S PIT AND THE FLESHMANCER'S LAIR, longer.** Lane: Build. Effort: medium.
Both already have their place of their own (the Stoker's arena; the temple door and the keybearers). Their main path's rooms half as
many again (`PATH_MIN`/`PATH_MAX` by floor), their monster budget half as much again, `SPAN_MAX` raised to fit (floor 5 is 159 of 160
today); more side branches on floor 5 (only 14% of it off the way). Model: about 13.5 minutes each (from 9.6 and 9.5). Art: none
new; pictures first.

**Card 8. THE OSSUARY, longer, with the diggers' breach.** Lane: Design, Build, Art. Effort: high.
- Bigger as card 7 (rooms, budget, span).
- **THE DIGGERS' BREACH**, its place of its own: where the cult's miners broke into the buried chapel (the rulebook's floor 4, “about
  half dirt and rock, with discarded, rusted mining gear”): a side gallery of raw rock, rusted carts and picks, a mini fleshmancer at
  work raising the dead out of a bone heap with his dagger cultists round him, a chest. A reason to go: what he raises comes on to the
  main path until he is stopped (the gallery's bones spent when he falls).
- Model: about 13.5 minutes (from 9.3). Art: the gallery's pieces; pictures first.

**Card 9. Three bosses given a fight with a shape: the Headsman, the Amalgamation, the Cantor.** Lane: Design first (one paper),
then Build, Art, Sound. Effort: high. After each boss's own tuning (part h's order: the Headsman second, the Amalgamation third, the
Cantor in the act's six); never a shape on a boss not yet tuned.
The Stag's shape is his clearing closing in; these must be their own, not copies. To be designed in that paper, as first ideas only:
- THE HEADSMAN: THE BELL. The yard's great bell (it stands there today) tolls at two thirds and a third of his life; at each toll the
  yard's gates slam and a ring of the gallows' trapdoors in the yard's floor drops open for a few seconds (step off them), then shuts.
  His quick profile kept; the yard is the danger, not more life.
- THE AMALGAMATION: THE FLOOR GIVES. At each fifth of its life (when a bone beast bursts out today) a part of the chapel's floor caves
  into the bone pit below, the hall's ground smaller and broken into islands as it goes. A giant's fight on less and less ground.
- THE CANTOR: THE CHOIR. At half his life his choir (chanters) takes the canyon's ledges above, singing; while they sing his copies
  come two at a time. Struck down (a Lunge up onto a ledge, a ranged blow), each is one voice less. The fight changes from dodging to
  choosing.
Sound: each shape's sound (the bell, the floor caving, the choir). Art: what each lays on the floor or raises. PICTURES FIRST, films
to him.

**Not a card now: floor 1.** He named it as the one that is not too small; its remake already added fights and a side crypt. Look
again once the others are in, by the same measures.

### Who is needed where

| Card | Design | Build | Art | Story | Sound |
|---|---|---|---|---|---|
| 1 The pay held | the rule (here) | yes | | | |
| 2 The quarry, the carvers' floor | the place's plan | yes | the carvers' floor | its name, a line | the chisels (if wanted) |
| 3 The Ledge Road, the lookouts | | yes | the lookouts, the sky | | |
| 4 Echo Canyon | | yes | its look recorded | | |
| 5 The Sunken Fen | | yes | its look recorded | | |
| 6 The Headsman's Yard, the cell row | the row's plan | yes, its own map-maker | the cell row | the turnkey | |
| 7 Floors 3 and 5 | | yes | their looks recorded | | |
| 8 The Ossuary, the diggers' breach | the place's plan | yes | the gallery | | |
| 9 Three bosses' shapes | the paper | yes | what each raises | | the bell, the floor, the choir |

### The order, and why

1. **Card 1 with card 2**: the quarry is the floor he named and the furthest behind; the pay comes in with it.
2. **Cards 3, 4, 5**: the rest of the descent, floor 9's own act; one number each in the map-maker, so cheap, and his words of 17 Oct
   asked it of them.
3. **Cards 6, 7, 8**: the Prison; more Build, two new places.
4. **Card 9**: the bosses' shapes, each as its tuning finishes.

---

## 4. THE CHOICES FOR HIM

Three questions, each a pop-up, our pick first.

1. "Floor 9 takes about twice as long as the other floors. How long should the others be?"
   - **Most of the way: 13 to 15 minutes each, floor 9 still the biggest (Recommended)**
   - As long as floor 9 (about 17 minutes; your rulebook's 10 to 15 minutes a floor changes)
   - Only the quarry for now
2. "Bigger floors pay more experience. Keep the levels per floor as they are, each kill paying a little less (the floor pays 15% more
   than today, not half again)?"
   - **Yes, keep the levels per floor (Recommended)**
   - Pay in full for the bigger floors (two levels and more higher by floor 10; the level rule then cuts the pay late in each floor)
3. "Give three more bosses a fight that changes as it goes, like the Stag's shrinking wood: the Headsman's bell, the Ossuary's floor
   caving in, the Cantor's choir? Each after its tuning, films first."
   - **Yes, those three (Recommended)**
   - Only after the floors are bigger
   - No, the bosses as they are

His own words are always possible on all three. The places of their own (the carvers' floor, the lookouts, the cell row, the diggers'
breach) come to him as pictures with their floors, so they are not asked now.

---

## HOW IT WAS MEASURED

A short script of the floors' own files (in the Design lane's scratchpad, `floors/measure.py`, `time.py`, `xp.py`), each floor as
`files_of` picks it (LEVELS2 on: `floor1v2`, `floor7v2`, `floor8v2`, `floor10v2`):

- GROUND: the `walk` grid's tiles. STRAIGHT WAY: steps on floor tiles (`tiles` = floor, so through doors and gates) from `start` to
  `boss`. WALK TO CLEAR: the shortest paths from the start to within six steps of each pack's middle (a pack wakes whole and comes to
  him), joined, walked out and back, then on to the boss (twice the joined tiles less the straight way). OFF THE WAY: the share of the
  ground more than 12 steps from the straight way. QUIET: ground more than 9 tiles (the waking distance) from every monster.
- MINUTES: walking, the walk to clear at 4.6 tiles a second × 1.3 (winding, looking about); fights, the common monsters' life over
  twice the hero's damage a second (his sweeps take several) and the named and rare ones' over once, and 6 s a pack (closing, dodging,
  loot); a stronghold, its waves' life the same way, 8 s a wave and 20 s for the altar and the hall's ways; the boss, his fight today
  (part h's "Good fight, s"). The hero's damage a second: Build's runs (floor 2, 35; floor 6, 82), carried to the other floors by the
  monsters' own life by depth (1.0 on floor 1 to 4.15 on floor 10, read from the files), so a monster of a kind takes the same time
  on every floor. The least sure parts are the walking factor and the 6 s a pack; they move every floor alike, so the ratios
  (floor 9 against the others) hold better than the minutes.
- PAY: each floor's monsters' `xp`, its strongholds' waves' (`holds.json`) and its boss's, against the climb its band asks
  (`xp_to_next`, the hero levels of `levels_and_experience.md`).
