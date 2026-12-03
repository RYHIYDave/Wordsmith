# The Muster Roll: the mystic's quest that teaches the stronghold

The Story lane's card `plan-a-quest-for-the-player-s-first-cultist-stro`, second pass. His words, 30 Nov 2026: “Need a quest for
the player’s first cultist stronghold”. 2 Dec 2026: “I need the stronghold quest built” and “I need the stuff that moves the story
and helps with game accessibility done first”. Then, by pop-up, 2 Dec 2026: “Use the mystic Muster Roll quest to introduce the
stronghold altar mechanics and then we can be done with the stronghold quest”; asked which he meant: “Only the Muster Roll
(Recommended)”.

Read as: **no separate stronghold quest.** The mystic's Muster Roll (live in the web game since 13 Nov 2026, its pages only in the
Godot game) is brought over whole, and it is the quest that sends him to his first stronghold and teaches it there: the guards, the
altar, what more words do, the waves, the hoard. This doc replaces `docs/story/first_stronghold_quest.md` (The Sealed Door): its
findings about floor 6 and the altar stand, its teaching steps move here, its wordsmith ask and wordsmith reward are dropped.

Read in the Godot code at 2c456eef (= main 87afa39a plus the old doc) and the web game's `src/game` (section 10). Godot was not
run. Nothing here is in the game.

## 1. What is there now

**The first stronghold** (from the old doc, checked again): **floor 6, the Quarry**, one stronghold (`assets/floor6/holds.json`),
in a yard off the main way near the far end of the floor, just before the boss. Two guards before the door, both leaders: a
*Frenzied Frost Mini Fleshmancer* and a *Power Guarding Dagger Cultist*, who carries **GUARDING** (`monsters.json` `carries`; it
falls when he dies, `loot.gd on_kill`). Behind them the altar (three hollows) and the sealed door; inside, a dark hall of **five
waves**. The last wave dead: runedust, gear, gold and **a page of the muster roll** (until he has three), and “The stronghold falls.”
Its state is made fresh each visit: guards, seal and all come back every time he comes onto the floor. Floors 6 to 10 hold **six
strongholds** in all (6: one, 7: two, 8, 9, 10: one each), and at every one of them one guard carries a word (7: GUARDING and
LIGHTNING, 8: TWIN, 9: FRENZIED, 10: LEECH), so every door can be opened with the word its guards give up.

**The altar's three flaws** (for every player, quest or not):
1. **It promises less than it pays.** The half shows `hold.tune.dust` by the count of words laid, **2 / 4 / 6**
   (`inventory.gd _holds_dust`), but the hall pays that table by the words' *weight* × `loot2.dust` 1.5 (`holds.gd _won`): **3 / 6 /
   9** for one, two, three plain words, and more where a melded or ranked word (weight 2) is laid: one melded word shows 2 and pays 6.
   The check `check610.gd` itself takes +9 for three words.
2. **On a phone it cannot be tapped.** `touch.gd _spot_at` knows the town's services, the waypoint, the fallen wordsmith and the
   chained rare, not an altar. The only way in with a finger is the use button (“Give words to open the door”, `hud.gd _use_button`).
3. **Its empty hollow says “Click one of your words, then here. Or drag it here.”** on every device.

**Nothing tells him** the stronghold is there, what it is, or what to do: no quest, no line at the top, no line on the left.

**The Muster Roll in the web game** (`src/game/quests610.ts` MUSTER, MUSTER_TEXT; `game.ts` rollDue, rollHandIn, rollPageAt,
questThingTaken, layOut, laidOutAgain), on at his yes, 13 Nov 2026: “Yes, switch it on (Recommended)”. His words that made it,
13 Nov 2026: “Yeah we want quests pertaining to the encounter for the level set.  So a bell quest and a stronghold quest”, and of its
reward, “How about it offers a fully modded belt amulet or ring, player chooses”.
- **Her ask**, once the gate down the mountain is open and her feather has been asked for: “The mystic: "Every one of the cult's
  strongholds keeps a page of its muster roll. Bring me three, and we will know who truly leads them."”
