# The measure for attacks

Seven blows filmed in the game as it is on `main` (0a446b77), at phone size (1266x585, touch), 30 frames a second. Each blow
lands on a real target: the heroes' blows on a skeleton, the monsters' blows on the hero. Everything the game does at the hit is
left in. The films and strips are in `docs/art/measure/`:

- `<blow>_1x.gif`: the game's own size.
- `<blow>_2x.gif`: twice that size.
- `<blow>_strip.png`: every frame from the start of the wind-up to the end of the recovery, numbered above each picture.

The GIFs have no labels and hold for 1 s on their last frame. How the films are made: `godot/scripts/film_measure.gd`
(`--only=measurefilm --part=<wave|strike|smash|punch3|brute|carve|rough>`).

How to read the numbers:

- Frames are counted at 30 a second from the frame the blow starts (the tap, or the move begun).
- Heights are the struck or striking figure's standing height: hero about 38 game px, skeleton about 35, troll brute about 50,
  the Foreman about 72.
- **(f)** means read from the frames by eye, about ±2 game px or ±1 frame.
- **(c)** means taken from the code.
- **(log)** means the game's own state, logged at every frame of the film.
- The hold is in seconds. While it lasts the game runs at 6% speed (`fx.gd` HOLD_PACE 0.06). In a film the hold shows as one or
  two frames.

| Blow | Wind-up | Wind-up travel | Strike | Smear / trail | Burst where it lands | Hold | Screen kick | Struck figure thrown, flash | What flies off | Follow-through |
|---|---|---|---|---|---|---|---|---|---|---|
| **Mage's Wave** (tap) | 4 frames, staff raised (f) | crystal ~1.3 heights, hip to overhead (f) | 1 frame to let go, 4 frames for the wave to reach it 3 tiles off (f) | the crest, ~70 game px across (~1.9 heights) (f) | ~1.9 x 1.2 of her height, cyan arcs crawling for 8 frames, sparks to ~20 frames (f); flash 0.5 tile, 0.1 s (c) | none (log) | 1.8 when it is let go, none at the hit (log, c) | not thrown (log); the struck one does not flash, its arcs do | 10 violet sparks and a bolt off the struck; arcs crawl 0.11 s (c) | staff down in 5 frames; the wave folds and sprays for ~20 frames (f) |
| **Warrior's tap swing** | 7 frames, blade drawn up and back (f) | ~0.85 of his height (f) | 2 frames (f) | white-and-cyan crescent ~78 game px long (~2 heights), 8 frames (f) | ~0.6 of the struck's height (f); flash 0.6 tile, 0.11 s; ring 0.7 tile, 0.14 s (c) | 0.045 s (c, log) | 2.2 (c, log) | not thrown (log); white over it at the hit (f) | white slash, ring, debris (force 1.4) (c) | 15 frames, blade swung up over his shoulder (~0.9 height), then 9 to stand (f) |
| **Warrior's heaviest: warhammer Smash** | 10 frames, hammer low behind, then overhead (f) | ~1 height (f) | 1 frame, overhead to ground (f) | cyan arc ~1.2 heights tall, then a cyan ground sweep 6 frames (f) | white burst ~1.3 of his height, 5 frames (f); 22 stone chips, cracks 1.6 s (c) | 0.1 s (c, log) | 3.6 (c, log) | 7 game px (~0.2 of its height) (log); white over it (f) | stone chips and cracks (c) | 7 frames to stand (f) |
| **Brawler's 3 punches** (jab, cross, hook) | 11 / 12 / 13 frames (c); the fist barely moves (f) | ~0.15 of his height (f) | 1–2 frames each (c) | green after-image and crescent ~0.75 height, 4 frames (f; force 3–4 frames, c) | green crescent ~0.75 height (f) | none (log) | 1.8 (log) | the hook throws it 13 game px (~0.4 of its height) (log); no flash of its own (f) | dust puffs at his feet (f) | 28 / 28 / 32 frames each move (c); hits at frames 15, 44, 72 |
| **Troll brute's slam** (rampage) on the hero | 71 frames (c), two club swings first; then the club held up ~25 frames (f) | ~0.6 of its height, shoulder to overhead (f) | 2 frames (f) | white arc ~0.7 of its height, 2 frames (f) | sparks at the feet ~0.4 height; a ring of debris ~2.3 of its height across, ~20 frames (f) | none (log) | 3.1 (log: 3.0 for the slam plus the hurt kick, c) | hero not thrown (log); hero flashes red 0.15 s (c) | purple debris ring, sparks (f) | 22 frames (c) |
| **Foreman's carver's blow** (mallet on the chisel) | 24 frames (c: hit at 0.8 of 1.5 s) | ~0.6 of his height, waist to overhead (f) | 2 frames (f) | orange arc ~0.7 of his height, 3 frames (f) | sparks ~0.2 of his height at the chisel, flying to ~0.4, 8 frames (f) | 0.06 s (c, log) | 5 (c, log) | the stone, not the hero, is struck (log) | orange sparks and a stone chip; the block it carves stirs (f) | 21 frames (c: the move is 1.5 s) |
| **Foreman's heaviest on the hero** (roughing-out smash, third sweep) | the act is 3.0 s; the third sweep comes 25 frames after the second, its red ring showing from frame 50 (f, log) | ~0.6 of his height (f) | 2 frames (f) | gold arc ~0.75 of his height, 5 frames (f) | cracks across ~1.5 of his height; dust, ~25 frames (f) | 0.1 s (c, log; the first two sweeps 0.05) | 5 (c, log) | hero thrown 12 game px (~0.33 of his height) (log); hero flashes pink (f) | cracks, dust, stone (f) | 25 frames (f) |

## What makes each read as strong, and where it is weak

