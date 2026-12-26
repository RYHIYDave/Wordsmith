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

Today's fight stays for five: Fleshmancer, Cantor, the pair, the Mist Wolf, the Censor. Their unfinished sheets are left
out of the packs by `tools/waiting_files.py` (run it again whenever `DONE` in `anew.gd` changes).

## What was mended while joining

- Floor 6: no more see-through blocks; carts, trestles and blocks stand whole.
- Floor 13: the grey squares on the ground were the shade of the scarecrows' hems, baked as if they stood on it.
- The Queen of Glass says no line at all, in either of her fights.
- The Chieftain's new fight and hall go on only from the boss list; floor 9 keeps today's.
- The eye's stone: the low kerb stones keep a small solid foot, so nobody is held up by them.
- The Crier's crack was drawn from the wrong layer (257 errors a fight); it draws nothing there now, the look is the same.

## What was played

Whole fights without a screen, a middling hand, Warrior and Ranger each: all won, no script error. Average length:
Prince 56 s, Crier 54 s, eye 87 s, Chieftain in the jungle 68 s, final boss 112 s; Queen, Rat King, Physician won too.

The boss list: 24 fights begun and left, 0 wrong.

Everything off against the build before, floors 3, 6, 10, 12, 14, 17 and 18: the same dot for dot, but for marks that blink
(Rat King, 0.2 to 0.4 %) and the Queen's line, which is gone on purpose. The Stoker is still to be compared.
