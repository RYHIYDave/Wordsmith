## THE TINKERER'S CLOCKWORK DRAGONS, HOW THEY LOOK (the rules: heroes/big/tinkerer_dragons.gd). Every picture is painted ahead: src/art/tinkerer_dragon.ts (the dragon, its burrow, the half wheel they stand in),
## src/art/tinkerer_salvo.ts (she herself), tools/tinkerer_salvo_fx.py (flame, smoke, blasts, corners); baked by tools/tinkerer_salvo_bake.ts and tools/tinkerer_salvo_pack.py into
## assets/heroes/tinkerer_salvo*.json (she) and tinkerer_dragons*.json (all else).
##   floor   under everybody: the dragons' own shades, their light, dust, what lies there of them        air    over the figures: smoke, what flies of them
##   under, over   the fan behind her and before her, as she stands to us        beam   the laser        top    over the dark: the laser's spot, the red corners
##   a dragon and a blast each stand among the figures, nearer or further as they are; high up a dragon is over all.
extends RefCounted

const Ink := preload("res://scripts/ink.gd")
const Iso := preload("res://scripts/iso.gd")
const DIR := "res://assets/heroes/"
const FAN := [11.0, -11.0, 33.0, -33.0, 55.0, -55.0, 77.0, -77.0]
## How far each burrow stands back, by the side she is seen from, and the whole fan with it (ON), so that her head stays free: src/art/tinkerer_dragon.ts BACKS, ON.
const SIDEWAYS := [0.0, -6.0, -6.0, 0.0, -5.0, -8.0, -10.0, -10.0]
const BEHIND := [0.0, -6.0, -6.0, 0.0, 0.0, 0.0, 7.0, 7.0]
const BACK := [0.0, -6.0, -6.0, 0.0, 0.0, -6.0, -6.0, 0.0]
const BACKS := [SIDEWAYS, BEHIND, BACK, SIDEWAYS, SIDEWAYS, BEHIND, BACK, SIDEWAYS]
const ON := [-1.0, 3.0, 0.0, 0.0, -2.0, 3.0, 0.0, -2.0]
const FOOT := 15.5
const APART := 9.0
## A tile's length in the painters' own measure, dots.
const TILE := 39.19
## The places a dragon finds on a body: across it (a share of its width) and up it (of its height); by how many there is room for.
const SPOTS := {1: [Vector2(0, 0.52)], 2: [Vector2(0.02, 0.7), Vector2(-0.06, 0.34)], 3: [Vector2(0.02, 0.8), Vector2(-0.2, 0.52), Vector2(0.2, 0.3)],
	8: [Vector2(0.02, 0.77), Vector2(-0.2, 0.67), Vector2(0.19, 0.61), Vector2(-0.02, 0.51), Vector2(-0.2, 0.4), Vector2(0.18, 0.36), Vector2(-0.1, 0.21), Vector2(0.17, 0.16)]}
const SMOKE_LIFE := 0.88
const MOST_SMOKE := 340
const FPS := 30.0

static var D := {}
static var HER := {}
static var _tex: Array = []
## (smoke by kind, age and layer: no name put together in the middle of a fight)
static var SM := []

var ROUND := 20.0
var _mv: WeakRef
var mv:
	get:
		return _mv.get_ref()
var nodes := {}
var smoke: Array = []
var bits: Array = []
var booms: Array = []
var splinters: Array = []
var figs := {}
var ones := {}
var side := 0
var worn_list := ""
var worn_i := 0
var _t := 0.0
var _kick := 0.0
var _next := 0
var _order: Array = [0, 1, 2, 3, 4, 5, 6, 7]


func _init(m) -> void:
	_mv = weakref(m)
	ready_up()
	ROUND = float(HER.get("round", 20))


static func ready_up() -> void:
	if not D.is_empty():
		return
	D = JSON.parse_string(Ink.words(DIR + "tinkerer_dragons.json"))
	HER = JSON.parse_string(Ink.words(DIR + "tinkerer_salvo.json"))
	for i in int(D["sheets"]):
		_tex.append(load(Ink.path(DIR + "tinkerer_dragons-%d.png" % i)))
	for v in 7:
		var ages := []
		for i in 12:
			ages.append(["shade", "flesh", "crown", "warm"].map(func(l): return D["at"].get("smoke:%d:%d:%s" % [v, i, l], [])))
		SM.append(ages)


func stride(what: String) -> float:
	if _hers() != null:
		return _hers().walk_stride()
	return float(HER["strides"].get(what, 1.0))


# --- the nodes: made when first wanted, again where the place has changed ---

class _Lay extends Node2D:
	var look
	var what := ""

	func _draw() -> void:
		if look != null:
			look.draws(self, what)


class _Drive extends Node:
	var look

	func _process(dt: float) -> void:
		if look != null and look.mv != null:
			look.frame(dt)


