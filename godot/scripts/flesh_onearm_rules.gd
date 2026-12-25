## THE FLESHMANCER WITH ONE GREAT ARM, HIS RULES (flesh_onearm.gd ONE_ARM, off: he is flesh_fight_rules.gd's, to the dot). Everything there holds, acts, life, harm; what is new:
##   HE DOES NOT GLIDE. He stands, sets off, walks round by round, halts, turns an eighth at a time round the hand that stands: each a move of its own (flesh_onearm_moves.json), and his
##     place on the floor goes with its pictures, so that what is planted stays where it was put. Once under way the arm cannot be stopped: he halts only where it swings by.
##   THE SWING is his everyday blow (about half of all he does): level, all the way round him from behind his left; it pulls him round after it; staff and knee catch him, and he is up soon.
##   THE THROW is the rare great one: over the top, off his feet, and he lies flat behind his own hand in the crater for two seconds: that is the hero's moment.
extends "res://scripts/flesh_fight_rules.gd"

const OneArm := preload("res://scripts/flesh_onearm.gd")
const ArmFx := preload("res://scripts/flesh_onearm_fx.gd")

## (the moments of his moves, as they are painted: src/art/fleshmancer_onearm_moves.ts)
static var K: Dictionary = {}
## (how near he comes; from where his throw is thrown; how seldom)
const NEAR := 2.9
const THROW_EVERY := 3
## (how far the shade of a throw runs out from him, tiles)
const THROW_FAR := 5.6
## (WHAT THE GAME ANSWERS WITH when the great arm finds the hero: held so many seconds, the screen kicked, he thrown so many tiles: docs/art/ATTACK_STANDARD.md 4.5; the harm is the old arm's)
const FORCE := {"swing": {"hold": 0.1, "kick": 6.0, "throw": 1.4}, "throw": {"hold": 0.12, "kick": 9.0, "throw": 1.6}}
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
## (a film's: what he is told to do next, in place of choosing: "" as he likes, "wait", "swing", "throw", "walk")
var bid := ""
var bid_way := Vector2.ZERO
var _raked := []
var _path: Array = []


## (new moments, borrowed till they have sounds of their own: flesh3_<name>_1.mp3)
const SND2 := {"step": ["slam", -14.0, 0.55], "turns": ["step_carpet", -12.0, 0.6], "arm_goes": ["haymaker", -5.0, 0.55], "body_drops": ["slam", -15.0, 0.7]}


func snd(id: String, take := 0) -> void:
	if not SND2.has(id) or not m_.mgr.sfx._takes_of("flesh3_" + id).is_empty():
		super(id, take)
		return
	var sfx = m_.mgr.sfx
	var was = sfx.last_player
	sfx.play(SND2[id][0], SND2[id][1])
	if sfx.last_player != null and sfx.last_player != was and sfx.last_player.playing:
		sfx.last_player.pitch_scale = float(SND2[id][2]) * randf_range(0.95, 1.05)


func begun(m) -> void:
	super(m)
	if K.is_empty():
		K = OneArm.told()["moments"]


func _new_fx(m):
	var f = ArmFx.new(m.mgr.perils)
	f.place = m.mgr.main.prison_anew if m.mgr.main != null else null
	return f


## (what is painted with him: his shade, the light of his own fire)
func own_shade() -> bool:
	return phase <= 1


## (nor the soft round shade the game lays under every figure: shadows.gd)
func lit_by_place() -> bool:
	return own_shade() and gait != ""


func own_light(want: Color) -> Color:
	return Color.WHITE if phase <= 1 else super(want)


func stand_list() -> String:
	return "idle" if phase <= 1 else super()


func walk_list() -> String:
	return "walk" if phase <= 1 else super()


func next_lists() -> Array:
	return ["idle", "off", "walk", "halt", "swing", "throw"] if phase <= 1 else super()


func _quarter(m) -> void:
	if phase > 1:
		super(m)


func way(m) -> Vector2:
	return w8 if phase <= 1 and gait != "" else super(m)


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
	if f != Vector2.ZERO:
		w8 = Vector2.from_angle(roundf(f.angle() / (PI / 4.0)) * PI / 4.0)
	m.face = w8
	pic = _picture(M, at)
	var r: Array = M["root"][pic]
	org = m.world - w8 * float(r[0]) - left(w8) * float(r[1])
	m._set_list(list, true)
	_shows(m)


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
		if m.mgr.clear(to.x, to.y, 0.42) or not m.mgr.clear(m.world.x, m.world.y, 0.42):
			m.world = to
		else:
			# (a wall holds him: his floor stays with him)
			org += m.world - to
	m.face = w8
	if m._list != gait:
		m._set_list(gait, true)
	m._anim_t = (pic + 0.5) / float(m.art.fps(gait))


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
	play(m, "idle", late, f)
	if hero != null and act == null:
		_stands(m, hero)


