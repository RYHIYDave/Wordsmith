## THE CHAINED ONE ON HIS SHORE: THE ANCHOR IS HIS WEAPON, FROM THE FIRST BLOW TO THE LAST (monster.gd, when ship_shore.gd SHORE is where he stands; the prison keeps chained_fight.gd,
## whose walk, voice, columns and harm these are). One chain, from his wrists to its ring. He carries it over his shoulder and never drags it.
##   THE CHOP    the shank short in both fists, a great pick: one heavy blow before him
##   ROUND HIS HEAD  let out, two turns over his head, faster each; the speed of the last goes up over him with it, it hangs there on the straight chain, he bent back under it like a bow; and he hauls it
##               down with all of him: it is buried to the crown where the hero runs to, and he must set a foot against its shaft to tear it out
##   THE SPIN    he turns on his heel, it flies at the height of the hero's chest, the chain one straight line; three turns; then he reels, dizzy
##   THE SMASH   from behind him over his head and down before him; it bites, and is stuck: then he jerks it out, and it comes home to his hand through the air
## Where it is at any moment is told here (`iron`), for what strikes and what is seen of it are one: shore_fight.gd draws it, anchor_signs.gd says where it will be.
extends "res://scripts/chained_fight.gd"

const Its := preload("res://scripts/shore/anchor_marks.gd")
const UP := 39.2
const FIGURE := "chained_fight3"
const DEEDS := [
	{"id": "chop", "clip": "chop", "near": 0.0, "far": 4.4, "first": 0.0}, {"id": "whirl", "clip": "out", "near": 0.0, "far": 17.0, "first": 0.0},
	{"id": "spin", "clip": "turn", "near": 0.0, "far": 9.5, "first": 2.0}, {"id": "smash", "clip": "smash", "near": 0.0, "far": 8.8, "first": 0.0},
	{"id": "home", "clip": "back", "near": 0.0, "far": 0.0, "first": 0.0}, {"id": "tear", "clip": "tear", "forced": true, "near": 0.0, "far": 0.0, "first": 0.0},
]
const GREAT_ONES := ["whirl", "smash", "spin"]
const SHARE := {"chop": 0.34, "whirl": 0.8, "spin": 0.7, "smash": 0.85, "home": 0.3}
## (seconds, tiles, dots)
const CHOP := {"hit": 0.7, "long": 1.75, "lock": 0.28, "ahead": 3.7, "r": 1.6, "half": 1.05}
## (`from`: it leaves his shoulder; `slow`, `fast`: radians a second as it begins and as he lets it fly; `turns`: how far round from behind him; `r`, `z`: how far out and how high it goes)
const WHIRL := {"from": 0.24, "slow": 3.4, "fast": 13.0, "turns": 2.0, "r": 4.2, "z": 208.0, "lean": 44.0, "flies": 0.7, "stuck": 1.6, "hit": 2.15, "least": 3.0, "most": 11.0}
## (HOW IT IS BROUGHT DOWN, seconds from the end of his last turn, as his pictures have it (src/art/anchor_moves.ts SLAM): up over him till `hangs`; there till `hauls`; `aims`: so long he still turns with
## the hero; `reach`: how long the chain is as it stands over him, tiles; `by`: how near he is drawn to it, to set his foot against its shaft)
const BURIES := {"hangs": 0.3, "hauls": 0.48, "aims": 0.28, "long": 1.3, "reach": 3.05, "by": 2.65}
const SPIN := {"from": 0.14, "turn": 0.8, "slow": 2.6, "fast": 10.4, "turns": 3.0, "r": 5.0, "z": 66.0, "lean": 58.0, "near": 1.65, "out": 2.35, "pace": 1.5, "runs": 3.2, "dizzy": 1.75}
const SMASH := {"from": 0.14, "hit": 0.8, "lock": 0.3, "least": 4.2, "most": 8.4, "r": 2.1, "under": 0.8, "stuck": 1.0}
const HOME := {"long": 1.0, "from": 0.14, "to": 0.66, "half": 0.85}
## How far its crown is from its middle, and its ring.
const CROWN := 1.75
const RING := 2.45

## (what of it is out of his hands: [where on the floor, dots up, the way its shank points crown to ring], and since when; INF: he has it)
var out_at := Vector2.INF
var out_z := 0.0
var out_u := Vector3(0, 0, 1)
var bitten := false
## (buried to the crown)
var deep := false
## (what he chose last, how many moves in all and how many of them plain ones, and what he has made up his mind to do next)
var _last := ""
var _chosen := 0
var _lashes := 0
var _plan := ""


static func idx(id: String) -> int:
	for i in DEEDS.size():
		if DEEDS[i]["id"] == id:
			return i
	return -1


func acts() -> Array:
	return DEEDS


func lay(m) -> void:
	if mid != Vector2.INF or m.mgr == null or m.mgr.map == null:
		return
	var map = m.mgr.map
	var box := Rect2()
	for r in map.rooms:
		var q := Rect2(float(r["x"]), float(r["y"]), float(r["w"]), float(r["h"]))
		if q.has_point(m.world):
			box = q
	if box.size.x < 8.0 or box.size.y < 8.0:
		box = Rect2(m.world - Vector2(10, 10), Vector2(20, 20))
	half = Vector2(minf(box.size.x, 28.0), minf(box.size.y, 28.0)) / 2.0
	mid = box.get_center()
	post = mid
	form = 2
	# (two ribs of a hull stand on his sand, and nothing he was ever tied to)
	for d in [Vector2(1, -1), Vector2(-1, 1)]:
		var at: Vector2 = (mid + d * 4.7).floor() + Vector2(0.5, 0.5)
		if map.walkable(int(at.x), int(at.y)):
			columns.append({"at": at, "hp": 2, "since": -9.0})
			_stand(map, at, true)
	for d in [Vector2(-9.5, 2.0), Vector2(5.0, -9.0), Vector2(9.0, 5.0), Vector2(-5.0, 9.0)]:
		var at: Vector2 = mid + d * Vector2(half.x, half.y) / 12.0
		if map.walkable(int(at.x), int(at.y)):
			baskets.append({"at": at, "lit": true})
	if m.art.name != FIGURE:
		_become(m, "chained3")
	fx = load("res://scripts/shore/shore_fight.gd").new()
	fx.begin(m, self)
	signs = preload("res://scripts/boss_signs.gd").begin("res://scripts/shore/anchor_signs.gd", m, self)


