## THE CURSED GUARDS: FOUR MEN, ONE BODY. They come abreast, in step, shields edge to edge, and turn slowly, as a wall turns. Near him they stop:
## STAMP, STAMP, and the four spears go through together, the band before them marked from the first stamp. A blow from the front mostly stops
## in the shield; from the side, from behind, or while their spears are out, it goes in whole. When one falls the others CLOSE THE LINE.
##   There is nobody in the armour: it falls empty. And one in three, once, may pull himself together: his heap glows; strike it, or he rises
## after four seconds, crooked, and finds his place in the line again.
extends "res://scripts/townfolk/town.gd"

const GAIT := {"pace": 2.1, "cycle": 24.0 / 30.0, "setOff": 0.0, "halt": 0.0, "stopAt": 2.4, "slack": 0.2, "trueBack": true}
const ACTS := [
	{"id": "town_guard:drill", "clip": "attack", "long": 50.0 / 30.0, "hit": 27.0 / 30.0, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.9, "near": 0.0, "far": 3.0, "forced": true},
]
const APART := 0.98
const REACH := [0.2, 2.75]
const TURNS := 1.5
## (a blow from the front: how much of it goes in, and how far round is the front)
const FRONT := 0.35
const ARC := 62.0
const HEAP := 4.0
const RISES := 46.0 / 30.0


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


## (`sq`: his four; `heap`: seconds since he fell apart, -1 whole; `rise`: seconds since he began to rise; `bent`: he has; `block`: since a
## blow stopped in his shield)
func spawned(_m) -> void:
	a1 = {"sq": null, "heap": -1.0, "rise": -1.0, "bent": false, "block": 9.0, "last": -1.0}


func _up(o) -> bool:
	return is_instance_valid(o) and not o.dead and float(o.h2.a1["heap"]) < 0.0


## THE FOURS of his pack, made when the first of them is up.
func _fall_in(m) -> void:
	var L: Array = m.mgr.list.filter(func(o): return is_instance_valid(o) and not o.dead and o.kind == m.kind and o.pack_id == m.pack_id and o.h2.a1["sq"] == null)
	L.sort_custom(func(a, b): return a.id < b.id)
	while not L.is_empty():
		var first = L[0]
		L.sort_custom(func(a, b): return a.world.distance_squared_to(first.world) < b.world.distance_squared_to(first.world))
		var four: Array = L.slice(0, 4)
		L = L.slice(4)
		var c := Vector2.ZERO
		for o in four:
			c += o.world / four.size()
		var sq := {"men": four, "c": c, "f": m.face, "gt": 0.0, "go": false, "cd": randf_range(0.3, 1.0), "seen": -1, "wait": 0.0, "drill": -1.0, "lead": -1}
		for o in four:
			o.h2.a1["sq"] = sq


