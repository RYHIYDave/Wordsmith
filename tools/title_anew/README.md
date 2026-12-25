# The start screen painted anew: how its four stills are made

    tools/title_anew/make.sh [samples 1..5] [which, e.g. "1 4"]

writes `godot/assets/title_anew/<name>.png` and `<name>_tall.png` (704 x 512 dots each). The same comes out every time.
The game shows one with `--titleanew=1` to `4` (`godot/scripts/title_anew.gd`, off). Nothing of the ring on the hill is touched.

1. `pic<n>.cpp` builds a picture solid out of shapes and lights it (`eng.h`): a dot is looked at in N x N places, belongs to the part most of
   them see, takes the tone of the middle one, and that tone's ink out of nine for each stuff. Flat pieces and whole steps, no blending, no
   dithering. `pic1a.cpp` is what is seen in the wheel, `pic4a.cpp` the world beyond the wall; each has a camera of its own.
2. `over<n>.py` paints over it by hand, dot by dot (`draw.py`): faces, hands that show, the coin, crest and helm, socks, sparks, steam, sky and
   moon, leaves, the edge of light round a friend (cyan) and an enemy (pink).
   THE HAND-DRAWN PLACES ARE TOLD IN THE PHONE'S OWN DOTS: move a figure in `pic<n>.cpp` and its face has to move with it.
3. `sheet.py` lays the pages out that are looked at.

The kit: `kit.h` (inks, kinds of light, limbs, cloth, hands, chains, ropes, boards, fire), `letters.h` (the nine letters, the sign they hang
from, in one row or two), `warrior.h`, `ranger.h`, `four.h` (Cannoneer, Gladiator, Brawler, Necromancer), `smith.h`, `stoker.h`, `troll.h`,
`eye.h`, `wheel.h`, `loot.h`.

Where things are: a phone held sideways (1266 x 585) sees 633 x 292 dots of the 704 x 512, from (35, 132) on. The buttons begin at the phone's
row 254, the line over them at 238: nothing that matters is lower. A squarer screen (330 rows and more) takes the `_tall` form: the name in two
rows, and in picture 4 the sleeper a little nearer the fire.
