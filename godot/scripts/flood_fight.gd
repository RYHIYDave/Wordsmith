## THE FLOOD SPIRIT FIGHTS (floor kind "flood"; the slot canyon's hall, behind flood_spirit.gd FLOOD, off). A kind of the game's own with
## rules of its own (act1/act1.gd), as the Swamp Colossus is: its life, its bar and its name are the game's; what is seen of it is the
## spirit (flood_spirit.gd), which tells this of every blow as it lands (`landed`) and of every flood as it runs (`flooded`).
##   BEFORE IT: an empty hall in the sun, a lamp standing on the rock. He comes near: its entrance (boss_cines/flood.gd); on a retry, and
##   with the entrances' switch off, a short one: the shafts go out one after another, it grows dark, it rains, and it rises.
##   ONE: it stands in its whirl and drifts after him, never still: the blow, the sweep, the throw; now and then two run together.
##   AT TWO THIRDS OF ITS LIFE THE FLOODS, three, and it lies spent.
##   TWO: a finger of water stays on the floor, the whirl goes faster; it sinks and comes up elsewhere, and leaves a small whirl that pulls.
##   AT ONE THIRD the floods again, four, a tree coming down out of the last. It lies spent.
##   THREE: rain in sheets; both trees at once; a flood across while it still stands. Its lamp burns the brighter the less it has left.
##   SPENT, every blow counts whole; struck down to its mark (LOWEST) it rears up at once, throws him back with its water, and goes on.
##   NEVER MORE THAN TWO THINGS to be out of the way of at once: `_busy` counts them before another is begun.
extends "res://scripts/act1/act1.gd"

const Spirit := preload("res://scripts/flood_spirit.gd")
const BossCine := preload("res://scripts/boss_cine.gd")
## ITS NAME, here and nowhere else
const NAME := "The Drowned Drover"
## STRENGTH, as the boss of a floor about 22: the king's and the moth's own (floors 19 and 20, by their tuned profiles: 15,941 and 16,099
## life), a notch on; its
## blows a share of its roll each (the king's roll, by his profile: 284 to 393).
const LIFE := 16800.0
const DMG := [300.0, 400.0]
## (one blow of its arms landed, the one that would have run into it is let go, and the next waits so long: a thin hero is not struck twice
## before he has his feet again)
const BREATH := 1.1
const HITS := {"slam": 1.0, "both": 1.0, "sweep": 0.85, "rock": 0.8, "reach": 1.05, "up": 0.85, "flood": 1.15, "whirl": 0.055, "eddy": 0.045}
const WIDE := {"slam": 1.7, "both": 1.75, "rock": 1.55, "reach": 1.75, "up": 3.0, "sweep": 6.9}
## how far off its hand comes down; how far from the hall's middle it may drift
const REACH := 7.2
const ROAM := 3.0
## (its waits between moves, by phase, seconds)
const WAIT := [[0.3, 0.7], [0.15, 0.45], [0.05, 0.3]]
## (how long a blow's weight goes on before the next may begin over its settling, by phase)
const SETTLE := [1.25, 1.0, 0.9]
const RIM := 3.3
const FAR := 270.0 / 330.0

var spirit = null
var phase := 1
var mood := "wake"
var t := 0.0
var _gap := 0.0
var _next_up: Array = []
var _last := ""
var _dive_in := 7.0
var _flood_in := 9.0
var _tick_t := 0.0
var _goal := Vector3.ZERO
var _locked := false
var _mark = null
var _struck_by := -1
var _life := 0.0
var _hurt_sum := 0.0
var _ends := false
## (told to whoever watches: every blow that landed on him, and what each move was; for the checks)
var told: Array = []


## Laid in the hall as the canyon is (main.gd): asleep, in the middle of it.
static func lay(mgr) -> void:
	var D = mgr.main.desert
	mgr._defs["flood"] = {"kind": "flood", "name": NAME, "life": LIFE, "dmgMin": DMG[0], "dmgMax": DMG[1], "speed": 0, "radius": 3.35, "range": 9, "windup": 0.8, "cooldown": 2,
		"xp": 7800, "ranged": false, "projSpeed": 0, "keepMax": 0, "element": "phys", "aoe": 0, "minDepth": 99, "weight": 0, "size": "boss"}
	var d: Dictionary = (mgr._plain.values()[0] as Dictionary).duplicate(true)
	d.merge({"kind": "flood", "name": NAME, "life": LIFE, "maxLife": LIFE, "dmgMin": DMG[0], "dmgMax": DMG[1], "speed": 0.0, "r": 3.35, "boss": true, "elite": false, "champion": false,
		"words": [], "half": [], "carries": [], "xp": 7800.0, "a1": null}, true)
	var m = mgr.call_up_as(d, Vector2(D.land["hall"]["x"], D.land["hall"]["y"]), -22, Vector2(0.7, 0.7))
	m.state = "sleep"
	m.h2._begin(m)
	# (written down as the floor's own bosses are, to be laid again if he falls: main.gd _retry_wake, canyon.gd again)
	d.merge({"id": m.id, "x": m.world.x, "y": m.world.y, "packId": -22, "state": "sleep"}, true)
	mgr.boss_recs = [{"m": d, "def": mgr._defs["flood"], "figure": d["figure"], "drawn": d["figure"], "own": true}]


