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
const BURNS := 0.055
const SHOVES := 0.016
const LIFE_K := 2.1
## What each blow is of her roll.
const HITS := {"stab": 0.36, "pass": 1.1, "legs": 0.34, "clap": 1.25, "rush": 0.8, "tumble": 1.0, "fire": 0.16, "tongue": 0.6, "bite": 1.45, "out": 0.42,
	"river": 0.26, "dive": 1.5}
## The hours: the white day, the evening, the dark when she has drunk the light, the night.
const HOUR := {1: Color.WHITE, 2: Color(0.62, 0.64, 0.81), 3: Color(0.33, 0.36, 0.57)}
const DARK := Color(0.14, 0.15, 0.27)
## (blows on her belly till the lamp burns again; how long she keeps the light at most, seconds)
const SPARKS := 7
const KEEPS := 16.0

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
var hour := Color.WHITE
## the light in her belly, 0 to 1; the sparks knocked back
var belly := 0.0
var sparks := 0
var drunk := 0.0
## her feet on the stones: [where, from, to, how far through a step (1: down)]
var feet: Array = []
## her tongue: points [on the stones, how high], how thick
var tongue: Array = []
## the silk: [from, to, whole, how long since it was cut]
var ropes: Array = []
var cocoon := Vector3.ZERO
var held := 0.0
var trail: Array = []
var rib := 0.0
var bald := 0.0
var bare := 0.0
var out := Vector2.ZERO
var grow := 1.0
var _last_life := 0.0
var _took := 0.0
var _mgr = null
var _since_spark := 9.0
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
	return _far > 10.5 or up > 170.0 or move == "cocoon" or ended


func reachable(_m) -> bool:
	return not gone()


func invulnerable(_m) -> bool:
	return move in ["drop", "spin", "cocoon", "burst", "last"]


func life_floor(m) -> float:
	return maxf(0.0 if ended else 1.0, m.max_life * ([0.0, 2.0 / 3.0, 1.0 / 3.0, 0.0][stage] as float))


func shown(_m) -> Dictionary:
	return {}


## (her shadow is her own: moth_fight_fx.gd)
func shadowless(m) -> bool:
	return fx != null and not m.waits


func aloft(_m) -> bool:
	return true


func phase_now(_m) -> int:
	return stage - 1


# --- her clock ---

## (for a check: microseconds in her rules, in her body, in what lies and flies about; pictures of her)
static var cost := [0, 0, 0, 0]


func step(m, dt: float, hero) -> void:
	var us := Time.get_ticks_usec()
	_step(m, dt, hero)
	cost[0] += Time.get_ticks_usec() - us


func _step(m, dt: float, hero) -> void:
	_struck = m.struck_t
	if fx == null or not is_instance_valid(fx):
		_first(m)
	t += dt
	for k in since:
		since[k] += dt
	_far = pos.distance_to(top)
	_mgr = m.mgr
	beat_at += dt * beat_rate
	_said_clock += dt
	_took = maxf(0.0, _last_life - m.life)
	_last_life = m.life
	_lamp(m, dt)
	_light(m, dt, hero)
	_silk(dt, hero)
	_sweep(m, hero)
	_river(m, dt, hero)
	call("_" + move, m, dt, hero)
	var d: Vector2 = pos - top
	m.world = top + d.limit_length(top_r - 0.4)
	m.tug = Iso.to_screen(pos.x, pos.y) - Iso.to_screen(m.world.x, m.world.y)
	# (he is always seen before her, wherever under her he stands)
	# (over the near wall, where she lies half across it)
	m.z_index = 1 if move in ["tumble", "dazed"] or d.x + d.y > 6.0 else 0
	hero.z_index = 2 if not gone() else 0
	if ended:
		return
	m.state = "act" if move != "hover" else "chase"
	m._set_list("idle")


func _first(m) -> void:
	var T: Dictionary = m.mgr.map.land["tower"]["top"]
	top = Vector2(float(T["cx"]), float(T["cy"]))
	top_r = float(T["r"])
	pos = m.world
	_yaw = m.face.angle()
	m.tree_exiting.connect(func(): if is_instance_valid(m.mgr.hero): m.mgr.hero.z_index = 0)
	fx = load("res://scripts/act3/moth_fight_fx.gd").new()
	fx.of = self
	fx.m = m
	m.mgr.perils.add_child(fx)
	m.tree_exiting.connect(fx.queue_free)
	for k in ["pass", "legs", "clap", "tongue", "shake", "swarm", "eyes"]:
		since[k] = 99.0
	_hurt_from = m.life
	_last_life = m.life
	if m.mgr.main != null and "_arg" in m.mgr.main or m.mgr.main.has_method("_arg"):
		var from: String = m.mgr.main._arg("mothact")
		order = Array(m.mgr.main._arg("mothorder").split(",", false))
		if from != "":
			_begin_at(m, int(from))


## Into another move of hers.
## WHAT SHE SOUNDS LIKE: wings, fur, dust, dry feet on stone: few, soft, low. What her moves ask for, and what is heard: the file, how deep it is
## played, how loud against what was asked, and whether it is a small one, that gives way to any other. What is not here is not heard.
const SAID := {
	"gust": ["gust", 0.8, 0.45, false], "whirl": ["gust", 0.45, 0.7, true], "foot": ["step_stone", 0.8, 1.0, false], "step_stone": ["step_stone", 0.9, 0.7, true],
	"ledge_crumble": ["ledge_crumble", 0.75, 0.55, false], "slam": ["explode", 0.8, 0.4, false], "fire": ["fire", 0.8, 0.7, false], "explode": ["explode", 0.8, 0.8, false],
	"tongue": ["swing", 0.8, 1.0, false], "bite": ["heavyKick", 0.75, 0.5, false], "shaken": ["smoke_cloud", 0.8, 0.45, false], "spark": ["fire", 1.2, 0.3, true],
	"claw": ["step_stone", 1.15, 0.5, true], "furnace_out": ["furnace_out", 1.0, 0.5, false], "eyes": ["portal", 0.7, 0.6, false], "inside": ["step_carpet", 0.6, 1.0, true],
	"moth_fall": ["moth_fall", 0.9, 0.9, false], "burst": ["explode", 0.8, 0.4, false],
}
## HER OWN, made for her: as loud as they are and at their own height; till a file of that name is there, what SAID says (docs/audit/2026-12-24/sounds/moth).
const OWN := {"gust": "moth_wing", "foot": "moth_leg", "step_stone": "moth_leg", "claw": "moth_leg", "slam": "moth_land", "burst": "moth_burst", "tongue": "moth_tongue", "shaken": "moth_shaken", "eyes": "moth_eyes"}
## (at most two of hers in any second; a small one only half a second after the last)
static var _said_at: Array = [-9.0, -9.0]
static var _said_clock := 0.0
var order: Array = []


