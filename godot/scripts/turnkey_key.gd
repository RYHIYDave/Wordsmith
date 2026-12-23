## THE TURNKEY OF THE GREAT KEY: HIS RULES (floor 2's Cell Row; behind turnkey_anew.gd TURNKEY_ANEW, off till the owner's yes: with it off he is turnkey.gd's
## as ever). A lean jailer with a key as long as he is; his pictures and their moments: src/art/turnkey_key_moves.ts (turnkey_anew.json `cell_row`).
##   HE COMES, once, as he first sees the hero: looks up from his key, cries out, heaves it on to his shoulder. Then he walks, 3 tiles a second, calm.
##   HIS EVERYDAY BLOW, about half of all he does: the key once across, from his right and from his left by turns: his blow at 0.75 s, within 1.9 tiles before him.
##   HIS GREAT ONES, each no sooner than 14 s after itself, and an everyday blow or more between two of them:
##   THE KEY AND BACK AGAIN: 0.80 s, and 0.7 of it at 1.14.
##   THE IRONS: whirled, his line of throw a chain run out on the floor (still for its last 0.2 s), flung at 1.05 s; they shut on the first ankle they meet, the
##     hero's or one of his own warders', half his blow, and from 1.36 to 1.86 s he hauls whom he has in to 1.45 tiles; the key comes down at 2.46: his whole blow, and
##     STUCK in the floor: he heaves at it till 3.2 s. A roll or a dodge as they shut frees the hero; thrown short he snatches them back.
##   THE LOCK (turnkey_lock.gd): he leaps, drives the key into the floor (0.92) and turns it: the stones turn under the hero and a cage shoots up round him, a gap
##     left toward the Turnkey, bent over his key, till 2.1 s. Caught in it he stands there 1.6 s, and the Turnkey comes round it and swings through the bars.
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
## A great one again no sooner than so long after it began.
const GREAT := 14.2
const KEY_REACH := 1.9
const KEY_BACK := 0.7
const HAUL_NEAR := 2.2
const HAUL_FAR := 4.7
const HAUL_REACH := 5.2
const HAUL_FLY := 22.0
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
var _rung := 0
var _foot := 0.0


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
	]


func _gait() -> Dictionary:
	return LOPE


## (his own three cries in place of the skeletons': monster.gd, monsters.gd; struck he rings, for he is hung with iron)
func own_voice(m, what: String) -> void:
	var s = m.mgr.sfx
	match what:
		"hurt":
			if halfway or m.life > m.max_life * HALF:
				if Time.get_ticks_msec() - _rung > 260:
					_rung = Time.get_ticks_msec()
					_say(s, "f3_chains", -9.0, randf_range(1.75, 2.1))
			else:
				halfway = true
				_say(s, "bones_hurt", 0.0, 0.8)
		"death":
			_say(s, "bones_death", 0.0, 0.8)


static func _say(s, name: String, db: float, pitch: float) -> void:
	s.play(name, db)
	if s.last_player != null:
		s.last_player.pitch_scale = pitch


func step(m, dt: float, hero) -> void:
	_hero_at = hero.world
	_map = m.mgr.map
	if irons != null and not is_instance_valid(irons):
		irons = null
	if lock != null and (not is_instance_valid(lock) or lock.over()):
		lock = null
	if act == null:
		_free(m, dt)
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
	_steps(m, mode == "walk" and act == null)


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


## His feet, heard: every key on him at each.
func _steps(m, going: bool) -> void:
	var L: float = m.art.length("walk")
	var u := fposmod(gt, L) / L if going else 0.0
	if going:
		for f in [0.02, 0.52]:
			if _foot < f and u >= f or (f < 0.1 and u < _foot):
				_say(m.mgr.sfx, "f3_chains", -14.0, randf_range(1.45, 1.7) if f < 0.1 else randf_range(1.2, 1.35))
	_foot = u


func _pick(all: Array, dist: float, los: bool) -> int:
	if not los:
		return -1
	# (after a great one an everyday blow; and of the great ones that are ready the one that suits how far off the hero is)
	var last: int = made[-1] if not made.is_empty() else KEY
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
	_steps(m, true)


## His moves he may make soon, for his pictures of them to be in hand (turnkey_anew.gd shows).
func soon() -> Array:
	var out := []
	for q in [[IRONS, "haul"], [LOCK, "lock"], [TWICE, "cut"]]:
		if cds.size() > q[0] and cds[q[0]] < 1.0:
			out.append(q[1])
	return out


## What he drops lies unseen till he is gone, and then round the heap he leaves; and the hero holds his tongue as long (monster.gd _die).
const GONE := 2.6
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
		_tops = JSON.parse_string(FileAccess.get_file_as_string("%s/%s.json" % [New.DIR, New.DRAWN]))["tops"]
	var want := 44.0
	if _tops.has(m._list) and not m.dead:
		var L: Array = _tops[m._list]
		want = float(L[clampi(int(m._anim_t * m.art.fps(m._list)), 0, L.size() - 1)])
	_top = want if want > _top else move_toward(_top, want, 1.2)
	return _top


var _hero_at := Vector2.ZERO
var _map = null


func _step_act(m, all: Array, dt: float, hero) -> void:
	super._step_act(m, all, dt, hero)
	# (thrown short, the haul is over sooner)
	if act != null and act.get("short", false):
		m._anim_t = float(act["t"]) - float(tm["haul"]["on"])
		if m._anim_t >= m.art.length("miss"):
			_end(m, all[act["i"]])


## (for a film: the ring of dots the thumb's aim help lays round whom it is locked on to left off him: touch.gd own_ring)
var no_ring := false
func own_ring() -> bool:
	return no_ring


