## THE FLESHMANCER WITH ONE GREAT ARM, HIS WHOLE FIGHT (check_flesh_onearm.gd begins it: `--only=onearm --what=...`):
##   `--what=fight`   a real fight, both lives real: `--cls=`, `--hands=mid|none|far|farstill`, `--seed=`, `--secs=`, `--from=2` (begins with that act), `--tell=1` every thing he does as he does it
##                    `--hold=1` he stays in that act and nobody dies; ends with how often each move found him
##   `--what=deadly`  heroes one after another, `--n=2` fights each, `--hands=`: DEADLY lines (run it with --headless)
##   `--what=acts`    pictures of what the acts are made of: `--pose=` which, a picture every `--every=` frames, nothing written over them
## Its hands see what a player sees: the stones that stand up out of the floor (flesh_onearm_fx.gd sign_), the rib in the air, the ring, the hand that walks.
extends "res://scripts/check_flesh_fight.gd"

const OneArm := preload("res://scripts/flesh_onearm.gd")
const Last := preload("res://scripts/flesh_onearm_last.gd")


func run(main, _hero, d: String) -> void:
	M = main
	dir = d
	var s := int(M._arg("seed")) if M._arg("seed") != "" else 7
	seed(s)
	rng.seed = s
	if M._arg("what") == "deadly":
		await _deadly()
		return
	await _floor(M._arg("cls") if M._arg("cls") != "" else "warrior")
	if boss == null or not OneArm.ONE_ARM:
		print("ONEARM WRONG: no boss, or the switch is off")
		return
	# (the plain Fleshmancer: no words of his own; and nobody came through his gate: every picture anew he would be told to wait)
	boss.words = []
	boss.half = []
	boss.carries = []
	boss.title = "Fleshmancer"
	if M._arg("clean") == "1":
		_bared()
	if M._arg("musiconly") != "":
		# (the same run with the music alone: every other sound shut)
		for i in AudioServer.bus_count:
			if not AudioServer.get_bus_name(i) in ["Master", "Music"]:
				AudioServer.set_bus_mute(i, true)
	if M._arg("what") == "acts":
		M.get_tree().process_frame.connect(func() -> void:
			if is_instance_valid(boss):
				boss.waits = false)
		await _acts_seen()
		return
	var r: Dictionary = await _fight(M._arg("hands") if M._arg("hands") != "" else "mid")
	r["cls"] = h.cls
	print("ONEARM FIGHT %s" % [r])
	print("ONEARM MOVES %s" % [_counted()])


func _fight(hands: String) -> Dictionary:
	_say = []
	_lost = {}
	_life_was = 0.0
	_quiet = [0.0, 0.0, 0.0]
	_last_answer = -1.0
	_gaps = {}
	_far_t = 0.0
	var r: Dictionary = await super(hands)
	r["longest with nothing"] = _gaps
	r["far"] = snappedf(_far_t, 0.1)
	r["moves"] = _counted()
	r["lost"] = _lost
	return r


# --- what he did -------------------------------------------------------------------------------------------------------------------------------------------------------------------

var _say: Array = []
var _lost := {}
var _life_was := 0.0
var _quiet: Array = []
var _last_answer := -1.0
var _gaps := {}
var _far_t := 0.0
## (what of his is an answer to a hero wherever he stands)
const ANSWER := ["swing", "throw", "rib", "call", "burst", "crack", "leap", "slap", "calls", "swims", "stuck", "one beat", "tears loose", "bids", "takes", "shakes", "puts", "gives", "sink"]


## [how often, how often it found him] of each of his moves.
func _counted() -> Dictionary:
	var ai = boss.h2 if is_instance_valid(boss) else null
	var out := {}
	if ai == null:
		return out
	for q in ai.log_:
		var w: String = q[1]
		var hit := w.begins_with("hit ") or w.begins_with("HIT ") and not w.begins_with("HIT arm") and not w.begins_with("HIT burst") and not w.begins_with("HIT slap")
		if w.begins_with("HIT ") and not hit:
			continue
		var k := w.get_slice(" ", 1) if hit else w
		if not out.has(k):
			out[k] = [0, 0]
		out[k][1 if hit else 0] += 1
	return out


