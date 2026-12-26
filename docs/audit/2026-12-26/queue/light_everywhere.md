# THE LIGHT IN EVERY LEVEL (branches art/light-palace-city and art/light-deep-open)

The owner, 26 December, playing the live game on his phone: “I need all the light beams in all levels looked at.  Especially indoor levels.” It follows on from his word on level 1 of the same day, “The beams of moonlight in the wardens quarters don't really originate from anywhere”, and THE MEASURE IS WHAT HE TOOK THERE AT FIRST SIGHT: src/art/king_vault.ts, `roomLight` in king_tomb.ts, `air`, `airSteps`, `lookBehind` in src/art/solid/world.ts, `_vaults` in godot/scripts/prison_anew.gd (all on main); its pages in docs/audit/2026-12-26/ on art/warden-moonlight (61709a3506f20cc01b63e24eb93467bec9f10eb0). Read its reports: git log that branch.

## Whose level
- art/light-palace-city: 12 The King's Cistern, 14 The Physician's Theatre, 15 The Silent Hall, 17 The Black Room, 18 The Mirror Hall, 20 The Tower Top, the last hall (25), 13 The Drowned Mill, 11 The Crier's Square, 16 The Swan Pavilion. (19, The Throne Hall, is somebody else's.) In 15 only the reading rooms and ways: his hall's light belongs to his new fight (art/censor-busts).
- art/light-deep-open: 3 The Great Furnace, 4 The Ossuary, 5 The Fleshmancer's Lair, 10's hall of the Drowned Eye, the first town's castle hall, 2 The Headsman's Yard, 9 The Hollow Wood, 21 The Broken Tusk (jungle), 6, 7, 8, 23 The Last Mooring.
Rooms with a roof first, then what lies in the open.

## THE TEST, for every beam and every patch of light on a floor
A child puts a finger on the place where the light comes in, follows it down, and lands on the patch it makes.
- THE SOURCE IS SEEN in the same picture: a window, a grate, a broken roof with its ragged edge, an open door, a fire, a lamp. What has none gets one where there is room for it (on a back wall, behind it; never over the floor one fights on, never before the hero). Where there is no room: the light goes. Fewer and true.
- ONE DIRECTION in one place, from the upper left; fire and lamps light round themselves, brightest at the flame, and end softly in steps.
- A PATCH HAS ITS OPENING'S SHAPE, lying on the floor as the floor lies, with the shadows of bars, lead, leaves or ribs in it; what stands in it throws its shadow. No ragged edges of whole blocks, no patch that is only a colour poured over stones, no wheel on the floor without a wheel above.
- A BEAM IS AS WIDE AS ITS OPENING and ends at its patch: two or three clear stepped tones, a little dust; pale, so that nobody in it is hard to see. No haze, no smear, nothing over the whole picture, no beam across walls it does not touch.
- IT LOOKS GOOD. The light is what makes a room worth remembering: each level gets at least one place where one would stop and look. Not emptier, not darker, not flatter than today (dark.py).
- What has been said yes to stays: look for the newest yes in docs/mockups/*/README.md and docs/handoff.md before you touch a place; walls, ways, things, colours stay; the boss's own signs and lights in his hall stay as easy to see as today.
- No red, pink or cyan light on a floor: those are signs in this game.

## Order of work
1. THE PAGE OF TODAY, within the first half hour: of each of your levels one phone picture (1266 x 584) at the place with the most light, and of a boss's hall with light in it a second; under each in a few words what is right and what is wrong. Report "THE LIGHT TODAY: <your levels>". GO STRAIGHT ON.
2. Worst first, roofed first. Each level as soon as it is done: a page before and after from three places (one of them the boss's hall), pushed with the report "THE LIGHT: <LEVEL>" (eight lines or more: what had no source, what it has now, dark.py before and after, size before and after, time a frame). I look at once and write only if something is wrong. A level that is right already gets one line and no work.
3. At the end one sheet of all your levels before and after, and "THE LIGHT: ALL OF MINE". Then end your turn.
Tests of the places you touched only. solid/world.ts and solid_place.gd are shared by three helpers tonight: only ADD there (a new option which others do not have on), never change what others stand on, and say in the report what you added. Together at most 6 MB more in the packs.
