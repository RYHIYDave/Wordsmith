## THE MOTH'S NEW FIGHT (floor 20; moth_anew.gd MOTH_ANEW on; drawn first, docs/audit/2026-12-23/moth-anew/fight_drawn.png). In place of act3/moth.gd's
## moves while the switch is on; what the rest of the game asks of her (her thirds of life, her profile, the songbird) is still there under it.
##   HER BODY HITS. She is posed limb by limb (moth_fight_poses.gd), her rig (moth_anew_rig.gd) says where every foot and wing edge truly is, and whoever
##     a low one passes through is struck (`_sweep`). Her warning is her wind-up and her own shadow on the stones (moth_fight_fx.gd).
##   HER LIFE IN THIRDS: act 1 THE LIGHT (on the wing round the tower, always drawn back to the lamp), act 2 SHE LANDS, act 3 THE LAST NIGHT.
##   THE FORELEG is her everyday blow, about half of all she does; a great move never comes again within `AGAIN` seconds.
extends "res://scripts/act3/moth.gd"

const Poses := preload("res://scripts/act3/moth_fight_poses.gd")
const Rig := preload("res://scripts/act3/moth_anew_rig.gd")
const TILE := 39.19
const AGAIN := 14.0
## (the lamp flares so often, seconds; the first time)
const FLARE := [25.0, 15.0]
## Of her whole life: what a wing on fire costs her; how much he must take from her at the glass to light it.
const BURNS := 0.07
const SHOVES := 0.035
const LIFE_K := 1.0
## What each blow is of her roll.
const HITS := {"stab": 0.62, "pass": 1.05, "legs": 0.62, "clap": 1.15, "rush": 0.6, "tumble": 1.0, "fire": 0.12}

## Where she truly is (the game keeps her on the stones: what is off them is not seen; her picture stands off by the rest).
var pos := Vector2.ZERO
var move := "hover"
var t := 0.0
var K := {}
var vel := Vector2.ZERO
## (how much higher than her pose she is; her wings' beat, and how quick it goes)
var up := 0.0
var beat_at := 0.0
var beat_rate := 0.7
var since := {}
var stabs := 0
var rest := 0.6
var lamp_t: float = FLARE[1]
var lamp := 1.0
var flare := -1.0
var scars := Vector4.ZERO
var stage := 1
var fx = null
var top := Vector2.ZERO
var top_r := 8.2
var told: Array = []
var ended := false
var _limbs := {}
var _prev := {}
var _struck_by := {}
var _side := 1.0
var _hurt_from := 0.0
var _far := 0.0


func begun(m) -> void:
	super(m)
	m.max_life = maxf(1.0, roundf(m.max_life * LIFE_K))
	m.life = m.max_life
	m.set_meta("own_ring", true)


# --- what the game asks of her ---

func perched() -> bool:
	return false


func gone() -> bool:
	return _far > 10.5 or up > 170.0


func reachable(_m) -> bool:
	return not gone()


func invulnerable(_m) -> bool:
	return move == "drop"


func life_floor(m) -> float:
	return m.max_life * ([0.0, 2.0 / 3.0, 1.0 / 3.0, 0.0][stage] as float)


func shown(_m) -> Dictionary:
	return {}


func aloft(_m) -> bool:
	return true


func phase_now(_m) -> int:
	return stage - 1


# --- her clock ---

func step(m, dt: float, hero) -> void:
	_struck = m.struck_t
	if fx == null or not is_instance_valid(fx):
		_first(m)
	t += dt
	for k in since:
		since[k] += dt
	_far = pos.distance_to(top)
	beat_at += dt * beat_rate
	_lamp(m, dt)
	_sweep(m, hero)
	call("_" + move, m, dt, hero)
	var d: Vector2 = pos - top
	m.world = top + d.limit_length(top_r - 0.4)
	m.tug = Iso.to_screen(pos.x, pos.y) - Iso.to_screen(m.world.x, m.world.y)
	# (he is always seen before her, wherever under her he stands)
	# (over the near wall, where she lies half across it)
	m.z_index = 1 if move in ["tumble", "dazed"] or d.x + d.y > 6.0 else 0
	hero.z_index = 2 if not gone() and hero.world.distance_to(pos) < 6.0 else 0
	m.state = "act" if move != "hover" else "chase"
	m._set_list("idle")