func reach() -> float:
	return 99.0


func leash() -> float:
	return 99.0


func inside(_p: Vector2) -> bool:
	return true


func life_floor(_m) -> float:
	return 0.0


func floor_blow(_m, _at: Vector2, _rad: float) -> void:
	pass


## (nothing holds him now, but the ring he has walked for years is where he fights: he does not go up among the wrecks after anybody)
const HIS_RING := 7.4
func _tether(m) -> void:
	var d: Vector2 = m.world - mid
	if d.length() > HIS_RING:
		var p := mid + d.normalized() * HIS_RING
		if m.mgr.clear(p.x, p.y, 0.3):
			m.world = m.world.move_toward(p, 0.16)


func more(_m) -> float:
	# (dizzy, he takes half as much again)
	return 1.5 if act != null and act["id"] == "spin" and act["clip"] == "dizzy" else 1.0


# --- EACH STEP ---

func step(m, dt: float, hero) -> void:
	if mid == Vector2.INF:
		lay(m)
		if mid == Vector2.INF:
			return
	_clock += dt
	if cds.is_empty():
		for a in DEEDS:
			cds.append(float(a["first"]))
		m.max_life *= LIFE
		m.life *= LIFE
		_life_was = m.life
		m._cd = 0.5
	for k in cds.size():
		cds[k] -= dt
	_watch(m, dt, hero)
	if act != null and m.state != "act":
		_break_off(m, hero)
	if act != null:
		_step_act(m, dt, hero)
		_tether(m)
		return
	m._cd -= dt * m.rage()
	m.state = "chase"
	if out_at != Vector2.INF:
		# (struck out of a move while it was out: he has it back before all else)
		_start(m, "home", hero)
		return
	var want := _choose(m, hero)
	if want != "":
		_start(m, want, hero)
		_count(want)
		return
	_go(m, dt, hero)
	_tether(m)


func _count(id: String) -> void:
	if id == "home" or id == "tear":
		return
	_chosen += 1
	_last = id
	if id == "chop":
		_lashes += 1


## Never one move twice running; the plain one a third of all at most; else a great one that reaches the hero, mostly the one he has made least.
func _choose(m, hero) -> String:
	if not hero.alive or m._cd > 0.0:
		return ""
	var dist: float = hero.world.distance_to(m.world)
	if dist > 17.0:
		return ""
	if _plan != "":
		var p := _plan
		_plan = ""
		if p != _last and dist <= float(DEEDS[idx(p)]["far"]):
			return p
	if _last != "chop" and dist <= 4.0 and (_lashes + 1) * 3 <= _chosen + 1:
		return "chop"
	var best := ""
	var other := ""
	for id: String in GREAT_ONES:
		if id == _last or dist > float(DEEDS[idx(id)]["far"]) or cds[idx(id)] > 0.0:
			continue
		if best == "" or int(used.get(id, 0)) < int(used.get(best, 0)):
			other = best
			best = id
		else:
			other = id
	# (not by heart: one time in three the other, unless he has made that too often already)
	return other if other != "" and randf() < 0.36 and int(used.get(other, 0)) <= int(used.get(best, 0)) + 1 else best


func _start(m, id: String, hero) -> void:
	var i := idx(id)
	var to: Vector2 = hero.world - m.world
	if to.length() > 0.05 and id != "home":
		m.face = to.normalized()
	m.state = "act"
	act = {"i": i, "id": id, "t": 0.0, "rate": 1.0, "hit": false, "s": 1.0, "a": 0.0, "clip": "", "at": hero.world, "seen": false}
	used[id] = int(used.get(id, 0)) + 1
	m.mgr.used[id] = m.mgr.used.get(id, 0) + 1
	cds[i] = 0.0
	_clip(m, str(DEEDS[i]["clip"]), 0.0)
	match id:
		"whirl":
			_away = 0.0
			_sound(m, "an_out")
		"smash", "chop":
			_sound(m, "cf_grunt", -4.0)
		"spin":
			_sound(m, "an_out")


func _break_off(m, hero) -> void:
	var at: Dictionary = iron(m)
	if at["how"] != "held":
		_let_lie(m, at)
	super(m, hero)


## It is out of his hands, where it is now.
func _let_lie(_m, at: Dictionary) -> void:
	out_at = at["at"]
	out_z = 0.0
	var u: Vector3 = at["u"]
	out_u = Vector3(u.x, u.y, 0.0).normalized() if Vector2(u.x, u.y).length() > 0.1 else Vector3(1, 0, 0)
	bitten = true
	deep = at.get("deep", false)
	if deep:
		out_z = at["z"]
		out_u = u


func _step_act(m, dt: float, hero) -> void:
	var t0: float = act["t"]
	act["t"] = t0 + dt * float(act["rate"])
	var t: float = act["t"]
	match str(act["id"]):
		"chop": _chop(m, t0, t, hero)
		"whirl": _whirl(m, t0, t, hero)
		"spin": _spun(m, t0, t, dt, hero)
		"smash": _smash(m, t0, t, hero)
		"home": _home(m, t0, t, hero)
		"tear": _torn(m, t0, t, hero)


func _chop(m, t0: float, t: float, hero) -> void:
	_clip(m, "chop", minf(t, 1.74))
	var hit: float = CHOP["hit"]
	if t < hit - float(CHOP["lock"]):
		_turn(m, hero)
		act["at"] = m.world + m.face * float(CHOP["ahead"])
	elif t0 < hit:
		# (a long step into it)
		_co._carry(m, m.face * 1.4 * (t - t0))
		act["at"] = m.world + m.face * float(CHOP["ahead"])
	if _at(t0, t, hit):
		if hero.alive and chopped(m, hero.world, 0.1) and _swiped <= 0.0:
			_blow(m, hero, "chop")
			_co._knock(m.world, hero, 0.8)
		hero.kick(5.0)
		_sound(m, "an_chop")
		_break(m, act["at"] + m.face * 0.4, false)
		_fell(m, act["at"], 1)
	if t >= float(CHOP["long"]):
		_end(m, 0.12)


func chopped(m, p: Vector2, pad: float) -> bool:
	if p.distance_to(act["at"]) <= float(CHOP["r"]) + pad:
		return true
	var r := CO.from_figure(m.world, m.face, 1, p)
	return r.x > 0.2 and r.x < float(CHOP["ahead"]) and absf(r.y) < float(CHOP["half"]) + pad


