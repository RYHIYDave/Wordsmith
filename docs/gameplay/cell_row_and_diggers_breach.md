# THE CELL ROW AND THE DIGGERS' BREACH: CARDS 6 AND 8, ON PAPER (nothing built)

Cards 6 and 8 of `docs/gameplay/floors_1_to_10.md` (branch `design/bring-floors-1-to-10-up-to-floor-9s-fun`, 47f1bd49), made
concrete. Lane: Design; then Build, Art and Story. Written by the Design agent, 3 Dec 2026, on branch
`design/cell-row-and-diggers-breach` from `main` at 3d7435dc. Nothing of the game was run or changed. What was read: the plan and
its measure of floor 9; the two rulebooks; `godot/README.md`; the map-makers (`src/game/dungeon.ts` `planOpen`, `planLevel` and `addCells`,
`src/game/grounds_way.ts`, `src/game/yard.ts`); `godot/scripts/doors.gd`, `minifm.gd`, `fleshmancer.gd`, `temple.gd`,
`keybearers.gd`; floors 2 and 4 as the Godot game lays them (`godot/assets/floor2/`, `floor4/`: `layout.json`, `monsters.json`);
the floors' looks (`docs/mockups/floor2_look/`, `floor4_look/`) and stories (`docs/mockups/prison_stories/`); the pay rule
(`docs/gameplay/levels_and_experience.md` part f, branch `design/hold-each-floors-experience-as-the-floors-grow`, a1663a60); the
bosses' fights (`docs/gameplay/bosses_and_barrier.md` part h). How the numbers were got is at the end.

His words, as the cards give them:

> “Level 9 is absolutely the best level.  It's really big, the mini-bosses and their areas are awesome.”

> “Levels don't all need mini-bosses.  I just like being in the levels for a while and getting a feel for them.”

His pick for a floor's length: “13–15 minutes (Recommended)”. Asked what to start next: “Longer floors 1–10”.

And his warning, on an earlier plan that reused attacks: “Did you create new attacks and animations following at the art rules to
create a fun, engaging, and cool looking fight, or did you just take some premade stuff, add some red circles and call it a day?”
and “How long have you been working on this fight on paper?” So each place below has something of its own to do, not only to look
at: the row's doors and its slow line of prisoners, the turnkey's irons; the tide out of the breach, the heap and its slide.

---

## THE SHORT OF IT

**Floor 2, the Headsman's Yard, with THE CELL ROW.**
- The grounds a quarter bigger (15 courtyards, from 12: five across, three deep), he comes in at one corner and the Headsman's yard
  is at the far one. With the row, the floor is half as big again in ground (about 5,100 tiles, from 3,534) and takes **about 14
  minutes** at its test hero (from 9.3).
- THE CELL ROW: the condemned's cell block along the grounds' north wall, gone into by a door in the first courtyard and left by
  the turnkey's gate four courtyards on: two halls of four cells, the keepers' guard room between them, the turnkey's room at the
  end. A cell holding prisoners shows their eyes in its grille, rattles as he nears, and bangs open as he passes; the prisoners
  are the dead in irons (slow, dragging their chains, following him in a line) and shades. Two cells in eight are empty.
- THE TURNKEY: a leader of his own (not a mini-boss): a club, and irons he throws that slow you, so the slow line catches up. He
  carries the vault's key: the sealed vault, moved to the floor's last third, opens to the key as well as to POWER.
- Pay held: each kill on the bigger floor pays about 0.83 of today's; the floor pays 2,109 in all, 15% more than today.

**Floor 4, the Ossuary, with THE DIGGERS' BREACH.**
- Laid as the combo floor he has already picked (five branches each with a room to cross, two ways round: not yet on for floor 4),
  its monsters about 1.3 times today's, and the breach: **about 14 minutes** (from 10.1). No more rooms on its main path: a mock of
  its map-maker on 20 seeds shows sixteen would make it nearly 17 minutes, nearly as long as floor 9.
- THE DIGGERS' BREACH: in a back wall of a room in the floor's last third, where the story's breach is, the chapel wall broken
  through into the miners' drift (raw rock, timber sets, rails) and on into their gallery, where they cut into the buried charnel
  and the bones poured out in a heap. A lesser fleshmancer stands at the heap raising the dead, his dagger cultists round him.
- THE TIDE: once he has seen the breach, a skeleton comes up out of the heap every 8 seconds and walks out to find him, never more
  than three at once, worth nothing, while he is within 40 tiles of the breach (about the three rooms of the main path round it),
  until he goes in and kills the fleshmancer; the breach glows the enemy's pink and gold at each
  raising, and goes dark when it is over. In the gallery the fleshmancer raises two at a time from the heap and, below it, brings
  THE SLIDE down on whoever stands before it: a marked fan of bones.
- Pay held: about 0.84 of today's a kill; the floor pays 3,501 in all.

**For him:** one question (the tide, part 3). The two new figures (the turnkey, the prisoner in irons) come to him as the art
rulebook has it, a brief and pictures; Design's answers to the briefs are proposed below for him to change.

---

## 1. FLOOR 2, THE HEADSMAN'S YARD, LONGER, WITH THE CELL ROW

### 1a. Today

Floor 2 as the Godot game lays it (`godot/assets/floor2/`, seed 1), measured the plan's way (the walk to clear by the tie-proof
count of part 4, which both cards use):

| | today |
|---|---|
| ground (tiles he can walk on) | 3,534 |
| the straight way, where he comes in to the Headsman | 120 |
| walk to clear (the plan printed 714: one draw of the same rule, part 4) | 869 |
| off the way (more than 12 from the straight way) | 65% |
| packs; monsters (the Headsman left out) | 30; 187 |
| what its monsters pay, the Headsman left out | 1,834 |
| minutes at its test hero (level 2) | 9.3 (the plan: 9.2) |

Laid by `planOpen` with the grounds on (`groundsNow`): a grid of courtyards four across and three deep, each 14 to 18 by 12 to 15
tiles, cell blocks six tiles deep standing between them, a way three wide through most of them; the gaoler's room (6 by 6) west of
the grid with his house's passage into the first courtyard; the yard (13 by 13, `game/yard.ts`) grown off the walk's last
courtyard; three branches (the vault behind a side room, two guardians' lairs); two rooms of elites. The walk snakes along the
rows from the row he comes in on, but the ways between courtyards cut across, so the yard is only 120 tiles in.

### 1b. The grounds, bigger

- **FIVE COURTYARDS ACROSS, THREE DEEP** (15, from 12), each as today. Not six: six across and the row together come out at about
  16 minutes and press the map's limit of 160 tiles across; five and the row land in the middle of 13 to 15.
- **HE COMES IN ON THE FIRST ROW** (the north one), always. The walk then runs east along it, back west along the middle row and
  east along the last, and ends at the far (south-east) corner, where the yard grows off as it does now. (Today the row he comes in
  on is thrown at random; with three rows the walk always ends on the far side from the gaoler's room, so fixing it to the first
  row puts the yard at the farthest corner.) The yard itself, its pieces and its gate are not touched.
- **THE STRAIGHT WAY: about 160 tiles** (from 120). Not the plan's 220: that would take seven courtyards across, wider than the map
  may be, or a long empty approach to the yard. The time comes instead from the row and from more ground to roam.
- **BRANCHES: four** (from three): the vault (1g), two guardians' lairs and a side room, hung off the west and south sides of the
  grid. None on the north side between the row's two doors, none on the east (the map's width).
- **ROOMS OF ELITES: three** (from two). **ITS MONSTERS: the map-maker's budget for floor 2 a quarter more** (the same dice), so
  the courtyards and branches hold about 36 packs and 234 monsters (from 30 and 187); the row's own 8 packs and 27 monsters (1d)
  come on top: **about 44 packs, about 261 monsters** in all (floor 9 has 347). More ground than monsters, as the plan asks: a pack
  still about every five seconds of walking.
- **ITS SIZE: about 128 by 90 tiles** (today 121 by 121, the grid 104 by 73 of it).

### 1c. The cell row: the place

**What it is.** His own change for the Crypt's floors (10 Oct, 08:26: “Small rooms each with a door.”), and floor 2's story, his pick
“The endless line (Recommended)”, whose first beat is the pens where the condemned waited. The row is the condemned's block: the
dead still in their cells, waiting their turn at the block. It is the one cell block of the grounds he goes into. From the
courtyards it stands as the others do (its front and roof whole); as he steps in, its front and roof clear, as the art rulebook's
Places 9 has it and as the gaoler's house already does.

