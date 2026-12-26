## WHAT THE SHORE'S FOUR THROW UP, TEAR LOOSE AND LEAVE (perils.gd's marks of kind "a1", through act1/marks.gd OWN, by the first word of their names), in the shore's own colours:
##   shore:puff      wet sand: clods that go up and fall again, drops with them, a low torn ring that runs out; `a` its reach, picture dots.
##   shore:pours     a stream of dry sand that runs off a deck, from `c` high.
##   shore:chips     `a` splinters of oak off a thing `c` high, some gold leaf among them (`d` its share), that lie a while and are gone.
##   shore:feathers  `a` feathers from `c` high, rocking down.
##   shore:wake      the crust an eel has broken, a little of it, closing again.   shore:drag   the groove the Figurehead's beam leaves.   shore:crack   where the great claw came down.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const SAND: Array[Color] = [Color("#372f52"), Color("#4b4166"), Color("#5f5575"), Color("#7b7186"), Color("#a59a9c")]
const WATER: Array[Color] = [Color("#8fa2b8"), Color("#c9d6da")]
const OAK: Array[Color] = [Color("#2a2034"), Color("#58434d"), Color("#937565"), Color("#d2b792")]
const GOLD: Array[Color] = [Color("#96593a"), Color("#daa254"), Color("#fae09c")]
const PLUME: Array[Color] = [Color("#434660"), Color("#a0a0aa"), Color("#dbd8d0"), Color("#f4f0e2")]


static func gone(_P, _p: Dictionary) -> void:
	pass


static func step(_P, p: Dictionary, _dt: float) -> bool:
	return float(p["t"]) < float(p["dur"])


static func stands(_P, _p: Dictionary) -> void:
	pass


static func spots(_P, _p: Dictionary) -> void:
	pass


static func _h(i: int, a: int, s: float) -> float:
	return fposmod(sin(i * 127.1 + a * 311.7 + s * 74.7) * 43758.5453, 1.0)


static func _px(P, x: float, y: float) -> Vector2:
	var q := Iso.to_screen(x, y)
	if P.hero != null and P.hero.map != null:
		q.y -= P.hero.map.lift_at(x, y)
	return q


## (a clod or a splinter that flies: how far out, how high, `age` seconds on; it stays where it falls)
static func _flies(i: int, s: float, size: float, high: float, up: float, age: float) -> Vector3:
	var a := _h(i, 1, s) * TAU
	var v := 0.25 + 0.75 * _h(i, 2, s)
	var u := up * (0.5 + 0.7 * _h(i, 3, s))
	var fall := (u + sqrt(u * u + 2.0 * 520.0 * high)) / 520.0
	var t := minf(age, fall)
	return Vector3(cos(a) * size * v * t / 0.45, sin(a) * size * v * t / 0.45 * 0.5, maxf(0.0, high + u * t - 260.0 * t * t))


