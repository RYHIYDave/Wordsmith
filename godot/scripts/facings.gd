## THE MONSTERS' TRUE FACINGS (the art rulebook's Monsters 9: “I want all mobs to have 4 real paintings for directions, and bosses to
## have 8”; and, 11 Dec 2026: “For the next hour I want you to throw as many helpers you can at upgrading enemies to the four facings
## and bosses to 8”). A monster's figure baked from FOUR sides (src/render/monster_sides.ts) is drawn from the one it faces, never
## mirrored: 0 the front (facing down the screen and to the right), 1 the back (as today's), 2 the front facing down and to the left,
## 3 the back facing the other way (baked_figure.gd side_of; docs/art/facings.md). One baked from EIGHT is drawn as the heroes are
## (baked_figure.gd eight_side), without its caller having to ask for it.
## ON since his yes, 11 Dec 2026, having seen every figure from every side and the films (his picks, through the dispatcher: facings on
## in that night's update, and “Keep it all”: no cut to their size). `--facings=0` draws them as before for a check. With it off, a figure baked from four or eight sides is drawn exactly as before, its
## front (0) and back (1) mirrored for the other two ways (those already drawn truly behind switches of their own stay so: the
## centipede, CENTIPEDE; the eight-sided figures their callers name). `--facings=1` (or 0) for the checks and films (main.gd).
extends RefCounted

static var FACINGS := true
