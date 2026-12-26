## WHAT THE PRINCESS PAINTED ANEW SENDS OUT, SHOWN (act3/pr_marks.gd hands it on while PRINCESS_ANEW is on). WHAT WARNS ON HER FLOOR GROWS, FEW AND BIG:
## one thick thorny runner shoots along the edge of what she will strike, great leaves unfolding on it, the ground inside gone dark; pink only at the runner's
## head, and along it in the last moment. What has struck goes grey and sinks at once. No dotted lines. What strikes, where and when is pr_marks.gd's and
## princess.gd's, untouched.
##   the lash      from her feet out along both edges of its wedge, then round its far side the way the vine will come
##   the leap      one stem round where its forehooves will come down, until it closes; there the lawn is torn up
##   the snare     the same; then the thicket bursts up
##   the Eleven    each lane's grass laid flat, a runner shooting through its middle; its two edges burning just before the swans
##   the Vow       one stem round the dark, closing as it bursts out, going with her
extends RefCounted

const PA := preload("res://scripts/princess_anew.gd")
const Iso := preload("res://scripts/iso.gd")
const PR := preload("res://scripts/act3/princess.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")

const BARK := Color("#1a1430")
const VEIL := Color("#151233")
const PINK := Color("#ff4f8a")
## The grass laid flat: its dark, and the blades in it.
const DARK := Color("#0b1022")
const LAID := Color("#1d3038")
## How long what has struck takes to go grey and sink, seconds.
const SINK := 0.24
## Her swans' round: how far out (tiles), how high, on her feet and on her steed.
const ROUND := {"r": 2.2, "high": 27.0, "r_ride": 3.0, "high_ride": 44.0, "secs": 3.4, "bob": 3.0}
const FLY_FPS := 20.0
const FLY_OFF := 2.8

static var _grow: Dictionary = {}
static var _tex: Texture2D = null


static func on() -> bool:
	return PA.PRINCESS_ANEW


# --- the small pictures -----------------------------------------------------------------------------------------------------------------------------

static func _ready_up() -> void:
	if _grow.is_empty():
		_grow = JSON.parse_string(FileAccess.get_file_as_string(PA.DIR + "princess_anew_grow.json"))
		for k in _grow:
			var e: Dictionary = _grow[k]
			e["o"] = Vector2(e["ax"], e["ay"])
			e["s"] = Vector2(e["w"], e["h"])
			e["at"] = (e["at"] as Array).map(func(q): return Vector2(q[0], q[1]))
	if _tex == null:
		_tex = load(PA.DIR + "princess_anew_grow.png")


static func _pic(c: CanvasItem, what: String, i: int, scr: Vector2, a := 1.0, flip := false) -> void:
	var e: Dictionary = _grow[what]
	var s: Vector2 = e["s"]
	var at: Vector2 = (scr - (e["o"] as Vector2)).round()
	if flip:
		at.x = roundf(scr.x - s.x + float(e["ax"]))
	c.draw_texture_rect_region(_tex, Rect2(at, Vector2(-s.x, s.y) if flip else s), Rect2(e["at"][i], s), Color(1, 1, 1, a))


static func _h(a: int, b: int) -> float:
	return float(hash(Vector2i(a * 7919 + 13, b * 104729 + 7)) & 0xffff) / 65535.0


static func _e(a: float, b: float, t: float) -> float:
	var v := clampf((t - a) / (b - a), 0.0, 1.0)
	return v * v * (3.0 - 2.0 * v)


# --- what grows -------------------------------------------------------------------------------------------------------------------------------------

## A bed laid out once. FEW AND BIG: `ways`: each ONE THICK THORNY RUNNER's line on the floor (world points, close together), from where it shoots out, `late`
## when (0 to 1 of the warning), `span` how long it takes; `every`: how far apart its great leaves stand, on either side by turns; `area`: the ground it takes
## in (world points), whose grass goes dark and lies down. `wide`: how thick the runner is, dots.
static func bed(ways: Array, area: PackedVector2Array, every: float, seed: int, wide := 7.0) -> Dictionary:
	var leaves: Array = []
	var runs: Array = []
	for w in ways.size():
		var pts: PackedVector2Array = ways[w]["pts"]
		var late: float = ways[w].get("late", 0.0)
		var span: float = ways[w].get("span", 0.55)
		var line := PackedVector2Array()
		var far := 0.0
		var whole := 0.0
		for i in range(1, pts.size()):
			whole += pts[i].distance_to(pts[i - 1])
		var next := every * 0.45
		var j := 0
		for i in pts.size():
			if i > 0:
				far += pts[i].distance_to(pts[i - 1])
			var d := pts[mini(i + 1, pts.size() - 1)] - pts[maxi(i - 1, 0)]
			var n := Vector2(-d.y, d.x).normalized()
			var q := pts[i] + n * 0.09 * sin(far * 2.3 + seed + w * 2.0)
			line.append(Iso.to_screen(q.x, q.y))
			if far >= next and far < whole - 0.3:
				next += every * (0.85 + 0.3 * _h(seed + w, j))
				j += 1
				var way := d.angle() + (1.0 if j % 2 == 0 else -1.0) * (0.75 + 0.35 * _h(j, seed + w))
				leaves.append({"s": Iso.to_screen(q.x, q.y), "u": far / maxf(0.1, whole), "w": w, "i": posmod(roundi(way / TAU * 16.0), 16)})
		runs.append({"line": line, "late": late, "span": span})
	leaves.sort_custom(func(a, b): return a["s"].y < b["s"].y)
	var ground := PackedVector2Array()
	for q in area:
		ground.append(Iso.to_screen(q.x, q.y))
	return {"leaves": leaves, "runs": runs, "ground": ground, "wide": wide}


