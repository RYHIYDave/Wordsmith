## WHAT THE PRINCESS'S FLOCK DOES TO THE LAWN (floor 16, PRINCESS_FIGHT, off), and the flock's clock (act3/princess_fight.gd `beat`: it runs on while she is held).
## On the grass, under all that stands: the wind that lies the grass down along the way the arrowhead will come (its open middle is seen); the furrow her lash
## tears; torn turf; the moon's pale light round her once the lamps are out. In the air: feathers; the vines by which the birds hold her train.
## THE LAMPS GO OUT with her finger on her lips, and stay out: the ground, the water and the walls go to the moon's blue, the lamps' light dies. Her end is daylight.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const MOST := 90
const NIGHT := Color(0.50, 0.60, 0.98)
const DAY := Color(1.16, 1.06, 1.02)

var boss = null
## (her birds, and who keeps them, for when she is not there to ask)
var flock: Array = []
var mgr = null
var dark := false
var _k := 0.0
var _day := 0.0
var _ended := -1.0
var _end_at := Vector2.ZERO
var _air: Node2D
var _feathers: Array = []
var _cuts: Array = []
var _laid := {}
var _t := 0.0


func _ready() -> void:
	_air = Air.new()
	_air.of = self
	_air.z_index = 41
	add_child(_air)


static func _e(a: float, b: float, v: float) -> float:
	var u := clampf((v - a) / (b - a), 0.0, 1.0)
	return u * u * (3.0 - 2.0 * u)


func _process(dt: float) -> void:
	_t += dt
	var alive: bool = boss != null and is_instance_valid(boss) and boss.h2 != null and boss.h2.has_method("beat")
	if alive:
		boss.h2.beat(boss, dt)
	elif _ended < 0.0:
		_light(1.0, true)
		# (she is gone without having fallen, made again after the hero's fall: her birds go with her)
		for s in flock:
			if is_instance_valid(s) and is_instance_valid(mgr):
				mgr.take_off(s)
		queue_free()
		return
	if _ended >= 0.0:
		_ended += dt
		_day = _e(1.6, 5.0, _ended)
	_k = move_toward(_k, 1.0 if dark else 0.0, dt * 1.6)
	_light(_k, false)
	for f in _feathers:
		f["t"] += dt
		f["v"] = (f["v"] as Vector2) * (1.0 - 1.9 * dt)
		f["at"] += (f["v"] as Vector2) * dt
		f["vz"] = maxf(-14.0, float(f["vz"]) - 70.0 * dt)
		f["z"] = maxf(0.0, float(f["z"]) + float(f["vz"]) * dt)
		if float(f["z"]) > 0.0:
			f["a"] += dt * float(f["w"])
			f["at"] += Vector2(sin(_t * 3.0 + f["w"]), cos(_t * 2.6 + f["w"])) * 0.12 * dt
	_feathers = _feathers.filter(func(f): return f["t"] < f["long"])
	_cuts = _cuts.filter(func(c): return _t - c["t"] < 5.0)
	queue_redraw()
	_air.queue_redraw()


# --- the light ---

var _lit := -1.0
var _tint := Color.WHITE


func _light(k: float, back: bool) -> void:
	var look = boss.mgr.main.look if boss != null and is_instance_valid(boss) and boss.mgr != null and boss.mgr.main != null else null
	if look == null or not is_instance_valid(look):
		return
	var c := Color.WHITE if back else Color.WHITE.lerp(NIGHT, k * (1.0 - _day)).lerp(DAY, _day * (1.0 if dark else 0.7))
	if c.is_equal_approx(_tint) and not back:
		return
	_tint = c
	for l in [look.back_layer, look.floor_layer, look.flat_layer]:
		if l != null and is_instance_valid(l):
			l.modulate = c
	for q in look._s_node:
		if q != null and is_instance_valid(q) and q is CanvasItem:
			q.modulate = Color(c.r, c.g, c.b, q.modulate.a)
	for g in look._glow_nodes:
		if g != null and is_instance_valid(g):
			if not g.has_meta("lit_a"):
				g.set_meta("lit_a", g.modulate.a)
			g.modulate.a = float(g.get_meta("lit_a")) * (1.0 if back else 1.0 - 0.94 * maxf(k, _day))


func _exit_tree() -> void:
	_light(1.0, true)
	if mgr != null and is_instance_valid(mgr) and mgr.sfx != null:
		mgr.sfx.mix = {}


