## THE DEMON DRAWN NEW: what goes with his moves (heroes/demon_look.gd has his ring, his tree and the rest).
##   DAMNATION   while he strains, cracks of his fire run out along the floor from his fists to everyone who burns; as he tears upward the fire is ripped up out of the floor under every one of them at once
##   HELLGATE    the crack he falls into and comes out of, in step with his own pictures; the floor heaved up and burst where he was aimed
##   HIS FALL    the same crack, and it shuts over him
##   HIS FIRE    small, at his claws, and from his shoulders too the wider his ring
## The pictures are `demon-things` (src/art/demon_beast_fx.ts), places in a list of colours: each node here that shows them has it.
extends "res://scripts/heroes/demon_look.gd"

const Mine := preload("res://scripts/first/demon.gd")
const Inkk := preload("res://scripts/ink.gd")
const Isom := preload("res://scripts/iso.gd")
const BREAKS := 2
## How large the blast is, by the step he let go at.
const LARGE := [0.72, 0.8, 1.0, 1.22]
## The cracks run to so many at most, the nearest first.
const MOST := 16

var _floor_: Node2D
var _up: Node2D
var _back: Node2D
var _fore: Node2D
## (the fires ripped up: {x, y, t, k, flip}; the cracks to those who burn: {m, at, seed}; how far they have run, and since when they go out)
var _torn_up: Array = []
var _veins: Array = []
var _vein_from := Vector2.ZERO
var _vein_gone := -1.0
var _vein_way := 1.0
var _blown := {}


class _Shows extends Node2D:
	var look
	var what := ""

	func _draw() -> void:
		if is_instance_valid(look):
			look.call("_draw_" + what, self)


func _nodes() -> void:
	super()
	if kit == null or not is_inside_tree() or not is_instance_valid(kit.h):
		return
	var F = Mine.things()
	if F == null:
		return
	_things = F
	var m := ShaderMaterial.new()
	m.shader = Shader.new()
	m.shader.code = Inkk.PLAIN
	m.set_shader_parameter(&"ink_list", F.all)
	m.set_meta(&"looks_up", true)
	var h = kit.h
	_floor_ = _shows("crack", m)
	get_parent().add_child(_floor_)
	get_parent().move_child(_floor_, _ring.get_index() + 1)
	var own := ShaderMaterial.new()
	own.shader = Shader.new()
	own.shader.code = OWN
	_heave = _shows("heave", own)
	get_parent().add_child(_heave)
	get_parent().move_child(_heave, _floor_.get_index() + 1)
	_up = _shows("ripped", m)
	air.add_child(_up)
	_back = _shows("blast", m)
	h.add_child(_back)
	h.move_child(_back, _rags.get_index())
	_fore = _shows("blast_front", m)
	h.add_child(_fore)
	h.move_child(_fore, h._sprite.get_index() + 1)


var _things = null


func _shows(what: String, m: Material) -> Node2D:
	var n := _Shows.new()
	n.look = self
	n.what = what
	n.material = m
	n.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	return n


func _exit_tree() -> void:
	super()
	for n in [_floor_, _heave, _up, _back, _fore]:
		if n != null and is_instance_valid(n):
			n.queue_free()


## How hot he is, for his colours (first/demon.gd as_worn).
func heat() -> float:
	return 1.0 if kit.hot and _lit() else (minf(1.0, _k + 0.5 * _flare) if _lit() else 0.0)


## (his colours are his file's own)
func _inked() -> void:
	pass


func on_event(e: Dictionary, fx) -> void:
	match str(e.get("t", "")):
		"rip":
			for a in e["at"]:
				_torn_up.append({"x": float(a["x"]), "y": float(a["y"]), "t": 0.0, "k": 0.62 if e.get("echo", false) or int(e.get("n", 0)) > 0 else 0.92 + 0.16 * _hash(int(a["id"]) * 7), "flip": int(a["id"]) % 2 == 1})
			_flare = 1.0
			if not e.get("echo", false) and int(e.get("n", 0)) == 0:
				_vein_gone = 0.0
			if e.get("earth", false):
				_earth.append({"x": e["x"], "y": e["y"], "r": e["r"], "t": 0.0, "seed": randi() % 1000})
			return
		"strain":
			super(e, fx)
			_veins.clear()
			_vein_gone = -1.0
			_vein_from = kit.h.world + kit.h.face * 1.35
			var them: Array = kit.fuel()
			them.sort_custom(func(a, b) -> bool: return a.world.distance_squared_to(_vein_from) < b.world.distance_squared_to(_vein_from))
			for m in them.slice(0, MOST):
				_veins.append({"m": m, "at": m.world, "seed": int(m.id) * 13 + 5})
			return
	super(e, fx)


