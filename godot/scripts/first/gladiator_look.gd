## WHAT THE CROWD THROWS HIM AND WHAT HE THROWS, AS IT IS SEEN (first/gladiator_kit.gd; painted: src/art/first/gladiator_thrown.ts, kept in first/gladiator_arena.gd):
##   THE THROW      the weapon tumbles in from outside the picture in a high bow, a painted stroke behind it, its shade running over the floor under it, into the hand that goes up for it
##   THE NET        opens on its way, falls, lies on the floor; over each it holds the net stands up and is torn at from under it
##   THE TRIDENT    flies flat, the stroke behind it; stands shivering in the last it struck
##   THE CHAIN      is in his own pictures; here the dust of those it hauls in
## What he wears of theirs lies over his own picture: first/gladiator.gd _wears.
extends "res://scripts/heroes/gladiator_look.gd"

const Arena := preload("res://scripts/first/gladiator_arena.gd")
const DUST := [Color("#d8ccb0"), Color("#a89a84"), Color("#6e6258")]
const WAYS := 32
## How high the bow goes over the straight way, and how high up the stands it comes from, dots: as far as the picture shows so much over him; else no higher than its upper edge, or nobody sees it come.
const BOW := 230.0
const STANDS := 170.0

var _all = null
## where on the screen it is going, from his foot: it follows his hand without a jump
var _to := Vector2(0, -60)
## {at, w, t, from} a stroke whose thing has stopped
var _dying: Array = []


func mine() -> bool:
	return true


## (the things that fly are in one file, whatever he has in his hands)
func _things():
	if _all == null:
		_all = Arena.of("shield")
	return _all


## (what of his own uniques is seen: heroes/gladiator_own_look.gd; null while he wears none)
var own_l = null
func _own() -> bool:
	if kit.own_u != null and own_l == null:
		own_l = preload("res://scripts/heroes/gladiator_own_look.gd").new(self)
	return own_l != null


func _process(dt: float) -> void:
	super(dt)
	if _own():
		own_l.step(dt)
	# (no flame on his mane, full as the favour may be)
	k = minf(k, 0.99)
	for q in _dying:
		q["t"] = float(q["t"]) + dt
	_dying = _dying.filter(func(q): return float(q["t"]) < 0.12)
	if _all != null:
		_all.rest()
	if not kit.coming.is_empty() and kit.coming["st"] == "air":
		_to = _to.lerp(_hand(), 1.0 - exp(-dt * 14.0))
	# (dust under those who are hauled in)
	for q in kit.lashes:
		if q["hauled"] and float(q["t"]) < 0.42 and kit.h.fx != null:
			for m in q["had"]:
				if is_instance_valid(m) and not m.dead and not m.thrown.is_empty():
					kit.h.fx.spray(m.world.x, m.world.y, 2, PackedColorArray(DUST), 0.9, 26.0, 3.0)


## Where the hand will be that snatches it (his pictures' own `room`: the left one; the right arm for the chain), from his foot.
func _hand() -> Vector2:
	var f = kit.h.first
	if f == null or not f.has_method("on_screen"):
		return Vector2(0, -60)
	var q: Dictionary = kit.catching
	var right: bool = kit.coming["what"] == "chain"
	var n: String = str(q["list"]) if not q.is_empty() and str(q["how"]) != "" else ("catch_r" if right else "catch")
	if right and n.begins_with("tap"):
		n = n.trim_suffix("_catch")
	var L = f.lists.get(n)
	if L == null or not L.has("room"):
		return Vector2(0, -60)
	var all: Array = L["room"].get("hand" if right else "left", [])
	if all.is_empty():
		return Vector2(0, -60)
	var p: Array = all[clampi(int(q["at"]) if not q.is_empty() else 8, 0, all.size() - 1)]
	return f.on_screen(Vector3(p[0], p[1], p[2]), kit.h._side)


