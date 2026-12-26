## THE PRINCESS'S FIGHT, ANEW (floor 16; PRINCESS_FIGHT, off: `--princessfight=1`, with PRINCESS_ANEW; the owner's yes to her drawn fight, 23 Dec 2026: “Yes, build it”).
## SHE FIGHTS WITH SWANS. Eleven run round her: her spear, her shield and her wings (act3/pswan.gd: how one bird does it). Nobody needs a tale to understand her.
##   THE RING      2.2 tiles from her, once round in 4.5 s; every bird down is a hole in it
##   1 THE SPEAR   half of all she does: her arm goes out, one bird leaves the ring at him, aimed ahead of whoever runs; its gap goes round till it is back
##   2 THE BURST   all stop, turn, rear up a second; then out five tiles, every way at once: stand between two; then she is alone 3 s
##   3 THE ARROWHEAD  the flock off over the wall; quiet; the grass bends; back low through the whole garden, open in its middle; behind it she comes without her ring
##   4 THE LASH    as it is in the game, for whoever stays far off
##   5 THEY CARRY HER  from half her life: up by her train, three swings across the lawn, her lash trailing; three good blows at the low point and she is down
##   6 HUSH        from a third of her life: the lamps out, she gone; all her swans' heads turn to where she comes up
##   7 THE GHOST HORSE  as it is in the game (act3/princess.gd), the swans beside it
## HER END: she falls; her swans come down round her and lay their necks over her; then one after another off over the wall; feathers.
extends "res://scripts/act3/princess.gd"

const PA := preload("res://scripts/princess_anew.gd")
const PSwan := preload("res://scripts/act3/pswan.gd")
const FlockFx := preload("res://scripts/princess_flock_fx.gd")

const N := 11
## (her life, of what the floor gives her)
const LIFE := 3.6
const HELD := {"carry": 0.24, "hush": 0.1}
const R := 2.45
const ROUND := 4.5
## (her glide between moves: how near and how far she likes him, tiles; her hover, seconds)
const GLIDE := {"near": 3.1, "far": 4.6, "hover": [0.5, 1.1]}
const SPEAR_GO := 0.3
const BURST := {"rear": 0.12, "out": 1.0, "alone": 3.0}
const ARROW := {"off": 0.97, "quiet": 1.2, "wind": 0.8, "speed": 15.0, "back": 13.0, "far": 14.0, "alone": 4.0, "aside": 3.9}
const CARRY := {"up": 1.0, "swing": 2.1, "swings": 3, "half": 3.6, "low": 3.0, "high": 30.0, "body": 0.85, "good": 3.0, "open": 2.5, "down": 0.8}
const HUSH := {"out": 0.5, "sink": 1.3, "gone": 1.5, "fix": 0.7, "r": 1.9, "open": 1.8}
const GREAT := 14.0
const FromFar := preload("res://scripts/from_far.gd")
const FAR_OFF := {"d": 5.6, "secs": 3.0}

const ACTS2 := [
	{"id": "princess:spear", "clip": "point", "long": 0.86, "hit": 0.3, "dmg": 0.32, "cooldown": 0.0, "first": 0.0, "after": 0.75, "near": 0.0, "far": 15.0},
	{"id": "princess:lash", "clip": "attack", "long": 1.6, "hit": 24.0 / 30.0, "dmg": 0.5, "cooldown": 6.0, "first": 3.0, "after": 0.4, "near": 0.0, "far": 7.4},
	{"id": "princess:burst", "clip": "eleven", "long": 1.85, "hit": 1.0, "dmg": 0.42, "cooldown": 15.0, "first": 3.5, "after": 0.9, "near": 0.0, "far": 7.0},
	{"id": "princess:arrow", "clip": "eleven", "long": 1.85, "hit": 0.97, "dmg": 0.5, "cooldown": 24.0, "first": 11.0, "after": 0.2, "near": 0.0, "far": 15.0},
	{"id": "princess:carry", "clip": "carried", "long": 60.0, "hit": 1.0, "dmg": 0.5, "cooldown": 25.0, "first": 0.0, "after": 0.5, "near": 0.0, "far": 12.0},
	{"id": "princess:hush", "clip": "vow", "long": 1.33, "hit": 0.5, "dmg": 0.0, "cooldown": 19.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 15.0},
	{"id": "princess:gone", "clip": "vow", "long": 1.5, "hit": 1.5, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 99.0, "forced": true},
	{"id": "princess:rise", "clip": "rise", "long": 0.8, "hit": 0.14, "dmg": 0.55, "cooldown": 0.0, "first": 0.0, "after": 1.4, "near": 0.0, "far": 99.0, "forced": true},
	{"id": "princess:down", "clip": "down", "long": 2.8, "hit": 0.16, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.4, "near": 0.0, "far": 99.0, "forced": true},
	{"id": "princess:ride", "clip": "rideForm", "long": 1.4, "hit": 1.1, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 99.0, "forced": true},
	{"id": "princess:leap", "clip": "rideLeap", "long": 1.0, "hit": 26.0 / 30.0, "dmg": 0.42, "cooldown": 0.0, "first": 0.0, "after": 0.0, "near": 0.0, "far": 99.0, "forced": true},
	{"id": "princess:unride", "clip": "rideEnd", "long": 1.4, "hit": 1.15, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.4, "near": 0.0, "far": 99.0, "forced": true},
]
const I_SPEAR := 0
const I_LASH := 1
const I_BURST := 2
const I_ARROW := 3
const I_CARRY := 4
const I_HUSH := 5
const I_GONE := 6
const I_RISE := 7
const I_DOWN := 8
const I_RIDE := 9
const I_LEAP := 10
const I_UNRIDE := 11

