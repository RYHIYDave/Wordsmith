## THE SHAMBLING MUMMIES: SLOW, AND ON YOU. They come on at their own gaits; within two and a half tiles one sags back over its heels, its arms drawn behind
## it (the warning, more than half a second), and throws itself after its two hands. What it catches it hangs on to: he is slowed, the more of
## them the more, three at most; while they hang they do no other harm. ANY BLOW OF HIS THROWS THEM OFF, all of them that hang on him at once,
## arms flung out and linen flying; so does his evade; so do two and a half seconds.
##   THE RUSH (list `attack`, 54 frames): back to frame 17, on him at 22 (0.73 s); it has missed, it stands there spent for a second.
extends "res://scripts/tombfolk/tomb.gd"

const GAIT := {"pace": 0.46, "cycle": 1.0 / 30.0, "setOff": 0.0, "halt": 0.0, "stopAt": 1.4, "slack": 0.3, "trueBack": true}
const ACTS := [
	{"id": "tomb_mummy:rush", "clip": "attack", "long": 54.0 / 30.0, "hit": 22.0 / 30.0, "dmg": 0.8, "cooldown": 0.0, "first": 0.0, "after": 1.4, "near": 0.0, "far": 2.55, "forced": true},
]
## (its last two steps, tomb_mummy.ts GO: lengths of its own by frame)
const RUSH := [[17, 0.0], [18, 3.0], [19, 8.0], [20, 14.0], [21, 37.0], [22, 62.0]]
const LONG := 62.0
const HANGS := {"most": 3, "secs": 2.5, "at": 0.46, "slow": [1.0, 0.72, 0.5, 0.36]}
const OUT := 84.0
const RAISED := 72.0
const THROWN := 34.0


func gait() -> Dictionary:
	return GAIT


func acts() -> Array:
	return ACTS


## (`on`: seconds it has hung on him, under 0 not; `off`: frames since it was thrown off; `out`: frames of its coming out of a wall; `up`: frames
## of the priest's raising it; `by`: the priest whose it is)
func spawned(m) -> void:
	a1 = {"on": -1.0, "off": -1.0, "out": -1.0, "up": -1.0, "by": null, "far": 1.0, "push": Vector2.ZERO, "look": 0.0, "low": false}
	if m.a1_in.has("up"):
		a1["up"] = 0.0
		a1["by"] = m.a1_in.get("by")


static func hangs(m) -> bool:
	return m.h2 != null and float(m.h2.a1.get("on", -1.0)) >= 0.0


## Those who hang on him; `coming`: and those throwing themselves at him. Gone through once a frame, for all of them: who is awake, who hangs on
## him, who is on the way.
static var _seen_at := -1
static var _of := 0
static var _awake: Array = []
static var _hung: Array = []
static var _coming: Array = []
static func _look(mgr) -> void:
	var f := Engine.get_process_frames()
	if f == _seen_at and _of == mgr.get_instance_id():
		return
	_seen_at = f
	_of = mgr.get_instance_id()
	_awake = []
	_hung = []
	_coming = []
	for o in mgr.list:
		if not is_instance_valid(o) or o.dead or o.held_in or o.state == "sleep":
			continue
		_awake.append(o)
		if o.kind != "tomb_mummy":
			continue
		if hangs(o):
			_hung.append(o)
		elif o.state == "act" and o.h2.act != null and float(o.h2.act["t"]) < 23.0 / FPS:
			_coming.append(o)


static func on_him(mgr, coming := false) -> Array:
	_look(mgr)
	var ok := func(o): return is_instance_valid(o) and not o.dead
	return (_hung + _coming if coming else _hung).filter(ok)


func reachable(m) -> bool:
	return m.dead or (float(a1["up"]) < 0.0 or float(a1["up"]) > 46.0)


func aloft(_m) -> bool:
	return float(a1["on"]) >= 0.0 or (float(a1["off"]) >= 0.0 and float(a1["off"]) < 9.0) or (float(a1["out"]) >= 0.0 and float(a1["out"]) < 60.0)


## (drawn before him while it hangs on him, from whichever side)
func over(_m) -> float:
	return 1.6 if float(a1["on"]) >= 0.0 else 0.0


