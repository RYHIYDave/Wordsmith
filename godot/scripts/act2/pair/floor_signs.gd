## WHERE THE SCRAPER AND QUILL WILL STRIKE, SAID BY THEIR FLOOR (duet.gd `signs`: its ground, how far on it is, and of what). They cut and sew, and their floor is their cloth: it puckers in folds of whole
## stones, its joints pop open like stitches, it dimples under a point, a thread gathers it, the shade of a net or of a sheet lies down on it. No line round anything and no patch: take the two and the hero away
## and one sees something happening to the floor. Pink goes into the thing itself (the light in an opening joint, the thread, the edge of a blade), gold in the last quarter.
##   The stones: room_signs.gd, on this yard's setts. What is no stone (threads, shades, the gap) is drawn here, flat on the ground.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const Room := preload("res://scripts/room_signs.gd")
const PINK := Color("ff4f8a")
const GOLD := Color("ffd25e")
const DARK := Color(0.07, 0.03, 0.18)
const BLACK := Color("100d28")

var duet
var mute := false       # (a check wants the yard without them)
var _room = null
var _now: Array = []
var _t := 0.0
var _crumbs: Array = [] # [where, how high, how fast, way, age, colour]
var _open := 0.0        # how far the rip's joints have popped


static func heat(k: float) -> Color:
	return PINK.lerp(GOLD, clampf((k - 0.74) / 0.18, 0.0, 1.0))


static func h(a: int, b: int) -> float:
	return fposmod(sin(a * 12.9898 + b * 78.233) * 43758.5453, 1.0)


func px(w: Vector2, up := 0.0) -> Vector2:
	return Iso.to_screen(w.x, w.y) - Vector2(0.0, up)


## (a check, while the game stands still)
func bare(on: bool) -> void:
	mute = on
	visible = not on
	if _room != null:
		_room.visible = not on


func _process(dt: float) -> void:
	_t += dt
	for c in _crumbs:
		c[4] += dt
		c[1] = maxf(0.0, float(c[1]) + float(c[2]) * dt)
		c[2] = float(c[2]) - 420.0 * dt
		c[0] += (c[3] as Vector2) * dt * (1.0 if float(c[1]) > 0.0 else 0.2)
	_crumbs = _crumbs.filter(func(c): return float(c[4]) < 0.6)
	_now = [] if mute else duet.signs()
	if not _now.is_empty() and _room == null:
		_room = Room.of(duet.mgr.perils, "setts")
		_over_the_shades.call_deferred()
	var rips := false
	for i in _now.size():
		var q: Array = _now[i]
		_stones(q, i, dt)
		rips = rips or q[3]["id"] == "rip"
	if not rips:
		_open = 0.0
	queue_redraw()


## Over the long shades of those who fight (the sun is low here: a shade of theirs would put out the light in a joint), under whoever stands.
func _over_the_shades() -> void:
	var place: Node = duet.mgr.perils.get_parent()
	var on: Node = duet.mgr.stands
	while on != null and on.get_parent() != place:
		on = on.get_parent()
	if on == null or _room == null:
		return
	for n in [_room, self]:
		if n.get_parent() != place:
			n.get_parent().remove_child(n)
			place.add_child(n)
		place.move_child(n, on.get_index() - (1 if n.get_index() < on.get_index() else 0))


func _throw(at: Vector2, k: float) -> void:
	_crumbs.append([at, 1.0, randf_range(50.0, 120.0), Vector2.from_angle(randf() * TAU) * randf_range(0.2, 0.9), 0.0, heat(k) if randf() < 0.35 else [Color("4e2e3a"), Color("8c7488"), Color("cec4ca")][randi() % 3]])


