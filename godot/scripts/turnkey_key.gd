## THE TURNKEY OF THE GREAT KEY: HIS RULES (floor 2's Cell Row; behind turnkey_anew.gd TURNKEY_ANEW, off till the owner's yes: with it off he is turnkey.gd's
## as ever). A lean jailer with a key as long as he is; his pictures and their moments: src/art/turnkey_key_moves.ts (turnkey_anew.json `cell_row`).
##   HE COMES, once, as he first sees the hero: looks up from his key, cries out, heaves it on to his shoulder. Then he walks, 3 tiles a second, calm.
##   HIS EVERYDAY BLOW, about half of all he does: the key once across, from his right and from his left by turns: his blow at 0.75 s, within 1.9 tiles before him.
##   HIS GREAT ONES, each no sooner than 14 s after itself, and an everyday blow or more between two of them:
##   THE KEY AND BACK AGAIN: 0.80 s, and 0.7 of it at 1.14.
##   THE IRONS: whirled, his line of throw a chain run out on the floor (ahead of the hero as he runs, still only as they leave his hand), flung at 1.05 s; they shut on the first ankle they meet, the
##     hero's or one of his own warders', half his blow, and from 1.36 to 1.86 s he hauls whom he has in to 1.45 tiles; the key comes down at 2.46: his whole blow, and
##     STUCK in the floor: he heaves at it till 3.2 s. A roll or a dodge as they shut frees the hero; thrown short he snatches them back.
##   THE LOCK (turnkey_lock.gd): he leaps, drives the key into the floor (0.92) and turns it: the stones turn under the hero and a cage shoots up round him, a gap
##     left toward the Turnkey, bent over his key, till 1.7 s. Caught in it he stands there 1.6 s, and the Turnkey comes round it and swings through the bars.
##   THE PADLOCK, once in every fight at the least, from its sixth second on, wherever the hero stands: two paces back as he lifts one key and turns it in the air: at 0.9 s a padlock on a chain snaps shut over one of the hero's three buttons (hero.gd button_shut: a mask,
##     never a loss) for 5 s. A blow on him while the key is up stops it. The key hangs in his mantle and glows; one blow on him while it does and the lock falls open.
##     No sooner than 16 s after the last (stopped, he tries once more after 4 s), never the same button twice running, his tap at the earliest the second time.
##   After every second thing he does he is off to another place in the room.
extends "res://scripts/turnkey.gd"

const Iso := preload("res://scripts/iso.gd")
const Lock := preload("res://scripts/turnkey_lock.gd")
const Irons := preload("res://scripts/turnkey_irons.gd")

const PACE := 3.0
## (`cycle`: how often on his way he may stop: at any picture)
const LOPE := {"pace": PACE, "cycle": 0.05, "setOff": 0.0, "halt": 0.0, "stopAt": 1.2, "slack": 0.3}
const KEY := 0
const IRONS := 1
const LOCK := 2
const WAKE := 3
const TWICE := 4
const PADLOCK := 5
const PADLOCK_FOR := 5.0
const PADLOCK_EVERY := 16.0
## (the first in a fight comes so many seconds after he has seen the hero, or as soon after as he is free for it, whatever he did last)
const PADLOCK_FIRST := 6.0
const PADLOCK_AGAIN := 4.0
## A great one again no sooner than so long after it began.
const GREAT := 14.2
const KEY_REACH := 1.9
const KEY_BACK := 0.7
const HAUL_NEAR := 2.2
const HAUL_FAR := 7.4
const HAUL_REACH := 8.0
const HAUL_FLY := 22.0
## (the pair of them opens out as it flies, a chain between: so far to either side of their line, `d` tiles from his hand)
static func wide(d: float) -> float:
	return 0.4 + 0.15 * d


const HAUL_TO := 1.45
const HAUL_SHARE := 0.5
const DOWN_REACH := 2.1
## How far from the hero he comes down with the key.
const LEAP_OFF := 2.6
const LEAP_PACE := 7.0
## His life left at which he cries out the second time.
const HALF := 0.5

