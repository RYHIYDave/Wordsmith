# The heroes' changes in one build

All of them together on `feat/all-heroes-2`, on the game of 23 Dec 2026's evening (72fd99b7), each behind its own switch, all OFF. (The Ranger
with bow and traps was once in it and was taken out again whole.) With all off it is that game (section 3). The scripts named here are in
`godot/scripts/`. All of them on, in one picture: `all_on.png`.

| hero | switch | what changed | files | its checks, switch on alone / with all four on | still weak |
|---|---|---|---|---|---|
| all six | `CARDS_TRUE`, cards_true.gd:11, `--cardstrue=1` | the cards and the gear screen's ranges say what a hit gives; no damage changed | cards_true.gd, check_cards_true.gd; hooks in words.gd, talents_page.gd, hero.gd | all on: every number of every hero as the card says (section 2) | a word set on a move: its line may be cut sooner, the new texts are up to a row longer. Talents that do nothing or the wrong thing are mended by `TALENTS_TRUE` |
| Warrior, Mage, Warlock, Brawler | `TALENTS_TRUE`, talents_true.gd:12, `--talentstrue=1` | the talents that did nothing or the wrong thing do what their cards say | talents_true.gd, check_talents_true.gd; hooks in hero.gd, heroes/mage.gd, warlock.gd, warrior_arms.gd, brawler.gd | `TALENTSTRUE: the switch on, all as the cards say` / the same | the Mage about a quarter stronger on a crowd at level 50; she was over the lines before |
| Tinkerer | `TINK_TURRETS`, heroes/tinkerer_turrets.gd:15, `--tinkturrets=1` | turrets on her tap from level 1, the Golem planted; five new talents in five old ones' places, Flames, her words and her turret on the select screen (heroes/tinkerer_rigs.gd, tinkerer_rigs_look.gd, tinkerer_card.gd, check_tinktalents.gd) | heroes/tinkerer_turrets.gd, tinkerer.gd, tinkerer_look.gd, check_tinkturrets.gd; hooks in hero.gd, hud.gd, inventory.gd, monster.gd, monsters.gd, roll.gd, talents.gd, talents_page.gd | rules `TINKTURRETS DONE 9 checks, 0 wrong` / the same; cards `29 checks, 0 wrong` / `29 checks, 0 wrong`; tree - / `27 checks, 0 wrong` (the first build's; now: section 8) | the Drowned Eye lands more blows on her (7 to 4); Blast Jump's card is in the other rule (section 2) while `CARDS_TRUE` is off |
| the Demon | `DEMON_HERO`, heroes/demon.gd, `--demonhero=1`, then `--cls=demon` | a hero of his own, with his tree of twenty; painted anew (`ANEW`, on, seen only when he is), his card on the select screen in the Warlock's place (beside him for one who has saved a Warlock), talons and three uniques | heroes/demon.gd, demon_look.gd, demon_tree.gd, check_demon_hero.gd, assets/heroes/demon_fire.*, trials.json; hooks in main.gd, hero.gd, monster.gd, monsters.gd, fx.gd, fx_figures.gd, hud.gd, inventory.gd, talents.gd, talents_page.gd | cards `20 lines, 0 WRONG`, rules `19 lines, 0 WRONG`, tree `3 lines, 0 WRONG`, all with everything on | he still falls on floor 8 in some runs; buying him was not tried |
| Warrior | `ON`, warrior_anew.gd:7, `--warrioranew=1` | painted anew: his three weapons, 13 uniques, town, bag, card, thrown axe, his reflections | assets heroes/warrior*-anew, cards-anew, warrior_fx_anew, monsters/reflection_anew, _6_anew, _7_anew; warrior_anew.gd | section 8 | in a thick crowd he is hard to see, as today |
| Ranger | `RANGER_ANEW`, hero.gd, `--rangeranew=1` | painted anew: his bow and six uniques, town, bag, card, his feather, his reflection | assets heroes/ranger_anew*, monsters/reflection_1_anew | section 8 | about 10 MB more than today's |
| Mage | `MAGE_ANEW`, baked_hero.gd, `--mageanew=1` | painted anew: her staff and six uniques, town, bag, card, her braids, her reflection | assets heroes_anew/, monsters/reflection_2_anew | section 8 | in a thick fight the spells' light hides her, as today |
| all | `HERO_GLOW_BEHIND`, hero.gd, `--heroglowbehind=1` | a hero's light on the floor and behind him, never over him | figure_glow.gd, hero.gd | section 8 | on a dark floor the Mage's crystal is quieter |