var _side := 0
func _start(m, all: Array, i: int, hero) -> void:
	if i == KEY:
		all[KEY]["clip"] = ["right", "left"][_side]
	super._start(m, all, i, hero)
	if i != WAKE:
		made.append(i)
		_side = 1 - _side if i == KEY else _side
		_off = Vector2.INF


func _begin(m, a: Dictionary, _dist: float) -> void:
	if a["id"] == "tk_haul":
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
				_say(m.mgr.sfx, "bones_aggro", 1.0, 0.8)
			if KB.Kit.at(t0, t1, float(tm["wake"]["up"])):
				_say(m.mgr.sfx, "f3_chains", -4.0, 1.2)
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
		"tk_haul":
			_haul(m, t0, t1, hero, to)
		"tk_lock":
			_turn_lock(m, t0, t1, hero, to)


## The key comes round before him: heard, and felt by whoever stands there.
func _sweep(m, hero, share: float, pitch: float) -> void:
	_say(m.mgr.sfx, "whirl", -5.0, pitch)
	if _before(m, hero, KEY_REACH, -0.1):
		_blow(m, hero, share)
		_say(m.mgr.sfx, "anvil", -4.0, 0.85)
		hero.kick(3.0)


## Whether his key, coming round or down before him, is on the hero.
func _before(m, hero, reach: float, least: float) -> bool:
	var d: Vector2 = hero.world - m.world
	var l := d.length()
	return l <= reach and (l < 0.3 or d.dot(m.face) / l > least) and KB.Kit.can_strike(hero)


func _haul(m, t0: float, t1: float, hero, to: Vector2) -> void:
	var H: Dictionary = tm["haul"]
	var r = _row(m)
	var hold := float(H["throw"]) - 0.2
	if t1 < hold:
		if to.length() > 0.01:
			m.face = to.normalized()
		if r != null:
			r.mark = {"from": m.world, "to": m.world + m.face * HAUL_REACH, "k": clampf((t1 - 0.3) / (hold - 0.3), 0.0, 1.0)}
	elif r != null and not r.mark.is_empty():
		r.mark["k"] = 1.0
	for w in [0.42, 0.68, 0.92]:
		if KB.Kit.at(t0, t1, w):
			_say(m.mgr.sfx, "f3_chains", -9.0, 1.1 + w * 0.6)
	if KB.Kit.at(t0, t1, float(H["throw"])) and r != null:
		r.mark = {}
		irons = Irons.new()
		irons.begun(self, m, r, hero)
		_say(m.mgr.sfx, "hook", -2.0, 1.1)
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
		_say(m.mgr.sfx, "slam", -3.0, 1.0)
		_say(m.mgr.sfx, "anvil", -2.0, 0.7)
		hero.kick(5.0)
		if _before(m, hero, DOWN_REACH, 0.0) and absf(to.cross(m.face)) < 0.8:
			_blow(m, hero, 1.0)
		# (one of his own warders on the chain: it comes down on him)
		if irons != null and irons.who != hero and is_instance_valid(irons.who) and not irons.who.dead:
			irons.who.damage(m._roll() * 4.0)
	# (it is stuck: he heaves at it, once for nothing)
	if KB.Kit.at(t0, t1, 2.74):
		_say(m.mgr.sfx, "crank_turn", -7.0, 1.5)
	if KB.Kit.at(t0, t1, 3.1):
		_say(m.mgr.sfx, "chain_snap", -6.0, 0.8)


## (they closed on nothing, or the hero is out of them: he snatches them back)
func _short(m) -> void:
	act["short"] = true
	m._set_list("miss", true)
	_say(m.mgr.sfx, "f3_chains", -5.0, 1.3)


func _turn_lock(m, t0: float, t1: float, hero, to: Vector2) -> void:
	var K: Dictionary = tm["lock"]
	if t1 < float(K["in"]) and to.length() > 0.01:
		if t1 < float(K["top"]):
			m.face = to.normalized()
		# (his leap: to come down LEAP_OFF tiles from him, or back to it if the hero is nearer)
		if t1 > float(K["leap"]):
			var far := to.length() - LEAP_OFF
			_carry(m, m.face * signf(far), minf(absf(far), LEAP_PACE * (t1 - t0)))
	if KB.Kit.at(t0, t1, float(K["leap"])):
		_say(m.mgr.sfx, "lunge", -4.0, 0.9)
	if KB.Kit.at(t0, t1, float(K["in"])):
		var r = _row(m)
		var hole: Vector2 = m.world + New.axis(m) * 0.5
		var c := Lock.spot(m.mgr.map, hero.world, m.world)
		hero.kick(6.0)
		_say(m.mgr.sfx, "slam", 0.0, 1.0)
		_say(m.mgr.sfx, "anvil", -1.0, 0.6)
		if r != null:
			r.thuds.append({"at": hole, "t": 0.0})
			if c != Vector2.INF:
				lock = Lock.new()
				lock.begun(m, r, hero, c, hole, K)
	if KB.Kit.at(t0, t1, float(K["turn0"])):
		_say(m.mgr.sfx, "crank_turn", 0.0, 0.8)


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
	_steps(m, true)


func _ended(m, _a: Dictionary) -> void:
	if _a.has("id") and _a["id"] != "tk_wake" and made.size() % 2 == 0 and lock == null and m.mgr.hero.alive:
		_pick_off(m, m.mgr.hero)
	var r = _row(m)
	if r != null:
		r.mark = {}
	if irons != null and is_instance_valid(irons):
		irons.gone()
	irons = null


func died(m) -> void:
	if irons != null and is_instance_valid(irons):
		irons.gone()
	if lock != null and is_instance_valid(lock):
		lock.open()
	super.died(m)
