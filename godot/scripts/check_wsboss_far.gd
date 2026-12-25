## THE WARPED WORDSMITH FOUGHT FROM FAR (check_wsboss_anew_film.gd, whose run and direction this is): one who strikes from six to eight tiles and never comes to stand beside him, but in Frostbite's calm.
##   `--film=far` the film, his entrance to his end (`--class=ranger --rangeranew=1`)
##   `--film=farcasts --part=saddle|foot --kite=7 --class=<c> --cap=<s> --seed=<n>`: every move by turns against such a one; line WSFAR: of each how often, how often it struck him, how often it came nearer, how
##   far he had to go while it lasted; how long the boss walked after him, how long he was out of the picture.
extends "res://scripts/check_wsboss_anew_film.gd"

const AF := preload("res://scripts/act3/ws_anew_floor.gd")
const FAR := {
	"far": [["charge", "charge:in", "power", "frost", "stomp", "flame", "lightning", "charge:left"], ["eruption", "blight", "scald", "wildfire", "thunder", "fumes", "avalanche", "frostbite"], 0.94],
}
const MID := Vector2(12, 12)
var _went := {}
var _last_at := Vector2.ZERO
var _cast_at := []
var _walked := 0.0
var _walk_most := 0.0
var _unseen := 0.0
var _unseen_most := 0.0
var _unseen_all := 0.0
var _all := 0.0
var _goal_at := Vector2.INF
var _goal_t := 0.0


func fight(main, hero, d: String) -> void:
	KEEP = float(main._arg("kite")) if main._arg("kite") != "" else 7.2
	_staged = false
	# (he rolls as often as a player's thumb would)
	EVADE_EVERY = 2.0
	for k in FAR:
		FILMS_MORE[k] = FAR[k]
	await super(main, hero, d)
	print("WSFAR the longest he walked after the hero %.1f s; out of the picture at most %.1f s together, %.1f s of %.0f in all" % [_walk_most, _unseen_most, _unseen_all, _all])


## How whole he is in the picture, and how long he walks after the hero.
func _seen() -> void:
	if not is_instance_valid(_b) or _b.dead or _b.waits or _b.cine != null:
		return
	var dt: float = M.get_process_delta_time()
	_all += dt
	var foot: bool = not _b.h2.in_saddle()
	var o: Vector2 = _b.get_global_transform_with_canvas().origin
	var z: float = _b.get_global_transform_with_canvas().get_scale().y
	var v: Vector2 = M.get_viewport().get_visible_rect().size
	# (from his feet to the top of his head, the hero's too)
	var up := (62.0 if foot else 88.0) * z
	var a: Vector2 = h.get_global_transform_with_canvas().origin
	if o.x < 24.0 * z or o.x > v.x - 24.0 * z or o.y - up < 0.0 or o.y > v.y or a.x < 8.0 or a.x > v.x - 8.0 or a.y - 30.0 * z < 0.0 or a.y > v.y:
		_unseen += dt
		_unseen_all += dt
		_unseen_most = maxf(_unseen_most, _unseen)
		if OS.has_environment("WS_BLOWS") and Engine.get_process_frames() % 20 == 0:
			print("WSUNSEEN he %s hero %s of %s, zoom %.2f, up %.0f, tiles %s %s" % [o.round(), a.round(), v, z, up, _b.world.round(), h.world.round()])
	else:
		_unseen = 0.0
	if _b.h2.act == null and _b.world.distance_to(_last_at) > 0.2 * dt:
		_walked += dt
		_walk_most = maxf(_walk_most, _walked)
	else:
		_walked = 0.0
	_last_at = _b.world


func _direct() -> void:
	_seen()
	super()


