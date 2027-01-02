## THE FIRE IMPS: MISCHIEF. They hop in and never stand still: each keeps a place of its own in a ring about him, giggling, and out of the ring,
## one at a time:
##   THE EMBER (list `attack`): a coal torn out of its own mouth and thrown in a high arc; the ring where it will land is pink from the moment it
##     leaves the hand. A stall it falls on catches fire.
##   THE RUN: it crouches, its way marked; then straight through him with its hair ablaze, a strip of fire left where it ran.
##   THE CALL: one squeals, and for a while ALL of its pack come, leap upon leap, a new one every half second.
##   THE RIDER: two may come as one, one on the other's back (`ride`). Come near, he is heaved off, and jumps again in the air: the double jump.
## They steal: some carry a lantern, some wear a copper bowl, till they mean it. Asleep, some swing on the town's lamp strings.
## PUT OUT, by frost or in the town's pool, one is a cold stone that rolls away: that is its end.
extends "res://scripts/townfolk/town.gd"

const GAIT := {"pace": 1.0, "cycle": 1.0, "setOff": 0.0, "halt": 0.0, "stopAt": 1.0, "slack": 0.2, "trueBack": true}
const ACTS := [
	{"id": "town_imp:ember", "clip": "attack", "long": 36.0 / 30.0, "hit": 20.0 / 30.0, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 1.6, "near": 2.0, "far": 6.5, "forced": true},
	{"id": "town_imp:run", "clip": "squeal", "long": 3.0, "hit": 0.6, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 1.8, "near": 1.6, "far": 5.0, "forced": true},
	{"id": "town_imp:leap", "clip": "tumble", "long": 1.25, "hit": 0.92, "dmg": 0.9, "cooldown": 0.0, "first": 0.0, "after": 1.1, "near": 0.0, "far": 5.2, "forced": true},
	{"id": "town_imp:call", "clip": "squeal", "long": 26.0 / 30.0, "hit": 9.0 / 30.0, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.5, "near": 0.0, "far": 7.0, "forced": true},
	{"id": "town_imp:toss", "clip": "toss", "long": 16.0 / 30.0, "hit": 9.0 / 30.0, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 1.4, "near": 0.0, "far": 5.0, "forced": true},
]
## (a hop: how far, tiles; off the floor from frame to frame, of 14: src/art/town_imp.ts)
const HOP := 40.0 / 39.19
const UP := [3.0, 10.5]
const RUNS := 9.0
const LANDS := 0.78
## (for so long after a call they come; and so long till the next)
const MOB := 3.6
const CALLS := 13.0
static var _mob := {}
static var _run_no := 0
var alight := false


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


## (`turn`: where in the ring its place is, and when it takes another; `rest`: how long it stands; `on`: whom it sits on; `under`: who sits on
## it; `out`: seconds since it was put out)
func spawned(m) -> void:
	var s: float = m.own_seed
	a1 = {"turn": s * TAU, "far": 2.5 + fposmod(s * 7.3, 1.0) * 1.7, "rest": s, "loot": "lantern" if s < 0.1 else ("bowl" if s < 0.22 else ""), "on": null, "under": null, "paired": false, "out": -1.0, "swing": -1.0, "drop": -1.0}


func _pair(m) -> void:
	a1["paired"] = true
	if m.own_seed < 0.76 or a1["on"] != null or a1["under"] != null or m.elite:
		return
	for o in m.mgr.list:
		if is_instance_valid(o) and o != m and not o.dead and o.kind == m.kind and o.pack_id == m.pack_id and not o.elite and o.own_seed < 0.7 and o.own_seed > 0.22 and o.h2.a1["on"] == null and o.h2.a1["under"] == null and o.world.distance_to(m.world) < 5.0 and o.state != "act":
			a1["under"] = o
			o.h2.a1["on"] = m
			o.h2.a1["paired"] = true
			return


func _ridden(m) -> bool:
	return a1["on"] != null and is_instance_valid(a1["on"]) and not a1["on"].dead and a1["on"].h2.a1["under"] == m


func reachable(m) -> bool:
	return not _ridden(m)


func aloft(m) -> bool:
	return _ridden(m) or (m.state == "act" and act != null and int(act["i"]) == 2 and float(act["t"]) > 0.3 and float(act["t"]) < 0.92) or float(a1["swing"]) >= 0.0