func _first(m) -> void:
	var T: Dictionary = m.mgr.map.land["tower"]["top"]
	top = Vector2(float(T["cx"]), float(T["cy"]))
	top_r = float(T["r"])
	pos = m.world
	m.tree_exiting.connect(func(): if is_instance_valid(m.mgr.hero): m.mgr.hero.z_index = 0)
	fx = load("res://scripts/act3/moth_fight_fx.gd").new()
	fx.of = self
	fx.m = m
	m.mgr.perils.add_child(fx)
	m.tree_exiting.connect(fx.queue_free)
	for k in ["pass", "legs", "clap"]:
		since[k] = 99.0
	_hurt_from = m.life


## Into another move of hers.
func go(m, next: String, more := {}) -> void:
	move = next
	t = 0.0
	K = more
	_struck_by.clear()
	_prev.clear()
	_limbs = {}
	told.append([next, m.mgr.main._play_clock if m.mgr.main != null and "_play_clock" in m.mgr.main else 0.0])
	m.mgr.used["moth_" + next] = m.mgr.used.get("moth_" + next, 0) + 1


## What is next, once she has hung before him a moment.
func _next(m, hero) -> void:
	if m.life <= life_floor(m) + 0.5 and stage == 1:
		go(m, "drop")
		return
	if flare >= 0.0:
		go(m, "rush")
		return
	var ready: Array = []
	for k in ["pass", "legs", "clap"]:
		if float(since[k]) >= AGAIN:
			ready.append(k)
	# (the one she has not made for the longest)
	ready.sort_custom(func(a, b): return float(since[a]) > float(since[b]))
	if stabs >= 1 + int(randf() < 0.55) and not ready.is_empty() and lamp_t > 3.5:
		stabs = 0
		since[ready[0]] = 0.0
		go(m, {"pass": "away", "legs": "over", "clap": "perch"}[ready[0]])
		return
	stabs += 1
	go(m, "stab")


# --- how she goes ---

func _toward(m, to: Vector2, speed: float, quick: float, dt: float) -> float:
	var d: Vector2 = to - pos
	var want := d.normalized() * minf(speed, d.length() * 4.5) if d.length() > 0.02 else Vector2.ZERO
	vel = vel.move_toward(want, quick * dt)
	pos += vel * dt
	return d.length()


func _face(m, to: Vector2) -> void:
	var d: Vector2 = to - pos
	if d.length() > 0.2:
		m.face = d.normalized()


## A place `off` tiles from him, on the side away from the eye or beside him, on the stones: where both are seen.
func _beside(m, hero, off: float) -> Vector2:
	var best := top
	var score := -INF
	for i in 12:
		var w := Vector2.from_angle(i * TAU / 12.0)
		var p: Vector2 = hero.world + w * off
		var s: float = -p.distance_to(pos) * 0.55 - maxf(0.0, p.distance_to(top) - 6.0) * 3.0 - maxf(0.0, w.x + w.y) * 2.6 + absf(w.x - w.y) * 1.2
		if s > score:
			score = s
			best = p
	return best


func _hover(m, dt: float, hero) -> void:
	beat_rate = move_toward(beat_rate, 0.78, dt)
	up = move_toward(up, 0.0, dt * 240.0)
	var off := _toward(m, _beside(m, hero, 3.4), 6.4, 22.0, dt)
	_face(m, hero.world)
	if t >= rest and up < 20.0 and hero.alive and (off < 1.6 or t > rest + 0.9):
		_next(m, hero)


## THE FORELEG (0.55 s): whichever leg is nearest him goes up, and comes down where he stood a sixth of a second before.
func _leg_for(m, p: Vector2, spent := []) -> int:
	var f: Vector2 = m.face
	var d: Vector2 = p - pos
	var ahead := d.dot(f)
	var right := d.dot(Vector2(-f.y, f.x))
	var best := 0
	var least := INF
	for leg in 6:
		var s := -1.0 if leg < 3 else 1.0
		var home: Vector2 = [Vector2(4.2, 1.2), Vector2(1.0, 3.2), Vector2(-2.2, 2.6)][leg % 3]
		var q := Vector2(ahead, right).distance_to(Vector2(home.x, home.y * s)) + (9.0 if spent.has(leg) else 0.0)
		if q < least:
			least = q
			best = leg
	return best


