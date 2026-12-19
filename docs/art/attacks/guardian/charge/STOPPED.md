# The Guardian (the red troll, redrawn), his charge: ATTACK STOPPED (19 Dec 2026, after the main chat's ruling)

ATTACK STOPPED: the Guardian, charge: under the main chat's ruling (strikeFrames, strikePeak, windupToStrike and afterCalm
excepted), the body's travel cannot reach today's: bodyRange 1.72 of his height at the most I could draw it (83 to 84 game px of
travel over 49), today's charge 2.01 (86.9 game px over ITS height, 43). Most of that travel is the floor the game carries him over
(the same 4 tiles at 11 a second for both figures), and the redrawn troll is the taller (H 49, the main chat's ruling; today's
figure measures 43), so the same carried distance is a smaller share of him. The gather drawn as the ruling asks took the wind-up's
path to 0.715 and 0.77 (the bar 0.575), but the body's travel only from 1.68 to 1.72. And the deeper gather broke one of the
charge's own tests (the hide's tongue jumps 9.5 to 5.0 on its frame 24), twice. Two fails: stopped, as the main chat's note says.

## The ruling, as it is written into force.json (`exceptions`, printed at the top of CARD.txt)

strikeFrames, strikePeak, windupToStrike and afterCalm, each "agreed by the main chat, 19 Dec 2026". landsAtSpeed and hitOnContact
are judged, not excepted: the run's steps are the strike's (it lands at speed), and the game lands the hit on the frame he reaches
the hero, which is CONTACT by its making. The card is taken with the hero 4 tiles off; the nearest case (2.5 tiles) is printed
beside it and not failed.

## The points (`tools/guardian_charge_points.ts`, new)

Today's charge carded the same way first (`live_force.json`: the figure `guardian`, art/monster_brute.ts, his painter's own points;
the weapon the root of his neck, the front of him as he runs head down; the chest 0.6 of the way from his hips to it), then the
redrawn (`force.json`: the sculpt; the weapon the front of his chest, the chest segsOf chest([0, 0, 40])). Both played as the game
plays the charge: the gather, the run (looped) to a hero 4 tiles off and on 1.3 tiles past him at 11 tiles a second, the stop, each
frame carried over the floor as the game carries him (godot/scripts/monster_moves.gd RUSH, rush_stop_travel). `replaces`: today's
sizes, the excepted rows left out.

| | today's charge (H 43) | the redrawn as it is (H 49) | with the ruling's gather, first try | second try (deeper) |
|---|---|---|---|---|
| the wind-up's path (the bar 0.575 by the ruling) | 0.44 | 0.29 | 0.72 | 0.77 |
| the strike's path | 1.68 | 1.49 | 1.64 | 1.70 |
| THE BODY GOES WITH THE BLOW | 2.01 | 1.69 | 1.68 | 1.72 |
| going through, carried on | 0.55 | 0.81 | 0.81 | 0.81 |
| a stop part-way in the wind-up, frames (told) | 3 | 1 | 3 | 4 |
| the strike, frames (excepted) | 11 | 10 | 10 | 10 |
| its fastest step (excepted) | 0.19 | 0.20 | 0.34 | 0.34 |
| the charge's own tests (brute2 "guard charge") | | 21 of 21 | | 20 of 21 (the hide's tongue jumps on frame 24) |

The nearest case (2.5 tiles), the redrawn as it is: the strike's path 0.93, the body 1.16, the strike 6 frames.

The gather tried (his own, `GD_CHARGE_WIND`, the brutes' left as they are; 28 frames, the coil held from 0.74 s): down at 0.14 s
(lean 40, hips [1, 0, -7]); rocked back onto his back foot as his right forefoot scrapes, twice (0.26 s hips [-7, 0, -10] lean 50;
0.36 s [0, 0, -8] 42; 0.48 s [-9, 0, -12] 54; 0.6 s [-2, 0, -9] 46); THE COIL from 0.74 s: lean 60 to 62, his head 42 to 44 up,
hips [-11, 0, -13] (first try) or [-16, 0, -14] to [-17, 0, -14.5] (second), held; then out of it into the run. No toe under the
floor and no leg too long in either (tests/guardian_legs.test.ts 20 of 20). Not committed: the charge is as it was at 18abb0bb.

## What it would take (for the main chat)

The body's travel is the game's carry and his height: the same run over the same floor is 2.01 of a figure 43 tall and 1.7 of one 49
tall. Either `replaces` for a charge compares the travel in game px (the redrawn 83.3 to 84, today's 86.9: within 4 px, and the
redrawn reaches the hero a frame sooner, its chest further forward), or the body's travel is excepted for a charge as the strike's
rows are, or the game's run changes. The gather itself is ready to draw as above once that is ruled, its hide's tongue mended.
