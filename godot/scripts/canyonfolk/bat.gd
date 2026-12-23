## THE BROWN BATS: ONE RIBBON. They hang in a row under a ledge (canyon.gd holds them there), drop, and from then on the whole pack is one thing:
## a ribbon of bats that streams along the canyon past him at the height of his head, one behind another, turns beyond him, and comes back.
## As each goes by, if it is its turn, it SPITS SAND: a gob whose place is marked on the floor; on him it bursts, and grit is over the
## screen a second, thick at its edges, thin in the middle (grit.gd). They never bite, and never stop to be hit.
##   THE SPIT (list `attack`, 24 frames, on the wing): its head back, its cheeks full from 0.1 s; it leaves at 0.37 s.
extends "res://scripts/dunefolk/folk.gd"

const GAIT := {"pace": 5.4, "cycle": 0.5, "setOff": 0.0, "halt": 0.0, "stopAt": 2.0, "slack": 0.5, "trueBack": true}
const ACTS := [
	{"id": "canyon_bat:spit", "clip": "attack", "long": 24.0 / 30.0, "hit": 11.0 / 30.0, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 2.6, "near": 1.2, "far": 4.4, "forced": true},
]
## (the ribbon: how far beyond him it runs either way, tiles; from one bat to the next; how far it winds to each side)
const RUN := 6.5
const APART := 0.62
const WINDS := 0.85
const GOB := 0.42
## (each pack's ribbon: which way it runs, since when, how far to his side)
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


## The pack's ribbon now: a new one, the longest way there is past him and not the way it came, once the last of them is by.
func _ribbon(m, hero) -> Dictionary:
	var key := "%d:%d" % [m.mgr.get_instance_id(), m.pack_id]
	var now := float(m.mgr.perils._clock)
	var all: Array = m.mgr.list.filter(func(o): return is_instance_valid(o) and not o.dead and o.kind == m.kind and o.pack_id == m.pack_id and not o.held_in)
	var R: Dictionary = _ribbons.get(key, {})
	if R.is_empty() or now < float(R["at"]) or (now - float(R["at"])) * float(R["fast"]) > float(R["back"]) + float(R["on"]) + APART * all.size() + 1.0:
		var best := Vector2.RIGHT
		var most := -1.0
		var c := Vector2.ZERO
		for o in all:
			c += o.world / all.size()
		for i in 24:
			var d := Vector2.from_angle(i * TAU / 24.0)
			var v := minf(open_way(m, hero.world, d, RUN), open_way(m, hero.world, -d, RUN)) * 2.0 + open_way(m, hero.world, d, RUN) * 0.5
			# (from where they are, on through)
			v += 2.5 * (hero.world - c).normalized().dot(d) + randf() * 0.6
			if v > most:
				most = v
				best = d
		R = {"at": now, "way": best, "back": minf(RUN, maxf(2.0, open_way(m, hero.world, -best, RUN))), "on": open_way(m, hero.world, best, RUN), "mid": hero.world, "side": randf_range(-0.7, 0.7), "fast": m.speed, "no": int(R.get("no", 0)) + 1, "seed": randf() * TAU}
		# (who flies where in it: as near the head of it as it is far along already)
		all.sort_custom(func(a, b): return a.world.dot(best) > b.world.dot(best))
		R["row"] = all.map(func(o): return o.get_instance_id())
		_ribbons[key] = R
	return R


func _fly(m, dt: float, hero) -> void:
	var R := _ribbon(m, hero)
	var i: int = maxi(0, (R["row"] as Array).find(m.get_instance_id()))
	var s := (float(m.mgr.perils._clock) - float(R["at"])) * float(R["fast"]) - float(R["back"]) - i * APART
	s = clampf(s, -float(R["back"]), float(R["on"]))
	# (it follows him a little: it bends to where he goes)
	R["mid"] = (R["mid"] as Vector2).lerp(hero.world, minf(1.0, dt * 0.25 / maxf(1.0, (R["row"] as Array).size() * 0.2)))
	var side: Vector2 = left_of(R["way"])
	var to: Vector2 = R["mid"] + R["way"] * s + side * (float(R["side"]) + WINDS * sin(s * 0.75 + float(R["seed"])))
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
	if m._cd <= 0.0 and dist >= float(ACTS[0]["near"]) and dist <= float(ACTS[0]["far"]) and m.sees_hero(hero) and my_turn(m, 2, 0.5, 0.4):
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
