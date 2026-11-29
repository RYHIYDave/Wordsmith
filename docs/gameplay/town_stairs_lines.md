# The town stairs blocked: the lines

Card: block-the-town-stairs-after-floor-1-and-reload-a. Story's part: the words only. The design is
`docs/gameplay/town_stairs_blocked.md` (branch design/block-the-town-stairs-after-floor-1-and-reload-a). Build puts these in.
None is spoken aloud. No new story, no names. Line numbers are of origin/main as read on 29 Nov 2026.

## A. The lesson in town, the stairs blocked, the stone not brought back

- Where: `godot/scripts/guide.gd` `_lesson`, line 295 (a headline and a line under it, caption WORDSMITHING).
- Today: "Take the STAIRS down" / "Find the fallen wordsmith, and bring back the stone."
- Should say: "Take the WAYPOINT down" / "Find the fallen wordsmith, and bring back the stone."
- When: in town, the ring dark, the wordsmith has asked, he does not carry the stone, AND the stairs are blocked. With the
  stairs still whole the line stays as it is today.

## B. The welcome line, as the game is opened on a saved run

- Where: `godot/scripts/main.gd` `_resume`, line 1297 (one line of the log).
- Today, always: "Welcome back. The gate leads to dungeon %d."
- Should say:
  1. Opened at the start of floor 1 (the stairs fallen, floor 2 not reached):
     "Welcome back. The stairs have caved in. Push deeper into the prison."
  2. Opened in town, floor 2 or deeper reached: "Welcome back. The waypoint leads to dungeon %d."
  3. Opened in town by a hero who has never been down: "Welcome back. The stairs lead to dungeon 1."

## C. A fall on floor 1 before floor 2 is reached (he wakes at the start of floor 1)

The game's word for a floor on this screen is "dungeon" (the row above reads "Fell in dungeon 1"), so these keep to it.

| Where | Today | Should say |
| --- | --- | --- |
| `godot/scripts/minimap.gd` line 664, the line on the YOU FELL screen | "You wake in town." | "You wake in dungeon 1." |
| `godot/scripts/main.gd` line 8632, its button | "Back to town" | "Back to dungeon 1" |
| `godot/scripts/main.gd` line 8639, the log line he wakes to, before what the fall cost | "You wake in town. " | "You wake in dungeon 1. " |

- When: a Normal hero falls on floor 1 with floor 2 not yet reached. Every other fall keeps today's three lines.
- For Build: the button is 5 letters longer than "Back to town" (check it fits); `godot/scripts/check_fall.gd` line 89 looks for
  "You wake in town. Lost:".

## D. By the blocked stairs in town, and the waypoint's name

- The line. Where: the town's stairs, as "The gate is barred." is said by the barred gate (`godot/scripts/town.gd`
  `_step_gate`, lines 751 to 754): one line of the log.
  Today: nothing. Should say: "The stairs have caved in. Take the WAYPOINT down."
  When: once each visit to town, as he comes near the blocked stairs.
- The name. Where: `godot/scripts/town.gd` `STATION_NAME`, line 65 (over the town's waypoint, as GATE and WORDSMITH are over
  theirs). Today: no name. Should say: "WAYPOINT". When: always, in town. (How high it sits, `NAME_LIFT`, is Build's.)

## Outside the card: worth a look (the design's point 5)

- Where: `godot/scripts/guide.gd` `banner`, lines 229 to 237, the line under "Return to the WORDSMITH." (or "Speak to the ...").
- Today, below ground, everywhere: "Take the waypoint back to town." It shows on floor 1 too, where there is no waypoint.
- Proposed, only while the stairs have caved in behind him and no waypoint up is reached yet (`main.caved_below()`):
  "Push deeper into the prison." Everywhere else it stays as it is.
