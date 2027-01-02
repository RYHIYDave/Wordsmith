## THE FLESHMANCER WITH ONE GREAT ARM, HIS RULES (flesh_onearm.gd ONE_ARM, off: he is flesh_fight_rules.gd's, to the dot). Everything there holds, acts, life, harm; what is new:
##   HE DOES NOT GLIDE. He stands, sets off, walks round by round, halts, turns an eighth at a time round the hand that stands: each a move of its own (flesh_onearm_moves.json), and his
##     place on the floor goes with its pictures, so that what is planted stays where it was put. Once under way the arm cannot be stopped: he halts only where it swings by.
##   THE SWING is his everyday blow (about half of all he does): level, all the way round him from behind his left; it pulls him round after it; staff and knee catch him, and he is up soon.
##   THE THROW is the rare great one: over the top, off his feet, and he lies flat behind his own hand in the crater for two seconds: that is the hero's moment. About five swings to one throw.
##   His other moves, the rib, the flesh taken, body to body, on the same one arm: the arm does each of them, and he goes after it.
##   ACT 2 begins on two arms of his dead, as it was (flesh_fight_rules.gd). One of them shaken off, the other is his CRUTCH: he goes on it, turns on it, and his blow is A LEAP off it, to where
##     the hero will be; and there he lies.
##   (His last act: flesh_onearm_staff.gd.)
extends "res://scripts/flesh_fight_rules.gd"

const OneArm := preload("res://scripts/flesh_onearm.gd")
const ArmFx := preload("res://scripts/flesh_onearm_fx.gd")

## (the moments of his moves, as they are painted: src/art/fleshmancer_onearm_moves.ts)
static var K: Dictionary = {}
## (how near he comes; from where his throw is thrown; how seldom)
const NEAR := 2.9
## (one who keeps far off gets the rib so often, seconds)
const RIB_FAR := 6.0
## (its rib comes down where the hero will be, and so far round that the floor bursts, tiles)
const LANDS := 1.2
## (so many swings to a throw; fewer where the hero stands off, or has struck him so many times since; the first of each act comes by then, seconds)
const SWINGS := 5
const SWINGS_LESS := 3
const STUNG := 3
const FIRST_BY := 6.0
const LATE := 8.0
const SURELY := 8.0
## (on his two hands: when he calls his ring, when he shakes the one hand off, seconds)
const RING_BY := 4.0
const SHAKES_BY := 8.0
## (on the one hand: so many leaps, then with the next one his dead rise in their ring where it comes down; so long his other hand walks before he leaps to where it is, seconds)
const LEAPS_TO_RING := 2
const HAND_HAS := 4.5
## (the swing goes from behind him, round by his left, to before his right: who stands between these it finds, radians)
const ROUND := [-2.9, 0.7]
## (how far the shade of a throw runs out from him, tiles)
const THROW_FAR := 5.6
## (a leap: how far before him its hand may come down, how far to a side)
const LEAPS := [3.3, 7.2, 1.0]
## (WHAT THE GAME ANSWERS WITH when the great arm finds the hero: held so many seconds, the screen kicked, he thrown so many tiles: docs/art/ATTACK_STANDARD.md 4.5; the harm is the old arm's)
const FORCE := {"swing": {"hold": 0.1, "kick": 6.0, "throw": 1.4}, "throw": {"hold": 0.12, "kick": 9.0, "throw": 1.6}, "leap": {"hold": 0.12, "kick": 9.0, "throw": 1.6}, "burst": {"hold": 0.1, "kick": 6.0, "throw": 1.3},
	"slam": {"hold": 0.12, "kick": 9.0, "throw": 1.6}, "flame": {"hold": 0.08, "kick": 5.0, "throw": 1.2}, "ribs": {"hold": 0.12, "kick": 8.0, "throw": 1.5}}
## (and when any of his other blows does: held so many seconds)
const HOLDS := {"slap": 0.1, "clench": 0.1, "crack": 0.05, "rib": 0.06, "hand": 0.04, "ring": 0.04}
## (whose harm each is: flesh_fight_rules.gd DMG)
const AS := {"swing": "arm", "throw": "arm", "leap": "slap", "burst": "burst", "slam": "slap", "flame": "clench", "ribs": "clench"}
## HE MAY KILL: the harm of his great blows alone, so much of his roll each (the swing, the claw and all the rest as they were: flesh_fight_rules.gd DMG); and no blow of his, whatever it is, takes more of
## the hero than MOST, life and barrier together (hero.gd asks `most_k`; anew.gd's own table does not hold him).
const FELLS := {"throw": 1.6, "leap": 1.6, "clench": 1.6, "slam": 1.6, "flame": 1.3, "ribs": 1.6}
const MOST := 0.29
func most_k() -> float:
	return MOST
## (his moves that are told a picture at a time here; the others are flesh_fight_rules.gd's)
const MINE := ["swing", "throw", "rib", "call", "takes", "reel", "sink", "burst", "onback", "leap", "falls"]
## (the last of them, for the checks)
static var last_force := {}

## What he is at: which move, how far in it (seconds), where its floor begins, the way of that floor (one of eight), which picture.
var gait := ""
var at_ := 0.0
var org := Vector2.ZERO
var w8 := Vector2(1, 1).normalized()
var pic := 0
var arm: Sprite2D = null
var blows := 0
var stung := 0
var thrown := false
## (how often the hero has struck at the hand he stands on, and when last)
var chopped := 0
var chopped_at := -9.0
## (a film's: what he is told to do next, in place of choosing: "" as he likes, "wait", "swing", "throw", "walk")
var bid := ""
var bid_way := Vector2.ZERO
## (a wall before him: the way he goes round it, for so many seconds)
var round_ := Vector2.ZERO
var round_for := 0.0
## (he is off somewhere else: that way; till then, seconds)
var off_with := Vector2.ZERO
var off_till := 0.0
var _raked := []
var _path: Array = []


## HIS SOUNDS: flesh4_<name>_<take>.mp3, his own on one arm (docs/audit/2026-12-25/sounds/flesh_arm/HOW.md); what has none yet is borrowed, softly.
const OWN := {"step": "plant", "turns": "turn", "arm_goes": "loose", "body_drops": "back"}
const SND2 := {"step": ["slam", -14.0, 0.55], "turns": ["step_carpet", -12.0, 0.6], "arm_goes": ["haymaker", -5.0, 0.55], "body_drops": ["slam", -15.0, 0.7]}
## (what is still to be made: till its file is there, this one; and what is not even here is silent till then)
const ELSE := {"leap_off": "over", "leap": "slap", "rib_bursts": "rib_lands", "topples": "arm_goes", "cut_off": "cut", "arm_lands": "topples", "grabs": "drag", "draws": "breath", "flame_up": "fire", "blows_back": "crush",
	"seam": "shakes", "robe": "body_drops", "flame": "fire", "knocks": "rib_down", "skulls_up": "rib_off", "skull_flies": "dead_blow", "skull_bursts": "body", "drives": "rib_down", "ribs_break": "ribs", "ribs_shut": "slap", "slams": "slap",
	"slides": "slips", "bones_fall": "thrown_lands", "staff_falls": "knocks"}


## (HIS SMALL SOUNDS GIVE WAY: the fingers dragged, a turn, the hand planted, his feet, how staff and knee catch him are not heard where so many of his have been in the last ten seconds; or he would be heard
## more than 1.2 times a second)
const SMALL := ["drag", "turns", "step", "feet", "catch", "body_drops"]
const ROOM := 9
## (many of his dead thrown at once: two of them are heard, and two as they come down)
const TWO := ["thrown_off", "thrown_lands"]
var _heard_at: Array = []
var _two := {}
func snd(id: String, take := 0) -> void:
	_heard_at = _heard_at.filter(func(t: float) -> bool: return _clock - t < 10.0)
	if id in SMALL and _heard_at.size() >= ROOM:
		return
	if id in TWO:
		_two[id] = _two.get(id, []).filter(func(t: float) -> bool: return _clock - t < 0.45)
		if _two[id].size() >= 2:
			return
		_two[id].append(_clock)
	_heard_at.append(_clock)
	var sfx = m_.mgr.sfx
	var own: String = "flesh4_" + str(OWN.get(id, id))
	if not sfx._takes_of(own).is_empty():
		if take > 0 and ResourceLoader.exists("res://assets/sound/%s_%d.mp3" % [own, take]):
			sfx.play_file("%s_%d" % [own, take], 0.0)
		else:
			sfx.play(own, 0.0)
		return
	if ELSE.has(id):
		snd(ELSE[id], take)
		return
	if not SND2.has(id) or not sfx._takes_of("flesh3_" + id).is_empty():
		if SND2.has(id) or SND.has(id) or not sfx._takes_of("flesh3_" + id).is_empty():
			super(id, take)
		return
	var was = sfx.last_player
	sfx.play(SND2[id][0], SND2[id][1])
	if sfx.last_player != null and sfx.last_player != was and sfx.last_player.playing:
		sfx.last_player.pitch_scale = float(SND2[id][2]) * randf_range(0.95, 1.05)


func begun(m) -> void:
	super(m)
	if K.is_empty():
		K = OneArm.told()["moments"]


## (one who keeps off gets the rib first; through the floor he goes later)
func _lay(m) -> void:
	super(m)
	great["rib"] = 1.4
	great["body"] = 5.0


func _new_fx(m):
	var f = ArmFx.new(m.mgr.perils)
	f.place = m.mgr.main.prison_anew if m.mgr.main != null else null
	return f


## He goes about on one arm: all of his first act, and his second once a hand is off.
func on_one() -> bool:
	return phase <= 1 or phase == 2 and one


## (what is painted with him: his shade, the light of his own fire)
func own_shade() -> bool:
	return true


## (nor the soft round shade the game lays under every figure: shadows.gd)
func lit_by_place() -> bool:
	return true


func own_light(_want: Color) -> Color:
	return Color.WHITE


func stand_list() -> String:
	return "idle" if phase <= 1 else super()


func walk_list() -> String:
	return "walk" if phase <= 1 else super()


func next_lists() -> Array:
	if phase <= 1:
		return ["idle", "off", "walk", "halt", "swing", "throw"] + (["sink"] if great.get("body", 9.0) < 1.5 else []) + (["rib"] if great.get("rib", 9.0) < 2.0 else []) + (["takes", "reel"] if great.get("takes", 9.0) < 2.0 else []) + (["puts"] if m_ != null and (m_.life < m_.max_life * 0.76 or bodies.is_empty()) else [])
	if phase == 2:
		return ["idle1", "walk1", "leap", "falls1"] if one else ["idle2", "walk2", "slapL", "slapR"] + (["shakes"] if great.get("shakes", 9.0) < 3.0 else [])
	return []


func _quarter(m) -> void:
	if not on_one():
		super(m)


func way(m) -> Vector2:
	return w8 if gait != "" and m._list == gait else super(m)


# --- HIS MOVES, A PICTURE AT A TIME ---------------------------------------------------------------------------------------------------------------------------------------

func _picture(M: Dictionary, t: float) -> int:
	var T: Array = M["times"]
	var lo := 0
	var hi := T.size() - 1
	while lo < hi:
		var mid := (lo + hi + 1) / 2
		if float(T[mid]) <= t + 0.0005:
			lo = mid
		else:
			hi = mid - 1
	return lo


## Begin a move `at` so many seconds in, looking `f`: its floor is laid so that he is where he is.
func play(m, list: String, at := 0.0, f := Vector2.ZERO) -> void:
	var M := OneArm.move(list)
	gait = list
	at_ = at
	_balked = 0.0
	if f != Vector2.ZERO:
		w8 = Vector2.from_angle(roundf(f.angle() / (PI / 4.0)) * PI / 4.0)
	m.face = w8
	pic = _picture(M, at)
	var r: Array = M["root"][pic]
	org = m.world - w8 * float(r[0]) - left(w8) * float(r[1])
	m._set_list(list, true)
	_shows(m)


## What he stands as, and what he turns by.
func _rest(m, late := 0.0, f := Vector2.ZERO) -> void:
	play(m, stand_list(), late, f)


## A place on the floor of the move he is in.
func on_floor(x: float, y: float) -> Vector2:
	return org + w8 * x + left(w8) * y


## The picture of this moment, and his place with it: his place goes only as his pictures do, so that nothing planted slides.
func _shows(m) -> void:
	var M := OneArm.move(gait)
	pic = _picture(M, at_)
	var r: Array = M["root"][pic]
	var to := on_floor(float(r[0]), float(r[1]))
	if to != m.world:
		var was: Vector2 = m.world
		m.world = _held(m, to)
		_balked = 0.0 if m.world.distance_to(to) < 0.5 * was.distance_to(to) else _balked + was.distance_to(to)
		org += m.world - to
	m.face = w8
	_put_at = m.world
	if m._list != gait:
		m._set_list(gait, true)
	m._anim_t = (pic + 0.5) / float(m.art.fps(gait))


## WHAT STANDS THERE HOLDS HIM, and his floor stays with him: he goes along it as far as that brings him on (by a spool's corner he would tread on the spot for ever). Where he has come a hair into something,
## he goes out of it by the shortest way, never deeper: or he would walk on through the wall.
## (`_balked`: how far he would have come by now if it did not; then that way of the eight is shut to him for a while)
var _balked := 0.0
var _shut := Vector2.ZERO
var _shut_till := -9.0
func _held(m, to: Vector2) -> Vector2:
	if m.mgr.clear(to.x, to.y, 0.42):
		return to
	var p: Vector2 = m.world
	if m.mgr.clear(p.x, p.y, 0.42):
		if m.mgr.clear(to.x, p.y, 0.42):
			return Vector2(to.x, p.y)
		return Vector2(p.x, to.y) if m.mgr.clear(p.x, to.y, 0.42) else p
	for far in [0.06, 0.12, 0.2, 0.3, 0.45, 0.65, 0.9, 1.2, 1.6, 2.1]:
		var best := Vector2.INF
		for i in 16:
			var q := p + Vector2.from_angle(i * PI / 8.0) * float(far)
			if m.mgr.clear(q.x, q.y, 0.42) and (best == Vector2.INF or q.distance_to(to) < best.distance_to(to)):
				best = q
		if best != Vector2.INF:
			return p.move_toward(best, 0.12)
	return to


## (set down somewhere else by another hand than his rules': there he is, and his floor with him)
var _put_at := Vector2.INF
func _moved(m) -> bool:
	return gait != "" and _put_at != Vector2.INF and m.world.distance_to(_put_at) > 0.6


## Where the great hand is: on the floor, and how high (tiles).
func hand_at(i := -1) -> Vector3:
	var h: Array = OneArm.move(gait)["hand"][pic if i < 0 else i]
	var p := on_floor(float(h[0]), float(h[1]))
	return Vector3(p.x, p.y, float(h[2]))


