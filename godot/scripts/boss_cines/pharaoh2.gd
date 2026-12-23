## THE PHARAOH'S ENTRANCE (pharaoh2.gd come_in begins it), for boss_cine.gd: ONE OF THE KINGS OF STONE IS HE. Behind PHARAOH2_INTRO, off:
## `--pharaoh2intro=1`.
## From the laying of his floor on he stands in his dark hall as an old statue, on a low plinth, one of a row of five (`stand`).
##   A stone falls out, high in the wall: one shaft of sun. It wanders over the floor, up his plinth, over the flail, the crook, his breast: where it
##   has touched him the grey is gold and linen. On his face it stays. For a breath nothing. HIS EYES OPEN; dust runs off him; he pulls his foot out
##   of the plinth, and his first step breaks the floor. The other four, only stone, fall to dust with it.
## IT TOUCHES NOBODY and nothing of it is left: he stands where his step set him, the sun is the fight's own, at its first place.
## On the game's own retry, and met again on the same floor, he stands there awake.
extends RefCounted

static var PHARAOH2_INTRO := false

const Iso := preload("res://scripts/iso.gd")
const FPS := 30.0

## THE TIMES (seconds): the stone falls; the light on the floor, at his plinth, on his face; his eyes; (his moves, from his eyes: src/art/pharaoh2_moves.ts
## `wake`) his foot out of the plinth, his foot down, his stand; the fight.
const FALLS := 0.75
const LIGHT := 0.95
const FEET := 2.75
const FACE := 4.75
const EYES := 5.75
const FROM := 4.0 / FPS
const FOOT := EYES + 36.0 / FPS - FROM
const STEP := EYES + 50.0 / FPS - FROM
const STANDS := EYES + 88.0 / FPS - FROM
const OVER := STANDS + 0.35

const ENTRANCE := {
	"switch": "PHARAOH2_INTRO",
	"no_roar": true, "no_line": true, "no_ring": true, "no_shadow": true,
	"walk": {"to": "mark", "until": 1.5},
	"cam": "cam",
	"long": OVER,
	"breath": 0.8,
	"zoom": 0.90,
	"beats": [
		{"t": 0.0, "do": "own", "fn": "begun"},
		{"t": FALLS - 0.45, "do": "own", "fn": "grinds"},
		{"t": FALLS, "do": "own", "fn": "falls"},
		{"t": FEET, "do": "own", "fn": "climbs"},
		{"t": EYES, "do": "own", "fn": "eyes"},
		{"t": EYES + 0.35, "do": "own", "fn": "growls"},
		{"t": FOOT, "do": "own", "fn": "foot"},
		{"t": STEP, "do": "own", "fn": "step"},
		{"t": STEP - 0.8, "do": "name", "secs": 3.6, "at": 0.8},
	],
}


static func scene_of(m):
	return m.get_meta("king_scene") if m != null and is_instance_valid(m) and m.has_meta("king_scene") and is_instance_valid(m.get_meta("king_scene")) else null


## THE STATUES SET UP, as his floor is laid (pharaoh2.gd begun_in); he himself is drawn as one till the light has been on him.
static func stand(K) -> void:
	var sc := Scene.new()
	sc.K = K
	K.boss.set_meta("king_scene", sc)
	K.scene = sc
	K.add_child(sc)


static func _low(c, name: String, db: float, pitch: float) -> void:
	var sfx = c.m.mgr.sfx
	sfx.play(name, db)
	if sfx.last_player != null:
		sfx.last_player.pitch_scale = pitch


static func begun(c, _b) -> void:
	var sc = scene_of(c.m)
	if sc != null:
		sc.c = c
	_low(c, "breeze", -4.0, 0.6)


## (stone on stone, high up)
static func grinds(c, _b) -> void:
	_low(c, "slab_quake", -13.0, 0.6)


static func falls(c, _b) -> void:
	scene_of(c.m).stone_falls()
	_low(c, "slab_quake", -8.0, 1.25)


static func climbs(c, _b) -> void:
	_low(c, "choir_rise", -8.0, 0.8)


static func eyes(c, _b) -> void:
	scene_of(c.m).wakes()
	_low(c, "colossus_ward_ping", -3.0, 0.7)


## HIS VOICE, a growl of stone: a roar of the game's run slow, under it a slab dragged.
static func growls(c, _b) -> void:
	_low(c, "palimpsest_roar", -3.0, 0.5)
	_low(c, "colossus_tentacle_drag", -4.0, 0.55)


static func foot(c, _b) -> void:
	scene_of(c.m).foot_out()
	_low(c, "shatter", -5.0, 0.6)
	_low(c, "slab_quake", -4.0, 0.8)


