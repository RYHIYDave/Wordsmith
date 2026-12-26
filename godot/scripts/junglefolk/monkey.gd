## THE THIEF: it sits up on a troll's stone head with what it has found, a hot coal, a skull, a fruit, laughs down at whoever comes up the stair, and points. FROM UP THERE NOTHING IS THROWN (the
## owner, 26 Dec 2026: “the monkeys cant throw things from the wall they need to be killable”): he comes within COMES of it, and it leaps down, one after the other, never onto him and never back up.
##   ON THE GROUND it keeps four to six tiles off, squats, throws, two of them at a time at the most, and scampers to another place, beside or behind the others: only where he can walk too (`_place_for`).
##   HE COMES WITHIN `TOO_NEAR`: one hop away, HOP at the most, and it is out of breath for more than a second: there he has it.
##   STRUCK, it sits there and holds its head a second and a half (easy). Shot off its seat, it comes down arms and legs in the air.
extends "res://scripts/junglefolk/folk.gd"

const GAIT := {"pace": 4.0, "cycle": 0.4, "setOff": 0.0, "halt": 0.0, "stopAt": 4.0, "slack": 1.0, "trueBack": true}
## (it lets go at 26 of 50 pictures; it is over before it finds another behind its back: that it does at the next place, FINDS)
const ACTS := [{"id": "jungle:throw", "clip": "attack", "long": 40.0 / 30.0, "hit": 26.0 / 30.0, "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.3, "near": 0.0, "far": 8.5, "forced": true}]
const FAR := 8.0
const FINDS := [41, 9]
## (seconds it squats before it throws again; so many throw at once, so long between two of them)
const WAITS := [0.9, 2.3]
const AT_ONCE := 2
const GAP := 0.55
## (in the air; how wide what lands strikes, tiles)
const FLIES := 0.78
const WIDE := 0.55
const FALLS := 0.36
const SITS := [1.2, 1.7]
## (it laughs at him from so far off; so near and it comes down, so long after the one before it; never nearer to him than this)
const LAUGHS := 13.0
const COMES := 7.0
const NEXT := 0.32
## (and only once he can see it up there, or it is right over him: so long it has been seen first, laughing; but never longer than this with him so near)
const SEEN_FOR := 0.5
const WAITS_FOR := 1.5
const OVER_HIM := 4.5
## (and one who is seen up there all through a fight a little further off does not sit it out: so long in the picture, he no further than this)
const BORED := 4.0
const BORED_AT := 10.5
const NOT_ON_HIM := 3.2
## (where it likes to be, tiles from him; how long it runs at the most)
const KEEPS := [4.2, 5.9]
const RUNS := 1.25
## (so near and it hops, so far at the most; so long it pants)
const TOO_NEAR := 2.0
const HOP := 2.4
const PANTS := 1.35
## (a leap: seconds it gathers itself, seconds it lands; which of its fourteen pictures belong to which)
const GATHERS := [0.17, 0.07]
const LANDS := 0.13
## (its pictures by what it has in its hand)
const HAS := ["", "_coal", "_fruit"]
const Free := preload("res://scripts/free_place.gd")


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


## (`how`: "sits", "leaps", "squats", "finds", "runs", "pants", "falls", "dazed"; `t` how long; `high`: its seat's height over the floor, game dots, 0 once it is down;
## `a`, `b`: from where to where it leaps or runs)
func spawned(m) -> void:
	var high := float(m.a1_in.get("high", 0.0)) if m.a1_in is Dictionary else 0.0
	a1 = {"how": "sits" if high > 0.0 else "squats", "t": 0.0, "high": high, "lift": high, "next": randf_range(0.3, 1.4), "was": 99.0, "what": int(m.own_seed * 97.0) % 3, "down": SITS[0], "from": high, "jeer": -1.0, "in_view": 0.0, "near": 0.0,
		"a": m.world, "b": m.world, "way": 0.3, "hop": false}


func aloft(m) -> bool:
	return not m.dead and float(a1["lift"]) > 9.0


## (shadows.gd: nothing on the floor under one that sits up on a wall; in the air its shade is under it)
func shadowless(m) -> bool:
	return aloft(m) and str(a1["how"]) == "sits"


## (sight.gd: from above the wall it sits on its foot is out of sight, and it is not)
func seen_by(m) -> bool:
	if aloft(m) and m.mgr.hero != null and m.mgr.hero.world.distance_to(m.world) < 15.0:
		return true
	var s = m.mgr.main.sight
	var i := int(m.world.y) * int(m.mgr.map.w) + int(m.world.x)
	return s == null or s.all or i >= 0 and i < s.visible_now.size() and s.visible_now[i] == 1


## (monster.gd: up there it is awake, and laughs, before he is near enough to wake another)
func wakes(m, hero) -> bool:
	return float(a1["high"]) > 0.0 and hero.alive and m.seen and m.world.distance_to(hero.world) < LAUGHS


func lift(m) -> float:
	if m.dead:
		return float(a1["lift"]) * maxf(0.0, 1.0 - (m._dead_for / 0.3) ** 2)
	# (frozen, stunned or made to wait in the middle of its leap it comes down all the same)
	if (m.frozen_t > 0.0 or m.stun_t > 0.0 or m.stagger_t > 0.0 or m.waits) and str(a1["how"]) in ["leaps", "falls"]:
		if str(a1["how"]) == "leaps":
			_off(m)
		_falls(m, m.get_process_delta_time())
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
	var t: float = a1["t"]
	if m.waits and float(a1["high"]) <= 0.0 and str(a1["how"]) != "falls":
		return at_frame(m, "squat" + has, m._anim_t, true)
	match str(a1["how"]):
		"sits":
			return at_frame(m, "jeer" + has, float(a1["jeer"])) if float(a1["jeer"]) >= 0.0 else at_frame(m, "idle" + has, m._anim_t + m.own_seed * 9.0, true)
		"leaps":
			var g: float = GATHERS[1 if a1["hop"] else 0]
			var i := floori(t / g * 4.0) if t < g else (4 + floori((t - g) / float(a1["way"]) * 7.0) if t < g + float(a1["way"]) else 11 + floori((t - g - float(a1["way"])) / LANDS * 3.0))
			return {"list": "leap", "i": clampi(i, 0, 13)}
		"squats":
			return at_frame(m, "squat" + has, t, true)
		"finds":
			return {"list": "attack" + has, "i": mini(int(FINDS[0]) + floori(t * FPS), 49)}
		"pants":
			return at_frame(m, "pant", t, true)
		"falls":
			return at_frame(m, "fall", t * 0.9)
		"dazed":
			return at_frame(m, "reel", _struck) if _struck < long_of(m, "reel") else at_frame(m, "dazed", t, true)
	return at_frame(m, "walk", gt, true)


func _how(now: String) -> void:
	a1["how"] = now
	a1["t"] = 0.0
	a1["from"] = a1["lift"]


## What it was doing is over.
func _stops(m) -> void:
	if act != null:
		act = null
		m.mgr.perils.drop(m, ["warn"])
	m.state = "chase"


## Down it comes. (Out of the middle of a leap: onto the place it was leaping to.)
func _off(m) -> void:
	_stops(m)
	a1["a"] = m.world
	a1["drops"] = str(a1["how"]) == "leaps"
	_how("falls")
	a1["down"] = randf_range(SITS[0], SITS[1])
	voice(m, "jun_mon_fall", 1.0, 0.25)


func _falls(m, dt: float) -> void:
	a1["t"] = float(a1["t"]) + dt
	var t: float = a1["t"]
	a1["lift"] = float(a1["from"]) * maxf(0.0, 1.0 - (t / FALLS) ** 2)
	if a1["drops"]:
		m.world = (a1["a"] as Vector2).lerp(a1["b"], minf(1.0, t / FALLS))
	else:
		went(m, m.face * 0.9 * dt, 0.2)
	if t >= FALLS:
		a1["lift"] = 0.0
		a1["high"] = 0.0
		leaves(m, m.world, 10, 34.0)
		_how("dazed")


## (the first blow never kills it up there: it comes down)
func life_floor(_m) -> float:
	return 1.0 if float(a1["high"]) > 0.0 and float(a1["lift"]) > float(a1["high"]) * 0.6 and str(a1["how"]) in ["sits", "leaps"] else 0.0


## (a boss's entrance holds the hero: it comes to the ground first)
func aside(m, dt: float, sp: float, hero) -> void:
	super.aside(m, dt, sp, hero)
	if str(a1["how"]) == "leaps":
		_off(m)
	if str(a1["how"]) == "falls":
		_falls(m, dt)


func tick(m, dt: float, dist: float, hero) -> bool:
	var fresh: bool = _struck < float(a1["was"]) and _struck < 0.12
	a1["was"] = _struck
	if fresh and not str(a1["how"]) in ["falls", "dazed"]:
		if float(a1["lift"]) > 4.0:
			_off(m)
		else:
			_stops(m)
			a1["lift"] = 0.0
			a1["down"] = randf_range(SITS[0], SITS[1])
			_how("dazed")
	if m.state == "act":
		return false
	m.state = "chase"
	if str(a1["how"]) == "falls":
		_falls(m, dt)
		return true
	a1["t"] = float(a1["t"]) + dt
	var t: float = a1["t"]
	match str(a1["how"]):
		"sits":
			_up_there(m, dt, dist, hero)
		"leaps":
			_leaping(m, t)
		"squats":
			_squats(m, dt, dist, hero)
		"finds":
			_to_him(m, dt, dist, hero)
			if t >= float(FINDS[1]) / FPS:
				_how("squats")
		"pants":
			_to_him(m, dt, dist, hero)
			if t > PANTS:
				_away(m, hero)
		"dazed":
			if t > float(a1["down"]):
				_away(m, hero)
		_:
			_run(m, dt, dist, hero)
	return true


func _to_him(m, dt: float, dist: float, hero) -> void:
	if dist > 0.1:
		m.face = turned(m.face, hero.world - m.world, dt * 9.0)


# --- up there ---

static var _last := {}

## Whether it sits within the picture, all of it.
static func _in_view(m) -> bool:
	if not m.is_inside_tree():
		return true
	var on: Vector2 = m._sprite.get_global_transform_with_canvas().origin
	var all: Rect2 = m.get_viewport_rect()
	return all.grow(-0.04 * all.size.y).has_point(on - Vector2(0.0, 0.09 * all.size.y)) and all.has_point(on)


func _up_there(m, dt: float, dist: float, hero) -> void:
	a1["lift"] = a1["high"]
	_to_him(m, dt, dist, hero)
	if float(a1["jeer"]) >= 0.0:
		a1["jeer"] = float(a1["jeer"]) + dt
		if float(a1["jeer"]) >= long_of(m, "jeer"):
			a1["jeer"] = -1.0
			a1["next"] = randf_range(0.3, 1.6)
	elif hero.alive and dist < LAUGHS:
		a1["next"] = float(a1["next"]) - dt
		if float(a1["next"]) <= 0.0:
			a1["jeer"] = 0.0
			voice(m, "jun_mon_laugh", 0.9, 3.0)
	if _in_view(m):
		if float(a1["in_view"]) == 0.0 and float(a1["jeer"]) < 0.0:
			a1["next"] = randf_range(0.0, 0.15)
		a1["in_view"] = float(a1["in_view"]) + dt
	if not hero.alive or dist > (BORED_AT if float(a1["in_view"]) > BORED else COMES):
		return
	a1["near"] = float(a1["near"]) + dt
	if float(a1["in_view"]) < SEEN_FOR and dist > OVER_HIM and float(a1["near"]) < WAITS_FOR:
		return
	# (one after the other)
	var now := float(m.mgr.perils._clock)
	var key: int = m.mgr.get_instance_id()
	if now < float(_last.get(key, -9.0)) + NEXT and now >= float(_last.get(key, -9.0)):
		return
	var to := _place_for(m, hero, 4.6, true)
	if to == Vector2.INF:
		return
	_last[key] = now
	_leap(m, to, false)
	voice(m, "jun_mon_laugh", 0.9, 0.9)


# --- a leap, a hop ---

func _leap(m, to: Vector2, hop: bool) -> void:
	a1["a"] = m.world
	a1["b"] = to
	a1["hop"] = hop
	var far: float = m.world.distance_to(to)
	a1["way"] = 0.22 + 0.05 * far if hop else 0.34 + 0.045 * far + 0.0012 * float(a1["high"])
	if far > 0.05:
		m.face = (to - m.world).normalized()
	_how("leaps")


func _leaping(m, t: float) -> void:
	var g: float = GATHERS[1 if a1["hop"] else 0]
	var k := clampf((t - g) / float(a1["way"]), 0.0, 1.0)
	m.world = (a1["a"] as Vector2).lerp(a1["b"], k)
	# (up off its seat first, and down in one arc)
	a1["lift"] = float(a1["from"]) * (1.0 - k * k) + (11.0 if a1["hop"] else 26.0) * 4.0 * k * (1.0 - k)
	if k >= 1.0:
		a1["lift"] = 0.0
		a1["high"] = 0.0
		if not a1.get("landed", false):
			a1["landed"] = true
			leaves(m, m.world, 5 if a1["hop"] else 9, 26.0)
	if t >= g + float(a1["way"]) + LANDS:
		a1["landed"] = false
		a1["next"] = randf_range(0.25, 0.9)
		_how("pants" if a1["hop"] else "squats")


# --- on the ground ---

func _squats(m, dt: float, dist: float, hero) -> void:
	_to_him(m, dt, dist, hero)
	if not hero.alive:
		return
	if dist < TOO_NEAR:
		_hop(m, hero)
		return
	a1["next"] = float(a1["next"]) - dt * m.rage()
	var sees: bool = m.sees_hero(hero)
	if dist > KEEPS[1] + 1.4 or not sees:
		if float(a1["t"]) > 0.35:
			_away(m, hero)
	elif float(a1["next"]) <= 0.0 and dist <= FAR and my_turn(m, AT_ONCE, GAP, 0.9):
		m.face = (hero.world - m.world).normalized() if dist > 0.1 else m.face
		start_act(m, ACTS, 0, hero)


## ONE HOP, away from him, or to the side where there is a wall behind it; and there it sits and pants. Nowhere to go: it sits there and pants.
func _hop(m, hero) -> void:
	var on: Vector2 = (m.world - hero.world).normalized() if m.world.distance_to(hero.world) > 0.05 else -m.face
	for far in [HOP, 1.8, 1.2]:
		for a in [0.0, 0.45, -0.45, 0.9, -0.9, 1.3, -1.3]:
			var p: Vector2 = m.world + on.rotated(a) * far
			if _can_stand(m, hero, p) and _line(m, m.world, p):
				_leap(m, p, true)
				return
	_how("pants")


## Whether it may be at `p`: a body fits there, a way leads there that is about as short as it looks (no wall and no water between), and it is dry.
func _can_stand(m, hero, p: Vector2) -> bool:
	if not is_open(m, p) or not Free.fits(m.mgr, p, 0.32):
		return false
	var f: PackedInt32Array = m.mgr._flow
	var i := floori(p.y) * int(m.mgr.map.w) + floori(p.x)
	if i < 0 or i >= f.size() or f[i] < 0 or f[i] > (p.distance_to(hero.world) + 2.2) * 14.0:
		return false
	var way = the_way(m.mgr)
	return way == null or way.wet(p) < 0.1


## The floor open all along from `a` to `b`.
static func _line(m, a: Vector2, b: Vector2) -> bool:
	var n := ceili(a.distance_to(b) / 0.3)
	for k in range(1, n + 1):
		var p := a.lerp(b, float(k) / n)
		if not m.mgr.clear(p.x, p.y, 0.2):
			return false
	return true


## A PLACE FOR IT, four to six tiles from him, at most `far` from where it is; beside or behind the others, no other thief there or going there. `leaps`: from its seat, whatever wall is between; never
## onto him nor where he is running to. INF: none.
func _place_for(m, hero, far: float, leaps := false) -> Vector2:
	var others: Array = []
	var thieves: Array = []
	for o in m.mgr.list:
		if not is_instance_valid(o) or o == m or o.dead or o.state == "sleep" or o.world.distance_squared_to(hero.world) > 81.0:
			continue
		if o.kind == m.kind and o.h2 != null:
			if float(o.h2.a1["high"]) <= 0.0 or str(o.h2.a1["how"]) == "leaps":
				thieves.append(o.h2.a1["b"] if str(o.h2.a1["how"]) in ["leaps", "runs"] else o.world)
		else:
			others.append(o.world)
	var ahead: Vector2 = hero.world + going(hero) * 0.7
	var best := Vector2.INF
	var bv := -INF
	var a0 := randf() * TAU
	for ring in 4:
		var r: float = [4.4, 5.1, 5.8, 3.6][ring]
		# (nearer than it likes only where there is nothing else)
		if ring == 3 and best != Vector2.INF:
			break
		for k in 20:
			var p: Vector2 = hero.world + Vector2.from_angle(a0 + k * TAU / 20.0 + ring * 0.11) * r
			var d: float = m.world.distance_to(p)
			if d > far or d < (0.5 if leaps else 1.3) or p.distance_to(ahead) < NOT_ON_HIM or thieves.any(func(q): return q.distance_to(p) < 1.2) or not _can_stand(m, hero, p) or not m.mgr.sees(p, hero.world):
				continue
			if not leaps and (not _line(m, m.world, p) or _near_line(hero.world, m.world, p) < minf(2.2, m.world.distance_to(hero.world))):
				continue
			var v := randf() * 0.8 - absf(d - 2.6) * 0.35
			for q in others:
				if q.distance_to(p) < 2.6 and q.distance_to(hero.world) < r:
					v += 0.5
			if v > bv:
				bv = v
				best = p
	if best == Vector2.INF and leaps:
		# (none so far from him: the free place nearest to its foot that is not on him)
		for k in 48:
			var p: Vector2 = m.world + Vector2.from_angle(k * 2.39996) * (0.25 + k * 0.09)
			if p.distance_to(hero.world) > 2.4 and p.distance_to(ahead) > 1.6 and _can_stand(m, hero, p):
				return p
	return best


## How near the line from `a` to `b` comes to `p`.
static func _near_line(p: Vector2, a: Vector2, b: Vector2) -> float:
	return p.distance_to(Geometry2D.get_closest_point_to_segment(p, a, b))


## Off to another place, on all fours; none to be had: where the ways lead, or it stays where it is.
func _away(m, hero) -> void:
	var p := _place_for(m, hero, 5.2)
	a1["b"] = p
	_how("runs")


func _run(m, dt: float, dist: float, hero) -> void:
	var to: Vector2 = a1["b"]
	var way := Vector2.ZERO
	if to != Vector2.INF:
		way = to - m.world
		if way.length() < 0.25 or float(a1["t"]) > RUNS:
			_there()
			return
	elif not hero.alive:
		_there()
		return
	elif dist > KEEPS[1] or not m.sees_hero(hero):
		# (he has gone on: after him by the floor's ways, till it is where it likes to be)
		way = m.mgr.flow_dir(m.world)
		if way == Vector2.ZERO:
			_there()
			return
		if float(a1["t"]) > 0.8:
			_away(m, hero)
			return
	else:
		# (shut in: away from him along whatever is free, a moment)
		way = m.world - hero.world
		if float(a1["t"]) > 0.6:
			_there()
			return
	m.face = turned(m.face, way, dt * 14.0)
	var sp: float = m.speed * m.slow() * 1.12
	gt += dt * sp / float(GAIT["pace"])
	if not went(m, m.face * sp * dt, 0.2):
		_there()


func _there() -> void:
	a1["next"] = randf_range(WAITS[0], WAITS[1])
	_how("finds" if a1.get("empty", false) else "squats")
	a1["empty"] = false


func start(m, _a: Dictionary, _hero) -> void:
	voice(m, "jun_mon_laugh", 0.9, 3.0)


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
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


func end(m, _a: Dictionary, hero) -> void:
	a1["empty"] = true
	_away(m, hero)


func broken(_m, _a: Dictionary, _hero) -> void:
	if not str(a1["how"]) in ["falls", "dazed"]:
		_how("squats")


func died(m) -> void:
	leaves(m, m.world, 8, 30.0)
	voice(m, "jun_mon_die", 1.0, 0.2)


func rings(_m, _dmg: float, _crit: bool) -> void:
	pass
