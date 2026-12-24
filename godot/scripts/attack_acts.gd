## THE TWELVE WAYS (MATERIALS.md): what a word or a meld does with whatever it is made of. One function a way, the same for every material: it lays the material's own parts (attack_pile.gd) otherwise.
## PICTURES ONLY. Told where a blow of his has landed (fx.gd, by attack_kit.gd act).
extends RefCounted

const Iso := preload("res://scripts/iso.gd")

var kit
## (pieces that fly from one place to another: {pile, a, b, t, dur, up})
var _going: Array = []
## (what is laid a moment later: {t, fn})
var _later: Array = []
var _last := {}


func _init(k) -> void:
	kit = k


func clear() -> void:
	_going = []
	_later = []
	_last = {}


func after(t: float, fn: Callable) -> void:
	if _later.size() < 24:
		_later.append({"t": t, "fn": fn})


## A piece of it goes from `a` to `b` (tiles) in `secs`.
func flies(P, a: Vector2, b: Vector2, secs: float, big := 0.8) -> void:
	if _going.size() < 10:
		_going.append({"P": P, "a": a, "b": b, "t": 0.0, "dur": secs, "big": big, "id": randi() % 90})


## The blow has landed at (x, y): `m` whom it struck (null: an area `r` wide).
func act(P, ways: Array, x: float, y: float, r: float, m) -> void:
	var h = kit.fx.hero()
	if h == null or not is_instance_valid(h):
		return
	var at := Vector2(x, y)
	var way: Vector2 = (at - h.world).normalized() if at.distance_to(h.world) > 0.15 else h.face
	for w in ways:
		# (one of a kind for a blow, however many it strikes)
		if kit.clock - float(_last.get(w, -9.0)) < 0.14:
			continue
		_last[w] = kit.clock
		match w:
			"goes off":
				after(0.07, func() -> void:
					P.once(P.burst(), at + way * 0.25, 1.2 * P.at_size(), 0.0, 0.0, randf() < 0.5)
					_round(P, at, 9, 190.0, 420.0))
			"split":
				for i in 3:
					var u := way.rotated((i - 1) * 0.62)
					flies(P, at + u * 0.2, at + u * (1.7 + 0.35 * (i % 2)), 0.17)
			"twice":
				after(0.13, func() -> void: P.once(P.burst(), at + way.orthogonal() * 0.55, P.at_size(), 0.0, 0.0, _screen(way).x > 0.0))
			"drawn in":
				var far := clampf(r, 0.9, 1.8)
				for i in 9:
					var u := Vector2.from_angle(TAU * (i + randf()) / 9.0)
					var p: Vector2 = P.screen(x + u.x * far, y + u.y * far) - Vector2(0.0, 10.0)
					var on: Vector2 = P.screen(x, y) - Vector2(0.0, 16.0) - p
					P.flung(p, on.normalized(), on.length() / 0.17, 0.2)
			"longer":
				flies(P, at - way * 0.3, at + way * 2.0, 0.15, 1.2)
				for i in 5:
					P.ember(P.screen(x, y) - Vector2(0.0, randf_range(14.0, 34.0)), _screen(way).rotated(randf_range(-0.14, 0.14)), randf_range(300.0, 560.0))
			"thrown out":
				var far := clampf(r, 1.1, 2.1)
				# (of stone: slabs broken unevenly along two thirds of a ring at most; a whole ring of eight read as a flower)
				var slabs: bool = "stone" in P.name
				var from := randf() * TAU
				for i in (5 if slabs else 8):
					var a := TAU * (i + randf_range(-0.25, 0.25)) / 8.0
					if slabs:
						a = from + TAU * 0.62 * (i + randf_range(-0.38, 0.38)) / 4.0
						P.stand(at + Vector2.from_angle(a) * far * randf_range(0.3, 0.72), randf_range(0.34, 0.72), 0.4, 0.02 + 0.03 * randf())
						continue
					P.stand(at + Vector2.from_angle(a) * far * 0.55, 0.6, 0.4, 0.02)
				_round(P, at, 8, 240.0, 460.0)
			"held":
				var on: Vector2 = m.world if m != null and is_instance_valid(m) else at
				for i in 3:
					P.stand(on + Vector2.from_angle(TAU * i / 3.0 + 0.5) * 0.42, 0.8, 0.7, 0.04 * i)
			"broader":
				for s in [-1.0, 1.0]:
					P.stand(at + way.orthogonal() * s * 0.85, 0.8, 0.5, 0.05)
			"hangs longer":
				for i in 2:
					P.stand(at - way * (0.4 + 0.5 * i) + way.orthogonal() * (0.3 if i == 0 else -0.3), 0.8, 1.0, 0.2 + 0.22 * i)
			"chained on":
				var to = _next(at, m)
				if to != null:
					flies(P, at, to.world, 0.12)
					after(0.12, func() -> void:
						if is_instance_valid(to):
							P.once(P.burst(), to.world, 0.75 * P.at_size()))


