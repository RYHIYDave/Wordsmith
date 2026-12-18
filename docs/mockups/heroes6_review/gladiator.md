THE GLADIATOR PASSES EVERY RULE at 03507f3dc
THE GLADIATOR FAILS at b47618b33: 2 faults (a second fault added after the dispatcher's note)

## b47618b33, a second fault

2. **Standing, facing you, f37 (the sweep after the salute):** at the end of his sword arm, the fist and the blade (pointing at the
   eye in that frame) draw as a checkered patch. Light and dark pixels alternate, about 5 by 6 at the game's size, with a thin cyan
   line through it. It reads as neither a fist nor a blade (gladiator/b476/b476_front37.png at ten times, with f36 and f38 beside
   it). I passed f37 from in front as "a flourish" at three times and did not see it; the dispatcher did, and I confirm it.
   - I searched every frame of standing, running, the tap and the hold, both views, by measure, for blocks of light and dark
     pixels alternating, then looked at each hit at ten times (checker_others.png).
   - No other fist or blade draws so. The hits were the cyan edge of a blade (tap facing you, f24), the hold's ring of steel,
     which is dithered light on purpose (f17 to f19, both views), and edge pixels round the shield and straw men (hold f21 and f26).
THE GLADIATOR FAILS at 720ea69d6: 1 fault (corrected: I first wrote PASSES)

## 720ea69d6, corrected

My verdict above missed one fault, found by the dispatcher and now seen by me. I looked at standing from behind only in the
settled guard frames (0, 8, 56, 64, 80, 88) and not in the in-betweens.
- **The fault:** standing, from behind, f36 and f37 (the sword brought down from the salute) and f59 to f62 (rising from the low
  rest back to the guard). The banded sleeve lies across the lower middle of his back with the elbow by his spine, as in the old
  guard. In f37 it makes a V: shoulder right, elbow left, fist right (gladiator/720e/stand_back_between.png, f34 to f38 and f58
  to f63).
- The settled poses either side are right.
- My verdict stands for the run, the tap, the hold and the guard frames.
THE GLADIATOR FAILS at f4eab2e07: 3 faults

# The Gladiator: standing, running and the hold (the second check, review/heroes6-a)

Branch design/heroes6-gladiator-arms at f4eab2e07 (0b2853461 the new guard arm, f4eab2e07 the hold rebuilt on it). The tap is
not judged here, at the dispatcher's word. How I looked: every frame cut from the maker's every-frame sheets (three times; the
art sits on the sheet's grid exactly), brought back to the game's pixels, each view alone. Close-ups at five to eight times are
in gladiator/f4ea/. The maker's clipping_8x.png was not relied on. The hold at 8e6b553cc was set beside it: measured pixel by
pixel, only f0 to f3 and f55 to f59 changed, in both views; every other frame is the approved one.

## 1. The guard arm (standing and running)

- **From in front: PASS.** The sword arm hangs down at his side with the elbow at his belt, no higher than the bottom of his
  ribs, and no wing, in every guard frame looked at (standing 0, 8, 56, 72, 88; running 0, 6, 12: front_x5.png).
- **From behind: FAIL** (fault 1).
  - The arm is one arm, unbroken, from the dark shoulder guard down to the fist on the hilt.
  - But its banded sleeve comes down and IN, across the lower middle of his back. Its elbow, the lowest and innermost point,
    sits over the top of his loincloth near his spine, and the fist is out at his right side.
  - It reads as an arm bent behind his back, not hanging at his side. A real arm hanging at his side, seen from behind and to
    his right, lies along the right edge of his back.
  - Seen in standing 0, 4, 8, 64, 72, 80 and 88 and running 0 to 15 (stand_back_x8.png, run_back_x8.png). In standing 56 (the
    sword brought down) it is clear of his back.
  - The maker's own look says the same (doubtful, NO). Doubtful, so counted.
- **The same man, the shield, the sword's aim, Movement 11:** as before. The shield is worn on his forearm, the blade aimed
  forward, and the stance is a guard a fighter stands in. PASS.

## 2. The hold

- **The shield: PASS.** It is a solid disc with its rim and dark board in every frame it shows of the turn and wind-down (f15 to
  f33 looked at, both views: hold_spin_front.png, hold_spin_back.png). It is never an empty ring.
- **The ring of steel: PASS.** It reads big at the game's own size, f15 to f19: a whole ring round him, white, then pale cyan,
  then cyan (hold_game.png).
- **The Brawler: PASS.** He stands clear, outside the ring.
- **The other rules** (the target ahead at the start and end, the big wind-up, the strike a flash, weight, feet, bones, glows
  cyan only, effects pixel art, real shapes): unchanged from the approved 8e6b553cc in f4 to f54. In f0 to f3 and f55 to f59
  only the guard arm changed, its pose as in his stance (fault 1).
- **Hands by the ruling:** fists round the hilt and the shield's grip, as approved. PASS.

## 3. The hold's arm against his body, by eye on my own crops, each view alone

| Stretch | Facing you | From behind | Verdict |
| --- | --- | --- | --- |
| Wind-up f1 to f7 | The arm across his belly before him: clear | The sword arm's banded sleeve lies across the middle of his back, from the shoulder guard down to the centre of his back by the loincloth. It reads as an arm laid on his back, not wrapped before him to his left hip | **FAIL** (fault 2) |
| The cut f10 to f14 | The arm thrown out, clear | The sleeve along his right side, at the edge of his back: an arm at his side | **PASS** |
| Wind-down f30 to f36 | The arm before him, clear | As in his stance: the sleeve across the lower middle of his back, its elbow by his spine | **FAIL** (fault 3) |

(hold_windup_*.png, hold_cut_*.png, hold_winddown_*.png.) I see it, so it is a fault whatever the measure. f4 to f7 and f30 to
f36 are the approved 8e6b553cc frames, unchanged: the fault was in them before this commit too.

## 4. The clipping look, the rest

The shoulders and shoulder guards, the shield arm and shield against body and helm, belt, kilt and thighs, the crest against
shield and sword, and the hands and what they hold: PASS in every frame looked at, both views.

## 5. At the game's own size

From in front, standing, running and in the finisher, he looks right at a glance. From behind, the brown sleeve across his
back shows as a dark band on his back (faults 1 to 3).

## The faults

1. Standing (the guard) and running, from behind (standing 0 to 8 and 64 to 89, running every frame): the sword arm's sleeve
   comes in across the lower middle of his back, its elbow by his spine; it reads as bent behind his back, not hanging at his
   side.
2. The hold, wind-up f1 to f7, from behind: the sword arm laid across the middle of his back.
3. The hold, wind-down f30 to f36, from behind: the same as fault 1.

## 720ea69d6 (the guard arm carried down his side, the hold's wind-up coiled round his front)

How I looked: every frame of standing (90), running (18), the tap (37) and the hold (60), each view alone, cut from the
maker's every-frame sheets at the game's pixels. Set beside f4eab2e07 (standing, running, the hold) and 81f585aa6 (the tap).
Crops in gladiator/720e/ (f4eab2e07 on the left of each pair).

### My three faults of f4eab2e07

1. **Standing and running, from behind: MENDED.**
   - The sleeve hangs down the right edge of his back from the shoulder guard.
   - The forearm and fist go forward past his outline.
   - The middle of his back is bare skin and strap in every guard frame looked at (standing 0, 8, 64, 80, 88; running 0 to 16,
     every fourth: stand_back.png, run_back.png).
   - It reads as an arm hanging at his side.
2. **The hold's wind-up f1 to f7, from behind: MENDED.** The sword arm goes round his front and is hidden from behind. His back is
   bare (hold_back.png, 1, 4, 7).
3. **The hold's wind-down f30 to f36, from behind: MENDED.** The sleeve runs down the right edge of his back (30, 33, 36).

### From in front

The elbow is at his belt and the fist before his right hip, with no wing, standing, running and in the tap's and the hold's guard
frames (front.png, hold_front.png). The tap's drawn-back arm in f3 to f20 is no wing: the elbow is low at his side.

### The tap

- **f14 to f16 from behind** (tap_back_14_16.png, f13 to f17 at seven times): f15 reads as one arm, the shoulder guard, then the
  sleeve, the elbow and the forearm to the fist on the hilt. It is cocked back after the thrust, the near arm lying before his
  back as the dispatcher ruled. There is no dark strap across his back. The lace at the top of the sleeve eases in over f14 to
  f16, and nothing flickers frame to frame.
- **The blade's drawn length f16 to f21 from behind**, measured on the painted frames against 81f585aa6 (the longest span of the
  blade's steel pixels): 0.86, 0.91, 0.91, 0.82, 0.92 and 1.33 of the approved length. Every one is at least 80%. Facing you,
  0.92 to 1.08. PASS.
- **The rest by eye, every frame both views** (tap_back_all.png, tap_front_all.png): the guard and the thrust read as before,
  aimed dead ahead at the straw man.
  - The tap differs from 81f585aa6 in every frame, 250 to 680 px, by the guard arm and the lifted arm, so it was judged by eye
    and not compared pixel for pixel.
  - Nothing passes through anything.

### The hold

- The cut f10 to f14 and the turn f15 to f34 are as I passed them.
- The shield is a solid disc, the ring reads big, and the Brawler stands clear.
- The maker's own measure still finds the upper arm meeting his chest where it crosses before him in the wind-up (f4 to f7).
  By eye on my own crops it shows in neither painted side: no cut-off limb, no merged outline, and nothing on his body that is
  not his arm. That is contact, by the dispatcher's ruling. PASS.

### At the game's own size

From in front and from behind, standing, running, the tap and the hold read at a glance: his back bare, the arm at his side.

## b47618b33 (standing: the in-betweens down from the salute, the low rest and the rise to the guard)

Judged by eye, as the dispatcher ruled; the elbow measure in the maker's first line was not used.

What I cut and looked at:
- Every standing frame, each view alone, from the maker's sheets at the game's pixels:
  - f30 to f73 at three times, both views (b476_back_30, b476_back_52, b476_front_30, b476_front_52.png);
  - f0 to f29 and f74 to f89, every third frame, at twice (b476_back_rest, b476_front_rest.png);
  - close-ups at six to seven times, from behind: f33 to f38 (b476_back_down8.png; 720ea69d6 in b476_back_down_old.png) and
    f46, 56, 58, 60, 62, 64 (b476_back_rise8.png).
- Running, the tap and the hold, compared pixel for pixel with 720ea69d6, both views, every frame.

Pixel for pixel against 720ea69d6: running, the tap and the hold are unchanged in both views (0 px in every frame). In standing,
only f34 to f44 and f54 to f72 changed, in both views.

### From behind

- **f38 to f55, the low rest:** the arm hangs straight down at his side, the sleeve at the right edge of his outline, the sword hand
  a little back by his hip and the blade out behind. It reads natural: a man resting his sword arm. PASS.
- **f56 to f66, the rise to the guard:** the upper arm hangs down under the shoulder, and the forearm comes up and forward to the fist
  at his right side. No V; the elbow is never over the middle of his back. PASS.
- **f36 and f37:** the arm comes down at his right side, and the blade sweeps out low to his right. PASS.
- **f34 and f35: FAIL** (the fault). The sword is brought down from the salute behind his head. The banded forearm crosses the
  upper middle of his back from an elbow by his spine, at shoulder-blade height, up to the fist at his right, and the blade lies
  across the back of his helmet and crest. It reads as an arm bent behind him. At 720ea69d6 the same frames had the arm up at his
  right side (b476_back_down_old.png). Doubtful, so counted.
- **The rest of the 90 frames:** as at 720ea69d6, unchanged, the guard frames passed there.

### From in front

- No wing in any frame. The elbow is low at his side through the rest and the rise.
- f37 to f39 is the sweep out and down, the arm straight out low to his right on the way to the rest. It reads as a flourish.
- f33 to f35, the blade passes before his helmet's face as the sword comes down from the salute: a salute. PASS.

### The clipping look on the changed frames (f34 to f44, f54 to f72), both views

Nothing passes through anything but what fault 1 names; the sleeve has its own edge against his body; the shield and helm are clear.

### The fault

1. Standing, from behind, f34 and f35: the sword arm crosses the upper middle of his back, the elbow by his spine, the blade laid
   over the back of his helmet: an arm bent behind his head.

## 03507f3dc (standing f34 to f37 mended: the blade clear of his helmet, the fist at f37)

What I cut and looked at, each frame alone, at the game's pixels:
- standing f30 to f38 from behind at five times (gladiator/0350/0350_back_30_38.png);
- the same frames facing you at four times (0350_front_30_38.png);
- f36 to f38 facing you at ten times (0350_front37.png);
- for the pixel-for-pixel claim, every frame of standing against b47618b33, and of running, the tap and the hold against
  720ea69d6, both views.

Pixel for pixel:
- Standing differs from b47618b33 only in f34 and f35 (both views) and f37 (facing you, 28 px).
- Running, the tap and the hold are unchanged from 720ea69d6, both views, every frame.

The maker's skipped commit f903a0c9c ("STANDING F37:") was not judged, at the dispatcher's word.

- **From behind, f30 to f38: PASS.**
  - The blade stands up to the right of his helmet in every frame and never lies over it or the crest. In f33 it leans a little
    back, still clear.
  - The sword arm comes down at his right side, the upper arm from the shoulder and the forearm up to the fist. It never crosses
    his upper back (f34 and f35 above all).
  - f36 to f38: the arm down his right side as before.
- **Facing you, f37: PASS.** One fist with its knuckles, and the blade's tip end-on as a short cyan line across it. No checker:
  it reads as a fist holding a blade pointed at the eye.
- **Facing you, f30 to f38: PASS.** No wing. The blade passes before his helmet's face as the sword comes down from the salute
  (f32 to f35), as a salute does. The sweep at f37 and f38 is a flourish out and down.
- **The clipping look on the changed frames, both views: PASS.** Nothing through anything; the sleeve has its own edge against his
  body; the blade is clear of helmet and crest.