# --- many shapes in one ----------------------------------------------------------------------------------------------------------------------------------

## THE ELEVEN'S LANES ARE A THOUSAND LINES AND THORNS: each drawn by itself is a call of its own to the phone's graphics. Laid one after another into one
## list of triangles, a colour to each corner, they are one call and the same picture.
class Heap:
	var pts := PackedVector2Array()
	var cols := PackedColorArray()

	func lay(tris: PackedVector2Array, col: Color) -> void:
		var q := PackedColorArray()
		q.resize(tris.size())
		q.fill(col)
		pts.append_array(tris)
		cols.append_array(q)

	## (a shape with no corner turned in)
	func shape(at: PackedVector2Array, col: Color) -> void:
		var tris := PackedVector2Array()
		for i in range(2, at.size()):
			tris.append(at[0])
			tris.append(at[i - 1])
			tris.append(at[i])
		lay(tris, col)

	## (as CanvasItem.draw_line lays it)
	func stroke(a: Vector2, b: Vector2, col: Color, wide: float) -> void:
		var o := (a - b).orthogonal().normalized() * wide * 0.5
		lay(PackedVector2Array([a + o, a - o, b - o, a + o, b - o, b + o]), col)

	func show(c: CanvasItem) -> void:
		if not pts.is_empty():
			RenderingServer.canvas_item_add_triangle_array(c.get_canvas_item(), PackedInt32Array(), pts, cols)
			pts = PackedVector2Array()
			cols = PackedColorArray()


## A line of points as a band `wide` across, its corners as CanvasItem.draw_polyline turns them: six points of triangles to each piece of it.
static func band(line: PackedVector2Array, wide: float) -> PackedVector2Array:
	var n := line.size()
	var off := PackedVector2Array()
	var was := Vector2.ZERO
	for i in n:
		var d := (line[i + 1] - line[i]).normalized() if i < n - 1 else was
		if d.is_zero_approx():
			d = was
		var o := d.orthogonal()
		if i > 0 and i < n - 1 and not d.is_equal_approx(was):
			var half := (was - d).normalized()
			var k := sin(atan2(half.cross(was), half.dot(was)))
			if not is_zero_approx(k):
				o = half * clampf(1.0 / k, -3.0, 3.0)
		off.append(o * wide * 0.5)
		was = d
	var out := PackedVector2Array()
	for i in n - 1:
		var a := line[i] + off[i]
		var b := line[i] - off[i]
		var c := line[i + 1] + off[i + 1]
		out.append_array([a, b, c, b, c, line[i + 1] - off[i + 1]])
	return out


## The piece of such a band from the line's point `i0` to its point `i1`, each end cut square.
static func piece(whole: PackedVector2Array, line: PackedVector2Array, wide: float, i0: int, i1: int) -> PackedVector2Array:
	var out := whole.slice(i0 * 6, i1 * 6)
	var o := (line[i0 + 1] - line[i0]).normalized().orthogonal() * wide * 0.5
	out[0] = line[i0] + o
	out[1] = line[i0] - o
	out[3] = out[1]
	o = (line[i1] - line[i1 - 1]).normalized().orthogonal() * wide * 0.5
	var z := out.size()
	out[z - 4] = line[i1] + o
	out[z - 2] = out[z - 4]
	out[z - 1] = line[i1] - o
	return out


## The bands a runner `wide` across is laid of, worked out once: its shade, its bark, its body and the light along its top, `low` dots down.
static func bands(line: PackedVector2Array, wide: float, low := 0.0) -> Dictionary:
	var out := {"wide": wide, "line": Transform2D(0.0, Vector2(0, low)) * line, "of": []}
	for q in [[Vector2(0, 2), wide + 3.0], [Vector2.ZERO, wide + 2.0], [Vector2.ZERO, wide], [Vector2(-0.5, -wide * 0.22), maxf(1.0, wide * 0.26)]]:
		var l: PackedVector2Array = Transform2D(0.0, q[0]) * (out["line"] as PackedVector2Array)
		out["of"].append({"line": l, "wide": q[1], "all": band(l, q[1])})
	return out


