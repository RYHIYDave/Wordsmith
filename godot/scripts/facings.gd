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

## LEFT AND RIGHT (docs/audit/2026-12-23/left-right/TABLE.md): THE ONE PLACE THAT SAYS WHICH HAND A FIGURE IS DRAWN WITH. The rules of its
## blows, their warnings and what it lets fly count tiles "to the left it is drawn with". While a figure facing screen-left was the
## mirror's picture of its other side, that was its right. Since FACINGS its pictures are truly turned, its left is its left whichever
## way it faces; the rules went on turning it over, and a blow counted on the other side from where it was drawn.
## With it on, one drawn truly (four sides or eight) has its own left; one whose pictures are still mirrored, as before. Off: as before.
## OFF in the build of the new way to play (feat/play-join); `--truehand=1` on for a run (main.gd), and a row of the test page.
static var TRUE_HAND := false


## Whether figure `art` (a baked_figure.gd) is drawn truly from the way it faces, and the rules are to know it.
static func truly(art) -> bool:
	return TRUE_HAND and FACINGS and art != null and (art.sides == 4 or art.sides == 8)


## 1 if the left it is drawn with, facing `f`, is the world's left of the way it faces; -1 if its right is. `true_back`: of one still
## mirrored, whether its pictures from behind are painted as the camera truly sees it (the others' are painted turned over).
static func hand(art, f: Vector2, true_back := true) -> int:
	if truly(art):
		return 1
	return -1 if (f.x - f.y < 0.0) != (f.x + f.y < -0.2 and not true_back) else 1


## The way on the floor that the picture shown of it faces: one of the four corners (two sides, mirrored, or four), or of the eight.
static func axis(art, f: Vector2) -> Vector2:
	if truly(art) and art.sides == 8:
		var k := floori(rad_to_deg(f.angle()) / 45.0 + 0.5)
		return Vector2(1, 0).rotated(deg_to_rad(45.0 * k))
	if f.x + f.y < -0.2:
		return Vector2(-1, 0) if f.x - f.y < 0.0 else Vector2(0, -1)
	return Vector2(0, 1) if f.x - f.y < 0.0 else Vector2(1, 0)