var me = null
var flock: Array = []
var fx = null
## (what of her blows is seen from far off, before they fall: act3/princess_signs.gd)
var signs = null
## (how far round the ring is; the hero's way, a second's mean of it, tiles a second)
var angle := 0.0
var hero_v := Vector2.ZERO
var _hero_was := Vector2.INF
var _wing_t := 0.0
## (what the flock is at, and since when: "ring", "burst", "arrow", "carry", "hush", "ride", "end")
var plan := "ring"
var plan_t := 0.0
var spot := Vector2.INF
var spot_t := 0.0
## (how good the blows on her in the air were; how high she hangs, game pixels)
var hung := 0.0
var hang := 0.0
var _life := -1.0
var _far_t := 0.0
var _great := -99.0
var _clock := 0.0
var _speared := 0.0
var _kept := 4.0
var _carry := {}
var _arrow := {}
var _pull_next := -1
var _cried := -9.0
var _rode := -99.0
## (her entrance, while it has her: princess_swan_cine.gd)
var scene = null
var _next := -1
## (for the checks: how often each move was made and how often it struck)
var made := {}
var struck := {}


static func on() -> bool:
	return PA.PRINCESS_ANEW and PA.PRINCESS_FIGHT


func acts() -> Array:
	return ACTS2


func _id() -> String:
	return str(ACTS2[act["i"]]["id"]) if act != null else ""


# --- how it sounds ---

## HER FIGHT'S SOUNDS, each a file of its own, made or darkened for her (tools/princess_soft_sounds.py), its loudness in it: wings, feathers, breath, grass.
static func cry(m, name: String, _vol := 1.0) -> void:
	m.mgr.sfx.play(name, 0.0)


## THE HERO'S OWN SOUNDS IN HER FIGHT, softer, so that hers are heard (sfx.gd soften): so many decibels, at most once in so many seconds, a darker file in its place.
const SOFT := {"step_earth": ["", -2.0], "step_gravel": ["", -2.0], "step_stone": ["", -2.0], "swing": ["", -3.0], "hit": ["", -1.0], "rare": ["", -2.0],
	"crit": ["soft_crit", -3.0], "power": ["soft_power", -7.0, false, 0, false, 0.45], "whirl": ["soft_whirl", -4.0, false, 0, false, 0.45]}


## (its hooves on grass, not on stone: princess.gd)
func hooves(m) -> void:
	cry(m, "pswan_hoof")


# --- the flock ---

func spawned(m) -> void:
	me = m
	tells = false
	if not m.has_meta("pf_life"):
		m.set_meta("pf_life", true)
		m.max_life = roundf(m.max_life * LIFE)
		m.life = roundf(m.life * LIFE)
	a1 = {"hx": m.world.x, "hy": m.world.y, "ph": 1, "sd": 1, "hv": 0.4, "re": 0.0}


## (no painted swans of the old kind round her: hers are real)
func _swans_round(_m) -> void:
	pass


func _call(m) -> void:
	if not flock.is_empty() or m.mgr == null or m.dead or not m.is_inside_tree():
		return
	if fx == null or not is_instance_valid(fx):
		fx = FlockFx.new()
		fx.boss = m
		fx.mgr = m.mgr
		fx.flock = flock
		m.mgr.perils.get_parent().add_child(fx)
		m.mgr.perils.get_parent().move_child(fx, m.mgr.perils.get_index() + 1)
		signs = preload("res://scripts/boss_signs.gd").begin("res://scripts/act3/princess_signs.gd", m, self)
	var D: Dictionary = {"kind": "pswan", "name": "Wild Swan", "life": 1000, "dmgMin": 1, "dmgMax": 1, "speed": 4.0, "radius": 0.42, "range": 1.0, "windup": 0.5, "cooldown": 1.0,
		"xp": 0, "ranged": false, "projSpeed": 0, "keepMax": 0, "element": "phys", "aoe": 0, "minDepth": 99, "weight": 0, "size": "small"}
	m.mgr._defs["pswan"] = D
	m.mgr._info[PA.SWAN] = PA.lists_of(PA.SWAN)
	for i in N:
		var a := i * TAU / N
		var d := {"kind": "pswan", "name": "Wild Swan", "figure": PA.SWAN, "r": 0.42, "life": 100000.0, "maxLife": 100000.0, "dmgMin": 1.0, "dmgMax": 1.0, "speed": 4.0,
			"boss": false, "words": [], "half": [], "carries": []}
		var s = m.mgr.call_up_as(d, m.world + Vector2.from_angle(a) * R, m.pack_id, Vector2.from_angle(a + PI / 2.0), true)
		if s == null:
			return
		s.max_life = 100000.0
		s.life = s.max_life
		s.h2.boss = m
		s.h2.slot = i
		s.set_meta("with_him", true)
		flock.append(s)


## Where bird `i` of the ring runs now, and the way it runs there.
func place(i: int) -> Vector2:
	return me.world + Vector2.from_angle(angle + i * TAU / N) * R


func way_round(i: int) -> Vector2:
	return Vector2.from_angle(angle + i * TAU / N + PI / 2.0 + 0.14)


func birds() -> Array:
	return flock.filter(func(s): return is_instance_valid(s) and not s.dead)