## [its shade on the floor, itself] at share `u` of its way, on the screen.
func _comes_at(u: float) -> Array:
	var foot := at(kit.h.world, kit.h._lift)
	var see: Transform2D = kit.h.get_viewport().get_canvas_transform().affine_inverse()
	var box: Vector2 = kit.h.get_viewport_rect().size
	var edge: Vector2 = see * Vector2(box.x if int(kit.coming["side"]) > 0 else 0.0, box.y * 0.42)
	var from := Vector2(edge.x + 70.0 * int(kit.coming["side"]), edge.y)
	var floor_ := from.lerp(foot, u)
	var room: float = foot.y - (see * Vector2.ZERO).y
	var stands_: float = minf(STANDS, room * 0.5)
	var bow: float = clampf(room - 44.0 - stands_ * 0.5 - absf(_to.y) * 0.5, 24.0, BOW)
	return [floor_, floor_ + Vector2(0, -lerpf(stands_, 0.0, u) - bow * 4.0 * u * (1.0 - u)) + _to * u]


func _way_no(v: Vector2) -> int:
	return posmod(roundi(atan2(v.y, v.x) / TAU * WAYS), WAYS)


## Which of the painted ways a way over the floor is (tools/first/bake.ts: turned to his left).
func _flies(d: Vector2) -> int:
	return posmod(roundi(atan2(-d.y, d.x) / TAU * WAYS), WAYS)


func _stroke(c: CanvasItem, o: Vector2, v: Vector2, stage: int) -> void:
	lay(c, _things().frame("wake", 0, _way_no(v) * 4 + stage), o.round())


func air_things(c: CanvasItem) -> void:
	super(c)
	if _own():
		own_l.air(c)
	if not kit.coming.is_empty() and kit.coming["st"] == "air":
		var u := clampf(1.0 - float(kit.coming["left"]) / float(kit.coming["dur"]), 0.0, 1.0)
		var o: Vector2 = _comes_at(u)[1]
		var v: Vector2 = o - (_comes_at(maxf(0.0, u - 0.04))[1] as Vector2)
		if v.length() > 3.0 and u > 0.06:
			_stroke(c, o, v, 1)
		var what: String = "toss_" + str(kit.coming["what"])
		var n: int = _things().count(what)
		lay(c, _things().frame(what, kit.h._side, posmod(int(float(kit.coming["left"]) * 30.0 + 0.5), n)), o.round())
	for q in kit.nets:
		if not q["down"] and not _beyond(q):
			var f := _falling(q)
			lay(c, f[0], f[1])
	for q in kit.spears:
		var d: Vector2 = q["dir"]
		var on := (at(d) - at(Vector2.ZERO)).normalized()
		if q["st"] == "fly":
			# (held by its middle, his arm out: so far before him it begins; and it sinks a little on its way, from over his shoulder to their breasts)
			var far: float = (q["at"] as Vector2).distance_to(q["from"])
			var sinks: float = minf(20.0, far * 5.0)
			var p: Vector2 = (q["at"] as Vector2) + d * 0.75
			var o := at(p, float(_things().d["way"]["high"][0]) - sinks)
			if far > 0.6:
				_stroke(c, o + on * 14.0, on, 0 if far < 2.2 else 1)
			lay(c, _things().frame("flying", 0, _flies(d)), at(p, -sinks).round())
			q["seen"] = o + on * 14.0
		elif q.has("seen") and not q.has("gone"):
			q["gone"] = true
			_dying.append({"at": q["seen"], "v": on, "t": 0.0})
	for q in _dying:
		_stroke(c, q["at"], q["v"], 2 if float(q["t"]) < 0.06 else 3)


## The net on its way: [its picture, where]. Out of his hand, a stride before him.
func _falling(q: Dictionary) -> Array:
	var u := clampf(float(q["t"]) / float(kit.A["net"]["air"]), 0.0, 1.0)
	return [_things().frame("falls", side_of(q["way"]), mini(int(u * 9.0), 8)), at(((q["from"] as Vector2) + (q["way"] as Vector2) * 1.05).lerp(q["at"], u)).round()]


## Thrown up the picture it goes away behind him: he stands before it, and so does whoever is nearer than he is.
func _beyond(q: Dictionary) -> bool:
	return (at(q["way"]) - at(Vector2.ZERO)).y < 0.0