static func sound(m, name: String, vol: float) -> void:
	if not SAID.has(name):
		return
	var how: Array = SAID[name]
	var now := _said_clock
	if now - float(_said_at[0]) < 1.0 or (how[3] and now - float(_said_at[1]) < 0.5):
		return
	_said_at = [_said_at[1], now]
	var sfx = m.mgr.sfx
	if OWN.has(name) and not sfx._takes_of(OWN[name]).is_empty():
		sfx.play(OWN[name], 0.0)
		return
	sfx.play(how[0], linear_to_db(maxf(0.01, vol * float(how[2]))))
	if sfx.last_player != null:
		sfx.last_player.pitch_scale = float(how[1])
		sfx.last_player.set_meta("hers", Engine.get_process_frames())


## (for the checks: what of hers has landed on him, by its share of a blow)
var landed: Array = []


func blow(m, hero, mult: float, again := true) -> void:
	var had: float = hero.life + hero.barrier
	# (which of her blows it is, for the portal's rule: portal_run.gd HOW HARD IT HITS)
	hero.peril_move = str(HITS.find_key(mult))
	super(m, hero, mult, again)
	hero.peril_move = ""
	if hero.life + hero.barrier < had:
		landed.append(mult)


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
	if m.life <= life_floor(m) + 0.5:
		go(m, ["", "drop", "spin", "last"][stage])
		return
	if flare >= 0.0 and belly <= 0.0:
		go(m, "tolamp" if stage == 2 else "rush")
		return
	var ready: Array = []
	for k in [["pass", "legs", "clap"], ["tongue", "shake"], ["swarm", "eyes", "clap", "tongue", "legs"]][stage - 1]:
		if float(since[k]) >= AGAIN:
			ready.append(k)
	# (the one she has not made for the longest)
	ready.sort_custom(func(a, b): return float(since[a]) > float(since[b]))
	# (a check asks for them in its own order: `--mothorder=pass,clap,legs`)
	for k in order:
		if ready.has(k):
			ready = [k]
			break
	if stabs >= 1 + int(randf() < 0.55) and not ready.is_empty() and (stage == 2 or lamp_t > 3.5):
		stabs = 0
		since[ready[0]] = 0.0
		order.erase(ready[0])
		go(m, {"pass": "away", "legs": "over", "clap": "perch", "tongue": "coil", "shake": "shake", "swarm": "away", "eyes": "torise"}[ready[0]], {"then": "swarm"} if ready[0] == "swarm" else {})
		return
	stabs += 1
	go(m, "gstab" if stage == 2 else "stab")


# --- how she goes ---

## What she does between two moves: hangs before him, or prowls round him.
func idle() -> String:
	return "prowl" if stage == 2 else "hover"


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


func _local(_m, p: Vector2, high := 0.0) -> Vector3:
	var d: Vector2 = (p - pos) * TILE / grow
	var f := Vector2.from_angle(_yaw)
	return Vector3(d.dot(f), high, d.dot(Vector2(-f.y, f.x)))


func _stab(m, dt: float, hero) -> void:
	up = move_toward(up, 0.0, dt * 240.0)
	_toward(m, pos, 0.0, 18.0, dt)
	if t < 0.30:
		_face(m, hero.world)
		K["to"] = hero.world
	if not K.has("leg"):
		K["leg"] = _leg_for(m, hero.world)
	_limbs = {}
	_stabbing(m, K["leg"], K["to"], t / 0.28, clampf((t - 0.41) / 0.14, 0.0, 1.0), clampf((1.0 - t) / 0.28, 0.0, 1.0))
	if t < 0.55:
		fx.leg_shadow(pos, K["to"], clampf(t / 0.4, 0.0, 1.0))
	elif not K.has("hit"):
		K["hit"] = 1
		_foot_down(m, hero, K["to"], "stab")
	if t >= 1.0:
		rest = randf_range(0.18, 0.34)
		go(m, idle())


func _foot_down(m, hero, p: Vector2, what: String, r := 0.75) -> bool:
	fx.hole(p)
	sound(m, "foot", 0.9)
	hero.kick(2.0)
	if hero.world.distance_to(p) <= r and finds(hero):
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
		go(m, K.get("then", "pass"), {"dir": K["dir"]})


## Her line, so laid that her low side goes through where he stands, not her belly over him.
func _line(p: Vector2, D: Vector2) -> Vector2:
	return p - D * 14.5 - Vector2(-D.y, D.x) * _side * 1.9