func ready_birds() -> Array:
	return birds().filter(func(s): return s.h2.in_ring() and s.frozen_t <= 0.0 and s.stun_t <= 0.0)


func up_birds() -> Array:
	return birds().filter(func(s): return s.h2.up())


func one_down(s) -> void:
	cry(me, "pswan_down", 0.7)
	if fx != null and is_instance_valid(fx):
		fx.burst(s.world, 14, 1.0)


## WHAT IS A GOOD BLOW OF HIS: the mean of those he has lately landed on her and hers (what he burns and poisons with aside: too small to count).
var _mean := 0.0


func good_blow() -> float:
	return maxf(1.0, _mean)


## How much of what sits a bird down one blow of his is: half, a slow hero's; a third, a quick one's; a great one all of it.
func weigh(took: float) -> float:
	if _mean > 0.0 and took < _mean * 0.18:
		return 0.0
	# (a whirl's or a rain's many small ones do not make a small one a good one)
	_mean = took if _mean <= 0.0 else lerpf(_mean, minf(took, _mean * 2.5), 0.25 if took > _mean else 0.02)
	var k := took / _mean
	var one: float = 0.5 if str(me.mgr.hero.cls) in ["warrior", "mage"] else 0.334
	return 1.0 if k >= 2.2 else one * clampf(k, 0.3, 1.35)


## A swan's blow on him is hers, for her profile, the checks and the count.
func swan_blow(m, hero, move: String) -> void:
	var a := {"spear": 0.32, "wing": 0.16, "burst": 0.42, "arrow": 0.5}
	m.fear_move = move
	struck[move] = int(struck.get(move, 0)) + 1
	m.harm_hero(hero, m._roll() * float(a[move]))
	m.fear_move = ""
	hero.kick(2.0)
	cry(m, "pswan_wing", 0.8)


func wing_ready() -> bool:
	if _wing_t > 0.0:
		return false
	_wing_t = 0.9
	return true


func _plan(next: String) -> void:
	plan = next
	plan_t = 0.0


## The flock's clock, every frame she is in the world: the ring goes round, her plan with her birds goes on. (princess_flock_fx.gd calls it: it does not stop when
## she is frozen or stunned.)
func beat(m, dt: float) -> void:
	_clock += dt
	plan_t += dt
	_wing_t = maxf(0.0, _wing_t - dt)
	angle = fposmod(angle + TAU / ROUND * dt, TAU)
	var h = m.mgr.hero
	if h != null and _hero_was != Vector2.INF and dt > 0.0:
		hero_v = hero_v.lerp((h.world - _hero_was) / dt, minf(1.0, dt * 7.0))
	_hero_was = h.world if h != null else Vector2.INF
	if m.dead or h == null:
		return
	m.mgr.sfx.mix = {} if m.waits and m.cine == null else SOFT
	_far_t = _far_t + dt if h.world.distance_to(m.world) > float(FAR_OFF["d"]) else 0.0
	# (how far off he has kept these last seconds)
	_kept += (h.world.distance_to(m.world) - _kept) * minf(1.0, dt * 0.25)
	match plan:
		"burst":
			if plan_t > float(BURST["out"]) + float(BURST["alone"]):
				_home()
		"arrow":
			_arrow_goes(m, dt)
		"hush":
			spot_t = spot_t + dt if spot != Vector2.INF else 0.0


## All back to the ring.
func _home() -> void:
	_plan("ring")
	spot = Vector2.INF
	for s in birds():
		if s.h2.doing in ["away", "off", "vee", "vee_top", "haul", "ride", "let_go"]:
			s.h2.order("home", {"way": Vector2.from_angle(s.h2.slot * 1.7)})
		elif s.h2.doing != "home":
			s.h2.order("ring")


# --- what she does next ---

func tick(m, dt: float, dist: float, hero) -> bool:
	if a1.is_empty():
		spawned(m)
	me = m
	_call(m)
	if cds.size() != ACTS2.size():
		cds = []
		for a in ACTS2:
			cds.append(float(a["first"]) * randf_range(0.85, 1.15))
	# STRUCK DOWN ON HER STEED: it fades first (and she falls after: `end`)
	if riding() and m.life <= 1.0 and int(a1.get("fall", 0)) == 0:
		a1["fall"] = 1
		if _id() != "princess:unride":
			a1.erase("lay")
			act = null
			var f: Vector2 = m.face
			start_act(m, ACTS2, I_UNRIDE, hero)
			m.face = f
			act["hand"] = hand_of(true, f, m.art)
			return true
	if m.state == "act" or riding():
		return false
	if phase_in() >= 3:
		a1["re"] = float(a1.get("re", 0.0)) + dt
	if _next >= 0 or _forced_idx(m) >= 0 or _ready_act(m, dist, hero) >= 0:
		if int(a1.get("gk", 0)) == 1 or mode != "stand":
			_settle()
		return false
	# (while they are away and coming she stands and waits for them, a hand up; behind them she comes)
	if plan == "arrow" and (_arrow.is_empty() or plan_t - float(_arrow["t"]) < float(ARROW["wind"]) + 1.3):
		return _hover(m, dt, hero)
	return _glide(m, dt, hero)


## Her glide: a slow one between moves, near enough that he always has something to do with her ring.
## Whether her lawn is the one painted anew (floor 16 in places_anew.gd), in the first gold of the morning.
static func by_day() -> bool:
	return load("res://scripts/places_anew.gd").ON.has(16)


func lit_by_place() -> bool:
	return by_day()


