# tools/eye3d: how the approved picture of the Drowned Eye was painted (docs/audit/2026-12-24/eye-look/approved.jpg, his yes of 24 Dec 2026)

Shapes built in code, every dot asked only WHAT lies there and how the light meets it, then painted dot by dot out of a table of inks. Nothing smooth ever
reaches the picture: no render is shown, only `paint.py`'s dots.

    pip install bpy numpy scipy scikit-image pillow zstandard brotli      (bpy 5.3.1, Python 3.13, about 1.1 GB; a machine of our own only, never in the repository)
    python geo.py .055     28 s   head.pkl: the split head, folds, some 65 teeth each with its own bulge of gum, the small eyes (SMALL)
    python geo2.py .055     7 s   rest.pkl: the tongue, its lids, the eye (f looks, up, C middle), four arms with suckers, slime, feelers
    python passes.py       60 s   passes.npz, 585 x 1266: one ray a dot (Cycles, one sample, no bounce)
    python paint.py         5 s   painted.png and painted_close.png (args "x0,y0,x1,y1": what to enlarge three times)

- `passes.npz`: `id` (r = stuff / 32, g = its own tone / 2 + .5, b = depth / 100), `wat` (the water and how near a shore), `n` normals, `ao`, `key` (the
  hard light from the upper left with its shadows), `glow` (his eye's light on things), `wglow` (the same on the water, with the shadows of arms and teeth).
- STUFFS: 1 hide, 2 moss, 3 spots, 4 gum, 5 flesh of the mouth, 6 7 8 a tooth's root, ivory, middle, 9 tongue, 10 lids and feelers, 11 the lid's edge,
  12 white, 13 iris, 14 slit, 15 veins, 16 an arm's hide, 17 its belly, 18 19 a sucker's rim and its hollow (one row, on the arm's inner side), 20 slime, 21 wood, 22 iron, 23 cloth, 24 lily leaf,
  25 reed, 26 stone, 27 moss on stone, 28 the sky in the water, 29 water.
- `paint.py`: RAMP = nine inks a stuff, all of them the swamp's own (src/art/fen_anew.ts); `t` the tone out of the dusk, the hollows and the stuff's own
  drawing, smoothed inside each stuff (`sg`) into clean patches; `g`, `gw` his eye's light in hard steps (GLOW on things, LIT on water: deep green far off,
  gold near); few wet lights; ink where one thing ends before another; the water with what stands in it upside down, weed, foam; the enemy's pink edge.
- One unit is a tile of this scene; a dot is .02563 of it. The stone is a stand-in.

## The same hand, for the game (godot/assets/eye_feast, floor 10, `--eyefight=1`)

The approved head is bent into his poses, not built again. `raw` is a directory outside the repository: its .npz passes are never committed.

    python bake.py <raw> <part> <of> [shot ...]     his body's 97 pictures (shots.py has them, rig.py bends him, mats.py his stuffs); about 4 s and more each
    python belongs.py <raw> [group ...]             the great wrecks, what he spits, the rim of a bite, the bed, what floats in the swamp (`drift`)
    python belly.py / men.py / eyes.py <raw> ...    his stomach and gullet; the 250 pictures of the drowned; the 42 looks of his eye
    python belly.py <raw> room lain                 his stomach bare, and with the pieces of the platform in it, sunk in his flesh (`slab`, `swell`); pack2.py `room` makes the game's two of them: with
                                                   four pieces and with three. In its data 0 is stone, which no fold of his bends
    python water.py <raw> wave|roll                 his great wave in nine moments and, falling on, three more; the churning front after it, five
    python limbs.py <raw>                           arm and tongue, each ONE skin (act1/eye_feast_limb.gdshader bends it along 33 joints)
    python sea.py <assets/eye_feast>                the water's strokes (sea.bin)
    python packall.py <raw> <assets/eye_feast> [group ...]   ink.py paints, pack.py and pack2.py lay on sheets and write feast.json
    python page.py <out.jpg> <own copy> <list.json>          the page of stills
    then: godot --headless --path godot --import

- PAINTED groups: a sheet of ink numbers, and `lays` at half the size (which way a dot looks, how far off, how open to his eye). NO GOLD IS IN THEM:
  act1/eye_painted.gdshader lays it on in hard steps from where his eye is in that frame. `over` is what lies nearer than his tongue (lips, teeth).
- PLAIN groups: 255 colours of their own and a byte a dot, as before (eye, surge, bed, room, gullet, drowned, peel, bits, fly, piece).
- rise, shut, split, gape and looms are one file, front.bin. `tools/bake_eye_feast.ts` made the refused pictures and does nothing without WS_OLD_EYE=1.
- The checks want `--shots=<dir>`; without it they never begin, and print nothing.
- NO THROWN WATER STANDS ROUND HIM: he lifts it (`heave` in eye_feast_draw.gd, `hill` in fen_water.gd) and it runs off him along his folds (eye_painted.gdshader `stream`:
  each dot is asked back up the way its water came, by `lays`); by him and his arm lies no foam: RINGS of light run out over the water (fen_water.gd, `rings`; eye_feast_draw.gd, `ring`).
- The wave is modelled (water.py; group `surge`: 0 to 8 the great one, 9 to 11 it falls on: shut, at half its height, at a third; 12 to 16 the front that runs over the stone); only the film of water on the paving is a shader
  (act1/fen_sheet.gdshader). NO FOAM: strokes run along the wave (`BREAKS`: where it falls first); a front is dark, with one broken line of light. What runs out of his eye (`peel`: his wound, then the same eye emptied, its lids half sunk over the hole) is
  act1/eye_feast_gush.gdshader, the flood eye_feast_room.gdshader, what stands in it eye_feast_shin.gdshader; one amber for all three: eye_amber.gdshaderinc.
- `br: 1` in the manifest: that file is packed with Brotli, no longer Zstandard (sea.bin and limb.bin too). Together they must stay under 14 MB: tests/eye_feast.test.ts.
- limb.bin holds each point once, then the triangles in their order (pack.py `limbs`; eye_feast_draw.gd `_meshes`).