## `runner`, laid into a heap: the same shapes in the same order.
static func heap_runner(H: Heap, B: Dictionary, n0: int, n1: int, a: float, dead := false, head := false) -> void:
	var m := n1 - n0
	if m < 2 or a <= 0.0:
		return
	var line: PackedVector2Array = B["line"]
	var wide: float = B["wide"]
	var tip := mini(4, m - 1)
	var last := n1 - 1 - tip
	var bark := Color("#2a2838") if dead else BARK
	var mid := Color("#5c5866") if dead else Color("#4c5a30")
	var cols := [Color(BARK, 0.7 * a), Color(bark, a), Color(mid, a), Color(Color("#8a8690") if dead else Color("#a2ac54"), a)]
	for j in 4:
		if j == 2:
			for i in range(n0 + 2, n1 - 1, 4):
				var d := (line[i + 1] - line[i - 1]).normalized()
				var o := d.orthogonal() * (1.0 if i % 8 < 4 else -1.0)
				var b := line[i] + o * wide * 0.4
				H.lay(PackedVector2Array([b - d * 2.5, b + d * 2.5, b + o * (wide * 0.5 + 3.0) + d * 3.0]), cols[1])
		if last > n0:
			var q: Dictionary = B["of"][j]
			H.lay(piece(q["all"], q["line"], q["wide"], n0, last), cols[j])
	var end := line[n1 - 1]
	var neck := line[last]
	var side := (end - neck).normalized().orthogonal()
	var w := wide * 0.5 + 1.0
	H.lay(PackedVector2Array([neck - side * w, end, neck + side * w]), Color(PINK if head else bark, a))
	if not head:
		H.lay(PackedVector2Array([neck - side * (w - 1.0), neck.lerp(end, 0.8), neck + side * (w - 1.0)]), Color(mid, a))
	else:
		var round := PackedVector2Array()
		for i in 24:
			round.append(neck.lerp(end, 0.35) + Vector2.from_angle(TAU * i / 24.0) * w * 0.55)
		H.shape(round, Color("#ffd0b0", a))


## How far along a runner is, 0 to 1, the warning `k` of the way through.
static func _out(r: Dictionary, k: float) -> float:
	return clampf((k - float(r["late"]) * 0.6) / maxf(0.05, float(r["span"]) * 0.85), 0.0, 1.0)


## ONE RUNNER from its point `n0` to its point `n1`, as thick as an arm, lit along its top, thorns on both its sides, its end drawn out to a point. `dead`: grey.
## `burn`: the enemy's pink along both its edges. `head`: its end is still shooting on, and burns.
static func runner(c: CanvasItem, line: PackedVector2Array, n0: int, n1: int, wide: float, a: float, dead := false, burn := false, head := false) -> void:
	if n1 - n0 < 2 or a <= 0.0:
		return
	var part := line.slice(n0, n1)
	var m := part.size()
	var tip := mini(4, m - 1)
	var body := part.slice(0, m - tip)
	var bark := Color("#2a2838") if dead else BARK
	var mid := Color("#5c5866") if dead else Color("#4c5a30")
	var lit := Color("#8a8690") if dead else Color("#a2ac54")
	var end := part[m - 1]
	var neck := part[m - 1 - tip]
	var side := (end - neck).normalized().orthogonal()
	if burn:
		if body.size() > 1:
			c.draw_polyline(body, Color(PINK, a), wide + 6.0)
	if body.size() > 1:
		c.draw_polyline(Transform2D(0.0, Vector2(0, 2)) * body, Color(BARK, 0.7 * a), wide + 3.0)
		c.draw_polyline(body, Color(bark, a), wide + 2.0)
	# (its thorns, before its lit body)
	for i in range(2, m - 1, 4):
		var d := (part[i + 1] - part[i - 1]).normalized()
		var o := d.orthogonal() * (1.0 if (i + n0) % 8 < 4 else -1.0)
		var b := part[i] + o * wide * 0.4
		c.draw_colored_polygon(PackedVector2Array([b - d * 2.5, b + d * 2.5, b + o * (wide * 0.5 + 3.0) + d * 3.0]), Color(bark, a))
	if body.size() > 1:
		c.draw_polyline(body, Color(mid, a), wide)
		c.draw_polyline(Transform2D(0.0, Vector2(-0.5, -wide * 0.22)) * body, Color(lit, a), maxf(1.0, wide * 0.26))
	var w := wide * 0.5 + 1.0
	c.draw_colored_polygon(PackedVector2Array([neck - side * w, end, neck + side * w]), Color(PINK if head else bark, a))
	if not head:
		c.draw_colored_polygon(PackedVector2Array([neck - side * (w - 1.0), neck.lerp(end, 0.8), neck + side * (w - 1.0)]), Color(mid, a))
	else:
		c.draw_circle(neck.lerp(end, 0.35), w * 0.55, Color("#ffd0b0", a))


