# The Sealed Door: a quest for the first stronghold of the cult

> **REPLACED, 3 Dec 2026, by `docs/story/muster_roll_quest.md`. Do not build this one.** His pick by pop-up, 2 Dec 2026: “Use the
> mystic Muster Roll quest to introduce the stronghold altar mechanics and then we can be done with the stronghold quest”; asked
> which he meant: “Only the Muster Roll (Recommended)”. So there is no separate stronghold quest and no wordsmith ask or reward: the
> mystic's Muster Roll teaches the stronghold. Its findings (section 1, 13) and its teaching steps (section 4) were carried over
> there; the rest is kept below only as a record.

The Story lane's card `plan-a-quest-for-the-player-s-first-cultist-stro`, from `main` at 87afa39a. His words, 30 Nov 2026:
“Need a quest for the player’s first cultist stronghold”. And 2 Dec 2026: “Look all this level stuff and boss stuff is fine but
I need the stronghold quest built” and “I need the stuff that moves the story and helps with game accessibility done first”.

Read as: a quest that takes a new player to the first stronghold (floor 6, the Quarry), teaches the stronghold as he goes through it
(the guards, the altar, the burned words, the waves, the reward), says why the strongholds matter, and leads on to what comes next.

Everything below was read in the Godot code at 87afa39a (section 11 lists what was checked). Godot was not run. Nothing here is in
the game; it is the plan for Build, with the numbers for Design and the pictures for him.

## 1. Where he meets his first stronghold

- **Floor 6, the Quarry** ("The Unfinished Cut", "The Quarry, Level 6"), the first floor through the town's gate down the mountain.
  The gate is unbarred when the Meldstone is given to the wordsmith (end of floor 5), and the town's waypoint takes him on.
- **The floor has one stronghold** (`assets/floor6/holds.json`). It is the 34th of the floor's 36 areas (`layout.json` room 33),
  a yard off the main way at the far end of the Quarry, next to the last area before the Unfinished's ground. The hero starts at
  (80, 67); the cult's gate is at (43, 18); the boss's ground is at (25, 32). So **he reaches it near the end of the floor, just before
  the boss**, and can skip it.
- **What stands there:** two guards of the cult before the door, both leaders: a *Frenzied Frost Mini Fleshmancer* and a *Power
  Guarding Dagger Cultist*. The dagger cultist carries a word, **GUARDING**, and its rune bobs over his head (`monster.gd _Over`).
  Behind them are the altar (three hollows) and the sealed door.
- **What is inside:** a hall in the dark (`looks/floor6_hold0`) with **five waves**. Each wave comes up out of rifts in the floor,
  2 s after the last one dies. On floor 6: (1) five Chanters; (2) Chanters and Rubblings; (3) Quarry Golems and Rubblings, a blue
  pack among them; (4) Chanters and Dagger Cultists, blue; (5) a Quarry Golem leader and his pack. Every one of them carries the
  words burned at the door. The hall gets 25% more life for each word past the first and 15% more for each wave after the first.
- **What it pays** when the last wave dies (`holds.gd _won`, `quest610.json` hold.loot2): **runedust 3 / 6 / 9** for one, two or
  three words (a melded or ranked word counts as two), **3 / 4 / 6 pieces of gear**, **gold** of 15 to 30 × 6 × the words × 2 (180
  to 360 for one word), and **a page of the cult's muster roll** (until he has three). The feed then says “The stronghold falls.”
- **What is said today:** at the altar the prompt is “E: Give words to open the door”, and the altar's half says “The door opens only to
  words given to it. Lay up to three spare words in the altar: they are burned. Each past the first makes the cult within harder,
  and its runedust richer.” Opening the door says “The altar takes the word. The door's seal breaks.” Each wave after the first says
  “Wave 2 of 5”, and the last wave's death says “The stronghold falls.” **No quest, no line at the top and no line on the left tell
  him the stronghold is there, what it is, or what to do.** That is the gap this quest fills.
- **It comes back:** a stronghold's state is not saved (`holds.gd st`, made fresh as the floor is laid). Every visit to the floor,
  its guards stand again and its door is sealed again. It is the player's way to farm runedust.

### What he knows of the cult by then