func _lay(what: String, parent: Node, z: int, mat: Material = null) -> Node2D:
	var n = nodes.get(what)
	if n != null and is_instance_valid(n) and n.get_parent() == parent:
		return n
	if n != null and is_instance_valid(n):
		n.queue_free()
	n = _Lay.new()
	n.look = self
	n.what = what
	n.z_index = z
	n.material = mat
	n.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	parent.add_child(n)
	nodes[what] = n
	return n


func _stage() -> bool:
	var h = mv.h
	if h == null or not is_instance_valid(h) or not h.is_inside_tree() or h.kit == null or h.kit.get("look") == null or not is_instance_valid(h.kit.look):
		return false
	var L = h.kit.look
	_lay("floor", L, 0)
	_lay("air", L, 41)
	var b := _lay("beam", L, 43)
	if b.material == null:
		b.material = ShaderMaterial.new()
		b.material.shader = load("res://scripts/laser_beam.gdshader")
	_lay("top", L, 54)
	for w in ["under", "over"]:
		if nodes.has(w) and is_instance_valid(nodes[w]) and nodes[w].get_parent() == h:
			continue
		var e := _lay(w + "_edge", h, 0)
		e.material = ShaderMaterial.new()
		e.material.shader = load("res://scripts/figure_edge.gdshader")
		var n := _lay(w, h, 0)
		if w == "under":
			h.move_child(e, h._sprite.get_index())
			h.move_child(n, h._sprite.get_index())
		else:
			h.move_child(e, h._sprite.get_index() + 1)
			h.move_child(n, h._sprite.get_index() + 2)
	if not nodes.has("drive") or not is_instance_valid(nodes["drive"]):
		var d := _Drive.new()
		d.look = self
		h.add_child(d)
		nodes["drive"] = d
	return true


func clear() -> void:
	smoke = []
	bits = []
	booms = []
	splinters = []
	figs = {}
	for n in ones.values():
		if is_instance_valid(n):
			n.queue_free()
	ones = {}


func free_all() -> void:
	clear()
	for n in nodes.values():
		if is_instance_valid(n):
			n.queue_free()
	nodes = {}


func frame(dt: float) -> void:
	_t += dt
	_kick = maxf(0.0, _kick - dt * 26.0)
	mv.tick(dt)
	_crawls(dt)
	for s in smoke:
		s[1] += dt
		s[0] += s[2] * dt
		s[2] *= 1.0 - 2.2 * dt
	smoke = smoke.filter(func(s): return s[1] < SMOKE_LIFE)
	# (THE HEROES FIRST: each kick of hers is to be seen: no smoke hangs before her)
	if _hers() != null:
		var me: Vector2 = mv.h.position + mv.h._sprite.position + Vector2(0, -34)
		smoke = smoke.filter(func(s): return ((s[0] - me) / Vector2(40.0, 54.0)).length() > 1.0)
	for b in bits:
		_falls(b, dt)
	bits = bits.filter(func(b): return float(b["lies"]) < 1.25)
	for b in booms:
		b["t"] = float(b["t"]) + dt
		if b["node"] != null and is_instance_valid(b["node"]):
			b["node"].queue_redraw()
	for b in booms.filter(func(q): return float(q["t"]) * FPS >= float(q["n"])):
		if b["node"] != null and is_instance_valid(b["node"]):
			b["node"].queue_free()
	booms = booms.filter(func(q): return float(q["t"]) * FPS < float(q["n"]))
	for s in splinters:
		s["t"] = float(s["t"]) + dt
	splinters = splinters.filter(func(s): return float(s["t"]) < 0.34)
	_place_ones()
	for w in ["floor", "air", "beam", "top", "under", "under_edge", "over", "over_edge"]:
		if nodes.has(w) and is_instance_valid(nodes[w]):
			nodes[w].queue_redraw()


## (told each picture she is seen in: hers are the hub of the fan and the lamp's mouth)
func worn(s: int, p: Array) -> void:
	side = s
	worn_list = ""
	for n in HER["names"]:
		if int(HER["names"][n]) == int(p[0]):
			worn_list = n
	worn_i = int(p[1])
	_stage()


## (THE HEROES FIRST: first/tinkerer.gd) she herself as she is drawn new, null while she is not.
func _hers():
	return mv.h.first if mv.h.first != null and mv.h.first.has_method("knocked") and mv.h.first.room("hub") != null else null


func _pt(what: String) -> Vector2:
	if _hers() != null:
		return _hers().place(what)
	var l = HER["points"][what].get(worn_list)
	if l == null:
		return Vector2(0, -44)
	var q: Array = l[side][clampi(worn_i, 0, l[side].size() - 1)]
	return Vector2(q[0], q[1])


# --- one picture ---

func pic(c: CanvasItem, key: String, at: Vector2, tint := Color.WHITE) -> void:
	entry(c, D["at"].get(key, []), at, tint)