## (carried, or in a leap, she throws her picture as shadow too, as far off as she is high: solid_place.gd)
func sat() -> bool:
	return true


## How far it is night round her now, 0 to 1 (garden_anew.gd asks it).
func night() -> float:
	return fx._k * (1.0 - fx._day) if fx != null and is_instance_valid(fx) else 0.0


## (there she keeps to the side by the water, so many tiles from the middle: the lake and the falling pavilion stand behind her)
const BY_WATER := Vector2(-3.5, -5.5)


func _dart_spot(m, hero) -> Variant:
	if not by_day():
		return _spot_near(m, hero)
	var best = null
	var best_d := INF
	var to := Vector2(float(a1.get("hx", m.world.x)), float(a1.get("hy", m.world.y))) + BY_WATER
	for i in 5:
		var p = _spot_near(m, hero)
		if p != null and (p as Vector2).distance_to(to) + randf() * 1.5 < best_d:
			best_d = (p as Vector2).distance_to(to)
			best = p
	return best


func _spot_near(m, hero) -> Variant:
	var h: Vector2 = hero.world
	var gr := ground(m)
	var d: float = m.world.distance_to(h)
	var a0 := atan2(m.world.y - h.y, m.world.x - h.x)
	var sd: int = -int(a1.get("sd", 1)) if randf() < 0.45 else int(a1.get("sd", 1))
	a1["sd"] = sd
	for k in 18:
		var a: float = a0 + (deg_to_rad(randf_range(-20.0, 20.0)) if d > 6.5 and k < 6 else (-sd if k % 3 == 2 else sd) * deg_to_rad(randf_range(30.0, 80.0)))
		var p := h + Vector2.from_angle(a) * randf_range(GLIDE["near"], GLIDE["far"])
		if p.distance_to(m.world) < 1.0 or not _on_mask(m.mgr.map, gr["mask"], p) or not _clear_way(m, m.world, p, 0.45):
			continue
		return p
	return null


func _stop_glide(m, dt: float, hero) -> bool:
	a1["gk"] = 0
	a1["hv"] = randf_range(GLIDE["hover"][0], GLIDE["hover"][1])
	return _hover(m, dt, hero)


func _forced_idx(m) -> int:
	if a1.is_empty():
		return -1
	if riding():
		return I_LEAP if int(a1.get("rn", 0)) < int(RIDE["laps"]) + int(RIDE["at_you"]) else I_UNRIDE
	if _next >= 0:
		return _next
	if plan != "ring":
		return -1
	# (from_far.gd, off: one who has stood off from the first has the ghost horse at him within nine seconds: the ride she would have made at two thirds of her life, only sooner)
	if FromFar.one(m.mgr.hero) and int(made.get("ride", 0)) == 0 and int(made.get("burst", 0)) == 0 and _clock > 5.0 and _far_t > 2.0 and m._cd <= 0.0:
		return I_RIDE
	# (never two rides on each other's heels, however hard he strikes: fourteen seconds on her own feet between them, and the second not before they have carried her)
	if _clock - _rode < GREAT or (int(made.get("ride", 0)) == 1 and int(made.get("carry", 0)) == 0):
		return -1
	if phase_of(m) > int(a1.get("ph", 1)) or (phase_in() >= 3 and float(a1.get("re", 0.0)) >= float(FIGHT["again"])):
		return I_RIDE
	return -1


func _ready_act(m, dist: float, hero) -> int:
	if m._cd > 0.0 or cds.size() != ACTS2.size() or plan != "ring" or flock.is_empty():
		return -1
	if dist >= 16.0 or not m.sees_hero(hero):
		return -1
	# (from_far.gd, off: what she does for herself, the hush, the carry, the fall out of it, asks nothing of one who keeps away: before the next of them a spear)
	if FromFar.one(m.mgr.hero) and _clock - _speared > 6.0 and _kept > 4.2 and cds[I_SPEAR] <= 0.0 and can(m, ACTS2[I_SPEAR], dist, true):
		return I_SPEAR
	# (her first great move is the burst: it shows him what the ring is, and that she is alone without it)
	for i in ([I_CARRY, I_HUSH, I_ARROW, I_BURST, I_LASH, I_SPEAR] if int(made.get("burst", 0)) > 0 else [I_CARRY, I_HUSH, I_BURST, I_LASH, I_SPEAR]):
		if cds[i] <= 0.0 and dist <= float(ACTS2[i]["far"]) and can(m, ACTS2[i], dist, true):
			return i
	return -1


## (one great move, then spears again: none within five seconds of another, nor the same within GREAT)
func can(m, a: Dictionary, dist: float, _los: bool) -> bool:
	if riding() or plan != "ring" or flock.is_empty():
		return false
	var life: float = m.life / maxf(1.0, m.max_life)
	var n := ready_birds().size()
	match str(a["id"]):
		"princess:spear":
			return n >= 1
		"princess:lash":
			return _far_t > float(FAR_OFF["secs"])
		"princess:burst":
			return _clock - _great > 5.0 and n >= (5 if int(made.get("burst", 0)) > 0 else 3) and dist < 7.0
		"princess:arrow":
			return _clock - _great > 5.0 and n >= 5 and int(made.get("burst", 0)) > 0
		"princess:carry":
			return _clock - _great > (1.5 if int(made.get("carry", 0)) == 0 else 4.0) and n >= 3 and life <= 0.5
		"princess:hush":
			return _clock - _great > (1.5 if int(made.get("hush", 0)) == 0 else 4.0) and life <= 1.0 / 3.0 and up_birds().size() >= 3
	return true