## One thing done: what comes of it.
func _after(m, hero) -> void:
	var M := OneArm.move(gait)
	var r: Array = M["root"].back()
	var late := maxf(0.0, at_ - float(M["long"]))
	var to := on_floor(float(r[0]), float(r[1]))
	if m.mgr.clear(to.x, to.y, 0.42):
		m.world = to
	var f := w8.rotated(-deg_to_rad(float(r[2])))
	if gait == "off":
		play(m, "walk", float(K["SETS_OFF"]["into"]) + late, f)
		return
	_rest(m, minf(late, 0.5), f)
	if hero != null and act == null:
		_stands(m, hero)


func _done(m, wait := 0.3) -> void:
	if not on_one():
		gait = ""
		super(m, wait)
		return
	act = null
	m.state = "chase"
	m._cd = wait
	_rest(m, 0.0, w8 if gait != "" else m.face)


## HE GOES ABOUT with one arm.
func _about(m, dt: float, hero) -> void:
	if not on_one():
		gait = ""
		super(m, dt, hero)
		return
	# (the last pictures of his entrance are still his: he goes about once he has those of his fight, a picture or two later)
	if str(m.art.name).ends_with("_entrance"):
		return
	bodyless = bodyless + dt if bodies.is_empty() else 0.0
	round_for = maxf(0.0, round_for - dt)
	m._cd -= dt * float(m.frenzy())
	var d: float = hero.world.distance_to(m.world)
	var sees: bool = hero.alive and m.sees_hero(hero)
	far_for = far_for + dt if sees and d > FAR else (0.0 if d < FAR - 0.8 else far_for)
	if gait == "" or m._list != gait or _moved(m) or not gait in ["idle", "walk", "off", "halt", "turnL", "turnR", "idle1", "walk1", "turn1L", "turn1R"] or (phase == 2) != gait.contains("1"):
		_rest(m, 0.0, m.face)
	var M := OneArm.move(gait)
	var t0 := at_
	at_ += dt * float(m.rage()) * float(m.slow())
	if gait == "walk":
		var out: float = K["WALKS"]["swings"]
		if t0 < out and at_ >= out and _stops(m, hero):
			play(m, "halt", at_ - out, w8)
		elif at_ >= float(M["long"]):
			at_ -= float(M["long"])
			org += w8 * float(M["on"])
	elif gait == "walk1":
		if at_ >= float(M["long"]):
			at_ -= float(M["long"])
			org += w8 * float(M["on"])
			# (every round of it ends as he crouches: there he may do anything else)
			if _stops(m, hero):
				m.world = _held(m, org)
				_rest(m, 0.0, w8)
				_stands(m, hero)
	elif gait in ["idle", "idle1"]:
		at_ = fposmod(at_, float(M["long"]))
		_stands(m, hero)
	elif at_ >= float(M["long"]):
		_after(m, hero)
	if act == null:
		_shows(m)
		_treads(m, t0)


## The floor feels every step of it.
func _treads(m, t0: float) -> void:
	var at := func(T: float) -> bool: return t0 < T and at_ >= T or gait == "walk" and at_ < t0 and at_ >= T
	match gait:
		"walk":
			if at.call(0.0) and at_ < 0.2:
				_hand_lands(m, 0.8)
			if at.call(float(K["WALKS"]["feet"])):
				_feet_land(m)
			_rakes(m, at_ > 0.62 and at_ < 0.92)
		"off":
			if at.call(0.52):
				_feet_land(m)
		"halt":
			if at.call(0.17):
				_hand_lands(m, 0.7)
		"turnL", "turnR":
			_rakes(m, at_ > 0.05 and at_ < 0.36, false)
		"walk1":
			if at.call(0.0) and at_ < 0.2:
				_hand_lands(m, 0.8)
			if at.call(float(K["HOPS"]["feet"])):
				_feet_land(m)
			_rakes(m, at_ > 0.98 and at_ < 1.1)
		"turn1L", "turn1R":
			if at.call(0.32):
				_feet_land(m)


## (the way he goes, on the picture, radians on the floor's ellipse)
func _ahead() -> float:
	var o := Iso.to_screen(w8.x, w8.y)
	return atan2(o.y * 2.0, o.x)


## (what flies up round the great hand is laid behind it and behind him, wherever he comes to lie: nothing hides them)
func _behind(m, p: Vector2) -> float:
	return minf(0.0, m.world.x + m.world.y - p.x - p.y) - 0.6


func _hand_lands(m, k: float, heard := true) -> void:
	var h := hand_at()
	var p := Vector2(h.x, h.y)
	fx.press(p, 50.0, 0.9)
	fx.burst(p, 92.0, 40.0, k, _behind(m, p), _ahead(), 1.15)
	fx.bits(p, 8, 44.0, 20.0, _behind(m, p))
	hero_.kick(1.6)
	if heard:
		snd("step")


func _feet_land(m) -> void:
	fx.burst(m.world + w8 * 0.2, 50.0, 20.0, 0.5, -1.2, _ahead(), 1.4)
	hero_.kick(0.8)
	if gait in ["walk", "walk1"]:
		snd("feet")


## The fingers dragged over the stones: each its own furrow, begun and ended where it likes.
func _rakes(_m, on: bool, heard := true) -> void:
	if not on:
		if not _raked.is_empty():
			_raked[0]["open"] = false
		_raked = []
		return
	var h := hand_at()
	var c := Iso.to_screen(h.x, h.y)
	if _raked.is_empty():
		_raked = [fx.rake_begins(), c, 0.0]
		if heard and _clock - _dragged > 3.0:
			_dragged = _clock
			snd("drag")
		return
	var way_: Vector2 = c - _raked[1]
	if way_.length() < 6.0:
		return
	_raked[1] = c
	_raked[2] = float(_raked[2]) + way_.length()
	# (they lie side by side across the way it goes, on the floor: flatter toward us and away)
	var s := Vector2(way_.y * 2.0, -way_.x).normalized() * Vector2(1.0, 0.5)
	for i in 4:
		var sd: float = float(_raked[0]["sd"]) + i * 3.7
		if float(_raked[2]) < 26.0 * ArmFx.h1(sd, 1.0) or float(_raked[2]) > 62.0 + 90.0 * ArmFx.h1(sd, 2.0):
			continue
		fx.rake(_raked[0], i, c + s * ([13.0, 5.0, -4.0, -12.0][i] + 3.0 * (ArmFx.h1(sd, 3.0) - 0.5)) * 1.25 + way_.normalized() * 7.0 * (ArmFx.h1(sd, 4.0) - 0.5), way_)


## Shall he halt as the arm swings by? Where the hero is near enough, or no longer before him; or there is something else he will do.
func _stops(m, hero) -> bool:
	if bid == "walk":
		return false
	if not hero.alive or bid == "wait":
		return true
	# (something holds him: he treads against it no longer, and goes another way)
	if _balked > 0.3:
		_shut = w8
		_shut_till = _clock + 3.0
		round_for = 0.0
		off_with = Vector2.ZERO
		return true
	# (he comes to stand 1.2 tiles on)
	var on: float = 1.7 if phase == 2 else 0.7
	if off_with != Vector2.ZERO:
		# (one round of it: nearly six tiles)
		off_with = Vector2.ZERO
		return false
	if round_for > 0.0 and w8.dot(round_) > 0.9:
		return not m.mgr.clear(m.world.x + w8.x * (on + 1.9), m.world.y + w8.y * (on + 1.9), 0.5)
	var to: Vector2 = hero.world - (m.world + w8 * on)
	var near: float = LEAPS[1] - 1.2 if phase == 2 else NEAR + 0.3
	return to.length() < near or absf(w8.angle_to(to)) > 0.6 or not m.mgr.clear(m.world.x + w8.x * (on + 1.9), m.world.y + w8.y * (on + 1.9), 0.5) or bid == "" and (_far_off(m, hero) != "" or phase <= 1 and not thrown and in_act > SURELY and _throw_due())


## AFTER EVERY SECOND OR THIRD ATTACK HE IS SOMEWHERE ELSE: down through one of his dead; or he hauls himself off over the floor, back toward the middle of his hall: which way, and how far.
func _off_with(m, hero) -> Vector2:
	var best := Vector2.ZERO
	var v := -INF
	for i in 8:
		var w := Vector2.from_angle(i * PI / 4.0)
		var far := 0.0
		while far < 5.8 and m.mgr.clear(m.world.x + w.x * (far + 0.6), m.world.y + w.y * (far + 0.6), 0.5):
			far += 0.6
		if far < 5.4:
			continue
		var p: Vector2 = m.world + w * 5.0
		# (not over the hero, nor as many turns as he has)
		if absf(w8.angle_to(w)) > 1.7:
			continue
		var k: float = -0.8 * p.distance_to(hall) - 0.9 * absf(w8.angle_to(w)) - (1.5 if w.dot((hero.world - m.world).normalized()) > 0.8 else 0.0) + 0.8 * randf()
		if k > v:
			v = k
			best = w
	return best if v > -5.6 else Vector2.ZERO


## THE WAY HE GOES to come at the hero: straight at him where the floor is open that way; else the open way of the eight that brings him round soonest, and that for two rounds of his walk.
func _way_there(m, hero, to: Vector2) -> Vector2:
	var step_: float = 2.6 if phase == 2 else 1.6
	# (by a hair less than he stands by: or, close along a spool, every way of his would be shut to him)
	var open := func(w: Vector2) -> bool: return not (_clock < _shut_till and w.dot(_shut) > 0.9) and m.mgr.clear(m.world.x + w.x * step_, m.world.y + w.y * step_, 0.41) and m.mgr.clear(m.world.x + w.x * step_ * 0.5, m.world.y + w.y * step_ * 0.5, 0.41)
	if round_for > 0.0 and open.call(round_):
		return round_
	round_for = 0.0
	var on := Vector2.from_angle(roundf(to.angle() / (PI / 4.0)) * PI / 4.0)
	# (he sees over a spool or a table's edge, but does not walk over it: only where the whole of the way is bare)
	if m.sees_hero(hero) and open.call(on) and _goes_there(m, hero.world):
		return on
	var flow: Vector2 = m.mgr.flow_dir(m.world)
	if flow == Vector2.ZERO:
		flow = to.normalized()
	var best := Vector2.ZERO
	var v := -INF
	for i in 8:
		var w := Vector2.from_angle(i * PI / 4.0)
		var k := w.dot(flow) + 0.35 * w.dot(to.normalized()) + 0.15 * w.dot(w8)
		if k > v and open.call(w):
			v = k
			best = w
	if best != Vector2.ZERO:
		round_ = best
		round_for = 2.8
	return best


func _goes_there(m, p: Vector2) -> bool:
	var o: Vector2 = p - m.world
	var a := o.normalized()
	var far := 0.5
	while far < o.length() - 1.0:
		if not m.mgr.clear(m.world.x + a.x * far, m.world.y + a.y * far, 0.4):
			return false
		far += 0.5
	return true


## What he sees of a place from where he stands: how far before him, how far to his left.
func seen(p: Vector2) -> Vector2:
	return Vector2((p - org).dot(w8), (p - org).dot(left(w8)))


## THE HERO KEEPS FAR OFF (or, wherever he is, nothing has come of it for a while): what he has against that now, and "" if nothing: his rib; one of his dead as a door, near the hero; the throw, if it reaches.
func _far_off(m, hero) -> String:
	if phase > 1 or far_for < 0.8 and not _idles() or not hero.alive:
		return ""
	if great["rib"] <= 0.0 and not _rib_out() and _flies_there(m, hero.world):
		return "rib"
	if (great["body"] <= 0.0 or _idles()) and not _door(m, hero, true).is_empty():
		return "sink"
	return ""


## (nothing stands between him and there that a rib would stop at: else he goes on toward the hero, and does not throw it at the same spool again and again)
func _flies_there(m, p: Vector2) -> bool:
	var o: Vector2 = p - m.world
	var a := o.normalized()
	var far := 1.0
	while far < o.length() - 0.8:
		if not m.mgr.clear(m.world.x + a.x * far, m.world.y + a.y * far, 0.2):
			return false
		far += 0.25
	return true


## (one of his ribs is out there: a broken one is no more to him)
func _rib_out() -> bool:
	return ribs.any(func(r): return r["state"] != "broken")


## One of his dead that would do as a door: `near`: as near the hero as may be; else a few tiles off him. (Four and a half seconds, and nothing done: whichever there is.)
var _acted := 0.0
func _idles(by := 4.5) -> bool:
	return _clock - _acted > by


func _door(m, hero, near: bool) -> Dictionary:
	var pick := {}
	var v := -INF
	if _idles():
		for b in bodies:
			if b["up"] < 0.0 and b["at"].distance_to(m.world) > 2.5 and -b["at"].distance_to(hero.world) > v:
				v = -b["at"].distance_to(hero.world)
				pick = b
		return pick
	for b in bodies:
		var d: float = b["at"].distance_to(hero.world)
		if b["up"] >= 0.0 or d < (0.0 if near else 2.2) or d > (5.4 if near else 7.6) or b["at"].distance_to(m.world) < 2.5:
			continue
		# (where the arm he comes out with falls on the hero)
		var k := -absf(d - (2.4 if near else 2.9)) + randf()
		if k > v:
			v = k
			pick = b
	return pick


## (the first of an act, or one long due: it comes wherever before him the hero stands)
func _throw_due() -> bool:
	return bid == "" and great.get("throw", 0.0) <= 0.0 and (not thrown and in_act > FIRST_BY or blows >= SWINGS + 1)


## Is it time for the great one? The first of an act soon; then after five of the others; sooner where the hero stands off, or has struck him again and again.
func _throws_now(d: float) -> bool:
	if bid != "":
		return bid == "throw"
	if great.get("throw", 0.0) > 0.0:
		return false
	return not thrown and in_act > FIRST_BY or blows >= SWINGS or blows >= SWINGS_LESS and (d > 3.0 and d < 5.6 or stung >= STUNG)


## HE TURNS an eighth, round the hand that stands. (Who stands by that hand is never before him, however often he turns: after three of them he strikes at him as he is, or goes off.)
var turns_ := 0
var _turned := -9.0
var _dragged := -9.0
func _turn_by(m, by: int) -> void:
	turns_ += 1
	play(m, ("turn%sR" if by > 0 else "turn%sL") % ("1" if phase == 2 else ""), 0.0, w8.rotated(by * PI / 4.0))
	# (heard now and then, not each time, and not right on top of the fingers dragged home)
	if _clock - _turned > 3.3 and _clock - _dragged > 0.8:
		_turned = _clock
		snd("turns")


## (since when he is about his rib or his food; till when he lets it be)
var _errand := -1.0
var _errand_off := -1.0

