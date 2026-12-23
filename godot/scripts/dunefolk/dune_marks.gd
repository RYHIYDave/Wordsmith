## WHAT THE DUNES' SIX LAY ON THE SAND (perils.gd's marks of kind "a1", through act1/marks.gd OWN, by the first word of their names; drawn on
## the ground's own height, floor_map.gd lift_at):
##   dune:puff    sand thrown up where something burst, landed or trod: a crown of it, up and out and down (src/art/desert_show.ts `crown`).
##   dune:pillar  THE PINK RING where the giant's pillar will come down, brighter as it comes; then the sand cracked open there, burning pink a
##                moment, dark, and sanded over (desert_show.ts `broken`). Gone at once if he falls or is stopped before it lands.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const SAND: Array[Color] = [Color("#5a4460"), Color("#8c5f68"), Color("#c48f5a"), Color("#e0b26c"), Color("#f4d69a")]
const HOT: Array[Color] = [Color("#fff0a0"), Color("#ff4f8a"), Color("#5a4460")]


static func gone(_P, _p: Dictionary) -> void:
	pass


static func step(_P, p: Dictionary, _dt: float) -> bool:
	if str(p["a1"]) == "dune:pillar" and float(p["t"]) < float(p["hit"]):
		var src = p.get("src")
		if src == null or not is_instance_valid(src) or src.dead or src.state != "act":
			return false
	return float(p["t"]) < float(p["dur"])


static func stands(_P, _p: Dictionary) -> void:
	pass


static func _h(i: int, a: int, s: float) -> float:
	return fposmod(sin(i * 127.1 + a * 311.7 + s * 74.7) * 43758.5453, 1.0)


static func _px(P, x: float, y: float) -> Vector2:
	var q := Iso.to_screen(x, y)
	if P.hero != null and P.hero.map != null:
		q.y -= P.hero.map.lift_at(x, y)
	return q


static func draw(P, p: Dictionary) -> void:
	if str(p["a1"]) != "dune:pillar":
		return
	var t: float = p["t"]
	var hit: float = p["hit"]
	if t < hit:
		var k := clampf(t / hit, 0.0, 1.0)
		# (filled, and edged hard: a ring of dots alone is lost on bright sand)
		var all := PackedVector2Array()
		for i in 49:
			var a := float(i) / 48.0 * TAU
			all.append(_px(P, float(p["x"]) + cos(a) * float(p["a"]), float(p["y"]) + sin(a) * float(p["a"])).round())
		P.draw_colored_polygon(all.slice(0, 48), Color(HOT[1], 0.14 + 0.2 * k))
		P.draw_polyline(all, Color("#c0206a", 0.55 + 0.45 * k), 4.0)
		P.draw_polyline(all, Color(HOT[1], 0.7 + 0.3 * k), 2.0)
		P._sweep_ring(float(p["x"]), float(p["y"]), float(p["a"]), 0.4 + 0.6 * k, P._clock)
		# (and the ring closing on it as it comes: when, as well as where)
		P._sweep_ring(float(p["x"]), float(p["y"]), float(p["a"]) * (1.0 - k) + 0.05, 0.3 + 0.5 * k, P._clock)
		return
	var age := t - hit
	var fade := 1.0 if age < 1.6 else maxf(0.0, 1.0 - (age - 1.6))
	var c := _px(P, float(p["x"]) + float(p["fx"]) * float(p["b"]), float(p["y"]) + float(p["fy"]) * float(p["b"]))
	var col: Color = HOT[0] if age < 0.12 else (HOT[1] if age < 0.35 else HOT[2])
	col.a = 0.9 * fade
	for i in 11:
		var a := float(i) / 11.0 * TAU + _h(i, 1, 3.0) * 0.4
		var q := c
		var long := 130.0 * (0.5 + _h(i, 2, 3.0) * 0.6) * minf(1.0, age / 0.06 + 0.3)
		var r := 0.0
		while r < long:
			a += (_h(i, int(r / 9.0), 4.0) - 0.5) * 1.1
			var e := q + Vector2(cos(a), sin(a) * 0.5) * 9.0
			P.draw_line(q.round(), e.round(), col, 3.0 if r < long * 0.4 else (2.0 if r < long * 0.75 else 1.0))
			q = e
			r += 9.0


static func air(P, c: CanvasItem, p: Dictionary) -> void:
	if str(p["a1"]) != "dune:puff":
		return
	var age: float = p["t"]
	var size: float = p["a"]
	var s: float = p["b"]
	var o := _px(P, float(p["x"]), float(p["y"]))
	var far := 1.0 - (1.0 - minf(1.0, age / 0.5)) ** 2
	for i in int(24 + size * 2.0):
		var a := _h(i, 1, s) * TAU
		var v := 0.25 + _h(i, 2, s) * 0.75
		var up := size * (1.2 + _h(i, 3, s) * 3.6) * (1.25 - v) * age * 2.4 - 340.0 * age * age
		if up < 0.0:
			continue
		var big := 6.0 if i % 11 == 0 else (4.0 if i % 4 == 0 else 2.0)
		c.draw_rect(Rect2((o + Vector2(cos(a) * size * v * far, sin(a) * size * v * far * 0.5 - up)).round(), Vector2(big, big)), SAND[int(_h(i, 4, s) * 5.0)])
	# (and a low ring of it running out over the floor)
	if age < 0.4 and size > 12.0:
		var ring := Color("#f4d69a", 1.0 - age * 2.2)
		for i in int(size * 1.4):
			var a := _h(i, 5, s) * TAU
			var r := size * (0.5 + age * 3.4) * (0.86 + _h(i, 6, s) * 0.2)
			c.draw_rect(Rect2((o + Vector2(cos(a) * r, sin(a) * r * 0.5 - _h(i, 7, s) * 5.0)).round(), Vector2(2, 2)), ring)


static func spots(_P, _p: Dictionary) -> void:
	pass
