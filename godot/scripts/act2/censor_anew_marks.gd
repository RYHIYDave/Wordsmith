## WHAT THE CENSOR PAINTED ANEW LAYS ON THE FLOOR (censor_anew.gd CENSOR_ANEW, off): censor_marks.gd hands the drawing of his marks here. Where each is,
## when, whom it strikes and how long it lies are censor_marks.gd's and censor.gd's, and read from them.
##   ALL OF IT IS HIS BRUSH AND WET INK (assets/fx/censor_anew_ink.png, painted by tools/censor_anew_fx_bake.ts): each stroke begins fat where the brush
##   was set down, at the end nearer him, and runs out into bristles, its drops thrown to one side, a light along its one upper edge. STROKES THAT CROSS
##   ARE ONE POOL: one black, no light where one lies in another, the corners between them filled. WHAT IS TO BE STRUCK IS TOLD BY THE BRUSH TOO: a thin
##   first wash runs over the place, its edge burning pink, and goes to gold as the blow comes; nothing that has been struck has any pink. When it stops
##   hurting it soaks into the stone. No more than five strokes lie at once (censor.gd _five).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const GP := preload("res://scripts/act2/gp.gd")
const CE := preload("res://scripts/act2/censor.gd")
const INK := preload("res://assets/fx/censor_anew_ink.png")
const Anew := preload("res://scripts/censor_anew.gd")
## (IN THE LIGHT, censor_anew.gd: the same strokes, swelling, drier at their ends, and wet: tools/censor_anew_fx_bake.ts light)
static var _wetter: Texture2D = null


static func ink() -> Texture2D:
	if not Anew.IN_LIGHT:
		return INK
	if _wetter == null:
		_wetter = load("res://assets/fx/censor_ink_light.png")
	return _wetter


const ROWS := 12.0
## (a row holds its stroke and the drops beside it: so many times the stroke's own width)
const ROOM := 1.6
const BLACK := Color("#090c18")
const DEEP := Color("#05060e")
const LIT := Color("#a4bcd4")
const PINK := Color("#ff4f8a")
const GOLD := Color("#ffd070")
const WET := 0
const LIGHT := 4
const TOLD := 8
const DRY := 10
## How long a stroke takes to soak into the stone once it hurts no more, seconds.
const SOAK := 0.5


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
	c.draw_primitive(PackedVector2Array([a, b, d]), PackedColorArray([col, col, col]), PackedVector2Array([Vector2(u0, v0), Vector2(u1, v0), Vector2(u1, v1)]), ink())
	c.draw_primitive(PackedVector2Array([a, d, e]), PackedColorArray([col, col, col]), PackedVector2Array([Vector2(u0, v0), Vector2(u1, v1), Vector2(u0, v1)]), ink())


## A straight stroke from `o` along `u` (its length `long`), `half` to either side, shown from `s0` to `s1` of it (0 to 1), `z` dots over the floor.
static func _straight(c: CanvasItem, o: Vector2, u: Vector2, long: float, half: float, s0: float, s1: float, row: int, col: Color, z := 0.0) -> void:
	if s1 <= s0 or col.a <= 0.0:
		return
	var w := Vector2(u.y, -u.x) * half * ROOM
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
		var hf := half * ROOM * (1.0 - taper * s)
		var rr := r + 0.12 * sin(s * 9.0) * half
		var qa := _at(m + d * (rr + hf))
		var qb := _at(m + d * maxf(0.0, rr - hf))
		if i > 0:
			_piece(c, pa, qa, qb, pb, su, s, row, col)
		pa = qa
		pb = qb
		su = s


## THE STROKES THAT LIE WET NOW, all of his: [the peril, its beginning, the way it lies, its length, its half width]; found once a picture. `_sign`
## changes with them.
static var _wet: Array = []
static var _wet_at := -1
static var _sign := 0


static func _strokes(P) -> Array:
	var now := Engine.get_process_frames()
	if now == _wet_at:
		return _wet
	_wet_at = now
	_wet = []
	var ids: Array = []
	for p in P.list:
		if p.get("kind") != "a1":
			continue
		var t: float = p["t"]
		match str(p["a1"]):
			"censor:bars":
				if t < 0.0 or int(p["done"]) == 0 or p.has("soak") or (int(p.get("lasting", 0)) == 1 and float(p["dry"]) >= 0.0):
					continue
				for b in p["bars"]:
					var L := _lies(b, p)
					_wet.append([p, L[0], L[1], float(b["long"]), float(b["wide"]) / 2.0])
			"cens:stroke":
				if t < 0.0 or p.has("soak") or t > float(p["dur"]) - SOAK:
					continue
				_wet.append([p, Vector2(p["x"], p["y"]), Vector2(p["fx"], p["fy"]), float(p["a"]), float(p["w"])])
			"censor:line", "censor:margin":
				if t < 0.0 or p.has("soak") or t > float(CE.STRIKE["lie"]) - SOAK:
					continue
				var f := Vector2(p["fx"], p["fy"])
				_wet.append([p, Vector2(p["x"], p["y"]) + f * float(p["b"]), f, minf(float(p["a"]) - float(p["b"]), float(CE.STRIKE["speed"]) * t), _half(p)])
			_:
				continue
		if not p.has("no"):
			p["no"] = randi()
		ids.append(p["no"])
	_sign = hash(ids)
	return _wet