func _pass(m, dt: float, hero) -> void:
	var D: Vector2 = K["dir"]
	if not K.has("a"):
		# (he is found once, and no more)
		K["a"] = _line(hero.world, D)
		sound(m, "whirl", 0.5)
	if t < 0.5:
		K["a"] = _line(hero.world, D)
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
	if K.has("on_with"):
		# (out of the middle of her ring she flies on outward, and comes about in a wide bend, outside the tower all the way)
		p = top + Vector2.from_angle(float(K["from"]) + float(K["turn"]) * PI * 0.8 * smoothstep(0.1, 1.7, t)) * (lerpf(float(K["r"]), 9.0, smoothstep(0.7, 1.7, t)) + 4.5 * sin(PI * minf(1.0, t / 1.4)))
		pos = pos.lerp(p, 1.0 - exp(-dt * 14.0))
	else:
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
		go(m, idle())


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
				go(m, idle())
			else:
				# (the last goes in too deep)
				var leg: int = K["leg"]
				var to: Vector2 = K["to"]
				sound(m, "ledge_crumble", 0.9)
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
	if t >= 1.95 and not K.has("out"):
		K["out"] = 1
		fx.chips(K["to"], 16)
		sound(m, "ledge_crumble", 0.5)
	if t >= 2.3:
		rest = 0.2
		go(m, idle())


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
	# (as she comes down on the wall her body shoves whoever stands close in before her out between her wings)
	if t >= 0.10 and not K.has("shoved"):
		K["shoved"] = 1
		var d0: Vector2 = hero.world - pos
		var on: float = d0.dot(m.face)
		if open_to(hero) and d0.length() < 3.6 and on > -0.5:
			hero.knock(m.face, clampf(4.4 - on, 0.8, 4.0))
			fx.dust(pos + m.face * 1.2, m.face, 16)
	if t < 1.0:
		fx.walls(pos, m.face, clampf((t - 0.2) / 0.6, 0.0, 1.0))
	if t >= 0.95 and not K.has("go"):
		K["go"] = 1
		sound(m, "whirl", 0.9)
	if t > 0.95 and t < 1.30:
		_low(m, hero, "clap", 0.8, true)
	if t >= 1.16 and not K.has("shut"):
		K["shut"] = 1
		sound(m, "slam", 0.8)
		hero.kick(7.0)
		var mid: Vector2 = pos + m.face * 4.6
		fx.gust(pos, m.face)
		# (the wind of it: whoever is before her and not close in is thrown from between her wings)
		var d: Vector2 = hero.world - pos
		if open_to(hero) and d.length() > 2.0 and d.length() < 10.0 and d.normalized().dot(m.face) > 0.5:
			hero.knock((hero.world - mid).normalized() if hero.world.distance_to(mid) > 0.3 else m.face, 1.2)
	if t >= 2.4:
		rest = 0.15
		go(m, idle())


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
	if belly > 0.0:
		lamp = float(sparks) / SPARKS * 0.8
		flare = -1.0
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
		sound(m, "claw", 0.6)
		fx.sparks(top, 3)
	if (_hurt_from - m.life) >= m.max_life * SHOVES and t > 0.5:
		_calm_lamp()
		m.life = maxf(life_floor(m), m.life - roundf(m.max_life * BURNS))
		m._bar = 4.0
		var way: Vector2 = hero.world - top
		go(m, "catch", {"dir": way.normalized() if way.length() > 0.3 else m.face})
		sound(m, "fire", 1.0)
		hero.kick(4.0)
		return
	if t >= 3.3:
		# (it burns low again: she remembers him)
		_calm_lamp()
		rest = 0.05
		go(m, idle())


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
	if speed > 2.0 and not _struck_by.has("tumble") and hero.world.distance_to(pos) < 1.9 and finds(hero):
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
		go(m, idle())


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
		stage = 2
		_plant(m)
	if t >= 1.7:
		_calm_lamp()
		lamp_t = 6.0
		stabs = 0
		rest = 0.25
		go(m, "prowl")


# --- the light, and the hour ---

func _light(m, dt: float, hero) -> void:
	var want: Color = HOUR[stage] if move != "last" else HOUR[3].lerp(Color(0.80, 0.70, 0.72), smoothstep(3.2, 5.2, t))
	if belly > 0.0:
		want = want.lerp(DARK, belly)
	if move == "spin" or move == "cocoon" or move == "burst":
		want = HOUR[3]
	hour = hour.lerp(want, 1.0 - exp(-dt * (2.6 if belly > 0.0 else 1.1)))
	var q = m.mgr.main.get("prison_anew") if m.mgr.main != null else null
	if q != null and is_instance_valid(q) and "amb" in q:
		q.amb = hour if hour.g < 0.99 else Color.WHITE
		var b := Iso.to_screen(pos.x, pos.y)
		q.other = Vector4(b.x, b.y, 250.0 + 8.0 * sin(beat_at * 9.0), belly)
	if belly <= 0.0 or move == "drink":
		return
	# (each blow on her knocks a spark of it back into the lamp)
	drunk += dt
	_since_spark += dt
	if _took > m.max_life * 0.0008 and _since_spark > 0.45:
		_since_spark = 0.0
		sparks += 1
		fx.spark_home(pos, top)
		sound(m, "spark", 0.7)
	if sparks >= SPARKS or drunk > KEEPS:
		belly = 0.0
		lamp = 1.0
		_calm_lamp()
		sound(m, "fire", 1.0)
		fx.flare(top, 1.0)
		hero.kick(3.0)
		if move in ["prowl", "gstab"]:
			go(m, "dazzled")


# --- ACT 2: SHE RUNS ON SIX LEGS ---

const HOMES := [Vector2(3.5, 2.5), Vector2(1.2, 3.7), Vector2(-1.7, 3.2)]
const TRIPOD := [0, 1, 0, 1, 0, 1]


func _home(m, leg: int) -> Vector2:
	var h: Vector2 = HOMES[leg % 3] * grow
	var f: Vector2 = Vector2.from_angle(_yaw)
	return pos + f * h.x + Vector2(-f.y, f.x) * h.y * (-1.0 if leg < 3 else 1.0)


func _plant(m) -> void:
	feet = []
	for leg in 6:
		var p := _home(m, leg)
		feet.append([p, p, p, 1.0])


## Her feet: three stand while three step; one that is left too far behind takes its three with it.
func _walk(m, dt: float) -> void:
	if feet.is_empty():
		_plant(m)
	var going := -1
	for leg in 6:
		if feet[leg][3] < 1.0:
			going = TRIPOD[leg]
	var quick := clampf(0.15 - vel.length() * 0.008, 0.085, 0.15)
	if going < 0:
		var worst := 0.62
		for leg in 6:
			var far: float = (feet[leg][0] as Vector2).distance_to(_home(m, leg) + vel * 0.05)
			if far > worst:
				worst = far
				going = TRIPOD[leg]
		if going >= 0:
			for leg in 6:
				if TRIPOD[leg] == going:
					feet[leg] = [feet[leg][0], feet[leg][0], _home(m, leg) + vel * quick * 1.5, 0.0]
			if vel.length() > 2.0:
				sound(m, "step_stone", 0.5)
	for leg in 6:
		var f: Array = feet[leg]
		if f[3] < 1.0:
			f[3] = minf(1.0, f[3] + dt / quick)
			f[0] = (f[1] as Vector2).lerp(f[2], smoothstep(0.0, 1.0, f[3]))


