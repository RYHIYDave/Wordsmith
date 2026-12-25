## THE RAT KING'S HEAP (floor 12; act2/ratking_fight.gd has his rules): he has no picture of his own. He is SOME FIFTY SINGLE RATS, each a picture of its own
## among what stands, each with a seat in whatever they make together, and they run from the one to the next: so nothing of him ever jumps.
##   FORMS (`form`): `pile` at rest; `walk` rolling over himself; `wheel`; `tower`; `star`; `ring` round somebody; `none`. A rat's own errand (`role`) goes before its seat.
##   THE KNOT, THE JARS (their light is theirs, in the same frame), THE LITTLE KING. Baked by tools/bake_ratking_pile.ts, one byte a dot; a coat is a row of colours.
## MEASURES: places in tiles of the floor, heights in tiles too (`UP` picture dots each); angles on the floor.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const DIR := "res://assets/ratking_pile/"
const UP := 39.192
const L := 1.85
## (how many rats, how big the heap: whole, half, small)
const MANY := [50, 34, 22]
const BIG := [1.0, 0.72, 0.5]
const JARS := [13, 9, 6]
## (the knot: at the smallest it is most of what is left of him)
const KNOT := [1.0, 0.95, 0.95]
const SKIN: Array[Color] = [Color("#1c0f20"), Color("#543240"), Color("#a2726c"), Color("#d8ae9c")]
const TAR: Array[Color] = [Color("#09060d"), Color("#261720"), Color("#6b4742"), Color("#ad8274")]

static var _j := {}
static var _tex: Texture2D
static var _inks: ShaderMaterial
## (for those who lie between the hero and one's eye: about him every other dot is left out, so he is never lost behind the heap)
static var _sheer: ShaderMaterial
static var _dark: GradientTexture2D
static var _glow: GradientTexture2D


class Rat:
	var i := 0
	var coat := 0
	var u := 0.0
	var pos := Vector3.ZERO
	var f := Vector3(1, 0, 0)
	var up := Vector3(0, 0, 1)
	var pose := "c"
	var run := 0.0
	var dark := 1.0
	var slot := 0
	var role = null
	var rt := 0.0
	var tied := true
	var taut := 0.0
	var head := 0
	var look := 0.0
	var gone := false
	var n: Node2D
	var s: Sprite2D
	var t: Node2D
	var line := PackedVector2Array()
	var tar := false
	var roped := false
	var sunk := 0.0
	var y16 := -1
	var pit := -1
	var rol := 1
	var lift := 0.0


var m
var hero
var look
var stands: Node
var rats: Array = []
var king: Rat
var king_do := "sit"
var crown = null
var knot: Sprite2D
var knot_at := Vector3.ZERO
var knot_on := 1.0
var knot_kick := 0.0
var knot_y := -1
var water = null
var jars: Array = []
var at := Vector2.ZERO
var yaw := 0.0
var size := 0
var form := "pile"
var ft := 0.0
var P := {}
var gone_by := 0.0
var clock := 0.0
## (the side that is thin: which way, how much)
var thin_a := 0.0
var thin := 0.0
var bare := 0.0
## (struck: the nearest duck; the jerk with which the knot is tied, all of them hauled in; how much of him is heaped, for his shade)
var duck := 0.0
var squeeze := 0.0
var heaped := 1.0
var knot_k := 1.0
## (he shakes himself; they snap back at once; the tower's shadow on the floor)
var shake := 0.0
var rush := 0.0
var shade := 0.0
var _puffs: Array = []
var _lit := {}
var under: Node2D
var seen := true
var _seats := {}
var _held := 0.0
var _smash := 0.0


static func load_all() -> void:
	if not _j.is_empty():
		return
	_j = JSON.parse_string(preload("res://scripts/ink.gd").words(DIR + "pile.json"))
	_tex = load(DIR + "pile.png")
	var img := Image.create_empty(256, 4, false, Image.FORMAT_RGBA8)
	for r in 4:
		for i in 256:
			img.set_pixel(i, r, Color("#" + str(_j["inks"][r][i])))
	var sh := Shader.new()
	# (which coat: told by how much is seen of it, 1, 0.96, 0.92, 0.88; every dot of it is whole)
	sh.code = "shader_type canvas_item;\nuniform sampler2D inks : filter_nearest;\nuniform vec2 him = vec2(1e7);\nvarying vec4 tint;\nvarying vec2 place;\nvoid vertex() { tint = COLOR; place = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }\nvoid fragment() {\n\tvec2 o = (place - him) / vec2(30.0, 40.0);\n\tif (dot(o, o) < 1.0) {\n\t\tvec2 g = mod(floor(place / 2.0), 2.0);\n\t\tif (g.x == g.y || (dot(o, o) < 0.55 && g.x < 0.5)) discard;\n\t}\n\tint i = int(textureLod(TEXTURE, UV, 0.0).r * 255.0 + 0.5);\n\tif (i == 0) discard;\n\tint coat = clamp(int((1.0 - tint.a) * 25.0 + 0.5), 0, 3);\n\tvec3 c = texelFetch(inks, ivec2(i, coat), 0).rgb;\n\tif (i >= 1 + 9 * 7 && i <= 9 * 7 + 7) { COLOR = vec4(c, 1.0); } else { COLOR = vec4(c * tint.rgb, 1.0); }\n}\n"
	_inks = ShaderMaterial.new()
	_inks.shader = sh
	_inks.set_shader_parameter("inks", ImageTexture.create_from_image(img))
	_sheer = _inks.duplicate()
	_dark = _round([0.0, 0.55, 1.0], [Color(0.03, 0.02, 0.07, 0.74), Color(0.03, 0.02, 0.07, 0.55), Color(0.03, 0.02, 0.07, 0.0)])
	_glow = _round([0.0, 0.3, 0.62, 1.0], [Color(1.0, 0.66, 0.24, 0.34), Color(1.0, 0.56, 0.16, 0.2), Color(0.9, 0.4, 0.1, 0.07), Color(0.8, 0.3, 0.1, 0.0)])


static func _round(at_: Array, cols: Array) -> GradientTexture2D:
	var g := GradientTexture2D.new()
	g.fill = GradientTexture2D.FILL_RADIAL
	g.fill_from = Vector2(0.5, 0.5)
	g.fill_to = Vector2(1.0, 0.5)
	g.width = 64
	g.height = 64
	g.gradient = Gradient.new()
	g.gradient.offsets = PackedFloat32Array(at_)
	g.gradient.colors = PackedColorArray(cols)
	return g


## Made beside him: `stands_` is what stands on the floor, in the painter's order.
func make(stands_: Node, floor_layer: Node, at_: Vector2, yaw_: float, n := -1) -> void:
	load_all()
	stands = stands_
	at = at_
	yaw = yaw_
	under = Node2D.new()
	under.draw.connect(_draw_under)
	floor_layer.add_child(under)
	for i in (MANY[size] if n < 0 else n):
		_rat_new(i)
	king = _rat_new(-1)
	king.coat = 3
	knot = _sprite(stands)
	for i in JARS[0]:
		var s := _sprite(stands)
		var g := Sprite2D.new()
		g.texture = _glow
		var add := CanvasItemMaterial.new()
		add.blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
		g.material = add
		g.scale = Vector2(1.7, 1.35)
		s.add_child(g)
		jars.append({"s": s, "g": g, "i": i, "at": Vector3(at.x, at.y, 0.3), "role": null, "rt": 0.0, "on": true, "w": i % 4})
	process_priority = 90


func _sprite(to: Node) -> Sprite2D:
	var s := Sprite2D.new()
	s.centered = false
	s.texture = _tex
	s.region_enabled = true
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	s.material = _inks
	to.add_child(s)
	return s


func _rat_new(i: int) -> Rat:
	var r := Rat.new()
	r.i = i
	r.u = fposmod(i * 0.61803 + 0.13, 1.0)
	r.coat = [0, 1, 0, 2, 1, 0, 1, 2][posmod(i, 8)]
	r.tar = i % 4 == 0
	r.n = Node2D.new()
	stands.add_child(r.n)
	r.t = Node2D.new()
	r.t.draw.connect(_draw_tail.bind(r))
	r.n.add_child(r.t)
	r.s = _sprite(r.n)
	r.pos = Vector3(at.x, at.y, 0.2)
	r.slot = maxi(0, i)
	if i >= 0:
		rats.append(r)
	return r


func free_all() -> void:
	for r in rats + [king]:
		if r != null and is_instance_valid(r.n):
			r.n.queue_free()
	for j in jars:
		if is_instance_valid(j["s"]):
			j["s"].queue_free()
	for s in [knot, under, crown]:
		if s != null and is_instance_valid(s):
			s.queue_free()
	rats = []
	jars = []


func _exit_tree() -> void:
	free_all()
	if zoom != 1.0 and hero != null and is_instance_valid(hero) and hero._cam != null:
		hero._cam.zoom = Vector2.ONE


# --- seats ---

static func h(i: int, k: int) -> float:
	var v := sin(i * 12.9898 + k * 78.233) * 43758.5453
	return v - floorf(v)


static func _rad(g: float, z: float) -> float:
	return g * (2.05 * pow(1.0 - clampf(z / (3.0 * g), 0.0, 1.0), 0.6) + 0.62)


