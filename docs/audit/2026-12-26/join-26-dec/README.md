# The joining of 26 December

Branch `feat/join-26-dec`, from c2b706119. Everything new is off until the hidden test page turns it on.

## What is in, and from which commit

| piece | commit |
|---|---|
| Rook Prince | 9cf0a15ae |
| Queen of Glass | 8e0976ebf |
| Physician, nobody stuck | cd35f094d |
| Rat King | d00ec1d21 |
| Eye in the swamp | 09a1cd99d |
| Final boss | 2b9fa7840 |
| Crier | b8a2bdcca |
| Chieftain in his jungle | 80635a194 |
| signs by the foes' cards | 9f6a75d21, 3c93ddc82 |
| title screen | d38e6f199 |
| Cannoneer's hand | 5c0771eee |
| Tinkerer's dragons | 58fc404f0 |
| Assassin's lunge | 24206f4fc |
| Gunslinger's paint | 0ece93fd2 |
| portal | 44a471bad |
| the new way to play (portal run) | 4da342265, a35d163eb, 2d8b1e355 |

Today's fight stays for five: Fleshmancer, Cantor, the pair, the Mist Wolf, the Censor. Their unfinished sheets are left
out of the packs by `tools/waiting_files.py` (run it again whenever `DONE` in `anew.gd` changes).

## What was mended while joining

- Floor 6: no more see-through blocks; carts, trestles and blocks stand whole.
- Floor 13: the grey squares on the ground were the shade of the scarecrows' hems, baked as if they stood on it.
- The Queen of Glass says no line at all, in either of her fights.
- The Chieftain's new fight and hall go on only from the boss list; floor 9 keeps today's.
- The eye's stone: the low kerb stones keep a small solid foot, so nobody is held up by them.
- The Crier's crack was drawn from the wrong layer (257 errors a fight); it draws nothing there now, the look is the same.

- The checks' own hands: one that shoots looks at whom his arrow meets in a crowd; the daily floor's hand knows the causeway of floor 10; the portal's knows the last hall.

## What was played

Whole fights without a screen, a middling hand, Warrior and Ranger each: all won, no script error. Average length:
Prince 56 s, Crier 54 s, eye 87 s, Chieftain in the jungle 68 s, final boss 112 s; Queen, Rat King, Physician won too.

Whole floors with everything on, the Warrior: 10, 11, 12, 14, 17, 18: every foe down, the boss down, nowhere stuck. The Ranger: 10 and 14 the same; on 11, 12, 17 and 18
he ran out of time (20 minutes), because the test's hand waited for foes his arrows did not reach. The hand is mended, not played to the end again.

The new way to play, everything on, the Warrior by a hand that can be hurt and can fall: levels 1 to 5 won without a fall, 15 (today's Censor) and 20 (the Moth) too.
Level 10 (the eye) and level 25 (the final boss) begin and end cleanly; the hand lost both, twice fallen. Level 5 brings today's Fleshmancer.
A new hero from the first minute to level 6, the next hero after him, the app closed and opened at every step, five old saves, the lesson of the first burn, the test page: 0 wrong.

A save written by the live build, opened by this one with everything off: all 11 things read back as they were written.

The boss list: 24 fights begun and left, 0 wrong.

Everything off against the build before, floors 3, 6, 10, 12, 14, 17 and 18: the same dot for dot, but for marks that blink or turn
(Rat King, 0.2 to 0.4 %; the Stoker's ring, 0.1 to 0.2 %) and the Queen of Glass's line, which is gone on purpose.

Nobody stuck on floors 2, 10 and 14: 33 counts, all whole.

## Not checked

No phone and no ear. The six waiting fights bring 66 MB back when they are finished.