## HE GOES ABOUT with one arm.
func _about(m, dt: float, hero) -> void:
	if phase > 1:
		super(m, dt, hero)
		return
	bodyless = 0.0
	m._cd -= dt * float(m.frenzy())
	if gait == "" or not m._list == gait:
		play(m, "idle", 0.0, m.face)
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
	elif gait == "idle":
		at_ = fposmod(at_, float(M["long"]))
		_stands(m, hero)
	elif at_ >= float(M["long"]):
		_after(m, hero)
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
			_rakes(m, at_ > 0.05 and at_ < 0.36)


## (the way he goes, on the picture, radians on the floor's ellipse)
func _ahead() -> float:
	var o := Iso.to_screen(w8.x, w8.y)
	return atan2(o.y * 2.0, o.x)


## (what flies up round the great hand is laid behind it and behind him, wherever he comes to lie: nothing hides them)
func _behind(m, p: Vector2) -> float:
	return minf(0.0, m.world.x + m.world.y - p.x - p.y) - 0.6


func _hand_lands(m, k: float) -> void:
	var h := hand_at()
	var p := Vector2(h.x, h.y)
	fx.press(p, 50.0, 0.9)
	fx.burst(p, 92.0, 40.0, k, _behind(m, p), _ahead(), 1.15)
	fx.bits(p, 8, 44.0, 20.0, _behind(m, p))
	hero_.kick(1.6)
	snd("step")


func _feet_land(m) -> void:
	fx.burst(m.world + w8 * 0.2, 50.0, 20.0, 0.5, -1.2, _ahead(), 1.4)
	hero_.kick(0.8)


## The fingers dragged over the stones: each its own furrow, begun and ended where it likes.
func _rakes(_m, on: bool) -> void:
	if not on:
		if not _raked.is_empty():
			_raked[0]["open"] = false
		_raked = []
		return
	var h := hand_at()
	var c := Iso.to_screen(h.x, h.y)
	if _raked.is_empty():
		_raked = [fx.rake_begins(), c, 0.0]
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


## Shall he halt as the arm swings by? Where the hero is near enough, or no longer before him.
func _stops(m, hero) -> bool:
	if bid == "walk":
		return false
	if not hero.alive or bid == "wait":
		return true
	# (he comes to stand 1.2 tiles on)
	var to: Vector2 = hero.world - (m.world + w8 * 0.7)
	return to.length() < NEAR + 0.3 or absf(w8.angle_to(to)) > 0.6 or not m.mgr.clear(m.world.x + w8.x * 2.6, m.world.y + w8.y * 2.6, 0.5)


## What he sees of a place from where he stands: how far before him, how far to his left.
func seen(p: Vector2) -> Vector2:
	return Vector2((p - org).dot(w8), (p - org).dot(left(w8)))


## HE STANDS: a blow, a turn, a step, or he waits.
func _stands(m, hero) -> void:
	if not hero.alive or bid == "wait":
		return
	var to: Vector2 = hero.world + hv * 0.25 - m.world
	var d := to.length()
	if bid == "turn" and bid_way != Vector2.ZERO:
		to = bid_way
	var turn: int = clampi(roundi(w8.angle_to(to) / (PI / 4.0)), -1, 1)
	if m._cd <= 0.0 and (bid in ["", "swing", "throw"]) and m.sees_hero(hero):
		var s := seen(hero.world + hv * 0.35)
		var great_: bool = bid == "throw" or bid == "" and blows >= THROW_EVERY - 1 and great.get("throw", 0.0) <= 0.0
		if great_ and absf(s.y) < 0.95 and s.x > 3.2 and s.x < 5.5:
			_do(m, "throw")
			return
		if bid != "throw" and d < 3.5 and w8.angle_to(to) > -1.75 and w8.angle_to(to) < 0.7:
			_do(m, "swing")
			return
	if turn != 0:
		# (a positive angle is to his right: the screen's y runs down)
		play(m, "turnR" if turn > 0 else "turnL", 0.0, w8.rotated(turn * PI / 4.0))
		snd("turns")
		return
	if bid == "turn":
		return
	if d > NEAR + (1.3 if bid == "throw" or bid == "" and blows >= THROW_EVERY - 1 else 0.0) and m.mgr.clear(m.world.x + w8.x * 1.6, m.world.y + w8.y * 1.6, 0.45):
		play(m, "off", 0.0, w8)


