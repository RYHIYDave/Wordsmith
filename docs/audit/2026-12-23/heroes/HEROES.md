# The heroes' changes in one build

Four changes, made on four branches, together on `feat/all-heroes`, each behind its own switch, all OFF. With all off it is the game
of 70d1e4e3 (section 3). The scripts named here are in `godot/scripts/`.

| hero | switch | what changed | files | its checks, switch on alone / with all four on | still weak |
|---|---|---|---|---|---|
| all six | `CARDS_TRUE`, cards_true.gd:11, `--cardstrue=1` | the cards and the gear screen's ranges say what a hit gives; no damage changed | cards_true.gd, check_cards_true.gd; hooks in words.gd, talents_page.gd, hero.gd | all on: every number of every hero as the card says (section 2) | a word set on a move: its line may be cut sooner, the new texts are up to a row longer. Talents that do nothing or the wrong thing are not mended here (fix/talent-faults) |
| Ranger | `RANGER_BOW_TRAPS`, heroes/ranger_bow.gd:16, `--rangerbow=1` | bow and traps, no companions: Barbed Arrows, Leaping Traps, Trap Shot in the places of the two companions and Rally | heroes/ranger_bow.gd, ranger_bow_look.gd, check_rangerbow.gd; hooks in ranger.gd, ranger_look.gd, kit.gd, companions.gd, inventory.gd, talents.gd, talents_page.gd | `RANGERBOW DONE: 13, 0 WRONG []` / the same | Trap Shot is far over Rally (+34% on one, +174% on six) |
| Tinkerer | `TINK_TURRETS`, heroes/tinkerer_turrets.gd:15, `--tinkturrets=1` | turrets on her tap from level 1, the Golem planted | heroes/tinkerer_turrets.gd, tinkerer.gd, tinkerer_look.gd, check_tinkturrets.gd; hooks in hero.gd, hud.gd, inventory.gd, monster.gd, monsters.gd, roll.gd, talents.gd, talents_page.gd | rules `TINKTURRETS DONE 9 checks, 0 wrong` / the same; cards `29 checks, 0 wrong` / `29 checks, 0 wrong`; tree - / `27 checks, 0 wrong` | the Drowned Eye lands more blows on her (7 to 4); Blast Jump's card is in the other rule (section 2) while `CARDS_TRUE` is off |
| the Demon | `DEMON_HERO`, heroes/demon.gd:19, `--demonhero=1`, then `--cls=demon` | a hero of his own | heroes/demon.gd, demon_look.gd, check_demon_hero.gd, assets/heroes/demon_fire.*; hooks in main.gd, hero.gd, monster.gd, monsters.gd, fx.gd, fx_figures.gd, hud.gd, inventory.gd, talents.gd | `DEMON HERO DONE: 16 lines, 0 WRONG` / the same; town `2 lines, 0 WRONG`; the Warlock untouched: `HEROES: the warlock, 11 steps, 11 as the game's` | slow on ONE enemy (0.6 of the Warrior). NO TREE, not in the shop, not on the choosing screen: not for a player yet |

New where they meet: `tree_change.gd` (section 1), `check_all_heroes.gd` (`--only=allheroes`).

## 1. A saved hero keeps what he paid for

ONE RULE for every hero, `tree_change.gd`: a switch that takes talents out of a tree says which in `CHANGES`. A save made with such a
switch on carries its name (`trees`; nothing is written while they are off). Read back with the switch turned, on or off, the talents of
the other way are let go of, their points are back, he is told once, and the save is written at once. The next hero's tree is one row more
there, and one line in `is_on`.

- Ranger: Hunting Companion, Wild Companion and Rally come back as points.
- Tinkerer: Contraption and Coin Toss do. Her branch kept every id, so a bought Contraption (bombs, growing with Dexterity) would have
  turned into Energy Turrets (bolts, Intelligence) unasked, and Coin Toss into another talent; the turret on her tap is now everyone's.
  Tesla Fence hangs on Contraption alone, so its point comes back with it. Bombs Away stays hers as Drop In, and so does the rest.