## A word's own telling (fx.gd event): true if it is drawn here, and nothing else draws it.
func told(e: Dictionary) -> bool:
	match str(e.get("t", "")):
		"pull":
			act(kit.pile_of("pulling"), ["drawn in"], e["x"], e["y"], float(e["r"]), null)
		"split":
			var P = kit.pile_of("splitting")
			for c in e.get("to", []):
				flies(P, Vector2(e["x"], e["y"]), Vector2(c["x"], c["y"]), float(c["secs"]))
		"shards":
			var P = kit.pile_of("splitting")
			for i in 7:
				P.stand(Vector2(e["x"], e["y"]) + Vector2.from_angle(TAU * (i + randf()) / 7.0) * float(e.get("r", 1.1)) * randf_range(0.4, 0.95), 0.8, 1.2, 0.02 * i)
			_round(P, Vector2(e["x"], e["y"]), 7, 160.0, 320.0)
		"surge":
			if e.has("on") or int(e.get("id", -1)) >= 0:
				return false
			var h = kit.fx.hero()
			var P = kit.pile_of("surging")
			var at := Vector2(float(e.get("x", h.world.x)), float(e.get("y", h.world.y)))
			P.ring(at.x, at.y, float(e.get("r", 2.0)) * 0.75, false)
			_round(P, at, 12, 300.0, 560.0)
		"bleedOn":
			var m = _who(e)
			if m == null:
				return false
			var way: Vector2 = _screen(m.world - kit.fx.hero().world)
			kit.pile("blood").once(kit.pile("blood").burst(), m.world, 1.0, 0.0, 0.0, way.x < 0.0)
		"pierceLine":
			var h = kit.fx.hero()
			var a := Vector2(float(e.get("x0", e.get("x", h.world.x))), float(e.get("y0", e.get("y", h.world.y))))
			var b := Vector2(float(e.get("x1", a.x + h.face.x * 6.0)), float(e.get("y1", a.y + h.face.y * 6.0)))
			flies(kit.pile_of("piercing"), a, b, maxf(0.08, a.distance_to(b) / 26.0), 1.3)
		"markSpent":
			var m = _who(e)
			if m != null:
				var P = kit.pile_of("precise")
				P.once(P.burst(), m.world, 1.15 * P.at_size())
			return false
		_:
			return false
	return true


