## THE DUST DEVILS: THEY WANDER, AND THEN THEY DO NOT. A devil goes where it likes, round about him, leaning as it runs, never still; then it
## draws itself up thin and tall and screaming, a line lying on the sand the way it will go, and SWEEPS down that line in two frames and on for
## six tiles, through whatever is there: a hero on the line is struck once and thrown off it, to the side he was on.
extends "res://scripts/dunefolk/folk.gd"

const GAIT := {"pace": 3.2, "cycle": 1.0 / 30.0, "setOff": 0.0, "halt": 0.0, "stopAt": 3.0, "slack": 0.5, "trueBack": true}
const ACTS := [
	{"id": "dune_devil:sweep", "clip": "attack", "long": 2.0, "hit": 22.0 / 30.0, "dmg": 1.0, "cooldown": 3.4, "first": 1.0, "after": 0.5, "near": 0.8, "far": 5.2, "forced": true},
]
## (src/art/desert_devil.ts GO)
const RUNS := [[0, 0.0], [14, -12.0], [20, -14.0], [21, 22.0], [22, 62.0], [26, 108.0], [31, 156.0], [38, 203.0], [48, 232.0], [60, 240.0]]
const HALF := 0.6
const THROWN := 1.15


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


func spawned(m) -> void:
	a1 = {"turn": 0.0, "way": m.own_seed * TAU, "struck": 0}


func aloft(m) -> bool:
	return m.state == "act" and act != null and float(act["t"]) * FPS > 20.0 and float(act["t"]) * FPS < 50.0


func tick(m, dt: float, dist: float, hero) -> bool:
	if m.state == "act" or act != null or not hero.alive:
		return false
	if dist > 8.0 or not m.sees_hero(hero):
		return false
	if cds.size() != 1:
		cds = [float(ACTS[0]["first"]) + randf() * 2.0]
	cds[0] -= dt * m.rage()
	if m._cd <= 0.0 and cds[0] <= 0.0 and dist >= float(ACTS[0]["near"]) and dist <= float(ACTS[0]["far"]) and my_turn(m, 1 if others_on(m, hero) >= 3 else 2, 0.6, 38.0 / FPS):
		start_act(m, ACTS, 0, hero)
		return true
	# WHERE IT LIKES: a new way every so often, more often than not one that keeps it between two and five tiles of him
	a1["turn"] = float(a1["turn"]) - dt
	if float(a1["turn"]) <= 0.0:
		a1["turn"] = randf_range(0.5, 1.3)
		var to: Vector2 = hero.world - m.world
		var home := to.angle() + (PI if dist < 2.2 else 0.0)
		a1["way"] = home + randf_range(-1.1, 1.1) if dist > 4.6 or dist < 2.2 else float(a1["way"]) + randf_range(-1.5, 1.5)
	var v := Vector2.from_angle(float(a1["way"]) + sin(m._anim_t * 3.0 + m.own_seed * 9.0) * 0.35)
	if not gone_by(m, v, m.speed * m.slow() * m.rage(), dt, float(GAIT["pace"])):
		a1["turn"] = 0.0
		a1["way"] = float(a1["way"]) + PI * 0.7
	_show(m)
	return true


func start(m, _a: Dictionary, _hero) -> void:
	a1["struck"] = 0
	var P = m.mgr.perils
	P.lane(m, m.world, m.world + m.face * (240.0 / TILE3), HALF, 20.0 / FPS)
	sound(m, "gust", 0.55)


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	var was: Vector2 = m.world
	var step := (along(RUNS, t1 * FPS) - along(RUNS, t0 * FPS)) / TILE3
	if step != 0.0:
		slide(m, m.face * step, 0.24)
	if crossed(t0, t1, 20.0 / FPS):
		sound(m, "gust", 1.0)
		puff(m, m.world, 26.0)
	if crossed(t0, t1, 38.0 / FPS):
		# (its line goes out as soon as it can strike no one on it)
		m.mgr.perils.drop(m, ["lane"])
	if t1 * FPS < 20.0 or t1 * FPS > 38.0 or int(a1["struck"]) != 0:
		return
	# (whoever is in what it has just run over, and a little before it)
	var r: Vector2 = hero.world - was
	var along_it: float = r.dot(m.face)
	var side: float = r.dot(left_of(m.face))
	if along_it > -0.3 and along_it < m.world.distance_to(was) + 0.55 and absf(side) <= HALF:
		a1["struck"] = 1
		m.mgr.perils.drop(m, ["lane"])
		var off := left_of(m.face) * (1.0 if side >= 0.0 else -1.0)
		hit_hero(m, hero, a, off + m.face * 0.35, THROWN, 4.0)


func broken(m, _a: Dictionary, _hero) -> void:
	m.mgr.perils.drop(m, ["lane"])