## The leg `leg` through one stab, `u` 0 to 1 up, `v` 0 to 1 down on `to`.
func _stabbing(m, leg: int, to: Vector2, u: float, v: float, w: float) -> void:
	var L := _local(m, to)
	var s := -1.0 if leg < 3 else 1.0
	var high := Vector3(L.x * 0.55 + 40.0, 262.0 + up, L.z * 0.6 + s * 52.0)
	var low := Vector3(L.x, 1.0, L.z)
	var e := smoothstep(0.0, 1.0, u)
	var foot := high.lerp(low, pow(v, 2.0))
	var reach := Vector2(L.x, L.z).length()
	_limbs["leg_k"] = clampf(0.72 + reach / 300.0, 1.12, 1.62)
	if not _limbs.has("legs"):
		_limbs["legs"] = {}
	_limbs["legs"][leg] = [foot, minf(e, w)]


func _local(m, p: Vector2, high := 0.0) -> Vector3:
	var d: Vector2 = (p - pos) * TILE
	var rig = m.get_meta("moth_rig") if m.has_meta("moth_rig") else null
	var yaw: float = rig.get_meta("yaw") if rig != null else m.face.angle()
	var f := Vector2.from_angle(yaw)
	return Vector3(d.dot(f), high, d.dot(Vector2(-f.y, f.x)))


func _stab(m, dt: float, hero) -> void:
	up = move_toward(up, 0.0, dt * 240.0)
	_toward(m, pos, 0.0, 18.0, dt)
	if t < 0.30:
		_face(m, hero.world)
		K["to"] = hero.world
	if not K.has("leg"):
		K["leg"] = _leg_for(m, hero.world)
		sound(m, "swing", 0.25)
	_limbs = {}
	_stabbing(m, K["leg"], K["to"], t / 0.28, clampf((t - 0.41) / 0.14, 0.0, 1.0), clampf((1.0 - t) / 0.28, 0.0, 1.0))
	if t < 0.55:
		fx.leg_shadow(pos, K["to"], clampf(t / 0.4, 0.0, 1.0))
	elif not K.has("hit"):
		K["hit"] = 1
		_foot_down(m, hero, K["to"], "stab")
	if t >= 1.0:
		rest = randf_range(0.18, 0.34)
		go(m, "hover")


func _foot_down(m, hero, p: Vector2, what: String, r := 0.75) -> bool:
	fx.hole(p)
	sound(m, "trap_spikes", 0.5)
	hero.kick(2.0)
	if open_to(hero) and hero.world.distance_to(p) <= r:
		blow(m, hero, HITS[what])
		knock(hero, pos, 0.7)
		return true
	return false


# --- 1 THE PASS: away into the fog; back, low, right across; over the far edge; and round the tower to him again ---

func _away(m, dt: float, hero) -> void:
	if not K.has("dir"):
		# (across the picture, a little toward the eye: down to the right, or down to the left)
		var a := Vector2(1.0, 0.12).normalized()
		var b := Vector2(0.12, 1.0).normalized()
		K["dir"] = a if (pos - hero.world).dot(a) < (pos - hero.world).dot(b) else b
		K["from"] = hero.world - K["dir"] * 14.5
		_side = 1.0 if randf() < 0.5 else -1.0
		sound(m, "gust", 0.5)
	beat_rate = move_toward(beat_rate, 1.7, dt * 4.0)
	up = move_toward(up, 70.0, dt * 150.0)
	var d := _toward(m, K["from"], 15.0, 38.0, dt)
	if vel.length() > 1.0:
		m.face = vel.normalized()
	if d < 2.4 or t > 2.2:
		go(m, "pass", {"dir": K["dir"]})


