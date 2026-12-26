# The start screen painted anew: how its four stills are made

    tools/title_anew/make.sh [samples 1..5] [which, e.g. "1 4"]

writes `godot/assets/title_anew/<name>.png` and `<name>_tall.png` (768 x 512 dots each). The same comes out every time.
The game shows one with `--titleanew=1` to `4` (`godot/scripts/title_anew.gd`, off). Nothing of the ring on the hill is touched.

1. `pic<n>.cpp` builds a picture solid out of shapes and lights it (`eng.h`): a dot is looked at in N x N places, belongs to the part most of
   them see, takes the tone of the middle one, and that tone's ink out of nine for each stuff. Flat pieces and whole steps, no blending, no
   dithering. `pic1a.cpp` is what is seen in the wheel, `pic4a.cpp` the world beyond the wall; each has a camera of its own.
2. `over<n>.py` paints over it by hand, dot by dot (`draw.py`): faces, hands that show, the coin, crest and helm, socks, sparks, steam, sky and
   moon, leaves, the edge of light round a friend (cyan) and an enemy (pink).
   THE HAND-DRAWN PLACES ARE TOLD IN THE PHONE'S OWN DOTS: move a figure in `pic<n>.cpp` and its face has to move with it.
3. `sheet.py` lays the pages out that are looked at.

The kit: `kit.h` (inks, kinds of light, limbs, cloth, hands, chains, ropes, boards, fire), `letters.h` (the nine letters and THE LOGO,
`logo()`: the same in all four, each letter on its own chains, in one row or two, with a light of its own), `warrior.h`, `mage.h`, `four.h`
(Cannoneer, Gladiator, Brawler), `necromancer.h`, `smith.h`, `stoker.h`, `troll.h`, `eye.h`, `wheel.h`, `loot.h`. `signs.py` takes the
portal's twenty signs into `wheel.h` out of its own code (`src/art/portal_anew.ts`, SIGNS): run it again when they change there.

Where things are: a phone held sideways (1266 x 585) sees 633 x 292 dots of the 768 x 512, from (67, 132) on. The buttons begin at the phone's
row 254, the line over them at 238: nothing that matters is lower. A squarer screen (330 rows and more) takes the `_tall` form: the name larger,
in 1, 2 and 3 in two rows; in picture 4 the sleeper a little nearer the fire. Picture 1 lies twenty dots further right than its places say
(`cam.cx` in `pic1.cpp` and `pic1a.cpp`, `P.ox` in `over1.py`). Where the name moves, `title_anew.gd` (NAME, NAME_TALL, TALL_TOP) has to be told.

The game makes its picture 960 to 1600 wide across phones and 852 to 1210 across tablets (`main.gd` `fit_screen`), not 1266 everywhere:

    godot --headless --path godot --script res://scripts/check_title_anew.gd

tells for 25 real screens how large it is there, how large a dot of the still comes out, and whether name, hero and foot are in view.
