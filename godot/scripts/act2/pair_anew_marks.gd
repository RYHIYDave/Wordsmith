## WHAT THE PAIR PAINTED ANEW LEAVE ON THE FLOOR (pair_anew.gd PAIR_ANEW; act2/pair_marks.gd hands its drawing here with it on; what strikes, when and
## how far is still its own). MADE OF THE BLEACHING GROUND'S TRADE: no ink, no rings, no dashes.
##   A WARNING is DYE SOAKING INTO THE GROUND: it spreads, ragged, to the very edge of what will be struck and fills it as the blow lands; over it the
##   shadow of what is coming: the shears' two blades closing, the needle sliding to its place.
##   THE SHEARS cut: the ground opens in long slits, their lips lifted. THE RUSH ploughs a wet lane. INK LINES are BLACK THREAD: thrown slack across the
##   floor, drawn tight, burning; and torn up out of it. THEIR ULTIMATE is A SHEET: it falls along the strip crooked, in folds; the shears pin it; the
##   needle runs a seam down it; the seam is ripped, from its far end, and it goes up in rags. OVERWRITE: great black stitches over the Scraper's back.
## Flat pieces with edges, in picture dots (two a game pixel).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const GP := preload("res://scripts/act2/gp.gd")
const SR := preload("res://scripts/act2/scraper.gd")
const QL := preload("res://scripts/act2/quill.gd")
const At := preload("res://scripts/pair_anew_at.gd")

const DYE: Array[Color] = [Color("#3c0e3c"), Color("#64123f"), Color("#961a4c"), Color("#d42c62"), Color("#ff5c8a"), Color("#ffb070")]
const INDIGO: Array[Color] = [Color("#0c0826"), Color("#1a1748"), Color("#2c3070"), Color("#5c74a4")]
const LINEN: Array[Color] = [Color("#5a5282"), Color("#8c86a6"), Color("#bcb6c0"), Color("#e4dccc"), Color("#fff8e6")]
const EARTH: Array[Color] = [Color("#1c1626"), Color("#3a2e3a"), Color("#6a5850"), Color("#a08c70"), Color("#d6c49c")]
const THREAD := Color("#0c0a20")
const SHINE := Color("#8c9ab8")


static func _sm(v: float) -> float:
	var c := clampf(v, 0.0, 1.0)
	return c * c * (3.0 - 2.0 * c)


## Its place on the floor, `f` tiles ahead and `s` to its left, picture dots; `up` dots over it.
static func _on(o: Vector2, d: Vector2, f: float, s: float, up := 0.0) -> Vector2:
	var w := o + d * f + Vector2(d.y, -d.x) * s
	return (Iso.to_screen(w.x, w.y) - Vector2(0, up)).round()


static func _poly(c: CanvasItem, pts: PackedVector2Array, col: Color) -> void:
	if col.a <= 0.0 or pts.size() < 3:
		return
	var area := 0.0
	for i in pts.size():
		area += pts[i].cross(pts[(i + 1) % pts.size()])
	if absf(area) < 2.0:
		return
	if pts.size() == 3 or not Geometry2D.triangulate_polygon(pts).is_empty():
		c.draw_colored_polygon(pts, col)


## A stroke from `a` to `b`, so wide at each, with square ends.
static func _bar(c: CanvasItem, a: Vector2, b: Vector2, wa: float, wb: float, col: Color) -> void:
	var n := (b - a).orthogonal().normalized()
	if n == Vector2.ZERO:
		return
	_poly(c, PackedVector2Array([a + n * wa, b + n * wb, b - n * wb, a - n * wa]), col)


## DYE SOAKING IN: the outline `out` (points [ahead, left] round their middle `mid`) filled from there to `k` of its size, its edge torn and run out in
## tongues along the ground's seams; at the full (k 1) it is the outline, and its rim burns here and there.
static func _soak(c: CanvasItem, o: Vector2, d: Vector2, out: Array, mid: Vector2, k: float, seed: int, a := 1.0) -> void:
	if k <= 0.0:
		return
	var g := 0.25 + 0.75 * _sm(k)
	# (its edge, a point every sixth of a tile)
	var edge: Array[Vector2] = []
	for i in out.size():
		var p := Vector2(out[i][0], out[i][1])
		var q := Vector2(out[(i + 1) % out.size()][0], out[(i + 1) % out.size()][1])
		var m := maxi(1, int(p.distance_to(q) / 0.17))
		for j in m:
			edge.append(p.lerp(q, float(j) / m))
	var n := edge.size()
	var rim := PackedVector2Array()
	for ring in 3:
		var pts := PackedVector2Array()
		var least: float = [0.0, 0.1, 0.34][ring]
		var rough := 1.0
		# (a narrow lane bitten into from both sides may cross itself, and cannot be filled: then it is torn less)
		for again in 7:
			pts = _torn(o, d, edge, mid, g, k, seed, ring, least * rough, rough)
			if not Geometry2D.triangulate_polygon(pts).is_empty():
				break
			rough *= 0.72
		_poly(c, pts, Color([DYE[2], DYE[1], DYE[0]][ring], [0.3 + 0.2 * k, 0.42, 0.45][ring] * a))
		if ring == 0:
			rim = pts
	for i in n:
		# (in runs: burning, then not)
		if GP.hash(i / 4, 11, seed) > 0.3 + 0.3 * k or GP.hash(i, 12, seed) > 0.85:
			continue
		_bar(c, rim[i], rim[(i + 1) % n], 1.6, 1.0, Color(DYE[5] if k > 0.8 and GP.hash(i / 4, 14, seed) > 0.5 else DYE[4], a))


