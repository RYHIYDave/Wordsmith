## WHAT THE CANTOR'S VOICE DOES TO THE CANYON, while act1/cantor_anew.gd CANTOR_ANEW is on: his voice is force, not hoops. Dust leaps off the
## ground where the front of it passes, a light in its foot; stones hop, brush is torn up; where it meets the rock wall, stones break off it.
## Pictures: assets/act1/cantor_voice.png (tools/bake_cantor_voice.ts). It draws only, and only by the marks' own clocks: every thing thrown
## is where its age says it is, nothing is kept. Times, reaches and places are act1/cantor.gd's.
## Low before the hero, whole behind: what is thrown up nearer the eye than the hero is drawn over the figures, the rest under them.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const CN := preload("res://scripts/act1/cantor.gd")
const Anew := preload("res://scripts/act1/cantor_anew.gd")
const T3 := CN.T3
const PINK: Array[Color] = [Color("#7a1058"), Color("#c0206a"), Color("#ff4f8a"), Color("#ffb070"), Color("#fff0a0")]
const SHADE := Color("#2a1636")

static var _tex: Texture2D
static var _at := {}


static func _h(a: float, b := 0.0) -> float:
	return fposmod(sin(a * 127.1 + b * 311.7) * 43758.5453, 1.0)


# --- one frame's laying: `c` the canvas, `over` whether what is nearer the eye than the hero is being laid ---
class Lay:
	var P
	var tex: Texture2D
	var pics := {}
	var c: CanvasItem
	var over := false
	var line := 0.0

	## A picture, its foot at `at` on the floor (tiles), `up` dots up.
	func put(name: String, i: int, at: Vector2, up := 0.0, alpha := 1.0, flip := false, side := 0) -> void:
		var g := Iso.to_screen(at.x, at.y)
		if side == 0 and (g.y > line) != over or side == 1 and not over or side == -1 and over:
			return
		var L: Array = pics[name]
		var q: Array = L[clampi(i, 0, L.size() - 1)]
		var o := Vector2(roundf(g.x) - (float(q[2]) - float(q[4]) if flip else float(q[4])), roundf(g.y - up) - float(q[5]))
		var r := Rect2(o, Vector2(-float(q[2]) if flip else float(q[2]), q[3]))
		c.draw_texture_rect_region(tex, r, Rect2(q[0], q[1], q[2], q[3]), Color(1, 1, 1, alpha))

	func dot(at: Vector2, up: float, col: Color, w := 2.0, high := 2.0) -> void:
		var g := Iso.to_screen(at.x, at.y)
		if (g.y > line) != over:
			return
		c.draw_rect(Rect2(roundf(g.x / 2.0) * 2.0, roundf((g.y - up) / 2.0) * 2.0, w, high), col)

	## Thrown from `at`, `v` tiles a second along the floor and `rise` dots a second up, `tau` ago: turning, falling, lying a moment, gone.
	func thrown(name: String, at: Vector2, v: Vector2, rise: float, tau: float, turn: float, lies := 0.35, z0 := 0.0) -> void:
		if tau < 0.0:
			return
		const G := 520.0
		var lands := (rise + sqrt(rise * rise + 2.0 * G * z0)) / G
		var t := minf(tau, lands)
		# (NO GRAVEL: what falls lies a moment, under the figures, and is gone)
		lies = minf(lies, 0.12) if not name.begins_with("shard") else minf(lies, 0.7)
		if tau > lands + lies:
			return
		put(name, int(tau * turn if tau < lands else lands * turn) % (pics[name] as Array).size(), at + v * t, z0 + rise * t - 0.5 * G * t * t, clampf((lands + lies - tau) / 0.12, 0.0, 1.0), false, 0 if name.begins_with("shard") else -1)

	## A cloud of dust going up and thinning in `long` seconds, carried `v` tiles a second.
	func puff(i: int, at: Vector2, v: Vector2, tau: float, long: float, up := 0.0, side := 0) -> void:
		# (it is down again well within half a second, thinning all the way, and never in front of a figure: no heaps)
		long = minf(long, 0.36)
		if tau < 0.0 or tau >= long:
			return
		var u := tau / long
		put("puff%d" % (i % 6), int(u * 8.0), at + v * long * (1.0 - pow(1.0 - u, 2.2)) / 2.2, up * u, 0.85 * (1.0 - u * u), i % 2 == 1, -1 if side == 0 else side)


static func _lay(P, c: CanvasItem, over: bool) -> Lay:
	if _tex == null:
		_tex = load("res://assets/act1/cantor_voice.png")
		_at = JSON.parse_string(FileAccess.get_file_as_string("res://assets/act1/cantor_voice.json"))
	var L := Lay.new()
	L.P = P
	L.tex = _tex
	L.pics = _at
	L.c = c
	L.over = over
	if P != null:
		L.line = Iso.to_screen(P.hero.world.x, P.hero.world.y).y
	return L


static func _dir(a: float) -> Vector2:
	return Vector2(cos(a), sin(a))


