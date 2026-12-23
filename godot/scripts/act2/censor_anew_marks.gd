## WHAT THE CENSOR PAINTED ANEW LAYS ON THE FLOOR (censor_anew.gd CENSOR_ANEW, off): censor_marks.gd hands the drawing of his marks here. Where each is,
## when, whom it strikes and how long it lies are censor_marks.gd's and censor.gd's, and read from them.
##   ALL OF IT IS HIS BRUSH: one stroke (assets/fx/censor_anew_ink.png, painted by tools/censor_anew_fx_bake.ts), laid straight for a bar, run out for the
##   thrust, bent round for the slash, closed to a ring for the Hush. WHAT IS TO BE STRUCK IS TOLD BY THE BRUSH TOO: a thin first wash runs over the place
##   from one end to the other, its edge burning pink, and goes to gold as the blow comes. A blow throws the ink up in torn tongues, gone in half a second.
##   Behind him as he glides a wet trail, which dries.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const GP := preload("res://scripts/act2/gp.gd")
const CE := preload("res://scripts/act2/censor.gd")
const INK := preload("res://assets/fx/censor_anew_ink.png")
const ROWS := 6.0
const BLACK := Color("#090c18")
const DEEP := Color("#05060e")
const LIT := Color("#a4bcd4")
const PINK := Color("#ff4f8a")
const GOLD := Color("#ffd070")
const WET := 0
const TOLD := 3
const DRY := 5