## One step of the four together, made by whichever of them is stepped first in a frame.
func _march(m, sq: Dictionary, dt: float, hero) -> void:
	var now := Engine.get_process_frames()
	if int(sq["seen"]) == now:
		return
	sq["seen"] = now
	sq["men"] = (sq["men"] as Array).filter(func(o): return is_instance_valid(o) and not o.dead)
	var up: Array = (sq["men"] as Array).filter(func(o): return _up(o))
	if up.is_empty():
		return
	sq["cd"] = float(sq["cd"]) - dt
	if float(sq["drill"]) >= 0.0:
		sq["drill"] = float(sq["drill"]) + dt
		if float(sq["drill"]) > 50.0 / FPS or not up.any(func(o): return o.state == "act"):
			sq["drill"] = -1.0
			sq["cd"] = randf_range(1.0, 1.7)
		return
	sq["lead"] = up[0].id
	var c: Vector2 = sq["c"]
	var mean := Vector2.ZERO
	var off := 0.0
	for i in up.size():
		mean += up[i].world / up.size()
		off = maxf(off, up[i].world.distance_to(_slot(sq, i, up.size())))
	# (held up by a wall, the line waits for its men)
	c = c.lerp(mean, minf(1.0, dt * (0.6 if off < 1.0 else 2.5)))
	var to: Vector2 = hero.world - c
	var d := to.length()
	var los: bool = m.mgr.sees(c, hero.world) and hero.alive
	# (ONE FOUR BEFORE HIM: the next to come takes another side of him; the others stand off, on other sides)
	var goal: Vector2 = hero.world
	var first = null
	var nth := 0
	for o in m.mgr.list:
		if is_instance_valid(o) and not o.dead and o.kind == m.kind and o.h2.a1["sq"] != null and not is_same(o.h2.a1["sq"], sq) and int(o.h2.a1["sq"]["lead"]) == o.id:
			var b: float = (o.h2.a1["sq"]["c"] as Vector2).distance_to(hero.world)
			if b < d and b < 6.0:
				nth += 1
				if first == null or b < (first["c"] as Vector2).distance_to(hero.world):
					first = o.h2.a1["sq"]
	if first != null and d < 9.0:
		var side: Vector2 = ((first["c"] as Vector2) - hero.world).normalized()
		var turn: float = [0.0, 1.75, -1.75, PI][mini(nth, 3)]
		if nth == 1 and side.rotated(turn).dot(-to) < side.rotated(-turn).dot(-to):
			turn = -turn
		goal = hero.world + side.rotated(turn) * (2.0 if nth == 1 else 4.2)
	var round_him: bool = first != null and d < 9.0 and goal.distance_to(c) > 0.9
	var way: Vector2 = to / maxf(0.01, d) if los and d < 9.0 else m.mgr.flow_dir(c)
	if round_him:
		way = (goal - c).normalized()
		# (not through him)
		if d < 2.4:
			way = (way - to / maxf(0.01, d) * (2.4 - d)).normalized()
	if way != Vector2.ZERO:
		var a := (sq["f"] as Vector2).angle_to(way)
		sq["f"] = (sq["f"] as Vector2).rotated(clampf(a, -TURNS * dt, TURNS * dt))
	var near: bool = los and d <= 2.15 and not round_him
	sq["go"] = false
	if not near and hero.alive:
		# (they do not walk into another four)
		var by := Vector2.ZERO
		for o in m.mgr.list:
			if is_instance_valid(o) and not o.dead and o.kind == m.kind and o.h2.a1["sq"] != null and not is_same(o.h2.a1["sq"], sq):
				var v: Vector2 = c - o.h2.a1["sq"]["c"]
				if v.length() < 4.0 and v.length() > 0.01:
					by += v.normalized() * (1.0 - v.length() / 4.0) * 1.2
		var step: Vector2 = (way + by.limit_length(1.1)).limit_length(1.0) * m.speed * m.slow() * dt
		if off < 1.3:
			c += step
			sq["go"] = step.length() > 0.001
			sq["gt"] = float(sq["gt"]) + dt
			if fmod(float(sq["gt"]), 0.4) < dt and d < 11.0:
				sound(m, "step_stone", 0.7)
				sound(m, "atkShield", 0.07)
	sq["c"] = c
	# THE DRILL, when the line stands and he is before it
	var before := absf((sq["f"] as Vector2).angle_to(to)) < 0.75
	sq["wait"] = float(sq["wait"]) + dt if los and d < 2.9 else 0.0
	if los and d < 2.75 and before and float(sq["cd"]) <= 0.0 and (off < 0.4 or float(sq["wait"]) > 1.4) and up.all(func(o): return o.state != "act"):
		if not Deal.book(up[0], float(ACTS[0]["hit"])) or (in_tomb(m) and not load("res://scripts/tombfolk/tomb.gd").book(up[0], float(ACTS[0]["hit"]))):
			return
		sq["drill"] = 0.0
		for o in up:
			if o.stun_t <= 0.0 and o.frozen_t <= 0.0:
				o.h2.start_act(o, ACTS, 0, hero)
				o.face = sq["f"]
		var l := left_of(sq["f"]) * ((up.size() - 1) * APART / 2.0 + 0.5)
		var f: Vector2 = sq["f"]
		shape(up[0], [c + l + f * 0.3, c + l + f * REACH[1], c - l + f * REACH[1], c - l + f * 0.3], float(ACTS[0]["hit"]))


static func _slot(sq: Dictionary, i: int, n: int) -> Vector2:
	return (sq["c"] as Vector2) + left_of(sq["f"]) * (i - (n - 1) / 2.0) * APART


func tick(m, dt: float, _dist: float, hero) -> bool:
	a1["block"] = float(a1["block"]) + dt
	if float(a1["heap"]) >= 0.0:
		a1["heap"] = float(a1["heap"]) + dt
		m.state = "chase"
		if float(a1["heap"]) > HEAP and float(a1["rise"]) < 0.0:
			a1["rise"] = 0.0
			sound(m, "chain_snap", 0.5)
		if float(a1["rise"]) >= 0.0:
			a1["rise"] = float(a1["rise"]) + dt
			if float(a1["rise"]) >= RISES:
				a1["heap"] = -1.0
				a1["rise"] = -1.0
				a1["bent"] = true
				m.life = m.max_life * 0.4
				sound(m, "furnace_out", 0.3)
		return true
	if a1["sq"] == null:
		_fall_in(m)
	var sq: Dictionary = a1["sq"]
	_march(m, sq, dt, hero)
	if m.state == "act" or act != null:
		return false
	m.state = "chase"
	var up: Array = (sq["men"] as Array).filter(func(o): return _up(o))
	var i := up.find(m)
	var to: Vector2 = _slot(sq, maxi(0, i), up.size()) - m.world
	m.face = sq["f"]
	if to.length() > 0.06:
		var v: Vector2 = to.normalized() * minf(m.speed * (1.0 if to.length() < 0.08 else (1.4 if to.length() < 0.5 else 1.7)) * m.slow() * dt, to.length())
		went(m, v)
	if sq["go"] or to.length() > 0.3:
		if mode != "walk":
			_to("walk")
		# (in step)
		gt = float(sq["gt"])
	elif mode != "stand":
		_to("stand")
	_show(m)
	return true