## The bell's note on the ground: stones hop where it passes, dust jumps, all in a few tenths; `r` tiles it goes.
static func _toll(L: Lay, at: Vector2, tau: float, r: float, seed: int, k := 1.0) -> void:
	if tau < 0.0 or tau > 0.75:
		return
	for i in int(7 * k):
		var a := TAU * _h(i, seed)
		var d := 0.25 + r * sqrt(_h(i, seed + 1.0))
		var t := tau - d * 0.09
		L.thrown("pebble%d" % (i % 3), at + _dir(a) * d, _dir(a) * 0.5, 60.0 + 90.0 * _h(i, seed + 2.0) * k, t, 14.0, 0.1)
	for i in int(5 * k):
		var a := TAU * (i + _h(i, seed + 3.0)) / (5.0 * k)
		var d := r * (0.35 + 0.5 * _h(i, seed + 4.0))
		L.puff(i + seed, at + _dir(a) * d, _dir(a) * 1.1, tau - d * 0.09, 0.42)


## (his entrance's strokes, boss_cines/cantor.gd: all of it on the canvas it is given)
static func rung(c: CanvasItem, at: Vector2, tau: float, r: float, k: float) -> void:
	if _tex == null:
		_lay(null, c, false)
	var L := Lay.new()
	L.tex = _tex
	L.pics = _at
	L.c = c
	L.line = INF
	_toll(L, at, tau, r, 11, 1.0 + 1.6 * k)


## WHERE HIS BELL GOES IN THE STRIKE, off the figure (src/art/cantor_anew.ts bellAt): [when, tiles before him, tiles to his left, dots up].
const BELL := [[0.925, -0.98, -0.37, 182.8], [0.9375, -0.87, -0.6, 182.5], [0.95, 0.28, -1.31, 160.0], [0.9625, 2.01, -0.72, 135.9], [0.975, 2.74, -0.18, 91.8], [0.9875, 2.85, -0.21, 40.9], [1.0, 2.61, -0.28, 4.0]]
## The light his bell tears after it, on its own path, thickest where it is now, gone in four frames.
static func _sweep(L: Lay, s: Dictionary, T: float) -> void:
	if T < 0.93 or T > 1.14:
		return
	for i in 40:
		var u := (0.12 + 0.88 * pow(i / 39.0, 0.75)) * (BELL.size() - 1)
		var a: Array = BELL[mini(int(u), BELL.size() - 2)]
		var b: Array = BELL[mini(int(u), BELL.size() - 2) + 1]
		var k := u - mini(int(u), BELL.size() - 2)
		var age: float = T - lerpf(a[0], b[0], k)
		if age < 0.0 or age > 0.11 + 0.03 * _h(i, 95.0):
			continue
		L.put("breath%d" % (i % 3), clampi(int(age / 0.028) + (0 if i > 14 else 1), 0, 5), CN.beside(s["at"], s["f"], s["hand"], lerpf(a[1], b[1], k), lerpf(a[2], b[2], k)), maxf(2.0, lerpf(a[3], b[3], k) - 12.0), 1.0, i % 2 == 0, 1)


# --- THE STRIKE: the bell on the rock, and a beat later the same blow again with nobody there ---
static func _strike(L: Lay, s: Dictionary, T: float) -> void:
	var S: Dictionary = CN.STRIKE
	var spot := CN.strike_spot(s)
	var tau := T - 1.0
	_sweep(L, s, T + float(s.get("lead", 0.0)))
	if tau < 0.0:
		return
	var te: float = tau - float(S["echo"])
	var fade := clampf((3.0 - T) / 0.6, 0.0, 1.0)
	L.put("crack", 0 if tau < 0.034 else (1 if tau < 0.1 else 2), spot, 0.0, fade, false, -1)
	# (the light comes up through it till the echo strikes: get off it)
	var g := 0.0
	if te < 0.0:
		g = 0.35 + 0.65 * smoothstep(0.0, 1.0, tau / float(S["echo"])) if tau > float(S["glow"]) else 0.9 - 4.0 * tau
		if int(tau * 30.0) % 3 == 0 and tau > 0.2:
			g *= 0.7
	else:
		g = 1.0 - te / 0.45
	if g > 0.02:
		L.put("glow", 2, spot, 0.0, clampf(g, 0.0, 1.0), false, -1)
	if tau > 0.12 and te < 0.0:
		for i in 12:
			var a := TAU * _h(i, 3.0)
			L.put("pebble%d" % (i % 3), i, spot + _dir(a) * float(S["echoR"]) * (0.4 + 0.6 * _h(i, 4.0)), 7.0 * absf(sin(tau * 34.0 + i)) * tau / 0.45)
	for blow in [[tau, 1.0, 0], [te, 0.72, 40]]:
		var t: float = blow[0]
		var k: float = blow[1]
		if t < 0.0 or t > 1.0:
			continue
		var q: int = blow[2]
		if t < 0.07:
			for i in 4:
				L.put("breath%d" % (i % 3), int(t / 0.024) + 1, spot + _dir(i * 1.6 + q) * 0.35, 4.0)
		var f := atan2(s["f"].y, s["f"].x)
		for i in int(6 * k):
			# (most of it on ahead, the way the blow came)
			var a := f + (_h(i, q + 5.0) - 0.5) * (2.2 if i % 3 else 6.0)
			L.puff(i + q, spot + _dir(a) * 0.25, _dir(a) * (3.4 + 3.4 * _h(i, q + 6.0)) * k, t - 0.02 * _h(i, 8.0), 0.45 + 0.3 * _h(i, q + 7.0), 12.0)
		for i in int(7 * k):
			var a := f + (_h(i, q + 9.0) - 0.5) * 4.4
			L.thrown(("stone%d" if i % 3 else "pebble%d") % (i % 3), spot, _dir(a) * (1.2 + 3.2 * _h(i, q + 10.0)), (120.0 + 190.0 * _h(i, q + 11.0)) * k, t, 16.0)