func shown(m) -> Dictionary:
	var its := super.shown(m)
	# (come apart, there is nothing of it but what lies: fallen.gd)
	if m.dead and m._anim_t * FPS >= 47.0:
		return {"hide": true}
	if m.dead or not its.is_empty():
		return its
	for q in [["out", "wall"], ["up", "raised"], ["off", "thrown"]]:
		if float(a1[q[0]]) >= 0.0:
			return {"list": q[1], "i": floori(float(a1[q[0]]))}
	if float(a1["on"]) >= 0.0:
		return {"list": "cling" if a1["low"] else "hang", "i": floori(float(a1["on"]) * FPS) % 28}
	if m.state != "act" and burns(m):
		return {"list": "burn", "i": floori(fmod(m._anim_t + m.own_seed * 2.0, 1.6) * FPS)}
	return its


## THROWN OFF HIM.
func let_go(m, hard := true) -> void:
	a1["on"] = -1.0
	_hung.erase(m)
	a1["off"] = 0.0 if hard else 12.0
	m._cd = randf_range(1.3, 2.0)
	_to("stand")


func tick(m, dt: float, dist: float, hero) -> bool:
	if act != null:
		return false
	m.state = "chase"
	var k: float = m.slow() * m.rage()
	if float(a1["out"]) >= 0.0:
		a1["out"] = float(a1["out"]) + dt * FPS * 1.2
		if float(a1["out"]) >= OUT:
			a1["out"] = -1.0
			m._cd = randf_range(0.2, 0.8)
		return true
	if float(a1["up"]) >= 0.0:
		a1["up"] = float(a1["up"]) + dt * FPS
		if float(a1["up"]) >= RAISED:
			a1["up"] = -1.0
			m._cd = 0.6
		return true
	if float(a1["off"]) >= 0.0:
		var f0: float = a1["off"]
		var f1 := f0 + dt * FPS
		a1["off"] = f1
		var e0 := 1.0 - pow(1.0 - minf(1.0, f0 / 13.0), 2.0)
		var e1 := 1.0 - pow(1.0 - minf(1.0, f1 / 13.0), 2.0)
		slide(m, -way4(m.face) * (e1 - e0) * 46.0 / TILE3)
		if f0 < 13.0 and f1 >= 13.0:
			dust(m, m.world, 14.0)
			sound(m, "step_gravel", 0.5)
		if f1 >= THROWN:
			a1["off"] = -1.0
		return true
	if float(a1["on"]) >= 0.0:
		_hang(m, dt, hero)
		return true
	if burns(m):
		# (it reels where it stands, and back out of it)
		mode = "stand"
		slide(m, -way4(m.face) * 0.35 * dt)
		return true
	if not hero.alive:
		stands_still(m)
		_show(m)
		return true
	var los: bool = m.sees_hero(hero)
	var to: Vector2 = hero.world - m.world
	var f := to / maxf(0.01, dist)
	if los and m._cd <= 0.0 and dist < float(ACTS[0]["far"]) and dist > 0.5 and on_him(m.mgr, true).size() < int(HANGS["most"]) and book(m, float(ACTS[0]["hit"])):
		start_act(m, ACTS, 0, hero)
		return true
	_apart(m, dt)
	if los and dist < 1.9 and dist > 1.0 and (a1["push"] as Vector2).length() < 0.3:
		# (its turn is not come: it stands and sways, near)
		turn(m, f)
		stands_still(m)
		gt += dt
		_show(m)
		return true
	var way: Vector2 = f * (1.0 if dist > 1.2 else -0.6) if los and dist < 3.0 else Lanes.way(m, hero)
	if way == Vector2.ZERO and (a1["push"] as Vector2) == Vector2.ZERO:
		stands_still(m)
		gt += dt
		_show(m)
		return true
	var v: Vector2 = way.normalized() + a1["push"]
	if v.length() > 0.05:
		goes(m, v, m.speed * k * clampf(v.length(), 0.4, 1.0), dt, float(GAIT["pace"]), true)
	_show(m)
	return true


## Room about each: away from those of its own nearest it (looked for seven times a second, each in its own moment).
func _apart(m, dt: float) -> void:
	a1["look"] = float(a1["look"]) - dt
	if float(a1["look"]) > 0.0:
		return
	a1["look"] = 0.12 + 0.05 * m.own_seed
	var v := Vector2.ZERO
	_look(m.mgr)
	var at: Vector2 = m.world
	for o in _awake:
		if not is_instance_valid(o) or o == m or o.dead:
			continue
		var d: Vector2 = at - o.world
		if absf(d.x) > 1.05 or absf(d.y) > 1.05:
			continue
		var l := d.length()
		if l < 1.05 and l > 0.001:
			v += d / l * (1.05 - l) * 1.6
	a1["push"] = v.limit_length(1.1)


