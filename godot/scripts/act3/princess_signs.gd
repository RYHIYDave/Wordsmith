## THE PRINCESS'S SIGNS (boss_signs.gd; her fight: act3/princess_fight.gd, one bird of it: act3/pswan.gd, by whose clocks and numbers they go). Her lawn itself:
##   THE SPEAR       from the ring to him and past him the grass goes over and lies flat, and feathers fly along it, before the bird does
##   THE BURST       so it does before each of the birds that rear, five tiles out
##   THE GHOST HORSE its hoof prints run ahead of it, pale light in the grass, to where it comes down; there it stamps, and the grass is pressed out from under it
##   THE ARROWHEAD   the wedge of birds' shades crosses the lawn on their line, before they do; the grass lies where it passed
extends "res://scripts/boss_signs.gd"

const Pieces := preload("res://scripts/act2/ratking_signs.gd")
const PSwan := preload("res://scripts/act3/pswan.gd")
## (a handful of grass so many tiles from the next)
const CELL := 0.40
## (how long it stays down once nothing presses it)
const RISES := 0.22

## The grass that lies: cell -> [where (tiles), which way (of 16), when it went over, when it was last pressed, how hot it is, its own number]
var _grass := {}
var _blown: Array = []
var _prints: Array = []
var _shades: Array = []
var _last := 0.0


func _ready() -> void:
	Pieces.sheet()


func goes(dt: float) -> void:
	_shades = []
	if m.dead or not brain.has_method("_id"):
		_grass = {}
		_prints = []
		return
	match str(brain._id()):
		"princess:spear":
			_spear_comes()
		"princess:leap":
			_horse()
	for s in brain.birds():
		if s.h2.doing == "spear" and not s.h2.o.has("turned"):
			var a: Vector2 = s.h2.o["from"]
			var b: Vector2 = s.h2.o["to"]
			var gone: float = float(PSwan.SPEAR["speed"]) * maxf(0.0, s.h2.t - 0.08)
			# (it lies from the bird to the end of its way; the wave runs far ahead of it)
			_press(a, b, float(PSwan.SPEAR["half"]) + 0.1, gone - 0.3, 3.0 + 60.0 * s.h2.t, clampf(0.45 + s.h2.t * 1.6, 0.0, 1.0))
			_feathers(a.lerp(b, 0.15), b, 3)
		elif s.h2.doing == "rear" and brain.plan == "burst":
			var t: float = brain.plan_t
			var w: Vector2 = s.h2.o.get("at", (s.world - m.world).normalized())
			_press(s.world, s.world + w * float(PSwan.RUSH["far"]), float(PSwan.RUSH["half"]) + 0.1, 0.0, 5.6 * eased(0.08, 0.5, t), clampf(t / float(brain.BURST["out"]), 0.0, 1.0))
			if s.h2.slot % 3 == int(clock * 12.0) % 3:
				_feathers(s.world, s.world + w * 4.6, 1)
		elif s.h2.doing == "rush":
			_press(s.world, s.world + (s.h2.o["way"] as Vector2) * maxf(0.3, 4.6 - 8.5 * s.h2.t), float(PSwan.RUSH["half"]) + 0.1, 0.0, 9.0, 1.0)
	if brain.plan == "arrow" and not brain._arrow.is_empty():
		_wedge()
	for q in _blown:
		q["at"] += (q["v"] as Vector2) * dt
		q["t"] += dt
	_blown = _blown.filter(func(q): return q["t"] < q["long"])
	for c in _grass.keys():
		if clock - float(_grass[c][3]) > RISES:
			_grass.erase(c)
	_prints = _prints.filter(func(q): return clock - float(q["t"]) < 1.1)


# --- the grass ---