func _hit_column(m, c: Dictionary, by: int) -> void:
	super(m, c, by)
	if int(c["hp"]) > 0:
		_sound(m, "cf_chip")


## What stands where it falls.
func _fell(m, at: Vector2, by: int, wide := 1.7) -> void:
	for c in columns:
		if int(c["hp"]) > 0 and (c["at"] as Vector2).distance_to(at) < wide:
			_hit_column(m, c, by)


# --- ROUND HIS HEAD ---

const PASS := 0.4
func _passes(m, k: float) -> void:
	_sound(m, "an_round" if str(act["id"]) == "whirl" else "an_spin")
	if m.mgr.sfx.last_player != null and is_instance_valid(m.mgr.sfx.last_player):
		m.mgr.sfx.last_player.pitch_scale = lerpf(0.92, 1.06, k) * randf_range(0.98, 1.02)


## How far round it is at `t` (radians to his left from before him; it sets out from behind him).
static func round_at(t: float) -> float:
	var u := maxf(0.0, t - float(WHIRL["from"]))
	var T := goes_for()
	return PI + float(WHIRL["slow"]) * u + 0.5 * (float(WHIRL["fast"]) - float(WHIRL["slow"])) / T * u * u


static func goes_for() -> float:
	return TAU * float(WHIRL["turns"]) / (0.5 * (float(WHIRL["slow"]) + float(WHIRL["fast"])))


static func let_go() -> float:
	return float(WHIRL["from"]) + goes_for()


func _whirl(m, t0: float, t: float, hero) -> void:
	var go := let_go()
	var hit := go + float(WHIRL["flies"])
	var a := round_at(t)
	if t < 0.75:
		_clip(m, "out", t)
	elif t < go:
		_clip(m, "whirl", fmod(a, TAU) / TAU)
	elif t < go + float(BURIES["long"]):
		_clip(m, "slam", t - go)
	elif m.world.distance_to(act["at"]) < float(BURIES["by"]) + 0.4:
		_clip(m, "wrench", minf(t - go - float(BURIES["long"]), 0.99))
	else:
		_clip(m, "stuck", fmod(t - go - float(BURIES["long"]), 0.6))
	if t < go + float(BURIES["aims"]):
		_turn(m, hero)
		# (where he runs to, but never past him to his other side: what is hauled down comes down the way he looks, and nowhere else after that)
		var is_: Vector2 = hero.world - m.world
		var way: Vector2 = is_.normalized() if is_.length() > 0.05 else m.face
		var to: Vector2 = is_ + _hero_v * 0.5
		if to.dot(way) < 0.4:
			to += way * (0.4 - to.dot(way))
		act["at"] = m.world + to.normalized() * clampf(to.length(), float(WHIRL["least"]), float(WHIRL["most"]))
		m.face = to.normalized()
	# (heard loudest as it passes the hero, before him: PASS seconds into the sound; from turn to turn a little higher)
	if t + PASS < go + 0.2 and floorf(round_at(t0 + PASS) / TAU) < floorf(round_at(t + PASS) / TAU):
		_passes(m, clampf((t - 0.3) / (go - 0.6), 0.0, 1.0))
	if t < go and floorf(round_at(t0) / TAU) < floorf(a / TAU):
		_wind()
	if _at(t0, t, hit - 0.5):
		_sound(m, "an_over")
	if _at(t0, t, go + float(BURIES["hauls"])):
		_sound(m, "cf_grunt", -2.0)
	if _at(t0, t, hit):
		_lands(m, hero, "whirl", float(WHIRL["hit"]))
	# (its weight draws him after it, near enough to set his foot against its shaft)
	if t > hit and t < hit + 0.3:
		var d: Vector2 = act["at"] - m.world
		if d.length() > float(BURIES["by"]) and d.length() < float(BURIES["by"]) + 0.8:
			var p: Vector2 = m.world + d.normalized() * minf(d.length() - float(BURIES["by"]), (t - maxf(t0, hit)) * 3.0)
			if m.mgr.clear(p.x, p.y, 0.3):
				m.world = p
	for k in 2:
		if _at(t0, t, go + float(BURIES["long"]) + [0.34, 0.66][k]):
			_haul(m, k + 1)
			hero.kick(2.0)
	if t >= hit + float(WHIRL["stuck"]):
		_homeward(m, hero)


## It strikes the sand at `act.at`, and stays there.
func _lands(m, hero, id: String, r: float) -> void:
	var at: Vector2 = act["at"]
	if hero.alive and _swiped <= 0.0 and (hero.world.distance_to(at) <= r + 0.1 or id == "smash" and under_chain(m, hero.world, 0.1)):
		_blow(m, hero, id)
		_co._knock(at, hero, 1.2)
	if id == "whirl":
		# THE HEAVIEST BLOW THERE IS: the picture holds still for a blink, and the ground breaks (shore_fight.gd slams)
		hero.kick(15.0)
		m.mgr.fx.hold_for(0.09)
		_sound(m, "an_land", 2.0)
		_sound(m, "an_torn", -3.0)
		if fx != null:
			fx.slams(at, (at - m.world).normalized())
	else:
		hero.kick(8.0)
		_sound(m, "an_land")
		_break(m, at, true)
	_fell(m, at, 2)


func under_chain(m, p: Vector2, pad: float) -> bool:
	var r := CO.from_figure(m.world, (act["at"] - m.world).normalized(), 1, p)
	return r.x > 0.8 and r.x < m.world.distance_to(act["at"]) and absf(r.y) < float(SMASH["under"]) + pad


## (what he was at is over but it is out there: he jerks it home)
func _homeward(m, hero) -> void:
	var at: Dictionary = iron(m)
	out_at = at["at"]
	out_z = at["z"]
	out_u = at["u"]
	bitten = at["how"] == "bites"
	deep = at.get("deep", false)
	act = null
	_start(m, "home", hero)
	m.face = (out_at - m.world).normalized() if out_at.distance_to(m.world) > 0.2 else m.face