func entry(c: CanvasItem, q: Array, at: Vector2, tint := Color.WHITE, more := 0.0) -> void:
	if q.is_empty():
		return
	var tex: Texture2D = _tex[int(q[0])]
	var s := Vector2(q[3], q[4])
	c.draw_texture_rect_region(tex, Rect2(at.round() - Vector2(q[5], q[6]) - Vector2(more, more), s + Vector2(more, more) * 2.0), Rect2(Vector2(q[1], q[2]) - Vector2(more, more), s + Vector2(more, more) * 2.0), tint)


func draws(c: Node2D, what: String) -> void:
	if mv == null:
		return
	if not what in ["beam", "under_edge", "over_edge"]:
		Ink.among(c, _tex[0], &"golem")
	match what:
		"floor": _floor(c)
		"air": _air(c)
		"beam": _beam(c)
		"top": _top(c)
		"under": _fan(c, true, false)
		"under_edge": _fan(c, true, true)
		"over": _fan(c, false, false)
		"over_edge": _fan(c, false, true)


# ------------------------------------------------------------------------------------------------------------------ the fan

static func way16(v: Vector2) -> int:
	return posmod(roundi(rad_to_deg(atan2(-(v.x + v.y), v.x - v.y)) / 22.5), 16)


## How far it stands open: it swings past, and comes back.
func _open() -> float:
	var f: float = mv.fan
	if mv.st in ["hold", "go"]:
		var x := f - 1.0
		return 1.0 + 2.4 * x * x * x + 1.4 * x * x
	return f * f


## [the picture, where on the screen from her foot, how far away from us it is] of burrow `n`.
func _burrow(n: int, o: float) -> Array:
	var B: Array = D["basis"][str(side)]
	var a := deg_to_rad(float(FAN[n]) * o)
	var x := -3.0 + float(BACKS[side][n]) * minf(1.0, o)
	# (THE HEROES FIRST: drawn new, the rack opens over both her shoulders and leaves her head free)
	var y := sin(a) * FOOT + (signf(float(FAN[n])) * APART * minf(1.0, o) if _hers() != null else 0.0)
	var z := cos(a) * FOOT
	var near := n
	if o < 0.95:
		for j in 8:
			if (n % 2) == (j % 2) and absf(float(FAN[j]) - float(FAN[n]) * o) < absf(float(FAN[near]) - float(FAN[n]) * o):
				near = j
	return [near, _hub(o) + Vector2(B[0][0] * x + B[1][0] * y + B[2][0] * z, B[0][1] * x + B[1][1] * y + B[2][1] * z) / 100.0, (B[0][2] * x + B[1][2] * y) / 100.0 + _hub_far()]


func _hub(o: float) -> Vector2:
	var f: Array = D["basis"][str(side)][0]
	return mv.h._sprite.position + _pt("hub") + Vector2(f[0], f[1]) * float(ON[side]) / 100.0 + Vector2(0, 21.0 * (1.0 - minf(1.0, o)) + roundf(_kick))


func _hub_far() -> float:
	var B: Array = D["basis"][str(side)]
	if _hers() != null:
		var p: Vector3 = _hers().room("hub")
		return (B[0][2] * p.x + B[1][2] * p.y) / 100.0
	var l = HER["points"]["hubx"].get(worn_list)
	var q: Array = l[side][clampi(worn_i, 0, l[side].size() - 1)] if l != null else [-9.0, 0.0]
	return (B[0][2] * float(q[0]) + B[1][2] * float(q[1])) / 100.0


## What burrow `n` shows now: its lid shut, flying up, its dragon rising, snapping, staring at its prey; empty.
func _state(n: int) -> String:
	for q in mv.locks:
		if int(q["b"]) == n:
			var a: float = q["t"]
			var l := way16(q["m"].world - mv.h.world)
			if a < 0.045:
				return "half"
			if a < 0.1:
				return "rise"
			var snaps: bool = a < 0.2 or fposmod(a + n * 0.37, 1.3) < 0.09
			return ("snap%d" if snaps else "look%d") % l
	for q in mv.dragons:
		if str(q["st"]) == "wait" and int(q["b"]) == n and not q["small"]:
			return "snap%d" % way16(q["to"] - mv.h.world)
	return "gone" if mv.let_out.has(n) else "shut"


func _fan(c: Node2D, under: bool, edge: bool) -> void:
	if mv.fan <= 0.02 or not mv.h._sprite.visible:
		return
	var o := _open()
	if edge:
		Ink.dress(c, _tex[int(D["at"]["b:0:0:shut"][0])])
	var grow := 1.0 if edge else 0.0
	if (_hub_far() > -2.0) == under and o > 0.1:
		entry(c, D["at"].get("wheel:%d:%d" % [side, 0 if o < 0.4 else (1 if o < 0.8 else 2)], []), _hub(o), Color.WHITE, grow)
	if o < 0.14:
		return
	var all := []
	for n in 8:
		var b := _burrow(n, o)
		if (float(b[2]) > 0.0) == under:
			all.append([b[2], b[0], b[1], n])
	all.sort_custom(func(p, q): return p[0] > q[0])
	for b in all:
		entry(c, D["at"].get("b:%d:%d:%s" % [side, b[1], _state(b[3])], []), b[2], Color.WHITE, grow)


