# THE ATTACKS' SECOND WORD SLOTS OPEN LATER: THE DESIGN (nothing built)

The card: `open-the-second-word-slots-later-front-20-behind-30` (the work queue). Lane: Design; then Build, with Story and Art for
the moment a slot opens. Written by the Design agent, 2 Dec 2026, from the Godot game as it stands on `main` at 1b2b6d69. Nothing
of the game was run: this is the code and the game's own files read.

His words, 1 Dec 2026:

> “oh and i think i want to move the levels for unlocking rune slots on attacks.  i think with melds in the game you have enough build experimentation that you dont need that second front slot until you get into the city.  maybe later.  id say lvl 20, then maybe the second behind slot at lvl 30 or later.”

> “it made some sense when that second slot opened up so you could put a damage word and a utility word in the front, but now you can just meld them and its like two words in one.  i figure you'll be melding a bunch stuff to try the different combinations.  i didnt even notice the third slot opening up and finally noticed when the 4th opened.”

THE SHORT OF IT
- Today an attack has its first slot in front with the ring, one behind at level 4, the second in front at 15 and the second
  behind at 20.
- THE RULE: the second in front at **20** (his number), the second behind at **30**. The first two stay as they are.
- Level 20 is the hero level of floor 15, the city's last floor (the city is floors 11 to 15 in the game; he comes into it at
  16). Played as meant, he reaches 20 on floor 13. Level 21 (the High City's door) would come one floor later and changes
  nothing worth a question, so 20 stays.
- Level 30 is past the end of the story for every way of playing (the story ends at 25 to 29, and the experience rule keeps
  him there). It comes within the first few endless levels: endless starts with a new slot as its first reward.
- None of the balance work is touched: every boss run and damage check is made wordless, in the practice room (every slot
  open) or at level 50.
- A word in a slot that closes moves into an empty slot on the same side, or else goes back among his words. It is never lost.
- He did not notice the slots opening: today it is one line among five on the screen. Story and Art should make it a moment, as
  the new moves have. Pictures first.
- Two questions for him at the end.

---

## a. WHAT THE GAME DOES TODAY

Line numbers as at 1b2b6d69.

### The slots

- THE TABLE: `godot/assets/words/words.json` `slotOpens`: front `[1, 15]`, behind `[4, 20]`. Written by `tools/godot_words.ts`
  (line 142) from the browser game's `src/game/defs.ts SLOT_OPENS`, which the first levels set to `SLOT_OPENS_FIRST` (line 1931).
- THE COUNT: `godot/scripts/words.gd socket_count(level)` (line 1122) counts the openings at or under his level. Everything asks
  it: `loadout.gd _slots_now` (line 52), the level-up in `loot.gd gain_xp` (lines 1833, 1853), the gear screen's layout
  (`inventory.gd` line 1028, at 999: every slot), the title check (`check_title.gd` 379).
- NONE BEFORE THE RING: until the wordsmith's ring is lit, no slots (`loadout.gd _slots_now`). A move not yet open has none (the
  hold at 2, the swipe at 5).
- THE ORDER: first in front (with the ring and the first word), then behind at 4, then the second in front at 15, then the
  second behind at 20. His words of 17 Oct 2026 changed the order (kept in `defs.ts` beside `SLOT_OPENS_FIRST`): “Let’s switch
  the second word slot unlock to the after slot.   Third is the second before slot”. So his “third slot” is the second in front
  (15) and his “4th” the second behind (20).
- A SLOT IS NEVER TAKEN AWAY: `loadout.gd set_level` (line 38) only adds empty slots. Only `trim()` (line 63) closes them: a
  unique that opened them taken off (`loot.gd derive`, line 677). Its words come back to his pouch.
- ONE DAMAGE WORD A SIDE (`words.gd socket_problem`), two with the Polyglot's Mantle. A meld of two shape words takes no
  damage-word place (2 Dec 2026). Two melds on one side both work (2 Dec 2026).
