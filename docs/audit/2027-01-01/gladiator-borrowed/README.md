# The Gladiator's borrowed arms: the bare motion (nothing baked, no effects, no smears, not in the game)

- `1_bare.mp4`: 29.4 s, silent, 1860 by 1020. He alone and large (51 to 62% of the picture's height where he stands; nothing of him or the weapon leaves it): trident, chain, net, each from the front right and then from behind left, 4.9 s apiece, the game's own pace.
- `2_eight_sides.png`: the furthest picture of each blow, all eight sides, four times enlarged. Rows: trident 8, 38, 68, 98 and the lift at its height (106); chain 8, 38, 68, 98; net 8, 38, 68, 99. Columns: front right, side, back right, away, behind left, left, front left, toward you.
- `3_stand_and_run.png`: how he stands and runs with each, all eight sides, three times enlarged.
- `4_before_after.png`: before and after side by side, all eight sides, four times enlarged: the trident's guard, wind-up (7), stab (8), sweep (68); his own taps' wind-ups (7, 36, 66, 96).

The blows land at pictures 8, 38, 68 and 98 of 130, as with sword and shield.

| blow | furthest step, of his height: the picture before, the one it lands in, the next | reach as drawn, tiles from where he stood | force card, body alone |
|---|---|---|---|
| trident 1, stab from the hip | 0.06, 1.37, 0.13 | 3.5 | PASS |
| trident 2, stab from over the shoulder | 0.22, 1.45, 0.10 | 3.8 | PASS |
| trident 3, sweep | 0.53, 2.65, 1.91 | 3.5 | 15 of 16; the step after the hit is 0.63 of the strike's (0.5 allowed) |
| trident 4, from below, lifted | 0.33, 1.08, 0.47 | 3.6 | PASS |
| chain 1, to the left | 0.49, 3.52, 1.31 | 3.8 | PASS |
| chain 2, to the right | 0.22, 2.89, 0.66 | 3.5 | PASS |
| chain 3, overhead | 0.52, 3.64, 1.04 | 4.1 | PASS |
| chain 4, full circle | 0.63, 2.56, 2.04 (then 2.09, 1.34) | 3.3 | PASS |
| net 1, low | 0.20, 2.55, 1.30 | 3.0 | PASS |
| net 2, the sword | 0.07, 1.60, 0.09 | 2.9 | PASS |
| net 3, high | 0.28, 2.63, 1.38 | 3.2 | PASS |
| net 4, thrown over them | 0.90, 0.68, 0.24 | 3.2 | PASS |

Only the sweep is carded as a swing (QUICK). The others are a kind without a bar yet (stab, whip, throw): their cards judge time and honesty, not size.

What the tools say: `tools/first/gladiator_borrowed_check.ts` (through, hands, pointing, flowing), `gladiator_borrowed_force.ts` (cards), `gladiator_borrowed_arms.ts` (finds elbows, shield and small corrections), `gladiator_borrowed_film.sh` (the film), `gladiator_borrowed_see.ts` (sheets).

## The shoulder out of his face (mended, bare, nothing baked)

The owner: “I mean the first frame of that video the shoulder is too far in his face”. The chest stood 70 to 97 degrees side on while he looked ahead, so the shoulder in front stood before the helmet's opening.

- `src/art/first/gladiator_face.ts` turns the chest back (to his right at most about 57 degrees; to his left, where the bronze shoulder is in front, about 45, leaning forward with that shoulder low and the chin up) and leaves BOTH HANDS WHERE THEY WERE. In the picture a blow lands in it does nothing. Used by the chain's and the net's lists, the trident's, and his own taps (a commit of its own).
- The trident's guard is a new pose: chest 23 degrees aside, the shaft nearer his middle and at his waist, both hands on it to be seen, the shield flat under the forearm, chin up.
- After the sweep (70 to 92) the left hand lets go and draws the shield before him; it has the shaft again for the fourth blow. In the lift the chest is 21 degrees aside (44 before). In the chain's full circle he bows his head less.

Measured on the picture, a dot a dot, all eight sides, every picture (`tools/first/gladiator_borrowed_shoulder.ts`; `live`: his own): a shoulder may hide no dot of the face, at most two rows of the jaw, or what it hides in his live stand. With shield and with two swords the bones are the same, so the numbers are too.

| list | pictures over, before | after | most of the face hidden, before | after |
|---|---|---|---|---|
| trident: stand | 96 of 96 | 0 | 9 of 98 dots | 0 |
| trident: four blows | 90 of 131 | 6 (jaw alone, by one or two rows) | 59 of 93 | 0 |
| chain: four blows | 62 of 131 | 6 | 66 of 93 | 2 of 62 |
| net: four blows | 66 of 131 | 25 (jaw, by one to three rows; the bronze collar) | 92 of 92 | 1 of 69 |
| his own taps, sword and shield | 54 of 131 | 8 | 46 of 93 | 15 of 58, in the stab's own picture (8) |
| his own taps, two swords | 38 of 86 | 10 | 88 of 88 | 15 of 58, in the stab's own picture (8) |

- Force cards: every blow as before (the sweep's one miss is the old one); none new. What strikes is in the picture it lands in where it was, to the dot (the chain's full circle and the net's throw: within one dot). His own taps' sword points, hands and hits are the same to the dot.
- Left as they are: the stab's own picture 8 in his live taps (the moment of the hit), the hold (at most 4 of 75 dots, pictures 10 to 16), the two-sword hold, the run (jaw by one row) and the roll (tucked: 33 of 47 in picture 3).
- Seen, not touched, not asked: the end of his shield throw (`big_end`) has the same fault, 49 of 97 dots.
- Something in something: trident 12 pictures (12 before; the deepest 2.2, the shield at his ribs, 39), chain 6 (3 before; 1.9), net 0 (3 before).
