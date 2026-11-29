# THE TOWN'S STAIRS BLOCKED, AND THE GAME OPENED AT FLOOR 1'S START: THE DESIGN (nothing built)

The card: `block-the-town-stairs-after-floor-1-and-reload-a` (the work queue). Lane: Design, then Art and Build on the same card.
Written by the Design agent, 29 Nov 2026, from the Godot game as it stands on `main` at 5f00e174. Nothing of the game was run:
this is the code and the game's own files read, and the card read in the queue for his words.

His words, from the queue's drop box, 29 Nov 2026, 09:27 (his clock):

> “id like the stairs to be blocked in the town after you go down to floor 1.  when you start the game after youve gone down to floor 1 and the stairs have crumbled, you start not back in town, but at the start of floor 1 as you would right after going down the stairs.  i dont want new players going down the stairs after coming back to town in say floor 2 and ending up back on floor 1.  that will teach them to use the waypoint system.”

What this changes of his own earlier words: on 26 Nov 2026, 22:06, he asked “id like the stairs to cave in when you go down into
the first level, then change the wordstone quest to have it say "push deeper into the prison"”, and picked “First time only
(Recommended)” and, for the town's stairs, “Yes, still lead down (Recommended)” (recorded at the head of
`godot/scripts/cave_in.gd`; the reason given him then, in `docs/mockups/stairs_cave_in/README.md`: so that a hero who falls on
floor 1 before finding the stone can always go back for it). His words of 29 Nov take that second pick back: the town's stairs are
to be blocked. The first pick stands.

THE SHORT OF IT
- His words settle the rule. Three small things are left for him (part 3), each a tap.
- No hero may ever stand in town with the stairs blocked and the waypoint dark. Today's game would let that happen in two ways
  once the stairs are blocked: the app opened (it always brings a run back in town), and a Normal hero falling on floor 1 (he
  wakes in town). His words answer the first. The second is question 2.
- The save needs nothing new. What it already holds ("caved" and "way") decides everything.
- Art draws one still picture (the stairwell in the town's floor, filled with the fallen stone). There is no film: he is below
  when they fall.

---

## 1. WHAT THE GODOT GAME DOES TODAY

Every line here names where it is in the code (line numbers as at 5f00e174).

### The town's stairs down

- WHERE: `godot/assets/town/layout.json`, `stair`: tiles x 14 to 16, y 17 and 18 (three long, two wide), by the stash and the
  shaft's cage, about three tiles from where a hero begins in town (x 15.5, y 14.5). Their picture is the town's recorded look's:
  `godot/assets/looks/town.json`, the item "the stairs down" (flat on the floor), its picture "stairs down" in
  `godot/assets/looks/town.png` (191 by 110 picture pixels at 1274, 2313).
- TAKING THEM: `godot/scripts/town.gd` `_process` (lines 288 to 294): standing on their top step (tile x 14) calls
  `main.go_to("floor1", "stairs")`. There is no condition at all: it does so whether the wordsmith has asked or not, whether the
  stairs have caved in or not, however deep the hero has been.
- A FIRST VISIT: `godot/scripts/main.gd` `_build`, arrival "stairs" (lines 1727 to 1730): he is set down 1.7 tiles inside floor
  1's gate, facing into the room (`godot/assets/town/floor1_gate.json`); then `_cave_in` plays the film (below).
- A LATER VISIT: the same call; `_build` (lines 2121 to 2132) lays the heap with no film and sets him down on the nearest open
  floor clear of it (`_clear_of_heap`, lines 824 to 845). This is the way a hero back from floor 2 lands on floor 1 again today:
  the very thing his words of 29 Nov are about.

### The cave-in

- `godot/scripts/cave_in.gd`; `main.gd` `CAVE_IN` (line 2180, on), `cave_in_on()` (2183), `_cave_in` (2200), `caved_below()`
  (2190). On at his “Yes, switch it on (Recommended)”, 26 Nov 2026, by 22:55. It is off in the checks' runs unless asked for
  (`--cavein=1`).
- WHEN: the first time a hero comes down the town's stairs (`arrive == "stairs"` and `loot.stairs_caved` false). The film waits
  for the floor's name to go (0.35 s of curtain and 2 s), then runs 5 s. As the roof gives, the game says "The stairs cave in
  behind you." and, a second after the last rocks land, the hero says his own line (`godot/scripts/speech.gd` `caved_in`;
  `godot/assets/voices/voices.json` `cavein`: one for each of the six classes).
- WHAT IT SHUTS: floor 1's way up. The three tiles of the gate's doorway (x 21, y 131 to 133) and the tiles the mound lies on are
  taken out of the walk grid, and `main.gd` `_process` (lines 2405 to 2413) no longer takes him up to town from them. The
  stairwell's daylight is put out (`look.lights_out`, line 1707).
