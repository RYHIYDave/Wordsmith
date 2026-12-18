# The Cannoneer: every rule, every film (18 Dec 2026)

The films checked: his **standing** (90 frames), **walking** (28) and **running** (20), each **facing you** and **facing
away**, as drawn now, 1.45 times bigger (branch `design/heroes6-cannoneer-bigger`). Every frame was painted by his own film
tool (`tools/heroes6_cannoneer_idle.ts`) and every one was **looked at** on sheets at three times the game's size
(`every_frame/`), the doubtful ones at 6 to 12 times (`closeups/`), and the films at the game's own size beside the Brawler.
Then **measured**: `tools/heroes6_cannoneer_clip.ts` (what passes through what), `tools/heroes6_cannoneer_checks.ts` (his
grip, his feet), and the measures written below.

**Verdict: every rule passes on all six (three films, two views), but one line that I answer rather than mend: 3 measured
pixels in the run (Heroes 6, below).** If that line is held a FAIL, the running film is a FAIL and is not to be shown.

| Rule | Standing | Walking | Running | How it was checked |
| --- | --- | --- | --- | --- |
| Pixels 1: crisp, no half pixels | PASS | PASS | PASS | Measured, every frame: the only alpha values are 0, 110 (the cyan edge) and 255. |
| Pixels 4: light from the upper left, three tones a material | PASS | PASS | PASS | Looked at every frame. The painter lights each stuff in its own tones from the upper left. |
| Pixels 5: no black outlines; indigo seam; one-pixel cyan edge | PASS | PASS | PASS | Measured: the edge is #22d0e0 in every frame. No near-black pixel lies on his outline in any frame (0 of them); the near-black inside him is the darkest tone of his boots, beard and the gun's iron and bore. |
| Pixels 7: a soft shadow | PASS | PASS | PASS | Looked at the game-size films: a soft dark oval under him on floor 1. |
| Colour 3 / pillar 4: only cyan glows | PASS | PASS | PASS | Measured: no pink or gold pixel in any frame. His smoke is the friend's cyan; the gun's bands are dull bronze, not a glow. |
| Heroes 1: a body of his own; the head a third big | PASS | PASS | PASS | Looked at: a barrel of a dockhand, unlike the Brawler; his head as built. The biggest hero now: 106 tall, 71 wide (`cannoneer_lineup.png`). |
| Heroes 2: bold shapes, few small marks | PASS | PASS | PASS | Looked at, at the game's size: cap, vest, cannon read at a glance; the small marks are on his face and the tattoo. |
| Heroes 5: cloth moves | not in these films | not in these films | not in these films | His vest and trousers are close; nothing loose to flap. |
| Heroes 6: clean bodies | PASS | PASS | **PASS, answered** | Measured every frame: skin through the vest 0; a hole in the vest 0; arm into the trunk 0.00; arm into the head 0.00; the gun into him 0.00; legs clear of the gun (2.1 / 4.3 / 2.6). Vest adrift: 0, 0, and **3 px in the run** (1 px in each of frames 2, 3 and 12, facing you): see below. |
| Heroes 7: truly turned | PASS | PASS | PASS | Looked at every frame facing away: the figure is turned for real (90 degrees), the cannon in the same hands, the light still from the upper left. |
| Movement 1: weight; a landing sinks | PASS | PASS | PASS | Looked at: he sinks into his knees before the heave and dips after the slam; his walk rolls on his weight; the run's hips drop on each landing. No blow is struck in these films. |
| Movement 3: wind-up and follow-through | not in these films | | | No attack. His standing heave winds down into his knees first and settles after the slam. |
| Movement 4: loose things follow | PASS | not in this film | not in this film | Looked at: his smoke trails, rolls up and thins. Nothing else of him is loose. |
| Movement 5: slick, nothing jerks or jumps; the loop | PASS | PASS | PASS | Measured, the muzzle on the screen frame to frame (game pixels): before the mend the heave leapt 13.1 in one frame (45 to 46), 4.2 beyond the frames either side (the second check's fault 2); now the fastest step is the slam, smooth (7.9, 10.1, 9.9), and no step stands more than 1.7 beyond its neighbours. Each loop's seam (last frame to first) changes no more pixels than the film's own frames do (standing 493 against a mean of 1000; walking 1454 against 1687; running 3156 against 2447 and a most of 3121). |
| Movement 6: alive when still | PASS | | | Looked at: three hard breaths, his weight shifting foot to foot, and two habits (the heave and slam with smoke, the neck crack). |
| Movement 8: feet grip the floor | PASS | PASS | PASS | Measured (`heroes6_cannoneer_checks.ts`): a planted foot slides at most 0.11 (walk) and 0.17 (run) of his length a frame, 0.16 and 0.25 game pixels drawn 1.45 times bigger; standing, each heel and ball moves 0.000 on the floor and never lifts, over all 90 frames; nothing sinks below the floor (lowest point 0.00). |
| Movement 9: big wind-up, lightning strike | not in these films | | | No attack. |
| Movement 10: real fists and wrists; arms bend the real way, never stretch | PASS | PASS | PASS | Looked at: his fists have knuckles, a thumb over the grip, the spade grip and the loop seen through them. Measured every frame: his right fist places the gun (it cannot slide); his left fist is at most 0.28 off the loop it holds (0.15 by its hold); upper arms, forearms, thighs and shins keep their length to 0.000; elbows bend 25 to 125 degrees and knees 10 to 130, never backwards. |
| Animations 1: as big and wild as it will go | PASS | PASS | PASS | Looked at: the heave is a full drop into his knees and the slam knocks smoke out of the bore; the run is a charging bull. No attack yet. |
| Animations 3: wild in his own way | PASS | | | His way is the cannon's smoke, cyan, out of the bore. |
| Animations 5: power you can see | PASS | | | The slam knocks a burst of cyan smoke from the bore; a thin wisp rises from it as he breathes. |
| Animations 8: effects are pixel art too | PASS | | | Looked at every frame: round puffs lit from the upper left, crisp edges. Mended today: drawn bigger, the fading puffs broke into scattered specks (standing, frames 79 to 82, both views); now a puff goes whole before it is a speck. |
| Made and approved 6: looked at as a phone shows it | PASS | PASS | PASS | Looked at the films at the game's own size, one game pixel to one. |
| Made and approved 7: the whole review | PASS | PASS | PASS | Every frame, both views, on the sheets in `every_frame/`, and measured as above. |
| Made and approved 9: real shapes | PASS | PASS | PASS | One sculpted body: shoulders grow into arms, a jaw, knuckles, the swell of muscle. The strap over his shoulder from behind is answered below. |
| Made and approved 10: beside the Brawler, at the game's size | PASS | PASS | PASS | Looked at the game-size films beside the Brawler: the same grain, painted the same way; bigger, as asked. |
| Made and approved 11: a real action, named; key poses; hard limits measured; looked at by its maker | PASS | PASS | PASS | Real actions: a dockhand breathing hard under a load, heaving it up and slamming it down, cracking his neck; a rolling dockhand's walk; a charging run. Named key poses (`HEFT` in `cannoneer_moves.ts`: drops into his knees, heaves, holds, slams, settles, cracks his neck). Hard limits measured, as above. Looked at at large size and at the game's size. |

## Answered, not mended

**Heroes 6, the run, 3 px.** In running frames 2, 3 and 12, facing you, one pixel of the vest's back shows at his outline
just past his near shoulder, cut off from the rest of the vest by the shoulder's own ink line (close-up:
`closeups/run_front_frames_2_3_12_one_pixel_of_vest_past_the_shoulder.png`). It is the back of the vest seen past the
shoulder as he leans into the run, not cloth through skin: nothing passes through anything there (every measure of
passing through reads 0). I tried to take it off: a notch in the back neckline (it opens a hole in the vest from behind,
up to 2,523 px), larger armholes (no change), thinner straps (bare skin shows through the vest). Each made it worse, so
it is left. The second check counts it a fault "because it is measured"; I count it, and answer it here.

**Made and approved 9, standing facing away.** At the root of his right arm a light patch of the vest is inked off from
the stripes below it (close-up: `closeups/idle_back_frame_0_the_strap_over_his_shoulder.png`). It is the vest's strap
rising over his shoulder in front of his upper back seen behind it: one piece with the vest (the parts painting shows no
separate solid), its ink the painter's fold line. Shortening the strap changed nothing, so it is the shoulder's shape,
not a ball added on.
