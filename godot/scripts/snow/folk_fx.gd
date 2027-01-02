## WHAT THE SNOW'S FIVE OTHERS THROW, LAY AND LEAVE (folk.gd): their bolts and the fence those make, the catapult's man in his ball of ice, the
## shadows that tell where a wall, a horse or a ball will come down, the polished way of a slide, the pieces of their ice. A child of
## battle.gd (`folk`), made the first time one of the five asks for it.
extends Node2D

const Iso := preload("res://scripts/iso.gd")
const BOLT_PACE := 17.0
const FENCE := 26
const SUN := Vector2(1.42, 0.36)
const DARK := Color(0.2, 0.2, 0.5)

var B
var bolts: Array = []
var stuck: Array = []
var balls: Array = []
var bits: Array = []
var ways: Array = []
var shades: Array = []
var stats := {"shots": 0, "hits": 0, "stuck": 0, "broken": 0}
var _cuts := {}
var _sheet: Texture2D
var _low: Node2D
var _air: Node2D
var _tex := {}


func _init(battle, folk) -> void:
	B = battle
	var J: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(folk.DIR + "/snow_bits.json"))
	_sheet = load(folk.DIR + "/" + J["sheets"][0])
	for n in J["cuts"]:
		_cuts[n] = J["cuts"][n].map(func(i): var f: Array = J["frames"][i]; var p: Dictionary = J["parts"][f[5]]; return [Rect2(f[1], f[2], f[3], f[4]), Vector2(-p["ax"], -p["ay"]) * 2.0])
	_low = Node2D.new()
	_low.draw.connect(_draw_low)
	B.flats.add_child(_low)
	_air = Node2D.new()
	_air.z_index = 1
	_air.material = folk.ink("half").of(0, 0)
	_air.draw.connect(_draw_air)
	add_child(_air)


## Which of the sixteen ways a thing lies that points down `w` (a way over the floor), as the bolts were painted.
static func way16(w: Vector2) -> int:
	# (yaw 45 is (1, 0) on the floor, and grows as it turns to its left)
	return posmod(roundi((45.0 - rad_to_deg(w.angle())) / 22.5), 16)


# --- the bolts ---

func shoot(m, from: Vector2, w: Vector2, far: float) -> void:
	stats["shots"] += 1
	bolts.append({"p": from, "w": w, "left": far, "m": m, "h": 44.0})


func _fly(dt: float) -> void:
	var h = B.hero
	for b in bolts:
		var go: float = minf(BOLT_PACE * dt, b["left"])
		var was: Vector2 = b["p"]
		b["p"] += b["w"] * go
		b["left"] -= go
		b["h"] = lerpf(b["h"], 20.0 if b["left"] < 2.0 else 40.0, minf(1.0, dt * 8.0))
		var near: Vector2 = Geometry2D.get_closest_point_to_segment(h.world, was, b["p"])
		if h.alive and h._invuln <= 0.0 and h._act != "lunge" and near.distance_to(h.world) < 0.42 and is_instance_valid(b["m"]):
			stats["hits"] += 1
			b["m"].h2.blow(b["m"], h, 1.0)
			h.knock(b["w"], 0.7)
			h.kick(3.0)
			splinters(h.world, 3)
			b["left"] = -1.0
			continue
		if b["left"] <= 0.0 or not B.main.map.walkable(floori(b["p"].x), floori(b["p"].y)):
			_stick(b)
			b["left"] = -1.0
	bolts = bolts.filter(func(b): return b["left"] > 0.0)


func _stick(b: Dictionary) -> void:
	if not B.main.map.walkable(floori(b["p"].x), floori(b["p"].y)):
		return
	stats["stuck"] += 1
	B.main.sfx.play("arrowLand", -2.0)
	var s := Sprite2D.new()
	s.centered = false
	s.region_enabled = true
	s.texture = _sheet
	s.material = _air.material
	var c: Array = _cuts["stuck"][way16(b["w"])]
	s.region_rect = c[0]
	s.offset = c[1]
	s.position = Iso.to_screen(b["p"].x, b["p"].y).round()
	B.stands.add_child(s)
	stuck.append({"p": b["p"], "s": s, "t": 0.0})
	B.grains(s.position, 7, 70.0)
	if stuck.size() > FENCE:
		stuck.pop_front()["s"].queue_free()