## (where the hero stood as a swing began, and as it came: how far off, which way of his; and whether it found him)
var _swing := {}
func _swings_told(ai) -> void:
	if M._arg("tell") == "":
		return
	if ai.act != null and ai.act["id"] in ["swing", "throw", "leap"]:
		var o: Vector2 = h.world - boss.world
		var now := [snappedf(o.length(), 0.1), roundi(rad_to_deg(ai.w8.angle_to(o)))]
		if not is_same(_swing.get("act"), ai.act):
			_swing = {"act": ai.act, "id": ai.act["id"], "from": now, "late": _half_asleep()}
		if ai.act["t"] < 0.86:
			_swing["at"] = now
	elif not _swing.is_empty():
		print("ONEARM BLOW %s: he stood %s, then %s; %s %s" % [_swing["id"], _swing["from"], _swing.get("at"), ("HIT at %.2f" % _swing["act"].get("when", 0.0)) if _swing["act"].get("hit", false) else "missed", "(half asleep)" if _swing["late"] else ""])
		_swing = {}


func _frame() -> void:
	await super()
	if not is_instance_valid(boss) or boss.h2 == null:
		return
	var ai = boss.h2
	# (`--hold=2`: he stays in that act, and nobody dies: to count by)
	if M._arg("hold") != "" and ai.phase >= int(M._arg("hold")):
		boss.life = maxf(boss.life, boss.max_life * [0.9, 0.9, 0.5, 0.15][ai.phase])
		h.life = h.max_life
		h.barrier = h.max_barrier
		ai.in_act = minf(ai.in_act, 30.0)
		ai.bodyless = 0.0
	_swings_told(ai)
	# (where his life goes: a share of it by what he is at, act by act)
	if _life_was > boss.life:
		var key := "%d %s" % [ai.phase, ai.act["id"] if ai.act != null else ("under" if ai.under else "goes about")]
		_lost[key] = snappedf(float(_lost.get(key, 0.0)) + 100.0 * (_life_was - boss.life) / boss.max_life, 0.1)
	_life_was = boss.life
	# (how long nothing of his is under way)
	var now: float = ai._clock
	var busy: bool = ai.act != null and str(ai.act["id"]) in ANSWER or not ai.ring.is_empty() or ai.get("tube") != null or not ai.beats.is_empty() or not ai.swim.is_empty() or ai.ribs.any(func(q): return q["state"] in ["fly", "home"])
	if busy or _last_answer < 0.0:
		_last_answer = now
	_gaps[ai.phase] = maxf(float(_gaps.get(ai.phase, 0.0)), snappedf(now - _last_answer, 0.1))
	if h.world.distance_to(boss.world) > 5.0:
		_far_t += M.get_process_delta_time()
	if M._arg("where") != "" and _n % int(M._arg("where")) == 0:
		print("ONEARM WHERE %.1f act %d, he %s looks %s, %s %.2f, cd %.2f, sees %s, bodies %d, great %s; the hero %s, %.1f tiles, far for %.1f" % [now, ai.phase, (boss.world - ai.hall).snapped(Vector2(0.1, 0.1)), ai.w8.snapped(Vector2(0.1, 0.1)), ai.act["id"] if ai.act != null else ai.gait, ai.at_, boss._cd, boss.sees_hero(h), ai.bodies.size(), ai.great, (h.world - ai.hall).snapped(Vector2(0.1, 0.1)), h.world.distance_to(boss.world), ai.far_for])


# --- what a player sees of it ---------------------------------------------------------------------------------------------------------------------------------------------------------

var _of: Array = []
var _cells := {}

func _signs_now() -> Dictionary:
	var L: Array = boss.h2.fx.sign_
	if not is_same(L, _of) or L.size() != _cells.get("n", -1):
		_of = L
		_cells = {"n": L.size()}
		for q in L:
			for a in q[5].x:
				for b in q[5].y:
					_cells[Vector2i(q[0] + a, q[1] + b)] = float(q[4])
	return _cells


func _half_asleep() -> bool:
	return posmod(_n / 80, 3) == 0