- THE PRACTICE ROOM: every slot open, whatever the level.

### What adds slots

- THE DOG-EARED PAGE (amulet, the pool, any floor; “All your word slots are open, whatever your level.”): `uniques.gd every_slot`,
  the count at 999.
- THE THIRD WORD (amulet, the final boss's; “A third word slot in front of your tap attack.”): one more in front of the tap,
  once he has one there (`loadout.gd _front_want`).
- THE POLYGLOT'S MANTLE (chest, the pool): not a slot, but two damage words a side.
- THE AMALGAM'S HEART (amulet, the floor 4 boss's): no slot, but it works only when the tap attack has two words in front that
  meld (“When the two words in front of your tap attack can be melded, it gets their meld as well.”).
- NO TALENT adds a slot (`assets/talents.json`, read through).
- Words added with no slot used (the Headsman's Hood, the Queen's Glass, the Cantor's Echo, the Undertow, the Hollow Crown, the
  Long Echo, the King's Knot's lent word): not slots, not touched here.

### What he is told when one opens

- `loot.gd gain_xp` (line 1853): “A second word slot has opened IN FRONT of your attacks.” (or BEHIND), in the word colour, as
  one of up to five lines that fade after five or six seconds (`loot.gd say`). If a word he holds fits it, it is offered its
  place at the next quiet moment.
- On the bottom of the screen the new slot is a dark notch with a plus, glowing while a word he holds could go in
  (`hud.gd` line 1191).
- No moment of its own. A new MOVE has one (`main.move_toast`: the move slides in with a flourish, his words of 8 Oct 2026). A
  new SLOT has only the line. That is why he “didnt even notice the third slot opening up”.

### The levels he has (the rule of 2 Dec 2026, `loot.gd XP_BY_LEVEL`, on)

Each floor's hero level (`docs/gameplay/levels_and_experience.md`): 1, 2, 5, 6, 8, 10, 11, 11, 13, 15, 16, 17, 18, 19, 20 on
floors 1 to 15, 21 to 25 on 16 to 20. An endless level: its depth plus 6 (27 on the first; with DELVE DEEPER 30 at depth 2, 33 at
depth 3). Over the floor's band, kills pay 30% less a level, down to a tenth. That doc's model, with the rule on, the level he
comes into each floor at:

| floor | 9 | 10 | 11 (the city) | 12 | 15 | 16 (the High City) | 18 | 20 | story's end |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| hero level | 13 | 15 | 16 | 17 | 20 | 21 | 23 | 25 | endless 1: 27 to 29 |
| C, every floor and event once | 14.3 | 16.1 | ~17 | 18.3 | 21.8 | 22.9 | 24.6 | 26.2 | 27.0 |
| D, his pace (half a floor again often) | 15.4 | 17.2 | ~18 | 19.3 | 22.6 | 23.7 | 25.4 | 27.1 | 28.2 |
| F, a rusher | 12.4 | 13.9 | ~15 | 16.1 | 19.3 | 20.5 | 22.6 | 24.3 | 25.2 |

(Floor 11 by the curve between its neighbours.)

---

## b. THE NEW RULE (SLOTS_LATER)