# --- THE SHOUT ---
## The places on the ground its front passes: [bearing off his way, how far, a number of its own].
static var _places: Array = []


static func _ground() -> Array:
	if _places.is_empty():
		var r := 0.62
		var j := 0
		while r < 5.0:
			var n := ceili(r * 2.3 / 0.5)
			for i in n:
				_places.append([-1.15 + 2.3 * (i + 0.5 + 0.7 * (_h(i, j) - 0.5)) / n, r + 0.34 * (_h(i, j + 9.0) - 0.5), _places.size()])
			r += 0.4
			j += 1
	return _places


## When the front going out, and the one coming back, passes `r` tiles from him (seconds into the shout); INF: it does not.
static func _out_at(r: float) -> float:
	var u := (r - float(CN.SHOUT["r0"])) / float(CN.SHOUT["reach"])
	return 1.0 + float(CN.SHOUT["out"]) * (1.0 - sqrt(1.0 - clampf(u, 0.0, 1.0))) if u <= 1.0 else INF


static func _back_at(r: float) -> float:
	var u: float = (float(CN.SHOUT["r0Back"]) + float(CN.SHOUT["reach"]) - r) / float(CN.SHOUT["reach"])
	return float(CN.SHOUT["back"]) + float(CN.SHOUT["out"]) * (1.0 - sqrt(1.0 - clampf(u, 0.0, 1.0))) if u <= 1.0 else INF


static func _open(P, at: Vector2) -> bool:
	return P.map == null or P.map.fits(at.x, at.y, 0.05, true)


## Where the front meets the canyon's wall: [place, bearing, when, how far] (found once a shout, kept with its mark).
static func _walls(P, p: Dictionary, c: Vector2, base: float) -> Array:
	if p.has("walls"):
		return p["walls"]
	var out := []
	for i in 13:
		var a := base - 1.1 + 2.2 * i / 12.0
		var r := 0.8
		while r < 5.6:
			if not _open(P, c + _dir(a) * r):
				out.append([c + _dir(a) * (r - 0.1), a, _out_at(minf(r, 4.85)), r])
				break
			r += 0.2
	p["walls"] = out
	return out


## A RIDGE OF SAND standing on an arc round `c`, `r` tiles off and `half` to either side of `base`: columns two dots wide, thrown up `tall` dots at the
## crest and leaning the way it runs, lit from the upper left, a thin hot thread of pink along the crest and nowhere else. One drawing for the whole of it.
const DUNE: Array[Color] = [Color("#4a2c46"), Color("#8a5a54"), Color("#b8805e"), Color("#deb082"), Color("#fce0b4")]
static func _ridge(L: Lay, c: Vector2, base: float, half: float, r: float, tall: float, k: float, run: float, seed: int, copy: bool) -> void:
	var n := clampi(ceili(r * half * 2.0 * 45.0 / 3.0), 10, 170)
	var pts := PackedVector2Array()
	var cols := PackedColorArray()
	var idx := PackedInt32Array()
	var see := 0.72 if copy else 1.0
	for i in n:
		var q := (i + 0.5) / n
		var a := base + half * (2.0 * q - 1.0)
		var at := c + _dir(a) * r
		var g := Iso.to_screen(at.x, at.y)
		var over := g.y > L.line
		if over != L.over or not _open(L.P, at):
			continue
		var along := q * n
		# (its crest: long swells, a tongue thrown higher here and there; its ends run out to nothing)
		var w := 0.62 + 0.2 * sin(along * 0.21 + seed) + 0.12 * sin(along * 0.57 + seed * 2.0) + (0.5 * _h(i / 2, seed) if _h(i / 3, seed + 1.0) > 0.78 else 0.0)
		# (nearer the eye than the hero it stands low)
		var h := tall * w * pow(sin(PI * clampf(q * 0.96 + 0.02, 0.0, 1.0)), 0.45) * (0.66 if over else 1.0)
		if h < 2.0:
			continue
		var way := Iso.to_screen(cos(a), sin(a)).normalized() * run
		var lit := 0.5 - 0.5 * way.x
		var x := roundf(g.x / 2.0) * 2.0
		var y := roundf(g.y / 2.0) * 2.0
		var lean := roundf(way.x * h * 0.16) * 2.0
		# (from the foot: its shade on the bare ground, the dark of its foot, its flank, its lit shoulder, the thread at the crest)
		var bands := [[0.0, 0.2, DUNE[0]], [0.2, 0.55, DUNE[1] if lit < 0.35 else DUNE[2]], [0.55, 0.86, DUNE[2] if lit < 0.35 else DUNE[3]], [0.86, 1.0, DUNE[4]]]
		for b in bands:
			_col(pts, cols, idx, x + lean * float(b[0]), y - h * float(b[1]), y - h * float(b[0]), Color(b[2], see))
		if k > 0.15 and _h(i / 4, seed + 3.0) < 0.55 + 0.45 * k:
			_col(pts, cols, idx, x + lean, y - h - (4.0 if k > 0.8 and i % 7 < 3 else 2.0), y - h, Color(PINK[3] if k > 0.8 and _h(i / 3, seed + 4.0) > 0.7 else PINK[2], minf(1.0, 0.4 + k)))
		# (grains flung off the crest)
		if _h(i, seed + 5.0) > 0.8:
			_col(pts, cols, idx, x + lean * 1.5 + way.x * 6.0, y - h * 1.3 - 6.0 * _h(i, seed + 6.0), y - h * 1.3 - 6.0 * _h(i, seed + 6.0) + 2.0, Color(DUNE[3], see))
	if not pts.is_empty():
		RenderingServer.canvas_item_add_triangle_array(L.c.get_canvas_item(), idx, pts, cols)


