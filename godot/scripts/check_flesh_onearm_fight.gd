## THE FLESHMANCER WITH ONE GREAT ARM, HIS WHOLE FIGHT (check_flesh_onearm.gd begins it: `--only=onearm --what=...`):
##   `--what=fight`   a real fight, both lives real: `--cls=`, `--hands=mid|none|far|farstill`, `--seed=`, `--secs=`, `--from=2` (begins with that act), `--tell=1` every thing he does as he does it
##                    `--hold=1` he stays in that act and nobody dies; ends with how often each move found him
##   `--what=deadly`  heroes one after another, `--n=2` fights each, `--hands=`: DEADLY lines (run it with --headless)
##   `--what=allsigns`  each of his moves that strikes the floor: how much of what it strikes lies under stones that stir, and a still at half its warning and at nine tenths of it
##   `--what=close`   his loose split (rules: `_still_comes`) at a hero who stands close under him, from eight sides: how much of what it strikes a player sees when 60 of 100 of its warning are
##                    still to come, a still of each; and one that gives way: how long its flags take to sink
##   `--what=acts`    pictures of what the acts are made of: `--pose=` which, a picture every `--every=` frames, nothing written over them
## Its hands see what a player sees: the stones that stand up out of the floor (flesh_onearm_fx.gd sign_), the rib in the air, the ring, the hand that walks.
extends "res://scripts/check_flesh_fight.gd"

const OneArm := preload("res://scripts/flesh_onearm.gd")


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
	if M._arg("what") == "plan":
		# (the hall from above: `.` open, `#` shut, `m` the middle; and what stands in it that burns)
		h.world = M._free_near(boss.world + Vector2(3.0, 2.0))
		h._place()
		if boss.state == "sleep":
			boss.wake_up()
		for k in 12:
			await M.get_tree().process_frame
			boss.waits = false
		for r in M.map.rooms:
			if r["kind"] == "boss":
				for y in range(int(r["y"]) - 1, int(r["y"]) + int(r["h"]) + 1):
					var row := ""
					for x in range(int(r["x"]) - 1, int(r["x"]) + int(r["w"]) + 1):
						row += "m" if Vector2i(x, y) == Vector2i(boss.h2.hall.floor()) else ("." if M.map.walkable(x, y) else "#")
					print("PLAN %3d %s" % [y, row])
				print("PLAN hall %s, from %d,%d" % [boss.h2.hall, r["x"], r["y"]])
		# (where the hall's own fires are: the middle of each of their glows, from the middle of the hall, dots; and his workshop's candles)
		var c: Vector2 = Iso.to_screen(boss.h2.hall.x, boss.h2.hall.y)
		for q in M.look._anim:
			var g = q["node"]
			if g != null and is_instance_valid(g) and g is Sprite2D and (g.global_position + g.offset * g.scale - c).length() < 900.0:
				print("PLAN burns %s at %s offset %s size %s scale %s frames %s" % [g.name, (g.global_position - c).round(), g.offset, g.region_rect.size, g.scale, (q["frames"] as Array).slice(0, 4)])
		var shop = M._monsters.stands.get_node_or_null("FleshWorkshop")
		for q in shop._put if shop != null else []:
			if q["what"] in ["candles", "table"]:
				print("PLAN %s %s" % [q["what"], ((q["scr"] as Vector2) - c).round()])
		return
	if M._arg("what") == "close":
		M.get_tree().process_frame.connect(func() -> void:
			if is_instance_valid(boss):
				boss.waits = false)
		await _close_splits()
		return
	if M._arg("what") == "allsigns":
		M.get_tree().process_frame.connect(func() -> void:
			if is_instance_valid(boss):
				boss.waits = false)
		await _all_signs()
		return
	# (with `--soundlog=` its sounds are written down from here on, and its music recorded by itself: sfx_log.gd)
	print("ONEARM MUSIC FROM %d" % Engine.get_process_frames())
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
	_ms = {}
	load("res://scripts/flesh_onearm_rules.gd").TIMED = true
	load("res://scripts/flesh_onearm_rules.gd").took.clear()
	_far_t = 0.0
	_vain = 0.0
	_in_vain = 0.0
	_last_spot = Vector2.INF
	_is = {}
	_open_row = []
	if _film():
		M.get_tree().process_frame.connect(_walks_off)
	var r: Dictionary = await super(hands)
	if _film():
		M.get_tree().process_frame.disconnect(_walks_off)
	r["longest with nothing"] = _gaps
	r["far"] = snappedf(_far_t, 0.1)
	r["longest after him in vain"] = snappedf(_in_vain, 0.1)
	r["moves"] = _counted()
	r["lost"] = _lost
	r["seen"] = _seen_told()
	var T: Array = load("res://scripts/flesh_onearm_rules.gd").took
	if M._arg("tell") != "":
		var W := T.duplicate()
		W.sort_custom(func(a, b) -> bool: return a[1] > b[1])
		print("ONEARM SLOWEST %s" % [W.slice(0, 24).map(func(q): return "act %d %s: %.1f ms" % [q[0], q[2], q[1] / 1000.0])])
	for k in [1, 2, 3]:
		var L := T.filter(func(q): return q[0] == k).map(func(q): return q[1] / 1000.0)
		if not L.is_empty():
			r["his own ms a picture, act %d" % k] = "%.2f, one of a hundred over %.2f" % [_mean(L), _over(L)]
	if M._arg("tell") != "" and is_instance_valid(boss) and boss.h2 != null:
		# (his last act, all he did and when: seconds since it began)
		var L: Array = boss.h2.log_
		var from := 0.0
		for q in L:
			if q[1] == "cut":
				from = q[0]
		print("ONEARM LAST %s" % [L.filter(func(q): return from > 0.0 and q[0] >= from).map(func(q): return "%.1f %s" % [q[0] - from, q[1]])])
	r["ms a picture"] = _ms.keys().map(func(k): return "act %d: %.2f, one of a hundred over %.2f" % [k, _mean(_ms[k]), _over(_ms[k])])
	return r


## (what the whole of the game's scripts take a picture, thousandths of a second: run it headless)
var _ms := {}
func _mean(L: Array) -> float:
	return L.reduce(func(a, b): return a + b, 0.0) / maxf(1.0, L.size())


func _over(L: Array) -> float:
	var q := L.duplicate()
	q.sort()
	return q[int(q.size() * 0.99)] if not q.is_empty() else 0.0


# --- what he did -------------------------------------------------------------------------------------------------------------------------------------------------------------------

var _say: Array = []
var _lost := {}
var _life_was := 0.0
var _quiet: Array = []
var _last_answer := -1.0
var _gaps := {}
var _far_t := 0.0
var _vain := 0.0
var _in_vain := 0.0
## (what of his is an answer to a hero wherever he stands)
const ANSWER := ["swing", "throw", "rib", "call", "burst", "crack", "leap", "slap", "calls", "takes", "shakes", "puts", "sink", "cut", "flame", "skulls", "ribs", "slam"]