## Where a dragon leaves burrow `b`: [its place on the floor, how high, the way the burrow points on the screen].
func mouth_of(b: int) -> Array:
	var B: Array = D["basis"][str(side)]
	var a := deg_to_rad(float(FAN[maxi(0, b)]))
	var axis := Vector2(B[1][0] * sin(a), B[1][1] * sin(a) - 100.0 * cos(a)) / 100.0
	var q: Vector2 = _burrow(maxi(0, b), 1.0)[1] + axis * 14.0
	return [mv.h.world + Iso.to_world(Vector2(q.x, 0.0)), maxf(20.0, -q.y), axis]


func golem_mouth(g) -> Array:
	return [Vector2(g["x"], g["y"]), 46.0, Vector2(randf_range(-0.5, 0.5), -0.9)] if g != null else [mv.h.world, 60.0, Vector2(0, -1)]


# ------------------------------------------------------------------------------------------------------------------ the laser

## How high over the floor her lamp is held.
func _lamp_up() -> float:
	return clampf(-_pt("lamp").y, 26.0, 48.0)


func _beam_ends() -> Array:
	var h = mv.h
	var a: Vector2 = h.position + h._sprite.position + _pt("lamp")
	var end := Iso.to_screen(mv.hit_at.x, mv.hit_at.y)
	if mv.hit != null and is_instance_valid(mv.hit):
		return [a, _on_him, true]
	var wall: bool = mv.hit_at.distance_to(h.world) < mv.by("reach") - 0.3
	return [a, end - Vector2(0, 24.0 if wall else 0.0), wall]


## Where on whoever it touches the spot lies: at his breast as it finds him; on a big one it crawls on to the next place that will be locked, from his head down.
var _on_him := Vector2.ZERO
var _on_whom = null
func _crawls(dt: float) -> void:
	var m = mv.hit
	if m == null or not is_instance_valid(m) or mv.st != "hold":
		_on_whom = null
		return
	var f := fig(m)
	var end := Iso.to_screen(mv.hit_at.x, mv.hit_at.y) - Vector2(0, clampf(_lamp_up(), float(f["h"]) * 0.34, float(f["h"]) * 0.8) + 2.0 * sin(_t * 7.0))
	var room: int = mv.room_on(m)
	if room > 1:
		var p := spot_of(m, mini(mv.on(m), room - 1), m.world)
		end = Iso.to_screen((p[0] as Vector2).x, (p[0] as Vector2).y) - Vector2(0, float(p[1]))
	if not is_same(_on_whom, m):
		_on_whom = m
		_on_him = end if room == 1 else _on_him.lerp(end, 1.0)
	_on_him = _on_him.lerp(end, 1.0 - exp(-dt * (30.0 if room == 1 else 16.0)))


func _lit() -> bool:
	return mv.st == "hold" and worn_list != "" and (worn_list != "sv_in" or worn_i >= 6)


func _beam(c: Node2D) -> void:
	if not _lit():
		return
	var e := _beam_ends()
	var a: Vector2 = e[0]
	var b: Vector2 = e[1]
	var d := (b - a).normalized()
	var n := d.orthogonal() * 12.0
	c.material.set_shader_parameter("a", a)
	c.material.set_shader_parameter("b", b)
	c.material.set_shader_parameter("t", fposmod(_t, 64.0))
	c.draw_colored_polygon(PackedVector2Array([a - n, b - n, b + n, a + n]), Color.WHITE)


# ------------------------------------------------------------------------------------------------------------------ whom it finds

## How tall and how broad somebody is on the screen, eased, so that a target does not jump with every picture of his.
func fig(m) -> Dictionary:
	var id: int = m.get_instance_id()
	var s: Sprite2D = m.get("_sprite")
	var tall: float = m.r * 150.0
	var wide: float = m.r * 90.0
	var mid := 0.0
	if s != null and s.texture != null and s.visible:
		var k := s.scale.abs()
		var z := s.texture.get_size() * k
		tall = clampf(-(s.offset.y * k.y + s.position.y), 24.0, 260.0)
		wide = minf(z.x, tall * 1.15)
		# (a wolf's mist, a staff held out: the picture's middle is not his)
		mid = 0.3 * clampf((s.offset.x + s.texture.get_size().x * 0.5) * s.scale.x + s.position.x, -wide * 0.4, wide * 0.4)
		wide = minf(wide, m.r * 64.0 * 2.6 + 10.0)
	if not figs.has(id):
		figs[id] = {"h": tall, "w": wide, "x": mid, "at": _t}
	var f: Dictionary = figs[id]
	var e := 1.0 - exp(-7.0 * clampf(_t - float(f["at"]), 0.0, 0.2))
	f["h"] = lerpf(float(f["h"]), tall, e)
	f["w"] = lerpf(float(f["w"]), wide, e)
	f["x"] = lerpf(float(f["x"]), mid, e)
	f["at"] = _t
	return f