| slot | today | new |
| --- | --- | --- |
| first in front | with the ring (level 1 on) | as today |
| first behind | level 4 | as today |
| second in front | level 15 | **level 20** (his number) |
| second behind | level 20 | **level 30** (Design's pick of his “lvl 30 or later”) |

Words on one attack, by level (slots, and with a meld in each slot from floor 6, where melding opens):

| level | today | new |
| --- | --- | --- |
| 1 to 3 | 1 (1 in front) | as today |
| 4 to 14 | 2 (1 and 1); up to 4 words melded | as today |
| 15 to 19 | 3 (2 and 1); up to 6 | **2 (1 and 1); up to 4** |
| 20 to 29 | 4 (2 and 2); up to 8 | **3 (2 and 1); up to 6** |
| 30 on | 4; up to 8 | 4; up to 8 |

So the change touches floors 10 to 14 (one slot fewer in front) and floor 15 to the first endless levels (one fewer behind).
Floors 1 to 9 are as today.

### 1. The second in front at 20

- His number. Against the new levels: 20 is the hero level of floor 15, the last floor of the city. Played as meant (C), he
  reaches it on floor 13; at his pace (D), on floor 12 or 13; a rusher (F), on floor 15. So it opens in the city's last floors,
  before the Censor. He comes into the city (floor 11) at 16, so 20 is his “maybe later”: four levels and three or four floors
  on.
- 21 WAS LOOKED AT: it is the High City's hero level (floor 16). Played as meant he would reach it on floor 14, one floor
  after 20, so it does not land on the High City's door either. Its only real difference is the floor 15 boss: with 20 he
  fights the Censor with three words on an attack, with 21 often with two. That is not worth a question. **20 stays.**

### 2. The second behind at 30

- PAST THE STORY FOR EVERYONE. The story ends at 25 to 29 (the table in part a: C 27.0, D 28.2; every floor twice, 28.7). The
  experience rule keeps him there: on floor 20 (band 25 to 27) a kill pays 0.7 x 0.7 at 28, 0.4 x 0.7 at 29, a tenth x 0.7
  after. So 30 is never met in the story except by grinding floor 20 at a quarter of its pay or less.
- SOON IN ENDLESS. The first endless level's band is 27 to 29, all of it at full pay, and one endless level pays about 24,400
  experience at depth 21. From 27 to 30 is 72,279 (the curve, `loot.gd xp_to_next`: 22,491 + 24,075 + 25,713). So he reaches
  30 on about the third endless level, or the second if he delves to depth 2 (hero level 30, so a 27 hero there earns 60% more
  per kill). A rusher who ends the story at 25 takes four or five endless levels.
- WHY 30 AND NOT LATER: endless then starts with a reward of its own, close enough to be in sight, and the last slot is found
  where the game is played longest. 35 would take about eight to ten endless levels and two delves (to depth 3, whose band
  holds 35; the levels 30 to 34 alone are 155,025 experience). That is past most heroes, and the eight-word attacks (two melds a side, both at work since 2 Dec) would
  be seen by almost no one. Level 30 also brings a talent point (one every fifth level), so it is a big level. That is fine:
  endless's first milestone.

### 3. A hero whose slot closes (old saves; the switch turned on)

A save holds the words set in each attack's slots (`save.gd` line 33). A hero saved at level 15 to 29 may have a word in a slot
that is no longer open. On loading him (`save.gd restore_run`, after `set_level`, line 314):

1. On each side of each attack, the words in the slots still open stay where they are.
2. A word in a slot that closed MOVES INTO AN EMPTY OPEN SLOT on the same side of the same attack, if there is one. It stays on
   the attack. (The one-damage-word rule still holds: the words were on that side together already.)
3. Otherwise it GOES BACK AMONG HIS WORDS: `loot.words[w] += 1`. A meld or a level 2 rune goes back as itself. It can be set
   again on any attack, or melded.
4. NOTHING IS EVER LOST. The words he has (set plus held) are the same before and after.
5. A word that came back is said once, as he comes in (Story's line, part e). Then he finds it among his words on the gear
   screen.

The same `trim()` already does 2 to 4 for a unique taken off (`loadout.gd` line 63; it returns the words, `loot.gd derive` puts
them back). Today it takes the LAST slot's word even when an earlier one is empty, so step 2 is new and goes into `trim()` for
both uses.

While the Dog-Eared Page is worn nothing closes. Taken off, it closes them as today, by the new levels.

### 4. What adds slots: kept as they are

- THE DOG-EARED PAGE: unchanged. It is worth more now: from the ring to level 20 it gives four slots an attack where a hero has
  two, and three more to level 30. It is a rare find and “whatever your level” is what it is. It also lets a lucky hero try
  the combinations early, his “try the different combinations”. Kept.
- THE THIRD WORD: unchanged. A drop of the final boss's, so the hero is at 27 or more and has two in front already: three in
  front of the tap.
- THE POLYGLOT'S MANTLE: unchanged. Before 20 a side has one slot, so its second damage word comes only from the uniques that
  add a word with no slot, or from 20 on. It is a pool drop that waits for its level, as many pieces do.
- THE AMALGAM'S HEART: unchanged. It drops on floor 4 and has always waited for the second slot in front (until 15 today,
  until 20 now, or the Dog-Eared Page). Its card already says “the two words in front”.
- No talent adds a slot, so there is nothing to change there.

### 5. The level-up line, the offer, the practice room: as today

- The line already counts the slots (`loot.gd` line 1856): at 20, “A second word slot has opened IN FRONT of your attacks.”; at
  30, “... BEHIND ...”. A held word that fits is offered its place, as today.
- The practice room: every slot open, as today.
- The level select's test heroes (`trials.json`) carry their level only and no words set. Their slots follow the count: floors
  10 to 14 (levels 15 to 19) have 1 and 1, floors 15 to 20 (20 and 21) 2 and 1.

---

## c. WHAT IT IS WORTH

- THE BALANCE WORK IS NOT MOVED. Every pass that sets the numbers fights without words or with every slot open:
  - the boss profile runs and the boss hit runs (`check_boss_profile.gd`, `check_boss_hit.gd`, `docs/gameplay/bosses_and_barrier.md`
    parts c to h): the level select's test hero of the floor, with no word set (`main.gd trial_run` gives him words to hold, not
    words set). Their fight lengths come from his gear, not from words;
  - the damage checks (`check_damage_words.gd`, `check_dmg.gd`; `damage_words_rework.md`, `damage_words_poison.md`,
    `power_in_front.md`): the practice room's every slot, or a level 50 hero;
  - the experience rule (`levels_and_experience.md`): kills and levels only.
  No pass assumed two words a side before 20 or 30.