## HOW MUCH OF HIM IS SEEN (helpers' page 47.3: whole and on his feet or his hands at least 80 of 100 of the time; helpless on the floor at most 8 to 10; all his openings together at most 25 to 30; never the
## same one twice running): what he is at in each picture of the fight, as seconds of it: "up", "down" (he lies there and can do nothing), "away" (in the floor).
var _is := {}
var _open_row: Array = []
var _open_was := ""
func _how_he_is(ai) -> Array:
	var K: Dictionary = ai.K
	var id: String = "" if ai.act == null else str(ai.act["id"])
	var t: float = 0.0 if ai.act == null else float(ai.act["t"])
	var one: bool = ai.on_one()
	var down := false
	var open := ""
	match id:
		"throw":
			down = t > float(K["THROW"]["falls"]) and t < float(K["THROW"]["lies"])
			open = "throw" if down else ""
		"leap":
			down = t > float(K["LEAP"]["falls"]) and t < float(K["LEAP"]["lies"]) + float(ai.act.get("under", 0.0))
			open = "leap" if down else ""
		"reel":
			down = t > float(K["REEL"]["down"]) and t < float(K["REEL"]["up"])
			open = "reel"
		"onback":
			down = t > float(K["ONBACK"]["falls"]) and t < float(K["ONBACK"]["over"])
			open = "onback"
		"falls":
			down = t > float(K["FALLS1"]["down"]) and t < float(K["FALLS1"]["up"]) if one else t > 0.5 and t < 2.0
			open = "falls"
		"cut":
			down = t < float(K["CUT"]["caught"])
		"slam":
			# (he leans on his hand: he is up, and it is the hero's moment)
			open = "slam" if t > float(K["SLAM"]["hit"]) and t < float(K["SLAM"]["lies"]) else ""
		"takes":
			open = "takes" if not ai.cords.is_empty() else ""
	var away: bool = ai.under or id == "sink" and t > float(K["SINK"]["through"]) or id == "burst" and t < float(K["BURST"]["out"])
	return ["away" if away else ("down" if down else "up"), open]


func _seen_told() -> Dictionary:
	var out := {}
	for k in [1, 2, 3, 0]:
		var q := {}
		var all := 0.0
		for w in ["up", "down", "away", "open"]:
			var v: float = (_is.get("%d %s" % [k, w], 0.0) if k > 0 else [1, 2, 3].reduce(func(a, b): return a + float(_is.get("%d %s" % [b, w], 0.0)), 0.0))
			q[w] = v
			all += v if w != "open" else 0.0
		for w in q:
			q[w] = roundi(100.0 * q[w] / maxf(0.1, all))
		out["act %d" % k if k > 0 else "all"] = "up %d, down %d, away %d; open %d" % [q["up"], q["down"], q["away"], q["open"]]
	out["openings"] = " ".join(_open_row)
	return out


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
	# (a leap that finds him is told twice, as a leap and as the slap whose harm it has: what is left are the slaps)
	if out.has("slap"):
		out["slap"][1] = ai.log_.filter(func(q): return str(q[1]).begins_with("HIT slap")).size() - ai.log_.filter(func(q): return str(q[1]) == "hit leap").size()
	return out


## (where the hero stood as a swing began, and as it came: how far off, which way of his; and whether it found him)
var _swing := {}
func _swings_told(ai) -> void:
	if M._arg("tell") == "":
		return
	if ai.act != null and ai.act["id"] in ["swing", "throw", "leap", "slap"]:
		var o: Vector2 = h.world - boss.world
		var now := [snappedf(o.length(), 0.1), roundi(rad_to_deg(ai.w8.angle_to(o)))]
		if not is_same(_swing.get("act"), ai.act):
			_swing = {"act": ai.act, "id": ai.act["id"], "from": now, "late": _half_asleep()}
		if ai.act["t"] < 0.86:
			_swing["at"] = now
			if ai.act.has("aim") and ai.act["aim"] is Vector2 and ai.act["id"] == "slap":
				# (a slap: how far from where it comes down)
				_swing["at"] = [snappedf(h.world.distance_to(ai.act["aim"]), 0.1), "from it"]
				if not _swing.has("then"):
					_swing["then"] = true
					_swing["from"] = [snappedf(h.world.distance_to(ai.act["aim"]), 0.1), "from it as it was aimed"]
	elif not _swing.is_empty():
		print("ONEARM BLOW %s: he stood %s, then %s; %s %s" % [_swing["id"], _swing["from"], _swing.get("at"), ("HIT at %.2f" % _swing["act"].get("when", 0.0)) if _swing["act"].get("hit", false) else "missed", "(half asleep)" if _swing["late"] else ""])
		_swing = {}


## HE IS DEAD: the hero steps back from him, to a side where both are seen, and looks.
var _last_spot := Vector2.INF
func _walks_off() -> void:
	if not _film() or not is_instance_valid(boss) or not boss.dead or not h.alive or boss.h2 == null or boss.h2.phase < 3:
		return
	var p: Vector2 = h.world
	if _last_spot == Vector2.INF:
		var v := INF
		_last_spot = p
		for x in range(-8, 9):
			for y in range(-8, 9):
				var q: Vector2 = boss.world + Vector2(x, y) * 0.5
				var on: Vector2 = Iso.to_screen(q.x - boss.world.x, q.y - boss.world.y)
				if not M._monsters.clear(q.x, q.y, 0.45) or absf(on.x) < 100.0 or absf(on.x) > 200.0 or on.y < -14.0 or on.y > 84.0:
					continue
				var k: float = q.distance_to(p) + 0.2 * maxf(0.0, q.x + q.y - boss.h2.hall.x - boss.h2.hall.y)
				if k < v:
					v = k
					_last_spot = q
		print("ONEARM END: he fell at %s, the hero stands %s from him and goes to %s" % [(boss.world - boss.h2.hall).snapped(Vector2(0.1, 0.1)), (p - boss.world).snapped(Vector2(0.1, 0.1)), (_last_spot - boss.world).snapped(Vector2(0.1, 0.1))])
	if p.distance_to(_last_spot) > 0.4:
		_go(_round_him(p, _last_spot, boss.h2) - p, false)
	else:
		h.auto_dir = Vector2.ZERO
		h._turn((boss.world - p).normalized())