## What the setts do.
func _stones(q: Array, i: int, dt: float) -> void:
	if _room == null:
		return
	var k: float = q[1]
	var D: Dictionary = q[3]
	var o: Vector2 = D["o"]
	var u: Vector2 = D.get("u", Vector2.RIGHT)
	match D["id"]:
		"lance":
			# (folds of whole stones run ahead of him to where he will stop, dust out of the joints)
			var a: float = D["from"]
			var b: float = D["to"]
			_room.stones("lance", {"kind": Room.BOX, "at": o, "way": u, "size": [a, b, D["half"]], "from": o + u * a, "run": [0.0, b - a]}, 0.45 + 0.55 * k, {"sink": -4.0, "hop": 13.0 + 7.0 * k, "tilt": 6.0, "open": 0.034 + 0.01 * k, "wave": 2.4, "warm": 2.0 - 0.9 * k, "dust": 130.0})
		"rip":
			var a: float = D["from"]
			var b: float = D["to"]
			_room.stones("rip", {"kind": Room.BOX, "at": o, "way": u, "size": [a, b, D["half"]], "from": o + u * a, "run": [0.0, b - a]}, 0.35 + 0.65 * k, {"sink": -1.5, "hop": 5.0 + 5.0 * k, "tilt": 6.0 + 3.0 * k, "open": 0.018 + 0.014 * k, "beat": 15.0, "warm": 1.5 - 0.5 * k, "dust": 40.0})
			var was := _open
			_open = maxf(_open, minf(1.0, k * 1.7))
			for j in range(int(was * 24.0), int(_open * 24.0)):
				for n in 5:
					_throw(o + u * lerpf(a, b, (j + randf()) / 24.0) + u.orthogonal() * randf_range(-0.2, 0.2), k)
		"snip", "jab", "stab", "pin":
			# (the floor gives under what will come down on it, as cloth does under a point: deepest in the middle)
			var a: Vector2 = D.get("a", o)
			var b: Vector2 = D.get("b", o)
			var r: float = D["r"]
			var how := {"sink": 3.0 + 6.0 * k, "hop": 2.0 + 3.0 * k, "tilt": 6.0 + 6.0 * k, "open": 0.018 + 0.006 * k, "beat": 15.0, "warm": 1.5 - 0.6 * k, "dust": 14.0}
			if a.distance_to(b) < 0.1:
				_room.stones(D["id"], {"kind": Room.DISC, "at": o, "size": [r + 0.26], "from": o, "run": [0.0, r * 2.2]}, 0.35 + 0.65 * k, how)
			else:
				var w := (b - a).normalized()
				_room.stones(D["id"], {"kind": Room.BOX, "at": a, "way": w, "size": [-r * 0.85, a.distance_to(b) + r * 0.85, r], "from": a.lerp(b, 0.5), "run": [0.0, a.distance_to(b) * 1.6]}, 0.35 + 0.65 * k, how)
		"toss":
			var a: float = D["from"]
			var b: float = D["to"]
			_room.stones("toss", {"kind": Room.BOX, "at": o, "way": u, "size": [a, b, D["half"]], "from": o + u * a, "run": [0.0, b - a]}, 0.3 + 0.7 * k, {"sink": 2.0, "hop": 5.0 + 6.0 * k, "tilt": 6.0, "open": 0.022 + 0.013 * k, "wave": 3.2, "warm": 1.6 - 0.5 * k, "dust": 60.0})
		"hem":
			if D["first"]:
				# (her thread gathers the stones between its loops)
				var b: float = D["to"]
				_room.stones("hem", {"kind": Room.BOX, "at": o, "way": u, "size": [D["from"], b, D["r"]], "from": o, "run": [0.0, b]}, 0.4 + 0.6 * k, {"sink": -3.0 - 3.0 * k, "hop": 2.0, "tilt": 7.0, "open": 0.013, "beat": 8.0, "warm": 1.0, "dust": 12.0})
		"loop":
			_room.stones("loop", {"kind": Room.BOX, "at": o, "way": u, "size": [-0.1, float(D["to"]) + 0.12, float(D["half"]) * 1.15], "from": D["mid"], "run": [0.0, 3.0]}, 0.35 + 0.65 * k, {"sink": -2.0 - 5.0 * k, "hop": 2.0 + 3.0 * k, "tilt": 8.0, "open": 0.014, "beat": 11.0, "warm": 1.4, "dust": 26.0})
		"swing":
			# (it runs over the fan from the side her swing comes from)
			var far: float = D["r"]
			_room.stones("swing", {"kind": Room.FAN, "at": o, "way": u, "size": [0.0, far + 0.1, 1.55], "from": o - u.orthogonal() * far, "run": [0.0, far * 2.0]}, 0.45 + 0.55 * k, {"sink": 1.0, "hop": 5.0 + 6.0 * k, "tilt": 6.0, "open": 0.016 + 0.011 * k, "wave": 2.6, "warm": 1.5 - 0.5 * k, "dust": 50.0})
		"whirl":
			var r: float = D["r"]
			_room.stones("whirl", {"kind": Room.DISC, "at": o, "size": [r], "from": o, "run": [0.0, r]}, 0.35 + 0.65 * k, {"sink": -1.0, "hop": 5.0 + 6.0 * k, "tilt": 7.0, "open": 0.018 + 0.011 * k, "wave": 3.4, "warm": 1.4 - 0.4 * k, "dust": 80.0})
		"net":
			_room.stones("net%d" % i, {"kind": Room.BOX, "at": o, "way": u, "size": [D["from"], D["to"], D["half"]], "from": o, "run": [0.0, D["to"]]}, k, {"sink": 1.5, "hop": 1.5, "tilt": 2.0, "open": 0.004 + 0.011 * k, "beat": 9.0, "warm": 1.2, "dust": 14.0})
		"sheet":
			_room.stones("sheet", {"kind": Room.DISC, "at": o, "size": [D["r"]], "from": o, "run": [0.0, float(D["r"]) * 2.0]}, 0.2 + 0.8 * k, {"sink": 1.5 + 2.0 * k, "hop": 2.0, "tilt": 3.0, "open": 0.011 + 0.013 * k, "beat": 10.0, "warm": 1.5 - 0.4 * k, "dust": 26.0})