## Whether (`p`) will be struck within `soon` seconds by what can be seen of him, no more.
func _hot(p: Vector2, soon: float) -> bool:
	var ai = boss.h2
	var fx = ai.fx
	if fx == null:
		return false
	# (half asleep: half as soon)
	var by := soon * 1.4
	if not fx.sign_.is_empty() and fx.sign_run > 0.05:
		var S := _signs_now()
		var t: float = fx.sign_t
		for o in [Vector2.ZERO, Vector2(0.3, 0), Vector2(-0.3, 0), Vector2(0, 0.3), Vector2(0, -0.3)]:
			var c := Vector2i(floori((p.x + o.x) * 2.0), floori((p.y + o.y) * 2.0))
			if S.has(c) and float(S[c]) > t - 0.06 and float(S[c]) < t + by:
				return true
	for r in ai.ribs:
		if r["state"] in ["fly", "home"]:
			var a: Vector2 = r["f"] if r["state"] == "fly" else (boss.world - r["from"]).normalized()
			if absf((p - r["from"]).cross(a)) < 0.75 and (p - r["from"]).dot(a) > float(r["t"]) * 17.0 - 0.5:
				return true
	var late: float = 0.2 if soon > 0.3 else 0.5
	if ai.hand_ != null and is_instance_valid(ai.hand_) and ai.hand_.h2.act == "claw" and ai.hand_.h2.at > late and ai.hand_.h2.at < 0.6 and p.distance_to(ai.hand_.world) < 1.45:
		return true
	if not ai.ring.is_empty() and ai.ring["open"] < 0.0 and absf(p.distance_to(ai.ring["c"]) - ai.ring["r"]) < 0.5:
		return true
	return false


const NEAR_ONES := ["warrior", "brawler", "rogue", "necromancer", "assassin", "gladiator", "cleric"]


## What a player would go for now: [where, how near].
func _goal() -> Array:
	var ai = boss.h2
	var near: float = 1.4 if h.cls in NEAR_ONES else 4.2
	if ai.heart != null and is_instance_valid(ai.heart):
		return [ai.heart.world, near]
	if not ai.ring.is_empty() and ai.ring["open"] < 0.0 and ai.ring["t"] > 0.9:
		var best = null
		for s in ai.cords:
			if is_instance_valid(s) and s.h2.i >= 0 and (best == null or s.world.distance_to(h.world) < best.world.distance_to(h.world)):
				best = s
		if best != null:
			return [best.world, near]
	if ai.act != null:
		match str(ai.act["id"]):
			"takes":
				if not ai.cords.is_empty() and is_instance_valid(ai.cords[0]) and ai.cords[0].world.distance_to(h.world) < 5.0:
					return [ai.cords[0].world, near]
			"slap":
				if ai.act["t"] > 0.3 and _n / 200 % 3 != 0:
					return [ai._hand_at(boss, -int(ai.act["s"]), true), near]
			"sink":
				# (one who knows it is there before him; most are not)
				if ai.act["t"] > 0.7 and _n / 300 % 2 == 0 and ai.act["b"]["at"].distance_to(h.world) < 5.5:
					return [ai.act["b"]["at"], minf(near, 1.2)]
	if ai.phase == 1:
		for r in ai.ribs:
			if r["state"] == "stands" and r["at"].distance_to(h.world) < 4.0:
				return [r["at"], near]
		if boss.world.distance_to(h.world) > 3.2 or ai.under:
			for b in ai.bodies:
				if b["at"].distance_to(h.world) < 3.0 and b["up"] < 0.0:
					return [b["at"], near]
	# (the hand he stands on, where the hero is before him)
	if ai.phase == 2 and ai.one and ai.gait in ["idle1", "turn1L", "turn1R"] and near < 2.0:
		var k: Vector3 = ai.hand_at()
		if h.world.distance_to(Vector2(k.x, k.y)) < 2.2:
			return [Vector2(k.x, k.y), near]
	if ai.hand_ != null and is_instance_valid(ai.hand_) and ai.hand_.world.distance_to(h.world) < 1.6:
		return [ai.hand_.world, near]
	if ai.under:
		return [Vector2.INF, 0.0]
	return [boss.world, near]


