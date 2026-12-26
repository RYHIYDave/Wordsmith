## THE WRECK GULLS: THEY CIRCLE, AND ONE IS A STONE. They sit on the ribs and the mast heads till he comes. Up there they go round him; one hangs, wings high, and screams (the warning: it is his turn), folds,
## and falls on where he stands; at the last it is broad again and gone up. STRUCK IN THE AIR IT TUMBLES DOWN and for two seconds and more is a bird on one leg, hopping, one wing hanging: easy.
extends "res://scripts/shorefolk/folk.gd"

const GAIT := {"pace": 1.2, "cycle": 1.6, "setOff": 0.0, "halt": 0.0, "stopAt": 2.6, "slack": 0.6, "trueBack": true}
const ACTS := [{"id": "shore:stoop", "clip": "attack", "long": 44.0 / 30.0, "hit": 24.0 / 30.0, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.4, "near": 0.6, "far": 5.2, "forced": true}]
## (how high it circles, game dots over what its pictures hold it up; how far from him; how long between two of its stoops)
const HIGH := 27.0
const RING := 3.3
const WAITS := [1.6, 3.2]
const TAKES := 0.9
## (the stoop: it hangs till, it is down at; its beak is so far before it, and reaches so wide)
const HANGS := 13.0 / 30.0
const BEAK := 0.55
const WIDE := 0.6
const DOWN := [2.2, 3.0]


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


## (`how`: "sits", "up" (rising), "flies", "falls", "hops"; `t` how long; `lift` how high over its pictures' own height)
func spawned(m) -> void:
	var perch := 0.0
	if m.a1_in is Dictionary:
		perch = float(m.a1_in.get("perch", 0.0))
	a1 = {"how": "sits", "t": 0.0, "lift": perch, "from": perch, "next": randf_range(WAITS[0], WAITS[1]) * 0.6, "spin": 1 if m.own_seed < 0.5 else -1, "down": 0.0, "was": 99.0}


func aloft(m) -> bool:
	return not m.dead and (float(a1["lift"]) > 9.0 or str(a1["how"]) in ["flies", "falls"])


func lift(m) -> float:
	if m.dead:
		# (it falls out of the air as its end plays)
		return float(a1["lift"]) * maxf(0.0, 1.0 - (m._dead_for / (14.0 / FPS)) ** 2) if not bool(a1.get("low", false)) else 0.0
	return float(a1["lift"])


func shown(m) -> Dictionary:
	super.shown(m)
	if m.dead:
		# (down already, its end begins on the ground)
		return at_frame(m, "die", m._dead_for + (14.0 / FPS if bool(a1.get("low", false)) else 0.0))
	match str(a1["how"]):
		"sits":
			return at_frame(m, "idle", m._anim_t + m.own_seed * 9.0, true)
		"up":
			return at_frame(m, "rise", float(a1["t"]))
		"falls":
			return at_frame(m, "tumble", float(a1["t"]), true)
		"hops":
			return at_frame(m, "reel", _struck) if _struck < long_of(m, "reel") else at_frame(m, "hop", float(a1["t"]), true)
	return {} if m.state == "act" else at_frame(m, "walk", gt, true)


func _how(now: String) -> void:
	a1["how"] = now
	a1["t"] = 0.0
	a1["from"] = a1["lift"]


func tick(m, dt: float, dist: float, hero) -> bool:
	var fresh: bool = _struck < float(a1["was"]) and _struck < 0.1
	a1["was"] = _struck
	# STRUCK UP THERE: down it comes, whatever it was about
	if fresh and str(a1["how"]) == "flies":
		if act != null:
			act = null
			m.mgr.perils.drop(m, ["warn"])
		m.state = "chase"
		_how("falls")
		feathers(m, m.world, 7, 60.0)
		return true
	if m.state == "act":
		return false
	m.state = "chase"
	a1["t"] = float(a1["t"]) + dt
	var t: float = a1["t"]
	match str(a1["how"]):
		"sits":
			if t > 0.15 + 0.5 * m.own_seed:
				_how("up")
				voice(m, "moor_gull_up", 1.0, 0.5)
			return true
		"up":
			a1["lift"] = lerpf(float(a1["from"]), HIGH, smooth(clampf((t - 0.15) / TAKES, 0.0, 1.0)))
			if t < long_of(m, "rise"):
				return true
			if t >= TAKES + 0.15:
				_how("flies")
				gt = 0.0
			else:
				# (its pictures' end: it flies on up)
				a1["how"] = "up"
				gt += dt
				_round(m, dt, dist, hero)
				return true
		"falls":
			a1["lift"] = float(a1["from"]) * maxf(0.0, 1.0 - (t / 0.5) ** 2)
			went(m, m.face * 1.2 * dt, 0.2, true)
			if t >= 0.5:
				a1["lift"] = 0.0
				a1["down"] = randf_range(DOWN[0], DOWN[1])
				_how("hops")
				feathers(m, m.world, 5, 10.0)
				puff(m, m.world, 9.0)
				sound(m, "moor_step", 1.0)
			return true
		"hops":
			# (away from him, a little, one hop at a time)
			if dist > 0.01:
				m.face = turned(m.face, m.world - hero.world, dt * 5.0)
			if posmod(floori(t * FPS), 18) >= 5 and _struck > 0.25:
				went(m, m.face * 1.7 * m.slow() * dt, 0.2)
			if t > float(a1["down"]):
				_how("up")
				voice(m, "moor_gull_up", 1.0, 0.5)
			return true
	_round(m, dt, dist, hero)
	a1["next"] = float(a1["next"]) - dt
	if float(a1["next"]) <= 0.0 and hero.alive and dist <= float(ACTS[0]["far"]) and m.sees_hero(hero) and my_turn(m, 2, 0.55, 0.8):
		start_act(m, ACTS, 0, hero)
	return true