func gate_goes(at: Vector2, n: int) -> void:
	_blown = {"at": at, "n": n, "t": -1.0}


func gate_bursts(at: Vector2, n: int) -> void:
	_blown = {"at": at, "n": n, "t": 0.0}


func _process(dt: float) -> void:
	super(dt)
	if kit == null or not is_instance_valid(kit.h) or _things == null:
		return
	for i in range(_torn_up.size() - 1, -1, -1):
		_torn_up[i]["t"] = float(_torn_up[i]["t"]) + dt
		if float(_torn_up[i]["t"]) * 30.0 >= 13.0:
			_torn_up.remove_at(i)
	if not _veins.is_empty():
		if _vein_gone >= 0.0:
			_vein_gone += dt
			if _vein_gone > 0.55:
				_veins.clear()
		elif kit.windup.is_empty() and _strain <= 0.0:
			# (broken off: they go out)
			_vein_gone = 0.2
		for q in _veins:
			if _vein_gone < 0.0 and is_instance_valid(q["m"]) and not q["m"].dead:
				q["at"] = q["m"].world
	if not _blown.is_empty() and float(_blown["t"]) >= 0.0:
		_blown["t"] = float(_blown["t"]) + dt
		if float(_blown["t"]) * 30.0 >= 14.0:
			_blown = {}
	for n in [_floor_, _heave, _up, _back, _fore]:
		if n != null and is_instance_valid(n):
			n.queue_redraw()


func _thing(c: CanvasItem, what: String, side: int, i: int, at: Vector2, k := 1.0, flip := false) -> void:
	var L: Dictionary = _things.lists[what]
	var f: Dictionary = _things.frame(int(L["at"][side][clampi(i, 0, int(L["n"]) - 1)]))
	var t: AtlasTexture = f["tex"]
	var o: Vector2 = f["offset"] * k
	var s: Vector2 = t.region.size * k
	if s.x < 2.0:
		return
	if flip:
		c.draw_set_transform(at, 0.0, Vector2(-1, 1))
		c.draw_texture_rect_region(t.atlas, Rect2(o, s), t.region)
		c.draw_set_transform(Vector2.ZERO)
	else:
		c.draw_texture_rect_region(t.atlas, Rect2(at + o, s), t.region)


## [list of the crack, picture] as he is seen now; [] the floor is shut.
func _crack_now() -> Array:
	var me = kit.h.first
	if me == null or me.now.is_empty():
		return []
	var i: int = me.now["i"]
	match str(me.now["name"]):
		"big_in":
			return ["crack_in", i]
		"big_1", "big_2", "big_3", "big_drop_1", "big_drop_2":
			return ["crack_on", int(_t * 30.0) % 16]
		"big_go":
			return ["crack_go", i]
		"big_end":
			return ["crack_end", i] if i < 6 else []
		"fall":
			return ["crack_fall", i]
	return []


## The sign where he will come up: [which step it opens to, since when].
var _sign := [0, 0.0]


func _draw_crack(c: CanvasItem) -> void:
	if not kit.h.visible:
		return
	# (what Damnation tears open lies on the floor: under whoever stands there, however tall)
	for r in _torn_up:
		_thing(c, "gash", 0, int(float(r["t"]) * 30.0), Vector2(_gx(r["x"], r["y"]), _gy(r["x"], r["y"])) * 2.0, r["k"], r["flip"])
	var q := _crack_now()
	var B = kit.h.big
	var side: int = kit.h.first.now.get("side", 0) if kit.h.first != null else 0
	if B != null and (B.st == "hold" or (B.st == "go" and not q.is_empty() and q[0] != "crack_go") or (B.st == "go" and not q.is_empty() and int(q[1]) < 6)):
		var s: int = clampi(B.steps if B.st == "hold" else B.last_step, 0, 3)
		if s != int(_sign[0]) or (B.st == "hold" and float(B.t) < float(_sign[1])):
			_sign = [s, float(B.t) if B.st == "hold" else 0.0]
		var i := int((float(B.t) - float(_sign[1])) * 30.0) if B.st == "hold" else 99
		i = i if i < 6 else 6 + int(_t * 20.0) % 12
		var at: Vector2 = B.spot() if B.st == "hold" else B._to
		_thing(c, "sign", side, s * 18 + i, Vector2(_gx(at.x, at.y), _gy(at.x, at.y)) * 2.0)
	if q.is_empty():
		return
	var at: Vector2 = kit.h.world
	# (shut over him, and not yet broken open there: where he is aimed)
	if q[0] == "crack_go" and int(q[1]) >= 6 and not _blown.is_empty():
		at = _blown["at"]
	_thing(c, q[0], side, q[1], Vector2(_gx(at.x, at.y), _gy(at.x, at.y)) * 2.0)