func _frame() -> void:
	_walks_off()
	# (a film begins with the hero six tiles off, not when he has walked right up to him: his gate tells the boss to wait every picture anew)
	var early: bool = _film() and _woke == 0
	if early:
		h.auto_dir = Vector2.ZERO
	await super()
	if early and is_instance_valid(boss):
		boss.waits = false
	if not is_instance_valid(boss) or boss.h2 == null:
		return
	var ai = boss.h2
	if not _ms.has(ai.phase):
		_ms[ai.phase] = []
	_ms[ai.phase].append(Performance.get_monitor(Performance.TIME_PROCESS) * 1000.0)
	# (`--hold=2`: he stays in that act, and nobody dies: to count by)
	if M._arg("hold") != "" and ai.phase >= int(M._arg("hold")):
		boss.life = maxf(boss.life, boss.max_life * [0.9, 0.9, 0.5, 0.15][ai.phase])
		h.life = h.max_life
		h.barrier = h.max_barrier
		ai.in_act = minf(ai.in_act, 30.0)
		ai.bodyless = 0.0
	_swings_told(ai)
	if _woke > 0 and not boss.dead:
		var is_ := _how_he_is(ai)
		var dt: float = M.get_process_delta_time()
		_is["%d %s" % [ai.phase, is_[0]]] = float(_is.get("%d %s" % [ai.phase, is_[0]], 0.0)) + dt
		if is_[1] != "":
			_is["%d open" % ai.phase] = float(_is.get("%d open" % ai.phase, 0.0)) + dt
		if is_[1] != "" and is_[1] != _open_was:
			_open_row.append(is_[1])
		_open_was = is_[1]
	# (where his life goes: a share of it by what he is at, act by act)
	if _life_was > boss.life:
		var key := "%d %s" % [ai.phase, ai.act["id"] if ai.act != null else ("under" if ai.under else "goes about")]
		_lost[key] = snappedf(float(_lost.get(key, 0.0)) + 100.0 * (_life_was - boss.life) / boss.max_life, 0.1)
	_life_was = boss.life
	# (how long nothing of his is under way)
	var now: float = ai._clock
	var busy: bool = ai.act != null and str(ai.act["id"]) in ANSWER or not ai.ring.is_empty() or ai.ribs.any(func(q): return q["state"] in ["fly", "home"])
	if busy or _last_answer < 0.0:
		_last_answer = now
	_gaps[ai.phase] = maxf(float(_gaps.get(ai.phase, 0.0)), snappedf(now - _last_answer, 0.1))
	if h.world.distance_to(boss.world) > 5.0:
		_far_t += M.get_process_delta_time()
	# (how long he goes after one far off and does nothing else: never four seconds)
	if ai.phase <= 2 and ai.act == null and h.world.distance_to(boss.world) > 4.4 and (ai.gait.begins_with("walk") or ai.gait in ["off", "halt"] or str(boss._list).begins_with("walk")):
		_vain += M.get_process_delta_time()
		_in_vain = maxf(_in_vain, _vain)
	elif ai.act != null or h.world.distance_to(boss.world) < 3.6:
		_vain = 0.0
	if M._arg("anywhere") != "" and _woke > 0:
		_anywhere(ai)
	if M._arg("spots") != "" and ai.phase == 1 and not _spotted:
		_spots(ai)
	if M._arg("where") != "" and _n % int(M._arg("where")) == 0:
		print("ONEARM WHERE %.1f act %d, he %s looks %s, %s %.2f, cd %.2f, sees %s, bodies %d, great %s; the hero %s, %.1f tiles, far for %.1f" % [now, ai.phase, (boss.world - ai.hall).snapped(Vector2(0.1, 0.1)), ai.w8.snapped(Vector2(0.1, 0.1)), ai.act["id"] if ai.act != null else ai.gait, ai.at_, boss._cd, boss.sees_hero(h), ai.bodies.size(), ai.great, (h.world - ai.hall).snapped(Vector2(0.1, 0.1)), h.world.distance_to(boss.world), ai.far_for])


## WHERE HE COULD BE SHUT IN (`--spots=1`): the hall from above, at each half tile how many of his eight ways are open to him, by his own rule for going: `#` he cannot stand there, `0` none is.
var _spotted := false
func _spots(ai) -> void:
	_spotted = true
	for phase in [1, 2]:
		var far: float = 2.6 if phase == 2 else 1.6
		var none := 0
		for y in range(-28, 28):
			var row := ""
			for x in range(-30, 30):
				var p: Vector2 = ai.hall + Vector2(x, y) * 0.5
				if not M._monsters.clear(p.x, p.y, 0.42):
					row += "#"
					continue
				var n := 0
				for i in 8:
					var w := Vector2.from_angle(i * PI / 4.0) * far
					if M._monsters.clear(p.x + w.x, p.y + w.y, 0.41) and M._monsters.clear(p.x + w.x * 0.5, p.y + w.y * 0.5, 0.41):
						n += 1
				row += str(n)
				none += 1 if n == 0 else 0
			print("SPOTS act %d %5.1f %s" % [phase, y * 0.5, row])
		print("SPOTS act %d: %d places with no way out" % [phase, none])


## DOES HE COME TO GRIPS WITH HIM WHEREVER THE TWO STAND? (`--anywhere=1`, with `--hold=1` or `--hold=2`: he is put down anywhere he may stand, the hero anywhere else, and stays there; as soon as something of
## his has come, or fifteen seconds without, both are put down anew. What is told: how long it took.)
var _there := []
func _anywhere(ai) -> void:
	h.world = _there[1] if not _there.is_empty() else h.world
	# (`--one=1`: only once he stands on the one hand)
	if ai.phase < int(M._arg("hold")) or ai.phase > 2 or ai.under or M._arg("one") != "" and not ai.on_one():
		return
	var id: String = "" if ai.act == null else str(ai.act["id"])
	# (while his dead close their ring, that is his answer)
	if not ai.ring.is_empty() and not _there.is_empty():
		_there[2] = ai._clock
		ai._acted = ai._clock
	if not _there.is_empty() and _there[3] < 0.0 and (id in ANSWER or ai.ribs.any(func(q): return q["state"] == "fly")):
		_there[3] = ai._clock - _there[2]
		print("ANYWHERE act %d %5.1f s %s: he %s, the hero %s, %.1f tiles, %d dead" % [ai.phase, _there[3], id, (_there[0] - ai.hall).snapped(Vector2(0.01, 0.01)), (_there[1] - ai.hall).snapped(Vector2(0.01, 0.01)), _there[0].distance_to(_there[1]), ai.bodies.size()])
	_on_the_spot(ai)
	if ai.act == null and not M._monsters.clear(boss.world.x, boss.world.y, 0.3):
		print("ANYWHERE act %d HE STANDS IN A WALL at %s, %s; put down at %s" % [ai.phase, (boss.world - ai.hall).snapped(Vector2(0.01, 0.01)), ai.gait, (_there[0] - ai.hall).snapped(Vector2(0.01, 0.01)) if not _there.is_empty() else "-"])
	if ai.act != null or not _there.is_empty() and _there[3] < 0.0 and ai._clock - _there[2] < 15.0:
		return
	if not _there.is_empty() and _there[3] < 0.0:
		print("ANYWHERE act %d NOTHING in 15 s: he %s, now %s, %s; the hero %s, %.1f tiles, sees %s, %d dead" % [ai.phase, (_there[0] - ai.hall).snapped(Vector2(0.01, 0.01)), (boss.world - ai.hall).snapped(Vector2(0.01, 0.01)), ai.gait, (_there[1] - ai.hall).snapped(Vector2(0.01, 0.01)), _there[0].distance_to(_there[1]), boss.sees_hero(h), ai.bodies.size()])
	var L := [Vector2.INF, Vector2.INF]
	for tries in 900:
		var p: Vector2 = ai.hall + Vector2(randf_range(-13.9, 13.9), randf_range(-13.4, 12.9))
		if L[0] == Vector2.INF:
			if M._monsters.clear(p.x, p.y, 0.42):
				L[0] = p
		elif M._monsters.clear(p.x, p.y, 0.45) and p.distance_to(L[0]) > (9.5 if M._arg("anywhere") == "far" else 1.5) and p.distance_to(L[0]) < 15.0:
			L[1] = p
			break
	# (`--anywhere=-11.46,5.16,1.97,0.55`: only there)
	if str(M._arg("anywhere")).contains(","):
		var q: PackedFloat64Array = str(M._arg("anywhere")).split_floats(",")
		L = [ai.hall + Vector2(q[0], q[1]), ai.hall + Vector2(q[2], q[3])]
	if L[1] == Vector2.INF:
		return
	boss.world = L[0]
	h.world = L[1]
	_there = [L[0], L[1], ai._clock, -1.0]
	ai._acted = ai._clock
	ai._rest(boss, 0.0, Vector2.from_angle(randf() * TAU))