**Where it is, and why so.** Along the north side of the first row of courtyards, from the first courtyard to the fifth: in by a
door in the first courtyard's back wall, out by the turnkey's gate in the fifth's. A way round, not a dead end, by his words of 31
Oct: “you can have two branches that go in separate directions, but then reconnect somewhere further along”: he never walks back
through halls he has emptied. First on the floor because the pens are the story's first beat, and because the key it gives is
wanted in the floor's last third (1g). Off the straight way all through (it runs 15 tiles and more north of it): it is a place he
chooses, as floor 9's camps are.

**The layout, in tiles.** Plan view; x runs right, the back (low y, the upper right on the screen) is up. Every wall and room
keeps the map-maker's own rules (three tiles of rock between two rooms, so their back walls stand; a door one tile wide with a pier
either side).

```
 cells A1-A4 (4 x 3; rock 3 between)        GUARD ROOM               cells B1-B4 (B? the deep cell, 4 x 4)    TURNKEY'S
  [A1]   [A2]   [A3]   [A4]               +------------+            [B1]   [B2]   [B3]   [B4]               ROOM
   |D|    |D|    |D|    |D|               |            |             |D|    |D|    |D|    |D|            +---------+
 +---------------------------------+=====+   9 deep,   +=====+---------------------------------+=====+ 11 x 9  |
 |   HALL A   27 x 4               | way |  9 to 16    | way |   HALL B   27 x 4               | way |         |
 +--+   +--------------------------+ 3x3 +   long      + 3x3 +---------------------------------+ 3x3 +--+   +--+
    |row|                                +------------+                                                 |his|
    |door  (a way 3 wide, 4 long)                                                                       |gate (3 wide, 4 long)
 ===[ COURTYARD 1 ]=========== courtyards 2, 3 and 4 below the row ======================[ COURTYARD 5 ]===
```

- THE ROW'S DOOR: a way 3 wide and 4 long, straight back from the first courtyard's back wall into hall A's front wall, near its
  west end; a door in it that opens as he nears, as every door does.
