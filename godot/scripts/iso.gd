## The game's isometric maths (src/engine/iso.ts), in PICTURE pixels: two to a game pixel, the grain the art is baked at.
## World units are tiles. World x grows toward screen right-down, world y toward screen left-down. A tile is a 32x16
## game-pixel diamond (64x32 picture pixels); tile (tx, ty) covers world [tx, tx+1) x [ty, ty+1), and its diamond's top
## vertex is at to_screen(tx, ty).

const HW := 32.0
const HH := 16.0


static func to_screen(x: float, y: float) -> Vector2:
	return Vector2((x - y) * HW, (x + y) * HH)


static func to_world(p: Vector2) -> Vector2:
	return Vector2((p.x / HW + p.y / HH) / 2.0, (p.y / HH - p.x / HW) / 2.0)


## A direction given on the screen (keys, a stick) as a unit vector on the floor, so the hero visibly goes the way the
## input points (iso.ts screenDirToWorld).
static func screen_dir_to_world(d: Vector2) -> Vector2:
	var w := to_world(d)
	return w.normalized() if w.length() > 1e-6 else Vector2.ZERO


## GROUND WITH TRUE HEIGHT (the open dunes, desert.gd): what knows it while he is on it (its `at`: picture pixels up at a place), else
## null, and the three below are then to_screen, 0 and to_world.
static var land = null


## Where a place on the ground is on the screen, raised with the ground there.
static func on_land(x: float, y: float) -> Vector2:
	var p := Vector2((x - y) * HW, (x + y) * HH)
	if land != null:
		p.y -= land.at(x, y)
	return p


## How far up the screen the ground at a place is.
static func up(x: float, y: float) -> float:
	return land.at(x, y) if land != null else 0.0


## The place on the ground under a point of the screen (no ground hides ground: there is one).
static func from_land(p: Vector2) -> Vector2:
	if land == null:
		return to_world(p)
	var lo := -40.0
	var hi := 440.0
	for i in 12:
		var z := (lo + hi) / 2.0
		var w := to_world(p + Vector2(0, z))
		if land.at(w.x, w.y) >= z:
			lo = z
		else:
			hi = z
	return to_world(p + Vector2(0, lo))
