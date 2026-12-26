## THE FLESHMANCER'S HALL AS THE WORKSHOP IT IS (flesh_fight.gd FLESH_FIGHT, off): along the two far walls his unfinished giants sit in a row, no heads on
## them, each waiting for its next part; between them a skin on its frame, hooks on a rail, the table he chalks a body out on, his needles, spools of sinew;
## along the near walls only what is low. The middle is free. None of it fights, nothing walks through it: the cells under it are shut (floor_map.gd walk).
## In his last act a dull light runs through the giants' seams in time with the heart, and one lifts its hand and lets it fall.
## The pictures: src/art/flesh_workshop.ts, baked by tools/flesh_fight_hall.ts (assets/fx/fleshhall.*, one byte a dot).
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Anew := preload("res://scripts/fleshmancer_anew.gd")
const DIR := "res://assets/fx/"
const GIANTS := ["whole", "armless", "legless", "open", "begun"]
## Along each far wall, from the corner they share: [what, cells along the wall, cells deep]. What does not fit where it comes (a door, a pillar, himself)
## waits for the next free place.
const LEFT := [["armless", 3, 2], ["legless", 3, 2], ["table", 4, 2], ["whole", 3, 2], ["spool", 2, 1], ["open", 3, 2], ["begun", 3, 2], ["whole", 3, 2], ["needles", 1, 1], ["armless", 3, 2]]
const RIGHT := [["open", 3, 2], ["whole", 3, 2], ["frame", 2, 1], ["rail", 4, 1], ["armless", 3, 2], ["spool", 2, 1], ["legless", 3, 2], ["whole", 3, 2], ["needles", 1, 1], ["begun", 3, 2]]
const LOW := [["folded", 2, 1], ["candles", 1, 1], ["spoollie", 2, 1], ["folded", 2, 1], ["candles", 1, 1]]
static var _data = null
static var _tex: Texture2D = null
## (his giants in the one skin of his great arm: flesh_onearm.gd ONE_ARM, off; tools/flesh_fight_hall.ts flesh=1)
const OneArm := preload("res://scripts/flesh_onearm.gd")
static var _own = null
static var _own_tex: Texture2D = null
var _own_ink: ShaderMaterial

var ai = null
var t := 0.0
var _lift := -1.0
var _next_lift := 2.5
var _put: Array = []
var _glows: Array = []
var _ink: ShaderMaterial


## Laid once a floor: a hall laid already is only told who fights in it now.
static func lay(rules, m, hall: Dictionary):
	var stands: Node2D = m.mgr.stands
	var was = stands.get_node_or_null("FleshWorkshop")
	if was != null:
		was.ai = rules
		return was
	var n = load("res://scripts/flesh_workshop.gd").new()
	n.name = "FleshWorkshop"
	n.ai = rules
	stands.add_child(n)
	n._build(m, hall)
	return n


