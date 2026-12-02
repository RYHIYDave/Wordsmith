# A HERO LEVEL FOR EVERY FLOOR, AND EXPERIENCE BY THE GAP: THE DESIGN (nothing built)

The card: `set-a-level-for-each-floor-and-scale-xp-by-level-g` (the work queue). Lane: Design; then Build, with Story and Art for
what he sees. Written by the Design agent, 2 Dec 2026, from the Godot game as it stands on `main` at 880b66c9. Nothing of the game
was run: this is the code and the game's own files read, and a small model of a run (part a) worked from them.

His words, 1 Dec 2026:

> “There needs to be a player level in mind for each floor level.  And an xp bonus for underleveled characters, as well as an xp penalty for overleveled characters.  I'm so wildly overleveled by floor level 15 I'm killing bosses in 3 seconds.”

And earlier, as the card gives them:

> “I'm level 17 in the level 9 zone.  Is that intended?  I don't know what level I'm supposed to be.”

> “XP might have to be adjusted if we're in levels for more time.”

THE SHORT OF IT
- Today nothing in the game looks at his level when it pays experience: a kill pays by the monster and the floor's depth alone.
  The levels the test heroes have (and the balance work is tuned to) were counted on 22 Oct, on the floors as they were then.
  Since then the floors pay more (five remade with more fights, the strongholds on 6 to 10, the Bells on 11 to 15), a fall keeps
  every point of experience while the floor is laid fresh, and floors 16 to 20 pay two levels each while the test heroes stop at 21.
- Modelled, a hero who clears each floor about one and a half times (falls, trips back) is level 17 coming into floor 9, as he
  is, and 27 coming into floor 15, against the test heroes' 13 and 20.
- THE RULE: every floor has a hero level (the test heroes' own, then one a floor to 25 at floor 20; an endless level its depth
  plus 6). Between that level and the next floor's, experience is as now. Under it, 20% more for each level under, at most
  double. Over the next floor's level, 30% less for each level over, never less than a tenth. Every kill, bosses too. And the
  kills on floors 16 to 20 pay 70% of what they pay now. The level curve stays as it is.
- Modelled with the rule, the same hero comes into floor 9 at 15 and floor 15 at 22 or 23. A hero who plays each floor once stays
  in the floor's band or within a level of it, and if the floors get longer later the rule holds him there by itself.
- What he sees: the floor's level shown as he comes in, and a line when he is over or under it. Story writes the words, Art
  draws the mark; pictures first. Two questions for him at the end.

---

## a. WHAT THE GODOT GAME DOES TODAY

Line numbers as at 880b66c9.

### How experience is earned

- ONE WAY ONLY: a kill. `loot.gd on_kill` (line 798) calls `gain_xp(m.xp)` unless he is in the practice room. Nothing else in the
  game pays experience: no quest, no stronghold or Bells reward, no talent, word or piece of gear. (The other calls of `gain_xp`
  are the checks', `main.gd` 2952 and 6185.)
- WHAT A MONSTER IS WORTH (`m.xp`) is written into each floor's file as the game laid it (`assets/floor<N>/monsters.json`, read by
  `monster.gd setup`, line 443): its kind's own (`defs`, 3 to 26 for an ordinary one), a quarter more for every floor below the
  first (`amalgam.gd DEPTH_SCALE`), and by its rank: a rare (blue) 1.2 times, a pack's leader 4 times, a champion 6 times. A boss
  is his own (the Warden 150 on floor 1, the Censor 4,275 on floor 15, the Moth 7,188 on floor 20). Checked in the files: the
  floor 5 Dagger Cultist 8 x 2.0 = 16, its rare 19, the floor 1 Brute champion 18 x 6 = 108.
- WHAT GIVES NONE: whatever a monster calls up or splits into (`monster.gd` 442: no `xp` in its record; `monsters.gd call_up`),
  the practice room's.
- THE STRONGHOLDS, floors 6 to 10 (`act1/holds.gd`): their five waves are the floor's own monsters with their own pay
  (`holds.json`): 1,180 / 2,612 / 1,470 / 1,533 / 2,683 on floors 6 to 10. The words burned at the door make them tougher, not
  worth more.
