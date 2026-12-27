# Levels 6, 7 and 9: each a place of its own (26 December 2026)

His words: “Check all the levels and make sure each is unique enough to stand on its own”. Looked at side by side, three of the 23 are too
plain. To the first ideas (giants in the cliffs, a nest of stolen things, birches with eyes) he said: “Tone the ideas down, they don’t need
to be that extreme.  Try again.” Then he said YES to exactly this text:

> The quarry (6): a real working quarry, big steps cut into the rock, wooden cranes, green water standing at the bottom.
> The eyrie (7): snow on the path, a low sun over the clouds, her nests of sticks and bones along the cliffs.
> The forest (9): an autumn wood, red and gold leaves on the ground, thick old trees, hollow trunks lying around.

So: real, calm, clear places, richly painted. No giants, no faces, no eyes, no treasure, nothing more than the text says.

## FIRST ONE PICTURE OF EACH. Nothing more is built before he has seen it.

One picture out of the running game, 1266 x 584, bare (no buttons, map, names), the portal on, a typical OPEN place of the way (not the boss's
hall), the Warrior walking and three or four of the level's own monsters near him, as a player sees it. And the same spot as it is today, as a
second file. Behind a switch of its own, off: `--quarrycut=1`, `--eyriesnow=1`, `--autumnwood=1`.
Folder docs/audit/2026-12-26/levels-679/: `6_quarry.jpg`, `6_today.jpg`, `7_eyrie.jpg`, `7_today.jpg`, `9_wood.jpg`, `9_today.jpg`.

## Told apart from the other twenty at one glance

What the others own, so do not come near it: 1 violet crypt with moonbeams; 2 a cold blue night yard with teal roofs; 3 black iron, hot coals; 4 a
golden hall of bones; 5 black with beating pink veins; 8 orange sand between violet rock; 10 a violet swamp, gold in the water; 11 a rose town
square, red tiled roofs; 12 orange brick round green basins; 13 straw yellow fields with great white cloths; 14 lilac wards; 15 red walls, white
busts; 16 dark green gardens at dusk; 18 silver mirrors; 19 a castle by the sea, green and gold; 20 black and white in fog; 21 deep green jungle
with shafts of sun; 23 a violet shore with whale bones.

## 6, THE UNFINISHED CUT (src/art/quarry_anew.ts, quarry_deep.ts; godot/scripts/quarry_anew.gd; floor6v3 and _n1 to _n3)

Today: a wide plain of pale sand plates with a few crates. Wanted: one stands IN the cut.
- The rock rises round the open places in two or three big clean steps, each about man high to twice man high, straight as sawn, with the long lines
  of the drills and wedges, a half loosened block here and there, ladders, a plank way.
- The floor is sawn stone, not sand: broad pale slabs with cut lines, wedge holes, chips and dust in the corners, a sledge track worn into it.
- Two or three wooden cranes (tall, a boom, a rope, a block hanging in it), blocks on rollers, sledges.
- At the low side of the open place the cut goes on down, and there stands still green water: clear at the edge so that one sees the steps go down into
  it, deep green farther out. It lies beyond the edge the hero cannot pass.
- Light: hard high sun, short sharp shadows; the water throws a few calm bright lines on the lowest step.
- THE STONE KEEPS ITS COLOUR: the Unfinished tears himself out of this wall and the golems are cut from it (golem_right_stone.ts, unfinished_anew.ts). Never two
  kinds of stone. His hall stays as it is until he has said yes.
- He wants it mostly open, few narrow ways.

## 7, THE QUEEN'S EYRIE (src/art/ledge_anew.ts, ledge_deep.ts, ledge_kit.ts; godot/scripts/ledge_anew.gd; floor7v3 and _n1 to _n3)

Today: grey road, grey rock, grey everywhere. Wanted: high up, cold, early.
- Snow on the path: trodden in the middle down to the rock, deep and clean at the edges, footprints, blown drifts against the cliff, icicles under overhangs.
- A low sun over the clouds: the sea of clouds below the road is rose and gold on its tops and blue in its hollows, and the same warm light lies
  from the side on every edge of rock and snow; the shadows are long and blue. It comes from one side for everything.
- Her nests along the cliffs, on ledges over and under the road: great rounds of sticks, laid across each other, bones among them, dark feathers, white
  streaks on the rock below. Three or four in a picture's length at most, each another size. A nest must read as a nest, not as a wreath or a basket.
- What he said of this place and what stays: a cliff side trail with cliff above and below, a mountain that looks like a mountain, the town under its dome far below.

## 9, THE HOLLOW WOOD (src/art/pinewood_anew.ts, pinewood_things.ts; godot/scripts/pinewood_anew.gd; floor9 and _n1 to _n3; tools/pinewood_look.ts)

Today: a plain green lawn with a ring of small pines. Wanted: an old wood in late autumn.
- The ground: dark earth and moss under red and gold leaves. The leaves lie in DRIFTS and calm large patches, thick against roots, blown thin on the way; single leaves
  only few. No confetti, no even sprinkle, no quilt.
- Thick old trees: trunks a tile and more across, roots over the ground, bark in large planes, crowns of deep red and old gold at the place's edges so that they
  never cover the floor. Behind them the wood goes on in darker, cooler rows.
- Hollow trunks lying around, stumps, a split one still standing, mushrooms on the shady side. All hollow ones dark inside.
- Light: low, through thin crowns, a few soft round coins of sun; a leaf falls now and then (a handful at a time, slowly).
- Deep red, wine and old gold with cool blue green shade: not the orange of level 8, not the straw of 13.
- He wants it very open, big open places, the river with little bridges, no walls.

## Rules for all three

- docs/audit/2026-12-23/HELPERS.md and docs/art/RULEBOOK.md first. The painted look: large calm planes, three to five clear tones a stuff, thin seams, no black outlines.
- Lessons of today, his words: walls with missing pieces and floors with idle platforms are wrong; light like a flat stencil is wrong; nothing large stands in the middle of the way.
- Monsters, hero and the pink signs must stand out from the ground: a body's middle lightness at least 50 of 255 away from the floor's.
- Middle of the picture between 76 and 127, less than 27 of 100 darker than 40.
- src/art/mountain_solid.ts is shared by five levels: add your stuffs in a file of your own (quarry_cut.ts, eyrie_snow.ts, autumn_wood.ts), change none of the old ones.
- Before you report, three words: show the picture to yourself at the phone's size and say what place it is. Then hold it beside docs/audit/2026-12-26/join-26-dec/glance/levels_1.jpg (branch
  feat/join-26-dec): is it as rich as the best of them?

Reports, each a commit whose message begins with these words: "LEVEL 9: ONE PICTURE", "LEVEL 6: ONE PICTURE", "LEVEL 7: ONE PICTURE", with what is in it, what is staged, middle and dark share, draws a frame.
Then wait for the word. After his yes the same helper builds the whole level.