func _pass(m, dt: float, hero) -> void:
	var D: Vector2 = K["dir"]
	if not K.has("a"):
		# (he is found once, and no more)
		K["a"] = hero.world - D * 14.5
		sound(m, "whirl", 0.5)
	m.face = D
	var along: float = (pos - (K["a"] as Vector2)).dot(D)
	var speed := lerpf(5.0, 15.5, smoothstep(0.0, 0.7, t))
	# (onto her line, softly, as she turns in)
	var side: Vector2 = (K["a"] as Vector2) + D * along - pos
	vel = D * speed + side * 4.0
	pos += vel * dt
	up = 70.0 * (1.0 - smoothstep(1.0, 6.0, along)) + 60.0 * smoothstep(23.0, 29.0, along)
	beat_rate = 0.5
	var to_him: float = 14.5 - along
	fx.ahead(D, clampf(t / 0.3, 0.0, 1.0) * clampf((to_him + 2.0) / 4.0, 0.0, 1.0))
	if along > 6.0 and not K.has("rush"):
		K["rush"] = 1
		sound(m, "gust", 1.0)
	_low(m, hero, "pass", 0.62, true)
	var off: float = (pos - top).dot(D)
	if off > top_r - 0.4 and not K.has("edge"):
		K["edge"] = 1
		fx.stones(top + (pos - top).normalized() * (top_r + 0.2), D, 11)
		sound(m, "ledge_crumble", 0.8)
		hero.kick(5.0)
	if along > 28.0:
		go(m, "round", {"from": (pos - top).angle(), "turn": 1.0 if randf() < 0.5 else -1.0, "r": _far})


## Round the tower, half of it: before it low in the fog, or behind it high over the wall.
func _round(m, dt: float, hero) -> void:
	var a: float = float(K["from"]) + float(K["turn"]) * PI * 0.8 * smoothstep(0.0, 1.0, t / 1.7)
	var r := lerpf(float(K["r"]), 9.0, smoothstep(0.0, 0.8, t))
	var p := top + Vector2.from_angle(a) * r
	var was: Vector2 = pos
	pos = pos.lerp(p, 1.0 - exp(-dt * 7.0))
	vel = (pos - was) / maxf(dt, 0.001)
	if vel.length() > 1.0:
		m.face = vel.normalized()
	beat_rate = 1.5
	# (before the tower she goes lower than its wall, behind it over it)
	up = move_toward(up, lerpf(-30.0, 90.0, 0.5 - 0.5 * sin(a + PI * 0.25)), dt * 160.0)
	if t >= 1.7:
		vel = vel.limit_length(8.0)
		rest = 0.1
		go(m, "hover")


# --- 2 SIX LEGS: over him; down; one after the other, each where he stands; the sixth sticks ---

func _over(m, dt: float, hero) -> void:
	_face(m, hero.world)
	var back: Vector2 = (pos - hero.world).normalized() if pos.distance_to(hero.world) > 0.4 else Vector2(-0.7, -0.7)
	_toward(m, hero.world + back * (0.6 if t < 0.8 else 2.0), 9.0, 34.0, dt)
	beat_rate = 1.2
	up = move_toward(up, 0.0, dt * 200.0)
	if t >= 0.98 and not K.has("down"):
		K["down"] = 1
		sound(m, "gust", 0.8)
		hero.kick(3.0)
	if t >= 1.1:
		go(m, "legs", {"i": 0, "c": 0.0, "spent": []})


const EACH := 0.44


func _legs(m, dt: float, hero) -> void:
	K["c"] = float(K["c"]) + dt
	var c: float = K["c"]
	if not K.has("leg"):
		K["leg"] = _leg_for(m, hero.world, K["spent"])
		K["spent"].append(K["leg"])
		if K["spent"].size() >= 4:
			K["spent"].pop_front()
	if c < 0.13:
		K["to"] = hero.world
	_face(m, hero.world)
	var back: Vector2 = (pos - hero.world).normalized() if pos.distance_to(hero.world) > 0.4 else Vector2(-0.7, -0.7)
	_toward(m, hero.world + back * 2.6, 3.7, 26.0, dt)
	beat_rate = 1.1
	_limbs = {}
	if K.has("last"):
		_stabbing(m, K["last"], K["last_to"], 1.0, 1.0, clampf(1.0 - c / 0.2, 0.0, 1.0))
	_stabbing(m, K["leg"], K["to"], c / 0.18, clampf((c - 0.25) / 0.11, 0.0, 1.0), 1.0)
	if c < 0.36:
		fx.leg_shadow(pos, K["to"], clampf(c / 0.24, 0.0, 1.0))
	elif not K.has("hit"):
		K["hit"] = 1
		K["got"] = _foot_down(m, hero, K["to"], "legs")
	if c >= EACH:
		var i: int = int(K["i"]) + 1
		if i >= 6:
			if K["got"]:
				rest = 0.5
				go(m, "hover")
			else:
				# (the last goes in too deep)
				var leg: int = K["leg"]
				var to: Vector2 = K["to"]
				sound(m, "break_pottery", 0.7)
				go(m, "stuck", {"leg": leg, "to": to})
			return
		var next := {"i": i, "c": c - EACH, "spent": K["spent"], "last": K["leg"], "last_to": K["to"]}
		K = next


