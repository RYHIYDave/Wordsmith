# THE BIGGER QUARRY, AND THE CARVERS' FLOOR: THE DESIGN (nothing built)

The card: `make-the-quarry-bigger-so-he-stays-in-levels-lon` (the work queue). Lane: Design; then Build, Art, Story (Sound if it
wants). It is card 2 of `docs/gameplay/floors_1_to_10.md` (branch `design/bring-floors-1-to-10-up-to-floor-9s-fun`, 47f1bd49) made
whole, and it pays as part f of `docs/gameplay/levels_and_experience.md` says (branch
`design/hold-each-floors-experience-as-the-floors-grow`, a1663a60). Written by the Design agent, 2 Dec 2026, from the game on
`main` at 87afa39a. Nothing of the game was run: the quarry's own files read (`godot/assets/floor6/`), its map-maker
(`src/game/act1_layout.ts`, `act1_mobs.ts`, `act1_dress.ts`, `art/floor6.ts`), the remade floors' way of being laid
(`src/game/levels2.ts`, `tools/godot_export.ts`, `godot/README.md`), and a small model of the new floor worked from them (how, at
the end). For Build to lay it anew as `floor6v3`, behind a switch, off until his yes to its pictures.

His words, as the card gives them:

> 30 Nov 2026: “The quarry is way too small of a level.  You aren’t in it long enough.  I could say that about most levels besides maybe the first because your power is still pretty low.”

> 1 Dec 2026: “Level 9 is absolutely the best level.  It's really big, the mini-bosses and their areas are awesome.” and “Levels don't all need mini-bosses.  I just like being in the levels for a while and getting a feel for them.”

> His picks, 2 Dec 2026, by pop-up: how long a floor, “13–15 minutes (Recommended)”; experience on the bigger floors, “Keep levels on track (Recommended)”.

> Of the quarry's boss: “The quarry boss is huge and plodding, should be slow but have a large health pool, and do crazy damage if his very slow hits connect.” and “There is no need to do anything to the quarry boss since it's getting redone”.

And what the map-maker keeps of his words for this floor (`act1_layout.ts`): 12 Oct, “I’d like the quarry and forest to be
mostly open with minimal narrow paths between open areas”; 1 Nov, of what OPEN means, “When I say open I mean one massive area with
a waypoint on one side, and the boss somewhere on the other”. The bigger quarry keeps both: it is still ONE MASSIVE GROUND, waypoint
on one side, boss on the other; it now winds.

## THE SHORT OF IT

- **THE FLOOR**: the quarry's one great pit made long and WINDING: one open ground that swings twice round two spurs of uncut rock
  (an S), never narrower than about ten tiles at a bend, so the way to the boss is long without a narrow path on it. Five stretches,
  each with its own look: the Upper Reach, the First Bend (the cult's camp), the Great Pit (the obelisk and the crane), the Second
  Bend, the Deep Reach (the great carved face and hand); then the floor's only narrow cut, THE UNFINISHED CUT, into the boss's
  terrace. Off it: the stronghold's yard, the spoil pit (the chests, as today), a quiet lookout, and the carvers' floor.
- **ITS SIZE** (the model, twelve lays): about **4,550 tiles of ground** (today 2,162; floor 9 4,126); **the straight way 145 to 167
  steps** (today 90; floor 9 132), at least 150 on the lay Build keeps; **the walk that clears it about 900 to 1,150 tiles** (today
  540; floor 9 1,266).
- **ITS MONSTERS**: **40 packs, 244 monsters** (today 24 and 143; floor 9 52 and 347): the quarry's own kinds and the cult's, more
  than half of the packs the quarry's own, as the descent's rule has it. **12 named or rare** (today 4): nine yellow packs, the
  stronghold's two guards, the carvers' foreman. No chained rare (his rule: floors 2 to 5).
- **THE CARVERS' FLOOR**: a side pit straight on past the second bend, where the cult is cutting golems out of the rock. Eight
  half-cut golems in its walls, four cut loose enough to wake and step out as he comes, four still held to the waist in the rock who
  swing at whoever passes; at the back on the cutting bed THE FOREMAN, the first golem the cult finished, whose blow on the bed
  tears every held one free. He carries a word, always; his strongbox stands behind him; and the first time he falls he leaves
  THE MASTER MASON'S MALLET, the quarry's quest piece that has had no quest (`art/floor6.ts`: “a quest piece, with no quest yet”).
  A champion's pack in a place dressed for it, not a mini-boss.
- **ITS TIME**: modelled at the floor's test hero (level 10), **about 14 minutes** (13.9 to 14.8 on the lays Build may keep, with the
  boss's redo at its target; 13.6 to 14.5 with the boss as today). Today 8.8; floor 9 16.9. His pick: 13 to 15.
- **ITS PAY**: held, by part f: every kill on it pays **0.64** of its file's experience, so the floor's monsters pay 15% more than
  today's (4,555 against 3,961) and he still comes into floor 7 in its band.
- **KEPT**: the waypoint where he comes in, the floor's name and music, the stronghold and its five waves, the way on (the quarry's
  stair) at the boss's far side, the drill-hole traps, the spoil pit's chests, the scenes, the Unfinished himself and his fight
  untouched; his terrace a little bigger, fit for a big slow giant.
- **ONE QUESTION FOR HIM** (part 8): the mallet's errand to town. The pictures of the floor and the carvers' floor come to him before
  the switch goes on.

---

## 1. THE QUARRY TODAY, AND WHAT IT KEEPS