## It lies flat from `a` to `b`, `half` tiles either side, from `from` tiles on as far as `to`; `k` how near the blow is.
func _press(a: Vector2, b: Vector2, half: float, from: float, to: float, k: float) -> void:
	var f := b - a
	var long := f.length()
	if long < 0.1:
		return
	f /= long
	var n := Vector2(-f.y, f.x)
	var w := Pieces.way_of(f)
	to = minf(to, long)
	from = maxf(0.0, from)
	var r := half + CELL
	var lo := a.min(b) - Vector2(r, r)
	var hi := a.max(b) + Vector2(r, r)
	for y in range(floori(lo.y / CELL), ceili(hi.y / CELL)):
		for x in range(floori(lo.x / CELL), ceili(hi.x / CELL)):
			var one := x * 71 + y * 13
			var p := Vector2(x + 0.5 + 0.7 * (own(one, 1) - 0.5), y + 0.5 + 0.7 * (own(one, 2) - 0.5)) * CELL
			var d := p - a
			var along := d.dot(f)
			# (torn at its sides: a handful further out here and there, one left standing)
			if along < from - 0.1 or along > to + 0.5 * own(one, 3) or absf(d.dot(n)) > half * (0.94 + 0.34 * own(one, 4)):
				continue
			_lay(Vector2i(x, y), p, posmod(w + (1 if own(one, 5) > 0.72 else (-1 if own(one, 5) < 0.28 else 0)), 16), clampf(k - 0.12 * along / long, 0.0, 1.0), one)


func _lay(c: Vector2i, p: Vector2, w: int, k: float, one: int) -> void:
	if _grass.has(c):
		var q: Array = _grass[c]
		q[1] = w
		q[3] = clock
		q[4] = maxf(k, float(q[4]))
	elif m.mgr.map.open_at(floori(p.x), floori(p.y)):
		_grass[c] = [p, w, clock, clock, k, one]


func _feathers(a: Vector2, b: Vector2, n: int) -> void:
	if clock - _last < 0.024:
		return
	_last = clock
	var f := (b - a).normalized()
	for i in n:
		if _blown.size() > 60:
			return
		_blown.append({"at": a.lerp(b, randf() * 0.7) + f.orthogonal() * randf_range(-0.7, 0.7), "v": f * randf_range(7.0, 13.0), "z": randf_range(3.0, 26.0), "t": 0.0, "long": randf_range(0.22, 0.42), "w": Pieces.way_of(f), "k": randi() % 3})


# --- 1 the spear, while her arm goes out ---

func _spear_comes() -> void:
	var t: float = brain.act["t"]
	var hero = m.mgr.hero
	if hero == null or t >= float(brain.SPEAR_GO):
		return
	# (the bird that will go is the one nearest the way she points, a little before it comes there: princess_fight.gd _throw)
	var to: Vector2 = (hero.world - m.world).normalized().rotated(-0.25)
	var from: Vector2 = m.world + to * float(brain.R)
	var b: Vector2 = hero.world + (hero.world - from).normalized() * float(PSwan.SPEAR["over"])
	_press(from, b, float(PSwan.SPEAR["half"]) + 0.1, 0.2, from.distance_to(b) * eased(0.0, 0.17, t), 0.5 * t / float(brain.SPEAR_GO))
	_feathers(from, b, 2)


# --- 7 the ghost horse ---