func start(m, a: Dictionary, hero) -> void:
	var id := str(a["id"])
	var short := id.trim_prefix("princess:")
	made[short] = int(made.get(short, 0)) + 1
	if short in ["burst", "arrow", "carry", "hush", "ride"]:
		_great = _clock
	_next = -1
	match short:
		"spear":
			_speared = _clock
			cry(m, "pswan_hiss", 0.5)
		"burst":
			_plan("burst")
			for s in birds():
				if s.h2.doing != "dazed":
					s.h2.order("rear")
			cry(m, "pswan_rear", 0.9)
		"arrow":
			_plan("arrow")
			_arrow = {}
			var w: Vector2 = (m.world - hero.world).normalized().rotated(0.5)
			var k := 0
			for s in birds():
				if s.h2.doing != "dazed":
					s.h2.order("off", {"way": w.rotated(randf_range(-0.12, 0.12)), "wait": float(ARROW["off"]) - 0.3 + 0.05 * k})
					k += 1
		"carry":
			_plan("carry")
			hung = 0.0
			_life = m.life
			var d: Vector2 = hero.world - m.world
			_carry = {"n": -1, "way": d.normalized() if d.length() > 0.1 else m.face, "at": m.world, "hit": false}
			for s in birds():
				if s.h2.doing != "dazed":
					s.h2.order("haul")
			cry(m, "pswan_lift", 0.9)
		"hush":
			_plan("hush")
			spot = Vector2.INF
			_watch(m, hero)
			cry(m, "pswan_hush", 0.8)
		"gone":
			pass
		"rise":
			m.world = spot if spot != Vector2.INF else m.world
			_face_to(m, hero.world)
			if fx != null:
				fx.burst(m.world, 40, 1.6)
			cry(m, "pswan_rise", 1.0)
		"down":
			cry(m, "pswan_fall", 1.0)
			hero.kick(3.0)
		"ride":
			_plan("ride")
			for s in birds():
				if s.h2.doing != "dazed":
					s.h2.order("ride")
			super.start(m, a, hero)
		"leap":
			super.start(m, a, hero)
		"lash":
			sound(m, "swing", 0.25)
			peril(m, "princess:warn", m.world, {"dur": 1e9, "act": act})


func acting(m, a: Dictionary, t0: float, t1: float, dt: float, hero) -> void:
	match str(a["id"]).trim_prefix("princess:"):
		"spear":
			if crossed(t0, t1, SPEAR_GO):
				_throw(m, hero)
		"burst":
			# (the one nearest him has turned to where he stands, a third of a second before: that is where it goes)
			if crossed(t0, t1, float(BURST["out"]) - 0.35):
				var near = null
				for s in birds():
					if s.h2.doing == "rear" and (near == null or s.world.distance_to(hero.world) < near.world.distance_to(hero.world)):
						near = s
				if near != null and near.world.distance_to(hero.world) > 0.2:
					near.h2.o["at"] = (hero.world - near.world).normalized()
			if crossed(t0, t1, float(BURST["out"])):
				for s in birds():
					if s.h2.doing == "rear":
						s.h2.order("rush", {"way": s.h2.o.get("at", (s.world - m.world).normalized())})
				if fx != null:
					fx.burst(m.world, 26, 2.6)
				hero.kick(2.0)
				cry(m, "pswan_burst", 1.0)
		"arrow":
			if crossed(t0, t1, float(a["hit"])):
				cry(m, "pswan_off", 0.9)
		"carry":
			_carried(m, dt, t0, t1, hero)
		"hush":
			if crossed(t0, t1, a["hit"]):
				if fx != null:
					fx.dark = true
			m._anim_t = t1
		"gone":
			_gone(m, t0, t1, hero)
		"rise":
			if crossed(t0, t1, a["hit"]):
				if hero.world.distance_to(m.world) <= float(HUSH["r"]) + HERO_R * 0.5 and open_to(hero):
					struck["hush"] = int(struck.get("hush", 0)) + 1
					blow(m, hero, float(a["dmg"]))
					knock(hero, m.world, 1.0)
				hero.kick(2.0)
		"leap":
			var was: float = hero.life + hero.barrier
			super.acting(m, a, t0, t1, dt, hero)
			if hero.life + hero.barrier < was:
				struck["leap"] = int(struck.get("leap", 0)) + 1
		"lash":
			var was: float = hero.life + hero.barrier
			super.acting(m, a, t0, t1, dt, hero)
			if hero.life + hero.barrier < was:
				struck["lash"] = int(struck.get("lash", 0)) + 1
		"ride", "unride":
			super.acting(m, a, t0, t1, dt, hero)


func end(m, a: Dictionary, hero) -> void:
	a1.erase("lay")
	a1["gk"] = 0
	a1["hv"] = 0.35
	match str(a["id"]).trim_prefix("princess:"):
		"spear":
			# (a row of two or three as she tires of him)
			m._cd = randf_range(0.35, 0.85) if randf() < 0.55 else randf_range(1.1, 1.7)
		"burst":
			m._cd = 1.4
		"carry":
			hang = 0.0
		"hush":
			_next = I_GONE
			m._cd = 0.0
		"gone":
			_next = I_RISE
			m._cd = 0.0
		"rise":
			spot = Vector2.INF
			for s in birds():
				if s.h2.doing != "dazed":
					s.h2.order("walk")
			_plan("hush")
			m.get_tree().create_timer(float(HUSH["open"]) - 0.6).timeout.connect(func() -> void:
				if is_instance_valid(m) and not m.dead and plan == "hush" and act == null:
					_home())
			m._cd = float(HUSH["open"])
		"down":
			_home()
			m._cd = 0.8
		"ride":
			m._cd = 0.0
		"leap":
			a1["rn"] = int(a1.get("rn", 0)) + 1
			m._cd = 0.0
		"unride":
			a1["ri"] = 0
			_rode = _clock
			_great = _clock
			a1["re"] = 0.0
			if int(a1.get("fall", 0)) == 1:
				a1["fall"] = 0
				m.life = 0.0
				m._die()
				return
			_home()