static func _col(pts: PackedVector2Array, cols: PackedColorArray, idx: PackedInt32Array, x: float, y0: float, y1: float, col: Color) -> void:
	var o := pts.size()
	y0 = roundf(y0 / 2.0) * 2.0
	y1 = roundf(y1 / 2.0) * 2.0
	x = roundf(x / 2.0) * 2.0 - 2.0
	if y1 <= y0:
		return
	pts.append_array([Vector2(x, y0), Vector2(x + 4.0, y0), Vector2(x + 4.0, y1), Vector2(x, y1)])
	cols.append_array([col, col, col, col])
	idx.append_array([o, o + 1, o + 2, o, o + 2, o + 3])


## (`copy`: one of his sound-copies': an echo, half as much of it)
static func _shout(L: Lay, p: Dictionary, s: Dictionary, T: float, copy := false) -> void:
	var P = L.P
	var c := CN.shout_from(s)
	var base := atan2(s["f"].y, s["f"].x)
	var H: Dictionary = CN.SHOUT
	var far: float = float(H["r0"]) + float(H["reach"])
	# HE DRAWS BREATH: the dust of all the ground he is about to shout over runs to him (so far will it reach)
	if T > 0.12 and T < 1.0:
		var k := smoothstep(0.12, 0.7, T)
		for i in 44:
			if _h(i, 60.0) > k:
				continue
			var a := base + (_h(i, 61.0) - 0.5) * 2.3
			var ph := fposmod(T * (0.9 + 0.9 * k) + _h(i, 62.0), 1.0)
			var from := far * (0.35 + 0.65 * _h(i, 63.0))
			var r := lerpf(from, 0.45, ph * ph)
			var at := c + _dir(a) * r
			if not _open(P, at):
				continue
			var up := 3.0 + 60.0 * pow(ph, 5.0) + 5.0 * _h(i, 64.0)
			# (thin streaks, longer the faster they run: no clouds, the ground stays bare for the ridges)
			var step := _dir(a) * (0.05 + 0.2 * ph)
			for q in 4:
				L.dot(at + step * q, up, Color("#f0cc9c") if q < 2 else Color("#c8946a"), 2.0)
		# (its edge: the ground there trembling, a torn thread of his light in it)
		for i in 58:
			var a := base + float(H["half"]) * (2.0 * i / 57.0 - 1.0)
			var at := c + _dir(a) * (far + 0.12 * (_h(i, 70.0) - 0.5))
			if _h(i, 71.0) < 0.25 or not _open(P, at):
				continue
			var on := k * (0.55 + 0.45 * sin(T * 40.0 + i * 1.3))
			L.dot(at, 0.0, Color(PINK[2] if i % 3 else PINK[3], on), 8.0 if i % 2 else 4.0)
			L.dot(at + Vector2(0.03, 0.03), 0.0, Color(PINK[0], k), 6.0)
			if i % 3 == 0:
				L.put("pebble%d" % (i / 3 % 3), i, at, 8.0 * k * absf(sin(T * 36.0 + i)))
	if T < 1.0 or T > 2.6:
		return
	# (out of nine pipes and his mouth)
	if T < 1.42:
		var side := Vector2(-s["f"].y, s["f"].x)
		for i in 9:
			for q in 3:
				var ph := fposmod((T - 1.0) / 0.16 + q / 3.0 + _h(i, 80.0), 1.0)
				if T - 1.0 < ph * 0.16:
					continue
				var across := (i - 4) * 0.17
				var on: Vector2 = c + s["f"] * (1.05 + 1.9 * ph) + side * across * (1.0 + 0.8 * ph)
				L.put("breath%d" % ((i + q) % 3), int(ph * 6.0), on, 92.0 - 8.0 * absf(i - 4) - 40.0 * ph, 1.0, i < 4)
	# THE SOUND ITSELF, STANDING IN THE SAND: clean ridges one behind the other, bare ground between, racing out; and off the wall again, weaker.
	# The first of them is where it strikes (CN.shout_out, shout_back); the rest are what follows it.
	var ridges := 2 if copy else 4
	for back in 2:
		var u: float = (T - (1.0 if back == 0 else float(H["back"]))) / float(H["out"])
		if u < 0.0:
			continue
		for j in (ridges if back == 0 else ridges - 1):
			var r: float
			if back == 0:
				# (at its end the first stands and sinks; those behind run on up to it)
				r = float(H["r0"]) + float(H["reach"]) * (1.0 - pow(1.0 - minf(u, 1.0), 2.0)) - 0.78 * j
				if r < 0.45:
					continue
			else:
				r = float(H["reach"]) + float(H["r0Back"]) - float(H["reach"]) * (1.0 - pow(1.0 - minf(u, 1.0), 2.0)) + 0.78 * j
				if r > far + 0.35:
					continue
			var gone := clampf(1.0 - (u - 1.0) / 0.34, 0.0, 1.0) if u > 1.0 else 1.0
			if gone <= 0.0:
				continue
			var tall: float = [46.0, 34.0, 24.0, 16.0][j] * (1.0 if back == 0 else 0.62) * (0.7 if copy else 1.0) * gone * minf(1.0, 0.45 + 2.5 * u)
			_ridge(L, c, base, float(H["half"]) if back == 0 else float(H["halfBack"]), r, tall, (1.0 if back == 0 else 0.6) * gone, 1.0 if back == 0 else -1.0, 200 + j * 17 + back * 5, copy)
	# (what each ridge throws from its crest: stones, brush; and the last of the dust, low, where it has gone by)
	for g in _ground():
		var a: float = base + float(g[0])
		var r: float = g[1]
		var n: int = g[2]
		var at := c + _dir(a) * r
		if n % (26 if copy else 13) != 0:
			continue
		for back in 2:
			if back == 1 and absf(float(g[0])) > float(H["halfBack"]):
				continue
			var tau := T - (_out_at(r) if back == 0 else _back_at(r))
			if tau < 0.0 or tau > 0.8 or not _open(P, at):
				continue
			var way := _dir(a) * (1.0 if back == 0 else -1.0)
			L.thrown("stone%d" % (n % 3) if n % 2 == 0 else "pebble%d" % (n % 3), at, way * (1.5 + 2.0 * _h(n, 92.0)), 110.0 + 130.0 * _h(n, 93.0), tau, 18.0, 0.12)
			if n % 39 == 0:
				L.thrown("twig%d" % (n / 39 % 2), at, way * 3.0, 170.0, tau, 20.0, 0.1)
	for w in _walls(P, p, c, base):
		var tau: float = T - float(w[2])
		if tau < 0.0:
			continue
		var i := int(float(w[1]) * 100.0)
		if absi(i) % 4 != 0:
			continue
		for q in 2:
			L.thrown(("rock%d" if q == 0 else "stone%d") % (q % 3), w[0], -_dir(float(w[1]) + (_h(q, i) - 0.5)) * (0.5 + 1.8 * _h(q, i + 1.0)), 40.0 + 60.0 * _h(q, i + 2.0), tau - 0.04 * q, 13.0, 0.5, 40.0 + 46.0 * _h(q, i + 3.0))
		if absi(i) % 3 == 0:
			L.puff(absi(i), w[0], -_dir(w[1]) * 1.0, tau, 0.34, 24.0)