## A bed as the warning stands: `k` 0 (nothing yet) to 1 (the blow); `cut`: seconds since the blow (less than 0: not yet): it goes grey and sinks at once.
static func draw_bed(c: CanvasItem, b: Dictionary, k: float, cut := -1.0) -> void:
	_ready_up()
	var dead := cut >= 0.0
	var sink := clampf(cut / SINK, 0.0, 1.0) if dead else 0.0
	if sink >= 1.0:
		return
	var a := 1.0 - sink * sink
	var hot := k > 0.8 and not dead
	if (b["ground"] as PackedVector2Array).size() > 2:
		c.draw_colored_polygon(b["ground"], Color(DARK, 0.5 * _e(0.05, 0.6, k) * a))
	c.draw_set_transform(Vector2(0, 5.0 * sink))
	var reach := []
	for r in b["runs"]:
		var line: PackedVector2Array = r["line"]
		var u := 1.0 if dead else _out(r, k)
		reach.append(u)
		runner(c, line, 0, int(u * line.size()), float(b["wide"]) * (1.0 - 0.6 * sink), a, dead, hot, u < 1.0)
	for q in b["leaves"]:
		_great(c, q, (reach[q["w"]] - float(q["u"])) * 6.0, a, dead)
	c.draw_set_transform(Vector2.ZERO)


## One of its great leaves: `g`: how far it is out (0 to 1).
static func _great(c: CanvasItem, q: Dictionary, g: float, a: float, dead: bool) -> void:
	if g > 0.0:
		_pic(c, "great", int(q["i"]) + 16 * mini(2, int(g * 3.0)) + (48 if dead else 0), q["s"], a)


static func _arc(o: Vector2, r: float, a0: float, a1: float) -> PackedVector2Array:
	var out := PackedVector2Array()
	var n := maxi(6, ceili(absf(a1 - a0) * r / 0.16))
	for i in n + 1:
		var a := lerpf(a0, a1, float(i) / n)
		out.append(o + Vector2(cos(a), sin(a)) * r)
	return out


static func _line(a: Vector2, b: Vector2) -> PackedVector2Array:
	var out := PackedVector2Array()
	var n := maxi(3, ceili(a.distance_to(b) / 0.2))
	for i in n + 1:
		out.append(a.lerp(b, float(i) / n))
	return out


## Round a place: one thick stem that comes in from outside and runs round until it closes on itself.
static func ring_bed(o: Vector2, r: float, seed: int, every: float) -> Dictionary:
	var a0 := TAU * _h(3, seed)
	var pts := PackedVector2Array()
	for j in 5:
		var u := j / 5.0
		var a := a0 - 0.35 + 0.35 * u
		pts.append(o + Vector2(cos(a), sin(a)) * lerpf(r + 0.8, r, u * u * (3.0 - 2.0 * u)))
	pts.append_array(_arc(o, r, a0, a0 + TAU + 0.1))
	return bed([{"pts": pts, "late": 0.0, "span": 0.85}], _arc(o, r, 0.0, TAU - 0.05), every, seed)


## THE LASH'S WEDGE.
static func lash_bed(at: Vector2, f: Vector2, reach: float, wide: float) -> Dictionary:
	var a := atan2(f.y, f.x)
	var w := deg_to_rad(wide)
	var e := func(b: float) -> PackedVector2Array: return _line(at + Vector2(cos(a + b), sin(a + b)) * 0.7, at + Vector2(cos(a + b), sin(a + b)) * reach)
	var far := _arc(at, reach, a - w, a + w)
	var area := PackedVector2Array([at])
	area.append_array(far)
	# (the vine comes from her right, `-w` round from her front as the floor turns: that edge first, then its far side after it)
	return bed([{"pts": e.call(-w), "late": 0.0, "span": 0.45}, {"pts": far, "late": 0.64, "span": 0.55}, {"pts": e.call(w), "late": 0.12, "span": 0.5}], area, 1.7, 3)


# --- on the floor, under the figures ------------------------------------------------------------------------------------------------------------------

