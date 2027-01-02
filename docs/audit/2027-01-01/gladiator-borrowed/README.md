# The Gladiator's borrowed arms: the bare motion (nothing baked, no effects, no smears, not in the game)

- `1_bare.mp4`: 15 s, silent, 1848 by 1308. Trident, chain, net, 5 s each. Above: the four blows at the game's pace, from the front right (left) and from behind left (right). Below: the same four at a third of it, each from four pictures before it lands to eight after.
- `2_eight_sides.png`: the furthest picture of each blow, all eight sides, four times enlarged. Rows: trident 8, 38, 68, 98 and the lift at its height (106); chain 8, 38, 68, 98; net 8, 38, 68, 99. Columns: front right, side, back right, away, behind left, left, front left, toward you.
- `3_stand_and_run.png`: how he stands and runs with each, all eight sides, three times enlarged.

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
| net 1, low | 0.21, 2.56, 1.30 | 3.0 | PASS |
| net 2, the sword | 0.07, 1.60, 0.09 | 2.9 | PASS |
| net 3, high | 0.26, 2.63, 1.38 | 3.2 | PASS |
| net 4, thrown over them | 0.90, 0.68, 0.24 | 3.2 | PASS |

Only the sweep is carded as a swing (QUICK). The others are a kind without a bar yet (stab, whip, throw): their cards judge time and honesty, not size.

What the tools say: `tools/first/gladiator_borrowed_check.ts` (through, hands, pointing, flowing), `gladiator_borrowed_force.ts` (cards), `gladiator_borrowed_arms.ts` (finds elbows, shield and small corrections), `gladiator_borrowed_film.sh` (the film), `gladiator_borrowed_see.ts` (sheets).

## For the next session: the shield-side shoulder before his face (NOT mended yet)

Measured with `tools/first/gladiator_borrowed_shoulder.ts`, 19 poses, lengths of the skeleton (an upright one is a dot; his shoulder is 13.0 from the middle):

- The shoulder does not leave its socket: (0, 13.0, -0.9) in the chest's own space in every pose measured, the live stand and the live blows too. Nothing in the bones lets a reaching hand pull it. A limit on its travel passes already and changes nothing.
- What puts it there is the chest turned side on while the face looks ahead. Trident's stand: chest 70 degrees to his right, the shoulder 10.8 before the head and 5.5 beside it. Wind-ups (7, 36, 96): 86 to 97 degrees, 10.8 to 12.4 before, 1.5 to 2.4 beside. In the sweep's wind-up (66) it is the other, bronze shoulder: 11.7 before, 1.9 beside. Where the chest is 5 to 34 degrees aside (8, 38, 68, 98) it is at most 2.9 before and 11.6 or more beside. So the guard wants the chest turned LESS, not more.
- His live taps have the same in their wind-ups: pictures 7, 36 and 96 of `chain`: 11.9 to 12.5 before, 1.4 to 2.0 beside.
- The top of the painted ball is over his chin even in the live stand (3.2 left, 4.0 right): "never above the chin" cannot be met by the pose alone.
- The ball is the `delt` part in `arms()` of `src/art/first/gladiator.ts` (radii 6.6, 6.0, 7.0); it is his own figure, shared with everything that is live.
- Where to turn it: `T_STAND` (yaw -34, twist -36) and the trident keys in `gladiator_borrowed.ts`; then `npx tsx tools/first/gladiator_borrowed_arms.ts trident_stand trident_chain 3` finds elbows and shield anew. The chest was turned so far to let the left hand reach the shaft at his right hip (arm 28.5 long): with less turn the shaft must come nearer to his middle, or the hand lets go.