## THE LIGHT ON A STROKE, along its upper edge, where it lies in no other: the pieces of it, from and to (0 to 1). Kept in `p` till what lies there changes.
static func _bare(P, p: Dictionary, n: int, o: Vector2, u: Vector2, long: float, half: float) -> Array:
	var all := _strokes(P)
	if int(p.get("sg", -1)) != _sign:
		p["sg"] = _sign
		p["lt"] = {}
	if p["lt"].has(n):
		return p["lt"][n]
	var w := Vector2(u.y, -u.x)
	if w.x + w.y > 0.0:
		w = -w
	var out: Array = []
	var from := -1.0
	var k := ceili(long / 0.14)
	for i in k + 1:
		var q := o + u * long * (float(i) / k) + w * half * 0.86
		var free := i < k
		if free:
			for s in all:
				if (s[1] as Vector2).is_equal_approx(o) and (s[2] as Vector2).is_equal_approx(u):
					continue
				var d: Vector2 = q - s[1]
				var on: float = d.dot(s[2])
				if on > 0.0 and on < float(s[3]) * 0.9 and absf(d.cross(s[2])) < float(s[4]) * 1.05 + 0.1:
					free = false
					break
		if free and from < 0.0:
			from = float(i) / k
		elif not free and from >= 0.0:
			out.append([from, float(i) / k])
			from = -1.0
	p["lt"][n] = out
	return out


## WHERE TWO CROSS THE INK STANDS: the corners between them filled, a round pool with a restless edge.
static func _pools(P, p: Dictionary, n: int, o: Vector2, u: Vector2, long: float, half: float) -> void:
	for s in _strokes(P):
		if absf(u.dot(s[2])) > 0.8:
			continue
		var den: float = u.cross(s[2])
		var a: float = ((s[1] as Vector2) - o).cross(s[2]) / den
		var b: float = ((s[1] as Vector2) - o).cross(u) / den
		# (both ways of his Redaction at once: the squares between are where one stands, and stay bare)
		if is_same(s[0], p) and int(p.get("c", 0)) == 0:
			continue
		if a < 0.3 or a > long * 0.86 or b < 0.3 or b > float(s[3]) * 0.86:
			continue
		var m := o + u * a
		var at := PackedVector2Array()
		var t0: float = minf(float(p["t"]), float(s[0]["t"]))
		var r0 := (half + float(s[4])) * (0.6 + 0.24 * _e(0.0, 0.5, t0))
		for i in 18:
			at.append(_at(m + Vector2.from_angle(i * TAU / 18.0) * r0 * (0.94 + 0.12 * _h(i, floori(m.x * 2.0), floori(m.y * 2.0)))))
		P.draw_colored_polygon(at, DEEP)


## A WET STROKE, whole: its black, the pools it stands in with others, and its light. `s1`: how far it has run; `f`: how much of it is left as it soaks in.
static func _stroke(P, p: Dictionary, n: int, o: Vector2, u: Vector2, long: float, half: float, s1: float, f := 1.0, z := 0.0) -> void:
	var row := (int(absf(o.x * 3.0 + o.y * 5.0)) + n) % 4
	if f < 1.0:
		# (soaking in: it draws together and pales, and what the hairs left goes after it)
		_straight(P, o, u, long, half * (0.6 + 0.4 * f), 0.02, s1, DRY + n % 2, Color(1, 1, 1, _e(0.0, 0.6, f)))
		_straight(P, o, u, long, half * (0.45 + 0.55 * f), 0.03 * (1.0 - f), s1, WET + row, Color(1, 1, 1, _e(0.35, 1.0, f)), z)
		return
	_straight(P, o, u, long, half, 0.0, s1, WET + row, Color.WHITE, z)
	if s1 < 1.0:
		return
	# (IN THE LIGHT no round pool where two cross: it lay there as a black ball)
	if not Anew.IN_LIGHT:
		_pools(P, p, n, o, u, long, half)
	for q in _bare(P, p, n, o, u, long, half):
		_straight(P, o, u, long, half, q[0], q[1], LIGHT + row, Color.WHITE)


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
		_tri(c, foot - Vector2(wd, 0), foot - Vector2(wd - 2.0, 0), mid - Vector2(1, 0), LIT if r > 0.45 else BLACK)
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
				_line(P, p, Vector2(p["x"], p["y"]), Vector2(p["fx"], p["fy"]), float(p["a"]), t)
		"censor:line":
			var b: float = p["b"]
			var f := Vector2(p["fx"], p["fy"])
			_line(P, p, Vector2(p["x"], p["y"]) + f * b, f, maxf(0.0, float(p["a"]) - b), t)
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