THE QUARRY, “The Unfinished Cut”, Level 6 (`godot/assets/floor6/`, seed 1; the map-maker's `planMassive` with `A1_OPEN.quarry`, 48 by 23).

| | Today | Floor 9 | The bigger quarry (the model) |
|---|---|---|---|
| Ground he can walk (tiles) | 2,162 | 4,126 | about 4,550 |
| The straight way, start to boss (steps) | 90 | 132 | 145 to 167; 150 or more on the lay kept |
| The walk that clears it (tiles) | 540 | 1,266 | about 900 to 1,150 on the lay kept |
| Ground more than 12 off the straight way | 39% | 52% | about 44% |
| Ground out of sight of every pack | 21% | 11% | about 11% |
| Walking between fights | about 5 s | about 5 s | 5 to 6 s |
| Packs | 24 | 52 | 40 |
| Monsters (boss left out) | 143 | 347 | 244 |
| Their life in all | 11,940 | 36,129 | 21,739 |
| Named or rare | 4 | 17 | 12 |
| Strongholds | 1 | 1 | 1 |
| Places of its own | none | the chieftain's camp, the wolf's glade | the carvers' floor |
| Chests | 2 | | 4 or 5 |
| Minutes at the test hero | 8.8 | 16.9 | about 14 |

(Today's and floor 9's numbers are the plan's own measure, `floors_1_to_10.md` part 1 and 2; the bigger quarry's are the model's,
part 9 of this paper.)

WHAT THE QUARRY HAS TODAY THAT WORKS, AND STAYS, each as it is:
- **The way in**: from the town's gate down the mountain road ("Waypoint: to The Quarry, Level 6"); the floor's name across the
  screen, its music, its day's light; THE WAYPOINT where he comes in, reached as he comes in (`layout.json` `waypoint`, `ways.way`).
- **The stronghold** of the Wilds' first floor: its yard off the open ground, the redoubt's gatehouse, the altar of the words, its
  two rare guards (a mini fleshmancer and a dagger cultist, one carrying a word), the hall's five waves, its runedust, gear, gold
  and the cult's muster-roll page. One, always (today the map-maker's dice give one in three floors two; the bigger quarry has one,
  so its minutes hold).
- **The spoil pit**: today's treasure area (a side pit off the open ground, two or three chests, a pack guarding them).
- **The way on**: the waypoint's own picture waking at the far side of the boss's terrace as the Unfinished dies (the quarry's stair,
  `ways.onward`, laid by `farEnd`), taking him to floor 7.
- **The Unfinished** in the far wall of his terrace (`boss.json` `perch`, found by `unfinished.ts perchOf` on the boss's area's
  wall), his four moves, his tearing free, his lines. Nothing of him changes (his words above); his redo and his fight are their own
  cards (`redraw-the-stone-quarry-boss-he-looks-bad`, `make-the-stone-quarry-boss-able-to-actually-kill`). Only his room grows (part 2).
- **The floor's things**: the drill-hole traps, the barrels and urns (the water barrel, the basket of chippings), the scenes (the
  block yard, the splitting, the crane, the obelisk, the carts; at the far walls the great face, the great hand, the working face),
  the rails, the cult's camp. All the floor's own pictures, more of them.
- **The words found from floor 6** (LASTING, FLEETING, VAST and the rest) fall here as on any floor 6: nothing of the loot changes.
- **The quest line**: the quarry carries no beat of the ward-stone's line (the mystic's ask is in town once the gate is open; the
  feather is floor 7's, the pieces floor 9's, the pillars floor 10's). Nothing of it is touched. The cave-in is floor 1's (the
  stairs falling in behind him): nothing of it is on the quarry, and nothing here touches it.

---

## 2. THE WHOLE FLOOR

### Its shape: one massive ground, winding

The quarry's one great pit, made long and turned back on itself twice: **three reaches** of open ground, each laid as `planMassive`
lays today's one (overlapping shapes on a jittered grid across a rounded oblong, the rock pushed to the edges), each turned back
along the last, joined at **two bends** where the ground swings broadly round the end of a **spur of uncut rock** left standing
between two reaches. Seen from above, an S. There is no narrow path on the main way: at a bend the ground is at least about ten
tiles across, as broad as a pit (his “one massive area”, and “minimal narrow paths”). The one narrow cut on the floor is the
boss's own, the last thing before his terrace. The whole floor is one height, as every outdoor floor is (`height` and `stair` are
not used outdoors); the "down" of a quarry's benches is told by the looks.

The model's sketch, one lay (a character is three tiles; the heading and which side it turns to are the floor's dice):

```
                       CCCCC
                      CCCCCC               C  the carvers' floor, and c its cut
                      CCCCCC               2  the Great Pit (the middle reach)
                       CCCC                b  the Second Bend
                        cc                 3  the Deep Reach (the last reach)
           bbbbbbbbbbbb2cc                 =  the Unfinished Cut (the boss's own cut)
          3bbbbbbbbbbb22222                B  the boss's terrace
        333bbbbbbbbbbb22222222       SSS   S  the way in (the waypoint)
       3333bbbbbbbbbbb22222222 YYY  1SSSS  1  the Upper Reach (the first reach)
       3333bbbbbbbbbbbb222222yyYYY  1SSSS  a  the First Bend
       3333bbbbbbbbbbbb2222222 YYY 11SS1111   Y  the stronghold's yard
    LLL 333bbbbbbbbbbb22222222     11111111   T  the spoil pit (the chests)
   LLLL33333bb33bbb  222222222    111111111 TTT    L  the lookout
   LLLL3333333333    2222222222  1111111111 TTTT
    LL 3333333333     222222222a 1111111111tTTTT
       3333333333    2222aaaaaaaaa111111111tTTTT
       333333333     2222aaaaaaaaa11111111  TTTT
        33333333     2222aaaaaaaaa11111111   T
           ==        22222aaaaaaaa11111111
           ==         2222aaaaaaaa11111111
           ==          22aaaaaaaaa11111111
          B=BB           aaaaaaaaaa111111
         BBBBBB           aaaaaaaaaaaa11
        BBBBBBBB             aaa
        BBBBBBBB
         BBBBBB
          BBB
```

(The gaps between 1 and 2, and between 2 and 3, are the two spurs of rock. The way runs from S down the Upper Reach, round the
First Bend, up the Great Pit, round the Second Bend, down the Deep Reach, through the cut to B.)

### Its sizes (for the map-maker)

