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
## What lies flat now: id -> [from (tiles), which way, how long, how wide each side, how near the blow, when last pressed]
var _lanes := {}
var _lawn: Node2D
var _over: Node2D


func _ready() -> void:
	Pieces.sheet()
	add_child(BackBufferCopy.new())
	get_child(0).copy_mode = BackBufferCopy.COPY_MODE_VIEWPORT
	_lawn = Node2D.new()
	_lawn.material = ShaderMaterial.new()
	_lawn.material.shader = load("res://scripts/signs_lawn.gdshader")
	_lawn.draw.connect(_draw_lawn)
	add_child(_lawn)
	_over = Node2D.new()
	_over.draw.connect(_draw_over)
	add_child(_over)


func goes(dt: float) -> void:
	_shades = []
	get_child(0).visible = not _lanes.is_empty()
	if not _lanes.is_empty() and not _lawn.visible:
		floor_map(_lawn.material)
	_lawn.visible = not _lanes.is_empty()
	_lawn.queue_redraw()
	_over.queue_redraw()
	for id in _lanes.keys():
		if clock - float(_lanes[id][5]) > RISES:
			_lanes.erase(id)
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
			_press("spear%d" % s.h2.slot, a, b + (b - a).normalized() * 0.5, float(PSwan.SPEAR["half"]) + 0.36, gone - 0.9, 3.0 + 60.0 * s.h2.t, clampf(0.45 + s.h2.t * 1.6, 0.0, 1.0))
			_feathers(a.lerp(b, 0.15), b, 3)
		elif s.h2.doing == "rear" and brain.plan == "burst":
			var t: float = brain.plan_t
			var w: Vector2 = s.h2.o.get("at", (s.world - m.world).normalized())
			_press("burst%d" % s.h2.slot, s.world, s.world + w * float(PSwan.RUSH["far"]), float(PSwan.RUSH["half"]) + 0.1, 0.0, 5.6 * eased(0.08, 0.5, t), clampf(t / float(brain.BURST["out"]), 0.0, 1.0))
			if s.h2.slot % 3 == int(clock * 12.0) % 3:
				_feathers(s.world, s.world + w * 4.6, 1)
		elif s.h2.doing == "rush":
			_press("burst%d" % s.h2.slot, s.world, s.world + (s.h2.o["way"] as Vector2) * maxf(0.3, 4.6 - 8.5 * s.h2.t), float(PSwan.RUSH["half"]) + 0.1, 0.0, 9.0, 1.0)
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


var _garden := {}
## Her own lawn and paths: what lies beyond the balustrade is another garden, and no wind of hers goes there.
func _in_garden(x: float, y: float) -> bool:
	if _garden.is_empty():
		# (her ground, and from its edge as far as one can walk in four steps: to the hedge and the balustrade, and not through them)
		var map = m.mgr.map
		var mask: PackedByteArray = brain.ground(m)["mask"]
		var edge: Array[Vector2i] = []
		for i in mask.size():
			if mask[i] == 1:
				var p := Vector2i(i % map.w, i / map.w)
				_garden[p] = true
				edge.append(p)
		for step in 4:
			var next: Array[Vector2i] = []
			for p in edge:
				for d: Vector2i in [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN]:
					var q := p + d
					if _garden.has(q) or not map.open_at(q.x, q.y):
						continue
					# (as near as it lies: what one comes to only round the balustrade's end is not hers)
					var near := false
					for v in range(-step - 1, step + 2):
						var u := step + 1 - absi(v)
						near = near or _hers(map, mask, q + Vector2i(u, v)) or _hers(map, mask, q + Vector2i(-u, v))
					var nearer := false
					for v in range(-step, step + 1):
						for u in range(-step + absi(v), step - absi(v) + 1):
							nearer = nearer or _hers(map, mask, q + Vector2i(u, v))
					if near and not nearer:
						_garden[q] = true
						next.append(q)
			edge = next
	return _garden.has(Vector2i(floori(x), floori(y)))


static func _hers(map, mask: PackedByteArray, w: Vector2i) -> bool:
	return w.x >= 0 and w.y >= 0 and w.x < map.w and w.y < map.h and mask[w.y * map.w + w.x] == 1


