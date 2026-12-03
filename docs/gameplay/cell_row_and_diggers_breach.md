# THE CELL ROW AND THE DIGGERS' BREACH: CARDS 6 AND 8, ON PAPER (nothing built)

Cards 6 and 8 of `docs/gameplay/floors_1_to_10.md` (branch `design/bring-floors-1-to-10-up-to-floor-9s-fun`, 47f1bd49), made
concrete. Lane: Design; then Build, Art and Story. Written by the Design agent, 3 Dec 2026, on branch
`design/cell-row-and-diggers-breach` from `main` at 3d7435dc. Nothing of the game was run or changed. What was read: the plan and
its measure of floor 9; the two rulebooks; `godot/README.md`; the map-makers (`src/game/dungeon.ts` `planOpen` and `addCells`,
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
  minutes** at its test hero (from 9.2).
- THE CELL ROW: the condemned's cell block along the grounds' north wall, gone into by a door in the first courtyard and left by
  the turnkey's gate four courtyards on: two halls of four cells, the keepers' guard room between them, the turnkey's room at the
  end. A cell holding prisoners shows their eyes in its grille, rattles as he nears, and bangs open as he passes; the prisoners
  are the dead in irons (slow, dragging their chains, following him in a line) and shades. Two cells in eight are empty.
- THE TURNKEY: a leader of his own (not a mini-boss): a club, and irons he throws that slow you, so the slow line catches up. He
  carries the vault's key: the sealed vault, moved to the floor's last third, opens to the key as well as to POWER.
- Pay held: each kill on the bigger floor pays about 0.83 of today's; the floor pays 2,109 in all, 15% more than today.

**Floor 4, the Ossuary, with THE DIGGERS' BREACH.**
- Its main path a third longer (16 rooms, from 12), one more branch, its monsters a third more; with the breach, half as big again
  in time: **about 13.5 minutes** (from 9.3).
- THE DIGGERS' BREACH: in a back wall of a room in the floor's last third, where the story's breach is, the chapel wall broken
  through into the miners' drift (raw rock, timber sets, rails) and on into their gallery, where they cut into the buried charnel
  and the bones poured out in a heap. A lesser fleshmancer stands at the heap raising the dead, his dagger cultists round him.
- THE TIDE: once he has seen the breach, a skeleton comes up out of the heap every 8 seconds and walks out to find him, never more
  than three at once, worth nothing, until he goes in and kills the fleshmancer; the breach glows the enemy's pink and gold at each
  raising, and goes dark when it is over. In the gallery the fleshmancer raises two at a time from the heap and, below it, brings
  THE SLIDE down on whoever stands before it: a marked fan of bones.
- Pay held: about 0.81 of today's a kill; the floor pays 3,501 in all.

**For him:** one question (the tide, part 3). The two new figures (the turnkey, the prisoner in irons) come to him as the art
rulebook has it, a brief and pictures; Design's answers to the briefs are proposed below for him to change.

---

## 1. FLOOR 2, THE HEADSMAN'S YARD, LONGER, WITH THE CELL ROW

### 1a. Today

Floor 2 as the Godot game lays it (`godot/assets/floor2/`, seed 1), measured the plan's way with my own script:

| | today |
|---|---|
| ground (tiles he can walk on) | 3,534 |
| the straight way, where he comes in to the Headsman | 120 |
| walk to clear (my script; the plan's own figure 714) | 844 |
| off the way (more than 12 from the straight way) | 65% |
| packs; monsters (the Headsman left out) | 30; 187 |
| what its monsters pay, the Headsman left out | 1,834 |
| minutes at its test hero (level 2) | 9.2 (the plan) |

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
- **BRANCHES: four** (from three): the vault (1d), two guardians' lairs and a side room, hung off the west and south sides of the
  grid. None on the north side between the row's two doors, none on the east (the map's width).
- **ROOMS OF ELITES: three** (from two). **ITS MONSTERS: the map-maker's budget for floor 2 a quarter more** (the same dice), so
  the courtyards and branches hold about 37 packs and 234 monsters (from 30 and 187); the row's own 8 packs and 27 monsters (1c)
  come on top: **about 45 packs, about 261 monsters** in all (floor 9 has 347). More ground than monsters, as the plan asks: a pack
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
wanted in the floor's last third (1d). Off the straight way all through (it runs 15 tiles and more north of it): it is a place he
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
- **THE WARDERS**: four skeletons, the turnkey's own pack (1e).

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
| walk to clear (my script) | 844 tiles: 4.0 min | about 1,440: 6.8 min |
| the courtyards' and branches' fights | 4.6 min | about 5.8 min |
| the cell row's fights | | about 1.1 min |
| the vault, the Headsman | 0.6 min | 0.7 min |
| **in all** | **9.2 min** | **about 14.3 min** |

With the plan's own walk figure (714 today) in place of mine, the bigger floor comes to about 13.3. **13.3 to 14.3 minutes: inside
13 to 15**, under floor 9's 17. The row is about 2.5 minutes of it.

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
   5,500; straight way 150 to 175; walk to clear 1.6 to 1.8 times today's by the same script; the yard at the far corner; the map
   within 160 across); the row laid every time (eight cells, the table's counts, the first cell's two in irons, the turnkey's gate
   over the fifth courtyard); part f's check for its pay; one playthrough of the row at a phone's size (doors rattling and banging,
   the line following, the irons, the key, his gate, the vault by key and by POWER); then the pictures, to him.

