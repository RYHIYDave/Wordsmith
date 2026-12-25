# THE PORTAL, for a painter. Stills first, then it moves.

Read first: `docs/audit/2026-12-23/HELPERS.md` on branch `claude/happy-shannon-jfjx0w` (0, 11, 13, 20, 21, 26, 28 to 33, 36 to 43), his art rulebook
`docs/art/RULEBOOK.md`, and the pictures beside this file: `the_town.jpg`, `the_camp.jpg`, `the_third_town.jpg` (his three towns, all with his yes),
`floors.jpg` (his twenty floors, with his yes). What you paint must look as if the same hand had painted it with them.

## What he asked for (25 December)

“Change the gate to a portal, you go through the portal and do any of these random levels.  Really tongue in cheek. Every 5 levels is a harder boss.”

The wordsmith talks about it in the game. He picked every one of these lines today, so the picture has to carry them:

- "I built this portal myself, so you might want to stand back a little."
- "It picks a place at random. I could aim it, but where's the fun in that?"
- "I used to choose where it goes. Now it chooses, and honestly it's meaner than me."
- "Just walk toward the light. I know how that sounds."
- "Does the portal hurt? Nobody's ever come back and complained."
- "Every fifth level is a BIG boss. Same idea, more screaming."

So: home-made, heavy, alive, dangerous, glorious. The joke is in HOW it is built. It is painted in full earnest, as rich as the towns.

## The idea: a prize wheel that throws you into a nightmare

An old wordsmith wanted a door to everywhere. What he had was a pile of rune stones, two wagon beams, a lot of rope and no patience.

- **THE WHEEL.** A great wheel of stone stands upright: about twenty wedge stones in an iron hoop the armourer forged, each cut with one sign, no two alike.
  It is the greatest thing in the room: some three and a half heroes across. It is heavy, and one sees what bears it.
- **THE TONGUE.** At its top sits the pointer, like the leather tongue on a prize wheel at a fair: here it is a bent old sword blade, nailed to a beam.
- **THE LIGHT IN IT.** One looks INTO it, not at it: a well of torn, turning light, bright cyan at the rim, night blue and violet toward the bottom. Far down in it
  turn dark pieces of the places it leads to: a tower's top, a dead tree, a lantern, a crown. It lights what stands before it stone by stone: floor, rubble, hero.

## The great moment: it chooses

He walks up. The wheel starts to turn by itself, stone grinding on iron. The blade slaps from stone to stone, clack, clack, clack, and the stone under it flares
each time. Dust jumps out of the joints, the beams knock, the ropes hum. In the light the places fly past, each in its own colours. It slows: clack … clack …
clack. It hangs between two stones. It tips over. CLUNK. One stone blazes, the light tears open, and there is THE PLACE, seen as through a door, in its own light:
the Hollow Wood's blue trees, the swamp, the garden at dusk, the foundry's fire. Its wind comes out over the floor: leaves, snow, sparks or petals.
Two seconds in all. Then he goes in, drawn out long into the light, and is gone.

**Every fifth level** the blade falls on one of the few black stones, which never lit before. It burns pink and gold, all others go out, the fires in the room duck,
and the light in the wheel is dark with a shape that fills it and looks at him: the big boss of that level.

**Coming home** it spits him out: he flies out of the light, lands on his feet, some of his loot clatters after him, and the wheel smokes.

## In his three towns

What he said yes to stays to the dot: people, stalls, ring, floor, light. Only the gate goes, and the wheel stands there.

- **THE CASTLE HALL:** in the right back wall, where the barred arch is, the wordsmith has broken the wall open, wider and higher than the arch. The wheel stands in
  the break on two wagon beams. One of them is the beam that barred the gate, and the children's chalk drawing is still on it. The stones he broke out lie heaped to
  both sides. A line of the ring's light runs through the floor's joints from the ring to the wheel's foot: that is what drives it.
- **THE CAMP IN THE CITY:** it travels with them: the same wheel, roped upright between a wagon and a post, at the place in the square where one sees it as one comes in.
  You choose the place; nothing that is used is moved.
- **THE SHAFT'S RIM:** where the free-standing gate is: it hangs in a crane's chains in the old stone frame, over the edge.

Only one way leads out of a town now. In the castle hall the stairs down are planked over and the round pad at the back is gone; the camp's and the Rim's pads too.

## The craft

- As his floors and towns are painted: `src/art/town_anew.ts`, `camp_anew.ts`, `rim_anew.ts`, `src/art/solid/`, `tools/godot_solid.ts`; the game side `godot/scripts/town_anew.gd`,
  `camp_anew.gd`, `rim_anew.gd`, `town.gd` (its gate: `_lay_gate`, `_step_gate`).
- The wheel turns: painted for every step of the turn, so that stones, chips and light are right in every picture; nothing is a flat picture rotated.
- The places in the light are views painted from his own floors (`--placesanew=all`), not made up. For the stills four are enough: the wood of floor 8, the swamp of floor 10,
  the garden of floor 16, the foundry of floor 3.
- The signs on the stones: made for this wheel, two or three strokes each, readable as cut stone. None that is a real badge of far-right groups: no three-armed upright
  sign, no zigzag with a bar across its middle, no circle with a cross in it, no diamond with legs, no paired bolts, no hooked cross, no sun wheel. Look at the WHOLE wheel
  with this eye too: twenty even spokes with bent ends would be one. Ours is a plain hoop of stones without spokes.
- Cyan is the friend's light, pink and gold the enemy's.
- New code in `godot/scripts/portal.gd`, behind `static var PORTAL := false`, `--portal=1`. Another helper writes the rules at the same time (branch `feat/portal-run`), so this is
  how the two meet: `portal.gd` offers `begin(pick)` (starts the wheel), the signals `locked(pick)` and `gone_in(pick)`, and `come_out()` (he is thrown home). `pick` is a
  dictionary: `{"level": 7, "floor": 8, "name": "THE HOLLOW WOOD", "big": false, "boss": ""}`. Until his file is there, use your own four picks.

## Step 1: stills. Report "THE PORTAL, STILLS", then end your turn

In `docs/audit/2026-12-25/portal/`:

1. `hall.jpg`: the castle hall as the phone shows it (1266 x 585, nothing over it), hero before the wheel, wheel at rest; below it the same at the lock with the wood in it.
2. `wheel.jpg`: the wheel alone, three times enlarged: at rest, turning, locked.
3. `it_chooses.jpg`: eight moments of the spin in a row, at the game's size and doubled.
4. `four_places.jpg`: the four places in the light.
5. `the_fifth.jpg`: the pink one, with a big boss's shape in it (the Moth's: her head and wings).
6. `in_and_out.jpg`: he goes in, he is thrown out, three pictures each.
7. `camp_and_rim.jpg`: the wheel in the other two towns.
8. `flat.png`: the wheel and the hero before it as flat dark shapes at the game's size: does one say at once "a great wheel, a door of light"?

Before you report: lay your hall beside `the_town.jpg` at one size. Is the wheel the thing one looks at first? Is it as richly painted as the forge and the ring? What would a
child say it is? What holds it up?

## Step 2, after my answer: it moves

A bare film of 20 to 25 seconds in the castle hall: he walks up, it chooses, he goes in; he is thrown home; a fifth. Sounds are made by me: write `sounds.json` (what, when).