- HALL A and HALL B: each 27 tiles long and 4 deep. Four cells off each hall's back wall: each cell 4 tiles across and 3 deep
  (one cell of hall B, the deep cell, 4 deep), three tiles of rock between cell and hall and between two cells (`addCells`' own
  measures: 7 from one cell to the next), the row of four centred with a tile to spare at each end. Each cell is come into by a
  way 3 wide across that rock, and **its door stands at the hall's end of the way, in the hall's back wall**, so that it is seen
  face on from the hall (today's Crypt cells may have it at either end).
- THE GUARD ROOM: 9 deep (its back wall 5 tiles further back than the halls'), 9 to 16 long: it takes whatever length is left so
  that the turnkey's gate comes out over the fifth courtyard's middle. Joined to the halls by ways 3 wide across 3 tiles of rock.
- THE TURNKEY'S ROOM: 11 by 9, the row's end. HIS GATE: in his room's front wall, a way 3 wide and 4 long down into the fifth
  courtyard's back wall.
- **IN ONE LINE**: hall A's way on, the guard room's two ways and hall B's way on all on one line along x, so that from hall B's
  near end he sees down its length into the turnkey's room, its brazier and the turnkey at his desk: the row's end is seen coming.
- About 650 tiles of floor; the row stands 15 tiles back from the courtyards' back walls (the map grows about 16 tiles that way).

### 1d. The doors and the prisoners

**THE CELL DOORS** (a door of their own kind; `doors.gd`). His rules for doors stand: “Doors are always unlocked and open as you
get near them”, and “I don’t want monsters to open doors”. Nothing in the row opens a door but his coming.
- SHUT: wall to everything, as a door is today; what is in the cell is asleep and out of his reach (`monsters.gd shut_in`, as now).
- THE ROW WAKES: the first time he steps into a hall, the grille of every cell in it that holds prisoners lights with their eyes,
  the nearest first, the next 0.08 s after, down the hall. They stay lit until the door opens. An empty cell's grille stays dark.
  So the moment he comes in he can read the hall: three of four lit. (Drawn only; the prisoners themselves are still asleep.)
- THE RATTLE: while he is within 6 tiles of a shut door that has prisoners behind it, it jolts in its frame, dust shaken from its
  head, its hasp's ring swinging, unevenly. It is the door's wind-up: the art rulebook's warning pose, for a door.
- IT BANGS OPEN when he comes within **4 tiles** of its middle (an ordinary door opens at 2.6). The hall is 4 deep, so anywhere in
  it level with a cell is close enough: the row cannot be crept past along its front wall. The door is flung out against the wall
  beside it in a flash, rebounds and settles, the dust falling: big wind-up (the rattle), lightning strike, big wind-down, as
  Movement 9 asks. Two neighbouring doors can open together if he passes between them.
- The prisoners come out one at a time through the one-tile doorway (the door's own width does it: no rule needed), waking by the
  game's own rule (9 tiles, in sight) as the door opens.
- An empty cell's door opens the same way, with no rattle, on nothing but straw, an urn or a barrel, and a skeleton slumped in
  irons against the back wall that never rises.

**THE PRISONERS.**
- **THE DEAD IN IRONS** (a skeleton in irons: a look of the floor's own skeleton, 1g): its life, its blow and its pay the floor's
  skeleton's (30 life, 6.1 to 9.8, 8 experience on floor 2), its one blow drawn new (both cuffed fists brought down together), its
  pace **2.2 tiles a second** (the skeleton's is 3; the first floor's softball skeletons go at 2). He walks at 4.6, so the dead he
  walks past do not catch him: they follow him, as every awake monster does, and string out behind him in a line down the hall.
  The row needs no rule for it; it is the condemned's line, behind him now.
- **SHADES**, the floor's own (19 life, 23 a blue one; 3.4 tiles a second; their rake, their rime that slows him). Quick where the
  dead in irons are slow: a different fight in the same hall.
- **THE KEEPERS**: cultists, the floor's own, at the guard room's table (the cult keeps the prison now; floor 2's thread of the
  cult's black candles is on their table).
- **THE WARDERS**: four skeletons, the turnkey's own pack (1f).

**WHAT IS IN EACH ROOM** (the row's own table, laid as the strongholds' waves and floor 5's keybearers are, not by the budget's
dice; shuffled by the floor's seed within the rules given):

| room | what is in it | monsters |
|---|---|---|
| hall A, the first cell | always 2 dead in irons: the lesson (a door rattles, bangs open, two shamble out, slow) | 2 |
| hall A, cells 2 to 4, shuffled (cell 2 never the three in irons, so two cells of irons are never side by side) | 3 dead in irons; 3 shades; empty (the slumped one, an urn) | 6 |
| the guard room | 5 cultists, a pack laid as the floor lays one (blue one time in four by the floor's dice), never yellow | 5 |
| hall B, cells 1 to 4, shuffled | the deep cell, 4 dead in irons; 3 shades; 2 dead in irons; empty (the slumped one, a barrel) | 9 |
| the turnkey's room | the turnkey, and 4 warders: a yellow pack, he its leader with the floor's word for a leader, they his minions with half of it | 5 |
| in all | 11 dead in irons, 6 shades, 5 cultists, the turnkey and 4 warders; 8 packs; 2 cells empty | 27 |

### 1e. The pacing: so it is not a corridor of the same fight

What changes from one beat to the next is the kind of danger, not just how much. Seconds at the floor's test hero (level 2, 35
damage a second), by the plan's model (each pack 6 s, and its life over the hero's damage).

| beat | what happens | what is new in it | about |
|---|---|---|---|
| 1. the row's door | out of the night into the dark block; the front clears | indoors, torchlit, quiet | 3 s |
| 2. hall A wakes | the eyes light down the hall: three of four cells | he can read what is coming | 1 s |
| 3. the first cell | rattle, bang, two dead in irons shamble out | the lesson: slow, easy, they follow | 8 s |
| 4. cells A2 to A4 | the shades (fast, their rime slows him), the three in irons, the empty one (a breath, an urn to break) | three different beats in any order; the line grows behind him if he walks on | 20 s |
| 5. the guard room | room to move; five cultists' fire sigils under him; the line of irons coming in behind | the crowd: the room to mow them down | 15 s |
| 6. hall B wakes | eyes again: three of four; the turnkey seen at the hall's end | the end in sight | 1 s |
| 7. cells B1 to B4 | the deep cell (four at once, the biggest spill), the shades, the two, the empty one | the same hall, harder, in a new order | 22 s |
| 8. the turnkey | his room, his brazier, his name in yellow; his club; his irons slow him and the line closes in | the row's two dangers meet in him | 15 s |
| 9. the key and his gate | the key skids from his ring; his gate rises; out into the fifth courtyard | the reason to have come | 3 s |

About 1.5 minutes of fighting and 1.1 of walking: **the row is about 2.5 minutes of the floor**. A hero who walks straight through
without stopping meets every prisoner anyway (the doors open as he passes), but in one long line behind him at the guard room or
the turnkey: his choice, and the turnkey's irons make it costly.

### 1f. The turnkey

A champion's pack, as the card says, not a mini-boss: no gate, no intro, no life bar across the screen. But a leader of his own,
as the rulebook allows: “Pack leaders that are different mobs can have an extra attack if it seems right.” He has one move more
than his warders, as every leader does (the rulebook: “one move more than they have”), and it is his own, not the champion's cry.

- **SIZE AND NUMBERS**: the skeleton champion's (his size, radius 0.34; three times his warders' life, about 90 on floor 2; his blow
  10.2 to 15.4; his pace 1.6). Pays as the champion does (30 on floor 2), times the floor's factor (1i).
- **THE COSH** (his basic blow, within 1.6 tiles): an iron-shod club wound back over his shoulder, the keys swinging, held a moment
  (the warning pose), then brought down in a flash with his weight behind it. His whole blow.
- **THE IRONS** (his own move; from 2.5 to 7 tiles, in his sight, once every 8 s at most): he unhooks a set of irons from his belt
  and whirls them overhead on their chain (0.75 s). His line of throw is marked on the floor from him out to 7 tiles in the enemy's
  pink burning to gold; it follows the hero, and holds still 0.2 s before he lets go (the bone marksman's great shot's way, so the
  hero already knows how to read it). Then the irons fly along it, 14 tiles a second. The first thing they meet: the hero (0.6 of
  his blow, and **in irons: 40% slower for 2.5 s**, the irons drawn on his ankles in plain iron, no glow) or a wall. They lie where
  they fell for a second and are gone. With a Shade's rime on him as well, the slower of the two holds; the two never add.
  Why it is his: he is a jailer, and it makes the row one fight: slowed, the line of dead he walked away from catches him.
  (The Chained One's hook is the nearest thing in the game; the irons neither hold him nor drag him.)
- **WHAT MAKES HIM READ AS THE END OF THE ROW**: his room is the row's last and widest, lit by its brazier, at the end of a straight
  hall he is seen down from its start (1c, in one line); he waits at his desk facing the hall, his warders two and two before him;
  his look (the great ring of keys at his hip, a jailer's hood, not the champion's helmet); his name in yellow, a leader's; the
  shut gate in his wall is the row's only way on.
- **HE FALLS** as the champion does; his key ring hits the floor last with a clang, and **THE KEY** skids out of it, lying where he
  fell (beside him, or at his feet where beside him is no floor), as floor 5's keybearers' keys do; taken by walking over it
  (`monsters.gd` quest item "key"), shown on the screen as held (as floor 5's are). **HIS GATE RISES** (1.1 s, as a boss's gate
  rises when its boss is dead). From the courtyard side the gate is seen shut until then.
- **HIS NAME**: Story's.
- A fall (Normal): the floor is laid fresh, as today; the row with it.

### 1g. The key and the vault

- **THE VAULT**, as today (a side room, and behind its sealed door the vault with its two chests: a better piece, perhaps two, and
  twice the gold), moved: hung off the south side of the last row of courtyards, off the third courtyard from the walk's end. So it
  is met in the floor's last third, with the key, from its first third, already in hand.
- **THE KEY OPENS IT as well as POWER.** He comes within 2.6 tiles of the sealed door carrying the key: the key turns in a lock
  plate under the slab's rune (0.6 s), the rune goes out, and the door swings open as a sealed door does, and stays open; the key is
  gone from what he holds. As floor 5's temple door takes its keys (`temple.gd`): on his coming, no button.
- A Strike with POWER opens it as today. If POWER opened it first, the key opens nothing and is gone when he leaves the floor.
- **THE DOOR'S LINE** the first time it is seen from near names both ways in (today it names POWER alone). Story's words.
- **NOT A BIGGER PRIZE.** What is inside stays as it is: the key is a way in for every hero, whatever his words, and the turnkey's
  pack is its price. The vault was the one place of floor 2 a hero without POWER could not have; now the row is how he earns it.

### 1h. What Art must draw (pictures first; each piece one of floor 2's own, toward its 40 to 50)

All in floor 2's night: the grounds' stone, iron, timber and straw (`src/art/grounds.ts`), the gaoler's room's walls inside. Light
from the upper left, three tones a material; nothing cyan (there is no friend here but the hero); pink burning to gold only on the
enemy (the prisoners' and the turnkey's eyes and edges, the eyes in the grilles, the irons' line on the floor); the torches and
braziers an honest orange. Real shapes, not circles and squares (rule 9). Each checked at a phone's size (844 by 390) and beside the
Gate Ward and the Brawler (rule 10). Every animation as big, wild, kinetic and weighty as it can be (Animations 1), wind-up and
wind-down big, the strike a flash (Movement 9).

1. **THE CELL DOOR** (the row's most important piece; along x and along y). One tile wide in a three-tile stretch of the hall's back
   wall, its piers the wall's stone, a big lintel block over it. A low, heavy oak door, three iron straps from big hinges, studded,
   a lock plate with a hasp and ring, a small grille of four bars at head height. Its states:
   - shut and dark (an empty cell, or one whose eyes have not lit);
   - shut and full: in the grille's dark, the eyes of what is behind it, two points of the enemy's pink burning to gold for each, one
     to four pairs at different heights, blinking out of step every 2 to 4 s; they must read at a phone's size;
   - the rattle: four frames, the leaf jolting a pixel or two in its frame, dust puffing from its head, the ring swinging, the eyes
     jostling; played unevenly, about 8 a second;
   - banging open: from shut to flung back flat against the wall in two frames, a burst of dust, a rebound and the settle over 0.3 s;
   - open: flat against the wall beside the doorway, the cell's dark beyond.
   The indoor halls drawn for him before he chose the grounds (`docs/mockups/floor2_look/`, set aside) had cell doors: look B's oak
   doors studded with iron under round heads, the darkest of the three, are the start (the eyes read best on it), in the gaoler's
   room's stone. Art's call.
2. **THE CELL INSIDE**, 4 by 3 tiles (one 4 by 4): straw, a slop bucket, a pallet of boards, a chain and empty shackles on its back
   wall, strokes scratched by the door in fives (never letters). For an empty cell, a skeleton slumped in irons against the back wall
   (a piece; it never rises), an urn or a barrel.
3. **THE HALLS**: the gaoler's room's walls (80 high, fading as the game's) and flags, with bays of their own: the cell door (1), a
   torch in its bracket with soot over it, empty irons hung on a ring, a small barred hatch on the night with the moon grey on its
   sill; along the back wall's foot the grounds' own straw and gutter.
4. **THE ROW'S DOOR**, from the first courtyard: in the block's face, the grounds' gaoler's door made the row's (a way three tiles
   across under a round arch, two oak leaves, shut until he nears, then swung back), a caged lantern over it; and the block's front
   and roof clearing as he steps in (Places 9).
5. **THE GUARD ROOM**: the keepers' long table (an obstacle two tiles by one) and two benches, one kicked over; a rack of cudgels and
   irons on the wall; a brazier in the middle, the room's light; the cult's black candles on the table; a stool, a pail.
6. **THE TURNKEY'S ROOM**: his high desk with the great ledger open (its lines grey rules, no letters) and his stool; on the back
   wall a board of pegs, every peg empty (the keys are on his ring; the gaoler's room has the full one); a brazier; a barred window
   high on the night.
7. **HIS GATE**, both sides: the grounds' gatehouse (`gateway`, its `barred` kind) with its portcullis down, and its rise in 1.1 s
   (the Headsman's yard gate's fall, run the other way, is the guide).
8. **THE DEAD IN IRONS** (a look of the floor's skeleton, on the heroes' bones as the skeleton is): iron cuffs on both wrists joined
   by a short chain, an iron collar, a fetter on one ankle trailing a tile of chain that drags and scrapes after it. Its walk: the
   skeleton's plodding, brittle step, shorter, the fettered leg dragged, painted for 2.2 tiles a second (feet grip the floor). Its
   blow: both cuffed fists raised high together and held (the warning pose), brought down in a flash with the chain between them,
   the follow-through dragging it forward. Coming out of a cell: stumbling through the doorway, a hand on the frame. Its death: the
   skeleton's crumble, the irons dropping last with a clank. A brief (the art rulebook's "A new character") with it; Design's answers
   proposed: (1) the condemned's dead, in the cells of floor 2's row; (2) enemy; (3) small, fun to smash; (4) plodding and brittle,
   slower, dragging its chain; (5) the irons and the dragging chain; (6) nothing in its hands: it strikes with its cuffed fists;
   (7) it crumbles, the irons falling last; (8) never pitiful or comic.
9. **THE TURNKEY** (a new figure, on the champion's bones and at his size). A jailer's hood of old leather, no helmet; a long leather
   apron over rusted mail; at his left hip a great iron ring of keys as wide as his ribs, a dozen keys on it; at his right a set of
   irons on a hook; an iron-shod club. At a glance: the ring of keys. His clips: standing (he turns a key over on the ring: a habit,
   alive when still); his walk (heavy, unhurried, the keys swinging and settling); the cosh; the irons (unhooked, whirled overhead,
   flung: the wind-up big, the throw a flash, his arm following through); his death (the keys last). His brief, Design's answers
   proposed: (1) the turnkey of the condemned's row, floor 2, at its end; (2) enemy; (3) the champion's size, menacing: the row's end;
   (4) heavy and unhurried, a jailer's walk; (5) the great ring of keys; (6) a club, and irons on a chain he throws; (7) he goes down
   as the champion does, his key ring striking the floor last and a key skidding out; (8) never the skeleton champion with a hood on,
   never a knight, never a cultist.
10. **THE IRONS**: in flight (spinning on their chain, a blur and speed lines at the flash); on the hero's ankles (plain iron, a short
    chain: it shows why he is slow); lying where they fell, fading.
11. **THE KEY**: on the floor and as held, as floor 5's keys are drawn. **THE SEALED DOOR'S LOCK**: a lock plate under the slab's rune,
    the key turning in it (six frames), the rune going out; then the door's own opening.

### 1i. The pay, held (`levels_and_experience.md` part f)

- OLD PAY (floor 2 today, the Headsman left out): 1,834.
- NEW PAY, expected: the courtyards and branches a quarter more, about 2,293; the row about 240 (11 dead in irons at 8; 6 shades at
  6 to 8; 5 cultists at 10; the turnkey 30; his 4 warders at 8): **about 2,533**.
- **THE FACTOR: min(1, 1.15 × 1,834 ÷ 2,533) = about 0.83** (part f expected 0.77 for a floor half as big again in monsters; the
  monsters here grow by 1.4, so a kill gives up less). The true factor is worked by the exporter from the floor as laid.
- **HELD PAY: 2,109**, 15% more than today, as part f has it for every bigger floor: so part f's model of the hero's level holds as
  it stands (he comes into floor 3 at about 5.7, the band 5 to 6). The Headsman, the chained rare and the vault's gold and gear are
  not touched.

### 1j. The minutes against 13 to 15

The plan's model, at the test hero (level 2, 35 damage a second): walking, the walk to clear at 4.6 tiles a second × 1.3; each pack's
common monsters' life over twice his damage a second, named and rare over once, and 6 s a pack; the Headsman his good fight once
tuned (`bosses_and_barrier.md` part h: 34 s).

| | today | bigger, with the row |
|---|---|---|
| walk to clear (part 4's count) | 869 tiles: 4.1 min | about 1,445 (1.66 times, the mock): 6.8 min |
| the courtyards' and branches' fights | 30 packs: 4.6 min | about 36 packs: 5.6 min |
| the cell row's fights | | 8 packs: about 1.1 min |
| the vault, the Headsman | 0.6 min | 0.65 min |
| **in all** | **9.3 min** | **about 14.2 min** |

**About 14.2 minutes: inside 13 to 15**, and 79% of floor 9 by the same count (17.9 minutes; the plan's 16.9 was one draw of the
walk, part 4). The row is about 2.5 minutes of it.

### 1k. What Build does

1. **THE SWITCH**: floor 2 laid bigger is its own folder, `assets/floor2v3/`, picked while its switch is on (as `files_of` picks
   the remade floors' `v2` today), **off until his yes to its pictures**.
2. **THE MAP-MAKER** (`src/game/dungeon.ts` `planOpen` with the grounds on; `src/game/grounds_way.ts`):
   - the grounds' grid five across (`GROUNDS_HALL` gains its own column count; `OPEN_HALL`'s four stay for any other open floor),
     three deep; for the grounds he comes in on the first row (`enter` 0);
   - THE ROW, grown after the grid and before the branches (a new step beside `addCells`): its rooms (two halls, the guard room, the
     turnkey's room, eight cells: a level room kind for each, the cells `cell` as today, marked as the row's), its ways and its three
     kinds of door (the row's door, an ordinary door; each cell's door, the new kind; his gate, a gate down until the turnkey dies),
     laid to fit between the first and fifth courtyards' back walls as 1c says; indoors, as the gaoler's room is (`inGaol`'s rule
     taken to the row: no sky, the indoor dark);
   - the grounds' branches four, the vault first and where 1g puts it, none on the north side between the row's doors or on the east;
     three rooms of elites; the grounds' budget a quarter more;
   - the row's monsters by its own table (1d), not by the dice; its pieces (the cells', the halls', the guard room's, the turnkey's
     room's) laid with it; the long walk and the story's beats in the courtyards as now (the row is not on the walk);
   - the exporter writes `floor2v3` (its `layout.json`, `monsters.json` with part f's `payHeld`).
3. **THE GODOT GAME**: the dead in irons (a kind of its own, the skeleton's numbers, its pace 2.2); the turnkey (a kind of his own:
   a script as the keybearers have, his cosh and his irons, his drop of the key); the cell doors in `doors.gd` (open at 4 tiles; the
   rattle within 6 while shut and full; the eyes and the row waking, drawn); his gate rising on his death (as a boss's gate rises);
   the sealed door taking the key (as `temple.gd` takes floor 5's); the irons' slow and a Shade's rime not adding.
4. **THE LOOK** recorded again from the game for the bigger floor (`tools/godot_looks.ts`, floor 2) once Art's pieces are in.
5. **THE CHECKS** (only this floor, as CLAUDE.md asks; no whole suite): on a few seeds, the floor's measures (ground about 4,800 to
   5,500; straight way 150 to 175; walk to clear 1.55 to 1.75 times today's by part 4's count; the yard at the far corner; the map
   within 160 across); the row laid every time (eight cells, the table's counts, the first cell's two in irons, the turnkey's gate
   over the fifth courtyard); part f's check for its pay; one playthrough of the row at a phone's size (doors rattling and banging,
   the line following, the irons, the key, his gate, the vault by key and by POWER); then the pictures, to him.

---

## 2. FLOOR 4, THE OSSUARY, LONGER, WITH THE DIGGERS' BREACH

### 2a. Today

Floor 4 as the Godot game lays it (`godot/assets/floor4/`, seed 1). Its look is his pick of 2 Nov, “A with B's break-in
(Recommended)” (the candlelit chapel of bones, and near the way in one or two walls burst open with the mine's rock); its story his
pick “The miners dig in (Recommended)” (the quiet dead, the dead dug out, the cult among the bones, the miners' last camp, the breach,
then the Amalgamation).

**It is not yet laid as the combo floor he picked.** His pick for floor 4 is combo (`CRYPT_KINDS` in `src/game/dungeon.ts`), but the
map-maker lays a floor as its kind only once he has said yes to its maps, and so far that is floors 1 and 2 (`LEVEL_KINDS.floors`
is `[1, 2]`). Floor 4 today is the Crypt's plain layout: twelve rooms on its main path, four branches (two of them with a room to
cross first), no way round, a gate with its lever in a nook, a room that locks, one cell block of four empty cells. (The first
version of this paper said "five branches, two ways round": that was the combo's count, not today's floor. Corrected here.)

| | today |
|---|---|
| ground | 3,193 |
| the straight way | 231 |
| walk to clear (part 4's count; the plan printed 739) | 826 |
| off the way | 31% |
| packs; monsters (the Amalgamation left out) | 31; 197 (two of the packs a mini fleshmancer and his daggers) |
| what its monsters pay, the Amalgamation left out | 3,044 |
| minutes at its test hero (level 6) | 10.1 (the plan: 9.3) |

It has no place of its own: its gate and its locking room are mechanisms, and the story's breach is a scene of pieces in a room.

### 2b. The floor, bigger: the combo he picked, not more rooms

A mock of floor 4's own map-maker was laid on 20 seeds for each case (part 4 says how; it lays today's floor within a few per cent:
ground 3,258, straight way 244, walk to clear 782, packs 29, against today's 3,193, 231, 826, 31). What each case comes to, its
figures carried to the real floor by those same few per cent, and its minutes by the plan's model (part 4's count of the walk):

| floor 4 laid as | ground | straight way | walk to clear | packs | minutes |
|---|---|---|---|---|---|
| today (plain, 12 path rooms) | 3,193 | 231 | 826 | 31 | 10.1 |
| combo, his pick (12 path rooms, 5 branches each with a room to cross, 2 ways round) | about 4,100 | about 225 | about 1,125 | about 40 | 12.9 |
| **combo and the breach** | **about 4,380** | **about 225** | **about 1,225** | **about 40, and the breach's 2** | **14.1** |
| combo, 14 path rooms, and the breach | about 4,900 | about 265 | about 1,375 | about 46 | 15.8 |
| combo, 16 path rooms, and the breach (what card 8 asked, as card 7) | about 5,200 | about 290 | about 1,455 | about 50 | 16.7 |
| combo, 16 path rooms, 7 branches, 3 ways round, and the breach (the first version of this paper) | about 5,830 | about 300 | about 1,695 | about 56 | 18.9 |

So the first version of this paper was wrong about floor 4: it scaled today's plain floor by its rooms, and missed that the combo
layout he has already picked grows the floor by a third before a room is added. **Floor 4 needs no more rooms on its main path.**
Laid as the combo he picked, with the breach, it comes to about 14 minutes, the middle of 13 to 15 (and 79% of floor 9 by the same
count); sixteen rooms would make it nearly 17, nearly as long as floor 9.

- **THE LAYOUT**: the combo, as `LEVEL_KINDS` would lay it with floor 4 in it (twelve rooms on the main path; five branches, each
  with a room to cross before its vault or lair; two ways round; the gate and its nook; the room that locks; the cell block), and
  the breach grown after (2c). The map's limit stays 160 (the mock's widest, with the breach, was 156).
- **ITS MONSTERS**: the budget about 1.3 times today's, so that its packs stay today's size as its rooms grow by as much (the
  map-maker deals a floor's budget out over its rooms' packs: more rooms and the same budget would only make every pack smaller):
  about 40 packs, about 256 monsters, and the breach's 9 laid monsters (2d), about 265 in all (floor 9 has 347); the dead the
  lesser fleshmancer raises on top, worth nothing.

### 2c. The diggers' breach: the place

**What it is.** The miners came up from the mine below (floor 5's) and broke into the buried chapel; what they broke into was the
charnel, and the bones poured out. The cult took the breach for its own: a lesser fleshmancer stands at the heap, raising the dead
out of it, his dagger cultists round him. (The rulebook, of the Fleshmancer of floor 5: “He is the one creating the ossuary guys and
the giant amalgamation.” Here is one of his own at that work.) It is the story's breach made a place: the floor's story ends at it,
then the Amalgamation.

**Where.** In a wall of a room of the main path between 60% and 85% of the way, one of the rooms the story's last beat is laid in.
Never the room that locks, the gated room, the cell block, the Amalgamation's hall or the room before it. The opening is three tiles
of a wall at least nine long, its middle three tiles or more from the wall's ends, with room behind it for the drift and the gallery
(the map-maker's own gaps: three tiles of rock from the room the drift leaves, four between the gallery or the pass-by and any other
room, three from any corridor). In the mock a room with that room behind it was found on every seed, some only after the floor had been laid again (28 times
over the 20 seeds, 1.4 a seed), as the map-maker already re-lays a plan that does not fit. Where it fell, over the 20 seeds: 72% of the way along the main path on average; its mouth about 170 tiles from where he
comes in, the Amalgamation's gate about 70 tiles on from it. The look's break-ins near the way in (rock burst through, no way
through) stay as they are: the floor starts with the mine breaking in, and ends at the place it broke through.

**The layout, in tiles.** Plan view.

```
                         THE GALLERY  15 x 11  (raw rock)
          +-------------------------------------------------+
          | [shaft 2x2,    THE CUT: 5 tiles of the charnel wall |
          |  windlass]       laid open; THE HEAP 3 x 2 below it |
          |                   \ the slide's fan: 100 deg, 5   /  |
          |  cart on the       \   tiles from the heap's foot /   |
          |  rails' end          \                          /     |
          | [strongbox]          (the lesser fleshmancer)          |
          +--------------------+   +-----------------------------+
                               |   |   the drift, its second leg: 6 to 8 long, 3 wide
                           +---+   +---+
                           |  PASS-BY  |   5 x 5: the watch, 4 dagger cultists; the miners' tools, a lantern
                           +---+   +---+
                               |   |   the drift, its first leg: 8 to 10 long, 3 wide, the rails down it
   ===== the host room's wall ======[THE BREACH]====== (three tiles broken through, timbered) =====
                         the host room, on the main path
```

The drift turns at the pass-by, left or right, so the gallery is never straight on from the breach: from the host room he sees the
breach, its glow and the drift's first leg, not the heap. **From the breach's mouth to the heap: about 30 tiles** (the mock: 30 on
average), about 10 seconds' walk for a skeleton. About 240 tiles of floor in all.

### 2d. The breach, beat by beat

At the floor's test hero (level 6, about 52 damage a second). Each beat: what happens, its danger, and how it reads on a phone (844
by 390). Two rules hold all through: what warns is the enemy's pink burning to gold, and only what warns glows (the bones, the
scree, the dust are plain); and he makes one act at a time (his fire, his raising, his slide never overlap: the game's acts already
work so), so there is never more than one of his marks on the floor at once.

**Beat 1. FIRST SIGHT: THE HOST ROOM.**
- What happens: he comes into a room of the chapel with a broken wall: three tiles of it gone into the dark, timber props holding
  the mine's rock over the gap, a miner's lantern on a prop. As it first comes into his sight, a pink-gold glow swells deep inside
  it (0.3 s up, a second down) and the clatter of bones is heard from it. **THE TIDE BEGINS** (the breach's mouth in his sight, or he
  within 24 tiles of it by the floor's ways).
- Danger: none yet. About ten seconds later the first of the tide stumbles out.
- On a phone: the breach is the one opening in a wall that glows, and the glow is the enemy's colour in the chapel's grey and its
  candles' honest yellow: it reads as "something of theirs, in there" from across the room. The miner's lantern beside it is plain
  orange, so it is never mistaken for the warning.

**Beat 2. THE TIDE, ON THE MAIN PATH.**
- What happens: every 8 seconds, while the lesser fleshmancer lives and fewer than **3** of the tide stand, the heap gives up one
  skeleton (the floor's skeleton, 45 life, 3 tiles a second: `fleshmancer.gd raise_dead`); it walks the 30 tiles out (about ten
  seconds) and comes for him by the floor's ways wherever he is, awake from the first. **Worth nothing**, as everything a monster
  calls up is today. It pauses while he is more than **40 tiles from the breach's mouth** by the floor's ways, or in the
  Amalgamation's hall, and goes on when he comes back. (In the mock, 40 tiles from the mouth takes in about three rooms of the main
  path and one off it, 3.7 rooms in all: the rooms around the breach. The first version of this paper measured the 40 from the heap,
  which in the mock reached only the host room itself; corrected.)
- Danger: a drip, not a wave: one skeleton is nothing, but one arriving every 8 seconds on top of a pack he is fighting, three at
  most, is a cost to staying. He chooses: finish the rooms round about with the drip coming, or go in and stop it.
- On a phone: each raising flashes the breach's glow again; ten seconds later a skeleton white with bone dust comes out of it. The
  white dust sets the tide's dead apart from the floor's own skeletons (they are the heap's: worth nothing, and endless), and the
  pulse at the breach says where they come from. No mark on the floor: they are seen, not warned of.

**Beat 3. THE DRIFT.**
- What happens: through the breach the chapel's stone gives way to raw rock: a tunnel three wide, a timber set every three tiles,
  the miners' rails down the middle, the glow brighter ahead. As he passes a set, grit runs from its cap and a prop creaks (one of the
  floor's moments around him: Places 8; it never hurts).
- Danger: any of the tide on its way out meets him head-on in the drift, one at a time in three tiles' width: easy, and the drift's
  lesson that the tunnel is narrow.
- On a phone: the walls darken and warm from grey to the mine's brown; the lit timber sets stepping away into the dark show the
  drift's length and its turn ahead.

**Beat 4. THE WATCH, AT THE PASS-BY.**
- What happens: at the drift's elbow a 5 by 5 widening where the miners left their tools: four dagger cultists of the floor, a pack
  as the floor lays one, wake as he comes round into it.
- Danger: their frenzy of stabs in a space with no room to back off; the tight fight before the wide one.
- On a phone: the daggers' own warning pose (the blade drawn back), already in the game. The turn hides the gallery until the watch
  is passed.

**Beat 5. FIRST SIGHT OF THE GALLERY.**
- What happens: the drift's second leg opens into the gallery. Across it, under the cut in the far wall (the stacked dead of the
  charnel laid open in section), the heap; at the heap, the lesser fleshmancer with his arms raised over it, his yellow name; his four
  daggers turning. The heap shakes; his fire runs down onto it.
- Danger: the rush: four daggers and, 1.5 s into the fight, his first raising (two dead out of the heap). He does not come to meet
  him: he keeps within 4 tiles of the heap's foot.
- On a phone: the room is lit from one place, the heap, by his fire on it: the eye goes to the heap and the man at it. The drift
  enters the gallery from a side (it turned at the pass-by), so the heap and the ground before it are seen across, not head-on: the
  fan of the slide (beat 6) is seen whole when it is first marked.

**Beat 6. THE FIGHT AT THE HEAP.** Three dangers, each from a different place and each warned its own way:
- THE CROWD: his four daggers, then the dead he raises: every 8 seconds, while fewer than 4 of his dead stand (the tide counted
  with them), the heap shakes for 0.6 s (`fleshmancer.gd heap_shake`), his fire runs down onto it, and two skeletons claw up out of
  its side nearer the hero, 0.16 s apart, each 1.4 s coming up (as the Fleshmancer's do from his heaps). Read: the shake and the fire
  on the heap 0.6 s before; then the dead coming up, slowly enough to be struck down before they stand.
- HIS FIRE, close: his basic blow, as today: within 3.2 tiles, claws cocked and held, then the stream whipped across before him out to
  3.6 tiles, the floor burning in five lanes for 2 s. Read: his held pose with the fire in both claws; then the burning lanes,
  pink-gold, to step out of.
- **THE SLIDE** (his own move: one more than his daggers have, as the rulebook gives a leader): while the hero is within 6 tiles of
  the heap's foot, at most once every 11 s.
  - Wind-up (0.9 s): he turns to the heap and flings both arms up and wide, and holds them (the warning pose); the heap's face cracks
    in lines of pink burning to gold; and **a fan is marked on the floor from the heap's foot, 100 degrees wide and 5 tiles out,
    filling from the heap outward** over the 0.9 s: its edge and its arc bright from the first frame, its inside filling dim enough
    that the floor, the hero and every monster in it stay in sight (Animations 4).
  - Strike (a flash): he drags both hands down; the heap's face lets go and a wave of bones pours out over the fan in two or three
    frames, skulls bouncing and rolling on past its edge, the screen kicking and the blow landing with the rulebook's tenth of a
    second's freeze. Whoever is in it (the hero only; his own dead and daggers are his) takes 0.9 of his blow and is thrown back 1.2
    tiles, away from the heap.
  - Wind-down: he sags a moment, spent; the fan is left as **SCREE**, loose bones over its tiles, plain, 30% slower to cross, for 4 s,
    fading in its last second.
  - The heap is a step smaller after each slide: three steps in all, then it slides no more (drawn only; the raising goes on from
    what is left).
- Danger, together: the crowd pins him; the slide punishes standing in front of the heap to reach the man; the fire punishes
  standing next to him. The way to win: come at him from the heap's side, out of the fan, cut down what is between, kill the man at
  the heap. A hero who fights at range can stand off from him (his fire reaches 3.6 tiles), but then his daggers and his dead come for
  her. About 25 s of fighting at the test hero: his life is little (105); the fight is the crowd and the slide.
- On a phone: at any moment at most one of his marks is on the floor, because he acts once at a time: the fan (from the heap,
  wide), or his fire's lanes (from him, near). Each has its own shape and its own place, so they are never confused.

**Beat 7. THE FALL.**
- What happens: he goes down (his death as today). Every dead he raised, in the gallery and on the main path, falls where it stands
  (`fall_with`, as today); the heap stills and its fire dies; a puff of bone dust rolls out of the breach's mouth into the host room
  once (0.6 s), and its glow is gone for good. His yellow pack's loot; the miners' strongbox opens to him.
- Danger: none. Stopped, and seen to be.
- On a phone: the one pink-gold light in the gallery goes out; back in the host room the breach is a dark hole with a settling cloud.

**Beat 8. BACK OUT.** 30 tiles to the breach, the drift silent, about 9 seconds' walk; the rooms around it quiet.

| beat | about |
|---|---|
| 1-2. the host room and the tide (while he clears the rooms round about) | about 15 s of the tide's fighting |
| 3. the drift | 8 s walking |
| 4. the watch | 8 s |
| 5-6. the gallery | 25 s |
| 7. the fall, the strongbox | 5 s |
| 8. back out | 9 s |

**The breach is about 1.5 minutes of the floor**, about 40 s of it fighting. A hero who never goes in has the tide for as long as he
is within 40 tiles of the mouth, and finds the gate to the Amalgamation about 70 tiles further on, out of its reach.

### 2e. The lesser fleshmancer: his brief

He is a figure already in the game (the mini fleshmancer of floors 4 and 5, the leader of a pack of dagger cultists), his look the
owner's pick of 11 Oct, “Mini fleshmancer: less like the boss” (`src/art/cultists.ts`). What is new is where he is, what he does
there, and two clips; and one change to his look (the dust), so he comes to him again as the art rulebook's "A new character" has it,
a brief and pictures. Design's answers, proposed, for him to change:

1. **What is it, and where does it live?** The lesser fleshmancer of the diggers' breach: one of the Fleshmancer's own, at work in the
   miners' gallery on floor 4, raising the dead out of the heap of bones the miners let loose.
2. **Friend or enemy?** Enemy: his eyes, his fire, his marks on the floor pink burning to gold; his one-pixel pink edge; nothing cyan.
3. **How big, and how should that feel?** The knight's height (his master is a head taller): a leader, menacing for what he does, not
   for his size. The heap is the big thing in the room; he is the one to reach.
4. **How does it move?** He floats and glides, as now. At the heap he works: he keeps within 4 tiles of its foot and turns back to it
   between his acts. Alive when still: kneading the fire in his claws and letting a little of it fall on the heap, which answers with
   a small slip of bones.
5. **The one thing you'd know it by?** As now: no staff, a claw of fire in each hand, the mask, the pointed hood, the fringe of small
   bones round his mantle. Here also the hem of his robe grey with bone dust: the heap's.
6. **What does it carry, and how does it attack?** Nothing but his fire. His fire (as now); his raising, turned toward the heap; and
   THE SLIDE, the heap brought down on whoever stands before it.
7. **How does it die?** As now (his death clip); and at his fall every dead of his falls, the heap stills and the breach goes dark.
8. **Anything it must never look like?** His master (no staff, no ribs of bone over his hood); a miner; a dagger cultist; anything
   cyan.

**What comes back to him before anything goes in**, as the rulebook asks: a sheet of him standing at the heap, front and back, beside
a hero for size; THE SLIDE and THE RAISING FROM THE HEAP as moving pictures; the gallery round him.

**His new clips:**
- **THE SLIDE** (about 1.4 s in all): turned to the heap, arms flung up and wide, held 0.9 s, the fringe of bones and his mantle's
  tails lifting in the heap's updraught (Movement 4, loose things follow), the fire in his claws flaring; then both hands dragged down
  in a flash as if tearing the heap's face off, his whole body behind them, smeared with after-images (Movement 9); then a moment
  bent and spent, his mantle settling, before he straightens.
- **THE RAISING FROM THE HEAP** (his raise clip of today, 2.2 s, aimed): turned to the heap, his claws thrown toward it, his fire
  pouring down onto it 0.8 s in, the heap shaking, the shriek at 1.1 s; then back to the hero.
- **AT THE HEAP** (his stand, at work): kneading his fire, a little of it dropped onto the heap now and then.

### 2f. What Art must draw (pictures first; floor 4's own, toward its 40 to 50)

In look A's colours (the cool grey stone and pale ivory bone of `src/art/chapel.ts`) where it is the chapel, and in the mine's ROCK
(`chapel.ts`, look B's break-in) where it is the miners'. Light from the upper left, three tones a material; nothing cyan; pink
burning to gold only on the enemy, his fire and his marks; the miners' lanterns an honest orange. Real shapes, not circles and
squares (rule 9). Each checked at a phone's size and beside the Gate Ward and the Brawler (rule 10). Every animation as big, wild,
kinetic and weighty as it can be (Animations 1), wind-up and wind-down big, the strike a flash (Movement 9). Twenty pieces, floor 4's
own, all new.

1. **THE BREACH** (the place's most important piece; along x and along y): look B's break-in (`breakIn`) made a way through. Three
   tiles of the chapel wall broken open in a jagged arch, the chapel's dressed grey stone cracked back from it a tile either side and
   the mine's brown rock showing in the break; two timber props and a cap beam holding the rock over the gap; rubble spilled on the
   chapel floor either side of the way (never on its three tiles); a miner's lantern hung on a prop. Its states:
   - dark (before the tide, and after);
   - the pulse: the enemy's pink burning to gold on the rock inside and on the chapel floor before it, up in 0.3 s at each raising,
     down over a second; at its height the timbers and the rubble rim-lit;
   - the tide coming out: a skeleton stumbling through, a hand on a prop, dust shed from it;
   - going dark: one puff of bone dust rolling out over the chapel floor (0.6 s), settling.
2. **THE DRIFT'S WALLS**: raw-rock faces, faceted, three tones, darker and browner than the chapel's grey (three kinds, so a run of
   them does not repeat), with drill-holes in rows and a smear of soot over each lantern hook.
3. **THE TIMBER SET**: two posts and a cap against the drift's walls every three tiles (wall bays); one split and sagging; one fallen
   across a corner (an obstacle, not across the way). Its moment: grit running from the cap and the prop creaking as he passes, four
   frames.
4. **THE RAILS** (floor 4's own, flat, walked over): straight, a bend at the pass-by, an end-stop at the gallery.
5. **THE PASS-BY'S TOOLS**: a rack of picks, shovels and a sledge on the rock; a lantern on a hook; sacks; a water barrel; a dropped
   helmet.
6. **THE GALLERY'S FLOOR**: raked earth, spilled ore, and bone dust thickening toward the heap until the floor is white at its foot.
7. **THE CUT**: five tiles of the far wall where the miners cut into the charnel: the chapel's niches broken open in section, the
   stacked dead's long bones end-on and their skulls in rows, bones pouring out of the break onto the heap.
8. **THE HEAP** (3 by 2 tiles, against the cut; not walked on): long bones, skulls, ribs, a pick handle sticking out of it. Its
   states: three sizes as it is spent; its shake (six frames, bones jostling, a few sliding off); its raising (a skeleton clawing up
   out of its side, bones sliding off it, 1.4 s); still and dark once he has fallen.
9. **THE SLIDE'S MARK** (on the floor): the fan, 100 degrees and 5 tiles, from the heap's foot; its edge and arc bright from the
   first frame, its inside filling outward over 0.9 s, dim enough to see through. The heap's face cracking in pink-gold lines at the
   same time.
10. **THE SLIDE**: the heap's face letting go; a wave of bones over the fan in two or three frames; skulls bouncing and rolling past
    its edge and stopping; dust; the screen's kick. **THE SCREE**: loose bones over the fan's tiles, plain, fading over its last
    second.
11. **THE SHAFT AND WINDLASS**: a black hole two tiles across in a rim of timber, the windlass over it (drum, crank, rope going down
    into the dark), a bucket on its hook. Its moment: the rope swaying, the drum creaking a quarter turn; now and then a stone rattling
    down the shaft.
12. **THE CART** on the rails' end, heaped with bones instead of ore: the miners' last load.
13. **THE MINERS' STRONGBOX**: an iron-banded chest with a miner's hasp; closed, opening, open.
14. **THE MINERS' TALLY**: strokes in fives cut in the rock by the shaft (never letters).
15. **THE TIDE'S DEAD**: the floor's skeleton with a skin of white bone dust, shedding it as it walks: a look of the skeleton, the
    tide's and the raised dead's both.
16. **THE LESSER FLESHMANCER'S NEW CLIPS** (2e): the slide, the raising from the heap, his stand at the heap; the dust on his hem.

### 2g. The pay, held

- OLD PAY (floor 4 today, the Amalgamation left out): 3,044.
- NEW PAY, expected: the floor's monsters about 1.3 times today's, about 3,957; the breach's laid monsters 196 (8 dagger cultists at
  14, the lesser fleshmancer 84); the dead he raises and the tide nothing: **about 4,153**.
- **THE FACTOR: min(1, 1.15 × 3,044 ÷ 4,153) = about 0.84.** **HELD PAY: 3,501**, 15% more than today. Part f's model holds (into
  floor 5 at about 9.0, the band 8 to 10).

### 2h. The minutes against 13 to 15

The plan's model, at the test hero (level 6, about 52 damage a second, floor 2's 35 carried by the monsters' life as the plan does);
the Amalgamation's good fight 75 s (part h); the walk to clear by part 4's count.

| | today | combo and the breach |
|---|---|---|
| walk to clear | 826 tiles: 3.9 min | about 1,225 (1.48 times, the mock): 5.8 min |
| the floor's fights | 31 packs: 5.0 min | about 40 packs: 6.4 min |
| the breach's fights (the tide, the watch, the gallery) | | about 0.7 min |
| the Amalgamation | 1.25 min | 1.25 min |
| **in all** | **10.1 min** | **about 14.1 min** |

**About 14.1 minutes: inside 13 to 15**, and 79% of floor 9 (17.9 by the same count).

### 2i. What Build does

1. **THE SWITCH**: `assets/floor4v3/`, its own switch, **off until his yes to its pictures**, which are two things: floor 4's maps laid
   as the combo he picked (as floors 1 and 2 had theirs before `LEVEL_KINDS` took them), and the breach.
2. **THE MAP-MAKER** (`src/game/dungeon.ts`): floor 4 laid as its kind, combo (`LEVEL_KINDS.floors` takes in 4, for the v3 export);
   its budget about 1.3 times (`monsterBudget` by floor); **THE BREACH** grown after the ways round and the cells (a new step): its
   host as 2c says, re-laying the plan where no host has room; the breach (three wall tiles made a way, a kind of its own so the look
   draws it), the drift (two legs, the turn left or right at random), the pass-by, the gallery (a room kind of its own), the heap in
   the level's `heaps` (as floor 5's), the shaft, the cart and the strongbox; its monsters (the watch, a pack laid as the floor lays
   one; the lesser fleshmancer and his four, a yellow pack) set there, not by the dice; the story's last beat laid in the host room.
   The exporter writes `floor4v3` with part f's `payHeld`.
3. **THE GODOT GAME**: the mini fleshmancer given a heap (`minifm.gd`: his raising out of the heap in place of his call out of the
   cult's bodies, his leash of 4 tiles, the slide as a third act, one act at a time as now); THE TIDE (its rule as 2d: begins when the
   mouth is in sight or he is within 24 tiles of it; one every 8 s; 3 at most; paused beyond 40 tiles of the mouth and in the boss's
   hall; in his script or a small one of its own); the slide's peril (`perils.gd`: the marked fan, the strike and throw, the scree,
   the hero only); the breach's pulse and its going dark; `fall_with` taking the tide too.
4. **THE LOOK** recorded again for the bigger floor once Art's pieces are in.
5. **THE CHECKS** (this floor only, no whole suite): on a few seeds, the measures (ground about 4,100 to 4,700; walk to clear 1.4 to
   1.55 times today's by part 4's count; within 160); the breach laid every time, where 2c says, its heap 25 to 35 tiles from its
   mouth, at least two rooms of the main path within 40 tiles of its mouth; the tide (begins at the mouth's first sight; one every
   8 s; three at most; paused beyond 40 tiles and in the boss's hall; all fall with him; none pay); the slide (marked 0.9 s before;
   strikes only in the fan; the scree slows; the hero only; never while his fire's lanes burn); part f's check; one playthrough at a
   phone's size; the pictures, to him.

### 2j. Story, for both floors

- Floor 2: the turnkey's name; the sealed door's line naming both ways in. Nothing else written: the stories are told by rooms only.
- Floor 4: the lesser fleshmancer's name if he is to have one (today a leader is named by his word and kind); the story's last beat,
  "the breach", laid in the breach's host room, so the floor's story ends at it.

---

## 3. FOR HIM: ONE QUESTION

As a pop-up, our pick first, his own words always possible.

1. **"In the Ossuary, a lesser fleshmancer in a side gallery raises the dead from a bone heap, and while you are near the breach
   they walk out into the rooms around it to find you, one every 8 seconds and never more than three at once, worth no experience,
   until you go in and stop him. Keep that pressure?"**
   - **Yes, they come out until he's stopped (Recommended)**
   - Only once you're in the gallery
   - Fewer: one every 15 seconds

Nothing else needs his word before Build begins. The pictures come to him before anything goes live (PICTURES FIRST): both places;
floor 4's maps laid as the combo floor he picked (he said yes to floors 1's and 2's maps before they were laid so); and the briefs
for the two new figures, the turnkey and the dead in irons, and for the lesser fleshmancer again (a new place, new clips and the dust
on his hem), with Design's answers above for him to keep or change (the art rulebook's "A new character"). The floors' lengths are
his pick already (“13–15 minutes (Recommended)”), and the pay rule his pick of 2 Dec (“Keep levels on track (Recommended)”).

---

## 4. HOW IT WAS MEASURED, AND HOW LONG IT TOOK

- **TODAY'S FLOORS**: from `godot/assets/floor2/`, `floor4/` and `floor9/` (`layout.json`, `monsters.json`), with short scripts of my
  own done the plan's way (its own scripts are in another chat's scratchpad; mine are in this session's scratchpad, `m/`): ground
  the walk grid's tiles; the straight way the steps on floor tiles from where he comes in to the boss; off the way the ground more
  than 12 steps from it. These three match the plan exactly (3,534, 120, 65%; 3,193, 231, 31%).
- **THE WALK TO CLEAR, AND WHY THE TWO COUNTS DIFFERED.** The plan's rule: the shortest paths from the start to within six steps of
  each pack's middle, joined, walked out and back, then on to the boss. The first version of this paper got 844 and 755 where the
  plan printed 714 and 739, and gave both. Tried out (each floor of the plan's table, every reading of "within six steps": counted
  across the grid, as the crow flies, as the larger of the two, or as steps walked; on the floor grid or the walk grid), no reading
  gives the plan's figures on every floor. What moves the count is not the reading but **ties**: where two or more paths are
  equally short (in an open courtyard there are hundreds), a search keeps whichever it meets first, and so the order it happens to
  try its four neighbours in. Run with each of the 24 orders, the same rule gives floor 2 anything from 812 to 936, floor 4 from 739
  to 919, floor 9 from 1,284 to 1,664. The plan's figures are single draws from those spreads (floor 4's 739 is its lowest; floor
  2's 714 is below its spread, so it differs a little in something else besides). **Neither count was right; both were one draw.**
  So both cards now use one count that does not hang on the draw: the plan's rule run with all 24 orders, averaged. It gives today:
  floor 2, 869; floor 4, 826; floor 9, 1,475 (the plan: 714, 739, 1,266). Floor 9 by the same count is 17.9 minutes (the plan's
  16.9 plus the longer walk), so the bigger floors are given in minutes and as a share of floor 9 by the same count: floor 2 about
  14.2 (79%), floor 4 about 14.1 (79%). His “13–15 minutes (Recommended)” was asked against the plan's figures, where it was 77% to
  89% of floor 9; both floors sit in it either way. (A count that keeps no ties at all, the shortest tree reaching every pack, was
  tried too and set aside: it halves floor 9's walk, far below what a player walks.)
- **FLOOR 2 BIGGER**: a mock of `planOpen` with the grounds on (courtyards, the blocks six deep, the ways through them with a wall
  left now and then, the gaoler's room, the yard off the walk's last courtyard, the branches, the row as 1c lays it), 20 seeds,
  packs about two to a courtyard. Its today comes out close to the real floor (ground 3,565, straight way 127, walk to clear 883 by
  part 4's count, against 3,534, 120, 869). Five across with the row: ground 1.44 times, straight way 1.31, walk to clear 1.66 by part
  4's count (1.70 by the first count), off the way 63%, the map 128 by 90. Six across with the row (the first count): 1.65, 1.49, 1.94
  (16 minutes; too long). Five across without the row: 1.24, 1.31, 1.34.
- **FLOOR 4 BIGGER**: a mock of floor 4's own map-maker (`planLevel` for the Crypt's fourth floor, ported to a short script): its
  room sizes by class and grown by 4, the main path grown room from the last with corridors 4 to 5 long, a third of joints two rooms
  next door and those breached, a tenth with an elbow, 15% set off corner to corner; the branches one to each stretch of the path,
  a room to cross before the reward (always on the combo, half the time on the plain floor); the gate's nook; the combo's ways round
  (a room or two off room i joined to room i + 2 to i + 4); the map's limit; the gaps between rooms and corridors (rooms 4 apart,
  next door 3, corridors 3 from what they do not join); one pack to every 90 tiles of a room's floor, as today's floor 4 has (its path
  rooms 22 packs on 1,945 tiles, its branch rooms 9 on 836), none in the start, the boss's hall, the nook or a cell; the breach grown
  after as 2c says. 20 seeds each case. Its plain floor of today comes out within a few per cent of the real one (ground 3,258,
  straight way 244, walk to clear 782, packs 29, against 3,193, 231, 826, 31), and every case's figures are carried to the real floor
  by those same ratios (ground 0.98, straight way 0.95, walk 1.06, packs 1.05). The results are in 2b's table. What it leaves out:
  the map-maker's cut corners and walls grown thick (taken in by the ratios), its triangles' corridors drawn as squares, the cells'
  ways (60 tiles added). Its least sure part is the packs: the real map-maker deals out a budget, the mock lays them by floor area;
  2b's budget of 1.3 times is set so that the two agree.
- **THE BREACH IN THE MOCK**: where its host fell (72% of the way on average), the heap's distance from the mouth (30 tiles on
  average), the rooms within 40 tiles of the mouth (3.7, of them 2.85 on the main path), the mouth's distance from the start and from
  the Amalgamation's gate, and how often the floor had to be laid again for it to fit (28 times over 20 seeds).
- **MINUTES**: the plan's model (at the end of `floors_1_to_10.md`), with the bosses' good fights of part h (the Headsman as tuned,
  34 s; the Amalgamation 75 s); a pack's fight as today's floor's packs average (floor 2, 9.3 s; floor 4, 9.6 s); the row's and the
  breach's fights counted from their own monsters (1d, 2d).
- **PAY**: part f's rule and its old pays, which these files give exactly (1,834; 3,044).
- **TIME SPENT, by the clock** (UTC, 3 Dec 2026):
  - FIRST PASS, 03:34 to 03:57, about 23 minutes: reading and measuring (the plan, both rulebooks, the README, the doors, the pay
    rule, both floors' files and scripts; floor 2's mock and its runs) until 03:52, then writing both plans and checking the quotes.
    Card 6 about 15 minutes, card 8 about 8. Card 8 was too thin: its sizes were scaled from today's plain floor and its fight was
    written, not worked through.
  - SECOND PASS, asked for card 8 alone, 03:58 to 04:12: the walk counts settled (the readings tried on ten floors, the tie test on six, the averaged count
    on floors 2, 4 and 9 and on floor 2's mock again); floor 4's map-maker read (`planLevel`, `grow`, `growBranch`, `growLoop`,
    `placePacks`) and mocked; its mock checked against today's floor and run on 20 seeds in seven cases, with the breach; the mini
    fleshmancer's script and look read again; card 8 rewritten (2a to 2i) and card 6's minutes put on the new count. About
    14 minutes, all but about 2 of them card 8's.
  - In all, about 37 minutes: **card 6 about 17 minutes, card 8 about 20.** Short, by the clock; what card 8 now stands on is in 2b and in
    this part (the mock, its check against today, the settled count), not in the minutes it took.