static func draw(M, P, p: Dictionary) -> void:
	_ready_up()
	var t: float = p["t"]
	var src = p.get("src")
	match str(p["a1"]):
		"princess:warn":
			if not M._acting(src, p):
				return
			var id := str(src.h2.acts()[src.h2.act["i"]]["id"])
			var T: float = src.h2.act["t"]
			if id == "princess:lash":
				if T < 0.2 or T > float(PR.LASH["hit"]) + 0.34:
					return
				if not p.has("bed"):
					var wide: float = src.h2.size_of(src, "lash", "wide", -1.0)
					p["bed"] = lash_bed(src.world, src.face, src.h2.size_of(src, "lash", "reach", float(PR.LASH["reach"])), float(PR.LASH["to"]) if wide < 0.0 else wide)
				draw_bed(P, p["bed"], clampf((T - 0.2) / (float(PR.LASH["hit"]) - 0.2), 0.0, 1.0), T - float(PR.LASH["hit"]) if T >= float(PR.LASH["hit"]) else -1.0)
			elif id == "princess:leap" and not preload("res://scripts/boss_signs.gd").FAR_SIGNS:
				var R := PR.RIDE
				var from: float = float(R["spring"]) if int(src.h2.act.get("a", 0)) == 1 else 0.0
				if T >= from:
					var f := PR.hoof_at(src.face, Vector2(src.h2.act["x"], src.h2.act["y"]))
					if not p.has("bed") or (p["bed_at"] as Vector2).distance_to(f) > 0.05:
						p["bed"] = ring_bed(f, src.h2.size_of(src, "leap", "r", float(R["r"])), 5, 1.55)
						p["bed_at"] = f
					draw_bed(P, p["bed"], clampf((T - from) / (float(R["hit"]) - from), 0.0, 1.0), T - float(R["hit"]) if T >= float(R["hit"]) else -1.0)
		"princess:snare":
			if t < 0.12:
				var lead: float = float(p.get("ld", float(PR.SNARE["hit"]) - float(PR.SNARE["warn"][1])))
				if not p.has("bed"):
					p["bed"] = ring_bed(Vector2(p["x"], p["y"]), float(PR.SNARE["r"]), 9, 1.4)
				draw_bed(P, p["bed"], clampf(1.0 + t / lead, 0.0, 1.0))
		"princess:vow":
			_vow(P, p)
		"princess:eleven":
			_eleven(M, P, p)
		"princess:swans":
			_mist(P, p)


## THE ELEVEN: in each lane the grass goes dark and lies down flat, as one thick runner shoots through it from where the swan will come; at the last its two
## edges burn. Behind the swan it goes grey and sinks at once. Nothing else lies on the lawn.
static func _eleven(M, P, p: Dictionary) -> void:
	_ready_up()
	var t: float = p["t"]
	var warn: float = p["a"]
	var u := Vector2(p["fx"], p["fy"])
	var v := Vector2(-u.y, u.x)
	var o := Vector2(p["x"], p["y"])
	var eh: float = p.get("eh", PR.ELEVEN["half"])
	var es: float = p.get("es", PR.ELEVEN["speed"])
	var k := clampf((t + warn) / maxf(0.05, warn), 0.0, 1.0)
	if not p.has("beds"):
		p["beds"] = []
		for i in (p["lines"] as Array).size():
			var l: Dictionary = p["lines"][i]
			var a: Vector2 = o + v * float(l["v"])
			var laid := bed([{"pts": _line(a + u * float(l["u0"]), a + u * float(l["u1"])), "late": 0.05 * absf(i - (p["lines"] as Array).size() / 2), "span": 0.72}], PackedVector2Array(), 2.4, i * 7 + 1, 8.0)
			laid["up"] = bands(laid["runs"][0]["line"], float(laid["wide"]))
			laid["down"] = bands(laid["runs"][0]["line"], 5.0, 3.0)
			p["beds"].append(laid)
	var H := Heap.new()
	for i in (p["lines"] as Array).size():
		var l: Dictionary = p["lines"][i]
		var b: Dictionary = p["beds"][i]
		var n: int = (b["runs"][0]["line"] as PackedVector2Array).size()
		var long: float = float(l["u1"]) - float(l["u0"])
		var out := _out(b["runs"][0], k)
		# (how far the swan is through it, and how far behind the swan the last of it has sunk: shares of the lane)
		var gone := clampf(es * (t - float(l["go"])) / long, 0.0, 1.0)
		var sunk := clampf(es * (t - float(l["go"]) - SINK) / long, 0.0, 1.0)
		if sunk >= 1.0:
			continue
		_lane(H, l, o, u, v, eh, maxf(gone, 0.0), out, 1.0, _e(0.8, 0.88, k), i)
		if gone > sunk:
			_lane(H, l, o, u, v, eh, sunk, gone, 0.45, 0.0, i)
			heap_runner(H, b["down"], int(sunk * n), int(gone * n), 0.6, true)
		if gone < out:
			heap_runner(H, b["up"], int(gone * n), int(out * n), 1.0, false, out < 1.0)
		H.show(P)
		for q in b["leaves"]:
			var at: float = q["u"]
			if at < sunk:
				continue
			_great(P, q, (out - at) * long * 0.7, 0.55 if at < gone else 1.0, at < gone)


