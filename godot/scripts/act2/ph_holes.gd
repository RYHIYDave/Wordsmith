## THE HOLES HIS BLOWS LEAVE IN HIS WARD (ph_hall.gd): a floor somebody went through. Four different breaks, none twice in a picture: long and narrow along the
## boards; stepped, across two joints; one with a whole board still lying over it; and one caved in, its boards hanging. All low: what is broken hangs into the hole,
## half snapped, or lies pushed aside along the grain; at most an end sprung up, lower than the hero's knee. Down in it two joists go across, laths, dust, in a
## deep violet brown.
##   AT MOST TWO ARE OPEN: at the third blow the oldest closes, its boards knocked back down one after another, a little dust at each. The needle's closes
##   by itself after four seconds.
extends "res://scripts/act2/ph_boards.gd"

const DEEP: Array[Color] = [Color("#281630"), Color("#321d39"), Color("#432c44"), Color("#543c4e")]
const BEAM: Array[Color] = [Color("#2c1a2c"), Color("#4c3038"), Color("#694743")]
## (the raw wood of a break: its cut side, its lightest edge, its shade; what lies about, its bare underside up)
const PALE := Color("#ab8572")
const FACE: Array[Color] = [Color("#3f2734"), Color("#6b4646"), Color("#8d6358")]
const BARE: Array[Color] = [Color("#553240"), Color("#6c4248"), Color("#835550")]
const SHUT_EACH := 0.13
const OPEN_FOR := 4.0

## Each break: `rows`: from where to where every row of boards is gone (tiles from its middle, along the grain), "whole": that one still lies over it;
## `hang`: [row, which end, how long, how deep its end hangs]; `up`: [row, which end, how long, how high]; `by`: what lies beside it: [along, across, how long, how
## askew, how broad]. `arm`: the red arm's; `rap`: the needle's.
const BREAKS := {
	"arm": [
		{"rows": [[-1.2, 0.72], [-0.86, 1.2]], "hang": [[0, 1, 0.4, 9.0], [1, -1, 0.26, 6.0]], "up": [[1, 1, 0.3, 5.0]], "by": [[-0.1, -0.56, 0.7, 0.1, 0.17], [0.75, 0.62, 0.36, -0.22, 0.12]]},
		{"rows": [[-0.8, 0.12], [-0.62, 0.46], [-0.72, 0.62], [-0.16, 0.76], [0.06, 0.9]], "hang": [[1, 1, 0.26, 8.0], [3, -1, 0.28, 7.0], [2, -1, 0.2, 5.0]], "up": [], "by": [[-0.85, 0.42, 0.42, 0.3, 0.16], [0.85, -0.42, 0.56, -0.12, 0.15]]},
		{"rows": [[-0.5, 0.52], [-0.8, 0.76], "whole", [-0.72, 0.86], [-0.4, 0.56]], "hang": [[1, -1, 0.34, 9.0], [3, 1, 0.38, 8.0]], "up": [], "by": [[0.2, 0.94, 0.58, 0.16, 0.17]]},
		{"rows": [[-0.44, 0.6], [-0.86, 0.52], [-0.62, 0.9], [-0.5, 0.42]], "hang": [[1, 1, 0.44, 11.0], [2, -1, 0.34, 9.0], [0, 1, 0.2, 6.0]], "up": [[3, -1, 0.3, 6.0]], "by": [[-0.5, -0.76, 0.5, -0.1, 0.16], [0.82, 0.62, 0.3, 0.5, 0.11]]},
	],
	"rap": [
		{"rows": [[-0.8, 0.46], [-0.4, 0.74]], "hang": [[0, 1, 0.24, 7.0]], "up": [], "by": [[0.1, -0.44, 0.4, 0.14, 0.13]]},
		{"rows": [[-0.5, 0.14], [-0.32, 0.4], [-0.06, 0.58]], "hang": [[1, -1, 0.18, 6.0]], "up": [[2, 1, 0.22, 4.5]], "by": [[-0.46, 0.44, 0.32, 0.3, 0.12]]},
		{"rows": [[-0.5, 0.42], "whole", [-0.38, 0.56]], "hang": [[0, -1, 0.2, 6.0]], "up": [], "by": [[0.46, -0.48, 0.36, -0.2, 0.12]]},
		{"rows": [[-0.3, 0.4], [-0.54, 0.48], [-0.38, 0.28]], "hang": [[1, 1, 0.28, 8.0], [0, -1, 0.16, 5.0]], "up": [], "by": [[-0.2, 0.6, 0.38, 0.12, 0.14]]},
	]}

