# The Spellslinger (25-05): every film checked against the art rulebook

18 Dec 2026, branch `design/heroes6-moves-spellslinger`. Films checked: **standing** (78 frames), **the glide** (walking, 30),
**running** (14) and **the TAP** (42: one snap shot from the left wand, then one from the right). The reload, fan, roll,
being hit and falling were taken out of the folder: one move first (How art is made and approved 11).

## How it was checked

- **Looked at, every frame, from in front and from behind**, three times the game's size: `review_idle.png`,
  `review_walk.png`, `review_run.png` and `review_tap.png` (made by `../spellslinger_review.py`). Close-ups at five times
  of anything doubtful; the films at the game's size beside the Brawler (`*_game.gif`) for the phone's size.
- **Measured, every frame** (`limitsOf`, `clipsOf` and `gripOf` in `../spellslinger_idle.ts`, and the review script):
  - bones: each arm and leg bone's length against its length at rest;
  - elbows and knees: how far each bends, and whether a knee ever bends backward;
  - wrists: how far each wand turns off its forearm;
  - clipping: the wands against his trunk in its coat, his legs, the coat's tails, his head and his hat's brim; his
    forearms against his trunk and against each other;
  - feet: the most a foot slides while it is down;
  - pixels: half pixels (neither whole nor empty, but the edge of light), pink or gold pixels, and black pixels.
- The figure "from behind" is the same figure turned 90 degrees, as the Brawler's is (`TURN` in `src/art/brawler_art.ts`).
  `turntable_stand_glide.png` shows it turned 0, 23, 45, 68 and 90 degrees: one figure, the same pose.

## The table