static var _bit := {}

## How deep the edge is bitten at each of its points, reckoned once: broad waves, small teeth, and now and then a deep bite; and how late the dye comes there.
static func _bites(seed: int, ring: int) -> Array:
	var key := seed * 4 + ring
	if not _bit.has(key):
		var a := PackedFloat32Array()
		var late := PackedFloat32Array()
		for i in 256:
			a.append(0.1 * GP.hash(i / 5, 3 + ring, seed) + 0.11 * GP.hash(i, 7 + ring, seed) + (0.22 if GP.hash(i / 2, 13 + ring, seed) > 0.84 else 0.0))
			late.append(GP.hash(i / 3, 5, seed))
		_bit[key] = [a, late]
	return _bit[key]


## (the dye's edge, one of its three depths, `least` within the outline, its teeth and bites `rough` of their size)
static func _torn(o: Vector2, d: Vector2, edge: Array[Vector2], mid: Vector2, g: float, k: float, seed: int, ring: int, least: float, rough: float) -> PackedVector2Array:
	var pts := PackedVector2Array()
	var n := edge.size()
	var B: Array = _bites(seed, ring)
	# (at a corner two bites would cross: there it is nearly whole)
	var near := PackedFloat32Array()
	near.resize(n)
	near.fill(1.0)
	for i in n:
		if (edge[i] - edge[(i + n - 1) % n]).normalized().dot((edge[(i + 1) % n] - edge[i]).normalized()) < 0.8:
			for j in range(-3, 4):
				near[(i + j + n) % n] = minf(near[(i + j + n) % n], 0.12 + 0.2 * absi(j))
	for i in n:
		var tangent := edge[(i + 1) % n] - edge[(i + n - 1) % n]
		var way := mid - edge[i]
		var inward := Vector2(-tangent.y, tangent.x).normalized()
		if inward.dot(way) < 0.0:
			inward = -inward
		var p := edge[i] + inward * minf(way.length() * 0.8, least + near[i] * rough * 1.25 * (B[0][i % 256] + (1.0 - k) * 0.5 * B[1][i % 256]))
		p = mid.lerp(p, g)
		pts.append(_on(o, d, p.x, p.y))
	return pts


static func _round(f: float, s: float, r: float, n := 26) -> Array:
	var out: Array = []
	for i in n:
		out.append([f + cos(TAU * i / n) * r, s + sin(TAU * i / n) * r])
	return out


static func _fan(reach: float, half: float) -> Array:
	var out: Array = [[0.0, 0.0]]
	var h := deg_to_rad(half)
	for i in 27:
		var a := -h + 2.0 * h * i / 26.0
		out.append([cos(a) * reach, sin(a) * reach])
	return out


static func _box(f0: float, f1: float, half: float) -> Array:
	var out: Array = []
	var n := maxi(3, int(absf(f1 - f0) * 2.0))
	for i in n + 1:
		out.append([lerpf(f0, f1, float(i) / n), -half])
	for i in n + 1:
		out.append([lerpf(f1, f0, float(i) / n), half])
	return out


## Pieces flung up from (f, s) and come down: clods, rags, drops. `cols` by turns; `big` dots across; gone `life` after.
static func _fling(c: CanvasItem, o: Vector2, d: Vector2, f: float, s: float, t: float, n: int, reach: float, up: float, big: float, cols: Array, seed: int, life := 0.5, along := 0.0, across := 0.0) -> void:
	if t < 0.0 or t >= life:
		return
	var k := t / life
	for i in n:
		if GP.hash(i, 9, seed) < (k - 0.6) * 2.4:
			continue
		var a := GP.hash(i, 1, seed) * TAU
		var r := reach * (0.3 + 0.7 * GP.hash(i, 2, seed)) * (1.0 - (1.0 - k) * (1.0 - k))
		var z := up * (0.35 + 0.65 * GP.hash(i, 3, seed)) * 4.0 * k * (1.0 - k)
		var p := _on(o, d, f + along * (GP.hash(i, 5, seed) - 0.5) + cos(a) * r, s + across * (GP.hash(i, 6, seed) - 0.5) + sin(a) * r, z)
		var w := big * (0.5 + 0.7 * GP.hash(i, 4, seed))
		var g := a * 2.0 + k * (6.0 + 9.0 * GP.hash(i, 8, seed))
		var u := Vector2(cos(g), sin(g) * 0.7) * w
		var v := Vector2(-sin(g), cos(g)) * w * (0.25 + 0.4 * absf(sin(g * 1.7)))
		_poly(c, PackedVector2Array([(p - u).round(), (p + v).round(), (p + u * 0.8).round(), (p - v * 0.7).round()]), cols[i % cols.size()])