## The place `spot` of his body: [on the floor (tiles), dots over it].
func spot_of(m, spot: int, at: Vector2) -> Array:
	if m == null or not is_instance_valid(m):
		return [at, 6.0]
	var f := fig(m)
	var room: int = mv.room_on(m)
	var q: Vector2 = SPOTS[room][spot % (SPOTS[room] as Array).size()]
	return [m.world + Iso.to_world(Vector2(float(f["x"]) + q.x * float(f["w"]), 0.0)), q.y * float(f["h"])]


## THE RED CORNERS: four of them fly in from outside, turn a quarter and snap shut; a dot in the middle. `near` 0 to 1: how close its dragon is: they draw together and blink.
func _target(c: Node2D, m, spot: int, age_: float, near: float) -> void:
	var p := spot_of(m, spot, m.world)
	var mid := Iso.to_screen((p[0] as Vector2).x, (p[0] as Vector2).y) - Vector2(0, float(p[1]) + float(m.get("_lift") if m.get("_lift") != null else 0.0))
	var f := fig(m)
	var room: int = mv.room_on(m)
	var half := Vector2(clampf(float(f["w"]) * 0.5 + 3.0, 14.0, 21.0), clampf(float(f["h"]) * 0.46, 17.0, 30.0)) if room == 1 else Vector2(17, 17) if room < 8 else Vector2(15, 15)
	var kind := "m"
	var u := clampf(age_ / 0.15, 0.0, 1.0)
	var big := 1.0 + 1.7 * (1.0 - u) * (1.0 - u) - 0.1 * sin(clampf((age_ - 0.15) / 0.1, 0.0, 1.0) * PI) - 0.34 * near
	var turn := roundi((1.0 - u) * 4.0)
	var hot: bool = (age_ > 0.13 and age_ < 0.22) or (near > 0.0 and fposmod(_t * 13.0, 1.0) < 0.36)
	var on := [Vector2(-half.x, -half.y), Vector2(half.x, -half.y), Vector2(half.x, half.y), Vector2(-half.x, half.y)]
	for i in 4:
		pic(c, "corner%s:%s:%d" % ["hot" if hot else "", kind, posmod(i * 4 + turn, 16)], mid + ((on[i] as Vector2) * big).rotated(turn * TAU / 16.0))
	if u >= 1.0:
		pic(c, "dot%s:%s" % ["hot" if hot else "", kind], mid)


func _top(c: Node2D) -> void:
	for q in mv.locks:
		if is_instance_valid(q["m"]):
			_target(c, q["m"], int(q["spot"]), float(q["t"]), 0.0)
	var seen := {}
	for q in mv.dragons:
		var l = q["lock"]
		if l == null or q["m"] == null or not is_instance_valid(q["m"]) or l.get("broken", false):
			continue
		var k: float = clampf(1.0 - float(q.get("left", 9.0)) / 0.26, 0.0, 1.0)
		if not seen.has(int(l["id"])) or float(seen[int(l["id"])][3]) < k:
			seen[int(l["id"])] = [q["m"], int(q["spot"]), float(l["t"]) + mv._since, k]
	for s in seen.values():
		_target(c, s[0], s[1], s[2], s[3])
	for s in splinters:
		var k: float = float(s["t"]) / 0.34
		pic(c, "splinter:%d" % posmod(int(s["i"]) + int(float(s["t"]) * 24.0), 8), (s["p"] as Vector2) + (s["v"] as Vector2) * (1.0 - (1.0 - k) * (1.0 - k)) + Vector2(0, 22.0 * k * k), Color(1, 1, 1, 1.0 if k < 0.7 else 0.55))
	if _lit():
		var e := _beam_ends()
		pic(c, "spot:%d" % (int(_t * 18.0) % 8), (e[1] as Vector2) + Vector2(sin(_t * 31.0), cos(_t * 23.0)))


# ------------------------------------------------------------------------------------------------------------------ in the air

func goes(q: Dictionary) -> void:
	_kick = 4.0
	var at := Iso.to_screen((q["p"] as Vector2).x, (q["p"] as Vector2).y) - Vector2(0, float(q["up"]))
	var axis: Vector2 = q["axis"]
	for i in 3:
		_puff(at + Vector2(randf_range(-4, 4), randf_range(-3, 3)) + axis * 6.0, axis * randf_range(10.0, 34.0) + Vector2(randf_range(-22, 22), 0.0), 0.3 + 0.08 * i)


func _puff(at: Vector2, v: Vector2, old := 0.0) -> void:
	if smoke.size() < MOST_SMOKE:
		smoke.append([at, old * SMOKE_LIFE, v, randi() % 7, randf()])