static func step(c, _b) -> void:
	scene_of(c.m).stamps()
	_low(c, "slam", 2.0, 0.75)
	_low(c, "golem_hammer", 0.0, 0.7)
	_low(c, "slab_quake", 1.0, 0.7)


## Where the hero stands for it: a few steps in from the way in, to the left, clear of the row.
static func mark(c) -> Vector2:
	var K = scene_of(c.m).K
	return K.at + Vector2(0.6, 6.9)


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / (b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


## THE CAMERA: the row of them and the hero, whole; in on him as the light climbs; back before his foot comes down.
static func cam(c, V: Vector2) -> Dictionary:
	var sc = scene_of(c.m)
	var k := minf(V.x / 1266.0, V.y / 585.0)
	var t: float = c.t
	var at := Vector2(-40, -128)
	var z := 0.90
	var b := _e(FEET + 0.2, FACE + 0.2, t)
	at = at.lerp(Vector2(0, -196), b)
	z = lerpf(z, 1.62, b)
	b = _e(EYES + 0.3, FOOT + 0.1, t)
	at = at.lerp(Vector2(-20, -128), b)
	z = lerpf(z, 0.92, b)
	return {"at": sc.foot0 + at, "zoom": z * k}


class Scene:
	extends Node2D
	var K
	var c = null
	var foot0 := Vector2.ZERO
	var over := false
	var _others: Array = []
	var _sheet: Texture2D
	var _pics: Array
	var _mat: ShaderMaterial
	var _hole: Node2D
	var _beam: MeshInstance2D
	var _beam_mat: ShaderMaterial
	var _block: Node2D
	var _flow: Node2D
	var _eyes: Node2D
	var _eyes_t := -1.0
	var _gone := -1.0
	var _fell := -1.0
	## where the light goes over him, dots from his foot: his plinth, the flail, the crook, his breast, his face; how wide it is there
	const WAY := [[0, 14, 74], [-34, -28, 66], [-46, -92, 64], [-58, -150, 58], [20, -70, 62], [112, -60, 62], [128, -170, 62], [128, -258, 66], [66, -150, 62], [-20, -160, 74], [8, -212, 68], [0, -248, 66]]
	## (the others of the row, from him, tiles; how much of the light reaches them)
	const ROW := [[3.3, 0.68], [-3.3, 0.68], [6.3, 0.54], [-6.3, 0.54]]
	const HOLE := Vector3(-6.5, 5.6, 7.0)

	func _ready() -> void:
		foot0 = K.seen(K.kp).round()
		K.play("wake", 0, 0.0)
		_sheet = K._pic("m_wake")
		_pics = K._moves["wake"]["sides"]["0"]
		_mat = K._body_mat
		_mat.set_shader_parameter("foot", foot0)
		_mat.set_shader_parameter("stone", Vector3(1.0, 0.74, 1.0))
		_mat.set_shader_parameter("discs", 0)
		_mat.set_shader_parameter("beam", Vector3.ZERO)
		for r in ROW:
			var p: Vector2 = K.kp + Vector2(float(r[0]), -float(r[0]))
			var n := Node2D.new()
			var o: Vector2 = K.seen(p).round()
			n.position = Vector2(o.x, (K.at.x + K.at.y + p.x + p.y) * Iso.HH)
			n.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			var m: ShaderMaterial = K._ink().duplicate()
			m.set_shader_parameter("foot", o)
			m.set_shader_parameter("stone", Vector3(1.0, float(r[1]), 1.0))
			n.material = m
			var s := Node2D.new()
			s.position = o
			s.material = K._shade_mat
			s.draw.connect(func() -> void:
				s.draw_set_transform_matrix(Transform2D(Vector2(1.0, 0.0), Vector2(-0.62, 0.17), Vector2.ZERO))
				_statue(s, 0.0))
			K.P.flats.add_child(s)
			n.draw.connect(func() -> void: _statue(n, o.y - n.position.y))
			K.P.stands.add_child(n)
			_others.append({"n": n, "s": s, "m": m, "p": p, "off": o.y - n.position.y, "at": randf() * 0.25})
		K._walls.modulate = Color(0.55, 0.52, 0.66)

	func _statue(n: Node2D, dy: float) -> void:
		var F: Array = _pics[0]
		for i in range(0, F.size(), 6):
			n.draw_texture_rect_region(_sheet, Rect2(F[i + 4], F[i + 5] + dy, F[i + 2], F[i + 3]), Rect2(F[i], F[i + 1], F[i + 2], F[i + 3]))

	## How dark the hall is for it: 1 till he steps, then the room as the fight has it.
	func dark() -> float:
		if c == null:
			return 1.0
		return 1.0 - smoothstep(0.0, 0.5, c.t - STEP)

	func _over(p: Vector2, d: float) -> Node2D:
		var n := Node2D.new()
		n.position = Vector2(0, (K.at.x + K.at.y + p.x + p.y + d) * Iso.HH)
		K.P.stands.add_child(n)
		return n

	## THE STONE OUT OF THE WALL, and the day behind it.
	func stone_falls() -> void:
		_fell = 0.0
		var h: Vector2 = K.seen(Vector2(HOLE.x, HOLE.y), HOLE.z)
		_hole = _over(Vector2(HOLE.x, HOLE.y), 0.0)
		var o := h - _hole.position
		_hole.draw.connect(func() -> void:
			# (its bed in the wall, a course of blocks caught by the light, and the day)
			for e in [[-40, 4, 26, 13, 0.20], [-15, -21, 27, 12, 0.26], [15, -30, 26, 12, 0.17], [17, 1, 24, 13, 0.24], [-13, 17, 28, 12, 0.32], [-42, -12, 24, 13, 0.13]]:
				var q := _para(o + Vector2(e[0], e[1]), e[2], e[3])
				_hole.draw_colored_polygon(q, Color(0.95, 0.66, 0.42).darkened(1.0 - float(e[4])))
			_hole.draw_colored_polygon(_para(o + Vector2(-13, -7), 28, 22), Color("#ffdf8c"))
			_hole.draw_colored_polygon(_para(o + Vector2(-8, -5), 21, 15), Color("#fffbe2")))
		_beam = MeshInstance2D.new()
		_beam_mat = ShaderMaterial.new()
		_beam_mat.shader = Shader.new()
		_beam_mat.shader.code = K.SHAFT
		_beam.material = _beam_mat
		var hold := _over(Vector2(3.4, 3.4), 0.0)
		hold.add_child(_beam)
		_block = _over(Vector2(HOLE.x + 1.2, HOLE.y), 0.4)
		_block.draw.connect(_draw_block)

	func _para(p: Vector2, w: float, h: float) -> PackedVector2Array:
		# (a face of the left wall: its courses run down to the left)
		return PackedVector2Array([p, p + Vector2(w, -w * 0.5), p + Vector2(w, h - w * 0.5), p + Vector2(0, h)])

	func _draw_block() -> void:
		var u := clampf(_fell / 0.42, 0.0, 1.0)
		if u >= 1.0:
			return
		var p: Vector2 = K.seen(Vector2(HOLE.x + 1.2 * u, HOLE.y), HOLE.z * (1.0 - u * u)) - _block.position
		var a := Transform2D(u * 2.6, p.round())
		var g := PackedVector2Array([Vector2(-15, -4), Vector2(-3, -13), Vector2(15, -8), Vector2(14, 8), Vector2(1, 14), Vector2(-13, 8)])
		_block.draw_colored_polygon(a * g, Color("#241a36"))
		_block.draw_colored_polygon(a * PackedVector2Array([g[0], g[1], g[2], Vector2(1, 0)]), Color("#c99a68"))
		_block.draw_colored_polygon(a * PackedVector2Array([Vector2(1, 0), g[2], g[3], g[4]]), Color("#7a5750"))

	func wakes() -> void:
		_eyes_t = 0.0
		K._pace = 1.0
		K.ct = FROM
		_mat.set_shader_parameter("stone", Vector3.ZERO)
		_eyes = _over(K.kp, 0.2)
		_eyes.draw.connect(_draw_eyes)
		_flow = _over(K.kp, 0.3)
		_flow.draw.connect(_draw_flow)
		for i in 5:
			K.burst(K.kp + Vector2(randf_range(-0.5, 0.5), randf_range(-0.5, 0.5)), 3.0 + i * 0.6, 7, ["#8f86a0", "#b7ab9e"][i % 2], 70.0)

	## (the eye of gold catches fire, and the coal in the other hollow)
	func _draw_eyes() -> void:
		var t := _eyes_t
		if t > 0.42:
			return
		var o := foot0 - _eyes.position
		for e in [Vector2(-9, -249), Vector2(9, -249)]:
			var k := roundf(9.0 * sin(clampf(t / 0.42, 0.0, 1.0) * PI))
			var p: Vector2 = (o + e).round()
			_eyes.draw_rect(Rect2(p - Vector2(k * 1.6, 0), Vector2(k * 3.2 + 1, 1)), Color("#ff9ab4"))
			_eyes.draw_rect(Rect2(p - Vector2(0, k * 0.7), Vector2(1, k * 1.4 + 1)), Color("#ff9ab4"))
			_eyes.draw_rect(Rect2(p - Vector2(2, 1), Vector2(5, 3)), Color("#fff3c4"))

	## (old dust off his head, his shoulders, his arms: it runs down him and is gone before the floor)
	func _draw_flow() -> void:
		var t := _eyes_t
		var o := foot0 - _flow.position
		for i in 150:
			var h := func(k: int) -> float: return fposmod(sin(i * 12.9898 + k * 78.233) * 43758.5453, 1.0)
			var u: float = (t - float(h.call(0)) * 1.1) / (0.45 + 0.4 * float(h.call(1)))
			if u <= 0.0 or u >= 1.0:
				continue
			var x: float = lerpf(-78.0, 74.0, h.call(2))
			var top: float = -268.0 if absf(x) < 26.0 else -214.0 + absf(x) * 0.35
			var p := (o + Vector2(x + 5.0 * sin(u * 5.0 + i), top + 8.0 + 150.0 * u * u + 24.0 * u)).snapped(Vector2(1, 1))
			var s := 2.0 + 2.0 * float(h.call(3))
			_flow.draw_rect(Rect2(p, Vector2(s, s * (1.0 + 1.6 * u)).round()), Color([0.62, 0.45, 0.76][i % 3], [0.56, 0.40, 0.66][i % 3], [0.60, 0.52, 0.56][i % 3], 0.9 * (1.0 - u)))

	func foot_out() -> void:
		K.P.hero.kick(3.0)
		K.dust(K.before(0.6, 1.4, 0), 1.7, 14, Color(0.50, 0.44, 0.42))
		K.burst(K.before(0.6, 1.4, 0), 0.6, 20, "#a58a72", 170.0)

	## HIS FIRST STEP: the floor breaks under it, the stone kings fall, the way out is shut, and the sun stands in the room.
	func stamps() -> void:
		var f: Vector2 = K.before(0.8, 2.35, 0)
		K.P.hero.kick(9.0)
		K._floor_pic("floor_slam_0", f, 11.0, 0.4, 3.2)
		K.dust(f, 2.6, 26)
		K.dust(f, 1.4, 14, Color(0.50, 0.44, 0.42))
		K.burst(f, 0.3, 26, "#6f7ad0", 230.0)
		K._rattle_all(0.5)
		_gone = 0.0
		for e in _others:
			K._then(0.10 + float(e["at"]), func() -> void:
				K.dust(e["p"], 2.0, 18, Color(0.42, 0.38, 0.46))
				for z in [1.0, 2.6, 4.4]:
					K.burst(e["p"] + Vector2(0.5, 0.5), z, 10, "#8f86a0", 110.0)
				K.say("break_bone", -6.0))
		K._then(0.35, func() -> void: K._shut_in())

	## Where the light is now: {on him: whether; p: dots from his foot, or a place of the room; r}
	func _light() -> Dictionary:
		var t: float = c.t if c != null else -1.0
		if t < LIGHT:
			return {}
		if t < FEET:
			var u := (t - LIGHT) / (FEET - LIGHT)
			var a := Vector2(-2.4, 6.2)
			var w := a.lerp(K.kp + Vector2(0.9, 0.9), smoothstep(0.0, 1.0, u)) + Vector2(1.0, -1.0) * 2.3 * sin(u * TAU * 0.92) * (1.0 - u * u)
			return {"on": false, "p": w, "r": 1.15 * minf(1.0, (t - LIGHT) / 0.12)}
		var v := clampf((t - FEET) / (FACE - FEET), 0.0, 1.0) * (WAY.size() - 1)
		var i := mini(int(v), WAY.size() - 2)
		var A: Array = WAY[i]
		var B: Array = WAY[i + 1]
		return {"on": true, "u": v, "p": Vector2(A[0], A[1]).lerp(Vector2(B[0], B[1]), v - i), "r": lerpf(A[2], B[2], v - i)}

	func _process(dt: float) -> void:
		if K == null or not is_instance_valid(K) or K.P == null:
			return
		if _fell >= 0.0:
			var was := _fell
			_fell += dt
			_block.queue_redraw()
			if was < 0.42 and _fell >= 0.42:
				var w := Vector2(HOLE.x + 1.2, HOLE.y)
				K.dust(w, 1.4, 14, Color(0.50, 0.44, 0.42))
				K.burst(w, 0.3, 22, "#a58a72", 170.0)
				K.say("break_pottery", -4.0)
				K.say("slam", -6.0)
				K.P.hero.kick(2.5)
		if _eyes_t >= 0.0:
			_eyes_t += dt
			_eyes.queue_redraw()
			_flow.queue_redraw()
		if _gone >= 0.0:
			_gone += dt
			for e in _others:
				var u := clampf((_gone - 0.10 - float(e["at"])) / 0.55, 0.0, 1.0)
				e["m"].set_shader_parameter("fade", u)
				e["m"].set_shader_parameter("falls", u)
				e["s"].visible = u < 0.3
				e["n"].visible = u < 1.0
		_shine()

	func _shine() -> void:
		var L := _light()
		var d := dark()
		K._walls.modulate = Color(0.55, 0.52, 0.66).lerp(Color.WHITE, 1.0 - d)
		for m in [K.P._ground_mat, K.P._front_mat]:
			m.set_shader_parameter("hall", Vector4(K.at.x, K.at.y, 1.0, 0.55 * d))
			if not L.is_empty() and d > 0.0:
				var w: Vector2 = K.at + (K.kp if L["on"] else L["p"])
				m.set_shader_parameter("sun", Vector4(w.x, w.y, lerpf(K.sun_r, 1.0, d) if L["on"] else maxf(0.05, L["r"]), 0.0))
			elif c == null or c.t < LIGHT:
				m.set_shader_parameter("sun", Vector4.ZERO)
		if _hole != null and c != null:
			_hole.modulate.a = 1.0 - smoothstep(OVER - 0.6, OVER - 0.05, c.t)
		if L.is_empty():
			return
		var to: Vector2 = foot0 + L["p"] if L["on"] else K.seen(L["p"])
		if _eyes_t < 0.0:
			var D := PackedVector3Array()
			if L["on"]:
				# (what it has touched stays gold; and from his face down the last of the grey goes by itself)
				var more := 1.0 + 0.7 * smoothstep(FACE - 0.1, EYES - 0.15, c.t)
				for i in WAY.size():
					if float(L["u"]) >= float(i) - 0.001:
						D.append(Vector3(WAY[i][0], WAY[i][1], WAY[i][2] * more))
				D.append(Vector3(L["p"].x, L["p"].y, float(L["r"])))
			var n := D.size()
			D.resize(14)
			_mat.set_shader_parameter("disc", D)
			_mat.set_shader_parameter("discs", n)
			_mat.set_shader_parameter("beam", Vector3(L["p"].x, L["p"].y, float(L["r"]) * 1.08) if L["on"] else Vector3.ZERO)
		var h: Vector2 = K.seen(Vector2(HOLE.x, HOLE.y), HOLE.z)
		var hold: Node2D = _beam.get_parent()
		var rx: float = float(L["r"]) * (1.0 if L["on"] else 45.25)
		var ry: float = float(L["r"]) * (0.7 if L["on"] else 22.6)
		var V := PackedVector2Array()
		var uv := PackedVector2Array()
		var side := (to - h).normalized().orthogonal()
		for i in 29:
			var x := -1.0 + 2.0 * i / 28.0
			var deep := sqrt(maxf(0.0, 1.0 - x * x))
			V.append(to + (Vector2(x * rx, deep * ry) if not L["on"] else -side * x * rx * 0.8 + side.orthogonal() * -deep * ry * 0.5) - hold.position)
			uv.append(Vector2(x, 0.5 if L["on"] else 0.0))
			V.append(h - side * x * 11.0 - hold.position)
			uv.append(Vector2(x, 0.25 if L["on"] else 0.62))
		var arr := []
		arr.resize(Mesh.ARRAY_MAX)
		arr[Mesh.ARRAY_VERTEX] = V
		arr[Mesh.ARRAY_TEX_UV] = uv
		var mesh := ArrayMesh.new()
		mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLE_STRIP, arr)
		_beam.mesh = mesh
		_beam_mat.set_shader_parameter("strong", snappedf(1.5 * (1.0 - smoothstep(FOOT - 0.25, FOOT + 0.35, c.t)), 0.25))

	## ALL OF IT GONE: the fight's own room again.
	func clear() -> void:
		over = true
		for e in _others:
			e["n"].queue_free()
			e["s"].queue_free()
		for n in [_hole, _block, _flow, _eyes, _beam.get_parent() if _beam != null else null]:
			if n != null and is_instance_valid(n):
				n.queue_free()
		K._walls.modulate = Color.WHITE
		_mat.set_shader_parameter("stone", Vector3.ZERO)
		for m in [K.P._ground_mat, K.P._front_mat]:
			m.set_shader_parameter("hall", Vector4(K.at.x, K.at.y, 1.0, 0.0))
		K._told["lit"] = 0
		queue_free()
