# The town's cage comes up through a trap door (pictures for his yes; off in the game)

His words, from the queue's drop box, 29 Nov 2026, 09:30: “i want the cage in town to appear when you ride the cage up from the
fleshmancer's lair.  have some sort of trap door slide open and the cage slides up then the character rides up and steps out.
until that time, i dont want a cage in the main town.”

The Art lane's part of the card (branch `art/animate-the-trap-door-sliding-open-and-the-cage`). Nothing of it shows in the game
as it plays: `town.gd` `CAGE_RISES` is off. When the cage has come up, his arrival playing the film, and the save are the Build
lane's part.

## What it is

- **Before** (`still_1_before*.png`; by night, as the town is until the ride up brings the morning): no cage in the hall's near
  corner. In its floor a hatch: a low kerb of the hall's own stone with iron at its corners, two leaves of old oak bound with
  iron, shut, a ring on each; and the hoist's cable, down out of the dark overhead through an iron eye where the leaves meet.
- **The film** (120 frames at 30 a second; 4.1 s with the landing's hold): the cable snaps taut and runs; two knocks under the
  leaves, and they jump, dust out of their seams; the latch lets go, the leaves hang a breath and whip apart under the kerb and
  strike their stops (the screen kicked, dust and sparks out both sides); out of the dark of the shaft (its timbers and a guide
  seen down it) the cage comes up with him in it, fast and slowing, its gate rattling, sparks off its shoes; it overshoots, the
  catches are thrown in, and it drops onto them (the screen kicked, everything held a tenth of a second, dust all round, sparks,
  the mine's grit thrown off its roof, its cable slumping in loops), bounces, settles; its gate rattles back and strikes its
  stop; he walks out of it onto the hall's edge row and turns to look up the hall.
- **After** (`still_5_after*.png`): the cage standing where it stands today, over the open hatch on its catches, its gate open,
  its cable up into the dark, a little of the mine's grit left on the flags.

The cage is floor 5's own, to the pixel (the same painter, `src/art/shaft.ts` `paintCage`): the lair's cage and the town's are
plainly one. Two things differ from the cage that stands in town today, and are his to say no to:

1. **The timber posts round it are gone.** Today's is floor 5's whole shaft head (four posts, beams, guides, a candle). Here only
   the cage comes up through the floor, on its cable: a head of posts standing in the corner before the ride would still read as
   "a cage in town", and posts rising out of a hall's floor would not read at all.
2. **Its gate faces the hall's edge row** (down and to the left on the screen), where today's faces up and to the left. The tile
   today's gate opens onto is one the rules shut to him (`game/ways.ts` `shaftTiles`), so he has always left it through its bars;
   turned as floor 5's is, he walks out of its open gate onto floor he may walk, and no rule changes.

## The pictures

- `contact_sheet.png`: the film's moments in order, cut to the corner, each with its frame and what happens in it.
- `still_1_before.png`, `still_2_door_opening.png`, `still_3_cage_rising.png`, `still_4_steps_out.png`, `still_5_after.png`:
  the game's whole screen as a phone shows it (1266 x 584, a phone's 2532 x 1170 halved, the touch controls on); `*_close.png`:
  the corner cut out of each, at twice that size.
- `town_cage.mp4` (H.264, 1266 x 584, 18.8 s, 1.6 MB, no sound): the whole of it as it would be played: the town before, by
  night; down in the Fleshmancer's lair, he dead, the cage come down, walked into; up into town through the hatch, the morning
  come; out, and off across the hall, the cage standing behind him.
- `town_cage_close.mp4` (844 x 600, 7.2 s): the same frames of the town's part, the corner at twice the size.

## How each is made again

From the repository's root, Godot 4.7.2 (`godot --headless --path godot --import` once in a fresh checkout):

1. The sheets, if the painter changes (`npm install` once): `npx tsx tools/godot_town_trap.ts`, then the import again.
2. The stills and what must hold of them (13 of 13):
   `xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --only=towncage --shots=<dir> --phone=1266x585 --touch=1`
   then `python3 docs/mockups/town_cage/sheet.py <dir>` (the contact sheet and the ten stills).
3. The film, every frame the game draws kept as `f_00000.png` and on:
   `xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --only=towncage_film --shots=<dir2> --phone=1266x585 --touch=1`
   then `ffmpeg -framerate 30 -i <dir2>/f_%05d.png -c:v libx264 -preset slow -crf 22 -pix_fmt yuv420p -movflags +faststart town_cage.mp4`
   and, for the close one,
   `ffmpeg -framerate 30 -start_number 284 -i <dir2>/f_%05d.png -frames:v 215 -vf "crop=422:300:422:112,scale=844:600:flags=neighbor" -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -movflags +faststart town_cage_close.mp4`.

The film's check stands in for Build's wiring: it puts the switch on, shows the hatch shut, and starts the film itself as the
town is laid after the ride up.

## What the game gets (for the Build lane)

- `godot/assets/town/cage/stills.png` + `stills.json` (512 x 114: before and after, always held) and `film.png` + `film.json`
  (2048 x 1137, 251 pictures: fetched as the film begins, let go as it ends). `film.json`: `fps` 30, `frames` 120, `pics`
  ([x, y, w, h, ox, oy], from the shaft's middle on the floor), `flat` / `back` / `front` (the picture each frame shows in each
  layer, -1 none), `lift` (the cage's floor over the hall's, picture pixels, frame by frame), `open`, `jolts`, `beats`.
- `godot/scripts/town_cage.gd`: the node. `show_before()`, `show_after()`, `play(hero, wait)`; signals `jolt(what, hard)`,
  `gate_open`, `done`. It draws the three layers on the shaft's tile (the layout's `shaft`, (20.5, 18.5)), `flat` in the floor,
  `back` and `front` among the figures; lifts the hero with the cage (`hero.gd` `ride`), hides what of him is under the floor,
  holds the player's hands off him, walks him out (1.05 tiles toward +y, to (20.5, 19.55), at half his pace) and turns him to
  look up the hall (facing (-0.71, -0.71)); kicks the screen at the four hardest jolts (the harder knock, the leaves' stops, the
  landing, its bounce); plays no sound.
