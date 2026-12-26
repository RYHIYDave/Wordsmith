# THE MOONLIGHT IN THE WARDEN'S ROOM (branch art/warden-moonlight)

The owner, 26 December, playing the live game on his phone: “The beams of moonlight in the wardens quarters don't really originate from anywhere”. Beside this file: `wardens_room_now.jpg`.

## What one sees today
Level 1, the Warden's Tomb, the boss's room: a great pool of moonlight in the middle with the shadows of roots and chains in it, two or three smaller pools at the edges, and wide slanting bands of light over walls and floor. The holes they fall through are in a vault that nobody ever sees. So the bands simply begin somewhere on a wall or in the dark.

## What it is to be
THE TEST: a child can put a finger on the place where each beam comes in, and follow it down to the pool it makes.
- THE GREAT ONE: what is left of the vault is SEEN. Over the back corner and the back walls, where there is only darkness now, stand the broken ribs and the ragged edge of the fallen vault, stones and roots at its rim, the chains hanging from it whose shadows lie in the pool; its edge is lit by the moon, behind it the night. The beam begins at that edge, as wide as the hole, and runs down to the pool. It stands behind and above the walls, NEVER over the floor one fights on, and never hides the hero or the Warden.
- THE NARROW ONES: one or two high barred windows in the back left wall (the light comes from the upper left, as everywhere in the game). Each beam is as wide as its window, and its pool has the window's shape with the shadows of the bars.
- EVERY POOL WITHOUT AN OPENING THAT CAN BE SEEN GOES, above all those at the near edges and on the near walls. Fewer and true.
- The beams have form: clear stepped edges, two or three clear tones, a little dust drifting in them; pale enough that nobody fighting in them is hard to see. No haze, no cotton wool, no white smears.
- The room stays as light as it is for the fight (dark.py: the middle must not sink), its floor, its walls, its torches and everything else stay as they are: he likes them. The whole must look as rich as before, not emptier.
- The same light in the OTHER rooms of level 1: the same rule. Where a room has no place for a vault's edge, a barred window.
- His fight's own light (boss_cines/warden.gd `_draw_shaft`, the one shaft after his last blow) must come from the same great hole.

## Where
src/art/king_tomb.ts (`roomLight` lays each room's light), src/art/solid/openings.ts (the holes' shapes), src/art/solid/world.ts (`light`), tools/godot_solid.ts bakes into godot/assets/prison_anew, godot/scripts/solid_place.gd draws it. A picture of the room: `--only=prison --view=warden`.

## Order of work
1. Trace each pool back along the light to the height of the vault: that is where its hole must be seen. What falls over the fighting floor cannot be shown: that pool moves or goes.
2. The boss's room first: ONE PAGE with the room now and new, from the same place, as the phone shows it (1266 x 584), and the new one once larger; and the fight's darkest and lightest moment in it. Commit it with the report "THE WARDEN'S MOONLIGHT: THE PAGE" (first line in capitals, then eight lines or more). GO STRAIGHT ON with the other rooms; I look at once and write only if something is wrong.
3. When all rooms are done: a walk through level 1 as a film of 20 s, bare, and the report "THE WARDEN'S MOONLIGHT: READY FOR THE OWNER". Then end your turn. No other polish; the tests of that place only.