| Part | Size (tiles) | As today |
|---|---|---|
| The way in (where he comes in) | the start's area as today, `rx` 6 by `ry` 5 | the same |
| The Upper Reach | an oblong 30 along by 12 across, laid with today's shapes (`cell` 5.5 to 7, `step` 6, `wob` 0.2): about 800 tiles of ground | today's whole ground was one oblong 48 by 23 |
| The First Bend | the ground swung round the first spur: shapes laid across the gap at the reach's far end, about 10 along the reach; about 650 tiles | new |
| The Great Pit | an oblong 38 along by 16 across: about 800 tiles | |
| The Second Bend | as the first, about 780 tiles | new |
| The Deep Reach | an oblong 28 along by 12 across: about 570 tiles | |
| The spurs between the reaches | uncut rock, about 12 tiles thick past the shapes' reach | new |
| The Unfinished Cut | the boss's lane (`laneLast`): **3.4 wide, 8 to 10 long** | 2.8 wide, 3 to 6 long |
| The boss's terrace | **`rx` 11 by `ry` 10**, `wob` 0.1: about 340 tiles | 9.5 by 8.5 (about 250) |
| The stronghold's yard | as today (`COURT` and its yard), one | one or two by dice |
| The spoil pit | as today's treasure area (`size('path')`, `rx` 7 to 10), its way 2.8 wide | the same |
| The carvers' floor | `rx` 8 by `ry` 7, `wob` 0.12: about 175 tiles; its own cut 3 wide, 6 to 9 long | new |
| The lookout | `rx` 5.5 by `ry` 4.5: about 80 tiles; its way 2.8 wide | new |

In all, about 4,550 tiles of ground (the model's twelve lays: 4,551 to 4,603), about floor 9's; the map it needs is about floor
9's too (187 by 142), its stronghold's hall laid beyond the open ground as today.

### The way, stretch by stretch

1. **THE WAY IN.** He comes down the mountain road onto the quarry's top bench: the waypoint, the floor's name, nothing within ten
   tiles (as today). A breath to look down the first reach.
2. **THE UPPER REACH** (8 packs). The quarry as he knows it: the block yard, rails across the floor, carts, the drill-hole traps. The
   first rubblings lie as chips among the stacked blocks. One yellow pack, a golem leader's. The spoil pit opens off its outer side
   (one pack before its chests).
3. **THE FIRST BEND** (6 packs). The ground swings round the end of the first spur: a broad open floor, the **cult's camp** (the
   set's tents, fires, crates) and its watch, a yellow pack led by a mini fleshmancer; the chanters' ward among them. The
   **stronghold's yard** opens off the ground near here (the map-maker's own choice of where, as today: a yard whose gate looks up
   the screen), its two guards before the gate.
4. **THE GREAT PIT** (8 packs). The middle reach, the widest: **the great obelisk** lying where it was split from the bed, **the
   crane** with a block on its chain, scaffolding, the splitting. Two yellow packs of golems, by the obelisk and by the crane.
5. **THE SECOND BEND** (7 packs). The ground swings round the second spur. Here, where the way turns, **the carvers' cut** goes
   straight on out of the bend's far wall: from the turn he sees its mouth and, past it, hears the chisels (if Sound makes them).
   Two yellow packs of the cult's dagger cultists; a pack of rubblings in the turn.
6. **THE DEEP REACH** (5 packs). The last reach, the quarry's oldest workings: **the great face, half carved** and **the great hand**
   at the foot of its far walls (the face scenes), the working face's ladders and buckets. Three yellow packs: the hardest stretch
   before the boss. **The lookout** opens off its outer side.
7. **THE UNFINISHED CUT.** The floor's one narrow way: a cut 3.4 wide and 8 to 10 long into the far wall. **No pack in it, and none
   within 14 tiles of the boss's terrace's middle**: the quiet before him, his ground his own.
8. **THE BOSS'S TERRACE.** The Unfinished in its far wall, as today.

### The side places

- **THE STRONGHOLD'S YARD**: one, as today; its gate, altar, hall and waves as today (`holds.json` laid by `tools/godot_holds.ts`).
- **THE SPOIL PIT** (today's treasure area): two or three chests, one pack of golems before them (as today).
- **THE LOOKOUT** (new; quiet): a small bench off the Deep Reach, no pack, a chest and the floor's breakables, its edge looking out
  over the quarry. A breath before the hardest stretch. (A place, not a fight: his “getting a feel for them”.)
- **THE CARVERS' FLOOR** (new): part 4.
- **The chained rare**: none. His rule puts him on floors 2 to 5 (`chained_rare.gd`), not here.

### Quiet stretches

About a tenth of the ground out of sight of every pack, as on floor 9, and five to six seconds of walking between fights (floor 9
five). Its quiet is put where it means something, not spread thin: **the way in**, **the lookout**, **the Unfinished Cut** and the
boss's approach (14 tiles clear), and **the carvers' cut** (its pit is still until he is inside). Floor 9's fun is not emptiness
(the plan, part 1); the quiet here is breaths between stretches.

### The boss's terrace: fit for a big slow giant

He said the boss is being redone, and to do nothing to it; its room is the floor's, and the redo will want room. So:
- **Bigger**: `rx` 11 by `ry` 10 (from 9.5 by 8.5), about a third more floor. A giant's slow blows want room to step out of; his
  hurled blocks lie 30 s as cover (four at most) and need floor to lie on; the rockslide's lanes run across the terrace.
- **Its far wall** a long unbroken face, so `perchOf` finds his place in the wall as today (`boss.json` `perch` not null), its
  back to the face, facing out over the terrace.
- **Clear**: no pack within 14 tiles of its middle or in its cut; no solid piece (a scene, a block, a cart) on its middle three
  quarters (the floor's breakables and lying things at its edges only, as today).
- **Its cut** 3.4 wide (from 2.8): a giant free of the wall can walk out of it after him, as the Unfinished does once torn free.
- **The way on** at its far side, by `farEnd`, as today.

### Everything else on it

- **Chests**: the spoil pit's two or three, the carvers' strongbox, the lookout's one: four or five (today two).
- **Traps**: the drill holes, about one to every 750 tiles of ground: **six** (today three).
- **Breakables**: by area as today (they count themselves by the ground: about 55, today 31).
- **Scenes** (`ACT1_SCENE_SETS[6]`): about twice today's most of each (the block yard 4, the splitting 4, the crane 2, the obelisk 2,
  the carts 2; at the far faces the great face 2, the great hand 1, the working face 5), by stretch as part 2's way says. The cult's
  camp in the First Bend.
- **The way he comes in, the waypoint and the way on**: as today.

---

## 3. THE MONSTERS: THE BUDGET, PACK BY PACK

The quarry's own kinds (`ACT1_OWN[6]`: the quarry golem, the rubblings) and the cult's (`ACT1_CULT`: dagger cultists, cultists,
chanters, firepot throwers; the mini fleshmancer leading a yellow pack), and the carvers' floor's two new (part 4). Sizes are each
kind's own (its file's): a golem pack 5 or 6, a cult pack 6 or 7, rubblings 8 to 10, a yellow pack a leader and six. "Blue" is a
magic pack, the game's own dice (about one pack in five today): the model lays four of the golem packs and one of the daggers blue,
as today's share. Life and pay are the quarry's file's numbers (a golem 127 life and 36 experience, a blue one 152 and 43, a golem
leader 380 and 144; a rubbling 19 and 7; a dagger cultist 47 and 18; a mini fleshmancer leader 140 and 108; a dagger cultist leader
182 and 72).