## THE PILE at rest, seen from its open side (along x): rumps to the middle, heads out and down. In tiers; those underneath lie crosswise in the dark.
static func _pile_of(k: int) -> Array:
	var g: float = BIG[k]
	var out: Array = []
	var tiers: Array = [[[0.0, 11, 0.0], [0.78, 9, 0.35], [1.5, 7, 0.1], [2.12, 5, 0.5]], [[0.0, 9, 0.0], [0.75, 7, 0.35], [1.4, 5, 0.1]], [[0.0, 9, 0.0], [0.62, 7, 0.35]]][k]
	var n := 0
	for T in tiers:
		var z0: float = T[0]
		for i in int(T[1]):
			n += 1
			var a: float = (i + float(T[2]) + (h(n, 1) - 0.5) * 0.36) / float(T[1]) * TAU
			var da := absf(angle_difference(0.0, a))
			# (he parts before the knot, at every size: the smaller he is, the wider)
			if (z0 > 1.9 and da < 1.0) or (k == 0 and z0 > 1.3 and z0 < 1.9 and da < 0.3) or (k == 1 and z0 > 1.2 and da < 1.15) or (k == 2 and z0 > 0.5 and da < 0.75):
				continue
			var low := z0 == 0.0
			var sl: float = [0.25, 0.95, -0.85][i % 3] + (h(n, 2) - 0.5) * 0.4
			var zc: float = z0 + (h(n, 3) - 0.5) * 0.16 * g + (0.24 if low else 0.28)
			var S := func(d: float) -> Vector3:
				var z := maxf(0.25 if low else 0.2, zc - (d * 0.12 if low else d * cos(sl) * 0.62))
				var aa: float = a + sin(sl) * d / maxf(0.9, _rad(g, zc))
				var r: float = _rad(g, z) * 0.92 + d * cos(sl) * (0.75 if low else 0.42) + 0.1
				return Vector3(cos(aa) * r, sin(aa) * r, z)
			var head: Vector3 = S.call(0.36 * L) + Vector3(0, 0, 0.12)
			var tail: Vector3 = S.call(-0.36 * L)
			out.append({"p": S.call(0.0), "f": (head - tail).normalized(), "u": Vector3(cos(a), sin(a), 1.6 if low else 0.8).normalized(), "d": 0.92 if low else 1.0, "a": a, "out": true})
	var inner: Array = [[[0.35, 8], [0.95, 7], [1.5, 6]], [[0.35, 7], [0.95, 6]], [[0.33, 5], [0.85, 4]]][k]
	for T in inner:
		for i in int(T[1]):
			n += 1
			var z0: float = T[0]
			var a: float = (i + (0.5 if z0 > 0.6 else 0.0) + h(n, 4) * 0.4) / float(T[1]) * TAU
			var r := _rad(g, z0) * 0.66
			var way := 1.0 if i % 2 else -1.0
			out.append({"p": Vector3(cos(a) * r, sin(a) * r, z0), "f": Vector3(-sin(a) * way, cos(a) * way, (h(n, 5) - 0.5) * 0.9).normalized(), "u": Vector3(cos(a), sin(a), 0.6).normalized(), "d": 0.5, "a": a, "out": false})
	return out


func pile_seats() -> Array:
	if not _seats.has(size):
		_seats[size] = _pile_of(size)
	return _seats[size]


## THE WAY THEY GO ROUND as he walks, from the side: up at his back, over the top, down before him, and under (there they lie still on the floor while he goes over them).
const PROF := [Vector2(-3.0, 0.22), Vector2(-2.35, 0.9), Vector2(-1.45, 1.75), Vector2(-0.1, 2.28), Vector2(1.35, 1.95), Vector2(2.4, 1.05), Vector2(3.05, 0.25)]
const LANES := [[-2.2, 0.5], [-1.6, 0.8], [-0.85, 1.0], [0.95, 0.98], [1.65, 0.74], [2.25, 0.46]]
const ROUND := 14.6
const OVER := 0.77


static func _prof(u: float) -> Vector2:
	var x := clampf(u, 0.0, 1.0) * 6.0
	var i := mini(5, floori(x))
	var f := x - i
	return (PROF[maxi(0, i - 1)] as Vector2).cubic_interpolate(PROF[i], PROF[i], PROF[i + 1], 0.0) if false else (PROF[i] as Vector2).cubic_interpolate(PROF[i + 1], PROF[maxi(0, i - 1)], PROF[mini(6, i + 2)], f)


func _walk_seat(k: int, n: int) -> Dictionary:
	var g: float = BIG[size]
	var lane: Array = LANES[k % 6]
	var per := ceili(n / 6.0)
	var hi: float = lane[1]
	var wd := 0.55 + 0.45 * hi
	var y: float = (float(lane[0]) + (h(k, 11) - 0.5) * 0.9) * lerpf(0.75, 1.0, g)
	var u := fposmod((k / 6 + (k % 2) * 0.5 + (h(k, 12) - 0.5) * 0.62) / per + gone_by / (ROUND * g), 1.0)
	# (every third runs across the others: up at one side, over the top, down at the other, and back beneath)
	var over := k % 3 == 1
	if u > OVER:
		var q := (u - OVER) / (1.0 - OVER)
		return {"p": Vector3(lerpf(2.7, -2.7, q) * wd * g, y * 0.7 * (lerpf(-1.0, 1.0, q) if over else 1.0), 0.24), "f": Vector3(1, 0, 0), "u": Vector3(0, 0, 1), "d": 0.42, "a": 0.0, "out": false}
	var v := u / OVER
	var up1 := (h(k, 13) - 0.35) * 0.45
	var at_ := func(w: float) -> Vector3:
		var q := _prof(w)
		if over:
			var c := cos(clampf(w, 0.0, 1.0) * PI)
			var hh := lerpf(1.0, hi, c * c)
			return Vector3(q.x * 0.86 * g, y * c * 1.1, 0.2 + ((q.y - 0.2) * hh + 0.24 + up1) * g)
		return Vector3(q.x * wd * g, y, 0.2 + ((q.y - 0.2) * hi + 0.12 + up1) * g)
	var a: Vector3 = at_.call(v + 0.09)
	var b: Vector3 = at_.call(v - 0.09)
	var f := (a - b + Vector3(0, (h(k, 14) - 0.5) * 1.9, 0.12)).normalized()
	return {"p": at_.call(v), "f": f, "u": Vector3(-f.z, (at_.call(v) as Vector3).y * 0.3, maxf(0.25, Vector2(f.x, f.y).length())).normalized(), "d": 1.0, "a": 0.0 if v > 0.5 else PI, "out": true}


const WHEEL := [[10, 6, 3], [8, 4, 1], [6, 1, 0]]
const WHEEL_R := [2.0, 1.6, 1.25]


func _wheel_seat(k: int, _n: int) -> Dictionary:
	var R: float = WHEEL_R[size]
	var c: Array = WHEEL[size]
	var w := 0.72 * lerpf(0.7, 1.0, BIG[size])
	var turn: float = float(P.get("rolled", 0.0)) / R
	var g := 0.0
	var r := R * 0.94
	var y := 0.0
	var side := 0.0
	if k < 3 * int(c[0]):
		y = (k % 3 - 1) * 0.62 * w
		g = (k / 3 + (k % 3) * 0.33) / float(c[0]) * TAU
	elif k < 3 * int(c[0]) + 2 * int(c[1]):
		var q := k - 3 * int(c[0])
		side = 1.0 if q % 2 else -1.0
		y = side * w * 0.95
		r = R * 0.68
		g = (q / 2 + 0.3) / float(c[1]) * TAU
	elif k < 3 * int(c[0]) + 2 * int(c[1]) + 2 * int(c[2]):
		var q := k - 3 * int(c[0]) - 2 * int(c[1])
		side = 1.0 if q % 2 else -1.0
		y = side * w * 1.05
		r = R * 0.34
		g = (q / 2) / float(c[2]) * TAU
	else:
		return {"p": Vector3(0, 0, R), "f": Vector3(1, 0, 0), "u": Vector3(0, 0, 1), "d": 0.4, "a": 0.0, "out": false}
	g -= turn
	var rad := Vector3(cos(g), 0, sin(g))
	return {"p": Vector3(cos(g) * r, y, maxf(0.24, R + sin(g) * r)), "f": Vector3(sin(g), 0, -cos(g)), "u": (rad + Vector3(0, y * 0.7, 0)).normalized() if side == 0.0 else Vector3(rad.x * 0.3, side, rad.z * 0.3).normalized(), "d": 1.0 if side == 0.0 else 0.94, "a": 0.0, "out": true}


const HIGH := [7.0, 5.5, 4.3]