# --- THE ROCKFALL ---
static func _rockfall(L: Lay, at: Vector2, f: Vector2, T: float) -> void:
	var F: Dictionary = CN.ROCKFALL
	var foot := CN.beside(at, f, 1, 0.26, -0.24)
	_toll(L, foot, T - float(F["plant"]), 1.9, 7, 1.5)
	if T > float(F["plant"]):
		L.put("crack", 0, foot, 0.0, clampf((3.2 - T) / 0.5, 0.0, 1.0), false, -1)
	for i in 4:
		var a := TAU * i / 4.0
		L.puff(i, foot + _dir(a) * 0.2, _dir(a) * 2.2, T - float(F["plant"]), 0.5)
	if T > float(F["sing"]) and T < float(F["hush"]) + 0.2:
		# (up, out of his mouth and every pipe, to the rim)
		var loud := 1.0 if T < float(F["hush"]) else 0.0
		for i in 26:
			var ph := fposmod(T * 2.6 + _h(i, 30.0), 1.0)
			if (T - ph / 2.6 < float(F["sing"])) or (loud == 0.0 and T - ph / 2.6 > float(F["hush"])):
				continue
			var x := (_h(i, 31.0) - 0.5) * 1.3
			var scr := Iso.to_world(Vector2(x * 45.0 * (1.0 + ph), 0.0))
			L.put("breath%d" % (i % 3), int(ph * 6.0), at + scr, 150.0 + 150.0 * ph, 1.0, i % 2 == 0, 1)