func _horse() -> void:
	var A: Dictionary = brain.act
	var t: float = A["t"]
	var hit: float = brain.RIDE["hit"]
	var hero = m.mgr.hero
	var to := Vector2(float(A.get("x", m.world.x)), float(A.get("y", m.world.y)))
	if int(A.get("a", 0)) == 1 and t < float(brain.RIDE["spring"]) and hero != null:
		to = hero.world
	var from := Vector2(float(brain.a1.get("sx", m.world.x)), float(brain.a1.get("sy", m.world.y)))
	var f: Vector2 = (to - from).normalized() if to.distance_to(from) > 0.1 else m.face
	var n := Vector2(-f.y, f.x)
	var c: Vector2 = to + f * float(brain.RIDE["hoof"])
	var r: float = brain.size_of(m, "leap", "r", float(brain.RIDE["r"]))
	if t >= hit:
		return
	# (stride by stride, two and two, faster than it comes)
	var head := from.distance_to(c) * eased(0.0, 0.42, t)
	var i := 0
	var u := 0.7
	while u < head - r * 0.7:
		var s := 1.0 if i % 2 == 0 else -1.0
		_print(from + f * (u + 0.18 * s) + n * 0.32 * s, f)
		u += 0.62
		i += 1
	# (where it comes down: stamped all over, the grass pressed out from under it)
	var k := eased(0.08, 0.55, t)
	if k <= 0.0:
		return
	var cells := ceili(r / CELL) + 1
	var o := Vector2i((c / CELL).floor())
	for y in range(o.y - cells, o.y + cells + 1):
		for x in range(o.x - cells, o.x + cells + 1):
			var one := x * 71 + y * 13
			var p := Vector2(x + 0.5 + 0.7 * (own(one, 1) - 0.5), y + 0.5 + 0.7 * (own(one, 2) - 0.5)) * CELL
			var d := p - c
			if d.length() < (r + 0.2) * k * (0.92 + 0.2 * own(one, 4)):
				_lay(Vector2i(x, y), p, Pieces.way_of(d + f * 0.12), clampf(t / hit, 0.0, 1.0), one)
	for j in 11:
		if k > float(j) / 12.0:
			var d := Vector2.from_angle(j * 2.4) * r * sqrt((j + 0.5) / 11.0) * 0.92
			_print(c + d, f.rotated(0.5 * (own(j, 6) - 0.5)), j + 100)


func _print(p: Vector2, f: Vector2, id := -1) -> void:
	for q in _prints:
		if (id >= 0 and int(q["id"]) == id and clock - float(q["seen"]) < 0.1) or (q["at"] as Vector2).distance_to(p) < 0.2:
			q["seen"] = clock
			q["at"] = p
			return
	if m.mgr.map.open_at(floori(p.x), floori(p.y)):
		_prints.append({"at": p, "w": Pieces.way_of(f), "t": clock, "seen": clock, "id": id})


# --- 3 the arrowhead ---

## Each bird's shade in its own lane, so far ahead of the bird itself, the less the nearer it comes down.
func _wedge() -> void:
	var A: Dictionary = brain._arrow
	var since: float = brain.plan_t - float(A["t"])
	var flown: float = since - (float(brain.ARROW["wind"]) - 0.3)
	var w: Vector2 = A["way"]
	var side := w.orthogonal()
	var up: Array = brain.birds().filter(func(s): return s.h2.doing in ["away", "off", "vee", "vee_top"])
	# (over him half a second before they are)
	var lead := 9.5 * (1.0 - eased(0.2, 1.7, flown)) + 0.3
	var on := float(brain.ARROW["speed"]) * flown + lead
	if flown > 1.9:
		return
	for k in up.size():
		var n := (k + 1) / 2
		var off := 0.0 if k == 0 else (1.68 + 1.12 * (n - 1)) * (1.0 if k % 2 == 0 else -1.0)
		var p: Vector2 = A["at"] + w * (on - 0.9 * n) + side * off
		if k > 0:
			_shades.append([p, Pieces.way_of(w), k, clampf(0.45 + 0.45 * (1.0 - lead / 9.5), 0.0, 1.0)])
			# (what it passed over lies down)
			for j in 9:
				var q := p - w * (0.3 + 0.62 * j)
				var c := Vector2i((q / (CELL * 1.5)).floor())
				var one := c.x * 71 + c.y * 13
				for e in 2:
					var g := q + side * ((e - 0.5) * 0.62 + 0.24 * (own(one, e) - 0.5))
					_lay(Vector2i((g / CELL).floor()), g, Pieces.way_of(w), clampf(0.5 + since * 0.3, 0.0, 0.8), one + e)


# --- how it is drawn ---

