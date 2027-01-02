## WHAT THE PYRAMID'S FIVE LAY ON ITS FLOOR AND SEND OVER IT (perils.gd's marks of kind "a1", through act1/marks.gd OWN, "tomb"):
##   tomb:sign   the priest's sign, burning itself into the floor for a second, and taking fire (`hit`).
##   tomb:venom  one of a cobra's three drops, flying straight; one blow for the three.
##   tomb:hand   where the guardian's flat hand will come down: pink, closing; then the floor broken there, and it lies so.
##   tomb:drum   the pillar's drum rolling: over him once, over any of its own; broken at the end of its way.
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Act1 := preload("res://scripts/act1/act1.gd")
const Sheets := preload("res://scripts/tombfolk/sheets.gd")
const PINK := Color("#ff4f8a")
const EDGE := Color("#c0206a")


## A picture of theirs put down: `low`, on the floor under all that stands.
static func put(on: Node, kind: String, side: int, frame: int, at: Vector2, low := false) -> Sprite2D:
	var S := Sprite2D.new()
	S.centered = false
	S.region_enabled = true
	S.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	S.material = Sheets.of(kind)["ink"]
	S.set_meta("low", low)
	on.add_child(S)
	show(S, kind, side, frame, at)
	return S


static func show(S: Sprite2D, kind: String, side: int, frame: int, at: Vector2, up := 0.0, move := "stand") -> void:
	var K := Sheets.of(kind)
	var M: Dictionary = K["moves"][move]
	var P: Array = M["sides"].get(str(side), M["sides"].values()[0])
	var q: Array = K["pics"][int(P[posmod(frame, P.size()) if M["loop"] else mini(frame, P.size() - 1)])]
	var on := Iso.to_screen(at.x, at.y).round()
	S.texture = K["sheets"][int(q[0])]
	S.region_rect = Rect2(q[1], q[2], q[3], q[4])
	S.position = Vector2(0, 0.0 if S.get_meta("low") else (at.x + at.y) * Iso.HH)
	S.offset = on + Vector2(q[5], float(q[6]) - up) - S.position


static func _pic(P, p: Dictionary, name: String, kind: String, side: int, frame: int, at: Vector2, low: bool, up := 0.0) -> Sprite2D:
	if not p.has(name) or not is_instance_valid(p[name]):
		p[name] = put(_mgr(p).main.desert.flats if low else _mgr(p).stands, kind, side, frame, at, low)
	show(p[name], kind, side, frame, at, up)
	return p[name]


## (whose floor it is: known from the first, whatever becomes of the one that sent it)
static func _mgr(p: Dictionary):
	if not p.has("mgr"):
		p["mgr"] = p["src"].mgr
	return p["mgr"]


static func gone(_P, p: Dictionary) -> void:
	for k in ["n1", "n2"]:
		if p.has(k) and is_instance_valid(p[k]):
			p[k].queue_free()


static func stands(_P, _p: Dictionary) -> void:
	pass


static func spots(_P, _p: Dictionary) -> void:
	pass


static func air(_P, _c: CanvasItem, _p: Dictionary) -> void:
	pass


static func _harm(P, p: Dictionary, way: Vector2, far: float) -> bool:
	var h = P.hero
	var src = p.get("src")
	if h == null or not Act1.open_to(h) or src == null or not is_instance_valid(src) or not src.h2.lands(src):
		return false
	src.harm_hero(h, float(p["roll"]))
	if way != Vector2.ZERO:
		h.knock(way.normalized(), far)
	return true


static func step(P, p: Dictionary, dt: float) -> bool:
	var on := _step(P, p, dt)
	if not on:
		gone(P, p)
	return on