## (walking, and not getting on for a second: what holds him?)
var _tread := [Vector2.INF, 0.0]
func _on_the_spot(ai) -> void:
	var p: Vector2 = boss.world
	if ai.act != null or not str(ai.gait).begins_with("walk") or p.distance_to(_tread[0]) > 0.15:
		_tread = [p, ai._clock]
		return
	if ai._clock - _tread[1] < 1.0:
		return
	_tread[1] = ai._clock + 60.0
	var R: Array = load("res://scripts/flesh_onearm.gd").move(ai.gait)["root"]
	var to: Vector2 = ai.on_floor(float(R[ai.pic][0]), float(R[ai.pic][1]))
	print("ANYWHERE act %d HE TREADS ON THE SPOT at %s, %s %.2f, looks %s; he would go to %s; free here %s, there %s, on by so much %s; floor from %s, last %s; put down %.1f s ago" % [ai.phase, p - ai.hall, ai.gait, ai.at_, ai.w8, to - ai.hall, M._monsters.clear(p.x, p.y, 0.42), M._monsters.clear(to.x, to.y, 0.42), [0.02, 0.05, 0.1, 0.2, 0.4, 0.8].map(func(k): return M._monsters.clear(p.x + ai.w8.x * k, p.y + ai.w8.y * k, 0.42)), ai.org - ai.hall, R.back(), ai._clock - _there[2]])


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


## (one who keeps off begins in the middle of the hall, or he is in its corner as soon as he is come at)
func _begins_at() -> Vector2:
	return Vector2(2.0, -6.0) if M._arg("hands") == "filmfar" else super()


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
	if not hands in ["none", "farstill"] and not _half_asleep() and _through_fire(p, ai):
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
		return
	var to: Vector2 = g[0] - p
	h._turn(to.normalized())
	if to.length() > g[1]:
		if hands == "none" or not _hot(p + to.normalized() * 0.6, 0.35):
			_go(to)
		return
	h.auto_attack = true


## THE STREAM IS NEARLY ON HIM: he rolls through it, against the way it comes round (what rolls is not burnt: roll.gd).
func _through_fire(p: Vector2, ai) -> bool:
	if ai.phase < 3 or not "_jets" in ai or ai._jets.is_empty() or ai.act == null or ai.act["id"] != "flame" or h.roll != null and h.roll.active() or _clock() - _rolled < 1.2:
		return false
	var q: Array = ai._jets[0]
	var o: Vector2 = p - q[1]
	var d: Vector2 = q[3]
	# (how far beside it he is, on the side it comes to; what is far out comes later)
	var S: float = ai.act["S"]
	var by: float = -o.cross(d) * -S
	var lag: float = o.length() / ai.FAST * 1.87 * o.length()
	if o.length() > ai.REACH + 0.6 or o.dot(d) < 0.0 and o.length() > 1.5 or by < -0.4 or by + lag > 1.0 + 0.45 * o.length():
		return false
	_rolled = _clock()
	h.auto_roll = p + d.rotated(S * PI / 2.0) * 3.2
	return true


## (and round it, so many tiles off, to all sides)
func _hot_about(p: Vector2, soon: float, wide: float) -> bool:
	if _hot(p, soon):
		return true
	if wide > 0.0:
		for i in 8:
			if _hot(p + Vector2.from_angle(i * TAU / 8.0) * wide, soon):
				return true
	return false


func _way_out(p: Vector2, steps: int, wide := 0.0) -> Vector2:
	var best := Vector2.ZERO
	var best_d := INF
	for i in 16:
		var w := Vector2.from_angle(i * TAU / 16.0)
		for k in range(1, steps):
			var q := p + w * 0.3 * k
			if not M._monsters.clear(q.x, q.y, 0.3) or 0.3 * k >= best_d:
				break
			if not _hot_about(q, 0.5, wide):
				best_d = 0.3 * k
				best = w
				break
	return best


## One who keeps six to eight tiles off, and shoots; and is never driven into a corner: he looks for a new place in good time, and does not run past him.
var _spot := Vector2.INF
func _far_hand(p: Vector2, ai) -> void:
	var g := _goal()
	var from: Vector2 = boss.world if not ai.under else p + Vector2(7, 0)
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
	h.auto_attack = not ai.under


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
	load("res://scripts/hud.gd").filmed = true
	load("res://scripts/shadows.gd").NO_RING = true
	boss.draw.connect(func() -> void: boss._bar = 0.0)
	for n in M.fx.get_children():
		if n is CanvasItem and "pass_id" in n:
			n.draw.connect(func() -> void: M.fx.floaters.clear())


var _rolled := -9.0
var _hold_spot := Vector2.INF
var _spot_t := -9.0
var _side_of := 1.0
var _staged = null


func _clock() -> float:
	return boss.h2._clock


func _film_hand(p: Vector2, ai, far: bool) -> void:
	var now := _clock()
	if _through_fire(p, ai):
		_hold_spot = Vector2.INF
		return
	# --- out of what will be struck; in time, and if it is late with a roll (a great blow that comes down: well out of it, so that nobody takes it for a hit that did nothing)
	var wide: float = 0.75 if ai.act != null and str(ai.act["id"]) in ["throw", "leap", "burst", "slap"] else 0.0
	if _hot_about(p, 0.4, wide):
		var best := _way_out(p, 14, wide)
		if best != Vector2.ZERO:
			if _hot(p, 0.2) and now - _rolled > 3.0 or now - _rolled > 9.0 and _hot(p, 0.3):
				_rolled = now
				h.auto_roll = p + best * 3.0
			_go(best, false)
			_hold_spot = Vector2.INF
			return
	if h.roll != null and h.roll.active():
		return
	if ai.act != null and ai.act["id"] in ["puts", "cut"]:
		# (nothing reaches him now: he stands off, and looks; at once, not when he has done with where he was)
		if not is_same(_staged, ai.act):
			_staged = ai.act
			_hold_spot = Vector2.INF
		_film_stand(p, _off_place(p, ai, 4.6, 6.4), boss.world, 0.0)
		return
	if far:
		_film_far(p, ai)
		return
	var g := _goal()
	if g[0] == Vector2.INF:
		_film_stand(p, _off_place(p, ai, 3.4, 5.6), ai.hall, 0.6)
		return
	# --- beside what pays, and at it
	var at: Vector2 = g[0]
	# (him he strikes from two tiles off, to a side of him, or he is not seen; each blow takes the hero a step on, then he steps back)
	var himself: bool = at == boss.world
	if himself:
		g[1] = 1.95
	if _hold_spot == Vector2.INF or now - _spot_t > 0.5 or _hold_spot.distance_to(at) > float(g[1]) + 0.35:
		_hold_spot = _by_him(p, ai, at, float(g[1]) - 0.1)
		_spot_t = now
	if p.distance_to(_hold_spot) > (0.45 if himself else (0.7 if p.distance_to(at) < float(g[1]) + 0.1 else 0.3)):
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
		var side_: float = 16.0 if at == b else 0.0
		c += 7.0 if on.y > 4.0 and absf(on.x) < 50.0 + side_ else (5.0 if on.y < -6.0 and absf(on.x) < 40.0 + side_ else 0.0)
		c += 5.0 if arm_ < 0.95 and at == b else 0.0
		c += 8.0 if _hot(q, 0.5) else 0.0
		if c < v:
			v = c
			best = q
	return best


