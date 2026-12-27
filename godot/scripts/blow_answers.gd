## THE WORLD ANSWERS A BLOW. Made for the heroes drawn large (heroes_first.gd) and for every hero after the first: whoever strikes tells it three things, where, which
## way and how hard, and the world does the rest. PICTURES ONLY: nothing here hurts, moves or stops anybody by the rules.
##   met(h, m, way, up, force, first, last)   a blade (a fist, a club) has met `m`: `way` on the floor, `up` how much of it rises (0 to 1), `force` 1 a plain blow,
##                                            `first`: the first this blow meets, `last`: the last blow of a chain
##     THE PICTURE HOLDS two pictures, once to a blow (the game's own hold, fx.gd hold_for)
##     WHOM IT MET IS SHOVED the way it went and comes back (monster.gd `rock`: seen only; where he stands by the rules is where he stood); a small one that dies of it
##       is thrown a tile or two along it (monster.gd flung_by); a boss hardly stirs
##     CHIPS OF WHAT HE IS MADE OF fly: bone in long shards, steel in slivers with sparks, wood in splinters, cloth in rags that sink, stone in lumps, flesh in drops;
##       who is made of what: the game's own table (fx_looks.gd MATTER)
##     A CUT of white steel stands across him for as long as the picture holds, and breaks up
##     THE PICTURE IS PUSHED the same way, three dots, by the last blow of a chain only (push(), asked by the camera). Nothing else is shaken.
##   tears(points, blow)                      a blade's point along the floor: sparks, grit, and a pale scratch that fades in a second and a half
## Crisp shapes in the game's own dots, each of two tones, the light side and the dark one; nothing is soft, nothing is added up to white.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const L := preload("res://scripts/fx_looks.gd")
const OnGround := preload("res://scripts/on_ground.gd")

## (two pictures of thirty a second)
const HOLD := 0.066
## How far one is shoved, dots, by force 1; and in how long he is back.
const SHOVE := 9.0
const BACK := 0.24
## How far a small one is thrown that dies of it, tiles, by force 1; and how high, dots.
const THROW := 1.15
const HIGH := 30.0
const PUSH := 3.0
const PUSH_FOR := 0.14
const FALL := 640.0
## (never more chips in the air than this: the oldest lie down first)
const MOST := 110
const LIE := 0.55
const SCRATCH := 1.5
const Z_CHIPS := 41
const Z_LIGHT := 53
const SPARK := [Color("#fffef6"), Color("#cfe8f4"), Color("#86a8c2")]
const CUT := [Color("#fffef8"), Color("#9cc2d6")]
## What a chip of each stuff is like: how many to force 1, how long and how broad (dots, least and most), how fast (tiles a second), how high, how heavy, whether sparks fly.
const STUFF := {
	"bone": {"n": 12, "long": [5.0, 11.0], "wide": [3.0, 5.2], "fast": [2.2, 6.4], "high": [60.0, 190.0], "heavy": 1.0, "sparks": 0},
	"steel": {"n": 8, "long": [4.5, 9.0], "wide": [2.4, 4.0], "fast": [2.6, 7.4], "high": [50.0, 170.0], "heavy": 1.1, "sparks": 12},
	"stone": {"n": 10, "long": [3.5, 7.5], "wide": [3.4, 5.6], "fast": [1.8, 5.2], "high": [50.0, 150.0], "heavy": 1.3, "sparks": 5},
	"wood": {"n": 10, "long": [7.0, 14.0], "wide": [2.2, 3.4], "fast": [2.4, 6.4], "high": [70.0, 190.0], "heavy": 0.8, "sparks": 0},
	"cloth": {"n": 8, "long": [5.5, 9.5], "wide": [4.0, 6.4], "fast": [1.2, 3.6], "high": [40.0, 120.0], "heavy": 0.22, "sparks": 0},
	"flesh": {"n": 10, "long": [3.0, 6.0], "wide": [2.6, 4.2], "fast": [1.8, 5.0], "high": [40.0, 130.0], "heavy": 1.2, "sparks": 0},
}
const COLOURS := {
	"bone": [Color("#f4ead2"), Color("#cdb99c"), Color("#8a7468")],
	"steel": [Color("#f2f6f4"), Color("#9fb4c6"), Color("#55638c")],
	"stone": [Color("#c4bab0"), Color("#8a8288"), Color("#524c5c")],
	"wood": [Color("#d8aa70"), Color("#96693e"), Color("#5a3c2c")],
	"cloth": [Color("#8a4a78"), Color("#5a2a58"), Color("#341a3c")],
	"flesh": [Color("#c04450"), Color("#8a2a3e"), Color("#521a30")],
}
## By the game's own table, what sparks is steel, what bleeds is flesh, what dusts is bone; and these, whatever it says.
const BONE := ["skeleton", "archer", "champion", "marksman", "golem", "amalgam", "beast", "mite", "boneward"]
const STONE := ["qgolem", "rubbling", "unfinished", "hushed", "watch", "stag"]