func _play(hands: String) -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	var p: Vector2 = h.world
	var ai = boss.h2
	_n += 1
	if hands.begins_with("film"):
		_film_hand(p, ai, hands == "filmfar")
		return
	# (a middling hand: it sees what comes as often late as not)
	if not hands in ["none", "farstill"] and _hot(p, 0.12 if _half_asleep() else 0.42):
		var best := _way_out(p, 14)
		if best != Vector2.ZERO:
			_go(best)
			return
	if hands in ["far", "farstill"]:
		_far_hand(p, ai)
		return
	var g := _goal()
	if g[0] == Vector2.INF:
		if hands != "none" and ai.phase >= 3 and ai.H != null and ai.given > Last.FIRST:
			# (off the vessels, if there is bare stone near)
			var q: Dictionary = ai.H.near(p)
			if float(q["d"]) < (2.5 if posmod(_n / 300, 2) == 0 else 1.2):
				var e: Vector2 = p - q["at"]
				_go(e if e.length() > 0.05 else Vector2(1, 0.4))
		return
	var to: Vector2 = g[0] - p
	h._turn(to.normalized())
	if to.length() > g[1]:
		if hands == "none" or not _hot(p + to.normalized() * 0.6, 0.35):
			_go(to)
		return
	h.auto_attack = true


func _way_out(p: Vector2, steps: int) -> Vector2:
	var best := Vector2.ZERO
	var best_d := INF
	for i in 16:
		var w := Vector2.from_angle(i * TAU / 16.0)
		for k in range(1, steps):
			var q := p + w * 0.3 * k
			if not M._monsters.clear(q.x, q.y, 0.3) or 0.3 * k >= best_d:
				break
			if not _hot(q, 0.5):
				best_d = 0.3 * k
				best = w
				break
	return best


## One who keeps six to eight tiles off, and shoots; and is never driven into a corner: he looks for a new place in good time, and does not run past him.
var _spot := Vector2.INF
func _far_hand(p: Vector2, ai) -> void:
	var g := _goal()
	var from: Vector2 = boss.world if not ai.under else (ai.hall if ai.phase >= 3 else p + Vector2(7, 0))
	var at: Vector2 = g[0] if g[0] != Vector2.INF else boss.world
	var d := p.distance_to(from)
	if _spot == Vector2.INF and (d < 5.6 or d > 8.6 or not M._monsters.sees(p, at)):
		_spot = _place_off(p, from)
	if _spot != Vector2.INF:
		if p.distance_to(_spot) < 0.4 or _n % 45 == 0:
			_spot = Vector2.INF
		else:
			_go(_spot - p, false)
			return
	h._turn((at - p).normalized())
	h.auto_attack = not ai.under or ai.heart != null


func _place_off(p: Vector2, from: Vector2) -> Vector2:
	var hall: Vector2 = boss.h2.hall
	var best := p
	var v := -INF
	for x in range(-7, 8):
		for y in range(-9, 10):
			var q := hall + Vector2(x, y) * 1.4
			if not M._monsters.clear(q.x, q.y, 0.5):
				continue
			var way := q.distance_to(p)
			var by := from.distance_to(Geometry2D.get_closest_point_to_segment(from, p, q))
			var open := true
			for k in range(1, ceili(way * 2.0)):
				var o := p.lerp(q, k / (way * 2.0))
				if not M._monsters.clear(o.x, o.y, 0.32):
					open = false
					break
			if not open:
				continue
			var k := -1.4 * absf(q.distance_to(from) - 7.0) - 0.4 * way - (3.0 * maxf(0.0, 3.4 - by) if by < p.distance_to(from) - 0.3 else 0.0) - 0.7 * maxf(0.0, q.distance_to(hall) - 6.0) - (3.0 if not M._monsters.sees(q, from) else 0.0)
			if k > v:
				v = k
				best = q
	return best


# --- THE HANDS OF A FILM: a good player, seen: he stands beside him, never before him nor behind; steps or rolls out of the stones that stir; goes in when it pays; and draws him to the middle ---

## (nothing written over the picture)
func _bared() -> void:
	load("res://scripts/shadows.gd").NO_RING = true
	boss.draw.connect(func() -> void: boss._bar = 0.0)
	for n in M.fx.get_children():
		if n is CanvasItem and "pass_id" in n:
			n.draw.connect(func() -> void: M.fx.floaters.clear())


var _rolled := -9.0
var _hold_spot := Vector2.INF
var _spot_t := -9.0
var _side_of := 1.0
var _swam := 0
var _was_under := false


func _clock() -> float:
	return boss.h2._clock


