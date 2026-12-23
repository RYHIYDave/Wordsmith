## THE JACKALS: A RING THAT CLOSES. They do not come straight on: they run him down, spread into a ring and run round him, all of a pack the
## same way, never still; and out of the ring they leap ONE AFTER ANOTHER, never two in the same moment.
##   THE LEAP (list `attack`, 72 frames): chest dropped to the sand, haunches up, every bristle on end, jaws wide, held two thirds of a second:
##     the warning; then at his throat in two frames (0.93 s), on over him, down past him, and round to face him again.
extends "res://scripts/dunefolk/folk.gd"

const GAIT := {"pace": 5.6, "cycle": 1.0 / 30.0, "setOff": 0.0, "halt": 0.0, "stopAt": 3.4, "slack": 0.4, "trueBack": true}
const ACTS := [
	{"id": "dune_jackal:leap", "clip": "attack", "long": 2.4, "hit": 28.0 / 30.0, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 2.2, "near": 1.7, "far": 4.6, "forced": true},
]
## (how far it has flown at each frame, its own lengths: src/art/desert_jackal.ts FLY; how far before its middle its jaws are as they shut)
const FLIES := [[26, 0.0], [27, 28.0], [28, 62.0], [39, 160.0], [41, 168.0], [44, 172.0]]
const JAWS := 1.05
const RING := 3.3
const BITE := 0.8


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


func spawned(m) -> void:
	a1 = {"way": 1.0 if m.pack_id % 2 == 0 else -1.0, "at": RING + m.own_seed * 1.1 - 0.4, "k": 1.0}


func aloft(m) -> bool:
	return m.state == "act" and act != null and float(act["t"]) * FPS > 26.0 and float(act["t"]) * FPS < 40.0


func tick(m, dt: float, dist: float, hero) -> bool:
	if m.state == "act" or act != null or not hero.alive:
		return false
	if dist > 6.0 or not m.sees_hero(hero):
		return false
	# ITS LEAP, when it is its turn
	if m._cd <= 0.0 and dist >= float(ACTS[0]["near"]) and dist <= float(ACTS[0]["far"]):
		var pack := 0
		for o in m.mgr.list:
			if is_instance_valid(o) and not o.dead and o.kind == m.kind and o.state != "sleep":
				pack += 1
		if my_turn(m, 1 if pack < 6 else 2, 0.95 if pack < 6 else 0.55):
			start_act(m, ACTS, 0, hero)
			return true
	# ROUND HIM, drawn in or let out to its own place in the ring
	var out: Vector2 = (m.world - hero.world) / maxf(0.01, dist)
	var round_him := Vector2(-out.y, out.x) * float(a1["way"])
	var v := (round_him + out * clampf((float(a1["at"]) - dist) * 0.9, -1.2, 1.2)).normalized()
	if not gone_by(m, v, m.speed * m.slow() * m.rage(), dt, float(GAIT["pace"])):
		# (something in its way: round the other way)
		a1["way"] = -float(a1["way"])
	_show(m)
	return true


func start(m, _a: Dictionary, _hero) -> void:
	a1["k"] = 1.0
	sound(m, "hound_aggro", 0.4)


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	var f0 := t0 * FPS
	var f1 := t1 * FPS
	if f0 < 24.0 and hero.alive:
		# (its eyes on him to the last moment; then it goes where he was)
		var to: Vector2 = hero.world - m.world
		m.face = to.normalized() if to.length() > 0.01 else m.face
		a1["k"] = clampf((to.length() - JAWS) / (62.0 / TILE3), 0.45, 1.75)
	var step := (along(FLIES, f1) - along(FLIES, f0)) / TILE3 * float(a1["k"])
	if step > 0.0:
		slide(m, m.face * step, 0.24)
	if crossed(t0, t1, 26.0 / FPS):
		puff(m, m.world, 15.0)
		sound(m, "swing", 0.5)
	if crossed(t0, t1, float(a["hit"])):
		var at: Vector2 = m.world + m.face * JAWS
		sound(m, "atkBite", 0.6)
		if hero.world.distance_to(at) <= BITE or hero.world.distance_to(m.world + m.face * 0.4) <= BITE * 0.75:
			hit_hero(m, hero, a, m.face, 0.35, 2.0)
	if crossed(t0, t1, 39.0 / FPS):
		puff(m, m.world + m.face * 0.4, 17.0)
		sound(m, "step_gravel", 0.7)


## (its last picture has it facing back the way it came)
func end(m, _a: Dictionary, _hero) -> void:
	m.face = -m.face


func broken(m, _a: Dictionary, _hero) -> void:
	if act != null and float(act["t"]) * FPS > 42.0:
		m.face = -m.face