- WHAT "FIRST TIME ONLY" LEAVES: `loot.stairs_caved` true, for good, kept in the save as `caved` (`godot/scripts/save.gd` line 39,
  read back at line 217). Every later time floor 1 is laid, the heap lies there: no film, no line. That is so for floor 1 as an
  endless level too.
- IT IS EACH HERO'S OWN: `stairs_caved` is part of the run, not of what outlasts a hero. A new hero has whole stairs and sees the
  film once.
- WHAT THE STONE QUEST SAYS NOW (`godot/scripts/guide.gd` `_lesson`, lines 279 to 306):
  - on floor 1, the stairs fallen, the stone not found: "Push deeper into the prison" / "Find the fallen wordsmith and the stone."
  - carrying the stone, below, no waypoint reached yet: "Push deeper into the prison" / "Find your way back to the Wordsmith."
    (6 s as he takes it, and 6 s on each floor he comes into)
  - carrying it, floor 2 or deeper reached: "You carry the MASTER RUNE-STONE" / "Use the waypoint and speak to the wordsmith in town."
  - in town with it: "Bring the MASTER RUNE-STONE to the wordsmith."
  - on the left of the screen (`QUEST_LOG`, shortened today): "THE MASTER RUNE-STONE" over "Find the fallen wordsmith." or
    "Bring it to the wordsmith."
- NOT IN THE README: `godot/README.md` does not tell of the cave-in at all. It is recorded only in the code and in
  `docs/mockups/stairs_cave_in/README.md`.

### Every way between floor 1 and the town

FROM FLOOR 1 UP TO TOWN
1. The gate's doorway (its stairs up): `main.gd` `_process`, lines 2405 to 2413, `go_to("town", "gate")`. Only while the stairs
   have not caved in. In play they cave in on the first descent, so in play this way is never open. It is still open with the
   cave-in off (the checks), and for the level select's test hero for floor 1, who is set down on floor 1 without coming down
   the stairs.