## THE TOWER: `P.grow` how much of it stands, `P.lean` how far over it is (0 upright, 1 along the floor).
func _tower_seat(k: int, n: int) -> Dictionary:
	var H: float = float(HIGH[size]) * float(P.get("grow", 1.0))
	var q := (k + 0.5) / n
	var s := 0.25 + pow(q, 0.92) * H
	var lean: float = P.get("lean", 0.0)
	var a := minf(PI / 2.0, lean * PI / 2.0 * (0.8 + 0.45 * q))
	var r := lerpf(1.0, 0.46, q) * lerpf(0.75, 1.0, BIG[size]) * (1.0 if lean < 0.98 else 1.12)
	var th := k * 2.399 + h(k, 21) * 0.5
	var T := Vector3(sin(a), 0, cos(a))
	var N := Vector3(cos(a), 0, -sin(a))
	var o := N * cos(th) * r + Vector3(0, sin(th) * r, 0)
	var p := T * s + o
	p.z = maxf(0.22, p.z)
	var f := (T + Vector3(0, cos(th), 0) * (h(k, 22) - 0.5) * 1.1 - N * sin(th) * (h(k, 22) - 0.5) * 1.1).normalized()
	return {"p": p, "f": f, "u": o.normalized() if o.length() > 0.05 else Vector3(0, 0, 1), "d": 1.0, "a": th, "out": true}


## THREE WAYS AT ONCE: `P.r` how far out they have torn.
func _star_seat(k: int, n: int) -> Dictionary:
	var arm := k % 3
	var i := k / 3
	var row := i / 4
	var a := float([1.15, PI, -1.15][arm]) + ((i % 4) - 1.5) * 0.24 * (3.0 / (2.2 + row)) + (h(k, 31) - 0.5) * 0.07
	var r: float = float(P.get("r", 3.0)) + row * 1.12 + (h(k, 32) - 0.5) * 0.4
	var d := Vector3(cos(a), sin(a), 0)
	return {"p": d * r + Vector3(0, 0, 0.27), "f": d, "u": Vector3(0, 0, 1), "d": 1.0, "a": a, "out": true, "pose": "d"}


## THE RIVER: round `P.c`, `P.R` tiles off, one gap in it at the angle `P.gap`, the little king first behind it.
func ring_at(k: float, n: int) -> float:
	return float(P["gap"]) + float(P["half"]) + k / n * (TAU - 2.0 * float(P["half"]))


func _ring_seat(k: int, n: int) -> Dictionary:
	var file := k % 3
	var a := ring_at(k + 1.6, n + 2) + (h(k, 41) - 0.5) * 0.06
	var r: float = float(P["R"]) + (file - 0.6) * 0.95 + (h(k, 42) - 0.5) * 0.3
	var c: Vector2 = P["c"]
	return {"p": Vector3(c.x + cos(a) * r, c.y + sin(a) * r, 0.24), "f": Vector3(-sin(a), cos(a), 0) * signf(float(P.get("w", 1.0))), "u": Vector3(0, 0, 1), "d": 1.0, "a": a, "out": true, "pose": "r", "world": true}


func seat(k: int, n: int) -> Dictionary:
	match form:
		"walk": return _walk_seat(k, n)
		"wheel": return _wheel_seat(k, n)
		"tower": return _tower_seat(k, n)
		"star": return _star_seat(k, n)
		"ring": return _ring_seat(k, n)
	var S := pile_seats()
	return S[k % S.size()]


func _to_world(p: Vector3) -> Vector3:
	var c := cos(yaw)
	var s := sin(yaw)
	return Vector3(at.x + p.x * c - p.y * s, at.y + p.x * s + p.y * c, p.z)


func _turned(p: Vector3) -> Vector3:
	var c := cos(yaw)
	var s := sin(yaw)
	return Vector3(p.x * c - p.y * s, p.x * s + p.y * c, p.z)


## They make something else together: each takes the seat nearest to where it is.
func become(next: String, more := {}) -> void:
	if next == form and more.is_empty():
		return
	form = next
	ft = 0.0
	for k in more:
		P[k] = more[k]
	settle()


func settle() -> void:
	var idle: Array = rats.filter(func(r): return r.role == null and not r.gone)
	var n := maxi(idle.size(), 1)
	var S := pile_seats().size() if form == "pile" else n
	var spots: Array = []
	for k in S:
		var q := seat(k, n)
		spots.append(q["p"] if q.has("world") else _to_world(q["p"]))
	var free: Array = range(S)
	# (the outer seats first: they are the ones that are seen)
	var left: Array = idle.duplicate()
	for k in free:
		if left.is_empty():
			break
		var best = null
		var bd := INF
		for r in left:
			var d: float = r.pos.distance_squared_to(spots[k])
			if d < bd:
				bd = d
				best = r
		best.slot = k
		left.erase(best)
	for r in left:
		r.slot = randi() % S


## Fewer of them, or more again: `n` whole rats. Those too many are given to `off` (a rat's own errand); those wanting come by `back`.
func resize(k: int) -> void:
	size = k
	settle()


# --- their own errands: a role is func(r, t, dt) -> seat, {} to be done with it ---

func send(r: Rat, f: Callable) -> void:
	r.role = f
	r.rt = 0.0


func nearest(p: Vector3, n: int, but: Array = []) -> Array:
	var L2: Array = rats.filter(func(r): return r.role == null and not r.gone and not but.has(r))
	L2.sort_custom(func(a, b): return a.pos.distance_squared_to(p) < b.pos.distance_squared_to(p))
	return L2.slice(0, n)


# --- every frame ---

func _process(dt: float) -> void:
	step(dt)


func step(dt: float) -> void:
	if m != null and not is_instance_valid(m):
		return
	_camera(dt)
	if m != null and m.dead and water != null and is_instance_valid(water):
		water.tell(dt)
	clock += dt
	ft += dt
	knot_kick = move_toward(knot_kick, 0.0, dt * 3.0)
	_smash = move_toward(_smash, 0.0, dt * 4.0)
	duck = move_toward(duck, 0.0, dt * 3.2)
	var n := 0
	for r in rats:
		if r.role == null and not r.gone:
			n += 1
	var hp := Vector2(at.x + cos(yaw) * 6.0, at.y + sin(yaw) * 6.0)
	if hero != null and is_instance_valid(hero):
		hp = hero.world
	if hero != null and is_instance_valid(hero):
		_sheer.set_shader_parameter("him", hero.global_position - Vector2(0, 30))
	_knot_goes(dt)
	for r in rats:
		_goes(r, n, dt, hp)
	_king_goes(dt, hp)
	_jars_go(dt)
	_ending(dt)
	for q in _puffs:
		q["t"] += dt
	_puffs = _puffs.filter(func(q): return q["t"] < q["life"])
	for k in _lit.keys():
		_lit[k] -= dt * 6.0
		if _lit[k] <= 0.0:
			_lit.erase(k)
	under.queue_redraw()


func quick() -> float:
	if rush > 0.0:
		return 17.0
	return {"pile": 7.0, "walk": 9.0, "wheel": 16.0, "tower": 9.0, "star": 14.0, "ring": 9.0}.get(form, 8.0)


func _goes(r: Rat, n: int, dt: float, hp: Vector2) -> void:
	r.n.visible = seen and not r.gone
	if r.gone:
		return
	r.rt += dt
	var q: Dictionary = {}
	if r.role != null:
		q = r.role.call(r, r.rt, dt)
		if q.is_empty():
			r.role = null
			if r.gone:
				return
	var own := not q.is_empty()
	if q.has("hide"):
		r.n.visible = false
		r.pos = q["p"]
		return
	if not own:
		q = seat(r.slot, maxi(n, 1))
	var to: Vector3 = q["p"] if own or q.has("world") else _to_world(q["p"])
	var f: Vector3 = q["f"] if own or q.has("world") else _turned(q["f"])
	var u: Vector3 = q["u"] if own or q.has("world") else _turned(q["u"])
	if not own and form == "pile":
		# (he breathes; and now and then one shifts its place)
		to += u * 0.035 * sin(clock * 2.2 + r.u * TAU)
		if shake > 0.0:
			# (from his head to his tail)
			to += _turned(Vector3(0, 0.32 * sin(clock * 38.0 - float(q["p"].x) * 1.4) * (0.4 + float(q["p"].z) * 0.5), 0)) * shake
		if squeeze > 0.0:
			var c3 := Vector3(at.x, at.y, 1.2)
			to = to.lerp(c3, 0.3 * squeeze)
		if thin > 0.0 and q["out"]:
			var w := clampf(1.0 - absf(angle_difference(thin_a - yaw, q["a"])) / 0.75, 0.0, 1.0)
			to -= Vector3(u.x, u.y, 0.0) * 0.75 * w * thin
	if not own and form in ["pile", "walk"] and hero != null and is_instance_valid(hero) and to.z < 1.5:
		# (the foot of him keeps half a tile from the hero; and those nearest duck and part as he strikes)
		var o := Vector2(to.x - hero.world.x, to.y - hero.world.y)
		var room := 1.15 + 0.5 * duck
		if o.length() < room:
			var way: Vector2 = o.normalized() if o.length() > 0.05 else (Vector2(at.x, at.y) - hero.world).normalized()
			var side := Vector2(-way.y, way.x) * (0.45 * duck * (1.0 if r.i % 2 else -1.0))
			to += Vector3(way.x * (room - o.length()) + side.x, way.y * (room - o.length()) + side.y, 0.0)
	if duck > 0.0 and not own and form == "pile" and hero != null and is_instance_valid(hero):
		var near := clampf(1.6 - Vector2(to.x - hero.world.x, to.y - hero.world.y).length() * 0.5, 0.0, 1.0)
		to.z = maxf(0.2, to.z - 0.4 * duck * near)
	to = _on_floor(to)
	var was := r.pos
	var k: float = q.get("k", quick())
	var most: float = q.get("most", 11.0 if rush <= 0.0 else 30.0)
	if form == "tower" and not own and float(P.get("lean", 0.0)) > 0.17:
		# (they fall as one: nobody is left behind in the air)
		k = 70.0
		most = 70.0
	var d := to - r.pos
	var far := d.length()
	if q.has("hard"):
		r.pos = to
	else:
		r.pos += d * (1.0 - exp(-dt * k))
		var v := (r.pos - was).length() / maxf(dt, 0.0001)
		if v > most:
			r.pos = was + (r.pos - was) * (most / v)
	var moved := r.pos - was
	var pose: String = q.get("pose", "c")
	if squeeze > 0.0 and not own and form == "pile":
		pose = "c"
	if not own and k < 60.0 and far > 0.55 and moved.length() > 0.0001:
		# (on its way to its seat: it runs there, over whoever lies between)
		var w := moved.normalized()
		f = Vector3(w.x, w.y, clampf(w.z, -0.75, 0.75)).normalized()
		u = Vector3(0, 0, 1)
		pose = "r"
		if r.pos.z > 0.4:
			u = Vector3(0, 0, 1)
	r.f = r.f.slerp(f, 1.0 - exp(-dt * 16.0)).normalized() if r.f.dot(f) > -0.98 else f
	r.up = r.up.lerp(u, 1.0 - exp(-dt * 12.0)).normalized()
	r.run = fposmod(r.run + Vector2(moved.x, moved.y).length() / 1.5 + absf(moved.z) / 1.8 + (dt * 2.4 if pose == "d" else 0.0), 1.0)
	r.pose = pose
	r.dark = lerpf(r.dark, float(q.get("d", 1.0)), 1.0 - exp(-dt * 7.0))
	r.tied = q.get("tied", not own and form in ["pile", "walk", "star"] and knot_on > 0.5)
	# (no tail is longer than a tail: one still far off runs loose, and is tied in as he comes)
	if r.tied and Vector2(r.pos.x - knot_at.x, r.pos.y - knot_at.y).length() > (7.5 if form in ["star", "none"] else 3.9):
		r.tied = false
	r.roped = q.has("roped")
	r.taut = 1.0 if form == "star" and not own else 0.0
	# (one after another they look at him)
	r.look -= dt
	if r.look <= 0.0:
		r.look = randf_range(0.5, 1.9)
		r.head = 0
		if randf() < 0.72:
			var a := angle_difference(atan2(r.f.y, r.f.x), atan2(hp.y - r.pos.y, hp.x - r.pos.x))
			r.head = (1 if randf() < 0.45 else 0) if absf(a) < 0.55 else ((2 if a > 0.0 else 3) if absf(a) < 2.5 else 0)
		elif randf() < 0.3:
			r.head = 1
	_paint(r)