## Stuck: she tugs, all of her, and cannot get it out: his chance.
func _stuck(m, dt: float, hero) -> void:
	var tug := absf(sin(t * 6.2)) * (1.0 - smoothstep(1.7, 1.95, t))
	var back: Vector2 = (pos - (K["to"] as Vector2)).normalized()
	_toward(m, (K["to"] as Vector2) + back * (3.0 + 0.5 * tug), 5.0, 30.0, dt)
	_face(m, K["to"])
	beat_rate = 2.2 if tug > 0.4 else 0.8
	_limbs = {}
	_stabbing(m, K["leg"], K["to"], 1.0, 1.0, 1.0 - smoothstep(1.95, 2.15, t))
	_limbs["legs"][K["leg"]][0].y = -16.0 + 7.0 * tug
	if int(t * 6.2 / PI) > int((t - dt) * 6.2 / PI) and t < 1.9:
		fx.chips(K["to"], 5)
		sound(m, "atkStone", 0.3)
	if t >= 1.95 and not K.has("out"):
		K["out"] = 1
		fx.chips(K["to"], 16)
		sound(m, "ledge_crumble", 0.5)
	if t >= 2.3:
		rest = 0.2
		go(m, "hover")


# --- 3 THE CLAP ---

func _perch(m, dt: float, hero) -> void:
	if not K.has("at"):
		# (the wall behind him as the eye sees it: the one of three over which she has him before her)
		var best := -INF
		for a in [-PI * 0.75, -PI * 0.95, -PI * 0.55]:
			var p := top + Vector2.from_angle(a) * (top_r - 0.35)
			var s: float = -absf(p.distance_to(hero.world) - 6.0) - 0.15 * p.distance_to(pos)
			if s > best:
				best = s
				K["at"] = p
		sound(m, "gust", 0.4)
	beat_rate = 1.5
	up = move_toward(up, 40.0 if t < 0.5 else 0.0, dt * 160.0)
	var d := _toward(m, K["at"], 13.0, 40.0, dt)
	if d > 2.0:
		m.face = m.face.slerp((K["at"] - pos).normalized(), minf(1.0, dt * 8.0))
	else:
		_face(m, hero.world)
	if d < 0.25 or t > 1.6:
		pos = K["at"]
		vel = Vector2.ZERO
		# (from here on she turns no more)
		_face(m, hero.world)
		go(m, "cling", {"at": K["at"]})


func _cling(m, _dt: float, hero) -> void:
	vel = Vector2.ZERO
	up = 0.0
	if t < 0.55:
		_face(m, hero.world)
	var legs := {}
	for leg in 6:
		var s := -1.0 if leg < 3 else 1.0
		legs[leg] = [[Vector3(52, 92, 84), Vector3(44, 42, 104), Vector3(18, 8, 70)][leg % 3] * Vector3(1, 1, s), smoothstep(0.0, 0.2, t) * (1.0 - smoothstep(2.1, 2.35, t))]
	_limbs = {"legs": legs}
	if t < 1.0:
		fx.walls(pos, m.face, clampf((t - 0.2) / 0.6, 0.0, 1.0))
	if t >= 0.95 and not K.has("go"):
		K["go"] = 1
		sound(m, "whirl", 0.9)
	if t > 0.95 and t < 1.22:
		_low(m, hero, "clap", 0.7, true)
	if t >= 1.16 and not K.has("shut"):
		K["shut"] = 1
		sound(m, "gust", 1.0)
		sound(m, "slam", 0.7)
		hero.kick(7.0)
		var mid: Vector2 = pos + m.face * 4.6
		fx.gust(pos, m.face)
		# (the wind of it: whoever is before her and not close in is thrown from between her wings)
		var d: Vector2 = hero.world - pos
		if open_to(hero) and d.length() > 2.0 and d.length() < 10.0 and d.normalized().dot(m.face) > 0.5:
			hero.knock((hero.world - mid).normalized() if hero.world.distance_to(mid) > 0.3 else m.face, 1.2)
	if t >= 2.4:
		rest = 0.15
		go(m, "hover")


# --- 4 THE FLAME ---