- `godot/scripts/town.gd`: `CAGE_RISES` (static, off). On, the town makes a `town_cage` (`town.cage`) in place of the look's shaft
  head (`look.gd` `_cage_out`), `show_before` if `town.cage_up` is false as the town is laid, else `show_after` (`cage_up` is
  true unless Build sets it: on with nothing else wired, the cage stands as it does now).
- The beats, in seconds from `play` (after its `wait`; the landing's 0.1 s hold counted): the cable taut 0.07; the knocks 0.2
  and 0.5; the latch 0.73; the leaves begin to slide 0.87 and strike their stops 1.13; the cage's roof first seen 1.2; the
  catches thrown in 2.2; the cage lands 2.3 (held to 2.4); its bounce lands 2.57; the gate moves from 2.77 and strikes its stop
  at 3.3; he steps out from 3.37 and is out by about 3.85; `done` at 4.1.
- Build's part, as the card has it: until he has first ridden up from floor 5 the town is laid with `cage_up` false; on that
  first ride (`ways.gd` `_go`, `main.go_to("town", "cage")`), as the town is laid and before the curtain lifts, `town.cage.play(hero,
  <the curtain's time>)`; on `done`, the cage is up for good, and the save remembers it; every other coming into town,
  `cage_up` as saved. And `CAGE_RISES` on, at his yes.

## The wiring, and the film with its sound (the Build agent, 29 Nov 2026; still off in the game)

Build's part is done behind the switch (godot/README.md, "The town's cage comes up through a trap door", THE WIRING, says all of
it): `godot/scripts/town_cage_ride.gd` (no cage until he has ridden up, `loot.cage_up`, saved as `cageUp`; the first ride plays
the film as the town is laid under the curtain; the jolts' sounds, each by its kind and all the game's own), checked by
`--only=cageride` (`godot/scripts/check_cage_ride.gd`, 27 of 27). Nothing in it knows the film's length, how many jolts it has
or what they are called: sheets drawn again drop in.

THE FILM WITH ITS SOUND FOR HIS YES is not made yet: at his answer on the pictures (as the dispatcher passed it on, 29 Nov
2026, by 14:18: “No cable before the ride”) Art draws the look before the ride and the film's first beats again first. When
those are in, from the repository's root, one command:

    python3 docs/mockups/town_cage/film_with_sound.py [a folder to work in]

It makes `town_cage_ride_sound.mp4` (H.264 and AAC, 1266 x 584, 30 a second; about 14 s and 1.4 MB as tried on the first
sheets) and `town_cage_ride_sound_sheet.png` (its key frames, each jolt of the film among them, with its time and what is in
it) here: the game as it plays with the switch on (`--only=cageride_film`), the hero in the lair with the Fleshmancer dead and
the cage down, into it, up into town through the hatch, out and off across the hall; then a second ride, set down in the
standing cage, to show that the film plays once. How: one run under `--fixed-fps 30` with Godot's movie writer on for the
sound (its picture is 960 x 540 whatever the window, and is used only to find the step); the check keeps every frame of the
two rides as a phone shows it and says which of the game's frames they were; the sound of just those frames is cut out and
laid under them, in step to the frame (tried: each blow's sound begins within a frame after its picture). Needs `xvfb-run`,
`ffmpeg` and Python's PIL.

## Sound (not Art's; for the Sound lane to say)

Already in `godot/assets/sound` and likely to suit: `f5_winch` (the cable running), `cage_up` (the lair's own ride up: the cage
rising), `slam` or `gate_fall` (the leaves striking their stops; the cage landing), `f3_chains` (the cable slumping),
`portcullis` or `f3_bars` (the gate rattling back), `door` (the latch). Nothing there is a pair of wooden leaves sliding in
stone: that one would be new, if Sound wants it. The node tells each jolt as its frame comes (`jolt(what, hard)`).
