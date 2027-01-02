## WHAT THE OASIS TOWN'S KINDS THROW, SPIT, TREAD UP AND LEAVE BURNING (assets/townfolk fx_*.png, src/art/town_fx.ts), stood among the bodies so
## that who is nearer hides them; the fire that lies on the floor and burns him who stands in it; and THE BREAD OVENS the lizards sleep in.
## One of it to a floor's monsters, made when it is first asked for.
extends Node

const Iso := preload("res://scripts/iso.gd")
const Deal := preload("res://scripts/townfolk/deal.gd")
const DIR := "res://assets/townfolk"
static var _said = null
var _tex := {}
var mgr
var _all: Array = []
var _fires: Array = []
var _burn_in := 0.0
var ovens: Array = []
## (the camel's spit where it lies: whoever stands in it is slowed)
var sticky: Array = []


static func of(m):
	var f = m.get_meta("town_fx") if m.has_meta("town_fx") else null
	if f == null or not is_instance_valid(f):
		f = new()
		f.mgr = m
		m.set_meta("town_fx", f)
		m.add_child(f)
	return f


func _pic(name: String) -> Texture2D:
	if _said == null:
		_said = JSON.parse_string(FileAccess.get_file_as_string(DIR + "/fx.json"))
	if not _tex.has(name):
		_tex[name] = load("%s/fx_%s.png" % [DIR, name])
	return _tex[name]


## `name` at a place (tiles): `up` picture pixels off the floor; for `lies` seconds, or once through; `flat` under every body; `on`: goes with
## that body.
func put(name: String, at: Vector2, up := 0.0, lies := 0.0, flat := false, on = null) -> Dictionary:
	var s := Sprite2D.new()
	s.texture = _pic(name)
	s.centered = false
	s.region_enabled = true
	s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	if flat:
		s.z_index = -1
	mgr.stands.add_child(s)
	var q := {"s": s, "F": _said[name], "t": 0.0, "at": at, "to": null, "up": up, "lies": lies, "on": on, "last": null}
	_all.append(q)
	_show(q)
	return q


## `name` thrown from a place to another over an arc `high` picture pixels; `then` as it lands.
func throw(name: String, from: Vector2, to: Vector2, secs: float, up: float, high: float, then: Callable) -> void:
	var q := put(name, from, up, secs + 9.0)
	q["to"] = to
	q["secs"] = secs
	q["high"] = high
	q["then"] = then
	q["burns"] = name == "ember"


## The spark of a blow on him: it goes with him.
func spark(hero) -> void:
	put("burst", hero.world, 24.0, 0.0, false, hero)


func _show(q: Dictionary) -> void:
	var F: Dictionary = q["F"]
	var s: Sprite2D = q["s"]
	var f := int(float(q["t"]) * 30.0 / float(F["step"]))
	var n := int(F["frames"])
	var i := f % n if F["loop"] else mini(f, n - 1)
	s.region_rect = Rect2(i * float(F["w"]), 0, F["w"], F["h"])
	var p: Vector2 = q["at"]
	var up: float = q["up"]
	if q["on"] != null and is_instance_valid(q["on"]):
		p = q["on"].world + Vector2(0.04, 0.04)
	if q["to"] != null:
		var k := clampf(float(q["t"]) / float(q["secs"]), 0.0, 1.0)
		p = (q["at"] as Vector2).lerp(q["to"], k)
		up = lerpf(up, 4.0, k) + 4.0 * float(q["high"]) * k * (1.0 - k)
		var at := Iso.to_screen(p.x, p.y) - Vector2(0, up)
		if q["last"] != null and at.distance_to(q["last"]) > 0.3:
			s.rotation = (at - q["last"]).angle()
		q["last"] = at
	var lift: float = mgr.map.lift_at(p.x, p.y)
	s.position = Iso.to_screen(p.x, p.y).round()
	s.offset = Vector2(-float(F["ax"]), -float(F["ay"])) + Vector2(0, -up - lift).rotated(-s.rotation)


