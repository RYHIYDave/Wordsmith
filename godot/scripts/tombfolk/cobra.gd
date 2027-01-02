## THE TOMB COBRAS: it lies coiled; he comes, and it stands up out of itself, and its hood opens; it sways; it glides after him low. Within three tiles it
## draws itself back, further and further, its line marked on the floor: THE STRIKE, all of its neck in one line (0.8 s). Further off it rises to
## its whole height and SPITS a fan of three. Step off the line; step between the drops.
extends "res://scripts/tombfolk/tomb.gd"

const GAIT := {"pace": 1.25, "cycle": 1.0 / 30.0, "setOff": 0.0, "halt": 0.0, "stopAt": 2.4, "slack": 0.4, "trueBack": true}
const ACTS := [
	{"id": "tomb_cobra:strike", "clip": "attack", "long": 64.0 / 30.0, "hit": 24.0 / 30.0, "dmg": 1.35, "cooldown": 0.0, "first": 0.0, "after": 1.1, "near": 0.0, "far": 2.75, "forced": true},
	{"id": "tomb_cobra:spit", "clip": "spit", "long": 50.0 / 30.0, "hit": 24.0 / 30.0, "dmg": 0.65, "cooldown": 3.4, "first": 0.8, "after": 1.0, "near": 2.75, "far": 6.5, "forced": true},
]
const REACH := 3.0
const HALF := 0.42
const UP := 46.0
const FAN := 0.36
const FLIES := 6.4


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


func spawned(m) -> void:
	a1 = {"up": -1.0, "spat": m.own_seed * 2.0}


func shown(m) -> Dictionary:
	var its := super.shown(m)
	if m.dead or not its.is_empty() or m.state == "act":
		return its
	var u: float = a1["up"]
	if u < 0.0:
		return its
	if u < UP:
		return {"list": "up", "i": floori(u)}
	if m._list == "idle":
		return {"list": "sway", "i": floori(fmod(m._anim_t + m.own_seed * 2.0, 64.0 / FPS) * FPS)}
	return its


func tick(m, dt: float, dist: float, hero) -> bool:
	if act != null:
		return false
	m.state = "chase"
	a1["spat"] = float(a1["spat"]) - dt
	if float(a1["up"]) < UP:
		if float(a1["up"]) < 0.0:
			a1["up"] = 0.0
			sound(m, "bug_aggro", 0.5)
		a1["up"] = float(a1["up"]) + dt * FPS
		turn(m, hero.world - m.world)
		m._set_list("idle")
		return true
	if not hero.alive:
		return false
	var los: bool = m.sees_hero(hero)
	if los and m._cd <= 0.0:
		var i := 0 if dist <= float(ACTS[0]["far"]) else (1 if dist <= float(ACTS[1]["far"]) and float(a1["spat"]) <= 0.0 else -1)
		if i >= 0 and book(m, float(ACTS[i]["hit"]) if i == 0 else float(ACTS[1]["hit"]) + dist / FLIES):
			start_act(m, ACTS, i, hero)
			return true
	var way: Vector2 = (hero.world - m.world) / maxf(0.01, dist) if los and dist < 2.5 else Lanes.way(m, hero)
	if (los and dist < float(GAIT["stopAt"])) or way == Vector2.ZERO:
		turn(m, hero.world - m.world)
		stands_still(m)
		gt += dt
		_show(m)
		return true
	goes(m, way, m.speed * m.slow() * m.rage(), dt, float(GAIT["pace"]))
	_show(m)
	return true


func start(m, a: Dictionary, hero) -> void:
	m.face = (hero.world - m.world).normalized() if hero.world.distance_to(m.world) > 0.05 else m.face
	sound(m, "bug_aggro", 0.4)
	if a["clip"] == "spit":
		a1["spat"] = float(a["cooldown"]) * randf_range(0.9, 1.3)


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	if t0 * FPS < 8.0 and hero.alive and hero.world.distance_to(m.world) > 0.05:
		m.face = m.face.slerp((hero.world - m.world).normalized(), 0.3).normalized()
	if a["clip"] == "attack":
		if crossed(t0, t1, 8.0 / FPS):
			m.mgr.perils.lane(m, m.world + m.face * 0.4, m.world + m.face * REACH, HALF * 0.85, 16.0 / FPS)
		if crossed(t0, t1, float(a["hit"])):
			m.mgr.perils.drop(m, ["lane"])
			sound(m, "atkBite", 0.9)
			var r := rel(m, hero)
			if r.x > -0.2 and r.x <= REACH + 0.2 and absf(r.y) <= HALF + 0.12:
				strikes(m, hero, a, m.face, 0.5, 3.6)
	elif crossed(t0, t1, float(a["hit"])):
		sound(m, "leech", 0.6)
		var one := {"done": false}
		for k in [-FAN, 0.0, FAN]:
			var w: Vector2 = m.face.rotated(k)
			peril(m, "tomb:venom", m.world + m.face * 0.6, {"fx": w.x, "fy": w.y, "dur": 1.05, "a": FLIES, "roll": m._roll() * float(a["dmg"]), "one": one})


func broken(m, _a: Dictionary, _hero) -> void:
	m.mgr.perils.drop(m, ["lane"])