func _film_hand(p: Vector2, ai, far: bool) -> void:
	var now := _clock()
	# --- out of what will be struck; in time, and if it is late with a roll
	if _hot(p, 0.4):
		var best := _way_out(p, 14)
		if best != Vector2.ZERO:
			if _hot(p, 0.2) and now - _rolled > 3.0 or now - _rolled > 9.0 and _hot(p, 0.3):
				_rolled = now
				h.auto_roll = p + best * 3.0
			_go(best, false)
			_hold_spot = Vector2.INF
			return
	if h.roll != null and h.roll.active():
		return
	if ai.act != null and ai.act["id"] in ["puts", "gives"] or ai.phase >= 3 and ai.given < Last.THERE:
		# (nothing reaches him now: he stands off, and looks)
		_film_stand(p, _off_place(p, ai, 4.6, 6.4), ai.hall if ai.phase >= 3 else boss.world, 0.0)
		return
	if far:
		_film_far(p, ai)
		return
	var g := _goal()
	if ai.phase >= 3:
		if ai.under and not _was_under:
			_swam += 1
			_hold_spot = Vector2.INF
		_was_under = ai.under
	if g[0] == Vector2.INF:
		_film_stand(p, _off_place(p, ai, 3.4, 5.6), ai.hall, 0.6)
		return
	# --- beside what pays, and at it
	var at: Vector2 = g[0]
	if ai.heart != null and is_instance_valid(ai.heart) and at == ai.heart.world:
		at = ai.hall
		g[1] = 2.5
	if _hold_spot == Vector2.INF or now - _spot_t > 0.5 or _hold_spot.distance_to(at) > float(g[1]) + 0.35:
		_hold_spot = _by_him(p, ai, at, float(g[1]) - 0.1)
		_spot_t = now
	if p.distance_to(_hold_spot) > (0.7 if p.distance_to(at) < float(g[1]) + 0.1 else 0.3):
		_go(_round_him(p, _hold_spot, ai) - p, false)
		return
	h._turn((at - p).normalized())
	h.auto_attack = true


## A place at `at` to strike from: near, to the side of him as he is seen, off his arm, off what stirs, toward the middle.
func _by_him(p: Vector2, ai, at: Vector2, r: float) -> Vector2:
	var best := p
	var v := INF
	var b: Vector2 = boss.world
	var hand := Vector2.INF
	if ai.gait != "" and boss._list == ai.gait and OneArm.move(ai.gait).has("hand"):
		var k: Vector3 = ai.hand_at()
		hand = Vector2(k.x, k.y)
	for k in 24:
		var q: Vector2 = at + Vector2.from_angle(k * TAU / 24.0) * r
		if not M._monsters.clear(q.x, q.y, 0.4):
			continue
		var on: Vector2 = Iso.to_screen(q.x - b.x, q.y - b.y)
		var arm_: float = 9.0 if hand == Vector2.INF else q.distance_to(Geometry2D.get_closest_point_to_segment(q, b + (hand - b) * 0.25, hand))
		var c: float = q.distance_to(p) * 0.8 + 0.25 * q.distance_to(ai.hall + Vector2(-1.5, -1.5))
		c += 7.0 if on.y > 4.0 and absf(on.x) < 50.0 else (5.0 if on.y < -6.0 and absf(on.x) < 40.0 else 0.0)
		c += 5.0 if arm_ < 0.95 and at == b else 0.0
		c += 8.0 if _hot(q, 0.5) else 0.0
		if ai.phase >= 3 and ai._hidden(q):
			c += 6.0
		if c < v:
			v = c
			best = q
	return best


## The way there, round him and not through him.
func _round_him(p: Vector2, to: Vector2, ai) -> Vector2:
	var c: Vector2 = boss.world
	var r := 1.0
	if ai.under or ai.phase >= 3 and p.distance_to(ai.hall) < 4.5:
		c = ai.hall
		r = 2.4
	var near := Geometry2D.get_closest_point_to_segment(c, p, to)
	if near.distance_to(c) > r or p.distance_to(to) < 0.8:
		return to
	var side := signf((to - p).cross(c - p))
	return c + (near - c).normalized() * (r + 0.5) if near.distance_to(c) > 0.2 else c + (to - p).normalized().rotated(-side * PI / 2.0) * (r + 0.5)