# --- HIS TWO BLOWS -----------------------------------------------------------------------------------------------------------------------------------------------------------------

func _do(m, id: String, more := {}) -> void:
	if not id in ["swing", "throw"]:
		super(m, id, more)
		return
	act = {"id": id, "i": -1, "t": 0.0, "long": float(OneArm.move(id)["long"]), "list": id}
	act.merge(more)
	m.state = "act"
	m.mgr.used[id] = m.mgr.used.get(id, 0) + 1
	_note(id)
	if id == "throw":
		blows = 0
		great["throw"] = 9.0
	else:
		blows += 1
	play(m, id, 0.0, w8)
	_path = _struck_by(id)
	fx.sign_on(_sign_of(_path), 1.0 if id == "swing" else 1.45)
	snd("arm_up")


## THE GREAT ARM'S OWN WAY through a blow, on the floor: [when, his shoulder, its finger tips], a picture at a time, from where it breaks loose to where it lies.
func _struck_by(id: String) -> Array:
	var M := OneArm.move(id)
	var from: float = K["SWING"]["goes"] if id == "swing" else float(K["THROW"]["hit"]) - 0.001
	var till: float = K["SWING"]["down"] if id == "swing" else float(K["THROW"]["hit"]) + 0.001
	var out: Array = []
	for i in M["times"].size():
		if float(M["times"][i]) < from or float(M["times"][i]) > till:
			continue
		var h: Array = M["hand"][i]
		var r: Array = M["root"][i]
		var b := on_floor(float(r[0]), float(r[1]))
		var k := on_floor(float(h[0]), float(h[1]))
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
	var thr: bool = act["id"] == "throw"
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
	if act == null or not act["id"] in ["swing", "throw"]:
		super(m, dt, hero)
		return
	var A: Dictionary = act
	var t0: float = A["t"]
	A["t"] = t0 + dt * float(m.rage())
	var t1: float = A["t"]
	at_ = minf(t1, A["long"])
	var at := func(T: float) -> bool: return t0 < T and t1 >= T
	_shows(m)
	var swing: bool = A["id"] == "swing"
	var goes: float = K["SWING"]["goes"] if swing else 0.64
	var hit: float = K["SWING"]["hit"] if swing else K["THROW"]["hit"]
	# --- the sign: the shade races ahead, the stones leap and lie loose, the joints burn; the arm goes through them
	if not fx.sign_.is_empty():
		fx.sign_t = t1
		fx.sign_run = 1.25 * smoothstep(0.1, 0.66 * hit, t1)
		fx.sign_hot = pow(clampf((t1 - 0.14) / (hit - 0.16), 0.0, 1.0), 1.0 if swing else 0.7)
		if t1 > hit + 0.7:
			fx.sign_off()
	_rakes(m, t1 > 0.12 and t1 < 0.53)
	for T in [0.2, 0.33, 0.46]:
		if at.call(T):
			var h := hand_at()
			fx.burst(Vector2(h.x, h.y), 34.0, 14.0, 0.45, -0.8, INF, PI, 0.5)
	if at.call(goes):
		var h := hand_at()
		fx.bits(Vector2(h.x, h.y), 10, 46.0, 26.0, -0.3)
		fx.burst(Vector2(h.x, h.y), 52.0, 22.0, 0.6, -1.0)
		snd("arm_goes")
	if at.call(hit - 0.2):
		preload("res://scripts/boss_voices.gd").cry(m, "effort")
	if swing:
		_swings(m, A, t0, t1, hero, at)
	else:
		_throws(m, A, t0, t1, hero, at)
	if t1 >= float(A["long"]):
		at_ = t1
		act = null
		m.state = "chase"
		m._cd = 0.25
		_after(m, hero)


## The great arm finds him.
func _finds(m, hero, id: String, way_: Vector2) -> void:
	var F: Dictionary = FORCE[id]
	var n := log_.size()
	last_force = {"blow": id, "from": hero.world, "hold": 0.0, "kick": float(F["kick"]), "throw": 0.0}
	strike(m, hero, "arm", -1.0, way_.normalized() * float(F["throw"]))
	hero.kick(float(F["kick"]))
	if log_.size() > n and str(log_.back()[1]).begins_with("HIT"):
		last_force["hold"] = float(F["hold"])
		last_force["throw"] = float(F["throw"])
		if m.mgr.fx != null and m.mgr.fx.has_method("hold_for"):
			m.mgr.fx.hold_for(float(F["hold"]))


