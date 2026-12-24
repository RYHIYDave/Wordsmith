## THE SHEETS HIS FIRE IS MADE OF (and what else runs along a line and stands up out of it): laid along a path over the floor, a mesh that stands, leans, curls and falls over,
## in the heroes' own fire's colours. (Their burn map is a blade's, seventy dots high: drawn out to his size it was cloth. So its tongues are ws_fire.gdshader's, in dots of the game's size.) Pieces of it stand among the figures.
extends RefCounted

const M := preload("res://scripts/act3/ws_anew_mats.gd")
const B := preload("res://scripts/act3/ws_anew_base.gd")
## (how far up the sheet each row of corners lies: past 1 only its tongues come)
const V := [0.0, 0.14, 0.34, 0.58, 0.8, 1.0, 1.25]
const COLS := {"fire": "blaze", "foul": "foul"}
static var _mats := {}


static func _mat(name: String) -> ShaderMaterial:
	if not _mats.has(name):
		var m := ShaderMaterial.new()
		m.shader = load("res://scripts/act3/ws_fire.gdshader")
		m.set_shader_parameter("row", (M.TONES[COLS[name]] as Array).map(func(c): var q := Color(c); return Vector4(q.r, q.g, q.b, 1.0)))
		_mats[name] = m
	return _mats[name]


const PIECE := 4


## `pts` canvas, close together; for each point its `age` (0 new, 1 gone; under 0 nothing there yet), how `high` it stands there, how far it has fallen over (radians); `lean` the way
## it falls (canvas); `u0` its seed.
static func lay(S, name: String, pts: PackedVector2Array, age: PackedFloat32Array, high: PackedFloat32Array, fall: PackedFloat32Array, lean: Vector2, u0: float, wave := 0.0, dy := 0.0) -> void:
	var n := pts.size()
	if n < 2:
		return
	var p: Dictionary = S.p
	var home = p.get("fx_sails")
	if home == null or not is_instance_valid(home):
		home = Node2D.new()
		home.y_sort_enabled = true
		S.P.stands.add_child(home)
		p["fx_sails"] = home
		p["sails"] = []
	var pool: Array = p["sails"]
	var long := PackedFloat32Array([0.0])
	for i in range(1, n):
		long.append(long[-1] + pts[i].distance_to(pts[i - 1]))
	var i0 := 0
	while i0 < n - 1:
		var i1 := mini(n - 1, i0 + PIECE)
		var alive := false
		for i in range(i0, i1 + 1):
			if age[i] >= 0.0 and age[i] < 1.0 and high[i] > 1.0:
				alive = true
		if alive:
			var foot := 0.0
			for i in range(i0, i1 + 1):
				foot = maxf(foot, pts[i].y)
			var v := PackedVector2Array()
			var c := PackedColorArray()
			var uv := PackedVector2Array()
			var ix := PackedInt32Array()
			for i in range(i0, i1 + 1):
				var q := pts[i] - Vector2(0, foot + dy)
				var was := 0.0
				var bend := Vector2.ZERO
				for j in V.size():
					var d: float = V[j] - was
					was = V[j]
					var a: float = fall[i] * pow(minf(V[j], 1.2), 1.3)
					bend += (Vector2(0, -cos(a)) + lean * sin(a)) * d * high[i]
					v.append(q + bend)
					c.append(Color(clampf(age[i], 0.0, 1.0) if age[i] >= 0.0 else 1.0, fposmod(u0, 1.0), high[i] / 256.0, 1.0))
					uv.append(Vector2(long[i], V[j]))
			var k := V.size()
			for i in i1 - i0:
				for j in k - 1:
					var a := i * k + j
					ix.append_array([a, a + 1, a + k, a + 1, a + k + 1, a + k])
			var m: Node2D
			if S.n_sails < pool.size():
				m = pool[S.n_sails]
			else:
				m = Node2D.new()
				home.add_child(m)
				pool.append(m)
			S.n_sails += 1
			m.visible = true
			m.material = _mat(name)
			m.position = Vector2(0, foot + dy)
			var it := m.get_canvas_item()
			RenderingServer.canvas_item_clear(it)
			RenderingServer.canvas_item_add_triangle_array(it, ix, v, c, uv)
		i0 = i1