var holes: Array = []
var _last := 0


## One more, at `at` (tiles). `kind`: "arm", "rap". The oldest makes way for it.
func open_at(at: Vector2, kind: String, s: int) -> void:
	var there: Array = holes.filter(func(q): return float(q["shut"]) < 0.0)
	while there.size() >= 2:
		close(there.pop_front())
	# (another break than any one sees, and than the last)
	var free: Array = range(4).filter(func(i): return i != _last and not holes.any(func(q): return q["i"] == i))
	if free.is_empty():
		free = range(4).filter(func(i): return i != _last)
	_last = free[s % free.size()]
	var y0 := roundf(at.y / W) * W
	var q := {"p": at, "kind": kind, "i": _last, "s": s, "t": _t, "shut": -1.0, "o": Vector2(at.x, y0), "flip": -1.0 if (s / 7) % 2 == 0 else 1.0}
	_cut(q)
	holes.append(q)


func close(q: Dictionary) -> void:
	if float(q["shut"]) < 0.0:
		q["shut"] = _t


## All but the newest: as he falls.
func close_all_but_one() -> void:
	var there: Array = holes.filter(func(q): return float(q["shut"]) < 0.0)
	there.pop_back()
	for q in there:
		close(q)


func step(dt: float, _signs: Array) -> void:
	_t += dt
	for q in holes:
		if q["kind"] == "rap" and _t - float(q["t"]) > OPEN_FOR:
			close(q)
		# (the dust each board makes as it is down)
		if float(q["shut"]) >= 0.0:
			for r in q["rows"]:
				if not r["down"] and _t - float(q["shut"]) > float(r["at"]) + 0.09:
					r["down"] = true
					for x in [r["x0"], r["x1"]]:
						hall._puffs.append({"p": Vector2(x, float(r["y"]) + W * 0.6), "v": Vector2(0.35 * signf(float(x) - float(q["o"].x)), 0.1), "t": 0.12, "r": 6.0 + 4.0 * h(int(r["j"]), q["s"], 81), "s": int(q["s"]) % 99})
	holes = holes.filter(func(q): return float(q["shut"]) < 0.0 or _t - float(q["shut"]) < q["rows"].size() * SHUT_EACH + 0.2)
	queue_redraw()


# --- how it is broken: worked out once ---

## The end of a row, torn: from its far edge to its near one; `k`: -1 its left end, 1 its right.
func _tear(x: float, y: float, k: float, j: int, s: int) -> Array:
	var out: Array = []
	for i in 5:
		var d := 0.13 * (h(j * 5 + i, s, 71 if k < 0.0 else 72) - 0.5) * (1.0 if i % 2 == 0 else 1.7)
		out.append(Vector2(x + d, y + W * i / 4.0))
	return out


