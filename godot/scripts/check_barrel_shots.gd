## CHECKS: THE BARRELS AND URNS STRUCK BY WHAT A HERO SENDS FLYING (props.gd strike; heroes/kit.gd _step_shots), `--only=barrelshots
## [--floor=11]`. On the floor, a barrel and an urn each with a clear line to it from about 4 tiles, along an axis and at an angle:
## the Mage's ball and spear, the Ranger's shot and the Warlock's hellbolt sent at its middle (each time the piece made whole again
## first). Then a shot stopped by a wall with a barrel or urn just behind it: nothing broken. A line a case (BARRELSHOTS nn OK or
## WRONG: ...), then BARRELSHOTS: N checks, M wrong.
extends RefCounted

var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("BARRELSHOTS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _run(secs: float) -> void:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
		h.mana = h.max_mana
		M.loot.offer = ""
		for o in M._monsters.list:
			if is_instance_valid(o):
				o.queue_free()


func _props() -> Array:
	return h.props.map.props


## The piece made whole again (as it stood): unbroken, solid, its tile no one's to stand on.
func _whole(p: Dictionary) -> void:
	p["state"] = 0
	p["solid"] = true
	h.props.map.walk[int(p["ty"]) * h.props.map.w + int(p["tx"])] = 0


func _line_clear(from: Vector2, at: Vector2) -> bool:
	var u: Vector2 = (at - from).normalized()
	var q: Vector2 = from
	while q.distance_to(at) > 1.2:
		if not h.shot_clear(q.x, q.y):
			return false
		q += u * 0.1
	return true


func _stand(at: Vector2, way: Vector2, far: float) -> Vector2:
	var d := far
	while d > 2.0:
		var p: Vector2 = at + way.normalized() * d
		if h._clear(p.x, p.y) and h.shot_clear(p.x, p.y) and _line_clear(p, at):
			return p
		d -= 0.25
	return Vector2.INF


const AXES := [Vector2.DOWN, Vector2.RIGHT, Vector2.UP, Vector2.LEFT]
const ANGLES := [Vector2(1, 0.5), Vector2(0.5, 1), Vector2(-1, 0.5), Vector2(-0.5, 1), Vector2(1, -0.5), Vector2(-1, -0.5), Vector2(0.5, -1), Vector2(-0.5, -1)]


## A barrel (or an urn) of the floor, unbroken, with a clear line to it along an axis and at an angle: [prop, axis way, angle way].
func _pick(kind: String) -> Array:
	for p in _props():
		if p["kind"] != kind or int(p.get("state", 1)) != 0:
			continue
		var at := Vector2(p["x"], p["y"])
		var ax := Vector2.ZERO
		var an := Vector2.ZERO
		for w in AXES:
			if _stand(at, w, 4.0) != Vector2.INF:
				ax = w
				break
		for w in ANGLES:
			if _stand(at, w, 4.0) != Vector2.INF:
				an = w
				break
		if ax != Vector2.ZERO and an != Vector2.ZERO:
			return [p, ax, an]
	return []


func _hero(cls: String, tap: String) -> void:
	M.set_class(cls, true)
	await _run(0.3)
	if cls == "mage":
		h.talents = ["ball", "spear"]
		h.picks = {"@tap": tap}
		h.talents_changed()
		h.swap()
	await _run(0.3)


## His quick attack sent from `from` at `at`: whether piece `p` broke.
func _fire(p: Dictionary, from: Vector2, at: Vector2) -> bool:
	_whole(p)
	h.world = from
	h._place()
	h._turn((at - from).normalized())
	var K = h.kit
	K.cd = [0.0, 0.0, 0.0]
	if K.get("swing_t") != null:
		K.swing_t = 0.0
	K._use_basic(at)
	var t := 0.0
	while t < 2.0:
		await _run(0.05)
		t += 0.05
		if int(p["state"]) != 0:
			return true
	return int(p["state"]) != 0


func run(main, hero, floor_n: int) -> void:
	M = main
	h = hero
	M.loot.level = 30
	M.loot.ring_lit = true
	M.loot.taught = true
	M.loot.derive()
	h.walked = 50.0
	await M.go_to("floor%d" % (floor_n if floor_n >= 1 else 11), "down")
	await _run(1.2)
	var targets: Array = []
	for kind in ["barrel", "urn"]:
		var got := _pick(kind)
		if got.is_empty():
			_line(false, "no %s with a clear line on this floor" % kind)
		else:
			targets.append([kind, got])
			print("BARRELSHOTS the %s at (%s, %s): walkable %s" % [kind, got[0]["x"], got[0]["y"], h._clear(float(got[0]["x"]), float(got[0]["y"]))])
	var cases := [["mage", "ball", "the Mage's ball"], ["mage", "spear", "the Mage's spear"], ["ranger", "", "the Ranger's shot"], ["warlock", "", "the Warlock's hellbolt"]]
	for c in cases:
		await _hero(c[0], c[1])
		var row: Array = []
		for t in targets:
			var p: Dictionary = t[1][0]
			var at := Vector2(p["x"], p["y"])
			var got: Array = []
			for w in [t[1][1], t[1][2]]:
				var from := _stand(at, w, 4.0)
				got.append("breaks" if await _fire(p, from, at) else "NOTHING")
			row.append("the %s: along %s, at an angle %s" % [t[0], got[0], got[1]])
		_line(not "; ".join(row).contains("NOTHING"), "%s at %s" % [c[2], "; ".join(row)])
	# (a shot stopped by a wall, a barrel or urn just behind it: nothing broken)
	await _hero("ranger", "")
	var found := false
	for p in _props():
		if (p["kind"] != "barrel" and p["kind"] != "urn") or int(p.get("state", 1)) != 0:
			continue
		var at := Vector2(p["x"], p["y"])
		for w in AXES:
			var wall: Vector2 = at + w
			if h.props.map.walk[int(wall.y) * h.props.map.w + int(wall.x)] != 0:
				continue
			var from: Vector2 = at + w * 4.0
			if not (h._clear(from.x, from.y) and h.shot_clear(from.x, from.y) and _line_clear(from, wall)):
				continue
			found = true
			var broke: bool = await _fire(p, from, at)
			_line(not broke, "the Ranger's shot stopped by a wall at %s with the %s just behind it at %s: %s" % [wall, p["kind"], at, "BROKEN through the wall" if broke else "nothing broken"])
			break
		if found:
			break
	if not found:
		print("BARRELSHOTS no barrel or urn with a wall before it and a clear line to that wall found")
	for t in targets:
		_whole(t[1][0])
	print("BARRELSHOTS: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " %s" % [bad]])
