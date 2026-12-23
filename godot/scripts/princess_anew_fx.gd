## WHAT THE PRINCESS PAINTED ANEW SENDS OUT, SHOWN (act3/pr_marks.gd hands it on while PRINCESS_ANEW is on). WHAT WARNS ON HER FLOOR GROWS: runners creep
## out of the grass along the edges of what she will strike, nettles come up along them, taller as the blow comes, and at the last their hairs burn; the
## blow tears them flat. No dotted lines, no rings. What strikes, where and when is pr_marks.gd's and princess.gd's, untouched.
##   the lash      from her feet out along both edges of its wedge, then round its far side the way the vine will come
##   the leap      in from outside round where its forehooves will come down
##   the snare     the same, thicker; then the thicket bursts up
##   the Eleven    along both edges of each line, the way the swans will fly, their feathers falling between them
##   the Vow       withered nettles come up out of the ground wherever its edge is, and go down again as it goes on with her
extends RefCounted

const PA := preload("res://scripts/princess_anew.gd")
const Iso := preload("res://scripts/iso.gd")
const PR := preload("res://scripts/act3/princess.gd")
const BakedFigure := preload("res://scripts/baked_figure.gd")

const BARK := Color("#1a1430")
const STEM := Color("#5e6a34")
const STEM_HOT := Color("#ff4f8a")
const VEIL := Color("#151233")
const ASH := Color("#8f88b0")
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

## A bed laid out once: `ways`: each a runner's line on the floor (world points, close together), from where it starts to creep, `late` when (0 to 1 of the
## warning); `fill`: single low nettles between. Every nettle's place on the screen, when it comes, which it is.
static func bed(ways: Array, fill: Array, every: float, seed: int) -> Dictionary:
	var up: Array = []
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
		var next := every * 0.4
		var j := 0
		for i in pts.size():
			if i > 0:
				far += pts[i].distance_to(pts[i - 1])
			var d := pts[mini(i + 1, pts.size() - 1)] - pts[maxi(i - 1, 0)]
			var n := Vector2(-d.y, d.x).normalized()
			line.append(Iso.to_screen(pts[i].x, pts[i].y) + Iso.to_screen(n.x, n.y) * 0.075 * sin(far * 3.1 + seed + w * 2.0))
			if far >= next:
				next += every * (0.75 + 0.5 * _h(seed + w, j))
				j += 1
				var side := (0.16 if j % 2 == 0 else -0.16) * (0.4 + _h(j, seed + w))
				up.append({"s": Iso.to_screen(pts[i].x + n.x * side, pts[i].y + n.y * side), "u": late + span * far / maxf(0.1, whole), "k": hash(Vector2i(j, seed + w * 31)) % 5, "low": false, "creep": j % 3 == 1})
		runs.append({"line": line, "late": late, "span": span})
	for i in fill.size():
		var q: Vector2 = fill[i]
		up.append({"s": Iso.to_screen(q.x, q.y), "u": 0.25 + 0.5 * _h(i, seed + 5), "k": hash(Vector2i(i, seed)) % 5, "low": true, "creep": _h(i, seed + 9) < 0.45})
	up.sort_custom(func(a, b): return a["s"].y < b["s"].y)
	return {"up": up, "runs": runs}


## A bed as the warning stands: `k` 0 (nothing yet) to 1 (the blow); `cut`: seconds since the blow tore it (less than 0: not yet).
static func draw_bed(c: CanvasItem, b: Dictionary, k: float, cut := -1.0) -> void:
	_ready_up()
	var V: Rect2 = (c.get_viewport().get_canvas_transform().affine_inverse() * c.get_viewport().get_visible_rect()).grow(40.0)
	var hot := k > 0.74 and cut < 0.0
	var fade := 1.0 if cut < 0.0 else 1.0 - clampf((cut - 0.12) / 0.22, 0.0, 1.0)
	if fade <= 0.0:
		return
	for r in b["runs"]:
		var line: PackedVector2Array = r["line"]
		var n := int(clampf((k - float(r["late"]) * 0.6) / maxf(0.05, float(r["span"]) * 0.85), 0.0, 1.0) * line.size()) if cut < 0.0 else line.size()
		if n < 2:
			continue
		var part := line.slice(0, n)
		c.draw_polyline(part, Color(BARK, 0.85 * fade), 5.0)
		c.draw_polyline(Transform2D(0.0, Vector2(0, -1)) * part, Color(STEM_HOT if hot and not b.has("cool") else STEM, fade), 2.0)
	for q in b["up"]:
		var s: Vector2 = q["s"]
		if not V.has_point(s):
			continue
		var g: float = (k - float(q["u"]) * 0.62) / 0.36
		if g <= 0.0:
			continue
		if q["creep"]:
			_pic(c, "creep", int(q["k"]) + (8 if hot else 0), s, fade)
			if q["low"]:
				continue
		var st: int = mini(2 if q["low"] else 4, int(g * 5.0))
		if cut >= 0.0:
			st = 6 if cut < 0.1 else 7
		elif hot and not q["low"]:
			st = 5
		_pic(c, "sprout", int(q["k"]) * 8 + st, s, fade)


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