static func draw(P, p: Dictionary) -> void:
	var t: float = p["t"]
	var o := _px(P, float(p["x"]), float(p["y"])).round()
	var s: float = p["b"]
	match str(p["a1"]):
		"shore:puff":
			var size: float = p["a"]
			# (the ring that runs out: torn, low, two dots thick, gone in a third of a second)
			if t < 0.34 and size > 12.0:
				var k := t / 0.34
				for i in int(size * 1.3):
					var a := _h(i, 5, s) * TAU
					if _h(int(a * 3.0), 8, s) < 0.35:
						continue
					var r := size * (0.35 + 0.8 * sqrt(k)) * (0.9 + 0.16 * _h(i, 6, s))
					P.draw_rect(Rect2((o + Vector2(cos(a) * r, sin(a) * r * 0.5)).snapped(Vector2(2, 2)), Vector2(4 if i % 3 == 0 else 2, 2)), Color(SAND[3 + i % 2], 1.0 - k))
			# (what has come down lies, and is sand again)
			for i in int(6 + size * 0.5):
				var q := _flies(i, s, size, 0.0, 130.0 + size * 1.6, t)
				if q.z <= 0.0 and t > 0.1:
					P.draw_rect(Rect2((o + Vector2(q.x, q.y)).snapped(Vector2(2, 2)), Vector2(4, 2)), Color(SAND[1 + i % 2], clampf((float(p["dur"]) - t) / 0.3, 0.0, 1.0)))
		"shore:chips":
			var fade := clampf((float(p["dur"]) - t) / 0.8, 0.0, 1.0)
			for i in int(p["a"]):
				var q := _flies(i, s, 46.0, float(p["c"]), 90.0, t)
				if q.z <= 0.0:
					_chip(P, o + Vector2(q.x, q.y), i, s, 0.0, float(p["d"]), fade)
		"shore:wake":
			var k := t / float(p["dur"])
			for i in 9:
				var at := o + Vector2(_h(i, 1, s) - 0.5, (_h(i, 2, s) - 0.5) * 0.5) * 34.0
				P.draw_rect(Rect2(at.snapped(Vector2(2, 2)), Vector2(6 if i % 2 else 4, 2)), Color(SAND[0 if i % 3 else 3], 0.8 * (1.0 - k)))
		"shore:drag":
			var k := t / float(p["dur"])
			var f := Vector2(float(p["fx"]), float(p["fy"]))
			for i in 16:
				var q := _px(P, float(p["x"]) + f.x * (i / 16.0) * 0.95 + (_h(i, 1, s) - 0.5) * 0.1, float(p["y"]) + f.y * (i / 16.0) * 0.95 + (_h(i, 2, s) - 0.5) * 0.1)
				P.draw_rect(Rect2((q - Vector2(5, 1)).snapped(Vector2(2, 2)), Vector2(10, 4)), Color(SAND[0], 0.75 * (1.0 - k)))
				P.draw_rect(Rect2((q + Vector2(-7, 3)).snapped(Vector2(2, 2)), Vector2(6, 2)), Color(SAND[3], 0.6 * (1.0 - k)))
		"shore:crack":
			_crack(P, p, o, t, s)


static func _chip(c: CanvasItem, at: Vector2, i: int, s: float, turn: float, gold: float, a: float) -> void:
	var G := _h(i, 9, s) < gold * 0.5
	var col: Color = GOLD[i % 3] if G else OAK[1 + i % 3]
	var long := 3.0 if G else 5.0 + 7.0 * _h(i, 7, s)
	var way := Vector2.from_angle(_h(i, 8, s) * TAU + turn) * long
	way.y *= 0.6 if turn == 0.0 else 1.0
	c.draw_line((at - way * 0.5).round(), (at + way * 0.5).round(), Color(OAK[0], a), 4.0)
	c.draw_line((at - way * 0.5).round(), (at + way * 0.5).round(), Color(col, a), 2.0)


## The sand beaten in: a dark hollow with a pale lip toward the light, cakes of crust tipped up about it, water that comes up in it.
static func _crack(P, p: Dictionary, o: Vector2, t: float, s: float) -> void:
	var R := float(p["a"]) * 45.0
	var fade := clampf((float(p["dur"]) - t) / 1.4, 0.0, 1.0)
	var y := -R * 0.5
	while y <= R * 0.5:
		var w := R * sqrt(maxf(0.0, 1.0 - (y / (R * 0.5)) ** 2)) * (0.62 + 0.1 * sin(y * 0.31 + s) + 0.06 * sin(y * 0.9))
		var row := (o + Vector2(-w, y * 0.62)).snapped(Vector2(2, 2))
		P.draw_rect(Rect2(row, Vector2(roundf(w) * 2.0, 2)), Color(SAND[0], 0.62 * fade))
		if t > 0.5 and absf(y) < R * 0.2 * minf(1.0, (t - 0.5) * 1.4):
			P.draw_rect(Rect2(row + Vector2(roundf(w * 0.5 / 2.0) * 2.0, 0), Vector2(roundf(w), 2)), Color(WATER[0], 0.5 * fade))
		y += 3.2
	for i in 26:
		var a := i / 26.0 * TAU + 0.2 * _h(i, 1, s)
		var r := R * (0.66 + 0.24 * _h(i, 2, s))
		var q := (o + Vector2(cos(a) * r, sin(a) * r * 0.5)).snapped(Vector2(2, 2))
		var up := 2.0 + 6.0 * _h(i, 3, s)
		P.draw_colored_polygon(PackedVector2Array([q + Vector2(-8, 2), q + Vector2(-3, -up), q + Vector2(6, -up * 0.6), q + Vector2(8, 4)]), Color(SAND[3 if sin(a) < 0.2 else 2], fade))
		P.draw_line(q + Vector2(-8, 3), q + Vector2(8, 5), Color(SAND[0], fade), 2.0)