# --- threads, shades and the gap ---

func _draw() -> void:
	for i in _now.size():
		var q: Array = _now[i]
		var k: float = q[1]
		var D: Dictionary = q[3]
		match D["id"]:
			"rip":
				_gap(D, k)
			"hem":
				_loops(D, k)
			"loop":
				_slack(D, k)
			"net":
				_mesh(D, k, i)
			"sheet":
				_sheet(D, k)
			"toss":
				_gliding(D, k)
			"snip":
				_shears(D["o"], D["u"], D["l"], k, 1.0)
			"stab", "pin":
				_needle(D, k)
			"jab":
				_needle(D, k)
			"swing":
				_sweep(D, k)
			"whirl":
				_flung(D, k)
	if not _crumbs.is_empty():
		for c in _crumbs:
			draw_rect(Rect2(px(c[0], c[1]).round(), Vector2(3, 3) if h(int(float(c[2]) * 0.0) + int((c[3] as Vector2).x * 91.0), 2) > 0.5 else Vector2(2, 2)), c[5])


func _tris(P: PackedVector2Array, col: Color) -> void:
	if P.size() > 2 and Geometry2D.triangulate_polygon(P).size() > 0:
		draw_colored_polygon(P, col)


## THE RIP: the joints pop one after another, and a jagged gap a hand wide stands open behind them, dark, the light a little way down in it; the ends of the broken stitches stick out on both sides.
func _gap(D: Dictionary, k: float) -> void:
	var o: Vector2 = D["o"]
	var u: Vector2 = D["u"]
	var l := u.orthogonal()
	var a: float = D["from"]
	var b: float = D["to"]
	var n := maxi(6, int((b - a) / 0.24))
	var gone := _open * n
	var P := PackedVector2Array()
	var Q := PackedVector2Array()
	var lit := PackedVector2Array()
	var LC := PackedColorArray()
	var ends := PackedVector2Array()
	for j in n + 1:
		var w := clampf((gone - j) / 2.5, 0.0, 1.0) * (0.13 + 0.09 * h(j, 71)) * minf(1.0, minf(j, n - j) * 0.6 + 0.15)
		var at := o + u * lerpf(a, b, float(j) / n) + l * ((h(j, 72) - 0.5) * 0.34)
		# (it goes from joint to joint: now along a stone, now across it)
		var step := u * (0.1 if j % 2 else -0.06)
		P.append(px(at + l * w + step))
		Q.append(px(at - l * w - step * 0.7))
		if w > 0.03:
			lit.append_array(PackedVector2Array([px(at - l * w * 0.3) + Vector2(-4, 1), px(at + u * 0.16 - l * w * 0.3) + Vector2(1, 1)]))
			LC.append(Color(heat(k), 0.55 + 0.45 * h(j, 73)))
			for s in [1.0, -1.0]:
				if h(j, 74 + int(s)) > 0.35:
					var e: Vector2 = at + l * w * s
					var tip: Vector2 = e + l * s * (0.13 + 0.16 * h(j, 76)) + u * (h(j, 77) - 0.5) * 0.3
					ends.append_array(PackedVector2Array([px(e), px(tip, 3.0 + 6.0 * h(j, 78))]))
	for j in n:
		if P[j].distance_to(Q[j]) > 2.0 or P[j + 1].distance_to(Q[j + 1]) > 2.0:
			_tris(PackedVector2Array([P[j], P[j + 1], Q[j + 1], Q[j]]), Color("140c20"))
	if lit.size() > 1:
		draw_multiline_colors(lit, LC, 3.0)
	if ends.size() > 1:
		draw_multiline(ends, BLACK, 3.0)
		var up := PackedVector2Array()
		for p in ends:
			up.append(p - Vector2(0, 1))
		draw_multiline(up, Color("8a86ac"), 1.0)