## A ROCK of his: a block of the rim, turning; the ground under it dark and trembling; it breaks where it lands.
static func rock(L: Lay, p: Dictionary) -> void:
	var at := Vector2(p["x"], p["y"])
	var tau: float = float(p["t"]) - float(p["hit"])
	if tau < -0.85:
		return
	var n := absi(int(at.x * 37.0 + at.y * 91.0))
	var big: bool = int(p["a"]) == 1 or float(p["b"]) > 0.29
	var name := ("block%d" if big else "rock%d") % (n % 3)
	if tau < 0.0:
		var k := clampf(1.0 + tau / 0.85, 0.0, 1.0)
		if not L.over:
			var g := Iso.to_screen(at.x, at.y)
			var pts := PackedVector2Array()
			for i in 14:
				var a := TAU * i / 14.0
				var r := (9.0 + 13.0 * k) * (0.86 + 0.28 * _h(i, n))
				pts.append((g + Vector2(cos(a) * r, sin(a) * r * 0.5)).round())
			L.c.draw_colored_polygon(pts, Color(SHADE, 0.25 + 0.55 * k))
		for i in 8:
			var a := TAU * _h(i, n)
			L.put("pebble%d" % (i % 3), i, at + _dir(a) * (0.25 + 0.4 * _h(i, n + 1.0)), 8.0 * k * absf(sin(tau * 38.0 + i)))
		# (grit pours down where it is coming)
		for i in 16:
			var ph := fposmod(tau * 1.9 + _h(i, n + 2.0), 1.0)
			if _h(i, n + 3.0) < k * 1.3:
				L.dot(at + _dir(i * 2.4) * 0.22 * _h(i, n + 4.0), 260.0 * (1.0 - ph * ph), Color("#deb082") if i % 2 else Color("#825450"), 2.0, 4.0 + 6.0 * ph)
		if tau > -0.5:
			var u := (tau + 0.5) / 0.5
			L.put(name, int(u * 9.0), at, 14.0 + 290.0 * (1.0 - u * u), 1.0, false, 1 if u < 0.8 else 0)
		return
	if tau < 0.05:
		L.put(name, 1, at, 9.0)
	for i in 3:
		var a := TAU * (i + _h(i, n)) / 3.0
		L.puff(i + n, at + _dir(a) * 0.1, _dir(a) * (1.4 + 1.0 * _h(i, n + 5.0)), tau - 0.015 * i, 0.32, 8.0)
	for i in 2:
		L.thrown("rock%d" % ((i + n) % 3), at, _dir(TAU * _h(i, n + 7.0)) * (0.5 + 0.7 * _h(i, n + 8.0)), 60.0 + 90.0 * _h(i, n + 9.0), tau, 9.0, 0.8)
	for i in 3:
		L.thrown("stone%d" % (i % 3), at, _dir(TAU * _h(i, n + 10.0)) * (0.9 + 2.2 * _h(i, n + 11.0)), 120.0 + 180.0 * _h(i, n + 12.0), tau, 16.0, 0.45)


# --- STRUCK: a wrong note out of the pipes ---
static func _wrong(L: Lay, at: Vector2, f: Vector2, tau: float, cracks: bool) -> void:
	if tau < 0.0 or tau > 0.9:
		return
	var side := Iso.to_world(Vector2(1, 0)).normalized()
	for i in 9:
		if tau < 0.3:
			L.put("breath%d" % (i % 3), int(tau / 0.05), at - f * 0.5 + side * (i - 4) * (0.12 + 0.3 * tau), 140.0 - 12.0 * absf(i - 4) + 90.0 * tau * _h(i, 3.0), 1.0, i % 2 == 0, 1)
	if cracks:
		for i in 6:
			L.thrown("shard%d" % (1 + i % 2), at - f * 0.3, _dir(TAU * _h(i, 17.0)) * (1.0 + 1.5 * _h(i, 18.0)), 60.0 + 120.0 * _h(i, 19.0), tau, 15.0, 0.6, 120.0)