func _feet_down(but := -1) -> void:
	if not _limbs.has("legs"):
		_limbs["legs"] = {}
	for leg in 6:
		if leg != but and feet.size() == 6:
			var L := _local(null, feet[leg][0], 0.0)
			L.y = 1.0 + 34.0 * sin(PI * float(feet[leg][3])) if feet[leg][3] < 1.0 else 1.0
			_limbs["legs"][leg] = [L, 1.0]


func _prowl(m, dt: float, hero) -> void:
	up = move_toward(up, 0.0, dt * 300.0)
	# (round him, a dash at a time, never the straight way)
	var w: Vector2 = pos - hero.world
	w = w.normalized() if w.length() > 0.3 else Vector2(-1, 0)
	var spot: Vector2 = hero.world + w.rotated(_side * 0.75) * 3.5
	if spot.distance_to(top) > 6.6 or spot.x + spot.y > hero.world.x + hero.world.y + 3.0:
		_side = -_side
		spot = hero.world + w.rotated(_side * 0.75) * 3.5
		spot = top + (spot - top).limit_length(6.6)
	_toward(m, spot, 7.2, 60.0, dt)
	_face(m, hero.world)
	_walk(m, dt)
	_limbs = {}
	_feet_down()
	if t >= rest and hero.alive and (pos.distance_to(hero.world) < 5.2 or t > rest + 1.0):
		_next(m, hero)


## The foreleg, from the stones.
func _gstab(m, dt: float, hero) -> void:
	if not K.has("leg"):
		_face(m, hero.world)
		K["leg"] = 0 if _local(m, hero.world).z < 0.0 else 3
	if t < 0.30:
		_face(m, hero.world)
		K["to"] = hero.world
		_toward(m, hero.world + (pos - hero.world).normalized() * 3.3, 4.0, 40.0, dt)
	else:
		_toward(m, pos, 0.0, 40.0, dt)
	_walk(m, dt)
	_limbs = {}
	_feet_down(K["leg"])
	_stabbing(m, K["leg"], K["to"], t / 0.26, clampf((t - 0.41) / 0.14, 0.0, 1.0), 1.0 if t < 0.72 else clampf((0.92 - t) / 0.2, 0.0, 1.0))
	if t < 0.55:
		fx.leg_shadow(pos, K["to"], clampf(t / 0.4, 0.0, 1.0))
	elif not K.has("hit"):
		K["hit"] = 1
		_foot_down(m, hero, K["to"], "stab")
	if t >= 0.92:
		rest = randf_range(0.1, 0.4)
		feet[K["leg"]] = [K["to"], K["to"], _home(m, K["leg"]), 0.0]
		go(m, idle())


# --- 5 THE TONGUE: coiled; out along the stones and round him; it shuts; and home, with him or without ---

func _mouth(m) -> Array:
	var rig = m.get_meta("moth_rig") if m.has_meta("moth_rig") else null
	if rig == null:
		return [pos, 60.0]
	var p: Vector3 = rig.bone(Rig.B_HEAD) * Vector3(30, -18, 0)
	return [(rig.get_meta("at") as Vector2) + Vector2(p.x, p.z) * grow / TILE, maxf(6.0, p.y * grow)]


## Its whole way round `c` from `a`, 40 points: beside him, behind him, and round to the front.
func _curl(a: Vector2, c: Vector2, s: float) -> Array:
	var d := (c - a).normalized()
	var n := Vector2(-d.y, d.x) * s
	var pts: Array = []
	var r := 1.35
	var into := c + n * r - d * 0.4
	for i in 14:
		var u := i / 13.0
		pts.append(a.lerp(into, u) + n * 0.7 * sin(PI * u))
	for i in range(1, 27):
		var b := i / 26.0 * TAU * 0.93
		pts.append(c + (n * cos(b) + d * sin(b)) * r * (1.0 - 0.32 * i / 26.0))
	return pts


func _coil(m, dt: float, hero) -> void:
	if t < 0.42:
		_face(m, hero.world)
		K["c"] = hero.world
		if not K.has("s"):
			K["s"] = 1.0 if randf() < 0.5 else -1.0
		if stage != 2:
			K["air"] = 1
	if t < 0.42 and pos.distance_to(hero.world) < 5.2:
		# (she springs back from him first: it wants room)
		var away: Vector2 = (pos - hero.world).normalized() if pos.distance_to(hero.world) > 0.3 else -m.face
		_toward(m, top + (hero.world + away * 5.4 - top).limit_length(6.9), 10.0, 90.0, dt)
	else:
		_toward(m, pos, 0.0, 60.0, dt)
	if stage == 2:
		_walk(m, dt)
		_limbs = {}
		_feet_down()
	_limbs["tongue"] = [Vector3(140, 20, 0)]
	var a := _mouth(m)
	if t < 0.70:
		# (coiled under her face, tighter and tighter; where it will lie shows on the stones)
		_spiral(m, a, 1.0 - 0.45 * smoothstep(0.1, 0.65, t))
		if t > 0.42:
			fx.curl_shadow(_curl(a[0], K["c"], K["s"]), smoothstep(0.42, 0.66, t))
		return
	if not K.has("way"):
		K["way"] = _curl(a[0], K["c"], K["s"])
		sound(m, "tongue", 0.9)
	var e := smoothstep(0.0, 1.0, (t - 0.70) / 0.32) if t < 1.12 else 1.0 - smoothstep(1.12, 1.42, t)
	_lay_tongue(a, K["way"], e)
	if t < 1.04 and not _struck_by.has("tongue"):
		var W: Array = K["way"]
		for i in range(2, int(13.0 * minf(1.0, e * 3.0))):
			if hero.world.distance_to(W[i]) < 0.42:
				if finds(hero):
					_struck_by["tongue"] = 1
					blow(m, hero, HITS["tongue"])
				break
	if t >= 1.04 and not K.has("shut"):
		K["shut"] = 1
		fx.chips(K["c"], 6)
		if open_to(hero) and hero.world.distance_to(K["c"]) < 1.15:
			tongue = []
			go(m, "reel", {"from": hero.world, "took": 0.0})
			return
	if t >= 1.45:
		tongue = []
		rest = 0.12
		go(m, idle())