## HE STANDS: a blow, a turn, a step, or he waits.
func _stands(m, hero) -> void:
	if not hero.alive or bid == "wait":
		return
	var to: Vector2 = hero.world + hv * 0.25 - m.world
	var d := to.length()
	if bid == "turn" and bid_way != Vector2.ZERO:
		to = bid_way
	if off_with != Vector2.ZERO and phase <= 1:
		if _clock > off_till or bid != "" or _idles() or not m.mgr.clear(m.world.x + off_with.x * 3.0, m.world.y + off_with.y * 3.0, 0.45):
			off_with = Vector2.ZERO
		else:
			var by: int = clampi(roundi(w8.angle_to(off_with) / (PI / 4.0)), -1, 1)
			if by != 0:
				_turn_by(m, by)
			else:
				turns_ = 0
				play(m, "off", 0.0, w8)
			return
	# (his rib out there: he turns to it, and calls it home; the flesh of one of his dead the same)
	var home := ribs.filter(func(r): return r["state"] == "stands" and float(r["t"]) > 3.4) if _clock > _errand_off else []
	# (no errands where nothing has come of it for a while)
	var food := {} if not home.is_empty() or _clock < _errand_off or _idles(3.0) else _hungry(m)
	if not home.is_empty() or not food.is_empty():
		to = (home[0]["at"] if food.is_empty() else food["at"]) - m.world
		# (that has a second and a half; then the hero is more to him than that)
		if _errand < 0.0:
			_errand = _clock
		elif _clock - _errand > 1.5:
			_errand = -1.0
			_errand_off = _clock + 5.0
			turns_ = 0
			home = []
			food = {}
			to = hero.world + hv * 0.25 - m.world
	else:
		_errand = -1.0
	var turn: int = clampi(roundi(w8.angle_to(to) / (PI / 4.0)), -1, 1)
	var sees: bool = m.sees_hero(hero)
	# (nothing to be done from here: he goes, straight at him or round what is in his way)
	var goes := false
	if home.is_empty() and food.is_empty() and bid in ["", "swing", "throw", "leap"]:
		goes = d > LEAPS[1] - 0.8 or not sees if phase == 2 else d > NEAR + (1.3 if bid == "throw" or bid == "" and _throws_now(4.0) else 0.0) or not sees
	# (his first throw is due: he does not set off again before it)
	if goes and bid == "" and phase <= 1 and not thrown and in_act > SURELY and _throw_due():
		goes = false
	# (the rib comes to his hand from wherever it is; the cords run from it, before him or beside him)
	if m._cd <= 0.0 and (not home.is_empty() or not food.is_empty()) and (food.is_empty() or absf(w8.angle_to(to)) < 1.2):
		if food.is_empty():
			_do(m, "call", {"at": home[0]["at"], "rib": home[0]})
		else:
			row = 0
			since += 1
			great["takes"] = GREAT
			_do(m, "takes", {"b": food})
		return
	if m._cd <= 0.0 and (sees or _idles(6.0)) and home.is_empty() and food.is_empty():
		if phase == 2:
			if _leaps(m, hero, turn):
				return
			goes = goes or _clock - _short < 0.1
			# (one who has kept off for a while, or nothing has come of it: he goes round no more, but turns to him and leaps as far as it goes)
			if goes and bid == "" and (_idles() or d < LEAPS[1] + 4.8 and far_for > 2.5 and _clock - _short > 3.0):
				goes = false
		elif bid == "" and not (not thrown and _throw_due() and (d < 5.0 or in_act > SURELY - 1.0)) and _greater(m, hero, to, d, turn):
			return
		elif bid in ["", "swing", "throw"]:
			var s := seen(hero.world + hv * 0.35)
			if _throws_now(d) and s.x > 1.2 and s.x < 5.5 and absf(s.y) < (0.95 if s.x > 3.2 else 0.6) or _throw_due() and turn == 0 and d < 5.4:
				_do(m, "throw")
				return
			var a := w8.angle_to(to)
			var late: bool = not thrown and in_act > LATE
			# (the first of an act comes within its first twelve seconds, whatever the hero does: who dances round him at arm's length is never before him, who keeps far off never in its reach; then it comes
			# down where he looks after two turns to him, and he lies there all the same: that is what the hero is to learn)
			if bid == "" and _throw_due() and not thrown and in_act > SURELY and (turn == 0 or turns_ >= 2):
				_do(m, "throw")
				return
			if _throw_due() and turn != 0 and turns_ < (5 if late else 2) and (late or absf(a) < 1.9):
				# (he turns to him first; one who is behind him gets the swing; but the first of an act comes within twelve seconds, wherever he stands)
				_turn_by(m, turn)
				return
			if bid != "throw" and d < 3.5 and a > ROUND[0] and a < ROUND[1]:
				_do(m, "swing")
				return
			if d < 3.5 and turns_ < 3:
				# (out of its way: he turns by the shorter way into it)
				a = fposmod(a, TAU)
				_turn_by(m, 1 if ceilf((a - ROUND[1]) / (PI / 4.0)) <= ceilf((TAU + ROUND[0] - a) / (PI / 4.0)) else -1)
				return
	# (his rib is about to have grown again: he does not set off after one who keeps away, but turns to him and stands)
	# (and where nothing has come of it for a while he turns to him as well, however near he is)
	if goes and phase <= 1 and bid == "" and sees and (d > FAR and d < 9.0 or _idles()) and great["rib"] < 1.0 and not _rib_out() and _flies_there(m, hero.world):
		goes = false
	if goes:
		var w := _way_there(m, hero, to)
		if w == Vector2.ZERO:
			goes = false
		else:
			turn = clampi(roundi(w8.angle_to(w) / (PI / 4.0)), -1, 1)
	if turn != 0:
		# (a positive angle is to his right: the screen's y runs down)
		if turns_ >= 4 and phase <= 1 and bid == "" and not _idles(3.0):
			turns_ = 0
			off_with = _off_with(m, hero)
			off_till = _clock + 3.0
		_turn_by(m, turn)
		return
	if bid == "turn" or not goes:
		return
	play(m, "walk1" if phase == 2 else "off", 0.13 if phase == 2 else 0.0, w8)


## HIS GREATER MOVES of the first act: true if he has begun one.
func _greater(m, hero, to: Vector2, d: float, turn: int) -> bool:
	var far := _far_off(m, hero)
	if far == "sink" or far == "" and since >= 2 and great["body"] <= 0.0:
		var b := _door(m, hero, far == "sink")
		if not b.is_empty():
			since = 0
			great["body"] = 7.0 if far == "" else 5.0
			_do(m, "sink", {"b": b})
			return true
	if far == "" and since >= 3 and thrown and d < 3.6:
		since = 0
		off_with = _off_with(m, hero)
		off_till = _clock + 3.0
		if off_with != Vector2.ZERO:
			_note("goes off")
			_stands(m, hero)
			return true
	# (it goes where he looks, or a little to a side of that)
	if turn != 0 and (far != "rib" or absf(w8.angle_to(to)) > 0.66):
		return false
	if great["rib"] <= 0.0 and not _rib_out() and (far == "rib" or row >= 2 and d > 1.6 and (thrown or in_act < 3.5) and _flies_there(m, hero.world)):
		row = 0
		since += 1
		great["rib"] = GREAT if far == "" else RIB_FAR
		_do(m, "rib")
		return true
	return false


## He goes for the flesh of one of his dead, wherever it lies; he turns to it first; and the one he has chosen it stays, though he turns nearer another.
var _food := {}
var _food_t := 0.0
func _hungry(m) -> Dictionary:
	if phase > 1 or bid != "" or row < 1 or great["takes"] > 0.0 or _opened == "takes" or _rib_out() or not thrown or not (fat < 0.75 or raised_by(m) < 2):
		_food = {}
		return {}
	if _food.is_empty() or not bodies.has(_food) or _food["up"] >= 0.0:
		_food = _nearest_body(m.world, 7.0, 2.2)
		_food_t = _clock
		# (one that lies behind him is too far to turn)
		if not _food.is_empty() and absf(w8.angle_to(_food["at"] - m.world)) > 1.9:
			_food = {}
	if not _food.is_empty() and (_clock - _food_t > 4.0 or _food["at"].distance_to(m.world) < 1.6):
		_food = {}
		great["takes"] = 5.0
	return _food


var _short := -9.0
## (his leaps since his dead rose, or since he fell; since when his other hand walks)
var leapt := 0
var _walks_since := -99.0
## ITS BLOW IS A LEAP: true if he has begun it. The hand comes down where the hero will be.
func _leaps(m, hero, turn: int) -> bool:
	if turn != 0 or bid not in ["", "throw", "leap"]:
		return false
	var s := seen(hero.world + hv * 0.55)
	# (one who has kept off for a while: as far as it goes, and he is five to seven tiles nearer)
	# (while his dead close their ring he does not come down on them: he turns to the hero, and lets them)
	if bid == "" and not ring.is_empty() and ring["open"] < 0.0:
		return false
	var long_ := far_for > 2.5 or _idles()
	if s.x < 0.4 or s.x > LEAPS[1] + (20.0 if _idles() else (5.0 if long_ else 0.4)) or absf(s.y) > (maxf(2.6, 0.5 * s.x) if long_ else 2.6):
		return false
	var aim := Vector2(clampf(s.x, LEAPS[0], LEAPS[1]), clampf(s.y, -LEAPS[2], LEAPS[2]))
	# (what stands between them would have him come down short: then he goes round it first; but not for ever)
	if bid == "" and not _idles() and float(_leap_by(m, aim)[1]) > 1.4:
		_short = _clock
		return false
	var walks: bool = hand_ != null and is_instance_valid(hand_)
	if bid == "" and walks and _clock - _walks_since < HAND_HAS and hand_.world.distance_to(on_floor(aim.x, aim.y)) < 2.2:
		return false
	far_for = 0.0
	_do(m, "leap", {"aim": aim, "rises": bid == "" and leapt >= LEAPS_TO_RING and not walks and ring.is_empty() and great.get("ring", 0.0) <= 0.0})
	return true


# --- HIS MOVES BEGUN -----------------------------------------------------------------------------------------------------------------------------------------------------------------

func _do(m, id: String, more := {}) -> void:
	if id == "reel" and _again:
		_again = false
		_opened = ""
		var b := _door(m, hero_, true)
		if b.is_empty():
			# (no door near: he tears out the next one at once)
			preload("res://scripts/boss_voices.gd").cry(m, "hurt")
			great["throw"] = 0.0
			great["rib"] = minf(great["rib"], 0.6)
			return
		great["body"] = 5.0
		since = 0
		id = "sink"
		more = {"b": b}
	if id in ["reel", "onback", "falls", "throw", "takes", "leap"]:
		_opened = id
	if id == "puts":
		_flies(0.0, true)
	if not id in MINE or id == "falls" and not one:
		gait = ""
		fx.sign_off()
		super(m, id, more)
		if id == "falls":
			fell_at = _clock
		elif id == "shakes":
			act["long"] = HAND_GOES + float(K["DROPS"]["long"])
		return
	var list := id
	if id == "falls":
		list = "falls1"
	elif id == "reel" and (act == null or act["id"] != "takes"):
		list = "reelS"
	turns_ = 0
	act = {"id": id, "i": -1, "t": 0.0, "long": float(OneArm.move("reel" if id == "reel" else list)["long"]), "list": list}
	act.merge(more)
	m.state = "act"
	m.mgr.used[id] = m.mgr.used.get(id, 0) + 1
	_note(id)
	match id:
		"throw":
			blows = 0
			stung = 0
			thrown = true
			great["throw"] = 9.0
		"swing", "leap":
			blows += 1
			row += 1
			since += 1
	fx.sign_off()
	if id == "falls":
		fell_at = _clock
	leapt = leapt + 1 if id == "leap" else 0
	play(m, list, 0.0, m.face if id in ["burst", "onback"] else w8)
	if id == "burst":
		_topples_at(m, hero_)
	match id:
		"swing", "throw":
			_path = _struck_by(id)
			_warn(_sign_of(_path), 0.1, K["SWING"]["hit"] if id == "swing" else K["THROW"]["hit"], 1.0 if id == "swing" else 1.45, 0.7)
			snd("flags")
		"leap":
			_aims(m)
			_path = _struck_by(id)
			_warn(_sign_of(_path), 0.12, K["LEAP"]["hit"], 1.45, 0.75)
			snd("flags")


## HE COMES OUT OF THE FLOOR so that the arm, as it topples, falls where the hero will be then: that one of his eight ways, and up to half a tile to a side in the hole.
func _topples_at(m, hero) -> void:
	var c: Vector2 = m.world
	act["c"] = c
	if hero == null or not hero.alive:
		return
	var to: Vector2 = hero.world + hv * (float(K["BURST"]["falls"]) - 0.12)
	var best := w8
	var v := INF
	for i in 8:
		play(m, "burst", 0.0, Vector2.from_angle(i * PI / 4.0))
		var u := _under(to, _struck_by("burst")[0], true)
		if u < v:
			v = u
			best = w8
	play(m, "burst", 0.0, best)
	var P: Array = _struck_by("burst")[0]
	var o := (to - Geometry2D.get_closest_point_to_segment(to, P[1], P[2])).limit_length(0.5)
	if m.mgr.clear(c.x + o.x, c.y + o.y, 0.45):
		m.world = c + o
	play(m, "burst", 0.0, best)


## THE SIGN: the stones a blow will strike, from when on, when it strikes, how high they stand for it; `keep`: how long after it is over.
var _warned := {}
func _warn(L: Array, from: float, hit: float, strong: float, keep: float) -> void:
	if hero_ != null and L.any(func(q): return Vector2(q[0] + 0.5, q[1] + 0.5).distance_to(hero_.world * 2.0) < 2.4):
		_came = _clock + maxf(0.0, hit - (0.0 if act == null else float(act["t"])))
	fx.sign_on(L, strong)
	_warned = {"t": 0.0 if act == null else float(act["t"]), "from": from, "hit": hit, "ends": hit + keep, "slow": strong > 1.2}


## (how far it has run, how hot it is: its clock is that of what he was at as it began, and goes on when that is over)
func _warns(dt: float) -> void:
	if fx.sign_.is_empty() or _warned.is_empty():
		return
	_warned["t"] = float(_warned["t"]) + dt
	var t: float = _warned["t"]
	var a: float = _warned["from"]
	var hit: float = _warned["hit"]
	fx.sign_t = t
	fx.sign_run = 1.25 * smoothstep(a, a + 0.66 * (hit - a), t)
	fx.sign_hot = pow(clampf((t - a - 0.04) / maxf(0.05, hit - a - 0.06), 0.0, 1.0), 0.7 if _warned["slow"] else 1.0)
	if t > float(_warned["ends"]):
		fx.sign_off()