func ends(at: Vector2) -> void:
	_ended = 0.0
	_end_at = at
	# (one swan's call over her, and all else under it)
	if mgr != null and is_instance_valid(mgr):
		var under: Dictionary = mgr.sfx.mix.duplicate()
		var over: Dictionary = under.duplicate()
		under["*"] = ["pswan_mourn", -6.0]
		mgr.sfx.mix = under
		get_tree().create_timer(2.0).timeout.connect(func() -> void:
			if is_instance_valid(self) and is_instance_valid(mgr):
				mgr.sfx.mix = over)
		get_tree().create_timer(6.5).timeout.connect(func() -> void:
			if is_instance_valid(self) and is_instance_valid(mgr):
				mgr.sfx.mix = {})
	get_tree().create_timer(5.6).timeout.connect(func() -> void:
		if is_instance_valid(self):
			burst(at, 30, 0.7, 26.0))


# --- feathers ---

func burst(at: Vector2, n: int, far: float, long := 2.6) -> void:
	for i in n:
		if _feathers.size() >= MOST:
			_feathers.pop_front()
		var way := Vector2.from_angle(randf() * TAU)
		_feathers.append({"at": at + way * randf() * 0.35 * far, "v": way * far * randf_range(0.6, 3.0), "z": randf_range(4.0, 46.0), "vz": randf_range(10.0, 60.0), "a": randf() * TAU,
			"w": randf_range(-5.0, 5.0), "s": randf_range(4.0, 9.5), "t": 0.0, "long": long * randf_range(0.7, 1.2), "c": randi() % 3})


const FEATHER := [Color("#fbfcff"), Color("#dde5f1"), Color("#b0b9d6"), Color("#d9dfa8"), Color("#bcc98a")]


class Air extends Node2D:
	var of

	func _draw() -> void:
		var F = of
		for f in F._feathers:
			var p: Vector2 = Iso.to_screen(f["at"].x, f["at"].y) - Vector2(0, f["z"])
			var u := Vector2.from_angle(f["a"]) * Vector2(1.0, 0.7)
			var v := Vector2(-u.y, u.x) * 0.26
			var s: float = f["s"]
			if int(f["c"]) >= 3:
				# (a blade of grass, torn off: long, thin, bent)
				var g: Color = Color(FEATHER[f["c"]], 1.0 - F._e(float(f["long"]) - 0.4, float(f["long"]), f["t"]))
				draw_polyline(PackedVector2Array([p - u * s, p + v * s * 0.7, p + u * s]), g, 2.0)
				continue
			var a: float = 1.0 - F._e(float(f["long"]) - 0.6, float(f["long"]), f["t"])
			var c: Color = FEATHER[f["c"]]
			draw_colored_polygon(PackedVector2Array([p - u * s, p + (v - u * 0.3) * s, p + (u * 0.7 + v * 0.8) * s, p + u * s, p + (u * 0.4 - v * 0.8) * s, p - (u * 0.35 + v * 0.7) * s]), Color(c, a))
			draw_line(p - u * s * 1.3, p + u * s * 0.6, Color(0.45, 0.48, 0.70, a), 1.0)
		_holds()

	## Her lash, let hang: from her hand down and far behind her through the grass, leaves by twos.
	func _lash(m, w: Vector2) -> void:
		var h: float = 2.0 * m.h2.hang
		var hand: Vector2 = Iso.to_screen(m.world.x, m.world.y) - Vector2(0, h + 52.0)
		var pts := PackedVector2Array()
		for i in 22:
			var u := i / 21.0
			var q: Vector2 = m.world - w * (0.25 + 4.3 * u) + w.orthogonal() * 0.38 * sin(u * 6.0 + of._t * 4.0) * u
			var g: Vector2 = Iso.to_screen(q.x, q.y) - Vector2(0, 0.35 * h * (1.0 - u))
			pts.append(Vector2(g.x, lerpf(hand.y, g.y, 1.0 - pow(1.0 - minf(1.0, u * 1.9), 1.8))) if u > 0.0 else hand)
		draw_polyline(pts, Color("#14102a"), 7.0)
		draw_polyline(pts, Color("#6f8a44"), 3.0)
		for i in range(1, 21):
			var d := (pts[i + 1] - pts[i - 1]).normalized()
			var n := d.orthogonal()
			for e in [1.0, -1.0]:
				var a: Vector2 = pts[i] + n * 2.0 * e
				var l := 12.0 + 3.0 * sin(i * 2.1 + e)
				var tip: Vector2 = a + (n * e * 0.85 + d * 0.5) * l
				draw_colored_polygon(PackedVector2Array([a, a.lerp(tip, 0.45) + d * 4.0, tip, a.lerp(tip, 0.45) - d * 3.5]), Color("#0f3a42") if e > 0.0 else Color("#2a7a3a"))
				draw_line(a, a.lerp(tip, 0.8), Color("#98d050"), 1.0)

	## The vines by which each bird of them has hold of her train.
	func _holds() -> void:
		var m = of.boss
		if m == null or not is_instance_valid(m) or m.dead or not m.h2.has_method("haul_place") or m.h2.plan != "carry" or m.h2.hang < 1.0:
			return
		var w: Vector2 = m.h2._carry["way"]
		_lash(m, w)
		var top: Vector2 = Iso.to_screen(m.world.x, m.world.y) - Vector2(0, 2.0 * m.h2.hang + 112.0)
		var along: Vector2 = Iso.to_screen(w.x, w.y).normalized()
		for s in m.h2.birds():
			if s.h2.doing != "haul" or s.h2.t < 0.7:
				continue
			var bill: Vector2 = Iso.to_screen(s.world.x, s.world.y) - Vector2(0, 2.0 * s.h2.high - 22.0) + Iso.to_screen(s.face.x, s.face.y).normalized() * 16.0
			var q := clampf((bill - top).dot(along) / 90.0, -1.0, 1.0)
			var to := top + along * 34.0 * q + Vector2(0, 6.0 * absf(q))
			var pts := PackedVector2Array()
			for i in 9:
				var u := i / 8.0
				pts.append(bill.lerp(to, u) + Vector2(0, 9.0 * sin(PI * u)))
			draw_polyline(pts, Color("#1c1636"), 4.0)
			draw_polyline(pts, Color("#5f7a3e"), 2.0)
			for i in [2, 4, 6]:
				var n := (pts[i + 1] - pts[i - 1]).normalized().orthogonal() * (5.0 if i % 4 == 2 else -5.0)
				draw_colored_polygon(PackedVector2Array([pts[i], pts[i] + n + Vector2(3, 0), pts[i] + n * 1.7, pts[i] + n - Vector2(3, 0)]), Color("#2f8a3c"))