func lamp_at() -> Vector2:
	return top


func _lamp(m, dt: float) -> void:
	lamp_t -= dt
	if lamp_t <= 0.0 and flare < 0.0 and stage != 0:
		flare = 0.0
		sound(m, "fire", 0.8)
	var want := 1.0
	if flare >= 0.0:
		flare += dt
		want = 1.0 + 0.95 * minf(1.0, flare / 0.8)
	lamp = move_toward(lamp, want, dt * 1.6)
	var q = m.mgr.main.get("prison_anew") if m.mgr.main != null else null
	if q != null and is_instance_valid(q) and "lamp" in q:
		q.lamp = lamp * (1.0 + 0.06 * sin(beat_at * 40.0) * float(flare >= 0.0))
	fx.flare(top, clampf(lamp - 1.0, 0.0, 1.0))


func _calm_lamp() -> void:
	flare = -1.0
	lamp_t = FLARE[0]


## She forgets him: straight at it. Whoever is in her way is ridden down.
func _rush(m, dt: float, hero) -> void:
	if not K.has("at"):
		# (she comes to it with her back to him)
		var w: Vector2 = hero.world - top
		w = w.normalized() if w.length() > 0.8 else (pos - top).normalized()
		K["at"] = top + w * 2.35
		K["wait"] = 0.35
		sound(m, "whirl", 0.6)
	m.face = m.face.slerp((top - pos).normalized(), minf(1.0, dt * 9.0)) if pos.distance_to(top) > 0.3 else m.face
	if t < float(K["wait"]):
		_toward(m, pos, 0.0, 14.0, dt)
		return
	beat_rate = 2.0
	up = move_toward(up, 0.0, dt * 200.0)
	var d := _toward(m, K["at"], 12.0, 46.0, dt)
	if vel.length() > 5.0:
		_low(m, hero, "rush", 0.6, false)
	if d < 0.35 or t > 1.7:
		_hurt_from = m.life
		go(m, "claw", {"at": K["at"]})


func _claw(m, dt: float, hero) -> void:
	_toward(m, (K["at"] as Vector2) + Vector2(sin(t * 5.0), cos(t * 4.1)) * 0.16, 3.0, 20.0, dt)
	_face(m, top)
	beat_rate = 1.4
	# (both forelegs at the glass, in turn)
	var g := _local(m, top)
	_limbs = {"legs": {}, "leg_k": 1.15}
	for leg in [0, 3]:
		var s := -1.0 if leg == 0 else 1.0
		var c := sin(t * 9.0 + (0.0 if leg == 0 else PI))
		_limbs["legs"][leg] = [Vector3(g.x - 8.0 + 10.0 * c, 72.0 + 30.0 * c, g.z + s * (20.0 - 8.0 * c)), smoothstep(0.0, 0.25, t)]
	if int(t * 9.0 / PI) > int((t - dt) * 9.0 / PI):
		sound(m, "mirror_crack" if randf() < 0.3 else "atkSting", 0.22)
		fx.sparks(top, 3)
	if (_hurt_from - m.life) >= m.max_life * SHOVES and t > 0.5:
		_calm_lamp()
		m.life = maxf(life_floor(m), m.life - roundf(m.max_life * BURNS))
		m._bar = 4.0
		var way: Vector2 = hero.world - top
		go(m, "catch", {"dir": way.normalized() if way.length() > 0.3 else m.face})
		sound(m, "fire", 1.0)
		sound(m, "explode", 0.35)
		hero.kick(4.0)
		return
	if t >= 3.3:
		# (it burns low again: she remembers him)
		_calm_lamp()
		rest = 0.05
		go(m, "hover")


## The wing on his side takes fire.
func _catch(m, dt: float, hero) -> void:
	_toward(m, pos, 0.0, 12.0, dt)
	scars.z = maxf(scars.z, 0.34 * smoothstep(0.0, 0.4, t))
	scars.w = maxf(scars.w, 0.20 * smoothstep(0.1, 0.5, t))
	beat_rate = 3.0
	if t < 0.3:
		# (where she will go over and over: at him, to the wall)
		var way: Vector2 = hero.world - pos
		K["dir"] = way.normalized() if way.length() > 0.5 else K["dir"]
	m.face = m.face.slerp((K["dir"] as Vector2).rotated(-PI / 2.0), minf(1.0, dt * 9.0))
	fx.roll_shadow(pos, K["dir"], clampf(t / 0.4, 0.0, 1.0))
	if t >= 0.55:
		go(m, "tumble", {"dir": K["dir"], "fires": 0.0})


