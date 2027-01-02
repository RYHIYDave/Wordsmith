## WHAT THE SALT FLAT'S THREE DO TO THE WATER AND THE SALT: a node of its own for each, drawn in whole dots, gone when it is done.
##   splash     water up in tongues, some long, some short, broken dots in the sky's colours, and down again; never a white line round it
##   shards     splinters of salt flung along the floor in a fan, turning as they go, and lying a moment where they fell
##   jump       the water leaping in a ring from a blow on it: a low torn crown that runs out
##   crack      the crust broken in a star where something heavy came down
##   wake       the V a young worm draws behind it, just under: two broad dark troughs, one line of light along the sunlit one
extends Node2D

const DROPS: Array[Color] = [Color("#b093b4"), Color("#dcc3cc"), Color("#f6e6dc"), Color("#fffdf6"), Color("#ecb888")]
const SALT: Array[Color] = [Color("#6b5988"), Color("#a894ac"), Color("#e6d6d4"), Color("#fffdf6")]
## (no more dots than these in one of them: each is drawn anew every frame, and a phone has thirty of them at once)
const DOTS := 58
var what := "splash"
var t := 0.0
var size := 30.0
var way := Vector2.RIGHT
var dur := 0.8
var P: Array = []
## (the wake: where it has been, newest first; whether it is still being drawn on)
var trail: Array = []
var on := true
## (when it was last drawn on; when it last shrank: what lies still leaves none behind it)
var fed := 0.0
var shrunk := 0.0


static func make(kind: String, at: Vector2, reach: float, to := Vector2.RIGHT, seed_ := 0):
	var n = load("res://scripts/saltfolk/salt_fx.gd").new()
	n.what = kind
	n.position = at.round()
	n.size = reach
	n.way = to
	var r := RandomNumberGenerator.new()
	r.seed = seed_ if seed_ else randi()
	match kind:
		"splash":
			n.dur = 0.85
			var far := []
			for i in 9:
				far.append([r.randf_range(0.0, TAU), r.randf_range(0.35, 1.0)])
			for i in mini(DOTS, int(reach * 2.6)):
				var g: Array = far[r.randi() % 9]
				var v := pow(r.randf(), 0.7)
				n.P.append([g[0] + r.randf_range(-0.18, 0.18), float(g[1]) * (0.35 + 0.65 * v), float(g[1]) * v * 9.0 * sqrt(reach / 30.0), 5 if v < 0.2 else (4 if v < 0.45 else (3 if v < 0.8 else 2)), DROPS[r.randi() % 5]])
		"jump":
			n.dur = 0.75
			for i in mini(DOTS, int(reach * 2.2)):
				var a := r.randf_range(0.0, TAU)
				n.P.append([a, r.randf_range(0.82, 1.05), r.randf_range(0.2, 1.0) * (0.6 + 0.4 * sin(a * 5.0 + r.randf())), 4 if r.randf() < 0.25 else (3 if r.randf() < 0.6 else 2), DROPS[r.randi() % 5]])
		"shards":
			n.dur = 1.5
			for i in 26:
				var a: float = to.angle() + (r.randf() + r.randf() - 1.0) * 1.15
				n.P.append([a, r.randf_range(0.3, 1.0), r.randf_range(20.0, 130.0), r.randf_range(3.0, 11.0), SALT[r.randi() % 4], r.randf_range(-9.0, 9.0)])
		"crack":
			n.dur = 1.8
			for i in 9:
				var a := (i + r.randf() * 0.7) * TAU / 9.0
				var L := PackedVector2Array([Vector2.ZERO])
				var p := Vector2.ZERO
				for k in 5:
					a += r.randf_range(-0.45, 0.45)
					p += Vector2.from_angle(a) * Vector2(1.0, 0.5) * reach * r.randf_range(0.12, 0.26)
					L.append(p.round())
				n.P.append(L)
	return n


func _process(dt: float) -> void:
	t += dt
	if what == "wake" and not trail.is_empty() and on and get_viewport_rect().size.x > 0.0:
		var c := get_viewport().get_camera_2d()
		if c != null:
			var d: Vector2 = (trail[0] as Vector2) - c.get_screen_center_position()
			visible = absf(d.x) < 900.0 and absf(d.y) < 560.0
	if what == "wake":
		if t - fed > 0.3:
			on = false
		if t - shrunk > 0.07 and trail.size() > 3:
			shrunk = t
			trail.pop_back()
		while trail.size() > 26 or (not on and not trail.is_empty() and t > 0.0):
			trail.pop_back()
			if not on:
				break
		if not on and trail.size() < 2:
			queue_free()
	elif t > dur:
		queue_free()
	queue_redraw()