## HER THREAD: one thread, dropped in slack loops over the way she will sew, no two alike; it draws tight as she comes, and glows.
func _loops(D: Dictionary, _k: float) -> void:
	if not D["first"]:
		return
	var o: Vector2 = D["o"]
	var u: Vector2 = D["u"]
	var l := u.orthogonal()
	var a: float = D["from"] + 0.2
	var b: float = D["to"]
	var r: float = D["r"]
	var B := PackedVector2Array()
	var C := PackedColorArray()
	var was := Vector2.INF
	var an := 0.0
	# (it lies where it fell: told by the ground, not by her; by its own length, `x` tiles)
	var x := a
	while x < b:
		var g := x + o.dot(u)
		var n := int(floorf(g / 0.9))
		var e := smoothstep(0.0, 1.0, fposmod(g / 0.9, 1.0))
		# how far on it is just here: she sews toward it at her pace
		var k := clampf(1.0 - (x - a - r) / 2.9, 0.1, 1.0)
		var tight := 1.0 - 0.72 * k * k
		var wide := lerpf(h(n, 81), h(n + 1, 81), e) * 0.75 + 0.45
		var lean := lerpf(h(n, 82), h(n + 1, 82), e) - 0.5
		var fast := 7.0 + 6.0 * lerpf(h(n, 83), h(n + 1, 83), e)
		an += fast * 0.05
		var p := px(o + u * (x + (0.36 * wide * sin(an) + 0.1 * sin(an * 0.37)) * tight) + l * (cos(an) * wide * r * tight + lean * r * 0.9 * tight))
		if was != Vector2.INF:
			B.append(was)
			B.append(p)
			C.append(Color(heat(k), 0.25 + 0.75 * smoothstep(0.1, 0.5, k)))
		was = p
		x += 0.05
	if B.size() < 2:
		return
	var low := PackedVector2Array()
	var lit := PackedVector2Array()
	for p in B:
		low.append(p + Vector2(1, 3))
		lit.append(p - Vector2(0, 1))
	draw_multiline(low, Color(DARK, 0.45), 4.0)
	draw_multiline(B, BLACK, 4.0)
	draw_multiline_colors(lit, C, 2.0)