## Where he stands off: between so near and so far of him (or of the heart), seen, on open floor, off the vessels, never far down in the picture where the near walls are.
func _off_place(p: Vector2, ai, near: float, far: float) -> Vector2:
	var now := _clock()
	if _hold_spot != Vector2.INF and now - _spot_t < 2.2 and not _hot(_hold_spot, 0.6):
		return _hold_spot
	var c: Vector2 = ai.hall if ai.phase >= 3 else boss.world
	var best := p
	var v := -INF
	for x in range(-9, 5):
		for y in range(-11, 7):
			var q: Vector2 = ai.hall + Vector2(x, y)
			var d := q.distance_to(c)
			if d < near or d > far or not M._monsters.clear(q.x, q.y, 0.5) or _hot(q, 0.6):
				continue
			var on: Vector2 = Iso.to_screen(q.x - c.x, q.y - c.y)
			var k: float = -0.45 * q.distance_to(p) - (4.0 if on.y < -10.0 and absf(on.x) < 120.0 else 0.0) - (2.0 if absf(on.x) < 70.0 else 0.0) - 0.3 * maxf(0.0, q.distance_to(ai.hall) - 5.0)
			if ai.phase >= 3:
				var e: float = ai.H.near(q)["d"] if ai.H != null and ai.given > Last.FIRST else 3.0
				# (every other time he stands where he may be reached)
				k += 1.1 * minf(e, 3.0) if _swam % 2 == 1 else -1.4 * absf(e - 1.7)
			# (he does not stand like a post)
			if now - _spot_t > 2.2 and q.distance_to(p) < 1.0:
				k -= 1.2
			if k > v:
				v = k
				best = q
	_hold_spot = best
	_spot_t = now
	return best


func _film_stand(p: Vector2, to: Vector2, look: Vector2, slack: float) -> void:
	if p.distance_to(to) > 0.35 + slack:
		_go(_round_him(p, to, boss.h2) - p, false)
	else:
		h._turn((look - p).normalized())


## FROM FAR: six to eight tiles off, all the time; he shoots when the way is clear, and moves before he is reached.
func _film_far(p: Vector2, ai) -> void:
	var now := _clock()
	var g := _goal()
	var from: Vector2 = boss.world if not ai.under else ai.hall
	var at: Vector2 = g[0] if g[0] != Vector2.INF else from
	var d := p.distance_to(from)
	if _hold_spot != Vector2.INF and (p.distance_to(_hold_spot) < 0.4 or _hot(_hold_spot, 0.5) or now - _spot_t > 2.5):
		_hold_spot = Vector2.INF
	if _hold_spot == Vector2.INF and (d < 5.4 or d > 8.4 or not M._monsters.sees(p, at) or now - _spot_t > 4.5):
		_hold_spot = _far_place(p, from, ai)
		_spot_t = now
		if _hold_spot.distance_to(p) < 0.5:
			_hold_spot = Vector2.INF
	if _hold_spot != Vector2.INF:
		_go(_hold_spot - p, false)
		return
	h._turn((at - p).normalized())
	h.auto_attack = not ai.under or ai.heart != null


func _far_place(p: Vector2, from: Vector2, ai) -> Vector2:
	var best := p
	var v := -INF
	for x in range(-10, 5):
		for y in range(-12, 7):
			var q: Vector2 = ai.hall + Vector2(x, y)
			if not M._monsters.clear(q.x, q.y, 0.5) or _hot(q, 0.6):
				continue
			var by := from.distance_to(Geometry2D.get_closest_point_to_segment(from, p, q))
			var on: Vector2 = Iso.to_screen(q.x - from.x, q.y - from.y)
			var way := q.distance_to(p)
			# (both in the picture: rather to a side of him than straight above or below)
			var k: float = -1.5 * absf(q.distance_to(from) - 6.8) - 0.35 * way - (3.0 * maxf(0.0, 3.6 - by) if by < p.distance_to(from) - 0.3 else 0.0) - 0.012 * maxf(0.0, absf(on.y) - 90.0) - (3.0 if not M._monsters.sees(q, from) else 0.0)
			if ai.phase >= 3 and ai.H != null and ai.given > Last.FIRST:
				k += 0.6 * minf(float(ai.H.near(q)["d"]), 2.6) - (5.0 if ai._hidden(q) else 0.0)
			if way < 0.8:
				k -= 1.0
			if k > v:
				v = k
				best = q
	return best


# --- PICTURES OF HIS ACTS ----------------------------------------------------------------------------------------------------------------------------------------------------------------