# --- on the grass ---

func furrow(at: Vector2) -> void:
	if _cuts.is_empty() or (_cuts[-1]["at"] as Vector2).distance_to(at) > 0.24:
		_cuts.append({"at": at, "t": _t, "s": randf()})


func _draw() -> void:
	# THE MOON on her and on him, once the lamps are out
	if _k > 0.05 and boss != null and is_instance_valid(boss) and _day < 0.95:
		var a := _k * (1.0 - _day)
		for q in ([[boss.world, 1.0]] if not (boss.h2._id() == "princess:gone") else []) + [[boss.mgr.hero.world, 0.75]]:
			var p: Vector2 = Iso.to_screen(q[0].x, q[0].y)
			draw_set_transform(p, 0.0, Vector2(1.0, 0.5))
			for r in 12:
				draw_circle(Vector2.ZERO, (30.0 + 13.0 * r) * float(q[1]), Color(0.72, 0.84, 1.0, 0.021 * a))
		draw_set_transform(Vector2.ZERO)
	# THE FURROW her lash tears: dark earth, its lit lip, sods; it closes again
	for c in _cuts:
		var age: float = _t - c["t"]
		var k := 1.0 - _e(3.4, 5.0, age)
		var p: Vector2 = Iso.to_screen(c["at"].x, c["at"].y)
		var s: float = c["s"]
		p += Vector2(5.0 * s - 2.5, 4.0 * fmod(s * 7.0, 1.0) - 2.0)
		if s < 0.16:
			continue
		draw_colored_polygon(PackedVector2Array([p + Vector2(-9.0 - 8.0 * s, 1), p + Vector2(-3, -3.0 - 4.0 * s), p + Vector2(9.0 + 6.0 * fmod(s * 5.0, 1.0), -1), p + Vector2(4, 3.0 + 3.0 * s)]), Color(0.07, 0.055, 0.10, 0.9 * k))
		draw_line(p + Vector2(-9.0 - 8.0 * s, 1), p + Vector2(-3, -3.0 - 4.0 * s), Color(0.36, 0.50, 0.27, 0.9 * k), 2.0)
		draw_rect(Rect2(p + Vector2(8.0 * s - 12.0, 5.0 + 3.0 * s), Vector2(4, 3)), Color(0.17, 0.30, 0.16, k))
	_wind()