## Which of its pictures, from how it goes; and the smoke it leaves on its way.
func flown(q: Dictionary, dt: float) -> void:
	var v: Vector2 = q["v"]
	if str(q["st"]) in ["up", "hang"] and q.has("yaw_to"):
		v = q["yaw_to"]
	var yaw := atan2(-(v.x + v.y), v.x - v.y)
	var w := posmod(roundi(yaw / TAU * 16.0), 16)
	var pitch := rad_to_deg(atan2(float(q.get("vu", 0.0)), maxf(0.5, v.length()) * TILE))
	var turn := wrapf(yaw - float(q.get("yaw", yaw)), -PI, PI) / maxf(dt, 0.001)
	q["turn"] = lerpf(float(q.get("turn", 0.0)), turn, 0.3)
	q["yaw"] = yaw
	var tt: float = q["t"]
	var up: float = mv.S["up"]
	var hang: float = mv.S["hang"]
	var list := "beat"
	var i := int(tt * 20.0) % 6
	match str(q["st"]):
		"up":
			list = "up"
			i = 0 if tt < up * 0.62 else 1
		"hang":
			list = "snap"
			i = clampi(int((tt - up) / hang * 4.0), 0, 3)
		"bite":
			list = "bite"
			i = 0 if tt - float(q.get("bit", tt)) < 0.034 else 1
		_:
			if pitch < -46.0:
				list = "dive"
				i = 2
			elif pitch < -31.0:
				list = "dive"
				i = 1
			elif pitch < -13.0 or float(q.get("left", 9.0)) < 0.12:
				list = "dive"
				i = 0
			elif pitch > 24.0:
				list = "climb"
				i = int(tt * 18.0) % 4
			elif absf(float(q["turn"])) > 2.6:
				list = "left" if float(q["turn"]) > 0.0 else "right"
				i = int(tt * 16.0) % 3
	if q["small"]:
		if list in ["snap", "climb", "left", "right"]:
			list = "beat"
			i = int(tt * 20.0) % 6
		if list == "beat":
			i = i / 2 * 2
	q["pic"] = "%s:%s:%d:%d" % ["s" if q["small"] else "d", list, w, i]
	q["w"] = w
	q["shut"] = list == "up"
	q["burns"] = tt > up + hang * 0.55 and str(q["st"]) != "bite"
	var at := Iso.to_screen((q["p"] as Vector2).x, (q["p"] as Vector2).y) - Vector2(0, float(q["up"]))
	var k: Array = D["marks"].get(q["pic"], [0, 0, 0, 0, 0, 0])
	var tail := at + Vector2(k[0], k[1]) + Vector2(k[2], k[3]) * 0.45
	if not q.has("smoked"):
		q["smoked"] = tail
	var gone: Vector2 = tail - (q["smoked"] as Vector2)
	var each := (6.5 if q["burns"] else 11.0) if not q["small"] else 9.0
	var n := int(gone.length() / each)
	if n > 0 and str(q["st"]) != "bite":
		for j in mini(n, 12):
			var on: Vector2 = (q["smoked"] as Vector2) + gone.normalized() * each * (j + 1)
			if q["burns"] or j % 2 == 0:
				_puff(on + Vector2(randf_range(-1.6, 1.6), randf_range(-1.6, 1.6)), Vector2(k[2], k[3]) * 0.9 + Vector2(randf_range(-9, 9), randf_range(-14, 2)), (0.0 if q["burns"] else 0.32) + (0.12 if q["small"] else 0.0))
		q["smoked"] = (q["smoked"] as Vector2) + gone.normalized() * each * n
	# (it opens the dark round it)
	if q["burns"] and _t - float(q.get("lamp", -1.0)) > 0.07:
		q["lamp"] = _t
		mv.h.fx.glow((q["p"] as Vector2).x, (q["p"] as Vector2).y, 1.3 if not q["small"] else 0.8, 0.14)


class _One extends Node2D:
	var look
	var q: Dictionary

	func _draw() -> void:
		if look != null:
			look.draw_one(self, q)


func _place_ones() -> void:
	if not _stage():
		return
	var holder = mv.h.get_parent()
	var seen := {}
	for q in mv.dragons:
		if not q.has("pic"):
			continue
		if not q.has("key"):
			_next += 1
			q["key"] = _next
		var id: int = q["key"]
		seen[id] = true
		var n = ones.get(id)
		if n == null or not is_instance_valid(n):
			n = _One.new()
			n.look = self
			n.q = q
			n.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			holder.add_child(n)
			ones[id] = n
		n.position = Iso.to_screen((q["p"] as Vector2).x, (q["p"] as Vector2).y) + Vector2(0, 6.0 if str(q["st"]) == "bite" else 0.4)
		n.z_index = 42 if float(q["up"]) > 60.0 else 0
		# (THE HEROES FIRST: as they go up out of the rack they pass behind her, not before her)
		q["lower"] = 0.0
		var off: Vector2 = n.position - Vector2(0, float(q["up"])) - (mv.h.position + Vector2(0, -36))
		if _hers() != null and not q["small"] and str(q["st"]) != "bite" and absf(off.x) < 62.0 and absf(off.y) < 74.0:
			n.z_index = 0
			q["lower"] = maxf(0.0, n.position.y - (mv.h.position.y - 9.0))
			n.position.y -= float(q["lower"])
		n.queue_redraw()
	for id in ones.keys():
		if not seen.has(id):
			if is_instance_valid(ones[id]):
				ones[id].queue_free()
			ones.erase(id)