## Low nettles strewn inside: one to a square of `every`, shaken out of its middle, where `ok` says.
static func _strew(o: Vector2, r: float, every: float, seed: int, ok: Callable) -> Array:
	var out: Array = []
	var n := ceili(r / every)
	for y in range(-n, n + 1):
		for x in range(-n, n + 1):
			var q := Vector2(x + _h(x * 31 + y, seed) - 0.5, y + _h(y * 17 + x, seed + 3) - 0.5) * every
			if ok.call(q):
				out.append(o + q)
	return out


## Round a place, in four runners that each come in from outside and close on the next.
static func ring_bed(o: Vector2, r: float, seed: int, every: float) -> Dictionary:
	var ways: Array = []
	for i in 4:
		var a0 := i * TAU / 4.0 + 0.6 * _h(i, seed)
		var pts := PackedVector2Array()
		for j in 5:
			var u := j / 5.0
			var a := a0 - 0.3 + 0.3 * u
			pts.append(o + Vector2(cos(a), sin(a)) * lerpf(r + 1.0, r, u * u * (3.0 - 2.0 * u)))
		pts.append_array(_arc(o, r, a0, a0 + TAU / 4.0 + 0.12))
		ways.append({"pts": pts, "late": 0.0, "span": 0.6})
	return bed(ways, _strew(o, r - 0.35, 0.95, seed, func(q): return q.length() < r - 0.4), every, seed)


## THE LASH'S WEDGE.
static func lash_bed(at: Vector2, f: Vector2, reach: float, wide: float) -> Dictionary:
	var a := atan2(f.y, f.x)
	var w := deg_to_rad(wide)
	var e := func(b: float) -> PackedVector2Array: return _line(at + Vector2(cos(a + b), sin(a + b)) * 0.7, at + Vector2(cos(a + b), sin(a + b)) * reach)
	# (the vine comes from her right, `-w` round from her front as the floor turns: that edge first, then its far side after it)
	return bed([{"pts": e.call(-w), "late": 0.0, "span": 0.45}, {"pts": _arc(at, reach, a - w, a + w), "late": 0.3, "span": 0.55}, {"pts": e.call(w), "late": 0.12, "span": 0.5}],
		_strew(at, reach, 1.0, 11, func(q): return q.length() > 1.4 and q.length() < reach - 0.4 and absf(wrapf(atan2(q.y, q.x) - a, -PI, PI)) < w - 0.4 / q.length()), 0.36, 3)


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
			elif id == "princess:leap":
				var R := PR.RIDE
				var from: float = float(R["spring"]) if int(src.h2.act.get("a", 0)) == 1 else 0.0
				if T >= from:
					var f := PR.hoof_at(src.face, Vector2(src.h2.act["x"], src.h2.act["y"]))
					if not p.has("bed") or (p["bed_at"] as Vector2).distance_to(f) > 0.05:
						p["bed"] = ring_bed(f, src.h2.size_of(src, "leap", "r", float(R["r"])), 5, 0.34)
						p["bed_at"] = f
					draw_bed(P, p["bed"], clampf((T - from) / (float(R["hit"]) - from), 0.0, 1.0), T - float(R["hit"]) if T >= float(R["hit"]) else -1.0)
		"princess:snare":
			if t < 0.12:
				var lead: float = float(p.get("ld", float(PR.SNARE["hit"]) - float(PR.SNARE["warn"][1])))
				if not p.has("bed"):
					p["bed"] = ring_bed(Vector2(p["x"], p["y"]), float(PR.SNARE["r"]), 9, 0.3)
				draw_bed(P, p["bed"], clampf(1.0 + t / lead, 0.0, 1.0))
		"princess:vow":
			_vow(P, p)
		"princess:eleven":
			_eleven(M, P, p)
		"princess:swans":
			_mist(P, p)