func gait() -> Dictionary:
	return {"pace": 1.0, "cycle": 1.0, "setOff": 0.0, "halt": 0.0, "stopAt": 99.0, "slack": 99.0, "trueBack": false}


func shown(_m) -> Dictionary:
	return {"hide": true}


func reachable(_m) -> bool:
	return spirit != null and mood != "wake" and not (spirit.act in ["pour", "sink"]) and not (spirit.act == "spent" and spirit.t < 0.9) and mood != "under"


## Not there: gone down into its whirl, or into the flood; or not yet come.
func gone_under() -> bool:
	return spirit == null or mood in ["wake", "under"] or spirit.act in ["pour", "sink"]


func hittable(_m) -> bool:
	return mood != "wake"


## (doors.gd _intro) Its entrance is the stage's (false: boss_cine.gd takes it); where that has none for it now, its own short opening:
## the storm comes over the hall, and it rises; its name as it stands.
func cine_intro(m) -> bool:
	return not BossCine.takes(m)


## Its entrance has the camera now.
func staged() -> bool:
	var m = _m()
	return m != null and m.cine != null


func aloft(_m) -> bool:
	return true


func _begin(m) -> void:
	var main = m.mgr.main
	spirit = Spirit.new()
	main.desert.stands.get_parent().add_child(spirit)
	spirit.set_up(main.desert, m.mgr.hero)
	spirit.foe = self
	spirit.tracks = true
	spirit.held = "none"
	spirit.alone = 1.0
	spirit.P = Spirit._pose("none")
	_life = m.life
	set_meta("m", m)


func _m():
	return get_meta("m") if has_meta("m") and is_instance_valid(get_meta("m")) else null


func _stormed(m) -> void:
	var D = m.mgr.main.desert
	D.out = 1.0
	D.dark = 1.0
	D.climb = 1.0


func tick(m, dt: float, _dist: float, hero) -> bool:
	if spirit == null:
		_begin(m)
	if t == 0.0 and spirit.entered:
		# (come in by its entrance: the storm is over the hall and it stands)
		t = 10.0
		mood = "fight"
		_gap = 1.0
		_stormed(m)
	elif t == 0.0:
		spirit.play("come")
	t += dt
	m._bar = 0.0
	var D = m.mgr.main.desert
	# THE STORM comes as he does: the shafts out one after another, the dark, the rain
	D.out = clampf(t / 1.7, D.out if mood != "wake" else 0.0, 1.0)
	D.dark = maxf(D.dark, smoothstep(0.7, 2.3, t))
	D.climb = maxf(D.climb, smoothstep(1.0, 3.2, t)) if mood == "wake" else D.climb
	D.pour = move_toward(D.pour, 2.1 if phase == 3 else 1.0, dt)
	var h: Vector3 = spirit.room(hero.world)
	if mood == "wake":
		if t > 2.7:
			mood = "fight"
			_gap = 1.4
			spirit.held = ""
			spirit.alone = 0.0
			spirit.play("up")
			m.mgr.main.boss_card(NAME, 3.2)
			m.mgr.sfx.play("colossus_roar", 2.0)
		return true
	_feel(m, dt)
	var share: float = m.life / m.max_life
	spirit.bright = 1.0 + 0.9 * (1.0 - share)
	spirit.quick = [1.0, 1.5, 1.9][phase - 1]
	spirit.film_rest = 0.0 if phase == 1 else 0.44
	_shove(m, dt, hero, h)
	# where its body is, for the hero's blows: its whirl; spent, its skull
	if spirit.act == "spent":
		var k: Vector3 = spirit.bones["skull"].origin
		m.world = spirit.world_of(Vector3(k.x, 0, k.z))
		m.r = 1.35
	else:
		m.world = spirit.world_of(spirit.base)
		m.r = 3.35
	if not hero.alive:
		return true
	# THE FLOODS, at two thirds and at one third
	if mood == "fight" and ((phase == 1 and share <= 2.0 / 3.0) or (phase == 2 and share <= 1.0 / 3.0)) and spirit.act in ["", "hurt"] and spirit.series.is_empty():
		mood = "floods"
		spirit.marks = []
		spirit.eddies = []
		spirit.pour(3 if phase == 1 else 4, false, phase == 2)
		_struck_by = -1
		_say_it("floods")
		return true
	if mood == "floods":
		_goal = Vector3.ZERO
		_drift(dt, 2.0)
		if spirit.series.is_empty() and spirit.act in ["", "rear"]:
			mood = "fight"
			phase += 1
			_gap = 0.6 if spirit.act == "" else 0.25
			_dive_in = 3.0
			_flood_in = 7.0
		return true
	_move(m, dt, hero, h)
	return true