func shadowless(m) -> bool:
	return _ridden(m)


## In the air of a leap, or on a string: picture pixels, halved (monster.gd _place doubles them).
func lift(m) -> float:
	if float(a1["swing"]) >= 0.0:
		return float(a1["swing"]) / 2.0
	if float(a1["drop"]) > 0.0:
		return float(a1["drop"]) / 2.0
	if m.state == "act" and act != null and int(act["i"]) == 2:
		var t := float(act["t"])
		if t > 0.3 and t < 0.92:
			var k := (t - 0.3) / 0.62
			var from := float(a1.get("high", 0.0))
			# (heaved off a back it jumps twice: down a little, and up again off nothing)
			var h := 4.0 * 46.0 * k * (1.0 - k) + from * (1.0 - k)
			if from > 0.0:
				h += 26.0 * maxf(0.0, sin(clampf((k - 0.42) / 0.58, 0.0, 1.0) * PI))
			return h / 2.0
	return 0.0


func shown(m) -> Dictionary:
	var its := super.shown(m)
	if not its.is_empty():
		return its
	if _ridden(m):
		return {"hide": true}
	if float(a1["out"]) >= 0.0:
		var t := float(a1["out"])
		if t * FPS < 20.0:
			return {"list": "quench", "i": int(t * FPS)}
		var n: int = m.art.count(0, "stone")
		return {"list": "stone", "i": int(minf(t - 0.67, 1.3) * 26.0) % n}
	if m.dead:
		return {}
	if float(a1["swing"]) >= 0.0:
		return {"list": "swing", "i": int(Time.get_ticks_msec() * 0.03 + m.own_seed * 90.0) % 26}
	if float(a1["drop"]) > 0.0:
		return round_of(m, "tumble", Time.get_ticks_msec() / 1000.0)
	if m.state == "act" and act != null:
		var t := float(act["t"])
		match int(act["i"]):
			1: return {"list": "squeal", "i": int(minf(t * FPS * 0.5, 8.0))} if t < 0.6 else round_of(m, "run", t)
			2: return {"list": "walk", "i": int(minf(t * FPS * 0.34, 3.0))} if t < 0.3 else (round_of(m, "tumble", t * 1.3) if t < 0.92 else {"list": "walk", "i": mini(13, 11 + int((t - 0.92) * 12.0))})
		return {}
	if _struck < m.art.length("reel"):
		return {}
	var set_: String = "ride" if a1["under"] != null else (str(a1["loot"]) if a1["loot"] != "" else "walk")
	if mode == "walk":
		return {"list": set_, "i": int(gt * FPS) % 14}
	if set_ != "walk":
		return {"list": set_, "i": [0, 1, 2, 1, 0, 0, 13, 13][int((Time.get_ticks_msec() / 1000.0 + m.own_seed * 3.0) * 8.0) % 8]}
	return {"list": "idle", "i": int((Time.get_ticks_msec() / 1000.0 + m.own_seed * 7.0) * FPS) % m.art.count(0, "idle")}


static func _aloft_k(f: float) -> float:
	var n := floorf(f / 14.0)
	return n + clampf((f - n * 14.0 - UP[0]) / (UP[1] - UP[0]), 0.0, 1.0)


## A hop's worth of its way: it moves only while it is off the floor.
func hop(m, way: Vector2, dt: float, sp: float) -> bool:
	if mode != "walk":
		_to("walk")
	m.state = "chase"
	var f0 := gt * FPS
	gt += dt * sp / (HOP * FPS / 14.0)
	var f1 := gt * FPS
	if way != Vector2.ZERO and floorf(f0 / 14.0) != floorf(f1 / 14.0) or gt < 0.1:
		m.face = way
	var step := (_aloft_k(f1) - _aloft_k(f0)) * HOP
	return went(m, m.face.slerp(way, 0.2).normalized() * step if way != Vector2.ZERO else Vector2.ZERO)


func _put_out(m) -> void:
	if float(a1["out"]) >= 0.0 or m.elite:
		return
	_let_go(m)
	act = null
	m.state = "chase"
	broken(m, ACTS[0], null)
	a1["out"] = 0.0
	a1["loot"] = ""
	var h = m.mgr.hero
	a1["roll"] = (m.world - h.world).normalized() if h != null and m.world.distance_to(h.world) > 0.05 else m.face
	sound(m, "frost", 0.6)


