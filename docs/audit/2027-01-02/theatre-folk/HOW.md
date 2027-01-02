# New enemies for floor 14 and floor 9: where it stands, for whoever goes on

Two pictures, nothing else: `theatre.png` (floor 14: Steady Hand, the Pupil, the Dispensary) and `wood.png` (floor 9: Cast Antler, the Hollow Huntsman, Stag Beetle).
Nothing is animated, nothing of the game shows them, and the owner has not seen them yet. Their blows, metres and seconds are proposals.

## Files
- `src/art/folk_kit.ts`: limbs, hands, feet, heads; `paintFolk` paints one of them for a side, `floorUnder` gives its shadow. Built on `src/art/anew_solid.ts`, as the Axe Grinder is (art/yard-large).
- `src/art/theatre_folk.ts`, `src/art/wood_folk.ts`: the figures. In dots, a hero is 58 high; `sized(maker, k)` in THEATRE and WOODFOLK gives each its size in the game.
- `tools/folk_look.ts <out.png> <times> <who,...> <side,...>`: any of the eight sides. `RAW=<prefix>` writes the cut-outs for the page.
- `tools/folk_page.py <theatre|wood> <raw prefix> <out.png> [ground.png]`: the page. `tools/folk_game.py` reads the game's own figures and baked floors without the game running.
- `wood_ground.png`: the autumn wood as 04bfc3c66 (art/autumn-wood) paints it: `tools/godot_solid.ts autumn floor9 --at=46.6,61.6` there, its picture made 1620 x 600. It was baked only for this look.

## What the painter does by itself
- The glass: the near wall of the jar is left out for the side one looks from, so the hand is really in it. The hand always turns its broad side to the eye, so it is another solid for each side: pieces cannot be matched from side to side.
- Elbows are found from shoulder and hand (`bend`).

## What the motion will need, not yet tried
- Only the pupil, the Dispensary and Steady Hand have a pose apart from their shape (`PupilPose`, `DispPose`, `HandPose`); the three of the wood are built in one standing pose and need theirs drawn out first.
- Steady Hand: each finger should bend with its own leg; the fingers do not read the legs yet.
- The Dispensary's bow: the cabinet must leave his back and go over his head; the canvas is too low for it, and the straps are laid by hand for the standing pose.
- Stag Beetle's flight: the wing cases do not open yet and there are no wings under them.