func _swings(m, A: Dictionary, t0: float, t1: float, hero, at: Callable) -> void:
	# (it strikes where it is, from the picture before to this one)
	if not A.get("hit", false) and t1 >= float(K["SWING"]["goes"]) and t0 <= float(K["SWING"]["down"]):
		for i in range(1, _path.size()):
			if float(_path[i][0]) <= t0 or float(_path[i - 1][0]) > t1:
				continue
			for k in [0.0, 0.25, 0.5, 0.75, 1.0]:
				var q: Array = [0.0, _path[i - 1][1].lerp(_path[i][1], k), _round(_path[i - 1][1], _path[i - 1][2], _path[i][2], k), _round(_path[i - 1][1], _path[i - 1][3], _path[i][3], k)]
				if not A.get("hit", false) and _under(hero.world, q, false) < 0.12:
					A["hit"] = true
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
		snd("arm_blow")
		hero.kick(4.0)
		fx.press(p, 60.0, 1.0, 1.5)
		# (thrown on ahead of it, the way it came; and out to all sides but his)
		fx.burst(p, 150.0, 66.0, 1.4, _behind(m, p), atan2(c.y * 2.0, c.x) + 0.8, 1.15)
		fx.bits(p, 14, 76.0, 32.0, _behind(m, p))
		fx.cracks(p, 26.0, 74.0, 5, 1.4)
	if at.call(K["SWING"]["caught"]):
		fx.burst(m.world, 40.0, 16.0, 0.5, -0.8)
		hero.kick(1.6)
		snd("falls")
	_rakes(m, t1 > 1.66 and t1 < 1.95)


func _throws(m, A: Dictionary, _t0: float, t1: float, hero, at: Callable) -> void:
	var hit: float = K["THROW"]["hit"]
	if at.call(hit):
		var P: Array = _path[0]
		var p: Vector2 = P[3] + (P[2] - P[3]) * 0.2
		snd("slap")
		hero.kick(8.0)
		var lies: float = float(K["THROW"]["lies"]) - hit
		fx.crater(p, 62.0, lies + 0.9)
		fx.burst(p, 176.0, 78.0, 1.5, _behind(m, p) - 0.3, _ahead(), 1.5)
		fx.bits(p, 22, 104.0, 56.0, _behind(m, p))
		# (away from him, he comes down behind it)
		var o := Iso.to_screen(w8.x, w8.y)
		fx.fly(p, 9, 100.0, 44.0, _behind(m, p), atan2(o.y * 2.0, o.x), 1.9)
		if _under(hero.world, P, true) < 0.12:
			A["hit"] = true
			_finds(m, hero, "throw", hero.world - p if hero.world.distance_to(p) > 0.1 else w8)
	if at.call(K["THROW"]["falls"]):
		# (and he after it)
		var b := on_floor(1.25, 0.0)
		fx.burst(b, 78.0, 32.0, 0.7, -1.2)
		hero.kick(3.4)
		snd("falls")
	if at.call(2.47):
		fx.burst(on_floor(1.6, 0.0), 40.0, 16.0, 0.45, -1.0)
		snd("body_drops")


## How much of a blow reaches him: caught on his knee a little more, and flat behind his own hand most of it.
func _through(m, dmg: float, over_time: bool) -> float:
	if phase <= 1 and act != null and act["id"] in ["swing", "throw"]:
		var t: float = act["t"]
		if act["id"] == "throw" and t > float(K["THROW"]["falls"]) and t < float(K["THROW"]["lies"]) + 0.4:
			return dmg * THROUGH["onback"]
		if act["id"] == "swing" and t > float(K["SWING"]["caught"]) - 0.1 and t < float(K["SWING"]["up"]) + 0.2:
			return dmg * THROUGH["lies"]
		return dmg * lerpf(0.42, THROUGH["arm"], clampf((fat - 0.36) / 0.5, 0.0, 1.0))
	return super(m, dmg, over_time)


# --- seen -------------------------------------------------------------------------------------------------------------------------------------------------------------------------

func held_still(m) -> bool:
	if phase <= 1 and (gait == "" or m._list != gait):
		play(m, "idle", 0.0, m.face)
	elif phase <= 1 and gait == "idle":
		at_ = fposmod(at_ + m.get_process_delta_time(), float(OneArm.move("idle")["long"]))
		_shows(m)
	return super(m)