## Spent, it takes his blows whole; at this much of its life it is spent no more (_rear): so nobody strikes for nothing, and no phase of
## it is over before it is begun. (`LEAST`: how far under its mark the one blow that brings it there may take it.)
const LEAST := 0.05
const LOWEST := [0.47, 0.22]


## What it feels: each blow of his splashes it apart where he struck; enough of them and it reels.
func _feel(m, _dt: float) -> void:
	if m.life < _life - 0.5 and not spirit.bones.is_empty():
		var h: Vector3 = spirit.room(m.mgr.hero.world)
		var c: Vector3 = spirit.bones["chest"]
		if spirit.act == "spent":
			c = spirit.bones["skull"].origin
		var to := Vector3(h.x - c.x, 0, h.z - c.z).normalized()
		spirit.hit_at(Vector3(c.x, clampf(c.y - 1.2, 0.8, 4.0), c.z) + to * (1.0 if spirit.act == "spent" else 1.7))
		_hurt_sum += _life - m.life
		if _hurt_sum > m.max_life * 0.07 and spirit.act == "":
			_hurt_sum = 0.0
			spirit.play("hurt")
			m.mgr.voice("colossus_eye_hurt", 2.0, linear_to_db(0.8))
	if spirit.act == "spent" and phase <= 2 and m.life <= m.max_life * LOWEST[phase - 1]:
		m.life = maxf(m.life, m.max_life * (LOWEST[phase - 1] - LEAST))
		_rear(m)
	_life = m.life


## Up at once, its water thrown out all round it: he is flung two steps back, unhurt; the next phase begins.
func _rear(m) -> void:
	spirit.play("rear")
	_say_it("rear")
	var hero = m.mgr.hero
	var h: Vector3 = spirit.room(hero.world)
	var way: Vector3 = h - spirit.base
	way.y = 0.0
	if way.length() < 6.5 and hero.alive:
		var w: Vector2 = spirit.world_of(way.normalized() if way.length() > 0.2 else Vector3(-0.7, 0, 0.7)) - spirit.world_of(Vector3.ZERO)
		hero.knock(w, 2.4)


func _drift(dt: float, pace: float) -> void:
	var to: Vector3 = _goal.limit_length(ROAM) - spirit.base
	spirit.base += to.limit_length(pace * dt * smoothstep(0.0, 0.8, to.length()))


## How many things there are to be out of the way of now.
func _busy() -> int:
	return spirit.marks.size() + (1 if not spirit.series.is_empty() else 0) + spirit.eddies.size()


