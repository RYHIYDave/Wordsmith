## THE LIGHT IN THE CENSOR'S HALL, as his own fight has it (act2/censor_fight.gd; CENSOR_ANEW, off): what there is of the day, whose eyes are open, where the
## grey has gone and how far the flood. The fight changes it; the marks ask it where ink dries (`lit`); censor_anew_hall.gd shows it.
##   THE DAY falls in FIVE SHAFTS side by side; he strikes them out one by one (`shafts`, 1 whole, 0 gone).
##   TEN GROUPS OF BUSTS stand on the floor. Struck in the third act, one opens its eyes: A BEAM along the floor, that turns slowly after him.
##   LIGHT AND DARK GO BACK AND FORTH in his fight with the sculptures (act2/censor_sculptures.gd `_sky`): one whose eyes are open takes its look off the floor and burns the day free (`burns`).
extends RefCounted

## Where each group stands (tiles), and those of its faces that were struck out: [x, y, height]. (HIS SCULPTURES AS THINGS, off: then the groups are those of act2/censor_busts.gd
## tell_light, only the whole ones in them: [where, faces, half its breadth, how high its eyes are]; one that has none left has no faces.)
static var GROUPS: Array = PAINTED
const PAINTED := [
	[Vector2(25.5, 20.5), [[25.27, 20.71, 1.14], [25.73, 20.29, 1.32]]],
	[Vector2(40.5, 20.5), [[40.25, 20.77, 1.1], [40.28, 20.28, 1.56]]],
	[Vector2(22.5, 24.0), [[22.27, 23.71, 1.14], [22.25, 24.77, 1.1], [22.28, 24.28, 1.56]]],
	[Vector2(43.7, 24.0), [[43.27, 23.71, 1.14], [43.25, 24.77, 1.1], [43.28, 24.28, 1.56]]],
	[Vector2(22.2, 29.0), [[21.73, 28.29, 1.32], [22.25, 29.77, 1.1], [22.28, 29.28, 1.56]]],
	[Vector2(43.9, 29.0), [[43.25, 28.77, 1.1], [43.28, 28.28, 1.56], [44.27, 29.71, 1.14]]],
	[Vector2(22.5, 34.0), [[22.25, 33.77, 1.1], [22.28, 33.28, 1.56], [22.25, 34.77, 1.1]]],
	[Vector2(43.9, 34.0), [[43.25, 33.77, 1.1], [43.28, 33.28, 1.56], [44.25, 34.77, 1.1]]],
	[Vector2(22.2, 39.0), [[22.27, 38.71, 1.14], [22.25, 39.77, 1.1], [22.28, 39.28, 1.56]]],
	[Vector2(43.9, 39.0), [[43.25, 38.77, 1.1], [43.28, 38.28, 1.56], [44.25, 39.77, 1.1]]],
]
const SHAFTS := 5
## The day's way over the floor for each unit it falls (solid_place.gd FALL); one shaft's breadth, tiles.
const FALL := Vector2(1.25, -0.52)
const BROAD := 1.8
const MOST := 3
const BEAM := {"long": 17.0, "near": 0.4, "far": 1.15, "wakes": 0.4, "opens": 0.3, "shuts": 0.25, "turns": 16.0}

var shafts: Array = [1.0, 1.0, 1.0, 1.0, 1.0]
## (how plainly the shafts are seen in the air: while he strikes at them)
var shown := 0.0
var dark := 0.0
var night := false
## (how dark it is to be while it is not night yet: the first of his two quick strokes takes half of the day)
var half := 0.0
## Whose eyes are open: {g: which group, dir: the way it looks, t: since it was struck, shut: since it was painted over, or -1}.
var beams: Array = []
var grey := {}
var flood := {}
## (he is dead, so long: every face looks at him, there where he stands)
var over := -1.0
var over_at := Vector2.ZERO


## How far beam `b` has opened, 0 to 1.
static func opened(b: Dictionary) -> float:
	var k := clampf((float(b["t"]) - float(BEAM["wakes"])) / float(BEAM["opens"]), 0.0, 1.0)
	if float(b["shut"]) >= 0.0:
		k = minf(k, 1.0 - clampf(float(b["shut"]) / float(BEAM["shuts"]), 0.0, 1.0))
	return k


## How much of beam `b` lies on the floor: it leaves it as it burns the day free.
static func lies(b: Dictionary) -> float:
	return opened(b) * (1.0 - smoothstep(0.0, 0.2, float(b["burns"]))) if b.has("burns") else opened(b)