## THE LOOP she is about to pull tight: her thread lies over the stones it gathers (the same as duet.gd lays it down).
func _slack(D: Dictionary, k: float) -> void:
	var a: Vector2 = D["a"]
	var b: Vector2 = D["b"]
	var out: Vector2 = (D["u"] as Vector2) * float(D["to"]) * clampf(k * 0.7 / 0.25, 0.0, 1.0)
	var P := PackedVector2Array()
	for j in 25:
		var x := j / 24.0
		P.append(px(a.lerp(b, x) + out * pow(maxf(0.0, sin(PI * x)), 0.6) * (1.0 + 0.06 * sin(x * 17.0)), 2.0 + 2.0 * sin(_t * 17.0 + j)))
	var low := P.duplicate()
	for j in low.size():
		low[j] += Vector2(1, 4)
	draw_polyline(low, Color(DARK, 0.5), 5.0)
	draw_polyline(P, BLACK, 5.0)
	draw_polyline(P, Color(heat(k), 0.4 + 0.6 * smoothstep(0.0, 0.5, k)), 3.0)


## THE NET'S SHADE: its mesh, wide and faint while it hangs high, small and dark as it comes; torn at its rim. Its knots catch the light.
func _mesh(D: Dictionary, k: float, salt: int) -> void:
	var o: Vector2 = D["o"]
	var u: Vector2 = D["u"]
	var l := u.orthogonal()
	var a: float = D["from"]
	var b: float = D["to"]
	var half: float = D["half"]
	var on := clampf((k - 0.05) / 0.5, 0.0, 1.0)
	var big := 1.0 + 0.22 * (1.0 - on)
	var M := 0.52
	var P := PackedVector2Array()
	var K := PackedVector2Array()
	var C := PackedColorArray()
	var nx := int((b - a) / M) + 1
	var ny := maxi(1, int(half * 2.0 / M) + 1)
	var pt := func(i: int, j: int) -> Vector2:
		var x := a + (i + 0.2 * (h(i + salt, j) - 0.5)) * M
		var y := (-half + (j + 0.2 * (h(j, i + salt + 40) - 0.5)) * (half * 2.0 / ny)) * big
		return px(o + u * (x + 0.05 * sin(_t * 5.0 + y * 4.0)) + l * (y + 0.05 * sin(_t * 6.0 + x * 3.0)))
	for i in nx:
		for j in ny:
			var rim := i == 0 or i == nx - 1 or j == 0 or j == ny - 1
			# (cross-wise, as a net hangs)
			if h(i, j + 90 + salt) > (0.3 if rim else 0.03):
				P.append_array(PackedVector2Array([pt.call(i, j), pt.call(i + 1, j + 1)]))
			if h(i, j + 130 + salt) > (0.3 if rim else 0.03):
				P.append_array(PackedVector2Array([pt.call(i + 1, j), pt.call(i, j + 1)]))
			var glow := h(i + int(_t * 7.0), j + salt)
			if glow < 0.25 + 0.65 * k:
				var c: Vector2 = pt.call(i, j)
				K.append_array(PackedVector2Array([c - Vector2(3, 0), c + Vector2(3, 0)]))
				C.append(Color(heat(k), (0.35 + 0.65 * smoothstep(0.1, 0.45, k)) * (0.5 + 0.5 * h(j, i))))
	if P.size() > 1:
		draw_multiline(P, Color(DARK, 0.34 + 0.36 * on), lerpf(7.0, 4.0, on))
	if K.size() > 1:
		draw_multiline_colors(K, C, 3.0)