- **The pages**: every stronghold won on floors 6 to 10 gives one (asked for or not, never on an endless level), until three.
  “MUSTER ROLL PAGE (k of 3).” in the feed, “MUSTER ROLL k / 3” over him.
- **Brought**: “The mystic reads the roll: "Under all their names, a circle with none: the SILENT ORDER. They will not come through
  the gate. They will come in under the city, through the sewers." She lays out three pieces: take your pick.” A fully modded belt,
  amulet and ring, rolled at max(1, power, min(10, floors cleared)), laid out before her; one taken, “The mystic takes the others
  back.”; untaken, laid out again in town, “Your pick is laid out by the mystic.”
- No line on the left or at the top for it (the web game had none).

**In the Godot game only the pages drop** (`act1/quest610.gd roll_page_at`, `_took`; its header: “the mystic's ask for the roll and
her reward for it are not brought over”; `TO_LOOK_AT.md`: “A muster roll page drops even if the mystic never asked for the roll.”).
`roll_page_at` does not check for an endless level, as the web game's does.

## 2. Who gives it, and when

**The mystic gives it**, in town, at her table: the prompt is “E: Mystic”, as for all her asks.

**When:** the moment the gate down the mountain is unbarred (`way_depth` 6), the same moment as her feather ask today. **The roll
is asked first, the feather second**: the first stronghold is on floor 6 and the Queen on floor 7, so he is sent to the nearer
thing first. Used once, she gives the roll; her rune stays over her, and used again she gives the feather (the web game had the
two the other way round). He can walk off after the first and come back for the second: the rune and “Speak to the MYSTIC.” stay.

**If he never speaks to her, the quest starts by itself at the stronghold:** the first time, on a story floor 6 to 10, with the
roll not yet asked, he sees a stronghold's guard or comes within 10 tiles of its gate. Every player who reaches a stronghold is
taught it, whether he talked to anyone or not (the accessibility half of his ask). Her ask is then still waiting in town, in a
changed line (section 5).

**Never** on an endless level, in the practice room, or for a test hero. The cult's gates at a map's edge (`altar_rooms.gd`) do
not count.

## 3. Why (the story)

- **The muster rolls** are the cult's own lists: every stronghold it holds down the mountain road, and every soldier in each. Each
  stronghold keeps its own page. Three pages are enough for the mystic to read who stands over them all.
- **The doors** are sealed with words and open only to words given to their altars. A word given is burned, and goes into the cult
  within: every one in the hall carries it. More words make a harder hall and a richer hoard.
- **The hoard** is RUNEDUST, with gear and gold. Runedust is what the wordsmith melds with (his first meld lesson's last line:
  “Find more runedust with the cult, below.”). So the strongholds are where the meld is fed, on every visit, since their seals come
  back.