## A SHEET OF FIRE THAT IS LIT ALONG ITS WAY, stands up, runs, and breaks over: `born` when each of its points is lit; `life` seconds; `high`, the same everywhere but by its own `seed`:
## larger here, smaller there. False once all of it is gone.
static func burn(S, name: String, pts: PackedVector2Array, born: PackedFloat32Array, t: float, life: float, high: float, lean: Vector2, seed: float, dy := 0.0) -> bool:
	var age := PackedFloat32Array()
	var hs := PackedFloat32Array()
	var fall := PackedFloat32Array()
	var any := false
	for i in pts.size():
		var s := t - born[i]
		var u := s / life
		age.append(u * 0.96 + 0.02 if s >= 0.0 else -1.0)
		any = any or u < 1.0
		var up := minf(1.0, s / 0.1) * (1.0 + 0.25 * maxf(0.0, 1.0 - absf(s - 0.12) / 0.12))
		hs.append(high * up * (0.62 + 0.55 * _n(i * 0.21 + seed)) * (1.0 - 0.35 * u * u) * minf(1.0, 0.06 + minf(i, pts.size() - 1 - i) * 0.3))
		fall.append(1.7 * smoothstep(0.22, 0.95, u + 0.16 * (_n(i * 0.5 + seed + 7.0) - 0.5)))
	lay(S, name, pts, age, hs, fall, lean, seed * 0.37, 7.0, dy)
	return any


## The same fire once it lies low and goes on burning: `k` how much of it is left.
static func smoulder(S, name: String, pts: PackedVector2Array, t: float, high: float, k: float, seed: float, dy := 0.0) -> void:
	if k <= 0.02:
		return
	var age := PackedFloat32Array()
	var hs := PackedFloat32Array()
	var fall := PackedFloat32Array()
	for i in pts.size():
		var w := _n(i * 0.42 + seed + t * 0.7)
		age.append(0.2 + 0.32 * _n(i * 0.6 - t * 2.6 + seed) + 0.3 * (1.0 - k))
		hs.append(high * (0.25 + 1.05 * w) * minf(1.0, k * 1.6) * minf(1.0, 0.06 + minf(i, pts.size() - 1 - i) * 0.32))
		fall.append(0.35 * sin(t * 3.1 + i * 0.5 + seed))
	lay(S, name, pts, age, hs, fall, Vector2(1, 0), seed * 0.37, 4.0, dy)


## (a smooth random run along a line)
static func _n(x: float) -> float:
	var i := floorf(x)
	var f := x - i
	f = f * f * (3.0 - 2.0 * f)
	return lerpf(B.hh(i, 41.0), B.hh(i + 1.0, 41.0), f)


## A path from `a` to `b` (canvas), a point every dozen dots, wandering by `bow`.
static func path(a: Vector2, b: Vector2, bow: float, seed: float) -> PackedVector2Array:
	var n := maxi(3, roundi(a.distance_to(b) / 12.0))
	var side := (b - a).orthogonal().normalized()
	var q := PackedVector2Array()
	for i in n + 1:
		var u := float(i) / n
		q.append(a.lerp(b, u) + side * Vector2(1.0, 0.6) * bow * (sin(PI * u) * (B.hh(seed, 5.0) - 0.5) * 2.0 + 0.5 * (_n(i * 0.7 + seed) - 0.5)))
	return q


## The points of `pts` laid again a dozen dots apart.
static func even(pts: PackedVector2Array) -> PackedVector2Array:
	var q := PackedVector2Array([pts[0]])
	var left := 12.0
	for i in range(1, pts.size()):
		var a := pts[i - 1]
		var d := a.distance_to(pts[i])
		var s := left
		while s <= d:
			q.append(a.lerp(pts[i], s / d))
			s += 12.0
		left = s - d
	return q


## When each point is lit, the fire running from the first at `pace` dots a second, `from` on.
static func lit(pts: PackedVector2Array, from: float, pace: float) -> PackedFloat32Array:
	var r := PackedFloat32Array()
	var L := 0.0
	for i in pts.size():
		if i > 0:
			L += pts[i].distance_to(pts[i - 1])
		r.append(from + L / pace)
	return r