static func sixteenth(f: Vector3) -> int:
	return posmod(roundi((atan2(f.y, f.x) + PI / 4.0) / (TAU / 16.0)), 16)


static func pitch_of(f: Vector3) -> int:
	return clampi(roundi(rad_to_deg(asin(clampf(f.z, -1.0, 1.0))) / 32.0) + 2, 0, 4)


func _name(r: Rat) -> String:
	# (one picture is kept till the next is clearly nearer: at rest nothing of him flickers)
	var af := fposmod((atan2(r.f.y, r.f.x) + PI / 4.0) / (TAU / 16.0), 16.0)
	if r.y16 < 0 or absf(fposmod(af - r.y16 + 8.0, 16.0) - 8.0) > 0.72:
		r.y16 = posmod(roundi(af), 16)
	var ap := rad_to_deg(asin(clampf(r.f.z, -1.0, 1.0))) / 32.0 + 2.0
	if r.pit < 0 or absf(ap - r.pit) > 0.68:
		r.pit = clampi(roundi(ap), 0, 4)
	var y := r.y16
	var p := r.pit
	match r.pose:
		"r": return "r%d.%d.%d" % [y, p, int(r.run * 6.0) % 6]
		"f": return "f%d.%d.%d" % [y, p, int(clock * 9.0 + r.u * 2.0) % 2]
		"b": return "b%d.%d" % [y, int(clock * 8.0 + r.u * 2.0) % 2]
		"d": return "d%d.%d" % [y, int(clock * 7.0 + r.u * 2.0) % 2]
	var s0 := Vector3(0, 0, 1).cross(r.f).normalized() if absf(r.f.z) < 0.98 else Vector3(1, 0, 0)
	var u0 := r.f.cross(s0)
	var ro := rad_to_deg(atan2(r.up.dot(s0), r.up.dot(u0)))
	if r.rol == 1 and absf(ro) > 27.0 or r.rol != 1 and absf(ro) < 15.0 or r.rol == 0 and ro < 0.0 or r.rol == 2 and ro > 0.0:
		r.rol = 0 if ro > 21.0 else (2 if ro < -21.0 else 1)
	return "c%d.%d.%d.%d" % [y, p, r.rol, r.head]


func lift(x: float, y: float) -> float:
	return m.mgr.map.lift_at(x, y) if m != null and m.mgr != null and m.mgr.map != null else 0.0


func px(p: Vector3) -> Vector2:
	return Iso.to_screen(p.x, p.y) - Vector2(0, p.z * UP + lift(p.x, p.y))


## (none of him goes through a wall, nor out over a floor's edge: held in where the floor ends, up against it)
func _on_floor(p: Vector3) -> Vector3:
	if m == null or m.mgr == null or m.mgr.map == null:
		return p
	var map = m.mgr.map
	if _free_at(map, p.x, p.y):
		return p
	var c := Vector2(at.x, at.y) if form != "ring" else (P["c"] as Vector2)
	var q := Vector2(p.x, p.y)
	for i in range(1, 12):
		var w := q.lerp(c, i / 12.0)
		if _free_at(map, w.x, w.y):
			return Vector3(w.x, w.y, p.z)
	return Vector3(c.x, c.y, p.z)


static func _free_at(map, x: float, y: float) -> bool:
	for o in [-0.25, 0.25]:
		var tx := floori(x + o)
		var ty := floori(y + o)
		if map.tile(tx, ty) != map.FLOOR or map.shut[ty * map.w + tx] != 0:
			return false
	return true


## (who is before whom: a thing that lies higher lies nearer the eye by so much)
func _place(s: Node2D, p: Vector3, near := 0.0) -> Vector2:
	var g := Iso.to_screen(p.x, p.y)
	var key := p.z * 13.06 + near
	s.position = Vector2(g.x, g.y + key)
	return Vector2(0, -key - p.z * UP - lift(p.x, p.y))


func _over_him(n: Node2D) -> ShaderMaterial:
	if hero == null or not is_instance_valid(hero):
		return _inks
	return _sheer if n.position.y > hero.position.y and absf(n.position.x - hero.position.x) < 110.0 and n.position.y < hero.position.y + 190.0 else _inks


func _cut(s: Sprite2D, name: String, off: Vector2) -> void:
	var q: Array = _j["at"][name]
	s.region_rect = Rect2(q[0], q[1], q[2], q[3])
	s.offset = (off - Vector2(q[4], q[5])).round()


func _paint(r: Rat) -> void:
	var off := _place(r.n, r.pos)
	_cut(r.s, _name(r), off)
	if r.role == null:
		r.sunk = 0.0
	r.s.material = _over_him(r.n) if r.sunk <= 0.0 else water._afloat
	# (the lee of the heap lies in his shade; those underneath in the dark)
	var k := r.dark
	if r.pose == "c" and form in ["pile", "walk"]:
		var o := Vector2(r.pos.x - at.x, r.pos.y - at.y)
		k *= lerpf(1.0, 0.84, clampf((o.x - o.y) * 0.707 / 2.6, 0.0, 1.0)) * lerpf(0.86, 1.04, clampf(r.pos.z / 2.0, 0.0, 1.0))
	r.s.self_modulate = Color(k, k, lerpf(minf(1.0, k * 1.08), k, k), [1.0, 0.96, 0.92, 0.88][r.coat])
	if _lit.has(r.i):
		var w: float = 1.0 + 1.3 * float(_lit[r.i])
		r.s.self_modulate = Color(k * w, k * w, k * w, r.s.self_modulate.a)
	# its tail
	r.line = PackedVector2Array()
	if r.pose != "b":
		var rump := r.pos - r.f * 0.4 * L + r.up * 0.03
		var a := px(rump) - r.n.position
		if r.roped and r.has_meta("rope"):
			# (tied to the next one's tail)
			var q: Array = r.get_meta("rope")
			var b := px(q[1]) - r.n.position
			for i in 5:
				r.line.append((a.lerp(b, i / 4.0) + Vector2(0, 3.0 * sin(i / 4.0 * PI))).round())
		elif r.tied and knot_on > 0.5:
			var to := knot_at + (rump - knot_at).normalized() * 0.45
			var b := px(to) - r.n.position
			var mid := (a + b) * 0.5 + (Vector2.ZERO if r.taut > 0.5 else (Vector2(0, -7) + Vector2(sin(clock * 1.7 + r.u * 9.0) * 3.0, 0)))
			for i in 7:
				var v := i / 6.0
				r.line.append((a * (1.0 - v) * (1.0 - v) + mid * 2.0 * v * (1.0 - v) + b * v * v).round())
		else:
			var side := Vector3(-r.f.y, r.f.x, 0)
			for i in 6:
				var v := i / 5.0
				var p := rump - r.f * v * 1.05 + side * sin(clock * 6.0 + r.u * TAU - v * 3.4) * 0.17 * v
				p.z = maxf(0.05, rump.z - v * 0.3 if r.f.z > -0.3 else rump.z + v * 0.25)
				r.line.append((px(p) - r.n.position).round())
	r.t.queue_redraw()


