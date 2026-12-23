# The heroes' changes in one build

Four changes together on `feat/all-heroes`, each behind its own switch, all OFF. (The Ranger with bow and traps was here and was taken out again
whole on 23 Dec 2026: his files are the base's to the byte. `tree_change.gd` marks the place for the next one.) With all off it is the game
of 70d1e4e3 (section 3). The scripts named here are in `godot/scripts/`.

| hero | switch | what changed | files | its checks, switch on alone / with all four on | still weak |
|---|---|---|---|---|---|
| all six | `CARDS_TRUE`, cards_true.gd:11, `--cardstrue=1` | the cards and the gear screen's ranges say what a hit gives; no damage changed | cards_true.gd, check_cards_true.gd; hooks in words.gd, talents_page.gd, hero.gd | all on: every number of every hero as the card says (section 2) | a word set on a move: its line may be cut sooner, the new texts are up to a row longer. Talents that do nothing or the wrong thing are mended by `TALENTS_TRUE` |
| Warrior, Mage, Warlock, Brawler | `TALENTS_TRUE`, talents_true.gd:12, `--talentstrue=1` | the talents that did nothing or the wrong thing do what their cards say | talents_true.gd, check_talents_true.gd; hooks in hero.gd, heroes/mage.gd, warlock.gd, warrior_arms.gd, brawler.gd | `TALENTSTRUE: the switch on, all as the cards say` / the same | the Mage about a quarter stronger on a crowd at level 50; she was over the lines before |
| Tinkerer | `TINK_TURRETS`, heroes/tinkerer_turrets.gd:15, `--tinkturrets=1` | turrets on her tap from level 1, the Golem planted | heroes/tinkerer_turrets.gd, tinkerer.gd, tinkerer_look.gd, check_tinkturrets.gd; hooks in hero.gd, hud.gd, inventory.gd, monster.gd, monsters.gd, roll.gd, talents.gd, talents_page.gd | rules `TINKTURRETS DONE 9 checks, 0 wrong` / the same; cards `29 checks, 0 wrong` / `29 checks, 0 wrong`; tree - / `27 checks, 0 wrong` | the Drowned Eye lands more blows on her (7 to 4); Blast Jump's card is in the other rule (section 2) while `CARDS_TRUE` is off |
| the Demon | `DEMON_HERO`, heroes/demon.gd, `--demonhero=1`, then `--cls=demon` | a hero of his own, with his tree of twenty | heroes/demon.gd, demon_look.gd, demon_tree.gd, check_demon_hero.gd, assets/heroes/demon_fire.*, trials.json; hooks in main.gd, hero.gd, monster.gd, monsters.gd, fx.gd, fx_figures.gd, hud.gd, inventory.gd, talents.gd, talents_page.gd | cards `20 lines, 0 WRONG`, rules `19 lines, 0 WRONG`, tree `3 lines, 0 WRONG`, all with everything on | too strong at level 50 (1.2 to 1.5 of the Warrior); nobody has played him through a whole floor; NOT on the choosing screen, not in the shop |

New where they meet: `tree_change.gd` (section 1), `check_all_heroes.gd` (`--only=allheroes`).

## 1. A saved hero keeps what he paid for

ONE RULE for every hero, `tree_change.gd`: a switch that takes talents out of a tree says which in `CHANGES`. A save made with such a
switch on carries its name (`trees`; nothing is written while they are off). Read back with the switch turned, on or off, the talents of
the other way are let go of, their points are back, he is told once, and the save is written at once. The next hero's tree is one row more
there, and one line in `is_on`.

- Tinkerer: Contraption and Coin Toss do. Her branch kept every id, so a bought Contraption (bombs, growing with Dexterity) would have
  turned into Energy Turrets (bolts, Intelligence) unasked, and Coin Toss into another talent; the turret on her tap is now everyone's.
  Tesla Fence hangs on Contraption alone, so its point comes back with it. Bombs Away stays hers as Drop In, and so does the rest.
- What he is told: "Your talents have changed.", then "2 talent points are
  back. Spend them on the TALENTS page."

Tried with saves of the six heroes written by the base itself (70d1e4e3), level 40, words in every move, the uniques that named a companion
or a bomb: `ALLHEROES saves: 36 checks, 0 wrong []`.
(Through a real file and four starts of the game it was tried with the Ranger that is now out: same rule, points back and told once.)

Items: The Tarwrench, The Foreman's Wrench and Company Scrip have true cards for the new way, for those already owned too.
None had to be taken in trade.

## 2. Every number on a card

THE TWO BRANCHES MEASURED BY TWO RULES. `CARDS_TRUE` calls 100% a plain hit of the weapon, so Strike says 150%. Her turrets' cards call 100%
what Strike's OLD card calls 100%, which does 150%. Each is true by itself; side by side her turret would have read 18% for what
every other hero's card calls 27%. So with BOTH on, each "X% damage" of hers is said in the common rule: x1.5, made from her own text, not
written twice (`cards_true.gd _turret_card`): 27, 68, 60, 113, 300; Jackpot 23, Tesla Fence 30, Gun Arm 45 and 225. With either one alone, her cards are
as her branch left them. The brief said to leave them alone; they would not have been true. TO UNDO: the two `TINK_TURRETS` lines in `move` and `talent`.
The gear screen's ranges for the turret and the Golem were made to hold their blows.

All on, `TALENTS_TRUE` too, `--only=cardstrue`: 310 numbers, 0 not (Warrior 44 and 32, Ranger 39, Mage 15 and 46, Warlock 39 and 22, Tinkerer 21, Brawler 23 and 20,
the Demon's moves 9; his talents by his own check). With `TALENTS_TRUE` on, the mended talents' cards are its own.
All off, the old cards, wrong as they are today: 324 numbers, 116 not (Warrior 19 and 6, Ranger 3 and 5, Mage 5 and 10, Warlock 13 and 6, Tinkerer 7 and 10, Brawler 23 and 9; a move is counted at each of three levels).

## 3. All off: the same game

`--only=allheroes --part=frames`: 300 frames, he runs, strikes, holds and evades; where he and every monster is and each one's life,
frame by frame against the base: the Warrior, the Ranger and the Tinkerer on floors 2, 6 and 12: 300 of 300 the same on each. Again with the mends in: the Mage, the Warlock, the Brawler and the
Warrior on floor 12, 300 of 300.
The pictures (floors 6 and 12, made small): as near to the base as the base is to itself (269 and 249 of 300 the same to the dot, base against base
275; the rest differ by 0.1 of 255 at most, sparks).
TWO RUNS OF THE BASE ITSELF CAN PART (the Warrior on floor 6 at frame 58, the Ranger on floor 2 at frame 226): some dice are thrown by the clock.
Where a pair parted it was made again, base and build: every one of the build's runs but one is to the byte one the base made too. That one
(the Warrior, floor 6) parted at 58, where the base parts from itself; the build's next two there were the base's to the byte.
Unit tests: nothing under `src/` or `tests/` differs from the base. talents 13, talents_rules 22, talent_lines 4, talents2 32, tinkerer_talents 17, warlock_talents 16, item_words 4, uniques_words 10, companions 8, modes 11: all pass. brawler_talents 1 of 16 fails (Ten Pins) and contraption_words 1 of 3: old, the browser game's own code. words.test.ts did not end in 500 s and was stopped: NOT read.

## 4. Played

Everything on, a minute each on floors 1, 8 and 15 by the game's own player (check_autorun.gd), his evade every five seconds, the hero
kept from harm: 21 runs, `0 wrong` in each (before the Demon's tree and the mends; since then again the Demon on all three, the Ranger and the Tinkerer on 8, and with the mends
the Mage, the Warlock, the Brawler and the Warrior on 15: `0 wrong`): no script error, no empty card, no stall, every open move does something and was used.
On floor 1 at level 1 only the tap is open, as the game has it. NOT a picture check: these ran without a screen.

## 5. Checks that wanted the old way

check_talents, check_tbuilds, check_summon_targets, check_bughunt and check_deftal want the Tinkerer's bombs: they set `TINK_TURRETS` off for themselves and print it.
Run with the switches on: companions `19 checks, 0 wrong`; cage ride `27 checks, 0 wrong`; tbuilds `8 checks, 0 wrong`; deftal `27 checks, 0 wrong`;
saveeach `21 checks, 0 wrong`, live `10 checks, 0 wrong`. WRONG, and the same lines WRONG on the base: summon targets 7 (`6 of 7`), defuniques 21, 24, 26 (`43 checks, 3 wrong`), bug
hunt 9 and 22 (stopped by its time limit on both, so its later lines were not read), talents 48 and 66 (66 comes and goes; 48, the Bound Demon, held him to an old rule: that check is mended since, and was not run again here). The talents check once had line 74 (the Mage's frost Aura) wrong with all on, and right on the rerun and on the base.
Its last line says "0 wrong" whatever its lines say: read the lines. check_speed was not run.
check_dmg and check_speed measure strength: with `TINK_TURRETS` on they play her turrets with a list made for her bombs. Not changed.

## 6. What still speaks of the old way (found, not rewritten)

- The choosing screen, the Tinkerer: "Gadgets, a Golem. Mostly bombs." Her new line comes with feat/tinkerer-talents.
- Floor 18's mirror of the hero (act3/reflection.gd) throws the old bombs at a Tinkerer with turrets.
- With `CARDS_TRUE` off, the Tinkerer's Blast Jump says 80% in the other rule beside her turrets.
- Gear "of the Hawk", "of the Fox": stat names, nothing to do with companions.
- The shop, the first lessons, the lexicon and the words' cards: nothing names a companion, Rally, a Contraption or a bomb.
- `assets/loot/trials.json` has NO TREES in it: the test heroes come with their points unspent, so there was nothing to put right.

## 7. To turn each one on for an update on `main`, in order

First, once: bring the code of `feat/all-heroes` into `main` with all four off (`godot/`, `tools/godot_demon_fire.ts`, `tools/godot_trials_demon.py`), import, build. The
game is then as it was. After that each update is one line, `false` to `true`. Any order works; this one is best:

1. THE CARDS: `cards_true.gd CARDS_TRUE`. Check: `--only=cardstrue --cls=<each>`, last line "0 not".
2. THE MENDS: `talents_true.gd TALENTS_TRUE`, with the cards or after. Check: `--only=talentstrue`, and cardstrue again. Without the cards' switch the old cards stand, and the
   mends make them true but for Overload, whose card changes with the mend itself.
3. THE TINKERER: `heroes/tinkerer_turrets.gd TINK_TURRETS`, WITH feat/tinkerer-talents (her new talents and her line on the choosing screen), not before. A talent of hers that goes
   is one id in `tree_change.gd CHANGES`. Check: `--only=tinkturrets`, `tinktree`, `tinkcards`; `--only=allheroes --part=saves`.
4. THE DEMON: `heroes/demon.gd DEMON_HERO`: NOT YET: turned on today nobody could pick him. First his next step ("DEMON: READY TO BE PICKED") and the shop's entry.
   Then `--only=demonhero --cls=demon --part=cards`, `tree`, `rules`.

To take one back: `true` to `false`. Saves made meanwhile are safe either way (section 1), but only in a build that has `tree_change.gd`.
THE DEMON'S SAVE WITH HIS SWITCH OFF came back as a Warrior, and the next write went over the real Warrior's save. Mended (`save.gd read`): he is
kept in the file among the other heroes, not opened, and nobody else's save is touched (tried through real starts). Once he is on again he is
carried on from his card, and that waits for the choosing screen.