## A lane as wide as it strikes, from `k0` to `k1` of its length: the grass dark in it and laid flat the way the swan will come. `hot`: its edges burning.
static func _lane(H: Heap, l: Dictionary, o: Vector2, u: Vector2, v: Vector2, eh: float, k0: float, k1: float, a: float, hot: float, seed: int) -> void:
	var u0: float = lerpf(l["u0"], l["u1"], k0)
	var to: float = lerpf(l["u0"], l["u1"], k1)
	if to - u0 < 0.3:
		return
	var c := o + v * float(l["v"])
	var s := func(x: float, y: float) -> Vector2: return Iso.to_screen(c.x + u.x * x + v.x * y, c.y + u.y * x + v.y * y)
	# (its end torn where the grass is still going down)
	H.shape(PackedVector2Array([s.call(u0, eh), s.call(to - 0.35, eh), s.call(to, 0.0), s.call(to - 0.35, -eh), s.call(u0, -eh)]), Color(DARK, 0.72 * a))
	# (the blades, laid down: long soft strokes, all one way)
	var j0 := floori(u0 / 0.8)
	for j in range(j0, ceili(to / 0.8)):
		var y := (_h(j, seed) - 0.5) * 1.6 * eh
		var x := (j + _h(j, seed + 20)) * 0.8
		if x > u0 and x + 0.7 < to:
			H.stroke(s.call(x, y), s.call(x + 0.7, y * 0.9), Color(LAID, 0.8 * a), 2.0)
	if hot > 0.0:
		for q in [eh, -eh]:
			H.stroke(s.call(u0, q), s.call(to, q), Color(PINK, hot * a), 2.0)


## THE VOW'S RING OF SILENCE: the light goes out of the grass inside it; round it one thick thorny stem that closes.
static func _vow(P, p: Dictionary) -> void:
	var t: float = p["t"]
	if t < 0.0:
		return
	var hold: float = PR.VOW["hold"]
	var o := Vector2(p["x"], p["y"])
	var r: float = float(PR.VOW["r"]) * (1.0 - pow(1.0 - clampf((t + 0.03) / 0.16, 0.0, 1.0), 2.0))
	var a := 1.0 - _e(hold, hold + float(PR.VOW["fade"]), t)
	var beat := int(t * 9.0)
	for layer in 3:
		var out := PackedVector2Array()
		var n := 72
		for i in n:
			var an := float(i) / n * TAU
			var h := 0.6 * _h(i, layer * 5 + beat / 3) + 0.4 * _h(i / 3, layer + beat / 5)
			var rr := maxf(0.05, r - [0.05, 0.35, 1.4][layer] - [0.5, 0.7, 1.3][layer] * h)
			out.append(Iso.to_screen(o.x + cos(an) * rr, o.y + sin(an) * rr))
		P.draw_colored_polygon(out, Color(VEIL, [0.2, 0.16, 0.14][layer] * a))
	# (one thick thorny stem at its edge, going with her; it closes as it bursts out, both ways round at once)
	var shut := clampf((t + 0.03) / 0.3, 0.0, 1.0)
	var sink := _e(hold, hold + SINK, t)
	if sink >= 1.0 or r < 0.6:
		return
	var dead := t >= hold
	P.draw_set_transform(Vector2(0, 5.0 * sink))
	var a0 := 2.2
	for way in [1.0, -1.0]:
		var line := PackedVector2Array()
		var n := 44
		for i in n + 1:
			var an: float = a0 + way * PI * i / n
			var rr := r + 0.1 * sin(an * 9.0) * (0.4 + 0.6 * absf(sin(an * 0.5)))
			line.append(Iso.to_screen(o.x + cos(an) * rr, o.y + sin(an) * rr))
		runner(P, line, 0, int(shut * (n + 1)), 10.0 * (1.0 - 0.6 * sink), 1.0 - sink, dead, false, shut < 1.0)
		for j in 7:
			var u := (j + 0.5) / 7.0
			var an: float = a0 + way * PI * u
			var rr := r + 0.1 * sin(an * 9.0) * (0.4 + 0.6 * absf(sin(an * 0.5)))
			var lie: float = an + way * (PI / 2.0) - way * (0.8 if j % 2 == 0 else -0.8)
			_great(P, {"i": posmod(roundi(lie / TAU * 16.0), 16), "s": Iso.to_screen(o.x + cos(an) * rr, o.y + sin(an) * rr)}, (shut - u) * 6.0, 1.0 - sink, dead)
	P.draw_set_transform(Vector2.ZERO)