## THE SHEET'S SHADE: a cloth in the air, its folds running through it, its corners flapping.
func _sheet(D: Dictionary, k: float) -> void:
	var o: Vector2 = D["o"]
	var u: Vector2 = D["u"]
	var l := u.orthogonal()
	var r: float = float(D["r"]) * (1.12 - 0.1 * k)
	var N := 13
	var rows: Array = []
	for i in N + 1:
		var x := -1.0 + 2.0 * i / N
		# (four corners, not a round: wide in the middle of each side, hollow where it is blown in)
		var w := pow(1.0 - pow(absf(x), 3.4), 0.42) * (0.98 + 0.12 * sin(_t * 9.0 + i * 1.3) + 0.14 * (h(i, 21) - 0.5))
		var v := pow(1.0 - pow(absf(x), 3.4), 0.42) * (0.98 + 0.12 * sin(_t * 8.0 + i * 1.7 + 2.0) + 0.14 * (h(i, 22) - 0.5))
		rows.append([o + u * x * r + l * w * r, o + u * x * r - l * v * r])
	for i in N:
		var P := PackedVector2Array([px(rows[i][0]), px(rows[i + 1][0]), px(rows[i + 1][1]), px(rows[i][1])])
		# (its folds: dark where it is double, thin where the sky comes through)
		var f := sin(i * 1.25 - _t * 8.0)
		_tris(P, Color(DARK, (0.3 + 0.28 * k) * (1.35 if f > 0.35 else 0.62 if f < -0.4 else 1.0)))
	# (the light runs along its folds)
	var K := PackedVector2Array()
	var C := PackedColorArray()
	for i in range(1, N):
		if sin(i * 1.25 - _t * 8.0) < 0.35:
			continue
		for j in 9:
			if h(i + int(_t * 8.0), j) > 0.25 + 0.6 * k:
				continue
			var a: Vector2 = (rows[i][0] as Vector2).lerp(rows[i][1], (j + 0.15) / 9.0)
			var b: Vector2 = (rows[i][0] as Vector2).lerp(rows[i][1], (j + 0.85) / 9.0)
			K.append_array(PackedVector2Array([px(a), px(b)]))
			C.append(Color(heat(k), 0.4 + 0.6 * smoothstep(0.1, 0.5, k)))
	if K.size() > 1:
		draw_multiline_colors(K, C, 2.0)


## THE OPEN SHEARS' SHADE closing round whoever stands between; the light runs up the inner edge of each blade. `near`: how far out along the way it lies.
func _shears(o: Vector2, u: Vector2, l: Vector2, k: float, dark: float, long := 1.0) -> void:
	var far := lerpf(2.7, 3.95, minf(1.0, k * 1.8)) * long
	var gap := 0.62 * (1.0 - 0.72 * k * k)
	var K := PackedVector2Array()
	var C := PackedColorArray()
	for s in [1.0, -1.0]:
		var A := [Vector2(0.75, 0.38 + s * 0.04), Vector2(lerpf(0.9, far, 0.32), 0.36 + s * (gap + 0.17)), Vector2(lerpf(0.9, far, 0.7), 0.32 + s * (gap + 0.13)), Vector2(far, 0.28 + s * gap * 0.62)]
		var B := [Vector2(lerpf(0.9, far, 0.72), 0.32 + s * (gap - 0.11)), Vector2(lerpf(0.9, far, 0.4), 0.35 + s * (gap - 0.12)), Vector2(1.15, 0.38 - s * 0.02)]
		var pts := PackedVector2Array()
		for q: Vector2 in A + B:
			pts.append(px(o + u * q.x + l * q.y))
		_tris(pts, Color(DARK, (0.55 + 0.25 * k) * dark))
		# (the edge: broken lights run up it)
		var E := [A[3], B[0], B[1], B[2]]
		for i in 3:
			for j in 4:
				var x := fposmod(h(i * 4 + j, 61) + _t * 3.0, 1.0)
				if x > 0.35 + 0.6 * k:
					continue
				var p: Vector2 = (E[i] as Vector2).lerp(E[i + 1], j / 4.0)
				var q: Vector2 = (E[i] as Vector2).lerp(E[i + 1], (j + 0.8) / 4.0)
				K.append_array(PackedVector2Array([px(o + u * p.x + l * p.y), px(o + u * q.x + l * q.y)]))
				C.append(Color(heat(k), 0.45 + 0.55 * smoothstep(0.1, 0.5, k)))
	if K.size() > 1:
		draw_multiline_colors(K, C, 2.0)


