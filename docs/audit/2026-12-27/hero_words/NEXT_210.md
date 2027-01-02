# The 210 melds of the six words and Finisher: how they are built, and how to check them

Everything here is behind the six words' switch (`--herowords=1`; off in the build). With the switch off none of it is read.

## One table
`melds210.tsv` (word, word, name, what it does) + `tools/hero_melds/rows.txt` (the same line as rules, its form behind an attack, and its text where the line is not true there)
-> `python3 tools/hero_melds/make.py` -> `godot/assets/words/hero_melds.json` (order, words with all their texts, colours, gear page, rules). Change those two files, never the json.
It refuses to write where a rule, a name, a text (`say_rules.json`), a colour or an id is wrong.

## In the code
- `hero_melds.gd`: the table's reader, and how it is told to words, HUD, loot, bag, title. `hero_melds_rules.gd`: the one reader of the rules (its head lists every event, condition and deed).
  `hero_words.gd`: the shared questions (near, alone, slowed or held, the wait, what is owed, the pools, Vengeance), which the `count` rules change.
- Told of the melds: `words.gd` (data, meld_of, meld_problem, resolve), `loot.gd`, `inventory.gd`, `hud.gd`, `title.gd`, `runes_carved.gd`, `foe_words.gd` (page), `attack_words.gd` (what the blow is made of:
  both its words' materials), `class_melds.gd` (Smoking goes into the Meldstone for anyone, for these melds alone). `attack_names.gd` needs nothing: a meld's own name is its form in front.
- The runes: `src/art/runes_signs.ts` `pair()` puts both words' signs side by side; then `tools/runes_carved_page.ts` and `tools/runes_carved_add.py` (and `tools/runes_signs_cells.ts` for the signs in the air).

## Decided
- A meld of Unholy whose line speaks of the pool leaves the pool in front of an attack too, and says so. Where the pool has no other work (Two-Horned, Steeping, Abyssal, Dripping, Trailing, Grisly,
  Unhallowed) enemies in that pool take 15% more damage, what the pool gives behind.
- Without a combo, "the last hit of the combo" is every third use. Hexing's melds stay with the owner of the Warlock (as all of Hexing's).
- Behind an attack some lines could not be true (Vengeance gives back at once, the Lurker has no six seconds): those have a line of their own there (`b:` and `bt:` in rows.txt).

## Checks (after `godot --headless --path godot --import`)
- `tools/hero_melds/play.sh <dir> [turn] [heroes]`: each meld on tap, hold and swipe and hold, in front and behind, by a hero in turn (1,260 uses; `turn` 1 to 11 gives each meld another hero).
- `--only=herowords --herowords=1 --part=meldcounts --who=warrior`: the melds that change a number, the number itself. `--part=meldbench`: made at the Meldstone, rune, colour, texts on the card.
- `tools/hero_melds/nums.sh <dir>` and `nums.py`: what each is worth beside seven melds of today.
- `python3 tools/say_what_happens.py`, and `--only=noit --part=says` with the switch on and off.

## Where it stands
- Played three times, each meld by another hero each time: 1,239 of 1,260 uses did their line in the last round, no script error. The 21 left read as the staging of the check, by what it prints; not each was run down alone (one use where the line wants
  two, a turret's shot before the case began, a pool over before its turn). One is the game's: the Gladiator's hold has no cooldown for Indignant to shorten.
- Numbers: `STRENGTH_210.md`. Changed from the first lines because of them: see `t:`, `ft:`, `bt:` in rows.txt (culls from 30 to 35%, healing lower, Shockwaves of 40%, Festering 3 doses, and so on).
- Texts: 0 fail with the switch on and off; none of the 840 new texts is cut off on the small panel. `runes210.png`: all the runes.
## Open
- The looks: a meld shows both its words' own looks and no look of its own. The runes are put together by the code from the two words' signs, not drawn one by one.
- Measured by the Warrior alone; the other heroes' numbers, a whole floor with a meld, and two melds on one attack were not tried.
- Found in today's game, not touched: Reaping's "reduce all cooldowns" (`hero.gd cool_by`) changes nothing for any hero but the Warrior (the others keep their waits in `kit.cd`). These melds' own souls do.
- `--only=classmelds` says 4 of its 170 wrong, and did before this work (Charging and Hexing are held back now; the check is older).