## Whether it stands at the brink of the town's pool.
func _by_water(m) -> bool:
	var D = m.mgr.main.get("desert") if m.mgr.main != null else null
	if D == null or not (D.get("land") is Dictionary):
		return false
	var s: String = D.land.get("chart", "")
	for v in [Vector2i(0, 0), Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
		var i: int = (floori(m.world.y) + v.y) * m.mgr.map.w + floori(m.world.x) + v.x
		if i >= 0 and i < s.length() and s[i] == "7":
			return true
	return false


## Both of a pair on their own feet again.
func _let_go(m) -> void:
	if a1["under"] != null and is_instance_valid(a1["under"]):
		a1["under"].h2.a1["on"] = null
	a1["under"] = null


func died(m) -> void:
	alight = false
	if a1["under"] != null and is_instance_valid(a1["under"]) and not a1["under"].dead:
		var r = a1["under"]
		r.h2.a1["on"] = null
		r.world = m.world
	a1["under"] = null
	a1["swing"] = -1.0
	if float(a1["out"]) < 0.0:
		sound(m, "fire_pop", 0.6)


func tick(m, dt: float, dist: float, hero) -> bool:
	alight = false
	if not a1["paired"]:
		_pair(m)
	if float(a1["swing"]) >= 0.0:
		# (woken: it lets go of the string)
		a1["drop"] = a1["swing"]
		a1["swing"] = -1.0
	if float(a1["drop"]) > 0.0:
		a1["drop"] = float(a1["drop"]) - dt * 190.0
		if float(a1["drop"]) <= 0.0:
			fx(m).put("puff", m.world)
		return true
	if float(a1["out"]) >= 0.0:
		var t := float(a1["out"])
		a1["out"] = t + dt
		m.state = "chase"
		if t > 0.67:
			slide(m, a1["roll"] * dt * 3.4 * maxf(0.0, 1.0 - (t - 0.67) / 1.3))
		if t > 2.0:
			m._die()
		return true
	if (m.chill_t > 0.0 and m.chill > 0.0) or (_struck < 0.1 and _by_water(m)):
		_put_out(m)
		if float(a1["out"]) >= 0.0:
			return true
	if a1["on"] != null:
		if _ridden(m):
			m.world = a1["on"].world
			m.face = a1["on"].face
			m.state = "chase"
			return true
		a1["on"] = null
	if a1["under"] != null and (not is_instance_valid(a1["under"]) or a1["under"].dead):
		a1["under"] = null
	if m.state == "act" or act != null or not hero.alive:
		return false
	var los: bool = m.sees_hero(hero)
	var pack := _key_of(m)
	var t_now := Deal.now(m)
	var M: Array = _mob.get(pack, [-99.0, t_now + 4.0 + randf() * 5.0])
	if float(M[1]) > t_now + CALLS + 9.0:
		M = [-99.0, t_now + 5.0]
	_mob[pack] = M
	var mob: bool = t_now - float(M[0]) < MOB and t_now >= float(M[0])
	if los and m._cd <= 0.0 and dist < 7.0:
		if a1["under"] != null:
			if dist < 4.6 and Deal.book(m, 1.05):
				start_act(m, ACTS, 4, hero)
				return true
		elif mob:
			if dist < 5.2 and Deal.book(m, 0.92):
				start_act(m, ACTS, 2, hero)
				return true
		elif t_now > float(M[1]) and _awake(m) >= 6:
			_mob[pack] = [t_now + 0.5, t_now + CALLS + randf() * 5.0]
			start_act(m, ACTS, 3, hero)
			# (all of them, now)
			for o in m.mgr.list:
				if is_instance_valid(o) and not o.dead and o.kind == m.kind and o.pack_id == m.pack_id:
					o._cd = minf(o._cd, randf_range(0.4, 0.9))
			return true
		elif my_turn(m, 3, 0.55):
			var d := randf()
			if d < 0.34 and dist < 5.0 and dist > 1.6 and may_burn(m, hero) and _clear_run(m, hero) and Deal.book(m, 0.6 + (dist - 0.3) / RUNS):
				start_act(m, ACTS, 1, hero)
				return true
			if d < 0.72 and dist > 2.0 and may_burn(m, hero) and Deal.book(m, 1.3):
				start_act(m, ACTS, 0, hero)
				return true
			if dist < 4.6 and Deal.book(m, 0.92):
				start_act(m, ACTS, 2, hero)
				return true
			m._cd = 0.4
	# ITS PLACE IN THE RING; and a moment's rest there, and another place
	var way := Vector2.ZERO
	var k: float = m.slow() * m.rage()
	if dist > 6.0 or not los:
		way = (toward(m, hero) + room(m, hero, 1.25, 1.5) * 0.9).normalized()
		a1["rest"] = 0.0
	else:
		if mode != "walk":
			a1["rest"] = float(a1["rest"]) - dt
			var off := room(m, hero, 0.95, 1.5)
			if float(a1["rest"]) > 0.0 and off.length() < 0.7:
				m.state = "chase"
				if dist > 0.05:
					m.face = (hero.world - m.world) / dist
				_show(m)
				return true
			a1["turn"] = (m.world - hero.world).angle() + randf_range(-1.1, 1.1)
			a1["far"] = randf_range(2.3, 4.3) if not mob else randf_range(1.9, 2.9)
		var to: Vector2 = hero.world + Vector2.from_angle(float(a1["turn"])) * float(a1["far"]) - m.world
		way = (to.normalized() + room(m, hero, 0.95, 1.5)).normalized()
		# (it stops only with both feet down)
		if to.length() < 0.55 and mode == "walk" and fmod(gt * FPS, 14.0) > 11.0:
			a1["rest"] = randf_range(0.35, 1.3) if not mob else 0.15
			_to("stand")
			return true
	if not hop(m, way, dt, m.speed * k * (1.35 if mob else 1.0)) and randf() < dt * 2.0:
		a1["turn"] = float(a1["turn"]) + 1.0
	return true


static func _key_of(m) -> String:
	return "%d:%d" % [m.mgr.get_instance_id(), m.pack_id]


func _awake(m) -> int:
	var n := 0
	for o in m.mgr.list:
		if is_instance_valid(o) and not o.dead and o.kind == m.kind and o.pack_id == m.pack_id and o.state != "sleep" and not o.held_in:
			n += 1
	return n


## Whether the way through him and out behind is open.
func _clear_run(m, hero) -> bool:
	var way: Vector2 = (hero.world - m.world).normalized()
	var far: float = m.world.distance_to(hero.world) + 2.2
	var s := 0.4
	while s < far:
		var p: Vector2 = m.world + way * s
		if not m.mgr.clear(p.x, p.y, 0.24):
			return false
		s += 0.4
	return true


func start(m, _a: Dictionary, hero) -> void:
	var i := int(act["i"])
	a1["loot"] = ""
	a1["hit"] = false
	match i:
		0:
			sound(m, "devil_aggro", 0.16)
		1:
			a1["far_run"] = minf(6.6, m.world.distance_to(hero.world) + 2.4)
			_run_no += 1
			a1["run"] = _run_no
			a1["laid"] = 0.0
			a1["gone"] = 0.0
			var l := left_of(m.face) * 0.42
			var e: Vector2 = m.world + m.face * float(a1["far_run"])
			shape(m, [m.world + l, e + l, e - l, m.world - l], 0.6)
			sound(m, "furnace_out", 0.22)
		2:
			a1["from"] = m.world
			var lead: Vector2 = hero.world + going(hero) * 0.35
			var to: Vector2 = lead - m.world
			to = to.limit_length(5.0)
			a1["to"] = m.world + to
			if not m.mgr.clear(a1["to"].x, a1["to"].y, 0.24):
				a1["to"] = hero.world
			ring(m, a1["to"], LANDS, 0.92)
		3:
			sound(m, "devil_aggro", 0.75)
			sound(m, "spirit_aggro", 0.3)


func acting(m, a: Dictionary, t0: float, t1: float, dt: float, hero) -> void:
	match int(act["i"]):
		0:
			if t0 < 0.55 and hero.alive and hero.world.distance_to(m.world) > 0.1:
				m.face = (hero.world - m.world).normalized()
			if crossed(t0, t1, float(a["hit"])):
				sound(m, "atkFirepot", 0.45)
				var to: Vector2 = hero.world + going(hero) * 0.45
				to = m.world + (to - m.world).limit_length(7.5)
				ring(m, to, 0.62, 0.62, false)
				var me: int = m.get_instance_id()
				fx(m).throw("ember", m.world + m.face * 0.35, to, 0.62, 40.0, 56.0, func(): _ember_lands(me, to))
		1:
			alight = true
			if t0 < 0.6:
				return
			var way: Vector2 = m.face
			var step := RUNS * dt
			var was: Vector2 = m.world
			slide(m, way * step, 0.22)
			var made: float = m.world.distance_to(was)
			a1["gone"] = float(a1["gone"]) + made
			while float(a1["laid"]) < float(a1["gone"]) - 0.35:
				fx(m).fire(m.world - way * (float(a1["gone"]) - float(a1["laid"])), 2.6, m, int(a1["run"]))
				a1["laid"] = float(a1["laid"]) + 0.27
			if crossed(t0, t1, 0.62):
				sound(m, "fire", 0.35)
			if not a1["hit"] and m.world.distance_to(hero.world) < 0.62:
				a1["hit"] = lands(m, hero, 1.0, way, 0.5, 2.6)
			if float(a1["gone"]) >= float(a1["far_run"]) or made < step * 0.3:
				_end(m, a, hero)
		2:
			if t1 > 0.3 and t0 < 0.92:
				var k := clampf((t1 - 0.3) / 0.62, 0.0, 1.0)
				m.world = (a1["from"] as Vector2).lerp(a1["to"], k)
				if crossed(t0, t1, 0.3):
					sound(m, "swing", 0.3)
			if crossed(t0, t1, float(a["hit"])):
				a1["high"] = 0.0
				fx(m).put("puff", m.world)
				sound(m, "step_stone", 0.6)
				if hero.world.distance_to(m.world) <= LANDS:
					lands(m, hero, float(a["dmg"]), hero.world - m.world, 0.35, 2.0)
				# (it lands on open floor, whatever it leapt over)
				if not m.mgr.clear(m.world.x, m.world.y, 0.22):
					m.world = m.mgr.main._free_near(m.world)
		4:
			if crossed(t0, t1, float(a["hit"])) and a1["under"] != null and is_instance_valid(a1["under"]):
				var r = a1["under"]
				_let_go(m)
				r.world = m.world
				r.state = "chase"
				r.h2.act = null
				r.h2.start_act(r, ACTS, 2, hero)
				# (off the floor already)
				r.h2.act["t"] = 0.29
				r.h2.a1["high"] = 46.0
				for p in m.mgr.perils.list:
					if p.get("src") == r and str(p.get("a1", "")) == "town:ring":
						p["hit"] = 0.63
						p["dur"] = 0.63
				sound(m, "whistle", 0.3)


static func _ember_lands(id: int, at: Vector2) -> void:
	var m = instance_from_id(id)
	if m == null or m.mgr == null:
		return
	var F = Fx.of(m.mgr)
	F.put("burst", at)
	m.mgr.sfx.play("fire_pop", -7.0)
	var h = m.mgr.hero
	if h != null and h.world.distance_to(at) <= 0.62 and open_to(h) and Deal.may(m):
		m.harm_hero(h, m._roll())
		h.kick(1.6)
		F.spark(h)
	# (a stall it falls on catches fire)
	var D = m.mgr.main.get("desert") if m.mgr.main != null else null
	if D != null and D.has_method("_catch") and not D.fire_held:
		for S in D._stalls:
			if (S["at"] as Vector2).distance_to(at) < 1.5 and S["state"] == 0 and D._stalls.filter(func(v): return v["fire"] != null).size() < D.AT_ONCE:
				D._catch(S, 12.0)
				return


func end(m, _a: Dictionary, _hero) -> void:
	alight = false
	a1["high"] = 0.0
	a1["rest"] = randf_range(0.2, 0.7)
	Deal.unbook(m)


func broken(m, a: Dictionary, hero) -> void:
	alight = false
	a1["high"] = 0.0
	super.broken(m, a, hero)