# --- her steed's mist ------------------------------------------------------------------------------------------------------------------------------------

## Thrown out where its forehooves come down, turf with it; drawn in from the grass as it forms, let go as it fades. Kept on the mark that is always hers.
static func _mist(P, p: Dictionary) -> void:
	var src = p.get("src")
	var now: float = P._clock
	var L: Array = p.get("puffs", [])
	p["puffs"] = L
	if src != null and is_instance_valid(src) and not src.dead and src.h2 != null and src.h2.act != null:
		var act: Dictionary = src.h2.act
		var id := str(src.h2.acts()[act["i"]]["id"])
		var T: float = act["t"]
		if id == "princess:leap" and T >= float(PR.RIDE["hit"]) - 0.001 and not is_same(p.get("puff_of"), act):
			p["puff_of"] = act
			L.append({"t0": now, "at": PR.hoof_at(src.face, src.world), "big": true})
		elif (id == "princess:ride" and T < 1.05 or id == "princess:unride" and T > 0.25 and T < 1.2) and now - float(p.get("puff_at", -1.0)) > 0.05:
			p["puff_at"] = now
			var a := _h(int(now * 60.0), 3) * TAU
			L.append({"t0": now, "at": src.world + Vector2(cos(a), sin(a)) * (0.5 + 1.3 * _h(int(now * 60.0), 4)), "big": false, "a": a, "in": id == "princess:ride"})
	for q in L:
		var age: float = now - float(q["t0"])
		var at: Vector2 = q["at"]
		if q["big"]:
			var k := age / 0.55
			if k >= 1.0:
				continue
			var ease := 1.0 - (1.0 - k) * (1.0 - k)
			# (the lawn torn up under its hooves: raw earth in long rips, closing again)
			var open := 1.0 - _e(0.55, 1.0, k)
			for i in 9:
				var a := (i + 0.6 * _h(i, 14)) / 9.0 * TAU
				var way := Vector2(cos(a), sin(a))
				var over := way.orthogonal() * (0.16 + 0.12 * _h(i, 15)) * open
				var r0 := at + way * 0.15
				var r1 := at + way * (0.9 + 1.2 * _h(i, 16)) * minf(1.0, ease * 2.0)
				var rip := PackedVector2Array()
				for q2 in [r0 - over, r0.lerp(r1, 0.45) - over * 1.3, r1, r0.lerp(r1, 0.55) + over]:
					rip.append(Iso.to_screen(q2.x, q2.y))
				P.draw_colored_polygon(rip, Color("#1a1018", 0.92 * open))
				P.draw_line(rip[0] + Vector2(0, 1), rip[2], Color("#5a3a2c", 0.9 * open), 2.0)
			for i in 14:
				var a := (i + 0.7 * _h(i, 2)) / 14.0 * TAU
				var w := at + Vector2(cos(a), sin(a)) * (0.35 + (1.5 + 1.1 * _h(i, 6)) * ease)
				var s := Iso.to_screen(w.x, w.y)
				_pic(P, "puff", (i % 3) * 5 + mini(4, int(k * 5.0)), s, 1.0, s.x < Iso.to_screen(at.x, at.y).x)
			for i in 20:
				var u := age / (0.3 + 0.24 * _h(i, 8))
				if u >= 1.0:
					continue
				var a := (i + _h(i, 9)) / 20.0 * TAU
				var w := at + Vector2(cos(a), sin(a)) * (0.3 + (0.9 + 1.3 * _h(i, 10)) * u)
				_pic(P, "clod", posmod(i + int(age * 26.0), 6), Iso.to_screen(w.x, w.y) - Vector2(0, (28.0 + 44.0 * _h(i, 12)) * 4.0 * u * (1.0 - u)))
		else:
			var k := age / 0.7
			if k >= 1.0:
				continue
			var a: float = float(q["a"])
			var w: Vector2 = at + Vector2(cos(a), sin(a)) * (-0.7 * k if q["in"] else 0.7 * k) + Vector2(-sin(a), cos(a)) * 0.5 * k
			_pic(P, "puff", (int(a * 9.0) % 3) * 5 + mini(4, int(absf(k - 0.35) * 6.0)), Iso.to_screen(w.x, w.y), 0.9, sin(a) + cos(a) < 0.0)
	p["puffs"] = L.filter(func(q): return now - float(q["t0"]) < 0.75)


# --- among what stands -----------------------------------------------------------------------------------------------------------------------------------

static var _one: ShaderMaterial = null