var fx
var bits: Array[Dictionary] = []
var sparks: Array[Dictionary] = []
var cuts: Array[Dictionary] = []
var rocked: Array[Dictionary] = []
var torn: Array[Dictionary] = []
var _pushed := {}
var _floor: Node2D
var _chips: Node2D
var _light: Node2D
## (for the checks: what the last blow was answered with)
var told := {}


## The one of these effects' own (a floor's: gone with it).
static func of(fx_) -> Node2D:
	if fx_.has_meta("answers") and is_instance_valid(fx_.get_meta("answers")):
		return fx_.get_meta("answers")
	var me = new()
	me.fx = fx_
	fx_.add_child(me)
	fx_.set_meta("answers", me)
	return me


func _init() -> void:
	L.ready_up()
	_floor = Node2D.new()
	_chips = Node2D.new()
	_light = Node2D.new()
	for q in [[_floor, 0], [_chips, Z_CHIPS], [_light, Z_LIGHT]]:
		add_child(q[0])
		if q[1] > 0:
			q[0].z_as_relative = false
			q[0].z_index = q[1]


## What one is made of, and its colours, light to dark.
static func matter(m) -> Dictionary:
	var kind := str(m.kind)
	var name_ := str(m.art.name) if m.art != null and m.art.get("name") != null else kind
	if name_.contains(":"):
		name_ = name_.substr(0, name_.find(":"))
	var M: Dictionary = L.MATTER.get(name_, L.MATTER.get(kind, {}))
	var of_ := "bone"
	if name_ in STONE or kind in STONE:
		of_ = "stone"
	elif not (name_ in BONE or kind in BONE or M.is_empty()):
		of_ = "steel" if M["sparks"] else ("flesh" if M["blood"] else ("bone" if M["dust"] else "cloth"))
	# (bone is bone and steel is steel whoever wears it; a rag and a hide are his own)
	var own: Array = Array(M["bits"]) if not M.is_empty() and of_ in ["cloth", "flesh"] else []
	return {"of": of_, "c": own if own.size() > 1 else COLOURS[of_], "sparks": not M.is_empty() and M["sparks"]}