- THE BELLS, floors 11 to 15 (`act2/bells.gd`): the tough one each bell calls (1,198 / 964 / 1,008 / 1,488 / 1,612 in all), and
  what the Hush raises while the clock runs, each worth its kind's pay (line 411: `call_up_as` with the floor's record), up to 16
  at once. Killing all of them over the whole 75 or 90 seconds, the model counts about 2,300 to 4,900 more a floor.
- THE CHAINED RARE, floors 2 to 5 (`chained_rare.gd`): a pack leader's pay (30 to 92).
- ENDLESS (`main.gd endless_strength`, line 650): an endless level is one of floors 1 to 20 at random, every monster paid as if
  that floor were as deep as the level's depth (20 + the endless level; with DELVE DEEPER on, as it is, 21 + 3 for each depth past
  the first), and its packs bigger (`PACK_GROWTH`, held at double). One endless level pays about 24,000 at depth 21 (8,700 to
  44,000 by the floor) and about 4% more for each depth deeper. Every word burned in at the Rim's door adds 10% (`gain_xp`, line
  1752).
- A FALL (Normal mode) KEEPS IT ALL: he wakes in town as he came into the floor, but with his level and experience as they are
  (`main.gd wake_save`, line 8944), and the floor is laid fresh, its monsters back (`main.gd`, its head). So does a trip up to town
  and back down. Each time, the floor's monsters pay again.

### The levels

- THE CURVE (`loot.gd xp_to_next`, line 1746): a level takes 3 x (45 + 33 x level + 9 x level²): 261 from level 1, 3,825 from 10,
  12,915 from 20, 27,405 from 30. To reach level 13 takes 26,892 in all, level 21 100,980, level 30 277,965.
- NO CAP. Talent points stop at ten (one every fifth level, `talents.json`), so nothing more comes past level 50 but life and
  attributes.
- WHAT A LEVEL GIVES (`loot.gd derive`, `choose_attr`; `items.json tune`): 12 life, and 5 points to an attribute (on Strength
  3 life a point; on his class's own attribute 1% more on his moves' damage a point, `words.gd` line 1162); his moves at levels 1,
  2 and 5; his word slots at 1 and 4, and the second in front at 15, the second behind at 20; a talent point at 5, 10, 15, 20, 25 ...
  So a Warrior five levels over, his points in Strength, has about 135 more life and 25 more points on his moves' damage factor
  (1% a point), and often a talent point more.

### The test heroes

`assets/loot/trials.json` (made by the browser game's `Game.forTrial`, `tools/godot_loot.ts`; the level select's heroes and the
heroes all the balance work is measured on): every class the same, the level he comes into the floor at:

| floor | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| level | 2 | 5 | 6 | 8 | 10 | 11 | 11 | 13 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 21 | 21 | 21 | 21 |

Where they came from (`src/game/defs.ts LEVEL_SELECT`): “the level a hero has who killed every monster laid on the floors before
it”, counted 22 Oct 2026 on three seeds of the browser game's floors 1 to 15; floor 16 one on; 17 to 20 the same 21 again
(`Game.trialFloors` goes to 20, the table stops at 16).

### The modelled run

A short script of the game's own numbers (in the Design lane's scratchpad, `xp/floors.py`, `model.py`): every floor's
`monsters.json` (the remade floors 1, 7, 8, 10 and 19, as LEVELS2 has them on), its `holds.json`, its Bells, the chained rare; the
curve; and a hero who goes straight down, floor after floor. The level he has as he comes into each floor, six ways of playing:

- A: every monster laid, once (the test heroes' own measure, on today's floors);
- B: most of each floor (every boss and champion, 85% of the rest), no events;
- C: B, and the strongholds, the Bells (all the Hush raises) and the chained rare;
- D: everything, and half of each floor again (a fall or a trip to town on every second floor): his pace, by his words;
- E: everything, each floor twice;
- F: a rusher: every boss and champion, half the rest, no events.