static func air(P, c: CanvasItem, p: Dictionary) -> void:
	var t: float = p["t"]
	var o := _px(P, float(p["x"]), float(p["y"])).round()
	var s: float = p["b"]
	match str(p["a1"]):
		"shore:puff":
			var size: float = p["a"]
			for i in int(6 + size * 0.5):
				var q := _flies(i, s, size, 0.0, 130.0 + size * 1.6, t)
				if q.z > 0.0:
					var big := 8.0 if i % 7 == 0 and size > 30.0 else 6.0 if i % 4 == 0 else 4.0
					if t > 0.28:
						big = maxf(2.0, big - 2.0)
					var at := (o + Vector2(q.x, q.y - q.z)).snapped(Vector2(2, 2))
					c.draw_rect(Rect2(at, Vector2(big, big)), SAND[1 + i % 3])
					c.draw_rect(Rect2(at, Vector2(big - 2.0, 2)), SAND[4 if i % 3 == 0 else 3])
			for i in int(size * 0.35):
				var q := _flies(i + 50, s, size * 1.25, 0.0, 190.0 + size * 2.0, t)
				if q.z > 0.0:
					c.draw_rect(Rect2((o + Vector2(q.x, q.y - q.z)).snapped(Vector2(2, 2)), Vector2(2, 2 if i % 2 else 4)), WATER[i % 2])
		"shore:pours":
			var k := t / float(p["dur"])
			for i in 34:
				var a := t - 0.35 * _h(i, 1, s)
				if a < 0.0:
					continue
				var z := float(p["c"]) - 40.0 * a - 330.0 * a * a
				if z > 0.0:
					c.draw_rect(Rect2((o + Vector2((_h(i, 2, s) - 0.5) * (16.0 + 26.0 * k), -z)).snapped(Vector2(2, 2)), Vector2(2, 4 if i % 3 else 2)), SAND[2 + i % 3])
		"shore:chips":
			for i in int(p["a"]):
				var q := _flies(i, s, 46.0, float(p["c"]), 90.0, t)
				if q.z > 0.0:
					_chip(c, o + Vector2(q.x, q.y - q.z), i, s, t * (9.0 + 10.0 * _h(i, 4, s)) + 0.01, float(p["d"]), 1.0)
		"shore:feathers":
			for i in int(p["a"]):
				var u := t + 0.2 * _h(i, 1, s)
				var z := float(p["c"]) + 26.0 * _h(i, 2, s) + 34.0 * minf(u, 0.25) / 0.25 * 0.6 - 34.0 * u
				var a := _h(i, 3, s) * TAU
				var out := (0.4 + _h(i, 4, s)) * 24.0 * (1.0 - exp(-u * 3.0))
				var rock := sin(u * 5.0 + i * 2.0)
				var at := o + Vector2(cos(a) * out + rock * 7.0, sin(a) * out * 0.5 - maxf(0.0, z))
				var way := Vector2(5.0, 2.0 * rock) if z > 0.0 else Vector2(5, 1)
				var fade := clampf((float(p["dur"]) - t) / 0.5, 0.0, 1.0)
				c.draw_line((at - way).round(), (at + way).round(), Color(PLUME[0], fade), 4.0)
				c.draw_line((at - way).round(), (at + way * 0.6).round(), Color(PLUME[1 + i % 3], fade), 2.0)