func met(h, m, way: Vector2, up: float, force: float, first: bool, last: bool) -> void:
	var stuff := matter(m)
	var S: Dictionary = STUFF[stuff["of"]]
	var small: bool = not m.boss and not m.elite and not m.champion
	if first:
		fx.hold_for(HOLD)
		fx.glow(m.world.x, m.world.y, 50.0, 0.12, 40)
		# (felt in the hand as today's blow is: hit_buzz.gd)
		load("res://scripts/hit_buzz.gd").thump(2.2 if not last else 3.4)
		if last:
			_pushed = {"u": Iso.to_screen(way.x, way.y).normalized(), "t": 0.0}
	told = {"of": stuff["of"], "way": way, "dead": m.dead, "hold": HOLD if first else 0.0, "push": last and first, "thrown": 0.0, "shove": 0.0}
	# --- shoved, or thrown
	var on := Iso.to_screen(way.x, way.y).normalized()
	if m.dead:
		var far: float = THROW * force * randf_range(0.9, 1.15)
		told["thrown"] = far
		m.flung_by(way, far, HIGH * (0.7 + 0.3 * force) * (1.0 + 0.9 * up))
	else:
		var k: float = 0.4 if m.boss else (0.65 if not small else 1.0)
		var dots := SHOVE * (0.75 + 0.35 * force) * k
		told["shove"] = dots
		rocked = rocked.filter(func(q): return q["m"] != m)
		rocked.append({"m": m, "on": (on + Vector2(0.0, -0.55 * up)) * dots, "t": 0.0})
	# --- where on him it met: the middle of him as he is seen, a little to the side it came from
	var tall: float = clampf(m._head() * 0.5 if m.has_method("_head") else 26.0, 16.0, 60.0)
	var here: Vector2 = m.world - way * minf(0.3, float(m.r) * 0.6)
	# --- chips of him
	var n := roundi(float(S["n"]) * force * (1.5 if m.dead else 1.0) * (1.0 if first else 0.6))
	for i in n:
		_chip(here, tall * randf_range(0.6, 1.35), way.rotated(randfn(0.0, 0.42)), up, S, stuff, 0.85 + 0.25 * force)
	for i in roundi(float(maxi(int(S["sparks"]), 8 if stuff["sparks"] else 0)) * force):
		_spark(here, tall, way.rotated(randfn(0.0, 0.55)) * randf_range(3.0, 9.0), randf_range(-30.0, 150.0) + 120.0 * up)
	# --- the cut across him
	var u := (on + Vector2(0.0, -1.1 * up)).normalized()
	cuts.append({"at": Iso.to_screen(here.x, here.y) - Vector2(0.0, tall + fx.lift_at(here.x, here.y)), "u": u, "long": (40.0 if not m.boss else 56.0) * (0.8 + 0.25 * force), "t": 0.0, "seed": randi()})
	# (the blow and what it did before it are over)
	while bits.size() > MOST:
		bits.pop_front()


func _chip(at: Vector2, z: float, way: Vector2, up: float, S: Dictionary, stuff: Dictionary, k: float) -> void:
	var c: Array = stuff["c"]
	var i := randi() % maxi(1, c.size() - 1)
	var v := way * randf_range(S["fast"][0], S["fast"][1]) * k
	bits.append({"p": at + way * randf_range(0.0, 0.18), "z": z, "v": v, "vz": randf_range(S["high"][0], S["high"][1]) * (0.8 + 0.7 * up), "a": randf() * TAU, "w": randf_range(-16.0, 16.0),
		"l": randf_range(S["long"][0], S["long"][1]), "b": randf_range(S["wide"][0], S["wide"][1]), "c": c[i], "d": c[mini(c.size() - 1, i + 1)], "g": float(S["heavy"]), "t": 0.0, "down": -1.0, "of": stuff["of"], "s": randf()})


func _spark(at: Vector2, z: float, v: Vector2, vz: float) -> void:
	sparks.append({"p": at, "z": z, "v": v, "vz": vz, "t": 0.0, "life": randf_range(0.12, 0.3)})


