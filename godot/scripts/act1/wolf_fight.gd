## THE MIST WOLF'S FIGHT THOUGHT ANEW (drawn first: docs/audit/2026-12-23/wolf-fight/), in place of mistwolf.gd's five moves. WOLF_FIGHT, off;
## `--wolffight=1` (it needs WOLF_ANEW: its pictures are that figure's). THE FOG IS ITS BODY: where there is none it cannot be (act1/wolf_ground.gd).
##   IT WALKS (`prowl`) round the hero through its fog, slowly, its nose along the ground, and not onto ground that is cut bare; it can be struck.
##   IT LIES DOWN IN IT (`sink`) and is not there (`under`): nothing reaches it. What is seen is its wake, coming: always at least a second.
##   THE SNAP, half of all it does: from where the fog reaches nearest him; a hump first, then head and forequarters out of it, teeth; and fog again. Struck
##     while its head is out it TUMBLES, whole; where the ground under it is cut bare it cannot slip away, and lies there more than twice as long.
extends "res://scripts/act1/f9_boss.gd"

const WolfAnew := preload("res://scripts/act1/mistwolf_anew.gd")
const Ground := preload("res://scripts/act1/wolf_ground.gd")

static var WOLF_FIGHT := false

## Its walk, tiles a second; a round of its pictures. How far off him it keeps.
const PROWL := {"pace": 1.5, "round": 1.0, "near": 3.4, "far": 4.8, "least": 1.5, "most": 2.7}
const SINK := 0.4
## Under the fog: how fast, how long at least; how far before him it comes up (tiles); the hump before the snap, seconds.
const UNDER := {"pace": 6.5, "least": 1.05, "off": 1.95, "hump": 0.24}
## (its picture's: src/art/mist_wolf_anew_moves.ts SNAP, TUMBLE) When its jaws shut, when it is gone; between which it can be struck; how far before it, and
## how far to either side, they reach (tiles).
const SNAP := {"shut": 0.24, "gone": 0.75, "from": 0.06, "to": 0.56, "far": 2.35, "back": 0.5, "wide": 0.62, "again": 0.45}
const TUMBLE := {"kick": 0.45, "up": 1.25, "long": 2.15, "lies": 0.35, "bare": 2.1, "thrown": 0.8}
## Fog thinner than this is bare ground to it.
const BARE := 0.42

var ph := "prowl"
var pt := 0.0
## (how long this one lasts; which way round him it walks; where it is going under the fog, and from where)
var lasts := 2.0
var turn := 1.0
var done := false
var loops := 0.0
var trail: Array = []
var ground = null
## How often each was done and how often it struck (the checks').
var tally := {"snap": [0, 0], "tumble": [0, 0], "bare": [0, 0]}


func gait() -> Dictionary:
	return {"pace": 2.4, "cycle": 0.625, "setOff": 0.0, "halt": 0.0, "stopAt": 2.0, "slack": 0.6, "trueBack": true}


func flash_k(_m) -> float:
	return 0.0


func own_voice(_m) -> bool:
	return true


func struck_voice(m) -> void:
	WolfAnew.struck(m)


func reachable(_m) -> bool:
	match ph:
		"under":
			return false
		"sink", "rise":
			return pt < 0.25 if ph == "sink" else pt > 0.15
		"snap":
			return pt >= float(SNAP["from"]) and pt <= float(SNAP["to"])
	return true


func aloft(_m) -> bool:
	return ph == "under" or ph == "snap"


func to(next: String, secs := 0.0) -> void:
	ph = next
	pt = 0.0
	lasts = secs
	done = false


func shown(m) -> Dictionary:
	if m.dead or m.frozen_t > 0.0:
		return {}
	match ph:
		"prowl":
			return {"list": "nose", "i": posmod(floori(gt * 20.0), 20)}
		"sink":
			return {"list": "sink", "i": floori(pt * 20.0)}
		"rise":
			return {"list": "sink", "i": 8 - floori(pt * 20.0)}
		"under":
			return {"hide": true}
		"snap":
			return {"list": "snap", "i": floori(pt * 30.0)}
		"tumble":
			# (it kicks as long as it lies)
			var k := float(TUMBLE["kick"])
			var span := float(TUMBLE["up"]) - k
			var s := pt
			if pt > k:
				var over := pt - k
				var whole := float(lasts) - k
				s = k + fmod(over, span) if over < whole else float(TUMBLE["up"]) + over - whole
			return {"list": "tumble", "i": floori(s * 20.0)}
	return {}


func spawned(_m) -> void:
	to("prowl", 1.2)