| Pack | Where | What | Monsters | Life | Pay |
|---|---|---|---|---|---|
| P1 | Upper Reach | cultists | 6 | 300 | 108 |
| P2 | Upper Reach | quarry golems | 5 | 635 | 180 |
| P3 | Upper Reach | rubblings, lying as chips in the block yard | 9 | 171 | 63 |
| P4 | Upper Reach | dagger cultists | 7 | 329 | 126 |
| P5 | Upper Reach | quarry golems (blue) | 5 | 760 | 215 |
| P6 | Upper Reach | firepot throwers | 6 | 264 | 108 |
| P7 | Upper Reach | **YELLOW**: a quarry golem leader and six golems | 7 | 1,142 | 360 |
| P8 | Upper Reach | dagger cultists | 6 | 282 | 108 |
| P9 | the spoil pit | quarry golems (blue), before the chests | 5 | 760 | 215 |
| P10 | First Bend | quarry golems | 6 | 762 | 216 |
| P11 | First Bend | dagger cultists | 7 | 329 | 126 |
| P12 | First Bend | chanters (their ward), at the camp | 7 | 287 | 140 |
| P13 | First Bend | **YELLOW**: a mini fleshmancer and six dagger cultists, the camp's watch | 7 | 422 | 216 |
| P14 | First Bend | cultists, at the camp | 6 | 300 | 108 |
| P15 | First Bend | rubblings | 10 | 190 | 70 |
| P16 | the yard | **RARE**: the stronghold's guard, a mini fleshmancer | 1 | 140 | 108 |
| P17 | the yard | **RARE**: the stronghold's guard, a dagger cultist (one of the two carries a word) | 1 | 182 | 72 |
| P18 | Great Pit | quarry golems | 6 | 762 | 216 |
| P19 | Great Pit | quarry golems | 5 | 635 | 180 |
| P20 | Great Pit | **YELLOW**: a golem leader and six, by the obelisk | 7 | 1,142 | 360 |
| P21 | Great Pit | firepot throwers | 6 | 264 | 108 |
| P22 | Great Pit | quarry golems (blue) | 6 | 912 | 258 |
| P23 | Great Pit | dagger cultists (blue) | 6 | 336 | 132 |
| P24 | Great Pit | **YELLOW**: a golem leader and six, by the crane | 7 | 1,142 | 360 |
| P25 | Great Pit | chanters | 6 | 246 | 120 |
| P26 | Second Bend | quarry golems | 5 | 635 | 180 |
| P27 | Second Bend | **YELLOW**: a dagger cultist leader and six | 7 | 464 | 180 |
| P28 | Second Bend | rubblings, in the turn | 8 | 152 | 56 |
| P29 | Second Bend | quarry golems | 6 | 762 | 216 |
| P30 | Second Bend | **YELLOW**: a dagger cultist leader and six | 7 | 464 | 180 |
| P31 | Second Bend | firepot throwers | 6 | 264 | 108 |
| P32 | Second Bend | cultists | 6 | 300 | 108 |
| P33 | the carvers' floor | half-cut golems, cut loose (part 4) | 4 | 304 | 88 |
| P34 | the carvers' floor | half-cut golems, held in the wall (part 4) | 4 | 304 | 88 |
| P35 | the carvers' floor | **CHAMPION**: the foreman, and the rubblings at the cutting bed (part 4) | 9 | 1,168 | 272 |
| | | *(with the foreman's own fight, `quarry_foreman.md` part 9: P35 1,417 life and 488 pay; the floor 21,988 and 7,332)* | | | |
| P36 | Deep Reach | **YELLOW**: a golem leader and six | 7 | 1,142 | 360 |
| P37 | Deep Reach | quarry golems (blue) | 5 | 760 | 215 |
| P38 | Deep Reach | **YELLOW**: a mini fleshmancer and six dagger cultists | 7 | 422 | 216 |
| P39 | Deep Reach | quarry golems | 6 | 762 | 216 |
| P40 | Deep Reach | **YELLOW**: a golem leader and six, the last before the cut (at least 14 tiles from the boss's terrace's middle) | 7 | 1,142 | 360 |
| | **in all** | **40 packs** | **244** | **21,739** | **7,116** |

By stretch: the Upper Reach 8 packs (51 monsters), the spoil pit 1 (5), the First Bend 6 (43), the yard's 2 guards, the Great Pit
8 (49), the Second Bend 7 (45), the carvers' floor 3 (17), the Deep Reach 5 (32). About one pack to every 105 tiles of the main
ground, the stretches alike; the hardest (three yellow packs in five) last.

By kind: quarry golems 95 (69 plain, 21 blue, 5 leaders), dagger cultists 53 (44, 6 blue, 3 leaders), rubblings 35, cultists 18,
firepot throwers 18, chanters 13, mini fleshmancers 3 (leaders), half-cut golems 8, the foreman 1. The quarry's own: 22 packs of 40
(the descent's rule in `act1_mobs.ts`: about three packs in five the floor's own creatures), as today's 10 of 22.

**Named or rare, 12**: the nine yellow packs' leaders (P7, P13, P20, P24, P27, P30, P36, P38, P40: five golem leaders, two mini
fleshmancers, two dagger cultist leaders), the stronghold's two guards (P16, P17), the foreman (P35). Today four: the two guards, a
golem leader and a mini fleshmancer's yellow pack. The yellow packs are set by this table, not by the map-maker's two elite areas
(`Math.min(2, ...)` in its rooms), so that one in about every four of the main ground's packs is led.

**No more than floor 9**: 244 against 347, so a phone that runs floor 9 runs this. Its life, 21,739, is three fifths of floor 9's.

---

## 4. THE CARVERS' FLOOR