# --- HIS DEATH ---
const BURST := [0, 8, 1, 7, 2, 6, 3, 5, 4]
## (`plain`: in his fight made plain, act1/cantor_fight.gd: no puffs; the sand he stands on is thrown up by cantor_fight_fx.gd, as all sand there)
static func _end(L: Lay, at: Vector2, f: Vector2, T: float, plain := false) -> void:
	var side := Vector2(-f.y, f.x)
	# (all he held is let go: the ground round him blown clean, harder and harder)
	if T > 0.25 and T < 2.2:
		for i in 30:
			var when := 0.25 + 1.12 * _h(i, 41.0)
			var a := TAU * _h(i, 42.0)
			var k := (when - 0.2) / 1.17
			if not plain:
				L.puff(i, at + _dir(a) * (0.5 + 0.8 * _h(i, 43.0)), _dir(a) * (2.0 + 4.5 * k), T - when, 0.55, 8.0, -1)
			if i % 5 == 0:
				L.thrown("stone%d" % (i % 3) if k > 0.5 else "pebble%d" % (i % 3), at + _dir(a) * 0.7, _dir(a) * (1.5 + 3.5 * k), 90.0 + 190.0 * k * _h(i, 44.0), T - when, 17.0)
	for i in 9:
		var t: float = T - (0.36 + 0.085 * BURST.find(i))
		var root := at - f * 0.75 + side * (4 - i) * -0.2
		var high := 146.0 - 13.0 * absf(i - 4)
		if t >= 0.0 and t < 0.2 and not plain:
			for q in 3:
				L.put("breath%d" % q, int(t / 0.034), root + _dir(q * 2.1 + i) * 0.7 * t, high - 14.0 * q + 60.0 * t, 1.0, q == 1, 1)
		# (made plain: splinters of his own bone, cantor_fight_fx.gd `bursts`)
		for q in 0 if plain else 5:
			L.thrown("shard%d" % (q % 3), root, (side * (i - 4) * 0.5 + _dir(TAU * _h(q, i))) * (0.8 + 1.6 * _h(q, i + 20.0)), 70.0 + 150.0 * _h(q, i + 21.0), t, 14.0 + 6.0 * _h(q, i), 1.1, high - 18.0 * q * 0.8)
	# GONE: his robe in ribbons on his own voice, up and out; then only his echoes, fainter
	var g := T - 1.35
	if g < 0.0:
		return
	if g < 0.16 and not plain:
		for i in 13:
			var a := TAU * i / 13.0
			L.put("breath%d" % (i % 3), int(g / 0.03), at + _dir(a) * (0.15 + 5.0 * g), 20.0 + 80.0 * _h(i, 51.0), 1.0, i % 2 == 0, 1)
	# (made plain: no small ribbons; three heavy pieces of it, cantor_fight_fx.gd `remains`)
	for i in 0 if plain else 26:
		var a := TAU * (i + _h(i, 52.0)) / 26.0
		var long := 0.9 + 0.7 * _h(i, 53.0)
		if g > long:
			continue
		var out := 1.0 - pow(1.0 - minf(1.0, g / long), 2.4)
		var u := g / long
		L.put("ribbon%d" % (i % 4), int(g * (13.0 + 7.0 * _h(i, 54.0))) + i, at + _dir(a) * (0.2 + (1.2 + 2.6 * _h(i, 55.0)) * out),
			(18.0 + 82.0 * _h(i, 56.0)) * (1.0 - u * u) + 74.0 * out * (1.0 - u), clampf((1.0 - u) * 4.0, 0.0, 1.0), i % 2 == 0, 1 if u < 0.5 else 0)
	for i in 0 if plain else 14:
		L.puff(i, at + _dir(TAU * i / 14.0) * 0.3, _dir(TAU * i / 14.0) * (4.0 + 3.0 * _h(i, 57.0)), g, 0.8, 16.0, -1)
	for q in 3:
		_toll(L, at if q < 2 else at + f * 1.0 + side * -1.35, T - [1.65, 1.95, 2.35][q], [2.6, 1.9, 1.2][q], 60 + q, [1.0, 0.7, 0.5][q])


# =============================================================================================
# HIS MARKS
## "cantor:voice": one that is with him from his waking to his end, and carries what comes of his walk, his acts and his hurts.
static func with_him(m) -> void:
	if m.mgr.perils == null or m.h2.a1.get("voice", false):
		return
	m.h2.a1["voice"] = true
	m.h2.peril(m, "cantor:voice", m.world, {"dur": 1e9})


static func _act(src) -> Array:
	if not is_instance_valid(src) or src.h2 == null or src.h2.act == null:
		return ["", 0.0]
	return [str(src.h2.acts()[src.h2.act["i"]]["id"]), float(src.h2.act["t"])]


static func _all(P, c: CanvasItem, over: bool, p: Dictionary) -> void:
	var L := _lay(P, c, over)
	match str(p["a1"]):
		"cantor:voice":
			var src = p.get("src")
			if src == null or not is_instance_valid(src) or src.dead:
				return
			var h = src.h2
			_wrong(L, src.world, src.face, float(src.struck_t) if h._struck < 1.0 else 9.0, float(h.a1.get("split", 9.0)) < 0.9)
			var now := _act(src)
			if now[0] == "cantor:rockfall":
				_rockfall(L, src.world, src.face, now[1])
			elif now[0] == "cantor:copies":
				for q in 3:
					_toll(L, src.world, now[1] - [0.55, 0.78, 1.0][q], 2.0 + 0.5 * q, 20 + q, 1.6)
			elif now[0] == "" and h.mode == "walk":
				# (the staff set down, the bell with it, at every second step)
				var tau := fposmod(h.gt - 1.05, 1.5)
				_toll(L, CN.beside(src.world, src.face, 1, 0.45 - 1.4 * tau, -0.26), tau, 1.1, 3, 0.8)
		"cantor:sing":
			var s := {"at": Vector2(p["x"], p["y"]), "f": Vector2(p["fx"], p["fy"]), "hand": int(p["hand"])}
			if int(p["a"]) == 0:
				# (his marks are stepped before he is: his picture is a frame on)
				s["lead"] = 1.0 / 30.0 if float(p.get("T", 0.0)) < 1.0 else 0.0
				_strike(L, s, float(p.get("T", 0.0)))
			else:
				_shout(L, p, s, float(p.get("T", 0.0)))
		"cantor:rock":
			rock(L, p)
		"cantor:copy":
			var s := {"at": Vector2(p["x"], p["y"]), "f": Vector2(p["fx"], p["fy"]), "hand": int(p["hand"])}
			var fade: float = float(p["dur"]) - float(CN.COPIES["fade"])
			if float(p["t"]) >= fade:
				_toll(L, s["at"], float(p["t"]) - fade, 1.0, 31 + int(p["c"]), 0.6)
			var T: float = CN.copy_t(p)
			if T < 0.0:
				return
			if int(p["a"]) == 0:
				# (where its bell will come down: the ground there trembles, lit from under)
				if T > 0.45 and T < 1.0:
					var k := (T - 0.45) / 0.55
					var spot := CN.strike_spot(s)
					L.put("glow", 0 if k < 0.5 else 1, spot, 0.0, k * (0.6 + 0.4 * sin(T * 50.0)), false, -1)
					for i in 10:
						L.put("pebble%d" % (i % 3), i, spot + _dir(TAU * _h(i, 5.0)) * 0.8 * _h(i, 6.0), 7.0 * k * absf(sin(T * 36.0 + i)))
				_strike(L, s, T)
			elif int(p["a"]) == 1:
				_shout(L, p, s, T, true)
		"cantor:end":
			_end(L, Vector2(p["x"], p["y"]), Vector2(p["fx"], p["fy"]), float(p["t"]), int(p["a"]) == 1)