2. A waypoint: floor 1 has none (`godot/assets/floor1/layout.json` and `floor1v2/layout.json`: `waypoint` null).
3. On through the floor: the Warden beaten, the stairwell opens in his hall (`godot/scripts/stairs.gd`; "There is no way back up
   it"), down to floor 2, whose waypoint stands 1.5 tiles from where he comes in. That waypoint takes him to town.
4. A Normal hero's fall: he wakes in town (below).

FROM TOWN DOWN
1. The stairs: to floor 1, always (above).
2. The town's waypoint (`godot/scripts/waypoint.gd`; it stands by the gate, at x 9.5, y 7.5): awake once `way_depth` is 2 or
   more (`_process`, lines 31 to 35). It offers one thing: "E: Waypoint: to dungeon N", N the deepest floor he has reached
   (`target()`, line 63: never less than 2). It gives no choice of floors.
3. The gate down the mountain: to floor 6, barred until the Meldstone is given (`town.gd` `_lay_gate`, `_step_gate`).
4. (Floor 5's cage brings him up into town; it is not a way down: `godot/scripts/ways.gd` `_go`, line 390.)

THE WAYPOINTS
- Every floor from 2 to 20 has one, 1.5 to 2.1 tiles from where he comes in (each floor's `layout.json`, `waypoint` and `start`).
  Floor 1 has none. The town, the camp and the Shaft's Rim each have one.
- A floor's wakes when he comes within 4.5 tiles of it and is used within 1 tile (`waypoint.gd` `WAKE`, `USE`): "E: Waypoint:
  to town".
- A floor counts as reached the moment he comes into it, not when he touches its waypoint (`main.gd` `_build`, lines 1990 to
  1998: `way_depth`). So the town's waypoint first offers anything the moment he first sets foot on floor 2.

### Where a fallen hero wakes

`main.gd` `_fallen` (8591), `will_wake` (8489), `wake_save` (8502), `losses` (8517), `death_info` (8616), `death_done` (8637);
the screen, `godot/scripts/minimap.gd` (line 664).
- NORMAL: YOU FELL, "You wake in town.", the button "Back to town". The game begins again from a save made as he fell: the run
  as he came into that floor (`entry`), less a quarter of the gold he carried in, with his level kept. That save is read like
  any other, so he is brought back in his town. For a fall on floor 1 that save says: stairs caved, no floor 2 reached. Today he
  wakes in town and walks down the stairs again.
- HARDCORE: YOU DIED; the hero is gone; "New run" brings the class cards; the next hero begins in town, his stairs whole.
- ON AN ENDLESS LEVEL: the hero is lost in either mode.

### Where a saved run is brought back, and what the save holds

- `main.gd` `_ready`, lines 1151 to 1159 and 1199: the run is read, `first = home_place()` (the prison town, the camp from floor
  10 on, the Shaft's Rim once endless is open), and he is set down at that town's start, life and flasks full. Always in his
  town: the save does not say where he was standing.
- The save (`save.gd` `run_of`, lines 38 and 39) holds of the floors and the stairs: `depth` (the last floor he was on),
  `cleared` (how many floors' ways on he has taken), `way` (the deepest floor reached, the one the town's waypoint leads to),
  and `caved` (the stairs have fallen in). It is written every 5 s while he is up and about, and as the app is put away.
- One save holds one hero's run. A second character is a new hero over the saved one, whose run is dropped; the Lexicon and the
  stash stay. So `caved` and `way` are always the present hero's.
- CONTINUE on the start screen says "Welcome back. The gate leads to dungeon N." (`main.gd` `_resume`, line 1297). That line
  came over from the older game and is not true of this one: the prison town's gate leads to floor 6 and is barred until the
  Meldstone; it is the waypoint that leads to dungeon N.

### The first lessons and the lines that speak of the stairs, the town or the waypoint

- In town before the ring is lit (`guide.gd` `_lesson`, lines 291 to 296): how to move; "Talk to the WORDSMITH"; then, once he
  has asked, "Take the STAIRS down" / "Find the fallen wordsmith, and bring back the stone." That last line shows for any hero
  in town whose ring is dark and who does not carry the stone, the stairs fallen or not.
- Below ground with something to bring back (`guide.gd` `banner`, lines 229 to 237): "Return to the WORDSMITH." over "Take the
  waypoint back to town." (the game's data, `speakBack`). As the code reads, this shows on floor 1 too, after the 6 s of "Push
  deeper into the prison", where there is no waypoint.
- Nothing tells him to take the waypoint down from town. The waypoint has no name over it in town (the services have: GATE,
  WORDSMITH, ARMOURER, MYSTIC, STASH, STRANGER: `town.gd` `STATION_NAME`).
- The town's people say nothing of the stairs (`voices.json` `tags`). The wordsmith's ask does not name them (`town.gd` `ASK`).
- The barred gate has a line of its own, once a visit, as he comes near: "The gate is barred." (`town.gd` `_step_gate`, lines
  751 to 754).

### The first quest, as it plays now that the stairs cave in

Town: the wordsmith asks for the master rune-stone → the stairs → the cave-in → floor 1: the fallen wordsmith, "You take the
MASTER RUNE-STONE." → the Warden → the stairwell → floor 2 → its waypoint → town → the stone given, the ring lit, the first word.
- He can go down before the wordsmith has asked; he still takes the stone and can still give it (`godot/scripts/loot.gd`
  `_search_body`; `town.gd` line 532).
- The stone cannot be lost. If he leaves floor 1 without searching the body, the fallen wordsmith lies on the next floor, and so
  on until he is found (`loot.gd` `enter_place`, lines 1734 to 1760; every floor's layout has a place for him). If a Normal hero
  falls after taking it on the same floor, he wakes as he came in, and the body lies there again.
- Back in town with the ring lit, a new player who walks to the stairs (the only way down he has ever used) lands on floor 1
  again. This is what his words stop.

### The camp, the Shaft's Rim, the other heroes

- The camp (his town from floor 10 on) and the Shaft's Rim (endless mode's town) have no stairs of this kind:
  `godot/assets/camp/layout.json` and `godot/assets/rim/layout.json` both say `stair: null`, and `town.gd` `_process` does
  nothing where there is none. Nothing of this card touches them.
- All six classes share all of the above. Each new hero has his own stairs and his own cave-in.

---

## 2. THE RULE, IN PLAIN WORDS

Each line is marked: HIS WORDS, FOLLOWS FROM HIS WORDS, or AS THE GAME IS TODAY.

1. The first time a hero goes down the town's stairs, they cave in behind him on floor 1. After that the rubble lies there;
   the film and its line are not shown again. AS THE GAME IS TODAY (his words of 26 Nov 2026: “id like the stairs to cave in
   when you go down into the first level”; his pick “First time only (Recommended)”).
2. From that moment the stairs are blocked in town too: nobody goes down them again. HIS WORDS: “id like the stairs to be
   blocked in the town after you go down to floor 1.”
3. When the game is opened after the stairs have crumbled, the hero is at the start of floor 1, not in town. HIS WORDS: “when
   you start the game after youve gone down to floor 1 and the stairs have crumbled, you start not back in town, but at the
   start of floor 1 as you would right after going down the stairs.”
   - "As you would right after going down the stairs" is read so: set down at the foot of the fallen stairs, facing into the
     room, clear of the rocks; the floor's name shown; the floor laid fresh, as it is every time it is come into; the rubble
     already lying, no film and no line again; his life and flasks full and everything he carries as it was saved, as the game
     brings any run back. FOLLOWS FROM HIS WORDS, and AS THE GAME IS TODAY for each piece (it is the same setting down the game
     already uses when a hero comes down the fallen stairs again).
   - Whether this also holds for a hero who has already reached floor 2 or deeper is QUESTION 1.
4. The way down from town is the waypoint. Nobody back in town from floor 2 or deeper ends up on floor 1. HIS WORDS: “i dont
   want new players going down the stairs after coming back to town in say floor 2 and ending up back on floor 1.  that will
   teach them to use the waypoint system.”
   - A hero saved before this change who has already reached floor 2 or deeper finds the stairs blocked too, even if his save
     never recorded a cave-in (he came down before 26 Nov). FOLLOWS FROM HIS WORDS: otherwise he is the very player who walks
     down the stairs from town and ends up on floor 1.
   - Floor 1 cannot be gone back to in the story once floor 2 is reached (the town's waypoint leads only to the deepest floor
     reached). FOLLOWS FROM HIS WORDS. It is already so for floors 2 to 5: AS THE GAME IS TODAY. Floor 1 can still come up as
     an endless level.
   - The game must point at the waypoint wherever it now points at the stairs. A hero in town with the stairs blocked must not
     be told "Take the STAIRS down". FOLLOWS FROM HIS WORDS. (How far the game goes in pointing him is QUESTION 3.)
5. NOBODY IS EVER STUCK. What must be true:
   - IN TOWN: whenever the stairs are blocked, the town's waypoint is lit. So a hero may be in town with the stairs blocked only
     if he has reached floor 2 (from that moment the waypoint is lit and leads to the deepest floor reached: AS THE GAME IS
     TODAY). Every way the game puts a hero into town has to keep to this: the app opened (rule 3: HIS WORDS), a Normal hero's
     fall on floor 1 (QUESTION 2), the level select's test hero. FOLLOWS FROM HIS WORDS.
   - A LAST GUARD: if a town were ever laid for a hero whose stairs have fallen and who has no floor 2 yet, its stairs still
     lead down. It should never happen; if it does, he is not trapped. FOLLOWS FROM HIS WORDS (the block is there to teach the
     waypoint, never to shut a hero in).
   - ON FLOOR 1: the way to the wordsmith is always the same: the Warden, the stairwell, floor 2, its waypoint beside where he
     comes in, town. The stone cannot be lost on the way (part 1). AS THE GAME IS TODAY.
   - AT FLOOR 1'S START: he is never set down in the rocks. AS THE GAME IS TODAY (fixed at his word: “fix the game so i dont
     get stuck in the rocks ever.”, recorded in `main.gd` at line 2127).
6. A hero who has never been down begins in town, his stairs whole, and is told "Take the STAIRS down". AS THE GAME IS TODAY.
7. Hardcore: a fallen hero is lost, and the next begins in town with whole stairs. AS THE GAME IS TODAY.
8. A Normal hero who falls on floor 2 or deeper wakes in town, where the waypoint takes him back down. AS THE GAME IS TODAY.
9. The camp and the Shaft's Rim have no such stairs. AS THE GAME IS TODAY.

---

## 3. THE CHOICES LEFT FOR HIM

Three, in the order to ask them. None depends on a later one. Each is written as he would see it: no file names, no code words.

### QUESTION 1

**A hero who has already reached floor 2 or deeper: when you open the game, where should he be?**

1. **In town, as now (Recommended).** You open in town. The stairs are blocked, and the waypoint takes you back down to the
   deepest floor you have reached. Only a hero who has not reached floor 2 yet opens at the start of floor 1.
2. **At the start of the deepest floor he has reached.** You open inside the dungeon, at the start of that floor with its
   monsters back, next to its waypoint. Town is one waypoint away.
3. **Always at the start of floor 1.** Your words to the letter. A hero on floor 8 would open on floor 1, where there is no
   waypoint and no stairs up, and would have to fight through it to floor 2 before he could go anywhere.

WHY THE FIRST: floor 1's start is the right place only while there is no waypoint to use yet. After that, town is where
everything is, and its waypoint is the lesson he wants taught.

(For the dispatcher: your guess is confirmed from the code. The save does not say where he stood, and every run is brought back
in town today, so his words to the letter would put a floor 8 hero on floor 1. Of "in town by the waypoint": I leave him where a
run is brought back today, about three tiles from the stairs, so the rubble is the first thing he sees; the line by the stairs
and the welcome line do the pointing. Option 2 is a bigger change than the card: it changes where every saved game opens.)

### QUESTION 2

**A Normal hero who falls on floor 1 before he has reached floor 2: where does he wake?** (Today he wakes in town and walks down
the stairs again. With the stairs blocked, that would leave him in town with no way down.)

1. **At the start of floor 1 (Recommended).** He wakes at the foot of the fallen stairs with full life and flasks, the floor
   fresh. It costs what a fall costs now. He sees town again only once the Warden is beaten and floor 2 reached.
2. **In town, with the waypoint lit to floor 1.** He wakes in town and can visit the armourer and the stash. The town's waypoint
   is lit and takes him down to the start of floor 1.

WHY THE FIRST: one rule for opening the game and for a fall, and it fits the quest's line, "Push deeper into the prison". A new
hero has little to do in town before the stone is back.

(For the dispatcher: this one needs his yes because his rulebook says a Normal hero wakes in town. It is the case his pick of
26 Nov, “Yes, still lead down (Recommended)”, was made for.)

### QUESTION 3

**When he walks up to the blocked stairs in town, should the game point him to the waypoint?**

1. **Yes: a short line, and the waypoint's name over it (Recommended).** Near the rubble the game tells him, once each visit,
   that the stairs are gone and the waypoint is the way down. WAYPOINT is written over it, the way GATE and WORDSMITH are
   written over theirs.
2. **Only the line.** The line by the rubble, no name over the waypoint.
3. **Neither.** The stairs are just blocked. He finds the waypoint by himself.

WHY THE FIRST: blocked stairs only show what no longer works. His aim is to teach the waypoint, and today nothing in town
names it.

(For the dispatcher: this one can ride along with Art's picture instead of a pop-up of its own. The picture of the blocked
stairs can show the line and the name, and his yes to it is the answer.)

NOT ASKED, because his words answer it: whether the town's stairs are blocked; whether the game opens on floor 1 before floor 2
is reached; whether floor 1 can be gone back to. NOT ASKED, because it is Art's: what the blocked stairs look like.

---

## 4. WHAT EACH LANE DOES NEXT

### ART

ONE STILL PICTURE: the town's stairs blocked.
- WHAT: the stairwell in the hall's floor (a sunken well with a stone kerb, its steps going down into the dark, moss on them),
  filled with the fallen stone of the stairs' roof. The same collapse he saw from below on floor 1, seen now from above. So the
  same kind of stone as floor 1's heap: great cut blocks, broken masonry, rough rubble, dark gaps, a little moss
  (`godot/scripts/cave_in.gd` paints it and holds its colours; `docs/mockups/stairs_cave_in/stairs_before_after.png` shows it).
- SIZE AND PLACE: it takes the place of the picture "stairs down" in the town's look (191 by 110 picture pixels; two picture
  pixels to a game pixel; tiles x 14 to 16, y 17 and 18). The well as it is now is painted by `src/art/castle_hall.ts`
  `stairsDown` and came into Godot with the town's recorded look (`godot/assets/looks/town.json`, `town.png`,
  `town_pics.json`; the whole town: `godot/assets/looks/town_preview.png`).
- KEEP IT INSIDE THE KERB. Fill the well to its kerb and heap it a little over; do not spill rubble out over the hall's floor.
  Then the only floor newly shut to him is the top step, and nothing stands in the way from the cage (which brings him up from
  floor 5 right beside it) or to the stash. If Art wants a spill, it says which tiles it lies on, and Build proves every service
  can still be walked to.
- IF ANY OF IT STANDS HIGHER THAN THE FLOOR, that part must stand in the depth's order with him, so that he walks behind it and
  before it rightly (as floor 1's mound does).
- TWO LIGHTS. The town is at night until the ride up from floor 5, and by day after. A new player first sees the blocked stairs
  at night, back from floor 2. The night is laid over the whole town by the game, so one picture serves both, but it must read
  in both.
- NO GLOW. Rubble is not a friend or an enemy; nothing on it is cyan, pink or gold.
- NO FILM AND NO SOUND. He is below when they fall, and comes back to find them fallen.
- THE PICTURES FOR HIM: the town with the stairs blocked, the hero beside them, by night and by day; and the same spot as it is
  today for comparison. If question 3 is carried by the picture: the line showing and WAYPOINT over the waypoint, in a second
  picture that takes in both the stairs and the waypoint.
- Nothing else needs drawing. Floor 1's heap is drawn. The camp and the Rim have no stairs.

### BUILD

Everything goes behind ONE switch, off until his yes to Art's pictures (PICTURES FIRST): the block and the opening at floor 1
come together or not at all. The block without the other strands a hero in town.

1. THE SWITCH AND TWO QUESTIONS THE CODE ASKS. `godot/scripts/main.gd`, beside `CAVE_IN` (line 2180): a switch (say
   `STAIRS_BLOCKED`, off; `--stairsblocked=1` and `=0` for the checks), true only where `cave_in_on()` is. And two functions:
   - the town's stairs are blocked: the switch on, `loot.stairs_caved`, and `way_depth >= 2`;
   - he begins below: the switch on, `loot.stairs_caved`, `way_depth < 2`, and endless not open.
   The first is rule 5's last guard written into the rule itself: with no floor 2 reached, the stairs are not blocked.
2. THE TOWN'S STAIRS. `godot/scripts/town.gd` `_process` (lines 288 to 294): the top step takes him down only while the stairs
   are not blocked. `_ready`: blocked, the top step's two tiles (x 14, y 17 and 18) are taken out of the walk grid (as
   `_gate_walk` does for the gate), Art's picture is laid in place of the look's "the stairs down" (left out of the look as
   `look.gd` `_lexicon_out` leaves out the Lexicon, or covered), and any part that stands is put among what stands.
3. WHERE THE GAME BEGINS. `main.gd` `_ready` (lines 1151 to 1165 and 1199): after the run is read, if he begins below, the first
   place is floor 1 and the arrival "stairs", in place of his town and "start". The same for the level select's fallen test hero
   (the `tf` lines). `_build("floor1", "stairs")` with the stairs caved is the path that exists and is checked today (the heap,
   no film, `_clear_of_heap`). A new hero picked over a saved one must still begin in town: the old hero's run is not read then.
4. THE SAVE. Nothing new is kept; the save's version stays 1. One line changes how it is read: `godot/scripts/save.gd`
   `restore_run` (line 217): the stairs are fallen if the save says so OR he has reached floor 2 (`way` 2 or more). So:
   - a save with no `caved` and `way` 1 (never down, or down and back up before 26 Nov): in town, the stairs whole; his next
     descent caves them in. As today.
   - a save with no `caved` and `way` 2 or more (an older hero, any depth): the stairs blocked; he opens in his town as today,
     the waypoint lit. Nothing of his is lost.
   - a save with `caved` and `way` 1 (made since 26 Nov, on floor 1, or in town after a fall on floor 1): he opens at floor 1's
     start.
   - a save with `caved` and `way` 2 or more: in his town as today, the stairs blocked.
   - the camp's and the Rim's heroes: as today.
   And in play the two are kept from ever disagreeing: the moment `way_depth` first reaches 2, `stairs_caved` is set. (One hero
   can reach floor 2 without the cave-in: the level select's test hero for floor 1, who is set down on the floor itself.)
5. A NORMAL FALL ON FLOOR 1 (question 2, the first answer): nothing more to build for where he wakes. The wake is the game
   beginning again from the save made as he fell (`death_done`, line 8637), and step 3 sets him at floor 1's start. Its words
   change (Story, below): `death_info` (line 8632), `death_done` (line 8639), `minimap.gd` (line 664), each asking whether he
   will wake below (the `entry` he came in with says: caved, and no floor 2).
   (The second answer instead: `godot/scripts/waypoint.gd`: the town's is awake for him, and leads to floor 1's start; a wake
   goes to town though an opening of the app does not.)
6. THE LINES. `guide.gd` `_lesson` (line 295): in town, the stairs blocked, Story's waypoint line in place of "Take the STAIRS
   down". `main.gd` `_resume` (line 1297): Story's welcome lines. If question 3 is yes: in `town.gd`, a line once a visit as he
   comes near the blocked stairs (as `_step_gate` does with `told_barred`), and the waypoint's name in `_draw_names`.
7. THE MAP. `minimap.gd` `_marks` (lines 318 to 321): floor 1's "way home" mark is still drawn at the fallen gate. Once the
   stairs have caved in it should not be.
8. THE CAVE-IN'S OWN CHECK. `main.gd` `_cavein_shots` (lines 5827 to 5838) ends by going down the town's stairs again. That holds
   with the block off. With it on, the step becomes: on the top step, still in town.
9. THE CHECK TO WRITE: `godot/scripts/check_town_stairs.gd`, `--only=townstairs` (it sets `--cavein=1` and the block on).
   A line a thing:
   - a new hero: in town, the stairs whole; the top step takes him down; the film; the stairs marked fallen;
   - the game begun again from that save: on floor 1, at the foot of the heap, his whole body clear of it, facing into the
     room; no film and no "The stairs cave in behind you." again; life and flasks full; the banner "Push deeper into the prison";
   - each way held a second and a half: he moves (never in the rocks);
   - the stone taken, the game begun again: on floor 1, the stone still his;
   - a Normal fall on floor 1: where question 2 says, with the line of what it cost; never in a town with no way down;
   - floor 2 reached, up by its waypoint: in town; on the top step, still in town; its tiles shut; the waypoint lit, "E:
     Waypoint: to dungeon 2", and it takes him there; the stash, the armourer, the mystic, the wordsmith, the gate and the
     cage's way out all still walked to;
   - the game begun again with floor 2 reached: where question 1 says;
   - the four older saves of step 4, each read: where he is, and whether the stairs lead down;
   - Hardcore: begun again on floor 1 the same; fallen, the next hero in town with whole stairs;
   - never stuck: for every pairing of stairs fallen or not, floors 1 to 3 reached, Normal or Hardcore, the game begins
     somewhere with a way on: a town whose stairs lead down or whose waypoint is lit, or a floor;
   - in town, the stairs blocked, the ring dark, the wordsmith having asked: the banner is not "Take the STAIRS down";
   - the pictures: the town's stairs blocked, by night and by day.
   And run again, because the change touches what they check: `--only=cavein --cavein=1`, `townup`, `save_write` then
   `save_read`, `fall`, `fall_live`, `title`, `title_live`, `trial`. Only what changed: no whole suite.
10. THE RECORDS: `godot/README.md` ("The saved game", "A fallen hero: Normal and Hardcore", and a place for the cave-in, which it
    lacks), `docs/mockups/stairs_cave_in/README.md`.

IF HE PICKS OTHERWISE. Question 1, the second answer: step 3 grows (every saved game opens on a floor: the camp's and the Rim's
heroes, endless, the start screen's line, the checks of the save) and Build's size goes up a step. Question 1, the third answer:
"he begins below" loses its `way_depth < 2`; I would ask him once more before building it, with the floor 8 case put plainly.

### STORY

Lines the game shows that must change or be written. None is spoken aloud, so no voice work.
1. MUST CHANGE. `guide.gd` `_lesson`, line 295: "Take the STAIRS down" / "Find the fallen wordsmith, and bring back the stone."
   A hero in town with the stairs blocked, the ring dark and no stone (he left floor 1 without it, or fell on floor 2 before
   finding it) needs this line with the waypoint in it.
2. MUST CHANGE. `main.gd` `_resume`, line 1297: "Welcome back. The gate leads to dungeon %d." Untrue today (it is the waypoint
   that leads there). Three cases to word: opened on floor 1 (the stairs gone, push on); opened in town with floor 2 or deeper
   reached (the waypoint leads to dungeon N); opened in town, never been down.
3. IF QUESTION 2 IS THE FIRST ANSWER. For a fall on floor 1 before floor 2: `minimap.gd` line 664 "You wake in town."; `main.gd`
   line 8632, the button "Back to town"; `main.gd` line 8639, "You wake in town. " before what it cost. Each needs its floor 1
   wording.
4. IF QUESTION 3 IS YES. A new line, said once a visit as he comes near the blocked stairs: the stairs are gone, the waypoint
   is the way down. And the name over the waypoint: WAYPOINT.
5. WORTH A LOOK, not needed for this card. `guide.gd` `banner`, lines 229 to 237: "Return to the WORDSMITH." / "Take the waypoint
   back to town." As the code reads, it shows on floor 1 after the stone is taken, where there is no waypoint yet.

### SOUND

Nothing. There is no film in town. Floor 1's cave-in keeps its sounds.

---

## 5. RISKS AND EDGE CASES

1. STUCK IN TOWN. The danger this card brings. A hero in town, the stairs blocked, the waypoint dark, has no way down: the gate
   is barred until floor 5's Meldstone. Two ways lead there today: the app opened on a floor 1 save, and a Normal fall on floor
   1. PROPOSED: rule 3 and question 2 close both; and the block itself only holds once floor 2 is reached (Build, step 1), so
   that no forgotten way into town can trap anyone.
2. OLDER SAVES. Nobody mid-run is broken: Build, step 4, the four kinds. The one change a player will notice: a hero saved on
   floor 1 since 26 Nov, or left in town after falling there, opens at floor 1's start. That is his rule.
3. A HERO WHO FALLS ON FLOOR 1 BEFORE ANY WAYPOINT. Question 2. With the first answer, floor 1 is a closed room until the Warden
   falls: no town, no armourer. He cannot be stuck for good: a Normal hero keeps his level through every fall and wakes with
   full life and flasks. It has been so since 26 Nov for any hero who does not fall; the answer makes it so for one who does.
   He should know it when he picks, and the option says it.
4. HARDCORE. Opened on floor 1 like any hero. A fall loses him, and the next hero begins in town with whole stairs and his own
   cave-in. Nothing to decide.
5. A PLAYER WHO HAS NEVER BEEN DOWN. Nothing changes for him: in town, the stairs whole.
6. THE FIRST QUEST'S WALK BACK TO THE WORDSMITH. Unchanged and always open: the Warden, the stairwell, floor 2's waypoint. The
   stone cannot be lost (part 1). What changes is after it: back in town with the ring lit, the stairs no longer take him to
   floor 1; the waypoint takes him to floor 2. Question 3 is about making that plain.
7. IN THE ROCKS. Opening at floor 1's start uses the setting down that left him in the rocks before it was mended. The mending
   stands (`_clear_of_heap`); the new check walks him each way from where he is set.
8. CLOSING THE APP TO GET OUT OF A FIGHT. Opened again, he is at the floor's start with full life and flasks and the floor
   fresh. Today he would be in town with the same. No worse than now, in either mode.
9. THE APP KILLED IN THE FIRST SECONDS OF THE FIRST DESCENT, before any save. He opens in town, the stairs whole, and sees the
   film on his next descent. Harmless.
10. THE START SCREEN. The game waits behind it, held still. For such a hero that is now floor 1, not the town. CONTINUE sets
    him going at the foot of the stairs; no fight is at the door (the nearest monsters stand 17 tiles off, in the floor's own
    file, `godot/assets/floor1v2/monsters.json`). Build's check takes a picture of it.
11. THE LEVEL SELECT'S TEST HERO. For floor 1 he is set down without coming down the stairs, so his stairs are whole and floor
    1's gate still leads up. If he then walks down the town's stairs, they cave in for him as for anyone, and the same rules
    hold; if he reaches floor 2 without ever taking them, they count as fallen from then (step 4). For floors 2 and deeper his
    stairs read as fallen and his waypoint is lit. Nothing to decide.
12. THE CHECKS. The cave-in is off in the checks unless asked for, and the block follows it, so the old checks run as before.
13. FLOOR 1 AS AN ENDLESS LEVEL. The heap lies there, as today. One old hole closes by the way: a hero from a save before 26
    Nov, on an endless level laid as floor 1, could walk out of its gate into the prison town. With step 4 his stairs read as
    fallen, and he cannot.
14. NOT IN HIS WORDS, NOT CHANGED, FOR THE DISPATCHER TO KNOW: the same thing happens later at the two other ways that are
    walked. The town's gate always leads to floor 6, and the camp's street always to floor 11, however deep the hero has got.
    By then a player knows the waypoint, and his words speak of new players and floor 1. If he wants the same there, it is a
    card of its own.
15. HIS RULEBOOK'S OPEN QUESTION STANDS. Its list of things still to settle has this line (the rulebook's wording, not a
    quotation of him): "Going back to a floor already beaten, now that there is no world map: whether a waypoint takes the hero
    only to town and back, or to any floor reached." With the stairs blocked, floor 1 joins floors 2 to 5: none of them can be
    gone back to in the story.

---

## 6. SIZES

- ART: medium. One still picture in a grain that exists, with floor 1's heap to match; it must read by night and by day.
- BUILD: high. Small changes in five or six scripts (the main one, the town, the save, the guide, the map, and the look), a new
  check, and several checks run again. The part to test hardest is where the game begins from a save; the save itself gains
  nothing. If he picks the second answer to question 1: xhigh.
- STORY: low. Four or five short lines, none spoken.
- SOUND: nothing.
- THIS CARD'S OWN EFFORT (xhigh): about right for the reading, which ran across the town, the save, the fall, the guide and
  the waypoint; high would have done.

---

## THE LINES I WOULD PROPOSE FOR HIS RULEBOOK (not written in: only with his yes)

`docs/gameplay/RULEBOOK.md` is his and is untouched. Once he has answered, and taking the recommended answers, these are the
changes I would put to him. Other answers change the last sentence of the first and the whole of the third.

1. "The loop", the paragraph that begins "A floor takes ten to fifteen minutes". In place of "and stairs in the hall lead down
   to floor 1 (its stairs up lead back)":

   > and stairs in the hall lead down to floor 1. The first time a hero goes down them they cave in behind him, and from then
   > on they are blocked in town too: the way back to town is floor 2's waypoint, and the way down from town is the town's
   > waypoint. Your words, 26 Nov 2026, 22:06: “id like the stairs to cave in when you go down into the first level, then
   > change the wordstone quest to have it say "push deeper into the prison"”; and 29 Nov 2026, 09:27: “id like the stairs to
   > be blocked in the town after you go down to floor 1.  when you start the game after youve gone down to floor 1 and the
   > stairs have crumbled, you start not back in town, but at the start of floor 1 as you would right after going down the
   > stairs.  i dont want new players going down the stairs after coming back to town in say floor 2 and ending up back on
   > floor 1.  that will teach them to use the waypoint system.” Until a hero has reached floor 2, the game opens at the start
   > of floor 1; once he has, it opens in town.

2. "The first five: the Crypt", floor 1. In place of "The way back to town is the gate.":

   > Its stairs up cave in behind the hero the first time he comes down; the way back to town is floor 2's waypoint.

3. "Heroes, death and the two modes", the table's row "What happens", under Normal. In place of "The hero wakes in town":

   > The hero wakes in town (before he has reached floor 2: at the start of floor 1, the stairs up being gone)

4. "The loop", the first bullet. After "the stairs down in town (floor 1)":

   > (the first time only: they cave in behind him and stay blocked)
