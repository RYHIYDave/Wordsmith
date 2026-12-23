THE PRISON ANEW: FLOOR 1, STILLS FIRST
======================================
Base: main d5d9bd810. Your branch: art/prison-anew. Behind a switch, PRISON_ANEW (`--prisonanew=1`), OFF.

WHY
The new places (dunes, canyon, oasis town, pyramid, salt flat) and the salt worm outclass the old floors. The owner was shown old and
new side by side and says yes to doing floors 1 to 5 next. EVERY new hero begins on floor 1, and with one life everybody begins there
again and again: it must be the best looking place in the game, not the oldest. You paint floor 1. What you find becomes the way floors
2 to 5 are painted by others after you.

WHAT IS WRONG WITH IT TODAY (looked at: godot run of floor 1, and --touch=1 --phone=1266x585)
- The place floats in nothing: beyond its walls and under its edges is plain black. Of the picture 26 to 40% is nearly black, 73 to 81%
  dark, 2 to 3% light. For comparison THE CANYON, also a dark place: 2 to 4% nearly black, 14 to 29% light; THE PYRAMID, indoors: 0% and 25%.
- One green-grey pattern of equal tiles from wall to wall, the same amount of small detail everywhere: nothing big, nothing quiet.
- Nothing throws a shadow: pillars, walls, roots, coffins, monsters. The light is a soft round spot that goes with the hero.
- The moonbeams are pale tubes. The walls are low flat strips of pictures.
- One can't tell what the place IS.

WHAT IT MUST STAY (the owner's own words and picks: they hold)
- THE KING'S TOMB, right under the town's castle: pale carved stone, effigies, faded banners, thick roots breaking through the vaults, moss,
  dripping water, the Warden's iron on the king's tombs (his pick of three looks: "B, roots break in").
- AT NIGHT, moonlight instead of sun, until the ride up from floor 5 has brought the morning (night.gd); his pick: "Darker, bright
  moonbeams". So: a dark place, and light that is really bright where it falls. After the morning the same place by daylight.
- "Look at all the black empty space. I don't like that" (of floor 2). Of black wall tops: "I'd like an actual wall there". Of the slanting
  corners: "Make it look correct": the wall flows on. Full walls on floors 1 to 5 as in the city, and the one soft window round the hero and
  the nearest monster behind a wall (SEE_ONE) as today.
- Every floor is themed after its boss (the Warden, a dead king's jailer). No writing anywhere. Cyan glows are the friend's, pink and gold the
  enemy's. No pages, no library.
- THE SAME MAP: every wall, door, stair, chest, pack, way and step where it is today, in all four layings (floor1v4, _n1, _n2, _n3); the
  walk grid is not touched. Your place is what is SEEN.

WHAT WE WANT TO SEE
1. ONE LIGHT, OBEYED. The moon stands outside, upper left. It comes in through what is broken: a fallen vault, a grate, a cracked dome with
   roots hanging through; and it falls as GREAT SLABS OF LIGHT with hard edges, shaped by what it passed: the grate's bars, the root's
   branches lie on the floor as shadow. Pillars, tombs, walls, the hero and every monster that walks through a slab throw a long sharp shadow
   to the lower right. In the air of a beam: dust, a drip that flashes. Not tubes: the light is on the THINGS.
2. DARK, BUT NEVER BLACK. Between the slabs the stone is deep blue and violet, and one can see it: big shapes, the joint of a slab, a face on
   a tomb. Aim: nearly black (brightest channel under 16) at most 4% of the picture without the HUD, light (128 and over) at least 12%, and
   the middle value 45 or more, on every screen of the floor, not only on the best one.
3. THE PLACE GOES ON. Beyond the walls: more of the tomb: colonnades, stairs, a gallery with stone kings, far beams, in three depths that slide
   slowly against each other, veiled by cold mist. Where the floor breaks off, the eye goes DOWN: a crypt under the crypt, water far below with
   the moon in it. Nowhere plain black. (It must be clear at once where one can walk: what is beyond is calmer, colder and paler in contrast.)
4. BIG SHAPES FIRST, THEN QUIET. Slabs of two and three tiles, worn hollow in the middle where people walked; one sunk corner with standing
   water that MIRRORS a beam and the hero; roots as thick as a man that heave the floor; tombs with a king lying on them, chained by the
   Warden. Between them calm floor on which a fight can be read. Every monster and the hero must stand out from the ground under him at one
   times, on a phone, at arm's length.
5. EVERY MATERIAL ANSWERS THE LIGHT IN ITS OWN WAY: pale worn marble, wet flagstone, bronze gone green, black iron, root bark, moss (only
   where water runs and light falls), cloth. Six or seven tones a material whose colour turns to violet and indigo in the dark; hardly any
   ink; the same grain as the figures (two picture dots to a game pixel).
6. WALLS WITH WEIGHT: big dressed stone, deep niches with real shadow in them and dead kings of stone or bone in armour standing there, a
   wall one can feel the thickness of, its top seen.
7. TORCHES are small warm islands against the blue: they light the stone round them and the side of whoever goes by.
8. THE HERO'S OWN SOFT POOL (look.gd's hole in the dark) gets much weaker: enough that he is never lost, not a lamp he carries.

SEE HOW IT IS DONE BY THOSE WHO DID IT: art/desert-pyramid at 1787b7419 (indoors, beams, statues, shadows; src/art/pyramid*, its bake tool, its
docs/audit/2026-12-23/pyramid/), art/desert-canyon-2 at bf403ae99 (rock lit by one slot of sky; docs/audit/2026-12-23/canyon/). HELPERS.md
section 9 is the bar all art is held against. Take what is good in how they store ground, heights and shade; you need not take their files.
Today's floor: src/art/tomb.ts, tomb_gate.ts (its pieces), godot/scripts/look.gd (how a place is laid out, its dark and its lights), night.gd,
ground_art.gd, tools/godot_looks.ts, godot_new_floors.mjs, assets/looks/floor1*.

STEP 1, NOW: STILLS (that is this order)
Four pictures at the phone's size (1266 x 585, touch, HUD on), out of the running game if you can, else painted over the real map with the
real camera, the real figures and the HUD: (a) the first room, what a new player sees first; (b) a fight: the hero and a pack of eight, half of
them in a slab of moonlight; (c) an edge where the floor ends and the deep begins; (d) the Warden's hall with his gate. For each TODAY on the
left, NEW on the right, the same place, the same camera: docs/audit/2026-12-23/prison/floor1_look.png (and each new one alone at full size).
Under each its three numbers (nearly black, light, middle).
Say with them: how you would build the whole floor for all four layings (what is painted once, what is worked out for each laying, what is live),
what it costs in memory and on disk (today's floor measured the same way; you may not cost more; one byte a dot with a list of colours is the
house's way), draw calls at the busiest place (under 250), and how long the whole floor would take you.
Report's first line exactly: "THE PRISON ANEW: STILLS". Then end your turn; the answer comes as a message.

STEP 2 (after my answer): the whole floor in all four layings, by night and by day, the Warden's hall, the stairs and gates that move, chests,
barrels and urns in the new light, a film of a walk through it (60 to 80 s, with sound).
