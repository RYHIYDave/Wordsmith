# The 210 melds: where a fresh session goes on

Branch `feat/hero-words`. Main (a6e50d441) is in. The six words, the switch, the four signs, the lash and the names are done. No meld can be made yet.
Names and lines: `melds210.tsv` (word, word, name, line). That file is the source; do not retype it.


## WHERE IT STANDS (read this first; it is newer than what is below)
Step 1 is WRITTEN, NOT TRIED: the shared rules stand in the code and everything loads, but no meld exists yet, so no rule has ever been played.
- `godot/scripts/hero_melds_rules.gd`: the one reader of rules (its head lists every event, condition, count and effect). `hero_words.gd` has the shared questions: `steps, near, near_r, hind, hind_near, alone,
  pool_of, add_pool, late`, and hands every moment on (`melds.cast, more, sure, struck, gave, blow, paid, step`). The other hooks are in `hero.gd`, `last_words.gd`, `class_words.gd`, `city_words.gd`, `melds.gd`
  (explosions), `monsters.gd` (Shock's bolts), `monster.gd` (Burn and Bleeding), `words.gd` (data, meld_of, meld_problem, resolve; a meld's two words at 3/4).
- `godot/scripts/hero_melds.gd`: the table's reader. It reads `assets/words/hero_melds.json`, WHICH IS NOT THERE YET (without it the table is empty and nothing melds).
- `tools/hero_melds/rows.txt`: all 210 lines as rules, in short form. The next thing to write is `tools/hero_melds/make.py`: melds210.tsv + rows.txt -> hero_melds.json
  (`order, words, of, attr, page, color, rules: {id: {f: [rule], b: [rule]}}`; a word also carries `line` and `lineBehind`, read by `resolve`).
Still without a hook or a part: `boomed` is an event of `sets` only; `stat` with `hindnear` counts each one (Coursing wants one and no more: `cap` .3); Bludgeoning's "what is missing to .75";
Two-Horned's and Trailing's several pools; `sooner` (Indignant on a tap) guesses at the name of the tap's wait and must be looked up; the Brawler's last hit is asked of `_row_ends` and is untried with the new Brawler.
Not yet told of the melds: `hud.gd`, `loot.gd`, `inventory.gd`, `runes_carved.gd`, `fx.gd`, the Lexicon, `attack_names.gd`, `words.json` of the attacks, the rune tools.
Then the check (each meld on tap, hold, swipe and hold), the numbers, runes and texts. After the hooks went in: Warrior, Mage and Brawler 36 of 36 with the six words; noit says 0 fail with the switch off.

## The order
1. The shared rules once, as data. 2. The melds by a table, with a check that plays each on tap, hold, swipe and hold. 3. Numbers: a sample of 40, then by kinds.
4. Runes, texts, Lexicon. 5. A hit moves an enemy only where the line says so; no meld touches the hero's control. Push after each step. All of it behind `--herowords=1`.

## What is there to build on
- `hero_words.gd`, conditions already made: `wait[i]` and `lurk` (a full wait is `steps` seconds, 6), `near()` (5m), `alone(m)` (2.5m, a boss always),
  `hindered(m)`, `owed[i]` and `took(src, n)` (damage taken; who did it is `src`), `pools` and `in_pool(m)`, `_use(i)` (which use a hit landing now belongs to; `{}` before a
  held move is let go), `lurking()`. Missing: the time an enemy last hit him (for "enemies that hit you"), the last hit of the combo as one question.
- The last hit of the combo: `class_words.gd` `cast()`, `_ends_combo()`, `fin_live`, `_live(i)`, `blow()`, and `heroes/combos.gd`. Without a combo: every third use.
- What a line makes happen is there too: `meldshigh_rules.gd` `hit, blast, shield, haste, frenzy_up, heal_life, curse, still, stun, throw, drag, bind, cool_move, near, on_line,
  later, once`; `last_words.gd` `bleed_monster, cull_monster`, `high.surge.cast`; `city_words.gd` `bind_monster, split_first`; `monster.gd` `set_alight, shock_by`.
- So each line is a row: WHEN (waited full, each second waited, near >= n, each near, alone, hindered, was hit by it, in the pool, last of the combo), WHAT (one of the above), HOW MUCH,
  HOW OFTEN. Write the rows as data and one reader for them. The few lines that fit no row (Brooding, Snatched, Steadfast, Towering, Nonstop, Abrupt, the pool's size and time)
  change a number of the shared rules, and are rows of a second, short kind.
- The pattern of a set of melds: `class_melds.gd`, `class_melds_rules.gd`, `assets/words/class_melds.json`. A melded word does both its words' work at 3/4, then its own line.
  These 210 have NO owner: anyone who has both words may meld them, so `may`, `problem` and `lays` are not copied.

## Where else a new meld must be told
`words.gd` (`data`, `meld_of`, `meld_problem`, `NO_MELD`, `resolve`), `hud.gd`, `loot.gd` (four places), `inventory.gd` (two), `runes_carved.gd`, `fx.gd` (two), the Lexicon,
`attack_names.gd` (`FRONT`, `PAIRS`), `assets/attacks/words.json` (`tools/materials_table.py` counts 31 words and 378 melds and must be told of the six first),
`src/art/runes_today.ts`, `src/art/runes_signs.ts`, `tools/runes_carved_add.py`, `tools/runes_signs_cells.ts`.
`NO_MELD` holds `finisher` and the six: they leave it only with the switch on and the melds there.

## Checks
- `godot --headless --path godot --fixed-fps 30 -- --only=herowords --herowords=1 --part=rules --who=warrior` (also `front, behind, spare, foe, floor`; `--part=pics` needs a screen).
  Use floor 2, where enemies are sure to be: on floor 15 none came, and the check called that right. A hero with no result counts as wrong.
- A hero who stands still is hit harder and harder (`portal_run.gd`): the check must make him count as moving, or anything that gives damage back measures too strong.
- `python3 tools/meld_names_check.py`, `python3 tools/say_what_happens.py`, `--only=noit --part=says`. The text rules forbid "double".

## Known and open
- The rules check after main came in: Warrior, Brawler and Mage, 36 of 36 each. The other nine heroes passed before it and were not run again. The measures are from before it too.
- Done since: Duelist is Masterful (with the switch on), the page has the new lash, all twelve heroes 36 of 36 after main came in (6b82ac4d2).
- The six, no word = 1.0: Lurking 1.20, Defiant 1.24, Dueling 1.46, Ruthless 1.47, Vengeful 1.73, Unholy 1.83; beside them Power 1.73, Flame 2.33.
- `--only=nowords` with the switch off, after main came in: its nine lines OK (the run was ended by its time limit after the ninth). It needs a screen and the app flag `--asapp=Android`.
