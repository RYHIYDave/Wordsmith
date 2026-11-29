# The town's cage comes up through a trap door (pictures for his yes; off in the game)

His words, from the queue's drop box, 29 Nov 2026, 09:30: “i want the cage in town to appear when you ride the cage up from the
fleshmancer's lair.  have some sort of trap door slide open and the cage slides up then the character rides up and steps out.
until that time, i dont want a cage in the main town.”

The Art lane's part of the card (branch `art/animate-the-trap-door-sliding-open-and-the-cage`). Nothing of it shows in the game
as it plays: `town.gd` `CAGE_RISES` is off. When the cage has come up, his arrival playing the film, and the save are the Build
lane's part.

**The second look, at his word on the first.** Shown the first pictures and asked “Is this how you want it to look?”, his
answer, 29 Nov 2026, by 14:18: “Change something”; asked what should change, his one pick: “No cable before the ride”. The
first had the hoist's cable hanging down through the shut hatch, and the cage hauled up on it. So: before the ride only the
hatch, nothing standing or hanging over it; and since a cage come up out of the floor cannot hang from a rope that was not
there, no cable is drawn at any time: the cage is driven up the shaft's own guides from under the floor (its shoes strike
sparks off them as it comes), and after the ride it stands with nothing overhead. Where the cable went through the leaves an
iron bolt now lies across their meeting, and shoots back as the latch lets go. The rest stands as he saw it.

## What it is

- **Before** (`still_1_before*.png`; by night, as the town is until the ride up brings the morning): no cage in the hall's near
  corner, and nothing standing or hanging there. In its floor a hatch: a low kerb of the hall's own stone with iron at its
  corners, two leaves of old oak bound with iron, shut, a ring on each, an iron bolt shot across where they meet.
- **The film** (120 frames at 30 a second; 4.1 s with the landing's hold): two knocks under the leaves, and they jump, dust out
  of their seams; the bolt shoots back, the leaves hang a breath and whip apart under the kerb and strike their stops (the
  screen kicked, dust and sparks out both sides); out of the dark of the shaft (its timbers and a guide seen down it) the cage
  comes up with him in it, driven up its guides from below, fast and slowing, its gate rattling, sparks off its shoes; it
  overshoots, the catches are thrown in, and it drops onto them (the screen kicked, everything held a tenth of a second, dust
  all round, sparks, the mine's grit thrown off its roof), bounces, settles; its gate rattles back and strikes its stop; he
  walks out of it onto the hall's edge row and turns to look up the hall.
- **After** (`still_5_after*.png`): the cage standing where it stands today, over the open hatch on its catches, its gate open,
  a little of the mine's grit left on the flags; no cable over it.

The cage is floor 5's own, to the pixel but for its cable (the same painter, `src/art/shaft.ts` `paintCage`; its bridle chains
and their shackle still on its roof): the lair's cage and the town's are plainly one. Two things differ from the cage that
stands in town today; he was offered the first to change and did not pick it:

1. **The timber posts round it are gone.** Today's is floor 5's whole shaft head (four posts, beams, guides, a candle). Here only
   the cage comes up through the floor: a head of posts standing in the corner before the ride would still read as "a cage in
   town", and posts rising out of a hall's floor would not read at all.
2. **Its gate faces the hall's edge row** (down and to the left on the screen), where today's faces up and to the left. The tile
   today's gate opens onto is one the rules shut to him (`game/ways.ts` `shaftTiles`), so he has always left it through its bars;
   turned as floor 5's is, he walks out of its open gate onto floor he may walk, and no rule changes.

## The pictures

All made again from the second look (no cable), 29 Nov 2026.

- `contact_sheet.png`: the film's moments in order, cut to the corner, each with its frame and what happens in it.
- `still_1_before.png`, `still_2_door_opening.png`, `still_3_cage_rising.png`, `still_4_steps_out.png`, `still_5_after.png`:
  the game's whole screen as a phone shows it (1266 x 584, a phone's 2532 x 1170 halved, the touch controls on); `*_close.png`:
  the corner cut out of each, at twice that size.
- `town_cage.mp4` (H.264, 1266 x 584, 18.8 s, 1.6 MB, no sound): the whole of it as it would be played: the town before, by
  night; down in the Fleshmancer's lair, he dead, the cage come down, walked into; up into town through the hatch, the morning
  come; out, and off across the hall, the cage standing behind him.
- `town_cage_close.mp4` (844 x 600, 7.2 s): the same frames of the town's part, the corner at twice the size.
- `town_cage_ride_sound.mp4` (H.264 and AAC, 1266 x 584, 14.4 s, 1.4 MB) and `town_cage_ride_sound_sheet.png` (its 15 key
  frames): the Build lane's film WITH ITS SOUND, from the game's real ride with the switch on (below).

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

- `godot/assets/town/cage/stills.png` + `stills.json` (512 x 94: before and after, always held) and `film.png` + `film.json`
  (2048 x 865, 244 pictures: fetched as the film begins, let go as it ends). `film.json`: `fps` 30, `frames` 120, `pics`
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
- The beats, in seconds from `play` (after its `wait`; the landing's 0.1 s hold counted): the knocks 0.2 and 0.5; the latch
  (the bolt shooting back) 0.73; the leaves begin to slide 0.87 and strike their stops 1.13; the cage's roof first seen 1.2; the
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

THE FILM WITH ITS SOUND FOR HIS YES was made once Art's second look (no cable) was in (29 Nov 2026; `--only=cageride` 27 of
27 on the new sheets, its eight jolts each told and of a kind the wiring knows). From the repository's root, one command:

    python3 docs/mockups/town_cage/film_with_sound.py [a folder to work in]

It makes `town_cage_ride_sound.mp4` (H.264 and AAC, 1266 x 584, 30 a second; 14.4 s and 1.4 MB) and `town_cage_ride_sound_sheet.png` (its key frames, each jolt of the film among them, with its time and what is in
it) here: the game as it plays with the switch on (`--only=cageride_film`), the hero in the lair with the Fleshmancer dead and
the cage down, into it, up into town through the hatch, out and off across the hall; then a second ride, set down in the
standing cage, to show that the film plays once. How: one run under `--fixed-fps 30` with Godot's movie writer on for the
sound (its picture is 960 x 540 whatever the window, and is used only to find the step); the check keeps every frame of the
two rides as a phone shows it and says which of the game's frames they were; the sound of just those frames is cut out and
laid under them, in step to the frame (tried: each blow's sound begins within a frame after its picture). Needs `xvfb-run`,
`ffmpeg` and Python's PIL.

## Sound (not Art's; for the Sound lane to say)

Build has given each jolt a sound the game already has, by the words of its name (`town_cage_ride.gd` KINDS; the eight jolts
of the second look all keep their words: knock, harder knock, latch, leaves and stops, catches, cage lands, bounce, gate). Two
of its choices were made for the first look's cable and are for Sound or Build to keep or drop now that none is drawn:
`f3_chains`, low, at the landing ("its cable slumping in loops": the cage's bridle chains are still on its roof, so it may
stand for those), and `f5_winch` through the rise (the winch is now under the floor, unseen). Nothing in the game is a pair of
wooden leaves sliding in stone: that one would be new, if Sound wants it. The node tells each jolt as its frame comes
(`jolt(what, hard)`).