---

## 2. FLOOR 4, THE OSSUARY, LONGER, WITH THE DIGGERS' BREACH

### 2a. Today

Floor 4 as the Godot game lays it (`godot/assets/floor4/`, seed 1): a combo floor (his pick for it), its look "A with B's break-in"
(his pick of 2 Nov: “A with B's break-in (Recommended)”: the candlelit chapel of bones, and near the way in one or two walls burst
open with the mine's rock); its story his pick “The miners dig in (Recommended)”: the quiet dead, the dead dug out, the cult among
the bones, the miners' last camp, the breach, then the Amalgamation.

| | today |
|---|---|
| ground | 3,193 |
| the straight way | 231 |
| walk to clear (my script; the plan's own 739) | 755 |
| off the way | 31% |
| packs; monsters (the Amalgamation left out) | 31; 197 (two of the packs a mini fleshmancer and his daggers) |
| what its monsters pay, the Amalgamation left out | 3,044 |
| minutes at its test hero (level 6) | 9.3 (the plan) |

Twelve rooms on its main path, five branches (two treasure rooms, two guardians' lairs, a side room), two ways round, a gate with
its lever, a room that locks, a cell block of four empty cells. It has no place of its own: its gates and its locking room are
mechanisms, and the story's breach is a scene of pieces in a room.

### 2b. The floor, bigger

- **SIXTEEN ROOMS ON ITS MAIN PATH** (from 12; above today's `PATH_MAX` of 15, so a table by floor, card 7's change), **SIX
  BRANCHES and the combo's one more** (from four and one), **THREE WAYS ROUND** (from two), **ITS MONSTER BUDGET A THIRD MORE**
  (the same dice). Not half as much again: with the breach, a third more rooms comes to about 13.5 minutes; half as much again and
  the breach would be about 16.
- **THE MAP'S LIMIT** raised from 160 to 180 tiles for the Prison's floors (card 7's own change; floor 5 is 159 today). Floor 4 is
  126 by 126 today; with sixteen rooms and the breach it should come to about 145 to 165.
- EXPECTED (scaled from today's floor by its rooms; the combo map-maker grows its rooms in random directions, so no mock was made):
  ground about 4,300 and the breach's 230, **about 4,500** (1.4 times); straight way about 300; walk to clear about 1,070 (1.4
  times); off the way about a third. Packs about 44, monsters about 275 (from 197; floor 9 has 347), and the dead the fleshmancer
  raises, worth nothing.

### 2c. The diggers' breach: the place

**What it is.** The miners came up from the mine below (floor 5's) and broke into the buried chapel; what they broke into was the
charnel, and the bones poured out. The cult took the breach for its own: a lesser fleshmancer stands at the heap, raising the dead
out of it, his dagger cultists round him. (The rulebook of the Fleshmancer, floor 5: “He is the one creating the ossuary guys and
the giant amalgamation.” Here is one of his own at that work.) It is the story's last beat made a place: the floor's story ends at
the real breach, then the Amalgamation.

**Where.** In a back wall of a room of the main path between 60% and 85% of the way, one of the rooms the story's breach beat is
laid in (so its story runs into it). Never the room that locks, the gated room, the cell block, the Amalgamation's hall or the room
before it. The wall must stand whole for three tiles clear of its doorways, with room behind it for the drift and the gallery; if
no room of the stretch has that, the next room on; if none, the floor is laid again. In a back wall so that he sees the breach face
on as he crosses the room. The look's break-ins near the way in (rock burst through, no way through) stay as they are.

**The layout, in tiles.** Plan view; the back is up.

```
                         THE GALLERY  15 x 11  (raw rock)
          +-------------------------------------------------+
          | [shaft 2x2,   THE CUT: 5 tiles of the charnel wall |
          |  windlass]       cut open; THE HEAP 3 x 2 below it  |
          |                   \ the slide's fan, 100 deg, 5 /    |
          |  cart on the       \   tiles from the heap's  /     |
          |  rails ...           \  foot (marked first)  /       |
          | [strongbox]          (the lesser fleshmancer)        |
          +--------------------+   +-----------------------------+
                               |   |   the drift, its second leg: 6 to 8 long
                           +---+   +---+
                           |  PASS-BY  |   5 x 5: the watch, 4 dagger cultists; tools, a lantern
                           +---+   +---+
                               |   |   the drift, its first leg: 8 to 10 long, 3 wide, the rails down it
   ===== the host room's back wall ==[THE BREACH]== (three tiles broken through, timbered) =====
                         the host room, on the main path
```

- THE BREACH: three tiles of the host room's back wall broken through (a way 3 wide), the chapel's stone jagged round it, two timber
  props and a cap beam holding the mine's rock over it.
- THE DRIFT: the miners' tunnel, 3 wide, 14 to 18 long with one elbow; at the elbow THE PASS-BY, 5 by 5, where the miners left their
  tools. The rails run down its middle (flat: walked over). Walls raw rock, a timber set (two posts and a cap) every three tiles.
- THE GALLERY: 15 by 11 of raw rock. At its back wall THE CUT, five tiles of the chapel's charnel wall laid open, and below it THE
  HEAP, 3 tiles by 2 (not walked on: the floor's `heaps`, as floor 5's hall carries its heaps). The miners' shaft in a corner (2 by
  2, not walked on) with its windlass; their cart on the rails' end; their strongbox (a chest).
- About 230 tiles of floor. A dead end, but a short one: about 30 tiles from the breach to the heap.

### 2d. The fight: the tide, the heap, the slide

**THE TIDE** (what he raises comes out to the main path until he is stopped):
- It begins the first time the breach's three tiles are in the hero's sight, or he comes within 24 tiles of the heap.
- From then, while the lesser fleshmancer lives, **every 8 seconds**, if fewer than **3** of the tide stand: the heap shakes, the
  enemy's fire runs over it, and one skeleton claws up out of its side (floor 4's skeleton, 45 life, as the Fleshmancer raises his:
  `fleshmancer.gd raise_dead`), and makes for the hero by the floor's own ways. It is awake from the first: it walks out of the drift,
  through the breach and onto the main path wherever he is, and follows him as any awake monster does. **Worth nothing**, as
  everything a monster calls up is today: nothing to farm.
- It pauses while the hero is more than 40 tiles from the heap by the floor's ways, or inside the Amalgamation's hall (his gate shuts
  them out as it shuts out everything); it goes on when he comes back.
- **HOW IT READS** on the main path (the art rulebook: pink burning to gold for the enemy; the warning first): at each raising the
  breach glows the enemy's pink and gold, on the rock inside it and on the floor before it (up in 0.3 s, down over a second), and the
  heap's clatter is heard; a few seconds later a skeleton white with bone dust stumbles out of the breach. Before he has ever been
  in, he knows where they come from and that it will not stop by itself.
- WHEN THE FLESHMANCER FALLS: the tide and every dead he raised fall where they stand (`fall_with`, as today), the heap stills, its
  fire dies, and a puff of bone dust rolls out of the breach once; its glow is gone for good. Stopped, and seen to be.

**THE WATCH** in the pass-by: 4 dagger cultists of the floor, a pack as the floor lays one. A fight in a tight place, their frenzy
of stabs in a tunnel 3 wide: the opposite of the gallery's.

**THE GALLERY**: the lesser fleshmancer (the floor's mini fleshmancer: 105 life, his blow 16.3 to 23.2, his pace 1.6) and his 4
dagger cultists, a yellow pack: he its leader, they his minions. He keeps to his work: he goes no further than 4 tiles from the
heap's foot (beyond, he stands and casts). His acts:
- **HIS FIRE**, as today (his basic blow, within 3.2 tiles: the stream whipped across before him, the floor burning in lanes).
- **THE RAISING** (in place of his call out of the cult's bodies): every 8 s, while fewer than 4 of his dead stand (the tide's count
  with them): the heap shakes (0.6 s: `fleshmancer.gd heap_shake`), his fire runs down onto it, and two skeletons claw up out of it,
  on the side nearer the hero, 0.16 s apart, each up in 1.4 s (as the Fleshmancer's from his heaps: `_raise_from_heaps`). His first
  1.5 s into the fight.
- **THE SLIDE** (his own: one move more than his daggers have their stabs; the rulebook's leader): while the hero is within 6 tiles
  of the heap's foot, once every 11 s at most. He turns to the heap, flings both arms up and wide; the heap's face cracks in lines
  of the enemy's pink and gold and **a fan is marked on the floor from the heap's foot, 100 degrees wide and 5 tiles out, filling
  from the heap outward over 0.9 s**; then he drags both hands down, and the heap's face slides out over the fan in a flash: whoever
  is in it is struck (0.9 of his blow) and thrown back 1.2 tiles; the fan is left SCREE, loose bones underfoot, 30% slower to cross,
  for 4 s. It strikes the hero only (his own dead and daggers are his). The heap is a step smaller after each slide, three steps in
  all (drawn only).
- So the gallery's shape: the heap is the danger and the source. Its dead come from beside it; its slide sweeps the ground before
  it; the fleshmancer will not leave it. Stand to the heap's sides, cut through the daggers and the dead, kill the man at the heap.
  A ranged hero can stand off from him (his fire reaches 3.6 tiles), but then the daggers and the dead come for her.
- HE FALLS: the dead fall with him (the tide too), the heap stills and goes dark; his yellow pack's loot; the strongbox. About 25 s
  of fighting at the floor's test hero (his life is little; the fight is the crowd and the slide).

**THE PACING**, at the floor's test hero (level 6, about 52 damage a second):

| beat | what happens | about |
|---|---|---|
| 1. the host room | the breach seen in its back wall, glowing; the tide begins | |
| 2. the tide | while he finishes the rooms about it, a skeleton out of the breach every 8 s, three at most: pressure, worth nothing | 10 s of fighting in all |
| 3. the drift | raw rock, timber creaking (grit falls from a prop as he passes: one of the floor's moments around him), the rails | 8 s walking |
| 4. the watch | 4 daggers in the pass-by, a tight fight | 8 s |
| 5. the gallery | the heap, the man at it, his daggers rushing, two dead out of the heap; his fire up close; the slide before the heap | 22 s |
| 6. stopped | the dead fall, the heap goes dark, the breach's glow out; the strongbox | 5 s |
| 7. back out | 30 tiles to the breach | 9 s |

**The breach is about 1.5 minutes of the floor.**

### 2e. What Art must draw (pictures first; floor 4's own, toward its 40 to 50)

In look A's colours (the cool grey stone and pale ivory bone of `src/art/chapel.ts`) where it is the chapel, and the mine's ROCK
(`chapel.ts`, look B's break-in) where it is the miners'. Light from the upper left; nothing cyan; the enemy's pink burning to gold
only on the enemy and his fire and marks; the miners' lanterns an honest orange. Real shapes; checked at a phone's size and beside
the Gate Ward; every animation as big, wild and weighty as it can be, wind-up and wind-down big, the strike a flash.

1. **THE BREACH**, a way through (look B's break-in, `breakIn`, made passable): three tiles of the chapel wall broken open in a
   jagged arch into the mine's rock, two timber props and a cap beam, rubble spilled on the chapel floor either side of the way (not
   on its three tiles), a miner's lantern hung on a prop. Its glow (the enemy's pink and gold on the rock inside and on the floor
   before it: up in 0.3 s at each raising, down over a second) and its going dark (a puff of bone dust rolling out once, 0.6 s).
2. **THE DRIFT**: raw-rock wall faces (faceted, three tones, darker and browner than the chapel's grey), timber sets every three
   tiles against both walls (wall bays), a fallen set; floors of raked earth with floor 4's own rails and spilled ore; THE PASS-BY's
   tools hung on the rock, a lantern on a hook, sacks.
3. **THE GALLERY**: raw-rock walls; at its back **THE CUT**, five tiles of the chapel's charnel wall laid open in section (the stacked
   dead's long bones end-on and their skulls, as the chapel's niches but broken, bones pouring out); **THE HEAP** (3 by 2 tiles,
   against the cut: long bones, skulls, ribs; three sizes as it is spent; its shake, as floor 5's heaps; still and dark once he has
   fallen); the windlass over the shaft (floor 4's own; the shaft a black hole in a rim of timber); floor 4's own cart on the rails'
   end, ore sacks, broken ladder, empty boots, drill steels, timber crib; **THE MINERS' STRONGBOX** (an iron-banded chest).
4. **THE SLIDE**: the fan marked on the floor (filling from the heap's foot outward, the enemy's pink burning to gold, its edges and
   its arc clear at a phone's size); the heap's face cracking in pink-gold lines; the slide itself (the face giving way, a wave of
   bones out over the fan in two or three frames, skulls bouncing and rolling to a stop, dust, the screen kicking); **THE SCREE**
   (loose bones over the fan's tiles, plain, fading over its last second). The hero and every warning stay in sight through it
   (Animations 4).
5. **THE LESSER FLESHMANCER'S NEW CLIPS** (his look as today): THE SLIDE (turned to the heap, arms flung up and wide and held: the
   wind-up; both hands dragged down as if tearing the heap's face: the strike; spent a moment: the wind-down) and his raising aimed
   at the heap (his fire falling on it).
6. **THE DEAD OUT OF THE HEAP**: floor 4's skeleton clawing up out of the heap's side, bones sliding off it, white with bone dust.

### 2f. The pay, held

- OLD PAY (floor 4 today, the Amalgamation left out): 3,044.
- NEW PAY, expected: the floor a third more, about 4,109; the breach's laid monsters 196 (8 dagger cultists at 14, the lesser
  fleshmancer 84); the dead he raises nothing: **about 4,305**.
- **THE FACTOR: min(1, 1.15 × 3,044 ÷ 4,305) = about 0.81.** **HELD PAY: 3,501.** Part f's model holds (into floor 5 at about 9.0,
  the band 8 to 10).

### 2g. The minutes against 13 to 15

The same model, at the test hero (level 6, about 52 damage a second, floor 2's 35 carried by the monsters' life as the plan does);
the Amalgamation's good fight 75 s (part h).

| | today | bigger, with the breach |
|---|---|---|
| walk to clear (my script) | 755 tiles: 3.6 min | about 1,070: 5.0 min |
| the floor's fights | 5.0 min | about 6.7 min |
| the breach's fights (the tide, the watch, the gallery) | | about 0.7 min |
| the Amalgamation | 1.25 min | 1.25 min |
| **in all** | **9.8 min** (the plan: 9.3) | **about 13.6 min** |

From the plan's own 9.3, about 13.1. **13.1 to 13.6 minutes: inside 13 to 15.**

### 2h. What Build does

1. **THE SWITCH**: `assets/floor4v3/`, its own switch, **off until his yes to its pictures**.
2. **THE MAP-MAKER** (`src/game/dungeon.ts`, the combo floor): floor 4's path rooms 16 (the table by floor, card 7's), its branches
   six and the combo's one, its ways round three, the map's limit 180 (card 7's), its budget a third more; **THE BREACH** grown after
   the branches (a new step): its host as 2c says, the breach (three wall tiles made a way, a kind of its own so the look draws it),
   the drift with its elbow and pass-by, the gallery (a room kind of its own), the heap in the level's `heaps` (as floor 5's), the
   shaft, the cart and the strongbox; its monsters (the watch, a pack laid as the floor lays one; the lesser fleshmancer and his four,
   a yellow pack) set there, not by the dice. The exporter writes `floor4v3` with part f's `payHeld`.
3. **THE GODOT GAME**: the mini fleshmancer given a heap (`minifm.gd`: his raising out of the heap in place of his call, his leash of
   4 tiles, his slide); THE TIDE (its rule as 2d, in his script or a small one of its own); the slide's peril (`perils.gd`: the marked
   fan, the strike and throw, the scree); the breach's glow and its going dark; `fall_with` taking the tide too.
4. **THE LOOK** recorded again for the bigger floor once Art's pieces are in.
5. **THE CHECKS** (this floor only): on a few seeds, the measures (ground about 4,200 to 4,900; walk to clear 1.3 to 1.5 times today's
   by the same script; within 180); the breach laid every time, where 2c says; the tide (begins when the breach is seen; one every
   8 s; three at most; paused beyond 40 tiles and in the boss's hall; all fall with him; none pay); the slide (marked 0.9 s before;
   strikes only in the fan; the scree slows; only the hero); part f's check; one playthrough at a phone's size; the pictures, to him.

### 2i. Story, for both floors

- Floor 2: the turnkey's name; the sealed door's line naming both ways in. Nothing else written: the stories are told by rooms only.
- Floor 4: the lesser fleshmancer's name if he is to have one (today a leader is named by his word and kind); the story's last beat,
  "the breach", laid in the breach's host room, so the floor's story ends at it.

---

## 3. FOR HIM: ONE QUESTION

As a pop-up, our pick first, his own words always possible.

1. **"In the Ossuary, a lesser fleshmancer in a side gallery raises the dead from a bone heap, and they walk out to the main path to
   find you, one every 8 seconds and never more than three at once, worth no experience, until you go in and stop him. Keep that
   pressure?"**
   - **Yes, they come out until he's stopped (Recommended)**
   - Only once you're in the gallery
   - Fewer: one every 15 seconds

Nothing else needs his word before Build begins. The pictures of both places come to him before anything goes live (PICTURES
FIRST), and with them the briefs for the two new figures, the turnkey and the dead in irons, with Design's answers above for him to
keep or change (the art rulebook's "A new character"). The floors' lengths are his pick already (“13–15 minutes (Recommended)”), and
the pay rule his pick of 2 Dec (“Keep levels on track (Recommended)”).

---

## 4. HOW IT WAS MEASURED, AND HOW LONG IT TOOK

- **TODAY'S FLOORS**: from `godot/assets/floor2/` and `floor4/` (`layout.json`, `monsters.json`), with a short script of my own
  done the plan's way (its scripts are in another chat's scratchpad): ground the walk grid's tiles; the straight way the steps on
  floor tiles from where he comes in to the boss; the walk to clear the paths from the start to within six steps of each pack's
  middle, joined, out and back, less the straight way; off the way the ground more than 12 steps from it. Ground, straight way and
  off the way match the plan exactly (3,534, 120, 65%; 3,193, 231, 31%). The walk to clear comes out 844 and 755 against the plan's
  714 and 739 (the "within six steps" read differently), so the bigger floors are given in my figures and as ratios to today's, and
  the minutes both ways.
- **FLOOR 2 BIGGER**: a mock of `planOpen` with the grounds on (courtyards, the blocks six deep, the ways through them with a wall
  left now and then, the gaoler's room, the yard off the walk's last courtyard, the branches, the row as 1c lays it), 20 seeds,
  packs about two to a courtyard. The mock of today's floor comes out close to the real one (ground 3,565, straight way 127, walk to
  clear 726 by the mock's packs). Five across with the row: ground 1.44 times, straight way 1.31, walk to clear 1.70, off the way 63%,
  the map 128 by 90. Six across with the row: 1.65, 1.49, 1.94 (16 minutes; too long). Five across without the row: 1.24, 1.31, 1.34.
- **FLOOR 4 BIGGER**: not mocked (the combo map-maker grows rooms in random directions); today's figures scaled by its rooms (16 of
  12) and the breach's own tiles added. The least sure figures of this paper; the floor's own check (2h) measures the true ones.
- **MINUTES**: the plan's model (at the end of `floors_1_to_10.md`), with the bosses' good fights of part h (the Headsman as tuned,
  34 s; the Amalgamation 75 s). The row's and the breach's fights counted from their own monsters (1d, 2d).
- **PAY**: part f's rule and its old pays, which these files give exactly (1,834; 3,044).
- **TIME SPENT, by the clock** (UTC, 3 Dec 2026): from 03:34 to 03:57, **about 23 minutes in all**. 03:34 to 03:52 reading and
  measuring (the plan, both rulebooks, the README, the doors, the pay rule, both floors' files and scripts; then floor 2's mock and
  its runs, most of that time); 03:52 to 03:57 writing both plans down and checking the quotes. Split as honestly as it can be:
  **card 6, the cell row, about 15 minutes**; **card 8, the diggers' breach, about 8 minutes**. Card 8 had less time and has no mock
  of its own: its sizes are the least sure figures here (above), and its fight was designed in writing, not tried.
