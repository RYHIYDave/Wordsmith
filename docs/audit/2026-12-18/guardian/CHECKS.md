# The red troll redrawn (`guardian4`), and the loin-hide mend of the green troll and his leader (`brute4k`, `chief4k`)

18 Dec 2026, branch `fix/guardian-redraw`, off main's head 0a446b77f. The job: the monsters plan of 15 Dec, job 1a, at the owner's
picks “Yes, both (Recommended)” (15 Dec) and “The Guardian, as planned (Recommended)” (18 Dec). The Warden is not part of it.

## FORCE, judged first (19 Dec 2026, the dispatcher's brief after the second checker's look at 0db5fea1)

The owner's standing word, 10 Oct: “Put in the ruleset that I want animations as big and wild and kinetic and weighty as possible.  I’d rather it be a notch too high than a notch too low.”

Measured by `tools/guardian_force.py`, from the baked sheets as the game holds them, each figure facing you turned right, in the
sheets' own pixels; the share is of his own standing height. The same tool on all four. The second checker's numbers, taken
another way, in brackets where they differ.

| Measure | Today's Guardian | The live brute | 0db5fea1 | Now |
| --- | --- | --- | --- | --- |
| His standing height (px) | 77 (85) | 68 (81) | 95 (112) | 95 |
| Swing: the club's head over his head in the wind-up (px) | 21 | (22, his rampage's first swing) | 0 | **35** |
| Swing: the arc it sweeps, glowing pink to gold (px) | (a glowing arc) | (a white arc) | (a white smear) | **216, glowing the whole sweep** |
| Swing: where it lands, a flash and shock arc past him (px), held (frames) | none | none | none | **52 px, 3 frames, drawn over him: seen from all 4 sides** |
| Slam: wind-up, the club's rise over his standing top (share) | 0.86 | 0.72 (0.59) | 0.61 (0.5) | **0.89** |
| Slam: its burst past his own width (share) | 0.49 | 0.68 (0.78) | 0.64 (0.6) | **1.14** |
| Slam: held low after it lands (frames) | 0 | 7 | 1 (3) | **7** (the club buried 6, then heaved out) |
| Charge: the run's lean forward (share) | 0.17 (0.12) | 0.21 (0.07) | 0.17 (0.07) | **0.33**, dust at every step, speed lines |
| Charge: the stop's rock back (share) | 0.06 (0.2) | 0.07 (0.09) | 0.06 (0.09) | **0.35**, a skid spray of dust longer than he is |
| Death: the widest of its last frames (px), its bounce | 131, none | 143, a little | 210, a little | **258**, his chest bounces up off the floor and down again, a cloud of dust wider than he is long |

What changed, move by move (`art/brute2_moves.ts`, `art/brute2_art.ts`; for the red troll only, the green troll and his leader
pixel for pixel as they were):
- **Swing.** The club cocked up and back over his right shoulder, standing up behind him, its head 34 px over his head, his trunk
  turned away, his weight back; held trembling, his shoulders shaking. Whipped through in the same 2 frames along an arc glowing in
  his club's pink to gold the whole sweep, held a frame after. Where it lands, a flash and a shock arc about 60 across, held 3
  frames and drawn over him, so that it is seen from behind too. The follow-through flung wide and high out at his left (seen from
  behind), dragging him round, his left foot sliding in dust. The club never dropped: it comes back level across his front, then
  up onto his shoulder head first, his fist beside his head.
- **Slam.** He rises onto his toes and arches back, the club's head behind his head and high over it, straining; down in 2 frames;
  a ring of shock and dust wider than he is tall, stone thrown up, a flash of his club's fire, the floor's crack 2.4 times longer;
  the club buried and held, his weight on it; heaved out and swung back onto his shoulder.
- **Charge.** The wind-up's pawing throws more dust; the run leans a third of his height forward, his strides long and wide, dust at
  every step, speed lines streaming off him; at the stop, a skid with a spray of dust longer than he is, his body flung back over
  his heels.
- **Death.** His chest bounces up off the floor and slams down again; a cloud of dust wider than he is long, gone before the held
  last frame; the club lands and bounces as before.
- **His canvas** is bigger (380 by 330, from 280 by 250): the slam's raised club and its burst ran off the old one.

Where a rule and the size of a move pulled against each other, I kept the size:
- From behind turned right, in the swing's wind-up, the measure says his fist overlaps his head's outline by up to 3.5 px: looked
  at, the fist is low at his shoulder, beside his head, the club standing up behind it. By the ruling (beside his head is allowed),
  it passes. It is the price of the club's head 34 px over his head.

### On the hero (`--only=guardian2`, from the game's own run)