func _build(m, hall: Dictionary) -> void:
	if _data == null:
		_data = JSON.parse_string(FileAccess.get_file_as_string(DIR + "fleshhall.json"))
		_tex = load(DIR + "fleshhall.png")
	_ink = Anew.ink(DIR + "fleshhall_ink.png")
	if OneArm.ONE_ARM:
		if _own == null:
			_own = JSON.parse_string(FileAccess.get_file_as_string(DIR + "onehall.json"))
			_own_tex = load(DIR + "onehall.png")
		_own_ink = Anew.ink(DIR + "onehall_ink.png")
	var map = m.mgr.map
	var x0 := int(hall["x"])
	var y0 := int(hall["y"])
	var w := int(hall["w"])
	var h := int(hall["h"])
	var doors: Array = []
	for x in range(x0 - 1, x0 + w + 1):
		for y in range(y0 - 1, y0 + h + 1):
			if (x < x0 or y < y0 or x >= x0 + w or y >= y0 + h) and map.walkable(x, y):
				doors.append(Vector2(x + 0.5, y + 0.5))
	# (and his own gate, which has fallen by now and is wall: nothing stands before it, or who falls and comes again cannot get in)
	for d in map.doors:
		for t in d.get("tiles", []):
			doors.append(Vector2(int(t) % map.w + 0.5, int(t) / map.w + 0.5))
	var ok := func(c: Vector2i, far: float) -> bool:
		var p := Vector2(c) + Vector2(0.5, 0.5)
		return map.walkable(c.x, c.y) and p.distance_to(m.world) > far and not doors.any(func(d): return d.distance_to(p) < 3.4)
	# (each wall: its first cell, along it, away from it, how long, what goes there, from which side it is seen)
	for wall in [[Vector2i(x0, y0 + 3), Vector2i(0, 1), Vector2i(1, 0), h - 5, LEFT, "R", 4.6], [Vector2i(x0 + 3, y0), Vector2i(1, 0), Vector2i(0, 1), w - 5, RIGHT, "L", 4.6],
			[Vector2i(x0 + w - 1, y0 + 3), Vector2i(0, 1), Vector2i(-1, 0), h - 5, LOW, "L", 3.0], [Vector2i(x0 + 3, y0 + h - 1), Vector2i(1, 0), Vector2i(0, -1), w - 5, LOW, "R", 3.0]]:
		var near: bool = wall[4] == LOW
		var todo: Array = wall[4].duplicate()
		var i := 0
		while i < int(wall[3]) and not todo.is_empty():
			var done := false
			for q in todo.size() if not near else 1:
				var it: Array = todo[q]
				if i + int(it[1]) > int(wall[3]):
					continue
				# (a wall is not straight everywhere: up to two cells in; a near wall stands up before what lies at its foot: two cells clear of it)
				for inn in ([0, 1, 2] if not near else [2, 3]):
					# (what is one cell wide stands at the wall itself, never out beside a fire bowl)
					var free: bool = near or inn == 0 or int(it[1]) > 1
					for a in int(it[1]):
						for d in int(it[2]):
							free = free and ok.call(wall[0] + wall[1] * (i + a) + wall[2] * (inn + d), float(wall[6]))
						free = free and (near or not map.walkable((wall[0] + wall[1] * (i + a) + wall[2] * (inn - 1)).x, (wall[0] + wall[1] * (i + a) + wall[2] * (inn - 1)).y))
					if not free:
						continue
					for a in int(it[1]):
						for d in int(it[2]):
							var c: Vector2i = wall[0] + wall[1] * (i + a) + wall[2] * (inn + d)
							map.walk[c.y * map.w + c.x] = 0
					var at: Vector2 = Vector2(wall[0]) + Vector2(0.5, 0.5) + Vector2(wall[1]) * (i + (int(it[1]) - 1) / 2.0) + Vector2(wall[2]) * (inn + (0.25 if int(it[2]) == 2 and it[0] != "table" else (0.5 if it[0] == "table" else 0.0)))
					_stand(it[0], str(wall[5]), at)
					done = true
					break
				if done:
					i += int(it[1])
					todo.remove_at(q)
					if near:
						# (low and seldom: two, three things, then bare wall)
						todo.append(it)
						i += 1 if it[0] == "folded" else 3
					elif it[0] in GIANTS and _put.size() % 2 == 0:
						_stand("candles", str(wall[5]), at_front(wall, i))
					break
			if not done:
				i += 1
	var floor_ := Node2D.new()
	floor_.name = "FleshWorkshopShade"
	var all := _put
	floor_.draw.connect(func() -> void:
		for p in all:
			var r: float = {"candles": 9.0, "needles": 13.0, "spool": 24.0, "spoollie": 22.0, "folded": 22.0, "frame": 34.0, "rail": 0.0, "table": 62.0}.get(p["what"], 52.0)
			floor_.draw_set_transform(p["scr"] + Vector2(r * 0.18, 2.0), 0.0, Vector2(1.0, 0.5))
			if p["what"] == "candles":
				for k in 4:
					floor_.draw_circle(Vector2.ZERO, 58.0 - k * 13.0, Color(1.0, 0.55, 0.2, 0.05))
			else:
				floor_.draw_circle(Vector2.ZERO, r, Color(0.04, 0.03, 0.12, 0.3))
				floor_.draw_circle(Vector2.ZERO, r * 0.8, Color(0.04, 0.03, 0.12, 0.3)))
	m.mgr.perils.add_child(floor_)
	m.mgr.perils.move_child(floor_, 0)
	tree_exiting.connect(func() -> void:
		if is_instance_valid(floor_):
			floor_.queue_free())


static func at_front(wall: Array, i: int) -> Vector2:
	return Vector2(wall[0]) + Vector2(0.5, 0.5) + Vector2(wall[1]) * (i - 0.5) + Vector2(wall[2]) * 1.35