## (the wake drawn on to a place on the picture)
func reach_to(at: Vector2) -> void:
	fed = t
	if trail.is_empty() or (trail[0] as Vector2).distance_to(at) > 3.0:
		trail.push_front(at)


func _sq(p: Vector2, w: int, c: Color) -> void:
	draw_rect(Rect2(p.round(), Vector2(w, w)), c)


func _draw() -> void:
	match what:
		"splash":
			for q in P:
				var up: float = float(q[2]) * 34.0 * t - 330.0 * t * t
				if up < 0.0:
					continue
				var r: float = size * float(q[1]) * minf(1.0, 0.35 + t * 2.2)
				_sq(Vector2(cos(q[0]) * r, sin(q[0]) * r * 0.5 - up), q[3], q[4])
		"jump":
			var k := t / dur
			for q in P:
				var up: float = float(q[2]) * size * (5.2 * t - 11.0 * t * t)
				if up < 0.0:
					continue
				var r: float = size * (0.3 + 0.9 * (1.0 - pow(1.0 - k, 2.0))) * float(q[1])
				_sq(Vector2(cos(q[0]) * r, sin(q[0]) * r * 0.5 - up), q[3], q[4])
		"shards":
			var fade := clampf((dur - t) / 0.4, 0.0, 1.0)
			for q in P:
				var land: float = (float(q[2]) + sqrt(float(q[2]) * float(q[2]) + 4.0 * 330.0 * 8.0)) / 660.0
				var s := minf(t, land)
				var r: float = size * float(q[1]) * (1.0 - pow(1.0 - minf(1.0, s / 0.3), 2.0))
				var up: float = maxf(0.0, 8.0 + float(q[2]) * s - 330.0 * s * s)
				var p := Vector2(cos(q[0]) * r, sin(q[0]) * r * 0.5 - up)
				var a: float = float(q[0]) + float(q[5]) * s
				var d := Vector2(cos(a), sin(a) * (0.5 if t > land else 0.9))
				var n := int(float(q[3]))
				for i in n:
					_sq(p + d * i, 1 if i > n * 0.7 else (3 if n > 7 else 2), Color(q[4] if i < n * 0.6 else SALT[3], fade))
		"crack":
			var a := clampf((dur - t) / 0.7, 0.0, 1.0)
			for L in P:
				var m := mini(L.size(), 2 + int(t * 60.0))
				if m >= 2:
					draw_polyline((L as PackedVector2Array).slice(0, m), Color(0.17, 0.11, 0.3, a), 3.0)
					var o := PackedVector2Array()
					for p in (L as PackedVector2Array).slice(0, m):
						o.append(p - Vector2(0, 2))
					draw_polyline(o, Color(0.98, 0.93, 0.9, a), 1.0)
		"wake":
			var n := trail.size()
			if n < 4:
				return
			for s in [-1.0, 1.0]:
				var out := PackedVector2Array()
				var mid := PackedVector2Array()
				for i in n:
					var a: Vector2 = trail[maxi(0, i - 1)]
					var b: Vector2 = trail[mini(n - 1, i + 1)]
					var f: Vector2 = (a - b) * Vector2(1.0, 2.0)
					var side: Vector2 = Vector2(-f.y, f.x).normalized() * Vector2(1.0, 0.5) * s
					var w: float = 9.0 + i * 1.9 + sin(i * 0.9 + t * 7.0) * 1.2
					out.append((trail[i] as Vector2) + side * w)
					mid.append((trail[i] as Vector2) + side * w * 0.3)
				for i in range(1, n):
					var fade := (1.0 - float(i) / n) * 0.8
					var c := Color(0.13, 0.08, 0.27, fade)
					draw_primitive(PackedVector2Array([out[i - 1], out[i], mid[i], mid[i - 1]]), PackedColorArray([c, c, c, c]), PackedVector2Array())
				# (the light: along the arm the sun is on, one line of it, torn)
				if (s > 0.0) == _sunlit():
					for i in range(1, n):
						if (i * 7 + int(t * 10.0)) % 9 < 7:
							draw_line(out[i - 1].round(), out[i].round(), Color(1.0, 0.86, 0.74, (1.0 - float(i) / n) * 0.95), 2.0)


## (whether its left arm, as drawn, is the one toward the light, up and to the left)
func _sunlit() -> bool:
	var f: Vector2 = (trail[0] as Vector2) - (trail[-1] as Vector2)
	return Vector2(-f.y, f.x).dot(Vector2(-0.5, -0.85)) > 0.0