## Its stones along a line: from `a`, `far` tiles that way, `wide` to either side; struck as something `pace` tiles a second runs along it from `when` on.
func _line_of(a: Vector2, way_: Vector2, near: float, far: float, wide: float, when: float, pace: float) -> Array:
	var sd := float(randi() % 97)
	var out: Array = []
	var box := Rect2(a, Vector2.ZERO).expand(a + way_ * far).grow(wide + 0.8)
	for i in range(floori(box.position.x * 2.0), ceili(box.end.x * 2.0) + 1):
		for j in range(floori(box.position.y * 2.0), ceili(box.end.y * 2.0) + 1):
			var p := Vector2(i + 0.5, j + 0.5) / 2.0
			var x := (p - a).dot(way_)
			var off := absf((p - a).cross(way_)) - wide
			if x < near or x > far or off > 0.55 or not _stands_there(p):
				continue
			var luck := ArmFx.h1(i * 3.7 + sd, j * 9.1 - sd)
			if luck > (0.97 if off < 0.06 else (0.5 if off < 0.2 else 0.14)):
				continue
			out.append([i, j, 0.85 * (x - near) / maxf(0.1, far - near), clampf(0.95 - 0.5 * maxf(0.0, off + 0.2), 0.25, 1.0), when + x / pace, Vector2i.ONE])
	return out


## Its stones by any shape: `off`: how far outside of it a place is (under 0: in it); `along`: how far along its way (0 to 1).
func _stones(box: Rect2, off: Callable, along: Callable, when: float) -> Array:
	var sd := float(randi() % 97)
	var out: Array = []
	for i in range(floori(box.position.x * 2.0), ceili(box.end.x * 2.0) + 1):
		for j in range(floori(box.position.y * 2.0), ceili(box.end.y * 2.0) + 1):
			var p := Vector2(i + 0.5, j + 0.5) / 2.0
			var o: float = off.call(p)
			if o > 0.45 or ArmFx.h1(i * 3.7 + sd, j * 9.1 - sd) > (0.97 if o < 0.06 else (0.5 if o < 0.2 else 0.14)) or not _stands_there(p):
				continue
			out.append([i, j, 0.85 * clampf(along.call(p), 0.0, 1.0), clampf(0.95 - 0.5 * maxf(0.0, o + 0.4), 0.25, 1.0), when, Vector2i.ONE])
	return out


## Its stones round a place.
func _ring_of(c: Vector2, r: float, when: float) -> Array:
	var sd := float(randi() % 97)
	var out: Array = []
	for i in range(floori((c.x - r - 1.0) * 2.0), ceili((c.x + r + 1.0) * 2.0) + 1):
		for j in range(floori((c.y - r - 1.0) * 2.0), ceili((c.y + r + 1.0) * 2.0) + 1):
			var p := Vector2(i + 0.5, j + 0.5) / 2.0
			var d := p.distance_to(c)
			if d > r + 0.45 or not _stands_there(p) or ArmFx.h1(i * 3.7 + sd, j * 9.1 - sd) > (0.97 if d < r + 0.06 else (0.5 if d < r + 0.2 else 0.16)):
				continue
			out.append([i, j, 0.85 * d / r, clampf(1.05 - 0.5 * d / r, 0.3, 1.0), when + 0.05 * d, Vector2i.ONE])
	return out


const SHIFTS := [[1.0, 0.0], [1.0, 0.5], [1.0, -0.5], [0.8, 0.0], [1.0, 1.0], [1.0, -1.0], [0.8, 0.6], [0.8, -0.6], [0.6, 0.0], [1.0, 1.6], [1.0, -1.6], [0.6, 0.8], [0.6, -0.8], [0.4, 0.0], [0.2, 0.0], [0.0, 0.0]]
func _bare_way(m, a: Vector2, b: Vector2) -> bool:
	for k in 7:
		var p := a.lerp(b, k / 6.0)
		if not m.mgr.clear(p.x, p.y, 0.4):
			return false
	return m.mgr.clear(b.x, b.y, 0.75)


## A LEAP is aimed as it begins: how far the whole of it must be moved so that the hand comes down where he wants it.
func _aims(m) -> void:
	act["by"] = _leap_by(m, act.get("aim", Vector2(5.0, -0.5)))[0]
	act["org"] = org


## [how far the whole of it is moved, how far beside the aim it then comes down].
## (On bare stone, hand and arm and he: where a fire bowl stands, a little to a side of it, or short of it; but no farther than a tile: the hero behind a spool is no safer there than elsewhere, then it
## comes down on what stands there as well.)
func _leap_by(m, aim: Vector2) -> Array:
	var M := OneArm.move("leap")
	var h: Array = M["hand"][_picture(M, float(K["LEAP"]["hit"]) + 0.001)]
	var by := w8 * (aim.x - float(h[0])) + left(w8) * (aim.y - float(h[1]))
	var r: Array = M["root"].back()
	for bare_ in [true, false]:
		for q in SHIFTS:
			var go: Vector2 = by * float(q[0]) + left(w8) * float(q[1])
			if bare_ and go.distance_to(by) > 1.05:
				continue
			var to: Vector2 = on_floor(float(r[0]), float(r[1])) + go
			if m.mgr.clear(to.x, to.y, 0.5) and (not bare_ or _bare_way(m, to, on_floor(float(h[0]), float(h[1])) + go)):
				return [go, go.distance_to(by)]
	return [Vector2.ZERO, by.length()]


## THE GREAT ARM'S OWN WAY through a blow, on the floor: [when, his shoulder, its finger tips], a picture at a time, from where it breaks loose to where it lies.
func _struck_by(id: String) -> Array:
	var M := OneArm.move(id)
	var on: float = {"throw": K["THROW"]["hit"], "leap": K["LEAP"]["hit"], "burst": K["BURST"]["falls"], "slam": K["SLAM"]["hit"]}.get(id, 0.0)
	var from: float = K["SWING"]["goes"] if id == "swing" else on - 0.001
	var till: float = K["SWING"]["down"] if id == "swing" else on + 0.001
	var by: Vector2 = act.get("by", Vector2.ZERO) if act != null else Vector2.ZERO
	var out: Array = []
	for i in M["times"].size():
		if float(M["times"][i]) < from or float(M["times"][i]) > till:
			continue
		var h: Array = M["hand"][i]
		var r: Array = M["root"][i]
		var b := on_floor(float(r[0]), float(r[1])) + by
		var k := on_floor(float(h[0]), float(h[1])) + by
		out.append([float(M["times"][i]), b, k + (k - b).normalized() * (0.75 if id == "swing" else 0.85), k])
	return out


## How near `p` is to the arm as it is at `q` of its way (tiles; under 0: under it).
static func _under(p: Vector2, q: Array, thr: bool) -> float:
	var c := Geometry2D.get_closest_point_to_segment(p, q[1], q[2])
	return minf(p.distance_to(c) - 0.42, p.distance_to(q[3]) - (1.12 if thr else 0.72))


## THE VERY STONES IT WILL STRIKE: [i, j, how far along its way, how much of it it feels, when it is struck]; the way is the arm's own (the swing), or outward from him (the throw). No line is
## drawn round them: toward the edge one is left out here and there, and one farther out comes loose as well.
func _sign_of(P: Array) -> Array:
	var out: Array = []
	if P.is_empty():
		return out
	var thr: bool = act["id"] != "swing"
	var Q: Array = []
	# (between two pictures it is there as well)
	for i in P.size():
		Q.append(P[i])
		if i + 1 < P.size():
			for k in [0.25, 0.5, 0.75]:
				Q.append([lerpf(P[i][0], P[i + 1][0], k), P[i][1].lerp(P[i + 1][1], k), _round(P[i][1], P[i][2], P[i + 1][2], k), _round(P[i][1], P[i][3], P[i + 1][3], k)])
	var box := Rect2(P[0][1], Vector2.ZERO)
	for q in Q:
		box = box.expand(q[2]).expand(q[1])
	box = box.grow(1.9)
	var sd := float(m_.mgr.used.get(act["id"], 0)) * 1.7
	for i in range(floori(box.position.x * 2.0), ceili(box.end.x * 2.0) + 1):
		for j in range(floori(box.position.y * 2.0), ceili(box.end.y * 2.0) + 1):
			var p := Vector2(i + 0.5, j + 0.5) / 2.0
			var near := INF
			var at := 0
			for k in Q.size():
				var u := _under(p, Q[k], thr)
				if u < near - 0.001:
					near = u
					at = k
				if u < 0.0:
					break
			if near > 0.75:
				continue
			var luck := ArmFx.h1(i * 3.7 + sd, j * 9.1 - sd)
			# (what it strikes: its middle under the arm, or no farther from it than a hero's own width)
			if luck > (0.98 if near < -0.1 else (0.95 if near < 0.2 else (0.36 if near < 0.42 else 0.11))) or not _stands_there(p):
				continue
			var much := clampf(0.55 - near * 1.1, 0.5, 1.0) if near < 0.0 else lerpf(0.5, 0.22, near / 0.75)
			if thr:
				# (as the hand comes down the shock runs outward through them)
				var o: float = p.distance_to(P[0][3])
				out.append([i, j, clampf(p.distance_to(P[0][1]) / THROW_FAR, 0.0, 1.0) * 0.85, much, float(Q[at][0]) + 0.035 * o, Vector2i.ONE])
			else:
				out.append([i, j, float(at) / maxf(1.0, Q.size() - 1) * 0.85, much, float(Q[at][0]), Vector2i.ONE])
	# (here and there two of them hold together: no even pattern)
	var by := {}
	for q in out:
		by[Vector2i(q[0], q[1])] = q
	for q in out:
		var c := Vector2i(q[0], q[1])
		var luck := ArmFx.h1(c.x * 5.3 - sd, c.y * 2.7 + sd)
		if not by.has(c) or luck > 0.36:
			continue
		var on := Vector2i(1, 0) if luck < 0.18 else Vector2i(0, 1)
		if by.has(c + on) and by[c + on][5] == Vector2i.ONE:
			q[5] = Vector2i.ONE + on
			by.erase(c + on)
			by.erase(c)
			q.append(c + on)
	var gone := {}
	for q in out:
		if q.size() > 6:
			gone[q[6]] = true
	return out.filter(func(q): return not gone.has(Vector2i(q[0], q[1])))


## From `a` to `b` round `c`, not straight across.
static func _round(c: Vector2, a: Vector2, b: Vector2, k: float) -> Vector2:
	var u := a - c
	var v := b - c
	return c + u.rotated(u.angle_to(v) * k).normalized() * lerpf(u.length(), v.length(), k)


func _run(m, dt: float, hero) -> void:
	if act == null or not act["id"] in MINE or act["id"] == "falls" and not one:
		_other(m, dt, hero)
		return
	var A: Dictionary = act
	var t0: float = A["t"]
	A["t"] = t0 + dt * float(m.rage()) * _lies(A, t0)
	if A["id"] == "call" and t0 < float(K["CALL"]["grabs"]) and not A.get("caught", false):
		# (he waits for it: the arm held out, sinking and hitched up again)
		A["t"] = minf(A["t"], float(K["CALL"]["grabs"]) - 0.02)
	var t1: float = A["t"]
	if A.has("under"):
		# (he lies there so much longer: his pictures wait)
		var lies: float = float(K["LEAP"]["lies"]) - 0.12
		t0 = minf(t0, lies) if t0 < lies + float(A["under"]) else t0 - float(A["under"])
		t1 = minf(t1, lies) if t1 < lies + float(A["under"]) else t1 - float(A["under"])
	at_ = minf(t1, A["long"])
	var at := func(T: float) -> bool: return t0 < T and t1 >= T
	if A["id"] == "leap":
		org = A["org"] + (A["by"] as Vector2) * smoothstep(float(K["LEAP"]["off"]), float(K["LEAP"]["hit"]) - 0.02, t1)
	elif gait == "reelS" and t1 >= float(K["REEL"]["down"]) - 0.05:
		gait = "reel"
	_shows(m)
	call("_" + {"swing": "swings", "throw": "throws", "rib": "snaps", "call": "calls_home", "takes": "takes_", "reel": "reels", "sink": "sinks", "burst": "bursts", "onback": "on_back", "leap": "leaps_", "falls": "falls_"}[A["id"]], m, A, t0, t1, hero, at)
	if act != null and is_same(act, A) and t1 >= float(A["long"]) - float(A.get("under", 0.0)) and A["id"] != "sink":
		at_ = t1
		act = null
		m.state = "chase"
		m._cd = {"swing": 0.25, "throw": 0.3, "rib": 0.35, "call": 0.3, "reel": 0.3, "burst": 0.2, "onback": 0.3, "leap": 0.45, "falls": 0.4}.get(A["id"], 0.3)
		_after(m, hero)


## (what is not told here: on his two hands, and his changes, as it was)
func _other(m, dt: float, hero) -> void:
	var was := phase
	var walked: bool = hand_ != null
	var A: Dictionary = act
	var t0: float = A["t"]
	if A["id"] == "slap" and A.has("aim"):
		# (where it comes down is settled as he rears: he turns no more)
		m.face = A["face"]
	# (felled off his two hands: up a little sooner)
	super._run(m, dt * (1.4 if A["id"] == "falls" and t0 > 0.6 and t0 < 1.9 else 1.0), hero)
	if A["id"] == "slap":
		_slaps(m, A, t0, hero)
	if A["id"] == "shakes" and not walked and hand_ != null:
		_walks_since = _clock
	if was < 2 and phase == 2:
		leapt = 0
		# (the ring soon, and the hand soon: within his first twelve seconds on it he has leapt)
		great["ring"] = RING_BY
		great["shakes"] = SHAKES_BY


func step(m, dt: float, hero) -> void:
	var t0 := Time.get_ticks_usec() if TIMED else 0
	if fx != null:
		_warns(dt * float(m.rage()))
		if not _off.is_empty():
			_flies(dt)
	super(m, dt, hero)
	if phase in [1, 2] and fx != null and not under:
		_still_comes(m, dt, hero)
	if act != null or under:
		_acted = _clock
	_keeps_in(m, hero)
	if TIMED:
		took.append([phase, Time.get_ticks_usec() - t0, "%s %.2f" % [act["id"], act["t"]] if act != null else gait])


## (for the checks: how long all his rules, his floor, his signs and his light take a picture, millionths of a second)
static var TIMED := false
static var took: Array = []


## WHERE HE OR HIS HAND GOES UP OVER THE PICTURE'S EDGE, the picture goes up with them, and comes down with the blow: how high each of these goes over his place on the floor, dots.
const TOPS := {"leap": 400.0, "throw": 240.0, "burst": 215.0, "slam": 250.0}
func _keeps_in(m, hero) -> void:
	if act == null or phase >= 3 and act["id"] != "slam" or hero == null or not hero.alive or not TOPS.has(act["id"]):
		return
	var id: String = act["id"]
	if float(act["t"]) > float(K[id.to_upper()]["falls" if id == "burst" else "hit"]) - 0.04:
		return
	var half: float = hero.get_viewport_rect().size.y / (2.0 * hero.get_viewport().get_canvas_transform().get_scale().y)
	var y := clampf(Iso.to_screen(m.world.x - hero.world.x, m.world.y - hero.world.y).y - float(TOPS[id]) + half + 16.0, -half * 0.52, 0.0)
	if y < -2.0:
		hero.look_want = Vector2(0.0, y)
		hero.look_pace = 6.0