func _sprite(z := 0) -> Sprite2D:
	var s := Sprite2D.new()
	s.centered = false
	s.region_enabled = true
	s.texture = _tex
	s.material = _ink
	s.z_index = z
	get_parent().add_child(s)
	tree_exiting.connect(func() -> void:
		if is_instance_valid(s):
			s.queue_free())
	return s


func _show(s: Sprite2D, film: String, i: int, at: Vector2) -> void:
	var D: Dictionary = _data
	if OneArm.ONE_ARM and _own["films"].has(film):
		D = _own
		s.texture = _own_tex
		s.material = _own_ink
	var f: Array = D["films"][film]
	var q: Array = D["pics"][int(f[0]) + i % int(f[1])]
	s.region_rect = Rect2(q[0], q[1], q[2], q[3])
	# (laid 1.6 tiles nearer the eye than it stands, that a lamp on the wall burns behind it; the ground before it is shut)
	var scr := Iso.to_screen(at.x, at.y)
	s.position = scr + Vector2(0, 1.6 * Iso.HH)
	s.offset = Vector2(q[4], float(q[5]) - 1.6 * Iso.HH)


func _stand(what: String, side: String, at: Vector2) -> void:
	var s := _sprite()
	# (the warm of the lamps on it: the place's own light goes by whoever moves)
	s.modulate = Color(1.08, 0.98, 0.88) if not (OneArm.ONE_ARM and what in GIANTS) else Color(0.8, 0.7, 0.76)
	_show(s, what + side, 0, at)
	var p := {"what": what, "film": what + side, "at": at, "s": s, "n": int(_data["films"][what + side][1]), "scr": Iso.to_screen(at.x, at.y), "k": _put.size() * 0.37}
	if what in GIANTS:
		# (over the dark he makes in his last act: z 49)
		p["seam"] = _sprite(50)
		p["seam"].visible = false
		_show(p["seam"], what + side + "s", 0, at)
	_put.append(p)


func _process(dt: float) -> void:
	t += dt
	var last := false
	var at_heart := Vector2.INF
	if ai != null and ai.phase >= 3 and ai.m_ != null and is_instance_valid(ai.m_) and not ai.m_.dead:
		last = ai.heart_at.z > 1.0
		at_heart = ai.hall
	if last:
		_next_lift -= dt
		if _next_lift <= 0.0:
			_next_lift = 9.0
			_lift = 0.0
	if _lift >= 0.0:
		_lift += dt * 7.0
	var hand := int(_lift) if _lift >= 0.0 else 0
	if _lift >= 16.0:
		_lift = -1.0
		hand = 0
	for p in _put:
		if not is_instance_valid(p["s"]):
			continue
		var i := 0
		if p["what"] in ["table", "candles"]:
			i = int(t * 7.0 + p["k"] * 5.0) % 4
		elif p["what"] == "whole" and p == _lifts():
			i = hand
		if p.get("i", 0) != i:
			p["i"] = i
			_show(p["s"], p["film"], i, p["at"])
			if p.has("seam"):
				_show(p["seam"], p["film"] + "s", i, p["at"])
		if p.has("seam"):
			var a: float = p.get("a", 0.0)
			var to := 0.0
			if last:
				# (the beat runs out along the walls from the heart: the farther a giant, the later)
				var u := fposmod(ai._clock * 0.8, 1.0) if ai.beats.is_empty() else clampf(0.12 + float(ai.beats["t"]) * 0.8, 0.0, 1.0)
				u -= p["at"].distance_to(at_heart) * 0.012
				var b := maxf(_bump(u, 0.12), 0.6 * _bump(u, 0.4))
				to = 0.16 + 0.74 * b
				if ai.hero_ != null and is_instance_valid(ai.hero_):
					to *= clampf((ai.hero_.world.distance_to(p["at"]) - 1.8) / 1.4, 0.0, 1.0)
			a = lerpf(a, to, clampf(dt * 14.0, 0.0, 1.0))
			p["a"] = a
			p["seam"].visible = a > 0.02
			p["seam"].modulate.a = a


## (the one that lifts its hand: the one nearest the middle of the hall of those that are whole)
var _one = null
func _lifts():
	if _one == null:
		for p in _put:
			if p["what"] == "whole" and (_one == null or p["at"].distance_to(ai.hall) < _one["at"].distance_to(ai.hall)):
				_one = p
	return _one


static func _bump(u: float, at: float) -> float:
	return clampf(1.0 - absf(u - at) / (0.1 if u < at else 0.22), 0.0, 1.0)