## A STRIP'S FIRE: a patch lit at `at` by `m`, `secs` long; low, high, or gone out in between; low where he stands in it.
func fire(at: Vector2, secs: float, m, run: int) -> void:
	var d := randf()
	if d > 0.22:
		var q := put(["flame", "lean", "leant"].pick_random() if d > 0.66 else "lick", at + Vector2(randf_range(-0.3, 0.3), randf_range(-0.3, 0.3)), 0.0, secs * randf_range(0.5, 1.0))
		q["t"] = randf() * 0.5
		q["low"] = d <= 0.66
	_fires.append({"at": at, "till": secs, "m": m, "run": run})


## How many things burn within six tiles of him: each strip one, each ember in the air one, each lizard's breath, each stall alight.
func burning(h: Vector2) -> int:
	var runs := {}
	for f in _fires:
		if (f["at"] as Vector2).distance_to(h) < 6.0:
			runs[f["run"]] = true
	var n := runs.size()
	for q in _all:
		if q.get("burns", false) and (q["to"] as Vector2).distance_to(h) < 6.0:
			n += 1
	for m in mgr.list:
		if is_instance_valid(m) and not m.dead and m.state == "act" and m.h2 != null and m.h2.get("alight") == true and m.world.distance_to(h) < 6.0:
			n += 1
	var D = mgr.main.get("desert") if mgr.main != null else null
	if D != null and D.get("_fires") is Array:
		for f in D._fires:
			if (f["at"] as Vector2).distance_to(h) < 5.0:
				n += 1
	return n


func _process(dt: float) -> void:
	for q in _all.duplicate():
		q["t"] += dt
		var F: Dictionary = q["F"]
		var over: bool = float(q["t"]) >= float(q["lies"]) if float(q["lies"]) > 0.0 else float(q["t"]) * 30.0 / float(F["step"]) >= float(F["frames"])
		if q["to"] != null and float(q["t"]) >= float(q["secs"]):
			over = true
			_all.erase(q)
			q["s"].queue_free()
			(q["then"] as Callable).call()
			continue
		if over:
			_all.erase(q)
			q["s"].queue_free()
			continue
		if float(q["lies"]) > 0.0 and q["to"] == null:
			q["s"].modulate.a = clampf((float(q["lies"]) - float(q["t"])) / 0.5, 0.0, 1.0)
		# (tall fire sinks where he stands in it)
		if q.has("low") and not q["low"] and mgr.hero != null and (q["at"] as Vector2).distance_to(mgr.hero.world) < 0.75:
			q["s"].texture = _pic("lick")
			q["F"] = _said["lick"]
			q["low"] = true
		_show(q)
	for s in sticky:
		s["till"] -= dt
		if mgr.hero != null and mgr.hero.alive and (s["at"] as Vector2).distance_to(mgr.hero.world) < 0.75:
			mgr.hero.chill(0.35, 0.45)
	sticky = sticky.filter(func(s): return float(s["till"]) > 0.0)
	if _fires.is_empty():
		return
	for f in _fires:
		f["till"] -= dt
	_fires = _fires.filter(func(f): return float(f["till"]) > 0.0)
	_burn_in -= dt
	var h = mgr.hero
	if _burn_in > 0.0 or h == null or not h.alive or h._invuln > 0.0 or h._act == "lunge":
		return
	for f in _fires:
		if (f["at"] as Vector2).distance_to(h.world) < 0.5 and is_instance_valid(f["m"]) and Deal.may(f["m"]):
			_burn_in = 0.6
			f["m"].harm_hero(h, f["m"]._roll() * 0.22)
			return