| floor | test hero | A | B | C | D | E | F |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | 2 | 3.3 | 3.2 | 3.2 | 4.0 | 4.5 | 2.9 |
| 5 | 8 | 8.8 | 8.4 | 8.5 | 10.3 | 11.5 | 7.4 |
| 7 | 11 | 11.3 | 10.8 | 11.2 | 13.6 | 15.1 | 9.5 |
| 9 | 13 | 14.1 | 13.5 | 14.4 | **17.2** | 19.1 | 12.0 |
| 10 | 15 | 16.0 | 15.3 | 16.2 | 19.4 | 21.5 | 13.5 |
| 12 | 17 | 17.9 | 17.2 | 18.6 | 22.2 | 24.5 | 15.4 |
| 15 | 20 | 21.7 | 20.8 | 22.7 | **27.0** | 29.8 | 18.5 |
| 16 | 21 | 22.9 | 22.0 | 24.1 | 28.6 | 31.7 | 19.7 |
| 18 | 21 | 26.3 | 25.3 | 26.9 | 32.0 | 35.4 | 22.5 |
| 20 | 21 | 28.6 | 27.6 | 29.0 | 34.5 | 38.1 | 24.8 |
| story's end | | 29.7 | 28.6 | 29.9 | 35.6 | 39.3 | 25.8 |

(17.2 on floor 9 is his “level 17 in the level 9 zone”. The model counts no deaths' worth of lost fights and every Bells raise
killed, so it is a little generous; the shape is what matters.)

### What puts him so far over

1. NOTHING TIES THE PAY TO HIS LEVEL. A floor pays a level 25 hero what it pays a level 13 one.
2. THE FLOORS PAY MORE THAN WHEN THE TEST HEROES WERE COUNTED. The five remade floors pay 26% more (floor 1), 77% (7), 14% (8),
   14% (10) and 65% (19) than before; the strongholds add 9,478 over floors 6 to 10 (a tenth to two fifths more on those floors); the
   Bells, a fifth to two fifths more on 11 to 15. A hero who plays it all once (C) is one to three levels over by floors 9 to 15.
3. A FALL OR A TRIP TO TOWN PAYS THE FLOOR AGAIN. Every death in Normal keeps the experience and lays the floor fresh. Half a
   floor again each time (D) is 4 levels over by floor 9 and 7 by floor 15.
4. FLOORS 16 TO 20 PAY TWO LEVELS EACH (31,696 on floor 16, 2.2 levels at level 21) while the test heroes stay at 21: even B is
   6 over by floor 20.

---

## b. THE NEW RULE (XP_BY_LEVEL)

### 1. Each floor's hero level

The level a hero should have as he comes into the floor: the test heroes' own for floors 1 to 16 (so the balance work stays true),
then one more a floor to 25 at floor 20. On an endless level, its depth plus 6 (27 on the first, at depth 21: the level a hero who
plays the story through comes out at; with DELVE DEEPER, 27 at depth 1, 30 at depth 2, 33 at depth 3).

| floor | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | endless |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hero level | 1 | 2 | 5 | 6 | 8 | 10 | 11 | 11 | 13 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | depth + 6 |
| full pay up to | 2 | 5 | 6 | 8 | 10 | 11 | 12 | 13 | 15 | 16 | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 27 | depth + 8 |