func _cut(q: Dictionary) -> void:
	var B: Dictionary = BREAKS[q["kind"]][q["i"]]
	var s: int = q["s"]
	var o: Vector2 = q["o"]
	var fl: float = q["flip"]
	var n: int = B["rows"].size()
	var top := o.y - W * floorf(n / 2.0)
	var rows: Array = []
	var ground: Array = []
	var now_: Array = []
	for j in n:
		var y := top + j * W
		var r = B["rows"][j]
		if r is String:
			rows.append({"j": j, "y": y, "whole": true, "x0": o.x - 0.8, "x1": o.x + 0.8, "at": 0.0, "down": true})
			if not now_.is_empty():
				ground.append(now_)
			now_ = []
			continue
		var x0: float = o.x + (float(r[0]) if fl > 0.0 else -float(r[1])) + 0.08 * (h(j, s, 73) - 0.5)
		var x1: float = o.x + (float(r[1]) if fl > 0.0 else -float(r[0])) + 0.08 * (h(j, s, 74) - 0.5)
		var row := {"j": j, "y": y, "whole": false, "x0": x0, "x1": x1, "l": _tear(x0, y, -1.0, j, s), "r": _tear(x1, y, 1.0, j, s), "at": 0.0, "down": false}
		rows.append(row)
		now_.append(row)
	if not now_.is_empty():
		ground.append(now_)
	# (one after another, no two times in the same order)
	var order: Array = rows.filter(func(r): return not r["whole"])
	order.sort_custom(func(a, b): return h(a["j"], s, 75) < h(b["j"], s, 75))
	for i in order.size():
		order[i]["at"] = i * SHUT_EACH
	q["rows"] = rows
	# (the board that still lies over it shows its edge only where the hole is in front of it)
	for j in n - 1:
		if rows[j]["whole"]:
			rows[j]["f"] = [rows[j + 1]["x0"], rows[j + 1]["x1"]]
	# (what one sees through it: all of it drawn once, as [flat piece, colour])
	var under: Array = []
	var walls: Array = []
	for g in ground:
		var poly := PackedVector2Array()
		for r in g:
			for p in r["r"]:
				poly.append(to(p))
		for i in range(g.size() - 1, -1, -1):
			for z in range(4, -1, -1):
				poly.append(to(g[i]["l"][z]))
		# (a wall of it: its shade, its cut side, its lit edge; none of it over the near edge)
		var wall := func(a: Vector2, b: Vector2, r: Dictionary, torn: bool) -> void:
			for e in [[3.0, 8.0, null, 0.7], [0.0, 3.6, FACE[1] if torn else FACE[0], 1.0], [0.1, 1.3, PALE if torn else FACE[2], 0.9]]:
				var piece := PackedVector2Array([a + Vector2(0, e[0]), b + Vector2(0, e[0]), b + Vector2(0, e[1]), a + Vector2(0, e[1])])
				for c in Geometry2D.intersect_polygons(poly, piece):
					if c.size() >= 3:
						walls.append([c, e[2], e[3], r])
		var into := func(piece: PackedVector2Array, col: Color) -> void:
			for a in Geometry2D.intersect_polygons(poly, piece):
				if a.size() >= 3:
					under.append([a, col])
		under.append([poly, DEEP[0]])
		# (lighter where more of the day falls in)
		var low := PackedVector2Array()
		for p in poly:
			low.append(p + Vector2(0, 9))
		into.call(low, DEEP[1])
		var y0: float = g[0]["y"]
		var y1: float = g[-1]["y"] + W
		# (dust, lying where it fell)
		for i in 3:
			var c := to(Vector2(o.x + (h(i, s, 76) - 0.5) * 1.1, lerpf(y0, y1, h(i, s, 77)))) + Vector2(0, 12)
			var e := PackedVector2Array()
			for z in 9:
				var w := Vector2.from_angle(z * TAU / 9.0) * (7.0 + 7.0 * h(i, s, 78)) * (0.7 + 0.6 * h(z, s + i, 79))
				e.append(c + Vector2(w.x * 1.4, w.y * 0.6))
			into.call(e, DEEP[2])
		# (laths, thin, along; here and there one gone)
		for i in range(-1, 6):
			if h(i + 2, s, 80) < 0.25:
				continue
			var y := y0 + i * 0.19 + 0.05
			var a := to(Vector2(o.x - 1.4, y)) + Vector2(0, 11)
			var b := to(Vector2(o.x + 1.4, y + 0.04 * (h(i, s, 82) - 0.5))) + Vector2(0, 11)
			into.call(PackedVector2Array([a, b, b + Vector2(-1.2, 1.6), a + Vector2(-1.2, 1.6)]), DEEP[3])
		# (two joists across, their upper sides in what light there is)
		for x in [o.x - 0.42, o.x + 0.3]:
			var a := to(Vector2(x, y0 - 0.6)) + Vector2(0, 7)
			var b := to(Vector2(x + 0.13, y0 - 0.6)) + Vector2(0, 7)
			var c := to(Vector2(x + 0.13, y1 + 0.6)) + Vector2(0, 7)
			var d := to(Vector2(x, y1 + 0.6)) + Vector2(0, 7)
			into.call(PackedVector2Array([b, c, c + Vector2(0, 7), b + Vector2(0, 7)]), BEAM[0])
			into.call(PackedVector2Array([a, b, c, d]), BEAM[1])
			into.call(PackedVector2Array([a, a.lerp(b, 0.35), d.lerp(c, 0.35), d]), BEAM[2])
		# (the shade of the board that lies over it)
		for r in rows:
			if r["whole"]:
				var a := to(Vector2(r["x0"], float(r["y"]) + W))
				var b := to(Vector2(r["x1"], float(r["y"]) + W))
				into.call(PackedVector2Array([a, b, b + Vector2(-4, 10), a + Vector2(-4, 10)]), DEEP[0])
		# (how thick the boards are, on the sides that are turned to us: raw, and its own shade under it)
		for i in g.size():
			var r: Dictionary = g[i]
			var L: Array = r["l"]
			for z in 4:
				wall.call(to(L[z]), to(L[z + 1]), r, true)
			var u0: float = g[i - 1]["x0"] if i > 0 else r["x1"]
			var u1: float = g[i - 1]["x1"] if i > 0 else r["x1"]
			for e in [[r["x0"], minf(r["x1"], u0)], [maxf(r["x0"], u1), r["x1"]]]:
				if float(e[1]) - float(e[0]) > 0.03:
					wall.call(to(Vector2(e[0], r["y"])), to(Vector2(e[1], r["y"])), r, false)
	q["under"] = under
	q["walls"] = walls
	# (what hangs, what is sprung, what lies beside)
	var bits: Array = []
	for kind in ["hang", "up"]:
		for b in B[kind]:
			var k: float = float(b[1]) * fl
			bits.append({"is": kind, "row": rows[int(b[0])], "k": k, "long": float(b[2]) * (0.85 + 0.3 * h(int(b[0]), s, 83)), "z": float(b[3]), "skew": 0.1 * (h(int(b[0]), s, 84) - 0.5)})
	for i in B["by"].size():
		var b: Array = B["by"][i]
		var row = null
		for r in rows:
			if not r["whole"] and (row == null or (i % 2 == 0 and r["at"] > row["at"]) or (i % 2 == 1 and r["at"] < row["at"])):
				row = r
		bits.append({"is": "by", "row": row, "c": o + Vector2(float(b[0]) * fl, float(b[1])), "long": float(b[2]), "a": float(b[3]) * fl, "wide": float(b[4])})
	q["bits"] = bits