## (broken off in the middle of a move: the birds do not wait for her)
func broken(_m, _a: Dictionary, _hero) -> void:
	hang = 0.0
	_next = -1
	if plan in ["carry", "hush", "burst"]:
		_home()


# --- 1, the spear ---

func _throw(m, hero) -> void:
	# (the bird that is nearest the way her arm points, a little before it comes there)
	var best = null
	var best_a := INF
	var to: Vector2 = (hero.world - m.world).normalized()
	for s in ready_birds():
		var a := absf((s.world - m.world).normalized().angle_to(to.rotated(-0.25)))
		if a < best_a:
			best_a = a
			best = s
	if best == null:
		return
	var from: Vector2 = best.world
	var at: Vector2 = hero.world
	for k in 2:
		at = hero.world + hero_v.limit_length(5.0) * minf(0.5, from.distance_to(at) / float(PSwan.SPEAR["speed"])) * 0.8
	var way := (at - from).normalized() if at.distance_to(from) > 0.1 else to
	best.h2.order("spear", {"from": from, "to": at + way * float(PSwan.SPEAR["over"]), "side": 1.0 if randf() < 0.5 else -1.0})
	cry(m, "pswan_dart", 0.9)


# --- 3, the arrowhead ---

## Off; quiet; the wind; back through the whole garden, she gliding after.
func _arrow_goes(m, _dt: float) -> void:
	var hero = m.mgr.hero
	var t_wind := float(ARROW["off"]) + 1.1 + float(ARROW["quiet"])
	if plan_t >= t_wind and _arrow.is_empty():
		var w: Vector2 = (hero.world - m.world).normalized() if hero.world.distance_to(m.world) > 0.5 else m.face
		var aside: float = float(ARROW["aside"]) * (1.0 if randf() < 0.5 else -1.0)
		# (where he will be as they come: one who walks up to her will stand before her)
		var d: float = hero.world.distance_to(m.world)
		var will: Vector2 = hero.world + (w * -1.0 * clampf(d - 1.5, 0.0, 3.0) if hero_v.dot(-w) > 0.8 else hero_v * 0.25)
		var o: Vector2 = will + w.orthogonal() * aside
		_arrow = {"way": w, "o": o, "at": o - w * float(ARROW["back"]), "t": plan_t, "flown": false}
		cry(m, "pswan_wind", 0.8)
	if _arrow.is_empty():
		return
	var since: float = plan_t - float(_arrow["t"])
	if not _arrow.has("heard") and since >= float(ARROW["wind"]) - 0.42:
		_arrow["heard"] = true
		cry(m, "pswan_vee", 1.0)
	if not _arrow["flown"] and since >= float(ARROW["wind"]) - 0.3:
		_arrow["flown"] = true
		var up := birds().filter(func(s): return s.h2.doing in ["away", "off"])
		for k in up.size():
			var s = up[k]
			var far: float = float(ARROW["back"]) + float(ARROW["far"])
			# (the first of them high over the open middle; the others in two arms, the nearest a tile and a half from it: two tiles to stand in)
			if k == 0:
				s.h2.order("vee_top", {"way": _arrow["way"], "at": _arrow["at"], "side": 0.0, "behind": 0.0, "speed": ARROW["speed"], "far": far})
			else:
				var n := (k + 1) / 2
				s.h2.order("vee", {"way": _arrow["way"], "at": _arrow["at"], "side": (1.0 + 0.68 + 1.12 * (n - 1)) * (1.0 if k % 2 == 0 else -1.0), "behind": 0.9 * n, "speed": ARROW["speed"], "far": far})
	if since > float(ARROW["wind"]) + 2.2 + float(ARROW["alone"]) - 1.4:
		_home()


# --- 5, they carry her ---

## Where bird `i` hangs over her: [where on the floor, how high, the way it flies].
func haul_place(i: int) -> Array:
	var w: Vector2 = _carry.get("way", me.face)
	var here := up_birds().filter(func(s): return s.h2.doing == "haul")
	var k := 0
	for j in here.size():
		if here[j].h2.slot == i:
			k = j
	var n := maxi(1, here.size())
	var q := float(k) / maxf(1.0, n - 1.0) * 2.0 - 1.0 if n > 1 else 0.0
	var e := 1.0 if k % 2 == 1 else -1.0
	var along: float = (q * (0.42 + 0.235 * n)) - 0.95
	return [me.world + w * along + w.orthogonal() * 0.4 * e, hang + 62.0 + 4.0 * (1.0 - q * q) + (5.0 if e > 0.0 else 0.0), w]