func _home(m, t0: float, t: float, hero) -> void:
	_clip(m, "back", minf(t, 0.99))
	if out_at != Vector2.INF and t < float(HOME["from"]):
		m.face = (out_at - m.world).normalized() if out_at.distance_to(m.world) > 0.2 else m.face
	if _at(t0, t, float(HOME["from"])):
		_sound(m, "an_jerk")
		hero.kick(3.0)
	var at: Dictionary = iron(m)
	# (past whoever stands between)
	if t > float(HOME["from"]) and t < float(HOME["to"]) - 0.1 and hero.alive and not act["hit"] and _swiped <= 0.0 and float(at["z"]) < 92.0 and hero.world.distance_to(at["at"]) < float(HOME["half"]) + 0.55 and hero.world.distance_to(m.world) > 1.5:
		act["hit"] = true
		_blow(m, hero, "home")
	# (a picture longer than it flies: till his own pictures have it)
	if t > float(HOME["to"]) + 0.06:
		out_at = Vector2.INF
	if _at(t0, t, float(HOME["to"]) - 0.05):
		_sound(m, "an_caught")
	if _at(t0, t, float(HOME["to"])):
		hero.kick(2.0)
	# (it does not come to rest on his shoulder: on the way there it goes on, round his head or back over it)
	if _bound(m) and t >= 0.6 and t0 < 0.6 and hero.alive:
		m._cd = 0.0
		var next := _choose(m, hero)
		if next in ["whirl", "smash"]:
			_count(next)
			_start(m, next, hero)
			out_at = Vector2.INF
			act["t"] = {"whirl": 0.46, "smash": 0.26}[next]
			act["from"] = at
			act["since"] = act["t"]
			_clip(m, str(act["clip"]), act["t"])
			return
		_plan = next
	if t >= float(HOME["long"]) - (0.12 if _bound(m) else 0.0):
		out_at = Vector2.INF
		_end(m, 0.0 if _bound(m) else 0.22)


## (from half his life down one great move runs into the next)
func _bound(m) -> bool:
	return m.life < m.max_life * 0.5


# --- THE SPIN ---

## (its wind lays the fires over as it goes by)
func _wind() -> void:
	if fx != null:
		fx.roared()


static func turned(t: float) -> float:
	# (how far round it has gone since it left his shoulder: slowly at first, all of it from `turn` on)
	var a: float = SPIN["from"]
	var b: float = float(SPIN["turn"]) + 0.35
	var w0: float = SPIN["slow"]
	var w1: float = SPIN["fast"]
	if t <= a:
		return 0.0
	if t < b:
		return w0 * (t - a) + 0.5 * (w1 - w0) / (b - a) * (t - a) * (t - a)
	return 0.5 * (w0 + w1) * (b - a) + w1 * (t - b)


## (it has gone three times past the hero, and comes down before him)
static func spins_till() -> float:
	var b: float = float(SPIN["turn"]) + 0.35
	return b + (TAU * float(SPIN["turns"]) + PI * 0.55 - turned(b)) / float(SPIN["fast"])


func _spun(m, t0: float, t: float, dt: float, hero) -> void:
	if t0 == 0.0:
		act["a0"] = m.face.angle() + PI
		act["s"] = 1.0
	var s: float = act["s"]
	var a0: float = float(act["a0"]) + s * turned(t0)
	var a: float = float(act["a0"]) + s * turned(t)
	act["a"] = a
	var till := spins_till()
	if t + PASS < till and floorf((turned(t0 + PASS) - PI) / TAU) < floorf((turned(t + PASS) - PI) / TAU):
		_passes(m, clampf(t / (till - PASS), 0.0, 1.0))
	if t < float(SPIN["turn"]):
		# (round after it: by the time it is out he has it before him)
		var to0: float = float(act["a0"]) - PI
		var k := smoothstep(0.12, float(SPIN["turn"]), t)
		m.face = Vector2.from_angle(to0 + wrapf(a - to0, -PI, PI) * k if k < 1.0 else a)
		_clip(m, "turn", minf(t / float(SPIN["turn"]) * 0.5, 0.49))
	elif t < till:
		_spin(m, "spin", a)
		if floorf((turned(t0) - PI) / TAU) < floorf((turned(t) - PI) / TAU):
			_wind()
		var to: Vector2 = hero.world - m.world
		if to.length() > 2.6:
			# (after one who keeps off it carries him along, faster)
			_co._carry(m, to.normalized() * float(SPIN["runs"] if to.length() > 5.5 else SPIN["pace"]) * dt)
	else:
		if not act.has("fell"):
			act["fell"] = true
			act.erase("way")
			act["at"] = m.world + Vector2.from_angle(a) * float(SPIN["r"])
			m.face = Vector2.from_angle(a)
			hero.kick(5.0)
			_break(m, act["at"], true)
			_fell(m, act["at"], 1)
			_sound(m, "an_land", -4.0)
			_sound(m, "an_dizzy")
		_clip(m, "dizzy", fmod(t - till, 1.6))
		if t >= till + float(SPIN["dizzy"]):
			_homeward(m, hero)
		return
	if t < 0.3:
		return
	var d: Vector2 = hero.world - m.world
	if hero.alive and _clock - float(act.get("last", -9.0)) > 1.0 and _swiped <= 0.0 and d.length() > float(SPIN["near"]) and d.length() < float(SPIN["r"]) + float(SPIN["out"]) and wrapf(d.angle() - a0, -PI, PI) >= -0.22 and wrapf(d.angle() - a, -PI, PI) <= 0.22:
		act["last"] = _clock
		_blow(m, hero, "spin")
		_co._knock(m.world, hero, 1.6)
		hero.kick(5.0)
	for c in columns:
		var q: Vector2 = c["at"] - m.world
		if int(c["hp"]) > 0 and q.length() < float(SPIN["r"]) + 1.9 and q.length() > 1.2 and _clock - float(c["since"]) > 0.4 and absf(wrapf(q.angle() - a, -PI, PI)) < 0.25:
			_hit_column(m, c, 1)
			hero.kick(4.0)


# --- THE SMASH ---

func _smash(m, t0: float, t: float, hero) -> void:
	var hit: float = SMASH["hit"]
	if t < 1.2:
		_clip(m, "smash", minf(t, 1.19))
	else:
		_clip(m, "stuck", fmod(t - 1.2, 0.6))
	if t < hit - float(SMASH["lock"]):
		_turn(m, hero)
		act["at"] = m.world + m.face * clampf(hero.world.distance_to(m.world) + _hero_v.dot(m.face) * 0.4, float(SMASH["least"]), float(SMASH["most"]))
	if _at(t0, t, 0.3):
		_sound(m, "an_over")
	if _at(t0, t, hit):
		_lands(m, hero, "smash", float(SMASH["r"]))
	if t >= hit + float(SMASH["stuck"]):
		_homeward(m, hero)