func _draw_tail(r: Rat) -> void:
	if r.line.size() < 2:
		return
	var C: Array[Color] = TAR if r.tar and r.tied else SKIN
	var k := clampf(r.dark, 0.45, 1.0)
	var dim := Color(k, k, k)
	r.t.draw_polyline(r.line, C[0], 5.0)
	r.t.draw_polyline(r.line, C[1] * dim, 3.0)
	var up_ := PackedVector2Array()
	for p in r.line:
		up_.append(p + Vector2(-0.5, -1))
	r.t.draw_polyline(up_, (C[3] if r.taut > 0.5 else C[2]) * dim, 1.0)


# --- the knot, the king, the jars ---

func knot_seat() -> Vector3:
	var g: float = BIG[size]
	match form:
		"walk": return _to_world(Vector3(0.0, 0.0, 2.2 * g + 0.06 * sin(gone_by * 1.4)))
		"wheel": return _to_world(Vector3(0, 0, WHEEL_R[size]))
		"tower": return _to_world(Vector3(0, 0, 0.6))
		"star": return _to_world(Vector3(0, 0, 1.15 + 0.07 * sin(clock * 31.0)))
	return _to_world(Vector3([0.62, 0.45, 0.2][size], 0, [2.2, 1.55, 1.3][size]))


func _knot_goes(dt: float) -> void:
	var to := knot_seat()
	knot_at = to if knot_at == Vector3.ZERO else knot_at + (to - knot_at) * (1.0 - exp(-dt * 10.0))
	var there := knot_on > 0.5 and seen and form in ["pile", "walk", "star", "none"] and knot_k > 0.01
	knot.visible = there
	if not there:
		return
	var k: float = KNOT[size] * (1.0 + 0.1 * knot_kick) * knot_k
	var p := knot_at
	if knot_kick > 0.0:
		p += Vector3(0, 0, 0.08 * sin(clock * 60.0) * knot_kick)
	var off := _place(knot, p, 6.0)
	knot.scale = Vector2(k, k)
	knot.material = _over_him(knot)
	var ay := fposmod((yaw + PI / 4.0) / (TAU / 16.0), 16.0) if form != "star" else 4.0
	if knot_y < 0 or absf(fposmod(ay - knot_y + 8.0, 16.0) - 8.0) > 0.75:
		knot_y = posmod(roundi(ay), 16)
	var q: Array = _j["at"]["n%d" % knot_y]
	knot.region_rect = Rect2(q[0], q[1], q[2], q[3])
	knot.offset = (off / k - Vector2(q[4], q[5])).round()
	var w := 1.0 + 0.9 * knot_kick
	knot.self_modulate = Color(w, w, w, 1.0)


## The little king: on the knot, on the wheel's top, on the tower's; or on an errand of his own (`king.role`, as a rat's).
func _king_goes(dt: float, hp: Vector2) -> void:
	var r := king
	r.n.visible = seen and not r.gone
	if r.gone:
		return
	r.rt += dt
	var to := knot_at + Vector3(0, 0, 0.8 * float(KNOT[size]))
	var f := Vector3(hp.x - r.pos.x, hp.y - r.pos.y, 0).normalized()
	var do := king_do
	if size == 2 and form in ["pile", "walk"] and king_do == "sit":
		# (small, and cornered: he is never still; he shouts, he turns, he tramples)
		var beat := fmod(clock, 2.6)
		do = "shout" if beat < 0.9 else ("run" if beat > 1.5 or form == "walk" else "sit")
	var hard := false
	if r.role != null:
		var q: Dictionary = r.role.call(r, r.rt, dt)
		if q.is_empty():
			r.role = null
		else:
			to = q["p"]
			f = q["f"]
			do = q.get("do", "run")
			hard = q.has("hard")
			if q.has("hide"):
				r.pos = to
				r.n.visible = false
				return
	elif form == "star":
		# (his face to be seen: aghast)
		f = Vector3(0.62, 0.78, 0) if f.x > f.y else Vector3(0.78, 0.62, 0)
		do = "shout"
	elif form == "wheel":
		to = _to_world(Vector3(0, 0, float(WHEEL_R[size]) * 2.0 + 0.1))
		f = Vector3(cos(yaw), sin(yaw), 0)
		do = "run"
	elif form == "tower":
		var s: float = 0.3 + float(HIGH[size]) * float(P.get("grow", 1.0))
		var a := minf(PI / 2.0, float(P.get("lean", 0.0)) * PI / 2.0 * 1.25)
		to = _to_world(Vector3(sin(a) * s, 0, maxf(0.35, cos(a) * s)))
	elif form == "ring":
		var a := ring_at(0.4, 40)
		var c: Vector2 = P["c"]
		var rr: float = float(P["R"]) - 0.35
		to = Vector3(c.x + cos(a) * rr, c.y + sin(a) * rr, 0.0)
		f = Vector3(-sin(a), cos(a), 0) * signf(float(P.get("w", 1.0)))
		do = "run"
	var was := r.pos
	r.pos = to if hard else r.pos + (to - r.pos) * (1.0 - exp(-dt * 13.0))
	var moved := r.pos - was
	r.f = r.f.slerp(f, 1.0 - exp(-dt * 9.0)).normalized() if f.length() > 0.5 and r.f.dot(f) > -0.98 else (f if f.length() > 0.5 else r.f)
	r.run = fposmod(r.run + (Vector2(moved.x, moved.y).length() / 1.4 if form != "wheel" or r.role != null else dt * 3.0) + (dt * 2.6 if do == "run" and r.role == null and size == 2 else 0.0), 1.0)
	var y := sixteenth(r.f)
	var name: String = {"sit": "ks%d", "shout": "kh%d", "look": "kl%d", "back": "kb%d"}.get(do, "") % y if do in ["sit", "shout", "look", "back"] else ("%s%d.%d" % ["kc" if do == "bare" else "kr", y, int(r.run * 6.0) % 6])
	var off := _place(r.n, r.pos, 9.0)
	_cut(r.s, name, off)
	r.s.material = _over_him(r.n)
	r.s.self_modulate = Color(1, 1, 1, 0.88)
	r.line = PackedVector2Array()
	r.t.queue_redraw()


func jar_seat(i: int) -> Vector3:
	var g: float = BIG[size]
	var a := i * 2.4 + 0.7
	var z := (0.3 + 1.5 * fposmod(i * 0.618, 1.0)) * g
	match form:
		"wheel":
			var q := a - float(P.get("rolled", 0.0)) / float(WHEEL_R[size])
			return _to_world(Vector3(cos(q) * float(WHEEL_R[size]) * 0.5, (0.62 if i % 2 else -0.62) * g, float(WHEEL_R[size]) * (1.0 + 0.5 * sin(q))))
		"tower":
			var S := _tower_seat(floori((i + 0.5) / float(JARS[size]) * 40.0), 40)
			var c: Vector3 = S["p"] - S["u"] * 0.25
			return _to_world(Vector3(c.x, c.y, maxf(0.25, c.z)))
		"star":
			return _to_world(Vector3(cos(a) * (0.9 + 0.9 * h(i, 51)), sin(a) * (0.9 + 0.9 * h(i, 51)), 0.12))
		"ring":
			var c: Vector2 = P["c"]
			var b := ring_at((i + 0.5) * 3.0, JARS[0] * 3)
			return Vector3(c.x + cos(b) * (float(P["R"]) + 0.5), c.y + sin(b) * (float(P["R"]) + 0.5), 0.3)
	var out := _rad(g, z) * (0.78 + 0.1 * bare)
	if thin > 0.0:
		out += 0.25 * thin * clampf(1.0 - absf(angle_difference(thin_a - yaw, a)) / 0.9, 0.0, 1.0)
	return _to_world(Vector3(cos(a) * out, sin(a) * out, z))


func _jars_go(dt: float) -> void:
	for j in jars:
		var s: Sprite2D = j["s"]
		s.visible = seen and j["on"] and (int(j["i"]) < int(JARS[size]) or j["role"] != null)
		if not s.visible:
			continue
		j["rt"] += dt
		var to := jar_seat(j["i"])
		var hard := false
		if j["role"] != null:
			var q: Dictionary = j["role"].call(j, j["rt"], dt)
			if q.is_empty():
				j["role"] = null
			else:
				to = q["p"]
				hard = q.has("hard")
				if q.get("hide", false):
					s.visible = false
					j["at"] = to
					continue
				j["w"] = q.get("w", j["w"])
		j["at"] = to if hard else j["at"] + (to - j["at"]) * (1.0 - exp(-dt * (10.0 if form != "tower" else 40.0)))
		var off := _place(s, j["at"], 1.0)
		_cut(s, "j%d" % int(j["w"]), off)
		var g: Sprite2D = j["g"]
		g.position = off
		var pulse := 0.82 + 0.18 * sin(clock * 2.0 + float(j["i"]))
		g.modulate = Color(1, 1, 1, pulse * (1.0 + 0.7 * bare))
		if look != null:
			look.spot((Iso.to_screen(j["at"].x, j["at"].y) - Vector2(0, float(j["at"].z) * UP)) / 2.0, 30.0 + 10.0 * bare, 0.55 * pulse)


