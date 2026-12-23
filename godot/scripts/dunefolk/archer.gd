## THE RAIDER ARCHERS: WHERE HE IS GOING. An archer keeps five to eight tiles off, runs if he is come near, and shoots not at him but AT WHERE
## HE WILL BE when the arrow gets there, a faint line on the sand from the bow to that place while the string is held. Then he runs to
## a new place and shoots from there.
##   THE SHOT (list `attack`, 64 frames): drawn by 1.03 s, held, loosed at 1.2 s.
extends "res://scripts/dunefolk/folk.gd"

const GAIT := {"pace": 4.2, "cycle": 1.0 / 30.0, "setOff": 0.0, "halt": 0.0, "stopAt": 7.0, "slack": 0.6, "trueBack": true}
const ACTS := [
	{"id": "dune_archer:shot", "clip": "attack", "long": 50.0 / 30.0, "hit": 36.0 / 30.0, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.7, "near": 2.6, "far": 9.0, "forced": true},
]
const FLIES := 11.0
const NEAR := 4.0
const TOO_NEAR := 2.8


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


func spawned(_m) -> void:
	a1 = {"go": 0.0, "way": Vector2.ZERO, "line": null}


func _off(m, hero, secs: float) -> void:
	# A NEW PLACE: to one side of him, and further off if he is near
	var out: Vector2 = m.world - hero.world
	var d := out.length()
	out = out / d if d > 0.01 else Vector2.RIGHT
	var side := Vector2(-out.y, out.x) * (1.0 if randf() < 0.5 else -1.0)
	a1["way"] = (side + out * clampf((6.0 - d) * 0.45, -0.7, 1.6)).normalized()
	a1["go"] = secs


func tick(m, dt: float, dist: float, hero) -> bool:
	if m.state == "act" or act != null or not hero.alive:
		return false
	var los: bool = dist < 14.0 and m.sees_hero(hero)
	if float(a1["go"]) > 0.0:
		a1["go"] = float(a1["go"]) - dt
		if not gone_by(m, a1["way"], m.speed * m.slow() * m.rage(), dt, float(GAIT["pace"])):
			a1["way"] = (a1["way"] as Vector2).rotated(1.3 if m.own_seed < 0.5 else -1.3)
		if float(a1["go"]) <= 0.0:
			_to("stand")
		_show(m)
		return true
	if los and dist < NEAR and (dist < TOO_NEAR or m._cd > 0.35):
		_off(m, hero, randf_range(0.6, 0.9))
		return true
	if los and m._cd <= 0.0 and dist >= float(ACTS[0]["near"]) and dist <= float(ACTS[0]["far"]) and my_turn(m, 4, 0.55):
		start_act(m, ACTS, 0, hero)
		return true
	return false


## Where to send it to meet him there.
static func aimed(from: Vector2, hero) -> Vector2:
	var v := going(hero)
	var p: Vector2 = hero.world
	for i in 3:
		p = hero.world + v * (from.distance_to(p) / FLIES)
	return p


func start(m, _a: Dictionary, hero) -> void:
	a1["line"] = m.mgr.perils.aim(m, m.world, aimed(m.world, hero), 36.0 / FPS)
	sound(m, "bowDraw", 0.4)


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	if t0 * FPS < 31.0 and hero.alive:
		# (the bow follows where he will be until the string is full back; from there it is held)
		var at := aimed(m.world, hero)
		var to: Vector2 = at - m.world
		if to.length() > 0.05:
			m.face = to.normalized()
		var L = a1["line"]
		if L is Dictionary:
			var e: Vector2 = m.world + m.face * minf(9.5, to.length() + 1.0)
			L["a"] = m.world
			L["b"] = e
	if crossed(t0, t1, float(a["hit"])):
		m.mgr.shoot(m, m.face, FLIES, 12.0, m._roll() * float(a["dmg"]))
		sound(m, "atkCrossbow", 0.45)
		# (his line goes out as the arrow leaves)
		m.mgr.perils.drop(m, ["aim"])


func end(m, _a: Dictionary, hero) -> void:
	_off(m, hero, randf_range(0.5, 0.9))


func broken(m, _a: Dictionary, _hero) -> void:
	m.mgr.perils.drop(m, ["aim"])