## A blade's point along the floor (`pts`, tiles, in its order): `blow` whose (the pieces of one are one scratch).
func tears(pts: PackedVector2Array, blow: float) -> void:
	var T: Dictionary = {}
	for q in torn:
		if q["blow"] == blow:
			T = q
	if T.is_empty():
		T = {"blow": blow, "pts": PackedVector2Array(), "t": 0.0, "seed": randi() % 1000}
		torn.append(T)
	var all: PackedVector2Array = T["pts"]
	for i in pts.size():
		var p := pts[i]
		if all.is_empty() or all[all.size() - 1].distance_to(p) > 0.04:
			all.append(p)
			if i > 0:
				var way := (p - pts[i - 1]).normalized()
				for n in 2:
					_spark(p, 1.5, way.rotated(randfn(0.0, 0.5)) * randf_range(2.0, 7.5), randf_range(40.0, 190.0))
				if i % 2 == 0:
					_chip(p, 2.0, way.rotated(randfn(0.0, 0.6)), 0.0, STUFF["stone"], {"of": "stone", "c": fx.stones if fx.get("stones") != null and fx.stones.size() > 1 else [L.P["st6"], L.P["st5"], L.P["st4"]]}, 0.6)
	T["pts"] = all


func push() -> Vector2:
	if _pushed.is_empty():
		return Vector2.ZERO
	var k := float(_pushed["t"]) / PUSH_FOR
	var a := 1.0 if k < 0.35 else (0.67 if k < 0.6 else (0.34 if k < 0.85 else 0.0))
	return ((_pushed["u"] as Vector2) * PUSH * a).round()


func _process(dt: float) -> void:
	if not _pushed.is_empty():
		_pushed["t"] += dt
		if _pushed["t"] >= PUSH_FOR:
			_pushed = {}
	for i in range(rocked.size() - 1, -1, -1):
		var q := rocked[i]
		var m = q["m"]
		q["t"] += dt
		var t: float = q["t"]
		if not is_instance_valid(m) or m.dead or t >= BACK:
			if is_instance_valid(m):
				m.rock = Vector2.ZERO
			rocked.remove_at(i)
			continue
		# (away at once, held a moment as far as he goes, and back, a dot past where he stood)
		var k := 1.0 if t < 0.07 else cos((t - 0.07) / (BACK - 0.07) * PI * 0.62) * (1.0 - 0.35 * (t - 0.07) / (BACK - 0.07))
		m.rock = ((q["on"] as Vector2) * k).round()
	for i in range(bits.size() - 1, -1, -1):
		var b := bits[i]
		b["t"] += dt
		if float(b["down"]) >= 0.0:
			b["down"] += dt
			if float(b["down"]) > LIE + 0.35 * float(b["s"]):
				bits.remove_at(i)
			continue
		var rag: bool = b["of"] == "cloth"
		b["vz"] -= FALL * float(b["g"]) * dt
		if rag:
			b["vz"] = maxf(b["vz"], -58.0)
			b["v"] = (b["v"] as Vector2) * exp(-3.2 * dt)
		b["p"] += (b["v"] as Vector2) * dt
		b["z"] += float(b["vz"]) * dt
		b["a"] += float(b["w"]) * dt * (0.4 if rag else 1.0)
		if float(b["z"]) <= 0.0:
			b["z"] = 0.0
			if float(b["vz"]) < -120.0 and not rag and b["of"] != "flesh":
				b["vz"] = -float(b["vz"]) * 0.32
				b["v"] = (b["v"] as Vector2) * 0.45
				b["w"] = float(b["w"]) * 0.5
			else:
				b["down"] = 0.0
	for i in range(sparks.size() - 1, -1, -1):
		var s := sparks[i]
		s["t"] += dt
		if s["t"] >= s["life"]:
			sparks.remove_at(i)
			continue
		s["vz"] -= 520.0 * dt
		s["p"] += (s["v"] as Vector2) * dt
		s["z"] += float(s["vz"]) * dt
		if float(s["z"]) < 0.0:
			s["z"] = 0.0
			s["vz"] = absf(float(s["vz"])) * 0.4
	for i in range(cuts.size() - 1, -1, -1):
		cuts[i]["t"] += dt
		if float(cuts[i]["t"]) > 0.13:
			cuts.remove_at(i)
	for i in range(torn.size() - 1, -1, -1):
		torn[i]["t"] += dt
		if float(torn[i]["t"]) > SCRATCH:
			torn.remove_at(i)
	_draw_all()