func _carried(m, dt: float, t0: float, t1: float, hero) -> void:
	m._anim_t = t1
	var up := float(CARRY["up"])
	var S := float(CARRY["swing"])
	# (the fewer hold her, the lower she hangs)
	var few: float = clampf((11.0 - up_birds().size()) / 6.0, 0.0, 1.0)
	var top: float = lerpf(float(CARRY["high"]), 12.0, few)
	if t1 < up:
		hang = top * PSwan.e(0.35, 1.0, t1 / up)
		m.face = m.face.slerp(_carry["way"], minf(1.0, dt * 6.0)).normalized()
		_life = m.life
		return
	var n := floori((t1 - up) / S)
	if n >= int(CARRY["swings"]):
		# (nobody struck her: set down gently)
		hang = move_toward(hang, 0.0, dt * 45.0)
		if hang <= 0.0:
			act["t"] = 60.0
			_home()
		return
	if n != int(_carry["n"]):
		# A SWING: through where he is now, from this side to the other
		_carry["n"] = n
		_carry["hit"] = false
		var d: Vector2 = hero.world + hero_v * 0.35 - m.world
		var w := d.normalized() if d.length() > 0.8 else -(_carry["way"] as Vector2)
		_carry["way"] = w
		_carry["from"] = m.world
		var goal: Vector2 = m.world + w * maxf(d.length() + float(CARRY["half"]) * 0.8, float(CARRY["half"]) * 1.6)
		var gr := ground(m)
		var k := 1.0
		while k > 0.3 and not _on_mask(m.mgr.map, gr["mask"], m.world.lerp(goal, k)):
			k -= 0.05
		_carry["to"] = m.world.lerp(goal, k)
		cry(m, "pswan_swing", 0.8)
	var u := clampf((t1 - up - n * S) / S, 0.0, 1.0)
	var s := 0.5 - 0.5 * cos(PI * u)
	m.world = (_carry["from"] as Vector2).lerp(_carry["to"], s)
	m.face = m.face.slerp(_carry["way"], minf(1.0, dt * 9.0)).normalized()
	hang = lerpf(top, float(CARRY["low"]), pow(sin(PI * u), 0.7))
	if fx != null and hang < 16.0:
		fx.furrow(m.world - (_carry["way"] as Vector2) * 1.7)
	if not _carry["hit"] and hang < 13.0 and hero.world.distance_to(m.world) <= float(CARRY["body"]) + HERO_R * 0.5 and open_to(hero):
		_carry["hit"] = true
		struck["carry"] = int(struck.get("carry", 0)) + 1
		m.fear_move = "carry"
		blow(m, hero, 0.5)
		m.fear_move = ""
		knock(hero, hero.world - (_carry["way"] as Vector2), 1.0)
		hero.kick(2.5)
	# (each good blow and one bird lets go)
	if m.life < _life:
		var was := hung
		hung += clampf(weigh(_life - m.life) * 2.0, 0.0, 1.0)
		_life = m.life
		if floori(hung) > floori(was):
			var held := birds().filter(func(q): return q.h2.doing == "haul")
			if not held.is_empty():
				held.pick_random().h2.order("let_go", {"way": (_carry["way"] as Vector2).rotated(randf_range(-1.4, 1.4))})
			if fx != null:
				fx.burst(m.world, 12, 0.8)
		if hung >= float(CARRY["good"]):
			# THREE GONE: she comes down hard
			for q in birds():
				if q.h2.doing == "haul":
					q.h2.order("let_go", {"way": Vector2.from_angle(q.h2.slot * TAU / N)})
			hang = 0.0
			_next = I_DOWN
			act["t"] = 60.0
			_plan("down")
			if fx != null:
				fx.burst(m.world, 34, 1.6)


# --- 6, hush ---

## The birds let themselves down on the lawn round about him, her brightness gone out of the middle of it.
func _watch(_m, hero) -> void:
	var up := up_birds()
	for k in up.size():
		var a := k * TAU / maxf(1.0, up.size()) + 0.3
		up[k].h2.order("watch", {"at": hero.world + Vector2.from_angle(a) * (3.7 + 0.5 * (k % 2))})


func _gone(m, t0: float, t1: float, hero) -> void:
	# WHERE SHE WILL COME UP: beside him, ahead of him if he runs; from then on every head is turned there
	var when := float(HUSH["gone"]) - float(HUSH["fix"])
	if crossed(t0, t1, when) or (t0 <= 0.0 and when <= 0.0):
		var gr := ground(m)
		var base: Vector2 = hero.world + hero_v.limit_length(4.6) * 0.35
		spot = m.world
		for k in 16:
			var p := base + Vector2.from_angle(randf() * TAU) * randf_range(1.2, 1.7)
			if _on_mask(m.mgr.map, gr["mask"], p) and m.mgr.clear(p.x, p.y, 0.45, false):
				spot = p
				break
		spot_t = 0.0
		m.world = spot
		cry(m, "pswan_heads", 0.6)


# --- 7, beside the horse ---

func ride_place(i: int) -> Array:
	var f: Vector2 = me.face
	# (two long lines drawn out behind her to either side, as wild geese go: wide of her and high, so that he and where she comes down are seen between them)
	var n := (i + 1) / 2
	var e := 1.0 if i % 2 == 0 else -1.0
	var out := 2.3 + 1.0 * n
	return [me.world + f * (1.2 - 1.25 * n) + f.orthogonal() * out * e, 40.0 + 8.0 * n + 6.0 * sin(_clock * 2.0 + i * 1.3)]


# --- what holds for her ---