func floor_map(to: ShaderMaterial) -> void:
	super(to)
	var o := Vector2i((m.world as Vector2).floor()) - Vector2i(32, 32)
	var im := Image.create(64, 64, false, Image.FORMAT_L8)
	for y in 64:
		for x in 64:
			if _in_garden(o.x + x + 0.5, o.y + y + 0.5):
				im.set_pixel(x, y, Color.WHITE)
	to.set_shader_parameter("open_floor", ImageTexture.create_from_image(im))


# --- the grass ---

## It lies flat from `a` to `b`, `half` tiles either side, from `from` tiles on as far as `to`; `k` how near the blow is. A tall handful stands at its sides here and there, gone over too.
func _press(id: String, a: Vector2, b: Vector2, half: float, from: float, to: float, k: float, tall := 0.34) -> void:
	var f := b - a
	var long := f.length()
	to = minf(to, long)
	from = maxf(0.0, from)
	if long < 0.1 or to - from < 0.2:
		return
	f /= long
	_lanes[id] = [a + f * from, f, to - from, half, clampf(k, 0.0, 1.0), clock]
	var n := Vector2(-f.y, f.x)
	var w := Pieces.way_of(f)
	for i in range(ceili(from / 0.3) + 3, ceili(to / 0.3)):
		for s in [-1.0, 1.0]:
			var p: Vector2 = a + f * 0.3 * i + n * float(s) * half
			var c := Vector2i((p / CELL).floor())
			var one := c.x * 71 + c.y * 13
			if own(one, 3) < tall:
				_lay(c, p + n * s * 0.18 * (own(one, 2) - 0.6), posmod(w + (1 if s > 0.0 else -1), 16), clampf(k, 0.0, 1.0), one)


func _lay(c: Vector2i, p: Vector2, w: int, k: float, one: int) -> void:
	if _grass.has(c):
		var q: Array = _grass[c]
		q[1] = w
		q[3] = clock
		q[4] = maxf(k, float(q[4]))
	elif _in_garden(p.x, p.y):
		_grass[c] = [p, w, clock, clock, k, one]


## Each way as one piece of the lawn, a little wider and longer than it lies, cut where the lawn ends.
func _draw_lawn() -> void:
	if mute:
		return
	_lawn.material.set_shader_parameter("clock", clock)
	for id in _lanes:
		var L: Array = _lanes[id]
		var f: Vector2 = L[1]
		var n := Vector2(-f.y, f.x)
		# (from where the lawn begins, that way, to where it ends)
		var o: Vector2 = L[0]
		var skip := 0.0
		while skip < float(L[2]) and not _in_garden(o.x + f.x * skip, o.y + f.y * skip):
			skip += 0.25
		o += f * skip
		var long := minf(float(L[2]) - skip, open_way(m, o, f, 23.0))
		if long < 0.4:
			continue
		var half: float = L[3]
		var still := 1.0 - clampf((clock - float(L[5])) / RISES, 0.0, 1.0)
		var pts := PackedVector2Array()
		var uvs := PackedVector2Array()
		var w := half * 1.25
		for q in [[0.0, -w], [long, -w], [long, w], [0.0, w]]:
			pts.append(at(o + f * float(q[0]) + n * float(q[1])))
			uvs.append(Vector2(q[0], q[1]))
		_lawn.draw_colored_polygon(pts, Color(L[4], still, clampf(long / 24.0, 0.0, 1.0), clampf(half / 2.0, 0.0, 1.0)), uvs)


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
	_press("will", from, b, float(PSwan.SPEAR["half"]) + 0.36, 0.2, from.distance_to(b) * eased(0.0, 0.15, t), 0.45 * t / float(brain.SPEAR_GO))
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
	while u < head - r * 1.35:
		var s := 1.0 if i % 2 == 0 else -1.0
		_print(from + f * u + n * 0.34 * s, f)
		u += 0.74
		i += 1
	# (where it comes down: stamped all over, the grass pressed out from under it)
	var k := eased(0.04, 0.42, t)
	if k <= 0.0:
		return
	for j in 13:
		var d := Vector2.from_angle(j * TAU / 13.0 + 0.3 * (own(j, 5) - 0.5))
		_press("horse%d" % j, c + d * 0.1, c + d * (r + 0.25), 0.40, 0.0, (r + 0.25) * k * (0.86 + 0.2 * own(j, 4)), clampf(t / hit, 0.0, 1.0), 0.12)
	# (its two forehooves, great ones, and nothing else)
	for s in [-1.0, 1.0]:
		if k > 0.3:
			_print(c + f * 0.22 * float(s) + n * 0.62 * float(s), f, 100 + int(s))