func _spiral(_m, a: Array, big: float) -> void:
	var f := Vector2.from_angle(_yaw)
	tongue = [[a[0], a[1]]]
	for i in range(1, 25):
		var u := i / 24.0
		var b := 0.4 + u * TAU * 2.1
		var r := (0.72 * (1.0 - u) + 0.10) * big
		tongue.append([a[0] + f * (0.62 * big + r * cos(b) * -1.0), float(a[1]) - 10.0 + r * 34.0 * sin(b)])


## As much of its way as it is out, `e` 0 to 1; high at her mouth, down on the stones.
func _lay_tongue(a: Array, W: Array, e: float) -> void:
	tongue = []
	var n := maxi(2, int(ceilf((W.size() - 1) * e)) + 1)
	for i in mini(n, W.size()):
		var u := float(i) / (W.size() - 1)
		tongue.append([(W[i] as Vector2).lerp(a[0], clampf(1.0 - i / 6.0, 0.0, 1.0)), lerpf(float(a[1]), 5.0, smoothstep(0.0, 0.26, u))])


## He is in it: drawn in to her face, a turn of it round him. Struck, she lets go, and it hurts.
func _reel(m, dt: float, hero) -> void:
	_toward(m, pos, 0.0, 40.0, dt)
	_face(m, hero.world)
	if stage == 2:
		_walk(m, dt)
		_limbs = {}
		_feet_down()
	_limbs["tongue"] = [Vector3(140, 20, 0)]
	var a := _mouth(m)
	K["took"] = float(K["took"]) + _took
	var goal: Vector2 = pos + m.face * 3.1
	var k := smoothstep(0.1, 1.1, t)
	var p: Vector2 = (K["from"] as Vector2).lerp(goal, k)
	if is_open(m, p) and hero.alive:
		hero.world = p
	hero.root_t = maxf(hero.root_t, 0.12)
	tongue = []
	for i in 10:
		var u := i / 9.0
		tongue.append([(a[0] as Vector2).lerp(hero.world, u), lerpf(float(a[1]), 26.0, u) + 10.0 * sin(PI * u)])
	for i in range(1, 22):
		var b := i / 21.0 * TAU * 1.9
		tongue.append([hero.world + Vector2(cos(b), sin(b)) * 0.46, 22.0 + 16.0 * i / 21.0])
	if float(K["took"]) > m.max_life * 0.006 or not hero.alive:
		tongue = []
		hero.root_t = 0.0
		sound(m, "tongue", 0.6)
		go(m, "dazzled")
		return
	if t >= 1.15:
		tongue = []
		hero.root_t = 0.0
		blow(m, hero, HITS["bite"])
		knock(hero, pos, 1.6)
		sound(m, "bite", 0.9)
		rest = 0.2
		go(m, idle())


## Her tongue struck, or the light gone out of her: she shakes her head, and is open.
func _dazzled(m, dt: float, _hero) -> void:
	_toward(m, pos, 0.0, 30.0, dt)
	if stage == 2:
		_walk(m, dt)
		_limbs = {}
		_feet_down()
	if t >= 1.5:
		rest = 0.1
		go(m, idle())


# --- 6 THE SHAKE: her dust stands; in it only her eyes; she comes out of it ---

func _shake(m, dt: float, hero) -> void:
	_toward(m, pos, 0.0, 40.0, dt)
	_walk(m, dt)
	_limbs = {}
	_feet_down()
	if int(t * 16.0) > int((t - dt) * 16.0):
		fx.shaken(pos, 12)
		if int(t * 16.0) % 4 == 0:
			sound(m, "shaken", 0.8)
	if t > 0.3:
		fx.cloud(pos, minf(1.0, (t - 0.3) / 0.5))
	if t >= 0.95:
		go(m, "lurk", {"n": 0, "a": (pos - hero.world).angle()})


func _lurk(m, dt: float, hero) -> void:
	if m.life <= life_floor(m) + 0.5:
		fx.cloud_goes()
		rest = 0.0
		go(m, idle())
		return
	fx.cloud(pos, 1.0)
	# (through the dust, quick, to another side of him; there her eyes stand still)
	if not K.has("to"):
		K["a"] = float(K["a"]) + randf_range(1.2, 2.4) * (1.0 if randf() < 0.5 else -1.0)
		var p: Vector2 = hero.world + Vector2.from_angle(K["a"]) * 4.0
		K["to"] = top + (p - top).limit_length(6.2)
	var d := _toward(m, K["to"], 9.0, 70.0, dt)
	_face(m, hero.world)
	_walk(m, dt)
	_limbs = {}
	_feet_down()
	if (d < 0.5 and t > 0.55) or t > 1.1:
		go(m, "burstout", {"n": K["n"], "a": K["a"]})


func _burstout(m, dt: float, hero) -> void:
	fx.cloud(pos, 1.0 if t < 0.3 else 0.8)
	if not K.has("leg"):
		K["leg"] = 0 if _local(m, hero.world).z < 0.0 else 3
	if t < 0.12:
		_face(m, hero.world)
		K["at"] = hero.world
	_toward(m, pos, 0.0, 50.0, dt)
	_walk(m, dt)
	_limbs = {}
	_feet_down(K["leg"])
	_stabbing(m, K["leg"], K["at"], t / 0.18, clampf((t - 0.28) / 0.12, 0.0, 1.0), clampf((0.8 - t) / 0.2, 0.0, 1.0))
	if t < 0.4:
		fx.leg_shadow(pos, K["at"], clampf(t / 0.25, 0.0, 1.0))
	elif not K.has("hit"):
		K["hit"] = 1
		_foot_down(m, hero, K["at"], "out")
	if t >= 0.8:
		feet[K["leg"]] = [K["at"], K["at"], _home(m, K["leg"]), 0.0]
		if int(K["n"]) >= 2:
			fx.cloud_goes()
			rest = 0.3
			go(m, idle())
		else:
			go(m, "lurk", {"n": int(K["n"]) + 1, "a": K["a"]})


# --- 7 SHE DRINKS THE LIGHT ---

func _tolamp(m, dt: float, hero) -> void:
	if not K.has("at"):
		var w: Vector2 = pos - top
		w = w.normalized() if w.length() > 0.5 else Vector2(1, 0)
		K["at"] = top + w * 4.4
	var d := _toward(m, K["at"], 8.5, 60.0, dt)
	m.face = m.face.slerp((top - pos).normalized(), minf(1.0, dt * 9.0))
	_walk(m, dt)
	_limbs = {}
	_feet_down()
	if d < 0.4 or t > 1.6:
		go(m, "drink")