## A SLIT cut in the ground along `ps` ([ahead, left]), `w` tiles across at its widest: deep, one lip lit and one dark, chips along it; `a` how much is left.
static func _slit(c: CanvasItem, o: Vector2, d: Vector2, ps: Array, w: float, a: float, seed: int) -> void:
	if a <= 0.0 or ps.size() < 2:
		return
	var L: Array = []
	var R: Array = []
	var n := ps.size()
	for i in n:
		var p := Vector2(ps[i][0], ps[i][1])
		var q := Vector2(ps[mini(n - 1, i + 1)][0], ps[mini(n - 1, i + 1)][1]) - Vector2(ps[maxi(0, i - 1)][0], ps[maxi(0, i - 1)][1])
		var side := q.orthogonal().normalized() * w * sin(PI * (0.06 + 0.88 * i / (n - 1.0))) * (0.7 + 0.5 * GP.hash(i, 1, seed)) * a
		L.append(p + side)
		R.append(p - side)
	for layer in 3:
		var pts := PackedVector2Array()
		var by: float = [1.7, 1.0, 0.45][layer]
		var sh: Vector2 = [Vector2(0, -2), Vector2.ZERO, Vector2(0, 1)][layer]
		for i in n:
			var m: Vector2 = (L[i] + R[i]) / 2.0
			var p: Vector2 = m + (L[i] - m) * by
			pts.append(_on(o, d, p.x, p.y) + sh)
		for i in range(n - 1, -1, -1):
			var m: Vector2 = (L[i] + R[i]) / 2.0
			var p: Vector2 = m + (R[i] - m) * by
			pts.append(_on(o, d, p.x, p.y) + sh)
		_poly(c, pts, Color([EARTH[3], EARTH[1], EARTH[0]][layer], [0.8, 0.95, 1.0][layer] * minf(1.0, a * 2.0)))


# --- as pair_marks.gd draws them -------------------------------------------------------------------------------------------------------------------

static func draw(P, p: Dictionary, line_t: float, through: Callable, mr: float) -> void:
	var t: float = p["t"]
	var o := Vector2(p["x"], p["y"])
	var d := Vector2(p["fx"], p["fy"]).normalized()
	var src = p.get("src")
	match str(p["a1"]):
		"scraper:aim":
			if src == null or not is_instance_valid(src) or src.h2 == null or src.h2.act == null:
				return
			var T: float = src.h2.act["t"]
			match int(p["c"]):
				0:
					_snap_warn(P, src.world, src.face, maxf(0.02, through.call(T, 0.04, SR.SNAP_HIT)))
				1:
					var from := Vector2(src.h2.act["x"], src.h2.act["y"])
					var k: float = maxf(0.02, through.call(T, 0.05, SR.RUSH["go"]))
					# (it runs out behind it down the lane, as water does down a gutter)
					_soak(P, from, src.face, _box(0.0, -SR.RUSH_LANE * (0.2 + 0.8 * _sm(k * 1.15)), SR.RUSH_HALF), Vector2(-SR.RUSH_LANE * 0.5 * (0.2 + 0.8 * _sm(k * 1.15)), 0.0), 0.72 + 0.28 * k, 6151)
				2:
					var k: float = maxf(0.02, through.call(T, 0.1, SR.SCOUR["slam"]))
					_soak(P, src.world, src.face, _fan(SR.SCOUR_REACH, SR.SCOUR_HALF), Vector2(0.5, 0.0), k, 6152)
				3:
					_sheet_falls(P, src.world, src.face, maxf(0.02, through.call(T, 0.1, SR.STRIP_SLAM)))
		"scraper:snap":
			_snap(P, o, d, t)
		"scraper:scour":
			_scour(P, o, d, t, mr)
		"scraper:rush":
			var run: float = float(SR.RUSH["stop"]) - float(SR.RUSH["go"])
			_wake(P, o, d, t, SR.RUSH_TILES * _sm(minf(t * mr, run) / run))
		"scraper:strip":
			var rate: float = SR.COMBO["rate"]
			if int(p["done"]) == 1:
				_ripped(P, o, d, (t - float(p["c"])) * rate)
			else:
				var a := 1.0 if int(p["done"]) == 0 else clampf((float(p["dur"]) - t) / 0.5, 0.0, 1.0)
				_sheet(P, o, d, t * rate, float(p["b"]), a)
		"quill:aim":
			if src == null or not is_instance_valid(src) or src.h2 == null or src.h2.act == null:
				return
			_stab_warn(P, src.world, src.face, maxf(0.02, through.call(float(src.h2.act["t"]), 0.04, QL.STAB_HIT)))
		"quill:stab":
			_stab(P, o, d, t)
		"quill:line":
			if int(p["done"]) == 2 and line_t > QL.LINE_STROKE + QL.LINE_BURST_AFTER:
				return
			_thread(P, o, d, int(p["c"]), line_t)


# --- the Scraper's ---

