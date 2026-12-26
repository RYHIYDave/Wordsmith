## THE THIEF: it sits up on a troll's stone head, laughs as it takes aim, and throws what it has found: a hot coal, a skull, a fruit. It never comes near. A BLOW BRINGS IT DOWN OFF ITS SEAT, whatever
## the blow: arms and legs in the air, it sits there and holds its head a second and a half (easy), then it runs, and up again.
extends "res://scripts/junglefolk/folk.gd"

const GAIT := {"pace": 4.0, "cycle": 0.4, "setOff": 0.0, "halt": 0.0, "stopAt": 4.0, "slack": 1.0, "trueBack": true}
## (it lets go at 26 of 50 pictures; then it finds another behind its back)
const ACTS := [{"id": "jungle:throw", "clip": "attack", "long": 50.0 / 30.0, "hit": 26.0 / 30.0, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.3, "near": 0.0, "far": 8.5, "forced": true}]
const FAR := 8.5
## (seconds between two throws of one; so many throw at once, so long between two of them)
const WAITS := [1.8, 3.4]
const AT_ONCE := 2
const GAP := 0.55
## (in the air; how wide what lands strikes, tiles)
const FLIES := 0.78
const WIDE := 0.55
const FALLS := 0.36
const SITS := [1.2, 1.7]
## (its pictures by what it has in its hand)
const HAS := ["", "_coal", "_fruit"]


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


## (`how`: "sits", "falls", "dazed", "runs", "rises"; `t` how long; `high`: its seat's height over the floor, game dots; `seat`: the place on the floor under it)
func spawned(m) -> void:
	var high := float(m.a1_in.get("high", 0.0)) if m.a1_in is Dictionary else 0.0
	a1 = {"how": "sits" if high > 0.0 else "dazed", "t": 0.0, "high": high, "lift": high, "seat": m.world, "next": randf_range(0.5, WAITS[1]), "was": 99.0, "what": int(m.own_seed * 97.0) % 3, "down": SITS[0], "from": high}


func aloft(m) -> bool:
	return not m.dead and float(a1["lift"]) > 9.0


## (shadows.gd: nothing on the floor under one that sits up on a wall)
func shadowless(m) -> bool:
	return aloft(m)


## (sight.gd: from above the wall it sits on its foot is out of sight, and it is not)
func seen_by(m) -> bool:
	if aloft(m) and m.mgr.hero != null and m.mgr.hero.world.distance_to(m.world) < 15.0:
		return true
	var s = m.mgr.main.sight
	var i := int(m.world.y) * int(m.mgr.map.w) + int(m.world.x)
	return s == null or s.all or i >= 0 and i < s.visible_now.size() and s.visible_now[i] == 1


func lift(m) -> float:
	if m.dead:
		return float(a1["lift"]) * maxf(0.0, 1.0 - (m._dead_for / 0.3) ** 2)
	return float(a1["lift"])


func shown(m) -> Dictionary:
	var own := super.shown(m)
	if own.has("hide"):
		return own
	if m.dead:
		return at_frame(m, "die", m._dead_for)
	var has: String = HAS[int(a1["what"])]
	if m.state == "act":
		return at_frame(m, "attack" + has, float(act["t"])) if act != null else {}
	match str(a1["how"]):
		"sits":
			return at_frame(m, "idle" + has, m._anim_t + m.own_seed * 9.0, true)
		"falls":
			return at_frame(m, "fall", float(a1["t"]) * 0.9)
		"dazed":
			return at_frame(m, "reel", _struck) if _struck < long_of(m, "reel") and float(a1["t"]) > 0.1 else at_frame(m, "dazed", float(a1["t"]), true)
		"rises":
			return at_frame(m, "rise", float(a1["t"]))
	return at_frame(m, "walk", gt, true)


func _how(now: String) -> void:
	a1["how"] = now
	a1["t"] = 0.0
	a1["from"] = a1["lift"]


## Down it comes.
func _off(m) -> void:
	if act != null:
		act = null
		m.mgr.perils.drop(m, ["warn"])
	m.state = "chase"
	_how("falls")
	a1["down"] = randf_range(SITS[0], SITS[1])
	voice(m, "jun_mon_fall", 1.0, 0.25)


## (the first blow never kills it up there: it comes down)
func life_floor(m) -> float:
	return 1.0 if float(a1["high"]) > 0.0 and float(a1["lift"]) > float(a1["high"]) * 0.6 and str(a1["how"]) != "rises" else 0.0