func draw_one(c: Node2D, q: Dictionary) -> void:
	Ink.among(c, _tex[0], &"golem")
	var at := Vector2(0, float(q.get("lower", 0.0)) - float(q["up"]) - (5.6 if str(q["st"]) == "bite" else 0.0))
	var k: Array = D["marks"].get(q["pic"], [0, 0, 0, 0, 0, 0])
	var out := Vector2(k[2], k[3])
	var burns: bool = q["burns"]
	var fl := "flame:%s:%d:%d" % ["long" if out.length() > (13.0 if not q["small"] else 8.0) and not q["small"] else "short", posmod(roundi(out.angle() / TAU * 32.0), 32), int(_t * 24.0 + int(q["id"])) % 4]
	# (its fire behind it where it comes at us, before it where it goes away)
	if burns and out.y <= 0.0:
		pic(c, fl, at + Vector2(k[0], k[1]))
	pic(c, q["pic"], at)
	if burns and out.y > 0.0:
		pic(c, fl, at + Vector2(k[0], k[1]))


func _air(c: Node2D) -> void:
	for l in 4:
		for s in smoke:
			var i := int(float(s[1]) / SMOKE_LIFE * 12.0)
			# (a crown on every other one: a road of smoke has a few large lights on it, not one a puff)
			if (l == 3 and i > 1) or (l == 2 and float(s[4]) < 0.5):
				continue
			entry(c, SM[s[3]][mini(i, 11)][l], s[0])
	for b in bits:
		if float(b["lies"]) <= 0.0:
			pic(c, _bit(b), Iso.to_screen((b["p"] as Vector2).x, (b["p"] as Vector2).y) - Vector2(0, float(b["up"])))


# ------------------------------------------------------------------------------------------------------------------ it goes off

class _Boom extends Node2D:
	var look
	var b: Dictionary

	func _draw() -> void:
		if look != null:
			Ink.among(self, look._tex[0], &"golem")
			look.pic(self, "%s:%d:%d" % [b["kind"], b["v"], int(float(b["t"]) * look.FPS)], Vector2(0, -float(b["up"])))


## THE ROCKET JUMP (free_roll.gd): one of them springs up under her feet and snaps its wings open, `secs` long; then it goes off (goes_off, by the roll's own clock).
class _Under extends Node2D:
	var look
	var way := 0
	var t := 0.0
	var secs := 0.1

	var edge: Node2D  # (one line of her side's light round it, as round her fan: else it is lost before her legs)

	func _ready() -> void:
		edge = Node2D.new()
		edge.show_behind_parent = true
		edge.material = ShaderMaterial.new()
		edge.material.shader = load("res://scripts/figure_edge.gdshader")
		edge.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		add_child(edge)
		edge.draw.connect(func() -> void:
			if look != null:
				Ink.dress(edge, look._tex[int(what()[0])])
				look.entry(edge, what(), at(), Color.WHITE, 1.0))

	func _process(dt: float) -> void:
		t += dt
		if t > secs:
			queue_free()
		queue_redraw()
		edge.queue_redraw()

	func what() -> Array:
		return look.D["at"].get("d:snap:%d:%d" % [way, clampi(int(t / secs * 4.0), 0, 3)], [])

	func at() -> Vector2:
		return Vector2(0, 6.0 - 8.0 * minf(1.0, t / secs))

	func _draw() -> void:
		if look != null:
			Ink.among(self, look._tex[0], &"golem")
			look.entry(self, what(), at())


func under_foot(at: Vector2, secs: float) -> void:
	if not _stage():
		return
	var h = mv.h
	var n := _Under.new()
	n.look = self
	n.secs = secs
	n.way = way16(h.face)
	n.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	# (a hair nearer to us than she is, so that it is seen before her boots)
	n.position = Iso.to_screen(at.x, at.y) + Vector2(0, 2.0)
	h.get_parent().add_child(n)
	for x in [-1.0, 1.0]:
		_puff(n.position + Vector2(x * 20.0, 4.0), Vector2(x * 46.0, -6.0), 0.5)