func floor_things() -> void:
	super()
	if _own():
		own_l.floor_(self)
	# (its shade, small and far off, then larger and darker: where it comes from and where it will be)
	if not kit.coming.is_empty() and kit.coming["st"] == "air":
		var u := clampf(1.0 - float(kit.coming["left"]) / float(kit.coming["dur"]), 0.0, 1.0)
		var o: Vector2 = (_comes_at(u)[0] as Vector2).round()
		var r := lerpf(9.0, 15.0, u)
		var pts := PackedVector2Array()
		for i in 16:
			pts.append(o + Vector2(cos(i * TAU / 16.0) * r * 1.5, sin(i * TAU / 16.0) * r * 0.62))
		draw_colored_polygon(pts, Color(0.05, 0.03, 0.12, 0.3 + 0.25 * u))
	# (the net where it lies, under everybody who stands on it)
	for q in kit.nets:
		if q["down"]:
			var t: float = float(q["t"]) - float(kit.A["net"]["air"])
			lay(self, _things().frame("falls", side_of(q["way"]), mini(9 + int(t * 30.0), 12)), at(q["at"]).round(), Color(1, 1, 1, _stays(q)))


## (the last quarter of a second it goes)
func _stays(q: Dictionary) -> float:
	return clampf((float(kit.A["net"]["air"]) + kit.net_for(q) + 0.28 - float(q["t"])) / 0.25, 0.0, 1.0)


func stands_now(dt: float) -> void:
	super(dt)
	if _own():
		own_l.stands(dt)
	for k in kit.nets.size():
		var q: Dictionary = kit.nets[k]
		if not q["down"] and _beyond(q):
			var f := _falling(q)
			if not (f[0] as Dictionary).is_empty():
				var p: Vector2 = kit.h.world - Vector2(0.05, 0.05)
				var g: Dictionary = (f[0] as Dictionary).duplicate()
				g["offset"] = (g["offset"] as Vector2) + (f[1] - at(p)) / float(g["scale"])
				stand("netgoes%d" % k, g, p)
		if not q["down"] or float(q["t"]) < float(kit.A["net"]["air"]) + 0.03:
			continue
		for j in (q["caught"] as Array).size():
			var m = q["caught"][j]["m"]
			if not is_instance_valid(m) or m.dead:
				continue
			# (as large as he is)
			var C: Array = _things().d["way"]["caught"]
			var tall: float = float(m._head()) * 2.0 - 16.0
			var s := 0
			for z in C.size():
				if absf(float(C[z][1]) - tall) < absf(float(C[s][1]) - tall):
					s = z
			var i := int((float(q["t"]) + float(q["caught"][j]["ph"])) * 11.0) % 6
			stand("net%d_%d" % [k, j], _things().frame("over", 0, s * 6 + i), m.world + Vector2(0.03, 0.03), 0.0, Color(1, 1, 1, _stays(q)))
	for k in kit.spears.size():
		var q: Dictionary = kit.spears[k]
		if q["st"] != "stuck":
			continue
		var p: Vector2 = q["at"]
		if q["last"] != null and is_instance_valid(q["last"]) and not q["last"].dead:
			p = q["last"].world
		var t := float(q["t"])
		stand("spear%d" % k, _things().frame("stuck", 0, _flies(q["dir"]) * 3 + ([1, 2, 0][int(t * 15.0) % 3] if t < 0.3 else 0)), p + Vector2(0.04, 0.04), 0.0, Color(1, 1, 1, clampf((kit.stuck_for(q) - 0.03 - t) / 0.2, 0.0, 1.0)))


func told(e: Dictionary, fx) -> void:
	var x := float(e.get("x", 0.0))
	var y := float(e.get("y", 0.0))
	if _own() and own_l.told(e, fx):
		return
	match str(e["t"]):
		"glGot":
			fx.spray(x, y, 7, cols(), 1.6, 90.0, 46.0)
		"glNet":
			fx.spray(x, y, 14, PackedColorArray(DUST), 3.6, 30.0, 3.0)
		"glPierce":
			fx.spray(x, y, 7, cols(), 2.4, 46.0, 34.0)
		"glPinned":
			if fx.Kit.ON:
				fx.kit.pile("stone").slabs(Vector2(x, y), 4, Vector2(float(e["dx"]), float(e["dy"])), 120.0, 7.0)
			fx.spray(x, y, 9, PackedColorArray(DUST), 2.6, 50.0, 4.0)
		"glHaul":
			fx.spray(x, y, 6 + int(e["n"]), PackedColorArray(DUST), 2.6, 30.0, 3.0)
		"glFinish", "glThrow":
			pass
		_:
			super(e, fx)