- **What the roll leads to:** under all the names, the SILENT ORDER, and their way into the city through the sewers: Act 2's
  beginning, where the Order bottles voices (the mystic's jar, floor 11) and strikes out pages (the Unstruck Pages).

## 4. The steps

The quest's name on the left: **THE MUSTER ROLL**. Its line changes with the step (`guide.gd quest_log`). What the step is comes from
what is on the floor now (the nearest stronghold not yet won: its guards, seal, hall and waves; the words he holds; a page lying),
never kept, as the furnace's and the first meld's steps are. Kept: the quest's flag, the pages, and whether he has been taught.

**At the top** (caption QUEST, the furnace's way: 6 s as the step changes, waiting behind the floor's name, counted only while seen):
**only until his first stronghold falls** (the teaching). After that only the line on the left follows him.

| Step (when) | On the left | At the top (first stronghold only) |
|---|---|---|
| **find**: asked, no page yet, not at a stronghold | “Find the stronghold in the Quarry.” (past floor 6: “Find a cult stronghold.”) | On coming into the Quarry: **Find the cult's STRONGHOLD.** / It stands off the road, near the Quarry's far end. |
| **guards**: at a stronghold, a guard alive | “Defeat its two guards.” | **Defeat the GUARDS.** / One carries a word. Its rune bobs over his head. |
| **take**: guards dead, no word the altar would take, a word lying near | “Take the guard's word.” | **Take the GUARD'S WORD.** / Walk over it. |
| **spare**: guards dead, no word the altar would take, none lying | “Find a spare word. The guards carry one.” | (only at the altar) **You need a spare word.** / The guards carry one. |
| **altar**: a word the altar would take, the door sealed | “Give the altar a word.” | **Give the ALTAR a word.** / keys: Go up to the altar and press E. controller: Go up to the altar and press B. finger: Tap the altar. |
| **door**: the seal broken, not yet in the hall | “Go through the door.” | **The seal is broken.** / Go through the door. |
| **waves**: a wave alive (in the hall, or out of it) | “Defeat wave 1 of 5.” (2, 3, 4, 5) | On first coming in: **Defeat 5 WAVES.** / Each one carries the words you burned. |
| **page**: the last wave dead, its page lying | “Take the muster roll page.” | **The STRONGHOLD falls.** / Take the runedust and the muster roll page. |
| **more**: 1 or 2 pages, not at a stronghold | “Break strongholds for pages (1 of 3).” | Once, as the first page is taken: **1 of 3 PAGES.** / Every stronghold keeps one. Its seal comes back when you leave the floor. |
| **back**: 3 pages | “Bring the roll to the mystic.” | (the game's own “Return to the MYSTIC.” / “Take the waypoint back to town.”, her rune over the waypoint) |

- The “5” and the page counts are the game's own numbers (`hold.waves.n`, `muster.pages`), never written in.
- **Self-started** (section 2): the top says **A cult STRONGHOLD.** / Its door opens only to a word given to its altar., and the
  left gets THE MUSTER ROLL with the step's line.
- **On the left at every stronghold, not only the first**, while he has fewer than three pages: the steps guards to page follow the
  one he is at (on floor 7, with two, the nearer). Once three are his, strongholds get no line.
- A hero who already holds a page (an old save, section 7) has been taught: the left line only.

**At the altar, while the step is `altar` and he has not been taught** (the altar's half, `inventory.gd _altar_side`):
- **No word laid:** the guide's cyan pointer (`guide.gd point_arrow`) on the word to give: the guard's word if he holds it, else his
  first spare word the altar would take; once a word is in hand, on the first hollow. The empty hollow's faint line, by how he plays:
  - finger: “Tap one of your words, then here. Or drag it here.”
  - mouse: “Click one of your words, then here. Or drag it here.” (as now)
  - controller: “Press A on one of your words, then here.”
  (This line is for every player, quest or not: it fixes flaw 3.)
- **A word laid:** the pointer on **OPEN THE DOOR**, and over the button, in cyan: **ONE WORD OPENS IT. MORE MAKE IT HARDER, AND
  RICHER.**

**With a finger, step `altar`:** the altar can be tapped (section 8): the tap's ghost lies on the altar, as on the wordsmith in the
first meld (`guide.gd FM_TAP_UP`). Tapped, he walks to it and its half opens, as E does.

## 5. Every line

Quest-giver lines go in her box over her head (QUEST TALK, `main.giver_says("mystic", ...)`). Feed lines as the game's own.

**Her ask** (new; its first and last sentences rework the web game's):

> The mystic: "The cult writes every stronghold and every soldier into its muster roll, and each stronghold keeps a page. Their
> doors open only to a word given to the altar. The first stands in the Quarry. Bring me three pages, and we will know who truly
> leads them."

**Her ask, when the quest started by itself** (he has been to a stronghold; new):

> The mystic: "You have been at the cult's door. Each of their strongholds keeps a page of its muster roll: every stronghold,
> every soldier. Bring me three pages, and we will know who truly leads them."

(With three pages already in hand, she skips the ask and takes the roll, as the web game does.)

**At the stronghold:** the top lines and left lines of section 4 (new; the Sealed Door's, reworded for the roll). The game's own,
kept as they are: the prompt “E: Give words to open the door”, the altar's half and its intro, “The altar takes the word. The door's
seal breaks.”, “Wave 2 of 5”, “The stronghold falls.”, “+3 RUNEDUST”, “MUSTER ROLL PAGE (1 of 3).”, “MUSTER ROLL 1 / 3”, “Muster
roll page”.

**The hero's own line as his first stronghold falls** (new, from the Sealed Door; the Mage's rewritten), over his head (`speech.gd
say`), by class, once, 1 s after “The stronghold falls.”:

| Class | Line |
|---|---|
| Warrior | One hall cleansed. The mountain holds more. |
| Ranger | Their den's cleared out. They left the dust behind. |
| Mage | They turned my own word on me. Poor choice. |
| Warlock | It enjoyed that. The burning, most of all. |
| Tinkerer | A lock made of words. Clever. Not clever enough. |
| Brawler | That all they had? Bring on the next hall. |

**The roll brought** (kept word for word from the web game, MUSTER_TEXT.given):

> The mystic reads the roll: "Under all their names, a circle with none: the SILENT ORDER. They will not come through the gate.
> They will come in under the city, through the sewers." She lays out three pieces: take your pick.

**Her pick** (kept from the web game, QUEST1115_TEXT): one taken, in the feed: “The mystic takes the others back.”; coming into town
with it untaken: “Your pick is laid out by the mystic.”

**Kept from the web game, then:** the ask's last sentence (with “pages”), the given line whole, the two pick lines, the page lines.
**New:** the ask's first part, the self-started ask, every step line, the altar's lines, the six hero lines.

## 6. The pages and the reward

- **The pages:** each stronghold won on a story floor 6 to 10 drops one where it fell, until three are his or lying (the game's
  own). **The Quarry's is the first, 1 of 3**: a hero who skipped it gets his first wherever he breaks one. Floor 7's two
  strongholds can give the second and third in one visit. Never on an endless level (Build: section 8).
- **The hoard** of each stronghold, as the game pays it: 3 / 6 / 9 runedust, 3 / 4 / 6 pieces of gear, gold.
- **Her reward:** his pick of three fully modded rares, **a belt, an amulet and a ring**, laid out before her table, rolled at the
  web game's level, max(1, power, min(10, floors cleared)). He takes one; the others go back. Untaken, they are kept and laid out
  again each time he comes into town.
- No wordsmith reward: the Sealed Door's (the burned word cut again, 2 runedust) is dropped with it. The first door costs a word, and
  the guard gives him that word.

## 7. When things go another way

- **He leaves the floor mid-way:** words laid and not burned go back to him (the game's own); a burned word is gone. Next visit the
  stronghold is whole again, guards and their word included, and the steps start from what he finds. Not yet taught, the top lines
  come again.
- **He leaves the hall mid-wave:** the left still reads “Defeat wave k of 5.”; going back in, the wave is where it was.
- **He falls** (Normal): the floor is made fresh when he comes back, as above. Nothing of the quest is lost. (Hardcore: as ever.)
- **He skips the Quarry's stronghold:** the left reads “Find a cult stronghold.”; the first stronghold he reaches on 7 to 10
  teaches him.
- **He walks past the page:** the step stays `page` while it lies on the floor. Left on the floor when he goes, it is lost, as the
  game has it; the next stronghold gives one.
- **Three pages before she asked:** she takes the roll at the first talk.
- **Past floor 10 with fewer than three:** the left still reads “Break strongholds for pages (k of 3).”; floors 6 to 10 are a
  waypoint away and their strongholds stand again.
- **A save from before:** no `roll` kept, so her ask is still to come; the pages he holds count. A page held (`rollPages` over 0)
  means he has broken a stronghold, so he is taught: no top lines, no altar pointers.
- **Once given:** no line about strongholds again; they stay for runedust.

## 8. What Build makes

Behind a switch that is off (`MUSTER_QUEST` in `quest610.json` switches), on after his yes to the pictures (section 11).

1. **The flags** in `act1/quest610.gd`: `roll` ("" / "found" / "asked" / "given") and `roll_taught` (bool). Saved as `roll`
   (the web game's own name) and `rollTaught` (`save.gd`, beside `feather` and `rollPages`). At load, `rollTaught` true where
   `rollPages` is over 0.
2. **Her ask and the roll brought**: `roll_due()` → "rollGive" (three pages, not given) or "rollAsk" (`way_depth` 6, roll "" or
   "found"). The mystic's order in `town.gd` (and `givers()`, `guide.gd _givers_now`): what he brings first (featherGive, jarGive,
   rollGive), then rollAsk, then featherAsk, then jarAsk. Prompt “E: Mystic”. Ask: the line by flag (section 5), flag "asked",
   the "power" sound. Give: flag "given", the line, the "rare" sound, her pick laid out.
3. **Her pick**: `quest1115.gd _lay_out` and `pick_taken`'s way, around the mystic's station, `loot.lay_pick(at, it, "mystic")`;
   kept as `laid_out` for "mystic" and saved; laid out again on coming into town with “Your pick is laid out by the mystic.”; one
   taken, “The mystic takes the others back.” The pool: `loot._full_rares` has levels 10 to 20 only; **bake 6 to 9** (tools/
   godot_loot.ts fullRares) so the pick is at his level (Design confirms).
4. **Return**: `turn_in_for()` and `guide.gd _back_now()` answer "mystic" while three pages are his and not given, so the rune goes
   over the waypoint and the top says “Return to the MYSTIC.”.
5. **The steps**: `roll_step()` (in `quest610.gd`, reading `holds.gd`: `st`, the guards, `inside`, `wave`, `problem()`, the page in
   `_things`) returning find, guards, take, spare, altar, door, waves, page, more, back or "".
6. **The left lines** in `guide.gd QUEST_LOG`, under “THE MUSTER ROLL”: `rollFind` “Find the stronghold in the Quarry.”,
   `rollFindAny` “Find a cult stronghold.”, `rollGuards` “Defeat its two guards.”, `rollTake` “Take the guard's word.”, `rollSpare`
   “Find a spare word. The guards carry one.”, `rollAltar` “Give the altar a word.”, `rollDoor` “Go through the door.”, `rollWave`
   “Defeat wave %d of %d.”, `rollPage` “Take the muster roll page.”, `rollMore` “Break strongholds for pages (%d of 3).”,
   `rollBack` “Bring the roll to the mystic.”.
7. **The top lines** (section 4), while not `roll_taught`: `furnace.gd banner`'s way (SHOW 6 s), called from `guide.gd banner`
   after the furnace's and before the “Speak to” line. `roll_taught` set as the first page is taken (or as the first stronghold falls
   with three pages already his).
8. **The self-start**: roll "", story floor 6 to 10, a guard seen or the gate within 10 tiles (`furnace.gd MEET`):
   flag "found", **A cult STRONGHOLD.** at the top.
9. **The altar, for every player:**
   - **its promise fixed**: the half shows what `holds.gd _won` pays, `roundi(_up_to(tune.dust, words_weight(laid)) × loot2.dust)`,
     3 / 6 / 9 for plain words, a melded or ranked word counting as two (one function both use);
   - **the tap**: `touch.gd _spot_at` knows each stronghold's altar while its door is sealed (a `SPOT_SIZE` entry): touched, he is
     walked there and it is used, as E does (the errand);
   - **the hollow's line** by how he plays (section 4).
10. **The altar's teaching** (not taught, step `altar`): the pointers and the cyan line of section 4; with a finger the tap's ghost on
    the altar.
11. **The hero's line** 1 s after his first stronghold falls (`speech.gd say`, `voices.json` `holdFalls` by class).
12. **The page only on story floors**: `roll_page_at` returns on an endless level (`main.story_here()`), as the web game's does.
13. **The header of `quest610.gd`** and `TO_LOOK_AT.md`'s line on the roll brought up to date.
14. **A check of its own**, `check_muster_quest.gd`, `--only=musterquest`: switch off, the game as today (the altar's promise and
    tap fixed either way); on: the ask (roll before feather), every step's left and top line on floor 6 in order, the altar pointers
    and lines by device, the tap on the altar, the waves, the fall and the six hero lines, the page (1 of 3), the left line after,
    three pages, the return, the pick laid out, taken, laid out again, saved and loaded; the self-start, leaving mid-way, dying, no
    spare word, skipping to floor 7, an old save with a page, endless, practice. Then only it and `--only=quests610`, by his rule
    for a small update.

## 9. What Design confirms, what Art draws

**Design confirms:**
- The roll asked **before** the feather (the web game: after).
- The self-start: a guard seen, or within 10 tiles of the gate.
- The top lines 6 s a step; only until the first stronghold falls. The left lines at every stronghold until three pages.
- The hero's line 1 s after “The stronghold falls.”
- The altar's promise set to what is paid (no change to what is paid).
- Her pick's level, max(1, power, min(10, cleared)), and fully modded rares baked for levels 6 to 9.
- The old-save rule (a page held means taught).

**Art draws nothing.** The rune over her and the waypoint, the guide's arrow and tap ghost, the top and left lines, her box, the
altar's half, the page's picture (`q6_roll`) and the gear laid out are all the game's own.

**Sound:** the six hero lines want takes in each hero's voice, as the eyrie's and the cave-in's were. Her box is not voiced, as
no quest giver's is.

## 10. Checked (Godot 2c456eef; the web game at the same commit)

- Godot: `act1/quest610.gd` (header, `mystic_due`, `mystic_hand_in`, `givers`, `turn_in_for`, `roll_page_at`, `_took`),
  `assets/act1/quest610.json` (switches, muster, text, hold: tune.dust, loot2.dust 1.5, waves), `act1/holds.gd` (`altar_near`,
  `problem`, `lay`, `open_door`, `_won`, `_up_to`), `foe_words.gd` (`weight`, `words_weight`, `lay_problem`), `inventory.gd
  _altar_side`, `_holds_dust`, `touch.gd _spot_at`, `SPOT_SIZE`, `hud.gd` (the use button), `guide.gd` (QUEST_LOG, `quest_log`,
  `banner`, `_givers_now`, `_back_now`, `point_arrow`), `speech.gd` (`say`, `talk`), `furnace.gd` (SHOW 6, MEET 10), `town.gd` (the
  mystic's prompt order), `act2/quest1115.gd` (the clapper pick: `_lay_out`, `pick_taken`), `loot.gd` (`on_kill` carried words,
  `lay_pick`, `_full_rares`), `assets/loot/items.json` (fullRares 10 to 20, speakWhere), `save.gd` (rollPages), `main.gd
  story_here`, `check610.gd` (+9 runedust for three words), `assets/floor6/monsters.json` (the guards, GUARDING carried),
  `assets/floor6..10/holds.json` (six strongholds).
- Web: `src/game/quests610.ts` (MUSTER, MUSTER_TEXT), `src/game/game.ts` (rollDue, rollHandIn, rollPageAt, questThingTaken,
  laidOutAgain), `src/game/quests1115.ts` (offerAgain, offerTaken).

## 11. Pictures, and what he decides

**Pictures first.** This changes what is seen (lines at the top and on the left, the altar's pointers and lines, her pick), so a
mock-up goes to him before the switch goes on. Build makes it from the game with the switch on (the check's pictures): her ask in
her box; floor 6 step by step; the altar's half with its pointer and line, on a phone; the first wave; the fall with the hero's line;
the page and the left line after; the roll brought and her pick laid out.

For him, by pop-up, our pick first:
1. **The pictures**, before the switch goes on.
2. (Only if Design does not settle it) **her roll asked before her feather** (recommended), or after, as in the web game.