func goes_off(q: Dictionary, at: Vector2, small: bool) -> void:
	if not _stage():
		return
	var v: int = _order[_next % 8]
	_next += 1
	if _next % 8 == 0:
		_order.shuffle()
	var h = mv.h
	var b := {"kind": "pop" if small else "blast", "v": [1, 3, 6][v % 3] if small else v, "at": at, "t": 0.0, "n": 18.0 if small else 22.0, "up": 0.0, "node": null}
	var n := _Boom.new()
	n.look = self
	n.b = b
	n.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	n.position = Iso.to_screen(at.x, at.y) + Vector2(0, 3.0)
	h.get_parent().add_child(n)
	b["node"] = n
	booms.append(b)
	if h.fx.kit.ON:
		h.fx.kit.pile("fire").glow_on(at, 1.2 if small else 1.9, 0.5)
	h.fx.glow(at.x, at.y, 1.6 if small else 2.8, 0.4)
	# (the corners it bit into break to splinters)
	var l = q.get("lock")
	if l != null and not l.get("broken", false):
		l["broken"] = true
		var mid := Iso.to_screen((q["p"] as Vector2).x, (q["p"] as Vector2).y) - Vector2(0, float(q["up"]))
		for i in 9:
			splinters.append({"p": mid + Vector2(randf_range(-8, 8), randf_range(-8, 8)), "v": Vector2.from_angle(TAU * (i + randf()) / 9.0) * randf_range(20.0, 44.0), "t": 0.0, "i": i})
	# (what is left of it: plates, a wing, a horn, and always the little key)
	var kinds := ["scale", "key" if v % 2 == 0 else "scale2", "wing" if v % 3 == 0 else "horn"] if not small else ["scale2"]
	for i in kinds.size():
		var a := TAU * (i + randf() * 0.8) / kinds.size() + v
		bits.append({"kind": kinds[i], "p": q["p"], "up": float(q["up"]) + 4.0, "v": Vector2.from_angle(a) * randf_range(1.3, 3.0), "vu": randf_range(120.0, 230.0), "a": randf() * 12.0, "spin": randf_range(9.0, 22.0) * (1.0 if randf() < 0.5 else -1.0), "lies": 0.0})
	if bits.size() > 56:
		bits = bits.slice(bits.size() - 56)


func _falls(b: Dictionary, dt: float) -> void:
	if float(b["lies"]) > 0.0:
		b["lies"] = float(b["lies"]) + dt
		return
	b["vu"] = float(b["vu"]) - 560.0 * dt
	b["up"] = float(b["up"]) + float(b["vu"]) * dt
	b["a"] = float(b["a"]) + float(b["spin"]) * dt
	var to: Vector2 = (b["p"] as Vector2) + (b["v"] as Vector2) * dt
	if mv.h._clear(to.x, to.y):
		b["p"] = to
	else:
		b["v"] = Vector2.ZERO
	if float(b["up"]) <= 0.0:
		b["up"] = 0.0
		if float(b["vu"]) < -150.0 and not b.has("hopped"):
			b["hopped"] = true
			b["vu"] = -float(b["vu"]) * 0.3
			b["v"] = (b["v"] as Vector2) * 0.5
			b["spin"] = float(b["spin"]) * 0.5
		else:
			b["lies"] = 0.001


func _bit(b: Dictionary) -> String:
	return "bit:%s:%d" % [b["kind"], posmod(int(b["a"]), 12)]


func _floor(c: Node2D) -> void:
	for b in booms:
		pic(c, "%slow:%d:%d" % [b["kind"], b["v"], int(float(b["t"]) * FPS)], Iso.to_screen((b["at"] as Vector2).x, (b["at"] as Vector2).y) + Vector2(0, 3))
	for b in bits:
		var at := Iso.to_screen((b["p"] as Vector2).x, (b["p"] as Vector2).y)
		if float(b["lies"]) > 0.0:
			pic(c, _bit(b), at - Vector2(0, 2), Color(1, 1, 1, 1.0 if float(b["lies"]) < 1.0 else 0.5))
		else:
			c.draw_rect(Rect2((at - Vector2(4, 1)).round(), Vector2(8, 3)), Color(0.04, 0.03, 0.1, 0.32))
	for q in mv.dragons:
		if not q.has("pic"):
			continue
		var up: float = q["up"]
		var at := Iso.to_screen((q["p"] as Vector2).x, (q["p"] as Vector2).y)
		if q["burns"]:
			pic(c, "lightfire", at, Color(1, 1, 1, clampf(1.15 - up / 130.0, 0.2, 1.0)))
		# (its own shade runs ahead of it over floor and stones, further from it the higher it is, and meets it at the end)
		pic(c, "shade:%s:%d" % ["shut" if q["shut"] else "open", q["w"]], at + Vector2(0.34, 0.1) * up, Color(1, 1, 1, clampf(0.5 - up / 420.0, 0.22, 0.5)))
	if _lit():
		var e := _beam_ends()
		var a: Vector2 = Iso.to_screen(mv.h.world.x, mv.h.world.y)
		var b := Iso.to_screen(mv.hit_at.x, mv.hit_at.y)
		var d := (b - a).normalized()
		c.draw_line(a + d * 20.0, b, Color(0.25, 0.86, 0.94, 0.13), 7.0)
		c.draw_line(a + d * 22.0, b, Color(0.4, 0.95, 0.95, 0.2), 2.0)
		pic(c, "lightcyan", b)
		if e[2]:
			pass