## Under them all: how heavy he lies on the floor.
func _draw_under() -> void:
	if not seen:
		return
	if form in ["pile", "walk", "wheel", "tower"]:
		var g: float = BIG[size]
		var k := {"pile": 1.0, "walk": 1.05, "wheel": 0.72, "tower": 0.55}[form] as float
		var c := Iso.to_screen(at.x, at.y)
		if heaped > 0.0:
			under.draw_texture_rect(_dark, Rect2(c - Vector2(148, 78) * g * k, Vector2(296, 156) * g * k), false, Color(1, 1, 1, heaped))
	if shade > 0.0:
		_draw_shade()
	if _aimed():
		_draw_ring()
	_draw_dust()
	_draw_ends()
	for r in rats:
		if r.gone or r.pos.z > 2.6 or (form == "pile" and r.role == null) or not r.n.visible:
			continue
		var c := Iso.to_screen(r.pos.x, r.pos.y)
		var k := clampf(1.0 - r.pos.z * 0.22, 0.4, 1.0)
		under.draw_texture_rect(_dark, Rect2(c - Vector2(30, 13) * k, Vector2(60, 26) * k), false, Color(1, 1, 1, 0.75 * k))
	if king != null and not king.gone and king.pos.z < 0.6:
		var c := Iso.to_screen(king.pos.x, king.pos.y)
		under.draw_texture_rect(_dark, Rect2(c - Vector2(26, 12), Vector2(52, 24)), false, Color(1, 1, 1, 0.8))


## The gold ring of whom the hero has in his eye, under him (touch.gd _lock_ring, line for line).
const Touch := preload("res://scripts/touch.gd")


func _aimed() -> bool:
	if m == null or m.dead or m.get("cine") != null or m.mgr == null or m.mgr.main == null or form in ["none", "ring"]:
		return false
	var T = m.mgr.main._touch if m.mgr.main.get("_touch") != null else m.mgr.main.get("touch")
	return T != null and T.get("lock") == m and T.mode != "tap"


func _draw_ring() -> void:
	var R: float = 2.75 * lerpf(0.55, 1.0, float(BIG[size])) if form != "star" else 1.0
	var c := Iso.to_screen(at.x, at.y)
	var n := roundi(R * 16.0) * 4
	var quarter := n / 4
	var lit := roundi(quarter * 0.62)
	var turn := floori(Time.get_ticks_msec() / 100.0)
	for i in n:
		var k := posmod(i - turn, quarter)
		if k >= lit:
			continue
		var a := float(i) / n * TAU
		for w in [[0.09, 0], [0.0, 1 if k == 0 or k == lit - 1 else 2], [-0.06, 2 if k == 0 or k == lit - 1 else 3]]:
			var rr: float = R + float(w[0])
			under.draw_rect(Rect2((c / 2.0 + Vector2(roundf((cos(a) - sin(a)) * 16.0 * rr), roundf((cos(a) + sin(a)) * 8.0 * rr))).floor() * 2.0, Vector2(2, 2)), Touch.RING[int(w[1])])


## Struck from that side: two or three of those there light up, no more.
func struck(way: Vector2) -> void:
	duck = 1.0
	for r in nearest(Vector3(at.x + way.x * 2.4, at.y + way.y * 2.4, 0.8), 3):
		_lit[r.i] = 1.0


## Dust of the floor, thrown up low where he comes down.
func dust(p: Vector2, n: int) -> void:
	for i in n:
		var a := randf() * TAU
		_puffs.append({"p": p + Vector2.from_angle(a) * randf_range(0.3, 1.2), "v": Vector2.from_angle(a) * randf_range(1.2, 3.2), "t": 0.0, "life": randf_range(0.28, 0.5), "r": randf_range(7.0, 15.0), "s": randi() % 97})


const DUST: Array[Color] = [Color("#2a2231"), Color("#463849"), Color("#66525c")]


## The knot's ends, torn: they whip out over the floor and lie there.
func _draw_ends() -> void:
	for q in _ends:
		var u := minf(1.0, float(q["t"]) / 0.5)
		var e := 1.0 - (1.0 - u) * (1.0 - u)
		var z := 2.2 * (1.0 - u) * (1.0 + 1.2 * u)
		var d := Vector2.from_angle(q["a"])
		var o: Vector2 = _crown_c + d * float(q["v"]) * e
		var line := PackedVector2Array()
		for i in 6:
			var v := i / 5.0
			var w: Vector2 = o + d * float(q["l"]) * (v - 0.5) + d.orthogonal() * 0.16 * sin(v * 5.0 + float(q["a"]) + (1.0 - u) * 9.0)
			line.append((Iso.to_screen(w.x, w.y) - Vector2(0, z * UP)).round())
		under.draw_polyline(line, SKIN[0], 6.0)
		under.draw_polyline(line, SKIN[1], 4.0)
		under.draw_polyline(line, SKIN[2], 2.0)


func _draw_dust() -> void:
	for q in _puffs:
		var u: float = q["t"] / q["life"]
		var c := Iso.to_screen(q["p"].x + q["v"].x * u * 0.4, q["p"].y + q["v"].y * u * 0.4) - Vector2(0, 9.0 * u)
		var pts := PackedVector2Array()
		var rr: float = q["r"] * (0.6 + 0.7 * u) * (1.0 - u * u)
		if rr < 2.0:
			continue
		for i in 7:
			var a := i / 7.0 * TAU
			var k := rr * (0.6 + 0.7 * h(int(q["s"]) + i, 3))
			pts.append((c + Vector2(cos(a) * k, sin(a) * k * 0.55)).round())
		under.draw_colored_polygon(pts, DUST[int(q["s"]) % 3])


## The tower's shadow, where it will fall: his own shape, darker as he leans.
func _draw_shade() -> void:
	var d := Vector2(cos(yaw), sin(yaw))
	var n := Vector2(-d.y, d.x)
	var H: float = float(HIGH[size]) * lerpf(0.25, 1.0, shade)
	var w := [1.15, 1.05, 0.95][size] as float
	var a := PackedVector2Array()
	var b := PackedVector2Array()
	for i in 13:
		var q := i / 12.0
		var ww := w * lerpf(1.0, 0.62, q) * (0.9 + 0.2 * h(i, 61)) * (1.0 if i < 12 else 0.45)
		var o := at + d * (H + 0.7) * q
		a.append(Iso.to_screen(o.x + n.x * ww, o.y + n.y * ww))
		b.append(Iso.to_screen(o.x - n.x * ww, o.y - n.y * ww))
	b.reverse()
	a.append_array(b)
	if Signs.on():
		_climbing_shade(d, n, H)
		return
	under.draw_colored_polygon(a, Color(0.03, 0.02, 0.07, 0.3 + 0.34 * shade))


## (seen from far: rat upon rat upon rat, as he is, their paws and tails at its edge, and the little king with his crown at its end: act2/ratking_signs.gd)
const Signs := preload("res://scripts/boss_signs.gd")
func _climbing_shade(d: Vector2, n: Vector2, high: float) -> void:
	var R = load("res://scripts/act2/ratking_signs.gd")
	var w := [1.15, 1.05, 0.95][size] as float
	var way: int = R.way_of(d)
	var rows := ceili((high + 0.7) / 0.4)
	for i in rows:
		var q := float(i) / rows
		for j in 3:
			var o := at + d * (0.4 * i + 0.25 * h(i, j + 70)) + n * ((j - 1) * (w - 0.3) * lerpf(1.0, 0.7, q) + 0.25 * (h(i, j + 80) - 0.5))
			R.lay(under, "rat", posmod(way + [0, 1, -1, 0][int(h(i, j + 90) * 3.99)], 16) * 4 + int(clock * 9.0 + i + j) % 4, Iso.to_screen(o.x, o.y), Color(1, 1, 1, 0.3 + 0.36 * shade))
	var e := at + d * (high + 0.5)
	for s in [-1.0, 0.0, 1.0]:
		var a: Vector2 = e + n * 0.26 * float(s)
		var b: Vector2 = a + d * 0.62 + n * 0.1 * float(s)
		under.draw_colored_polygon(PackedVector2Array([Iso.to_screen(a.x - n.x * 0.13, a.y - n.y * 0.13), Iso.to_screen(b.x, b.y), Iso.to_screen(a.x + n.x * 0.13, a.y + n.y * 0.13)]), Color(0.03, 0.02, 0.07, 0.4 + 0.4 * shade))


## HIS END, five seconds of it. They tear apart in every direction, the tails draw tight, the knot stretches and TEARS; they tumble over, get up, and each runs off its own
## way, to the walls and away; the jars roll and lie there, shining; the little king is thrown up out of it, falls on his back, looks for his crown, and runs after them.
## The crown rolls round once, and lies still. Meanwhile the hall goes to dusk, and only the jars shine: act2/ratking_dusk.gd.
const Dusk := preload("res://scripts/act2/ratking_dusk.gd")
const TEARS := 0.95
const CROWN := Vector2(2.5, 2.3)
## (so long after the tear the little king goes)
const GOES := 3.7