From floors 1 to 5: the cult holds the prison (“The cult holds the prison yet.”). He has fought its Cultists, Dagger Cultists,
Chanters, Firepot Throwers and High Priest, and the Fleshmancer in “their stronghold” under the ossuary. He took their Meldstone and
learned to meld with runedust. The wordsmith's last line at the first meld is “Find more runedust with the cult, below.” He does
**not** yet know of the siege of the town below or its dome: the mystic's feather (floor 7) and the eyrie reveal those. The mystic's
ask, given in town at the same moment as this quest, only says “No word has come up from the town below in weeks”.

## 2. Who gives it, and when

**The wordsmith gives it.** The altar is his craft turned against him. The cult locks its doors with words and burns the words
given to them, and he is the one who sends the player down for runedust. It follows his first meld lesson with no gap: his last
line there is “Find more runedust with the cult, below.”, and this quest says where.

**When:** in town, once all of these are true:
- the gate down the mountain is unbarred (`way_depth` 6 or more);
- melding is open (`meld == "open"`);
- the first meld lesson is not waiting (`first_meld_due()` false), so this ask never comes on top of it;
- he has not had this quest yet.

Then the quest rune floats over the wordsmith (`quest610.gd givers`), and the line at the top says “Speak to the WORDSMITH.” In
town, the mystic also has her feather ask at this moment, so two runes are up at once, as the game already allows. The prompt is the
same “E: Wordsmith” as ever (his word, 29 Nov: no different prompts for quest givers). Used, the wordsmith gives the ask before his
half opens.

**If he never speaks to him** (he walks out to the Quarry with the rune still over the wordsmith), **the quest starts by itself at
the stronghold**: the first time he sees either guard, or comes within 10 tiles of the gate, on floors 6 to 10. Every player who
reaches a stronghold is taught it, whether he talked to anyone or not. This is the accessibility half of the ask.

## 3. Why it matters (the story)

- **What the strongholds are:** the cult's holds all down the mountain road, between the town above and the town below. Each one
  is a gate in the rock with a hall behind it, where the cult gathers its people. Each keeps **a page of its muster roll**, the list
  of those who serve. The roll is how the player later learns who truly leads the cult (the Silent Order, in the mystic's reading of
  the whole roll, already written for the game: `MUSTER_TEXT.given`).
- **What burning words into the door does:** the door is sealed with words and opens only to words given to it. A word laid on the
  altar is burned, and the seal burns away with it. **The burned word goes to the cult within**: every one in the hall carries it, as
  the altar's own lines say. A burned word is spent, so the player pays a word to get in. The more words he pays, the harder the
  hall and the richer its hoard.
- **The reward:** the cult hoards **RUNEDUST** behind its doors (the game's own: rune stone ground to glittering grit), with gear
  and gold. Runedust is what the wordsmith melds with: one runedust a meld. **The loop the quest teaches:** words go into the door,
  runedust comes out, and runedust makes words stronger at the wordsmith.
- **How it ties to the descent:** the strongholds are the cult's grip on the mountain road. The Quarry's hold stands where the cult
  cuts its obelisks (the great obelisk lying split on floor 6, the cult's mark cut into it: the art's own piece). Those obelisks
  blaze in the Fen and feed the dome. The player learns all of that later, from the mystic; this quest only starts him on the road.
  Its page of the muster roll is the first of the three the mystic will ask for (section 8).

## 4. The steps

The quest's name on the left, in the style of the others: **THE SEALED DOOR**. Its line under the name changes with each step (the
left of the screen, `guide.gd quest_log`). Each step's line at the top (caption QUEST, as the furnace's steps on floor 3) stays up 6 s
when the step changes, waits behind the floor's name, and counts down only while it is seen.