var _heave: Node2D
## THE FLOOR'S OWN SLABS: a dot of one shows the floor as it lies on the screen where that dot was before it was lifted (UV: how far that is, dots), in whatever colour and light this place has. Farther than any
## lift: a plain colour.
const OWN := """shader_type canvas_item;
uniform sampler2D seen : hint_screen_texture, repeat_disable, filter_nearest;
varying vec2 back;
varying float plain;
varying vec4 tint;
void vertex() {
	tint = COLOR;
	plain = step(5000.0, UV.x);
	vec2 k = abs(vec2(SCREEN_MATRIX[0][0], SCREEN_MATRIX[1][1])) * 0.5 * abs(vec2(CANVAS_MATRIX[0][0], CANVAS_MATRIX[1][1])) * abs(vec2(MODEL_MATRIX[0][0], MODEL_MATRIX[1][1]));
	back = UV * k * (1.0 - plain);
}
void fragment() {
	COLOR = plain > 0.5 ? tint : vec4(textureLod(seen, SCREEN_UV + back, 0.0).rgb * tint.rgb, tint.a);
}"""
const PLAIN_AT := Vector2(9000, 0)


## THE TWO PICTURES BEFORE HE BURSTS OUT: the tear springs wider (the crack's own pictures) and the slabs beside it heave up, each broken its own way, higher at the tear, lit at their broken edge from below.
func _draw_heave(c: CanvasItem) -> void:
	var i := _blast_at()
	if i < 0 or i >= BREAKS or kit.h.first == null:
		return
	var side: int = kit.h.first.now["side"]
	var at: Vector2 = _blown["at"]
	var up: float = [0.5, 1.0][i]
	var open: float = [0.64, 0.95][i]
	var o := Vector2(_gx(at.x, at.y), _gy(at.x, at.y)) * 2.0
	var slabs: Array = []
	for n in 22:
		var s := 1.0 if n % 2 == 0 else -1.0
		var far := n >= 14
		var y := (-96.0 + 192.0 * (n + 0.5) / 14.0 if not far else -62.0 + 124.0 * (n - 13.5) / 8.0) + 12.0 * (_hash(n + 3) - 0.5)
		if _hash(n * 5 + 1) < 0.12:
			continue
		var u := minf(0.97, absf(y) / 122.0)
		var in_ := 41.0 * pow(1.0 - pow(u, 1.7), 0.85) * open + 1.0 + (26.0 + 8.0 * _hash(n + 9) if far else 0.0)
		var long := 10.0 + 9.0 * _hash(n + 21)
		var wide := (18.0 + 15.0 * _hash(n + 31)) * (0.8 if far else 1.0)
		var high := (11.0 + 19.0 * _hash(n + 41)) * up * (0.45 if far else 1.0) * (1.0 - 0.6 * u)
		# (its corners on the floor, and how high each is lifted: most at the tear, never two alike)
		var q := [[in_ + 7.0 * _hash(n + 51), y - long * (0.8 + 0.4 * _hash(n + 61)), 1.0], [in_ + 7.0 * _hash(n + 71), y + long * (0.8 + 0.4 * _hash(n + 81)), 0.6 + 0.4 * _hash(n + 91)],
			[in_ + wide, y + long * (0.5 + 0.5 * _hash(n + 101)), 0.12], [in_ + wide * (0.7 + 0.4 * _hash(n + 111)), y - long * (0.5 + 0.5 * _hash(n + 121)), 0.2]]
		var low := PackedVector2Array()
		var top := PackedVector2Array()
		for p in q:
			var on: Vector2 = kit.h.first.on_screen(Vector3(6.0 + s * float(p[0]), p[1], 0.0), side)
			low.append(o + on)
			top.append(o + on - Vector2(0, high * float(p[2])))
		if Geometry2D.triangulate_polygon(top).is_empty() or Geometry2D.triangulate_polygon(low).is_empty():
			continue
		slabs.append([(low[0].y + low[1].y + low[2].y + low[3].y) / 4.0, low, top, n])
	slabs.sort_custom(func(a, b) -> bool: return a[0] < b[0])
	for q in slabs:
		var low: PackedVector2Array = q[1]
		var top: PackedVector2Array = q[2]
		var n: int = q[3]
		var out := PackedVector2Array([PLAIN_AT, PLAIN_AT, PLAIN_AT, PLAIN_AT])
		# (where it lay: dark, and his light in it at the tear)
		c.draw_polygon(low, PackedColorArray([HELL[1], HELL[1], Color("#0a1420"), Color("#0a1420")]), out)
		# (its broken sides, the nearer ones: the same stone in the dark, lit from below)
		for k in 4:
			var a := k
			var b := (k + 1) % 4
			var mid := (top[a] + top[b]) * 0.5
			if mid.y < (top[0].y + top[1].y + top[2].y + top[3].y) / 4.0 - 1.0:
				continue
			var t := Vector2(0, 5.0 + 3.0 * _hash(n + k * 7))
			var face := PackedVector2Array([top[a], top[b], top[b] + t, top[a] + t])
			if absf((top[b] - top[a]).cross(t)) < 6.0:
				continue
			c.draw_polygon(face, PackedColorArray([Color(0.36, 0.38, 0.46), Color(0.36, 0.38, 0.46), Color(0.3, 0.5, 0.56), Color(0.3, 0.5, 0.56)]), PackedVector2Array([low[a] - top[a], low[b] - top[b], low[b] - top[b] - t, low[a] - top[a] - t]))
			if k == 0 or _hash(n + k) > 0.6:
				c.draw_polygon(PackedVector2Array([top[a] + t, top[b] + t, top[b] + t + Vector2(0, 2), top[a] + t + Vector2(0, 2)]), PackedColorArray([HELL[2], HELL[1], HELL[1], HELL[2]]), out)
		# (the slab itself, its face turned from the light or to it)
		var lit := 0.86 + 0.3 * _hash(n + 131)
		c.draw_polygon(top, PackedColorArray([Color(lit, lit, lit), Color(lit, lit, lit), Color(lit, lit, lit) * 0.9, Color(lit, lit, lit) * 0.9]), PackedVector2Array([low[0] - top[0], low[1] - top[1], low[2] - top[2], low[3] - top[3]]))


