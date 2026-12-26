# The lobster and the crane (floor 13): where the work stands, 26 December, 16:15 UTC

Branch art/pair-simple, code as of 9b1cb9c6a. Switch `--newfights=pair` (or `--pairanew=1 --pairanewintro=1`), off by default; off, floor 13 is as it was.

## What stands
- Both animals (eight true sides), the whole fight (eight moves, two wild ends, both deaths), the new entrance (8.9 s), the shadows on the washing on the way there.
- Their own sounds: 78 made files, `godot/assets/sound/pair_*.mp3`, by the names in `act2/pair/duet.gd`. Nothing borrowed is left in the fight itself.
- Two films, each one uncut run of exactly this code, no script error, all eight moves in both:
  - `they_fight_near.mp4`: the Warrior up close, 78 s with the entrance; struck 4 times, worst 27 of 100, no fall, no flask. She falls first, he goes wild. -17.1 LUFS, peak -3.2 dB.
  - `they_fight_far.mp4`: the Ranger from far, 83 s; struck 7 times, worst 29, no fall, no flask. He falls first, she goes wild. -17.2 LUFS, peak -4.1 dB.
  - NOT DONE with them: played from end to end with the ear; looked at only as a picture every 1.2 s.
- Near, in seconds of the film: 9.6 snap, 11.5 dive, 16.0 shot, 19.2 on his back, 22.1 smash, 25.1 stabs, 28.1 her beak is stuck, 31.2 she drops him, 39.0 wind, 41.8 he has him, 42.8 he swipes, 43.3 her beak is in
  his claw, 47.3 snap, 49.6 dive, 53.7 she falls, 56.6 two shots, 61.0 on his back, 64.0 snap, 66.4 three smashes, 70.3 he falls.