## The way there, round him and not through him.
func _round_him(p: Vector2, to: Vector2, ai) -> Vector2:
	var c: Vector2 = boss.world
	var r := 1.0
	if ai.under:
		c = ai.hall
		r = 2.4
	var near := Geometry2D.get_closest_point_to_segment(c, p, to)
	if near.distance_to(c) > r or p.distance_to(to) < 0.8:
		return to
	var side := signf((to - p).cross(c - p))
	return c + (near - c).normalized() * (r + 0.5) if near.distance_to(c) > 0.2 else c + (to - p).normalized().rotated(-side * PI / 2.0) * (r + 0.5)


## Where he stands off: between so near and so far of him, seen, on open floor, never far down in the picture where the near walls are.
func _off_place(p: Vector2, ai, near: float, far: float) -> Vector2:
	var now := _clock()
	if _hold_spot != Vector2.INF and now - _spot_t < 2.2 and not _hot(_hold_spot, 0.6):
		return _hold_spot
	var c: Vector2 = boss.world
	var best := p
	var v := -INF
	for x in range(-9, 5):
		for y in range(-11, 7):
			var q: Vector2 = ai.hall + Vector2(x, y)
			var d := q.distance_to(c)
			if d < near or d > far or not M._monsters.clear(q.x, q.y, 0.5) or _hot(q, 0.6):
				continue
			var on: Vector2 = Iso.to_screen(q.x - c.x, q.y - c.y)
			var k: float = -0.45 * q.distance_to(p) - 0.4 * maxf(0.0, q.x + q.y - ai.hall.x - ai.hall.y + 1.0) - (4.0 if on.y < -10.0 and absf(on.x) < 120.0 else 0.0) - (2.0 if absf(on.x) < 70.0 else 0.0) - 0.3 * maxf(0.0, q.distance_to(ai.hall) - 5.0)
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
	if _hold_spot == Vector2.INF and (d < 5.0 or d > 8.4 or not M._monsters.sees(p, at) or now - _spot_t > 7.0):
		_hold_spot = _far_place(p, from, ai)
		_spot_t = now
		if _hold_spot.distance_to(p) < 0.5:
			_hold_spot = Vector2.INF
	if _hold_spot != Vector2.INF:
		_go(_hold_spot - p, false)
		return
	h._turn((at - p).normalized())
	h.auto_attack = not ai.under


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
			var k: float = -1.5 * absf(q.distance_to(from) - 6.8) - 0.5 * way - ((1.6 if ai.act != null and str(ai.act["id"]) in ["reel", "falls", "onback", "throw", "puts"] else 3.0) * maxf(0.0, 3.6 - by) if by < p.distance_to(from) - 0.3 else 0.0) - 0.012 * maxf(0.0, absf(on.y) - 90.0) - (3.0 if not M._monsters.sees(q, from) else 0.0)
			# (the two of them either side of the middle: he is seen on the open floor, not before his giants)
			k -= 0.7 * ((q + from) * 0.5).distance_to(ai.hall + Vector2(-1.0, -1.0))
			if way < 0.8:
				k -= 1.0
			# (and not down where the near walls stand before the hall, nor where what lies beyond them fills the picture)
			k -= 0.55 * maxf(0.0, q.x + q.y - ai.hall.x - ai.hall.y + 1.0) + 34.0 * maxf(0.0, _beyond(q) - 0.16)
			if k > v:
				v = k
				best = q
	return best


## How much of the picture lies beyond his hall when the hero stands at `q`: its near walls and what is past them, and the dark past the ends of the far ones.
var _hall_box := Rect2()
func _beyond(q: Vector2) -> float:
	if _hall_box.size.x <= 0.0:
		for r in M.map.rooms:
			if r["kind"] == "boss":
				_hall_box = Rect2(float(r["x"]), float(r["y"]), float(r["w"]), float(r["h"]))
	var out := 0
	for i in 12:
		for j in 6:
			var on := Vector2(-580.0 + i * 105.0, -270.0 + j * 97.0)
			var w: Vector2 = q + Vector2(on.x / 64.0 + on.y / 32.0, on.y / 32.0 - on.x / 64.0)
			if w.x > _hall_box.end.x or w.y > _hall_box.end.y or w.x < _hall_box.position.x - 4.0 or w.y < _hall_box.position.y - 4.0:
				out += 1
	return out / 72.0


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
			boss.life = boss.max_life * (0.6 if ai.phase <= 1 else 0.3)
			boss.world = M._free_near(ai.hall + (Vector2(2.6, 2.4) if ai.phase <= 1 else Vector2(-1.0, -1.0)))
			ai._do(boss, "puts" if ai.phase <= 1 else "cut")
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
			# (`ring:3`: it is cut open after so many seconds; `ring`: it shuts)
			var cut := func(t: float) -> void:
				if name == "ring" and a1 != "" and t >= float(a1) and not ai.ring.is_empty() and ai.ring["open"] < 0.0:
					ai._open_ring(-2)
			await _shoot(name, 3.0 if name != "ring" else (float(a1) + 3.2 if a1 != "" else 10.0), every, cut)
			while ai.act != null:
				await _tick()
		"cut":
			await _to_act(ai, 2)
			boss.world = M._free_near(ai.hall)
			near.call(Vector2(2.4, -1.4) if a1 == "" else Vector2(float(a1.get_slice("/", 0)), float(a1.get_slice("/", 1))))
			boss.life = boss.max_life * 0.32
			ai._do(boss, "cut")
			await _shoot(name, 5.0, every)
		"flame", "skulls", "ribs", "slam":
			# (`flame:1/4.5/0.4`: he looks that way of the eight, the hero so far before him, so far to his right; `ribs:1/5/0/flame`: that spell right after it; `/run`: he runs from it)
			await _to_act(ai, 3)
			while ai.act != null:
				await _tick()
			var q: PackedStringArray = (a1 if a1 != "" else "0/4.5/0.4").split("/")
			var f := Vector2.from_angle(float(q[0]) * PI / 4.0)
			boss.world = M._free_near(ai.hall - f * 2.0)
			ai.gait = ""
			ai.play(boss, "idle", 0.0, f)
			near.call(f * float(q[1]) + f.orthogonal() * float(q[2]))
			ai.bid = "wait"
			for k in 14:
				await _tick()
			ai._do(boss, name)
			var then: String = q[3] if q.size() > 3 else ""
			await _shoot(what.replace(":", "_").replace("/", "_"), {"flame": 4.0, "skulls": 4.0, "ribs": 4.6 if then != "flame" else 7.5, "slam": 3.4}[name], every, func(_t: float) -> void:
				# (`/flame/hide`: and he goes behind them)
				if then == "flame" and ai.act == null and not ai._jaws.is_empty() and ai.mgr_said != "flame":
					ai.mgr_said = "flame"
					ai._do(boss, "flame", {"held": ai.HELD})
				if q.size() > 4 and not ai._jaws.is_empty() and float(ai._jaws[0]["t"]) > ai.SHUT:
					var J: Dictionary = ai._jaws[0]
					h.world = h.world.lerp(J["c"] + J["n"] * 2.3, 0.2)
					h._place()
				h.auto_dir = Vector2.ZERO
				if then == "run":
					# (out of whatever stirs, as one would)
					var best := _way_out(h.world, 14) if _hot(h.world, 0.5) else Vector2.ZERO
					if best != Vector2.ZERO:
						_go(best)
				else:
					h._turn((boss.world - h.world).normalized()))
			ai.bid = ""
			while ai.act != null:
				await _tick()
		"end":
			await _to_act(ai, 3)
			while ai.act != null:
				await _tick()
			boss.world = M._free_near(ai.hall)
			ai.gait = ""
			ai.play(boss, "idle", 0.0, Vector2(1, 0))
			near.call(Vector2(2.6, -1.6))
			for k in 20:
				await _tick()
			boss.life = 1.0
			print("ONEARM BLOW %d" % Engine.get_frames_drawn())
			boss._die()
			await _shoot(name, 9.0, every)