What the step is comes from what is on the floor at that moment (the stronghold's state, its guards, the words he holds). Only the
quest's flag is kept (section 9). This works the way the first meld tutorial does.

| # | Step (when) | On the left | At the top (6 s as it changes) |
|---|---|---|---|
| 1 | Asked, not at a stronghold (in town, or on floors 6 to 10 short of one) | “Find the stronghold in the Quarry.” (on 7 to 10: “Find a cult stronghold.”) | On coming into the Quarry: **Find the cult's STRONGHOLD.** / It stands off the road, near the Quarry's far end. |
| 2 | At the stronghold, a guard alive | “Defeat its two guards.” | **Defeat the GUARDS.** / One carries a word. Its rune bobs over his head. |
| 3 | Guards dead, no spare word the altar would take, a word lying near | “Take the guard's word.” | **Take the GUARD'S WORD.** / Walk over it. |
| 4 | A spare word the altar would take, the door sealed | “Give the altar a word.” | **Give the ALTAR a word.** / (keys) Go up to the altar and press E. (controller) ... press B. (finger) Go up to the altar, then tap GIVE WORDS. |
| 5 | The seal broken, not yet in the hall | “Go through the door.” | **The seal is broken.** / Go through the door. |
| 6 | In the hall (or left it), a wave alive | “Defeat wave 1 of 5.” (and 2, 3, 4, 5) | On first coming in: **Defeat 5 WAVES.** / Each one carries the words you burned. |
| 7 | The last wave dead | “Return to the wordsmith.” | **The STRONGHOLD falls.** / Take the muster roll page. Then return to the wordsmith. |
| 8 | Back in town | “Speak to the wordsmith.” (the game's “Speak to the WORDSMITH.” at the top as he comes in, the rune over him) | (the game's own) |

The “5” is the waves' own count (`quest610.json` hold.waves.n), never written in. The step-6 count is the wave he is on.

**Step 2, when the quest starts by itself there:** the top says **A cult STRONGHOLD.** / Its door opens only to a word given to its
altar. The left gets THE SEALED DOOR with step 2's line.

**Step 4, the altar's half** (`inventory.gd _altar_side`), only while the quest waits on this step:
- with no word laid: **the guide's pointer** (the cyan arrow, `guide.gd point_arrow`) on the word to give: the guard's word if he
  holds it, else his first spare word the altar takes. Then it moves to the first hollow once a word is in hand. The faint line in the
  empty hollow says, with a finger, “Tap one of your words, then here. Or drag it here.” (today it says “Click” everywhere);
- with a word laid: the pointer on **OPEN THE DOOR**, and over the button, in cyan: **ONE WORD OPENS IT. MORE MAKE IT HARDER, AND RICHER.**

**Step 4 with a finger:** the guide's arrow over the use button that comes up at the altar (“Give words to open the door”,
`hud.gd _use_button`). The altar itself cannot be tapped today (`touch.gd _spot_at` knows the town's services, the waypoint, the
fallen wordsmith and the chained rare, not an altar), so the button is the way in, and the line says so.

## 5. Every line spoken

**The wordsmith's ask** (his box over his head, QUEST TALK; `main.giver_says("wordsmith", ...)`):

> The wordsmith: "The cult holds strongholds all down the mountain road. Each door is sealed with words: give its altar a word,
> and the seal burns away. Behind it they hoard RUNEDUST. Break the one in the Quarry."

**The wordsmith on his return** (his box), with the word he burned first at the door, **W**:

> The wordsmith: "The door took your word, so I have cut it again. Give a door more words, and the cult within grows stronger,
> its hoard richer. Their doors seal again once you leave the floor."

Then in the feed, the game's own line: “The wordsmith gives you a word: **W**.” (`loot.gd`, as at the ring), and “+2 RUNEDUST” over
him (section 6).

The same return with no word on record (a save from before; section 7):

> The wordsmith: "You broke a sealed door. Take this word, for the next one. Give a door more words, and the cult within grows
> stronger, its hoard richer."

**The hero's own line as his first stronghold falls**, over his head (`speech.gd say`), by class, once, 1 s after “The stronghold
falls.”:

| Class | Line |
|---|---|
| Warrior | One hall cleansed. The mountain holds more. |
| Ranger | Their den's cleared out. They left the dust behind. |
| Mage | They fed my own words to their door. Poor choice. |
| Warlock | It enjoyed that. The burning, most of all. |
| Tinkerer | A lock made of words. Clever. Not clever enough. |
| Brawler | That all they had? Bring on the next hall. |

They fit the classes' lines already in the game (the arrival lines, the cave-in lines, the eyrie lines: `voices.json`). They are
shown as soon as they are in. Each is heard once Sound has made its take, as the others were (`speech.gd say` plays the file if
`voices.json` has it).

**Lines already in the game, kept as they are:** the altar's prompt and its half, “The altar takes the word. The door's seal
breaks.”, “Wave 2 of 5”, “The stronghold falls.”, “MUSTER ROLL PAGE (1 of 3).”, “+3 RUNEDUST”.

## 6. The reward

- **From the stronghold itself** (already in the game, nothing new): 3 runedust, 3 pieces of gear, 180 to 360 gold and a muster roll
  page for one word; more for two or three.