func _move(m, dt: float, hero, h: Vector3) -> void:
	_dive_in -= dt
	_flood_in -= dt
	var to := Vector3(h.x - spirit.base.x, 0, h.z - spirit.base.z)
	var act: String = spirit.act
	if act in ["slam", "both", "throw", "sweep"]:
		var hit: float = Spirit.ACTS[act]["hit"]
		var left: float = hit - spirit.t
		if act == "slam" or act == "both":
			# (it draws back over the floor as it winds up, so that its hand will come down on him: he is told where, and then it is fixed)
			if left > 0.6:
				_goal = h - to.normalized() * REACH
				_drift(dt, 3.4)
				_locked = false
			elif not _locked:
				_locked = true
				_lay_marks(act, left)
		elif act == "sweep":
			if left < 0.95 and not _locked:
				_locked = true
				spirit.marks.append({"what": "sweep", "x": spirit.base.x, "z": spirit.base.z, "r": WIDE["sweep"], "t": 0.0, "of": left})
			elif not _locked:
				_goal = h
				_drift(dt, 1.4)
		elif act == "throw" and left < 0.35 and not _locked:
			_locked = true
			# (a little ahead of him, the way he is going)
			spirit.aim = h
			spirit.marks.append({"what": "rock", "x": h.x, "z": h.z, "r": WIDE["rock"], "t": 0.0, "of": left + Spirit.FLIGHT})
		# TWO RUN TOGETHER: the next begun as this one's weight is still going
		if left < -0.62 and not _next_up.is_empty():
			_begin_move(_next_up.pop_front())
			return
		if left > -SETTLE[phase - 1]:
			return
		_gap -= dt
		if _gap > 0.0:
			return
	elif act == "hurt" and spirit.t < 0.45:
		return
	if act == "sink":
		return
	if mood == "under":
		_gap -= dt
		if _gap <= 0.0:
			mood = "fight"
			spirit.held = ""
			spirit.play("up")
			_gap = 1.0
		return
	if act in ["up", "rear", "spent", "pour", "death"]:
		return
	# (never still: it drifts after him, a little to one side)
	_goal = h - to.normalized() * 4.6 + Vector3(sin(t * 0.5), 0, cos(t * 0.37)) * 1.2
	_drift(dt, [0.9, 1.15, 1.35][phase - 1])
	if act == "" or act == "hurt":
		_gap -= dt
	if _gap > 0.0:
		return
	if phase >= 2 and _dive_in <= 0.0 and _busy() == 0:
		_dive(m, h)
		return
	if phase == 3 and _flood_in <= 0.0 and _busy() == 0:
		_flood_in = 15.0
		_struck_by = -1
		spirit.pour(1, true)
		_say_it("flood across")
		_gap = 0.4
		return
	if _busy() >= 2:
		return
	var d := to.length()
	var can: Array = []
	if d > 4.4:
		can.append("throw")
	if d < 7.4:
		can.append_array(["sweep", "slam", "slam"])
	else:
		can.append_array(["slam", "throw"])
	if phase == 3:
		can.append_array(["both", "both"])
	# (a flood coming: only what he can be out of the way of from where he is dry)
	if not spirit.series.is_empty():
		can = ["throw"] if spirit.series["run"] else ["slam"]
	can = can.filter(func(k): return k != _last)
	if can.is_empty():
		return
	var k: String = can[randi() % can.size()]
	_next_up = []
	if spirit.series.is_empty() and randf() < [0.35, 0.5, 0.6][phase - 1]:
		_next_up = ["sweep" if k != "sweep" else "slam"]
	_begin_move(k)


func _begin_move(k: String) -> void:
	_last = k
	_locked = false
	spirit.aim = Vector3.INF
	spirit.play(k)
	_gap = randf_range(WAIT[phase - 1][0], WAIT[phase - 1][1])
	_say_it(k)


func _say_it(k: String) -> void:
	told.append({"t": t, "move": k, "phase": phase})


func _lay_marks(act: String, left: float) -> void:
	var way := Vector3(sin(spirit.yaw), 0, cos(spirit.yaw))
	var side := Vector3(way.z, 0, -way.x)
	for o in ([0.0] if act == "slam" else [-1.75, 1.75]):
		var p: Vector3 = spirit.base + way * REACH + side * o
		spirit.marks.append({"what": act, "x": p.x, "z": p.z, "r": WIDE[act], "t": 0.0, "of": left})


## It goes down into its own whirl, and comes up elsewhere: behind him, or across the hall; what it leaves goes on turning.
func _dive(_m, h: Vector3) -> void:
	_dive_in = 11.0 if phase == 2 else 14.0
	spirit.play("sink")
	_say_it("dive")
	var was: Vector3 = spirit.base
	mood = "under"
	_gap = 1.75
	await spirit.get_tree().create_timer(0.75).timeout
	if spirit == null or not is_instance_valid(spirit) or _ends:
		return
	spirit.held = "under"
	spirit.eddies.append({"x": was.x, "z": was.z, "t": 0.0, "left": 6.0})
	var to := Vector3(-was.x, 0, -was.z)
	if to.length() < 1.2:
		to = (h - was)
	spirit.base = (to.normalized().rotated(Vector3.UP, randf_range(-0.9, 0.9)) * 2.9).limit_length(ROAM)
	_goal = spirit.base
	spirit.marks.append({"what": "up", "x": spirit.base.x, "z": spirit.base.z, "r": WIDE["up"], "t": 0.0, "of": 1.05})