- Far: 9.6 snap, 11.6 dive, 16.0 shot, 19.0 on his back, 21.9 wind, 23.8 he has him, 24.8 he swipes, 25.7 her beak is in his claw, 29.7 smash, 32.6 stabs, 35.2 stuck, 38.1 she drops him, 45.9 snap, 47.8 dive, 52.2 shot,
  54.8 on his back, 57.8 stabs, 60.3 stuck, 63.2 smash, 64.5 he falls, 67.3 three dives, 76.1 her beak is stuck, 76.7 she falls. (The last seconds after a hit run slower in the film than on the fight's clock.)

## Wanted since the stills, and NOT yet in these two films (read only after they were made): first of all
| wanted | how it stands in the code |
|---|---|
| at most four baskets, at the rim; in them cloth: two or three large folds, a sleeve over the edge, one blue or red piece; one flies apart whenever he shoots through | six (`yard.gd _set_up`), white lumps in them; they fly apart when hit |
| her wings in every great move: both open and high before the stabs; folded like a spear in the dive, both snap open as the beak goes in; wild, they hardly close; seen from in front never still with shut wings longer than a second | dive: so. Stabs: nearly shut before the first two (`crane_moves.ts stabs`, open 0.12, 0.16), 0.62 before the third. Waiting: shut, and since she waits calmly she stands so for seconds: a slow half-open stretch is wanted there, not more flying |
| where a blow landed: the same stones that trembled, pressed down, tilted, cracked, dark only in the gaps, a few large pieces thrown out | still a dark patch with pale squares (`_scar`) |
| the wind has a shape: two or three curved fronts of dust and straw from her wings to him, the puddles shiver one after another, the washing goes up with it | straws and dust, the washing goes up; no fronts, no puddles |
| the hero in the claw: the camera 15 of 100 closer, he hangs on the side turned to us, over the finger, his cyan edge whole, his legs kick, at every swipe the claw gives way a little | he lies between the fingers; the camera never goes closer than 1.0 (`_see`) |
| no white star where the claw shuts: chips of stone and a spark or two | a star of rays (`burst.gd sparks`) |
| she stands before hedge or paving, not before the cream sheets; the three sheets of the ring gone after his first two shots | she chooses so where she can (`_pale`); the sheets go only when something strikes them, one or two hang to the end |
| dropped, he lands flat on his belly, legs splayed, bounces once, needs a good second to get up | so (`lobster_moves.ts crater`: flat for 1.5 s, up at 2.5) |
| no nearly black lines round them or between their parts: counted with outlines.py, at most 8; a darker tone of the part's own instead (`parted`, src/art/parting.ts) | not counted, not done: both animals would be baked again |
| the dead lie flat, a shade under the whole of them, no leg in the air | the shade is there; he lies on his back with his legs up, she with one wing up |
| dust, spray, feathers drawn, no round puffs | drawn; to be looked at once more, large |
| counted over a whole fight: how long each is out of the picture; all openings together 25 to 30 of 100 | not counted |

After that the films are made anew: what follows here is for the new ones.

## What is next
1. The three-word pages of both films (a picture every two seconds: `tools/two.py <film> <captions.txt> <out.jpg>`), and the page of each striking move at half its warning
   (`--only=pairsimple --what=halfway`). Whatever cannot be said in three words is mended first.
2. The measures with this code: the never-dodging hand was stopped at 8 of 18 fights; `tools/pair_deadly.sh <dir> new`, `--what=signs` (two seeds, 40 tries) and `--what=anywhere` (one seed) are still to be run again.
   Their last results are from before 14:00: every sign as shown, every scene ends and leaves both standing. Since then who waits where, from where he shoots and she stabs, their lives and the sounds have changed; no blow and no sign.
3. One fight of the old pair with the switch off, once more; then the report "THE PAIR, SIMPLE: THEY FIGHT" with its table.

## Numbers so far, this code
- Middling hand: near 12 fights, mean 59 s (Warrior 64 64 72, Brawler 56 69 72, Mage 57 60 49, Ranger 45 43 56), 1 fall, 4 flasks; far 6 fights, mean 68 s, no fall, no flask; worst blow 29 of 100.
  Begun / struck: near snap 24/4, smash 16/4, shot 18/3, stabs 13/12, dive 23/13, claw 9/3, drop 10/3; far snap 12/7, smash 9/0, shot 12/1, stabs 9/5, dive 13/7, claw 5/3, drop 6/1.
- Never dodging, the 8 fights that were through: near 60 s, far 66 s, no fall, 2 flasks; near snap 12/7, smash 6/5, shot 9/8, stabs 6/6, dive 12/10, claw 4/3, drop 6/5.
- Life beside the old pair's, for the Warrior: he 1.39 times, she 0.92 times. In 28 fights he fell first in 12, she in 16.
- She flew 7.5 times a fight while it was not her turn; now 2 to 4 for most hands, 6 to 8 for one who runs after her. The two pictures lie over each other in 8 of 100.
- Long openings every 9.5 to 10.5 s in the films (8 were asked); snap and stabs are 31 to 33 of 100 of all moves.

## What nobody else knows
- WHO WAITS (`_waits`, `_standoff`, `_good_spot`) decides how readable the fight is, more than any move. Three things made it a muddle: a landing place that was forgotten at once, so that she flew twice; her place beside
  him as he sidesteps to take aim (up to three tiles); and that the lane behind him still counted as danger once he had flown. Choosing her place far from everything over the whole yard was tried twice: MORE flights, not fewer.
- The wind may begin only with the hero between the two, the stabs only where she is seen apart from him: else `_cannot()`, and they come a little later.
- The last one cannot fall before it has gone wild once (`rages_yet`, by the game's own `life_floor`). Their lives (`who_comes.gd` OF_TWO) were evened by trying: calmer waiting shifts them again, look at who falls first.
- Film takes: a seed repeats itself up to about 50 s; how quick the hand is changes more than the seed. With `--react=0.6` the far hero escapes the claw in every take, with 0.65 he is caught. A take without pictures is not the same fight.
- The checks' hero stands still at the gear page if a word drops while the second one lives: the check clears `loot.offer`. The game itself does the same with the old pair.
- `tools/pair_shadows.ts` writes the shadows on the washing: after a change to either animal's build run it again.
- A new sound file needs `godot --headless --path godot --import` once (half a minute).

## Sounds still wanted (name: moment, length)
in_jump: water jumps in the washing tub, twice, with her second and third clap, 0.3 s (the only borrowed one). in_tock: her beak set on the shell of his claw, a hollow knock, 0.4 s (now `tap`). in_over: a claw laid over
the tub's rim, wood under shell, twice, 0.4 s (now `clack`). in_creaks: the staves bend before they burst, 1 s (now `rears`). in_shakes: he shakes the water off, 0.6 s (now silent). rustle: a hero's blow in her feathers, 0.2 s
(now an owl's).

## Weak
He is hidden in part behind the washing in the far film's claw scene (23 to 28 s). From far the smash struck the middling hand in 0 of 9 and the shot in 1 of 12: too seldom (one in eight is wanted). From straight before and behind the crane is narrow. Not tried on a phone, nor with the six newer heroes.

## Tools beside this file (`PAIR_TMP=<dir>`)
`tools/both.sh` whole fights from both distances and their numbers; `tools/seeds.sh` the films' fights without pictures; `tools/takes.sh <tag> "pair:2:0.6 pair-far:17:0.65"` films, four at a time, eight minutes;
`tools/table.py <run.log>` the moves second by second; `tools/every.py`, `tools/two.py` pages of a film.