func died(m) -> void:
	_fog(m)
	if ground != null:
		ground.fresh()


func broken(_m, _a: Dictionary, _hero) -> void:
	pass


func _fog(m):
	if ground == null or not is_instance_valid(ground):
		ground = Ground.of(m)
	return ground


func fog_at(p: Vector2) -> float:
	return ground.at(p) if ground != null and is_instance_valid(ground) else 1.0


## (mistwolf_anew.gd hold: while the hero is near) Its walk from the side it is seen from and those beside it, its snap from where it goes; its fall once low.
func holds(m) -> void:
	_fog(m)
	for turn_ in ([0.0, 0.785, -0.785] if ph == "prowl" or ph == "rise" else [0.0]):
		var f: Vector2 = m.face.rotated(turn_)
		m.art.want("nose", m.art.side_of(f.x, f.y)[0])
	var d: Vector2 = m.mgr.hero.world - (_along(path, 1.0, m.mgr.hero.world) if ph == "under" else m.world)
	if ph == "under" or ph == "sink":
		m.art.want("snap", m.art.side_of(d.x, d.y)[0])
	elif ph == "snap":
		var f: Vector2 = Stoker.FRAMES[Stoker.nearest_frame(m.face)]["f"]
		m.art.want("tumble", m.art.side_of(f.x, f.y)[0])
	if m.life < m.max_life * 0.3:
		m.art.want("die", m.art.side_of(m.face.x, m.face.y)[0])


func ok(m, p: Vector2) -> bool:
	return m.mgr.map.walkable(floori(p.x), floori(p.y)) and m.mgr.clear(p.x, p.y, 0.4, false)


func step(m, dt: float, hero) -> void:
	_struck = m.struck_t
	m._cd = 0.5
	m.state = "chase"
	act = null
	_fog(m)
	if ground != null:
		ground.fresh()
	var was := pt
	pt += dt * (1.0 if ph == "tumble" else m.wind_chill())
	var d: Vector2 = hero.world - m.world
	match ph:
		"prowl":
			_prowl(m, dt, hero, d)
		"sink":
			if pt >= SINK:
				_dive(m, hero)
		"rise":
			if pt >= SINK:
				turn = 1.0 if randf() < 0.5 else -1.0
				to("prowl", randf_range(PROWL["least"], PROWL["most"]))
		"under":
			_under(m, dt, hero)
		"snap":
			_snap(m, was, dt, hero)
		"tumble":
			_tumble(m, dt, hero)
	if ph != "under":
		trail.clear()
	m._set_list("idle")


# --- it walks ---

func _prowl(m, dt: float, hero, d: Vector2) -> void:
	var far := d.length()
	var u := d / maxf(far, 0.01)
	var way := u.orthogonal() * turn + u * clampf((far - 4.1) * 0.8, -1.0, 1.0)
	way = way.normalized()
	# (it does not walk onto bare ground, nor against the trees: the other way round, or off to where its fog lies whole)
	var here := fog_at(m.world)
	var best := way
	var worth := -INF
	for a in [0.0, 0.5, -0.5, 1.0, -1.0, 1.6, -1.6, 2.4, -2.4, PI]:
		var w := way.rotated(a)
		var p: Vector2 = m.world + w * 0.9
		if not ok(m, p):
			continue
		var v := -absf(a) * 0.5 + 2.6 * minf(fog_at(p), 0.8) + 0.8 * fog_at(m.world + w * 1.8)
		if v > worth:
			worth = v
			best = w
	if best.dot(u.orthogonal() * turn) < -0.3 and here > BARE:
		turn = -turn
	# (it turns as a beast does, not at once)
	var to_: float = m.face.angle_to(best)
	m.face = m.face.rotated(clampf(to_, -3.2 * dt, 3.2 * dt)).normalized()
	# (it gives way to one who comes at it, faster than it walks and slower than he runs)
	var hurry := 1.7 if here < BARE or far < 2.4 else 1.0
	var before: Vector2 = m.world
	slide(m, m.face * float(PROWL["pace"]) * hurry * m.slow() * dt)
	gt += (m.world.distance_to(before) / float(PROWL["pace"])) / float(PROWL["round"])
	# (only where its fog lies whole can it lie down in it)
	# (and not at the point of his blade; hunted long enough, wherever it is)
	if hero.alive and ((pt >= lasts and here > 0.7 and far > 2.0) or pt > lasts + 3.0):
		m.mgr.voice("smoke_puff", 0.2, -9.0)
		to("sink")


# --- under the fog ---