| Rule | Standing | Glide | Running | Tap | How checked |
| --- | --- | --- | --- | --- | --- |
| Pixels 1, crisp, no half pixels | PASS | PASS | PASS | PASS | Measured, every frame: 0 half pixels, front and back. |
| Pixels 4, light from the upper left, three tones | PASS | PASS | PASS | PASS | Looked at every frame. |
| Pixels 5, no black outlines; indigo seam; one-pixel cyan edge | PASS | PASS | PASS | PASS | Measured: 0 black pixels. Looked at: the cyan edge all round, every frame. |
| Pixels 7, a soft shadow under him | PASS | PASS | PASS | PASS | Looked at every frame. (The straw man he shoots at has none: he is a prop for the film, not the hero.) |
| Colour 3 and pillar 4, only cyan glows | PASS | PASS | PASS | PASS | Measured, every frame: 0 pink or gold pixels. Every light is cyan. |
| Heroes 1, a body of his own; head a third bigger | PASS | PASS | PASS | PASS | Looked at, and beside the Brawler at the game's size. |
| Heroes 2, bold shapes | PASS | PASS | PASS | PASS | Looked at. |
| Heroes 5, cloth moves and settles | PASS | PASS | PASS | PASS | Looked at: the coat's tails sway with the step, stream in the run, are thrown forward by the shot and flung back by the kick. |
| Heroes 6, clean bodies | PASS | PASS | PASS (mended) | PASS | Measured, every frame: 0 clips. Looked at. Mended: running, from behind, frames 6 to 8, the arm that swung back lay along the coat and did not read (the second checker's fault 3); it now swings back past his hip, clear of the coat. |
| Heroes 7, truly turned | PASS | PASS | PASS | PASS | The second checker's faults 1 and 2, answered below: `turntable_stand_glide.png`. |
| Movement 1, weight | not an attack | PASS | PASS | PASS | Looked at. The tap: the hips and chest turn 32 degrees away on the wind-up and are thrown through on the strike, his weight sinks onto the back foot and is thrown onto the front. |
| Movement 3, wind-up and follow-through | not an attack | not an attack | not an attack | PASS | Looked at: wind-up frames 1 to 10, strike 11, follow-through 12 to 14, recover 15 to 22 (the left shot); the right's 16 to 42. |
| Movement 4, loose things follow and settle | PASS | PASS | PASS | PASS | Looked at. |
| Movement 5, slick, nothing jumps (in a film and where it loops) | PASS | PASS | PASS | PASS | Looked at every frame and where each loops. The tap's strike is one frame, as Movement 9 asks. |
| Movement 6, alive when still | PASS | not still | not still | not still | Looked at: he breathes, shifts his weight, whirls a wand and blows the smoke off it. |
| Movement 8, feet grip the floor | PASS | PASS | PASS | PASS | Measured: the most a foot slides while down is 0.023 units standing, 0.042 gliding, 0 running, 0 in the tap (a unit is about a pixel). |
| Movement 9, big wind-up, lightning strike | not an attack | not an attack | not an attack | PASS | Wind-up 0.31 s, the strike one frame (0.03 s) smeared along its arc, the wind-down 0.35 s. |
| Movement 10, bones never stretch | PASS | PASS | PASS | PASS | Measured, every frame: 0 stretch in any arm or leg bone. |
| Movement 10, joints bend the real way within real angles | PASS | PASS | PASS | PASS | Measured, every frame: elbows bend 19 to 124 degrees, knees 23 to 112; no knee ever bends backward. |
| Movement 10, the wand fixed in the fist, turning only at the wrist | PASS | PASS | PASS | PASS | The wand is fixed to the fist's own frame and turns only as the wrist does, capped at 62 degrees off the forearm. Measured: at most 56 standing, 44 gliding, 55 running, 54 in the tap. See the note on wrists below. |
| Movement 10, a hand with a palm, fingers and a thumb | PASS (see note) | PASS (see note) | PASS (see note) | PASS (see note) | Each fist is sculpted as a fist with a thumb over the grip and the grip through it. At the game's size it is three or four pixels across, as the Brawler's is. |
| Animations 1, as big, wild, kinetic and weighty as it will go | not an attack | not an attack | not an attack | PASS | Looked at critically: the whole body is thrown into each shot, with a smear, a muzzle flash, a ring of runes, a bolt with speed lines, a burst of sparks on the straw man and the straw man rocked back. |
| Animations 3, wild in his own way | PASS | PASS | PASS | PASS | Looked at: a gunslinger's dance; the shot thrown like a boxer's cross. |
| Animations 5, power you can see | PASS | PASS | PASS | PASS | Looked at: the wands' cyan runes, streams behind the muzzles as he runs, the flash and the bolt. |
| Animations 8, effects are pixel art | PASS | PASS | PASS | PASS | The sparks are sculpted and lit like the rest, crisp. Each has a soft cyan halo under it, as the game's friend's glow is (`AURA`). |
| Approval 6, looked at as a phone shows it | PASS | PASS | PASS | PASS | Looked at the `_game` films, at the game's size beside the Brawler. |
| Approval 7, the whole review, every frame, front and back | PASS | PASS | PASS | PASS | The four `review_*.png` sheets. |
| Approval 9, real shapes | PASS | PASS | PASS | PASS | Looked at. The straw man and the bursts are shaped as the things they are: no plain balls (the first burst on the straw man read as a ball, and was mended to a point and rays). |
| Approval 10, beside the Brawler at the game's size | PASS | PASS | PASS | PASS | The `_game` films. |
| Approval 11, a real action, real target, named key poses, limits measured, looked at critically | n/a | n/a | n/a | PASS | The tap: a gunslinger's snap shot thrown like a boxer's cross; the target is a straw man's chest; key poses READY, WIND-UP, STRIKE, IMPACT, FOLLOW-THROUGH, RECOVER (`tap2At`); limits as above. Looked at large and at the game's size; mended on the way: a fist hidden behind the hat at the wind-up (moved out to the side), a three-frame strike (now one), a shot aimed at the straw man's knees (moved to his chest), a bullet that read as beads (now a streak). |

**No FAIL is left.** Two points are left for another pair of eyes. Neither is counted as a fail.

## The second checker's faults (`review/heroes6-a`, `docs/mockups/heroes6_review/spellslinger.md`, at 4bbfe743a)

1. **Standing: facing you and from behind not the same pose (Heroes 7). Not a fault, I believe.** "From behind" is the same
   figure turned 90 degrees, as the Brawler's back view is. It shows him from his right side and behind, not straight from
   behind.
   - The near wand held up past his far shoulder in the cross stands by his hat seen from that side.
   - The far wand lies behind his chest.
   - `turntable_stand_glide.png` turns him round step by step: the same wand stays in the same fist all the way.
2. **Glide and run: the leading wand changes hands between the views (Heroes 7). Not a fault, I believe, for the same
   reason.** The left fist leads, out before him, in both views.
   - From 90 degrees it is seen past his chest on the far side; the right fist is at his hip, hidden behind his coat.
   - The turntable's second row shows it turning.
3. **Running, from behind, frames 6 and 7: a hand on the coat with no arm (Heroes 6). A fault, mended.** The fist swung
   back to his hip, its sleeve lying along the coat in the coat's own colour, so the arm did not read. Now the fist swings
   back past his hip as a runner's does, and the sleeve shows clear of the coat.
   - Every frame is looked at again in `review_run.png`.
   - Measured again: 0 clips, and the feet still do not slide.

Seen by the checker and not counted: his coat's hem carries pale cyan highlights, so he reads brighter than the Brawler.
Left as it is: cyan is the friend's colour, and the highlights are the edge of light and the coat's runes.

## Notes for another pair of eyes

- **Wrists.** Each wand is capped at 62 degrees off its forearm. The measure splits each turn into two parts, along the
  fist's two cross axes. One part reaches 56 degrees standing and 50 running. I could not settle which axis is the wrist's
  bend up and down (it may go to about 70) and which its bend to the side (only to about 20 to 30). If the 56 is to the side,
  it is more than a real wrist does. A close look at the fists of standing frames 1 to 28 is asked for.
- **Fingers.** At the game's size a fist is three or four pixels; the thumb and the grip through the fist show, the fingers
  as separate marks do not. The Brawler's are the same.
