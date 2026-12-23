## WHAT THE SLOT CANYON'S FOUR LAY ON ITS FLOOR AND SEND OVER IT (perils.gd's marks of kind "a1", through act1/marks.gd OWN, "canyon"):
##   canyon:gob     a bat's gob of sand in the air, and the small pink ring where it will burst; on him, grit over the screen (grit.gd).
##   canyon:shadow  a vulture's shadow on the floor, great and soft, its wings beating; darker and smaller as it stoops.
##   canyon:row     THE ROW from wall to wall where the golem's rock will come down (half as long as `a`, as deep as `b`), pink, brighter as it
##                  comes; the blocks falling; then the blocks lying, which go to sand. Gone at once if he is stopped before his fists strike (`c`).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Dune := preload("res://scripts/dunefolk/dune_marks.gd")
const Grit := preload("res://scripts/canyonfolk/grit.gd")
const Act1 := preload("res://scripts/act1/act1.gd")
const PINK := Color("#ff4f8a")
const EDGE := Color("#c0206a")
## (a block's top, its face lit, its face in shade, by bed: the red, the cream, the wine)
const BEDS := [[Color("#ee8b50"), Color("#cc5c33"), Color("#6b2838")], [Color("#ffecaf"), Color("#f6c88e"), Color("#a4596c")], [Color("#d07868"), Color("#a84e58"), Color("#472a4c")]]


static func gone(_P, _p: Dictionary) -> void:
	pass


static func stands(_P, _p: Dictionary) -> void:
	pass


static func spots(_P, _p: Dictionary) -> void:
	pass


static func _way(p: Dictionary) -> Vector2:
	return Vector2(p["fx"], p["fy"])


static func step(P, p: Dictionary, _dt: float) -> bool:
	var t: float = p["t"]
	var src = p.get("src")
	match str(p["a1"]):
		"canyon:shadow":
			return src != null and is_instance_valid(src) and not src.dead
		"canyon:gob":
			if t >= float(p["hit"]) and int(p["done"]) == 0:
				p["done"] = 1
				if src != null and is_instance_valid(src):
					Act1.sound(src, "step_gravel", 0.7)
				var h = P.hero
				if h != null and Act1.open_to(h) and h.world.distance_to(Vector2(p["x"], p["y"])) <= 0.6:
					if src != null and is_instance_valid(src):
						src.harm_hero(h, float(p["roll"]))
					h.kick(1.6)
					Grit.over(h, P)
			return t < float(p["dur"])
		"canyon:row":
			if t < float(p["c"]) and (src == null or not is_instance_valid(src) or src.dead or src.state != "act"):
				return false
			if t >= float(p["hit"]) and int(p["done"]) == 0:
				p["done"] = 1
				_lands(P, p)
			return t < float(p["dur"])
	return t < float(p["dur"])


static func under(p: Dictionary, at: Vector2, r := 0.0) -> bool:
	var f := _way(p)
	var d := at - Vector2(p["x"], p["y"])
	return absf(d.dot(f)) <= float(p["b"]) + r and absf(d.dot(Vector2(f.y, -f.x))) <= float(p["a"]) + r


## THE ROCK LANDS: on him, and on every one of his own who is under it (never what is in the air or in the floor, nor the golem himself).
static func _lands(P, p: Dictionary) -> void:
	var src = p.get("src")
	var h = P.hero
	if src != null and is_instance_valid(src):
		Act1.sound(src, "slam", 1.0)
		Act1.sound(src, "ledge_crumble", 0.9)
		for o in src.mgr.list.duplicate():
			if is_instance_valid(o) and o != src and not o.dead and not o.held_in and under(p, o.world) and not Act1.away(o):
				o.hurt(float(p["roll"]))
	if h == null:
		return
	h.kick(8.0 if under(p, h.world, 4.0) else 3.0)
	if under(p, h.world) and Act1.open_to(h) and src != null and is_instance_valid(src):
		src.harm_hero(h, float(p["roll"]))
		var f := _way(p)
		var s := signf((h.world - Vector2(p["x"], p["y"])).dot(f))
		h.knock(f * (s if s != 0.0 else 1.0), 1.5)


## The blocks of the row: each where (tiles along it and across), how big, which bed, how much later than the first it lands.
static func _blocks(p: Dictionary) -> Array:
	if not p.has("blocks"):
		var out := []
		var n := maxi(4, int(float(p["a"]) * 2.0 / 0.5))
		for i in n:
			var k := (i + 0.5) / n * 2.0 - 1.0
			out.append({"l": k * float(p["a"]), "f": (Dune._h(i, 1, float(p["d"])) - 0.5) * float(p["b"]) * 1.3, "w": 17.0 + Dune._h(i, 2, float(p["d"])) * 13.0, "bed": int(Dune._h(i, 3, float(p["d"])) * 2.99), "late": Dune._h(i, 4, float(p["d"])) * 0.12, "s": i})
		out.sort_custom(func(a, b): return a["f"] < b["f"])
		p["blocks"] = out
	return p["blocks"]