**The Mage's Wave.** The wind-up is short but big: the staff goes overhead with a white star on it. The wave is
wider than she is tall and crashes over the struck one in cyan arcs. The sparks keep on for half a second, so the hit is felt
after it is over. *Weak in the game today:* there is no hold and no kick at the hit (the only kick comes as she lets it go), so the
impact itself carries no weight, only light.

**The Warrior's tap swing.** It has a clear draw-back, a two-frame strike and a smear twice his height. The tiny hold (0.045 s) and
the 2.2 kick make it land. The follow-through carries the blade all the way over his shoulder. It reads as a full swing, not a poke.
*Weak:* the struck one is not thrown at all, so the force stops dead at the target.

**The Warrior's warhammer Smash.** It has the longest wind-up of the hero blows (10 frames, hammer overhead) and a one-frame
drop. A white burst wider than he is tall, the strongest hero hold (0.1 s), a 3.6 kick, stone chips and cracks make it the
heaviest hero blow in the game. *Weak:* none, though the struck one is thrown back only a little (0.2 of its height).

**The Brawler's 3 punches.** The rhythm (jab, cross, hook) and the green crescent give the third hit a little more reach, and the
hook throws the struck back. *Weak in the game today:* each punch has an 11–13 frame wind-up in which the fist barely moves, there
is no hold at any hit, and the kick is small (1.8). Even the third hit reads as a light tap, and 30 frames apart the three do not
read as a combo.

**The troll brute's slam.** The red ring grows on the floor for more than a second, the club is held overhead, and it lands in two
frames with a ring of debris twice its width. The warning makes it read as huge. *Weak in the game today:* there is no hold and the
hero is not thrown, so on the hero the slam feels like any other hit. On the phone the brute also stands over the hero and hides
the moment the club lands.

**The Foreman's carver's blow.** The mallet climbs slowly for 24 frames, then comes down in two frames on the chisel. A short hold
(0.06 s), the biggest kick in the game (5) and orange sparks off one small point make it read. Nothing is wasted: a slow lift, a
sharp drop, one bright spot. *Weak:* none.

**The Foreman's roughing-out smash, third sweep.** It has a ring that warns, a tall gold arc, a 0.1 s hold, the biggest kick (5),
the hero thrown a third of his height and flashing, and the ground cracking out wide. It is the full set. The first two sweeps
hold half as long, so the third is felt as the heaviest. *Weak:* none.

## Which blow is the measure for which kind of attack

- **A spell:** the Mage's Wave. Its size, its light and its lingering sparks, and the rulebook already names it ("The Wave is the
  measure"). A new spell should add what the Wave lacks: a hold and a kick at the hit.
- **A hero's quick hit:** the Warrior's tap swing. Draw-back, a two-frame strike, a smear twice the figure's height, a hold of
  about 0.045 s and a kick of about 2.
- **A hero's heavy blow:** the Warrior's warhammer Smash. A 10-frame wind-up overhead, a one-frame drop, a hold of 0.1 s, a kick
  of 3.6, the struck one thrown, things flying off.
- **A monster's heavy blow:** the Foreman's carver's blow, for how it moves: a slow lift, a two-frame drop, a short hold, a big
  kick, sparks off one point. Not the brute's slam, which today has no hold and no throw.
- **A boss's blow:** the Foreman's roughing-out smash, third sweep. A warning ring, a tall arc, a 0.1 s hold, a kick of 5, the
  hero thrown a third of his height and flashing, the ground cracking.

## The hit kit (behind a switch, off)

`godot/scripts/hit_kit.gd`, `ON` false; `--hitkit=1` turns it on for a run. Off, the game is as on main: the films of all four
blows made off and on main show the same holds, game pace, hit frames and movement, frame for frame. The brute's hurt kicks differ
by the damage roll, as two runs of main differ. The numbers below are the game's own log, read by the check
(`--only=hitkit --part=<wave|strike|punch3|brute> --hitkit=0|1`). The films are in `docs/art/measure/`: `kit_wave.gif`,
`kit_tap.gif`, `kit_punches.gif` and `kit_slam.gif` show the same start twice, "Today" above and "With the fix" below, at twice
the game's size. `kit_*_strip.png` shows the frames round each hit, off above on.

| Blow | Today: hold / kick / struck figure | With the fix: hold / kick / struck figure |
|---|---|---|
| Mage's Wave | none / none at the hit (1.8 at the cast) / not moved | 0.045 s / 2.2 at its first strike / rocked 3 px and back in 0.12 s |
| Warrior's tap | 0.045 s / 2.2 / not moved | 0.045 s / 2.2 / rocked 3 px and back in 0.12 s |
| Brawler's jab and cross | none / 1.8 or less / thrown 13 px | 0.045 s / 2.2 / thrown 13 px and rocked 3 px |
| Brawler's hook | none / 1.8 / thrown 13 px | 0.1 s / 3.6 / thrown 14 px, flashing white |
| Troll brute's slam on the hero | none / 3.8 (the hurt kick) / not thrown | 0.1 s / 4.6 (4, or the hurt kick if bigger) / thrown 7 px along it |

With it on, no hold begins within 0.3 s of the last, whatever lands, so quick taps and many targets cannot chain into a stutter.

**What feels worse with it on:** the holds cost a little time. The Brawler's row comes 1 and 2 frames later (its hits at frames
15, 45 and 74 instead of 15, 44 and 72), so a fight with many holds plays a touch slower. At the phone's own size the 3 px rock
is small and reads mostly as a jolt, not a push. Nothing is hidden by it. The slam's hold falls just as the hero turns red, so
the hit is easier to see, not harder. A Finisher burst was not filmed; its repeats are kept from holding by the 0.3 s rule only.