## THE FENCE stands in his way, waist high, till he breaks it (any blow of his) or walks round.
func _hold(dt: float) -> void:
	var h = B.hero
	for q in stuck:
		q["t"] += dt
		# (it trembles as it strikes)
		q["s"].rotation = sin(q["t"] * 70.0) * 0.09 * maxf(0.0, 1.0 - q["t"] * 3.0)
		var d: Vector2 = h.world - q["p"]
		if d.length() < 0.36 and h._act != "lunge":
			var to: Vector2 = q["p"] + (d.normalized() if d.length() > 0.01 else Vector2(1, 0)) * 0.36
			if B.main.map.fits(to.x, to.y, 0.3):
				h.world = to


func struck(at: Vector2, rad: float) -> void:
	for q in stuck.duplicate():
		if q["p"].distance_to(at) < rad + 0.5:
			splinters(q["p"], 4)
			q["s"].queue_free()
			stuck.erase(q)
			stats["broken"] += 1
			B.main.sfx.play("break_glass", -16.0)


# --- pieces of ice, and of wood ---

func _bit(kind: String, at: Vector2, up: float, v: Vector2, rise: float) -> void:
	bits.append({"k": kind, "n": randi() % _cuts[kind].size(), "p": at, "h": up, "v": v, "u": rise, "a": randf() * TAU, "w": randf_range(-12, 12), "t": 0.0})


func splinters(at: Vector2, n: int) -> void:
	for i in n:
		_bit("splinter", Iso.to_screen(at.x, at.y), 30.0, Vector2.from_angle(randf() * TAU) * randf_range(30, 110), randf_range(60, 160))


## `n` pieces of ice off a body `wide` across (screen pixels) and `high`, thrown `force` hard, and mostly down `way`.
func ice(at: Vector2, n: int, wide: float, high: float, force: float, way := Vector2.ZERO) -> void:
	var s := Iso.to_screen(at.x, at.y)
	for i in n:
		var a := randf() * TAU
		_bit("shard", s + Vector2(cos(a), sin(a) * 0.5) * randf() * wide, randf() * high, Vector2(cos(a), sin(a) * 0.5) * force * randf_range(0.3, 1.0) + way * force * randf_range(0.2, 0.9), force * randf_range(0.3, 1.1))
	B.grains(s, mini(n * 2, 60), force * 0.8, high)


## SNOW DRIVEN OUT from under what comes down, along a line `a` to `b` over the floor.
func gust(a: Vector2, b: Vector2, n: int, force: float) -> void:
	for i in n:
		var p := a.lerp(b, (i + randf()) / n)
		B.grains(Iso.to_screen(p.x, p.y), 5, force * randf_range(0.6, 1.0), 6.0)


# --- what is laid on the snow ---

## THE SHADOW OF WHAT IS COMING: at `p`, `r` tiles round (or `w`, `side`: a strip that long down `way` and that broad), over `secs`: it
## gathers from its edges inward, darker till it lands; gone with it.
func shade(p: Vector2, secs: float, r := 1.2, way := Vector2.ZERO, broad := 0.0, m = null) -> Dictionary:
	var q := {"p": p, "r": r, "way": way, "broad": broad, "t": 0.0, "secs": secs, "m": m, "act": m.h2.act if m != null else null}
	shades.append(q)
	return q


## The polished way of a slide: from where he was to where he is.
func way(m, p: Vector2) -> void:
	if ways.is_empty() or ways[-1]["m"] != m or ways[-1]["t"] > 0.2:
		ways.append({"m": m, "pts": PackedVector2Array(), "t": 0.0})
	ways[-1]["t"] = 0.0
	ways[-1]["pts"].append(Iso.to_screen(p.x, p.y))


# --- the man in the ball ---

func throw_man(from: Vector2, up: float, to: Vector2, secs: float, dmg: float, pack: int) -> void:
	balls.append({"a": from, "b": to, "up": up, "secs": secs, "t": 0.0, "dmg": dmg, "pack": pack})