# --- HIS SIGNS, EVERY ONE -----------------------------------------------------------------------------------------------------------------------------------------------------------------------

## Would a hero at `p` be struck by it, wherever along its way (the rules' own tests: flesh_onearm_rules.gd, flesh_onearm_staff.gd, flesh_fight_rules.gd)?
func _would(ai, what: String, p: Vector2, X: Dictionary) -> bool:
	match what:
		"swing", "throw", "leap", "topples":
			var P: Array = ai._path
			for i in P.size():
				for k in ([0.0] if i + 1 == P.size() else [0.0, 0.25, 0.5, 0.75]):
					var q: Array = P[i] if k == 0.0 else [0.0, P[i][1].lerp(P[i + 1][1], k), ai._round(P[i][1], P[i][2], P[i + 1][2], k), ai._round(P[i][1], P[i][3], P[i + 1][3], k)]
					if ai._under(p, q, what != "swing") < 0.12:
						return true
			return false
		"rib":
			var a: Vector2 = ai.act["aim"]
			var from: Vector2 = boss.world + a * 1.5
			var far: float = float(ai.act["far"]) - 1.5
			var x := (p - from).dot(a)
			return x > -0.45 and x < far + 0.45 and absf((p - from).cross(a)) < 0.7 or p.distance_to(boss.world + a * float(ai.act["far"])) < ai.LANDS
		"burst":
			return p.distance_to(X["b"]) < 2.0
		"slap":
			var f: Vector2 = ai.act["face"].normalized() if ai.act.has("face") else ai.way(boss)
			var sh: Vector2 = boss.world + f * 0.9 + ai.left(f) * float(ai.act["s"]) * 0.9
			var q: Vector2 = ai.act["p"]
			return p.distance_to(q) < 1.35 or p.distance_to(Geometry2D.get_closest_point_to_segment(p, sh, q)) < 0.95
		"crack":
			var R: Dictionary = ai.act["run"]
			var o: Vector2 = p - R["from"]
			return o.dot(R["f"]) > 0.2 and o.dot(R["f"]) < ai.CRACK + 0.4 and absf(o.cross(R["f"])) < 0.6
	return false


func _all_signs() -> void:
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
	h.world = M._free_near(boss.world + Vector2(3.0, 2.0))
	h._place()
	for k in 30:
		await _tick()
	for what in (M._arg("pose") if M._arg("pose") != "" else "swing,throw,rib,burst,slap,crack,leap,flame,skulls,ribs,slam").split(","):
		if what in ["flame", "skulls", "ribs", "slam", "slamfar"]:
			await _spell_sign(boss.h2, what)
		else:
			await _sign_of(boss.h2, what)
	RenderingServer.frame_pre_draw.disconnect(_bare)
	print("ONEARM SIGNS done")


## HIS SPELLS' SIGNS, told as they run: every place (a third of a tile apart) that was struck, and whether its stone had stirred before, and how long.
func _spell_sign(ai, what: String) -> void:
	await _to_act(ai, 3)
	while ai.act != null or not ai._waves.is_empty():
		await _tick()
	ai.bid = "wait"
	boss.world = M._free_near(ai.hall - Vector2(2.4, 0.0))
	ai.gait = ""
	ai.play(boss, "idle", 0.0, Vector2(1, 0))
	h.world = boss.world + Vector2({"flame": 4.6, "skulls": 4.8, "ribs": 4.8, "slam": 4.4, "slamfar": 8.2}[what], 0.5)
	h._place()
	for k in 14:
		await _tick()
	var first := {}
	var struck := {}
	var near := func(c: Vector2, r: float, now: float, by: Callable) -> void:
		var n := ceili(r * 3.0)
		var o := Vector2i((c * 3.0).round())
		for x in range(-n, n + 1):
			for y in range(-n, n + 1):
				var q := o + Vector2i(x, y)
				var p := Vector2(q) / 3.0
				if not struck.has(q) and ai._stands_there(p) and by.call(p):
					struck[q] = now
	ai._do(boss, what.trim_suffix("far"))
	var n := 0
	while (ai.act != null or not ai._heads.is_empty()) and n < 260:
		h.auto_dir = Vector2.ZERO
		var now: float = ai._clock
		for w in ai._waves:
			if w["tells"]:
				var run_: float = 1.25 * (now - float(w["from"])) / maxf(0.02, float(w["run"]))
				for q in w["L"]:
					if run_ > float(q[2]):
						for a in q[5].x:
							for b in q[5].y:
								var c := Vector2i(q[0] + a, q[1] + b)
								if not first.has(c):
									first[c] = now
		match what:
			"flame":
				for q in ai.path_now:
					if q[0].distance_to(boss.world) > 1.0:
						near.call(q[0], ai.BROAD, now, func(p: Vector2) -> bool: return p.distance_to(q[0]) < ai.BROAD)
			"skulls":
				for q in ai._heads:
					if q["is"] == "bursts" and float(q["t"]) < 0.05:
						near.call(q["at"], ai.BURSTS, now, func(p: Vector2) -> bool: return p.distance_to(q["at"]) < ai.BURSTS)
			"ribs":
				for J in ai._jaws:
					if float(J["t"]) >= ai.SHUT and float(J["t"]) < ai.SHUT + 0.05:
						near.call(J["c"], 3.0, now, func(p: Vector2) -> bool: return absf((p - J["c"]).dot(J["a"])) < float(ai.BITES[0]) and absf((p - J["c"]).dot(J["n"])) < float(ai.BITES[1]))
			"slamfar":
				# (the floor that splits from under his hand to who is far off)
				if ai.act != null and ai.act.has("run") and float(ai.act["run"]["x"]) < ai.CRACK - 0.01:
					var c: Vector2 = ai.act["run"]["from"] + ai.act["run"]["f"] * float(ai.act["run"]["x"])
					near.call(c, 0.7, now, func(p: Vector2) -> bool: return absf((p - c).cross(ai.act["run"]["f"])) < 0.6 and absf((p - c).dot(ai.act["run"]["f"])) < 0.4)
			"slam":
				if ai.act != null and float(ai.act["t"]) >= float(ai.K["SLAM"]["hit"]) and struck.is_empty():
					near.call(ai._path[0][3], 4.5, now, func(p: Vector2) -> bool: return ai._under(p, ai._path[0], true) < 0.12)
		if n == int({"flame": 26, "skulls": 40, "ribs": 34, "slam": 24, "slamfar": 30}[what]) or what == "flame" and n == 48:
			await _snap("sign_%s_%d" % [what, n])
		await _tick()
		n += 1
	var told := 0
	var leads: Array = []
	for q in struck:
		var c := Vector2i((Vector2(q) / 3.0 * 2.0).floor())
		if first.has(c) and float(first[c]) < float(struck[q]) - 0.2:
			told += 1
			leads.append(float(struck[q]) - float(first[c]))
	leads.sort()
	print("SIGN %s: strikes %.1f square tiles, %d of 100 of them under loose flags at least 0.2 s before; how long before: %.2f s at the least, %.2f in the middle; %.1f square tiles of flags stirred in all" % [what, struck.size() / 9.0, roundi(100.0 * told / maxf(1.0, struck.size())), leads[0] if not leads.is_empty() else 0.0, leads[leads.size() / 2] if not leads.is_empty() else 0.0, first.size() / 4.0])