## TORN OUT OF THE SAND, as he is found (shore_entrance.gd): `out_at` is where it stands, its arms in the sand; three heaves, and at the last it comes, slowly.
const TEARS := {"heaves": [0.12, 0.6, 1.15], "up": 1.45, "clear": 2.15, "home": 2.88, "long": 3.6}
func _torn(m, t0: float, t: float, hero) -> void:
	_clip(m, "tear", minf(t, 3.59))
	if out_at != Vector2.INF and t < float(TEARS["up"]):
		m.face = (out_at - m.world).normalized()
	for k in 3:
		if _at(t0, t, float(TEARS["heaves"][k]) + 0.04):
			_haul(m, k)
			hero.kick(3.0)
	if _at(t0, t, float(TEARS["up"]) - 0.12):
		_sound(m, "an_torn")
	if _at(t0, t, float(TEARS["up"])):
		# (the hole it leaves: water runs into it)
		fell = _clock
		post = out_at
		hero.kick(5.0)
	if t > float(TEARS["home"]) + 0.07:
		out_at = Vector2.INF
	if _at(t0, t, float(TEARS["home"]) - 0.05):
		_sound(m, "an_caught")
	if _at(t0, t, float(TEARS["home"])):
		hero.kick(4.0)
	if t >= float(TEARS["long"]):
		_end(m, 0.2)


## (how far it leans to him, radians, while it still stands)
func leaning(t: float) -> float:
	var l := 0.0
	for q: float in TEARS["heaves"]:
		if t > q:
			l += 0.15 * smoothstep(q, q + 0.28, t) + 0.12 * smoothstep(q, q + 0.2, t) * (1.0 - smoothstep(q + 0.24, q + 0.42, t))
	return l


## Up out of the sand, its crown last, all its water running off it; over his head; and down on his shoulder.
func _rises(m, t: float) -> Dictionary:
	var me: Vector2 = m.world
	var b := (me - out_at).normalized()
	var end := _shoulder(m)
	if t < float(TEARS["up"]):
		return {"at": out_at, "z": 0.0, "u": Vector3(b.x * sin(leaning(t)), b.y * sin(leaning(t)), cos(leaning(t))), "how": "stands", "lean": leaning(t), "way": b}
	var clear: float = TEARS["clear"]
	var up := smoothstep(float(TEARS["up"]), clear, t)
	# (as it stood, leaning to him as far as he had it; from there it comes over, and is pulled out along its own shank)
	var e1 := deg_to_rad(38.0)
	var over := smoothstep(float(TEARS["up"]), float(TEARS["up"]) + 0.42, t)
	var e := lerpf(deg_to_rad(66.0), e1, up)
	var w1 := Vector3(b.x * cos(e), b.y * cos(e), sin(e))
	var u0: Vector3 = fx.stood(leaning(float(TEARS["up"]) - 0.001), b) if fx != null else w1
	var tip := u0.lerp(w1, over).normalized()
	var mid1 := Vector3(out_at.x + b.x * 1.5, out_at.y + b.y * 1.5, 104.0)
	if t < clear:
		var foot := Vector3(out_at.x, out_at.y, -0.5 * UP).lerp(Vector3(mid1.x - w1.x * CROWN, mid1.y - w1.y * CROWN, mid1.z - w1.z * CROWN * UP), pow(up, 1.4))
		return {"at": Vector2(foot.x + tip.x * CROWN, foot.y + tip.y * CROWN), "z": foot.z + tip.z * CROWN * UP, "u": tip, "how": "air", "sunk": true}
	var u := clampf((t - clear) / (float(TEARS["home"]) - clear), 0.0, 1.0)
	var k := u * u * (3.0 - 2.0 * u)
	# (its shank in the upright plane between them: its ring toward him, up over him, and forward and down: its crown goes over behind his shoulder)
	var g0 := PI - e1
	var g1 := atan2(float(end["u"].z), Vector2(end["u"].x, end["u"].y).length())
	var g := lerpf(g0, g1, k)
	var w := Vector3(-b.x * cos(g), -b.y * cos(g), sin(g))
	return {"at": Vector2(mid1.x, mid1.y).lerp(end["at"], k), "z": lerpf(mid1.z, end["z"], k) + 74.0 * 4.0 * u * (1.0 - u), "u": w.lerp(end["u"], smoothstep(0.8, 1.0, u)).normalized(), "how": "air"}


# --- WHERE IT IS ---

## Where in his picture something is: `what` 0 his right fist, 1 his left: where on the floor and dots up.
func fist(m, what: int) -> Vector3:
	var q := _mark(m)
	return _placed(m, q[0], q[1] + what * 3)


func _mark(m) -> Array:
	var l: String = m._list
	if not Its.AT.has(l):
		l = "idle"
	var of: Array = Its.AT[l]
	return [of, clampi(floori(m._anim_t * Anew.fps_of(FIGURE, l) + 1e-3), 0, of.size() / 12 - 1) * 12]


func way_of(m) -> Vector2:
	return Vector2.from_angle(act["way"]) if act != null and act.has("way") and m._list == "spin" else snap(m.face)


func _placed(m, of: Array, i: int) -> Vector3:
	var f := way_of(m)
	return Vector3(m.world.x + f.x * of[i] + f.y * of[i + 1], m.world.y + f.y * of[i] - f.x * of[i + 1], of[i + 2])


## As his picture holds it: {at, z, u}; none: {}.
func held(m) -> Dictionary:
	var q := _mark(m)
	var of: Array = q[0]
	var i: int = q[1]
	if absf(of[i + 9]) + absf(of[i + 10]) + absf(of[i + 11]) < 0.01:
		return {}
	var p := _placed(m, of, i + 6)
	var f := way_of(m)
	return {"at": Vector2(p.x, p.y), "z": p.z, "u": Vector3(f.x * of[i + 9] + f.y * of[i + 10], f.y * of[i + 9] - f.x * of[i + 10], of[i + 11]), "how": "held"}


## (as it lies on his shoulder, whatever his picture shows: a way through the air begins and ends there)
func _shoulder(m) -> Dictionary:
	var of: Array = Its.AT["idle"]
	var p := _placed(m, of, 6)
	var f := way_of(m)
	return {"at": Vector2(p.x, p.y), "z": p.z, "u": Vector3(f.x * of[9] + f.y * of[10], f.y * of[9] - f.x * of[10], of[11])}


