# The town's stairs blocked (pictures for his yes; off in the game)

His words, from the queue's drop box, 29 Nov 2026, 09:27: “id like the stairs to be blocked in the town after you go down to
floor 1.  when you start the game after youve gone down to floor 1 and the stairs have crumbled, you start not back in town, but
at the start of floor 1 as you would right after going down the stairs.  i dont want new players going down the stairs after
coming back to town in say floor 2 and ending up back on floor 1.  that will teach them to use the waypoint system.”

The Art lane's part of the card (branch `art/block-the-town-stairs-after-floor-1-and-reload-a`): how the town's stairs look once
they are blocked. Nothing of it shows in the game as it plays: `town_stairs.gd` `blocked` is off. When they are blocked, what
happens on their top step, where the game opens and the save are the Build lane's part (the design:
`docs/gameplay/town_stairs_blocked.md` on the branch `design/block-the-town-stairs-after-floor-1-and-reload-a`).

## What it is

The stairwell in the castle hall's floor, by the stash and the shaft's cage, filled with the same fall that closed floor 1's arch
behind him: great blocks of the stairwell's cut stone, a slab of it tipped up on its edge with a crack across it, stones of its
arch, broken masonry and rough stones, dark gaps between them, a little moss as it grew on the old treads, the pale dust of the
break. It lies within the kerb and is heaped over it: its highest point is 30 picture pixels over the floor (the kerb is 10
high). The stone comes right up to the top of the flight: only a sliver of the top step shows at the open end. No glow, no
words, no film, no sound: he is below when they fall, and comes back to find them fallen.

- **The same fall as floor 1's**: the same stone in the same colours (`godot/scripts/cave_in.gd`'s own, from its lit tops to its
  deepest shadow, its dark edges, its moss and dust), brought down to the hall's light as the town's own picture of the stairs
  brings floor 1's stone down; each piece lit from the upper left, its top lightest, with its dark edge, as that script's blocks
  and stones are. A few pieces are of the hall's own warm grey stone: the top of the flight and the well's upper courses were
  the hall's. Floor 1's heap is on the sheet to set beside it.
- **In the town's own grain**: one picture pixel to a pixel, as the kerb round it is painted (floor 1's heap is drawn two picture
  pixels to a game pixel, as that floor's film is).
- **Within the kerb**: every pixel of the kerb is the town's own picture's, untouched, and nothing is painted outside that
  picture. The floor he may walk on round the well does not change. The only floor newly shut to him would be the top step
  (the two tiles at the open end, where the stone lies): shutting it is the Build lane's.
- **Night and day**: one picture serves both. The game lays the town's night over it as over everything in the hall (the dark,
  the moon's blue, his own light round him), and by day the hall's light.
- **He is drawn before it and behind it rightly**: what rises over the kerb's top (27 pieces of the 66) is cut out as pictures
  of its own, each standing in the depth's order at the point of the floor it stands on; the rest is one flat picture in the
  floor.

Two things to know, neither needing his word:

- At night, seen from up the hall with his own light far from it (the sheet's last row), the heap is as dim as everything else
  there: it reads as rubble, but quietly. Beside it, in his light, it reads at a glance.
- The quest's own lines over the screen ("Speak to the WORDSMITH." and the like, shown some seconds as he comes into town) are
  not in these pictures: they are of the town as it stands. No line of text was drawn for this card.

## The pictures

- `contact_sheet.png`: all of it on one sheet: the stairs today and blocked, side by side, by night and by day, a hero beside
  them; the whole screen as a phone shows it, the four of them; he stood all round the blocked stairs; seen from up the hall at
  night; floor 1's heap.
- `night_today.png`, `night_blocked.png`, `day_today.png`, `day_blocked.png`: the game's whole screen as a phone shows it
  (1266 x 584, a phone's 2532 x 1170 halved, the touch controls on). He is as a new player is when he first finds them blocked:
  back from floor 2 by its waypoint, carrying the stone, the town's waypoint awake.
- `night_today_close.png`, `night_blocked_close.png`, `day_today_close.png`, `day_blocked_close.png`: the stairs cut out of each,
  at twice that size.
- `night_side_by_side.png`, `day_side_by_side.png`: the two close ones set side by side, today on the left.

## How each is made again

From the repository's root, Godot 4.7.2 (`godot --headless --path godot --import` once in a fresh checkout):

1. The picture, if the painter changes (Python 3 with numpy and Pillow; about two seconds):
   `python3 tools/godot_town_stairs_blocked.py`, then the import again. It says what must hold of it (the kerb's pixels
   untouched, nothing outside the look's picture, no colour that could be a glow) and fails if one does not.
2. The game's pictures and what must hold of them (14 of 14):
   `xvfb-run -a godot --path godot --rendering-driver opengl3 -- --only=townstairs --place=town --cavein=1 --shots=<dir> --phone=1266x585 --touch=1`
   (`--cavein=1` only for floor 1's heap at the end: the cave-in is off in the checks' runs unless asked for).
3. The stills and the contact sheet: `python3 docs/mockups/town_stairs_blocked/sheet.py <dir>`.

The check stands in for Build's wiring: it puts the switch on for itself, lays the town again, and puts it off.

## What the game gets (for the Build lane)

- `godot/assets/town/stairs_blocked.png` and `stairs_blocked.json` (256 x 169): the flat picture (191 x 105, in place of the
  look's "stairs down", laid at the same corner) and the 27 pieces that stand. The json: `flat` (`rect` on the sheet, `anchor`),
  `stands` (each `rect`, `anchor`, and where its foot is from the stairs' corner in picture pixels, `x`, `y`; `d`, its depth
  past the corner's in tiles), `in_place_of`, `top_step` (the two tiles the stone lies on, from the layout's `stair`).
- `godot/scripts/town_stairs.gd`: `static var blocked` (off) and `lay(look)`. `godot/scripts/look.gd` `_ready`: laying the town
  with `blocked` true, the look's own item "the stairs down" is not drawn and `lay` puts the flat picture in its place (over the
  floor's still pictures, under the sun on the floor) and stands the pieces among the figures. Nothing else of the town changes.
- Build's part, as the card has it: set `preload("res://scripts/town_stairs.gd").blocked` as the town is laid, before the look
  is made (`main.gd` `_build`, where `night.gd`'s `morning` is set from the run), to its own rule for when they are blocked;
  shut the top step's two tiles to him then (the layout's `stair` x, and y and y + 1: tiles 14, 17 and 14, 18) and take away
  the walk down from them (`town.gd` `_process`); the rest of the design (where the game opens, the save's read). And its
  switch on, at his yes.
- The art does not need the camp or the Shaft's Rim: they have no stairs.
