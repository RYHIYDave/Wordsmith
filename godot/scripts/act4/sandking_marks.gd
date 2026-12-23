## WHAT THE KING OF THE OPEN DUNES MARKS ON THE SAND BEFORE HE STRIKES IT, in the enemy's pink going to gold as the moment comes:
##   sandking:disc    where his tail comes down, and where he himself comes up (a round, `r` tiles)
##   sandking:lane    the way his crusher or his spear goes (`from` to `to` tiles before him, `half` either side)
##   sandking:ring    what his tail sweeps (from `from` to `to` tiles round him: within it, close in under him, is safe)
##   sandking:pit     the bowl moving: rings of sand running in toward the middle, the pull of it (his last phase)
## `lead`: seconds till the blow; the ground fills toward it. Each lies on the ground as the ground lies (the dunes' own height).
## His rules strike (act4/sandking.gd): nothing here harms.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const DEEP := Color("#7a1058")
const PINK := Color("#c0206a")
const HOT := Color("#ff4f8a")
const GOLD := Color("#ffd27a")


static func gone(_P, _p: Dictionary) -> void:
	pass


static func step(_P, p: Dictionary, _dt: float) -> bool:
	var src = p.get("src")
	if src == null or not is_instance_valid(src) or src.dead:
		return false
	# (a mark of a move of his goes with the move)
	if p.get("act") != null and (src.h2.act == null or not is_same(src.h2.act, p["act"])):
		return false
	return float(p["t"]) < float(p["dur"])


static func stands(_P, _p: Dictionary) -> void:
	pass


static func air(_P, _c: CanvasItem, _p: Dictionary) -> void:
	pass


static func glow(_P, _c: CanvasItem, _p: Dictionary) -> void:
	pass


static func spots(_P, _p: Dictionary) -> void:
	pass


## A place on the ground, on the screen (the open dunes' height with it, where he is on them).
static func on(P, w: Vector2) -> Vector2:
	var s := Iso.to_screen(w.x, w.y)
	if P.map != null and P.map.has_method("lift_at"):
		s.y -= P.map.lift_at(w.x, w.y)
	return s


static func draw(P, p: Dictionary) -> void:
	var k := clampf(float(p["t"]) / maxf(0.05, float(p.get("lead", 1.0))), 0.0, 1.0)
	var c := Vector2(p["x"], p["y"])
	var f := Vector2(p["fx"], p["fy"])
	var pulse := 0.5 + 0.5 * sin(float(p["t"]) * (10.0 + 14.0 * k))
	match str(p["a1"]):
		"sandking:disc":
			var r := float(p["r"])
			_fill(P, _round(P, c, r), 0.2 + 0.24 * k)
			if k > 0.03:
				_fill(P, _round(P, c, r * k), 0.3)
			_edge(P, _round(P, c, r), k, pulse)
			_edge(P, _round(P, c, r * 0.32), k, pulse)
		"sandking:lane":
			var side := Vector2(-f.y, f.x) * float(p["half"])
			var a := c + f * float(p["from"])
			var b := c + f * float(p["to"])
			_fill(P, _strip(P, a, b, side), 0.2 + 0.24 * k)
			if k > 0.03:
				_fill(P, _strip(P, a, a.lerp(b, k), side), 0.3)
			_edge(P, _strip(P, a, b, side), k, pulse)
			# (barbs along it, the way it goes)
			var n := int(a.distance_to(b) / 1.1)
			for i in n:
				var q := a + f * (0.7 + i * 1.1)
				var col := GOLD if float(i) / n < k else HOT
				for s in [-0.5, 0.5]:
					P.draw_line(on(P, q + side * s), on(P, q + f * 0.42), Color(col, 0.95), 4.0)
		"sandking:ring":
			var r0 := float(p["from"])
			var r1 := float(p["to"])
			var outer := _round(P, c, r1, 64)
			var inner := _round(P, c, r0, 64)
			var n := outer.size()
			for i in n:
				var j := (i + 1) % n
				var lit := float(i) / n < k
				var quad := PackedVector2Array([outer[i], outer[j], inner[j], inner[i]])
				if not Geometry2D.triangulate_polygon(quad).is_empty():
					P.draw_colored_polygon(quad, Color(PINK if lit else DEEP, 0.36 if lit else 0.2))
			_edge(P, outer, k, pulse)
			_edge(P, inner, k, pulse)
			# (close in is safe: arrows inward, on the hero's side)
			if P.hero != null:
				var d: Vector2 = (P.hero.world - c).normalized()
				for i in 3:
					var q := c + d * (r0 + 1.6 - 0.55 * i - 0.3 * fmod(float(p["t"]) * 2.0, 1.0))
					var s2 := Vector2(-d.y, d.x) * 0.36
					P.draw_line(on(P, q + s2 + d * 0.3), on(P, q), Color(GOLD, 0.95), 4.0)
					P.draw_line(on(P, q - s2 + d * 0.3), on(P, q), Color(GOLD, 0.95), 4.0)
		"sandking:pit":
			var fade := minf(1.0, float(p["t"]) / 0.4) * minf(1.0, maxf(0.0, float(p["dur"]) - float(p["t"])) / 0.4)
			var reach := float(p["r"])
			for i in 7:
				# (rings of it running in and down, faster as they near the middle)
				var u := fposmod(float(i) / 7.0 - float(p["t"]) * 0.45, 1.0)
				var r := reach * pow(u, 0.75)
				if r < 0.3:
					continue
				var pts := _round(P, c, r, 56, 0.05 * reach * u, float(i))
				pts.append(pts[0])
				P.draw_polyline(pts, Color(Color("#8c5f68"), 0.75 * fade * (1.0 - u * 0.5)), 6.0)
				for q in pts.size():
					pts[q].y -= 5.0
				P.draw_polyline(pts, Color(Color("#f0cc8c"), 0.8 * fade * (1.0 - u * 0.5)), 4.0)


static func _round(P, c: Vector2, r: float, n := 40, wob := 0.0, seed := 0.0) -> PackedVector2Array:
	var out := PackedVector2Array()
	for i in n:
		var a := TAU * i / n
		out.append(on(P, c + Vector2.from_angle(a) * (r + wob * sin(a * 5.0 + seed * 2.1))))
	return out


static func _strip(P, a: Vector2, b: Vector2, side: Vector2) -> PackedVector2Array:
	var n := maxi(1, int(a.distance_to(b)))
	var out := PackedVector2Array()
	for i in n + 1:
		out.append(on(P, a.lerp(b, float(i) / n) + side))
	for i in n + 1:
		out.append(on(P, b.lerp(a, float(i) / n) - side))
	return out


static func _fill(P, pts: PackedVector2Array, a: float) -> void:
	if not Geometry2D.triangulate_polygon(pts).is_empty():
		P.draw_colored_polygon(pts, Color(PINK, a))


## The edge: a dark line, and on it a bright broken one, going from pink to gold.
static func _edge(P, pts: PackedVector2Array, k: float, pulse: float) -> void:
	var line := pts.duplicate()
	line.append(pts[0])
	P.draw_polyline(line, Color(DEEP, 0.85), 6.0)
	var col := HOT.lerp(GOLD, k * k * (0.6 + 0.4 * pulse))
	for i in line.size() - 1:
		if i % 3 != 2:
			P.draw_line(line[i], line[i + 1], col, 3.0)