func _sign_of(ai, what: String) -> void:
	var hall: Vector2 = ai.hall
	var X := {}
	var f := Vector2(1, 0)
	boss._cd = 99.0
	ai.great = {"rib": 99.0, "takes": 99.0, "body": 99.0, "throw": 99.0, "ring": 99.0, "shakes": 999.0}
	ai.bid = "wait"
	# --- each in its act, on the open floor
	if what in ["swing", "throw", "rib", "burst"]:
		boss.world = M._free_near(hall - f * 1.6)
		ai.gait = ""
		ai.play(boss, "idle", 0.0, f)
		h.world = boss.world + f * {"swing": 2.4, "throw": 3.6, "rib": 5.2, "burst": 3.0}[what] + f.orthogonal() * {"swing": 0.6, "throw": -0.4, "rib": 1.0, "burst": 0.0}[what]
		if what == "burst":
			var b: Dictionary = ai.bodies.reduce(func(a, c): return c if a == null or c["at"].distance_to(hall) < a["at"].distance_to(hall) else a, null)
			X["b"] = b["at"]
			boss.world = M._free_near(b["at"] - Vector2(3.4, 1.0))
			ai.gait = ""
			ai.play(boss, "idle", 0.0, f)
			h.world = b["at"] + Vector2(1.25, 1.35)
			ai.set_meta("b", b)
	elif what in ["slap", "crack", "leap"]:
		await _to_act(ai, 2)
		boss.world = M._free_near(hall - f * 2.0)
		if what == "leap":
			ai.one = true
			ai.gait = ""
			ai.play(boss, "idle1", 0.0, f)
		h.world = boss.world + f * {"slap": 2.7, "crack": 6.4, "leap": 5.0}[what] + f.orthogonal() * {"slap": 0.4, "crack": 0.8, "leap": 0.4}[what]
	h._place()
	h._turn((boss.world - h.world).normalized())
	for k in 12:
		h.auto_dir = Vector2.ZERO
		await _tick()
	# --- told to
	match what:
		"rib", "swing", "throw":
			ai._do(boss, what)
		"burst":
			ai._do(boss, "sink", {"b": ai.get_meta("b")})
		"slap":
			ai._do(boss, "slap", {"s": 1})
		"crack":
			ai._do(boss, "slap", {"s": 1, "far": true})
		"leap":
			ai._do(boss, "leap", {"aim": Vector2(5.0, -0.4)})
	# --- its stones: the first of them, or (a split, what topples after a burst) the second
	var n := 0
	var ok := func() -> bool:
		if ai.fx.sign_.is_empty() or ai._warned.is_empty():
			return false
		match what:
			"crack":
				return ai.act != null and ai.act.has("run")
		return true
	while not ok.call() and n < 400:
		await _tick()
		n += 1
	if n >= 400:
		print("SIGN %s: none came" % what)
		return
	await _seen_at(ai, what, X)
	if what == "burst":
		while (ai.act == null or ai.act["id"] != "burst" or ai.act["t"] < 0.21) and n < 800:
			await _tick()
			n += 1
		await _seen_at(ai, "topples", X)
	n = 0
	while (ai.act != null or not ai.ribs.is_empty()) and n < 400:
		await _tick()
		for r in ai.ribs:
			if r["state"] in ["stands", "broken"]:
				ai.Things.away(r["s"])
				ai.ribs.erase(r)
				break
		n += 1


func _seen_at(ai, what: String, X: Dictionary) -> void:
	var W: Dictionary = ai._warned
	var a: float = W["from"]
	var hit: float = W["hit"]
	for at in [0.5, 0.9]:
		while is_same(ai._warned, W) and float(W["t"]) < a + at * (hit - a):
			h.auto_dir = Vector2.ZERO
			await _tick()
		if at == 0.5:
			var loose := {}
			for q in ai.fx.sign_:
				for i in q[5].x:
					for j in q[5].y:
						loose[Vector2i(q[0] + i, q[1] + j)] = true
			var hits := 0
			var told := 0
			var all := 0
			var beside := 0
			var c: Vector2 = h.world
			var R := 80
			for x in range(-R, R + 1):
				for y in range(-R, R + 1):
					var p: Vector2 = c + Vector2(x, y) / 8.0
					var on: bool = loose.has(Vector2i(floori(p.x * 2.0), floori(p.y * 2.0)))
					if not on and not ai._stands_there(p):
						continue
					var would := _would(ai, what, p, X)
					hits += int(would)
					told += int(would and on)
					all += int(on)
					beside += int(on and not would)
			print("SIGN %s: warns %.2f s; strikes %.1f square tiles, %d of 100 of them under loose flags; %.1f square tiles of loose flags, %d of 100 of them beside it" % [what, hit - a, hits / 64.0, roundi(100.0 * told / maxf(1.0, hits)), all / 64.0, roundi(100.0 * beside / maxf(1.0, all))])
		await _snap("sign_%s_%d" % [what, roundi(at * 10)])


