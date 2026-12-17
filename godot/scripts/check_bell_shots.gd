## CHECKS: THE BELLS STRUCK BY WHAT A HERO SENDS FLYING (act2/bells.gd struck; heroes/kit.gd _step_shots; his report, 17 Dec 2026:
## “I'm being told that city to do the hushdown mechanics are not activating when they're being hit with attacks. This is on floor
## 11 with the mage.”), `--only=bellshots [--floor=11]`. On the floor's Bells, asleep: each flying move aimed at the Muffled Bell's
## middle from about 4 tiles, along an axis and once at an angle; then, the Bells woken, at an awake bell: the Mage's wave, ball,
## spear and beam; the Ranger's shot; the Warlock's hellbolt; the Warrior's thrown axe. Then a shot passing 2 tiles to the side of
## the Muffled Bell: nothing rung. A line a case (BELLSHOTS nn OK or WRONG: ...), then BELLSHOTS: N checks, M wrong.
extends RefCounted

var M
var h
var B
var n := 0
var bad: Array = []
var depth := 11


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("BELLSHOTS %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _run(secs: float, until := Callable()) -> bool:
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
		if until.is_valid() and until.call():
			return true
	return not until.is_valid()


## The Bells put back asleep, nothing rung.
func _sleep() -> void:
	B.phase = "asleep"
	B.t = 0.0
	B.muffled = 0
	for i in B.states.size():
		B.states[i] = 0
	for i in B.rung.size():
		B.rung[i] = false


## The Bells woken (as the Muffled Bell struck wakes them), nothing rung yet.
func _wake() -> void:
	_sleep()
	B.start()
	for i in B.rung.size():
		B.rung[i] = false


## A spot `far` tiles from `at` along `way` he may stand on (or the nearest one on that line, from far out inward).
func _stand(at: Vector2, way: Vector2, far: float) -> Vector2:
	var d := far
	while d > 1.5:
		var p: Vector2 = at + way.normalized() * d
		if h._clear(p.x, p.y) and h.shot_clear(p.x, p.y) and _line_clear(p, at):
			return p
		d -= 0.25
	return Vector2.INF


func _hero(cls: String, tap: String, hold: String) -> void:
	M.set_class(cls, true)
	await _run(0.3)
	if cls == "mage":
		h.talents = ["ball", "spear", "beam"]
		h.picks = {"@tap": tap, "@hold": hold}
		h.talents_changed()
		h.swap()
	if cls == "warrior":
		h.talents = ["battleaxe"]
		h.talents_changed()
	await _run(0.3)


## Move `i` of the hero sent at `at` from `from`: whether it rang (the Hush begun, or bell `k` rung).
func _fire(i: int, from: Vector2, at: Vector2, k: int) -> bool:
	h.world = from
	h._place()
	h._turn((at - from).normalized())
	var K = h.kit
	K.cd = [0.0, 0.0, 0.0]
	K.charges = [9, 9, 9]
	if K.get("swing_t") != null:
		K.swing_t = 0.0
	if i == 0:
		K._use_basic(at)
	else:
		K._use_skill(i, at)
	var rang := func() -> bool: return (B.phase == "on") if k < 0 else bool(B.rung[k])
	# (a beam let go at once still bites once, along the line it began aimed on: kit.gd _update_channel)
	var t := 0.0
	while t < 2.5:
		await _run(0.05)
		t += 0.05
		if rang.call():
			return true
	return rang.call()


func run(main, hero, floor_n: int) -> void:
	M = main
	h = hero
	depth = floor_n if floor_n >= 11 else 11
	B = M.bells
	M.loot.level = 30
	M.loot.ring_lit = true
	M.loot.taught = true
	M.loot.derive()
	h.walked = 50.0
	M.quest1115.clapper = "asked"
	await M.go_to("floor%d" % depth, "down")
	await _run(1.2)
	if not B.on():
		_line(false, "floor %d: no Bells" % depth)
		return
	var plan: Dictionary = B.D["plan"]
	var mu := Vector2(plan["muffled"]["x"], plan["muffled"]["y"])
	# (the awake bell: the first of the plan standing on a tile no one may stand on, as the Muffled Bell)
	var k := 0
	for j in (plan["bells"] as Array).size():
		var b: Dictionary = plan["bells"][j]
		if not h._clear(float(b["x"]), float(b["y"])):
			k = j
			break
	var bell := Vector2(plan["bells"][k]["x"], plan["bells"][k]["y"])
	print("BELLSHOTS the Muffled Bell at %s (walkable %s); bell %d at %s (walkable %s)" % [mu, h._clear(mu.x, mu.y), k, bell, h._clear(bell.x, bell.y)])
	var cases := [
		["mage", "wave", "orb", 0, "the Mage's wave"],
		["mage", "ball", "orb", 0, "the Mage's ball"],
		["mage", "spear", "orb", 0, "the Mage's spear"],
		["mage", "wave", "beam", 1, "the Mage's beam"],
		["ranger", "", "", 0, "the Ranger's shot"],
		["warlock", "", "", 0, "the Warlock's hellbolt"],
		["warrior", "", "", -1, "the Warrior's thrown axe"],
	]
	var table: Array = []
	for c in cases:
		await _hero(c[0], c[1], c[2])
		var i: int = c[3]
		if i < 0:
			for j in 3:
				if str(h.kit._def(j).get("kind", "")) == "projectile":
					i = j
			if i < 0:
				_line(false, "%s: no thrown move found" % c[4])
				continue
		var row := [c[4]]
		for target in [[mu, -1, "the Muffled Bell"], [bell, k, "an awake bell"]]:
			var got := []
			for way in [_axis_way(target[0]), _angle_way(target[0])]:
				if way == Vector2.ZERO:
					got.append("-")
					continue
				var from: Vector2 = _stand(target[0], way, 4.0)
				if from == Vector2.INF:
					got.append("-")
					continue
				if target[1] < 0:
					_sleep()
				else:
					_wake()
				var ok: bool = await _fire(i, from, target[0], target[1])
				got.append("rings" if ok else "NOTHING")
			row.append("%s: along %s, at an angle %s" % [target[2], got[0], got[1]])
		table.append(row)
		_line(not ", ".join(row.slice(1)).contains("NOTHING"), "%s at %s" % [c[4], "; ".join(row.slice(1))])
	# (a shot passing 2 tiles to the side of the Muffled Bell: nothing rung)
	await _hero("ranger", "", "")
	var side := Vector2.ZERO
	for way in [Vector2.DOWN, Vector2.UP, Vector2.RIGHT, Vector2.LEFT]:
		var p: Vector2 = mu + way * 2.0
		var across: Vector2 = Vector2(way.y, -way.x)
		if _stand(p, across, 4.0) != Vector2.INF and _stand(p, -across, 4.0) != Vector2.INF:
			side = way
			break
	if side == Vector2.ZERO:
		_line(false, "no line 2 tiles to the side of the Muffled Bell found to shoot along")
	else:
		var p := mu + side * 2.0
		var across := Vector2(side.y, -side.x)
		var from := _stand(p, across, 4.0)
		_sleep()
		var r: bool = await _fire(0, from, p - across * 4.0, -1)
		_line(not r, "the Ranger's shot passing 2 tiles to the side of the Muffled Bell (from %s, along %s): %s" % [from, -across, "it rang" if r else "nothing rung"])
	_sleep()
	print("BELLSHOTS: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " %s" % [bad]])


## Whether a shot from `from` toward `at` is clear all the way until it is within 1.2 tiles of it (the bell's own tile and its margin).
func _line_clear(from: Vector2, at: Vector2) -> bool:
	var u: Vector2 = (at - from).normalized()
	var q: Vector2 = from
	while q.distance_to(at) > 1.2:
		if not h.shot_clear(q.x, q.y):
			return false
		q += u * 0.1
	return true


## An axis-way to shoot from at `at`: one of the four, from whose side 4 tiles off he may stand.
func _axis_way(at: Vector2) -> Vector2:
	for way in [Vector2.DOWN, Vector2.RIGHT, Vector2.UP, Vector2.LEFT]:
		if _stand(at, way, 4.0) != Vector2.INF:
			return way
	return Vector2.ZERO


func _angle_way(at: Vector2) -> Vector2:
	for way in [Vector2(1, 0.5), Vector2(0.5, 1), Vector2(-1, 0.5), Vector2(-0.5, 1), Vector2(1, -0.5), Vector2(-1, -0.5)]:
		if _stand(at, way, 4.0) != Vector2.INF:
			return way
	return Vector2.ZERO
