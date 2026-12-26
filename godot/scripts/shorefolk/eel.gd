## THE SAND EELS: A HEAP THAT RUNS. An eel goes under the wet sand, its fin cutting through the crest of the heap, and nothing reaches it there. It goes to where he is about to be, and stops; the sand
## goes in over it, a hole, and in the hole two eyes (the warning: step out of it). It shoots up and comes down on him with its jaws. Then it is up, and for a second and a half only an eel: the time to
## strike it. It falls over sideways, and is under again. Its end: it goes stiff as a mast, and over.
extends "res://scripts/shorefolk/folk.gd"

const GAIT := {"pace": 3.68, "cycle": 0.4, "setOff": 0.0, "halt": 0.0, "stopAt": 1.0, "slack": 0.2, "trueBack": true}
const ACTS := [{"id": "shore:bite", "clip": "attack", "long": 36.0 / 30.0, "hit": 24.0 / 30.0, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.5, "near": 0.0, "far": 1.7, "forced": true}]
## (the frame it breaks the sand; how far before it its jaws come down, how wide they reach)
const UP_AT := 17.0
const JAWS := 1.0
const BITE := 0.72
const STAYS := [1.2, 1.8]
## (the frames of its way back under in which it can still be struck)
const OPEN_TILL := 15.0


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


## (`up`: seconds it is still to stay up; `dive`: how long it has been going under; both less than 0: it is under)
func spawned(m) -> void:
	a1 = {"up": -1.0, "dive": -1.0, "sway": 0.0, "off": Vector2.from_angle(m.own_seed * TAU) * 0.7}


func under(m) -> bool:
	if m.dead:
		return false
	if m.state == "act" and act != null:
		return float(act["t"]) * FPS < UP_AT
	return float(a1["up"]) < 0.0 and (float(a1["dive"]) < 0.0 or float(a1["dive"]) * FPS > OPEN_TILL)


func reachable(m) -> bool:
	return not under(m)


func shown(m) -> Dictionary:
	super.shown(m)
	if m.dead or m.state == "act":
		return {}
	if m.state == "rise":
		return {"list": "idle", "i": 0}
	if float(a1["up"]) >= 0.0:
		if _struck < long_of(m, "reel"):
			return at_frame(m, "reel", _struck)
		return at_frame(m, "sway", float(a1["sway"]), true)
	if float(a1["dive"]) >= 0.0:
		return at_frame(m, "dive", float(a1["dive"]))
	return {} if mode == "walk" else at_frame(m, "idle", m._anim_t + m.own_seed * 5.0, true)