static func _snap_warn(c: CanvasItem, o: Vector2, d: Vector2, k: float) -> void:
	var m := Vector2(SR.SNAP_AT.x, SR.SNAP_AT.y)
	_soak(c, o, d, _round(m.x, m.y, SR.SNAP_R), m, k, 6101)
	# (over it the shears' own shadow, shutting)
	var open := deg_to_rad(lerpf(52.0, 4.0, k * k))
	var root := m + Vector2(-SR.SNAP_R * 1.05, 0.0)
	for s in [1.0, -1.0]:
		var pts := PackedVector2Array()
		for q in [[0.0, 0.05], [0.25, 0.3], [0.62, 0.27], [1.0, 0.0], [0.6, -0.03], [0.0, -0.03]]:
			var v := Vector2(q[0] * SR.SNAP_R * 2.05, s * q[1] * SR.SNAP_R).rotated(s * open * 0.5) + root
			pts.append(_on(o, d, v.x, v.y))
		_poly(c, pts, Color(INDIGO[0], 0.45 + 0.35 * k))


static func _snap(c: CanvasItem, o: Vector2, d: Vector2, t: float) -> void:
	var a := 1.0 - _sm((t - 0.4) / (SR.SNAP_FOR - 0.4))
	var m := SR.SNAP_AT
	for s in [1.0, -1.0]:
		var ps: Array = []
		# (it opens as the blades shut, from their rivet to their points: with the edge, never ahead of it)
		var run := 0.35 + 0.65 * _sm(t / 0.09)
		for i in 8:
			var u := i / 7.0 * run
			ps.append([m.x - 1.05 + 2.1 * u, m.y + s * (0.62 * sin(u * PI * 0.72) - 0.12 + 0.05 * sin(u * 19.0))])
		_slit(c, o, d, ps, 0.13, a, 6111 + int(s))
	if t < 0.07:
		# (two frames of light, torn: where the blades met)
		for i in 5:
			var g := -0.9 + 0.45 * i + 0.2 * GP.hash(i, 2, 6113)
			var f := 0.5 + 0.7 * GP.hash(i, 3, 6113)
			_bar(c, _on(o, d, m.x + 0.4, m.y, 12.0), _on(o, d, m.x + 0.4 + cos(g) * f, m.y + sin(g) * f, 12.0 + 16.0 * GP.hash(i, 4, 6113)), 5.0, 0.6, DYE[5] if i % 2 else LINEN[4])
	_fling(c, o, d, m.x, m.y, t, 12, SR.SNAP_R * 1.1, 46.0, 7.0, [EARTH[2], EARTH[3], DYE[2], EARTH[1]], 6112, 0.5)


static func _scour(c: CanvasItem, o: Vector2, d: Vector2, t: float, rate: float) -> void:
	if t > SR.SCOUR_FOR:
		return
	var ts := t * rate
	var swept := _sm(ts / 0.5)
	var a := 1.0 - _sm((t - SR.SCOUR_FOR * 0.45) / (SR.SCOUR_FOR * 0.55))
	var h := deg_to_rad(SR.SCOUR_HALF)
	for s in [1.0, -1.0]:
		# (the ground laid bare behind each claw: torn at its rim)
		var pts := PackedVector2Array([_on(o, d, 1.0, 0.0)])
		for i in 15:
			var g: float = s * (h - h * swept * i / 14.0)
			var r: float = SR.SCOUR_REACH * (0.93 + 0.07 * GP.hash(i, 1, 6201))
			pts.append(_on(o, d, cos(g) * r, sin(g) * r))
		_poly(c, pts, Color(EARTH[1], 0.5 * a))
		for q in 3:
			var r: float = SR.SCOUR_REACH * (0.52 + 0.2 * q)
			var ps: Array = []
			for i in 12:
				var g: float = s * (h - h * swept * i / 11.0)
				ps.append([cos(g) * r, sin(g) * r])
			if swept > 0.06:
				_slit(c, o, d, ps, 0.13, a, 6210 + q)
		# (what each claw throws before it)
		var g2: float = s * (h - h * swept)
		for q in 3:
			var born := 0.1 * q + 0.04
			_fling(c, o, d, cos(s * (h - h * _sm(born / 0.5))) * 3.2, sin(s * (h - h * _sm(born / 0.5))) * 3.2, ts - born, 7, 0.9, 58.0, 7.5, [EARTH[3], EARTH[2], LINEN[2], EARTH[1]], 6230 + q + int(s) * 9, 0.42, 0.6, 0.6)
		if ts < 0.55:
			_bar(c, _on(o, d, cos(g2) * 2.0, sin(g2) * 2.0, 5.0), _on(o, d, cos(g2) * 3.9, sin(g2) * 3.9, 7.0), 1.0, 4.0, Color(DYE[5], 0.85))
	if t < 0.5:
		for s in [1.0, -1.0]:
			_fling(c, o, d, cos(h) * 3.2, s * sin(h) * 3.2, t, 10, 1.0, 70.0, 9.0, [EARTH[2], EARTH[3], EARTH[1]], 6250 + int(s), 0.5)