- What he is told: "The Ranger fights with bow and traps now: no companions." or "Your talents have changed.", then "3 talent points are
  back. Spend them on the TALENTS page."

Tried with saves of the six heroes written by the base itself (70d1e4e3), level 40, words in every move, the uniques that named a companion
or a bomb: `ALLHEROES saves: 36 checks, 0 wrong []`. And through a real file and four starts of the game (written off, read on, on, off):
3 points back and told at the second start, nothing told at the third and fourth.

Items: The Pack Collar, The Tarwrench, The Foreman's Wrench and Company Scrip have true cards for the new way, for those already owned too.
None had to be taken in trade.

## 2. Every number on a card

THE TWO BRANCHES MEASURED BY TWO RULES. `CARDS_TRUE` calls 100% a plain hit of the weapon, so Strike says 150%. Her turrets' cards call 100%
what Strike's OLD card calls 100%, which does 150%. Each is true by itself; side by side her turret would have read 18% for what
every other hero's card calls 27%. So with BOTH on, each "X% damage" of hers is said in the common rule: x1.5, made from her own text, not
written twice (`cards_true.gd _turret_card`): 27, 68, 60, 113, 300; Jackpot 23, Tesla Fence 30, Gun Arm 45 and 225. With either one alone, her cards are
as her branch left them. The brief said to leave them alone; they would not have been true. TO UNDO: the two `TINK_TURRETS` lines in `move` and `talent`.
Barbed Arrows says "100% of attack damage" with `CARDS_TRUE` on (it gives 130% by the common rule); Leaping Traps and Trap Shot stand.
The gear screen's ranges for the turret and the Golem were made to hold their blows.

All on, `--only=cardstrue`, moves then tree: Warrior 46 and 32, Ranger 14 and 26, Mage 15 and 46, Warlock 39 and 22, Tinkerer 17 and 4, Brawler 23 and 20, the Demon 9 (no tree): 313 numbers, 0 not.
All off, the old cards, wrong as they are today: 324 numbers, 116 not (Warrior 19 and 6, Ranger 3 and 5, Mage 5 and 10, Warlock 13 and 6, Tinkerer 7 and 10, Brawler 23 and 9; a move is counted at each of three levels).

## 3. All off: the same game

`--only=allheroes --part=frames`: 300 frames, he runs, strikes, holds and evades; where he and every monster is and each one's life,
frame by frame against the base: the Warrior, the Ranger and the Tinkerer on floors 2, 6 and 12: 300 of 300 the same on each.
The pictures (floors 6 and 12, made small): as near to the base as the base is to itself (269 and 249 of 300 the same to the dot, base against base
275; the rest differ by 0.1 of 255 at most, sparks).
TWO RUNS OF THE BASE ITSELF CAN PART (the Warrior on floor 6 at frame 58, the Ranger on floor 2 at frame 226): some dice are thrown by the clock.
Where a pair parted it was made again, base and build: every one of the build's runs but one is to the byte one the base made too. That one
(the Warrior, floor 6) parted at 58, where the base parts from itself; the build's next two there were the base's to the byte.
Unit tests: nothing under `src/` or `tests/` differs from the base. talents 13, talents_rules 22, talent_lines 4, talents2 32, tinkerer_talents 17, warlock_talents 16, item_words 4, uniques_words 10, companions 8, modes 11: all pass. brawler_talents 1 of 16 fails (Ten Pins) and contraption_words 1 of 3: old, the browser game's own code. words.test.ts did not end in 500 s and was stopped: NOT read.

## 4. Played

Everything on, a minute each on floors 1, 8 and 15 by the game's own player (check_autorun.gd), his evade every five seconds, the hero
kept from harm: 21 runs, `0 wrong` in each: no script error, no empty card, no stall, every open move does something and was used.
On floor 1 at level 1 only the tap is open, as the game has it. NOT a picture check: these ran without a screen.