func tick(m, dt: float, dist: float, hero) -> bool:
	var fresh: bool = _struck < float(a1["was"]) and _struck < 0.12
	a1["was"] = _struck
	if fresh and float(a1["lift"]) > 4.0 and str(a1["how"]) != "falls":
		_off(m)
	if m.state == "act":
		return false
	m.state = "chase"
	a1["t"] = float(a1["t"]) + dt
	var t: float = a1["t"]
	match str(a1["how"]):
		"sits":
			a1["lift"] = a1["high"]
			if dist > 0.1:
				m.face = turned(m.face, hero.world - m.world, dt * 7.0)
			a1["next"] = float(a1["next"]) - dt * m.rage()
			if float(a1["next"]) <= 0.0 and hero.alive and dist <= FAR and m.sees_hero(hero) and my_turn(m, AT_ONCE, GAP, 0.9):
				m.face = (hero.world - m.world).normalized() if dist > 0.1 else m.face
				start_act(m, ACTS, 0, hero)
		"falls":
			a1["lift"] = float(a1["from"]) * maxf(0.0, 1.0 - (t / FALLS) ** 2)
			went(m, m.face * 0.9 * dt, 0.2)
			if t >= FALLS:
				a1["lift"] = 0.0
				leaves(m, m.world, 10, 34.0)
				_how("dazed")
		"dazed":
			if t > float(a1["down"]):
				_how("runs")
		"runs":
			_run(m, dt, dist, hero)
		"rises":
			var k := clampf((t - 0.1) / 0.36, 0.0, 1.0)
			a1["lift"] = float(a1["high"]) * (1.0 - (1.0 - k) * (1.0 - k))
			if t >= long_of(m, "rise"):
				a1["lift"] = a1["high"]
				a1["next"] = randf_range(0.7, WAITS[1])
				_how("sits")
	return true


## To the foot of its seat, never by him; with no seat of its own it only keeps away.
func _run(m, dt: float, dist: float, hero) -> void:
	var on: Vector2 = (m.world - hero.world) / maxf(dist, 0.01)
	var home: Vector2 = a1["seat"]
	var to: Vector2 = home - m.world
	var way := on
	if float(a1["high"]) > 0.0 and home.distance_to(hero.world) > 1.5:
		if to.length() < 0.3:
			m.world = home
			_how("rises")
			return
		way = to.normalized() if m.mgr.clear(m.world.x + to.normalized().x * 0.5, m.world.y + to.normalized().y * 0.5, 0.2) else to.normalized().rotated(0.9)
	elif dist > 4.5:
		way = Vector2(-on.y, on.x)
	if dist < 1.6:
		way = (way + on * 1.4).normalized()
	m.face = turned(m.face, way, dt * 12.0)
	var sp: float = m.speed * m.slow()
	gt += dt * sp / float(GAIT["pace"])
	if not went(m, m.face * sp * dt, 0.2):
		m.face = m.face.rotated(1.3 if m.own_seed < 0.5 else -1.3)


func start(m, _a: Dictionary, _hero) -> void:
	voice(m, "jun_mon_laugh", 0.9, 3.0)


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	a1["lift"] = a1["high"]
	var hit: float = a["hit"]
	if t1 < hit - 0.2 and hero.alive:
		m.face = turned(m.face, hero.world - m.world, 0.2)
	if crossed(t0, t1, hit - 0.16):
		voice(m, "jun_mon_throw", 0.9, 0.2)
	if crossed(t0, t1, hit):
		# (where he is going to be, half of it: who keeps running is not hit, who dances on the spot is)
		var at: Vector2 = hero.world + going(hero) * FLIES * randf_range(0.2, 0.75)
		if not is_open(m, at):
			at = hero.world
		m.mgr.perils.warn(at.x, at.y, WIDE, FLIES, m._roll() * float(a["dmg"]), m)
		var q: Array = info()["jungle_monkey"]["hand"]["attack"][side_of(m)][25]
		peril(m, "jungle:throw", at, {"dur": FLIES + 0.75, "hit": FLIES, "a": Iso.to_screen(m.world.x, m.world.y).x + q[0], "b": Iso.to_screen(m.world.x, m.world.y).y - m._lift + q[1], "c": float(a1["what"]), "d": randf() * 100.0})


func end(m, _a: Dictionary, _hero) -> void:
	a1["next"] = randf_range(WAITS[0], WAITS[1])
	_how("sits" if float(a1["lift"]) > 4.0 else "dazed")


func broken(m, _a: Dictionary, _hero) -> void:
	if float(a1["lift"]) > 4.0:
		_off(m)


func died(m) -> void:
	leaves(m, m.world, 8, 30.0)
	voice(m, "jun_mon_die", 1.0, 0.2)


func rings(_m, _dmg: float, _crit: bool) -> void:
	pass
