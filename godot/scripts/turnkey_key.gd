## THE TURNKEY OF THE GREAT KEY: HIS RULES (floor 2's Cell Row; behind turnkey_anew.gd TURNKEY_ANEW, off till the owner's yes: with it off he is turnkey.gd's
## as ever). A lean jailer with a key as long as he is; his pictures and their moments: src/art/turnkey_key_moves.ts (turnkey_anew.json `cell_row`).
##   HE COMES, once, as he first sees the hero: looks up from his key, cries out, heaves it on to his shoulder. Then a lope, 3 tiles a second.
##   THE KEY: swung flat, his whole blow at 0.80 s, and at once back again, 0.7 of it at 1.14 s; whoever stands within 1.9 tiles before him.
##   THE IRONS: whirled, his line of throw a chain run out on the floor (still for its last 0.2 s), flung at 1.05 s; they shut on the first ankle they meet, half
##     his blow, and from 1.36 to 1.86 s he hauls the hero in to 1.45 tiles; the key is up at 2.14 and comes down at 2.46: his whole blow. A roll or a dodge
##     as they shut frees him; thrown short he snatches them back and is on his way.
##   THE LOCK (turnkey_lock.gd): he leaps, drives the key into the floor (0.92) and turns it: the stones turn under the hero and a cage shoots up round him, a gap
##     left toward the Turnkey till 2.1 s. Caught in it he stands there 1.6 s, and the Turnkey comes round it and swings through the bars.
##     Never twice running, and never till he has done two other things.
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
		{"id": "tk_key", "clip": "cut", "long": m.art.length("cut"), "hit": float(c["first"]), "dmg": 1.0, "cooldown": 0.0, "first": 0.0, "after": 0.12, "near": 0.0, "far": 1.75},
		{"id": "tk_haul", "clip": "haul", "long": m.art.length("haul"), "hit": float(h["throw"]), "dmg": HAUL_SHARE, "cooldown": 3.0, "first": 0.6, "after": 0.12, "near": HAUL_NEAR, "far": HAUL_FAR},
		{"id": "tk_lock", "clip": "lock", "long": m.art.length("lock"), "hit": float(l["in"]), "dmg": 0.0, "cooldown": 7.0, "first": 4.0, "after": 0.0, "near": 0.0, "far": 5.5},
		{"id": "tk_wake", "clip": "wake", "long": m.art.length("wake"), "hit": 0.5, "dmg": 0.0, "cooldown": 0.0, "first": 0.0, "after": 0.0, "near": 99.0, "far": 99.0},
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
		for f in [0.02, 0.46]:
			if _foot < f and u >= f or (f < 0.1 and u < _foot):
				_say(m.mgr.sfx, "f3_chains", -13.0, randf_range(1.45, 1.7) if f < 0.1 else randf_range(1.2, 1.35))
	_foot = u


func _pick(all: Array, dist: float, los: bool) -> int:
	if not los:
		return -1
	var last: int = made[-1] if not made.is_empty() else -1
	var hero: Vector2 = _hero_at
	if last != LOCK and last != -1 and made.size() >= 2 and not (LOCK in made.slice(-2)) and cds[LOCK] <= 0.0 and lock == null and dist <= float(all[LOCK]["far"]) \
			and Lock.spot(_map, hero, Vector2.INF).distance_to(hero) < 0.95:
		return LOCK
	# (twice the key, and then something else: the irons at his very feet, if the hero stays there)
	var twice: bool = made.slice(-2) == [KEY, KEY]
	if (cds[IRONS] <= 0.0 or twice) and last != IRONS and dist >= (0.6 if twice else HAUL_NEAR) and dist <= HAUL_FAR:
		return IRONS
	if dist <= float(all[KEY]["far"]):
		return KEY
	return -1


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


func _start(m, all: Array, i: int, hero) -> void:
	super._start(m, all, i, hero)
	if i != WAKE:
		made.append(i)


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
			# (he turns with the hero while it goes back, and not once it is wound)
			if t1 < 0.4 and to.length() > 0.01:
				m.face = to.normalized()
			for k in 2:
				if KB.Kit.at(t0, t1, float(tm["cut"]["first" if k == 0 else "second"])):
					_say(m.mgr.sfx, "whirl", -5.0, 0.8 if k == 0 else 0.95)
					if _before(m, hero, KEY_REACH, -0.1):
						_blow(m, hero, 1.0 if k == 0 else KEY_BACK)
						_say(m.mgr.sfx, "anvil", -4.0, 0.85)
						hero.kick(3.0)
		"tk_haul":
			_haul(m, t0, t1, hero, to)
		"tk_lock":
			_turn_lock(m, t0, t1, hero, to)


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