func _draw() -> void:
	if mute:
		return
	# (after her lamps are out the lawn is the moon's)
	var dark: float = brain.night() if brain.has_method("night") else 0.0
	var tint := Color.WHITE.lerp(Color(0.60, 0.72, 0.98), dark)
	var cells: Array = _grass.keys()
	cells.sort_custom(func(a, b): return a.x + a.y < b.x + b.y or (a.x + a.y == b.x + b.y and a.x < b.x))
	for c in cells:
		var q: Array = _grass[c]
		var one: int = q[5]
		var over: float = clock - float(q[2])
		var rise: float = clock - float(q[3])
		var film := "up" if over < 0.05 or rise > RISES * 0.5 else "tuft"
		# (it shivers as it lies there)
		var p := at(q[0]) + Vector2(sin(clock * 31.0 + one) * 0.8, 0.0)
		Pieces.lay(self, film, int(q[1]) * 5 + one % 5, p, tint)
		var k: float = q[4]
		if k > 0.35 and own(one, 7) < 0.25 + 0.5 * k:
			# (the enemy's light, deep in it)
			var e := (p + Vector2(own(one, 8) * 26.0 - 13.0, own(one, 9) * 10.0 - 4.0)).snapped(Vector2(2, 2))
			var h := hot(k * 1.05 - 0.22 * own(one, 10))
			draw_rect(Rect2(e, Vector2(4, 2)), h)
			if one % 3 == 0:
				draw_rect(Rect2(e + Vector2(2, -2), Vector2(2, 2)), h.lightened(0.25))
	for q in _shades:
		Pieces.lay(self, "swan", int(q[1]) * 3 + int(clock * 7.0 + int(q[2])) % 3, at(q[0]), Color(1, 1, 1, q[3]))
	for q in _prints:
		var age: float = clock - float(q["seen"])
		if age < 0.9:
			Pieces.lay(self, "hoof", int(q["w"]) * 2 + (1 if age > 0.35 else 0), at(q["at"]), Color(1, 1, 1, 1.0 - eased(0.5, 0.9, age)), 1.25 if int(q["id"]) >= 0 else 1.0)
	for q in _blown:
		var f: int = posmod(int(q["w"]) + int(sin(float(q["t"]) * 14.0 + float(q["z"])) * 2.0), 16)
		Pieces.lay(self, "feather", f * 3 + int(q["k"]), at(q["at"]) - Vector2(0, q["z"]), tint)


# --- for the check ---

func strikes(id: String, p: Vector2) -> bool:
	var pad := 0.15
	match id:
		"spear":
			for s in brain.birds():
				if s.h2.doing == "spear" and s.h2.o.has("to"):
					return Geometry2D.get_closest_point_to_segment(p, s.world, s.h2.o["to"]).distance_to(p) <= float(PSwan.SPEAR["half"]) + pad
			var to: Vector2 = (m.mgr.hero.world - m.world).normalized().rotated(-0.25)
			var from: Vector2 = m.world + to * float(brain.R)
			return Geometry2D.get_closest_point_to_segment(p, from, m.mgr.hero.world + (m.mgr.hero.world - from).normalized() * float(PSwan.SPEAR["over"])).distance_to(p) <= float(PSwan.SPEAR["half"]) + pad
		"burst":
			for s in brain.birds():
				if s.h2.doing == "rear":
					var w: Vector2 = s.h2.o.get("at", (s.world - m.world).normalized())
					if Geometry2D.get_closest_point_to_segment(p, s.world, s.world + w * 4.6).distance_to(p) <= float(PSwan.RUSH["half"]) + pad:
						return true
		"leap":
			var A: Dictionary = brain.act
			var to := Vector2(float(A["x"]), float(A["y"]))
			var from := Vector2(float(brain.a1["sx"]), float(brain.a1["sy"]))
			return p.distance_to(to + (to - from).normalized() * float(brain.RIDE["hoof"])) <= float(brain.RIDE["r"]) + pad
		"arrow":
			if brain._arrow.is_empty():
				return false
			var d: Vector2 = p - (brain._arrow["o"] as Vector2)
			var v := absf(d.dot((brain._arrow["way"] as Vector2).orthogonal()))
			return v > 1.0 and v < 6.6 and absf(d.dot(brain._arrow["way"])) < 6.0
	return false