func _draw_ripped(c: CanvasItem) -> void:
	_torn_up.sort_custom(func(a, b) -> bool: return float(a["x"]) + float(a["y"]) < float(b["x"]) + float(b["y"]))
	for r in _torn_up:
		_thing(c, "rip", 0, int(float(r["t"]) * 30.0), Vector2(_gx(r["x"] + 0.1, r["y"] + 0.1), _gy(r["x"] + 0.1, r["y"] + 0.1)) * 2.0, r["k"], r["flip"])


## Which picture of the blast it is now, -1 none: the floor heaves while he is under it, and bursts as he comes.
func _blast_at() -> int:
	if _blown.is_empty():
		return -1
	if float(_blown["t"]) >= 0.0:
		return BREAKS + int(float(_blown["t"]) * 30.0)
	var me = kit.h.first
	return int(me.now["i"]) - 6 if me != null and me.now.get("name", "") == "big_go" and int(me.now["i"]) >= 6 else -1


func _draw_blast(c: CanvasItem) -> void:
	_blast(c, "blast")


func _draw_blast_front(c: CanvasItem) -> void:
	_blast(c, "blast_front")


func _blast(c: CanvasItem, what: String) -> void:
	var i := _blast_at()
	if i < 0:
		return
	var at: Vector2 = _blown["at"]
	_thing(c, what, 0, i, Vector2(_gx(at.x, at.y), _gy(at.x, at.y)) * 2.0 - kit.h.position, LARGE[clampi(int(_blown["n"]), 0, 3)])


## THE CRACKS TO THOSE WHO BURN, on the floor over his ring.
func draw_ring(c: CanvasItem) -> void:
	super(c)
	if _veins.is_empty() or not _lit():
		return
	var run := smoothstep(0.06, 0.62, _strain / maxf(0.01, _strain_for)) if _vein_gone < 0.0 else 1.0
	var a := 1.0 if _vein_gone < 0.0 else 1.0 - smoothstep(0.1, 0.55, _vein_gone)
	if run <= 0.0:
		return
	for q in _veins:
		_vein(c, _vein_from, q["at"], int(q["seed"]), run, a)