## A meld's own telling (the ten's, Volatile's five, the eight, the 98 and the class melds'): drawn of what the meld is made of, as the meld does it. True: nothing else draws it. What is worn, a creature,
## something that falls stays its own look (MATERIALS.md 4).
func melded(e: Dictionary) -> bool:
	if bool(e.get("foe", false)):
		return false
	var id := str(e.get("id", ""))
	if not (kit.Words.data()["melds"] as Dictionary).has(id):
		return false
	var M: Array = kit.Words.data()["melds"][id]
	for q in M[3]:
		if q != "only a number":
			return false
	var m = _who({"id": e.get("on"), "m": e.get("m")})
	var h = kit.fx.hero()
	var at: Vector2 = m.world if m != null and not e.has("x") else Vector2(float(e.get("x", h.world.x)), float(e.get("y", h.world.y)))
	var P = kit.pile(made(M))
	if e.has("x1") and e.has("y1") and at.distance_to(Vector2(e["x1"], e["y1"])) > 0.5:
		flies(P, at, Vector2(e["x1"], e["y1"]), 0.15)
	elif float(e.get("r", 0.0)) >= 0.9:
		P.blast(at.x, at.y, float(e["r"]), float(e["r"]) > 1.7)
	act(P, M[1], at.x, at.y, float(e.get("r", 1.0)), m)
	return true


func made(M: Array) -> String:
	var name: String = kit.Materials.made(M[0])
	return name if name != "" else kit.Words.OWN


func _who(e: Dictionary):
	if e.get("m") != null and is_instance_valid(e["m"]):
		return e["m"]
	for m in kit.fx.monsters.list if kit.fx.monsters != null else []:
		if is_instance_valid(m) and m.get("id") != null and m.id == e.get("id"):
			return m
	return null


## HIS SHIELD while it holds (fx_words610.gd guard): three short curved plates of his light on the side the blow came from; before any has, on the side of whoever stands nearest. `struck` 0 to 1: how lately
## one was turned: the middle one lights up.
func fence(at: Vector2, from: Vector2, struck: float) -> void:
	var P = kit.pile("light")
	if from == Vector2.ZERO:
		var m = _next(at, null)
		from = (m.world - at) if m != null else kit.fx.hero().face
	var s := Iso.to_screen(from.x, from.y)
	var to := atan2(s.y * 2.0, s.x)
	_side = to if _side > 90.0 else lerp_angle(_side, to, 0.22)
	for i in 3:
		var n := posmod(roundi(_side / TAU * 16.0) + (i - 1) * 2, 16)
		P.stood.append({"at": at, "k": 1.0, "f": 1 if i == 1 and struck > 0.0 else 0, "pic": "shield%02d" % n, "before": n > 0 and n < 8})


var _side := 99.0


func _round(P, at: Vector2, n: int, least: float, most: float) -> void:
	for i in n:
		var u := Vector2.from_angle(TAU * (i + randf_range(-0.3, 0.3)) / n) * Vector2(1.0, 0.6)
		P.ember(P.screen(at.x, at.y) - Vector2(0.0, 12.0) + u * 9.0, u.normalized(), randf_range(least, most))


func _screen(v: Vector2) -> Vector2:
	return Iso.to_screen(v.x, v.y).normalized()


## Who stands nearest to him it struck.
func _next(at: Vector2, m):
	var best = null
	var d := 3.6
	if kit.fx.monsters == null:
		return null
	for q in kit.fx.monsters.list:
		if is_instance_valid(q) and not q.dead and not is_same(q, m):
			var far: float = q.world.distance_to(at)
			if far > 0.4 and far < d:
				d = far
				best = q
	return best


func tick(dt: float) -> void:
	var due := _later
	_later = []
	for q in due:
		q["t"] -= dt
		if q["t"] <= 0.0:
			q["fn"].call()
		else:
			_later.append(q)
	for q in _going:
		q["t"] += dt
		var P = q["P"]
		var k := minf(1.0, q["t"] / q["dur"])
		var p: Vector2 = (q["a"] as Vector2).lerp(q["b"], k)
		var u := _screen(q["b"] - q["a"])
		if k < 1.0:
			P.shot(P.screen(p.x, p.y) - Vector2(0.0, 24.0), u, q["big"], 0.5 + k * 1.2, 24.0, q["id"])
		else:
			P.into(P.screen(p.x, p.y) - Vector2(0.0, 24.0), u, 24.0)
	_going = _going.filter(func(q): return q["t"] < q["dur"])