## Round him, a point a little further on along its ring; straight at him from far off.
func _round(m, dt: float, dist: float, hero) -> void:
	gt += dt
	a1["lift"] = move_toward(float(a1["lift"]), HIGH, dt * 40.0) if str(a1["how"]) == "flies" else a1["lift"]
	var o: Vector2 = m.world - hero.world
	var v := -o / maxf(dist, 0.01)
	if dist < RING + 2.5:
		v = (hero.world + Vector2.from_angle(o.angle() + int(a1["spin"]) * 0.5) * (RING + 0.5 * m.own_seed) - m.world).normalized()
	var was: Vector2 = m.world
	m.world += v * m.speed * m.slow() * dt * (1.0 if m.mgr.clear(m.world.x + v.x * 0.2, m.world.y + v.y * 0.2, 0.1, true) else 0.0)
	if m.world == was:
		a1["spin"] = -int(a1["spin"])
	else:
		m.face = turned(m.face, v, dt * 6.0)


func start(m, a: Dictionary, hero) -> void:
	a1["from"] = m.world
	a1["at"] = hero.world
	a1["high"] = a1["lift"]
	# (one hoarse cry of the whole flock, never two within three seconds)
	voice(m, "moor_gull_cry", 1.0, 3.0)
	# (where it will strike: the game's red field, small)
	m.mgr.perils.warn(hero.world.x, hero.world.y, WIDE, float(a["hit"]), m._roll() * float(a["dmg"]), m)


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	var hit: float = a["hit"]
	if t1 < HANGS:
		return
	# (air, and the snatch a third of a second after)
	if crossed(t0, t1, maxf(HANGS, hit - 0.33)):
		voice(m, "moor_gull_stoop", 1.0, 0.12)
	var at: Vector2 = a1["at"]
	var from: Vector2 = a1["from"]
	var land := at - (at - from).normalized() * BEAK if at.distance_to(from) > 0.05 else at
	if t1 <= hit:
		var k := ((t1 - HANGS) / (hit - HANGS)) ** 1.6
		m.world = from.lerp(land, k)
		a1["lift"] = lerpf(float(a1["high"]), -14.0, k)
	else:
		var k2 := clampf((t1 - hit) / (float(a["long"]) - hit), 0.0, 1.0)
		went(m, m.face * 3.2 * (1.0 - 0.6 * k2) * (t1 - t0), 0.2, true)
		a1["lift"] = lerpf(-14.0, HIGH, smooth(k2))
	if crossed(t0, t1, hit):
		if hero.world.distance_to(at) <= WIDE:
			# (its harm is the red field's)
			if open_to(hero):
				hero.knock(m.face, 0.2)
				hero.kick(2.0)
		else:
			puff(m, at, 12.0)
		feathers(m, at, 2, 14.0)


func end(_m, _a: Dictionary, _hero) -> void:
	a1["next"] = randf_range(WAITS[0], WAITS[1])
	a1["lift"] = HIGH
	a1["from"] = HIGH


func broken(m, _a: Dictionary, _hero) -> void:
	m.mgr.perils.drop(m, ["warn"])
	if str(a1["how"]) == "flies":
		a1["from"] = a1["lift"]
		_how("falls")


func died(m) -> void:
	m.mgr.perils.drop(m, ["warn"])
	a1["low"] = float(a1["lift"]) < 8.0
	feathers(m, m.world, 9, 20.0 + 2.0 * float(a1["lift"]))
	voice(m, "moor_gull_die", 1.0, 0.16)


func rings(m, _dmg: float, _crit: bool) -> void:
	feathers(m, m.world, 2, 14.0 + 2.0 * float(a1["lift"]))