static func _block(c: CanvasItem, P, p: Dictionary, b: Dictionary, up: float, small: float) -> void:
	if small < 0.3:
		return
	var f := _way(p)
	var l := Vector2(f.y, -f.x)
	var at := Vector2(p["x"], p["y"]) + f * float(b["f"]) + l * float(b["l"])
	var o := (Dune._px(P, at.x, at.y) - Vector2(0, up)).round()
	var w: float = b["w"] * small
	var h := w * (0.62 + 0.2 * Dune._h(int(b["s"]), 6, 2.0))
	var q := w * 0.42
	var C: Array = BEDS[int(b["bed"])]
	var C2: Array = BEDS[(int(b["bed"]) + 1) % 3]
	var j := (Dune._h(int(b["s"]), 7, 2.0) - 0.5) * w * 0.4
	# (a block of the wall: its top, its two faces, a bed of another colour through it, an edge of ink)
	var top := PackedVector2Array([o + Vector2(-w, -h), o + Vector2(j, -h - q), o + Vector2(w, -h), o + Vector2(-j, -h + q)])
	var left := PackedVector2Array([o + Vector2(-w, -h), o + Vector2(-j, -h + q), o + Vector2(-j, q), o + Vector2(-w, 0)])
	var right := PackedVector2Array([o + Vector2(-j, -h + q), o + Vector2(w, -h), o + Vector2(w, 0), o + Vector2(-j, q)])
	var all := PackedVector2Array([o + Vector2(-w, -h), o + Vector2(j, -h - q), o + Vector2(w, -h), o + Vector2(w, 0), o + Vector2(-j, q), o + Vector2(-w, 0), o + Vector2(-w, -h)])
	c.draw_polyline(all, Color("#120a1a"), 4.0)
	c.draw_colored_polygon(top, C[0])
	c.draw_colored_polygon(left, C[1])
	c.draw_colored_polygon(right, C[2])
	c.draw_line(o + Vector2(-w, -h * 0.5), o + Vector2(-j, q - h * 0.5), C2[1], maxf(2.0, h * 0.2))
	c.draw_line(o + Vector2(-j, q - h * 0.5), o + Vector2(w, -h * 0.5), C2[2], maxf(2.0, h * 0.2))


static func draw(P, p: Dictionary) -> void:
	var t: float = p["t"]
	match str(p["a1"]):
		"canyon:shadow":
			_shadow(P, p)
		"canyon:gob":
			if t < float(p["hit"]):
				P._sweep_ring(float(p["x"]), float(p["y"]), 0.6, 0.55 + 0.45 * t / float(p["hit"]), P._clock)
		"canyon:row":
			if t >= float(p["hit"]):
				return
			var k := clampf(t / float(p["hit"]), 0.0, 1.0)
			var f := _way(p)
			var l := Vector2(f.y, -f.x)
			var o := Vector2(p["x"], p["y"])
			var A: float = p["a"]
			var B: float = p["b"]
			var pts := PackedVector2Array()
			for q in [[-B, -A], [B, -A], [B, A], [-B, A], [-B, -A]]:
				var w: Vector2 = o + f * float(q[0]) + l * float(q[1])
				pts.append(Dune._px(P, w.x, w.y).round())
			P.draw_colored_polygon(pts.slice(0, 4), Color(PINK, 0.12 + 0.22 * k))
			P.draw_polyline(pts, Color(EDGE, 0.5 + 0.5 * k), 4.0)
			P.draw_polyline(pts, Color(PINK, 0.7 + 0.3 * k), 2.0)
			# (and closing on its own middle line: when, as well as where)
			for s: float in [-1.0, 1.0]:
				var a := o + f * B * s * (1.0 - k) - l * A
				var b := o + f * B * s * (1.0 - k) + l * A
				P.draw_line(Dune._px(P, a.x, a.y), Dune._px(P, b.x, b.y), Color(PINK, 0.4 + 0.5 * k), 2.0)
			# (grit sifting down into it before the rock does)
			for i in int(34 * k):
				var u := Dune._h(i, 11, float(p["d"])) * 2.0 - 1.0
				var v := Dune._h(i, 12, float(p["d"])) * 2.0 - 1.0
				var w: Vector2 = o + f * B * v + l * A * u
				var age := fposmod(t * 1.7 + Dune._h(i, 13, 1.0), 1.0)
				P.draw_rect(Rect2((Dune._px(P, w.x, w.y) - Vector2(0, 150.0 * (1.0 - age * age))).round(), Vector2(2, 4)), Color("#f6c88e", 0.8))


