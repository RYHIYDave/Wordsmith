NATURAL MONSTERS A: 42 figures looked at; 37 follow the rule; 4 break it (0 plain at a glance); 1 doubtful

# The natural check, part MONSTERS A (art rulebook Movement 11, "Held the natural way")

The rule, Movement 11: "Held the natural way. A figure stands, holds, carries and aims the way a real body would. Nothing is turned toward the player just so it shows; what a natural pose hides stays hidden. Every drawing is checked against this before you see it."

**What was looked at:**
- The game as on `main` at 0a446b77, from its baked sheets in `godot/assets/monsters`. Nothing in the game was changed.
- Every figure whose name begins a to g, except the bosses (amalgam, chained, chained1, chained2, chief4, chieftain, climber8, fleshmancer, gking, gqueen, guardian).
- Where a figure has an older two-sided sheet and a newer one, the newer: bat4, brute4 and devil4, not bat, brute and devil.
- A contact sheet was cut for each figure (one band per painted side), and every sheet was looked at by eye. Each band shows:
  - the standing frame at the game's own size;
  - at 3 times the game's size: standing, two walking frames, and for each attack or action its first frame, the wind-up, the blow and the end.
- The twelve dancers (dancer, dancer_1 to dancer_11) are one figure in twelve dresses. dancer and dancer_1 were looked at move by move; dancer_2, 5, 8 and 11 standing from every side. None holds anything.

How to read the sides: seen from the front quarters, a figure's right hand is on the left of the picture. Seen from the back quarters, its right hand is on the right of the picture.

| Figure | Holds or carries | Moves and sides looked at | Verdict | The fault, and its frames | How plain |
|---|---|---|---|---|---|
| archer (skeleton) | bow | idle, walk, attack, rain; 4 sides | BREAKS | Down-right and down-left, attack 9 to 15 of 27: it draws straight across the picture with its skull square to the eye, about 45° off its own facing | SEEN IF YOU LOOK |
| bat4 | — | idle, walk, attack; 4 sides | FOLLOWS | | |
| beast | — | idle, walk, attack, setOff, halt, emerge; 2 sides | FOLLOWS | | |
| boneward (skeleton) | tall shield, thrown weapon | idle, walk, attack, throw, bash, pickUp, standBare, walkBare, glance; 5 sides | BREAKS | The shield changes arms between sides; every move, from standing (idle 0) | SEEN IF YOU LOOK |
| bookwarden | book on a chain | idle, walk, attack, barrage; 4 sides | FOLLOWS | Right hand on every side; from up-left the body hides it | |
| breachdead | blade | idle, walk, attack, crawl, out, heapOut; 2 sides | FOLLOWS | | |
| breachfm | a flame in each palm | idle, walk, attack, raise, setOff, halt, atHeap, heapRaise, slide; 8 sides | FOLLOWS | | |
| breachgolem | — (throws a body) | idle, walk, attack, throw, slam, heapRise; 2 sides | FOLLOWS | | |
| brute4 | club over the shoulder | idle, walk, attack, chargeWind, charge, chargeStop; 4 sides | DOUBTFUL | Up-right, every move (idle 0): the club seems to lie over its left shoulder; on the other three sides it is over its right | ONLY CLOSE UP |
| cantor | staff | idle, walk, attack, shout, copies, rockfall and the four echoes; 8 sides | FOLLOWS | Looked at reduced, the sheet being very wide: nothing turned to the eye | |
| carter | whip | idle, walk, attack, lashes; 4 sides | FOLLOWS | | |
| censor | long brush | idle, walk, attack, strike, redact, hush; 9 sides | FOLLOWS | Looked at reduced, as cantor | |
| centipede | — | all its lists; 4 sides | FOLLOWS | | |
| champion (skeleton) | sword | idle, walk, attack, rally; 5 sides | BREAKS | The sword changes hands between the front and the back; walk 0 and every move | SEEN IF YOU LOOK |
| chanter | open book in both hands | idle, walk, attack; 4 sides | FOLLOWS | | |
| crawler | — | idle, walk, attack, leap; 2 sides | FOLLOWS | | |
| crier | horn, bell, scroll | idle, walk, attack, setOff, halt, shout, proclaim, crowd; 8 sides | FOLLOWS | | |
| cultist | torch | idle, walk, attack; 4 sides | BREAKS | The torch is on the right of the picture on all four sides, so it changes hands from front to back; idle 0, walk | SEEN IF YOU LOOK |
| dagger | dagger | idle, walk, attack; 4 sides | FOLLOWS | | |
| dancer, dancer_1 to dancer_11 (12 figures) | — | idle, walk, attack, waltz, chime, spin; 4 sides | FOLLOWS | | |
| deer | — | idle, walk, attack, charge; 5 sides | FOLLOWS | | |
| devil4 (whirlwind) | — | idle, walk, attack; 4 sides | FOLLOWS | | |
| dredger | gaff pole, pack | idle, walk, attack, net; 4 sides | FOLLOWS | | |
| drowned | — | idle, walk, attack, rise, retch; 4 sides | FOLLOWS | | |
| fieldhand, fieldhand_1 | sickle | idle, walk, attack; 4 sides | FOLLOWS | Right hand; from up-left the body hides it | |
| firepot | fire pot on a cord, sack | idle, walk, attack; 4 sides | FOLLOWS | | |
| footman | tray, candelabrum | idle, walk, attack, candelabrum; 4 sides | FOLLOWS | Tray left, candelabrum right, on every side | |
| gardener | shears | idle, walk, attack; 4 sides | FOLLOWS | | |
| golem | — (throws a body) | idle, walk, attack, throw, slam; 2 sides | FOLLOWS | | |
| groom | pitchfork | idle, walk, attack; 4 sides | FOLLOWS | | |