## THE BREAD OVENS: three to each pack of lizards that lies in wait, off the way through the town, where a body may still pass.
func lay_ovens(D) -> void:
	# (none in the square where the djinn is fought: djinn_place.gd)
	var square := Rect2()
	if load("res://scripts/djinn.gd").DJINN:
		for r in mgr.map.rooms:
			if r.get("kind", "") == "boss":
				square = Rect2(r["x"], r["y"], r["w"], r["h"]).grow(1.0)
	for id in D._packs:
		var P: Dictionary = D._packs[id]
		if P["how"] != "under":
			continue
		var L: Array = P["all"].filter(func(m): return is_instance_valid(m) and m.kind == "town_lizard")
		if L.is_empty():
			continue
		var at: Array = []
		for k in range(1, 700):
			var p: Vector2 = P["at"] + Vector2.from_angle(k * 2.39996) * 0.34 * sqrt(float(k)) * 1.35
			if at.size() >= 3:
				break
			if mgr.map.fits(p.x, p.y, 0.85) and _off_way(D, p) > 1.9 and not square.has_point(p) and at.all(func(q): return q.distance_to(p) > 3.9) and mgr.list.all(func(m): return m.pack_id == id or m.world.distance_to(p) > 1.5) and _leaves_room(p):
				at.append(p)
				for q in _stands_on(p):
					mgr.map.walk[q.y * mgr.map.w + q.x] = 0
		for p in at:
			var q := put("oven", p, 0.0, 0.0)
			_all.erase(q)
			ovens.append(q)
		if at.is_empty():
			continue
		# (they get up out of the embers: each before the mouth of its own)
		for i in L.size():
			var o: Vector2 = at[i % at.size()]
			for k in range(0, 60):
				var p: Vector2 = o + Vector2(1.15, 1.15) + Vector2.from_angle(i * 1.9 + k * 2.4) * (0.35 + 0.16 * k)
				if mgr.map.fits(p.x, p.y, 0.4):
					L[i].world = p
					break


## The tiles an oven at `p` stands on.
static func _stands_on(p: Vector2) -> Array:
	var out: Array = []
	for y in range(floori(p.y - 0.5), floori(p.y + 0.4) + 1):
		for x in range(floori(p.x - 0.5), floori(p.x + 0.4) + 1):
			out.append(Vector2i(x, y))
	return out


## Whether, with an oven at `p`, a ground four tiles square still goes by it: every such ground within 7 tiles that hung together
## before hangs together after (tools/godot_oasis_town.ts asks four tiles' width of the town, and the crowds need it).
func _leaves_room(p: Vector2) -> bool:
	var shut := _stands_on(p)
	var c := Vector2i(p.floor())
	var was := {}
	var now := {}
	for y in range(c.y - 9, c.y + 7):
		for x in range(c.x - 9, c.x + 7):
			var ok := true
			var kept := true
			for b in 4:
				for a in 4:
					ok = ok and mgr.map.walkable(x + a, y + b)
					kept = kept and not shut.has(Vector2i(x + a, y + b))
			if ok:
				was[Vector2i(x, y)] = true
				if kept:
					now[Vector2i(x, y)] = true
	return _parts(was) == _parts(now)


static func _parts(of: Dictionary) -> int:
	var left := of.duplicate()
	var n := 0
	while not left.is_empty():
		n += 1
		var todo: Array = [left.keys()[0]]
		left.erase(todo[0])
		while not todo.is_empty():
			var q: Vector2i = todo.pop_back()
			for d in [Vector2i.LEFT, Vector2i.RIGHT, Vector2i.UP, Vector2i.DOWN]:
				if left.has(q + d):
					left.erase(q + d)
					todo.append(q + d)
	return n


static func _off_way(D, p: Vector2) -> float:
	var W: Array = D.land["way"]
	var best := 99.0
	for i in W.size() - 1:
		best = minf(best, Geometry2D.get_closest_point_to_segment(p, Vector2(W[i][0], W[i][1]), Vector2(W[i + 1][0], W[i + 1][1])).distance_to(p))
	return best


## As the town's packs are held where they wait: the ovens; and some of the imps up on the lamp strings near their own.
func settle(D) -> void:
	lay_ovens(D)
	var L: Array = (D.land["glows"] as Array).filter(func(g): return float(g[2]) > 1.75 and float(g[2]) < 2.3)
	var taken: Array = []
	for m in mgr.list:
		if m.kind != "town_imp" or not m.held_in or m.elite or fposmod(m.own_seed * 13.7, 1.0) > 0.2 or m.has_meta("row_hidden"):
			continue
		var c: Vector2 = D._packs[m.pack_id]["at"] if D._packs.has(m.pack_id) else m.world
		for g in L:
			var p := Vector2(g[0], g[1])
			if p.distance_to(c) < 7.5 and mgr.map.fits(p.x, p.y, 0.4) and taken.all(func(q): return q.distance_to(p) > 1.4):
				taken.append(p)
				m.world = p
				# (its hands at the string: the lamp hangs a little under it)
				m.h2.a1["swing"] = maxf(4.0, float(g[2]) * 39.2 - 30.0)
				break