static func _wake(c: CanvasItem, o: Vector2, d: Vector2, t: float, gone: float) -> void:
	var a := 1.0 - _sm((t - 0.5) / SR.RUSH_WAKE_FOR)
	if a <= 0.0 or gone < 0.1:
		return
	var back := gone + 2.0
	# (the lane wet, its edges in tongues; two furrows where its sides went)
	var out := PackedVector2Array()
	var n := 14
	for i in n + 1:
		out.append(_on(o, d, 0.4 - back * i / n, -SR.RUSH_HALF * (0.62 + 0.34 * GP.hash(i, 1, 6301))))
	for i in range(n, -1, -1):
		out.append(_on(o, d, 0.4 - back * i / n, SR.RUSH_HALF * (0.62 + 0.34 * GP.hash(i, 2, 6301))))
	_poly(c, out, Color(INDIGO[1], 0.5 * a))
	for s in [-0.72, 0.66, 0.05]:
		var ps: Array = []
		for i in 13:
			ps.append([-0.2 - (back - 0.4) * i / 12.0, s * SR.RUSH_HALF + 0.09 * sin(i * 1.9 + s * 7.0)])
		_slit(c, o, d, ps, 0.15 if absf(s) > 0.5 else 0.08, a, 6310 + int(s * 10.0))
	for q in 5:
		var at: float = 1.0 + 1.25 * q
		if gone + 1.2 < at:
			continue
		for s in [1.0, -1.0]:
			_fling(c, o, d, -at, s * 0.9, t - 0.07 * q, 6, 0.8, 52.0, 7.5, [INDIGO[2], EARTH[2], INDIGO[3], EARTH[3]], 6320 + q * 2 + int(s), 0.5)


# --- their ultimate: the sheet ---

const FOLDS := 9

## Where the sheet's edge is, `u` of the way along it (0 its near end), on side `s`; crooked, as it fell; `taut` 1: pulled straight.
static func _hem(u: float, s: float, taut: float) -> float:
	var loose := 0.17 * sin(u * 8.0 + s * 1.3) + 0.09 * sin(u * 21.0 + s * 4.0)
	return s * SR.STRIP_HALF + loose * (1.0 - 0.45 * taut)


static func _sheet_falls(c: CanvasItem, o: Vector2, d: Vector2, k: float) -> void:
	# (first the dye that says where; the sheet comes down out of the air onto it, its shadow before it)
	_soak(c, o, d, _box(SR.STRIP_FROM, SR.STRIP_FROM + SR.STRIP_TILES, SR.STRIP_HALF), Vector2(SR.STRIP_FROM + SR.STRIP_TILES * 0.5, 0.0), 0.5 + 0.5 * k, 6401)
	if k > 0.45:
		_cloth(c, o, d, 1.0, 0.0, 64.0 * (1.0 - _sm((k - 0.45) / 0.55)), 0.9, 1.0)


## The sheet as it lies: in folds, lit and shaded by turns; `up` dots over the floor; `taut`; as far as `run` of its length from its near end; `a`.
static func _cloth(c: CanvasItem, o: Vector2, d: Vector2, run: float, taut: float, up: float, a: float, grown: float) -> void:
	for i in FOLDS:
		var u0 := float(i) / FOLDS
		var u1 := float(i + 1) / FOLDS
		if u0 >= run:
			break
		u1 = minf(u1, run)
		var lean := (0.16 * sin(i * 2.4) * (1.0 - 0.8 * taut)) / SR.STRIP_TILES
		var z0 := up + (3.0 + 4.0 * GP.hash(i, 1, 6411)) * (1.0 - 0.7 * taut) * (i % 2) + up * 0.35 * sin(u0 * 7.0)
		var z1 := up + (3.0 + 4.0 * GP.hash(i + 1, 1, 6411)) * (1.0 - 0.7 * taut) * ((i + 1) % 2) + up * 0.35 * sin(u1 * 7.0)
		var F := func(u: float) -> float: return SR.STRIP_FROM + SR.STRIP_TILES * u
		var pts := PackedVector2Array([_on(o, d, F.call(u0 + lean), _hem(u0, -1.0, taut) * grown, z0), _on(o, d, F.call(u1 + lean), _hem(u1, -1.0, taut) * grown, z1),
			_on(o, d, F.call(u1 - lean), _hem(u1, 1.0, taut) * grown, z1), _on(o, d, F.call(u0 - lean), _hem(u0, 1.0, taut) * grown, z0)])
		_poly(c, pts, Color(LINEN[3 if i % 2 else 2], a))
		# (each fold's dark side, and the light along its back)
		if taut < 0.95:
			_bar(c, pts[1], pts[2], 2.6 * (1.0 - 0.6 * taut), 1.6 * (1.0 - 0.6 * taut), Color(LINEN[0] if i % 2 else LINEN[4], a))
	if run >= 1.0:
		for i in 7:
			var s := -1.0 + i / 3.0
			var e := _on(o, d, SR.STRIP_FROM + SR.STRIP_TILES, s * SR.STRIP_HALF * 0.92, up)
			_bar(c, e, _on(o, d, SR.STRIP_FROM + SR.STRIP_TILES + 0.12 + 0.12 * GP.hash(i, 2, 6412), s * SR.STRIP_HALF * 0.95, up), 3.0, 0.8, Color(LINEN[2], a))