## ONE OF HIS TWO HANDS, UP AND DOWN (his rules: flesh_fight_rules.gd): where it will come down is settled as he rears, and from then on those stones stir: from under his shoulder out to the hand.
const REARS := 0.34
func _slaps(m, A: Dictionary, t0: float, hero) -> void:
	var t1: float = A["t"]
	if act == null or not is_same(act, A):
		return
	if t0 < REARS and t1 >= REARS:
		_face(m, hero.world + hv * 0.4 - m.world)
		var p := _hand_at(m, A["s"], false)
		if not A.get("far", false):
			p += (hero.world + hv * 0.45 - p).limit_length(1.0)
		if not ring.is_empty() and ring["open"] < 0.0 and float(ring["r"]) > 1.8:
			# (never down on his own dead who stand tied round the hero: inside of them)
			for i in LINKS:
				var o := _link(i)
				p += (ring["c"] - o).normalized() * maxf(0.0, 1.75 - p.distance_to(o))
		A["face"] = m.face
		A["aim"] = p
		A["p"] = p
		var f := way(m)
		var sh: Vector2 = m.world + f * 0.9 + left(f) * float(A["s"]) * 0.9
		var L := _stones(Rect2(p, Vector2.ZERO).expand(sh).grow(2.0), func(q: Vector2) -> float: return minf(q.distance_to(p) - 1.35, q.distance_to(Geometry2D.get_closest_point_to_segment(q, sh, p)) - 0.95), func(q: Vector2) -> float: return q.distance_to(sh) / 5.0, SLAP_HIT)
		_warn(L, REARS, SLAP_HIT, 1.4, 0.75)
		snd("flags")
	if t0 < 0.5 and t1 >= 0.5:
		A["p"] = A["aim"]


## HE IS NEVER AWAY FROM A HERO FOR LONG: where nothing of his has come at the hero for QUIET seconds (he lies behind his own throw, he feeds, he turns, he is at the other end of the hall), the floor
## splits all the same: from under his hand, or, that too far, from under the nearest of his dead, one flag after the other along the line to him, told TOLD seconds before like any of his. So at
## most four seconds go by without something of his coming, near or far. (His first two acts; his last has his staff.)
const QUIET := 2.7
const TOLD := 0.85
const CLOSE_BY := 1.5
const PAST := 2.0
const BROADER := 0.9
const HEM := 0.4
var _came := 0.0
var _loose := {}
func _still_comes(m, dt: float, hero) -> void:
	if not _loose.is_empty():
		_loose["t"] = float(_loose["t"]) + dt
		if float(_loose["t"]) < TOLD:
			# (NO BLOW WITHOUT ITS SIGN: there is one sign of his at a time; where another move of his lays its own before this one has struck, this one does not come)
			# (its flags sink back: flesh_onearm_fx.gd `sinks`)
			if not is_same(fx.sign_, _loose["sign"]):
				_loose = {}
			return
		if not _loose.has("off"):
			_loose["off"] = true
			fx.sinks = false
			snd("rib_off")
			_came = _clock
		var x0: float = _loose["x"]
		_loose["x"] = x0 + CRACK_PACE * dt
		var o: Vector2 = hero.world - _loose["from"]
		var f: Vector2 = _loose["f"]
		if not _loose.has("hit") and hero.alive and o.dot(f) > x0 - 0.4 and o.dot(f) < float(_loose["x"]) + 0.4 and absf(o.cross(f)) < float(_loose["wide"]):
			_loose["hit"] = true
			strike(m, hero, "crack")
		if float(_loose["x"]) > float(_loose["far"]):
			_loose = {}
		return
	if not hero.alive or m.dead or in_act < 2.0 or _clock - _came < QUIET:
		return
	# (nor does it wipe the sign of one that has yet to strike)
	if not fx.sign_.is_empty() and not _warned.is_empty() and float(_warned["t"]) < float(_warned["hit"]):
		return
	# (on his two hands, or on his way through the floor, there is no great hand of his to run from: from where he is)
	var from: Vector2 = m.world
	if OneArm.move(gait).has("hand"):
		var h := hand_at()
		from = Vector2(h.x, h.y)
	if from.distance_to(hero.world) > 6.5 or not m.mgr.sees(from, hero.world):
		var best := 6.5
		from = Vector2.INF
		for b in bodies:
			var d: float = b["at"].distance_to(hero.world)
			if d < best and d > 1.0 and m.mgr.sees(b["at"], hero.world):
				best = d
				from = b["at"]
	if from == Vector2.INF:
		from = hero.world + (m.world - hero.world).normalized() * 4.0
	var to: Vector2 = hero.world + hv * 0.35 - from
	# (he stands on his very hand: from behind it)
	if to.length() < 0.8:
		from -= w8 * 1.2
		to = hero.world - from
	# (THE HERO CLOSE UNDER HIM: their two bodies hid most of a narrow line. Then it is broad, and runs on past the hero: the flags stand up on both sides of them and behind)
	var near := minf(from.distance_to(hero.world), m.world.distance_to(hero.world)) < CLOSE_BY
	_loose = {"t": 0.0, "from": from, "f": to.normalized(), "x": 0.0, "far": minf(CRACK, to.length() + (PAST if near else 1.4)), "wide": BROADER if near else 0.6}
	_note("crack")
	snd("flags")
	var t: float = 0.0 if act == null else float(act["t"])
	var L := _line_of(from, _loose["f"], 0.0, float(_loose["far"]) + (HEM if near else 0.0), float(_loose["wide"]) + (HEM if near else 0.0), t + TOLD, CRACK_PACE)
	if near:
		# (and they are all up before half of it is over)
		for q in L:
			q[2] *= 0.7
	_warn(L, t, t + TOLD, 1.5, float(_loose["far"]) / CRACK_PACE)
	fx.sinks = true
	_loose["sign"] = fx.sign_


## THE FLOOR SPLITS to a hero far off: it is the paving that leaps, one flag after the other, along the line to him.
func _splits(A: Dictionary, p: Vector2, hero) -> void:
	var f: Vector2 = (hero.world + hv * 0.35 - p).normalized()
	A["run"] = {"from": p, "f": f, "x": 0.6}
	_note("crack")
	var t: float = A["t"]
	_warn(_line_of(p, f, 0.2, CRACK + 0.4, 0.6, t, CRACK_PACE), t - 0.35, t + 0.6, 1.5, CRACK / CRACK_PACE)


## (what goes up round his hands as they come down, on his two hands as on one)
func _thuds(m, p: Vector2, k: float) -> void:
	fx.press(p, 56.0 * k, 1.1, 1.3)
	fx.burst(p, 120.0 * k, 52.0 * k, 1.1 * k, -0.8, _ahead(), 1.8)
	fx.bits(p, int(10 * k), 70.0 * k, 28.0 * k, -0.6)
	if m != null and k > 1.0:
		fx.cracks(p, 26.0 * k, 70.0 * k, 5, 1.4)


## THE RIB: drawn out of his back; from the crack of it on the floor along its way stirs; and it goes.
func _snaps(m, A: Dictionary, t0: float, t1: float, hero, at: Callable) -> void:
	var goes: float = K["RIB"]["goes"]
	if t0 < float(K["RIB"]["off"]):
		var to: Vector2 = hero.world - m.world
		var ahead: Vector2 = to + hv * (0.55 * (goes - t1) + 0.06 + to.length() / 17.0)
		if ahead.length() < 0.4:
			ahead = w8
		A["aim"] = w8.rotated(clampf(w8.angle_to(ahead), -0.62, 0.62))
		A["far"] = clampf(ahead.length() + 0.3, 4.2, 10.5)
	if at.call(K["RIB"]["off"]):
		snd("rib_off")
		var a: Vector2 = A["aim"]
		var far := 1.0
		while far < float(A["far"]) and m.mgr.clear(m.world.x + a.x * (far + 0.4), m.world.y + a.y * (far + 0.4), 0.2):
			far += 0.25
		A["far"] = far
		var L := _ring_of(m.world + a * far, LANDS, goes + far / 17.0)
		var on := {}
		for q in L:
			q[2] = lerpf(0.72, 0.85, float(q[2]) / 0.85)
			on[Vector2i(q[0], q[1])] = true
		_warn(L + _line_of(m.world, a, 1.0, far - 0.6, 0.7, goes, 17.0).filter(func(q): return not on.has(Vector2i(q[0], q[1]))), 0.5, goes, 1.3, 0.75)
	if at.call(goes):
		snd("rib_throw")
		hero.kick(2.0)
		ribs.append({"state": "fly", "t": 0.0, "from": m.world + (A["aim"] as Vector2) * 1.5, "f": A["aim"], "far": float(A["far"]) - 1.5, "x": 0.0, "hit": false, "s": null})
	if at.call(K["RIB"]["down"]):
		_hand_lands(m, 1.2, false)


func _calls_home(m, A: Dictionary, _t0: float, t1: float, hero, at: Callable) -> void:
	var r: Dictionary = A["rib"]
	if at.call(0.24) and r["state"] == "stands":
		var h := hand_at()
		var o: Vector2 = r["at"] - Vector2(h.x, h.y)
		_warn(_line_of(Vector2(h.x, h.y), o.normalized(), 0.0, o.length() + 0.4, 0.7, 0.9, 17.0), 0.2, 0.9, 1.2, 0.8)
	if at.call(K["CALL"]["tears"]):
		if r["state"] == "stands":
			Things.away(r["s"])
			r["s"] = null
			r["state"] = "home"
			r["t"] = 0.0
			r["from"] = r["at"]
			r["hit"] = false
			fx.bits(r["at"], 12, 60.0, 34.0)
			snd("rib_throw")
		else:
			A["caught"] = true
	if not ribs.has(r) and not A.has("caught"):
		A["caught"] = true
		A["t"] = K["CALL"]["grabs"]
		snd("arm_goes")
		hero.kick(2.0)
	if t1 > 1.6 and not A.has("caught"):
		A["caught"] = true
	if at.call(K["CALL"]["down"]):
		_hand_lands(m, 1.0)


## HE TAKES THE FLESH of one of his dead, through three cords, from where the hand lies.
func _takes_(m, A: Dictionary, _t0: float, t1: float, _hero, at: Callable) -> void:
	var b: Dictionary = A["b"]
	var from: float = K["TAKES"]["from"]
	var till: float = K["TAKES"]["till"]
	var h := hand_at()
	var hand := Vector2(h.x, h.y)
	if at.call(0.37):
		_hand_lands(m, 0.7)
	if at.call(K["TAKES"]["down"]):
		_hand_lands(m, 1.2)
		fat = 1.0
	if not bodies.has(b):
		if t1 < till and t1 > from:
			_cut_drink(m)
		return
	if at.call(from):
		snd("drink")
		if _clock - _last_call > CALL_GAP:
			_last_call = _clock
			_calls_out(m, "Fall, and rise for me.", 1.8)
		var c = Things.make(self, m, "cord", hand.lerp(b["at"], 0.5), 2.0, 0.55)
		if c != null:
			c.h2.i = -1
			cords.append(c)
	if t1 > from and t1 < till:
		var f: Vector2 = (b["at"] - hand).normalized()
		for k in 3:
			var o: Vector2 = f.orthogonal() * (k - 1) * 0.2
			fx.cord("drink%d" % k, Vector3(b["at"].x + o.x, b["at"].y + o.y, 8.0), Vector3(hand.x + o.x * 0.9 + f.x * 0.35, hand.y + o.y * 0.9 + f.y * 0.35, 9.0), fposmod(t1 * 1.4 + k * 0.33, 1.0), [5.4, 4.4, 3.8][k])
		fat = maxf(fat, clampf((t1 - 0.6) / 1.5, 0.0, 1.0))
	if at.call(till):
		_end_cords()
		bodies.erase(b)
		Things.away(b["s"])
		fx.marks.append({"k": "stain", "a": b["at"], "t": 0.0, "dur": 30.0})
		if raised_by(m) < 4:
			raise_dead(m, b["at"], hero_, 0.9)
			var last = m.mgr.list.back()
			if last.kind == "skeleton":
				last.set_meta("raised_by", m)
		_note("drank")


func _reels(m, _A: Dictionary, _t0: float, _t1: float, _hero, at: Callable) -> void:
	if at.call(0.34):
		_hand_lands(m, 0.5, false)
	if at.call(K["REEL"]["down"]):
		snd("body_drops")


## DOWN INTO THE FLOOR where he stands; and one of his dead swells, the paving round it stirring: there he will come out.
func _sinks(m, A: Dictionary, _t0: float, t1: float, hero, at: Callable) -> void:
	var b: Dictionary = A["b"]
	if at.call(K["SINK"]["through"]):
		var p := on_floor(0.57, 0.03)
		hero.kick(4.0)
		fx.cracks(p, 30.0, 84.0, 6, 1.3)
		fx.burst(p, 110.0, 48.0, 1.0, 0.4)
		fx.bits(p, 14, 74.0, 38.0, 0.3)
	if at.call(0.45) and bodies.has(b):
		b["up"] = 0.0
		snd("swell")
		_warn(_ring_of(b["at"], 2.0, 1.4 + float(K["BURST"]["out"])), 0.45, 1.4 + float(K["BURST"]["out"]), 1.2, 0.5)
	if t1 >= float(A["long"]):
		if not under:
			under = true
			fx.press(on_floor(0.57, 0.03), 40.0, 1.2, 1.2)
		if t1 >= 1.4:
			var L: Array = fx.sign_
			_comes_out(m, A, hero)
			if act != null and act["id"] == "burst" and not L.is_empty():
				# (the same stones are still to be struck: the first of the two)
				_warn(L.map(func(q): return [q[0], q[1], 0.0, q[3], float(q[4]) - 1.4, q[5]]), -0.95, K["BURST"]["out"], 1.2, 0.3)


## OUT OF IT: the arm like a tower; it topples, and hauls him out after it.
func _bursts(m, A: Dictionary, _t0: float, t1: float, hero, at: Callable) -> void:
	var to: Vector2 = hero.world - m.world
	if at.call(0.03):
		snd("burst")
		hero.kick(4.0)
		fx.cracks(org, 34.0, 96.0, 7, 1.6)
		fx.burst(org, 150.0, 66.0, 1.3, -0.4)
		fx.bits(org, 20, 100.0, 60.0, -0.3)
		fx.fly(org, 6, 90.0, 50.0, -0.2)
	if at.call(K["BURST"]["out"]) and hero.world.distance_to(A.get("c", m.world)) < 2.0:
		A["hit"] = true
		_finds(m, hero, "burst", to.normalized() if to.length() > 0.1 else w8)
	if at.call(0.2):
		_path = _struck_by("burst")
		_warn(_sign_of(_path), 0.2, K["BURST"]["falls"], 1.35, 0.6)
	if at.call(0.42):
		snd("topples")
	if at.call(K["BURST"]["falls"]):
		var P: Array = _path[0]
		snd("slap")
		hero.kick(6.0)
		fx.crater(P[3], 50.0, 1.4)
		_thuds(m, P[3], 1.15)
		_meets(m, P, true)
		if not A.get("hit", false) and _under(hero.world, P, true) < 0.12:
			A["hit"] = true
			_finds(m, hero, "burst", hero.world - P[3] if hero.world.distance_to(P[3]) > 0.1 else w8)


