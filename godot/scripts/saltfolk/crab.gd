## THE SALT CRABS: THE HEAPS THAT ARE NOT. A salt heap like any other till someone comes near (salt.gd `_packs`, "heap"). Then all of a pack are
## up, and run SIDEWAYS, in line, round him, and shut the ring, a shell's breadth between them. Out of the ring one after another they
## HAMMER: up on its hind legs, the great claw over its back (0.8 s, its line marked), and down: whoever is under the claw is struck hard, and
## splinters cut along a fan beyond it.
##   THE SHELL FIRST: no blow goes past it (`life_floor`): with SHELL of its life left it bursts off, and what was in it is red, and
##   quick, and RUNS, and does no more harm.
extends "res://scripts/saltfolk/kin.gd"

const ACTS := [
	{"id": "salt_crab:hammer", "clip": "attack", "long": 46.0 / 30.0, "hit": 24.0 / 30.0, "dmg": 1.15, "cooldown": 0.0, "first": 0.0, "after": 2.4, "near": 0.0, "far": 9.0, "forced": true},
]
const SHELL := 0.3
## (the ring, picture pixels across and down: a crab is 60 wide; how near he must be for its hammer to be worth it, tiles)
const RING := Vector2(140.0, 72.0)
const REACH := 3.9
## (under the claw; the splinters: how far, how wide either side at their end, their share of the blow)
const CLAW := [1.28, 0.8]
const FAN := [4.0, 1.05, 0.65]
const BARE_PACE := 5.4
static var _rings := {}


func acts() -> Array:
	return ACTS


## (`go`: heap, rise, ring, burst, bare; `t` seconds at it; `leg` how far its legs have gone round, turns; `slot` its place in the ring)
func spawned(_m) -> void:
	a1 = {"go": "heap", "t": 0.0, "leg": randf(), "slot": -1.0, "a": 0.0, "moving": false}


func wakes(_m, _hero) -> bool:
	return false


func reachable(m) -> bool:
	return m.dead or not (str(a1["go"]) == "burst" and float(a1["t"]) < 0.35)


## (naked, it runs between its fellows, never held up by them)
func aloft(m) -> bool:
	return not m.dead and str(a1["go"]) == "bare"


func life_floor(m) -> float:
	return m.max_life * SHELL if str(a1["go"]) != "bare" and str(a1["go"]) != "burst" else 0.0


func shown(m) -> Dictionary:
	var its := super.shown(m)
	if m.dead:
		if m._dead_for > 6.0:
			cleared(m)
			return {"hide": true}
		return its
	if m.state == "act":
		return its
	var go := str(a1["go"])
	if m.held_in or m.state == "sleep":
		return {"list": "heap", "i": 0}
	match go:
		"heap": return {"list": "heap", "i": 0}
		"rise": return at_frame("rise", float(a1["t"]))
		"burst": return at_frame("burst", float(a1["t"]))
		"bare": return {"list": "bare", "i": posmod(floori(float(a1["leg"]) * 6.0), 6)}
	if a1["moving"]:
		return {"list": "walk", "i": posmod(floori(float(a1["leg"]) * 8.0), 8)}
	return {"list": "idle", "i": floori(m._anim_t * FPS + m.own_seed * 30.0) % m.art.count(0, "idle")}


func _go_to(k: String) -> void:
	a1["go"] = k
	a1["t"] = 0.0


## Which of its four painted ways it stands, square to him: the nearest.
static func square(v: Vector2) -> Vector2:
	return Vector2(signf(v.x), 0) if absf(v.x) > absf(v.y) else Vector2(0, signf(v.y))


## Carried by `v` tiles, its legs with it: to its left as painted they run on, to its right back.
func _carried(m, v: Vector2, round_: float) -> void:
	var was: Vector2 = m.world
	slide(m, v, 0.4)
	var d: Vector2 = m.world - was
	a1["moving"] = d.length() > 0.004
	var s: float = d.dot(left_of(square(m.face)))
	a1["leg"] = float(a1["leg"]) + (signf(s) if absf(s) > 0.0001 else 1.0) * d.length() / round_


func tick(m, dt: float, dist: float, hero) -> bool:
	if m.state == "act" or act != null:
		return false
	m.state = "chase"
	mode = "stand"
	a1["t"] = float(a1["t"]) + dt
	a1["moving"] = false
	var go := str(a1["go"])
	var to: Vector2 = hero.world - m.world
	if go in ["heap", "rise", "ring"] and m.life <= m.max_life * SHELL + 0.5:
		_bursts(m)
		return true
	match go:
		"heap":
			_go_to("rise")
			m.face = square(to)
			wet(m, "shards", m.world, 22.0, Vector2(1, 1))
			sound(m, "f1_stone", 0.5)
		"rise":
			m.face = to.normalized() if dist > 0.05 else m.face
			if float(a1["t"]) * FPS >= m.art.count(0, "rise") - 1:
				_go_to("ring")
		"burst":
			if float(a1["t"]) * FPS >= m.art.count(0, "burst") - 1:
				_go_to("bare")
		"bare":
			_runs(m, dt, dist, to)
		"ring":
			_ring(m, dt, dist, to, hero)
			if m.state == "act":
				return true
	_show(m)
	return true