## THE ELEVEN: the lines' edges grown along them, the way the swans come; and the feathers falling between.
static func _eleven(M, P, p: Dictionary) -> void:
	var t: float = p["t"]
	var warn: float = p["a"]
	var u := Vector2(p["fx"], p["fy"])
	var v := Vector2(-u.y, u.x)
	var o := Vector2(p["x"], p["y"])
	var eh: float = p.get("eh", PR.ELEVEN["half"])
	if not p.has("beds"):
		p["beds"] = []
		for i in (p["lines"] as Array).size():
			var l: Dictionary = p["lines"][i]
			var a: Vector2 = o + v * float(l["v"])
			p["beds"].append(bed([{"pts": _line(a + u * float(l["u0"]), a + u * float(l["u1"])), "late": 0.0, "span": 0.6}], [], 1.05, i * 7 + 1))
			# (its burning is at its two edges: _strip)
			p["beds"].back()["cool"] = true
	for i in (p["lines"] as Array).size():
		var l: Dictionary = p["lines"][i]
		var ago := t - float(l["go"])
		if ago > 0.55:
			continue
		_strip(P, l, o, u, v, eh, clampf((t + warn) / maxf(0.05, warn), 0.0, 1.0), ago)
		draw_bed(P, p["beds"][i], clampf((t + warn) / maxf(0.05, warn), 0.0, 1.0), ago - 0.1 if ago > 0.1 else -1.0)
	var V: Rect2 = (P.get_viewport().get_canvas_transform().affine_inverse() * P.get_viewport().get_visible_rect()).grow(16.0)
	var tw := t + warn
	var fade := 1.0 - clampf((t - (float(p["dur"]) - 0.6)) / 0.6, 0.0, 1.0)
	for i in (p["lines"] as Array).size():
		var l: Dictionary = p["lines"][i]
		var at := PR.swan_at(l, t, float(p.get("es", PR.ELEVEN["speed"])))
		var u0: float = l["u0"]
		var L: float = float(l["u1"]) - u0
		var swept := 0.0 if t < float(l["go"]) else (1.0 if is_nan(at) else (at - u0) / L)
		var n := int(L / 0.75)
		for j in n:
			var k := (j + _h(j, i)) / n
			var fall := (tw - k * warn * 0.5) / (warn * 0.45)
			if fall <= 0.0:
				continue
			var q := o + u * (u0 + L * k) + v * (float(l["v"]) + (_h(j, i + 40) - 0.5) * eh * 1.3)
			var z := 34.0 * (1.0 - minf(1.0, fall)) ** 2.0
			var a := minf(1.0, fall * 3.0) * fade
			if swept > k:
				# (thrown up out of the swan's way, and gone)
				var g := (swept - k) * L / float(p.get("es", PR.ELEVEN["speed"])) / 0.45
				if g >= 1.0:
					continue
				var sd := 1.0 if _h(j, 77) > 0.5 else -1.0
				q += (u * 0.5 + v * sd * 0.8) * g
				z = 40.0 * g * (1.0 - g * 0.6)
				a *= 1.0 - g * g
			var s := Iso.to_screen(q.x, q.y) - Vector2(5.0 * sin(tw * 5.0 + j) * (1.0 - minf(1.0, fall)), z)
			if V.has_point(s):
				_pic(P, "feather", posmod(hash(Vector2i(j, i)) + (int(tw * 9.0) if z > 1.0 else 0), 8), s, a)