## Whether `from` is before his shield while it is up.
func _fronted(m, from: Vector2) -> bool:
	if m.state == "act" and act != null and float(act["t"]) * FPS > 26.0 and float(act["t"]) * FPS < 40.0:
		return false
	var d: Vector2 = from - m.world
	return d.length() > 0.01 and absf(rad_to_deg(m.face.angle_to(d))) < ARC


## (monster.gd _take: what goes in of a blow)
func softens(m, dmg: float, dot: bool) -> float:
	if dot or m.state == "sleep" or float(a1["heap"]) >= 0.0 or m.mgr.hero == null or m.stun_t > 0.0 or m.frozen_t > 0.0:
		return dmg
	if _fronted(m, m.mgr.hero.world):
		if float(a1["block"]) > 0.25:
			sound(m, "atkShield", 0.4)
		a1["block"] = 0.0
		return maxf(1.0, roundf(dmg * FRONT))
	return dmg


func reachable(_m) -> bool:
	return float(a1["heap"]) < 0.0 or float(a1["heap"]) > 0.45


## THE HEAP: the blow that would end him only breaks him, if he is one of those, once.
func life_floor(m) -> float:
	if a1["bent"] or float(a1["heap"]) >= 0.0 or m.own_seed < 0.66 or m.life > 0.0 or m.frozen_t > 0.0:
		return 0.0
	a1["heap"] = 0.0
	a1["rise"] = -1.0
	act = null
	m.state = "chase"
	Deal.unbook(m)
	_rings(m)
	return maxf(1.0, m.max_life * 0.02)


## (its pieces ring on the stone, one after another)
func _rings(m) -> void:
	sound(m, "atkSteel", 0.6)
	var sfx = m.mgr.sfx
	for q in [[0.42, "atkShield", -9.0], [0.64, "atkSteel", -13.0], [1.08, "atkShield", -13.0], [1.3, "bell_muffled", -13.0]]:
		m.get_tree().create_timer(q[0], false).timeout.connect(func():
			if is_instance_valid(sfx):
				sfx.play(q[1], q[2]))


## IN THE PYRAMID (tombfolk/kinds.gd): dead longer, in their own colours; and they keep the turns of the pack they stand in (tombfolk/tomb.gd).
static func in_tomb(m) -> bool:
	var D = m.mgr.main.desert if m.mgr.main != null else null
	return D != null and "_tomb" in D and D._tomb != null


func shown(m) -> Dictionary:
	var its := super.shown(m)
	if in_tomb(m) and not (m.held_in and m._sprite.material.has_meta("cut")):
		var T = load("res://scripts/tombfolk/tomb.gd")
		m._sprite.material = T.hot("old_guard") if T.burns(m) else (T.thinned("old_guard") if T.covers(m) else Ink.ink(T.TDIR, "old_guard"))
	if not its.is_empty():
		return its
	if float(a1["heap"]) >= 0.0:
		if m.dead:
			return {"list": "die", "i": 59}
		if float(a1["rise"]) >= 0.0:
			return {"list": "rise", "i": int(float(a1["rise"]) * FPS)}
		return {"list": "die", "i": mini(59, 3 + int(float(a1["heap"]) * FPS))}
	if m.dead or m.state == "act":
		return {}
	if float(a1["block"]) < 14.0 / FPS:
		return {"list": "block", "i": int(float(a1["block"]) * FPS)}
	if mode == "walk" and _struck > 0.4:
		return {"list": "bent" if a1["bent"] else "walk", "i": int(gt * FPS) % 24}
	return {}


func died(m) -> void:
	if float(a1["heap"]) < 0.0:
		_rings(m)
	else:
		fx(m).put("burst", m.world, 8.0)
		sound(m, "fire_pop", 0.5)


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	var sq = a1["sq"]
	if sq != null:
		m.face = sq["f"]
	var lead: bool = sq != null and (sq["men"] as Array).filter(func(o): return _up(o) and o.state == "act").find(m) == 0
	for f in [9.0, 18.0]:
		if crossed(t0, t1, f / FPS):
			fx(m).put("stamp", m.world + m.face * 0.3, 0.0, 0.0, true)
			if lead:
				sound(m, "slam", 0.4)
				hero.kick(1.2)
	if crossed(t0, t1, float(a["hit"])):
		if lead:
			sound(m, "atkSpear", 0.8)
		var r := rel(m, hero)
		if r.x >= float(REACH[0]) and r.x <= float(REACH[1]) and absf(r.y) <= 0.55:
			lands(m, hero, float(a["dmg"]), m.face, 1.1, 4.0)


func end(m, _a: Dictionary, _hero) -> void:
	Deal.unbook(m)
