## WHAT FLIES AS THE LOBSTER AND THE CRANE STRIKE (duet.gd): pieces of this paving, dust in the ground's own light tones, sparks off a shut claw, feathers. A dozen pieces a blow, gone within a
## second, none of it before the hero: what falls nearer to us than the blow is drawn over it, what falls farther off, behind.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
## (src/art/millrace_anew.ts RAMPS `stone`, `lime`: a sett's top, its left side, its right)
const TOP: Array[Color] = [Color8(156, 144, 142), Color8(132, 122, 134), Color8(114, 108, 130)]
const LEFT: Array[Color] = [Color8(114, 108, 130), Color8(90, 86, 118), Color8(90, 86, 118)]
const RIGHT: Array[Color] = [Color8(68, 66, 102), Color8(50, 48, 84), Color8(50, 48, 84)]
const DUST: Array[Color] = [Color8(154, 138, 154), Color8(184, 164, 160), Color8(214, 194, 172)]
const SPARK: Array[Color] = [Color("fff8e0"), Color("ffe2a0"), Color("ffb866")]
const PLUME: Array[Color] = [Color("fffef8"), Color("e0e2e4"), Color("8f96bc")]


static func stones(on: Node, p: Vector2, n: int, speed: float, up: float, big := 1.0, way := Vector2.ZERO) -> void:
	for front in [false, true]:
		var b := _Bits.new()
		b.at = p
		b.front = front
		for i in n:
			var a := randf() * TAU
			var v := Vector2.from_angle(a) * speed * randf_range(0.35, 1.0) + way * speed * 0.8
			if (v.x + v.y >= 0.0) != front:
				continue
			b.bits.append({"p": p + v * 0.05, "v": v, "z": randf_range(2.0, 10.0), "vz": up * randf_range(0.5, 1.0), "w": randf_range(5.0, 10.0) * big, "h": randf_range(4.0, 7.0) * big, "turn": randf() * TAU, "spin": randf_range(-10.0, 10.0), "tone": randi() % 3})
		if not b.bits.is_empty():
			on.add_child(b)
			b.place()


## Dust driven out along the ground, all round or along `way`.
static func dust(on: Node, p: Vector2, r: float, n := 18, way := Vector2.ZERO, spread := PI) -> void:
	var d := _Dust.new()
	d.at = p
	for i in n:
		var a: float = way.angle() + randf_range(-spread, spread) if way != Vector2.ZERO else TAU * (i + randf()) / n
		d.rays.append({"a": Vector2.from_angle(a), "far": r * randf_range(0.6, 1.1), "late": randf_range(0.0, 0.08), "s": randf(), "long": randf_range(0.45, 1.0), "hi": randf_range(0.0, 9.0)})
	on.add_child(d)
	d.position = Iso.to_screen(p.x, p.y)


static func sparks(on: Node, p: Vector2, z: float, n := 10) -> void:
	var s := _Sparks.new()
	s.up = z
	for i in n:
		s.rays.append([Vector2.from_angle(randf() * TAU) * randf_range(60.0, 210.0), randf_range(0.10, 0.24)])
	on.add_child(s)
	s.position = Iso.to_screen(p.x, p.y) + Vector2(0, 1)


static func feathers(on: Node, p: Vector2, z: float, n := 7) -> void:
	var f := _Feathers.new()
	for i in n:
		f.all.append({"p": Vector2(randf_range(-30, 30), -z + randf_range(-16, 16)), "v": Vector2(randf_range(-46, 46), randf_range(-60, -10)), "s": randf() * TAU, "l": randf_range(0.7, 1.4), "big": randf_range(5.0, 9.0)})
	on.add_child(f)
	f.position = Iso.to_screen(p.x, p.y) + Vector2(0, 2)


## What her wings carry off along `way`, past the hero: straws, and scraps of linen turning over; each low over the ground, gone within a second.
static func blown(on: Node, p: Vector2, way: Vector2, n := 14) -> void:
	for i in n:
		var b := _Blown.new()
		var side := randf_range(-1.0, 1.0)
		b.p = p + way * randf_range(0.6, 4.0) + way.orthogonal() * side * 2.4
		b.v = way.rotated(-side * 0.3 + randf_range(-0.08, 0.08)) * randf_range(8.0, 13.0)
		b.z = randf_range(4.0, 46.0)
		b.linen = i % 3 == 0
		b.s = randf() * TAU
		b.big = randf_range(5.0, 9.0) if b.linen else randf_range(7.0, 13.0)
		on.add_child(b)
		b.step(0.0)