func _on_back(m, _A: Dictionary, _t0: float, _t1: float, hero, at: Callable) -> void:
	if at.call(0.03):
		snd("falls")
		hero.kick(4.0)
		fx.cracks(org, 34.0, 90.0, 7, 1.6)
		fx.burst(org, 140.0, 60.0, 1.2, -0.4)
		fx.bits(org, 16, 90.0, 54.0, -0.3)
	for T in [K["ONBACK"]["falls"], 1.12, 1.64]:
		if at.call(T):
			snd("body_drops" if T > 0.6 else "falls")
			fx.burst(on_floor(-0.2, -0.3), 64.0, 26.0, 0.6, -0.8)
			hero.kick(2.4 if T < 0.6 else 1.0)
	if at.call(K["ONBACK"]["over"]):
		_hand_lands(m, 1.0)


## THE LEAP: it throws him off the floor, over, and comes down where the hero was going to be; and he after it.
func _leaps_(m, A: Dictionary, _t0: float, t1: float, hero, at: Callable) -> void:
	var hit: float = K["LEAP"]["hit"]
	if at.call(K["LEAP"]["down"]):
		_hand_lands(m, 0.9)
	if at.call(K["LEAP"]["goes"]):
		preload("res://scripts/boss_voices.gd").cry(m, "effort")
	if at.call(K["LEAP"]["off"]):
		var h := hand_at()
		var p := Vector2(h.x, h.y)
		snd("leap_off")
		hero.kick(2.4)
		fx.press(p, 54.0, 0.8, 1.5)
		fx.burst(p, 104.0, 46.0, 1.0, -0.6)
		fx.bits(p, 10, 60.0, 34.0, -0.4)
	if at.call(hit):
		var P: Array = _path[0]
		var p: Vector2 = P[3] + (P[2] - P[3]) * 0.2
		snd("leap")
		hero.kick(8.0)
		fx.crater(p, 60.0, float(K["LEAP"]["lies"]) - hit + 0.8)
		fx.burst(p, 170.0, 74.0, 1.5, _behind(m, p) - 0.3, _ahead(), 1.5)
		fx.bits(p, 20, 100.0, 52.0, _behind(m, p))
		var o := Iso.to_screen(w8.x, w8.y)
		fx.fly(p, 8, 96.0, 42.0, _behind(m, p), atan2(o.y * 2.0, o.x), 1.9)
		_meets(m, P, true)
		if _under(hero.world, P, true) < 0.12:
			A["hit"] = true
			_finds(m, hero, "leap", hero.world - p if hero.world.distance_to(p) > 0.1 else w8)
		if hand_ != null and is_instance_valid(hand_) and hand_.world.distance_to(p) < 1.45:
			_crush(m)
	if A.get("rises", false) and at.call(hit + 0.3):
		# (out of the floor he has just struck)
		great["ring"] = GREAT + 5.0
		leapt = 0
		snd("ring")
		_call_ring(m, hero)
	if at.call(K["LEAP"]["falls"]):
		fx.burst(m.world, 78.0, 32.0, 0.7, -1.2)
		hero.kick(3.4)
	_rakes(m, t1 > float(K["LEAP"]["lies"]) + 0.08 and t1 < 2.5)


## HIS DEAD RISE ROUND THE HERO; and, he on his one hand, where nothing of him lies in their way.
func _call_ring(m, hero) -> void:
	super(m, hero)
	if not one or ring.is_empty():
		return
	var k := hand_at()
	var c: Vector2 = ring["c"]
	var best := c
	var v := -INF
	for far in [0.0, 0.6, 1.2]:
		for i in (1 if far == 0.0 else 8):
			ring["c"] = c + Vector2.from_angle(i * PI / 4.0) * float(far)
			var d := 1.3
			for j in LINKS:
				var q := _link(j)
				d = minf(d, q.distance_to(Geometry2D.get_closest_point_to_segment(q, m.world, Vector2(k.x, k.y))))
			d -= 0.2 * float(far) + (2.0 if hero.world.distance_to(ring["c"]) > 3.6 else 0.0)
			if d > v:
				v = d
				best = ring["c"]
	ring["c"] = best
	for s in cords:
		if is_instance_valid(s) and s.h2.i >= 0:
			s.world = _tie(s.h2.i)


# --- HIS RING BURSTS, AND HIS DEAD FALL: each his own way, none like his neighbour ------------------------------------------------------------------------------------------------------------

## (the pictures of each way to fall, tools/flesh_onearm_props.ts `fallen`, and when each is shown: so much of the way down, 0 to 1; or, over 1, so many seconds after he has struck the floor, and 1)
const FALLS := [[0.0, 0.45, 1.0], [0.0, 0.4, 1.0], [0.0, 0.5, 1.0], [0.0, 1.0, 1.5, 1.57, 1.65], [0.0, 0.5, 1.0, 1.1, 1.22, 1.4], [0.0, 0.45, 1.0]]
## (they lie so long, seconds, and are gone in as much again)
const LIE := 2.0
## (how far each is flung out of the ring, tiles, round the ten)
const THROWN := [1.7, 0.4, 1.1, -0.1, 2.0, 0.7, 1.4, 0.0, 1.0, 0.3]
const GO := 0.45
var fallen: Array = []

func _ring(m, dt: float, hero) -> void:
	_they_lie(dt)
	var stood: bool = ring.is_empty() or ring["open"] < 0.0
	if stood:
		super(m, dt, hero)
	else:
		ring["t"] += dt
		ring["open"] += dt
		if ring["open"] > 1.6:
			ring = {}
	if not ring.is_empty() and ring["open"] >= 0.0 and not ring.has("down"):
		ring["down"] = true
		_they_fall()
		# (cut open: they are seen going over in this very picture, or for one picture there would be nobody there)
		if not stood:
			_they_lie(0.0)


## THE RING IS OPEN: who stood in it is thrown out of it, one farther, one less, some to a side; he comes down in one of six ways, turned from the middle as he stood; his rope comes down with him, and
## three of the ten lie across theirs. (By a count of its own: the fight's dice are not touched.)
func _they_fall() -> void:
	var c: Vector2 = ring["c"]
	var r: float = ring["r"]
	var sd: float = floorf(c.x * 7.0) + floorf(c.y * 13.0)
	var h := func(i: int, k: float) -> float: return fx.h1(sd + i * 3.7, k)
	fallen = []
	var way := int(6.0 * float(h.call(0, 1.0)))
	var span := int(3.0 * float(h.call(0, 2.0)))
	for i in LINKS:
		# (no way like the one before; the tenth stands by the first: the row of ways goes on by one or two, and never comes round on itself)
		way = posmod(way + (1 if h.call(i, 3.0) < 0.6 else 2), 6)
		if i == LINKS - 1 and fallen.size() > 0 and fallen[0]["i"] == 0 and fallen[0]["way"] == way:
			way = posmod(way + 1, 6) if posmod(way + 1, 6) != fallen.back()["way"] else posmod(way + 2, 6)
		var p := _link(i)
		if not _stands_there(p):
			continue
		var a := TAU * i / LINKS
		var out := Vector2.from_angle(a)
		# (one flung far, his neighbour hardly at all; closed up round the hero they are all thrown the farther)
		var far: float = THROWN[(i + span * 3) % 10] + 0.5 * (float(h.call(i, 4.0)) - 0.5) + clampf(1.6 - r, 0.0, 0.7)
		var q: Vector2 = p + out * far + out.orthogonal() * (1.3 * (float(h.call(i, 5.0)) - 0.5))
		if not _stands_there(q):
			q = p
		fallen.append({"i": i, "way": way, "side": posmod(roundi((a + PI) / (PI / 4.0)) + [-1, 0, 1][int(2.99 * h.call(i, 6.0))], 8), "from": p, "to": q, "t": -0.13 * h.call(i, 7.0), "long": 0.27 + 0.13 * h.call(i, 8.0),
			"high": 15.0 + 17.0 * h.call(i, 9.0), "stays": LIE + 0.5 * h.call(i, 10.0), "across": (i + span) % 10 in [0, 3, 7]})


func _they_lie(dt: float) -> void:
	if fallen.is_empty():
		return
	var left := false
	for b in fallen:
		b["t"] += dt
		var t: float = b["t"]
		if t > float(b["stays"]) + GO:
			continue
		left = true
		var u := clampf(t / float(b["long"]), 0.0, 1.0)
		b["at"] = b["from"].lerp(b["to"], 1.0 - (1.0 - u) * (1.0 - u))
		var after := maxf(0.0, t - float(b["long"]))
		# (down in a bow, and one short knock on the stones)
		var up := float(b["high"]) * 4.0 * u * (1.0 - u) + 4.0 * sin(PI * clampf(after / 0.12, 0.0, 1.0))
		var shows: Array = FALLS[b["way"]]
		var k := 0
		for j in shows.size():
			if (u if u < 1.0 else 1.0 + after) >= float(shows[j]):
				k = j
		fx.put("fallen%d" % b["i"], "fallen%d%d" % [b["way"], b["side"]], k, b["at"], up, -0.3 if u >= 1.0 else 0.0, Color(1, 1, 1, _pales(b)))
	if not left:
		fallen = []
		return
	# (each one's rope, torn out of the next one's hand: from the height of their hands down on the floor, turned away in or out of the ring, shorter or longer, so that it is no ring any more; under
	# those who lie across theirs it runs through from one side to the other)
	for n in fallen.size():
		var b: Dictionary = fallen[n]
		if not b.has("at") or float(b["t"]) > float(b["stays"]) + GO:
			continue
		var to_: Vector2 = _next_to(n)
		if to_ == Vector2.INF:
			continue
		var d: Vector2 = to_ - b["at"]
		var u := clampf(float(b["t"]) / 0.3, 0.0, 1.0)
		var way := d.normalized()
		var own: float = fx.h1(b["i"] + b["way"] * 3.1, 21.0)
		var lies: Vector2 = way.rotated((0.45 + 0.75 * own) * (1.0 if (int(b["i"]) + int(b["side"])) % 2 == 0 else -1.0))
		var a: Vector2 = b["at"] + (way * 0.45).lerp(lies * (-0.85 if b["across"] else 0.4), u)
		var e: Vector2 = b["at"] + (way * maxf(0.5, d.length() - 0.45)).lerp(lies * (1.25 if b["across"] else 1.15 + 0.75 * fposmod(own * 7.0, 1.0)), u)
		var z := lerpf(24.0, 1.5, u * u)
		fx.rope("tie%d" % b["i"], Vector3(a.x, a.y, z), Vector3(e.x, e.y, z), (own - 0.5) * 16.0 * u + 4.0 * (1.0 - u), _pales(b))


func _pales(b: Dictionary) -> float:
	return clampf((float(b["stays"]) + GO - float(b["t"])) / GO, 0.0, 1.0)


## (the one who stood next to him, if one did)
func _next_to(n: int) -> Vector2:
	var b: Dictionary = fallen[(n + 1) % fallen.size()]
	return b["at"] if b.has("at") and int(b["i"]) == (int(fallen[n]["i"]) + 1) % LINKS else Vector2.INF


## HE DOES NOT LIE LONG, or half the fight he would be on the floor: how much sooner he is up again behind a leap, felled, thrown on his back. (Only behind his throw he lies his full two seconds: that is the
## player's moment.) How he goes down and how he gets up stay as they are painted: what is shorter is the lying there.
const UP_FROM_IT := {"leap": 2.0, "falls": 1.5, "reel": 1.35, "onback": 1.5}
func _lies(A: Dictionary, t: float) -> float:
	if A.has("under") or not UP_FROM_IT.has(A["id"]):
		return 1.0
	var w: Array = {"leap": ["LEAP", "falls", "lies"], "falls": ["FALLS1", "down", "up"], "reel": ["REEL", "down", "up"], "onback": ["ONBACK", "falls", "over"]}[A["id"]]
	return UP_FROM_IT[A["id"]] if t > float(K[w[0]][w[1]]) + 0.1 and t < float(K[w[0]][w[2]]) else 1.0


## (HIS OWN OTHER HAND LIES UNDER IT: he goes down with the blow as ever, and lies there longer for it)
const UNDER_IT := 0.9
func _crush(m) -> void:
	if act == null or act["id"] != "leap":
		super(m)
		return
	crushed_at = hand_.world
	hand_dead = 0.0
	Things.away(hand_)
	hand_ = null
	_note("hand crushed by himself")
	snd("crush")
	hero_.kick(7.0)
	act["under"] = UNDER_IT
	act["long"] = float(act["long"]) + UNDER_IT
	fell_at = _clock


func _falls_(m, _A: Dictionary, _t0: float, _t1: float, hero, at: Callable) -> void:
	if at.call(K["FALLS1"]["down"]):
		snd("falls")
		hero.kick(4.0)
		fx.burst(m.world, 100.0, 42.0, 0.9, -0.8)
	if at.call(2.08):
		_hand_lands(m, 0.8)


# --- WHAT STANDS OR LIES IN ITS WAY ---------------------------------------------------------------------------------------------------------------------------------------------------

## HIS GREAT ARM DOES NOT GO THROUGH THINGS AS IF THEY WERE NOT THERE: his rib, standing in the floor, snaps; one of his risen dead is smashed; one that lies there is thrown out of its way, over
## and over, and lies where it comes down, a door and a meal to him as before. `q`: the arm as it is there (_struck_by); `by`: which way it goes (none: outward from the hand).
var _off: Array = []
func _meets(m, q: Array, thr: bool, by := Vector2.ZERO) -> void:
	for r in ribs:
		if r["state"] == "stands" and _under(r["at"], q, thr) < 0.12:
			Things.away(r["s"])
			r["s"] = null
			r["state"] = "broken"
			r["t"] = 0.0
			fx.bits(r["at"], 12, 74.0, 44.0, -0.2)
			snd("rib_off")
			_note("rib broken by himself")
	for o in m.mgr.list.duplicate():
		if is_instance_valid(o) and o != m and not o.dead and o.kind == "skeleton" and o.pack_id == m.pack_id and o.state != "rise" and _under(o.world, q, thr) < 0.12:
			fx.bits(o.world, 10, 64.0, 48.0, -0.2)
			o.xp = 0.0
			o.life = 0.0
			o._die()
			_note("his own dead smashed")
	for b in bodies.duplicate():
		if b["up"] < 0.0 and _under(b["at"], q, thr) < 0.05:
			_throws_off(m, b, by if by != Vector2.ZERO else b["at"] - q[3])