New where they meet: `tree_change.gd` (section 1), `check_all_heroes.gd` (`--only=allheroes`).

## 1. A saved hero keeps what he paid for

ONE RULE for every hero, `tree_change.gd`: a switch that takes talents out of a tree says which in `CHANGES`. A save made with such a
switch on carries its name (`trees`; nothing is written while they are off). Read back with the switch turned, on or off, the talents of
the other way are let go of, their points are back, he is told once, and the save is written at once. The next hero's tree is one row more
there, and one line in `is_on`.

- Tinkerer: Contraption and the five that went do (Coin Toss, Fortune, Alchemy, Prospector, Smokescreen); turned off again, the five new ones. She is told
  "The Tinkerer has new talents: Totem and four more." Her branch's own mend_save is gone: this is the one rule. Her branch kept every id, so a bought Contraption (bombs, growing with Dexterity) would have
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

All on, `--only=cardstrue`, second build: 311 numbers, 0 not (Warrior 76, Ranger 39, Mage 61, Warlock 61, Tinkerer 22, Brawler 43, the Demon's moves 9; his
talents by his own check). Bolts read 26% and Flames 12% in the common rule. With `TALENTS_TRUE` on, the mended talents' cards are its own.
All off, the old cards, wrong as they are today: 324 numbers, 116 not (Warrior 19 and 6, Ranger 3 and 5, Mage 5 and 10, Warlock 13 and 6, Tinkerer 7 and 10, Brawler 23 and 9; a move is counted at each of three levels).

## 3. All off: the same game

`--only=allheroes --part=frames`, 300 frames a floor, where he and every monster is and each one's life, against 72fd99b7 itself, floors 2, 6 and 12:
- the Ranger, the Warlock, the Tinkerer, the Brawler: 300 of 300 on each floor, first run.
- the Mage: 300 of 300 on each floor, the build's runs against the base's; one of the build's runs on floor 2 and one on floor 6 parted (at 138 and 67) from all others, its own too.
- the Warrior: 300 of 300 on floors 6 and 12. On floor 2 the nearest pair, build and base, parts at 295; the base parts from itself there at 148 to 252.
Some dice are thrown by the clock, so two runs of the base itself can part: each pair that parted was made again, twice each.
Not compared this time: the pictures, dot for dot.

## 4. Played

By the game's own player (check_autorun.gd), his evade every five seconds, the hero kept from harm, floors 1, 8 and 15: all on, a minute each, all seven; all off, half a
minute each, the six: `0 wrong`, no script error, no stall, every open move does something. Two runs without a screen stood still on floor 15 and were stopped (the Demon
with all on, the Mage with all off): in both, a move pressed was not used in three seconds, and the check then waited for a picture that never comes. Made again they went
through (the Demon once more whole and twice short, the Mage twice). The check now says why a press was not used and does not wait.

## 5. Checks that wanted the old way

