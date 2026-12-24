# All the painted floors in one build

`--placesanew=all`, or a list (`--placesanew=3,7,21`; 21 is the last hall). Off unless given. `--prisonanew=1` and `--lastanew=1` still work.

- `godot/scripts/places_anew.gd`: the one table: which script paints which floor, which check looks at it. A new place is one line there.
- `tools/solid_places.ts`: the same for the baker, `tools/godot_solid.ts <place> <laying>`. tsc does not look into `tools/`: bundle it to check.
- `godot/scripts/solid_place.gd`: what all places share, the shader too. A floor's own script may add to the shader, never name a thing twice:
  floors 9, 11 and 16 each broke it that way once. Look at a PICTURE after every such change: the game runs on with a broken shader.
- `--only=allplaces --floor=N --part=still|show|walk|old|film [--laying=] [--at=x,y]` (`check_all_places.gd`).
- `tools/places_all.sh <out.mp4> <work> [floors]`: the film. `CUT_ONLY=1` cuts it again without filming.
- `--part=inked`: the hero with his sheets as places in a list (ink.gd, the packed heroes): figure, shadow, glass, water the same dot for dot. A place that draws
  a figure with a shader of its OWN must look the list up too: iron_anew (sort 3), gallery_anew (`listed`), house_anew (`InkArt.dress`) show how.
- `check_cell_row_floor.gd` cannot read the packed layings: give it `--newfloor=0`, or it stops with a script error when chance deals it one.
