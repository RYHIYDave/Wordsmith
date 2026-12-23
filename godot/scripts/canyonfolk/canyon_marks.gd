## WHAT THE SLOT CANYON'S FOUR LAY ON ITS FLOOR AND SEND OVER IT (perils.gd's marks of kind "a1", through act1/marks.gd OWN, "canyon"):
##   canyon:gob     a bat's gob of sand in the air, and the small pink ring where it will burst; on him, grit over the screen (grit.gd).
##   canyon:shadow  a vulture's shadow on the floor, great and soft, its wings beating; darker and smaller as it stoops.
##   canyon:row     THE ROW from wall to wall where the golem's rock will come down (half as long as `a`, as deep as `b`), pink, brighter as it
##                  comes; then A PIECE OF THE CANYON'S WALL in it: five to seven slabs, no two of a size, the longest as long as he is high, one
##                  leaning on another, small stuff and dust between; they crack through as they land, lie, and go to sand (art/canyon_slabs.ts). Gone at once if he is stopped before his fists strike (`c`).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Dune := preload("res://scripts/dunefolk/dune_marks.gd")
const Grit := preload("res://scripts/canyonfolk/grit.gd")
const Act1 := preload("res://scripts/act1/act1.gd")
const PINK := Color("#ff4f8a")
const EDGE := Color("#c0206a")
const RED: Array[Color] = [Color("#6b2838"), Color("#a2413d"), Color("#cc5c33"), Color("#ee8b50"), Color("#f6c88e")]
const Ink := preload("res://scripts/dunefolk/ink.gd")
const DIR := "res://assets/canyonfolk"
## (the slabs as baked: half as long as each is, tiles; canyon_slabs.ts SLABS)
const HALF := [1.58, 1.17, 1.15, 0.79, 0.61, 0.43]
const LEANS := 2
## (they lie so long after they have landed, and are so long going)
const LIE := 1.7
const GO := 1.3
static var _slabs = null
static var _sheet: Texture2D = null


static func gone(_P, p: Dictionary) -> void:
	for b in p.get("slabs", []):
		if is_instance_valid(b["node"]):
			b["node"].queue_free()
	p["slabs"] = []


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
			if t >= float(p["hit"]) - 0.55:
				_bring_down(P, p)
			if t >= float(p["dur"]):
				gone(P, p)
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


# --- the slabs ---

## A slab's picture: which, which way it lies (of eight, 22.5 degrees apart), whole or cracked.
static func _slab_pic(n: int, way: int, cracked: bool) -> Dictionary:
	if _slabs == null:
		var j: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/canyon_slabs.json"))
		_sheet = load("%s/%s" % [DIR, j["sheets"][0]])
		_slabs = {}
		for i in range(0, j["at"].size(), 4):
			var f: Array = j["frames"][int(j["at"][i + 3])]
			var q: Dictionary = j["parts"][int(f[5])]
			var T := AtlasTexture.new()
			T.atlas = _sheet
			T.region = Rect2(f[1], f[2], f[3], f[4])
			_slabs[Vector3i(int(j["at"][i + 2]), int(j["at"][i]), int(j["at"][i + 1]))] = {"tex": T, "off": -Vector2(q["ax"], q["ay"]) * 2.0}
	return _slabs[Vector3i(n, way, 1 if cracked else 0)]


## WHICH OF THEM, AND WHERE: the two great ones end to end along the row or as near as it is long, the leaning one with its high end on the
## first, the small ones in what is left. Five in a short row, seven in a long one.
static func _lay(p: Dictionary) -> Array:
	var A: float = p["a"]
	var B: float = p["b"]
	var seed: float = p["d"]
	var s := 1.0 if Dune._h(1, 1, seed) < 0.5 else -1.0
	var out := [
		{"n": 0, "l": s * maxf(0.0, A - HALF[0]) * 0.8, "f": -0.12 * B, "turn": 0.08, "late": 0.0},
		{"n": 1, "l": -s * maxf(0.35, A - HALF[1]), "f": 0.3 * B, "turn": -0.22, "late": 0.05},
		{"n": 2, "l": s * (A * 0.15 - 0.3), "f": 0.62 * B, "turn": 0.75, "late": 0.13},
		{"n": 3, "l": -s * A * 0.22, "f": -0.62 * B, "turn": 0.5, "late": 0.09},
		{"n": 4, "l": s * A * 0.92, "f": 0.6 * B, "turn": -0.7, "late": 0.16}]
	if A < 1.75:
		# (by a wall the row is short: smaller ones, that nothing lies where the mark was not)
		out = [
			{"n": 3, "l": s * A * 0.4, "f": -0.35 * B, "turn": 0.1, "late": 0.0},
			{"n": 3, "l": -s * A * 0.42, "f": 0.05 * B, "turn": -0.35, "late": 0.06},
			{"n": 2 if A > 1.2 else 4, "l": s * A * 0.08, "f": 0.4 * B, "turn": 0.4, "late": 0.13},
			{"n": 4, "l": -s * A * 0.55, "f": 0.6 * B, "turn": 0.5, "late": 0.16},
			{"n": 5, "l": s * A * 0.75, "f": 0.6 * B, "turn": -0.7, "late": 0.1}]
	if A > 1.9:
		out.append({"n": 5, "l": -s * A * 0.9, "f": -0.55 * B, "turn": 0.3, "late": 0.12})
	if A > 2.4:
		out.append({"n": 4, "l": s * A * 0.42, "f": -0.75 * B, "turn": 1.1, "late": 0.18})
	# (and none past the row's ends)
	for q in out:
		var room := maxf(0.0, A + 0.15 - float(HALF[int(q["n"])]) * absf(cos(float(q["turn"]))))
		q["l"] = clampf(q["l"], -room, room)
	return out