> **THE FOREMAN HAS HIS OWN FIGHT NOW** (4 Dec 2026, at his pick of 2 Dec, “Yes, make his own fight (Recommended)”): `docs/gameplay/quarry_foreman.md`. It replaces what this part says of the foreman: his look, his moves (the golem's hammer and boulder and the strike on the bed are gone: four moves of his own), his numbers (life 1,265, the champion rule on his own kind), and the pit's size (`rx` 9 by `ry` 8). The half-cut golems, the rubblings, the strongbox, the mallet and the reasons to go stay as below; the loose half-cuts two at most at a time beside him; the held ones torn free by his rings (plug and feathers, the last count).

### What it is, and why he goes

THE STORY IT TELLS (for Story to write; no line here is final): this is where the cult cut the Unfinished out of the mountain, and
where it is beginning the next one. Its captives did the cutting; the master mason among them was set to carve the colossus and left
it unfinished (why is Story's: the Unfinished's own line, already in the game, “The chisel never finished me.”, is true of him). The
cult set over the cutting the first golem the mason had carved whole: THE FOREMAN. He drives the half-cut golems out of the rock
for the cult, and the mason's great mallet is his now.

WHY THE HERO GOES THERE, three reasons, each seen or heard from the main way:
1. **The foreman's word.** He always carries a word, its rune over his head as over any monster that carries one; seen from the
   carvers' cut's mouth at the Second Bend, the hero knows what is in there before he walks in.
2. **The strongbox.** A chest at the back of the pit behind the foreman (the floor's chest; the game's own roll).
3. **The master mason's mallet.** The first time the foreman falls for this hero, the mallet lies where he fell: the quarry's quest
   piece, drawn already (`art/floor6.ts` `masonsMallet`: “THE MASTER MASON'S MALLET (a quest piece, with no quest yet)”). Taken
   and carried home, its errand (below) is the one thing here that waits on him.

It is not a mini-boss fight (his words: “Levels don't all need mini-bosses.”): no name across the screen, no boss's bar; a
champion's pack in a place dressed for it, as floor 9's guardians milling at the chieftain's camp are.

### Where

Off the Great Pit's far end, straight on where the way turns round the second spur: its own cut, 3 wide and 6 to 9 long, opening
out of the Second Bend's far wall. A dead end, about 175 tiles of floor (`rx` 8, `ry` 7). Never off the Deep Reach (the boss's
reach), never within 20 tiles of the boss's terrace.

### What it looks like (for Art: words only; pictures first)

- **THE PIT**: a square-cut working floor, sunk a bench deeper than the reaches; its walls cut in steps round three sides, fresh and
  pale (the quarry's own fresh-cut stone, `FRESH`), rows of drill holes along them; **chalk lines on the floor** marking out a giant's
  outline, the next colossus planned; at the back **THE CUTTING BED**, where **a giant's foot is roughed out of the floor**, its
  toes only begun. Scaffolding and ladders against the walls, ropes and buckets let down, the splitting tools and chippings
  everywhere, a water barrel, a basket of chippings: the floor's own pieces. The cult's mark (floor 5's shrieking skull) chalked on
  the walls, nothing glowing (his art rulebook, as `art/floor6.ts` keeps it: nothing in a place glows pink).
- **THE HALF-CUT GOLEMS**: eight figures carved into the pit's walls at their stages: cut loose to the knees, cut to the waist with
  their legs still in the rock, one barely roughed out of a block with a head; arms free; the cult's skull chalked on each chest;
  drill holes along where each is to be split free; chippings at their feet. Rougher than the quarry golem (half its surfaces still
  the raw block), the quarry golem's shape and size. Their pictures: standing in the wall still (asleep); TEARING FREE (the rock
  cracking along the drill holes, dust and chips, a wrench forward, a step out: about a second, as the Unfinished tears itself free,
  small); held in the wall (only the arms and the body above the rock move: the swing, the being struck, the death, crumbling back
  into the wall); and loose (the quarry golem's walk, its hammer, its death, with the raw block about the legs).
- **THE FOREMAN**: the one golem carved whole and finished: dressed smooth stone against the others' rough block, a head and a half
  taller than a quarry golem (1.4 times its size), the cult's skull cut deep into his chest and chalked, an iron collar with a string
  of tally-stones hung from it (the count of what was cut), his left hand a chisel-pointed fist, in his right **the master mason's
  great mallet**. His pictures: stand, walk (slow, heavy), the golem's hammer and boulder in his own size, **STRIKE THE BED** (the
  mallet raised high in both hands and held, then brought down on the cutting bed: the ring), struck, death (the mallet falling
  clear of him, so that the piece lying can take its place).
- **THE STRONGBOX**: a chest; the floor's own chest picture will do.
- **ITS GROUND**: the quarry's ground painter, the pit's floor a fresh-cut stone paler than the reaches, the chalk outline as floor
  tiles over it. If the ground painter cannot make it paler, the chalk alone tells it.

### How it plays

- **COMING IN**: still; the half-cut stand in the walls. (The chisels' ring, if Sound makes it, stops as he steps into the pit.)
- **THE LOOSE ONES (P33, four)**: asleep in the wall until he comes within 6 tiles of one, then it TEARS FREE (1.0 s, struck by
  nothing while it does) and fights as a quarry golem with its HAMMER only (no boulder: it is unfinished), at 0.8 of a golem's pace.
  Two wake at most at a time: the next waits until one is down or he comes within its own 6.
- **THE HELD ONES (P34, four)**: one with the wall, as the Unfinished in its wall (`unfinished.gd` IN THE WALL, small: turning no
  more than 0.7 radians, never walking): each swings the golem's HAMMER (its reach marked as the golem's is) at whoever comes within
  its reach, about 2 tiles. Struck and killed where they stand, or walked past out of reach: they line the way to the bed, so he
  picks his line or breaks them.
- **THE FOREMAN (P35)**: waits on the cutting bed and wakes when the hero comes within 8 tiles of him or strikes him. His moves:
  - the quarry golem's **HAMMER** (its reach marked, the floor cracked), his blow 1.5 times a golem's;
  - the quarry golem's **BOULDER** bowled down a marked lane (every 7 s, as the golem's);
  - **STRIKE THE BED**, his own: the first 3 s after he wakes, then every 12 s; the mallet raised high and held (**a 1.4 s
    warning**, a giant's: the ring of 3 tiles marked round where it comes down), then brought down: whoever is in the ring is struck
    (1.2 times his hammer) and thrown out of it; THE PIT RINGS: **every held half-cut still in the wall tears free** and is a loose
    one; the first strike also wakes **the rubblings at the bed's foot** (eight, lying as chips of the cutting, the rubblings' own
    rule). When nothing is left in the walls, the strike is only its ring.
  - So the pit is a choice: break the held ones while they are stuck (slow, safe), or go for the foreman (quick, and the walls come
    down on you at his next strike).
- **DEFEATED**: his loot as a champion's (gear, gold, the rune stones the game gives a champion), the word he carries, always; the
  first time for this hero, the mallet (below). His strongbox stands behind him (opened as any chest).
- **ONCE A FLOOR**: the pit and the foreman are laid every time the floor is laid (they are the floor's); the mallet only once for
  each hero (kept in his save).

### Its numbers

| Who | Life | Blows | Pace | Pay | Words |
|---|---|---|---|---|---|
| A half-cut golem (loose or held) | 0.6 of a quarry golem's (76 at the file's 127) | a quarry golem's hammer | 0.8 of a golem's when loose; held, none | 0.6 of a golem's (22) | as a plain golem of its pack |
| The foreman | 8 quarry golems' (1,016) | 1.5 times a golem's; the strike 1.2 times that | 0.9 of a golem's | a champion's, six times a golem's (216) | two of the floor's own, as a champion; and carries one, always |
| The rubblings at the bed | the floor's own (19) | | | 7 | |

For the test hero (floor 6, 82 damage a second at one, more at several): the half-cut about 4 s of his blows in all, the rubblings
about 1, the foreman about 12 s of blows; with the closing in and the dodging, **about 45 s for the whole pit**. Its pay 448 of the
floor's 7,116.

### The mallet's errand (his to decide: part 8)

Recommended: the mallet carried home to **the armourer** (the town's craftsman, who already gives the Prison's reward, Heavy, and has the city's errand), handed in
by using him as every quest item is (`HAND_IN`); the quest mark over him while the hero carries it; his reward **one piece of gear
of a boss's first rarity on floor 6 (a rare), for the hero's own class**, once. Story writes who the mason was to him. Behind its own
switch (`MALLET_ERRAND`), off until his yes. Without it, the mallet is not dropped and the carvers' floor still has its word and its
strongbox.

---

## 5. THE TARGET TIME, CHECKED

> With the foreman's own fight (`quarry_foreman.md` part 9) the carvers' floor takes about 60 s, not 45: a quarter of a minute more. The lays Build may keep: 14.1 to 15.0 minutes with the boss's redo, 13.9 to 14.8 with the boss as today; Build keeps a lay whose model is at 14.7 or under.

The plan's model (`floors_1_to_10.md`, HOW IT WAS MEASURED), the same constants, worked on the new floor's shape and its 40 packs as
part 3 lays them, at the floor's test hero (level 10; 82 damage a second at one, Build's run):

- WALKING: the walk to clear (to within six steps of every pack and back, then to the boss) at 4.6 tiles a second × 1.3;
- FIGHTS: the common monsters' life over twice his damage a second (his sweeps take several), the named and rare ones' over once,
  and 6 s a pack (closing, dodging, loot);
- THE STRONGHOLD: as today's (its five waves, its altar and its hall): 1.3 minutes;
- THE BOSS: today's good fight, 75 s; and his redo's target, 95 s (`bosses_and_barrier.md` part h, GIANT).

The model laid the shape twelve times (four headings, three dice each), the packs by the budget:

| | Walking | Fights | Stronghold | Boss | In all |
|---|---|---|---|---|---|
| Today | 2.5 min | 3.7 | 1.3 | 1.2 | **8.8** |
| The bigger quarry, the twelve lays | 4.1 to 6.7 | 6.6 | 1.3 | 1.2 to 1.6 | 13.3 to 16.3 |
| The bigger quarry, **the lays Build may keep** (below) | 4.4 to 5.3 | 6.6 | 1.3 | 1.2 to 1.6 | **13.6 to 14.8** |
| Floor 9 | 6.0 | 8.5 | 1.3 | 1.1 | 16.9 |

**THE LAY KEPT.** The Godot game takes one lay of each floor (the export's seed). Its walking is what moves the minutes, so Build
keeps a lay whose numbers fall in these windows (part 7's check reads them): **the walk to clear 900 to 1,150 tiles, the straight
way 150 steps or more, the ground 4,300 to 4,800 tiles, 38 to 42 packs, 230 to 270 monsters**. Four of the model's twelve lays fell
inside; their minutes 13.9 to 14.8 with the boss's redo, 13.6 to 14.5 with the boss as today. **About 14 minutes: inside his 13 to
15, under floor 9's.**

He plays above the test hero (`levels_and_experience.md` part a), so his own minutes are fewer; the ratio is what holds: the quarry
goes from half of floor 9's time to about five sixths of it. The least sure parts of the model are the walking factor and the 6 s a
pack (the plan says so too): one timed playthrough (part 7) sets the model's minutes beside a real run.

---

## 6. ITS PAY, HELD (part f's rule)

> With the foreman's own fight (`quarry_foreman.md` part 9) the floor's monsters pay 7,332 as laid, and THE FACTOR is **0.62** (1.15 × 3,961 ÷ 7,332); held, they pay about 4,550, as below.

Part f, his pick “Keep levels on track (Recommended)”: **factor = min(1, 1.15 × old ÷ new)**, worked from the two files.

- OLD: floor 6's monsters as laid today, the boss left out: **3,961**.
- NEW: the bigger quarry's, the boss left out, the carvers' floor's with them: **7,116** (part 3's table; the true one is worked from
  `floor6v3/monsters.json` as laid).
- **THE FACTOR: 0.64** (part f expected about 0.59 for 260 monsters with eight more leaders; this budget lays 244). Every kill of a
  laid monster on the bigger quarry pays its file's experience × 0.64; together they pay 4,555, 15% more than today's 3,961.
- NOT HELD, AS PART F SAYS: the Unfinished (743), the stronghold's waves (1,180), and the mallet's errand (no experience). An endless
  level made from the floor: no factor.
- WORTH: the floor's whole pay, played once, 6,478 against today's 5,884; its band (level 10 to 11) asks 3,825. About 600 more than
  today: about a sixth of a level, so a hero who plays it once comes into floor 7 (band 11 to 12) about a sixth of a level higher than
  today, in his band. Not held, it would be 9,039, half again more than today's whole floor.
- `floor6v3/monsters.json` carries `"payHeld": {"from": "floor6", "old": 3961, "new": <as laid>}` (part f's step 2).

---

## 7. WHAT EACH LANE DOES

### Build

The way the remade floors were laid (`LEVELS2`): the browser game's own map-maker lays the floor behind a switch, the exporter
writes it beside the old, the Godot game's switch picks it.

1. **THE SWITCH, BOTH SIDES.**
   - `src/game/levels3.ts`: `LEVELS3 = { on: false, floors: [6] }`, `levels3(depth)`; `WS_LEVELS3=1` turns it on for the export
     (`tools/godot_switches.ts`, beside `WS_LEVELS2`).
   - `godot/scripts/main.gd`: `const LEVELS3 := {"on": false, "floors": [6]}` and `static var levels3_arg` (`--levels3=1`);
     `files_of` picks `floor<N>v3` first (when LEVELS3 is on, the floor is listed and `assets/floor<N>v3/layout.json` exists), else
     the LEVELS2 rule as now. **OFF until his yes to the pictures** (PICTURES FIRST). Off, floor 6 is as it is to the byte.
2. **THE MAP-MAKER** (`src/game/act1_layout.ts`), only when `kind === 'quarry' && levels3(depth)`:
   - **`planWinding`**, beside `planMassive`: three reaches (`A1_WIND.quarry = { reaches: [[30, 12], [38, 16], [28, 12]], bend: 10,
     spur: 12, cell: [5.5, 7], step: 6, wob: 0.2 }`), each laid as `planMassive` lays its ground, each turned back along the last,
     the next one set across by the reach's half-width, the shapes' reach (about 7), the spur (12) and the next half-width; at each
     bend shapes laid across the gap at the reach's far end, `bend` tiles along it; both bends turned to the same side (an S, the
     side by dice), the heading as today's (one of four, ± 0.4). The ground's areas in the order they lie along the way, as
     `planMassive`'s are (`packShare`, `areaShare`); `along` lines down each reach.
   - **The boss**: its size for this floor `rx` 11, `ry` 10, `wob` 0.1; `laneLast` with `laneW` 3.4 and `laneLong` [8, 10].
   - **The side places**: **one** yard (not the one-in-three dice); the spoil pit (`'side'`, as today); **the lookout** (`'side'` with
     one chest and no pack, `rx` 5.5, `ry` 4.5, off the last reach's outer side); **the carvers' floor**, a new role `'carvers'`
     (`rx` 8, `ry` 7, `wob` 0.12, its cut 3 wide and 6 to 9 long), straight on off the middle reach's far end where the second bend
     turns, never off the last reach.
   - **The packs** by part 3's table: so many to each stretch, its kinds by the table (the yellow packs where it puts them, a
     leader and six by `act1Pack('elite')`'s rule, never rubblings), sizes by each kind's own; none within 10 tiles of the start
     (as today), none within 14 of the boss's terrace's middle, none in the boss's cut; the carvers' floor's by part 4.
   - **The rest**: the drill-hole traps six; the scenes' most raised as part 2 says, by stretch; the cult's camp in the first bend;
     the carvers' floor dressed (`act1_dress.ts`, its own as floor 9's lairs are: `f9_lairs.ts dressTrollCamp` is the pattern):
     the cutting bed, the giant's foot, the chalk outline, scaffolds, ladders, ropes and buckets, splitting tools, chippings, the
     strongbox at the back.
   - **NOT THE HUSH'S FLOORS**: a floor of Act 2 laid by this map-maker borrows the quarry's plan (`tryAct1`: `pk` is `'quarry'`
     for them). The bigger quarry is for floor 6 alone: `planWinding` and the new sizes only under `kind === 'quarry' &&
     levels3(depth)`, never `pk`.
3. **THE NEW KINDS** (`halfcut`, `foreman`): their numbers in `defs.ts MONSTERS` (part 4's table: life and pay as shares of the quarry
   golem's) so the exporter writes them; their rules in the Godot game, `godot/scripts/act1/halfcut.gd` (loose: the golem's hammer,
   its pace; held: the Unfinished's IN THE WALL rule, small, from `unfinished.gd`; TEARING FREE) and `act1/foreman.gd` (the golem's
   hammer and boulder from `qgolem.gd`, STRIKE THE BED and its ring, the waking of the held ones and the rubblings, the mallet's
   drop). Until Art's pictures are in, the quarry golem's pictures stand in (behind the switch, so never seen in play).
4. **THE EXPORT** (as LEVELS2's, with the new suffix): `WS_LEVELS3=1 WS_OUT_SUFFIX=v3 npx tsx tools/godot_export.ts <seed> 6`,
   `tools/godot_holds.ts`, `tools/godot_boss_ground.ts` (its `boss.json` and `perch`), writing `godot/assets/floor6v3/`
   (`layout.json`, `monsters.json` with `payHeld`, `holds.json`, `boss.json`, `land.json` with the areas and their roles, the
   carvers' among them, and the ground sheet); the look by `node tools/godot_record.mjs 6 --suffix v3` on a page built with the switch
   on (`assets/looks/floor6v3*`, its blocks loaded near him as every floor's). THE SEED: the first from 1 whose lay meets part 5's
   windows (a few lines in the exporter, reading the files it writes; the model found about one lay in three inside them).
   `python3 tools/level_compare.py 6 <out.png>` for the floor as it is beside it.
5. **THE PAY**: part f's own build (`loot.gd PAY_HELD`, `held_factor`, `monsters.gd` laying `m.xp *= factor`), with this floor, in
   the same update, not after.
6. **THE MALLET** (only with `MALLET_ERRAND` on, at his yes): the piece `the master mason's mallet` dropped by the foreman the first
   time for this hero (saved: `malletTaken`), carried as a quest item, handed to the armourer (`HAND_IN`), the quest mark over him
   while carried, the reward once (saved: `malletGiven`).
7. **THE CHECKS** (only what the change is about; no whole suite):
   - `--only=levels3 --levels3=1 --floor=6` (`check_levels3.gd`, from `check_levels2.gd`): the files picked (`floor6v3`); in numbers,
     part 5's windows (ground, straight way, walk to clear, packs, monsters, 347 at most) and named or rare 11 to 13, one stronghold,
     four chests or more, eight half-cut and the foreman in the carvers' floor, the boss's terrace 320 tiles or more with its perch
     found, no pack within 14 of its middle, the way on at its far side, the waypoint where he comes in; then walked into, pictured:
     the way in, each stretch, the spoil pit, the lookout, the carvers' floor before and after waking, the boss's cut and terrace, the
     large map. With the switch off, floor 6's files as they are.
   - `--only=kind --floor=6 --kind=halfcut` and `--kind=foreman`: every move pictured (tearing free, held, the strike and the held
     ones waking), as the descent's kinds are.
   - `--only=payheld` (part f's check) with `floor6v3`'s `payHeld`.
   - `--only=boss --floor=6` once with the switch on: the Unfinished in his bigger terrace, his perch found, as today.
   - `--only=descent` once with the switch on: the gate, the quarry, the way on to floor 7.
   - One playthrough timed at the floor 6 test hero (the speed test's plain autoplayer, `check_speed.gd`, on floor 6 with the switch
     on): its minutes beside the model's 13.6 to 14.8.

### Art (pictures first; nothing goes live till he has seen them)

- **The carvers' floor**: the pit's look (its stepped fresh-cut walls, the drill holes, the chalk outline, the cutting bed and the
  giant's foot roughed out of the floor), as part 4 says.
- **The half-cut golems**: standing in the wall, tearing free, held (swing, struck, death), loose (walk, hammer, death).
- **The foreman**: stand, walk, hammer, boulder, strike the bed, struck, death.
- **The bends' spurs and the Unfinished Cut** are the quarry's own cliffs (the terrain painter); nothing new unless Art wants the
  spurs' ends dressed (a ladder, a rope and bucket at the turn).
- **The whole floor's look** recorded again from the game (`godot_record.mjs 6 --suffix v3`) and shown to him with the carvers'
  floor: the floor from above beside today's (`level_compare.py`), the way in, the bends, the carvers' floor before and after it
  wakes, the boss's terrace.

### Story (the lines wanted; none written here)

1. The carvers' floor's name, as the map and a line on first coming in show it.
2. The hero's line at first sight of the half-cut golems in the walls.
3. The foreman's champion's name, and one or two calls as he strikes the bed (the Unfinished speaks; the foreman may).
4. Who the master mason was, and why he left the Unfinished unfinished (so the Unfinished's “The chisel never finished me.” reads
   true): the premise of part 4 is Story's to keep or change.
5. The mallet: its name as taken, its line on taking it, its text on the gear screen.
6. The errand (with `MALLET_ERRAND`): the armourer's line on being shown it, on taking it, and with the reward; the line on the
   quest's line at the top while it is carried ("Return to the ARMOURER").
7. If Story wants it: a chalked tally on the cutting bed he can read (one line).

### Sound (if it wants)

The chisels' ring from the carvers' floor (a loop, heard from the Second Bend, louder near its cut, stopping as he steps in); the
half-cut tearing free (the rock cracking, the grind); the foreman's strike on the bed (a ringing boom, the pit answering); the mallet
taken.

---

## 8. FOR HIM

> The question below is now `quarry_foreman.md`'s question 2 (what the mallet is), asked once, there; with it his question 1, the foreman's brief.

ONE QUESTION, a pop-up, our pick first:

"In the quarry's new side pit, the foreman drops the master mason's mallet. Should it be a little quest: bring it to the armourer
for a rare piece of gear?"
- **Yes, bring it to the armourer for a rare (Recommended)**
- Just a keepsake, no quest
- No mallet: his word and the chest are enough

THE PICTURES, before the switch goes on: the whole floor beside today's, the way in, the bends, the carvers' floor before and after
it wakes, the half-cut golems and the foreman, the boss's terrace. His yes to them puts LEVELS3 on.

THINGS TO TELL HIM, not ask: the quarry is still one big open area (his word of 1 Nov), now winding round two spurs of rock so it
takes about 14 minutes; 40 packs and a dozen named or rare; its own side pit, the carvers' floor, with a champion, not a mini-boss;
the boss untouched, his room a bit bigger for the redo; each kill pays a little less, the floor a little more, so his levels stay
on track.

---

## 9. HOW IT WAS MEASURED

A short model in the Design lane's scratchpad (`quarry/final_shape.py`, `quarry/final_model.py`, beside the plan's own
`floors/measure.py` and `floors/time.py`), not in the game:

- THE SHAPE: the three reaches laid as `planMassive` lays its ground (shapes of radius 5.5 to 7 on a jittered grid, `step` 6, inside
  a rounded oblong), turned back twice; the bends' shapes laid across the gap at each reach's far end; the start, the boss's terrace
  (`rx` 11, `ry` 10) at the end of its cut (3.4 wide), and the four side places (the carvers' floor, the spoil pit, the yard, the
  lookout) each by a way of its own; plain ellipses (the game's wandering edges left out), laid to the tile. Twelve lays: headings
  0, 0.35, 0.79, 1.2 radians, three dice each.
- THE MEASURES, as the plan's: GROUND, the tiles reached from the start; THE STRAIGHT WAY, steps (four ways) from the start to the
  boss's terrace's middle; OFF THE WAY, ground more than 12 steps from it; THE WALK TO CLEAR, the shortest paths from the start to
  within six steps of each pack's middle, joined, walked out and back, then on to the boss; QUIET, ground more than 11 tiles from
  every pack's middle (9 of waking, 2 of the pack's spread).
- THE PACKS: part 3's 40, each in its stretch at a random floor tile, at least 7 from another (or the most it can), 10 from the
  start, 14 from the boss's terrace's middle.
- THE MINUTES AND THE PAY: part 5's and part 6's sums, the numbers from `godot/assets/floor6/monsters.json` at 87afa39a.
- What it leaves out: the game's own edges and dressing (they take a little ground), the cult's camp, the traps, the carvers' floor's
  waking (counted as its monsters' life). The least sure parts are the plan's own (the walking factor, 6 s a pack); they move this
  floor and floor 9 alike, so "about five sixths of floor 9's time" holds better than "14 minutes".