# --- drawn ---

## The hall's own floor of the four places `F` (tiles), drawn at `P` (dots).
func _skin(F: Array, P: Array, tint: Color, on = null) -> void:
	var mid := (to(F[0]) + to(F[2])) / 2.0
	var tex: Texture2D = null
	var at := Vector2.ZERO
	if house != null:
		var c := Vector2i((mid / 512.0).floor())
		var b = house._blocks.get(c)
		if b != null and b["node"] != null:
			tex = b["node"].texture
			at = Vector2(c) * 512.0
	if tex == null:
		var w: Color = hall.WOOD[2]
		(self if on == null else on)._flat(P[0], P[1], P[2], P[3], Color(w.r * tint.r, w.g * tint.g, w.b * tint.b))
		return
	var size := tex.get_size()
	var U: Array = []
	for z in 4:
		var u := to(F[z]) - at
		U.append(Vector2(clampf(u.x, 0.5, 511.5) / size.x, clampf(u.y, 0.5, 511.5) / size.y))
	var C := PackedColorArray([tint, tint, tint])
	# (`on`: another of the same stuff that is drawing now)
	var c2: Node2D = self if on == null else on
	c2.draw_primitive(PackedVector2Array([P[0], P[1], P[2]]), C, PackedVector2Array([U[0], U[1], U[2]]), tex)
	c2.draw_primitive(PackedVector2Array([P[0], P[2], P[3]]), C, PackedVector2Array([U[0], U[2], U[3]]), tex)