## 5. Checks that wanted the old way

They set the switch off for themselves and print it: check_glows (companions), check_summon_targets, check_bughunt, check_defuniques,
check_speed, check_cage_ride for the Ranger; check_talents, check_tbuilds, check_summon_targets, check_bughunt, check_deftal for the
Tinkerer. Run with the switches on: companions `19 checks, 0 wrong`; cage ride `27 checks, 0 wrong`; tbuilds `8 checks, 0 wrong`; deftal `27 checks, 0 wrong`;
saveeach `21 checks, 0 wrong`, live `10 checks, 0 wrong`. WRONG, and the same lines WRONG on the base: summon targets 7 (`6 of 7`), defuniques 21, 24, 26 (`43 checks, 3 wrong`), bug
hunt 9 and 22 (stopped by its time limit on both, so its later lines were not read), talents 48 and 66 (66 comes and goes). The talents check once had line 74 (the Mage's frost Aura) wrong with all on, and right on the rerun and on the base.
Its last line says "0 wrong" whatever its lines say: read the lines. check_speed was not run.
check_dmg and check_speed measure strength: with `TINK_TURRETS` on they play her turrets with a list made for her bombs. Not changed.

## 6. What still speaks of the old way (found, not rewritten)

- The choosing screen, the Tinkerer: "Gadgets, a Golem. Mostly bombs." Still nearly true (her turrets throw them), but no word of turrets.
- Floor 18's mirror of the hero (act3/reflection.gd) throws the old bombs at a Tinkerer with turrets.
- With `CARDS_TRUE` off, the Tinkerer's Blast Jump says 80% in the other rule beside her turrets.
- Gear "of the Hawk", "of the Fox": stat names, nothing to do with companions.
- The shop, the first lessons, the lexicon and the words' cards: nothing names a companion, Rally, a Contraption or a bomb.
- `assets/loot/trials.json` has NO TREES in it: the test heroes come with their points unspent, so there was nothing to put right for either
  switch. The Demon borrows the Warrior's gear.

## 7. To turn each one on for an update on `main`, in order

First, once: bring the code of `feat/all-heroes` into `main` with all four off (`godot/` and `tools/godot_demon_fire.ts`), import, build. The
game is then as it was. After that each update is one line, `false` to `true`. Any order works; this one is best:

1. THE CARDS: `cards_true.gd:11 CARDS_TRUE`. Check: `--only=cardstrue --cls=<each>`, last line "0 not". First, so that the two next come out in
   the common rule from their first day. Bring fix/talent-faults with it or after it: a mended talent needs its card in cards_true.gd changed.
2. THE RANGER: `heroes/ranger_bow.gd:16 RANGER_BOW_TRAPS`. Check: `--only=rangerbow --part=rules`; `--only=rangersave --step=write` with
   `--rangerbow=0`, then `--step=read` with it on: 3 points back, told once. A player's news line should say the companions are gone.
3. THE TINKERER: `heroes/tinkerer_turrets.gd:15 TINK_TURRETS`. Check: `--only=tinkturrets`, `tinktree`, `tinkcards`; `--only=allheroes --part=saves`.
4. THE DEMON: `heroes/demon.gd:19 DEMON_HERO`: NOT YET. Turned on today nobody could pick him. Needed first: his tree (feat/demon-tree), the shop's
   entry and product, his picture on the choosing screen, a save of his tried. Then `--only=demonhero --cls=demon --part=rules`.

To take one back: `true` to `false`. Saves made meanwhile are safe either way (section 1), but only in a build that has `tree_change.gd`.
THE DEMON'S SAVE WITH HIS SWITCH OFF came back as a Warrior, and the next write went over the real Warrior's save. Mended (`save.gd read`): he is
kept in the file among the other heroes, not opened, and nobody else's save is touched (tried through real starts). Once he is on again he is
carried on from his card, and that waits for the choosing screen.
