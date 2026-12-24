# tools/eye3d: how the approved picture of the Drowned Eye was painted (docs/audit/2026-12-24/eye-look/approved.jpg, his yes of 24 Dec 2026)

Shapes built in code, every dot asked only WHAT lies there and how the light meets it, then painted dot by dot out of a table of inks. Nothing smooth ever
reaches the picture: no render is shown, only `paint.py`'s dots.

    pip install bpy numpy scipy scikit-image pillow      (bpy 5.3.1, Python 3.13, about 1.1 GB; a machine of our own only, never in the repository)
    python geo.py .055     28 s   head.pkl: the split head, folds, some 65 teeth each with its own bulge of gum, the small eyes (SMALL)
    python geo2.py .055     7 s   rest.pkl: the tongue, its lids, the eye (f looks, up, C middle), four arms with suckers, slime, feelers
    python passes.py       60 s   passes.npz, 585 x 1266: one ray a dot (Cycles, one sample, no bounce)
    python paint.py         5 s   painted.png and painted_close.png (args "x0,y0,x1,y1": what to enlarge three times)

- `passes.npz`: `id` (r = stuff / 32, g = its own tone / 2 + .5, b = depth / 100), `wat` (the water and how near a shore), `n` normals, `ao`, `key` (the
  hard light from the upper left with its shadows), `glow` (his eye's light on things), `wglow` (the same on the water, with the shadows of arms and teeth).
- STUFFS: 1 hide, 2 moss, 3 spots, 4 gum, 5 flesh of the mouth, 6 7 8 a tooth's root, ivory, middle, 9 tongue, 10 lids and feelers, 11 the lid's edge,
  12 white, 13 iris, 14 slit, 15 veins, 16 an arm's hide, 17 its belly, 18 19 a sucker and its cup, 20 slime, 21 wood, 22 iron, 23 cloth, 24 lily leaf,
  25 reed, 26 stone, 27 moss on stone, 28 the sky in the water, 29 water.
- `paint.py`: RAMP = nine inks a stuff, all of them the swamp's own (src/art/fen_anew.ts); `t` the tone out of the dusk, the hollows and the stuff's own
  drawing, smoothed inside each stuff (`sg`) into clean patches; `g`, `gw` his eye's light in hard steps (GLOW on things, LIT on water: deep green far off,
  gold near); few wet lights; ink where one thing ends before another; the water with what stands in it upside down, weed, foam; the enemy's pink edge.
- One unit is a tile of this scene; a dot is .02563 of it. The stone is a stand-in.