func _drink(m, dt: float, hero) -> void:
	_toward(m, pos, 0.0, 40.0, dt)
	_face(m, top)
	_walk(m, dt)
	_limbs = {}
	_feet_down()
	_limbs["tongue"] = [Vector3(140, 20, 0)]
	var a := _mouth(m)
	var e := smoothstep(0.1, 0.45, t) * (1.0 - smoothstep(2.0, 2.2, t))
	tongue = []
	for i in 22:
		var u := i / 21.0 * e
		tongue.append([(a[0] as Vector2).lerp(top, u), lerpf(float(a[1]), 66.0, u) + 40.0 * sin(PI * u)])
	fx.sipping = clampf((t - 0.45) / 0.3, 0.0, 1.0) * (1.0 - smoothstep(1.8, 2.0, t))
	if t > 0.5:
		belly = clampf((t - 0.5) / 1.5, 0.0, 1.0)
		sparks = 0
		lamp = 1.9 * (1.0 - belly)
	if t >= 2.3:
		tongue = []
		fx.sipping = 0.0
		drunk = 0.0
		flare = -1.0
		lamp_t = FLARE[0] + KEEPS
		sound(m, "furnace_out", 0.8)
		rest = 0.2
		go(m, idle())


# --- THE SILK ---

const ENDS := [-0.12, 0.42, 1.05, 1.95, 2.75, 3.45, 4.1, 4.75, 5.5]
const LINES := [[0, 4], [7, 3], [1, 5], [8, 3], [2, 6], [7, 5]]


func _spin(m, dt: float, _hero) -> void:
	belly = 0.0
	if not K.has("n"):
		K["n"] = 0
		tongue = []
		fx.cloud_goes()
		_calm_lamp()
		sound(m, "gust", 0.7)
	up = move_toward(up, -20.0, dt * 120.0)
	beat_rate = 1.8
	var i: int = K["n"]
	if i < LINES.size():
		# (from the one battlement to the other, her thread behind her)
		var a := top + Vector2.from_angle(ENDS[LINES[i][0]]) * (top_r + 0.1)
		var b := top + Vector2.from_angle(ENDS[LINES[i][1]]) * (top_r + 0.1)
		var u := fposmod(t, 0.46) / 0.46
		var p := a.lerp(b, u)
		var was := pos
		pos = pos.lerp(top + (p - top) * 0.62, 1.0 - exp(-dt * 9.0))
		vel = (pos - was) / maxf(dt, 0.001)
		if vel.length() > 1.0:
			m.face = vel.normalized()
		fx.thread = [a, p]
		if int(t / 0.46) > i:
			ropes.append([a, b, true, 0.0])
			K["n"] = i + 1
	else:
		fx.thread = []
		var c := top + Vector2(-3.4, -3.4)
		if _toward(m, c, 12.0, 60.0, dt) < 0.4 or t > 4.2:
			pos = c
			go(m, "cocoon")


func _cocoon(m, _dt: float, hero) -> void:
	vel = Vector2.ZERO
	cocoon = Vector3(pos.x, pos.y, smoothstep(0.0, 0.6, t))
	hero.z_index = 2
	if int(t * 0.9) > int((t - _dt) * 0.9) and t > 0.8:
		sound(m, "inside", 0.4 + 0.1 * t)
	if t >= 5.0:
		stage = 3
		grow = 1.12
		cocoon.z = 0.0
		scars = Vector4(scars.x, scars.y, maxf(0.0, scars.z - 0.12), scars.w * 0.5)
		m.face = Vector2(sqrt(0.5), sqrt(0.5))
		fx.silk_burst(pos)
		sound(m, "burst", 1.0)
		hero.kick(9.0)
		go(m, "burst")


func _burst(m, dt: float, hero) -> void:
	up = move_toward(up, 0.0, dt * 60.0)
	beat_rate = 0.6
	if t >= 1.6:
		lamp_t = 13.0
		stabs = 0
		for k in ["clap", "legs", "tongue"]:
			since[k] = 6.0
		rest = 0.1
		go(m, idle())


## The ropes are in his way, knee high; one he strikes near is cut.
func _silk(dt: float, hero) -> void:
	var slow := 1.0
	for q in ropes:
		if not q[2]:
			q[3] += dt
			continue
		var near: float = Geometry2D.get_closest_point_to_segment(hero.world, q[0], q[1]).distance_to(hero.world)
		if near < 1.15 and hero._act != "" and hero._act != null:
			q[2] = false
			q.append(hero.world)
			fx.chips(hero.world, 0)
			_mgr.sfx.play("step_carpet", -2.0)
		elif near < 0.3:
			slow = 0.5
	if not ropes.is_empty():
		hero.nettle_k = slow


# --- 8 THE SWARM: in out of the fog and round him, a river of her own moths behind her ---

func _swarm(m, dt: float, hero) -> void:
	if K.has("last"):
		_through(m, dt, hero)
		return
	if not K.has("c"):
		K["c"] = hero.world
		K["s"] = 1.0 if randf() < 0.5 else -1.0
		var d: Vector2 = pos - hero.world
		K["a"] = d.angle()
		K["r"] = d.length()
		trail = []
		sound(m, "whirl", 0.8)
	# (a spiral in, not quite once round, closer and closer: the ring shuts on him; then right through its middle)
	var turned: float = K.get("turned", 0.0)
	var r: float = lerpf(K["r"], 3.7, smoothstep(0.0, 1.7, turned)) if turned < 1.7 else lerpf(3.7, 2.8, (turned - 1.7) / 3.3)
	var w: float = 11.5 / maxf(3.0, r)
	turned += w * dt
	K["turned"] = turned
	if turned < 1.2:
		K["c"] = (K["c"] as Vector2).lerp(hero.world, 1.0 - exp(-dt * 3.0))
	var p: Vector2 = (K["c"] as Vector2) + Vector2.from_angle(float(K["a"]) + float(K["s"]) * turned) * r
	vel = (p - pos) / maxf(dt, 0.001)
	pos = p
	if vel.length() > 1.0:
		m.face = vel.normalized()
	up = move_toward(up, 0.0, dt * 90.0)
	beat_rate = 1.4
	trail.append([pos, 0.0])
	if turned >= 5.0:
		K["last"] = hero.world
		K["on"] = t