func tick(m, dt: float, dist: float, hero) -> bool:
	if m.state == "act" or act != null:
		return false
	m.state = "chase"
	if float(a1["up"]) >= 0.0:
		a1["up"] = float(a1["up"]) - dt
		a1["sway"] = float(a1["sway"]) + dt
		if dist > 0.01:
			m.face = turned(m.face, hero.world - m.world, dt * 2.2)
		if float(a1["up"]) < 0.0:
			a1["dive"] = 0.0
		return true
	if float(a1["dive"]) >= 0.0:
		var t0: float = a1["dive"]
		a1["dive"] = t0 + dt
		if crossed(t0, t0 + dt, 9.0 / FPS):
			puff(m, m.world + left_of(m.face) * 1.0 + m.face * 0.2, 16.0)
			sound(m, "moor_step", 1.0)
		if float(a1["dive"]) >= long_of(m, "dive"):
			# (it is under where its head went in)
			went(m, left_of(m.face) * 0.9 + m.face * 0.2)
			a1["dive"] = -1.0
			_to("stand")
		return true
	if not hero.alive:
		if mode != "stand":
			_to("stand")
		gt += dt
		_show(m)
		return true
	# WHERE HE WILL BE, by the time it is there and up
	var los: bool = m.sees_hero(hero)
	var v := going(hero)
	var spot: Vector2 = hero.world + v * clampf(dist / m.speed * 0.5 + 0.7, 0.7, 1.4) + a1["off"] * clampf(dist * 0.3, 0.0, 1.0)
	if los and m._cd <= 0.0 and m.world.distance_to(spot) <= 1.9 and dist <= 3.4 and my_turn(m, 2, 0.4, 0.9):
		start_act(m, ACTS, 0, hero)
		return true
	var to_spot: Vector2 = spot - m.world
	var way: Vector2 = to_spot.normalized() if los and dist < 7.0 else m.mgr.flow_dir(m.world)
	if to_spot.length() < 0.4 and los:
		way = Vector2.ZERO
	if way == Vector2.ZERO:
		if mode != "stand":
			_to("stand")
		gt += dt
	else:
		if mode != "walk":
			_to("walk")
		m.face = turned(m.face, way, dt * 9.0)
		var sp: float = m.speed * m.slow() * m.rage()
		gt += dt * sp / float(GAIT["pace"])
		went(m, m.face * sp * dt)
		a1["wake"] = float(a1.get("wake", 0.0)) + sp * dt
		if float(a1["wake"]) > 0.5:
			a1["wake"] = 0.0
			peril(m, "shore:wake", m.world - m.face * 1.0, {"dur": 2.2, "b": randf() * 100.0})
	_show(m)
	return true


func start(m, _a: Dictionary, _hero) -> void:
	# (of three that come at once one is heard)
	voice(m, "moor_eel_sink", 1.0, 0.4)


func acting(m, a: Dictionary, t0: float, t1: float, dt: float, hero) -> void:
	# (still under, it creeps on with him; once the hole has eyes it stays)
	if t1 * FPS < 9.0 and hero.alive:
		# (it has four pictures of itself, so it comes at him along one of four ways, and its jaws fall where they are seen to)
		var to: Vector2 = hero.world + going(hero) * (float(a["hit"]) - t1) * 0.8 - m.world
		if to.length() > 0.05:
			m.face = one_of_four(to)
		var off: Vector2 = to - m.face * JAWS
		if off.length() > 0.08:
			went(m, off.limit_length(m.speed * 1.25 * m.slow() * dt))
	if crossed(t0, t1, 7.0 / FPS):
		voice(m, "moor_eel_run", 0.8, 0.5)
	if crossed(t0, t1, UP_AT / FPS):
		puff(m, m.world - m.face * 0.65, 26.0)
	# (out at 0, the jaws shut a tenth later: moor_eel_bite)
	if crossed(t0, t1, float(a["hit"]) - 0.11):
		voice(m, "moor_eel_bite", 1.0, 0.09)
	if crossed(t0, t1, float(a["hit"])):
		if hero.world.distance_to(m.world + m.face * JAWS) <= BITE or hero.world.distance_to(m.world + m.face * 0.45) <= BITE * 0.7:
			hit_hero(m, hero, float(a["dmg"]), m.face, 0.25, 2.5)
		else:
			puff(m, m.world + m.face * (JAWS + 0.1), 14.0)


func end(_m, _a: Dictionary, _hero) -> void:
	a1["up"] = randf_range(STAYS[0], STAYS[1])
	a1["sway"] = 0.0


## (stopped while it was up: up it stays a while)
func broken(_m, _a: Dictionary, _hero) -> void:
	a1["up"] = 1.2
	a1["sway"] = 0.0


func died(m) -> void:
	voice(m, "moor_eel_die", 0.9, 0.16)
	puff(m, m.world - m.face * 0.6, 18.0)
	var tree = m.get_tree()
	if tree != null:
		tree.create_timer(18.0 / FPS).timeout.connect(func() -> void:
			if is_instance_valid(m):
				puff(m, m.world + m.face * 0.6, 24.0))


func rings(_m, _dmg: float, _crit: bool) -> void:
	pass