## A length of the row at `y`, from `x0` to `x1`, its ends `h0` and `h1` dots up; in short pieces, so that each has its own place on the hall's picture.
func _length(y: float, x0: float, x1: float, h0: float, h1: float, tint: Color) -> void:
	var n := maxi(1, ceili((x1 - x0) / 0.3))
	for i in n:
		var a := lerpf(x0, x1, float(i) / n)
		var b := lerpf(x0, x1, float(i + 1) / n)
		var ha := lerpf(h0, h1, float(i) / n)
		var hb := lerpf(h0, h1, float(i + 1) / n)
		var F := [Vector2(a, y), Vector2(b, y), Vector2(b, y + W), Vector2(a, y + W)]
		_skin(F, [to(F[0]) - Vector2(0, ha), to(F[1]) - Vector2(0, hb), to(F[2]) - Vector2(0, hb), to(F[3]) - Vector2(0, ha)], tint)


func _tri(P: PackedVector2Array, col: Color) -> void:
	var t := Geometry2D.triangulate_polygon(P)
	for i in range(0, t.size(), 3):
		draw_primitive(PackedVector2Array([P[t[i]], P[t[i + 1]], P[t[i + 2]]]), PackedColorArray([col, col, col]), PackedVector2Array([PLAIN, PLAIN, PLAIN]))


func _draw() -> void:
	for q in holes:
		_hole(q)


func _hole(q: Dictionary) -> void:
	var l: Color = hall._light(to(q["p"]))
	# (it is a cellar: less of any light gets in, but one sees in)
	var in_ := l.lerp(Color(0.92, 0.9, 1.0), 0.5)
	var by := func(c: Color, a := 1.0) -> Color: return Color(minf(1.0, c.r * l.r), minf(1.0, c.g * l.g), minf(1.0, c.b * l.b), a)
	var shut: float = _t - float(q["shut"]) if float(q["shut"]) >= 0.0 else -1.0
	for u in q["under"]:
		_tri(u[0], Color(minf(1.0, u[1].r * in_.r), minf(1.0, u[1].g * in_.g), minf(1.0, u[1].b * in_.b)))
	var gone := func(r: Dictionary) -> bool: return shut >= 0.0 and shut > float(r["at"])
	for w in q["walls"]:
		if not gone.call(w[3]):
			_tri(w[0], Color(DEEP[0], w[2]) if w[1] == null else by.call(w[1], w[2]))
	# (the near ends, torn: here and there a pale tooth of them, no line)
	for r in q["rows"]:
		if r["whole"] or gone.call(r):
			continue
		var R: Array = r["r"]
		for z in 4:
			if h(int(r["j"]) * 4 + z, q["s"], 85) > 0.45:
				var p: Vector2 = to(R[z])
				var e: Vector2 = to(R[z + 1])
				var out := to(Vector2(0.05 + 0.09 * h(int(r["j"]) * 4 + z, q["s"], 86), 0.0))
				_quad(p, e, e + out * 0.4, p + out, by.call(FACE[2]), by.call(FACE[2]), by.call(FACE[1], 0.0), by.call(FACE[1], 0.0))
	for b in q["bits"]:
		if shut < 0.0 or shut < float(b["row"]["at"]):
			_bit(b, by)
	for r in q["rows"]:
		if r["whole"] and (shut < 0.0 or q["rows"].any(func(e): return not e["whole"] and not gone.call(e))):
			_over(r, by)
	# (knocked back, one after another)
	if shut >= 0.0:
		for r in q["rows"]:
			var u: float = shut - float(r["at"])
			if r["whole"] or u < 0.0:
				continue
			var up := 11.0 * (1.0 - u / 0.09) if u < 0.09 else 2.4 * maxf(0.0, sin((u - 0.09) / 0.1 * PI)) * (1.0 if u < 0.19 else 0.0)
			_length(r["y"], float(r["x0"]) - 0.16, float(r["x1"]) + 0.16, up, up, Color.WHITE)
			if up > 0.6:
				var a := to(Vector2(float(r["x0"]) - 0.16, float(r["y"]) + W)) - Vector2(0, up)
				var b := to(Vector2(float(r["x1"]) + 0.16, float(r["y"]) + W)) - Vector2(0, up)
				_flat(a, b, b + Vector2(0, 2.4), a + Vector2(0, 2.4), by.call(FACE[2]))