## THE WIND ahead of the arrowhead: along two broad bands the grass lies down, the way it will come; the lane between them stands as it stood.
func _wind() -> void:
	if boss == null or not is_instance_valid(boss) or boss.dead or boss.h2.plan != "arrow" or boss.h2._arrow.is_empty():
		_laid = {}
		return
	var A: Dictionary = boss.h2._arrow
	var since: float = boss.h2.plan_t - float(A["t"])
	if since > 2.4:
		return
	var w: Vector2 = A["way"]
	var side := w.orthogonal()
	if _laid.is_empty():
		# (a few long sheaves, no two alike in length or bend, thicker toward the lane's edge: that is where one looks for it)
		var L: Array = []
		var map = boss.mgr.map
		for i in 46:
			var u := -9.0 + 22.0 * (float(i / 2) + randf() * 0.9) / 23.0
			var v := lerpf(1.15, 6.6, pow(randf(), 1.5)) * (1.0 if i % 2 == 0 else -1.0)
			var q: Vector2 = A["o"] + w * u + side * v
			if map.walk[clampi(floori(q.y), 0, map.h - 1) * map.w + clampi(floori(q.x), 0, map.w - 1)] == 1:
				L.append({"p": Iso.to_screen(q.x, q.y), "u": u + absf(v) * -0.8, "long": randf_range(72.0, 144.0), "bend": randf_range(10.0, 30.0) * (1.0 if v > 0.0 else -1.0), "wide": randf_range(13.0, 21.0), "ph": randf() * TAU})
		_laid = {"l": L, "way": Iso.to_screen(w.x, w.y).normalized()}
	var head := -10.0 + since / 0.8 * 24.0
	var gone := 1.0 - _e(1.5, 2.4, since)
	var way: Vector2 = _laid["way"]
	# (torn blades and feathers run along with the wave)
	if since < 0.75 and _t - _tore > 0.028:
		_tore = _t
		for e in [1.0, -1.0]:
			var q: Vector2 = A["o"] + w * (head - randf_range(1.0, 4.0)) + side * e * lerpf(1.2, 6.4, randf())
			if _feathers.size() < MOST and head > -8.0 and head < 13.0:
				_feathers.append({"at": q, "v": w * randf_range(9.0, 15.0), "z": randf_range(3.0, 20.0), "vz": randf_range(20.0, 60.0), "a": Iso.to_screen(w.x, w.y).angle() + randf_range(-0.5, 0.5),
					"w": randf_range(-3.0, 3.0), "s": randf_range(8.0, 15.0), "t": 0.0, "long": randf_range(0.9, 1.6), "c": [3, 4, 3, 4, 0][randi() % 5]})
	_pts = PackedVector2Array()
	_cols = PackedColorArray()
	_tris = PackedInt32Array()
	for b in _laid["l"]:
		var k := _e(0.0, 5.0, head - float(b["u"])) * gone
		if k > 0.02:
			_sheaf(b, way, k)
	if not _tris.is_empty():
		RenderingServer.canvas_item_add_triangle_array(get_canvas_item(), _tris, _pts, _cols)


var _tore := 0.0
var _pts := PackedVector2Array()
var _cols := PackedColorArray()
var _tris := PackedInt32Array()


## (the sheaf's blades from side to side: on today's dark lawn; on her own, in the morning: the grass's own tones, a little under them and a little over)
const DARK := [Color(0.05, 0.10, 0.09), Color(0.13, 0.21, 0.13), Color(0.33, 0.44, 0.25), Color(0.20, 0.30, 0.17), Color(0.05, 0.10, 0.09)]
const GOLD := [Color(0.35, 0.43, 0.29), Color(0.43, 0.51, 0.32), Color(0.69, 0.75, 0.49), Color(0.55, 0.62, 0.38), Color(0.38, 0.46, 0.30)]


## One sheaf of long grass, pressed over by the wind (`k`): five blades out of one root, bending together, the shade under them and the pale side of two of them.
func _sheaf(b: Dictionary, way: Vector2, k: float) -> void:
	var n := Vector2(-way.y, way.x) * Vector2(1.0, 0.6)
	var tremble := 1.0 + 0.10 * sin(_t * 17.0 + float(b["ph"]))
	for j in [-2, 2, -1, 1, 0]:
		var L: float = float(b["long"]) * (1.0 - 0.13 * absf(j)) * (0.25 + 0.75 * k)
		var tone: Color = (GOLD if boss.h2.by_day() else DARK)[j + 2]
		tone.a = 0.92 * k
		for i in 8:
			var u := i / 7.0
			var p: Vector2 = b["p"] + way * L * u + n * (float(b["bend"]) * u * u * tremble + j * float(b["wide"]) * 0.42 * sin(u * 2.2)) - Vector2(0, 11.0 * sin(u * PI) * (1.0 - 0.55 * k))
			var h: float = float(b["wide"]) * 0.24 * (1.0 - u) * (0.45 + 1.4 * u) + 0.2
			var at := _pts.size()
			_pts.append_array([p - n * h, p + n * h])
			_cols.append_array([tone, tone])
			if i > 0:
				_tris.append_array([at - 2, at - 1, at, at - 1, at + 1, at])
