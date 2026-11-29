# The town's stairs blocked: the rule (pictures for his last yes; OFF in the game)

His words, from the queue's drop box, 29 Nov 2026, 09:27: “id like the stairs to be blocked in the town after you go down to
floor 1.  when you start the game after youve gone down to floor 1 and the stairs have crumbled, you start not back in town, but
at the start of floor 1 as you would right after going down the stairs.  i dont want new players going down the stairs after
coming back to town in say floor 2 and ending up back on floor 1.  that will teach them to use the waypoint system.”

His three picks, 29 Nov 2026, by 15:11: a hero who has reached floor 2 or deeper opens “In town, like now (Recommended)”; a new
hero fallen on floor 1 before floor 2 wakes “At floor 1's start (Recommended)”; by the blocked stairs, “Yes: a line and a name
(Recommended)”. His yes to how the blocked stairs look (docs/mockups/town_stairs_blocked/), 29 Nov 2026, by 15:35: “Yes, that's
it (Recommended)”.

The Build lane's part of the card `block-the-town-stairs-after-floor-1-and-reload-a` (branch
`build/block-the-town-stairs-after-floor-1-and-reload-a`): the rule itself, behind ONE switch that is OFF
(`godot/scripts/main.gd` `STAIRS_BLOCKED`). With it off the game plays as it did. These pictures are for his yes to switching it
on. The design: `docs/gameplay/town_stairs_blocked.md`; the lines: `docs/gameplay/town_stairs_lines.md`; the record:
`godot/README.md`, “The stairs cave in, and the town's stairs blocked: the rule”.

## The pictures

Each is the game's own screen as a phone shows it (2532 x 1168; the touch controls on), taken by the rule's check as it plays.

- `contact_sheet.png`: the six in order, a few plain words under each.
- `1_stairs_blocked_and_its_line.png`: back in town from floor 2, he walks up to the rubble: "The stairs have caved in. Take the
  WAYPOINT down." (once each visit).
- `2_waypoint_named.png`: WAYPOINT written over the town's waypoint, as the services' names are over theirs.
- `3_lesson_take_the_waypoint.png`: the lesson in town once the stairs are blocked and the stone is not yet his: "Take the
  WAYPOINT down".
- `4_opened_at_floor1.png`: the game opened by a hero whose stairs have caved in and who has not reached floor 2: at the start of
  floor 1, the rubble behind him: "Welcome back. The stairs have caved in. Push deeper into the prison."
- `5_fall_screen.png`: a Normal hero fallen on floor 1 before floor 2: "You wake in dungeon 1.", the button "Back to dungeon 1".
- `6_welcome_in_town.png`: the game opened by a hero who has reached floor 2: in town as before, the stairs blocked: "Welcome
  back. The waypoint leads to dungeon 2."
- `x1_start_screen_over_floor1.png` (not on the sheet): the start screen as it comes up for the hero of picture 4, floor 1 held
  behind it.

## How they are made again

From the repository's root, Godot 4.7.2 (`godot --headless --path godot --import` once in a fresh checkout):

1. `XDG_DATA_HOME=<a folder of its own> xvfb-run -a godot --path godot --rendering-driver opengl3 --fixed-fps 30 -- --only=stairsrule --cavein=1 --shots=<dir> --phone=1266x585 --touch=1`
   (72 of 72; the check saves, and begins the game again from its save between its steps, so it is given a data folder of its
   own; it sets the switch itself and puts back what it found).
2. `python3 docs/mockups/town_stairs_rule/sheet.py <dir>`: the six pictures copied here and the contact sheet.

## To switch it on, at his yes

`godot/scripts/main.gd`: `static var STAIRS_BLOCKED := false` becomes `:= true`. Nothing else.