## HOW HIGH IT GOES ROUND, that way from him: the round leans toward us, higher where it passes before him, so that his fists, the chain and the anchor are one line all the way, and it never hangs before
## his belly.
static func high(of: Dictionary, out: Vector2) -> float:
	var near := (out.x + out.y) * 0.7071
	return float(of["z"]) + float(of["lean"]) * (near if near > 0.0 else 0.7 * near)


## (the way its shank points while the chain is taut: at his fists)
func _taut(m, at: Vector2, z: float) -> Vector3:
	var h := (fist(m, 0) + fist(m, 1)) * 0.5
	var d := at.distance_to(Vector2(h.x, h.y))
	var w := (Vector2(h.x, h.y) - at) / maxf(0.1, d)
	return Vector3(w.x, w.y, clampf((h.z - z) / UP / maxf(1.0, d), -0.62, 0.35))


const BITE_EL := 34.0
## Stuck in the sand with its middle over `at`, its ring toward `to`.
func _stuck(at: Vector2, to: Vector2) -> Dictionary:
	var b := (to - at).normalized() if to.distance_to(at) > 0.05 else Vector2(1, 0)
	var e := deg_to_rad(BITE_EL)
	return {"at": at, "z": (CROWN * sin(e) - float(Its.BITES["deep"])) * UP, "u": Vector3(b.x * cos(e), b.y * cos(e), sin(e)), "how": "bites"}


## Buried to the crown where it struck: its shaft stands out of the ground at `at`, its ring toward `to`.
func _buried(at: Vector2, to: Vector2) -> Dictionary:
	var b := (to - at).normalized() if to.distance_to(at) > 0.05 else Vector2(1, 0)
	var e := deg_to_rad(float(Its.BURIED["el"]))
	var z: float = CROWN * sin(e) - float(Its.BURIED["deep"])
	return {"at": at + b * z / tan(e), "z": z * UP, "u": Vector3(b.x * cos(e), b.y * cos(e), sin(e)), "how": "bites", "deep": true}


## (tiles before him and up: about that its crown comes down)
const ABOUT := Vector2(0.5, 2.6)
## THE LAST TURN GOES UP OVER HIM AND COMES DOWN, `s` seconds from its end: in the upright plane before him, round his fists, the chain straight all the way.
func _slams(m, s: float) -> Dictionary:
	var me: Vector2 = m.world
	var f: Vector2 = ((act["at"] as Vector2) - me).normalized()
	if s >= float(WHIRL["flies"]):
		return _buried(act["at"], me)
	var hand := (fist(m, 0) + fist(m, 1)) * 0.5
	var reach: float = BURIES["reach"]
	var side := (-f).orthogonal()
	var end := _buried(act["at"], me)
	# (round his fists: PI level behind him, PI / 2 straight over him)
	var over := PI * 0.6
	var g := 0.0
	var r := reach
	var by := Vector2.ZERO
	var up := 0.0
	if s < float(BURIES["hangs"]):
		var k := s / float(BURIES["hangs"])
		var q := k * (2.0 - k)
		g = lerpf(PI, over, q)
		r = lerpf(float(WHIRL["r"]), reach, q)
		# (it was going round: it goes on a little to the side as it climbs)
		by = side * 1.7 * k * (1.0 - k) * (1.0 - k) * 2.2
		up = (high(WHIRL, -f) - hand.z) * (1.0 - q)
	elif s < float(BURIES["hauls"]):
		var k := (s - float(BURIES["hangs"])) / (float(BURIES["hauls"]) - float(BURIES["hangs"]))
		g = over + 0.12 * k * k
	else:
		# (hauled down: its crown on one great arc about a place before his breast, faster and faster till it is in the ground; the shank along the chain, till the crown bites; tools/anchor_force.ts has the same)
		var k := (s - float(BURIES["hauls"])) / (float(WHIRL["flies"]) - float(BURIES["hauls"]))
		var of: Array = Its.AT["slam"]
		var n := floori(float(BURIES["hauls"]) * Anew.fps_of(FIGURE, "slam") + 1e-3) * 12
		var a0 := over + 0.12
		var c0 := Vector2((float(of[n]) + float(of[n + 3])) * 0.5 + (reach + CROWN) * cos(a0), (float(of[n + 2]) + float(of[n + 5])) * 0.5 / UP + (reach + CROWN) * sin(a0)) - ABOUT
		var b: Vector2 = (end["at"] as Vector2) - Vector2(end["u"].x, end["u"].y) * CROWN
		var c1 := Vector2((b - me).dot(f), float(end["z"]) / UP - end["u"].z * CROWN) - ABOUT
		var w := pow(k, 2.7)
		var c := ABOUT + Vector2.from_angle(lerpf(c0.angle(), c1.angle(), w)) * lerpf(c0.length(), c1.length(), w)
		var crown := Vector3(me.x + f.x * c.x, me.y + f.y * c.x, c.y)
		var u := (Vector3(hand.x, hand.y, hand.z / UP) - crown).normalized().lerp(end["u"], smoothstep(0.62, 1.0, k)).normalized()
		return {"at": Vector2(crown.x + u.x * CROWN, crown.y + u.y * CROWN), "z": (crown.z + u.z * CROWN) * UP, "u": u, "how": "air", "falls": true}
	return {"at": Vector2(hand.x, hand.y) + f * r * cos(g) + by, "z": hand.z + r * sin(g) * UP + up, "u": Vector3(-cos(g) * f.x, -cos(g) * f.y, -sin(g)), "how": "air"}


## THE ANCHOR NOW: {at: over which place of the floor its middle is, z: how many dots over it, u: the way its shank points, crown to ring (tiles), how: held, air, bites}.
func iron(m) -> Dictionary:
	var q := _iron(m)
	if act != null and act.has("from") and q["how"] == "air":
		# (one move bound to the last: from where that had it)
		var a: Dictionary = act["from"]
		var k := smoothstep(0.0, 0.22, float(act["t"]) - float(act["since"]))
		if k < 1.0:
			q = {"at": (a["at"] as Vector2).lerp(q["at"], k), "z": lerpf(a["z"], q["z"], k), "u": (a["u"] as Vector3).lerp(q["u"], k).normalized(), "how": "air", "flat": q.get("flat", false) and k > 0.5}
	return q