static func _step(P, p: Dictionary, dt: float) -> bool:
	if not p.has("mgr") and not is_instance_valid(p.get("src")):
		return false
	_mgr(p)
	var t: float = p["t"]
	var at := Vector2(p["x"], p["y"])
	var src = p.get("src")
	var here: bool = src != null and is_instance_valid(src) and not src.dead
	var h = P.hero
	match str(p["a1"]):
		"tomb:sign":
			if t < float(p["hit"]) and (not here or src.state != "act"):
				return false
			var n := _pic(P, p, "n1", "sign", 0, int(t * 30.0), at, true)
			if t >= float(p["hit"]) and int(p["done"]) == 0:
				p["done"] = 1
				# (the fire stands before and behind him)
				n.z_index = 1
				P.sfx.play("fire", linear_to_db(0.9))
				h.kick(2.5 if h.world.distance_to(at) < 4.0 else 1.0)
				if h.world.distance_to(at) <= float(p["a"]) + 0.1:
					_harm(P, p, h.world - at, 0.4)
			return t < float(p["dur"])
		"tomb:venom":
			var w := Vector2(p["fx"], p["fy"])
			at += w * float(p["a"]) * dt
			p["x"] = at.x
			p["y"] = at.y
			_pic(P, p, "n1", "venom", (0 if w.x > 0.0 else 3) if absf(w.x) >= absf(w.y) else (2 if w.y > 0.0 else 1), int(t * 20.0), at, false)
			if not bool(p["one"]["done"]) and h.world.distance_to(at) < 0.5:
				p["one"]["done"] = true
				_harm(P, p, w, 0.3)
				return false
			return t < float(p["dur"]) and _mgr(p).map.open_at(floori(at.x), floori(at.y))
		"tomb:hand":
			var hit: float = p["hit"]
			if t < hit:
				return here and src.state == "act"
			var f := int((t - hit) * 30.0)
			var n := _pic(P, p, "n1", "floor", 0, f, at, true)
			n.modulate.a = clampf((float(p["dur"]) - t) / 1.5, 0.0, 1.0)
			if f < 38:
				_pic(P, p, "n2", "dust", 0, f, at, false)
			elif p.has("n2") and is_instance_valid(p["n2"]):
				p["n2"].queue_free()
				p.erase("n2")
			if int(p["done"]) == 0:
				p["done"] = 1
				if h.world.distance_to(at) <= float(p["a"]) + 0.15:
					_harm(P, p, h.world - at if h.world.distance_to(at) > 0.1 else Vector2(p["fx"], p["fy"]), 1.4)
				if src != null and is_instance_valid(src):
					for o in src.mgr.list.duplicate():
						if is_instance_valid(o) and o != src and not o.dead and not o.held_in and o.world.distance_to(at) <= float(p["a"]):
							o.hurt(o.max_life * 0.6)
			return t < float(p["dur"])
		"tomb:drum":
			var w := Vector2(p["fx"], p["fy"])
			var v: float = p["a"]
			if v > 0.0:
				var go := v * dt
				at += w * go
				p["x"] = at.x
				p["y"] = at.y
				p["c"] = float(p["c"]) + go
				p["a"] = maxf(2.0, v - dt * 1.4)
				_pic(P, p, "n1", "drum", 0 if w.x > 0.0 else (3 if w.x < 0.0 else (2 if w.y > 0.0 else 1)), int(float(p["c"]) * 13.0), at, false, 3.0 * absf(sin(float(p["c"]) * 5.0)))
				if fmod(float(p["c"]), 1.6) < go:
					P.sfx.play("slam", linear_to_db(0.25))
				var q: Vector2 = h.world - at
				if not p["hits"].has("h") and absf(q.dot(w)) < 0.7 and absf(q.dot(Vector2(w.y, -w.x))) < 0.85:
					p["hits"]["h"] = true
					if _harm(P, p, Vector2(w.y, -w.x) * (1.0 if q.dot(Vector2(w.y, -w.x)) > 0.0 else -1.0) + w, 1.3):
						h.kick(5.0)
				for o in _mgr(p).list.duplicate():
					if is_instance_valid(o) and o != src and not o.dead and not o.held_in and not p["hits"].has(o) and absf((o.world - at).dot(w)) < 0.7 and absf((o.world - at).dot(Vector2(w.y, -w.x))) < 0.85:
						p["hits"][o] = true
						o.hurt(o.max_life * 0.9)
				if float(p["c"]) >= float(p["b"]):
					p["a"] = 0.0
					p["hit"] = t
					p["dur"] = t + 38.0 / 30.0
					P.sfx.play("ledge_crumble", 0.0)
					h.kick(3.0 if h.world.distance_to(at) < 7.0 else 1.0)
					p["n1"].queue_free()
					p.erase("n1")
			else:
				_pic(P, p, "n2", "dust", 0, int((t - float(p["hit"])) * 30.0), at, false)
			return t < float(p["dur"])
	return t < float(p["dur"])


static func draw(P, p: Dictionary) -> void:
	var t: float = p["t"]
	if str(p["a1"]) == "tomb:hand" and t < float(p["hit"]):
		var k := clampf(t / float(p["hit"]), 0.0, 1.0)
		var o := Iso.to_screen(p["x"], p["y"])
		var r := float(p["a"])
		# (a hand's own shape, broad and square, not a ring: four slabs of the floor that go pink, and close on their middle)
		var pts := PackedVector2Array()
		for i in 17:
			var a := i / 16.0 * TAU
			var q := r * (0.94 + 0.1 * cos(a * 4.0))
			var w := Iso.to_screen(cos(a) * q, sin(a) * q)
			pts.append((o + w).round())
		P.draw_colored_polygon(pts.slice(0, 16), Color(PINK, 0.12 + 0.24 * k))
		P.draw_polyline(pts, Color(EDGE, 0.5 + 0.5 * k), 4.0)
		P.draw_polyline(pts, Color(PINK, 0.7 + 0.3 * k), 2.0)
		var inn := PackedVector2Array()
		for q in pts:
			inn.append(o + (q - o) * (1.0 - k))
		if k < 0.97:
			P.draw_polyline(inn, Color(PINK, 0.4 + 0.5 * k), 2.0)