- **From the wordsmith** (new):
  1. **A WORD: the first word he burned at that door, cut again.** The first stronghold costs a new player nothing he cannot get
     back, so learning it does not punish him. On floor 6 the word is GUARDING if he burned the guard's word. If the first word
     burned was melded or ranked (Scald, Fire II...), that same word comes back. With no word on record (an old save), one word as
     his shelf deals them for the floor he came from (`loot.gd`, the wordsmith's trade lot), free.
  2. **2 RUNEDUST**, for two more melds (Design: section 10).
  3. **The lesson**, in his line: more words at a door mean a harder hall and a richer hoard, and the doors seal again, so a
     stronghold can be broken again on every visit.

## 7. When things go another way

- **He leaves the floor mid-way:** words laid and not burned go back to him (the game's own). A burned word is gone. Next visit the
  stronghold is whole again, guards and all, and the steps start from what he finds: step 1 until he is there, then step 2. The
  guards carry a word again, so he can always open the door.
- **He leaves the hall mid-wave** (by its threshold): the left still reads “Defeat wave k of 5.”; going back in, the wave is
  where it was (the game's own).
- **He falls (Normal):** the floor is laid fresh when he comes back, as above. The flag keeps the quest; nothing is lost but the
  burned word. (Hardcore: the hero's end, as ever.)
- **He skips the Quarry's stronghold** and goes on: the quest goes with him (“Find a cult stronghold.”), and the first stronghold he
  breaks on floors 6 to 10 ends it. On floor 7, with two, the steps follow the one he is at.
- **No spare word and no word lying:** the left says “Take the guard's word.” only while one lies there. Otherwise: **“Find a spare
  word. The guards carry one.”** (on the left; at the top only at the altar: **You need a spare word.** / The guards carry one.)
- **He opens the altar's half before the guards are dead:** the half works as now. The pointer comes with step 4 only.
- **Rewards he has not taken** (runedust lying, the page lying) when he leaves the hall: the game's own way, untouched. The quest
  moves to step 7 as the last wave dies, whatever he picks up.
- **A save from before:** a hero with a muster roll page (`rollPages` over 0) has broken a stronghold, so the quest is at step 7
  (“Return to the wordsmith.”) with no word on record. A hero past the Quarry with no page has never broken one, and the quest is
  asked as for anyone.
- **Never** on an endless level (no story there, as the guide has it), in the practice room, or for a test hero. The cult's gates at
  the map's edge (`altar_rooms.gd`) do not count. Normal and Hardcore alike.
- **Once done**, no line about strongholds again. The other strongholds stay as they are.

## 8. How it ends, and what it leads to

**It ends** at the wordsmith: his line, the word, the runedust. The quest's flag is set to done, and its line leaves the left.

**It leads to:**
1. **The mystic's Muster Roll**, already the strongholds' quest in the web game (game/quests610.ts MUSTER, on at his yes, 13 Nov
   2026: “Yes, switch it on (Recommended)”). Its words are written (MUSTER_TEXT): her ask, “Every one of the cult's strongholds keeps
   a page of its muster roll. Bring me three, and we will know who truly leads them.”, and her reading of the roll (the SILENT ORDER,
   their way in under the city through the sewers: Act 2's beginning), with **his pick of a belt, an amulet or a ring**, fully modded.
   **In the Godot game only the pages drop**: her ask and her reward are not built (`quest610.gd`, its header; TO_LOOK_AT: “A muster
   roll page drops even if the mystic never asked for the roll.”). The plan: her ask comes **the moment this quest is done**: her rune
   comes up, “Speak to the MYSTIC.”, and the page from the Quarry already counts (1 of 3). In the web game her ask came straight after
   her feather ask. Here it waits for this quest, so that the stronghold is taught before the roll is asked for, and the two asks are
   not given at once.
2. **The other strongholds**, floors 7 to 10 (two on the Ledge Road), each now understood, each with its page until three.
3. **Melding**: the runedust goes straight into the wordsmith's stone, as the first meld taught.

## 9. What Build makes

Behind a switch that is off (`HOLD_QUEST`), turned on only after his yes to the pictures (section 12).

1. **The flag**, in `act1/quest610.gd`: `hold_quest` ("" / "asked" / "won" / "done") and `hold_word` (the first word burned at the
   stronghold that ended it). Saved as `holdQuest`, `holdWord` (`save.gd`, beside `feather` and `rollPages`). At load, the old-save
   rule of section 7.
2. **The ask and the return**, `hold_due()`: "holdAsk" (section 2's four conditions, a story place) or "holdGive" (`hold_quest ==
   "won"`). The wordsmith's prompt in `town.gd` stays “E: Wordsmith”, its order: the rune-stone, the Meldstone, his Meldstone ask,
   **holdGive, holdAsk**, his half. `_do("holdask")`: the line, flag "asked", the "power" sound. `_do("holdgive")`: the line, the
   word (`loot.words[w] += 1`, the feed line), the runedust (`dust += 2`, its float), flag "done", the "rare" sound.
3. **Who has something for him:** `quest610.gd givers()` and `guide.gd _givers_now()` count the wordsmith while `hold_due()`
   answers. `turn_in_for()` and `_back_now()` answer "wordsmith" while "won", so on a floor the rune goes over the waypoint and the top
   says “Return to the WORDSMITH.” / “Take the waypoint back to town.”, as for every quest.
4. **The steps**, `hold_step()` in `act1/holds.gd` (or `quest610.gd`), read each frame from the floor: the nearest stronghold
   whose hall is not won (its guards by `guardIds`, its `st`, `inside`, `wave`), and the words he holds (`problem()` == "" for one of
   them). It returns one of: find, guards, take, word, altar, door, waves, won. The top line, as `furnace.gd banner` does it (SHOW 6
   s, waiting behind the floor's name), is called from `guide.gd banner` after the lesson and before the "Speak to" line.
5. **The left lines** in `guide.gd QUEST_LOG`: `holdFind` “Find the stronghold in the Quarry.”, `holdFindAny` “Find a cult
   stronghold.”, `holdGuards` “Defeat its two guards.”, `holdTake` “Take the guard's word.”, `holdWord` “Find a spare word. The guards
   carry one.”, `holdAltar` “Give the altar a word.”, `holdDoor` “Go through the door.”, `holdWave` “Defeat wave %d of %d.”,
   `holdBack` “Return to the wordsmith.”, all under “THE SEALED DOOR”; `quest_log()` adds the one for now.
6. **The quest starting by itself** (section 2): `hold_quest == ""`, a story floor 6 to 10, a guard seen or the gate within 10
   tiles: flag "asked", step 2's line with **A cult STRONGHOLD.** at the top.
7. **The altar's half** (`inventory.gd _altar_side`): the pointers and the cyan line of section 4, only on step 4. “Click” becomes
   “Tap” with a finger. **Also, for every player, quest or not:** the reward the half promises is the reward paid. Today it shows
   `hold.tune.dust` (2, 4, 6) by the count of words, but the hall pays that × `loot2.dust` (3, 6, 9) by the words' weight
   (a melded word counts as two). It should show what `holds.gd _won` gives.
8. **The use button's pointer** on step 4 with a finger: the guide's arrow over `hud.gd _use_button` while it reads “Give words to
   open the door”.
9. **The win:** `holds.gd _won` tells `quest610.gd`: if the flag is "" or "asked" (story only), it becomes "won", `hold_word` is the
   first of `st[n]["words"]`, and after 1 s the hero's line (`speech.gd say`, from `voices.json` `holdFalls`, by class).
10. **The Muster Roll** brought over from the web game (section 8): `mystic_due()` gains "rollAsk" (`hold_quest == "done"`, roll
    not asked) and "rollGive" (three pages), MUSTER_TEXT's lines, her pick laid out (the armourer's clapper pick's way,
    `act2/quest1115.gd` lay-out), and the save's `roll`. Its own left lines: “THE MUSTER ROLL” / “Bring the mystic three pages (%d of
    3).” and “Bring the roll to the mystic.” This can be its own card. It is listed here because the quest leads into it.
11. **A check in a file of its own**, `check_hold_quest.gd`, `--only=holdquest`. Switch off: the game as today. On: the ask after
    the first meld (not before, not on top of it); each step's left line and top line on floor 6, in order; the altar pointers; the
    win, the hero's line for each class, the return, the word and the runedust given, the flag saved and loaded. The other cases: the
    quest starting by itself, leaving mid-way, dying, no spare word, the guard's word taken, skipping to floor 7, an old save with a
    page, endless, practice. Its pictures are the mock-up (section 12). After that, only that check and `--only=quests610`, as his rule
    for a small update says.

## 10. What Design sets

- **The wordsmith's runedust: 2** (0 to give none). For scale: the Fleshmancer drops 3, and the stronghold itself 3 for one word.
- **The word back:** the first word burned, cut again, melded or ranked words included (or plain words only, with a melded one
  coming back as one of its two parts?). With no word on record, one from his shelf's lot.
- **The line at the top: 6 s a step** (the furnace's SHOW, the quest givers' speakSecs).
- **The self-start: a guard seen, or within 10 tiles of the gate** (the furnace's MEET).
- **The hero's line: 1 s after “The stronghold falls.”**
- **The old-save rule** (a page held means one was broken).
- **The altar's promised reward** set to what is paid (section 9, item 7).

## 11. Art and sound

**Art draws nothing new.** The quest rune over the wordsmith and the waypoint, the guide's arrow and its pulsing edge, the line at the
top, the lines on the left, his box over his head, the altar's half and the map's stronghold icon are all in the game and approved.
The quest places them. (A possible later step: the quest rune over the altar on step 4, or the stronghold's map icon shown from the
start of the floor while step 1 waits. Each changes what is seen, so pictures first. Neither is part of this plan.)

**Sound:** the six hero lines want takes in each hero's voice, made the way the eyrie's and the cave-in's were. The wordsmith's
box lines are not voiced, as none of the quest givers' are.

## 12. The pictures for him, and what he decides

Story does not draw. **A mock-up goes to him before it goes live**, by his rule, pictures first. Build makes it from the game
itself with the switch on (the check's pictures, as for the quest boxes and the first meld): the wordsmith's ask in his box; floor 6
step by step (the top line and the left line at each step); the altar's half with its pointer and line; the hall's first wave;
the fall with the hero's line; the return in town. One class through, and the six hero lines.

For him to decide (by pop-up, our pick first):
1. **The giver: the wordsmith** (recommended), or the mystic (who already has the feather and the muster roll).
2. **The reward: his burned word given back, and 2 runedust** (recommended).
3. **The Muster Roll in the Godot game, its ask coming right after this quest** (recommended).
4. **The pictures**, with the lines on them, before the switch goes on.

## 13. Checked in the code (87afa39a)

- The floor: `assets/floor6/layout.json` (title, start, boss, rooms, the yard room 33 off room 31, the way on), `holds.json` (the
  gate, the altar, the guards' places and ids, the hall, its five waves and their kinds), `monsters.json` (the two guards, their
  words, GUARDING carried). Floor 6 is not one of the remade floors (`main.gd LEVELS2`).
- The stronghold: `act1/holds.gd` (the altar's rules, `lay`, `open_door` and its line, the door, the hall, the waves and “Wave k of
  n”, `_won`'s runedust, gear, gold and page, “The stronghold falls.”, `give_back`, the state made fresh each visit, the prompt “E:
  Give words to open the door”); `quest610.json` hold (tune, waves, loot2); `inventory.gd _altar_side` (its words, “Click one of your
  words”, the reward it shows from `tune.dust`); `hud.gd` (the use button); `touch.gd _spot_at` (no altar); `minimap.gd` (the
  stronghold icon once seen).
- The quests: `act1/quest610.gd` (the mystic's feather, `givers`, `turn_in_for`, the muster pages, its header: her ask and reward
  not brought over), `guide.gd` (QUEST_LOG, `quest_log`, `banner`, `_givers_now`, `_back_now`, `_speak_step`, `_go_up`,
  `point_arrow`), `furnace.gd` (the step-by-step pattern: `floor_step`, `banner`, SHOW, MEET), `town.gd` (the wordsmith's prompt
  order, “E: Wordsmith” for everything, `_do`), `loot.gd` (MELD_ASK, FM_DONE, `first_meld_due`, `meld_ask_due`, the word-giving
  line), `save.gd` (`dust`, `feather`, `rollPages`), `main.gd giver_says`, `speech.gd talk` and `say`.
- The voices: `assets/voices/voices.json` (arrival, cavein, eyrie, the townsfolk's tags).
- The web game's Muster Roll: `src/game/quests610.ts` MUSTER, MUSTER_TEXT; `src/game/game.ts` rollDue, rollHandIn, rollPageAt.
- docs: `docs/act1_build.md` (the strongholds as built), `godot/README.md` (floors 6 to 10, the altar on the gate, map icons),
  `docs/story/first_meld_tutorial.md` (the pattern), `docs/gameplay/fleshmancer_runedust.md` (3 to 9 a hall), `godot/TO_LOOK_AT.md`
  (32 and the muster roll's note).