## How much of a mark that lies `long` seconds is left as it soaks in (`soak`: told to go before its time, censor.gd _five).
static func _left_of(p: Dictionary, t: float, long: float) -> float:
	var f := 1.0 - clampf((t - (long - SOAK)) / SOAK, 0.0, 1.0)
	return minf(f, 1.0 - clampf((t - float(p["soak"])) / SOAK, 0.0, 1.0)) if p.has("soak") else f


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
	var fade := _left_of(p, t, long)
	var ran := _e(-0.03, 0.09, t)
	if fade < 1.0:
		_bent(c, m, 1.95, 0.46, a0, a1, 0.0, 1.0, DRY, Color(1, 1, 1, _e(0.0, 0.6, fade)), 0.35)
	_bent(c, m, 1.95, 0.46, a0, a1, 0.0, ran, WET, Color(1, 1, 1, _e(0.35, 1.0, fade)), 0.35)
	if fade >= 1.0 and ran >= 1.0:
		_bent(c, m, 1.95, 0.46, a0, a1, 0.0, 1.0, LIGHT, Color.WHITE, 0.35)
	var q := t / 0.42
	for i in 4:
		var u0 := lerpf(a0, a1, i / 4.0)
		var u1 := lerpf(a0, a1, (i + 1) / 4.0)
		_thrown(c, m + Vector2.from_angle(u0) * 2.4, m + Vector2.from_angle(u1) * 2.4, Vector2.from_angle((u0 + u1) / 2.0), q, 26.0 + 9.0 * i, 40 + i)


## How wide a line's ink is to either side: by how wide it strikes (`w`; the bristles go wider than the wet of it).
static func _half(p: Dictionary) -> float:
	return maxf(0.36, float(p.get("w", 0.0)) * 0.62)


## THE THRUST'S LINE, run out: a wet stroke, its front rearing up; it dries.
static func _line(c, p: Dictionary, o: Vector2, f: Vector2, reach: float, t: float) -> void:
	var lie: float = CE.STRIKE["lie"]
	if t < 0.0 or t >= lie or reach < 0.1:
		return
	var head := minf(reach, float(CE.STRIKE["speed"]) * t)
	var fade := _left_of(p, t, lie)
	if fade <= 0.0:
		return
	_stroke(c, p, 0, o, f, reach, _half(p), head / reach, fade)
	var side := Vector2(f.y, -f.x)
	var gone := (t - reach / float(CE.STRIKE["speed"])) / 0.3
	if gone < 1.0:
		# (its front: a crest of ink, torn, thrown forward and to both sides)
		var wd := _half(p) / 0.36
		var h := (30.0 + 7.0 * wd) * (1.0 - maxf(0.0, gone))
		var m := o + f * head
		var up := _at(m + f * 0.45, h)
		var many := 5 if wd < 1.5 else 9
		for i in many:
			var s := (float(i) / (many - 1) - 0.5) * 0.68 * wd
			var r := _h(i, floori(t * 24.0), 31)
			var foot := _at(m + side * s - f * absf(s) / wd)
			var fw := 5.0 if many == 5 else 11.0
			# (low at its two ends, high in the middle, no two alike)
			var tip := up + _at(side * s) * 0.9 + Vector2(0, (r - 0.4) * 22.0 + 0.45 * h * pow(absf(float(i) / (many - 1) - 0.5) * 2.0, 2.0))
			_tri(c, foot - Vector2(fw, 0), foot + Vector2(fw, 0), tip, BLACK if i % 2 == 0 else DEEP)
			if i % 3 != 1:
				_tri(c, foot - Vector2(fw, 0), foot - Vector2(fw - 2.5, 0), tip, LIT if i * 2 < many - 1 else PINK)
		for sd in [-1.0, 1.0]:
			var back := maxf(0.0, head - 1.7)
			_thrown(c, o + f * back + side * 0.34 * wd * sd, o + f * head + side * 0.34 * wd * sd, side * sd, 0.35 + 0.5 * maxf(0.0, gone), 19.0, 50 + int(sd))


