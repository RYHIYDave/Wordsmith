## THE BROWN BATS: ONE RIBBON. They hang in a row under a ledge (canyon.gd holds them there), drop, and from then on the whole pack is one thing:
## a ribbon of bats that streams along the canyon past him at the height of his head, one behind another, turns beyond him, and comes back:
## a long figure of eight laid along the canyon, that crosses itself where he stands.
## As each goes by, if it is its turn, it SPITS SAND: a gob whose place is marked on the floor; on him it bursts, and grit is over the
## screen a second, thick at its edges, thin in the middle (grit.gd). They never bite, and never stop to be hit.
##   THE SPIT (list `attack`, 24 frames, on the wing): its head back, its cheeks full from 0.1 s; it leaves at 0.37 s.
extends "res://scripts/dunefolk/folk.gd"

const GAIT := {"pace": 5.4, "cycle": 0.5, "setOff": 0.0, "halt": 0.0, "stopAt": 2.0, "slack": 0.5, "trueBack": true}
const ACTS := [
	{"id": "canyon_bat:spit", "clip": "attack", "long": 24.0 / 30.0, "hit": 11.0 / 30.0, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 2.6, "near": 1.2, "far": 4.4, "forced": true},
]
## (the ribbon: how far beyond him it runs either way, tiles; from one bat to the next; how far it swings to each side)
const RUN := 5.4
const APART := 0.62
const WINDS := 1.0
const GOB := 0.42
## (each pack's ribbon: which way it runs, how far, how far round it is, and who flies where in it)
static var _ribbons := {}


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


func spawned(_m) -> void:
	a1 = {"pass": -1, "bob": randf() * TAU, "no": -1}


func aloft(m) -> bool:
	return not m.dead


func lift(m) -> float:
	return 0.0 if m.dead or m.held_in else 3.0 + 2.5 * sin(m._anim_t * 5.0 + float(a1["bob"]))


## (hung in the dark: head down; let go: flying)
func shown(m) -> Dictionary:
	var its := super.shown(m)
	if not its.is_empty() or m.dead:
		return its
	if m.held_in:
		a1["fell"] = a1.get("was", m.pop) > m.pop + 0.01 or a1.get("fell", false)
		a1["was"] = m.pop
		if bool(a1["fell"]) and m.pop < float(a1["was"]) + 40.0 and m.pop < 80.0:
			return {"list": "walk", "i": floori(m._anim_t * 30.0) % m.art.count(0, "walk")}
		return {"list": "idle", "i": floori(m._anim_t * 30.0 + m.own_seed * 90.0) % m.art.count(0, "idle")}
	return {} if m.state != "sleep" else {"list": "walk", "i": floori(m._anim_t * 30.0) % m.art.count(0, "walk")}


## How far one can fly from `at` the way `d`, tiles, `most` at most.
static func open_way(m, at: Vector2, d: Vector2, most: float) -> float:
	var l := 0.0
	while l < most and m.mgr.clear(at.x + d.x * (l + 0.5), at.y + d.y * (l + 0.5), 0.2, true):
		l += 0.5
	return l


