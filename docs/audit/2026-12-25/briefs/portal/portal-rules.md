# THE PORTAL RUN, the rules. For a coder.

Read first: `docs/audit/2026-12-23/HELPERS.md` (33, 40, 41 and what it says of checks), `godot/scripts/one_run.gd` whole (its head says what the one-floor run is), `one_floor.gd`,
`quests_one_floor.gd`, `one_life.gd`, `home_way.gd`, and in `main.gd` `endless_strength`, `endless_floor_for`, `home_place`, `way_down`. His gameplay rulebook is `docs/gameplay/RULEBOOK.md`.

## What he asked for (25 December)

“I want to change the dialogue and stuff for the town.  I'd like the wordsmith to really gamify the explanation of what to do.  Change the gate to a portal, you go through the portal
and do any of these random levels.  Really tongue in cheek. Every 5 levels is a harder boss.”

It is the next shape of the new way to play (`--run=1`): town, one level, town. What changes is WHICH level comes and WHO explains it.

## The rules

1. **LEVEL N.** A hero goes 1, 2, 3 … One level is one run: portal, horde, boss, the way home, town. The number never goes back; a new hero begins at 1.
2. **LEVEL 1 is always the prison's Gate Ward** (floor 1, as today, with its lesson and the fallen wordsmith's stone). He meets the wordsmith right after it.
3. **EVERY FIFTH IS A BIG BOSS'S PLACE:** 5 the Fleshmancer (floor 5), 10 the Drowned Eye (10), 15 the Censor (15), 20 the Moth (20), 25 the Warped Wordsmith (the last hall: each of the four
   guards a quarter of the tablet, so with the fourth his door can open). After that on and on: 30 the Fleshmancer again, 35 the Eye, and so round.
4. **ALL OTHERS ARE DEALT AT RANDOM** out of the sixteen ordinary floors (1 to 4, 6 to 9, 11 to 14, 16 to 19). Dealt like cards: each hero has his own shuffled deck, kept in his save, and no place
   comes back before all have been seen; a new shuffle never begins with the place he was in last. The deal is made when he comes home, not when he walks up: closing the app does not reroll it.
5. **AS STRONG AS ITS NUMBER.** Monsters, boss, packs, experience, gold, finds, words and shops go by N, not by the floor whose place it is: floor 19 as level 3 is a level-3 fight, floor 2 as level 23
   is a level-23 fight. `endless_strength` already does this upward; it must hold downward too (life, harm, a boss's life by its own rule, `who_comes.gd`'s evening of the new bosses, the size of the
   crowds). Up to 20, N is the strength; past 20 each level is 10% harder, 3% past the twentieth step, as RUN has it.
6. **FAIR FROM THE FIRST PORTAL.** Measured, not believed (how: `docs/audit/2026-12-23/one-life/how_deadly.md` on feat/one-life; its tool is in your base): a middling hand with a hero of that number falls at
   most once in twelve, one who never dodges at most three times, no blow over 30%. Measure levels 2, 3 and 4 in ALL sixteen places with three heroes (Warrior, Mage, Ranger). A place that cannot be made
   fair that early, because its creatures have too many tricks for a beginner, goes into the deck only from level 6 on: say which.
7. **ONE WAY OUT OF TOWN: THE PORTAL.** Stairs, pads, gate, the camp's way on and the hill stair lead nowhere in this way of playing and ask nothing. The Day Stone and the rift stay. At a level's end, where
   the waypoint rose, the portal's light opens instead; he comes home out of the wheel.
8. **NAMES.** Everywhere a floor is named it now says "Level 7" and the place's name: the banner as he comes in, the pause panel, the start screen, his card, the record stone, the fall. The hero's own
   level is a different number: where both could stand side by side, his is "Hero level 12".
9. **QUESTS** live inside one level (QUESTS_ONE_FLOOR). Nobody knows beforehand where the portal goes, so no one in town asks for them in advance: they are told on arrival (the texts ending in "Here" are
   made for that) and thanked for in town. The Master Rune-stone is on level 1, the Meldstone on level 5: both fit. The barred gate and its unbarring are over.
10. **ONE LIFE, one rise a level with half his life, the stash for the next hero:** as RUN.
11. **WHICH TOWN:** levels 1 to 10 the castle hall, 11 to 20 the camp in the city, after that the Shaft's Rim, as `home_place()` does it now.
12. **SAVES.** A hero saved before this goes on at the level his floor was, with a fresh deck. Switched off again he stands where the old way would have him. No save is ever lost or made worse.

Switch: `static var PORTAL_RUN := false` in a new `godot/scripts/portal_run.gd`, `--portalrun=1`; it turns RUN on with it. On the test page the row "The new way to play" now switches on both (nothing else on the
page changes). With the switch off everything is as before, to the letter.

## What they say

`town_talk.md` beside this file: every line in it was picked by him, word for word. Put them into `godot/assets/story/town_talk.json` exactly so, no word added, none changed. How they are said:

- **THE FIRST VISIT** is a talk one taps through at the wordsmith (his picture and the line in the game's own plain letters, big enough for a phone; a tap goes on, a second button skips it all): one line each from
  MEETS YOU, PORTAL, RANDOM, WHAT TO DO, THE BOSS, in this order, the ones marked (first) in the file. Then he walks to the portal and hears one more from PORTAL as he comes near.
- **AFTER THE FIRST TRIP** the same way: FIRST TRIP, then ONE LIFE (two lines).
- **BEFORE LEVEL 5:** "Every fifth level is a BIG boss. Same idea, more screaming." Before every later big boss one from BEFORE A BIG BOSS.
- **THE FIRST WORD, THE FIRST MELD:** one line each as he gives it; the lesson itself (which finger does what) stays as it is, without a second explanation.
- **ALL THE REST** are said over the heads (`speech.gd`), one as he comes near, never the same twice in a row, and each once before any comes again: COMING HOME (the line with the number says the level he has just
  won, and "the swamp" only if it was not the swamp), BEAT A BIG BOSS, NEXT HERO, and the other three when he comes to them or opens their shop.
- What the town says today to explain the game goes with this way of playing: the wordsmith's three long lines, the armourer's "Take this plain weapon too …", the gate's lines. Say in your report what else you found
  that still explains, and take it out if one of the new lines says it.

## How it meets the portal's look

Another helper paints the portal (branch `art/portal`, `godot/scripts/portal.gd`). It offers `begin(pick)`, the signals `locked(pick)` and `gone_in(pick)`, and `come_out()`. You offer the pick:
`portal_run.gd` `static func next(main) -> Dictionary` = `{"level": 7, "floor": 8, "name": "THE HOLLOW WOOD", "big": false, "boss": ""}`. Until his file is there, today's gate stands in for it: walked up to, it
shows the pick's name for a second, walked through, it takes him there.

## Checks

A new `check_portal_run.gd`: a new hero through level 1, town, 2, 3, 4, 5, town, with the talks tapped through; closed and opened again in town, in the middle of a level and in a boss's fight; a fall, the rise, a
second fall, the next hero; the deck over forty levels (no repeat before all are seen, every fifth right, 25 the last hall); an old save from floor 1, 7, 12, 20 and past it; the switch off. Then the packed copy
once. Only what this touches; no whole suite.

## Reports

1. "PORTAL RUN: THE DEAL AND THE STRENGTH": rules 1 to 6 with the table of levels 2 to 4 in all sixteen places. End your turn; I answer.
2. "PORTAL RUN: IT PLAYS": all of it, a bare film of about a minute (first visit, portal, a level's beginning, its end, home, the talk) and stills of every new thing one reads, on a phone's screen, and what you
   decided.