## A bar's beginning on the floor, where the brush is set down (its end nearer him as it was marked), and the way it runs.
static func _lies(b: Dictionary, p: Dictionary) -> Array:
	var u := Vector2(1, 0) if int(b["along"]) == 0 else Vector2(0, 1)
	var m := Vector2(b["x"], b["y"])
	if not b.has("rev"):
		var src = p.get("src")
		b["rev"] = 1 if src != null and is_instance_valid(src) and u.dot(src.world - m) > 0.0 else 0
	if int(b["rev"]) == 1:
		u = -u
	return [m - u * float(b["long"]) / 2.0, u]


## REDACTION'S BARS, his ink's and the hall's: told; struck, the stroke running from where the brush was set down; lying wet; soaked into the stone.
const RUNS := 0.13

## Many side by side, each a little within its own width, so that the bare floor between them is seen; the more so where they cross.
static func _thin(p: Dictionary) -> float:
	if int(p.get("c", 0)) != 0:
		return 1.0
	return 0.84 if int(p["bars"][0]["along"]) == int(p["bars"].back()["along"]) else 0.72


static func _bars(c, p: Dictionary, t: float) -> void:
	var bars: Array = p["bars"]
	var warn: float = CE.REDACT["warn"]
	if t < 0.0:
		if t < -warn:
			return
		var k := 1.0 + t / warn
		var hot := _e(0.6, 1.0, k)
		for n in bars.size():
			var L := _lies(bars[n], p)
			_straight(c, L[0], L[1], float(bars[n]["long"]), float(bars[n]["wide"]) / 2.0 + 0.02, 0.0, _e(0.0, 0.42, k), TOLD + n % 2, Color.WHITE.lerp(GOLD, hot * 0.7) * Color(1, 1, 1, 0.62 + 0.38 * hot))
			# (the brush is on it already as it is struck, and is through as the blow counts: it lands whole)
			if t > -RUNS:
				_stroke(c, p, n, L[0], L[1], float(bars[n]["long"]), float(bars[n]["wide"]) / 2.0 * _thin(p), minf(0.99, 1.0 + t / RUNS))
		return
	var fade := 1.0
	if int(p.get("lasting", 0)) == 1:
		if float(p["dry"]) >= 0.0:
			fade = 1.0 - clampf((t - float(p["dry"])) / SOAK, 0.0, 1.0)
	else:
		fade = _left_of(p, t, float(CE.REDACT["lie"]))
	if fade <= 0.0:
		return
	var thin := _thin(p)
	for n in bars.size():
		var L := _lies(bars[n], p)
		var u: Vector2 = L[1]
		var half: float = float(bars[n]["wide"]) / 2.0
		var long: float = bars[n]["long"]
		_stroke(c, p, n, L[0], u, long, half * thin, 1.0, fade)
		if t < 0.5 and fade >= 1.0:
			# (thrown up off its one side, the side its drops lie on, and most where it was set down)
			var w := Vector2(u.y, -u.x) * (1.0 if n % 2 == 0 else -1.0)
			var high := 34.0 if int(p.get("c", 0)) == 0 else 20.0
			_thrown(c, L[0] + w * half, L[0] + u * long * 0.45 + w * half, w, t / 0.5, high, 60 + n * 2)
			_thrown(c, L[0] + u * long * 0.45 + w * half, L[0] + u * long * 0.9 + w * half, w, t / 0.4, high * 0.5, 61 + n * 2)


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
		_bent(c, m, R, 0.28 + 0.2 * g, turn, turn + TAU * 1.02, 0.0, 1.0, WET + 1, Color(1, 1, 1, 1.0 - out))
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
	if int(p.get("wet", 0)) == 1:
		# (he goes unseen: this is all there is of him, and it is wet)
		var o := Vector2(p["x"], p["y"]) - f * 0.36
		_straight(c, o, f, 0.8, 0.44 * (1.0 - 0.3 * k), 0.06, 0.94, WET + int(p["row"]), Color(1, 1, 1, 1.0 - k * k))
		_straight(c, o, f, 0.8, 0.44, 0.06, 0.94, LIGHT + int(p["row"]), Color(1, 1, 1, 1.0 - minf(1.0, k * 1.6)))
		return
	_straight(c, Vector2(p["x"], p["y"]) - f * 0.34, f, 0.72, 0.36 * (1.0 - 0.3 * k), 0.06, 0.94, DRY + int(p["row"]) % 2, Color(1, 1, 1, 0.9 * (1.0 - k)))