## Whether a face's eyes light the floor at `w`.
func lit(w: Vector2, more := 0.0) -> bool:
	for b in beams:
		var k := lies(b)
		if k <= 0.3:
			continue
		var d: Vector2 = w - GROUPS[int(b["g"])][0]
		var u: float = d.dot(b["dir"])
		# (and the pool it lies in about whom it meets: what is lit is dry; censor_anew_hall.gd _stops)
		if b.has("stop") and w.distance_to(b["at"]) < 1.6 * float(b.get("pool", 0.0)) * k + more:
			return true
		if u > 0.2 and u < float(BEAM["long"]) and absf(d.cross(b["dir"])) < lerpf(float(BEAM["near"]), float(BEAM["far"]), u / float(BEAM["long"])) * k + more:
			return true
	return false


## How far along look `b` the place `w` lies, if it lies in its lane (`more`: a body's own breadth); else -1.
static func along(b: Dictionary, w: Vector2, more := 0.0) -> float:
	var k := lies(b)
	var d: Vector2 = w - GROUPS[int(b["g"])][0]
	var u: float = d.dot(b["dir"])
	if k <= 0.3 or u < 0.6 or u > float(BEAM["long"]):
		return -1.0
	return u if absf(d.cross(b["dir"])) < lerpf(float(BEAM["near"]), float(BEAM["far"]), u / float(BEAM["long"])) * k + more else -1.0


func open_at(g: int):
	for b in beams:
		if int(b["g"]) == g and float(b["shut"]) < 0.0:
			return b
	return null


## The group a blow at `at`, so wide, reaches; -1: none.
static func near(at: Vector2, rad: float) -> int:
	var best := -1
	var bd := rad + 0.95
	for i in GROUPS.size():
		if GROUPS[i][1].is_empty():
			continue
		var d: float = at.distance_to(GROUPS[i][0])
		# (things: whichever of them is struck, a hand's breadth off no more)
		if GROUPS[i].size() > 2:
			for f in GROUPS[i][1]:
				d = minf(d, at.distance_to(Vector2(f[0], f[1])) + 0.4)
		if d < bd:
			bd = d
			best = i
	return best


func wake(g: int, toward: Vector2) -> void:
	if open_at(g) != null:
		return
	beams = beams.filter(func(b): return int(b["g"]) != g)
	var open := beams.filter(func(b): return float(b["shut"]) < 0.0)
	if open.size() >= MOST:
		open[0]["shut"] = 0.0
	beams.append({"g": g, "dir": (toward - GROUPS[g][0]).normalized(), "t": 0.0, "shut": -1.0})


func step(dt: float, at: Vector2, follow: bool) -> void:
	dark = move_toward(dark, 0.0 if over >= 0.0 else (1.0 if night else half), dt / 1.2)
	if over >= 0.0:
		for q in [grey, flood]:
			if not q.is_empty():
				q["k"] = float(q["k"]) - dt / 0.8
				if float(q["k"]) <= 0.0:
					q.clear()
	for b in beams:
		b["t"] += dt
		if b.has("burns"):
			b["burns"] += dt
		if float(b["shut"]) >= 0.0:
			b["shut"] += dt
		elif follow and not b.has("burns"):
			var to: Vector2 = at - GROUPS[int(b["g"])][0]
			var most := deg_to_rad(float(BEAM["turns"])) * dt
			b["dir"] = (b["dir"] as Vector2).rotated(clampf((b["dir"] as Vector2).angle_to(to), -most, most)).normalized()
	beams = beams.filter(func(b): return float(b["shut"]) < float(BEAM["shuts"]))


## THE LEE OF A BUST: whether one stands close before `h`, between him and `from`.
static func lee(from: Vector2, h: Vector2) -> bool:
	for g in GROUPS:
		if g[1].is_empty():
			continue
		var half: float = 1.05 if g.size() < 3 else float(g[2])
		var c: Vector2 = g[0]
		var far: float = from.distance_to(c)
		if far < 0.5 or h.distance_to(c) > 3.8:
			continue
		var f := (c - from) / far
		var d := h - from
		if d.dot(f) > far - 0.2 and absf(d.cross(f)) < half * d.dot(f) / far:
			return true
	return false


## Whether any of group `g` is whole.
static func whole(g: int) -> bool:
	return not GROUPS[g][1].is_empty()


## How high the eyes of group `g` are, tiles.
static func high(g: int) -> float:
	return 1.3 if GROUPS[g].size() < 4 else float(GROUPS[g][3])


## Where shaft `i` comes down over the floor at `x`: its middle there. `sun`: where the day is now (faces_anew.gd _sun_now: p, y).
static func shaft_y(i: int, x: float, sun: Vector2) -> float:
	return sun.y + FALL.y * (x - sun.x) / FALL.x + (i - (SHAFTS - 1) / 2.0) * BROAD