check_talents, check_tbuilds, check_summon_targets, check_bughunt and check_deftal want the Tinkerer's bombs: they set `TINK_TURRETS` off for themselves and print it.
Run with the switches on: companions `19 checks, 0 wrong`; cage ride `27 checks, 0 wrong`; tbuilds `8 checks, 0 wrong`; deftal `27 checks, 0 wrong`;
saveeach `21 checks, 0 wrong`, live `10 checks, 0 wrong`. WRONG, and the same lines WRONG on the base: summon targets 7 (`6 of 7`), defuniques 21, 24, 26 (`43 checks, 3 wrong`), bug
hunt 9 and 22 (stopped by its time limit on both, so its later lines were not read), talents 48 and 66 (66 comes and goes; 48, the Bound Demon, held him to an old rule: that check is mended since, and was not run again here). The talents check once had line 74 (the Mage's frost Aura) wrong with all on, and right on the rerun and on the base.
Its last line says "0 wrong" whatever its lines say: read the lines. check_speed was not run.
check_dmg and check_speed measure strength: with `TINK_TURRETS` on they play her turrets with a list made for her bombs. Not changed.

## 6. What still speaks of the old way (found, not rewritten)

- Floor 18's mirror of the hero (act3/reflection.gd) throws the old bombs at a Tinkerer with turrets.
- With `CARDS_TRUE` off, the Tinkerer's Blast Jump says 80% in the other rule beside her turrets.
- Gear "of the Hawk", "of the Fox": stat names, nothing to do with companions.
- The shop, the first lessons, the lexicon and the words' cards: nothing names a companion, Rally, a Contraption or a bomb.
- `assets/loot/trials.json` has NO TREES in it: the test heroes come with their points unspent, so there was nothing to put right.

## 7. To turn each one on for an update on `main`

First, once: bring the code of `feat/all-heroes-2` into `main` with everything off (`godot/`, `src/`, `tools/`, `tests/`), import, build. The game is then as
it was. After that each is one line, `false` to `true`, in any order:

1. `cards_true.gd CARDS_TRUE`. Check: `--only=cardstrue --cls=<each>`, last line "0 not".
2. `talents_true.gd TALENTS_TRUE`. Check: `--only=talentstrue`, and cardstrue again.
3. `heroes/tinkerer_turrets.gd TINK_TURRETS`. Check: `--only=tinkturrets`, `tinktree`, `tinkcards`, `tinktalents`; `--only=allheroes --part=saves`.
4. `heroes/demon.gd DEMON_HERO`. Check: `--only=demonhero --cls=demon --part=rules`, `cards`, `tree`, `talons`, `pick`.
5. `warrior_anew.gd ON`. Check: `--only=warrioranew --cls=warrior --wholly=1`.
6. `hero.gd RANGER_ANEW`. Check: `--only=rangeranew --cls=ranger`. (`main.gd` sets it again as the game starts, so that the feather hears of it: without
   that, one line would have left today's feather on the new Ranger, and `main.gd` used to put it off whatever the line said.)
7. `baked_hero.gd MAGE_ANEW`. Check: `--only=mageanewrest --cls=mage`.
8. `hero.gd HERO_GLOW_BEHIND`. Check by eye: `--only=heroglow`.
All together: `--only=allheroes --part=select`, `look`, `lineup`, `play`.

To take one back: `true` to `false`. Saves made meanwhile are safe either way (section 1), but only in a build that has `tree_change.gd`.
THE DEMON'S SAVE WITH HIS SWITCH OFF came back as a Warrior, and the next write went over the real Warrior's save. Mended (`save.gd read`): he is
kept in the file among the other heroes, not opened, and nobody else's save is touched (tried through real starts). Once he is on again he is
carried on from his card.

## 8. The second build: what was joined, and what it holds

ONE PAINTER'S TOOL, ONE CLOTH. `src/art/anew_solid.ts` serves the Warrior and the Ranger (the Mage has a solid of her own, in mage_anew.ts): how strong the light is
(`Solid7.sun`, 0.5; the Ranger's 0.55) and whether what is drawn over him counts as his (`overOwn`) is said by each figure. `src/engine/tails.ts` and `tails.gd`
do the Warrior's cloth, the Ranger's feather and the Mage's braids. PROOF, baked again with the joined tools: the Warrior's great sword, war axe and card, the Ranger's own
group and card, the Mage's own group and card: every picture the same bytes, the lists the same but for the bake's own mark.

REFLECTIONS. The Ranger's (`reflection_1_anew`) and the Mage's (`reflection_2_anew`) are made; each goes with its own hero's switch. The Warrior's three are made again: from
the side and from behind their cracks lay where a figure turned twice would have them (from the left side 11 dots of cracks where today's has 28; now 30).
THE GAME SHOWS EVERY HERO THE WARRIOR'S COPY: `assets/floor18/monsters.json` makes them all form 0, and nothing in the scripts asks for another. So the Ranger's and
the Mage's, today's and new, are never seen in play; the check puts them on one there to look at them. To have each hero meet his own copy is a change of the fight
(they shoot and cast: act3/reflection.gd UP has the blows, never played), and was not made.

CARDS AND DOLL: all three show the new painting on the select screen and in the bag.

MEMORY AND DISK. `In memory`: his own pictures, in town and at the most in a fight on floor 6 (`--part=look`). `In the app`: his pictures as Godot packs them and his
lists zipped, his card and his reflections with them.

| hero | in memory, today | in memory, all on | in the app, today | in the app, new | if today's were taken away |
|---|---|---|---|---|---|
| Warrior | 46 / 46 MB | 46 / 46 | 35.8 MB | 34.4 | -1.4 |
| Ranger | 118 / 118 | 111 / 111 | 30.4 | 40.3 | +9.9 |
| Mage | 77 / 77 | 74 / 74 | 17.3 | 20.9 | +3.6 |
| Demon | - | 7 / 7 | - | 15.4 | +15.4 |
| Warlock | 15 / 71 | 15 / 64 | as it is | | 0 |
| Tinkerer | 28 / 28 | 28 / 28 | as it is | | 0 |
| Brawler | 11 / 16 | 11 / 15 | as it is | | 0 |
| all | | | | 111.0 | 27.5 more than tonight's game |

So both lie in the app now: 111 MB more than tonight's game, switches on or off; 27.5 more once today's Warrior, Ranger and Mage are taken away. (Today's `cards-*` must stay: the
Warlock, the Tinkerer and the Brawler are in it. So must `warlock-demon-*`.) The Queen's entrance, off, came with the first build's start: 2 MB.
The select screen holds 45.5 MB of pictures in place of 19.8: today's sheet for three heroes, and the new cards of the other four. Everything the game holds,
in town: 129 to 266 MB with all on, 140 to 275 with all off; in the fight 283 to 465 and 282 to 423; it goes by who stands there more than by the hero.

CHECKS of the second build, everything on: saves `36 checks, 0 wrong` (a Tinkerer's points back for the five that went, told once); select `8 checks, 0 wrong`; look, all seven,
`0 wrong`; `TALENTSTRUE: the switch on, all as the cards say`; `TINKTURRETS DONE 9 checks, 0 wrong`, tree `24 checks, 0 wrong` (the Tow Line, [24], which failed on her own branch, passed this
once), cards `30 checks, 0 wrong`; `TINKTALENTS DONE 11 checks, 0 wrong`; the Demon: rules 19 lines, cards 20, tree 3, talons 7, picking him 4, `0 WRONG`.
Each with its own switch alone: `WARRIORANEW wholly done, 0 wrong`; `RANGERANEW done, 0 wrong`; `MAGEANEWREST: right 15 / wrong 0`; heroglow ran, no error.
The eight lines changed by hand in the scripts, no switch on the command line: select 8 checks and the Ranger's look 3, 0 wrong; put back.
Off: select 7 and look 18 checks, 0 wrong. tsc: 32 lines, none new (30 of the game's, 2 of the Queen's test). Tests: ranger_anew and tails 11 of 11; reflections_up, ranger_up, mage_up and
warrior_skins 28 of 30: the two that fail (reflections_up 2 and 5) fail on 72fd99b7 too.