func _vein(c: CanvasItem, from: Vector2, to: Vector2, sd: int, run: float, a: float) -> void:
	var far := from.distance_to(to)
	if far < 0.2:
		return
	var n := clampi(roundi(far * 3.2), 4, 16)
	var side := (to - from).orthogonal() / far
	var pts := PackedVector2Array()
	for i in n + 1:
		var u := float(i) / n
		if u > run + 0.5 / n:
			break
		var off := (_hash(sd + i * 7) - 0.5) * 0.52 * sin(PI * clampf(u * 1.05, 0.0, 1.0)) * (1.0 if i % 2 == 0 else -1.0)
		var p := from.lerp(to, u) + side * off
		if not _open(p):
			break
		pts.append(Vector2(_gx(p.x, p.y), _gy(p.x, p.y)) * 2.0)
	if pts.size() < 2:
		return
	var strain := 1.0 if _vein_gone >= 0.0 else run
	var beat := 0.5 + 0.5 * sin(_t * 23.0 + sd)
	for lay in [[21.0, SCORCH, 0.95], [13.0, HELL[1], 1.0], [5.5, Color("#e8ffff"), 0.55 + 0.45 * strain * beat]]:
		for k in range(1, pts.size()):
			var w0: float = float(lay[0]) * (1.15 - 0.6 * (k - 1) / n) * (0.7 + 0.6 * _hash(sd + k * 3 - 3)) * (0.6 + 0.5 * strain)
			var w1: float = float(lay[0]) * (1.15 - 0.6 * k / n) * (0.7 + 0.6 * _hash(sd + k * 3)) * (0.6 + 0.5 * strain)
			if k == pts.size() - 1 and run < 0.98:
				w1 = 0.5
			var o := (pts[k] - pts[k - 1]).orthogonal().normalized() * 0.5
			if (pts[k] - pts[k - 1]).length() > 0.8:
				c.draw_colored_polygon(PackedVector2Array([pts[k - 1] + o * w0, pts[k] + o * w1, pts[k] - o * w1, pts[k - 1] - o * w0]), Color(lay[1], float(lay[2]) * a))
	for k in range(1, pts.size(), 3):
		_tongue(c, "f%d" % (1 if strain > 0.7 and k % 2 == 1 else 0), floori(_t * 14.0) + sd + k, pts[k].x, pts[k].y, a)
	# (come to one who burns, the floor under it glows and begins to split)
	if run > 0.97:
		for j in 3:
			var w := TAU * (j + 0.6 * _hash(sd + j)) / 3.0
			var p := to
			var was := Vector2(_gx(p.x, p.y), _gy(p.x, p.y)) * 2.0
			for s in 2:
				p += Vector2.from_angle(w + (_hash(sd + j * 5 + s) - 0.5) * 1.3) * 0.34
				var now_ := Vector2(_gx(p.x, p.y), _gy(p.x, p.y)) * 2.0
				c.draw_line(was, now_, Color(SCORCH, 0.9 * a), 7.0 - 3.0 * s)
				c.draw_line(was, now_, Color(HELL[1], a), 4.0 - 2.0 * s)
				was = now_


## HIS BODY'S FIRE: at his claws where they are in this picture, at his shoulders from a ring half grown.
func draw_body(c: CanvasItem, front: bool) -> void:
	super(c, front)
	var h = kit.h
	if not _lit() or h._coming > 0.0 or h.first == null or h.first.now.is_empty() or (h.big != null and h.big.st != "") or _k < 0.06:
		return
	var side: int = h.first.now["side"]
	var f := floori(_t * 13.0)
	var fam := "w" if kit.hot else "f"
	for q in [["hands", 0.06], ["shoulders", 0.6]]:
		var two = h.first.room(q[0])
		if two == null or _k < float(q[1]):
			continue
		for k in 2:
			var p: Vector3 = two[k]
			if p.z < 3.0:
				continue
			var on: Vector2 = h.first.on_floor(p, side)
			if (on.x + on.y > 0.0) != front:
				continue
			var s: Vector2 = h.first.on_screen(p, side)
			var claw: bool = q[0] == "hands" and kit.pounce_ready()
			_tongue(c, "w3" if claw else "%s%d" % [fam, 1 if _k > 0.7 else 0], f + k * 3 + int(float(q[1]) * 10.0), s.x, s.y - h._lift + 5.0)


func lights(spot: Callable, fx) -> void:
	super(spot, fx)
	for r in _torn_up:
		if float(r["t"]) < 0.3:
			spot.call(fx.gx(r["x"], r["y"]), fx.gy(r["x"], r["y"]) - 24.0, 46.0, 0.8)
	if not _blown.is_empty() and float(_blown["t"]) >= 0.0:
		var b: Vector2 = _blown["at"]
		spot.call(fx.gx(b.x, b.y), fx.gy(b.x, b.y) - 30.0, 110.0, 1.0 - float(_blown["t"]) * 1.6)