func _print(p: Vector2, f: Vector2, id := -1) -> void:
	for q in _prints:
		if (id >= 0 and int(q["id"]) == id and clock - float(q["seen"]) < 0.1) or (q["at"] as Vector2).distance_to(p) < 0.2:
			q["seen"] = clock
			q["at"] = p
			return
	if _in_garden(p.x, p.y):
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
	var lead := 11.5 * (1.0 - eased(0.15, 1.35, flown)) + 0.3
	var on := float(brain.ARROW["speed"]) * flown + lead
	if flown > 1.9:
		return
	for k in up.size():
		var n := (k + 1) / 2
		var off := 0.0 if k == 0 else (1.68 + 1.12 * (n - 1)) * (1.0 if k % 2 == 0 else -1.0)
		var p: Vector2 = A["at"] + w * (on - 0.9 * n) + side * off
		if k > 0:
			_shades.append([p, Pieces.way_of(w), k, clampf(0.62 + 0.3 * (1.0 - lead / 11.5), 0.0, 1.0)])
			# (the wind of them goes before their shades: each one's way lies flat from end to end when six tenths of the warning are over)
			var a: Vector2 = A["at"] + side * off
			_press("wedge%d" % k, a, a + w * (float(brain.ARROW["back"]) + float(brain.ARROW["far"])), 0.80, maxf(0.0, float(brain.ARROW["speed"]) * flown - 0.9 * n - 6.0), 27.0 * eased(0.0, 0.78, since), clampf(since / 1.33, 0.0, 1.0), 0.10)


# --- how it is drawn ---

func _draw_over() -> void:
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
		Pieces.lay(_over, film, int(q[1]) * 5 + one % 5, p, tint)
		var k: float = q[4]
		if k > 0.35 and own(one, 7) < 0.25 + 0.5 * k:
			# (the enemy's light, deep in it)
			var e := (p + Vector2(own(one, 8) * 26.0 - 13.0, own(one, 9) * 10.0 - 4.0)).snapped(Vector2(2, 2))
			var h := hot(k * 1.05 - 0.22 * own(one, 10))
			_over.draw_rect(Rect2(e, Vector2(4, 2)), h)
			if one % 3 == 0:
				_over.draw_rect(Rect2(e + Vector2(2, -2), Vector2(2, 2)), h.lightened(0.25))
	for q in _shades:
		Pieces.lay(_over, "swan", int(q[1]) * 3 + int(clock * 7.0 + int(q[2])) % 3, at(q[0]), Color(2.5, 6.0, 3.3, q[3]))
	for i in _prints.size():
		var q: Dictionary = _prints[i]
		var age: float = clock - float(q["seen"])
		# (each goes out as the next ones are trodden; where it comes down the two great ones stay)
		var on := _prints.slice(i + 1).filter(func(e): return int(e["id"]) < 0).size() if int(q["id"]) < 0 else 0
		var a := (1.0 - eased(0.5, 0.9, age)) * maxf(0.0, 1.0 - 0.17 * on)
		if a > 0.05:
			Pieces.lay(_over, "hoof", int(q["w"]) * 2 + (1 if age > 0.35 or on > 2 else 0), at(q["at"]), Color(1, 1, 1, a), 2.0 if int(q["id"]) >= 0 else 1.15)
	for q in _blown:
		var f: int = posmod(int(q["w"]) + int(sin(float(q["t"]) * 14.0 + float(q["z"])) * 2.0), 16)
		Pieces.lay(_over, "feather", f * 3 + int(q["k"]), at(q["at"]) - Vector2(0, q["z"]), tint)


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