func start(m, _a: Dictionary, hero) -> void:
	turn(m, hero.world - m.world)
	_coming.append(m)
	sound(m, "hushed_aggro", 0.5)
	a1["far"] = 1.0


func acting(m, a: Dictionary, t0: float, t1: float, _dt: float, hero) -> void:
	var f0 := t0 * FPS
	var f1 := t1 * FPS
	if f0 < 15.0 and hero.alive:
		turn(m, m.face.slerp((hero.world - m.world).normalized(), 0.2) if hero.world.distance_to(m.world) > 0.05 else m.face)
	if crossed(t0, t1, 17.0 / FPS):
		# (as far as he is, no further than it can)
		a1["far"] = clampf((hero.world.distance_to(m.world) - float(HANGS["at"]) - 0.1) / (LONG / TILE3), 0.15, 1.15)
		a1["way"] = m.face
		sound(m, "swing", 0.45)
	if f1 > 17.0 and f0 < 22.0:
		slide(m, Vector2(a1.get("way", m.face)) * (along(RUSH, f1) - along(RUSH, f0)) / TILE3 * float(a1["far"]))
	if crossed(t0, t1, float(a["hit"])):
		var r := rel(m, hero)
		if r.x > -0.35 and r.x < 1.25 and absf(r.y) < 0.62 and open_to(hero):
			if strikes(m, hero, a, Vector2.ZERO, 0.0, 2.0):
				sound(m, "atkClub", 0.5)
			if on_him(m.mgr).size() < int(HANGS["most"]):
				_take_hold(m, hero)
				return
		else:
			dust(m, m.world + m.face * 0.6, 12.0)
	if crossed(t0, t1, 30.0 / FPS):
		sound(m, "step_gravel", 0.4)


func _take_hold(m, hero) -> void:
	act = null
	m.state = "chase"
	a1["on"] = 0.0
	_coming.erase(m)
	a1["low"] = on_him(m.mgr).size() >= 2 or m.art.name == "mummy_onearm"
	_hung.append(m)
	a1["hx"] = hero.world
	a1["was"] = m.struck_t
	m._cd = 1.5


func _hang(m, dt: float, hero) -> void:
	var t: float = float(a1["on"]) + dt
	a1["on"] = t
	mode = "stand"
	var off: Vector2 = -way4(m.face) * float(HANGS["at"])
	# (three on him do not hang in one place: each from its own side of the way it came)
	off += left_of(way4(m.face)) * (fmod(m.own_seed * 3.7, 1.0) - 0.5) * 0.4
	var at: Vector2 = hero.world + off
	var gone: bool = hero.world.distance_to(a1["hx"]) > 1.2 or hero._act == "lunge" or not hero.alive
	a1["hx"] = hero.world
	if gone or not m.mgr.clear(at.x, at.y, 0.2):
		let_go(m, gone)
		return
	m.world = m.world.move_toward(at, dt * 6.0) if t < 0.25 else at
	# HE STRUCK IT: all that hang on him are torn off
	if m.struck_t < float(a1["was"]) and m.struck_t < 0.2 and not m.dead:
		free_him(m.mgr, hero)
		return
	a1["was"] = m.struck_t
	if t >= float(HANGS["secs"]):
		let_go(m, false)


## HE TEARS FREE: every one of them off him in the same moment.
static func free_him(mgr, hero) -> void:
	var L := on_him(mgr)
	if L.is_empty():
		return
	for o in L:
		o.h2.let_go(o)
	hero.kick(1.6 + 1.0 * L.size())
	mgr.sfx.play("punchWhoosh", -3.0)
	if L.size() > 1:
		mgr.sfx.play("break_bone", -8.0)
	mgr.used["tomb_free"] = int(mgr.used.get("tomb_free", 0)) + 1


func broken(_m, _a: Dictionary, _hero) -> void:
	a1["on"] = -1.0


func died(m) -> void:
	# (one of those on him cut down: the rest are off him too)
	if float(a1["on"]) >= 0.0:
		a1["on"] = -1.0
		if m.mgr.hero != null:
			free_him(m.mgr, m.mgr.hero)
	a1["out"] = -1.0
	a1["up"] = -1.0
	a1["off"] = -1.0
	sound(m, "break_bone", 0.4)
	dust(m, m.world, 20.0)
	var D = floor_of(m)
	if D != null and "_tomb" in D and D._tomb != null:
		D._tomb.fallen.lay(m)