# --- drawn: one list of triangles to a layer

class Heap:
	var p := PackedVector2Array()
	var c := PackedColorArray()
	var i := PackedInt32Array()

	func tri(a: Vector2, b: Vector2, d: Vector2, col: Color) -> void:
		var n := p.size()
		p.append_array([a, b, d])
		c.append_array([col, col, col])
		i.append_array([n, n + 1, n + 2])

	func quad(a: Vector2, b: Vector2, d: Vector2, e: Vector2, col: Color) -> void:
		var n := p.size()
		p.append_array([a, b, d, e])
		c.append_array([col, col, col, col])
		i.append_array([n, n + 1, n + 2, n, n + 2, n + 3])

	func onto(node: Node2D) -> void:
		var id := node.get_canvas_item()
		RenderingServer.canvas_item_clear(id)
		if not i.is_empty():
			RenderingServer.canvas_item_add_triangle_array(id, i, p, c)


var _empty := true
func _draw_all() -> void:
	if bits.is_empty() and sparks.is_empty() and cuts.is_empty() and torn.is_empty():
		if not _empty:
			_empty = true
			for n in [_floor, _chips, _light]:
				RenderingServer.canvas_item_clear(n.get_canvas_item())
		return
	_empty = false
	var low := Heap.new()
	var mid := Heap.new()
	var top := Heap.new()
	for T in torn:
		_scratch(low, T)
	for b in bits:
		_bit(mid if float(b["down"]) < 0.0 else low, b)
	for s in sparks:
		var at := _at(s["p"], s["z"])
		var v: Vector2 = Iso.to_screen(s["v"].x, s["v"].y) - Vector2(0.0, s["vz"])
		var k := float(s["t"]) / float(s["life"])
		var u := v.normalized()
		var l := clampf(v.length() * 0.036, 4.0, 15.0) * (1.0 - 0.6 * k)
		var w := u.orthogonal() * (1.2 - 0.5 * k)
		var col: Color = SPARK[0 if k < 0.35 else (1 if k < 0.7 else 2)]
		top.quad(at + u * l * 0.3, at + w, at - u * l, at - w, col)
	for c in cuts:
		_cut(top, c)
	low.onto(_floor)
	mid.onto(_chips)
	top.onto(_light)
	if fx.monsters != null and is_instance_valid(fx.monsters) and fx.monsters.get("map") != null:
		OnGround.lay(_floor, fx.monsters.map)


func _at(p: Vector2, z: float) -> Vector2:
	return Iso.to_screen(p.x, p.y) - Vector2(0.0, z + fx.lift_at(p.x, p.y))


## A chip: a shard of two planes, the light one up; lying, it is flat on the floor, and at the last it is only half as large.
func _bit(on: Heap, b: Dictionary) -> void:
	var at := _at(b["p"], b["z"])
	var down: float = b["down"]
	var k := 1.0 if down < 0.0 else clampf((LIE + 0.35 * float(b["s"]) - down) / 0.12, 0.4, 1.0)
	var u := Vector2.from_angle(b["a"])
	var w := u.orthogonal()
	if w.y > 0.0:
		w = -w
	var l: float = float(b["l"]) * 0.5 * k
	var br: float = float(b["b"]) * 0.5 * k
	var squash := 1.0
	if b["of"] == "cloth":
		squash = 0.35 + 0.65 * absf(sin(float(b["a"]) * 1.7 + float(b["s"]) * 6.0))
	var flat := Vector2(1.0, 0.62) if down >= 0.0 else Vector2.ONE
	var a := at + u * l * flat
	var z := at - u * l * flat
	# (each its own shape: pointed at one end, broken off at the other)
	var m := at + u * l * (float(b["s"]) - 0.5) * 0.8 * flat
	var hi := m + w * maxf(1.0, br * squash) * flat
	var lo := m - w * maxf(0.8, br * squash) * flat
	var broken := z + w * br * 0.5 * flat
	if b["of"] == "flesh":
		on.quad(a, hi, z, lo, b["c"])
		return
	on.quad(a, hi, broken, z, b["c"])
	on.tri(a, z, lo, b["d"])