## The pack's ribbon now, moved on once a frame: along the longest way there is through where he stands.
func _ribbon(m, hero, dt: float) -> Dictionary:
	var key := "%d:%d" % [m.mgr.get_instance_id(), m.pack_id]
	var now := Engine.get_process_frames()
	var R: Dictionary = _ribbons.get(key, {})
	if not R.is_empty() and int(R["f"]) == now:
		return R
	var fresh: bool = R.is_empty() or now - int(R["f"]) > 30
	if fresh:
		R = {"row": [], "mid": hero.world, "way": Vector2.ZERO, "run": 2.0, "at": 0.0, "look": 0.0}
		_ribbons[key] = R
	R["f"] = now
	R["mid"] = (R["mid"] as Vector2).lerp(hero.world, minf(1.0, dt * 3.0))
	R["look"] = float(R["look"]) - dt
	if float(R["look"]) <= 0.0:
		R["look"] = 0.7
		var best := Vector2.RIGHT
		var most := -1.0
		for i in 16:
			var d := Vector2.from_angle(i * PI / 16.0)
			var v := minf(open_way(m, hero.world, d, RUN), RUN) + minf(open_way(m, hero.world, -d, RUN), RUN) + (0.8 * absf(d.dot(R["way"])))
			if v > most:
				most = v
				best = d
		if best.dot(R["way"]) < 0.0:
			best = -best
		R["to"] = best
		R["on"] = maxf(1.6, open_way(m, hero.world, best, RUN))
		R["back"] = maxf(1.6, open_way(m, hero.world, -best, RUN))
		if fresh:
			R["way"] = best
	R["way"] = (R["way"] as Vector2).slerp(R["to"], minf(1.0, dt * 1.6)).normalized()
	R["run"] = lerpf(float(R["run"]), (float(R["on"]) + float(R["back"])) * 0.5, minf(1.0, dt * 2.0))
	R["at"] = float(R["at"]) + dt * m.speed / (float(R["run"]) * 1.12)
	for o in m.mgr.list:
		if is_instance_valid(o) and not o.dead and o.kind == m.kind and o.pack_id == m.pack_id and not o.held_in and not (R["row"] as Array).has(o):
			(R["row"] as Array).append(o)
	# (one of it fallen, those behind close up)
	R["row"] = (R["row"] as Array).filter(func(o): return is_instance_valid(o) and not o.dead)
	return R


func _fly(m, dt: float, hero) -> void:
	var R := _ribbon(m, hero, dt)
	var i: int = maxi(0, (R["row"] as Array).find(m))
	# (each takes up its own place in it by and by: one behind another, whoever falls out)
	a1["place"] = lerpf(float(a1.get("place", i)), float(i), minf(1.0, dt * 2.0))
	var k := float(R["at"]) - float(a1["place"]) * APART / (float(R["run"]) * 1.12)
	var far := sin(k)
	var to: Vector2 = R["mid"] + R["way"] * far * (float(R["on"]) if far > 0.0 else float(R["back"])) + left_of(R["way"]) * WINDS * sin(k * 2.0)
	var d: Vector2 = to - m.world
	var fast := minf(d.length() / maxf(dt, 0.001), m.speed * (1.0 + clampf(d.length() * 0.35, 0.0, 0.9)) * m.slow())
	if d.length() > 0.02:
		slide(m, d.normalized() * fast * dt, 0.2, true)
		if m.state != "act":
			m.face = m.face.slerp(d.normalized(), minf(1.0, dt * 14.0)).normalized() if m.face.dot(d) > -0.95 * d.length() else d.normalized()


func tick(m, dt: float, dist: float, hero) -> bool:
	if m.state == "act" or act != null or not hero.alive:
		return false
	m.state = "chase"
	if mode != "walk":
		_to("walk")
	gt += dt
	_fly(m, dt, hero)
	if m._cd <= 0.0 and dist >= float(ACTS[0]["near"]) and dist <= float(ACTS[0]["far"]) and m.sees_hero(hero) and my_turn(m, 2, 0.9, 0.4):
		start_act(m, ACTS, 0, hero)
		return true
	_show(m)
	return true


func start(m, _a: Dictionary, _hero) -> void:
	sound(m, "bat_aggro", 0.35)


func acting(m, a: Dictionary, t0: float, t1: float, dt: float, hero) -> void:
	_fly(m, dt, hero)
	if t0 < float(a["hit"]) and hero.alive:
		var to: Vector2 = hero.world - m.world
		if to.length() > 0.05:
			m.face = to.normalized()
	if crossed(t0, t1, float(a["hit"])):
		sound(m, "atkLeech", 0.4)
		var from: Vector2 = m.world + m.face * 0.25
		var at: Vector2 = hero.world + going(hero) * GOB * 0.6
		at = from + (at - from).limit_length(5.0)
		peril(m, "canyon:gob", at, {"a": from.x, "b": from.y, "c": 31.0 + lift(m) * 2.0, "hit": GOB, "dur": GOB + 0.6, "d": randf() * 100.0, "roll": m._roll() * float(a["dmg"])})