func _tumble(m, dt: float, hero) -> void:
	var D: Vector2 = K["dir"]
	var speed := 9.5 * (1.0 - smoothstep(0.75, 1.45, t))
	var p: Vector2 = pos + D * speed * dt
	if p.distance_to(top) > top_r - 2.7:
		# (the wall turns her along it)
		var n := (p - top).normalized()
		K["dir"] = (D - n * D.dot(n)).normalized() if D.dot(n) > 0.0 else D
		p = top + n * (top_r - 2.7)
		if not K.has("wall"):
			K["wall"] = 1
			sound(m, "slam", 0.8)
			hero.kick(6.0)
			fx.stones(p + n * 2.4, n, 6)
	vel = Vector2.ZERO
	pos = p
	K["fires"] = float(K["fires"]) - speed * dt
	if float(K["fires"]) <= 0.0:
		K["fires"] = 1.15
		fx.fire(pos - D * 0.9)
		sound(m, "slab_quake", 0.35)
	if speed > 2.0 and open_to(hero) and not _struck_by.has("tumble") and hero.world.distance_to(pos) < 1.9:
		_struck_by["tumble"] = 1
		blow(m, hero, HITS["tumble"])
		knock(hero, pos, 1.4)
	if t >= 1.45:
		go(m, "dazed")
		sound(m, "slam", 0.4)


func _dazed(m, dt: float, _hero) -> void:
	vel = Vector2.ZERO
	# (the fire goes out on her; what it took is gone for good)
	scars.z = move_toward(scars.z, 0.27, dt * 0.08)
	_limbs = {"legs": {}}
	if t < 1.5:
		_limbs = {}
	if t >= 2.2:
		rest = 0.2
		go(m, "hover")


# --- she comes down (into her second act) ---

func _drop(m, dt: float, hero) -> void:
	_toward(m, top + Vector2(-1.6, -1.6), 7.0, 30.0, dt)
	_face(m, hero.world)
	up = move_toward(up, 0.0, dt * 260.0)
	if t >= 0.70 and not K.has("hit"):
		K["hit"] = 1
		sound(m, "slam", 1.0)
		hero.kick(9.0)
		fx.gust(pos, m.face)
		fx.chips(pos, 20)


# --- WHAT OF HER IS LOW STRIKES (her true limbs, as her rig has them) ---

## Whoever a low foot, shin or wing edge of hers went through since the last picture of her: `r` tiles about it, once a move.
func _low(m, hero, what: String, r: float, wings: bool) -> void:
	K["low"] = [what, r, wings]


func _sweep(m, hero) -> void:
	var want: Array = K.get("low", [])
	var rig = m.get_meta("moth_rig") if m.has_meta("moth_rig") else null
	if want.is_empty() or rig == null or not rig.has_meta("posed") or rig.get_meta("posed") == rig.get_meta("swept", -1):
		return
	rig.set_meta("swept", rig.get_meta("posed"))
	K.erase("low")
	var now := low_points(m, rig, want[2])
	if open_to(hero) and not _struck_by.has(want[0]):
		for k in now:
			var a: Vector2 = _prev.get(k, now[k])
			if Geometry2D.get_closest_point_to_segment(hero.world, a, now[k]).distance_to(hero.world) < float(want[1]):
				_struck_by[want[0]] = 1
				blow(m, hero, HITS[want[0]])
				knock(hero, now[k] - vel * 0.1, 1.2)
				break
	_prev = now


## Every point of her lower than his head (`high` dots), on the floor's tiles, by name.
func low_points(_m, rig, wings: bool, high := 74.0) -> Dictionary:
	var out := {}
	var at: Vector2 = rig.get_meta("at")
	for leg in 6:
		var F: Transform3D = rig.bone(Rig.B_LEG + leg * 3 + 2)
		for j in 2:
			var p: Vector3 = F * Vector3(50.0 * j, 0, 0)
			if p.y < high:
				out["l%d%d" % [leg, j]] = at + Vector2(p.x, p.z) / TILE
	if wings:
		for wg in 4:
			for i in 7:
				for j in 3:
					var p: Vector3 = rig.on_wing(wg, 0.28 + 0.115 * i, [0.0, 0.16, 0.31][j] * (2.0 if wg % 2 == 1 else 1.0))
					if p.y < high:
						out["w%d%d%d" % [wg, i, j]] = at + Vector2(p.x, p.z) / TILE
	return out