## They come down out of the dark overhead, each to its own place, and stand among whoever stands there; cracked through as each lands.
static func _bring_down(P, p: Dictionary) -> void:
	var src = p.get("src")
	if not p.has("slabs"):
		p["slabs"] = []
		var into = P.monsters.stands if P.get("monsters") != null else (src.mgr.stands if src != null and is_instance_valid(src) else null)
		if into == null:
			return
		var f := _way(p)
		var l := Vector2(f.y, -f.x)
		for b in _lay(p):
			var at: Vector2 = Vector2(p["x"], p["y"]) + l * float(b["l"]) + f * float(b["f"])
			var S := Sprite2D.new()
			S.centered = false
			S.material = Ink.ink(DIR, "canyon_slabs")
			S.position = Dune._px(P, at.x, at.y).round()
			# (baked way 0 lies straight down the screen, 2 along the tiles' x, 4 across the screen, 6 along their y)
			var a: float = 45.0 - rad_to_deg(l.angle() + float(b["turn"]))
			b["way"] = posmod(roundi(a / 22.5), 8)
			b["node"] = S
			b["landed"] = false
			into.add_child(S)
			p["slabs"].append(b)
	var dim: Color = Color(1.0, 0.94, 1.06)
	for b in p["slabs"]:
		var S: Sprite2D = b["node"]
		if not is_instance_valid(S):
			continue
		var s := float(p["t"]) - float(p["hit"]) - float(b["late"]) + 0.05
		var pic := _slab_pic(int(b["n"]), int(b["way"]), s >= 0.0)
		S.texture = pic["tex"]
		var up := 0.0
		if s < 0.0:
			up = 700.0 * -s + 1500.0 * s * s
		else:
			up = maxf(0.0, sin(s * 17.0)) * (9.0 - int(b["n"])) * exp(-s * 10.0)
			if not bool(b["landed"]):
				b["landed"] = true
				if int(b["n"]) < 3 and src != null and is_instance_valid(src):
					Act1.sound(src, "slam", 0.7 - 0.12 * int(b["n"]))
		S.offset = pic["off"] - Vector2(0, roundf(up))
		S.modulate = Color(dim, clampf((s + 0.5) * 6.0, 0.0, 1.0))
		# (it crumbles where it lies: the sand's own way with the dead)
		var k := (s - LIE - float(b["late"]) * 3.0) / GO
		if k > 0.0:
			if not b.has("ink"):
				b["ink"] = S.material.duplicate()
				var r: Rect2 = S.texture.region
				b["ink"].set_shader_parameter("part", Vector4(r.position.x, r.position.y, r.size.x, r.size.y))
				S.material = b["ink"]
			b["ink"].set_shader_parameter("sunk", clampf(k, 0.001, 1.0))
			S.visible = k < 1.0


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
			var age := t - hit
			var f := _way(p)
			var l := Vector2(f.y, -f.x)
			var o := Vector2(p["x"], p["y"])
			if age > -0.4 and age < 0.0:
				# (small stuff ahead of the rest)
				for i in 26:
					var w: Vector2 = o + l * float(p["a"]) * (Dune._h(i, 31, float(p["d"])) * 2.0 - 1.0) + f * float(p["b"]) * (Dune._h(i, 32, 1.0) * 2.0 - 1.0)
					var up := 560.0 * -(age - Dune._h(i, 33, 1.0) * 0.12)
					var big := 3.0 + 7.0 * Dune._h(i, 34, 2.0)
					c.draw_rect(Rect2((Dune._px(P, w.x, w.y) - Vector2(0, up)).round(), Vector2(big, big * 0.8).round()), RED[i % 5])
			if age >= 0.0 and age < 1.0:
				# (chips off them as they crack)
				for i in 80:
					var w: Vector2 = o + l * float(p["a"]) * (Dune._h(i, 21, float(p["d"])) * 2.0 - 1.0) + f * float(p["b"]) * (Dune._h(i, 22, 1.0) * 2.0 - 1.0)
					var up := (120.0 + 240.0 * Dune._h(i, 23, 1.0)) * age - 480.0 * age * age
					if up > 0.0:
						var big := 7.0 if i % 9 == 0 else (4.0 if i % 3 == 0 else 2.0)
						c.draw_rect(Rect2((Dune._px(P, w.x, w.y) + Vector2((Dune._h(i, 24, 1.0) - 0.5) * 190.0 * age, -up)).round(), Vector2(big, big * 0.8).round()), RED[i % 5])
			if age >= 0.0 and age < 1.5:
				# THE DUST: rolled out low from under them to both sides, in dots, thinning
				var thin := 1.0 - age / 1.5
				var out := 1.0 - exp(-age * 4.0)
				for i in 190:
					if Dune._h(i, 41, 3.0) > thin:
						continue
					var side := 1.0 if i % 2 == 0 else -1.0
					var w: Vector2 = o + l * float(p["a"]) * (Dune._h(i, 42, float(p["d"])) * 2.2 - 1.1) + f * side * (float(p["b"]) * 0.7 + out * (0.3 + 0.9 * Dune._h(i, 43, 1.0)))
					var up := 8.0 + 34.0 * Dune._h(i, 44, 1.0) * out * (1.0 - absf(Dune._h(i, 43, 1.0) - 0.4))
					var big := 6.0 if i % 5 == 0 else 4.0
					c.draw_rect(Rect2(((Dune._px(P, w.x, w.y) - Vector2(0, up)) / 2.0).round() * 2.0, Vector2(big, big)), Color(Dune.SAND[1 + i % 4], 0.75))