## The cut: one long white edge the way the blade went, thin at both ends, with a paler dark behind it; as it goes it breaks into slivers that fly on.
func _cut(on: Heap, c: Dictionary) -> void:
	var t: float = c["t"]
	var u: Vector2 = c["u"]
	var w := u.orthogonal()
	var at: Vector2 = c["at"]
	var l: float = c["long"]
	var s: int = c["seed"]
	if t < 0.05:
		var k := t / 0.05
		var half := l * (0.5 + 0.12 * k)
		var br := 3.6 * (1.0 - 0.45 * k)
		on.quad(at + u * (half + 3.0), at + w * (br + 1.6), at - u * (half * 0.8 + 3.0), at - w * (br + 1.6), CUT[1])
		on.quad(at + u * half, at + w * br, at - u * half * 0.8, at - w * br, CUT[0])
		# (four short ones across it: struck, not brushed)
		for i in 4:
			var a: Vector2 = u.rotated([0.62, -0.55, 2.4, -2.55][i] + 0.2 * sin(s + i))
			var far: float = l * [0.34, 0.28, 0.2, 0.24][i]
			var o := a.orthogonal() * 1.5
			on.quad(at + a * far, at + a * 4.0 + o, at + a * 2.0, at + a * 4.0 - o, CUT[0])
	else:
		var k := (t - 0.05) / 0.08
		for i in 4:
			var q := (float(i) - 1.4) / 3.0
			var p := at + u * l * (q * 0.8 + 0.3 * k) + w * (float((s >> i) % 7) - 3.0) * (0.4 + k)
			var half := l * 0.13 * (1.0 - k)
			on.quad(p + u * half, p + w * 1.4 * (1.0 - 0.6 * k), p - u * half, p - w * 1.4 * (1.0 - 0.6 * k), CUT[0] if k < 0.5 else CUT[1])


## The scratch: a pale furrow with its dark side, broad in the middle, its edges broken.
func _scratch(on: Heap, T: Dictionary) -> void:
	var pts: PackedVector2Array = T["pts"]
	if pts.size() < 2:
		return
	var age: float = float(T["t"]) / SCRATCH
	var a: float = 0.95 if age < 0.4 else (0.7 if age < 0.6 else (0.42 if age < 0.8 else 0.2))
	var n := pts.size() - 1
	var seed_: int = T["seed"]
	var last_p := Vector2.ZERO
	var last_w := Vector2.ZERO
	for i in n + 1:
		var p := _at(pts[i], 0.0)
		var on_ := _at(pts[mini(n, i + 1)], 0.0) - _at(pts[maxi(0, i - 1)], 0.0)
		var w := on_.orthogonal().normalized() if on_.length() > 0.01 else Vector2.UP
		if w.y > 0.0:
			w = -w
		var k := float(i) / n
		var br: float = 2.3 * pow(maxf(0.0, sin(PI * clampf(k * 0.92 + 0.04, 0.0, 1.0))), 0.55) * (0.75 + 0.5 * absf(sin(float(seed_ + i) * 12.9898)))
		if i > 0:
			on.quad(last_p + last_w * 0.0 + Vector2(0, 1.2), p + Vector2(0, 1.2), p - w * br + Vector2(0, 1.4), last_p - last_w + Vector2(0, 1.4), Color(0.05, 0.04, 0.11, 0.55 * a))
			on.quad(last_p + last_w, p + w * br, p - w * br * 0.35, last_p - last_w * 0.35, Color(0.93, 0.9, 0.86, a))
		last_p = p
		last_w = w * br