- WHAT A PLAYER FEELS: on floors 10 to 14 one slot fewer in front, from floor 15 to the first endless levels one fewer behind.
  This is his point. From floor 6 a slot holds a meld (a damage word and a shape word in one, like Power and Swift), so a hero who
  melds loses the extra slot, not the build: one meld in front does what two words did. A hero who does not meld is
  weaker on floors 10 to 19 by one shape word in front (Swift 20% faster, Precise 30% more damage on a narrower area, Heavy 50%
  more and slower), and from 20 to 29 by one word behind (Power's Might, Swift's Speed Burst, an element's ground). Felt most on
  the city's bosses (floors 11 to 14), whom the profile runs measure without words anyway.
- THE OVERLEVELLED HERO HE WAS (“killing bosses in 3 seconds”) is held back a little more: three words where he had four from
  level 20, and the experience rule keeps him from 30 in the story.
- MELDING MATTERS MORE from floor 6 to 20, which is what he asked: “you'll be melding a bunch stuff to try the different
  combinations.” Melding wants words and runedust. Word drops already grow 10% a floor (since Version 23.7, “I don’t think the
  player is getting enough words to experiment with the melding system”), so nothing more is asked of drops here. If he says
  later that he cannot meld enough, that is the lever.
- SAVES: a hero of level 15 to 29 loses a slot, and its word goes back among his words, never lost (b 3).

---

## d. WHAT BUILD DOES

All in the Godot game, behind one switch, `SLOTS_LATER`, off. With it off nothing changes. It is a rule change, so it goes on
only with his yes to the rule (question 1). The moment a slot opens (question 2) is a look: its own switch, pictures first.

1. `godot/scripts/words.gd`, by `socket_count`:

   ```
   ## THE SECOND SLOTS LATER (docs/gameplay/word_slots_later.md): the second in front at 20, the second behind at 30.
   const SLOTS_LATER := {"on": false, "front": [1, 20], "behind": [4, 30]}
   static var slots_later_arg := -1   # `--slotslater=1` / `=0` for the checks (as loot.gd xp_by_level_arg)
   ```

   - `static func slot_opens() -> Dictionary`: `SLOTS_LATER`'s two lists when on (`slots_later_arg == 1`, or unset and `on`),
     else `data()["slotOpens"]`.
   - `socket_count(level)` counts `slot_opens()`, not `data()["slotOpens"]`.
   - `static func every_slot_level() -> int`: the highest opening in `slot_opens()` (20 off, 30 on). It is for the checks.
   - `words.json` and `src/game/defs.ts` are left alone (`words.json` is written from `defs.ts` by `tools/godot_words.ts`, so a
     re-export cannot undo the switch). Once it is on and live, the main chat may set `defs.ts SLOT_OPENS_FIRST` to the same
     numbers so the two agree.
2. `godot/scripts/main.gd`, beside `xp_by_level_arg` (line 969): `Words.slots_later_arg = int(_arg("slotslater")) if
   _arg("slotslater") != "" else -1`; and the new check in the `--only` list.
3. `godot/scripts/loadout.gd trim()` (line 63): before taking words out, on each side move a word from a slot past the open count
   into the first empty open slot on that side, in order (b 3, step 2). Then trim as today and return what comes out.
4. `godot/scripts/save.gd restore_run`, after `h.loadout.set_level(loot.level, loot.ring_lit)` (line 314): `for w in
   h.loadout.trim(): loot.words[w] = int(loot.words.get(w, 0)) + 1`, and keep the list for the one line on coming in (Story's
   words; until they come, none is said). The same if the switch is turned on during a run (checks only).
5. NOTHING ELSE IN THE GAME: the level-up line, the offer, the HUD's notches, the gear screen, the practice room and the uniques
   read the count and follow it.
6. THE CHECKS THAT ASSUMED THE OLD LEVELS:
   - `--only=wordsui` (`main.gd` line 3379, “at level 15 ... a second slot in front”): set the level to the second in front's
     opening (`slot_opens()["front"][1]`: 15 off, 20 on), not 15, and its line's text to match. This is the one check whose
     subject is the slots.
   - THE CHECKS THAT SET LEVEL 20 SO THAT EVERY SLOT IS OPEN (34 lines: `set_level(20, true)` or `loot.level = 20`, and two at 17,
     in `main.gd` 5203 and 8243, `check_two_melds`, `check_ten_melds`, `check_ten_melds_dump`, `check_shape_words`,
     `check_attack_speed`, `check_action_speed`, `check_onrush_behind`, `check_melds`, `check_words610`, `act1/check610`,
     `check_itemwords`, `check_curse`, `check_bughunt`, `check_trade`, `check_altar_rooms`, `check_defence`, `check_services`,
     `check_camp`, `check_barrierlook`, `check_obelisks`, `check_summon_targets`, and the films `film_*`): with the switch off
     they are as today. Build reads which of them set a second word BEHIND (or a second in front at 17). Only in those, open
     every slot as `check_damage_words.gd` already does (`L.practice = true` before `set_level`, put back after). Do not raise the
     level: their heroes' life and numbers would change. Leave the rest alone and do not run them.
7. THE NEW CHECK, `godot/scripts/check_slots_later.gd` (`--only=slotslater --slotslater=1`), headless, no pictures, seconds:
   - off: `socket_count` at 1, 3, 4, 14, 15, 19, 20, 29, 30 is today's (1/0, 1/0, 1/1, 1/1, 2/1, 2/1, 2/2, 2/2, 2/2);
   - on: 1/0, 1/0, 1/1, 1/1, 1/1, 1/1, 2/1, 2/1, 2/2; the ring dark 0/0; the practice room and the Dog-Eared Page 2/2 at level
     10; the Third Word, the tap's front 2 at 19 and 3 at 20;
   - levels gained 19 to 20: “A second word slot has opened IN FRONT of your attacks.” and a held word offered; 29 to 30, BEHIND;
   - an old save at level 17 with POWER and SWIFT in front of the Strike: POWER kept, SWIFT among his words (+1); one at 17 with
     an empty first slot and SWIFT in the second: SWIFT moved into the first, nothing to the pouch; one at 25 with two words
     behind the Whirlwind: the second among his words; a meld (Eruption) in a closing slot back as Eruption; in every case set
     plus held the same before and after; with the switch off, every one as saved;
   - the Dog-Eared Page taken off at level 17 with two in front: the second back among his words;
   - the level select's floor 10 hero (level 15) 1/1, floor 15 (level 20) 2/1.
   Then `--only=wordsui --slotslater=1` once, and only those of 6's checks that were changed, once each with the switch on.
   Nothing else: no whole suite, no playtest (the CLAUDE.md rule: only what the change is about).
8. THE MOMENT A SLOT OPENS (question 2, if yes): behind its own switch, `SLOT_MOMENT := {"on": false}`, once Story and Art have
   theirs and he has seen the picture. Built as the moves' own moment is (`main.move_toast`, `hud.gd`'s OPENING): the line, and
   the attack's new notch shown opening on the bottom of the screen, and the gear screen's new slot marked until a word is first
   set in it.

