## THE JACKAL PRIESTS: he keeps his crowd between himself and you. THE SIGN: he draws himself up behind his staff, taller than all of them, and a sign burns
## itself into the floor where you stand: a second, and it takes fire. AND WHAT LIES THERE GETS UP: with fallen mummies near him he raises three of
## them on their own bands. HE FALLS, AND ALL HE RAISED FALL WITH HIM.
##   THE SIGN (list `attack`, 92 frames): laid at frame 20, takes at 50.   THE RAISING (list `raise`, 100 frames): from frame 22.
extends "res://scripts/tombfolk/tomb.gd"

const GAIT := {"pace": 0.5, "cycle": 1.0 / 30.0, "setOff": 0.0, "halt": 0.0, "stopAt": 5.0, "slack": 0.5, "trueBack": true}
const ACTS := [
	{"id": "tomb_priest:sign", "clip": "attack", "long": 92.0 / 30.0, "hit": 50.0 / 30.0, "dmg": 1.6, "cooldown": 0.0, "first": 0.0, "after": 2.4, "near": 0.0, "far": 8.0, "forced": true},
	{"id": "tomb_priest:raise", "clip": "raise", "long": 100.0 / 30.0, "hit": 22.0 / 30.0, "dmg": 0.0, "cooldown": 9.0, "first": 0.0, "after": 0.8, "near": 0.0, "far": 12.0, "forced": true},
]
const R := 1.3
const SIGNS_APART := 3.4
static var _next := {}
const KEEPS := [3.6, 5.6]
const RAISES := {"most": 3, "near": 7.5, "lain": 1.7, "all": 6}


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


func spawned(_m) -> void:
	a1 = {"raise": 1.5, "his": [], "up": []}


## The fallen he could raise: his mummies, lying near him, nobody on their place, none raised before.
func _fallen(m) -> Array:
	var L: Array = m.mgr.list.filter(func(o): return is_instance_valid(o) and o.dead and o.kind == "tomb_mummy" and not o.has_meta("raised") and o._dead_for > float(RAISES["lain"]) and o._dead_for < 26.0 and o.world.distance_to(m.world) < float(RAISES["near"]))
	L.sort_custom(func(a, b): return a.world.distance_squared_to(m.world) < b.world.distance_squared_to(m.world))
	return L.slice(0, int(RAISES["most"]))


func _living() -> int:
	a1["his"] = (a1["his"] as Array).filter(func(o): return is_instance_valid(o) and not o.dead)
	return a1["his"].size()


func tick(m, dt: float, dist: float, hero) -> bool:
	if act != null:
		return false
	m.state = "chase"
	a1["raise"] = float(a1["raise"]) - dt
	if not hero.alive:
		return false
	var los: bool = m.sees_hero(hero)
	if m._cd <= 0.0 and float(a1["raise"]) <= 0.0 and dist < 12.0 and _living() <= int(RAISES["all"]) - int(RAISES["most"]):
		var L := _fallen(m)
		if not L.is_empty():
			a1["up"] = L
			a1["raise"] = float(ACTS[1]["cooldown"])
			start_act(m, ACTS, 1, hero)
			return true
		a1["raise"] = 0.5
	# (one sign at a time, whichever of them lays it)
	if los and m._cd <= 0.0 and dist < float(ACTS[0]["far"]) and now(m) >= float(_next.get(m.mgr.get_instance_id(), -9.0)) and book(m, float(ACTS[0]["hit"])):
		_next[m.mgr.get_instance_id()] = now(m) + SIGNS_APART
		start_act(m, ACTS, 0, hero)
		return true
	var to: Vector2 = (hero.world - m.world) / maxf(0.01, dist)
	var k: float = m.speed * m.slow() * m.rage()
	var way := Vector2.ZERO
	if los and dist < float(KEEPS[0]):
		way = -to
	elif not los or dist > float(KEEPS[1]):
		way = Lanes.way(m, hero)
	if way != Vector2.ZERO and goes(m, way, k * (0.8 if way == -to else 1.0), dt, float(GAIT["pace"]), way != -to):
		_show(m)
		return true
	turn(m, to)
	stands_still(m)
	gt += dt
	_show(m)
	return true


func start(m, a: Dictionary, hero) -> void:
	turn(m, hero.world - m.world)
	sound(m, "hex_on" if a["clip"] == "attack" else "seal_burn", 0.7)


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	if a["clip"] == "attack":
		if crossed(t0, t1, 20.0 / FPS):
			var p: Vector2 = hero.world + going(hero) * 0.25
			if not m.mgr.clear(p.x, p.y, 0.2):
				p = hero.world
			peril(m, "tomb:sign", p, {"hit": 1.0, "dur": 1.6, "a": R, "roll": m._roll() * float(a["dmg"])})
			sound(m, "rune_write", 0.6)
		return
	for i in (a1["up"] as Array).size():
		if crossed(t0, t1, (22.0 + i * 4.0) / FPS):
			var o = a1["up"][i]
			if o == null or not is_instance_valid(o) or o.has_meta("raised"):
				continue
			o.set_meta("raised", true)
			if floor_of(m)._tomb != null:
				floor_of(m)._tomb.fallen.taken(o)
			o._dead_for = maxf(o._dead_for, o.BODY_LIES)
			var n = m.mgr.call_up("tomb_mummy", o.world, m.pack_id, hero.world - o.world, {"up": 1, "by": m.get_instance_id()})
			if n == null:
				continue
			n.art = o.art
			a1["his"].append(n)
			dust(m, o.world, 18.0)
			sound(m, "reap_rise", 0.4)
			m.mgr.used["tomb_raised"] = int(m.mgr.used.get("tomb_raised", 0)) + 1


func broken(m, _a: Dictionary, _hero) -> void:
	a1["up"] = []


## HE FALLS: they come apart, one after another, nearest first.
func died(m) -> void:
	super.died(m)
	_living()
	var L: Array = a1["his"]
	L.sort_custom(func(a, b): return a.world.distance_squared_to(m.world) < b.world.distance_squared_to(m.world))
	for i in L.size():
		m.mgr.after(1.2 + 0.14 * i, func():
			if is_instance_valid(L[i]) and not L[i].dead:
				L[i].h2.a1["up"] = -1.0
				L[i].hurt(9999999.0))
	sound(m, "damning", 0.6)