func _iron(m) -> Dictionary:
	var h := held(m)
	if act == null:
		if out_at != Vector2.INF:
			return {"at": out_at, "z": out_z, "u": out_u, "how": "bites", "deep": true} if deep else _stuck(out_at, m.world)
		return h if not h.is_empty() else _shoulder(m).merged({"how": "held"})
	var t: float = act["t"]
	var me: Vector2 = m.world
	match str(act["id"]):
		"whirl":
			if not h.is_empty():
				return h
			var go := let_go()
			if t < go:
				var from := _shoulder(m)
				var a: float = m.face.angle() - round_at(t)
				if not act.has("lead") or t < 0.75:
					act["lead"] = m.face.angle()
				# (he turns with the hero, the anchor goes its own way round)
				var out := Vector2.from_angle(a)
				var k := smoothstep(float(WHIRL["from"]), float(WHIRL["from"]) + 0.62, t)
				var r := lerpf((from["at"] as Vector2).distance_to(me), float(WHIRL["r"]), k)
				var z := lerpf(from["z"], high(WHIRL, out), k)
				var u := (from["u"] as Vector3).lerp(_taut(m, me + out * r, z), smoothstep(0.0, 0.45, k)).normalized()
				return {"at": (from["at"] as Vector2).lerp(me + out * r, smoothstep(0.0, 0.5, k)), "z": z, "u": u, "how": "air", "flat": k > 0.3}
			return _slams(m, t - go)
		"smash":
			if not h.is_empty():
				return h
			return _over(m, t)
		"spin":
			if not h.is_empty():
				return h
			var a: float = act.get("a", 0.0)
			var out := Vector2.from_angle(a)
			if act.has("fell"):
				return _stuck(act["at"], me)
			var from := _shoulder(m)
			var k := smoothstep(float(SPIN["from"]), float(SPIN["turn"]), t)
			var down := smoothstep(spins_till() - 0.16, spins_till(), t)
			var z := lerpf(lerpf(from["z"], high(SPIN, out), k), _stuck(me + out, me)["z"], down)
			return {"at": (from["at"] as Vector2).lerp(me + out * lerpf(2.4, float(SPIN["r"]), k), smoothstep(0.0, 0.35, k)), "z": z, "u": (from["u"] as Vector3).lerp(Vector3(-out.x, -out.y, lerpf(_taut(m, me + out * float(SPIN["r"]), z).z, 0.6, down)), smoothstep(0.0, 0.4, k)).normalized(), "how": "air", "flat": k > 0.3 and down < 0.4}
		"home":
			if not h.is_empty():
				return h
			return _homes(m, t)
		"tear":
			if h.is_empty() and out_at != Vector2.INF:
				return _rises(m, t)
	return h if not h.is_empty() else _shoulder(m).merged({"how": "held"})


## THE SMASH'S WAY: off his shoulder behind him, up over his head, down before him.
func _over(m, t: float) -> Dictionary:
	var me: Vector2 = m.world
	var to: Vector2 = act["at"]
	var f := (to - me).normalized()
	var hit: float = SMASH["hit"]
	if t >= hit:
		return _stuck(to, me)
	var R := fist(m, 0)
	var L := fist(m, 1)
	var hand := (R + L) * 0.5
	var from := _shoulder(m)
	# (round his fists: PI behind him, PI / 2 over him, 0 before him)
	var g := 0.0
	var r := 3.1
	if t < 0.42:
		g = lerpf(PI * 0.86, PI * 1.03, smoothstep(float(SMASH["from"]), 0.42, t))
		r = lerpf(1.9, 3.1, smoothstep(float(SMASH["from"]), 0.36, t))
	elif t < 0.66:
		var u := (t - 0.42) / 0.24
		g = lerpf(PI * 1.03, PI * 0.55, u * u)
		r = lerpf(3.1, 1.95, u)
	else:
		var u := (t - 0.66) / (hit - 0.66)
		g = lerpf(PI * 0.55, -0.12, pow(u, 1.35))
		r = lerpf(1.95, maxf(3.1, me.distance_to(to)), u)
	var q := Vector2(hand.x, hand.y) + f * r * cos(g)
	var z := hand.z + r * sin(g) * UP
	var w := Vector3(-cos(g) * f.x, -cos(g) * f.y, -sin(g))
	var k := smoothstep(float(SMASH["from"]), 0.32, t)
	var end := _stuck(to, me)
	var e := smoothstep(0.72, 1.0, clampf(t / hit, 0.0, 1.0)) if t > 0.66 else 0.0
	e = pow(clampf((t - 0.7) / (hit - 0.7), 0.0, 1.0), 2.0)
	return {"at": (from["at"] as Vector2).lerp(q, k).lerp(end["at"], e), "z": maxf(end["z"], lerpf(lerpf(from["z"], z, k), end["z"], e)), "u": (from["u"] as Vector3).lerp(w, k).lerp(end["u"], e).normalized(), "how": "air"}


## HOME THROUGH THE AIR: jerked off the sand, its ring first; over him it swings round, and its crown goes down behind his shoulder.
func _homes(m, t: float) -> Dictionary:
	var me: Vector2 = m.world
	var from: Dictionary = {"at": out_at, "z": out_z, "u": out_u}
	if bitten and not deep:
		from = _stuck(out_at, me)
	if t < float(HOME["from"]):
		return from.merged({"how": "bites", "deep": deep}, true)
	var end := _shoulder(m)
	var u := clampf((t - float(HOME["from"])) / (float(HOME["to"]) - float(HOME["from"])), 0.0, 1.0)
	var f := (from["at"] - me).normalized() as Vector2
	# (the way its shank points, in the upright plane he and it are in: toward him, then down, then before him)
	var g0 := atan2(float(from["u"].z), -1.0 * Vector2(from["u"].x, from["u"].y).length())
	var g1 := -TAU + atan2(float(end["u"].z), Vector2(end["u"].x, end["u"].y).length()) + TAU
	g0 = wrapf(g0, 0.0, TAU)
	g1 = wrapf(g1, 0.0, TAU)
	var g := lerpf(g0, g1, smoothstep(0.35, 1.0, u))
	var w := Vector3(f.x * cos(g), f.y * cos(g), sin(g))
	var up := 96.0 * 4.0 * u * (1.0 - u) * (0.5 + 0.5 * u)
	return {"at": (from["at"] as Vector2).lerp(end["at"], u * (0.55 + 0.45 * u)), "z": lerpf(from["z"], end["z"], smoothstep(0.0, 1.0, u)) + up, "u": w.lerp(end["u"], smoothstep(0.85, 1.0, u)).normalized(), "how": "air"}


# --- HIS VOICE, HIS FIGURE ---