THE FLOOR'S BAND: from its hero level to the next floor's (at least one level wide; an endless level's two). A hero is expected to
climb through it as he plays the floor, so inside it nothing changes. "Floor 9: level 13 to 15" is the floor's level as he would
be told it.

### 2. Experience by the gap

Every kill pays its experience times this, by his level (whole levels) against the band of the floor he is on:

| his level | pay |
| --- | --- |
| 5 or more under the band | double (the cap) |
| 4 under / 3 / 2 / 1 | 1.8 / 1.6 / 1.4 / 1.2 |
| in the band | as now |
| 1 over the band's top | 0.7 |
| 2 over | 0.4 |
| 3 or more over | 0.1 (the floor: a kill always pays a tenth) |

- UNDER: 20% more for each level under, at most double. Gentle, because a hero under is already finding it hard; it closes a gap
  of two or three levels in about a floor.
- OVER: 30% less for each level past the band's top, never below a tenth. Steep on purpose: his words were “wildly overleveled”.
  It starts only past the next floor's level, so a hero who plays a floor thoroughly never meets it.
- WHAT IT APPLIES TO: every kill, wherever a kill pays: the floor's monsters, its bosses and champions, the strongholds' waves, the
  Bells' tough ones and what the Hush raises, the chained rare, endless levels and the last fight at the Bottom of the Shaft (an
  endless level to the game). The floor is the one he is on as the game counts it (`loot.power()`: a story floor's depth; an
  endless level's depth). Not the practice room (it pays none) and not the checks' own `gain_xp`. The words burned in at the
  Rim's door still add their 10% each, on top.
- A level gained halfway through a kill's pay does not matter: each kill is scaled by his level as it dies.

### 3. The base: floors 16 to 20 pay 70%; the curve stays

- THE CURVE STAYS AS IT IS. Changing it would move endless and every floor at once, and floors 1 to 15 pay about right for a
  hero who plays them once (A and B land within a level or so of the test heroes; C, with every event, one to three over by
  floor 15, which the rule trims).
- FLOORS 16 TO 20: THEIR KILLS PAY 70% (a story floor only; an endless level made from one of them pays as any endless level).
  Without it, a hero who plays each of them once climbs about two levels a floor against the targets' one, and would sit in the
  penalty all through the High City. With it, C comes into floor 20 at 26.2 (the band 25 to 27) and the endless levels at 27.
- IF THE FLOORS GET LONGER LATER (more fights, more time on a floor), the rule holds him in the band by itself: more to kill
  takes him over the next floor's level and the pay falls away; a shorter floor leaves him under and the pay rises. Only a big
  change (a floor worth twice as much) wants this page looked at again. (The bigger floors of `floors_1_to_10.md` are that
  change: part f.)

### 4. What he sees (Design's pick; his yes asked)

- AS HE COMES INTO A FLOOR (its name card, and in endless the level's card): the floor's hero level, "13 to 15" for floor 9.
- ONE LINE when he comes in over the band or under it: over, that experience here is less; under, that it is more. Said once on
  coming in, not on every kill. Nothing while he is in the band.
- A SMALL MARK by the experience bar on the HUD while he is out of the band: one look for under (more), one for over (less).
- Why: his words were “I don't know what level I'm supposed to be.” The number answers it; the line explains a fall in pay
  before he wonders where his experience went.

---

## c. WHAT IT IS WORTH

The same six ways of playing, with the rule on (its band beside each floor):

| floor | band | A | B | C | D (his pace) | E | F |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2 | 2-5 | 3.2 | 3.1 | 3.1 | 3.7 | 4.1 | 2.9 |
| 5 | 8-10 | 8.7 | 8.4 | 8.4 | 9.6 | 10.1 | 7.4 |
| 7 | 11-12 | 11.3 | 10.9 | 11.2 | 12.8 | 13.3 | 9.8 |
| 9 | 13-15 | 14.0 | 13.5 | 14.3 | **15.4** | 15.8 | 12.4 |
| 10 | 15-16 | 15.9 | 15.3 | 16.1 | 17.2 | 17.7 | 13.9 |
| 12 | 17-18 | 17.9 | 17.3 | 18.3 | 19.3 | 19.7 | 16.1 |
| 15 | 20-21 | 21.4 | 20.8 | 21.8 | **22.6** | 23.1 | 19.3 |
| 16 | 21-22 | 22.5 | 22.0 | 22.9 | 23.7 | 24.1 | 20.5 |
| 18 | 23-24 | 24.5 | 24.2 | 24.6 | 25.4 | 25.9 | 22.6 |
| 20 | 25-27 | 26.3 | 26.0 | 26.2 | 27.1 | 27.5 | 24.3 |
| story's end | endless 1: 27-29 | 27.1 | 26.8 | 27.0 | 28.2 | 28.7 | 25.2 |

- AT HIS PACE (D): 15 on floor 9 (today 17), 22 or 23 on floor 15 (today 27), 27 on floor 20 (today 34 or 35). On floor 15 that
  is four or five levels fewer: for a Warrior putting them all in Strength, about 120 less life and 22 fewer points on his moves'
  damage factor (1% a point), and the talent point of level 25 not yet his. Bosses balanced on the level 20 test hero meet a hero two or three levels over, not seven.
- PLAYING IT ALL ONCE (C) changes little (less than a level by floor 15): the rule is hardly felt by someone who plays as meant.
- EVERY FLOOR TWICE (E): three or four levels over the floor's level at most, where today, against the test heroes, it is ten by
  floor 15 and seventeen by floor 20.
- THE RUSHER (F) is held up: less than a level under on floors 9 to 15, where today he falls one and a half behind.
- ENDLESS: one endless level pays a little over one level at the band (24,417 at depth 21, against 22,491 for level 27). Each
  endless level one deeper (DELVE off), he stays in the band (depth + 6 to + 8) to about depth 40, and a level under it past
  that, where the bonus takes over. With DELVE DEEPER, the
  depth stays the same for many endless levels: about three levels over its band, the pay drops to a tenth, so to keep levelling
  he delves deeper: what delving is for.
- What it does NOT do: a boss killed in 3 seconds is gear and words as much as levels. Levels are a fifth to a third of that
  (the rulebook's first pillar: “Wordsmithing gives the big jumps; levels and gear are steady steps”). This rule takes away the
  part levels add, and tells the balance work which hero to measure against.

---

## d. WHAT BUILD DOES

All in the Godot game; nothing in the save changes; nothing on screen until the second switch is on (pictures first).

1. `godot/scripts/loot.gd`, by `xp_to_next` (`# --- levels ---`):

   ```
   const XP_BY_LEVEL := {"on": false,
       # the hero level of floors 1 to 20 (the test heroes' to 16, then one a floor); endless: its depth + "endless"
       "targets": [1, 2, 5, 6, 8, 10, 11, 11, 13, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25],
       "endless": 6, "endless_width": 2,
       "under": 0.20, "most": 1.0, "over": 0.30, "least": 0.10,
       # a story floor's kills, times this
       "pay": {16: 0.7, 17: 0.7, 18: 0.7, 19: 0.7, 20: 0.7}}
   static var xp_by_level_arg := false   # `--xpbylevel=1` for the checks (as main.gd levels2_arg)
   ```

   - `static func level_target(p: int) -> int`: `targets[p - 1]` for 1 to 20; `p + endless` past 20.
   - `static func level_band(p: int) -> Vector2i`: `(lo, hi)`: lo the target; hi `lo + endless_width` past 20, else
     `max(lo + 1, level_target(p + 1))` (floor 20's next is depth 21's: 27).
   - `func kill_xp_scale() -> float`: 1.0 when off. Else `p := power()`; the band of `p`; under: `1 + min(most, under * (lo -
     level))`; over `hi`: `max(least, 1 - over * (level - hi))`; times `pay.get(p, 1.0)` when `p <= 20` (`power()` already gives an
     endless level its depth, so an endless level never takes the 70%).
   - `on_kill`: `gain_xp(m.xp)` becomes `gain_xp(m.xp * kill_xp_scale())`. `gain_xp` itself unchanged (the door words' 10% still
     on top; the checks' own calls untouched).
2. `godot/scripts/main.gd`, by `levels2_arg`: `Loot.xp_by_level_arg = _arg("xpbylevel") == "1"`; and the check's line in the
   `--only` list.
3. THE CHECK, `godot/scripts/check_xp_level.gd` (`--only=xplevel --xpbylevel=1`), headless, no pictures, seconds:
   - off: a kill pays `m.xp` exactly;
   - on, floor 9 (band 13 to 15): level 13 and 15 pay x1; 16 x0.7; 17 x0.4; 18 and 30 x0.1; 12 x1.2; 9 x1.8; 5 x2;
   - floor 17 (band 22 to 23): level 22 x0.7 (the floor's pay); 24 x0.49;
   - endless 1 (depth 21, band 27 to 29): level 30 x0.7, and no 70%; with DELVE at depth 2 (24): band 30 to 32;
   - two door words burned: x1.2 on top; the practice room pays nothing still;
   - floor 1 (band 1 to 2): a hero of level 1 killing the Warden levels as now.
   Nothing else is run: no whole suite, no playtest. With the switch off the game does not change; with it on, only kills' pay.
4. WHAT HE SEES, behind its own switch, `XP_BY_LEVEL_SHOWN := {"on": false}` (pictures first), once Story and Art have theirs:
   the band on the floor's name card and the endless level's card, the line on coming in out of the band (`loot.say`), the mark
   by the experience bar (`hud.gd`, line 623, where the bar is drawn), and the same on the gear screen's bar (`inventory.gd`
   1520).
5. NOT NOW, FOR THE BALANCE WORK LATER: the test heroes of floors 17 to 20 are 21 (`trials.json`), under their floors' new levels
   22 to 25. When the level select's table is next made (`src/game/defs.ts LEVEL_SELECT.level`, `tools/godot_loot.ts`), its
   floors 17 to 20 should be 22, 23, 24, 25, so that the balance work measures the hero the rule gives. Until then the bosses of
   16 to 20 are measured a level or four light.

---

## e. STORY AND ART

What each lane would need, named only (Design writes no lines and draws nothing):

- STORY: (1) how the floor's level reads on its name card and the endless level's card (a few words and the band, "13 to 15");
  (2) two short lines said on coming into a floor: over the band (experience here is less) and under it (more); (3) if he says
  yes to the rule, a line for the gameplay rulebook under "how a hero grows", for the main chat to put in with his yes. Plain, no
  percentages unless he wants them.
- ART: (1) the band on the name card (its place and size in the card's own type); (2) the mark by the experience bar on the HUD
  and the gear screen, one look for under, one for over. A friend's glow is cyan, and pink and gold are the enemy's (art
  rulebook): the "more" mark may take the cyan; the "less" mark should be neither pink nor gold (a dimmed bar, say). Pictures of
  both for his yes before anything shows.

---

## THE CHOICES FOR HIM

Two questions, each a pop-up, our pick first.

1. "Each floor gets a hero level (floor 9: 13 to 15). Over it, kills pay less (30% less a level, down to a tenth); under it,
   more (20% a level, up to double); floors 16 to 20 pay a little less. Put it in?"
   - **Yes, as set (Recommended)**
   - Gentler: 20% less a level over, never under a quarter
   - Harsher: 50% less a level over, nothing past two over
2. "Show it? The floor's level on its name card as you come in, a line when you're over or under, and a small mark by the
   experience bar. Pictures first."
   - **Yes, show it (Recommended)**
   - Only the floor's level on its card
   - Show nothing

His own words are always possible on both.

---

## f. BIGGER FLOORS: EACH FLOOR'S PAY HELD (the design; nothing built)

The card: `hold-each-floors-experience-as-the-floors-grow` (the work queue; card 1 of `docs/gameplay/floors_1_to_10.md`, on the
branch `design/bring-floors-1-to-10-up-to-floor-9s-fun` at 47f1bd49). Lane: Design, then Build. Written by the Design agent,
2 Dec 2026, from the Godot game on `main` at 87afa39a, where the rule above is built and on (`loot.gd XP_BY_LEVEL`, line 1761).
Nothing of the game was run: the floors' own files read, and the same small model (part a) worked from them.

His pick, 2 Dec 2026, by pop-up, for experience on the bigger floors: “Keep levels on track (Recommended)” (each kill pays a little
less, so he still lands near each floor's level).

### 1. The rule

- **A BIGGER FLOOR'S KILLS PAY (OLD PAY ÷ NEW PAY) × 1.15, NEVER MORE THAN TODAY.** One factor a floor. The floor's monsters together
  then pay 15% more than today, for the longer stay, and no more: the bands of part b stay true.
- **OLD PAY**: the sum of `xp` of the floor's monsters as the game lays them today, its boss left out: every record in its
  `monsters.json` but the one marked `boss`, from the folder the game picks with the bigger floor's switch off (floor7v2, floor8v2
  and floor10v2 while LEVELS2 is on, as now; floors 2 to 6 their own). Packs, rares, leaders, champions and a floor's side bosses
  and lair champions all count.
- **NEW PAY**: the same sum over the bigger floor's own `monsters.json` (`assets/floor<N>v3/`, as the plan names it), as laid,
  its new places' monsters with it (the quarry's carvers' floor, the cell row's prisoners, the Ossuary's gallery: whatever of them
  its file lays).
- **LEFT OUT OF BOTH, AND NOT HELD** (they do not grow with the floor, so holding them would only cut them): the boss; the
  strongholds' waves (`holds.json`); the chained rare of floors 2 to 5; the Bells and what the Hush raises
  (floors 11 to 15); whatever a monster calls up or splits into (it pays nothing already). All pay as now.
- **PER FLOOR, ONLY WITH ITS BIGGER LAYOUT ON.** A floor's factor goes in with its own remade floor and with nothing else: while its
  switch lays the old floor, it pays as today. Floor 1 and floor 9 are not made bigger and have none.
- **STORY FLOORS ONLY.** On an endless level made from a bigger floor, no factor: an endless level pays by its size and depth, and
  its band (depth + 6 to + 8) holds him: a bigger floor's endless level pays more for its longer stay, and the band takes it. Not
  the practice room (it pays nothing).
- **NEVER MORE THAN TODAY** follows what his pick was: each kill paying a little less. A floor that came out less than 15% bigger
  would get a factor over 1, so the factor is held at 1 at most. None of the plan's floors comes near it.

### 2. The factor, floor by floor

The formula: **factor = min(1, 1.15 × old ÷ new)**, worked when the bigger floor is laid, from the two files, so it is right however
big the floor came out. The plan's own estimates of each floor's growth give:

| floor | old pay (boss out) | its boss, as now | its strongholds, as now | growth (the plan's) | expected factor | held pay (old × 1.15) |
| --- | --- | --- | --- | --- | --- | --- |
| 2 Headsman's Yard | 1,834 | 238 | | 1.5 (packs 30 to 45) | **0.77** | 2,109 |
| 3 Chained One's Pit | 2,732 | 345 | | 1.5 | **0.77** | 3,142 |
| 4 Ossuary | 3,044 | 473 | | 1.5 (197 to 295) | **0.77** | 3,501 |
| 5 Fleshmancer's Lair | 3,768 | 640 | | 1.5 | **0.77** | 4,333 |
| 6 Quarry | 3,961 | 743 | 1,180 | 1.94 (143 to 260, its named 4 to 12) | **0.59** | 4,555 |
| 7 Ledge Road (v2) | 6,102 | 850 | 2,612 | 1.49 (181 to 270) | **0.77** | 7,017 |
| 8 Echo Canyon (v2) | 6,710 | 963 | 1,470 | 1.51 (139 to 210) | **0.76** | 7,716 |
| 10 Sunken Fen (v2) | 6,705 | 2,925 | 2,683 | 1.51 (146 to 220) | **0.76** | 7,711 |
| the eight | 34,856 | | | | | 40,084 (+5,228) |

- The old pays are counted from the files on `main` (87afa39a); they are the plan's 34,856. The growths are the plan's own
  estimates: the factors are what to expect, and the true one is the one worked from the bigger floor as it comes out.
- THE QUARRY: by the count of its monsters alone (1.82) its factor is 0.63; with the eight more pack leaders and the foreman (a
  leader pays 4 times, a champion 6) its pay grows by about 1.94, so about 0.59. "About 0.6."

### 3. With XP_BY_LEVEL and the door words

A kill of a laid monster on a bigger floor pays:

**its file's `xp` × the floor's factor × `kill_xp_scale()` (the band, and floors 16 to 20's 70%) × (1 + 0.1 × each door word burned)**,
rounded once, in `gain_xp`, only when a door word is burned (as now).

- The factor is in the monster's own pay (`m.xp`), set as the floor is laid; XP_BY_LEVEL scales it at the kill as it scales any
  kill; the door words after both. Nothing of either changes.
- So a hero in his band on the bigger quarry kills a golem for about 0.59 of today's; one level over the band's top, 0.7 of that.
- MODELLED (part a's model, a hero who kills every monster laid on each floor once, going down from level 1, XP_BY_LEVEL on): the
  level he comes into each floor at.

| floor | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| band | 5-6 | 6-8 | 8-10 | 10-11 | 11-12 | 11-13 | 13-15 | 15-16 | 16-17 |
| today | 5.5 | 7.2 | 8.7 | 10.1 | 11.5 | 13.3 | 14.5 | 16.4 | 17.5 |
| bigger, held | 5.7 | 7.5 | 9.0 | 10.5 | 12.0 | 13.6 | 14.8 | 16.5 | 17.7 |
| bigger, not held | 6.1 | 8.0 | 9.5 | 11.1 | 12.8 | **14.2** | 15.2 | 16.8 | **18.0** |

  Held, he comes into every floor in its band, a fifth to a half of a level higher than today. Not held, at the top of the band
  on most floors and over it coming into floors 8 and 11, where XP_BY_LEVEL then takes 30% off every kill: the cut his pick was to
  keep away.
- If floors 16 to 20 are ever made bigger, the same factor multiplies with their 70%.

### 4. What Build does

All in the Godot game and its exporter; nothing in the save changes; nothing on screen changes, so no pictures. Built with the first
bigger floor (the quarry, card 2), in the same update, not after.

1. **THE ONE TABLE**, `godot/scripts/loot.gd`, beside `XP_BY_LEVEL`:

   ```
   const PAY_HELD := {"on": true, "bonus": 1.15, "most": 1.0}
   static var pay_held_arg := -1   # `--payheld=1` / `=0` for the checks (as xp_by_level_arg)
   static func pay_held_on() -> bool
   ## The floor's factor from its monsters.json: min(most, bonus × old ÷ new); 1.0 with no `payHeld`, the switch off, or new <= 0.
   static func held_factor(mdata: Dictionary) -> float
   ```

   ON at his pick above: it changes no look, and does nothing until a floor carries a `payHeld`.
2. **THE PER-FLOOR FACTOR, READ FROM THE FLOOR'S OWN DATA.** `tools/godot_export.ts`, when it writes a bigger floor (`WS_OUT_SUFFIX`
   v3, line 41), adds to that floor's `monsters.json`:

   ```
   "payHeld": {"from": "floor7v2", "old": 6102, "new": 9102}
   ```

   `old` summed from the folder named in `from` (the one the game picks for the floor with the bigger switch off) and `new` from the
   records it writes, both boss left out, as part 1 says. Laid again, the floor's numbers are worked again.
3. **THE SWITCH PER FLOOR IS ITS LAYOUT SWITCH.** `payHeld` is only in the bigger floor's folder, so the factor comes in when
   `main.gd files_of` picks `floor<N>v3` and goes when it does not: no second list to keep in step with the layout switch.
   `PAY_HELD.on` is the one switch over all of them.
4. **WHERE IT TAKES**: `main.gd`, as the floor is laid (line 1927 to 1948): the factor `Loot.held_factor(mdata)`, or 1.0 on an
   endless level (`in_endless`) or the final arena (`where == "final"`), handed to `monsters.load_floor` (`monsters.gd`, line 173);
   there, after each `mon.setup` of the file's records (line 200), a monster not `boss` has `mon.xp *= factor`. That loop lays only
   the file's records (and the packs Twin grows from them, which are the floor's own): the stronghold waves (`holds.gd`, line 431), the
   chained rare (`chained_rare.gd`, line 189, a copy of the file's record, not of the monster) and what is called up
   (`monsters.gd call_up_as`, line 974) are made elsewhere and keep their pay by that alone. `loot.gd on_kill` and `gain_xp` are
   not touched.
5. **THE CHECK**, `godot/scripts/check_pay_held.gd` (`--only=payheld`), headless, no pictures, seconds:
   - the rule: `held_factor` of old 3,961 / new 7,684 is 0.593; old 100 / new 100 is 1.0 (never more than today); no `payHeld`, 1.0;
     `--payheld=0`, 1.0;
   - the files: for every `floor<N>v3` with `payHeld`, its `old` is its `from` folder's sum and its `new` its own (the numbers not
     stale), and new × factor is old × 1.15 to within 1;
   - laid (the quarry's own floor6v3 once it is in; before that, floor 6 with a `payHeld` of old 3,961 / new 5,942 given in its
     records in memory): every laid monster but the boss pays its file's `xp` × the factor; the boss its file's; a stronghold
     wave's monster its `holds.json` pay; on floor 2 laid the same way, the chained rare his leader's file pay; an endless level of the
     floor, no factor;
   - with XP_BY_LEVEL: in the band a kill pays `m.xp` (file × factor); one over the band's top, × 0.7 more; two door words, × 1.2 more;
   - the model as one sum, no fights: from level 1, each of floors 1 to 10 paid once as laid (its monsters at their held pay, its
     strongholds, its boss) through `kill_xp_scale` and the curve, with every bigger floor that is in switched on: the level coming
     into each of floors 2 to 11 is in that floor's band (whole levels).
   Nothing else is run: no whole suite, no playtest of this; each bigger floor's own check and playthrough (its card) see its pay
   as part of the floor.