func _draw_things(m, hero) -> void:
	super(m, hero)
	var on: bool = phase <= 1 and gait != "" and not under and m.art.name == OneArm.DRAWN and m.art.has(gait + "+")
	if arm != null and is_instance_valid(arm):
		arm.visible = on
	fx.shade_.visible = on
	if not on:
		return
	var M := OneArm.move(gait)
	var si: int = m.art.side_of(w8.x, w8.y)[0]
	var here := Iso.to_screen(m.world.x, m.world.y)
	# --- his shade, as it is painted with him
	var S: Dictionary = OneArm.told()["shade"]["%d:%s" % [si, gait]]
	var n: int = int(S["sheet"])
	m.art._used[n] = Time.get_ticks_msec()
	fx.shade_of(m.art._sheet(n), S["at"][pic], here)
	# --- the fire on his staff lights the floor
	var q: Array = M["skull"][str(si)][pic]
	var p := on_floor(float(q[0]), float(q[1]))
	var heat := clampf(float(q[3]), 0.0, 2.2)
	fx.skull_light(Iso.to_screen(p.x, p.y), (0.62 + 0.26 * heat) * (1.0 + 0.04 * sin(_clock * 11.0) + 0.03 * sin(_clock * 23.0)))
	if not fx.sign_.is_empty():
		if act == null or not act["id"] in ["swing", "throw"]:
			fx.sign_off()
		else:
			_sign_lights()
			fx._sign_low()
	_shade_ahead(m, S, n)
	# --- the great arm, apart from him: who stands between them is before the one and behind the other
	if arm == null or not is_instance_valid(arm):
		arm = Sprite2D.new()
		arm.centered = false
		arm.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
		arm.material = OneArm.arm_ink()
		m.mgr.stands.add_child(arm)
	var f: Dictionary = m.art.frame(w8.x, w8.y, gait + "+", pic)
	arm.texture = f["tex"]
	arm.visible = m.visible
	var h := hand_at()
	var a := Vector2(m.world.x, m.world.y)
	var b := Vector2(h.x, h.y)
	var deep := (a.x + a.y + b.x + b.y) / 2.0
	if hero != null and is_instance_valid(hero):
		var A := here
		var B := Iso.to_screen(b.x, b.y)
		var H := Iso.to_screen(hero.world.x, hero.world.y)
		var u := clampf((H.x - A.x) / (B.x - A.x), 0.0, 1.0) if absf(B.x - A.x) > 14.0 else 0.6
		var L := a.lerp(b, u)
		var hd: float = hero.world.x + hero.world.y
		deep = minf(deep, hd - 0.06) if hd > L.x + L.y + 0.12 else maxf(deep, hd + 0.06)
	arm.position = Vector2(here.x, deep * 16.0)
	arm.offset = (f["offset"] as Vector2) + Vector2(0.0, here.y - deep * 16.0)
	_ghosts(m, M, deep)
	var mat = m._sprite.material
	if mat is ShaderMaterial and mat.has_meta("clips"):
		arm.material.set_shader_parameter("hit", mat.get_shader_parameter("hit"))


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
	var on: bool = act != null and (gait == "swing" and t > 0.75 and t < 1.03 or gait == "throw" and t > 1.05 and t < 1.18)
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
	var k: float = fx.sign_hot
	var swing: bool = act != null and act["id"] == "swing"
	var hit: float = K["SWING"]["hit"] if swing else K["THROW"]["hit"]
	if k <= 0.0 or act == null or float(act["t"]) >= hit:
		fx.ahead.visible = false
		fx.shade_on_flags(null, [], Vector2.ZERO, 0.0, Vector4.ZERO, 0.0)
		return
	var M := OneArm.move(gait)
	var t: float = act["t"]
	var j := pic
	var strong := lerpf(0.55, 1.0, k) * clampf((t - 0.1) / 0.08, 0.0, 1.0) * clampf((hit - t) / 0.05, 0.0, 1.0)
	var ran := 9999.0
	if swing:
		j = _picture(M, lerpf(K["SWING"]["goes"], 1.03, clampf(fx.sign_run / 0.85, 0.0, 1.0)))
	else:
		j = _picture(M, hit)
		ran = maxf(6.0, fx.sign_run / 0.85 * THROW_FAR * Iso.to_screen(w8.x, w8.y).length())
	var r: Array = M["root"][j]
	var at := on_floor(float(r[0]), float(r[1]))
	var from_ := Iso.to_screen(org.x, org.y)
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