func _bare() -> void:
	if is_instance_valid(M):
		for n in M.get_children():
			if n is CanvasLayer:
				n.visible = false


func _acts_seen() -> void:
	load("res://scripts/shadows.gd").NO_RING = true
	RenderingServer.frame_pre_draw.connect(_bare)
	boss.draw.connect(func() -> void: boss._bar = 0.0)
	for n in M.fx.get_children():
		if n is CanvasItem and "pass_id" in n:
			n.draw.connect(func() -> void: M.fx.floaters.clear())
	h.unhurt = true
	h.bar_off = true
	boss.waits = false
	M._speech = null
	if boss.state == "sleep":
		boss.wake_up()
	# (into his hall)
	h.world = M._free_near(boss.world + Vector2(3.0, 2.0))
	h._place()
	for k in 30:
		await _tick()
	var ai = boss.h2
	for b in ai.bodies.duplicate():
		if str(M._arg("alone")) == "1":
			ai.bodies.erase(b)
			ai.Things.away(b["s"])
	for q in M._arg("pose").split(","):
		await _one(ai, q)
	RenderingServer.frame_pre_draw.disconnect(_bare)
	print("ONEARM ACTS done")


var _keep_great := true
func _tick() -> void:
	h.life = h.max_life
	M.fx.floaters.clear()
	boss.waits = false
	boss._bar = 0.0
	boss._said_t = 0.0
	boss.life = maxf(boss.life, boss.max_life * (0.8 if boss.h2 == null or boss.h2.phase <= 1 else (0.5 if boss.h2.phase == 2 else 0.2)))
	M.loot.points = 0
	for d in M.loot._drops:
		if is_instance_valid(d["node"]):
			d["node"].queue_free()
	M.loot._drops.clear()
	await M.get_tree().process_frame


## (into the act a thing belongs to, with nothing else going on)
func _to_act(ai, n: int) -> void:
	var t := 0
	while (ai.act != null or ai.phase < n) and t < 900:
		boss._cd = 99.0
		if ai.phase < n and ai.act == null and not ai.under:
			ai._go_to = Vector2.INF
			boss.life = boss.max_life * (0.6 if ai.phase <= 1 else 0.3)
			boss.world = M._free_near(ai.hall + (Vector2(2.6, 2.4) if ai.phase <= 1 else ai._aside(boss) - ai.hall))
			ai._do(boss, "puts" if ai.phase <= 1 else "gives")
		await _tick()
		t += 1
	boss._cd = 99.0


func _shoot(name: String, secs: float, every: int, each := Callable()) -> void:
	var n := 0
	var t := 0.0
	while t < secs:
		if each.is_valid():
			each.call(t)
		if n % every == 0:
			await _snap("%s_%03d" % [name, n])
		await _tick()
		t += M.get_process_delta_time()
		n += 1