## Where he goes to stand: `far` tiles from the boss, on the floor, seen: at the boss's side on the picture rather than over or under him, the nearest such place that no sign lies over.
func _place_far(far: float) -> Vector2:
	var best: Vector2 = h.world
	var least := INF
	# (as his boar dies he is thrown clear of it: off from where he comes down, not from the boar)
	var him: Vector2 = _b.world
	if _b.h2._id() == "wsboss:fall":
		him = WX.fall_landing(_b.world.x, _b.world.y, float(_b.h2.a1.get("fx", 1.0)), float(_b.h2.a1.get("fy", 0.0)))
	for i in 48:
		for r in [far - 0.8, far, far + 0.7]:
			var q: Vector2 = him + Vector2.from_angle(TAU * i / 48.0) * r
			if q.distance_to(MID) > 7.1:
				continue
			var on := Iso.to_screen(q.x - him.x, q.y - him.y)
			var cost: float = q.distance_to(h.world) * 0.55 + absf(r - far) * 0.5 + maxf(0.0, absf(on.y) - 34.0) * 0.07 + (0.0 if on.y > -10.0 else 0.8)
			# (not through him)
			var by := Geometry2D.get_closest_point_to_segment(him, h.world, q).distance_to(him)
			cost += maxf(0.0, 3.4 - by) * 1.6
			if AF.marked(q, 0.5):
				cost += 6.0
			if cost < least:
				least = cost
				best = q
	return best


var _round := 0.0
var _by_side := 0.0


func _bolts(p: Dictionary) -> bool:
	for s in p["lay"].get("spots", []):
		if float(p["t"]) > float(s["t"]) - 0.5 and float(p["t"]) < float(s["t"]) + float(s.get("r", 0.6)) + 0.4:
			return true
	return false


## (`--swipehold=1`: out of the way with the plain roll, no trap left where he stood)
func _roll_it() -> void:
	if M._arg("swipehold") == "1" and h.auto_lunge != Vector2.INF:
		h.auto_roll = h.auto_lunge
		h.auto_lunge = Vector2.INF


func _bare() -> void:
	if M._arg("bare") != "":
		for c in M.get_children():
			if c is CanvasLayer:
				c.visible = false
		h.bar_off = true
		preload("res://scripts/shadows.gd").NO_RING = true
		_wiped()
	if M._touch != null:
		M._touch.on = true
	M.loot.msgs.clear()


func _hands() -> void:
	_bare()
	h.auto_whirl = false
	_roll_it()
	if not is_instance_valid(_b) or _b.dead:
		return
	if _b.h2._id() == "wsboss:meld" and M._arg("bare") != "":
		# (the melds the film shows whole are not struck out of his hands)
		_b.h2.act["lost"] = -9.0
	_far_hands()


func _far_hands() -> void:
	var id: String = _b.h2._id()
	var t: float = _b.h2.act["t"] if _b.h2.act != null else 0.0
	var off: Vector2 = h.world - _b.world
	if id == "wsboss:fall":
		h.auto_attack = false
		if _goal_at == Vector2.INF or _goal_t <= 0.0:
			_goal_at = _place_far(6.4)
			_goal_t = 0.5
		_goal_t -= M.get_process_delta_time()
		_walk(_goal_at - h.world, 0.3)
		return
	if int(_b.h2.a1.get("dying", 0)) != 0:
		h.auto_attack = false
		_walk(off.normalized() * 4.6 - off if off.length() < 4.4 else Vector2.ZERO, 0.1)
		return
	# FROSTBITE: against all he has learned he runs IN, to him, before the gale is loose; and shoots from there
	var gale := false
	for p in M._monsters.perils.list:
		if str(p.get("a1", "")) == "wsboss:frostbite" and float(p["t"]) < 4.75:
			gale = true
		if str(p.get("a1", "")) == "wsboss:avalanche" and float(p["t"]) < float(p["dur"]) - 2.0:
			var f := Vector2(p["fx"], p["fy"])
			var side := Vector2(f.y, -f.x) * float(p["lay"].get("side", 1))
			var goal := MID + side * 7.15 + f * clampf((h.world - MID).dot(f), -2.4, 2.4)
			h.auto_attack = h.world.distance_to(goal) < 0.4
			if not h.auto_attack:
				_walk(goal - h.world, 0.15)
			return
	if gale or (id == "wsboss:meld" and _b.h2.meld_of() == "frostbite" and t > 1.0):
		# (beside him on the picture, on the side he comes from, so that both are seen)
		if _by_side == 0.0:
			_by_side = 1.0 if Iso.to_screen(off.x, off.y).x >= 0.0 else -1.0
		var goal: Vector2 = _b.world + Vector2(1.0, -0.8).normalized() * 1.45 * _by_side
		if h.world.distance_to(goal) > (0.55 if off.length() < 1.6 else 0.2):
			_walk(goal - h.world, 0.1)
			# (the last of the way he throws himself, if it is late)
			if gale and off.length() > 2.6:
				h.auto_lunge = goal
				_roll_it()
		else:
			h.auto_dir = Vector2.ZERO
			h._turn((_b.world - h.world).normalized())
			h.auto_attack = true
		return
	# (THUNDER: every ring hangs over where he stands, and its clap rolls out from it: he keeps running round the floor, and the bolts fall behind him)
	for p in M._monsters.perils.list:
		if str(p.get("a1", "")) == "wsboss:thunder" and _bolts(p):
			var on: Vector2 = h.world - MID
			if _round == 0.0:
				_round = 1.0 if h.world.y >= h.world.x else -1.0
			h.auto_attack = false
			_walk(MID + (on.normalized() if on.length() > 0.4 else Vector2(0.7, 0.7)).rotated(0.5 * _round) * 5.6 - h.world, 0.05)
			return
	_round = 0.0
	_by_side = 0.0
	# (what the good player does to get out of a blow stands)
	if not h.auto_attack and h.auto_dir != Vector2.ZERO and AF.marked(h.world, 0.35):
		_goal_at = Vector2.INF
		return
	if _from_ball():
		return
	_goal_t -= M.get_process_delta_time()
	var d := off.length()
	if _goal_at == Vector2.INF and (d < 6.0 or d > KEEP + 1.4 or absf(Iso.to_screen(off.x, off.y).y) > 62.0) and _goal_t <= 0.0:
		_goal_at = _place_far(KEEP)
		_goal_t = 0.9
	if _goal_at != Vector2.INF:
		if h.world.distance_to(_goal_at) < 0.35 or AF.marked(_goal_at, 0.3) or _goal_t < -1.6:
			_goal_at = Vector2.INF
		else:
			var step: Vector2 = h.world + (_goal_at - h.world).normalized() * 0.7
			if not AF.marked(step, 0.3) or AF.marked(h.world, 0.3):
				_walk(_goal_at - h.world, 0.1)
				return
			_goal_at = Vector2.INF
	h.auto_dir = Vector2.ZERO
	h._turn(-off.normalized())
	# (not a step or a shot longer in a place his sign lies over)
	h.auto_attack = true