static func _at(w: Vector2, z := 0.0) -> Vector2:
	return Iso.to_screen(w.x, w.y) - Vector2(0, z)


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / maxf(1e-6, b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


static func _h(i: int, j: int, k: int) -> float:
	return GP.hash(i, j, k)


static func _tri(c: CanvasItem, a: Vector2, b: Vector2, d: Vector2, col: Color) -> void:
	c.draw_primitive(PackedVector2Array([a, b, d]), PackedColorArray([col, col, col]), PackedVector2Array())


## A piece of a stroke: the floor's four corners of it (screen), from `u0` to `u1` along the stroke of row `row`.
static func _piece(c: CanvasItem, a: Vector2, b: Vector2, d: Vector2, e: Vector2, u0: float, u1: float, row: int, col: Color) -> void:
	var v0 := (row + 0.01) / ROWS
	var v1 := (row + 0.99) / ROWS
	c.draw_primitive(PackedVector2Array([a, b, d]), PackedColorArray([col, col, col]), PackedVector2Array([Vector2(u0, v0), Vector2(u1, v0), Vector2(u1, v1)]), INK)
	c.draw_primitive(PackedVector2Array([a, d, e]), PackedColorArray([col, col, col]), PackedVector2Array([Vector2(u0, v0), Vector2(u1, v1), Vector2(u0, v1)]), INK)


## A straight stroke from `o` along `u` (its length `long`), `half` to either side, shown from `s0` to `s1` of it (0 to 1), `z` dots over the floor.
static func _straight(c: CanvasItem, o: Vector2, u: Vector2, long: float, half: float, s0: float, s1: float, row: int, col: Color, z := 0.0) -> void:
	if s1 <= s0 or col.a <= 0.0:
		return
	var w := Vector2(u.y, -u.x) * half
	# (its upper side, where the light lies, is the one away from us)
	if w.x + w.y > 0.0:
		w = -w
	var a := o + u * long * s0
	var b := o + u * long * s1
	_piece(c, _at(a + w, z), _at(b + w, z), _at(b - w, z), _at(a - w, z), s0, s1, row, col)


## A stroke bent round `m`: from the way `a0` to `a1` (radians), `r` out, `half` to either side.
static func _bent(c: CanvasItem, m: Vector2, r: float, half: float, a0: float, a1: float, s0: float, s1: float, row: int, col: Color, taper := 0.0) -> void:
	if s1 <= s0 or col.a <= 0.0:
		return
	var n := maxi(3, ceili(absf(a1 - a0) * (s1 - s0) * maxf(r, 1.0) * 2.2))
	var pa := Vector2.ZERO
	var pb := Vector2.ZERO
	var su := s0
	for i in n + 1:
		var s := lerpf(s0, s1, float(i) / n)
		var d := Vector2.from_angle(lerpf(a0, a1, s))
		var hf := half * (1.0 - taper * s)
		var rr := r + 0.12 * sin(s * 9.0) * half
		var qa := _at(m + d * (rr + hf))
		var qb := _at(m + d * maxf(0.0, rr - hf))
		if i > 0:
			_piece(c, pa, qa, qb, pb, su, s, row, col)
		pa = qa
		pb = qb
		su = s


## INK THROWN UP along a line (floor points `a` to `b`), `q` 0 to 1 of its time: torn tongues leaning `out`, and drops off their ends.
static func _thrown(c: CanvasItem, a: Vector2, b: Vector2, out: Vector2, q: float, high: float, seed: int) -> void:
	if q <= 0.0 or q >= 1.0:
		return
	var n := maxi(2, ceili(a.distance_to(b) / 0.5))
	var up := sin(PI * minf(1.0, q * 1.15 + 0.12))
	for i in n:
		var r := _h(i, seed, 21)
		var p := a.lerp(b, (i + 0.2 + 0.6 * _h(i, seed, 22)) / n)
		# (in clumps, with bare places between; few high ones)
		if _h(i / 3, seed, 25) < 0.42:
			continue
		var h := high * (0.2 + 1.1 * r * r * r) * up
		if h < 3.0:
			continue
		var foot := _at(p + out * 0.25 * q)
		var tip := _at(p + out * (0.2 + 0.7 * r) * (0.3 + q), h)
		var wd := (4.0 + 9.0 * _h(i, seed, 23)) * (1.0 - 0.5 * q)
		var mid := foot.lerp(tip, 0.5) + Vector2(2.0 * (r - 0.5), -h * 0.12)
		_tri(c, foot - Vector2(wd, 0), foot + Vector2(wd, 0), mid, BLACK)
		_tri(c, foot - Vector2(wd * 0.5, h * 0.2), mid + Vector2(wd * 0.45, 0), tip, DEEP)
		_tri(c, foot - Vector2(wd, 0), foot - Vector2(wd - 2.0, 0), mid - Vector2(1, 0), LIT if r > 0.45 else PINK)
		if r > 0.3:
			var dq := (tip + Vector2(3.0 * (r - 0.5), -h * 0.3 * (1.0 - q) + 26.0 * q * q)).round()
			var sz := 2.0 + roundf(3.0 * _h(i, seed, 24))
			c.draw_rect(Rect2(dq, Vector2(sz, sz + 2.0)), DEEP)


static func draw(P, p: Dictionary) -> void:
	var t: float = p["t"]
	var src = p.get("src")
	match str(p["a1"]):
		"censor:aim":
			if src != null and is_instance_valid(src) and not src.dead and src.state == "act" and src.h2 != null and src.h2.act != null:
				var W: Array = CE.STRIKE["warn"]
				var k := (float(src.h2.act["t"]) - float(W[0])) / (float(CE.STRIKE["hit"]) - float(W[0]))
				_told_line(P, Vector2(p["x"], p["y"]), src.face, float(p["a"]), float(p.get("w", CE.STRIKE["half"])), k)
		"censor:slash":
			_slash(P, p, t)
		"censor:bars":
			_bars(P, p, t)
		"censor:margin":
			if t < 0.0:
				_told_line(P, Vector2(p["x"], p["y"]), Vector2(p["fx"], p["fy"]), float(p["a"]), float(CE.STRIKE["half"]), 1.0 + t / float(CE.INKF["warn"]))
			else:
				_line(P, Vector2(p["x"], p["y"]), Vector2(p["fx"], p["fy"]), float(p["a"]), t)
		"censor:line":
			var b: float = p["b"]
			var f := Vector2(p["fx"], p["fy"])
			_line(P, Vector2(p["x"], p["y"]) + f * b, f, maxf(0.0, float(p["a"]) - b), t)
		"censor:hush":
			_hush(P, p, t)
		"censor:trail":
			_trail(P, p, t)


## WHAT IS TO BE STRUCK along a line: the first wash runs out over it, as wide as it strikes; its edge goes to gold.
static func _told_line(c: CanvasItem, o: Vector2, f: Vector2, reach: float, half: float, k: float) -> void:
	if k <= 0.0 or k > 1.0 or reach < 0.2:
		return
	var run := _e(0.0, 0.5, k)
	var hot := _e(0.6, 1.0, k)
	var flick := 1.0 if hot < 0.5 or fmod(k * 14.0, 1.0) < 0.6 else 0.75
	_straight(c, o, f, reach, half + 0.08, 0.0, run, TOLD, Color.WHITE.lerp(GOLD, hot * 0.7) * Color(1, 1, 1, (0.6 + 0.4 * hot) * flick))


## THE SLASH'S STROKE on the floor before him, his right to his left; its end torn upward with the brush.
static func _slash(c: CanvasItem, p: Dictionary, t: float) -> void:
	var long: float = CE.SLASH["mark"]
	if t < 0.0 or t >= long:
		return
	var f := Vector2(p["fx"], p["fy"])
	var m := Vector2(p["x"], p["y"])
	# (his left is anticlockwise as the floor's own x and y have it turned: censor.gd's `beside`, hand 1)
	var a := f.angle()
	var a0 := a + deg_to_rad(66.0)
	var a1 := a - deg_to_rad(58.0)
	var fade := 1.0 - _e(long - 0.45, long, t)
	_bent(c, m, 1.95, 0.52, a0, a1, 0.0, _e(-0.03, 0.07, t), WET if t < long - 0.4 else DRY, Color(1, 1, 1, fade), 0.35)
	var q := t / 0.42
	for i in 4:
		var u0 := lerpf(a0, a1, i / 4.0)
		var u1 := lerpf(a0, a1, (i + 1) / 4.0)
		_thrown(c, m + Vector2.from_angle(u0) * 2.4, m + Vector2.from_angle(u1) * 2.4, Vector2.from_angle((u0 + u1) / 2.0), q, 26.0 + 9.0 * i, 40 + i)


## THE THRUST'S LINE, run out: a wet stroke, its front rearing up; it dries.
static func _line(c: CanvasItem, o: Vector2, f: Vector2, reach: float, t: float) -> void:
	var lie: float = CE.STRIKE["lie"]
	if t < 0.0 or t >= lie or reach < 0.1:
		return
	var head := minf(reach, float(CE.STRIKE["speed"]) * t)
	var fade := 1.0 - _e(lie - 0.45, lie, t)
	_straight(c, o, f, reach, 0.36, 0.0, head / reach, WET + 1 if t < lie - 0.4 else DRY, Color(1, 1, 1, fade))
	var side := Vector2(f.y, -f.x)
	var gone := (t - reach / float(CE.STRIKE["speed"])) / 0.3
	if gone < 1.0:
		# (its front: a crest of ink, torn, thrown forward and to both sides)
		var h := 34.0 * (1.0 - maxf(0.0, gone))
		var m := o + f * head
		var up := _at(m + f * 0.45, h)
		for i in 5:
			var s := (i - 2) * 0.17
			var r := _h(i, floori(t * 24.0), 31)
			var foot := _at(m + side * s - f * 0.25 * absf(s) * 4.0)
			_tri(c, foot - Vector2(5, 0), foot + Vector2(5, 0), up + Vector2((i - 2) * 7.0, (r - 0.4) * 16.0), BLACK if i % 2 == 0 else DEEP)
			_tri(c, foot - Vector2(5, 0), foot - Vector2(3, 0), up + Vector2((i - 2) * 7.0, (r - 0.4) * 16.0), LIT if i < 2 else PINK)
		for sd in [-1.0, 1.0]:
			var back := maxf(0.0, head - 1.7)
			_thrown(c, o + f * back + side * 0.34 * sd, o + f * head + side * 0.34 * sd, side * sd, 0.35 + 0.5 * maxf(0.0, gone), 19.0, 50 + int(sd))


## A bar's beginning on the floor and the way it lies.
static func _lies(b: Dictionary) -> Array:
	var u := Vector2(1, 0) if int(b["along"]) == 0 else Vector2(0, 1)
	return [Vector2(b["x"], b["y"]) - u * float(b["long"]) / 2.0, u]


## REDACTION'S BARS, his ink's and the page's: told, coming down, struck, lying wet, dried away.
static func _bars(c: CanvasItem, p: Dictionary, t: float) -> void:
	var bars: Array = p["bars"]
	var warn: float = CE.REDACT["warn"]
	var lie: float = CE.REDACT["lie"]
	var lasting := int(p.get("lasting", 0)) == 1
	if t < 0.0:
		if t < -warn * 1.0:
			return
		var k := 1.0 + t / warn
		var hot := _e(0.6, 1.0, k)
		for n in bars.size():
			var L := _lies(bars[n])
			var half: float = float(bars[n]["wide"]) / 2.0 + 0.04
			var long: float = bars[n]["long"]
			_straight(c, L[0], L[1], long, half, 0.0, _e(0.0, 0.42, k), TOLD + n % 2, Color.WHITE.lerp(GOLD, hot * 0.7) * Color(1, 1, 1, 0.62 + 0.38 * hot))
			# (and in the last of it the stroke itself, out of the air)
			var d := (k - 0.72) / 0.28
			if d > 0.0:
				_straight(c, L[0], L[1], long, half * 0.92, 0.0, 1.0, WET + n % 3, Color(1, 1, 1, 0.45 + 0.5 * d), 78.0 * (1.0 - d * d))
		return
	var fade := 1.0
	var dries := false
	if lasting:
		if float(p["dry"]) >= 0.0:
			fade = 1.0 - clampf((t - float(p["dry"])) / float(CE.FILL["dry"]), 0.0, 1.0)
			dries = true
	else:
		if t >= lie:
			return
		fade = 1.0 - _e(lie - 0.5, lie, t)
		dries = t > lie - 0.5
	for n in bars.size():
		var L := _lies(bars[n])
		var u: Vector2 = L[1]
		var half: float = float(bars[n]["wide"]) / 2.0
		var long: float = bars[n]["long"]
		_straight(c, L[0], u, long, half + 0.03, 0.0, 1.0, DRY if dries and fade < 0.6 else WET + n % 3, Color(1, 1, 1, fade))
		if dries:
			continue
		# (it is wet, and hurts: a light goes slowly along its edge)
		if t > 0.45:
			var w := Vector2(u.y, -u.x)
			var s := fposmod(t * 0.3 + n * 0.37, 1.0)
			for sd in [-1.0, 1.0]:
				var a: Vector2 = L[0] + u * long * (s if sd > 0.0 else 1.0 - s) + w * sd * half * 0.94
				var b: Vector2 = a + u * 0.5 * sd
				var on: float = (b - (L[0] as Vector2)).dot(u)
				if on > 0.1 and on < long - 0.1:
					c.draw_line(_at(a), _at(b), Color(PINK, 0.9 * fade), 2.0)
		if t < 0.5:
			var w := Vector2(u.y, -u.x)
			var high := 30.0 if int(p.get("c", 0)) == 0 else 18.0
			for sd in [-1.0, 1.0]:
				_thrown(c, L[0] + w * sd * half, L[0] + u * long + w * sd * half, w * sd, t / 0.5, high, 60 + n * 2 + int(sd > 0.0))


## THE HUSH: one stroke drawn round him, whole but for where the brush came down and left, going out over the floor; inside it the floor is dulled where
## the hairs went, and that dries.
static func _hush(c: CanvasItem, p: Dictionary, t: float) -> void:
	var veil: float = CE.HUSH["veil"]
	if t < 0.0 or t >= veil:
		return
	var m := Vector2(p["x"], p["y"])
	var reach: float = p["a"]
	var g := _e(0.0, float(CE.HUSH["ring"]), t)
	var R := 0.3 + (reach - 0.3) * g
	var out := _e(float(CE.HUSH["ring"]), float(CE.HUSH["ring"]) + 0.4, t)
	var turn := 2.2
	if out < 1.0:
		_bent(c, m, R, 0.3 + 0.22 * g, turn, turn + TAU * 1.02, 0.0, 1.0, WET + 1, Color(1, 1, 1, 1.0 - out))
		_bent(c, m, maxf(0.1, R - 0.75), 0.26, turn + 1.9, turn + 1.9 + TAU * 0.6, 0.0, 1.0, DRY, Color(1, 1, 1, 0.8 * (1.0 - out)))
	var fade := 1.0 - _e(veil - 1.4, veil, t)
	for i in 5:
		var r := reach * (0.16 + 0.17 * i)
		if r < R - 0.6:
			var a := _h(i, 3, 71) * TAU
			_bent(c, m, r, 0.34, a, a + TAU * (0.3 + 0.24 * _h(i, 4, 71)), 0.0, 1.0, DRY, Color(1, 1, 1, 0.3 * fade * _e(0.0, 0.8, R - 0.6 - r)))


## WHERE HE HAS BEEN: the wet of his hem on the floor, drying.
static func _trail(c: CanvasItem, p: Dictionary, t: float) -> void:
	var long: float = p["dur"]
	var k := t / long
	var f := Vector2(p["fx"], p["fy"])
	_straight(c, Vector2(p["x"], p["y"]) - f * 0.34, f, 0.72, 0.36 * (1.0 - 0.3 * k), 0.06, 0.94, DRY if k > 0.35 else int(p["row"]), Color(1, 1, 1, (0.9 if k < 0.35 else 0.75) * (1.0 - _e(0.35, 1.0, k))))