# --- FOR HER PICTURE (moth_anew.gd fight_step) ---

func pose_name() -> String:
	return {"away": "fly", "round": "fly", "legs": "hover", "perch": "fly", "rush": "fly"}.get(move, move)


## Her numbers now.
func pose() -> Dictionary:
	var P: Dictionary = Poses.at(pose_name(), t)
	P = P.duplicate()
	P["z"] = float(P["z"]) + up
	match move:
		"pass":
			P["roll"] = 9.0 * _side
		"legs":
			var c: float = K.get("c", 0.0)
			var dip := smoothstep(0.2, 0.34, c) * (1.0 - smoothstep(0.34, 0.42, c))
			P["z"] = float(P["z"]) - 26.0 * dip + 10.0
			P["roll"] = (7.0 if int(K.get("leg", 0)) >= 3 else -7.0) * dip
			P["x"] = 18.0 * dip
			P["wing"] = 60.0
		"stuck":
			P["z"] = float(P["z"]) + 16.0 * absf(sin(t * 6.2))
			P["pitch"] = float(P["pitch"]) + 9.0 * absf(sin(t * 6.2))
		"claw":
			P["x"] = 8.0 * sin(t * 9.0)
			P["roll"] = 5.0 * sin(t * 4.5)
		"dazed":
			if t < 1.5:
				P["roll"] = 6.0 * sin(t * 7.0)
		"away", "round", "perch", "hover":
			# (she leans into her turns, and into her haste)
			var f := Vector2.from_angle(_yaw)
			P["roll"] = clampf(-vel.dot(Vector2(-f.y, f.x)) * 2.6 + _turn * 9.0, -34.0, 34.0)
			P["pitch"] = float(P["pitch"]) - clampf(vel.dot(f) * 1.6, -14.0, 20.0)
	return P


var _yaw := 0.0
var _turn := 0.0


func limbs(P: Dictionary) -> Dictionary:
	var q := _limbs.duplicate()
	if float(P["wk"]) > 0.0:
		var f: Vector4 = P["wf"]
		var h: Vector4 = P["wh"]
		q["wings"] = {0: [f, P["wk"]], 1: [h, P["wk"]], 2: [f, P["wk"]], 3: [h, P["wk"]]}
	if (P["tilt"] as Vector3).length() > 0.01:
		q["tilt"] = P["tilt"]
	return q


# --- FOR WHOEVER PLAYS AGAINST HER IN A CHECK ---

## Whether `p` will be struck within `soon` seconds.
func danger(m, p: Vector2, soon: float) -> bool:
	match move:
		"stab":
			return t < 0.56 and 0.55 - t < soon and p.distance_to(K.get("to", m.mgr.hero.world)) < 1.25
		"legs":
			return p.distance_to(K.get("to", Vector2(-99, -99))) < 1.2
		"over":
			return t > 0.6
		"pass", "away":
			var D: Vector2 = K.get("dir", Vector2.ZERO)
			var a: Vector2 = K.get("a", K.get("from", pos))
			if D == Vector2.ZERO:
				return false
			var off := (p - a).dot(Vector2(-D.y, D.x))
			var ahead: float = (p - pos).dot(D)
			return ahead > -1.0 and off * _side < 6.2 and off * _side > -3.3 and (move == "pass" and ahead / 14.0 < soon + 0.5)
		"cling":
			var d: Vector2 = p - pos
			return t < 1.2 and 1.0 - t < soon + 0.35 and d.length() > 2.0 and d.length() < 10.0 and d.normalized().dot(m.face) > 0.05
		"catch", "tumble":
			var D: Vector2 = K["dir"]
			var ahead: float = (p - pos).dot(D)
			return ahead > -1.5 and absf((p - pos).dot(Vector2(-D.y, D.x))) < 2.5
		"rush":
			var A: Vector2 = K.get("at", pos)
			return Geometry2D.get_closest_point_to_segment(p, pos, A).distance_to(p) < 2.2
	for q in fx.fires if fx != null and is_instance_valid(fx) else []:
		if p.distance_to(q[0]) < 0.9:
			return true
	return false