class _Bits extends Node2D:
	var at := Vector2.ZERO
	var front := false
	var bits: Array = []
	var t := 0.0

	func place() -> void:
		position = Iso.to_screen(at.x, at.y) + Vector2(0, 14.0 if front else -14.0)

	func _process(dt: float) -> void:
		t += dt
		for b in bits:
			b["vz"] = float(b["vz"]) - 560.0 * dt
			b["z"] = float(b["z"]) + float(b["vz"]) * dt
			if float(b["z"]) < 0.0:
				b["z"] = 0.0
				b["vz"] = -0.3 * float(b["vz"]) if float(b["vz"]) < -90.0 else 0.0
				b["v"] = (b["v"] as Vector2) * 0.35
				b["spin"] = float(b["spin"]) * 0.3
			b["p"] = (b["p"] as Vector2) + (b["v"] as Vector2) * dt
			b["turn"] = float(b["turn"]) + float(b["spin"]) * dt
		if t > 1.0:
			queue_free()
		queue_redraw()

	func _draw() -> void:
		var fade := clampf((1.0 - t) / 0.3, 0.0, 1.0)
		for b in bits:
			var g: Vector2 = Iso.to_screen(b["p"].x, b["p"].y) - position
			var c := (g - Vector2(0, float(b["z"]))).round()
			var w: float = b["w"]
			var h: float = b["h"]
			var q := Vector2.from_angle(float(b["turn"]))
			var x := Vector2(q.x * w, q.y * w * 0.5)
			var y := Vector2(-q.y * w * 0.62, q.x * w * 0.31)
			if y.y < 0.0:
				y = -y
			if x.x < 0.0:
				x = -x
			var tone: int = b["tone"]
			if float(b["z"]) > 3.0:
				draw_colored_polygon(PackedVector2Array([g - x * 0.8, g - y * 0.8, g + x * 0.8, g + y * 0.8]), Color(0.08, 0.06, 0.2, 0.28 * fade))
			var top := PackedVector2Array([c - x - y, c + x - y, c + x + y, c - x + y])
			draw_colored_polygon(PackedVector2Array([c - x + y, c + x + y, c + x + y + Vector2(0, h), c - x + y + Vector2(0, h)]), Color(LEFT[tone] if x.y > 0.0 else RIGHT[tone], fade))
			draw_colored_polygon(PackedVector2Array([c + x - y, c + x + y, c + x + y + Vector2(0, h), c + x - y + Vector2(0, h)]), Color(RIGHT[tone], fade))
			if absf((top[1] - top[0]).cross(top[3] - top[0])) > 1.0:
				draw_colored_polygon(top, Color(TOP[tone], fade))


class _Dust extends Node2D:
	const LIFE := 0.5
	var at := Vector2.ZERO
	var rays: Array = []
	var t := 0.0

	func _process(dt: float) -> void:
		t += dt
		if t > LIFE + 0.1:
			queue_free()
		queue_redraw()

	func _draw() -> void:
		for r in rays:
			var u := clampf((t - float(r["late"])) / LIFE, 0.0, 1.0)
			if u <= 0.0 or u >= 1.0:
				continue
			var go := 1.0 - (1.0 - u) * (1.0 - u)
			var head: Vector2 = r["a"] * float(r["far"]) * (0.25 + 0.75 * go)
			var tail: Vector2 = r["a"] * float(r["far"]) * maxf(0.08, go * 0.9 - 0.45 * float(r["long"]))
			var a := Iso.to_screen(tail.x, tail.y)
			var b := Iso.to_screen(head.x, head.y)
			var s: float = r["s"]
			# (torn: thin where it comes from, thick and broken at its head, lifting off the ground)
			for i in 11:
				if fposmod(s * 57.0 + i * 0.618, 1.0) < 0.3:
					continue
				var k := i / 10.0
				var p := a.lerp(b, k) - Vector2(0, (float(r["hi"]) + 7.0 * k) * go + 3.0 * sin(s * 30.0 + i))
				var g := 2.0 + 4.0 * k * (1.0 - 0.4 * u)
				draw_rect(Rect2(p.round(), Vector2(roundf(g * 1.7), roundf(g))), Color(DUST[clampi(int(k * 2.2 + s), 0, 2)], 0.8 * (1.0 - u) * (0.35 + 0.65 * k)))


