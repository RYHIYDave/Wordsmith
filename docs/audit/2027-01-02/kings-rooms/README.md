# The king's rooms (floor 19): the cellar and the treasury, two stills

Taken in the running game as the phone shows it (1266 x 584, buttons on), 20 enemies in each room:
`--only=keepanew --part=twenty --rooms=10` (11: the treasury) `--kingshall=1 --phone=1266x585 --touch=1`.
Staged: the twenty are set down in the room, the level's own crowds are kept out of it, the hero's life is held at 60% or more. The fight itself is real.

- WHOLE WALLS: both far walls 4.2 high from corner to corner, no gap (`WHOLE` in src/art/keep_anew.ts, one line a room).
- ONE FLAT FLOOR up to the walls. What stands along them fills the strip nobody can walk on.
- ROOFS of black slate with a gilded ridge on the walls (src/art/keep_roofs.ts).
- THE CELLAR: the great cask, its two daughters, casks along the whole other wall; light: the lantern on the table.
- THE TREASURY: a heap of gold in the corner, the scales, shelves of cups, iron ribs on the wall; light: a bowl of fire beside the gold.
- A wall that would hide the room behind it is whole while one is before it and gone while one is behind it (`GOES`, keep_rooms.ts).

NOT DONE: the other rooms. The bake in godot/assets/keep_hall holds only the ground round these two rooms: never for a release.