## Under it goes. It comes at him as a beast does at a fire: off first, round him, and in; never through him. Of the ways round, the one that lies most in its
## fog: its wake is to be seen.
func _dive(m, hero) -> void:
	to("under", UNDER["least"])
	hump_t = 0.0
	trail.clear()
	var off: Vector2 = m.world - hero.world
	var r0 := off.length()
	var a0 := off.angle()
	var worth := -INF
	for k in 14:
		var a1 := a0 + [0.5, -0.5, 0.9, -0.9, 1.4, -1.4, 1.9, -1.9, 2.4, -2.4, 2.9, -2.9, 0.1, -0.1][k] as float
		for out in [4.5, 3.5]:
			for r1 in [UNDER["off"], 2.7]:
				var w := [r0, a0, maxf(out, r0), a1, float(r1)]
				var end: Vector2 = _along(w, 1.0, hero.world)
				if not ok(m, end) or fog_at(end) < BARE:
					continue
				var got := randf() * 1.8 - (float(r1) - 1.95) * 2.5
				for i in range(1, 10):
					got += minf(fog_at(_along(w, i / 10.0, hero.world)), 0.8) * 1.6
				if got > worth:
					worth = got
					path = w
	# (he has cut all round him away: it stays off)
	if worth == -INF:
		_up(m)
		return
	var L := 0.0
	var p: Vector2 = m.world
	for i in range(1, 11):
		var q := _along(path, i / 10.0, hero.world)
		L += p.distance_to(q)
		p = q
	lasts = maxf(float(UNDER["least"]), L / float(UNDER["pace"]))


## [how far off him it began, on which side of him; how far off it goes first; on which side it comes in, and how near] and where it is on that way, `u` of it.
var path: Array = [4.0, 0.0, 4.0, 0.0, 1.95]


func _along(w: Array, u: float, him: Vector2) -> Vector2:
	var r: float = lerpf(w[0], w[2], smoothstep(0.0, 0.42, u)) if u < 0.42 else lerpf(w[2], w[4], pow((u - 0.42) / 0.58, 1.25))
	var a: float = lerpf(w[1], w[3], smoothstep(0.0, 0.82, u))
	var p := him + Vector2.from_angle(a) * r
	if ground != null and p.distance_to(ground.home) > 7.0:
		p = ground.home + (p - ground.home).normalized() * 7.0
	return p


func _under(m, dt: float, hero) -> void:
	if hump_t > 0.0:
		hump_t -= dt
		_wake(dt)
		var k := 1.0 - hump_t / float(UNDER["hump"])
		ground.hump(m.world + m.face * 0.35, 1.15, 0.85, 14.0 + 24.0 * k, m.face)
		if hump_t <= 0.0:
			to("snap", SNAP["gone"])
			trail.clear()
			_count("snap", 0)
			m.mgr.used["mistwolf_snap"] = m.mgr.used.get("mistwolf_snap", 0) + 1
			m.mgr.voice("gust", 0.05, -3.0)
		return
	var v: Vector2 = _along(path, clampf(pt / lasts, 0.0, 1.0), hero.world) - m.world
	var p: Vector2 = m.world + v
	if v.length() > 0.002:
		m.face = v.normalized()
	# (nothing bars it: it is fog)
	m.world = p if v.length() < 0.5 else m.world + v.normalized() * 0.5
	if trail.is_empty() or (trail[-1][0] as Vector2).distance_to(m.world) > 0.2:
		trail.append([m.world, 0.0])
	_wake(dt)
	ground.hump(m.world + m.face * 0.15, 1.25, 0.7, 22.0, m.face)
	if pt >= lasts:
		var d: Vector2 = hero.world - m.world
		# (he has gone, or has cut all round him away: it goes off, and walks again)
		if not hero.alive or d.length() > 4.2 or fog_at(m.world) < BARE * 0.7 or not ok(m, m.world):
			_up(m)
			return
		m.face = d.normalized()
		hump_t = UNDER["hump"]


var hump_t := 0.0


## The wake behind it: a furrow that falls in again, its two lips thrown off it and wider as they go.
func _wake(dt: float) -> void:
	if ground == null:
		return
	for i in range(trail.size() - 1, -1, -1):
		trail[i][1] += dt
		if float(trail[i][1]) > 1.1:
			trail.remove_at(i)
	for i in range(1, trail.size()):
		var p: Vector2 = trail[i][0]
		var w: Vector2 = (p - (trail[i - 1][0] as Vector2)).normalized()
		var old: float = float(trail[i][1]) / 1.1
		var s := w.orthogonal() * (0.42 + 0.8 * old)
		var k := (1.0 - old) * minf(1.0, float(trail[i][1]) * 8.0 + 0.2)
		ground.part(p, 0.42 + 0.4 * old, 1.0 * k)
		ground.hump(p + s, 0.62, 0.36, 8.0 * k, w)
		ground.hump(p - s, 0.62, 0.36, 8.0 * k, w)