func _one(ai, what: String) -> void:
	var every := int(M._arg("every")) if M._arg("every") != "" else 4
	var name := what.get_slice(":", 0)
	var a1 := what.get_slice(":", 1) if ":" in what else ""
	var near := func(d: Vector2) -> void:
		h.world = M._free_near(boss.world + d)
		h._place()
		h._turn((boss.world - h.world).normalized())
	match name:
		"rib", "call", "takes", "sink", "onback", "reel":
			boss.world = M._free_near(ai.hall)
			ai.gait = ""
			boss.face = Vector2.from_angle(float(a1) * PI / 4.0) if a1 != "" else Vector2(1, 0)
			ai.play(boss, "idle", 0.0, boss.face)
			ai.great = {"rib": 99.0, "takes": 99.0, "body": 99.0, "throw": 99.0}
			near.call(ai.w8 * (5.6 if name == "rib" else 3.4) + ai.w8.orthogonal() * 1.2)
			boss._cd = 99.0
			for k in 10:
				await _tick()
			match name:
				"rib", "reel":
					ai._do(boss, name)
					await _shoot(what.replace(":", "_"), 2.4, every)
					if name == "rib":
						for r in ai.ribs:
							r["t"] = 9.0
						boss._cd = 0.0
						await _shoot("call_" + a1, 2.6, every)
				"takes":
					if ai.bodies.is_empty():
						print("ONEARM no body")
						return
					var b: Dictionary = ai.bodies[0]
					boss.world = M._free_near(b["at"] - ai.w8 * 4.2)
					ai.play(boss, "idle", 0.0, ai.w8)
					ai._do(boss, "takes", {"b": b})
					await _shoot(what.replace(":", "_"), 3.2, every)
				"sink", "onback":
					if ai.bodies.is_empty():
						print("ONEARM no body")
						return
					var b: Dictionary = ai.bodies[0]
					var there := name == "onback"
					ai._do(boss, "sink", {"b": b})
					await _shoot(what.replace(":", "_"), 4.4 if there else 3.4, every, func(t: float) -> void:
						if t > 0.7 and t < 1.6:
							h.world = b["at"] + (Vector2(0.9, 0.5) if there else Vector2(2.9, -0.6))
							h._place()
							h._turn((b["at"] - h.world).normalized()))
			while ai.act != null:
				await _tick()
		"leap", "walk1", "falls1", "turn1":
			await _to_act(ai, 2)
			if not ai.one:
				ai._do(boss, "shakes")
				while ai.act != null:
					await _tick()
			if ai.hand_ != null:
				ai.Things.away(ai.hand_)
				ai.hand_ = null
			ai.great["ring"] = 99.0
			boss.world = M._free_near(ai.hall - Vector2(1, 0) * 2.0)
			boss.face = Vector2.from_angle(float(a1) * PI / 4.0) if a1 != "" else Vector2(1, 0)
			ai.play(boss, "idle1", 0.0, boss.face)
			near.call(ai.w8 * 5.0 + ai.w8.orthogonal() * 0.6)
			boss._cd = 99.0
			ai.bid = "wait"
			for k in 10:
				await _tick()
			match name:
				"leap":
					ai._do(boss, "leap", {"aim": Vector2(5.0, 0.4)})
				"walk1":
					ai.bid = "walk"
					ai.play(boss, "walk1", 0.13, ai.w8)
				"falls1":
					ai._do(boss, "falls")
				"turn1":
					ai.play(boss, "turn1R", 0.0, ai.w8.rotated(PI / 4.0))
			await _shoot(what.replace(":", "_"), 3.0, every)
			ai.bid = ""
			while ai.act != null:
				await _tick()
		"puts", "shakes", "slap", "ring":
			if name == "puts":
				boss.world = M._free_near(ai.hall)
				near.call(Vector2(3.2, 0.6))
				ai._do(boss, "puts")
				await _shoot(name, 3.4, every)
				return
			await _to_act(ai, 2)
			boss.world = M._free_near(ai.hall)
			near.call(Vector2(3.0, 1.2))
			ai._do(boss, {"shakes": "shakes", "slap": "slap", "ring": "calls"}[name], {"s": 1})
			await _shoot(name, 3.0 if name != "ring" else 7.0, every)
			while ai.act != null:
				await _tick()
		"gives":
			await _to_act(ai, 2)
			boss.world = ai._aside(boss)
			near.call(Vector2(2.6, 2.6))
			boss.life = boss.max_life * 0.32
			ai._do(boss, "gives")
			await _shoot(name, 8.0, every)
		"swims", "stuck", "beat", "bite":
			await _to_act(ai, 3)
			while ai.given < Last.THERE + 0.3 or ai.act != null:
				await _tick()
			ai.swim = {}
			ai.row = 0 if name in ["swims", "stuck"] else 1
			ai.great = {"beat": 0.0 if name == "beat" else 99.0, "bite": 0.0 if name == "bite" else 99.0}
			var spot := Vector2(3.6, 1.4)
			if a1 != "":
				spot = Vector2(float(a1.get_slice("/", 0)), float(a1.get_slice("/", 1)))
			h.world = M._free_near(ai.hall + spot)
			h._place()
			boss._cd = 0.0
			await _shoot(what.replace(":", "_").replace("/", "_"), {"swims": 3.6, "stuck": 4.6, "beat": 8.0, "bite": 8.0}[name], every, func(_t: float) -> void:
				h._turn((ai.hall - h.world).normalized()))
			while ai.act != null:
				await _tick()
		"end":
			await _to_act(ai, 3)
			while ai.given < Last.THERE + 0.3 or ai.act != null:
				await _tick()
			h.world = M._free_near(ai.hall + Vector2(4.4, 1.0))
			h._place()
			boss.life = 1.0
			boss._die()
			await _shoot(name, 9.0, every)