static func _sheet(c: CanvasItem, o: Vector2, d: Vector2, t: float, written: float, a: float) -> void:
	_soak(c, o, d, _box(SR.STRIP_FROM, SR.STRIP_FROM + SR.STRIP_TILES, SR.STRIP_HALF), Vector2(SR.STRIP_FROM + SR.STRIP_TILES * 0.5, 0.0), 1.0, 6401, 0.8 * a)
	# (pinned: a wave of it runs out from the shears, and it lies tight)
	_cloth(c, o, d, 1.0, _sm(t / 0.5), 0.0, a, 0.93)
	if t < 0.5:
		var f: float = SR.STRIP_FROM + SR.STRIP_TILES * _sm(t / 0.5)
		_bar(c, _on(o, d, f, -SR.STRIP_HALF, 9.0), _on(o, d, f, SR.STRIP_HALF, 9.0), 4.0, 4.0, Color(LINEN[4], a))
		_bar(c, _on(o, d, f + 0.18, -SR.STRIP_HALF, 0.0), _on(o, d, f + 0.18, SR.STRIP_HALF, 0.0), 3.0, 3.0, Color(LINEN[0], a))
		_fling(c, o, d, SR.STRIP_FROM + 0.3, 0.0, t, 12, 1.0, 56.0, 8.0, [EARTH[2], EARTH[3], LINEN[2]], 6421, 0.5)
	if written <= 0.0:
		return
	# THE SEAM: great cross stitches down its middle from its far end, drawn so hard that the cloth puckers; the dye runs along it
	var n := 10
	var w0 := 1.0 - clampf(written, 0.0, 1.0)
	for i in n:
		var u := (i + 0.5) / n
		if u < w0:
			continue
		var f: float = SR.STRIP_FROM + SR.STRIP_TILES * u
		var hot := clampf(1.0 - (u - w0) * 3.0, 0.0, 1.0)
		var w := 0.3 + 0.26 * GP.hash(i, 1, 6431)
		_poly(c, PackedVector2Array([_on(o, d, f - 0.19, 0.0), _on(o, d, f, -w * 1.5), _on(o, d, f + 0.19, 0.0), _on(o, d, f, w * 1.5)]), Color(LINEN[1], 0.8 * a))
		_poly(c, PackedVector2Array([_on(o, d, f - 0.22, -0.07), _on(o, d, f + 0.22, -0.1), _on(o, d, f + 0.22, 0.09), _on(o, d, f - 0.22, 0.12)]), Color(DYE[3 if hot > 0.4 else 2], a))
		for s in [1.0, -1.0]:
			var lean := 0.2 + 0.12 * GP.hash(i, 3 + int(s), 6431)
			_bar(c, _on(o, d, f - lean, -s * w), _on(o, d, f + lean, s * w), 1.9, 1.5, Color(DYE[4] if hot > 0.65 else THREAD, a))




static func _ripped(c: CanvasItem, o: Vector2, d: Vector2, t: float) -> void:
	var far: float = SR.STRIP_FROM + SR.STRIP_TILES
	var run := _sm(t / SR.STRIP_BURST_RUN)
	if run < 1.0:
		_cloth(c, o, d, 1.0 - run, 1.0, 0.0, 1.0, 0.93)
	var a := 1.0 - _sm((t - SR.STRIP_BURST_RUN - 0.25) / (SR.STRIP_STAIN_FOR - 0.25))
	# (under it the ground split along the seam)
	var ps: Array = []
	for i in 14:
		ps.append([far - SR.STRIP_TILES * run * i / 13.0, 0.16 * sin(i * 2.3) + 0.06 * sin(i * 5.1)])
	if run > 0.05:
		_soak(c, o, d, _box(far - SR.STRIP_TILES * run, far, SR.STRIP_HALF), Vector2(far - SR.STRIP_TILES * run * 0.5, 0.0), 1.0, 6402, 0.7 * a)
		_slit(c, o, d, ps, 0.26, a, 6441)
	# THE RIP: the two halves torn up on either side of it, a wall of rags as high as he is, running down on him
	for i in 9:
		var u := (i + 0.5) / 9.0
		var born: float = SR.STRIP_BURST_RUN * (0.12 + 0.76 * u)
		var s := t - born
		if s < 0.0 or s > SR.STRIP_BURST_FOR:
			continue
		var k: float = s / SR.STRIP_BURST_FOR
		var f: float = far - SR.STRIP_TILES * u
		var z := sin(PI * minf(1.0, k * 1.15 + 0.12)) * (74.0 + 30.0 * GP.hash(i, 1, 6450))
		for side in [1.0, -1.0]:
			var lean := 0.15 + 0.55 * k
			var pts := PackedVector2Array([_on(o, d, f - 0.42, side * 0.1), _on(o, d, f - 0.3, side * (lean + 0.1), z * 0.62), _on(o, d, f - 0.05, side * (lean + 0.3), z), _on(o, d, f + 0.12, side * lean, z * 0.7), _on(o, d, f + 0.3, side * (lean + 0.2), z * 0.86), _on(o, d, f + 0.42, side * 0.12)])
			_poly(c, pts, LINEN[(3 if side > 0.0 else 1)])
			_poly(c, PackedVector2Array([pts[0], _on(o, d, f - 0.12, side * lean * 0.6, z * 0.42), pts[5]]), DYE[3] if k < 0.4 else DYE[1])
		if k < 0.3:
			_bar(c, _on(o, d, f, 0.0), _on(o, d, f, 0.0, z * 1.1), 6.0, 0.6, DYE[5])
	for i in 6:
		_fling(c, o, d, far - SR.STRIP_TILES * (i + 0.5) / 6.0, 0.0, t - SR.STRIP_BURST_RUN * (i + 0.5) / 6.0, 9, 1.3, 96.0, 10.0, [LINEN[3], LINEN[1], THREAD, LINEN[4], EARTH[2]], 6460 + i, 0.75, 0.6, 0.6)