## THE SPLIT CLOSE UNDER HIM. Each half tile that is struck is painted over on the floor, once red and once green, under all that stands: what changes between the two pictures is seen.
## A place counts as told where a loose flag lies on it or on the next one (half a tile), and a third of that flag's place is seen.
func _close_splits() -> void:
	load("res://scripts/shadows.gd").NO_RING = true
	RenderingServer.frame_pre_draw.connect(_bare)
	h.unhurt = true
	h.bar_off = true
	M._speech = null
	if boss.state == "sleep":
		boss.wake_up()
	h.world = M._free_near(boss.world + Vector2(3.0, 2.0))
	h._place()
	for k in 30:
		await _tick()
	# (his first risen are shown from near, once: each split waits till the picture is the game's own again)
	var own_view: float = M.get_viewport().get_canvas_transform().get_scale().y
	var ai = boss.h2
	ai.great = {"rib": 99.0, "takes": 99.0, "body": 99.0, "throw": 99.0, "ring": 99.0, "shakes": 999.0}
	var worst := 1.0
	var low := 1.0
	var sums := [0.0, 0.0]
	var n := 0
	for d in [0.7, 1.1, 1.45]:
		for s in 8:
			boss._cd = 99.0
			ai.bid = "wait"
			while ai.act != null or not ai._loose.is_empty():
				await _tick()
			var f := Vector2.RIGHT.rotated(TAU * s / 8.0)
			boss.world = M._free_near(ai.hall)
			ai.gait = ""
			ai.play(boss, "idle", 0.0, f)
			h.world = boss.world + f * d
			h._place()
			h._turn(-f)
			# (the two of them alone: those he has raised are sent away)
			for o in boss.mgr.list.duplicate():
				if is_instance_valid(o) and o != boss:
					boss.mgr.list.erase(o)
					o.queue_free()
			for k in 6:
				h.auto_dir = Vector2.ZERO
				await _tick()
			var back := 0
			while back < 20:
				h.auto_dir = Vector2.ZERO
				h.world = boss.world + f * d
				await _tick()
				back = back + 1 if M.get_viewport().get_canvas_transform().get_scale().y <= own_view + 0.001 and ai.act == null and ai._loose.is_empty() else 0
			h._place()
			ai.fx.sign_off()
			ai._came = -99.0
			ai.in_act = maxf(ai.in_act, 3.0)
			var t := 0
			while ai._loose.is_empty() and t < 60:
				h.auto_dir = Vector2.ZERO
				await _tick()
				t += 1
			if ai._loose.is_empty():
				_told_line(false, "none came at %.2f tiles, side %d" % [d, s])
				continue
			while not ai._loose.is_empty() and float(ai._loose["t"]) < 0.4 * ai.TOLD:
				await _tick()
			if ai._loose.is_empty() or M.get_viewport().get_canvas_transform().get_scale().y > own_view + 0.001:
				_told_line(false, "%.2f tiles, side %d: not looked at (the picture was not the game's own, or it gave way)" % [d, s])
				continue
			var L: Dictionary = ai._loose
			var wide: float = L.get("wide", 0.6)
			var struck := {}
			var o: Vector2 = L["from"]
			for i in range(floori(o.x * 2.0) - 20, floori(o.x * 2.0) + 21):
				for j in range(floori(o.y * 2.0) - 20, floori(o.y * 2.0) + 21):
					var p := (Vector2(i + 0.5, j + 0.5) / 2.0) - o
					if p.dot(L["f"]) > 0.0 and p.dot(L["f"]) < float(L["far"]) and absf(p.cross(L["f"])) < wide and ai._stands_there(p + o):
						struck[Vector2i(i, j)] = true
			var lit := {}
			for q in ai.fx.sign_:
				if ai.fx.sign_run > float(q[2]):
					lit[Vector2i(q[0], q[1])] = true
			var all := struck.duplicate()
			all.merge(lit)
			if s % 2 == 0 or d < 1.0:
				await _snap("close_%d_%d" % [roundi(d * 100.0), s])
			var seen: Dictionary = await _seen_of(ai, all)
			var told := 0
			var bare := 0.0
			var hidden := 0
			for c in struck:
				bare += float(seen[c])
				var ok := false
				for a in [Vector2i.ZERO, Vector2i(1, 0), Vector2i(-1, 0), Vector2i(0, 1), Vector2i(0, -1)]:
					ok = ok or lit.has(c + a) and float(seen[c + a]) >= 1.0 / 3.0
				told += int(ok)
				hidden += int(not ok and float(seen[c]) < 1.0 / 3.0)
			var share := float(told) / maxf(1.0, struck.size())
			bare /= maxf(1.0, struck.size())
			worst = minf(worst, share)
			low = minf(low, bare)
			sums[0] += share
			sums[1] += bare
			n += 1
			_told_line(share >= 0.9, "%.2f tiles, side %d: strikes %.1f square tiles, %d of 100 told with 60 of 100 of the warning to come (%d of 100 of its ground bare of bodies; of the untold %d behind bodies, %d without a flag)" % [d, s, struck.size() / 4.0, roundi(share * 100.0), roundi(bare * 100.0), hidden, struck.size() - told - hidden])
	print("CLOSE: %d splits, told %d of 100 in the middle, %d at the worst; its ground bare %d in the middle, %d at the worst" % [n, roundi(100.0 * sums[0] / maxf(1.0, n)), roundi(100.0 * worst), roundi(100.0 * sums[1] / maxf(1.0, n)), roundi(100.0 * low)])
	# --- one that gives way
	while ai.act != null or not ai._loose.is_empty():
		await _tick()
	ai._came = -99.0
	while ai._loose.is_empty():
		await _tick()
	while float(ai._loose["t"]) < 0.55:
		await _tick()
	ai._do(boss, "swing")
	var t0: float = ai._clock
	var gone := -1.0
	var last := 0
	for k in 40:
		await _tick()
		if ai._loose.is_empty() and gone < 0.0:
			gone = ai._clock
			t0 = gone
		if gone >= 0.0 and ai._clock - gone < 0.4 and last < 8:
			await _snap("gives_%d" % last)
			last += 1
		if gone >= 0.0 and "_sinking" in ai.fx and ai.fx._sinking.is_empty():
			_told_line(ai._clock - t0 <= 0.3, "one that gives way: its flags are down %.2f s after" % (ai._clock - t0))
			break
	RenderingServer.frame_pre_draw.disconnect(_bare)
	print("CLOSE done: %d wrong" % _told_wrong)


var _told_wrong := 0
func _told_line(ok: bool, s: String) -> void:
	_told_wrong += int(not ok)
	print("CLOSE %s: %s" % ["OK" if ok else "WRONG", s])


## (of each half tile, how much of its place on the picture nobody stands before: 0 to 1)
func _seen_of(ai, L: Dictionary) -> Dictionary:
	var n := Node2D.new()
	ai.fx.loose.add_child(n)
	var c := [Color.RED]
	n.draw.connect(func() -> void:
		for q in L:
			n.draw_colored_polygon(PackedVector2Array(ai.fx._corners(q, Vector2i.ONE)), c[0]))
	M.get_tree().paused = true
	var P: Array = []
	var X := Transform2D()
	for k in [Color.RED, Color.GREEN]:
		c[0] = k
		n.queue_redraw()
		await RenderingServer.frame_post_draw
		await RenderingServer.frame_post_draw
		P.append(M.get_viewport().get_texture().get_image())
		X = n.get_global_transform_with_canvas()
	M.get_tree().paused = false
	n.queue_free()
	var out := {}
	var k: Vector2 = Vector2(P[0].get_size()) / M.get_viewport().get_visible_rect().size
	for q in L:
		var S: Array = ai.fx._corners(q, Vector2i.ONE)
		var mid: Vector2 = (S[0] + S[2]) / 2.0
		var all := 0
		var seen := 0
		for x in range(-14, 15, 2):
			for y in range(-7, 8, 1):
				if absf(x) / 16.0 + absf(y) / 8.0 > 0.85:
					continue
				var at := Vector2i(((X * (mid + Vector2(x, y))) * k).floor())
				all += 1
				if at.x < 0 or at.y < 0 or at.x >= P[0].get_width() or at.y >= P[0].get_height():
					continue
				var a: Color = P[0].get_pixelv(at)
				var b: Color = P[1].get_pixelv(at)
				if a.r - b.r > 0.25 and b.g - a.g > 0.25:
					seen += 1
		out[q] = float(seen) / maxf(1.0, all)
	return out
