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
portal's signs into `wheel.h` out of its own code (`src/art/portal_anew.ts`, SIGNS): run it again when they change there.

Where things are: a phone held sideways (1266 x 585) sees 633 x 292 dots of the 768 x 512, from (67, 132) on. The buttons begin at the phone's
row 254, the line over them at 238: nothing that matters is lower. A squarer screen (330 rows and more) takes the `_tall` form: the name larger,
in 1, 2 and 3 in two rows; in picture 4 the sleeper a little nearer the fire. Picture 1 lies twenty dots further right than its places say
(`cam.cx` in `pic1.cpp` and `pic1a.cpp`, `P.ox` in `over1.py`). Where the name moves, `title_anew.gd` (NAME, NAME_TALL, TALL_TOP) has to be told.

The game makes its picture 960 to 1600 wide across phones and 852 to 1210 across tablets (`main.gd` `fit_screen`), not 1266 everywhere:

    godot --headless --path godot --script res://scripts/check_title_anew.gd

tells for 25 real screens how large it is there, how large a dot of the still comes out, and whether name, hero and foot are in view.

## Picture 1 alive

    tools/title_anew/live.py [samples] ["the pieces to draw again", e.g. "he hand"; "all"]        (python3 with zstandard besides)
    tools/title_anew/prove.py still <a still without flying leaves> [tall]  |  strip <out.png> <x,y,w,h> <times> <columns> <film=first:last:step ...>
    [TITLE_MORE="--portalrun=1"] tools/title_alive_film.sh <out dir>                              (its film, out of the running game; with more switches)

`life.h` is what lives in it, told by numbers: the chieftain's breath, the wind, where he looks, his lids, each finger's lift and press, the
Warrior's weight, breath and look up, strips, scarf, fires, the burning stone. `pic1` and `pic1a` take them as `name=number`, draw one part
alone (`only=he`, `without=name,scarf`; the rest still throws its shade) and many pictures in one go (`list=<file>`, a line a picture).
`live.py` draws every moving thing so, picture by picture, and packs it into `godot/assets/title_anew/live.bin`; `1_plate.png` (`_tall`) is
the still without them, its place in the wheel left open; and the still itself is written again as their first picture. Every film begins at 0
as the still has it.

| film | pictures | a second | what |
|---|---|---|---|
| far, near | 180 each | about 20, faster in a gust | the wood behind him with its air (the dots the shafts of light fall on are marked, alpha 254), the ferns before him |
| he, eyes | 108, 4 x 108 | 24 | his breath, his coat behind it; the eyes half way, on the Warrior, half shut, shut, each through the whole breath |
| trunk, hand | 1, 44 | 24 | the trunk with his hand; the fingers taking hold anew (while it plays, the trunk is not drawn in its box) |
| upper, legs, skirt, scarf | 270, 30, 60, 72 | 24, faster in a gust | the Warrior in four pieces: breath on either foot and the way between, the look up from each |
| fire1, fire2, sign, glow | 48, 48, 48, 1 | 24 | the two pans, the burning stone, his sword's light on the flags |
| turn | 23 | 24 | the wheel going on by one stone, the light growing |
| name, nametall | 1 each | | whose each dot is and how far from its rune's cut, so that each letter can swing and burn up by itself |

In the head of the file besides: the chalk stroke by stroke, how much of each place's light is fire's, the word light's and the wheel's, the
leaves the still has in the air and their ways. MEMORY: 1.6 MB packed, four or eight pictures unpacked at a time.

In the game: `godot/scripts/title_alive.gd` puts it together in a small view of its own, one dot for one, flies leaves, sparks and grit
(`title_leaf.gd` draws one leaf), and `begin()` turns the wheel. `title_light.gd` is the light that comes out of it, painted in that same view: one layer
under the stones, the name and the Warrior (BEHIND: the shafts, `WAYS`, each with its own way, breadth, strength and moment, in the six tones of
`INKS`, torn by dust; the floor under it turns to gold), one over everything (BEFORE: the dust that closes over them at the end), and 46 leaves.
What stands before it goes dark by `dark` in the shaders of title_alive.gd. As it covers all, the view itself is hung on the window (`take`), so that it
stands while the scene is loaded anew; there the dust tears open round the middle of the screen. Its times: `BEGINS`, `BREAKS`, `FULL`, `OPENS`. The chalk is counted by `title_anew.gd` `strokes` and kept in the save's `meta.chalk`, written only with the picture on.
`--titlealive=0` leaves the picture still. The check, in the running game (`--part=chalk`: four walls; `--part=film`: the film's sixteen seconds):

    --only=titlealive --menusanew=1 --titleanew=1 --shots=<dir> --phone=1266x585 --touch=1