var made: Array = []
var woken := false
var halfway := false
var irons = null
var lock = null


func begun(m) -> void:
	New.dress(m)
	tm = _times()
	m.speed = PACE
	var c: Dictionary = tm["cut"]
	var h: Dictionary = tm["haul"]
	var l: Dictionary = tm["lock"]
	acts = [
		{"id": "tk_key", "clip": "right", "long": m.art.length("right"), "hit": float(tm["plain"]), "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.12, "near": 0.0, "far": 1.75},
		{"id": "tk_haul", "clip": "haul", "long": m.art.length("haul"), "hit": float(h["throw"]), "dmg": HAUL_SHARE, "cooldown": GREAT - m.art.length("haul"), "first": 0.6, "after": 0.1, "near": HAUL_NEAR, "far": HAUL_FAR},
		{"id": "tk_lock", "clip": "lock", "long": m.art.length("lock"), "hit": float(l["in"]), "dmg": 0.0, "cooldown": GREAT - m.art.length("lock"), "first": 7.0, "after": 0.0, "near": 0.0, "far": 5.5},
		{"id": "tk_wake", "clip": "wake", "long": m.art.length("wake"), "hit": 0.5, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.0, "near": 99.0, "far": 99.0},
		{"id": "tk_twice", "clip": "cut", "long": m.art.length("cut"), "hit": float(c["first"]), "dmg": 1.0, "cooldown": GREAT - m.art.length("cut"), "first": 3.0, "after": 0.12, "near": 0.0, "far": 1.75},
		{"id": "tk_padlock", "clip": "hold", "long": m.art.length("hold"), "hit": float(tm["padlock"]["snap"]), "dmg": 0.0, "cooldown": PADLOCK_EVERY, "first": 0.0, "after": 0.1, "near": 0.0, "far": 9.0},
	]


func _gait() -> Dictionary:
	return LOPE


## (his own three cries in place of the skeletons', a dried throat's: as he comes, at half his life, as he falls: monster.gd, monsters.gd)
func own_voice(m, what: String) -> void:
	if what == "hurt":
		_struck_open(m)
	match what:
		"hurt":
			if not halfway and m.life <= m.max_life * HALF:
				halfway = true
				New.say_new(m.mgr.sfx, "turnkey_hurt", 0.0, "hushed_hurt", 0.0, 0.7, 2)
		"death":
			New.say_new(m.mgr.sfx, "turnkey_end", 0.0, "hushed_death", 1.0, 0.8, 3)


static func _say(s, name: String, db: float, pitch := 1.0, take := 0) -> void:
	New.say(s, name, db, pitch, take)


func step(m, dt: float, hero) -> void:
	_hero_at = hero.world
	_map = m.mgr.map
	if irons != null and not is_instance_valid(irons):
		irons = null
	if lock != null and (not is_instance_valid(lock) or lock.over()):
		lock = null
	if act == null:
		_free(m, dt)
	if woken:
		_since += dt
	if lit_t > 0.0:
		lit_t -= dt
		if hero.shut_i != shut_last:
			lit_t = 0.0
	if act != null and act.get("stopped", false):
		_end(m, acts[act["i"]])
	if cds.is_empty():
		for a in acts:
			cds.append(float(a["first"]))
	if not woken and hero.alive and act == null and m.world.distance_to(hero.world) < 9.0 and m.sees_hero(hero):
		woken = true
		_start(m, acts, WAKE, hero)
	if lock != null and lock.holds() and act == null and m.state != "sleep":
		_round(m, dt, hero)
		return
	if _off != Vector2.INF and act == null and m.state != "sleep" and hero.alive:
		_go_off(m, dt, hero)
		return
	super.step(m, dt, hero)


## (his leap may have set him down closer to a wall than his body may walk: off it, to the nearest clear floor, at his pace)
func _free(m, dt: float) -> void:
	var rr := minf(m.r, 0.42)
	if m.mgr.clear(m.world.x, m.world.y, rr):
		return
	for far in [0.15, 0.3, 0.45, 0.6, 0.8, 1.0]:
		for i in 12:
			var p: Vector2 = m.world + Vector2.from_angle(TAU * i / 12.0) * far
			if m.mgr.clear(p.x, p.y, rr):
				m.world = m.world.move_toward(p, PACE * 1.6 * dt)
				return


func _pick(all: Array, dist: float, los: bool) -> int:
	if not los:
		return -1
	var last: int = made[-1] if not made.is_empty() else KEY
	if cds[PADLOCK] <= 0.0 and _since >= PADLOCK_FIRST and lit_t <= 0.0 and lock == null and dist <= float(all[PADLOCK]["far"]) and (last == KEY or not PADLOCK in made):
		return PADLOCK
	# (after a great one an everyday blow; and of the great ones that are ready the one that suits how far off the hero is)
	if last == KEY:
		if cds[IRONS] <= 0.0 and dist >= HAUL_NEAR and dist <= HAUL_FAR:
			return IRONS
		if cds[LOCK] <= 0.0 and lock == null and made.size() >= 2 and dist <= float(all[LOCK]["far"]) and Lock.spot(_map, _hero_at, Vector2.INF).distance_to(_hero_at) < 0.95:
			return LOCK
		if cds[TWICE] <= 0.0 and dist <= float(all[TWICE]["far"]):
			return TWICE
	if dist <= float(all[KEY]["far"]):
		return KEY
	return -1


## HE IS SOMEWHERE ELSE: after every second thing he does he walks off to another place in the room, three tiles and more from the hero, and turns there.
const OFF_FAR := 3.3
const OFF_FOR := 1.5
var _off := Vector2.INF
var _off_t := 0.0
func _pick_off(m, hero) -> void:
	var best := Vector2.INF
	var most := -INF
	for i in 16:
		var p: Vector2 = hero.world + Vector2.from_angle(TAU * i / 16.0) * OFF_FAR
		var way: float = p.distance_to(m.world)
		if way < 1.8 or way > 4.6 or not m.mgr.clear(p.x, p.y, 0.6) or not m.mgr.sees(p, hero.world) or not m.mgr.sees(m.world, p):
			continue
		# (across the hero's front, not through him)
		var a: Vector2 = p - m.world
		var t := clampf((hero.world - m.world).dot(a) / a.length_squared(), 0.0, 1.0)
		var by: float = (m.world + a * t).distance_to(hero.world)
		var v := minf(by, 1.2) * 2.0 - absf(way - 3.0) + randf() * 0.8
		if v > most:
			most = v
			best = p
	_off = best
	_off_t = 0.0


func _go_off(m, dt: float, hero) -> void:
	for k in cds.size():
		cds[k] -= dt * m.frenzy() * hurry
	_off_t += dt
	var to: Vector2 = _off - m.world
	var was: Vector2 = m.world
	if to.length() > 0.12:
		m.face = to.normalized()
		_slide(m, m.face * minf(PACE * m.slow() * dt, to.length()))
	if to.length() <= 0.15 or _off_t > OFF_FOR or m.world.distance_to(was) < 0.2 * PACE * dt:
		_off = Vector2.INF
		var h: Vector2 = hero.world - m.world
		m.face = h.normalized() if h.length() > 0.01 else m.face
		_to("stand")
		return
	m.state = "chase"
	if mode != "walk":
		_to("walk")
	gt += dt * m.slow()
	_picture(m)


## His moves he may make soon, for his pictures of them to be in hand (turnkey_anew.gd shows).
func soon() -> Array:
	var out := []
	for q in [[IRONS, "haul"], [LOCK, "lock"], [TWICE, "cut"], [PADLOCK, "hold"]]:
		if cds.size() > q[0] and cds[q[0]] < 1.0:
			out.append(q[1])
	return out


## THE PADLOCK. Which button: of those he can see and use, never the last one again; his tap not the first time.
var lit_t := 0.0
var _since := 0.0
var _again := false
var _stopped := false
var shut_last := -1
var shuts := 0
var _lit: Node2D = null
## (for a film: this one, next)
var choose := -1
func _which(hero) -> int:
	if choose >= 0 and hero.answers(choose):
		return choose
	var can := []
	for i in 3:
		if i != shut_last and hero.answers(i) and (i != 0 or shuts > 0):
			can.append(i)
	return int(can.pick_random()) if not can.is_empty() else -1


func _snap(m, hero) -> void:
	var i := _which(hero)
	if hero.untouched() or i < 0 or not hero.button_shut(i, PADLOCK_FOR):
		return
	shuts += 1
	shut_last = i
	lit_t = PADLOCK_FOR
	tell("tk_padlock")
	New.say_new(m.mgr.sfx, "turnkey_snap", 0.0, "hook", -1.0, 0.7, 2)
	hero.kick(3.0)
	if _lit == null:
		_lit = load("res://scripts/turnkey_lit.gd").new()
		_lit.m = m
		m.add_child(_lit)


## A blow on him while the key glows: the lock falls open. While he still holds it up: nothing is locked.
func _struck_open(m) -> void:
	if lit_t > 0.0:
		_dark(m)
		New.say_new(m.mgr.sfx, "turnkey_open", 0.0, "ledge_crumble", -5.0, 1.0, 1)
	elif act != null and int(act["i"]) == PADLOCK and float(act["t"]) >= float(tm["padlock"]["up"]) and float(act["t"]) < float(tm["padlock"]["snap"]):
		# (not a blow already on its way as he began: one struck once the key is up)
		act["stopped"] = true
		_stopped = true


func _dark(m) -> void:
	lit_t = 0.0
	if m.mgr.hero != null and is_instance_valid(m.mgr.hero) and m.mgr.hero.shut_i == shut_last:
		m.mgr.hero.button_home()


## HOW OFTEN EACH OF HIS MOVES IS USED AND HOW OFTEN IT TAKES THE HERO (docs: HELPERS 16): for a check to read. {id: [used, hit]}
var tally := {}
func tell(id: String) -> void:
	if act != null and not act.get("told", false):
		act["told"] = true
		tally[id] = [int(tally.get(id, [0, 0])[0]), int(tally.get(id, [0, 0])[1]) + 1]


func caged() -> void:
	tally["tk_lock"] = [int(tally.get("tk_lock", [0, 0])[0]), int(tally.get("tk_lock", [0, 0])[1]) + 1]


## What he drops lies unseen till he is gone, and then round the heap he leaves; and the hero holds his tongue as long (monster.gd _die).
const GONE := 4.5
func holds_loot(m, from: int) -> void:
	m.mgr.loot.boss_drops(from, m.world, GONE, 1)
	m.mgr.loot.boss_drops(from, m.world, 0.0, 2)


func quiet() -> float:
	return GONE + 0.3


## STRUCK he flashes where the blade lands, a third of him, not all of him at once: turnkey_flash.gd.
const Flash := preload("res://scripts/turnkey_flash.gd")
var _flash = null
func flash_k(m) -> float:
	if _flash == null and m._sprite != null and m.mgr.hero != null:
		_flash = Flash.new()
		_flash.m = m
		m.add_child(_flash)
	return 0.0


## How high his name stands (monster.gd _head): over the top of his cap as his picture has it, in the leap too; and no jump in it.
var _top := 44.0
static var _tops := {}
func top(m) -> float:
	if _tops.is_empty():
		_tops = JSON.parse_string(preload("res://scripts/ink.gd").words("%s/%s.json" % [New.DIR, New.DRAWN]))["tops"]
	var want := 44.0
	if _tops.has(m._list) and not m.dead:
		var L: Array = _tops[m._list]
		want = float(L[clampi(int(m._anim_t * m.art.fps(m._list)), 0, L.size() - 1)])
	_top = want if want > _top else move_toward(_top, want, 1.2)
	return _top


var _hero_at := Vector2.ZERO
var _map = null


## (how long the move he is making has gone on: a great one again so long after it BEGAN, however soon it was over)
var _took := 0.0
func _step_act(m, all: Array, dt: float, hero) -> void:
	_took += dt
	super._step_act(m, all, dt, hero)
	# (thrown short, the haul is over sooner)
	if act != null and act.get("short", false):
		m._anim_t = float(act["t"]) - float(act["short_at"])
		if m._anim_t >= m.art.length("miss"):
			_end(m, all[act["i"]])


var _side := 0
func _start(m, all: Array, i: int, hero) -> void:
	if i == KEY:
		all[KEY]["clip"] = ["right", "left"][_side]
	super._start(m, all, i, hero)
	_say_how(m)
	tally[all[i]["id"]] = [int(tally.get(all[i]["id"], [0, 0])[0]) + 1, int(tally.get(all[i]["id"], [0, 0])[1])]
	_took = 0.0
	if i != WAKE:
		made.append(i)
		_side = 1 - _side if i == KEY else _side
		_off = Vector2.INF


## (where his key will come down, told on the stones: turnkey_sign.gd)
var _sign: Node2D = null
func _say_how(m) -> void:
	var r = _row(m)
	if _sign != null and is_instance_valid(_sign) or r == null or r.get("floor_node") == null:
		return
	_sign = preload("res://scripts/turnkey_sign.gd").new()
	_sign.m = m
	_sign.rules = self
	_sign.reach = KEY_REACH
	r.floor_node.add_child(_sign)


func _begin(m, a: Dictionary, _dist: float) -> void:
	if a["id"] == "tk_haul":
		_hero_was = _hero_at
		_runs = Vector2.ZERO
		var r = _row(m)
		if r != null:
			r.mark = {"from": m.world, "to": m.world + m.face * HAUL_REACH, "k": 0.0}


func _acting(m, a: Dictionary, t0: float, t1: float, hero) -> void:
	var to: Vector2 = hero.world - m.world
	match a["id"]:
		"tk_wake":
			if to.length() > 0.01:
				m.face = to.normalized()
			if KB.Kit.at(t0, t1, float(tm["wake"]["cry"])):
				New.say_new(m.mgr.sfx, "turnkey_cry", 0.0, "hushed_aggro", 0.0, 0.7, 4)
			if KB.Kit.at(t0, t1, float(tm["wake"]["up"])):
				_say(m.mgr.sfx, "f3_ball", -8.0, 0.65, 1)
		"tk_key":
			if t1 < 0.38 and to.length() > 0.01:
				m.face = to.normalized()
			# (a step into it)
			var hit: float = a["hit"]
			if t1 > hit - 0.07 and t0 < hit + 0.03:
				_carry(m, m.face, clampf(to.length() - 0.9, 0.0, 0.5) * minf(1.0, (t1 - t0) / 0.1))
			if KB.Kit.at(t0, t1, hit):
				_sweep(m, hero, 1.0, 1.0 if a["clip"] == "right" else 1.1)
		"tk_twice":
			# (he turns with the hero while it goes back, and not once it is wound)
			if t1 < 0.4 and to.length() > 0.01:
				m.face = to.normalized()
			for k in 2:
				if KB.Kit.at(t0, t1, float(tm["cut"]["first" if k == 0 else "second"])):
					_sweep(m, hero, 1.0 if k == 0 else KEY_BACK, 0.8 if k == 0 else 0.95)
		"tk_padlock":
			if to.length() > 0.01 and t1 < float(tm["padlock"]["snap"]):
				m.face = to.normalized()
			# (two paces back, as his feet go in his picture)
			var P: Dictionary = tm["padlock"]
			_carry(m, New.axis(m), -float(P["far"]) * (smoothstep(float(P["from"]), float(P["to"]), t1) - smoothstep(float(P["from"]), float(P["to"]), t0)))
			if KB.Kit.at(t0, t1, float(P["snap"])):
				_snap(m, hero)
		"tk_haul":
			_haul(m, t0, t1, hero, to)
		"tk_lock":
			_turn_lock(m, t0, t1, hero, to)


## The key comes round before him: heard, and felt by whoever stands there.
func _sweep(m, hero, share: float, pitch: float) -> void:
	New.say_new(m.mgr.sfx, "turnkey_lunge", 0.0, "foe_lunge", 1.0, pitch, 1)
	if _before(m, hero, KEY_REACH, -0.1):
		tell("tk_key" if int(act["i"]) == KEY else "tk_twice")
		_blow(m, hero, share)
		hero.kick(3.0)


## Whether his key, coming round or down before him, is on the hero.
func _before(m, hero, reach: float, least: float) -> bool:
	var d: Vector2 = hero.world - m.world
	var l := d.length()
	return l <= reach and (l < 0.3 or d.dot(m.face) / l > least) and KB.Kit.can_strike(hero)


var _hero_was := Vector2.ZERO
var _runs := Vector2.ZERO
func _haul(m, t0: float, t1: float, hero, to: Vector2) -> void:
	var H: Dictionary = tm["haul"]
	var r = _row(m)
	# (flung where the hero will be, not where he stood: ahead of him the way he runs, by as long as they fly)
	var hold := float(H["throw"]) - 0.05
	var runs: Vector2 = (hero.world - _hero_was) / maxf(0.001, t1 - t0)
	_hero_was = hero.world
	_runs = _runs.lerp(runs if runs.length() < 7.0 else Vector2.ZERO, 0.35)
	if t1 < hold:
		to += _runs * (to.length() / HAUL_FLY + float(H["throw"]) - t1) * smoothstep(0.6, 0.9, t1)
		if to.length() > 0.01:
			m.face = to.normalized()
		if r != null:
			r.mark = {"from": m.world, "to": m.world + m.face * HAUL_REACH, "k": clampf((t1 - 0.3) / (hold - 0.3), 0.0, 1.0)}
	elif r != null and not r.mark.is_empty():
		r.mark["k"] = 1.0
	# (all his whirling one sound)
	if KB.Kit.at(t0, t1, 0.4):
		New.say_new(m.mgr.sfx, "turnkey_swing", 0.0, "whirl", -6.0, 0.7, 1)
	if KB.Kit.at(t0, t1, float(H["throw"])) and r != null:
		r.mark = {}
		irons = Irons.new()
		irons.begun(self, m, r, hero)
	if irons == null:
		if t1 > float(H["on"]) + 0.12 and not act.get("short", false):
			_short(m)
		return
	irons.step(t0, t1, H)
	if irons != null and irons.missed and t1 >= float(H["on"]) and not act.get("short", false):
		_short(m)
	if act.get("short", false):
		return
	if KB.Kit.at(t0, t1, float(H["down"])):
		var at: Vector2 = m.world + New.axis(m) * 1.6
		if r != null:
			r.thuds.append({"at": at, "t": 0.0})
		New.say_new(m.mgr.sfx, "turnkey_keyblow", 0.0, "golem_hammer", 1.0, 0.85, 2)
		hero.kick(5.0)
		if _before(m, hero, DOWN_REACH, 0.0) and absf(to.cross(m.face)) < 0.8:
			_blow(m, hero, 1.0)
		# (one of his own warders on the chain: it comes down on him)
		if irons != null and irons.who != hero and is_instance_valid(irons.who) and not irons.who.dead:
			irons.who.damage(m._roll() * 4.0)
	# (it is stuck: he heaves at it, once for nothing; the stone gives)
	if KB.Kit.at(t0, t1, 3.1):
		_say(m.mgr.sfx, "ledge_crumble", -5.0, 0.8, 2)


## (they closed on nothing, or the hero is out of them: he snatches them back)
func _short(m) -> void:
	act["short"] = true
	act["short_at"] = act["t"]
	m._set_list("miss", true)


func _turn_lock(m, t0: float, t1: float, hero, to: Vector2) -> void:
	var K: Dictionary = tm["lock"]
	if t1 < float(K["in"]) and to.length() > 0.01:
		if t1 < float(K["top"]):
			m.face = to.normalized()
		# (his leap: to come down LEAP_OFF tiles from him, or back to it if the hero is nearer)
		if t1 > float(K["leap"]):
			var far := to.length() - LEAP_OFF
			_carry(m, m.face * signf(far), minf(absf(far), LEAP_PACE * (t1 - t0)))
	if KB.Kit.at(t0, t1, float(K["in"])):
		var r = _row(m)
		var hole: Vector2 = m.world + New.axis(m) * 0.5
		var c := Lock.spot(m.mgr.map, hero.world, m.world)
		hero.kick(6.0)
		New.say_new(m.mgr.sfx, "turnkey_deepturn", 0.0, "explode", 0.0, 0.85, 2)
		if r != null:
			r.thuds.append({"at": hole, "t": 0.0})
			if c != Vector2.INF:
				lock = Lock.new()
				lock.begun(m, r, hero, c, hole, K)
	if KB.Kit.at(t0, t1, float(K["turn0"])):
		New.say_new(m.mgr.sfx, "turnkey_lockturn", 0.0, "sealed_door", 1.0, 0.95, 1)


## THE HERO LOCKED IN: he lopes round the cage to the bars nearest him, and swings through them.
func _round(m, dt: float, hero) -> void:
	for k in cds.size():
		cds[k] -= dt
	var c: Vector2 = lock.at
	var h: Vector2 = hero.world - c
	var mine: Vector2 = m.world - c
	var want := h.angle() if h.length() > 0.2 else mine.angle()
	var off := angle_difference(mine.angle(), want)
	m.state = "chase"
	var to: Vector2 = hero.world - m.world
	if to.length() <= KEY_REACH - 0.07 or (absf(off) < 0.06 and mine.length() < Lock.R + 0.41):
		m.face = to.normalized()
		_start(m, acts, KEY, hero)
		return
	var ring := Lock.R + 0.38
	var next := c + Vector2.from_angle(mine.angle() + clampf(off, -0.5, 0.5)) * ring
	var way: Vector2 = (next - m.world).normalized()
	var was: Vector2 = m.world
	_slide(m, way * PACE * m.slow() * dt)
	if m.world.distance_to(was) < 0.2 * PACE * dt:
		# (a wall on that side of it: from where he is, then)
		m.face = to.normalized()
		if to.length() <= 2.6:
			_start(m, acts, KEY, hero)
			return
	m.face = way
	if mode != "walk":
		_to("walk")
	gt += dt * m.slow()
	_picture(m)


func _ended(m, _a: Dictionary) -> void:
	if float(_a.get("cooldown", 0.0)) > 0.0:
		cds[acts.find(_a)] = (PADLOCK_EVERY + 0.2 if _a["id"] == "tk_padlock" else GREAT) - _took
		# (a padlock stopped by a blow: once more soon after, and then no sooner than ever)
		if _a["id"] == "tk_padlock" and _stopped and not _again:
			cds[PADLOCK] = PADLOCK_AGAIN
			_again = true
		elif _a["id"] == "tk_padlock":
			_again = false
		if _a["id"] == "tk_padlock":
			_stopped = false
	if _a.has("id") and _a["id"] != "tk_wake" and made.size() % 2 == 0 and lock == null and m.mgr.hero.alive:
		_pick_off(m, m.mgr.hero)
	var r = _row(m)
	if r != null:
		r.mark = {}
	if irons != null and is_instance_valid(irons):
		irons.gone()
	irons = null


func died(m) -> void:
	_dark(m)
	if irons != null and is_instance_valid(irons):
		irons.gone()
	if lock != null and is_instance_valid(lock):
		lock.open()
	super.died(m)