func _land(b: Dictionary) -> void:
	var p: Vector2 = b["b"]
	B.main.sfx.play("shatter", -2.0)
	B.main.sfx.play("slam", 0.0)
	ice(p, 26, 34.0, 26.0, 210.0)
	B.hero.kick(6.0)
	var h = B.hero
	if h.alive and h._invuln <= 0.0 and h._act != "lunge" and h.world.distance_to(p) < 1.45:
		h.hurt_by(B.share_of_him(0.14), "phys", [], {}, null, p)
		h.knock((h.world - p).normalized() if h.world.distance_to(p) > 0.05 else -h.face, 1.3)
	for m in B.monsters.list:
		if is_instance_valid(m) and not m.dead and m.world.distance_to(p) < 1.2 and m.kind in ["snow_spear", "snow_officer", "snow_xbow"] and not m.h2.frozen:
			m.hurt(30.0)
			if not m.dead:
				m.throw_from(p, 1.4, 0.25)
	# (the ice bursts, and he gets up)
	var man = B.Folk.call_man(B.monsters, B.main.map, p, (h.world - p).normalized(), int(b["pack"]))
	if man != null:
		man.h2.gets_up()


# --- all of it, every frame ---

func _process(dt: float) -> void:
	if B.hero == null or not is_instance_valid(B.hero):
		return
	_fly(dt)
	_hold(dt)
	for b in balls:
		b["t"] += dt
		if b["t"] >= b["secs"]:
			_land(b)
	balls = balls.filter(func(b): return b["t"] < b["secs"])
	for b in bits:
		b["t"] += dt
		b["p"] += b["v"] * dt
		b["h"] += b["u"] * dt
		b["u"] -= 620.0 * dt
		b["a"] += b["w"] * dt
		if b["h"] <= 0.0:
			b["h"] = 0.0
			b["u"] = absf(b["u"]) * 0.25 if absf(b["u"]) > 90.0 else 0.0
			b["v"] *= 0.45
			b["w"] *= 0.4
	bits = bits.filter(func(b): return b["t"] < 0.95)
	for q in shades:
		# (by its blow's own clock, where it has one)
		var on: bool = q["m"] != null and is_instance_valid(q["m"]) and q["act"] != null and is_same(q["m"].h2.act, q["act"])
		q["t"] = float(q["act"]["t"]) if on else q["t"] + dt
	# (one whose blow was broken off is gone with it)
	shades = shades.filter(func(q): return q["t"] < q["secs"] and (q["m"] == null or (is_instance_valid(q["m"]) and not q["m"].dead and q["act"] != null and is_same(q["m"].h2.act, q["act"]))))
	for w in ways:
		w["t"] += dt
	ways = ways.filter(func(w): return w["t"] < 7.0)
	_low.queue_redraw()
	_air.queue_redraw()