func _cast() -> void:
	super()
	if not is_instance_valid(_b) or _b.dead or _b.waits or _b.cine != null:
		return
	_seen()
	_hands_far_cast.call_deferred()
	if _casts.is_empty():
		return
	var c: Array = _casts[-1]
	if _cast_at.is_empty() or not is_same(_cast_at[0], c):
		_close_cast()
		_cast_at = [c, h.world.distance_to(_b.world), 0.0, h.world, 99.0, h.world]
	_cast_at[2] += h.world.distance_to(_cast_at[3])
	_cast_at[3] = h.world
	_cast_at[4] = minf(_cast_at[4], h.world.distance_to(_b.world))


func _close_cast() -> void:
	if _cast_at.is_empty():
		return
	var W: Dictionary = _went.get_or_add(str(_cast_at[0][0]), {"n": 0, "hit": 0, "nearer": 0, "far": 0.0, "from": 0.0, "moved": 0})
	W["n"] += 1
	W["from"] += _cast_at[1]
	W["far"] += _cast_at[2]
	W["nearer"] += 1 if _cast_at[4] < _cast_at[1] - 1.5 else 0
	W["moved"] += 1 if _cast_at[2] > 1.5 else 0


func _hands_far_cast() -> void:
	if is_instance_valid(_b) and not _b.dead:
		h.auto_whirl = false
		_roll_it()
		if M._arg("hand") == "careless":
			# (he keeps his distance, and sees no sign)
			var off: Vector2 = h.world - _b.world
			h.auto_attack = off.length() > KEEP - 1.5
			h.auto_dir = Vector2.ZERO
			if not h.auto_attack:
				_walk(_place_far(KEEP) - h.world, 0.2)
			return
		_far_hands()


func casts() -> void:
	await super()
	_close_cast()
	for c in _casts:
		if c.size() > 2 and _went.has(str(c[0])):
			_went[str(c[0])]["hit"] += 1
	for k in _went:
		var W: Dictionary = _went[k]
		print("WSFAR %-10s %2d times, he %.1f tiles off as it began: struck him %d, came nearer %d, made him go %d (%.1f tiles each)" % [k, W["n"], W["from"] / W["n"], W["hit"], W["nearer"], W["moved"], W["far"] / W["n"]])