---

## e. STORY AND ART

What each lane would need, named only (Design writes no lines and draws nothing):

- STORY:
  1. THE SLOT'S MOMENT (if question 2 is yes): a short headline for the moment, in front and behind (the moves have “A new move:
     WHIRLWIND.”), and whether today's line stays under it.
  2. ONE LINE on loading a hero whose slot closed: that the attacks' second slots open later now, and which words came back
     among his words. Said once.
  3. THE GAMEPLAY RULEBOOK (the main chat puts it in, with his yes): the **Slots** paragraph (line 195) and the two rows of the
     numbers table (lines 524 and 525). They still give the order before 17 Oct (“the second in front at level 4; behind, at level
     15 and level 20”). They become: one in front with the first word, one behind at 4, the second in front at 20, the second
     behind at 30. And the third slot's row (line 545, “level 15 in front, level 20 behind”, a switched-off idea of the browser
     game's, not in the Godot game): its levels to be set again, past 30.
  4. THE TEXTS THAT NAME THE OLD LEVELS, for Build when the switch goes on: the comments of `loadout.gd` (lines 6 to 9),
     `words.gd` (1120 to 1121) and `main.gd` (2881, 2891); `godot/README.md` (lines 204 to 205, “the seconds at 15 and 20”).
     No line the player reads names a level: the level-up line counts the slots and stays true. No townsfolk's, quest's or
     unique's text names a slot's level (`assets` read through).
- ART (if question 2 is yes): the slot's moment on the bottom of the screen. The attack's new notch appears with a flourish,
  as the moves' opening does, in cyan (a friend's glow). The new empty slot on the gear screen is marked until first filled.
  Pictures for his yes before anything shows (pictures first).

---

## THE CHOICES FOR HIM

Two questions, each a pop-up, our pick first.

1. “The second word slot in front opens at level 20, and the second behind at level 30, just past the end of the story, in the
   first few endless levels. A word in a slot that closes moves to an empty slot or goes back among your words, never lost.”
   - **Yes, 20 and 30 (Recommended)**
   - Behind later, at 35 (about eight to ten endless levels in)
   - (his own words)
2. “You didn't notice slots opening: today it is one line on the screen. Should a new slot get its own moment, like a new
   move does? You'd see a picture first.”
   - **Yes, make it a moment (Recommended)**
   - No, the line is enough
   - (his own words)