# --- the Quill's ---

static func _stab_warn(c: CanvasItem, o: Vector2, d: Vector2, k: float) -> void:
	_soak(c, o, d, _round(QL.STAB_AT, 0.0, QL.STAB_R), Vector2(QL.STAB_AT, 0.0), k, 6501)
	# (the needle's shadow, sliding in to the place)
	var tip := lerpf(QL.STAB_AT + 1.9, QL.STAB_AT, k * k)
	_bar(c, _on(o, d, tip + 1.5, 0.35), _on(o, d, tip, 0.0), 4.5, 0.6, Color(INDIGO[0], 0.45 + 0.4 * k))


static func _stab(c: CanvasItem, o: Vector2, d: Vector2, t: float) -> void:
	var a := 1.0 - _sm((t - 0.35) / (QL.STAB_FOR - 0.35))
	var m := Vector2(QL.STAB_AT, 0.0)
	# (the ground starred round the hole: five torn cracks of unlike length)
	for i in 5:
		var g := TAU * i / 5.0 + 0.6 * GP.hash(i, 1, 6511)
		var L: float = QL.STAB_R * (0.55 + 0.42 * GP.hash(i, 2, 6511)) * (0.25 + 0.75 * _sm(t / 0.1))
		var ps: Array = []
		for j in 5:
			var u := j / 4.0
			ps.append([m.x + cos(g + 0.3 * sin(j * 2.0 + i)) * L * u, sin(g + 0.3 * sin(j * 2.0 + i)) * L * u])
		_slit(c, o, d, ps, 0.1, a, 6512 + i)
	if t < 0.07:
		for i in 4:
			var g := TAU * i / 4.0 + 0.5
			_bar(c, _on(o, d, m.x, 0.0, 4.0), _on(o, d, m.x + cos(g) * 0.8, sin(g) * 0.8, 8.0 + 12.0 * (i % 2)), 4.0, 0.6, DYE[5] if i % 2 else LINEN[4])
	_fling(c, o, d, m.x, 0.0, t, 13, QL.STAB_R, 58.0, 6.5, [EARTH[2], EARTH[3], EARTH[1], DYE[2]], 6520, 0.5)