## Its place in the ring: the pack's, dealt again as one is gone; each on its own side of the next, so they never run through each other.
func _ring(m, dt: float, dist: float, to: Vector2, hero) -> void:
	if not hero.alive:
		return
	m.face = to.normalized() if dist > 0.05 else m.face
	var key := pack_of(m)
	var L: Array = m.mgr.list.filter(func(o): return is_instance_valid(o) and not o.dead and o.kind == m.kind and o.pack_id == m.pack_id and str(o.h2.a1["go"]) == "ring")
	var R: Dictionary = _rings.get(key, {"n": 0})
	if int(R["n"]) != L.size():
		var ang := func(o) -> float: return (Iso.to_screen(o.world.x - hero.world.x, o.world.y - hero.world.y) / RING).angle()
		L.sort_custom(func(a, b): return ang.call(a) < ang.call(b))
		# (turned as a whole so that they have least to run)
		var turn := 0.0
		for i in L.size():
			turn += wrapf(ang.call(L[i]) - i * TAU / L.size() - ang.call(L[0]), -PI, PI)
		for i in L.size():
			L[i].h2.a1["slot"] = ang.call(L[0]) + turn / L.size() + i * TAU / L.size()
		_rings[key] = {"n": L.size()}
	var wide := maxf(1.0, L.size() / 8.0)
	var at: Vector2 = hero.world + Iso.to_world(Vector2.from_angle(float(a1["slot"])) * RING * wide)
	var here: Vector2 = Iso.to_screen(m.world.x - hero.world.x, m.world.y - hero.world.y) / (RING * wide)
	var left := wrapf(float(a1["slot"]) - here.angle(), -PI, PI)
	# (round him, not across: along the ring till it is nearly at its place)
	if absf(left) > 0.5:
		at = hero.world + Iso.to_world(Vector2.from_angle(here.angle() + signf(left) * 0.45) * maxf(1.0, minf(here.length(), 1.5)) * RING * wide)
	var way: Vector2 = at - m.world
	if way.length() > 0.14:
		_carried(m, way.normalized() * minf(way.length(), m.speed * m.slow() * m.rage() * dt), 34.0 / TILE3)
	if m._cd <= 0.0 and dist < REACH and may(m, float(ACTS[0]["hit"])):
		if my_turn(m, 2, 0.5, 1.0):
			start_act(m, ACTS, 0, hero)
			return
		give_up(m)


func _bursts(m) -> void:
	_go_to("burst")
	m.state = "chase"
	give_up(m)
	m.life = maxf(m.life, m.max_life * SHELL * 0.6)
	wet(m, "shards", m.world, 58.0, -m.face)
	ripple(m, m.world, 60.0)
	sound(m, "shatter", 0.8)
	if m.mgr.hero != null and seen(m, m.world):
		m.mgr.hero.kick(2.4)
	m.mgr.used["salt_shell"] = m.mgr.used.get("salt_shell", 0) + 1


## NAKED: away from him, sideways; far off, it sits.
func _runs(m, dt: float, dist: float, to: Vector2) -> void:
	if dist > 13.0:
		return
	var away: Vector2 = -to.normalized() if dist > 0.05 else Vector2.RIGHT
	away = away.rotated(sin(m.mgr.perils._clock * 1.7 + m.own_seed * 9.0) * 0.6)
	m.face = away.orthogonal() if m.own_seed > 0.5 else -away.orthogonal()
	var was: Vector2 = m.world
	_carried(m, away * BARE_PACE * m.slow() * dt, 40.0 / TILE3)
	if m.world.distance_to(was) < BARE_PACE * dt * 0.3:
		_carried(m, away.orthogonal() * BARE_PACE * m.slow() * dt, 40.0 / TILE3)


func start(m, _a: Dictionary, _hero) -> void:
	sound(m, "stone_aggro", 0.35)


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	if m.life <= m.max_life * SHELL + 0.5:
		act = null
		m.mgr.perils.drop(m, ["lane"])
		_to("stand")
		_bursts(m)
		return
	# (its eyes on him till the claw is up; its line is laid then, and does not move)
	if t0 * FPS < 8.0 and hero.alive:
		var to: Vector2 = hero.world - m.world
		if to.length() > 0.05:
			m.face = to.normalized()
	if crossed(t0, t1, 8.0 / FPS):
		m.mgr.perils.lane(m, m.world + m.face * 0.5, m.world + m.face * float(FAN[0]), 0.62, 16.0 / FPS)
	if crossed(t0, t1, float(a["hit"])):
		m.mgr.perils.drop(m, ["lane"])
		var at: Vector2 = m.world + m.face * float(CLAW[0])
		wet(m, "shards", at, 78.0, m.face)
		wet(m, "crack", at, 40.0)
		wet(m, "jump", at, 26.0)
		ripple(m, at, 70.0)
		sound(m, "atkStone", 0.8)
		var r := rel(m, hero)
		if hero.world.distance_to(at) <= float(CLAW[1]):
			hit_hero(m, hero, a, m.face, 0.6, 3.6)
		elif r.x > 0.0 and r.x <= float(FAN[0]) and absf(r.y) <= float(FAN[1]) * r.x / float(FAN[0]) + 0.2:
			hit_hero(m, hero, {"dmg": float(a["dmg"]) * float(FAN[2])}, m.face, 0.2, 2.4)
		elif seen(m, at):
			hero.kick(1.2)


func broken(m, _a: Dictionary, _hero) -> void:
	m.mgr.perils.drop(m, ["lane"])
	give_up(m)


func died(m) -> void:
	m.mgr.perils.drop(m, ["lane"])
	sound(m, "bug_death", 0.5)
	ripple(m, m.world, 50.0)
