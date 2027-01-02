## THE EMBER LIZARDS: WATCH THE FUSE. Dark, with one ember alive at the tail's end, they run round him in short rushes, stop, run. One at a time
## stops for good and turns to him: THE LIGHT RUNS UP IT FROM THE TAIL TO THE JAWS in 0.7 seconds, its line marked; then it is on him, a tile and a
## half in two frames, and its fire goes on out along the stones for half a second. Then it is dark again, and circles, and comes again.
## Whoever stands at its tail gets the tail: all the way round, at the shins.
## They sleep in the town's bread ovens (fx.gd) and get up out of the embers.
extends "res://scripts/townfolk/town.gd"

const GAIT := {"pace": 5.2, "cycle": 1.0 / 30.0, "setOff": 0.0, "halt": 0.0, "stopAt": 2.6, "slack": 0.3, "trueBack": true}
const ACTS := [
	{"id": "town_lizard:bite", "clip": "attack", "long": 62.0 / 30.0, "hit": 25.0 / 30.0, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 1.0, "near": 0.9, "far": 3.4, "forced": true},
	{"id": "town_lizard:whip", "clip": "whip", "long": 34.0 / 30.0, "hit": 14.0 / 30.0, "dmg": 0.7, "cooldown": 0.0, "first": 0.0, "after": 1.4, "near": 0.0, "far": 1.35, "forced": true},
]
## (how far it is thrown forward, tiles, from frame to frame; how far its jaws and then its fire reach before it, tiles, and to each side)
const LUNGE := [[23, 0.0], [26, 1.0]]
const JAWS := 1.15
const FIRE := [1.0, 2.9]
const HALF := 0.55
const BURNS := [26.0, 40.0]
var alight := false


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


## (`way`: which way round him; `go`: seconds of this rush left, or, under 0, of this stop)
func spawned(m) -> void:
	a1 = {"way": 1.0 if m.own_seed > 0.5 else -1.0, "far": 2.4 + m.own_seed * 1.7, "go": 0.4, "hit": false}


func tick(m, dt: float, dist: float, hero) -> bool:
	alight = false
	if m.state == "act" or act != null or not hero.alive:
		return false
	var los: bool = m.sees_hero(hero)
	var out: Vector2 = (m.world - hero.world) / maxf(0.01, dist)
	if los and m._cd <= 0.0:
		var behind: bool = m.face.dot(-out) < 0.1
		if dist <= 1.35 and behind:
			if Deal.book(m, float(ACTS[1]["hit"])):
				start_act(m, ACTS, 1, hero)
				return true
		elif dist >= 0.9 and dist <= 3.3 and float(a1["go"]) < 0.1 and may_burn(m, hero) and my_turn(m, 2, 0.6, 1.4):
			if Deal.book(m, float(ACTS[0]["hit"])):
				start_act(m, ACTS, 0, hero)
				return true
	a1["go"] = float(a1["go"]) - dt
	if float(a1["go"]) < -0.5 - m.own_seed * 0.35:
		a1["go"] = randf_range(0.45, 0.95)
		if randf() < 0.25:
			a1["way"] = -float(a1["way"])
	if dist > 5.0 or not los:
		gone_by(m, (toward(m, hero) + room(m, hero, 1.4, 1.7) * 0.8).normalized(), m.speed * m.slow() * m.rage(), dt, float(GAIT["pace"]))
	elif float(a1["go"]) > 0.0 or room(m, hero, 1.75, 1.7).length() > 0.8:
		var v := Vector2(-out.y, out.x) * float(a1["way"]) + out * clampf(((float(a1["far"]) if m._cd > 0.0 else 2.6) - dist) * 1.1, -1.3, 1.3) + room(m, hero, 1.75, 1.7)
		if not gone_by(m, v.normalized(), m.speed * m.slow() * m.rage(), dt, float(GAIT["pace"])):
			a1["way"] = -float(a1["way"])
	else:
		if mode != "stand":
			_to("stand")
		m.state = "chase"
		gt += dt
		m.face = m.face.slerp(-out, minf(1.0, dt * 7.0)).normalized()
	_show(m)
	return true


func start(m, _a: Dictionary, _hero) -> void:
	a1["hit"] = false
	if int(act["i"]) == 0:
		sound(m, "furnace_out", 0.18)
	else:
		ring(m, m.world, 1.45, float(ACTS[1]["hit"]))


func _line(m) -> Array:
	var l := left_of(m.face) * HALF
	var a: Vector2 = m.world + m.face * 0.3
	var b: Vector2 = m.world + m.face * (1.0 + FIRE[1])
	return [a + l, b + l * 1.3, b - l * 1.3, a - l]


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	var f0 := t0 * FPS
	var f1 := t1 * FPS
	if int(act["i"]) == 1:
		if crossed(t0, t1, 12.0 / FPS):
			sound(m, "swing", 0.6)
		if crossed(t0, t1, float(a["hit"])) and hero.world.distance_to(m.world) <= 1.45:
			lands(m, hero, float(a["dmg"]), hero.world - m.world, 0.8, 2.6)
		return
	# (its eyes on him till the light is past its shoulder; then it goes where he was)
	if f0 < 15.0 and hero.alive and hero.world.distance_to(m.world) > 0.1:
		m.face = m.face.slerp((hero.world - m.world).normalized(), 0.3).normalized()
	if crossed(t0, t1, 15.0 / FPS):
		shape(m, _line(m), 10.0 / FPS)
	alight = f1 > 24.0 and f0 < BURNS[1]
	var step := along(LUNGE, f1) - along(LUNGE, f0)
	if step > 0.0:
		slide(m, m.face * step, 0.24)
	if crossed(t0, t1, float(a["hit"])):
		sound(m, "atkBite", 0.8)
		sound(m, "fire", 0.4)
		var r := rel(m, hero)
		if r.x > -0.3 and r.x <= JAWS + 0.35 and absf(r.y) <= HALF:
			a1["hit"] = lands(m, hero, float(a["dmg"]), m.face, 0.9, 3.4)
	elif not a1["hit"] and f1 > BURNS[0] and f0 < BURNS[1]:
		var r := rel(m, hero)
		if r.x > 0.4 and r.x <= FIRE[1] and absf(r.y) <= HALF * (0.7 + 0.25 * r.x):
			a1["hit"] = lands(m, hero, 0.6, m.face, 0.3, 1.6)


func end(m, _a: Dictionary, _hero) -> void:
	alight = false
	a1["go"] = randf_range(0.6, 1.0)
	Deal.unbook(m)


func broken(m, a: Dictionary, hero) -> void:
	alight = false
	super.broken(m, a, hero)


func died(m) -> void:
	alight = false
	sound(m, "bug_death", 0.6)