func shown(m) -> Dictionary:
	me = m
	if scene != null and is_instance_valid(scene):
		m._over.visible = false
		return {"hide": true} if scene.hides() else {}
	# (gone, nothing of her is seen, nor what she carries over her head)
	m._over.visible = _id() != "princess:gone" and not (_id() == "princess:hush" and act["t"] > 0.9)
	if not m.dead and m.cine == null:
		_call(m)
	if m.dead and m._dead_for > 3.3:
		return {"hide": true}
	if _id() == "princess:gone":
		return {"hide": true}
	if _id() == "princess:carry":
		return {"list": "carried", "i": posmod(floori(_clock * 14.0), 8)}
	return {}


func lift(_m) -> float:
	return hang


func life_floor(_m) -> float:
	# (none of the fight is skipped, however hard he strikes: she is not brought under a quarter before they have carried her once, nor to her end before the dark)
	var least := 1.0 if riding() else 0.0
	if int(made.get("carry", 0)) == 0:
		least = maxf(least, _m.max_life * float(HELD["carry"]))
	elif int(made.get("hush", 0)) == 0:
		least = maxf(least, _m.max_life * float(HELD["hush"]))
	return least


func reachable(m) -> bool:
	if _id() == "princess:gone" or (_id() == "princess:hush" and float(act["t"]) > 0.95):
		return false
	return hang < 20.0 and super.reachable(m)


func aloft(m) -> bool:
	return hang > 2.0 or _id() == "princess:gone" or super.aloft(m)


## WHOEVER STANDS IN THE WAY TAKES IT: with a bird of the ring between him and her, nothing of his reaches her, a whirl or a blast no more than a blade or an arrow
## (what flies has met the bird itself: monster.gd absorbs).
func absorbs(m) -> bool:
	if m.dead:
		return false
	# (they run beside her steed as it goes round: what is meant for her meets them. When it springs at him it leaves them behind: there she is open.)
	if riding() and int(a1.get("rn", 0)) < int(RIDE["laps"]) and birds().any(func(q): return q.h2.doing == "ride"):
		return true
	if plan != "ring":
		return false
	var h: Vector2 = m.mgr.hero.world
	for s in birds():
		if s.h2.in_ring() and s.world.distance_to(h) < m.world.distance_to(h) + 0.2 and Geometry2D.get_closest_point_to_segment(s.world, h, m.world).distance_to(s.world) < 0.78:
			_took = s
			return true
	return false


## WHAT A BIRD TOOK FOR HER, SHOWN: the word once in a fight, that he knows; after that the feathers that fly from it tell him (monster.gd _take).
var _took = null
var _told_once := false
var _puff := -9.0

func tells_shield(_m) -> bool:
	if _clock - _puff > 0.25 and fx != null and is_instance_valid(fx) and _took != null and is_instance_valid(_took):
		_puff = _clock
		fx.burst(_took.world, 5, 0.7, 1.4)
	if _told_once:
		return false
	_told_once = true
	return true


## (struck, she does not cry out: what she wears is feathers)
func hurt_voice(m, _dmg: float, _crit: bool) -> void:
	if _clock - _cried > 1.4:
		_cried = _clock
		cry(m, "pswan_struck")


## (how long her end is: what she drops waits for it: monster.gd _die)
func fall_secs() -> float:
	return 6.2


func died(m) -> void:
	hang = 0.0
	for p in m.mgr.perils.list:
		if p.get("src") == m and str(p.get("a1", "")).begins_with("princess:"):
			p["dur"] = p["t"]
	a1.erase("lay")
	_plan("end")
	# HER WORDS as she falls; her birds come down round her, lay their necks over her, and go
	peril(m, "princess:fall", m.world, {"hit": 0.0, "dur": float(DIES["long"]) + 0.6, "a": 0, "done": 0})
	var all := birds()
	for k in all.size():
		var a := k * TAU / maxf(1.0, all.size())
		var s = all[k]
		s.h2.order("mourn", {"at": m.world + Vector2.from_angle(a) * (1.12 + 0.22 * (k % 2)), "come": 0.95 + 0.04 * k, "lay": 2.15 + 0.05 * k, "go": 3.35 + 0.19 * k, "away": Vector2(-0.35, -1.0).normalized().rotated(randf_range(-0.35, 0.35))})
	if fx != null and is_instance_valid(fx):
		fx.ends(m.world)
	cry(m, "pswan_mourn", 0.8)


## What of her pictures is held (princess_anew.gd hold): her stand and glide from where she is seen and either side; the moves she may make next, from here.
func hold(m) -> void:
	var here: int = m.art.side_of(m.face.x, m.face.y)[0]
	m.art.want("idle", here)
	for turn in [deg_to_rad(45.0), deg_to_rad(-45.0)]:
		var f: Vector2 = m.face.rotated(turn)
		m.art.want("rideLeap" if riding() else "idle", m.art.side_of(f.x, f.y)[0])
	if riding():
		m.art.want("rideLeap", here)
		m.art.want("rideEnd", here)
		return
	if act != null or cds.size() != ACTS2.size():
		return
	if minf(cds[I_BURST], cds[I_ARROW]) < 2.0:
		m.art.want("eleven", here)
	if _far_t > 1.5:
		m.art.want("attack", here)
	var k: float = m.life / maxf(1.0, m.max_life)
	if k < 0.55 and cds[I_CARRY] < 2.0:
		m.art.want("carried", here)
	if k < 0.36 and cds[I_HUSH] < 2.0:
		m.art.want("vow", here)
	if phase_of(m) > phase_in() or k < 0.7 and phase_in() == 1:
		m.art.want("rideForm", here)
	if k < 0.12:
		m.art.want("die", here)