## A LINE OF THREAD across the floor: thrown slack; drawn tight, the wet it lies in spreading to what it will take, burning hotter; torn up.
static func _thread(c: CanvasItem, o: Vector2, d: Vector2, i: int, t: float) -> void:
	if t < 0.0:
		return
	var ahead: float = QL.LINES_AT[clampi(i, 0, 2)]
	var laid := _sm(t / QL.LINE_STROKE)
	var bursts: float = t - QL.LINE_STROKE - QL.LINE_BURST_AFTER
	if bursts > QL.LINE_STAIN_FOR:
		return
	var dir := -1.0 if i % 2 else 1.0
	var half: float = QL.LINE_LONG / 2.0
	var slant := 0.25 * (i - 1)
	var from := -dir * half
	var to := from + dir * QL.LINE_LONG * laid
	var lo := minf(from, to)
	var hi := maxf(from, to)
	var k := clampf((t - QL.LINE_STROKE) / QL.LINE_BURST_AFTER, 0.0, 1.0)
	var n := 17
	if bursts < 0.0:
		var h: float = QL.LINE_HALF * (0.45 + 0.55 * _sm(k * 1.3))
		for ring in 2:
			var by: float = [1.0, 0.62][ring]
			var pts := PackedVector2Array()
			for j in n:
				var s := lerpf(lo, hi, j / (n - 1.0))
				pts.append(_on(o, d, ahead + slant * s / half - h * by * (1.0 - 0.1 * GP.hash(j, 1 + ring, 6601 + i)), s))
			for j in range(n - 1, -1, -1):
				var s := lerpf(lo, hi, j / (n - 1.0))
				pts.append(_on(o, d, ahead + slant * s / half + h * by * (1.0 - 0.1 * GP.hash(j, 3 + ring, 6601 + i)), s))
			_poly(c, pts, Color([DYE[2], DYE[0]][ring], [0.6 + 0.2 * k, 0.66][ring]))
		# (the thread: slack in loops, then straight as a bow's string, off the ground, shaking)
		var slack := 1.0 - _sm(k * 2.2)
		var last := Vector2.ZERO
		for j in 33:
			var u := j / 32.0
			var s := lerpf(from, to, u)
			var wob := 0.3 * slack * sin(u * 21.0 + i * 2.0) + 0.05 * k * sin(t * 90.0) * sin(PI * u)
			var p := _on(o, d, ahead + slant * s / half + wob, s, 3.0 * k)
			if j > 0:
				_bar(c, last + Vector2(0, 3), p + Vector2(0, 3), 1.2, 1.2, Color(INDIGO[0], 0.6))
				_bar(c, last, p, 1.7, 1.7, DYE[5] if k > 0.75 else (DYE[4] if k > 0.35 else THREAD))
			last = p
		# (made fast at both ends: a stitch through the floor)
		for e in ([from, to] if laid >= 1.0 else [from]):
			for s in [1.0, -1.0]:
				_bar(c, _on(o, d, ahead + slant * e / half - 0.2, e - s * 0.16), _on(o, d, ahead + slant * e / half + 0.2, e + s * 0.16), 2.0, 2.0, THREAD)
		return
	var a := 1.0 - _sm((bursts - 0.15) / (QL.LINE_STAIN_FOR - 0.15))
	var ps: Array = []
	for j in 15:
		var s := lerpf(-half, half, j / 14.0)
		ps.append([ahead + slant * s / half + 0.07 * sin(j * 2.6 + i), s])
	_slit(c, o, d, ps, 0.2, a, 6620 + i)
	# TORN UP: the ground along it stands up in slabs, from its middle out, and the thread whips away over it
	if bursts < QL.LINE_BURST_FOR:
		for j in 11:
			var u := j / 10.0
			var s: float = lerpf(-half, half, u) * 0.96
			var kk: float = (bursts - 0.1 * absf(u - 0.5) * 2.0) / 0.36
			if kk < 0.0 or kk > 1.0:
				continue
			var z := sin(PI * kk) * (34.0 + 34.0 * GP.hash(j, 1, 6630 + i))
			var f := ahead + slant * s / half
			var w := 0.16 + 0.2 * GP.hash(j, 2, 6630 + i)
			var e: float = 0.34 * (1.0 if GP.hash(j, 3, 6630 + i) > 0.5 else -1.0)
			_poly(c, PackedVector2Array([_on(o, d, f, s - w), _on(o, d, f + e, s - w * 0.7, z), _on(o, d, f + e * 1.1, s + w * 0.5, z * 0.8), _on(o, d, f, s + w)]), EARTH[2 + j % 2])
			_poly(c, PackedVector2Array([_on(o, d, f, s - w * 0.6), _on(o, d, f + e * 0.5, s, z * 0.4), _on(o, d, f, s + w * 0.6)]), DYE[3] if kk < 0.2 else DYE[0])
		var last2 := Vector2.ZERO
		for j in 25:
			var u := j / 24.0
			var p := _on(o, d, ahead + 0.5 * sin(u * 8.0 + bursts * 22.0), lerpf(-half, half, u) * (1.0 - bursts), sin(PI * u) * 150.0 * bursts + 10.0)
			if j > 0:
				_bar(c, last2, p, 1.5, 1.5, DYE[5] if bursts < 0.16 else THREAD)
			last2 = p
	for j in 4:
		_fling(c, o, d, ahead, lerpf(-half, half, (j + 0.5) / 4.0), bursts, 6, 0.7, 60.0, 6.5, [EARTH[3], EARTH[2], EARTH[1]], 6650 + i * 4 + j, 0.5, 0.4, 1.0)


# --- over what stands: IT SEWS (the Quill on the Scraper's back) ---

## Great black cross stitches over the seams of its back, one more each time the needle goes in; the thread from the last of them to the needle's eye.
static func sewing(c: CanvasItem, s, q) -> void:
	if q == null or not is_instance_valid(q) or q.h2 == null or q.h2.act == null or str(q.h2.acts()[q.h2.act["i"]]["id"]) != "quill:write":
		return
	var t: float = q.h2.act["t"]
	var n := mini(6, int(t + 0.76))
	var d: Vector2 = q.face.normalized()
	var back := 31.0
	var at := func(i: int) -> Vector2:
		# (either side of where it stands, along its own back)
		var side := -1.0 if i % 2 else 1.0
		return _on(s.world, d, 0.4 - 0.11 * (i / 2) * 2.0, side * 0.16 + 0.1 * (i / 2 - 1), back)
	for i in n:
		var p: Vector2 = at.call(i)
		var young := clampf(1.0 - (t - (i + 0.24)) / 0.5, 0.0, 1.0)
		for v in [Vector2(7, 4), Vector2(7, -4)]:
			_bar(c, p - v, p + v, 2.8, 2.8, INDIGO[0])
			_bar(c, p - v, p + v, 1.5, 1.5, DYE[5] if young > 0.5 else (DYE[4] if young > 0.0 else SHINE))
	if n > 0:
		var list: Array[Vector3] = At.EYE_WRITE
		var e: Vector3 = list[clampi(int(fmod(t, 1.0) * 30.0), 0, list.size() - 1)]
		var a: Vector2 = at.call(n - 1)
		var b := _on(q.world, d, e.x, e.y, e.z * 0.866 + 2.0 * preload("res://scripts/pair_anew.gd").PERCH)
		# (slack as the needle goes down, dead straight as it is hauled)
		var u := fmod(t, 1.0)
		var sag := 16.0 * (1.0 - _sm((u - 0.42) / 0.2)) if u > 0.3 else 16.0 * _sm(u / 0.2)
		var last := a
		for j in 9:
			var p := a.lerp(b, (j + 1) / 9.0) + Vector2(0, sag * sin(PI * (j + 1) / 9.0))
			_bar(c, last, p, 1.3, 1.3, THREAD)
			last = p