## The whirl's rim drags him round and hurts a little; a small whirl pulls; the stones stand in his way.
func _shove(m, dt: float, hero, h: Vector3) -> void:
	_tick_t -= dt
	var push := Vector3.ZERO
	if not (spirit.act in ["pour", "spent"]) and mood != "under" and mood != "floods":
		var d := Vector3(h.x - spirit.base.x, 0, h.z - spirit.base.z)
		if d.length() < RIM:
			var o := d.normalized() if d.length() > 0.05 else Vector3(0, 0, 1)
			push += Vector3(o.z, 0, -o.x) * -2.6 + o * (3.4 if d.length() < RIM - 0.7 else 0.9)
			_sting(m, hero, "whirl")
	for e in spirit.eddies:
		var d := Vector3(e["x"] - h.x, 0, e["z"] - h.z)
		if d.length() < 2.9:
			push += d.normalized() * 2.0 + Vector3(d.z, 0, -d.x).normalized() * 0.8
			if d.length() < 0.9:
				_sting(m, hero, "eddy")
	for s in spirit.stones:
		var d := Vector2(h.x, h.z) - (s["at"] as Vector2)
		var r: float = minf(s["r"], 1.05) + 0.3
		if s["up"] and d.length() < r:
			var out := d.normalized() * (r - d.length())
			hero._slide(spirit.world_of(h + Vector3(out.x, 0, out.y)) - hero.world)
			h = spirit.room(hero.world)
	if push != Vector3.ZERO and hero.alive:
		hero._slide(spirit.world_of(h + push * dt) - hero.world)


func _sting(m, hero, what: String) -> void:
	if _tick_t <= 0.0 and open_to(hero):
		_tick_t = 0.6
		blow(m, hero, HITS[what], false)
		told.append({"t": t, "hit": what})


## A blow of it has come down at `at` (the spirit tells it): whoever stands there is struck and thrown.
func landed(what: String, at: Vector3) -> void:
	var m = _m()
	if m == null or m.dead:
		return
	var hero = m.mgr.hero
	var h: Vector3 = spirit.room(hero.world)
	var from: Vector3 = spirit.base if what in ["sweep", "up"] else at
	var where := at
	# (its marks are what he was told: the blow is where they are)
	for k in spirit.marks:
		if k["what"] == what and k["t"] > k["of"] - 0.2 and Vector2(k["x"] - at.x, k["z"] - at.z).length() < 3.0:
			where = Vector3(k["x"], 0, k["z"])
	if what == "sweep":
		where = spirit.base
	if Vector3(h.x - where.x, 0, h.z - where.z).length() > float(WIDE.get(what, 1.7)) + 0.15 or not open_to(hero):
		return
	_strike(m, hero, what, h - from, 2.4)


func _strike(m, hero, what: String, way: Vector3, far: float) -> void:
	way.y = 0.0
	var w: Vector2 = spirit.world_of(way.normalized()) - spirit.world_of(Vector3.ZERO)
	hero.knock(w if w.length() > 0.1 else Vector2(0.7, 0.7), far)
	var had: float = hero.life + hero.barrier
	blow(m, hero, HITS[what], false)
	var took: float = (had - hero.life - hero.barrier) / (hero.max_life + hero.max_barrier)
	told.append({"t": t, "hit": what, "share": took})
	if took > 0.1 and what in ["slam", "both", "sweep", "rock"]:
		_next_up = []
		_gap = maxf(_gap, BREATH)


## The flood's front is at `x`: once each, whoever it finds with no stone before him.
func flooded(x: float) -> void:
	var m = _m()
	if m == null or m.dead:
		return
	var hero = m.mgr.hero
	var i := int(spirit.series.get("i", 0))
	var h: Vector3 = spirit.room(hero.world)
	if _struck_by == i or h.x > x - 0.2 or h.x < x - 6.0 or spirit.dry_at(h) or not open_to(hero):
		return
	_struck_by = i
	_strike(m, hero, "flood", Vector3(1, 0, 0), 3.4)


## (monster.gd, what it drops made) WHAT IT LEAVES is seen a second after the last of what it held has fallen, on clear floor between
## those things (flood_spirit.gd `fallen_at`, `clear_near`).
func keep_drops(m, from: int) -> void:
	var L = m.mgr.loot
	var mine: Array = []
	for i in range(from, L._drops.size()):
		var d: Dictionary = L._drops[i]
		if str(d["kind"]) == "stone":
			continue
		d["held"] = true
		d["age"] = -99.0
		d["node"].visible = false
		mine.append(d)
	spirit.gives = mine


func died(_m) -> void:
	_ends = true
	if spirit == null:
		return
	spirit.marks = []
	spirit.eddies = []
	spirit.series = {}
	spirit.flood["h"] = 0.0
	spirit.alone = 0.0
	spirit._reach = {}
	spirit.held = ""
	spirit.quick = 1.0
	if spirit.canyon != null:
		spirit.canyon.pour = 1.0
	spirit.play("death")
