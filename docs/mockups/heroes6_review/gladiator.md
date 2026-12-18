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
