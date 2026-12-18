NATURAL MONSTERS A: 42 figures looked at; 38 follow the rule; 3 break it (0 plain at a glance); 1 doubtful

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

Which sides the game shows: with the game's true facings on (`godot/scripts/facings.gd` FACINGS, on at 0a446b77), a figure that has a true back (boneward, champion, deer, censor) is shown from up-right by that true back, not by its side 1. Its side 1 is baked but never shown.

| Figure | Holds or carries | Moves and sides looked at | Verdict | The fault, and its frames | How plain |
|---|---|---|---|---|---|
| archer (skeleton) | bow | idle, walk, attack, rain; 4 sides | BREAKS | Down-right and down-left, attack 9 to 15 of 27: it draws straight across the picture with its skull square to the eye, about 45° off its own facing | SEEN IF YOU LOOK |
| bat4 | — | idle, walk, attack; 4 sides | FOLLOWS | | |
| beast | — | idle, walk, attack, setOff, halt, emerge; 2 sides | FOLLOWS | | |
| boneward (skeleton) | tall shield, thrown weapon | idle, walk, attack, throw, bash, pickUp, standBare, walkBare, glance; 5 sides | BREAKS | The shield changes arms between sides: on the left arm from down-right and up-left, on the right arm from down-left and its true back (shown from up-right). Every move, from standing (idle 0) | SEEN IF YOU LOOK |
| bookwarden | book on a chain | idle, walk, attack, barrage; 4 sides | FOLLOWS | Right hand on every side; from up-left the body hides it | |
| breachdead | blade | idle, walk, attack, crawl, out, heapOut; 2 sides | FOLLOWS | | |
| breachfm | a flame in each palm | idle, walk, attack, raise, setOff, halt, atHeap, heapRaise, slide; 8 sides | FOLLOWS | | |
| breachgolem | — (throws a body) | idle, walk, attack, throw, slam, heapRise; 2 sides | FOLLOWS | | |
| brute4 | club over the shoulder | idle, walk, attack, chargeWind, charge, chargeStop; 4 sides | DOUBTFUL | Up-right, every move (idle 0): the club seems to lie over its left shoulder; on the other three sides it is over its right | ONLY CLOSE UP |
| cantor | crook staff with a bell; a fan of pipes on its back | idle, walk, attack, shout, copies, rockfall and the four echoes; 8 sides | FOLLOWS | Looked at again at full size: the staff is in its right hand on every side, hidden from up-left; the pipes are seen edge-on from the side; its staff is planted the way it faces | |
| carter | whip | idle, walk, attack, lashes; 4 sides | FOLLOWS | | |
| censor | long brush; a fan on its back | idle, walk, attack, strike, redact, hush; 9 sides | FOLLOWS | Looked at again at full size: the brush is in its right hand on every side, hidden from up-left; strike and swipe go the way it faces | |
| centipede | — | all its lists; 4 sides | FOLLOWS | | |
| champion (skeleton) | sword | idle, walk, attack, rally; 5 sides | FOLLOWS | Corrected, see below: the sword is in its right hand on every side the game shows. Only its unused side 1 holds it in the left hand | |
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
   - From down-right and up-left the shield is on its left arm. From down-left, and from its true back (which the game shows from up-right), it is on its right arm, in front of the body.
   - A real body keeps the shield on one arm. From up-right and from behind, a shield on the left arm lies on the far side, mostly hidden by the body.
   - The shield is the biggest thing it carries, so the jump shows as it turns. SEEN IF YOU LOOK.
   - Pictures: `monsters_a/boneward.png`, `monsters_a/boneward_fault_shield_x4.png`.
2. **cultist: the torch is held to the eye.**
   - Idle 0 and walk, all four sides.
   - The torch is on the right of the picture on every side: in its left hand from the front, in its right hand from behind. The flame is never hidden.
   - A real body keeps the torch in one hand. From behind, a torch in the left hand is on the left of the picture, and partly hidden by the body when held in front.
   - SEEN IF YOU LOOK.
   - Pictures: `monsters_a/cultist.png`, `monsters_a/cultist_fault_torch_x4.png`.