static func _put(P, p: Dictionary, key: String, what: String, i: int, at: Vector2, depth: float, high := 0.0, a := 1.0) -> void:
	if P.stands == null:
		return
	var s = p.get(key)
	if s == null or not is_instance_valid(s):
		s = P._film_sprite()
		if _one == null:
			_one = PA.ink("princess_anew_fx")
		s.material = _one
		p[key] = s
	var f := PA.fx_pic(what, i)
	var scr := Iso.to_screen(at.x, at.y)
	s.visible = true
	s.texture = f["tex"]
	s.region_rect = f["r"]
	s.position = Vector2(roundf(scr.x), depth * 16.0)
	s.offset = f["o"] + Vector2(0, roundf(scr.y - 2.0 * high) - depth * 16.0)
	s.modulate.a = a


static func _hide(p: Dictionary, key: String) -> void:
	var s = p.get(key)
	if s != null and is_instance_valid(s):
		s.visible = false


static func _side(f: Vector2) -> int:
	return BakedFigure.eight_side(f.x, f.y)


static func stands(M, P, p: Dictionary) -> void:
	var t: float = p["t"]
	var src = p.get("src")
	var time: float = P._clock
	match str(p["a1"]):
		"princess:swans":
			# HER SWANS CIRCLING HER, each among what stands at its own depth: before her at her hem, behind her over her head
			if not M._alive(src):
				return
			var n: int = src.h2.swans()
			var to := 1.0 if src.h2.riding() else 0.0
			var rk := move_toward(float(p.get("ride_k", 0.0)), to, 0.03)
			p["ride_k"] = rk
			var r: float = lerpf(ROUND["r"], ROUND["r_ride"], rk) + 0.15 * maxi(0, n - 3)
			for i in 5:
				var key := "fx_swan%d" % i
				if i >= n:
					_hide(p, key)
					continue
				var a: float = time * TAU / float(ROUND["secs"]) + i * TAU / n
				var w: Vector2 = src.world + Vector2(cos(a), sin(a)) * r
				var z: float = lerpf(ROUND["high"], ROUND["high_ride"], rk) + float(ROUND["bob"]) * sin(time * 2.1 + i * 1.7)
				_put(P, p, key, "fly%d" % _side(Vector2(-sin(a), cos(a))), posmod(floori(time * FLY_FPS) + i * 5, PA.fx_n("fly0")), w, w.x + w.y, z)
		"princess:snare":
			var lk: Dictionary = M.snare_look(p)
			var i: int = M.snare_frame(lk["t"], lk["hp"], lk["hit"], lk["broken"])
			var at := Vector2(p["x"], p["y"])
			var r: float = PR.SNARE["r"]
			for half in ["far", "near"]:
				if i < 0:
					_hide(p, "fx_" + half)
				else:
					_put(P, p, "fx_" + half, "snare_" + half, i, at, at.x + at.y + (r if half == "near" else -r))
		"princess:eleven":
			var u := Vector2(p["fx"], p["fy"])
			var o := Vector2(p["x"], p["y"])
			for k in (p["lines"] as Array).size():
				var l: Dictionary = p["lines"][k]
				var key := "fx_dive%d" % k
				var at := PR.swan_at(l, t, float(p.get("es", PR.ELEVEN["speed"])))
				if is_nan(at):
					_hide(p, key)
					continue
				var w := o + u * at + Vector2(-u.y, u.x) * float(l["v"])
				var z := 11.0 + 34.0 * clampf(1.0 - (at - float(l["u0"])) / 2.5, 0.0, 1.0) + 40.0 * clampf((at - (float(l["u1"]) - 1.5)) / 1.5, 0.0, 1.0)
				_put(P, p, key, "dive%d" % _side(u), posmod(floori(t * FLY_FPS) + k * 3, PA.fx_n("dive0")), w, w.x + w.y, z)
		"princess:fall":
			# AS SHE FALLS, THEY LEAVE HER: up and out from their round, away over the wall
			var k := clampf(t / FLY_OFF, 0.0, 1.0)
			for i in roundi(float(p["a"])):
				var key := "fx_swan%d" % i
				if k >= 1.0:
					_hide(p, key)
					continue
				var a: float = time * TAU / float(ROUND["secs"]) + i * TAU / roundf(float(p["a"]))
				var r: float = float(ROUND["r"]) + 5.0 * k * k
				var w := Vector2(p["x"], p["y"]) + Vector2(cos(a), sin(a)) * r - Vector2(12.0, 12.0) * k * k * sqrt(0.5)
				var v := Vector2(-sin(a) * (1.0 - k) - k, cos(a) * (1.0 - k) - k)
				_put(P, p, key, "fly%d" % _side(v), posmod(floori(time * FLY_FPS * 1.4) + i * 5, PA.fx_n("fly0")), w, w.x + w.y, float(ROUND["high"]) + 150.0 * k * k, 1.0 - clampf((k - 0.7) / 0.3, 0.0, 1.0))