func _throws_off(m, b: Dictionary, by: Vector2) -> void:
	var v := by.normalized() if by.length() > 0.05 else w8
	for far in [2.2, 1.7, 1.2]:
		for turn in [0.0, 0.4, -0.4, 0.8, -0.8, 1.3, -1.3]:
			var p: Vector2 = b["at"] + v.rotated(turn) * far
			if not _open(p, 0.9) or p.distance_to(m.world) < 1.5 or bodies.any(func(o): return not is_same(o, b) and o["at"].distance_to(p) < 1.6) or _off.any(func(o): return o["to"].distance_to(p) < 1.6):
				continue
			bodies.erase(b)
			_off.append({"b": b, "from": b["at"], "to": p, "t": 0.0, "way": 1.0 if randf() < 0.5 else -1.0})
			_note("body thrown off")
			snd("thrown_off")
			return


const OFF_FOR := 0.48
func _flies(dt: float, now := false) -> void:
	for q in _off.duplicate():
		var b: Dictionary = q["b"]
		q["t"] = OFF_FOR if now else q["t"] + dt
		b["at"] = (q["from"] as Vector2).lerp(q["to"], clampf(q["t"] / OFF_FOR, 0.0, 1.0))
		var there: bool = is_instance_valid(b["s"]) and not b["s"].dead
		if there:
			b["s"].world = b["at"]
		if q["t"] < OFF_FOR and there:
			continue
		_off = _off.filter(func(o): return not is_same(o, q))
		if there:
			bodies.append(b)
			snd("thrown_lands")
			fx.burst(b["at"], 46.0, 19.0, 0.5, -0.4)
		else:
			fx.marks.append({"k": "smash", "a": b["at"], "t": 0.0, "dur": 9.0})


func _off_seen() -> void:
	for q in _off:
		var u := clampf(q["t"] / OFF_FOR, 0.0, 1.0)
		var s: Sprite2D = fx.put("off" + str(q["from"]), "lie%d" % q["b"]["i"], 0, q["b"]["at"], 200.0 * u * (1.0 - u), 0.3)
		# (over and over, by quarters: its dots stay dots)
		var a: float = PI / 2.0 * floorf(u * 3.99) * float(q["way"])
		var c: Vector2 = s.offset + s.region_rect.size / 2.0
		s.rotation = a
		s.position += (c - c.rotated(a)).round()


## (NOT TWICE RUNNING ON THE FLOOR FOR THE SAME THING: his rib broken a second time, he does not reel: he is gone into the floor before the pieces lie, and out by the hero)
var _opened := ""
var _again := false
func thing_fell(h, s) -> void:
	_again = h.what == "rib" and _opened == "reel"
	super(h, s)
	_again = false


## (every blow of his that lands is held a moment, by its weight)
func strike(from_, hero, id: String, share := -1.0, push := Vector2.ZERO) -> void:
	var n := log_.size()
	super(from_, hero, id, share if share >= 0.0 else float(FELLS.get(id if _finding == "" else _finding, -1.0)), push)
	if HOLDS.has(id) and _finding == "" and log_.size() > n and m_.mgr.fx != null and m_.mgr.fx.has_method("hold_for"):
		m_.mgr.fx.hold_for(float(HOLDS[id]))


var _finding := ""
## The great arm finds him.
func _finds(m, hero, id: String, way_: Vector2) -> void:
	var F: Dictionary = FORCE[id]
	var n := log_.size()
	last_force = {"blow": id, "from": hero.world, "hold": 0.0, "kick": float(F["kick"]), "throw": 0.0}
	_finding = id
	# (the blow is heard first, and he 60 ms after it: docs/audit/2026-12-25/sounds/flesh_arm/HOW.md)
	var sfx = m.mgr.sfx
	var late: bool = id in ["swing", "throw", "leap", "slam"]
	var mix_: Dictionary = sfx.mix
	var till: float = sfx.mix_till
	var cried: Dictionary = sfx._cried.duplicate()
	if late:
		var q := mix_.duplicate()
		q["hurt"] = null
		sfx.mix = q
		for k in ["grunt", "line"]:
			sfx._cried[k] = sfx._clock
	strike(m, hero, AS[id], -1.0, way_.normalized() * float(F["throw"]))
	if late:
		sfx.mix = mix_
		sfx.mix_till = till
		for k in ["grunt", "line"]:
			sfx._cried[k] = cried[k]
		if log_.size() > n and str(log_.back()[1]).begins_with("HIT"):
			m.get_tree().create_timer(0.06).timeout.connect(func() -> void:
				if is_instance_valid(hero) and is_instance_valid(sfx) and hero.alive:
					sfx.play("hurt", -6.0)
					sfx.voice(hero.cls, "hurt"))
	_finding = ""
	hero.kick(float(F["kick"]))
	if log_.size() > n and str(log_.back()[1]).begins_with("HIT"):
		_note("hit " + id)
		last_force["hold"] = float(F["hold"])
		last_force["throw"] = float(F["throw"])
		if m.mgr.fx != null and m.mgr.fx.has_method("hold_for"):
			m.mgr.fx.hold_for(float(F["hold"]))


# --- the rib on its way -----------------------------------------------------------------------------------------------------------------------------------------------------------------

func _ribs(m, dt: float, hero) -> void:
	for r in ribs.duplicate():
		r["t"] += dt
		match r["state"]:
			"fly", "home":
				var goal: Vector2 = m.world
				if r["state"] == "home":
					var h := hand_at() if gait == "call" else Vector3(m.world.x, m.world.y, 0.0)
					goal = Vector2(h.x, h.y)
				var a: Vector2 = r["f"] if r["state"] == "fly" else (goal - r["from"]).normalized()
				var far: float = r["far"] if r["state"] == "fly" else (goal - r["from"]).length()
				var x0: float = (float(r["t"]) - dt) * 17.0
				var x1 := minf(far, float(r["t"]) * 17.0)
				var d: Vector2 = hero.world - r["from"]
				if not r["hit"] and d.dot(a) > x0 - 0.45 and d.dot(a) < x1 + 0.45 and absf(d.cross(a)) < 0.7:
					r["hit"] = true
					strike(m, hero, "rib", -1.0, a * 1.0)
				var at: Vector2 = r["from"] + a * x1
				# (out of his hand it comes down on its way, and into it it rises)
				var high := 44.0 * clampf(1.0 - x1 / 2.6, 0.0, 1.0) if r["state"] == "fly" else 40.0 * clampf(1.0 - (far - x1) / 2.4, 0.0, 1.0)
				# (painted the other way round: a turn to the left on the floor is one to the right in its pictures)
				fx.put("rib", "spear", posmod(roundi(-a.angle() / TAU * 32.0), 32), at, high)
				if x1 >= far:
					if r["state"] == "home":
						ribs.erase(r)
						continue
					r["state"] = "stands"
					r["t"] = 0.0
					r["at"] = at
					snd("rib_bursts")
					hero.kick(4.0)
					if not r["hit"] and hero.world.distance_to(at) < LANDS:
						r["hit"] = true
						strike(m, hero, "rib", -1.0, (hero.world - at).normalized() * 0.8 if hero.world.distance_to(at) > 0.1 else a)
					fx.press(at, 58.0, 1.0, 1.5)
					fx.cracks(at, 14.0, 74.0, 6, 2.0)
					fx.burst(at, 104.0, 46.0, 0.9, -0.5)
					fx.bits(at, 14, 74.0, 36.0)
					r["s"] = Things.make(self, m, "rib", at, 2.0, 0.45)
			"stands":
				fx.put("rib", "planted", 0, r["at"])
			"broken":
				fx.put("rib broken", "broken", 0, r["at"], 0.0, 0.0, Color(1, 1, 1, clampf((8.0 - r["t"]) / 0.6, 0.0, 1.0)))
				if r["t"] > 8.0:
					ribs.erase(r)


# --- HIS TWO BLOWS -----------------------------------------------------------------------------------------------------------------------------------------------------------------

## (both begin alike: the hand dragged round behind him)
func _winds(m, hit: float, goes: float, t1: float, at: Callable) -> void:
	if t1 < 0.6:
		_rakes(m, t1 > 0.12 and t1 < 0.53)
	for T in [0.2, 0.33, 0.46]:
		if at.call(T):
			var h := hand_at()
			fx.burst(Vector2(h.x, h.y), 34.0, 14.0, 0.45, -0.8, INF, PI, 0.5)
	if at.call(goes):
		var h := hand_at()
		fx.bits(Vector2(h.x, h.y), 10, 46.0, 26.0, -0.3)
		fx.burst(Vector2(h.x, h.y), 52.0, 22.0, 0.6, -1.0)
		snd("arm_goes" if act["id"] == "swing" else "over")
	if at.call(hit - 0.2):
		preload("res://scripts/boss_voices.gd").cry(m, "effort")


func _swings(m, A: Dictionary, t0: float, t1: float, hero, at: Callable) -> void:
	_winds(m, K["SWING"]["hit"], K["SWING"]["goes"], t1, at)
	# (it strikes where it is, from the picture before to this one)
	if t1 >= float(K["SWING"]["goes"]) and t0 <= float(K["SWING"]["down"]):
		for i in range(1, _path.size()):
			if float(_path[i][0]) <= t0 or float(_path[i - 1][0]) > t1:
				continue
			_meets(m, _path[i], false, (_path[i][3] - _path[i - 1][3]).normalized() + 0.5 * (_path[i][3] - _path[i][1]).normalized())
			for k in [0.0, 0.25, 0.5, 0.75, 1.0]:
				var q: Array = [0.0, _path[i - 1][1].lerp(_path[i][1], k), _round(_path[i - 1][1], _path[i - 1][2], _path[i][2], k), _round(_path[i - 1][1], _path[i - 1][3], _path[i][3], k)]
				if not A.get("hit", false) and _under(hero.world, q, false) < 0.12:
					A["hit"] = true
					A["when"] = float(_path[i][0])
					# (it takes him along the way it goes)
					var out: Vector2 = (hero.world - m.world).normalized()
					_finds(m, hero, "swing", out + out.rotated(PI / 2.0))
	# (what it tears off the floor: from behind him round to where it is)
	if t1 > float(K["SWING"]["goes"]) and t1 < 1.3:
		var h := hand_at()
		var c := Iso.to_screen(m.world.x, m.world.y)
		var o := Iso.to_screen(h.x, h.y) - c
		var a1 := atan2(o.y * 2.0, o.x)
		if not A.has("a1"):
			A["a1"] = a1
			A["a0"] = a1
		A["a1"] = float(A["a1"]) + maxf(0.0, wrapf(a1 - float(A["a1"]), -PI, PI))
		A["a0"] = maxf(float(A["a0"]), float(A["a1"]) - 2.9)
		if t1 > 0.98:
			A["a0"] = minf(float(A["a1"]) - 0.3, float(A["a0"]) + (t1 - t0) * 7.0)
		var r := (o * Vector2(1, 2)).length() + 34.0
		fx.sweep("sweep", m.world, float(A["a0"]) - 0.25, float(A["a1"]) + 0.12, r * 0.42, r, clampf((t1 - 0.72) / 0.06, 0.0, 1.0) * clampf((1.3 - t1) / 0.3, 0.0, 1.0))
	if at.call(0.95):
		var h := hand_at()
		fx.bits(Vector2(h.x, h.y), 12, 70.0, 26.0, _behind(m, Vector2(h.x, h.y)))
	if at.call(K["SWING"]["down"]):
		var h := hand_at()
		var p := Vector2(h.x, h.y)
		var c: Vector2 = Iso.to_screen(p.x, p.y) - Iso.to_screen(m.world.x, m.world.y)
		snd("plough")
		hero.kick(4.0)
		fx.press(p, 60.0, 1.0, 1.5)
		# (thrown on ahead of it, the way it came; and out to all sides but his)
		fx.burst(p, 176.0, 77.0, 1.4, _behind(m, p), atan2(c.y * 2.0, c.x) + 0.8, 1.15)
		fx.bits(p, 14, 76.0, 32.0, _behind(m, p))
		fx.cracks(p, 26.0, 74.0, 5, 1.4)
	if at.call(K["SWING"]["caught"]):
		fx.burst(m.world, 40.0, 16.0, 0.5, -0.8)
		hero.kick(1.6)
		snd("catch")
	if t1 >= 0.6:
		_rakes(m, t1 > 1.66 and t1 < 1.95)


func _throws(m, A: Dictionary, _t0: float, t1: float, hero, at: Callable) -> void:
	var hit: float = K["THROW"]["hit"]
	_winds(m, hit, 0.68, t1, at)
	if at.call(hit):
		var P: Array = _path[0]
		var p: Vector2 = P[3] + (P[2] - P[3]) * 0.2
		snd("boom")
		hero.kick(8.0)
		var lies: float = float(K["THROW"]["lies"]) - hit
		fx.crater(p, 62.0, lies + 0.9)
		fx.burst(p, 176.0, 78.0, 1.5, _behind(m, p) - 0.3, _ahead(), 1.5)
		fx.bits(p, 22, 104.0, 56.0, _behind(m, p))
		# (away from him, he comes down behind it)
		var o := Iso.to_screen(w8.x, w8.y)
		fx.fly(p, 9, 100.0, 44.0, _behind(m, p), atan2(o.y * 2.0, o.x), 1.9)
		_meets(m, P, true)
		if _under(hero.world, P, true) < 0.12:
			A["hit"] = true
			_finds(m, hero, "throw", hero.world - p if hero.world.distance_to(p) > 0.1 else w8)
	if at.call(K["THROW"]["falls"]):
		# (and he after it)
		var b := on_floor(1.25, 0.0)
		fx.burst(b, 78.0, 32.0, 0.7, -1.2)
		hero.kick(3.4)
	if at.call(2.47):
		fx.burst(on_floor(1.6, 0.0), 40.0, 16.0, 0.45, -1.0)
		snd("body_drops")


## (the longer an act of his lasts, the thinner what he wears: sooner than it was, for he is off and away more)
func takes(m, dmg: float, _skill: int, over_time: bool) -> float:
	return _through(m, dmg, over_time) * clampf(1.0 + (in_act - THIN) / 16.0, 1.0, 2.5)


const THIN := 17.0
## (his first act: with his arm spent, and whole)
const WORN := [0.36, 0.2]
## (flat behind his own hand after a throw)
const FLAT := 0.48
## (as he staggers, on his back, felled on his hands: so that one opening is not half an act; he lies there no longer than he must, so more of a blow comes through)
const OPEN := {"reel": 0.82, "onback": 0.76, "falls": 0.46}
## (what comes through on two hands, and in his last act, more than it was)
const MORE := [1.0, 1.0, 1.16, 1.0]

