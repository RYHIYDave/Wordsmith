## THE BEETLE GRUBS: UNDERFOOT. A grub goes under the sand, a heap running along with a ring or two of its back in it, and NOTHING REACHES IT
## THERE; it does not follow him, it goes to where he is ABOUT TO BE. There the heap swells and is still a beat (the warning), it bursts up
## with its jaws flung wide, and comes down on him with all its body. Then it is up, slow and soft, for a second and more: the time to tread
## on it; and it goes under again.
extends "res://scripts/dunefolk/folk.gd"

const GAIT := {"pace": 2.4, "cycle": 1.0 / 30.0, "setOff": 0.0, "halt": 0.0, "stopAt": 1.0, "slack": 0.2, "trueBack": true}
const ACTS := [
	{"id": "dune_grub:bite", "clip": "attack", "long": 52.0 / 30.0, "hit": 28.0 / 30.0, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.4, "near": 0.0, "far": 1.7, "forced": true},
]
## (the frame it breaks the sand; how far before it its jaws shut)
const UP_AT := 18.0
const JAWS := 1.3
const BITE := 0.75
const STAYS := [1.3, 2.0]


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


## (`up`: seconds it is still to stay up; less than 0, it is under)
func spawned(m) -> void:
	a1 = {"up": -1.0, "off": Vector2.from_angle(m.own_seed * TAU) * 0.7}


func under(m) -> bool:
	if m.dead:
		return false
	if m.state == "act" and act != null:
		return float(act["t"]) * FPS < UP_AT
	return float(a1["up"]) < 0.0


func reachable(m) -> bool:
	return not under(m)


## (asleep, and held where its pack waits: a heap in the sand, its rings turning over slowly)
func shown(m) -> Dictionary:
	var its := super.shown(m)
	if not its.is_empty():
		return its
	if m.held_in and m.pop < 0.0:
		# (its pack bursting up round him, desert.gd _rise: it comes up whole, and stays up a while)
		a1["up"] = 1.2 + m.own_seed
		return {"list": "idle", "i": 0}
	if m.dead or not under(m) or m.state == "act" or mode == "walk":
		return {}
	return {"list": "walk", "i": floori(m._anim_t * 7.0 + m.own_seed * 18.0) % m.art.count(0, "walk")}


func tick(m, dt: float, dist: float, hero) -> bool:
	if m.state == "act" or act != null:
		return false
	m.state = "chase"
	if float(a1["up"]) >= 0.0:
		# UP: it stands and gapes at him; then under again
		a1["up"] = float(a1["up"]) - dt
		if mode != "stand":
			_to("stand")
		gt += dt
		if dist > 0.01:
			m.face = (hero.world - m.world) / dist
		if float(a1["up"]) < 0.0:
			puff(m, m.world, 18.0)
			sound(m, "step_gravel", 0.5)
		_show(m)
		return true
	if not hero.alive:
		return false
	var los: bool = m.sees_hero(hero)
	# WHERE HE WILL BE, by the time it is there and up
	var v := going(hero)
	var spot: Vector2 = hero.world + v * clampf(dist / m.speed * 0.5 + 0.55, 0.55, 1.3) + a1["off"] * clampf(dist * 0.3, 0.0, 1.0)
	if los and m._cd <= 0.0 and m.world.distance_to(spot) <= float(ACTS[0]["far"]) and dist <= 3.2 and my_turn(m, 2, 0.45, 1.05):
		start_act(m, ACTS, 0, hero)
		var to: Vector2 = hero.world + v * 0.8 - m.world
		if to.length() > 0.05:
			m.face = to.normalized()
		return true
	var to_spot: Vector2 = spot - m.world
	var way: Vector2 = to_spot.normalized() if los and dist < 7.0 else m.mgr.flow_dir(m.world)
	if to_spot.length() < 0.35 and los:
		# (there before him: it waits under the sand)
		way = Vector2.ZERO
	gone_by(m, way, m.speed * m.slow() * m.rage(), dt, float(GAIT["pace"]))
	_show(m)
	return true


func acting(m, a: Dictionary, t0: float, t1: float, dt: float, hero) -> void:
	if t0 * FPS < UP_AT - 1.0 and hero.alive:
		# (still under: the heap creeps on with where he will be when its jaws shut; once it breaks the sand it goes for that place)
		var to: Vector2 = hero.world + going(hero) * (float(a["hit"]) - t1) - m.world
		if to.length() > 0.05:
			m.face = to.normalized()
		var off := to.length() - JAWS * 0.8
		if absf(off) > 0.1:
			slide(m, m.face * clampf(off, -1.0, 1.0) * m.speed * m.slow() * dt)
	if crossed(t0, t1, 1.0 / FPS):
		sound(m, "step_gravel", 0.6)
	if crossed(t0, t1, UP_AT / FPS):
		puff(m, m.world, 24.0)
		sound(m, "ledge_crumble", 0.35)
	if crossed(t0, t1, float(a["hit"])):
		sound(m, "atkBite", 0.5)
		var at: Vector2 = m.world + m.face * JAWS
		if hero.world.distance_to(at) <= BITE or hero.world.distance_to(m.world + m.face * 0.6) <= BITE * 0.8:
			hit_hero(m, hero, a, m.face, 0.2, 2.5)


func end(_m, _a: Dictionary, _hero) -> void:
	a1["up"] = randf_range(STAYS[0], STAYS[1])


## (stopped while it was up: up it stays a while)
func broken(_m, a: Dictionary, _hero) -> void:
	a1["up"] = 1.2 if act == null or float(a["hit"]) > 0.0 else -1.0


## TRODDEN FLAT: that has to feel good.
func died(m) -> void:
	super.died(m)
	puff(m, m.world, 30.0)
	sound(m, "leech_death", 0.8)
	if m.mgr.hero != null:
		m.mgr.hero.kick(2.6)