| | Today (switch off) | Redrawn (GUARDIAN_REDRAW on) |
| --- | --- | --- |
| Swing lands on the hero | his flash 0.15 s, the screen kicked 5.0 (his hurt's kick, at most 5: hero.gd hurt_by), no hold, not thrown | held 0.1 s, kicked 5, knocked 12 game px (went 12.0), flashing |
| Slam lands on the hero | his flash, kicked 4.27, no hold, not thrown | held 0.1 s, kicked 5, knocked 12 game px away from him (went 10.3: a wall stopped him); the ring and cracks left on the floor (perils.gd `ring`, MM.RING: 1.6 s) |
| Charge hits the hero | knocked aside by the charge's own knock | held 0.1 s, kicked 5, knocked 20 game px (went 21.3) |

The same calls the Foreman's third sweep uses (foreman.gd BLOWS "sweep3": held 0.1 s, kicked 5, knocked 0.6 tile = 12 game px):
`brute2.gd` FORCE and `landed`, called from `monster.gd` (the swing, the charge) and `perils.gd` (the slam's circle), only when
`forceful(m)`: GUARDIAN_REDRAW on and the troll drawn from `guardian4`. With the switch off, none of his blows answered so (the
check: landed 0 times).

### The bare test (every effect out: `swing_three_strengths_bare.gif`, `film_moves_bare.gif`)

The owner's word of 19 Dec: “If you added a freeze and a kick and a flash the censor swing would still look like shit”. So each blow
was looked at with every effect left out (`BR_BARE`: no arc, smear, after-image, speed lines, flash, shock arc, sparks, dust, crack;
in the swing's film no hold, kick or flash either; his club's burning bands kept, and the Brawler struck and thrown).

- **Swing**, mended for it: his weight now goes from far back in the wind-up (his hips 7 behind) to a deep lunge onto his front
  foot at the strike (7 before, sunk 7.5, his trunk driving through, turned 42 the other way), a held beat as it lands (0.633 s),
  then the follow-through dragging him round and the heave back. Bare, it reads as a blow from the body: cocked high, the whole
  trunk swinging through, the body carried after it. YES, at 1, 2 and 3.
- **Slam**: up on his toes, arched back, the club high behind him; his whole weight dropped into the blow; the club buried and held;
  heaved out. YES.
- **Charge**: the run leaning a third of his height, his strides long; the stop a skid, his body thrown back over his heels. YES.
- **Death**: the fall, full length, and the chest's bounce. YES; the bounce is the smallest of these to see bare.
- Today's Guardian in the films is as the game has him baked: his old drawing's own arc is part of his picture and cannot be taken
  out.

### The swing at three strengths (`swing_three_strengths.gif`)

1 is the swing above, the one baked. 2 and 3 are made only for the film (`gdSwing(k)`, `GD_STRENGTH`; `tools/guardian_strengths.ts`),
facing you and from behind, turned right:

| | 1 | 2 | 3 |
| --- | --- | --- | --- |
| The club's head over his head (px) | 35 | 50 | 62 |
| The glowing arc (px long) | 216 | 241 (and thicker) | 263 (thicker again) |
| The flash past him (px) | 52 | 82 | 113 (sparks, the floor cracked) |
| The hit held (frames) | 3 | 5 | 6 |
| On the hero: thrown, kicked, held | 12 game px, 5, 0.1 s | 18, 6, 0.1 s | 24, 7, 0.1 s |

All three are the same list's length and land on frame 19; the club stays in his right fist. In the film the blow lands on the
game's Brawler standing dead ahead, his flash, the screen's kick and the hold as the game does them.

## What was made

- **The red troll** (figure `guardian`, a champion Brute; floors 1 to 5 and 7 to 10) is redrawn from the new Brute's sculpture
  (`art/brute2_sculpt.ts` with `guard`):
  - the same beast, a third bigger (`GUARD_K` 1.33), flushed red;
  - a great spiked iron plate on his left shoulder and two iron bands round each forearm;
  - his club bound in two more iron bands, their edges burning in the enemy's pink-to-gold;
  - his right tusk broken short and a pale scar across his chest (the old drawing's own make, `art/monster_brute.ts`).
- **Four true paintings**, never mirrored. He has every list the old guardian has, on the game's own moments (`art/brute2_moves.ts`
  `GD_CLIPS`):

  | List | Frames | Pictures a second | How it is timed |
  | --- | --- | --- | --- |
  | stand | 15 | 10 | the rulebook's rate |
  | walk | 12 | 16 | the rulebook's rate; 2.2 tiles a second over his own size, so his feet grip |
  | `attack`, the slam | 35 | 30 | lands at 0.85 s |
  | `swing` | 35 | 30 | struck at 0.6 s |
  | `chargeWind` | 28 | 30 | 0.9 s |
  | `charge` | 6 | 30 | |
  | `chargeStop` | 31 | 30 | |
  | `die` | 22 | 20 | |

  The swing, slam and charge timings are `monster_moves.gd` "guardian". His rules and his blows' moments are not changed.
- **Baked** by `GUARD=1 tools/godot_bake_brute2.ts` into `godot/assets/monsters/guardian4.*`: 716 frames, 3 sheets, about 1000 KB of
  PNG.
- **The kilt mend** (`kiltTongues` and `beltAt` in `art/brute2_sculpt.ts`) replaces the green troll's and his leader's two stiff
  flaps of strips with a hide tied all round his waist. Mended again on 18 Dec, after the dispatcher's look from behind (the tongues
  showed only as a cluster at one hip, the rump bare, for they hung inside his rump's bulk):
  - the belt sits high on his hips, above the widest of his rump (higher behind, lower under his gut before), drawn tight on his
    skin and never inside it;
  - each of the twelve tongues hangs from the belt on the OUTSIDE of him. It is laid down him a step at a time: falling as it
    would, swung after his going, and pushed back out onto him wherever it would go into his skin (kept half a length off it) or
    into a leg (the legs' old measure, kept). So it lies on his rump and thighs and falls straight down where he bends away;
  - a tongue that would stand out more than 7 lengths from where it hangs, or cannot go on without going into him, ends there.

  Baked by `KILT=1` into `brute4k.*` and `chief4k.*`. The red troll always has it. The same make on all three.

## The second checker's two faults, mended (18 Dec, after 1d107baf)

1. **The swing's wind-up.** At 1d107baf, from away facing right, the club's head sat against the spiked plate. The first mend
   (24c5ab1b) coiled it behind his right shoulder. That pointed it at the eye from away facing right: a brown spiked disc on his
   back, no haft. From toward you facing left it stood bolt upright like a torch.
   - **The rule for a held pose:** a held weapon shows its length in all four sides, never within about 35 degrees of the line
     to the eye or of the line straight away from it.
   - **Now he winds up OUT TO HIS RIGHT** (`GD_COIL` in `art/brute2_moves.ts`): the club held out wide to his right at about
     shoulder height, his trunk wound round to his right, his head on the target, his weight back.
   - The four sides' end-on lines (measured): his right-front and right-back corners about 30 degrees up, his left-front and
     left-back corners about 30 degrees down. Pointed in them, the club would be seen end-on.
   - So the club points straight out to his right, 5 degrees behind and 5 degrees up: more than 40 degrees from every one of
     those lines. "A little behind and up", 12 and 15 degrees as asked, came within about 35 degrees of the away-facing-right
     line, and that side showed the club at only half its length. I kept as much behind-and-up as the rule leaves.
   - **Measured** (`tools/guardian_coil.ts`, frames 6 to 17): the club's drawn length from fist to the far end of its head, as a
     share of its longest in that side's swing, is at least:
     - toward R: 0.71
     - away R: 0.70
     - toward L: 0.74
     - away L: 0.85

     In those frames the club's head is never drawn over his trunk or head, and it is well clear of the plate (more than 50
     game pixels).
   - **His fist clear of his head, EVERY frame of the swing** (the dispatcher's looks at 9a007f72 and 722a49d8: from toward you
     facing left his fist sat on his brow like a cap through the wind-up, and again on his crown as the club came upright on its
     way back to his shoulder, frames 26 to 29).
     - The wind-up: his hand goes farther out to his right at about his shoulder's height (`GD_COIL`), and the lift begins at
       once, his fist out from his jaw by frame 2.
     - The strike's first frame (18): his fist comes round low, under his chin.
     - The recovery: no longer over his head. After the follow-through, the club lies out level to his left, his fist low at his
       hip. Then it swings back down across his front like a weight on a rope, and is hoisted up at his right side onto his
       shoulder, his fist beside his head, never over it. From frame 30 he settles into his standing carry, kept as it is.
     - His hand still turns no more than 60 degrees a frame (tests).
     - **The club goes onto his shoulder HEAD FIRST** (the dispatcher's look at a3b81a0e: from toward you facing left, frames 30
       to 32, his fist sat on top of his head at its upper left, above his ear, with the club standing straight up out of it).
       Now, as the fist comes up at his right side (28, 29), it stays out at his side and low, at his chest, well out from his
       head (`GD_SWING` keys 0.91 and 0.98 s), while the club's head falls back over his shoulder. Only when the club already
       leans back as in the carry (key 1.06 s) does the fist come in to the carry's place. The carry itself (frame 35, his
       standing and walking) is unchanged.
       - Judged by eye on each side's picture at 4x to 6x (`sheet_swing.png`; the clipping look's new place, below), frames 25
         to 35, all four sides: in no frame an upright club over a fist that touches or covers the top of his head, and the
         fist never across his eyes, snout or tusks. From toward you facing left: 29 to 31 the fist is low and out at his
         side, level with his chest; 32 and 33 it rises out beside his head, clear of it, the club leaning back over his
         shoulder; 34 it comes in beside his head as in the carry; 35 is the carry.
       - No measure was resized to pass this: the fist gap below is the same tool, same skull, as at a3b81a0e.
     - Measured (`tools/guardian_coil.ts`, `ALL=1` for every frame 2 to 35): the gap between his fist and his skull's outline,
       or between its top and his chin where it is lower. The least, over every frame 2 to 35:
       - toward R: 0.9 px
       - away R: -0.1 px
       - toward L: 3.6 px
       - away L: 3.2 px

       The two low ones are frame 35: his standing carry itself, the fist beside his head at his shoulder, kept unchanged as
       asked (it reads the same at frame 1). The dispatcher passed it by eye, so on this measure the skull's round is a little
       large for those two sides. Over frames 2 to 29, the swing itself, the least is 7.0, 8.1, 3.6 and 3.2.
     - Looked at each side alone at 5x: from toward you facing left the eye reads head, then forearm and its iron, then fist,
       then club in the wind-up. In the recovery the fist stays low and out at his side to frame 31, then rises beside his head
       into the carry.

   - The sweep from there runs as before: out to his right, through dead ahead, the follow-through to his left. From frame 18
     no key is changed. In the game the blow lands on frame 19, as before.
   - From toward you facing left the club now runs up and out to the left of the picture over his shoulder, wide of his head:
     not upright, and not the slam's club straight over his head.
   - **Nothing over his face, the whole swing** (the second checker's fault 3 at 24c5ab1b: at the strike's first frame, from toward
     you facing right, the club's head lay end-on over his eye and cheek). Measured over every frame of the swing in all four
     sides (`tools/guardian_face.ts`: any of the haft or head nearer the eye than his face and meeting it on the picture, wherever
     his face is turned to the eye): 0 frames. With the coil out to his right, the sweep crosses at chest height. One place still
     crossed: the recovery, frames 24 and 25 from toward you facing left, where the club rose up past his face. It now rises out
     to his left side first, wide of his face (a new key at 0.75 s, and the 0.78 s key moved out). His wrist still turns no more
     than 60 degrees a frame.
   - **Which frames of the swing changed:** since 24c5ab1b, the wind-up (2 to 19) and the follow-through and recovery (from 23 to
     the end, as he settles into his carry); 20 to 22, the blow and its first follow-through, are the same. The blow still lands
     on frame 19 in the game.
   - **Plain words in every picture he could see:** the sides are named "facing you, turned right", "from behind, turned right"
     and so on in the big film, the hands, the clipping sheet and the sheets; the moves by their plain names; no file names or
     version numbers.
2. **The death.**
   - **Where the club lies** (from toward you facing left it showed sticking up from behind his fallen body): behind his FEET, on
     his own line, its head furthest (`GD_DROP`). The four sides look along his corners, never along his line, so from every side
     it lies on the floor off to one side of him. I tried "straight out to his right" first: from toward you facing left that is
     his far side, and the club lay behind his body there. Floor shows between club and body from the frame it settles to the
     last, in all four sides, while he still stands and after he falls. To keep it so while he stands, his emptied right hand
     hangs before his thigh in those frames, not over where the club lies.
   - **Its fall** (the second checker's fault 5: one frame from his hand to the floor): it takes 5 frames (`GD_FALL`, all before
     he pitches over at frame 11):
     - frame 4: his fingers open on it;
     - frames 5 and 6: it slides back off his shoulder and drops, turning head-down in the air, out at his right side;
     - frame 7: its heavy head strikes the floor;
     - frame 8: the haft slaps down after it;
     - frame 9: one bounce;
     - frame 10: settled.

     It is seen in every side through its fall; from toward you facing left, his body covers it at frames 4 and 5, and it is
     seen from frame 6.
   - **Its dust** (the second checker's fault 4: left at the old landing place): one heavy puff where its head strikes, from
     frame 7, the same place in all four sides.

Rebaked (the swing and the death): `guardian4.json`, `guardian4-0.png`, `guardian4-1.png`, `guardian4-2.png` (their `.import` files kept), all lists as long
as before; `brute4k` and `chief4k` are untouched. Remade from them: `sheet_swing.png`, `sheet_die.png` and the other sheets,
`before_after.png`, `hands_8x.png` (each cell now named: move, frame, side, which fist), `clipping_8x.png` (new),
`film_moves_big.gif` (new) and `film_game.gif` (new). The old `film_switch_on.gif` and `film_switch_off.gif` are removed: they
showed the frames before these mends.

### The clipping look (`clipping_8x.png`, by eye, each painted side alone)

Each place, at eight times, is cut out round the piece in question (`tools/guardian_clipping.ts`). His death, with club and body
together, is at four times. Under each crop, the three questions: (1) anything through anything? (2) does it follow the body and
the limb? (3) any stray piece?

| Place | Frames (each in 4 sides) | Places | Pass |
| --- | --- | --- | --- |
| Belt and kilt tongues against rump, thighs, knees | stand 1, 8; walk 1, 4, 7, 10; charge run 1, 4 | 32 | 32 |
| The spiked plate against arm, neck, head and the club | stand 1; swing 6 to 24, every other; slam 16 to 30, every other | 76 | 76 |
| The club and its bands against head, back, shoulders, arms | the carry (stand 1); EVERY frame of the swing 6 to 24 (the wind-up out to his right) and the slam 16 to 30 | 140 | 140 |
| Both fists on the grip; the forearm irons | stand 1; swing 12, 18; slam 14, 25 | 20 | 20 |
| Tusks | stand 1; swing 18; slam 25 | 12 | 12 |
| Death: club and body, the floor and each other | every frame from 8 to 22 | 60 | 60 |
| The recovery: club and fist against his head, eyes, snout, tusks (at six times, round his right fist) | EVERY frame of the swing 25 to 34 | 40 | 40 |
| **All** | | **380** | **380** |

Through the wind-up the club's head is out in the open beside him in every side, never over his back or head.

### For him: the big film and the game film

- `film_moves_big.gif`: the redrawn red troll alone, from the baked frames. His four sides at once (2 by 2) at 3x, his feet held
  on one point. Standing, Walking, Swing, Slam, Charge (wind-up, run and stop as one) and Death, each at its own game speed, each
  played twice; the death once, its last frame held half a second. The name of each move is at the top.
- `film_game.gif`: the game at the full 1266x585, the switch on, on floor 7 (the Queen's Eyrie, out of doors). The check tries
  floor 7 first, four times over (its lairs are laid anew each time it is entered), for a red troll with a clear run, and films
  him there at once. Only if none is found does it go on to floors 1, 2 and 10 and take the brightest. This run: floor 7,
  0.377 bright (floor 1 measures about 0.17). STAGED SO HIS MOVES ARE SEEN:
  - the hero stands still beside him on the screen, at the edge of his reach (1.9 tiles), not striking, while he winds up and
    lands a swing (at 1.2 s) and a slam (at 4.0 s) on him. Beside him on the screen: straight ahead of him the two overlap;
  - then the hero is down a clear lane, 4 tiles off, for one charge: wind-up, run and stop;
  - then the hero closes and cuts him down, and steps back off him: his fall, and the club dropped behind his feet, are in
    view.

  The hero is moved by the check, not walked. Loot labels drop over his body as he dies.

## The switches (PICTURES FIRST)

- `GUARDIAN_REDRAW` and `KILT_MEND` in `godot/scripts/act1/brute2.gd`, both `static var ... := false`.
- Like `BRUTE_REDRAW`, only the checks set them; no game script reads the command line or the environment for them.
- With both off, the game is as today: the `guardian`, `brute4` and `chief4` files are unchanged. Measured in game: the switch off
  draws floor 1's two red trolls from `guardian`.
- The red troll is drawn as `guardian4` only once every one of his lists is baked (`Brute2.ready`, the same guard the Brute has).
- The kilt mend has its own switch because it can be told apart from today at the game's size from behind (`kilt_before_after.png`).
- `monster_moves.gd` PICTURE names `guardian4` and `brute4k` as the old figures are named.

## The table: the art rulebook, the rules that apply

| Rule | Red troll | How checked |
| --- | --- | --- |
| Monsters 1, true to what he is | PASS | Looked at every frame (`sheet_*.png`): the same troll as the green, a third bigger, in iron; his joints bend only as joints bend (measured: arms never stretched, `tests/brute2.test.ts`). |
| Monsters 3, big ones menacing | PASS | Looked at: a third bigger than the green troll (`before_after.png`), slow, his wind-ups held. |
| Monsters 4, the warning is a pose | PASS | His swing's wind-up held 0.42 to 0.53 s; his slam's club over his head held 0.36 to 0.7 s, trembling; his charge's pawing and held set. |
| Monsters 5, weapons rest low | PASS | His club rests on his shoulder at a stand and a walk (the Brute's pose the owner picked: “Over his shoulder (Recommended)”). |
| Monsters 6, pink is his; nothing cyan (Colour 3, pillar 4) | PASS | Measured on all 3 baked sheets: 0 cyan pixels. His eyes, his band edges and his slam's flash are pink and gold; a one-pixel pink edge round him. |
| Monsters 7, equal to the heroes | PASS | Looked at beside the green troll at the game's size and at 4x (`before_after.png`). |
| Monsters 9, four real paintings | PASS | Four sides, each turned for real (`before_after.png`); the in-game check: every list as long on each of his four sides. |
| Pixels 1, crisp | PASS | Measured on the baked sheets: every pixel whole or empty, but the edge of light (alpha 110 by design). |
| Pixels 5, no black outlines; his pink edge | PASS | Looked at every frame: the indigo seams and a one-pixel pink edge. |
| Clean bodies: nothing through anything | PASS | Measured every frame of every list (`tests/brute2.test.ts`, 120 tests, 0 failed): the club not through him (at most 3.5, its haft's skin, but in a strike's two smeared frames); no tongue of the hide in a leg (`kiltTongues.into` at most 0.05). Looked at every frame of the four sides. |
| Movement 1, weight | PASS | Looked at: his swing turns his hips and steps through; his slam drives his weight into his knees; his charge pulls up skidding. |
| Movement 3, wind-up and follow-through | PASS | Each blow: held wind-up, then a follow-through (the swing round to his left; the slam held in the floor and heaved out). |
| Movement 5, slick | PASS | Looked at every frame; his hand turns no more than 60 degrees a frame (measured; the swing's recovery was mended from 70 to 59). |
| Movement 6, alive when still | PASS | His stand breathes, his head turns, his free hand works. |
| Movement 8, feet grip | PASS | Measured: no foot on the floor slides 0.6 or more in a frame, but in the charge's skid. |
| Movement 9, big wind-up, lightning strike | PASS | Each strike two frames, smeared with after-images and speed lines (`sheet_swing.png` 17 to 19, `sheet_attack.png` 24 to 26). |
| Movement 10, real fists and wrists | PASS | Measured every frame: his wrist cocks and snaps no further than a real wrist (35 back, 45 through). The club is never turned in his fist on its own. The haft runs through the fist; blocky fists with knuckle creases (`hands_8x.png`). |
| Animations 1, as big and weighty as it will go | PASS | Looked at: the slam's flash, cracked floor, dust and chips; the swing's smear and speed lines; the charge's dust. |
| NATURAL: held, carried and aimed as a real creature; nothing turned to the camera | PASS | Looked at every frame of the four sides. The club is carried on his shoulder; every blow goes at what stands dead ahead of him in each side (the slam's head lands before him; the swing crosses his front). Nothing is turned to be seen. |
| How art is made 9, real shapes | PASS | One sculpted body; the plate, bands and club shaped as what they are. |
| How art is made 10, beside the Brute at the game's size | PASS | `before_after.png`. |

## The hide's end tongues standing apart, mended (19 Dec, after 0db5fea1)

The second checker, on the pack leader with the mended hide, from behind (turned right walk 1, 2 and 13; turned left walk 9): the
end tongue stood apart beside his hip, background between it and him, not hanging from the belt. The dispatcher found the same on
the red troll's walk from behind (turned left 5 and 6, near it in 7 and 8; turned right 1 and 2, its top free of the belt's end).

Why: the thigh was kept off by a rod wider than his skin, the same width from the hip to the knee; an end tongue hung straight down
from wherever that rod pushed its top, and as the leg swung away under it, it was left in the air beside him. The mend
(`kiltTongues`, `art/brute2_sculpt.ts`; nothing else of him changed):
- the thigh's rod tapers to the knee as its cone does (`KILT2.thigh`, 7.9 to 7.0 lengths, from 8.6 all the way);
- just under the belt, where the thigh grows into his hips, the hide may lie on his skin itself (`KILT2.ease`), so each tongue
  hangs from the belt, not from a point out beside it; his skin, his legs' skin among it, still keeps it out of him;
- the end tongues at his hips' sides, where it has fallen off his skin, are drawn back in onto it (`KILT2.pull`), never sideways;
  the ones at the corners of his rump only across him and only a little (`KILT2.corner`, 2 lengths), for drawn forward they tuck
  under his rump and hang short;
- a tongue hangs as low in every frame (its length counted as its fall), and is not ended short for a frame where a leg pushes it
  far: no tongue pops in or out or jumps between frames.

| Rule (the dispatcher's, 19 Dec) | Guardian | Brute (mended hide) | Leader (mended hide) | How checked |
| --- | --- | --- | --- | --- |
| 1. Every tongue's top on the belt | PASS | PASS | PASS | Looked at (`kilt_walk_8x.png`, `kilt_before_after.png`, every walk frame from behind at 8x): each tongue starts under the belt. |
| 2. No tongue standing apart from him | FAIL, fewer: 127 frame-sides flagged (392 at 0db5fea1) | FAIL, fewer: 84 (262) | FAIL, fewer: 50 (201) | `tools/kilt_screen.ts`, every frame of every list, each side alone: a tongue's own pixels (painted with and without the tongues) with background on both sides of it in a row and his body on one side or none, over 2 rows or more. The walks' end strips beside his hip, the faults named, are gone (`kilt_walk_8x.png`). What it still flags, looked at: mostly tongue tips hanging below his rump between his legs, or to the floor in the crouch of the charge's stop, beside a foot. I count those as hanging from the belt and touching him along their length, but by the rule's letter (no background between a tongue and him) they are not clean, so FAIL. |
| 3. No tongue pops in or out, jumps or changes length sharply | PASS | PASS | PASS | `tests/brute2.test.ts` (new test, every list of all three): every tongue there in every frame, its hang changing by 2.5 lengths at most from one frame to the next. At 0db5fea1: 9, 14 and 0 frames jumped. |
| 4. Everything already won stays | PASS | PASS | PASS | `tests/brute2.test.ts`: no tongue in a leg (`into` at most 0.05); across his rump from behind (5 of 6 tongues behind, hip to hip, each 8 long or more). The clipping look on the hide: 32 places, 32 pass. |
| Everything else pixel for pixel as 0db5fea1 | YES | YES | YES | Every frame of every list, four sides, painted with the hide's tongues left out, at 0db5fea1 and now: 736, 832 and 544 frame-sides, 0 differ. |

Frames changed (the hide is in every frame): the red troll every frame of every list (736 frame-sides); the brute with the mended
hide every frame (832); his leader every frame (544).

| Rule | The kilt mend (`guardian4`, `brute4k`, `chief4k`) | How checked |
| --- | --- | --- |
| Clean bodies: no leg through the kilt, every frame of every side | PASS | Measured every frame of every list (`tests/brute2.test.ts`): every tongue clear of each thigh and shin (`into` at most 0.05). |
| From behind, the tongues hang right across his rump, hip to hip | PASS | Measured every frame of stand and walk, all three trolls (`tests/brute2.test.ts`, new): at least 5 of the 6 tongues behind him hang, as many as before him less one at most, from more than 8 lengths to his right to more than 8 to his left, each at least 8 long. Looked at (`kilt_before_after.png`, three rows of before and after, away R and away L, his stand and every fourth frame of his walk, 4x): side by side across his whole rump, drawn over it. |
| None standing out stiff as a block | PASS | Looked at every frame of the four sides: each tongue lies on him and falls straight; none further than 7 lengths out from where it hangs (the make's own limit). |
| From in front, as before | PASS | Looked at (`sheet_idle.png`, `sheet_walk.png`, `before_after.png`): the tongues hang under his gut as before; the belt under it. |
| Toppled (his death) | PASS | Looked at (`sheet_die.png`): lying, the tongues lie on his back and thighs with him. |

## What ran, and what it printed

- After the bare test (19 Dec): the same, and `--only=guardian2` 14 checks, 0 wrong (the knock the game asks for read from the hero, and how far he went beside it: walls stop him).
- After FORCE (19 Dec): `tests/brute2.test.ts` 146 of 146; rebaked `guardian4` 716 frames, 4 sheets; `tools/guardian_face.ts` 0; the clipping look 380 places, 380 pass; `--only=guardian2` 14 checks, 0 wrong (with the FORCE readings above); the green troll and his leader with the mended hide baked again and pixel for pixel as before.

- After the hide's end tongues mended (19 Dec): `tests/brute2.test.ts` 146 of 146 (with the new test, no tongue pops or jumps);
  rebaked `guardian4` 716 frames, `brute4k` 820, `chief4k` 364, every list as long; `--only=guardian2` 10 checks, 0 wrong;
  `tools/kilt_screen.ts` and `tools/kilt_apart.ts` as in the table above.

- After the club onto his shoulder head first (this commit): `tests/brute2.test.ts` 126 of 126 (his hand turns at most 60 degrees a frame); `--only=guardian2` 10 checks, 0 wrong, on floor 7, both halves; `tools/guardian_face.ts` 0 frame-sides; rebaked `guardian4` 716 frames; against the a3b81a0e bake, frame by frame on its pixels, only the swing's frames 28 to 34 differ, on all four sides (28 of 736); every other frame of every list is the same pixel for pixel.
- After the coil out to his right, the face rule, the club's fall and its dust: `tests/brute2.test.ts` 126 of 126; `--only=guardian2` 10 checks, 0 wrong, on floor 7, both halves.
- After the mends of the coil and the drop: `tests/brute2.test.ts`, `# tests 126`, `# pass 126`, `# fail 0`; `--only=guardian2`, `GUARDIAN2: 10 checks, 0 wrong` (the swing on frame 19, the slam on 25, the charge wound up in `chargeWind` then `charge`, his death shown, 0 frames without a picture), on floor 7.
- `tests/brute2.test.ts` (bundled with esbuild, run with `node --test`): `# tests 126`, `# pass 126`, `# fail 0`. That is every
  measure, on every frame of the Brute's, his leader's and the red troll's lists, with the kilt's two tests (no leg through it;
  across his rump from behind, new).
- Rebaked all three with the mended kilt: `guardian4` 716 frames (1089 KB), `brute4k` 820, `chief4k` 364; every list as long as
  before; imported in Godot. Pixels on every sheet: 0 cyan; the only partial alpha is 110, the edge of light.
- `--only=guardian2` (`check_guardian2.gd`): `GUARDIAN2: 10 checks, 0 wrong`:
  - ok: the switch off, 2 red trolls on floor 1 drawn from `guardian`;
  - ok: the switch on, 2 drawn from `guardian4`, four sides; every list as long on each side; stand 10, walk 16; his moves'
    pictures named;
  - ok: his swing landed on `swing` frame 19 (his 18); his slam on `attack` frame 25 (his 25 to 26);
  - ok: **his charge wound up in `chargeWind`, then ran in `charge`** (and pulled up);
  - ok: his death shown at the end (`die`);
  - ok: 0 frames without their picture.
- WHERE HIS CHARGE IS FILMED: on floor 1 itself, his own lair. The film finds, as the game's own rule asks (`monster.gd _lane`), a
  spot 4 to 6 tiles from him with a clear straight run, tried on floors 1, 2, 7 and 10 in turn; floor 1 has one (4 tiles off).
  The hero is put there, and put back there while the troll walks in at him (as a hero backing off would), till he charges. The
  earlier tries had put the hero where there was no clear run, so he only walked. Nothing in the game is changed for it.
- The film, the switch on and off, the same seconds (`film_switch_on.gif`, `film_switch_off.gif`, 18.5 s each, every second
  frame): the hero on his four sides a second each (he turns to each), then his swing and his slam close, then far off on his clear
  run (his charge: wind-up, run, stop), then close again, then his death. Looked at: the charge's lane drawn on the floor, his run
  and his fall are in it.
- `--only=brute2` and `--only=brute2 --leader=1` were not run again: nothing of the green troll's game side changed, and with
  `KILT_MEND` off `brute4` and `chief4` are untouched.

## What was NOT run

- The game with `KILT_MEND` on (`brute4k`, `chief4k` drawn in the game): baked and imported, but not played.
- The whole suite (as the job asks: only what this changes).

## What I am NOT sure of

- FORCE: the arc's length grows only a tenth from 1 to 2 to 3; its thickness and the flash grow more. The charge's throw, 48.7 game px, is the charge's own knock and FORCE's together. Today's swing already kicks the screen 5 through the hero's hurt: FORCE adds the hold and the throw, not a bigger kick.

- The hide: the tongue tips the picture measure still flags, hanging below his rump between his legs or to the floor beside a foot
  in a crouch. I judge them hanging from him; a stricter eye may call them apart.

- His colour: a deeper, darker red than the old drawing's pink-red.
- In the film the hero is moved by the check, not walked: his places jump.

## Files

- Pictures (this folder):
  - `before_after.png`: each side alone, old and new, beside the green troll, at the game's size and at 4x;
  - `sheet_<list>.png`: every frame of each list, four sides, at 3x;
  - `hands_8x.png`: his fists at 8x, six moments, four sides, right then left;
  - `film_game.gif`: the game at 1266x585, floor 7, the switch on; `film_moves_big.gif`: his moves alone, four sides, 3x;
  - `clipping_8x.png`: the clipping look;
  - `kilt_before_after.png`: the three trolls from behind, the hide as at 0db5fea1 and mended now, 4x;
  - `force_side_by_side.gif`: today's Guardian and the redrawn one, each blow in step, at the game's size and 2x;
  - `swing_three_strengths.gif`: the swing today, at 1, 2 and 3, landing on the Brawler, at 2x; `swing_three_strengths_bare.gif` the same with every effect out;
  - `film_moves_bare.gif`: the slam, the charge and its stop, and the death, every effect out, four sides;
  - `kilt_walk_8x.png`: the red troll's and his leader's hips in every walk frame from behind, both turns, at the game's size, 2x
    and 8x.
- Made by `make_pictures.py` and `tools/guardian_hands.ts`.