func ends(who) -> void:
	set_meta("outlives", true)
	form = "none"
	thin = 0.0
	bare = 0.0
	shake = 0.0
	shade = 0.0
	squeeze = 0.0
	knot_on = 1.0
	torn_at = clock + TEARS
	var dusk := Dusk.new()
	dusk.heap = self
	add_child(dusk)
	var c := at
	var map = who.mgr.map
	var here: Array = rats.filter(func(r): return not r.gone)
	here.sort_custom(func(a, b): return (Vector2(a.pos.x, a.pos.y) - c).angle() < (Vector2(b.pos.x, b.pos.y) - c).angle())
	var n: int = here.size()
	for i in n:
		var r: Rat = here[i]
		var a := -PI + TAU * (i + 0.5) / n + randf_range(-0.12, 0.12)
		var out := randf_range(1.9, 3.3) * lerpf(0.8, 1.0, float(BIG[size]))
		var way := Vector2.from_angle(a)
		var p0: Vector3 = r.pos
		var fly := randf_range(0.7, 1.7)
		var lies := randf_range(0.1, 1.5)
		var pace := randf_range(4.2, 6.8)
		var bend := randf_range(-0.35, 0.35)
		var S := {"p": c + way * (out + fly), "a": a}
		send(r, func(rat, rt: float, dt: float) -> Dictionary:
			var f := Vector3(way.x, way.y, 0)
			if rt < TEARS:
				# (each its own way; the tails hold)
				var q := smoothstep(0.0, 0.55, rt)
				var e := out * q + 0.12 * maxf(0.0, sin(rt * 13.0 + rat.u * 6.0)) + 0.35 * smoothstep(0.6, TEARS, rt)
				var g := c + way * e
				return {"p": Vector3(lerpf(p0.x, g.x, q), lerpf(p0.y, g.y, q), maxf(0.25, p0.z * (1.0 - q * 1.15))), "f": f, "u": Vector3(0, 0, 1), "pose": "d" if q > 0.5 else "r", "k": 20.0, "most": 18.0, "tied": true}
			var u := rt - TEARS
			if u < 0.4:
				var q := u / 0.4
				var g := c + way * (out + 0.35 + fly * q)
				return {"p": Vector3(g.x, g.y, 0.2 + 2.6 * q * (1.0 - q)), "f": Vector3(way.x, way.y, 0.5 - q).normalized(), "u": Vector3(0, 0, 1), "pose": "f", "k": 40.0, "most": 40.0, "tied": false}
			if u < 0.4 + lies:
				return {"p": Vector3(rat.pos.x, rat.pos.y, 0.05), "f": f, "u": Vector3(0, 0, 1), "pose": "b", "k": 30.0, "tied": false}
			if not rat.has_meta("up"):
				rat.set_meta("up", true)
				S["p"] = Vector2(rat.pos.x, rat.pos.y)
			var v: Vector2 = Vector2.from_angle(a + bend + 0.35 * sin(u * 2.3 + rat.u * 6.0))
			var to: Vector2 = S["p"] + v * pace * dt
			if not _free_at(map, to.x, to.y):
				# (at the wall: into a crack of it, head first)
				rat.gone = true
				return {}
			S["p"] = to
			return {"p": Vector3(to.x, to.y, 0.24), "f": Vector3(v.x, v.y, 0), "u": Vector3(0, 0, 1), "pose": "r", "k": 26.0, "tied": false})
	# (the crown: out before him, or wherever there is floor)
	for w in [CROWN, Vector2(3.2, -0.6), Vector2(-0.6, 3.2), -CROWN]:
		_crown_to = w
		var o: Vector2 = c + w
		if _free_at(map, o.x, o.y) and _free_at(map, o.x + 0.7, o.y + 0.7) and _free_at(map, o.x - 1.0, o.y - 1.0):
			break
	for j in jars:
		if not j["s"].visible:
			j["on"] = false
			continue
		var a: float = float(j["i"]) * 2.4 + 0.5
		var out := randf_range(1.2, 3.2)
		var p0: Vector3 = j["at"]
		var to := c + Vector2.from_angle(a) * out
		if to.distance_to(c + _crown_to) < 1.6:
			# (the crown lies alone)
			to = c - (to - c) * 0.7
		j["rt"] = 0.0
		j["role"] = func(_j2, rt: float, _dt: float) -> Dictionary:
			var q := clampf((rt - 0.3) / 1.3, 0.0, 1.0)
			var e := 1.0 - (1.0 - q) * (1.0 - q)
			return {"p": Vector3(lerpf(p0.x, to.x, e), lerpf(p0.y, to.y, e), maxf(0.16, p0.z * (1.0 - q * q * 2.2))), "hard": true, "w": 4 + (int(a * 3.0) + int(e * 9.0)) % 4}
	# (he, and the crown)
	var k0 := king.pos
	king.rt = 0.0
	crown = _sprite(stands)
	crown.visible = false
	crown.self_modulate = Color(1.35, 1.35, 1.3, 0.88)
	var g := Sprite2D.new()
	g.texture = _glow
	g.material = CanvasItemMaterial.new()
	(g.material as CanvasItemMaterial).blend_mode = CanvasItemMaterial.BLEND_MODE_ADD
	g.scale = Vector2(1.5, 1.0)
	g.modulate = Color(1, 1, 1, 0.8)
	crown.add_child(g)
	_crown_t = -TEARS
	_crown_c = c
	var off := Vector2(0.93, 0.36)
	var sat := c + Vector2(-0.35, 0.5)
	king.role = func(_r, rt: float, _dt: float) -> Dictionary:
		if rt < TEARS:
			return {"p": Vector3(k0.x, k0.y, k0.z + 0.05 * sin(rt * 40.0)), "f": Vector3(0.7, 0.7, 0), "do": "shout", "hard": true}
		var u := rt - TEARS
		if u < 0.7:
			var q := u / 0.7
			return {"p": Vector3(lerpf(k0.x, sat.x, q), lerpf(k0.y, sat.y, q), maxf(0.0, k0.z * (1.0 - q) + 5.2 * q * (1.0 - q))), "f": Vector3(0.7, 0.7, 0), "do": "back", "hard": true}
		if u < 1.15:
			return {"p": Vector3(sat.x, sat.y, 0), "f": Vector3(0.7, 0.7, 0), "do": "back", "hard": true}
		if u < GOES:
			# (up; he looks left; he looks right)
			return {"p": Vector3(sat.x, sat.y, 0), "f": Vector3(0.8, 0.6, 0) if u < 1.9 else (Vector3(0.1, 1.0, 0) if u < 2.8 else Vector3(1.0, 0.1, 0)), "do": "bare", "hard": true, "still": true}
		var v := u - GOES
		var p := sat - off * v * 5.6
		if v > 3.5 or not _free_at(map, p.x, p.y):
			king.gone = true
			return {}
		return {"p": Vector3(p.x, p.y, 0), "f": Vector3(-off.x, -off.y, 0), "do": "bare", "hard": true}


var torn_at := INF
var _crown_t := INF
var _crown_c := Vector2.ZERO
var _crown_to := CROWN


## The knot at its end, and the crown after it.
func _ending(dt: float) -> void:
	if torn_at == INF:
		return
	var left := torn_at - clock
	if left > 0.0:
		knot_k = 1.0 + 0.28 * smoothstep(0.6, 0.0, left)
		knot_kick = maxf(knot_kick, 0.7 * smoothstep(0.7, 0.0, left))
	elif knot_on > 0.5:
		knot_on = 0.0
		if hero != null and is_instance_valid(hero):
			hero.kick(7.0)
		dust(_crown_c, 16)
		for i in 9:
			_ends.append({"a": i * TAU / 9.0 + 0.3, "t": 0.0, "v": 1.4 + 1.3 * h(i, 71), "l": 0.55 + 0.4 * h(i, 72)})
	for q in _ends:
		q["t"] += dt
	if crown == null or not is_instance_valid(crown):
		return
	_crown_t += dt
	if _crown_t < 0.0:
		return
	# (thrown up, down on its rim well out before him, once round in a curl that closes, and flat; its own small light on it)
	crown.visible = true
	var end := _crown_c + _crown_to
	var p: Vector3
	var w := 0
	if _crown_t < 0.75:
		var q := _crown_t / 0.75
		var land := end + Vector2.from_angle(-PI * 0.75) * 1.5
		p = Vector3(lerpf(_crown_c.x, land.x, q), lerpf(_crown_c.y, land.y, q), maxf(0.1, 2.4 * (1.0 - q) + 6.0 * q * (1.0 - q)))
		w = int(_crown_t * 14.0) % 4
	else:
		var u := minf(_crown_t - 0.75, 2.2)
		var e := 1.0 - pow(1.0 - u / 2.2, 2.0)
		var o := end + Vector2.from_angle(-PI * 0.75 + e * TAU * 1.05) * 1.5 * (1.0 - e)
		p = Vector3(o.x, o.y, 0.08 + 0.12 * absf(sin(u * 9.0)) * (1.0 - e))
		w = int(e * 13.0) % 4 if u < 2.2 else 1
	p = _on_floor(p)
	var off := _place(crown, p)
	_cut(crown, "w%d" % w, off)
	if crown.get_child_count() > 0:
		(crown.get_child(0) as Sprite2D).position = off + Vector2(0, -6)
	if look != null:
		look.spot((Iso.to_screen(p.x, p.y) - Vector2(0, 14)) / 2.0, 26.0, 0.7)


