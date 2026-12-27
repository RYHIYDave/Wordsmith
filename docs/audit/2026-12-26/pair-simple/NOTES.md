# The lobster and the crane (floor 13): what one has to know to go on with them

They are the game's own since 26 December: `godot/scripts/anew.gd` DONE has "pair", so everything_on.gd turns on both switches with `newfights=done`: `PAIR_ANEW` (the fight) and `PAIR_ANEW_INTRO`
(the entrance). `--pairanew=0`, `--pairanewintro=0` turn either off again where the test switches are open; the old pair's pictures are out of the app (tools/old_files.py), not out of the repository.

## Files
- Painted by `src/art/`: lobster.ts, crane.ts (the solids), lobster_moves.ts, crane_moves.ts (the poses), pair_moves.ts (the lists), pair_kit.ts (tones), pair_entrance.ts, pair_yard.ts (baskets, tub).
- Baked by `npx tsx tools/pair_bake.ts [who=lb|cr] [cache=<dir>]` (four workers, five to eight minutes), then `godot --headless --path godot --import`; `tools/pair_yard_bake.ts`; after a change to either
  animal's build or stand `tools/pair_shadows.ts` (their shadows on the washing on the way there).
- Played by `godot/scripts/act2/pair/`: duet.gd (the whole fight), beast.gd, lobster.gd, crane.gd, yard.gd (washing, baskets, puddles), dents.gd (the paving pressed down where a blow landed), burst.gd (what flies);
  `boss_cines/scraper_anew.gd` (they come in); `millrace_anew.gd _light_one` (their pale short shades).
- Checked by `check_pair_simple.gd` (`--only=pairsimple --what=moves|held|stills|signs|anywhere|ends|entrance|halfway`), whole fights by `check_from_far.gd` (`--only=fromfar --boss=scraper --near=1|0 --cls=...`).

## What nobody else knows
- WHO WAITS (`_waits`, `_standoff`, `_good_spot`) decides how readable the fight is, more than any move. Three things made it a muddle: a landing place that was forgotten at once, so that she flew twice; her place
  beside him as he sidesteps to take aim; and that the lane behind him still counted as danger once he had flown. Choosing her place over the whole yard was tried twice: MORE flights, not fewer.
- The wind may begin only with the hero between the two, the stabs only where she is seen apart from him: else `_cannot()`, and they come a little later.
- The last one cannot fall before it has gone wild once (`rages_yet`, by the game's own `life_floor`). Their lives (`who_comes.gd` OF_TWO) were evened by trying.
- HE FALLS ON HIS SIDE, NEVER ON HIS BACK (the art rulebook, 26 December, rule 3), and on whichever of his two sides turns his belly and his legs to us: pair_moves.ts `fallOf` picks it for each of the eight
  views, so the lists `crash`, `back`, `right` and `die` have a pose of their own from half of them; duet.gd `_belly_way` lays his shadow on the same side. The list is still called `back`, the sound `on_back`.
- A BOSS CARRIES TWO RANDOM WORDS in the portal run. With Volatile the game lays its red disc where it dies (monster.gd, `perils.warn`), as at every boss's death; the films carry no words and do not show it.
- THE FINGER ROUND THE HERO'S WAIST is a picture of its own for each of the claw's (lists `f_lift`, `f_hold`), slimmer than the claw's own finger and always on our side: as thick as that, it hid him.
- WHOEVER HANGS IN THE CLAW is drawn before the one who holds him, from every side: his depth is set LAST in duet.gd `step` (`_run` sets every depth back) and by half a tile (his own place comes a picture later).
  From six of the eight sides it looks right without that. `--what=held` pictures all eight, held and dropping out.
- WHO FALLS LAST ALWAYS FALLS LYING OR STUCK (`rages_yet`), so an end begins from there: beast.gd `ends_from` (`--what=ends --down=1`).
- A DENT is the picture of the floor laid again sett by sett (dents.gd); it takes one copy of the screen while it is there, as the trembling stones do (room_signs.gd). Straw and earth do not break: told by their colour.
- Film takes: a seed repeats itself for about 20 s; after that every take is another fight, with the same seed too. Send four, take the best. A take without pictures is not the same fight.
- The checks' hand has the Gunslinger, but not her strength (12 to 21 a second against the Ranger's 108): her fights there say nothing.

## Tools beside this file (`PAIR_TMP=<dir>`)
`tools/both.sh` whole fights from both distances and their numbers; `tools/seeds.sh` the films' fights without pictures; `tools/takes.sh <tag> "pair:23:0.62:whirls=3 pair-far:21:0.65"` films, four at a time, eight minutes;
`tools/table.py <run.log>` the moves second by second; `tools/every.py`, `tools/two.py` pages of a film.