## How much of a blow reaches him: caught on his knee a little more, and flat behind his own hand most of it.
func _through(m, dmg: float, over_time: bool) -> float:
	var id: String = "" if act == null else act["id"]
	var t: float = 0.0 if act == null else act["t"]
	if not over_time and _clock - chopped_at > 0.3:
		chopped_at = _clock
		stung += 1
		if phase == 2 and one and _chops(m, id, t):
			return dmg * OPEN["falls"]
	if OPEN.has(id):
		return dmg * float(OPEN[id])
	if phase <= 1:
		if id == "throw" and t > float(K["THROW"]["falls"]) and t < float(K["THROW"]["lies"]) + 0.4:
			return dmg * FLAT
		if id == "swing" and t > float(K["SWING"]["caught"]) - 0.1 and t < float(K["SWING"]["up"]) + 0.2 or id == "burst" and t > 0.62 and t < 1.3 or id == "rib" and t > 1.2 and t < 1.7:
			return dmg * THROUGH["lies"]
		if not over_time and fat > 0.4:
			fat = maxf(0.36, fat - 0.02)
		return dmg * lerpf(WORN[0], WORN[1], clampf((fat - 0.36) / 0.5, 0.0, 1.0))
	if phase == 2 and one and id == "leap" and t > float(K["LEAP"]["falls"]) and t < float(K["LEAP"]["lies"]) + 0.35 + float(act.get("under", 0.0)):
		return dmg * LYING
	return super(m, dmg, over_time) * float(MORE[clampi(phase, 0, 3)])


## (flat behind his hand after a leap)
const LYING := 0.62
## THE HAND HE STANDS ON, struck at again and again: it goes out from under him; not again for a while.
const CHOPS := 4
const STEADY := 9.0
var fell_at := -99.0
func _chops(m, id: String, t: float) -> bool:
	if not (gait in ["idle1", "turn1L", "turn1R"] or id == "leap" and t < float(K["LEAP"]["goes"]) or gait == "walk1" and at_ < 0.2) or hero_ == null:
		return false
	var h := hand_at()
	var hand := Vector2(h.x, h.y)
	if hero_.world.distance_to(hand) > 1.7 or hero_.world.distance_to(hand) > hero_.world.distance_to(m.world) + 0.3:
		return false
	chopped += 1
	if chopped < CHOPS or _clock - fell_at < STEADY or _opened == "falls":
		return false
	chopped = 0
	_note("stood hand struck")
	_do(m, "falls")
	return true


# --- seen -------------------------------------------------------------------------------------------------------------------------------------------------------------------------

func held_still(m) -> bool:
	if phase <= 1 and (gait == "" or m._list != gait or _moved(m)):
		play(m, "idle", 0.0, m.face)
	elif phase <= 1 and gait == "idle":
		at_ = fposmod(at_ + m.get_process_delta_time(), float(OneArm.move("idle")["long"]))
		_shows(m)
	return super(m)


## WHAT IS SHOWN OF HIM NOW: [which list, which picture, which side of him, the way he looks in it].
func shown_now(m) -> Array:
	var list: String = m._list
	if gait == list and gait != "":
		return [list, pic, int(m.art.side_of(w8.x, w8.y)[0]), w8]
	var f := Vector2.from_angle(roundf(m.face.angle() / (PI / 4.0)) * PI / 4.0)
	var si: int = m.art.side_of(m.face.x, m.face.y)[0]
	var M := OneArm.move(list)
	if M.is_empty():
		return [list, 0, si, f]
	var n: int = M["times"].size()
	var i := int(m._anim_t * m.art.fps(list))
	# (a list seen from in front only is laid as one side's)
	if not OneArm.told()["shade"].has("%d:%s" % [si, list]):
		si = 0
		f = Vector2(1, 1).normalized()
	return [list, posmod(i, n) if M["loop"] else clampi(i, 0, n - 1), si, f]


## (how much greater the fire on his staff is than it was: his last act, flesh_onearm_staff.gd)
var flare := 0.0

func _draw_things(m, hero) -> void:
	super(m, hero)
	_off_seen()
	var L := shown_now(m)
	var list: String = L[0]
	var M := OneArm.move(list)
	var on: bool = not under and m.art.name == OneArm.DRAWN and not M.is_empty()
	fx.shade_.visible = on
	if arm != null and is_instance_valid(arm):
		arm.visible = on and m.art.has(list + "+")
	if not fx.sign_.is_empty():
		_sign_lights()
		fx._sign_low()
	if not on:
		fx.ahead.visible = false
		return
	var i: int = L[1]
	var f8: Vector2 = L[3]
	var here := Iso.to_screen(m.world.x, m.world.y)
	# --- his shade, as it is painted with him
	var S: Dictionary = OneArm.told()["shade"]["%d:%s" % [L[2], list]]
	var n: int = int(S["sheet"])
	m.art._used[n] = Time.get_ticks_msec()
	fx.shade_of(m.art._sheet(n), S["at"][i], here)
	# --- the fire on his staff lights the floor
	var q: Array = M["skull"][str(L[2])][i]
	var p: Vector2 = on_floor(float(q[0]), float(q[1])) if gait == list else m.world + f8 * float(q[0]) + left(f8) * float(q[1])
	var heat := clampf(float(q[3]), 0.0, 2.2) * clampf(1.0 + float(q[2]) / 0.4, 0.0, 1.0)
	fx.skull_light(Iso.to_screen(p.x, p.y), (0.62 + 0.26 * heat) * (1.0 + 0.04 * sin(_clock * 11.0) + 0.03 * sin(_clock * 23.0)) * (1.0 + 0.3 * flare), 1.0 + 0.3 * flare)
	_shade_ahead(m, S, n)
	_opens(m, hero, on_one())
	# --- the great arm, apart from him: who stands between them is before the one and behind the other
	if not m.art.has(list + "+"):
		return
	if arm == null or not is_instance_valid(arm):
		arm = Sprite2D.new()
		arm.centered = false
		arm.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		arm.material = OneArm.arm_ink()
		m.mgr.stands.add_child(arm)
	var f: Dictionary = m.art.frame(f8.x, f8.y, list + "+", i)
	arm.texture = f["tex"]
	arm.visible = m.visible
	var a := Vector2(m.world.x, m.world.y)
	var deep := a.x + a.y + 0.03
	if gait == list and M.has("hand"):
		var h := hand_at()
		var b := Vector2(h.x, h.y)
		deep = (a.x + a.y + b.x + b.y) / 2.0
		if hero != null and is_instance_valid(hero):
			var A := here
			var B := Iso.to_screen(b.x, b.y)
			var H := Iso.to_screen(hero.world.x, hero.world.y)
			var u := clampf((H.x - A.x) / (B.x - A.x), 0.0, 1.0) if absf(B.x - A.x) > 14.0 else 0.6
			var at := a.lerp(b, u)
			var hd: float = hero.world.x + hero.world.y
			deep = minf(deep, hd - 0.06) if hd > at.x + at.y + 0.12 else maxf(deep, hd + 0.06)
	arm.position = Vector2(here.x, deep * 16.0)
	arm.offset = (f["offset"] as Vector2) + Vector2(0.0, here.y - deep * 16.0)
	if gait == list:
		_ghosts(m, M, deep)
	else:
		for s in _was:
			s.visible = false
	var mat = m._sprite.material
	if mat is ShaderMaterial and mat.has_meta("clips"):
		arm.material.set_shader_parameter("hit", mat.get_shader_parameter("hit"))


## WHO STANDS BEHIND HIM IS SEEN: there he opens to dots (flesh_onearm.gd opens), his body and his great arm each for itself.
var _seen_k := [0.0, 0.0]
func _opens(m, hero, alone: bool) -> void:
	OneArm.opens(m._sprite.material)
	var want := [0.0, 0.0]
	var at := Vector2.ZERO
	if hero != null and is_instance_valid(hero) and hero.alive:
		var o := Iso.to_screen(hero.world.x - m.world.x, hero.world.y - m.world.y)
		at = Iso.to_screen(hero.world.x, hero.world.y) - Vector2(0.0, 30.0)
		if o.y < -1.0:
			want[0] = 1.0 if (absf(o.x) < 40.0 and o.y > -64.0 if alone else absf(o.x) < 128.0 and o.y > -118.0) else 0.0
		if arm != null and is_instance_valid(arm) and arm.visible and arm.position.y > (hero.world.x + hero.world.y) * 16.0:
			if gait != "" and m._list == gait and OneArm.move(gait).has("hand"):
				var h := hand_at()
				var a := Iso.to_screen(m.world.x, m.world.y) - Vector2(0.0, 58.0)
				var b := Iso.to_screen(h.x, h.y) - Vector2(0.0, h.z * 39.19)
				want[1] = 1.0 if at.distance_to(Geometry2D.get_closest_point_to_segment(at, a, b)) < 46.0 else 0.0
			else:
				# (on his two hands: where they are is not told; they are wherever he is wide)
				want[1] = 1.0 if absf(o.x) < 128.0 and o.y > -118.0 else 0.0
	var dt: float = m.get_process_delta_time()
	for i in 2:
		_seen_k[i] = move_toward(_seen_k[i], want[i], dt * 5.0)
	if m._sprite.material is ShaderMaterial:
		m._sprite.material.set_shader_parameter("who", Vector3(at.x, at.y, 40.0 * _seen_k[0]))
	if arm != null and is_instance_valid(arm):
		OneArm.opens(arm.material)
		arm.material.set_shader_parameter("who", Vector3(at.x, at.y, 40.0 * _seen_k[1]))


## Where the arm was a picture ago, and two: while it is at its fastest.
var _was: Array = []
func _ghosts(m, M: Dictionary, deep: float) -> void:
	if _was.is_empty():
		for k in 2:
			var s := Sprite2D.new()
			s.centered = false
			s.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			s.material = ArmFx._mat(ArmFx.GHOST)
			s.material.set_shader_parameter("ink", load("res://assets/monsters/flesh_onearm_arm.png"))
			m.mgr.stands.add_child(s)
			_was.append(s)
	var t := at_
	var on: bool = act != null and (gait == "swing" and t > 0.75 and t < 1.03 or gait == "throw" and t > 1.05 and t < 1.18 or gait == "leap" and t > 0.8 and t < 1.03 or gait == "burst" and t > 0.5 and t < 0.63 or gait == "rib" and t > 0.96 and t < 1.1 or gait == "slam" and t > 1.0 and t < 1.15)
	for k in 2:
		var s: Sprite2D = _was[k]
		s.visible = on and arm.visible
		if not on:
			s.texture = null
			continue
		var j := maxi(0, pic - 1 - k)
		var r: Array = M["root"][j]
		var at := on_floor(float(r[0]), float(r[1]))
		var c := Iso.to_screen(at.x, at.y)
		var f: Dictionary = m.art.frame(w8.x, w8.y, gait + "+", j)
		s.texture = f["tex"]
		s.position = Vector2(c.x, (deep - 0.1 - 0.05 * k) * 16.0)
		s.offset = (f["offset"] as Vector2) + Vector2(0.0, c.y - s.position.y)
		s.material.set_shader_parameter("mid", c)
		s.material.set_shader_parameter("f", 0.78 * pow(0.62, k))
		s.material.set_shader_parameter("a", 0.65 - 0.18 * k)


## THE SHADE OF THE BLOW TO COME RUNS AHEAD OF IT over the floor, at the head of the wave: the swing's round him, the way the arm will go, the throw's out from his feet; and there it lies, darker
## and darker, where the arm will lie.
func _shade_ahead(m, S: Dictionary, n: int) -> void:
	var id: String = "" if act == null else act["id"]
	var k: float = fx.sign_hot
	var hit: float = {"swing": K["SWING"]["hit"], "throw": K["THROW"]["hit"], "leap": K["LEAP"]["hit"], "burst": K["BURST"]["falls"], "slam": K["SLAM"]["hit"]}.get(id, 0.0)
	if k <= 0.0 or act == null or float(act["t"]) >= hit or id == "burst" and float(act["t"]) < 0.2:
		fx.ahead.visible = false
		fx.shade_on_flags(null, [], Vector2.ZERO, 0.0, Vector4.ZERO, 0.0)
		return
	var M := OneArm.move(gait)
	var t: float = act["t"]
	var j := pic
	var strong := lerpf(0.55, 1.0, k) * clampf((t - float(_warned.get("from", 0.0))) / 0.08, 0.0, 1.0) * clampf((hit - t) / 0.05, 0.0, 1.0)
	var ran := 9999.0
	if id == "swing":
		j = _picture(M, lerpf(K["SWING"]["goes"], 1.03, clampf(fx.sign_run / 0.85, 0.0, 1.0)))
	else:
		j = _picture(M, hit)
		ran = maxf(6.0, fx.sign_run / 0.85 * THROW_FAR * Iso.to_screen(w8.x, w8.y).length())
	var r: Array = M["root"][j]
	# (a leap: where he will have gone by then)
	if id == "slam" and not act.has("by"):
		return
	var on_: Vector2 = org if not id in ["leap", "slam"] else act["org"] + act["by"]
	var at := on_ + w8 * float(r[0]) + left(w8) * float(r[1])
	var from_ := Iso.to_screen(on_.x, on_.y)
	var out := (Iso.to_screen(w8.x, w8.y)).normalized()
	var race := Vector4(from_.x, from_.y, out.x, out.y)
	fx.ahead.material.set_shader_parameter("race", race)
	fx.ahead.material.set_shader_parameter("ran", ran)
	fx.shade_of(m.art._sheet(n), S["at"][j], Iso.to_screen(at.x, at.y), strong, fx.ahead)
	fx.shade_on_flags(m.art._sheet(n), S["at"][j], Iso.to_screen(at.x, at.y), strong, race, ran)


## (the light that comes up in the joints lies on the stones round them: as long as its way is, so long is it lit)
func _sign_lights() -> void:
	var c := [Vector2.ZERO, Vector2.ZERO, Vector2.ZERO]
	var n := [0, 0, 0]
	for q in fx.sign_:
		if fx.sign_run > float(q[2]) and fx.sign_t < float(q[4]):
			var i := clampi(int(float(q[2]) / 0.85 * 3.0), 0, 2)
			c[i] += ArmFx.corner(q[0] + 0.5, q[1] + 0.5)
			n[i] += 1
	var h: float = fx.sign_hot
	for i in 3:
		if n[i] > 3:
			fx.lamp(c[i] / n[i], 120.0 + 50.0 * h, 0.2 + 0.8 * h * h + 0.1 * sin(_clock * 37.0 + i * 2.0) * h, ArmFx.PINK.lerp(ArmFx.GOLD, clampf((h - 0.72) * 3.2, 0.0, 0.9)))


func died(m) -> void:
	for s in [arm] + _was:
		if s != null and is_instance_valid(s):
			s.queue_free()
	arm = null
	_was = []
	super(m)