var _ends: Array = []


## THE ENTRANCE (boss_cines/ratking.gd; all by the scene's own clock, `scene`): out of the four pipes in the far wall they pour, every third with a lit jar; they crowd,
## they climb, a heap of loose rats; ONE JERK, and the tails are a knot; and last of all, up over the front of it, the little king with the crown.
const PIPES := [Vector3(110.05, 73.2, 1.62), Vector3(114.95, 73.2, 1.62), Vector3(119.85, 73.2, 1.62), Vector3(124.75, 73.2, 1.62)]
const POUR := 0.35
const POURS := 2.1
const CLIMB := 3.35
const TIED := 4.95
const KING_UP := 6.15
var scene := -1.0
var _coming := false


## The hall is empty: all of him is still in the wall.
func waits_in_the_wall() -> void:
	_coming = true
	form = "pile"
	knot_on = 0.0
	heaped = 0.0
	knot_k = 0.0
	settle()
	var by_x: Array = rats.duplicate()
	by_x.shuffle()
	for i in by_x.size():
		var r: Rat = by_x[i]
		var pipe: Vector3 = PIPES[[1, 0, 1, 2, 1, 0, 2, 3][i % 8]]
		var from := POUR + POURS * i / by_x.size()
		var land := Vector2(pipe.x + randf_range(-0.7, 0.7), pipe.y + randf_range(1.2, 2.0))
		var a := i * 2.399
		var crowd := at + Vector2.from_angle(a) * (1.3 + 2.9 * sqrt(fposmod(i * 0.618, 1.0)))
		var way := crowd - land
		var pace := 8.5 + 2.0 * r.u
		var climbs := CLIMB + clampf(pile_seats()[r.slot]["p"].z, 0.0, 2.6) * 0.42 + 0.25 * r.u
		var me := self
		send(r, func(rat, _rt: float, _dt: float) -> Dictionary:
			var u: float = me.scene - from
			if u < 0.0:
				return {"p": pipe, "f": Vector3(0, 1, 0), "hide": true}
			if u < 0.42:
				var q := u / 0.42
				return {"p": Vector3(lerpf(pipe.x, land.x, q), lerpf(pipe.y, land.y, q), lerpf(pipe.z, 0.24, q * q)), "f": Vector3(0, 1.0, 0.3 - 1.4 * q).normalized(), "u": Vector3(0, 0, 1), "pose": "f", "k": 60.0, "most": 90.0, "tied": false}
			var gone := (u - 0.42) * pace
			if gone < way.length():
				var p := land + way.normalized() * gone + way.normalized().orthogonal() * 0.35 * sin(gone * 1.1 + rat.u * 6.0)
				return {"p": Vector3(p.x, p.y, 0.24), "f": Vector3(way.x, way.y, 0).normalized(), "u": Vector3(0, 0, 1), "pose": "r", "k": 30.0, "most": 14.0, "tied": false}
			if me.scene < climbs:
				# (they crowd, and turn about one another)
				var b := a + (me.scene - 2.0) * 1.1 * (1.0 if rat.i % 2 else -1.0)
				var d := crowd.distance_to(me.at)
				var p: Vector2 = me.at + Vector2.from_angle(b) * d
				return {"p": Vector3(p.x, p.y, 0.24), "f": Vector3(-sin(b), cos(b), 0) * (1.0 if rat.i % 2 else -1.0), "u": Vector3(0, 0, 1), "pose": "r", "k": 8.0, "most": 8.0, "tied": false}
			return {})
	for j in jars:
		var r: Rat = by_x[int(j["i"]) * 3 + 1]
		j["role"] = func(_j2, _rt: float, _dt: float) -> Dictionary:
			if r.role == null or r.gone:
				return {}
			return {"p": Vector3(r.pos.x, r.pos.y, r.pos.z + 0.42) + r.f * 0.35, "hard": true, "hide": not r.n.visible}
	king.role = func(_r, _rt: float, _dt: float) -> Dictionary:
		var u: float = scene - (TIED - 1.75)
		var pipe: Vector3 = PIPES[1]
		if u < 0.0:
			return {"p": pipe, "f": Vector3(0, 1, 0), "hide": true}
		if u < 0.45:
			var q := u / 0.45
			return {"p": Vector3(pipe.x, pipe.y + 1.4 * q, lerpf(pipe.z, 0.0, q * q)), "f": Vector3(0, 1, 0), "do": "run", "hard": true}
		# (round the heap to its front, and up it)
		var front := yaw
		var foot := at + Vector2.from_angle(front) * 3.5
		var t := clampf((scene - (TIED - 1.3)) / (TIED + 0.25 - (TIED - 1.3)), 0.0, 1.0)
		if t < 1.0:
			var s0 := Vector2(pipe.x, pipe.y + 1.4)
			var a0 := (s0 - at).angle()
			var b := a0 + angle_difference(a0, front) * smoothstep(0.35, 1.0, t)
			var d := lerpf(s0.distance_to(at), 3.7, smoothstep(0.0, 0.55, t))
			var p := at + Vector2.from_angle(b) * d
			var w := p - Vector2(king.pos.x, king.pos.y)
			return {"p": Vector3(p.x, p.y, 0.0), "f": Vector3(w.x, w.y, 0) if w.length() > 0.01 else Vector3(1, 0, 0), "do": "run", "hard": true}
		var q := clampf((scene - TIED - 0.25) / (KING_UP - TIED - 0.25), 0.0, 1.0)
		if q >= 1.0:
			return {}
		var top := knot_at + Vector3(0, 0, 0.8 * float(KNOT[size]))
		var g := Vector3(lerpf(foot.x, top.x, q), lerpf(foot.y, top.y, q), top.z * (1.0 - pow(1.0 - q, 1.7)) + 0.18 * absf(sin(q * 14.0)))
		return {"p": g, "f": Vector3(-cos(front), -sin(front), 0), "do": "run", "hard": true}


## (every frame of the scene, by its clock)
func comes(t: float) -> void:
	scene = t
	heaped = smoothstep(CLIMB, TIED, t)
	if t >= TIED and knot_on < 0.5:
		knot_on = 1.0
		knot_at = knot_seat()
		knot_kick = 1.0
		dust(at, 14)
	var u := t - TIED + 0.12
	squeeze = smoothstep(0.0, 0.12, u) * (1.0 - smoothstep(0.16, 0.5, u)) if u > 0.0 else 0.0
	knot_k = clampf(smoothstep(0.0, 0.14, t - TIED) * (1.0 + 0.25 * (1.0 - smoothstep(0.1, 0.4, t - TIED))), 0.0, 1.3)


## The scene over, or cut short: he stands as his fight has him.
func came() -> void:
	if not _coming:
		return
	_coming = false
	var cut := scene < KING_UP
	scene = 1e6
	knot_on = 1.0
	knot_k = 1.0
	squeeze = 0.0
	heaped = 1.0
	if cut:
		for r in rats + [king]:
			r.role = null
			r.gone = false
			r.n.visible = true
		for j in jars:
			j["role"] = null
		for r in rats:
			r.pos = _to_world(seat(r.slot, rats.size())["p"])
		king.pos = knot_seat() + Vector3(0, 0, 0.8)


# --- the picture ---

## (while he is fought the picture stands back a little, and leans up as far as he is high)
const VIEW := {"zoom": 0.84, "ease": 2.0, "glide": 2.6, "near": 15.0}
const TOP := 62.0
const FOOT := 128.0
const LEAN := 190.0
var zoom := 1.0
var lean := 0.0


func _camera(dt: float) -> void:
	if m == null or hero == null or not is_instance_valid(hero) or m.get("cine") != null:
		return
	var cam: Camera2D = hero._cam
	if cam == null:
		return
	var on: bool = not m.waits and seen and not (m.dead and m._anim_t > 11.0) and hero.world.distance_to(at) < float(VIEW["near"])
	var want: float = VIEW["zoom"] if on else 1.0
	if not on and zoom == 1.0 and absf(lean) < 0.5:
		return
	zoom += (want - zoom) * (1.0 - exp(-dt * float(VIEW["ease"])))
	if absf(want - zoom) < 0.002:
		zoom = want
	cam.zoom = Vector2(zoom, zoom)
	var H := get_viewport().get_visible_rect().size.y / zoom
	var to := 0.0
	if on:
		var high: float = 60.0 + UP * (float(HIGH[size]) * float(P.get("grow", 1.0)) * (1.0 - float(P.get("lean", 0.0))) if form == "tower" else 3.4 * float(BIG[size]) + 0.8)
		var c := cam.global_position.y + cam.offset.y
		var short: float = (Iso.to_screen(at.x, at.y).y - high) - (c - H / 2.0 + TOP / zoom)
		var room: float = (c + H / 2.0 - FOOT / zoom) - hero.position.y
		to = clampf(short, -minf(LEAN, maxf(0.0, room)), 0.0)
	lean += (to - lean) * (1.0 - exp(-dt * float(VIEW["glide"])))
	cam.offset.y += roundf(lean)