static func floor_of(P, p: Dictionary) -> void:
	_all(P, P, false, p)


static func air_of(P, c: CanvasItem, p: Dictionary) -> void:
	_all(P, c, true, p)


## (a step of one of this file's own marks; "cantor:sing" outlives his act by what it left on the ground)
static func step(_P, p: Dictionary, dt: float) -> bool:
	var src = p.get("src")
	var here: bool = src != null and is_instance_valid(src) and not src.dead
	match str(p["a1"]):
		"cantor:voice":
			return here
		"cantor:sing":
			var now := _act(src) if here else ["", 0.0]
			var id := "cantor:strike" if int(p["a"]) == 0 else "cantor:shout"
			if not p.has("T"):
				p["T"] = 0.0
			if now[0] == id and float(now[1]) >= float(p["T"]) and not p.get("let", false):
				p["T"] = now[1]
			elif float(p["T"]) < 1.0:
				return false
			else:
				p["let"] = true
				p["T"] = float(p["T"]) + dt
			return float(p["T"]) < 3.0
	return true


# --- AMONG THE FIGURES: he himself, shaken loose ---
const ECHO := {"echoAttack": "attack", "echoShout": "shout", "echoRockfall": "rockfall"}
static func stands(P, p: Dictionary) -> void:
	match str(p["a1"]):
		"cantor:voice":
			var src = p.get("src")
			if src == null or not is_instance_valid(src) or not Anew.mine(src.art):
				return
			var now := _act(src)
			var T: float = now[1]
			# (his copies torn off him to either side, each a beat behind him)
			for j in 2:
				var k := 0.0
				var out := 0.0
				if now[0] == "cantor:copies" and T >= float(CN.COPIES["tear"][j]):
					k = smoothstep(0.0, 0.12, T - float(CN.COPIES["tear"][j]))
					# (out at his side from the first picture on, never over him)
					out = lerpf(0.55, 1.0, 1.0 - pow(1.0 - clampf((T - float(CN.COPIES["tear"][j])) / 0.42, 0.0, 1.0), 3.0))
				var o := CN.on_picture(src.face, 0.0, (1.0 if j == 0 else -1.0) * float(CN.COPIES["side"]) * out)
				Anew.ghost(P, p, "fx_copy%d" % j, src.art, src.face, src.world + o, "copies", maxf(0.0, T - float(CN.COPIES["delay"][j])), k, 1.0 + 5.0 * (1.0 - out), Anew.hides(src.world, src.world + o))
			# (and the echo of his blow: the same stroke again, a beat later)
			var te: float = T - float(CN.STRIKE["echo"])
			var on: float = clampf((te - 0.8) / 0.08, 0.0, 1.0) * clampf((1.22 - te) / 0.12, 0.0, 1.0) if now[0] == "cantor:strike" else 0.0
			Anew.ghost(P, p, "fx_again", src.art, src.face, src.world, "attack", te, 0.9 * on, 1.3, 1.0, 1.0)
		"cantor:copy":
			var fig = p.get("fig")
			if fig == null or not Anew.mine(fig):
				return
			var T: float = CN.copy_t(p)
			var move: Dictionary = CN.ECHO_MOVES[int(p["a"])]
			var list: String = "copies" if T < 0.0 else str(ECHO[move["clip"]])
			var secs: float = float(p["b"]) + float(p["t"]) if T < 0.0 else minf(T, float(move["long"]))
			var him = p.get("src")
			# (its edge burns as its blow comes: from half a second before it till it has fallen)
			var hit: float = 1.0 if int(p["a"]) < 2 else float(CN.ROCKFALL["rocks"][0][0])
			var near: float = smoothstep(hit - 0.55, hit - 0.25, T) * (1.0 - smoothstep(hit + 0.1, hit + 0.3, T))
			var left: float = clampf((float(p["dur"]) - float(p["t"])) / float(CN.COPIES["fade"]), 0.0, 1.0)
			Anew.ghost(P, p, "fx_stand", fig, Vector2(p["fx"], p["fy"]), Vector2(p["x"], p["y"]), list, secs, left, 1.0 + 7.0 * (1.0 - left),
				Anew.hides(him.world, Vector2(p["x"], p["y"])) if him != null and is_instance_valid(him) and not him.dead else 0.0, near)
