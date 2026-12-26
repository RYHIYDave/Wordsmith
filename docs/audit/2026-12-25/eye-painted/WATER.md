# The water that runs over a floor: how another hall gets it

1. TWO PARTS. The front, painted: five pictures, `surge` 12 to 16 in `godot/assets/eye_feast/feast.json` and `surge.bin`, high to low. The film behind it, a shader: `godot/scripts/act1/fen_sheet.gdshader`, laid by `FenWave.Sheet` (`act1/fen_wave.gd`).
2. THE FILM: `var s := FenWave.Sheet.new()`, a child of the node the floor's marks lie on, `show_behind_parent = true`, so that heroes and monsters stand over it.
3. EACH FRAME `s.tell(mid, v, thick, wet, seed, t, bites, n)`: `mid` the floor's middle on the screen; `v` how far down the floor the front has come, tiles from its far edge; `t` seconds. A floor without holes: four times `Vector4.ONE`, and 0.
4. RUNNING OFF: `thick` 1 to 0 while `v` goes on from 20 to 34 (it parts into streams), `wet` 1 to 0 from 32 to 48 (the stones stay dark). It runs 22 tiles in 1.6 s.
5. ITS SIZE IS WRITTEN INTO THE SHADER for a floor of 17 by 11 tiles: `abs(x) > 320`, `abs(z) > 207` (lengths; a tile is 37.65), and `Sheet._draw`'s rectangle. Another floor: make these three uniforms, the old numbers as their defaults.
6. THE FRONT: `put("name", "surge", k, W(8.5, v, 24.0), depth)` in `act1/eye_feast_draw.gd` `_rolls`; `k` = 14 to 16 for a low one, 12 to 16 for what a great wave leaves. It is a bow 1944 dots wide that comes TOWARD US; for a sluice at the side it must be made anew.
7. MADE ANEW: `python water.py <raw> roll`, then `python packall.py <raw> <assets> surge` (`tools/eye3d`, Blender's Python). In `roll(i)`: `h` its height, `lag` the bow, `ys` and `zs` its section, `th` the line of light (one or two dots), `gaps` its gaps, `away` how it thins out behind.
8. ITS COLOURS are `RAMPS[31]` in `ink.py`: violet, bottle green, light only at the edge. Another hall: other nine inks, the same strokes.
9. WHAT MAKES IT WATER: strokes run ALONG it; dark, with one broken line of light; behind it one sees the floor's joints. No foam, no white, nothing standing up behind the line.
10. COST: the whole `surge` group holds 14.4 MB while it is up and 1.82 MB on disk, the twelve pictures of the great wave with it; a hall that needs the front alone packs `roll0` to `roll4` as a group of its own (`pack2.py`, `water`).