## The last of it: out of the ring, right through its middle, over him, and off into the fog; the moths after her.
func _through(m, dt: float, _hero) -> void:
	var on: float = t - float(K["on"])
	if not K.has("over"):
		var to: Vector2 = K["last"] - pos
		if to.length() < 0.8 or to.dot(vel) < 0.0 and on > 0.5:
			K["over"] = vel.normalized()
	var D: Vector2 = K["over"] if K.has("over") else ((K["last"] as Vector2) - pos).normalized()
	vel = vel.move_toward(D * 14.0, dt * 95.0)
	pos += vel * dt
	m.face = vel.normalized()
	beat_rate = 1.2
	up = move_toward(up, 60.0 if K.has("over") and on > 0.9 else 0.0, dt * 90.0)
	fx.ahead(D, clampf(on / 0.15, 0.0, 1.0) * (0.0 if K.has("over") else 1.0))
	trail.append([pos, 0.0])
	if (pos - top).length() > 13.5 or on > 2.6:
		go(m, "round", {"from": (pos - top).angle(), "turn": float(K["s"]), "r": _far, "on_with": vel})


## The river: whoever stands in it where it is low is bitten, again and again; right behind her it has not closed yet.
const RIVER := [0.40, 2.3]
var _bitten := 0.0


func _river(m, dt: float, hero) -> void:
	for q in trail:
		q[1] += dt
	while not trail.is_empty() and trail[0][1] > RIVER[1] + 0.4:
		trail.pop_front()
	_bitten -= dt
	if _bitten > 0.0 or not open_to(hero):  # asks only: her river bites again and again, nothing to roll through
		return
	for i in range(0, trail.size(), 2):
		var q: Array = trail[i]
		if q[1] > RIVER[0] and q[1] < RIVER[1] and hero.world.distance_to(q[0]) < 1.0:
			_bitten = 0.4
			blow(m, hero, HITS["river"], false)
			return


# --- 9 THE EYES ---

func _torise(m, dt: float, hero) -> void:
	var to := top + Vector2(-5.9, -5.9)
	beat_rate = 1.4
	up = move_toward(up, 0.0, dt * 160.0)
	var d := _toward(m, to, 12.0, 42.0, dt)
	if d > 1.5:
		m.face = m.face.slerp((to - pos).normalized(), minf(1.0, dt * 8.0))
	else:
		m.face = m.face.slerp(Vector2(sqrt(0.5), sqrt(0.5)), minf(1.0, dt * 10.0))
	if d < 0.4 or t > 1.8:
		pos = to
		held = 0.0
		go(m, "eyes")


## Whether the lamp stands between her look and `p`.
func hidden(p: Vector2) -> bool:
	var d := (top - pos).normalized()
	var q := p - top
	var along := q.dot(d)
	return along > 0.15 and absf(q.dot(d.orthogonal())) < 0.62 + along * 0.13


func _eyes(m, dt: float, hero) -> void:
	var _dt_of := dt
	vel = Vector2.ZERO
	pos = top + Vector2(-5.9, -5.9)
	up = move_toward(up, 46.0, _dt_of * 90.0)
	m.face = Vector2(sqrt(0.5), sqrt(0.5))
	var k := smoothstep(1.2, 1.4, t) * (1.0 - smoothstep(4.0, 4.3, t))
	fx.gaze(k)
	if t >= 1.2 and not K.has("open"):
		K["open"] = 1
		sound(m, "eyes", 0.9)
		hero.kick(3.0)
	if t > 1.35 and t < 4.0:
		if hero.alive and not hidden(hero.world) and hero._act != "lunge":
			held += dt
			fx.held = minf(1.0, held / 0.55)
			if held > 0.55:
				hero.root_t = maxf(hero.root_t, 0.9)
				word(m, hero, "Held", Color("#ff5fa8"))
				go(m, "dive", {"to": hero.world})
				return
		else:
			held = maxf(0.0, held - dt * 1.2)
			fx.held = held / 0.55
	if t >= 4.5:
		fx.held = 0.0
		rest = 0.1
		go(m, "hover")


## Whom her eyes hold, she goes through.
func _dive(m, dt: float, hero) -> void:
	fx.gaze(1.0 - smoothstep(0.2, 0.5, t))
	fx.held = 1.0 - smoothstep(0.5, 0.7, t)
	if t < 0.25:
		_toward(m, pos, 0.0, 30.0, dt)
		return
	if not K.has("d"):
		K["d"] = ((K["to"] as Vector2) - pos).normalized()
		sound(m, "gust", 1.0)
	m.face = K["d"]
	vel = (K["d"] as Vector2) * lerpf(9.0, 17.0, smoothstep(0.25, 0.5, t)) * (1.0 - smoothstep(0.75, 1.1, t))
	pos += vel * dt
	fx.ahead(K["d"], 1.0 - smoothstep(0.5, 0.7, t))
	if not _struck_by.has("dive") and pos.distance_to(hero.world) < 2.0 and finds(hero):
		_struck_by["dive"] = 1
		hero.root_t = 0.0
		blow(m, hero, HITS["dive"])
		knock(hero, pos, 1.6)
	if t >= 1.1:
		rest = 0.3
		go(m, "hover")


# --- HER END: into the flame at last; from her wings' edge inward, like paper; ribs; ash; the last two eyes ---

const END_LONG := 6.2