## A line as wide as it strikes: the grass parted and dark along it, its two edges torn, burning at the last; the way between two of them is bare lawn.
static func _strip(P, l: Dictionary, o: Vector2, u: Vector2, v: Vector2, eh: float, k: float, ago: float) -> void:
	var u0: float = l["u0"]
	var to: float = lerpf(u0, l["u1"], clampf(k / 0.6, 0.0, 1.0))
	if to - u0 < 0.4:
		return
	var a := (0.35 + 0.65 * k) * (1.0 if ago < 0.1 else clampf(1.0 - (ago - 0.1) / 0.4, 0.0, 1.0))
	var n := maxi(2, ceili((to - u0) / 0.9))
	var L := PackedVector2Array()
	var R := PackedVector2Array()
	for i in n + 1:
		var q := o + u * lerpf(u0, to, float(i) / n) + v * float(l["v"])
		var w := eh * (1.0 if i < n or k > 0.6 else 0.15)
		var A := q + v * w * (0.9 + 0.1 * _h(i, 5))
		var B := q - v * w * (0.9 + 0.1 * _h(i, 6))
		L.append(Iso.to_screen(A.x, A.y))
		R.append(Iso.to_screen(B.x, B.y))
	var edge := Color(Color("#ff4f8a") if k > 0.74 else Color("#a8d060"), (0.9 if k > 0.74 else 0.4) * a)
	var back := R.duplicate()
	back.reverse()
	P.draw_colored_polygon(L + back, Color(Color("#0b1022"), 0.64 * a))
	P.draw_polyline(L, edge, 2.0)
	P.draw_polyline(R, edge, 2.0)


## THE VOW'S RING OF SILENCE: the light goes out of the grass inside it; at its edge withered nettles come up out of the ground, and go down again as it moves on.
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
	# (as it bursts: torn rags of ash thrown out before its edge)
	if t < 0.45:
		var k := t / 0.45
		for i in 34:
			var an := (i + _h(i, 3)) / 34.0 * TAU
			var r1 := r + 0.2 + 1.1 * k * _h(i, 4)
			var r0 := r1 - (0.5 + 1.4 * _h(i, 5)) * (1.0 - k)
			var w := 0.05 + 0.07 * _h(i, 6)
			var P0 := o + Vector2(cos(an), sin(an)) * r0
			var P1 := o + Vector2(cos(an + w), sin(an + w)) * lerpf(r0, r1, 0.75)
			var P2 := o + Vector2(cos(an + w * 0.4), sin(an + w * 0.4)) * r1
			var P3 := o + Vector2(cos(an - w), sin(an - w)) * lerpf(r0, r1, 0.6)
			var poly := PackedVector2Array()
			for q in [P0, P1, P2, P3]:
				poly.append(Iso.to_screen(q.x, q.y))
			P.draw_colored_polygon(poly, Color(ASH, 0.6 * (1.0 - k)))
	# (each nettle has its own place in the ground: it comes up where the edge is)
	var S := 0.5
	var band := 0.62
	var n0 := floori((o.y - r - 1.0) / S)
	for y in range(n0, ceili((o.y + r + 1.0) / S) + 1):
		var dy := (y + 0.5) * S - o.y
		var half := sqrt(maxf(0.0, (r + band) * (r + band) - dy * dy))
		var inner := sqrt(maxf(0.0, (r - band) * (r - band) - dy * dy))
		var x := floori((o.x - half) / S)
		var xe := ceili((o.x + half) / S)
		while x <= xe:
			var cx := (x + 0.5) * S - o.x
			if absf(cx) < inner - S:
				x = floori((o.x + inner) / S) if cx < 0.0 else x + 1
				if cx < 0.0:
					continue
			var q := Vector2(x + _h(x, y), y + _h(y, x + 9)) * S
			var g := (1.0 - absf(q.distance_to(o) - r) / band) * a * minf(1.0, t / 0.2)
			if g > 0.06 and _h(x + 5, y) < 0.8:
				_pic(P, "grey", (hash(Vector2i(x, y)) % 5) * 5 + mini(4, int(g * 7.0)), Iso.to_screen(q.x, q.y))
			x += 1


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
			for i in 14:
				var a := (i + 0.7 * _h(i, 2)) / 14.0 * TAU
				var w := at + Vector2(cos(a), sin(a)) * (0.35 + (1.5 + 1.1 * _h(i, 6)) * ease)
				var s := Iso.to_screen(w.x, w.y)
				_pic(P, "puff", (i % 3) * 5 + mini(4, int(k * 5.0)), s, 1.0, s.x < Iso.to_screen(at.x, at.y).x)
			for i in 11:
				var u := age / (0.32 + 0.2 * _h(i, 8))
				if u >= 1.0:
					continue
				var a := (i + _h(i, 9)) / 11.0 * TAU
				var w := at + Vector2(cos(a), sin(a)) * (0.3 + (0.9 + 1.3 * _h(i, 10)) * u)
				_pic(P, "clod", posmod(i + int(age * 26.0), 6), Iso.to_screen(w.x, w.y) - Vector2(0, (26.0 + 26.0 * _h(i, 12)) * 4.0 * u * (1.0 - u)))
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