## Two great wings on the floor, soft, beating as it beats; its picture is far above.
static func _shadow(P, p: Dictionary) -> void:
	var m = p["src"]
	if m == null or not is_instance_valid(m) or not m.visible:
		return
	var up: float = clampf(m.h2.lift(m) / 54.0, 0.0, 1.0)
	if up < 0.05:
		return
	var o := Dune._px(P, m.world.x, m.world.y)
	var f: Vector2 = Iso.to_screen(m.face.x, m.face.y).normalized() * 30.0
	var s: Vector2 = Iso.to_screen(m.face.y, -m.face.x).normalized()
	var beat := 0.78 + 0.22 * sin(m._anim_t * TAU)
	var span := lerpf(44.0, 74.0, up) * beat
	var dark := lerpf(0.5, 0.36, up)
	for grow in [1.18, 1.0]:
		var g: float = grow
		var side := Vector2(s.x, s.y) * span * g
		var ink := Color(0.04, 0.02, 0.08, dark * (0.45 if g > 1.1 else 0.75))
		# (each wing two pieces, its hand swept back from its wrist; its body and its fan of a tail)
		for w: float in [1.0, -1.0]:
			var v := side * w
			_piece(P, [o + f * 0.4, o + v * 0.5 + f * 0.45, o + v * 0.5 - f * 0.25, o - f * 0.25], ink)
			_piece(P, [o + v * 0.5 + f * 0.45, o + v + f * 0.05, o + v * 0.86 - f * 0.4, o + v * 0.5 - f * 0.25], ink)
		_piece(P, [o - f * 0.25 + s * 5.0, o - f * 0.25 - s * 5.0, o - f * g - s * 11.0, o - f * g + s * 11.0], ink)
		_piece(P, [o + f * 0.4 + s * 5.0, o + f * 0.4 - s * 5.0, o + f * 0.8 * g - s * 2.0, o + f * 0.8 * g + s * 2.0], ink)


## (four corners, whichever way round they come; nothing if they fall in a line)
static func _piece(P, q: Array, ink: Color) -> void:
	for t in [[0, 1, 2], [0, 2, 3]]:
		var a: Vector2 = q[t[0]]
		var b: Vector2 = q[t[1]]
		var c: Vector2 = q[t[2]]
		if absf((b - a).cross(c - a)) > 2.0:
			P.draw_colored_polygon(PackedVector2Array([a, b, c]), ink)


static func air(P, c: CanvasItem, p: Dictionary) -> void:
	var t: float = p["t"]
	match str(p["a1"]):
		"canyon:gob":
			var hit: float = p["hit"]
			var to := Dune._px(P, float(p["x"]), float(p["y"]))
			if t < hit:
				for i in range(7, -1, -1):
					var k := maxf(0.0, (t - i * 0.014) / hit)
					var from := Dune._px(P, float(p["a"]), float(p["b"])) - Vector2(0, float(p["c"]) * 2.0 * 0.8)
					var o := from.lerp(to - Vector2(0, 14), k) - Vector2(0, sin(k * PI) * 22.0)
					var r := 12.0 - i * 1.25
					c.draw_rect(Rect2((o - Vector2(r, r) * 0.5).round(), Vector2(r, r).round()), Color("#8c5f68") if i > 4 else (Color("#c48f5a") if i > 1 else Color("#f4d69a")))
			else:
				var age := t - hit
				for i in 30:
					var a := Dune._h(i, 1, float(p["d"])) * TAU
					var v := 0.3 + Dune._h(i, 2, float(p["d"])) * 0.7
					var up := 60.0 * v * age * 3.0 - 260.0 * age * age
					if up > 0.0:
						c.draw_rect(Rect2((to + Vector2(cos(a) * 60.0 * v * age, sin(a) * 30.0 * v * age - 12.0 - up)).round(), Vector2(4 if i % 4 == 0 else 2, 2)), Dune.SAND[1 + i % 4])
		"canyon:row":
			var hit: float = p["hit"]
			if t < hit - 0.42:
				return
			for b in _blocks(p):
				var s := t - hit - float(b["late"]) + 0.06
				if s < 0.0:
					# (falling, faster and faster, from out of sight)
					_block(c, P, p, b, 1500.0 * s * s + 700.0 * -s, 1.0)
				else:
					var goes := clampf((t - hit - 1.8 - Dune._h(int(b["s"]), 9, 1.0) * 0.7) / 0.8, 0.0, 1.0)
					if goes < 1.0:
						_block(c, P, p, b, maxf(0.0, sin(s * 16.0)) * 7.0 * exp(-s * 9.0), 1.0 - goes * goes)
			var age := t - hit
			if age > 0.0 and age < 0.7:
				var f := _way(p)
				var l := Vector2(f.y, -f.x)
				for i in 90:
					var u := Dune._h(i, 21, float(p["d"])) * 2.0 - 1.0
					var w: Vector2 = Vector2(p["x"], p["y"]) + l * float(p["a"]) * u + f * float(p["b"]) * (Dune._h(i, 22, 1.0) * 2.0 - 1.0)
					var up := (120.0 + 220.0 * Dune._h(i, 23, 1.0)) * age - 480.0 * age * age
					if up > 0.0:
						var big := 6.0 if i % 9 == 0 else (4.0 if i % 3 == 0 else 2.0)
						c.draw_rect(Rect2((Dune._px(P, w.x, w.y) + Vector2((Dune._h(i, 24, 1.0) - 0.5) * 160.0 * age, -up)).round(), Vector2(big, big)), BEDS[i % 3][i % 2])