func _up(m) -> void:
	# (up again where its fog lies whole, a little off)
	var hero = m.mgr.hero
	for i in 24:
		var p: Vector2 = hero.world + Vector2.from_angle(randf() * TAU) * randf_range(3.6, 5.0)
		if ok(m, p) and fog_at(p) > 0.7 and p.distance_to(ground.home) < 7.5:
			m.world = p
			break
	var d: Vector2 = hero.world - m.world
	m.face = d.orthogonal().normalized() * (1.0 if randf() < 0.5 else -1.0)
	hump_t = 0.0
	to("rise")


# --- the snap ---

func _snap(m, was: float, _dt: float, hero) -> void:
	# (what it comes up through: torn open round it, thrown up behind)
	var k := clampf(pt / 0.12, 0.0, 1.0) * (1.0 - clampf((pt - 0.45) / 0.3, 0.0, 1.0))
	ground.part(m.world + m.face * 0.9, 1.0, 0.8 * k)
	ground.hump(m.world - m.face * 0.5, 1.0, 0.75, 26.0 * k, m.face)
	if crossed(was, pt, SNAP["shut"]):
		m.mgr.voice("atkBite", 0.1, -1.0)
		var d: Vector2 = hero.world - m.world
		var f := d.dot(m.face)
		var l: float = absf(d.dot(m.face.orthogonal()))
		if f > -float(SNAP["back"]) and f < float(SNAP["far"]) and l < float(SNAP["wide"]) + HERO_R and open_to(hero):
			m.fear_move = "bite"
			var p := {"dmg": m._roll(), "by": m.blow()}
			strike_hero(m, hero, p, 1.0, m.world)
			m.fear_move = ""
			beat(m, hero, "bite")
			_count("snap", 1)
	# (struck while its head is out: over it goes)
	if m.struck_t < 0.05 and pt > float(SNAP["from"]) and pt < float(SNAP["to"]) + 0.06 and m.struck_t < pt:
		_over(m, hero)
		return
	if pt >= float(SNAP["gone"]):
		if hero.alive and randf() < float(SNAP["again"]) and not done:
			_dive(m, hero)
		else:
			_up(m)


func _over(m, hero) -> void:
	# (its pictures of it are from the floor's four ways)
	var k := Stoker.nearest_frame(m.face)
	m.face = Stoker.FRAMES[k]["f"]
	thrown = (m.world - hero.world).normalized()
	to("tumble", float(TUMBLE["up"]) + float(TUMBLE["lies"]))
	_count("tumble", 0)
	m.mgr.voice("wolf_hurt", 0.0, 0.0)
	m.mgr.voice("slam", 0.0, -9.0)
	m.mgr.used["mistwolf_tumble"] = m.mgr.used.get("mistwolf_tumble", 0) + 1
	hero.kick(5.0)
	if m.mgr.fx != null:
		m.mgr.fx.hold(0.09)


var thrown := Vector2.ZERO


func _tumble(m, dt: float, _hero) -> void:
	if pt < 0.36:
		slide(m, thrown * float(TUMBLE["thrown"]) / 0.36 * dt)
	# (its weight coming down throws the fog off either side; what lies round it stays pressed)
	var k := clampf((pt - 0.2) / 0.16, 0.0, 1.0) * (1.0 - clampf((pt - lasts) / 0.8, 0.0, 1.0))
	ground.part(m.world, 1.35, 0.5 * k)
	if pt > 0.3 and pt < 0.75:
		var q := (pt - 0.3) / 0.45
		for i in 10:
			ground.hump(m.world + Vector2.from_angle(i * TAU / 10.0 + 0.3) * (1.0 + 1.2 * q), 0.45, 0.4, 22.0 * (1.0 - q), Vector2.from_angle(i * TAU / 10.0 + 1.87))
	# (does it lie on bare ground? then there is nothing to slip away into)
	if not done and pt > 0.5:
		done = true
		if fog_at(m.world) < BARE:
			lasts += float(TUMBLE["bare"])
			_count("bare", 0)
	if pt >= lasts + float(TUMBLE["long"]) - float(TUMBLE["up"]):
		# (where the ground is bare it cannot slip away: it must walk to its fog first)
		if fog_at(m.world) > 0.7:
			to("sink")
		else:
			to("prowl", 0.3)


func _count(what: String, i: int) -> void:
	tally[what][i] += 1