func _draw_low() -> void:
	for w in ways:
		var P: PackedVector2Array = w["pts"]
		if P.size() < 2:
			continue
		var fade := clampf((7.0 - w["t"]) / 2.0, 0.0, 1.0)
		# (THE POLISHED WAY: streaks of it, each lane broken where it likes, thin at its beginning; crumbs of snow shouldered up beside it)
		# (all of it in one go: a line at a time is a draw call at a time)
		var L := PackedVector2Array()
		var C := PackedColorArray()
		for i in range(1, P.size()):
			var a := P[i - 1]
			var b := P[i]
			var n := (b - a).normalized().orthogonal() * Vector2(1, 0.8)
			var full := minf(1.0, i / 7.0)
			for k in 13:
				var o := (k - 6) * 2.4
				var here := sin(i * 0.23 + k * 1.7) + sin(i * 0.071 + k * 3.1) * 0.8 - absf(k - 6.0) * 0.12
				if here < 0.25 - full * 0.95 + absf(k - 6.0) * 0.1:
					continue
				var c := Color(0.94, 0.88, 0.98) if here > 1.15 else (Color(0.74, 0.69, 0.92) if here > 0.55 else (Color(0.55, 0.51, 0.8) if here > -0.1 else Color(0.4, 0.38, 0.7)))
				L.append(a + n * o)
				L.append(b + n * o)
				C.append(Color(c, fade))
			for s in [-1, 1]:
				var j := float((i * 31 + s * 7) % 11)
				if j > 6.0:
					continue
				var at: Vector2 = (b + n * s * (14.0 + j * 1.3) * full).snapped(Vector2(2, 2))
				_low.draw_rect(Rect2(at, Vector2(4 + int(j) % 4 * 2, 2 + int(j) % 3 * 2)), Color(1.0, 0.93, 0.89, fade) if s < 0 else Color(0.62, 0.56, 0.84, fade))
		if not C.is_empty():
			_low.draw_multiline_colors(L, C, 3.0)
	for q in shades:
		var k: float = clampf(q["t"] / q["secs"], 0.0, 1.0)
		if q["way"] == Vector2.ZERO:
			for ring in 3:
				var r: float = q["r"] * (1.0 - ring * 0.27) * (0.72 + 0.28 * k)
				var pts := PackedVector2Array()
				for i in 26:
					var a := i / 26.0 * TAU
					var o: Vector2 = q["p"] + Vector2(cos(a), sin(a)) * r * (1.0 + 0.06 * sin(i * 5.3 + ring * 2.0))
					pts.append(Iso.to_screen(o.x, o.y).snapped(Vector2(2, 2)))
				_low.draw_colored_polygon(pts, Color(DARK, (0.12 + 0.2 * k)))
		else:
			var f: Vector2 = q["way"]
			var n := Vector2(-f.y, f.x)
			for ring in 3:
				var g: float = 1.0 - ring * 0.2
				var pts := PackedVector2Array()
				for c in [[0, -1], [0.5, -1.05], [1, -0.94], [1.06, -0.4], [1.02, 0.1], [1.07, 0.5], [0.98, 0.96], [0.5, 1.04], [0, 1]]:
					var o: Vector2 = q["p"] + f * q["r"] * c[0] * (0.25 + 0.75 * minf(1.0, k * 1.15)) * (g if c[0] > 0.0 else 1.0) + n * q["broad"] * c[1] * g
					pts.append(Iso.to_screen(o.x, o.y).snapped(Vector2(2, 2)))
				_low.draw_colored_polygon(pts, Color(DARK, (0.1 + 0.2 * k)))
	for b in bolts:
		var s: Vector2 = Iso.to_screen(b["p"].x, b["p"].y) + SUN * float(b["h"]) * 0.6
		var d: Vector2 = Iso.to_screen(b["w"].x, b["w"].y).normalized() * 20.0
		_low.draw_line(s - d, s + d, Color(DARK, 0.6), 3.0)


func _draw_air() -> void:
	for b in bits:
		var c: Array = _cuts[b["k"]][b["n"]]
		_air.draw_set_transform((b["p"] - Vector2(0, b["h"])).round(), snappedf(b["a"], 0.52), Vector2.ONE)
		_air.draw_texture_rect_region(_sheet, Rect2(c[1], c[0].size), c[0], Color(1, 1, 1, 1))
	for b in bolts:
		var c: Array = _cuts["bolt"][way16(b["w"])]
		_air.draw_set_transform((Iso.to_screen(b["p"].x, b["p"].y) - Vector2(0, b["h"])).round(), 0.0, Vector2.ONE)
		_air.draw_texture_rect_region(_sheet, Rect2(c[1], c[0].size), c[0])
	for b in balls:
		var k: float = b["t"] / b["secs"]
		var p: Vector2 = b["a"].lerp(b["b"], k)
		var up: float = lerpf(b["up"], 24.0, k) + sin(k * PI) * 130.0
		var c: Array = _cuts["ball"][int(b["t"] * 22.0) % 12]
		_air.draw_set_transform((Iso.to_screen(p.x, p.y) - Vector2(0, up)).round(), 0.0, Vector2.ONE)
		_air.draw_texture_rect_region(_sheet, Rect2(c[1], c[0].size), c[0])
	_air.draw_set_transform(Vector2.ZERO)