3. **archer: aims across the picture.**
   - Down-right and down-left, attack 9 to 15 of 27, as it draws and looses.
   - The bow is held flat to the eye and the arrow goes straight across the picture, while its skull and chest face the eye. That is about 45° off the way it faces.
   - A real archer looks along the arrow and aims the way it faces, down and to the side. The bow would be seen a little edge-on, and the head turned with the arrow.
   - SEEN IF YOU LOOK.
   - Pictures: `monsters_a/archer.png`, `monsters_a/archer_fault_aim_x4.png`.

**Doubtful:** brute4, from up-right, every move.
- The club seems to lie over its left shoulder there; on its other three sides it rests on its right.
- At the game's size the club's head shows at the middle of its back, so it cannot be told for sure.
- ONLY CLOSE UP. Pictures: `monsters_a/brute4.png`, `monsters_a/brute4_doubt_club_x4.png`.

## Corrected: the champion (the dispatcher's reading was right)

My first report said the champion's sword is on the left of the picture from up-left and from its true back. That was wrong. Looked at again, walk 4 and attack 15 on every side (`monsters_a/champion_sword_walk_attack_x4.png`; standing in `monsters_a/champion_sword_sides_x4.png`):

| Side | Where the sword is | So in its |
|---|---|---|
| down-right (side 0) | left of the picture | right hand |
| down-left (side 2) | raised before it; at its side hidden by the body | right hand |
| up-right, side 1 (baked, not shown by the game) | left of the picture | LEFT hand |
| up-left (side 3) | right of the picture | right hand |
| true back (side 4, which the game shows from up-right) | right of the picture | right hand |

The game shows its true back from up-right, never side 1, so on every side the player sees, the sword is in its right hand. The champion FOLLOWS. Side 1 is near a flip of up-left (891 of 4,872 pixels differ in walk 0), which is how the sword came into the other hand there. It would only matter if side 1 were ever shown.

## Flip or its own painting (for how each would be mended)

Each faulty side was compared with every other side of the same figure, frame for frame, flipped about the figure's anchor. "A flip" means the same pixels mirrored.

- **boneward:**
  - Its down-left (side 2), shield on the right arm, is a painting of its own. It is not a flip of down-right: the frames differ in size, and about 1,500 of 1,800 pixels differ when flipped.
  - Its true back (side 4, shown from up-right), shield on the right arm, is also a painting of its own.
  - Its unused up-right (side 1) is an exact flip of up-left (side 3): identical pixels, mirrored.
- **cultist:** none of its four sides is a flip of another; each is painted on its own, with the torch on the right of the picture on all four.
- **archer:** its two front quarters (down-right, down-left) are each painted on its own, not a flip of the other.
- **brute4** (doubtful): its up-right is painted on its own, not a flip of any other side.

So none of the three breaks comes from a flip: each needs the faulty side painted again with the thing in the right hand, or aimed the right way.

## The holders that follow the rule, for spot-checking

The contact sheets of every figure that holds or carries something and follows the rule, in `monsters_a/`. The very wide ones are cut into parts no more than 2,000 pixels wide (`_partNofM`), so that nothing has to be shown reduced:
- bookwarden, breachdead, carter, chanter, dagger, dredger, fieldhand, firepot, footman, gardener, groom: one sheet each;
- breachfm, in 2 parts; cantor, censor and crier, in 3 parts each;
- champion, as before.

## One more thing, not of this check's own

The figures painted from only two sides are shown mirrored when they face left: beast, breachdead, breachfm's older sheet, breachgolem, crawler and golem. Mirroring moves whatever they hold into the other hand. The game does this, not the drawing, so it is not counted against any figure. But it breaks the same rule wherever such a figure holds something in one hand: breachdead's blade is the one in this part.