## The breaks, worst first

1. **boneward: the tall shield changes arms.**
   - Every move. Looked at standing (idle 0) on all five sides.
   - From down-right and up-left the shield is on its left arm. From down-left, up-right and its true back it is on its right arm, in front of the body.
   - A real body keeps the shield on one arm. From up-right and from behind, a shield on the left arm lies on the far side, mostly hidden by the body.
   - The shield is the biggest thing it carries, so the jump shows as it turns. SEEN IF YOU LOOK.
   - Pictures: `monsters_a/boneward.png`, `monsters_a/boneward_fault_shield_x4.png`.
2. **champion: the sword changes hands between the front and the back.**
   - Walk 0 and every move.
   - From down-right the sword is in its right hand. From up-right, up-left and its true back it is on the left of the picture, so in its left hand.
   - A real body keeps the sword in the right hand: seen from behind, the sword would be on the right of the picture.
   - SEEN IF YOU LOOK.
   - Pictures: `monsters_a/champion.png`, `monsters_a/champion_doubt_sword_x4.png`.
3. **cultist: the torch is held to the eye.**
   - Idle 0 and walk, all four sides.
   - The torch is on the right of the picture on every side: in its left hand from the front, in its right hand from behind. The flame is never hidden.
   - A real body keeps the torch in one hand. From behind, a torch in the left hand is on the left of the picture, and partly hidden by the body when held in front.
   - SEEN IF YOU LOOK.
   - Pictures: `monsters_a/cultist.png`, `monsters_a/cultist_fault_torch_x4.png`.
4. **archer: aims across the picture.**
   - Down-right and down-left, attack 9 to 15 of 27, as it draws and looses.
   - The bow is held flat to the eye and the arrow goes straight across the picture, while its skull and chest face the eye. That is about 45° off the way it faces.
   - A real archer looks along the arrow and aims the way it faces, down and to the side. The bow would be seen a little edge-on, and the head turned with the arrow.
   - SEEN IF YOU LOOK.
   - Pictures: `monsters_a/archer.png`, `monsters_a/archer_fault_aim_x4.png`.

**Doubtful:** brute4, from up-right, every move.
- The club seems to lie over its left shoulder there; on its other three sides it rests on its right.
- At the game's size the club's head shows at the middle of its back, so it cannot be told for sure.
- ONLY CLOSE UP. Pictures: `monsters_a/brute4.png`, `monsters_a/brute4_doubt_club_x4.png`.

## One more thing, not of this check's own

The figures painted from only two sides are shown mirrored when they face left: beast, breachdead, breachfm's older sheet, breachgolem, crawler and golem. Mirroring moves whatever they hold into the other hand. The game does this, not the drawing, so it is not counted against any figure. But it breaks the same rule wherever such a figure holds something in one hand: breachdead's blade is the one in this part.