## The board that still lies over it: it gives a little in its middle.
func _over(r: Dictionary, by: Callable) -> void:
	var y: float = r["y"]
	var m: float = (float(r["x0"]) + float(r["x1"])) / 2.0
	var half := m - float(r["x0"])
	for e in [[r["x0"], m, 0.0, -2.0], [m, r["x1"], -2.0, 0.0]]:
		_length(y, e[0], e[1], e[2], e[3], Color(1.04, 1.04, 1.04))
	if not r.has("f"):
		return
	var on := func(x: float) -> Vector2: return to(Vector2(x, y + W)) + Vector2(0, 2.0 * (1.0 - absf(x - m) / half))
	var f0: float = r["f"][0]
	var f1: float = r["f"][1]
	for e in [[f0, clampf(m, f0, f1)], [clampf(m, f0, f1), f1]]:
		var a: Vector2 = on.call(float(e[0]))
		var b: Vector2 = on.call(float(e[1]))
		_flat(a, b, b + Vector2(0, 3.2), a + Vector2(0, 3.2), by.call(FACE[1]))
		_stroke(a, b, 1.1, by.call(FACE[2]))


func _bit(b: Dictionary, by: Callable) -> void:
	var r: Dictionary = b["row"]
	var y: float = r["y"]
	var long: float = b["long"]
	match str(b["is"]):
		"hang":
			# (half snapped at the hole's edge, its end down in it)
			var k: float = b["k"]
			var x: float = r["x0"] if k < 0.0 else r["x1"]
			var e := x - k * long
			var dy: float = b["skew"]
			var z: float = b["z"]
			var F := [Vector2(x, y + 0.02), Vector2(e, y + 0.02), Vector2(e, y + W - 0.02), Vector2(x, y + W - 0.02)]
			var P := [to(F[0]), to(F[1] + Vector2(0, dy)) + Vector2(0, z), to(F[2] + Vector2(0, dy)) + Vector2(0, z), to(F[3])]
			# (its end is not cut: a long point and a short one)
			var way: Vector2 = (P[1] - P[0]).normalized()
			_flat(P[3], P[2], P[2] + Vector2(0, 2.8), P[3] + Vector2(0, 2.8), by.call(FACE[0]))
			_skin(F, P, Color(0.72, 0.69, 0.77))
			_quad(P[1], P[1] + way * 6.0, (P[1] + P[2]) / 2.0 + way * 1.5, P[2] + way * 3.5, by.call(FACE[2]), by.call(PALE), by.call(FACE[2]), by.call(FACE[1]))
			_quad(P[1], P[2] + way * 3.5, P[2] + Vector2(0, 2.4), P[2], by.call(FACE[2]), by.call(FACE[1]), by.call(FACE[0]), by.call(FACE[1]))
			_stroke(P[0], P[3], 1.8, by.call(PALE))
			_stroke(P[0].lerp(P[3], 0.2) + way * 3.0, P[0].lerp(P[3], 0.8) + way * 2.0, 1.0, by.call(FACE[0]))
		"up":
			# (sprung: its end stands up a little at the hole's edge; lower than a knee)
			var k: float = b["k"]
			var x: float = r["x0"] if k < 0.0 else r["x1"]
			var o := x + k * long
			var z: float = b["z"]
			var F := [Vector2(o, y), Vector2(x, y), Vector2(x, y + W), Vector2(o, y + W)]
			var P := [to(F[0]), to(F[1]) - Vector2(0, z), to(F[2]) - Vector2(0, z), to(F[3])]
			_flat(P[3], P[2], to(F[2]), P[3], Color(DEEP[0], 0.9))
			if k > 0.0:
				_flat(P[1], P[2], to(F[2]), to(F[1]), Color(DEEP[0], 0.9))
			_skin(F, P, Color(1.1, 1.1, 1.1))
			_flat(P[3], P[2], P[2] + Vector2(0, 2.4), P[3] + Vector2(0, 0.6), by.call(FACE[1]))
			_stroke(P[1], P[2], 1.6, by.call(PALE))
		"by":
			# (thrown aside, flat on the floor, more or less along the grain)
			var c: Vector2 = b["c"]
			var u := Vector2.from_angle(b["a"]) * long / 2.0
			var v := Vector2.from_angle(float(b["a"]) + PI / 2.0) * float(b["wide"]) / 2.0
			var at := Vector2(clampf(c.x, float(r["x0"]) + 0.1, float(r["x1"]) - 0.1), y + W / 2.0)
			var P := [to(c - u - v), to(c + u - v), to(c + u + v), to(c - u + v)]
			var F := [at + Vector2(-long / 2.0, -0.1), at + Vector2(long / 2.0, -0.1), at + Vector2(long / 2.0, 0.1), at + Vector2(-long / 2.0, 0.1)]
			var way: Vector2 = (P[1] - P[0]).normalized()
			for z in 4:
				P[z] = (P[z] as Vector2) - Vector2(0, 2.6)
			# (its bare underside up: brown, not the hall's violet; three tones along it, a nail's rust, its ends broken in points)
			var tone: Color = BARE[int(h(int(long * 100.0), int(r["j"]), 87) * 3.0) % 3]
			var S := Vector2(1.0, 4.0)
			_flat(P[0] + S, P[1] + S, P[2] + S, P[3] + S, Color(DEEP[0], 0.5))
			var e0: Vector2 = -way * (3.0 + 5.0 * h(int(r["j"]), 3, 88))
			var e1: Vector2 = way * (3.0 + 6.0 * h(int(r["j"]), 4, 89))
			_flat(P[3], P[2], P[2] + Vector2(0, 2.6), P[3] + Vector2(0, 2.6), by.call(FACE[0]))
			_flat(P[0], P[1], P[2], P[3], by.call(tone))
			_flat(P[0], P[1], P[1].lerp(P[2], 0.34), P[0].lerp(P[3], 0.34), by.call(tone.lerp(PALE, 0.2)))
			for z in [[P[1], P[2], e1], [P[3], P[0], e0]]:
				var m0: Vector2 = (z[0] as Vector2).lerp(z[1], 0.42)
				_quad(z[0], (z[0] as Vector2) + (z[2] as Vector2), m0 + (z[2] as Vector2) * 0.15, m0, by.call(tone), by.call(PALE), by.call(FACE[2]), by.call(tone))
				_quad(m0, m0 + (z[2] as Vector2) * 0.15, (z[1] as Vector2) + (z[2] as Vector2) * 0.7, z[1], by.call(tone), by.call(FACE[2]), by.call(PALE), by.call(tone))
			_stroke(P[0].lerp(P[3], 0.62) + way * 3.0, P[1].lerp(P[2], 0.7) - way * 5.0, 0.9, by.call(FACE[0], 0.8))
			_dot(P[1].lerp(P[2], 0.5) - way * 6.0, 1.6, 1.4, by.call(FACE[0]))
