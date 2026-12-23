## THE RAIDERS: CUT, AND GONE. A raider circles him just out of reach, side-on, foot crossing foot, round to his back; then he comes in low
## and quick, winds up till his back is to you, cuts, and SPRINGS BACK out of reach before you can answer. Two of a pack at most are in at
## once: the others keep circling.
##   THE CUT (list `attack`, 48 frames): wound up and held from 0.47 s; through at 0.8 s: whoever is before him within 2.15 tiles is struck.
extends "res://scripts/dunefolk/folk.gd"

const GAIT := {"pace": 1.4, "cycle": 1.0 / 30.0, "setOff": 0.0, "halt": 0.0, "stopAt": 2.6, "slack": 0.3, "trueBack": true}
const ACTS := [
	{"id": "dune_raider:cut", "clip": "attack", "long": 34.0 / 30.0, "hit": 24.0 / 30.0, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.3, "near": 0.0, "far": 2.0, "forced": true},
]
const CUT := {"fwd": [-0.2, 2.2], "half": 0.95}
const RUN_PACE := 3.3
const CIRCLES := [1.0, 2.4]
## (his spring back, tiles: src/art/desert_raider.ts RBACK's 52 lengths; its frames)
const BACK := [[3, 0.0], [5, 10.0], [7, 32.0], [10, 52.0], [14, 52.0]]


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


func spawned(m) -> void:
	a1 = {"round": randf_range(CIRCLES[0], CIRCLES[1]), "in": 0, "back": -1.0}


func aloft(_m) -> bool:
	return float(a1["back"]) > 3.0 and float(a1["back"]) < 10.0


func tick(m, dt: float, dist: float, hero) -> bool:
	if m.state == "act" or act != null:
		return false
	var to: Vector2 = hero.world - m.world
	var f: Vector2 = to / dist if dist > 0.01 else m.face
	if float(a1["back"]) >= 0.0:
		# HIS SPRING BACK
		var b0: float = a1["back"]
		var b1 := minf(14.0, b0 + dt * FPS)
		a1["back"] = b1
		mode = "back"
		gt = b1 / FPS
		slide(m, -m.face * (along(BACK, b1) - along(BACK, b0)) / TILE3)
		if b0 < 10.0 and b1 >= 10.0:
			puff(m, m.world, 11.0)
		if b1 >= 14.0:
			a1["back"] = -1.0
			a1["round"] = randf_range(CIRCLES[0], CIRCLES[1])
			_to("stand")
		m.state = "chase"
		_show(m)
		return true
	if not hero.alive:
		return false
	var los: bool = m.sees_hero(hero)
	var k: float = m.slow() * m.rage()
	if not los or dist > 3.7 or int(a1["in"]) == 1:
		# HE COMES IN: to where he circles, or all the way to cut
		if int(a1["in"]) == 1 and dist <= 1.75 and los:
			a1["in"] = 0
			start_act(m, ACTS, 0, hero)
			return true
		if int(a1["in"]) == 1 and (dist > 5.0 or m.world.distance_to(hero.world) > 3.7 and _others_in(m) >= 2):
			a1["in"] = 0
		var way: Vector2 = f if los and (dist < 2.5 or int(a1["in"]) == 1) else Lanes.way(m, hero)
		if way == Vector2.ZERO:
			return false
		gone_by(m, way, m.speed * k, dt, RUN_PACE, "run")
		_show(m)
		return true
	# ROUND HIM, his eyes on him: always to his own left, one foot crossing the other
	a1["round"] = float(a1["round"]) - dt
	if float(a1["round"]) <= 0.0 and m._cd <= 0.0 and _others_in(m) < 2 and my_turn(m, 2, 0.5):
		a1["in"] = 1
	m.face = f
	if mode != "walk":
		_to("walk")
	m.state = "chase"
	var sp := 1.5 * k
	gt += dt * sp / float(GAIT["pace"])
	if not went(m, left_of(f) * sp * dt) and _others_in(m) < 2:
		a1["in"] = 1
	_show(m)
	return true


## How many of his kind are in at him now, cutting or on their way to.
func _others_in(m) -> int:
	var n := 0
	for o in m.mgr.list:
		if is_instance_valid(o) and o != m and not o.dead and o.kind == m.kind and (o.state == "act" or int(o.h2.a1.get("in", 0)) == 1):
			n += 1
	return n


func start(m, _a: Dictionary, _hero) -> void:
	sound(m, "watch_aggro", 0.35)


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	if t0 * FPS < 16.0 and hero.alive:
		var to: Vector2 = hero.world - m.world
		if to.length() > 0.01:
			m.face = m.face.slerp(to.normalized(), 0.25).normalized()
	if crossed(t0, t1, 22.0 / FPS):
		sound(m, "swing", 0.8)
	if crossed(t0, t1, float(a["hit"])):
		sound(m, "atkSteel", 0.7)
		var r := rel(m, hero)
		if r.x >= float(CUT["fwd"][0]) and r.x <= float(CUT["fwd"][1]) and absf(r.y) <= float(CUT["half"]):
			hit_hero(m, hero, a, m.face, 0.6, 3.6)


func end(_m, _a: Dictionary, _hero) -> void:
	a1["back"] = 0.0