## THE THROWN SHEARS: their shade slides out along the way they will fly, again and again, quicker and quicker.
func _gliding(D: Dictionary, k: float) -> void:
	if D.get("flies", false):
		return
	var o: Vector2 = D["o"]
	var u: Vector2 = D["u"]
	var b: float = D["to"]
	for i in 3:
		var x := fposmod(_t * (1.3 + 0.8 * k) + i / 3.0, 1.0)
		var fade := minf(1.0, minf(x * 5.0, (1.0 - x) * 5.0))
		_shears(o + u * (x * (b - 2.2) - 0.6), u, u.orthogonal() * (1.0 if i % 2 else -1.0), 0.25 + 0.75 * k, 0.75 * fade, 0.62)


## A POINT'S SHADE: her beak, his closed shears: broad and faint, then a needle, growing sharp.
func _needle(D: Dictionary, k: float) -> void:
	var o: Vector2 = D["foot"]
	var u: Vector2 = D["u"]
	var l := u.orthogonal()
	var to: float = lerpf(float(D["tip"]) * 0.7, D["tip"], minf(1.0, k * 1.7))
	var half := lerpf(0.42, 0.1, k)
	var from := 0.7
	var pts := PackedVector2Array()
	for q in [[from, half * 0.7], [lerpf(from, to, 0.45), half * 1.1], [lerpf(from, to, 0.8), half * 0.7], [to, 0.0], [lerpf(from, to, 0.8), -half * 0.7], [lerpf(from, to, 0.45), -half * 1.1], [from, -half * 0.7]]:
		pts.append(px(o + u * float(q[0]) + l * float(q[1])))
	_tris(pts, Color(DARK, 0.3 + 0.45 * k))
	# (the light runs down it to the point)
	var K := PackedVector2Array()
	var C := PackedColorArray()
	for j in 9:
		var x := j / 9.0
		if h(j, int(_t * 11.0)) > 0.3 + 0.65 * k:
			continue
		K.append_array(PackedVector2Array([px(o + u * lerpf(from, to, x) - l * half * 0.2), px(o + u * lerpf(from, to, x + 0.09) - l * half * 0.2)]))
		C.append(Color(heat(k), smoothstep(0.0, 0.5, k) * (0.3 + 0.7 * x)))
	if K.size() > 1:
		draw_multiline_colors(K, C, 2.0)


## HER SWING: her long needle's shade comes round over the ground it will take.
func _sweep(D: Dictionary, k: float) -> void:
	var u: Vector2 = D["u"]
	var e := {"foot": D["o"], "u": u.rotated(-(lerpf(-1.45, 0.9, k * k))), "tip": float(D["r"])}
	_needle(e, maxf(0.3, k))


## HER WHIRL: threads flung out round her, torn, none of them a round.
func _flung(D: Dictionary, k: float) -> void:
	var o: Vector2 = D["o"]
	var r: float = D["r"]
	var B := PackedVector2Array()
	for i in 14:
		var a0 := h(i, 31) * TAU - _t * (5.0 + 3.0 * h(i, 32))
		var at := (0.35 + 0.62 * h(i, 33)) * r
		var was := Vector2.INF
		for j in 6:
			var p := px(o + Vector2.from_angle(a0 + j * 0.11) * (at + 0.35 * j / 6.0 * (h(i, 34) - 0.2)))
			if was != Vector2.INF:
				B.append(was)
				B.append(p)
			was = p
	draw_multiline(B, Color(BLACK, 0.8), 3.0)
	var U := PackedVector2Array()
	for p in B:
		U.append(p - Vector2(0, 1))
	draw_multiline(U, Color(heat(k), 0.3 + 0.6 * k), 1.5)