class _Sparks extends Node2D:
	var up := 20.0
	var rays: Array = []
	var t := 0.0

	func _process(dt: float) -> void:
		t += dt
		if t > 0.26:
			queue_free()
		queue_redraw()

	func _draw() -> void:
		for i in rays.size():
			var r: Array = rays[i]
			var u: float = t / float(r[1])
			if u >= 1.0:
				continue
			var v: Vector2 = r[0]
			var p := Vector2(0, -up) + v * t + Vector2(0, 260.0 * t * t)
			draw_line(p, p - v * 0.03 * (1.0 - u), SPARK[i % 3], 2.0)
		if t < 0.07:
			# (two pictures: torn, no clean star)
			for i in 5:
				var a := i * 1.31 + 0.4
				var q := Vector2(cos(a), sin(a) * 0.8)
				draw_colored_polygon(PackedVector2Array([Vector2(0, -up) + q * (13.0 + 9.0 * (i % 3)), Vector2(0, -up) + q.orthogonal() * 3.4, Vector2(0, -up) - q.orthogonal() * 2.6]), SPARK[0])


class _Feathers extends Node2D:
	var all: Array = []
	var t := 0.0

	func _process(dt: float) -> void:
		t += dt
		for f in all:
			f["v"] = (f["v"] as Vector2).lerp(Vector2(26.0 * sin(t * 4.0 + float(f["s"])), 34.0), clampf(dt * 3.0, 0.0, 1.0))
			f["p"] = (f["p"] as Vector2) + (f["v"] as Vector2) * dt
		if t > 1.5:
			queue_free()
		queue_redraw()

	func _draw() -> void:
		for i in all.size():
			var f: Dictionary = all[i]
			var fade := clampf((float(f["l"]) - t) / 0.3, 0.0, 1.0)
			if fade <= 0.0:
				continue
			var p: Vector2 = (f["p"] as Vector2).round()
			var a := 0.7 * sin(t * 4.0 + float(f["s"]))
			var x := Vector2.from_angle(a) * float(f["big"])
			var y := x.orthogonal() * 0.28
			draw_colored_polygon(PackedVector2Array([p - x, p + y, p + x * 1.1, p - y]), Color(PLUME[i % 2], fade))
			draw_line(p - x * 1.2, p + x * 0.9, Color(PLUME[2], fade), 1.0)


class _Blown extends Node2D:
	const STRAW: Array[Color] = [Color8(238, 196, 96), Color8(196, 140, 62)]
	const LINEN: Array[Color] = [Color8(255, 236, 194), Color8(240, 186, 132)]
	var p := Vector2.ZERO
	var v := Vector2.ZERO
	var z := 0.0
	var s := 0.0
	var big := 8.0
	var linen := false
	var t := 0.0

	func step(dt: float) -> void:
		t += dt
		v *= exp(-dt * 1.3)
		p += v * dt
		z = maxf(1.0, z + (26.0 * sin(t * 7.0 + s) - 16.0) * dt)
		position = Iso.to_screen(p.x, p.y)

	func _process(dt: float) -> void:
		step(dt)
		if t > 1.0:
			queue_free()
		queue_redraw()

	func _draw() -> void:
		var fade := clampf((1.0 - t) / 0.3, 0.0, 1.0)
		var c := Vector2(0.0, -z).round()
		var on := Iso.to_screen(v.x, v.y).normalized()
		if linen:
			# (a scrap, turning over as it goes)
			var w := on.rotated(0.5 * sin(t * 11.0 + s)) * big
			var h := on.orthogonal() * big * 0.7 * cos(t * 13.0 + s)
			if absf(w.cross(h)) > 4.0:
				draw_colored_polygon(PackedVector2Array([c - w - h, c + w * 0.8 - h * 0.7, c + w + h, c - w * 0.7 + h * 0.9]), Color(LINEN[0 if h.y < 0.0 else 1], fade))
			return
		var d := on.rotated(0.35 * sin(t * 9.0 + s)) * big
		draw_line(c - d, c + d, Color(STRAW[1], fade), 3.0)
		draw_line(c - d + Vector2(0, -1), c + d + Vector2(0, -1), Color(STRAW[0], fade), 1.0)