func _last(m, dt: float, hero) -> void:
	if not K.has("on"):
		K["on"] = 1
		trail = []
		belly = 0.0
		fx.held = 0.0
		tongue = []
		sound(m, "whirl", 0.5)
		for q in ropes:
			if q[2]:
				q[2] = false
				q.append(((q[0] as Vector2) + q[1]) * 0.5)
		hero.nettle_k = 1.0
	flare = 0.0
	lamp = move_toward(lamp, 1.95 if t < 2.6 else 1.0, dt * 2.0)
	beat_rate = 1.5
	up = move_toward(up, 0.0, dt * 200.0)
	_toward(m, top + Vector2(0.45, 0.45), 9.0, 34.0, dt)
	if t < 1.0:
		_face(m, top + Vector2(0.45, 0.45))
	else:
		m.face = m.face.slerp(Vector2(sqrt(0.5), sqrt(0.5)), minf(1.0, dt * 4.0))
	if t >= 1.1 and not K.has("lit"):
		K["lit"] = 1
		sound(m, "fire", 0.8)
		sound(m, "moth_fall", 1.0)
		hero.kick(6.0)
	var b := smoothstep(1.0, 3.1, t)
	scars = Vector4(maxf(scars.x, 0.80 * b), maxf(scars.y, 0.74 * b), maxf(scars.z, 0.80 * b), maxf(scars.w, 0.74 * b))
	if t > 1.1 and t < 3.6:
		fx.embers(pos, 4)
	rib = smoothstep(2.6, 3.4, t) + smoothstep(3.9, 4.6, t)
	bald = smoothstep(2.9, 4.2, t)
	bare = smoothstep(3.8, 4.6, t)
	if t > 3.2 and t < 4.8:
		fx.ash(pos, 3)
	out = Vector2(2.0 * smoothstep(4.8, 5.3, t), 2.0 * smoothstep(5.4, 5.9, t))
	if t >= END_LONG:
		ended = true
		flare = -1.0
		m.life = 0.0
		m._die()


func died(m) -> void:
	preload("res://scripts/story_lines.gd").say_once(m.mgr.loot, "mothFall", Color("#7af8f0"))
	peril(m, "moth:words", top + Vector2(0.4, 0.4), {"fx": 1.0, "fy": 0.0, "dur": 6.0, "hit": 0.0})
	var hero = m.mgr.hero
	hero.z_index = 0
	hero.nettle_k = 1.0
	hero.root_t = 0.0


## (for a check: straight into one of her acts)
func _begin_at(m, n: int) -> void:
	if n == 2:
		m.life = m.max_life * 2.0 / 3.0
		_last_life = m.life
		hour = HOUR[2]
		go(m, "drop")
	elif n == 3:
		stage = 2
		m.life = m.max_life / 3.0
		_last_life = m.life
		_plant(m)
		hour = HOUR[2]
		go(m, "spin")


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
	if not _struck_by.has(want[0]):
		for k in now:
			var a: Vector2 = _prev.get(k, now[k])
			if Geometry2D.get_closest_point_to_segment(hero.world, a, now[k]).distance_to(hero.world) < float(want[1]) and finds(hero):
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
				out["l%d%d" % [leg, j]] = at + Vector2(p.x, p.z) * grow / TILE
	if wings:
		for wg in 4:
			for i in 7:
				for j in 3:
					var p: Vector3 = rig.on_wing(wg, 0.28 + 0.115 * i, [0.0, 0.16, 0.31][j] * (2.0 if wg % 2 == 1 else 1.0))
					if p.y < high:
						out["w%d%d%d" % [wg, i, j]] = at + Vector2(p.x, p.z) * grow / TILE
	return out


# --- FOR HER PICTURE (moth_anew.gd fight_step) ---

func pose_name() -> String:
	return {"away": "fly", "round": "fly", "legs": "hover", "perch": "fly", "rush": "fly", "torise": "fly", "tolamp": "prowl", "cocoon": "spin"}.get(move, move) if move != "coil" or stage == 2 else "hover"


## Her numbers now.
func pose() -> Dictionary:
	var P: Dictionary = Poses.at(pose_name(), t)
	P = P.duplicate()
	P["z"] = float(P["z"]) + up
	match move:
		"pass":
			P["roll"] = 20.0 * _side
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
		"shake":
			P["roll"] = 15.0 * sin(t * 40.0) * (1.0 - smoothstep(0.7, 0.95, t))
			P["wing"] = float(P["wing"]) + 12.0 * sin(t * 40.0 + 1.0)
			P["twist"] = float(P["twist"]) + 14.0 * cos(t * 40.0)
		"prowl", "tolamp", "lurk":
			P["z"] = float(P["z"]) + 5.0 * sin(t * 13.0) * clampf(vel.length() / 4.0, 0.0, 1.0)
			P["roll"] = clampf(-_turn * 9.0, -12.0, 12.0)
		"dazzled":
			P["roll"] = 9.0 * sin(t * 13.0) * (1.0 - smoothstep(0.9, 1.3, t))
			if stage != 2:
				P["z"] = float(P["z"]) + 90.0
		"swarm":
			P["roll"] = 24.0 * float(K.get("s", 1.0))
		"reel":
			if stage != 2:
				P["z"] = float(P["z"]) + 60.0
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
			return ahead > -1.0 and off * _side < 9.6 and off * _side > -3.3 and (move == "pass" and ahead / 14.0 < soon + 0.5)
		"cling":
			var d: Vector2 = p - pos
			return t < 1.2 and 1.0 - t < soon + 0.35 and d.length() > 2.0 and d.length() < 10.0 and d.normalized().dot(m.face) > 0.05
		"catch", "tumble":
			var D: Vector2 = K["dir"]
			var ahead: float = (p - pos).dot(D)
			return ahead > -1.5 and absf((p - pos).dot(Vector2(-D.y, D.x))) < 2.5
		"gstab":
			return t < 0.56 and 0.55 - t < soon and p.distance_to(K.get("to", m.mgr.hero.world)) < 1.25
		"burstout":
			return t < 0.42 and p.distance_to(K.get("at", m.mgr.hero.world)) < 1.3
		"coil":
			return t > 0.25 and t < 1.1 and p.distance_to(K.get("c", m.mgr.hero.world)) < 1.9
		"eyes", "torise":
			return (move == "eyes" or t > 0.4) and not hidden(p)
		"swarm":
			# (her way through the middle of the ring)
			if K.has("last"):
				var D: Vector2 = K["over"] if K.has("over") else ((K["last"] as Vector2) - pos).normalized()
				if Geometry2D.get_closest_point_to_segment(p, pos, pos + D * 9.0).distance_to(p) < 1.35:
					return true
		"rush":
			var A: Vector2 = K.get("at", pos)
			return Geometry2D.get_closest_point_to_segment(p, pos, A).distance_to(p) < 2.2
	# (the river of moths behind her, where it closes)
	for q in trail:
		if q[1] < RIVER[1] and p.distance_to(q[0]) < 1.2:
			return true
	for q in fx.fires if fx != null and is_instance_valid(fx) else []:
		if p.distance_to(q[0]) < 0.9:
			return true
	return false