func _blow(m, hero, id: String) -> void:
	if not hero.alive:
		return
	struck[id] = int(struck.get(id, 0)) + 1
	m.twice_act(hero, float(SHARE[id]))
	m.fear_move = id
	m.harm_hero(hero, m._roll() * float(SHARE[id]))
	m.fear_move = ""


## What is heard of the anchor, each its own file, as loud as it was made (docs/audit/2026-12-26/sounds: moor_air, moor_anchor; HOW.md says at which second of each what happens).
const HEARD := {
	"an_out": "moor_air_out", "an_round": "moor_air_round", "an_spin": "moor_air_spin", "an_over": "moor_air_over", "an_jerk": "moor_air_jerk", "an_caught": "moor_air_caught",
	"an_land": "moor_anchor_land", "an_chop": "moor_chop", "an_dizzy": "moor_reels", "an_torn": "moor_torn_out", "cf_column": "moor_mast_fall", "cf_chip": "moor_anchor_rib",
	"an_slips": "moor_slips", "an_runs": "moor_runs_out", "an_opens": "moor_muzzle", "an_breath": "moor_last_breath", "an_falls": "moor_body",
}


func _sound(m, name: String, db := 0.0) -> void:
	if not HEARD.has(name):
		super(m, name, db)
		return
	m.mgr.sfx.play(HEARD[name], db)
	if heard != null:
		heard.append([_clock, name, HEARD[name], db, 1.0])


## His three hauls on the chain, each harder than the last.
func _haul(m, k: int) -> void:
	m.mgr.sfx.play_file("moor_heave_%d" % clampi(k + 1, 1, 3))


func hold(m) -> void:
	var art = m.art
	if art == null or not art.lazy:
		return
	art.keep_ms = 320
	art.collect()
	var side := func(v: Vector2) -> int: return art.side_of(v.x, v.y)[0]
	var here: int = side.call(m.face)
	var hero = m.mgr.hero
	var to: Vector2 = hero.world - m.world if hero != null else m.face
	var there: int = side.call(to)
	if m.life < m.max_life * 0.12:
		art.want("slip", here)
		art.want("bare", here)
	if act != null:
		art.want(str(act["clip"]), here)
		match str(act["id"]):
			"whirl":
				for l in ["whirl", "slam", "wrench", "stuck", "back"]:
					art.want(l, there)
			"smash":
				for l in ["stuck", "back"]:
					art.want(l, here)
			"spin":
				if act["clip"] != "dizzy":
					for k in 3:
						art.want("spin", side.call(Vector2.from_angle(float(act["a"]) + 0.8 * k)))
					if float(act["t"]) > spins_till() - 0.7:
						art.want("dizzy", side.call(Vector2.from_angle(float(act["a0"]) + turned(spins_till()))))
				else:
					art.want("back", here)
		art.want("idle", there)
		return
	for v in [m.face, to, to.rotated(0.78), to.rotated(-0.78)]:
		art.want("idle", side.call(v))
	for l in ["chop", "out", "turn", "smash"]:
		art.want(l, there)


## (what else of the fight asks where something of his is held: 0 his collar, 1 and 2 his fists, 3 his back)
func held_at(m, what: int) -> Array:
	var p := fist(m, 0 if what < 2 else 1)
	return [Vector2(p.x, p.y), p.z * 0.5]


## HIS END, where he stands (shore_fight.gd _end plays it).
func died(m) -> void:
	if m.mgr.hero != null:
		m.mgr.hero.held = 0.0
	var at: Dictionary = iron(m)
	act = null
	dark = 0.0
	if fx != null:
		fx.last = at
	for c in columns:
		if int(c["hp"]) > 0:
			_stand(m.mgr.map, c["at"], false)
	# (down on one knee, and over on the side away from the anchor: shore_fight.gd chooses which, and turns him so as the blow fails him)
	m._set_list("slip" if at["how"] == "held" else "bare", true)
	for l in ["slip", "bare"]:
		m.art.want(l, m.art.side_of(m.face.x, m.face.y)[0])
	for l in ["sinkR", "sinkL"]:
		for q in [m.face, Vector2(1, 0), Vector2(0, 1)]:
			m.art.want(l, m.art.side_of(q.x, q.y)[0])
	if fx != null:
		fx.dying()


# --- WHAT A PLAYER READS ---

func dangers(m) -> Array:
	if act == null or act.get("told", false):
		return []
	var t: float = act["t"]
	var pad := 0.25
	match str(act["id"]):
		"chop":
			if t > 0.2:
				act["told"] = true
				var left: float = float(CHOP["hit"]) - t
				return [{"shape": "fn", "fn": func(p: Vector2) -> bool: return act != null and act["id"] == "chop" and chopped(m, p, pad), "len": left, "until_in": left + 0.03}]
		"smash":
			if t > 0.2:
				act["told"] = true
				var left: float = float(SMASH["hit"]) - t
				return [{"shape": "fn", "fn": func(p: Vector2) -> bool: return act != null and act["id"] == "smash" and (p.distance_to(act["at"]) < float(SMASH["r"]) + pad or under_chain(m, p, pad)), "len": left, "until_in": left + 0.03}]
		"whirl":
			var hit := let_go() + float(WHIRL["flies"])
			if t > hit - 0.95:
				act["told"] = true
				return [{"shape": "fn", "fn": func(p: Vector2) -> bool: return act != null and act["id"] == "whirl" and p.distance_to(act["at"]) < float(WHIRL["hit"]) + pad, "len": hit - t, "until_in": hit - t + 0.03}]
		"spin":
			if t > 0.12:
				act["told"] = true
				var left := 0.75
				return [{"shape": "fn", "fn": func(p: Vector2) -> bool:
					var d := p.distance_to(m.world)
					return d > float(SPIN["near"]) - 0.15 and d < float(SPIN["r"]) + float(SPIN["out"]) + pad, "len": left, "until_in": spins_till() - t}]
		"home":
			if out_at != Vector2.INF and out_at.distance_to(m.world) > 2.4:
				act["told"] = true
				return [{"shape": "fn", "fn": func(p: Vector2) -> bool:
					if act == null or act["id"] != "home" or out_at == Vector2.INF:
						return false
					var d := out_at - (m.world as Vector2)
					var u := (p - (m.world as Vector2)).dot(d) / maxf(0.01, d.length_squared())
					return u > 0.3 and u < 1.0 and ((m.world as Vector2) + d * u).distance_to(p) < float(HOME["half"]) + 0.4, "len": 0.15, "until_in": 0.6}]
	return []
