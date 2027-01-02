## (And any other of the eight painted again, `--boss=<kind> --bossesanew=1`: anew.gd ROWS.)
## HOW DEADLY A BOSS IS: `--only=ratkingdeadly --boss=ratking --shots=<ABS dir>` (his new fight has a check of its own, check_ratking_fight.gd;
## others are measured by this one: tools/pair_deadly.sh). The fight of check_boss_profile.gd by the two hands of docs/audit/2026-12-23/one-life/how_deadly.md (its measure/make_players.py):
## "middling" dodges each marked move 0.6 s after its mark shows; "never dodges" is its careless player. Both with Flame on the first move and Power on
## the second, three flasks, each fight begun whole; WS_RK_FIGHTS fights each (2), seeded. A line a fight, and what was seen of him: how
## long he stood open after a pair, a roll and his burst; the least warning of each move.
extends "res://scripts/check_boss_profile.gd"

var _opens: Array = []
var _last = null
var _last_id := ""
var _since := -1.0


func _trial(cls: String, f: int) -> void:
	await super._trial(cls, f)
	# (WS_REAL: a real hero has his own words)
	if OS.get_environment("WS_REAL") == "1":
		return
	h.loadout.front[0] = ["fire"]
	# (WS_LEVEL, portal_run.gd: at a level under 6 he has the one word)
	h.loadout.front[1] = ["power"] if M.PortalRun.as_level <= 0 or M.PortalRun.as_level >= 6 else []
	M.loot.derive()


## (from the end of one move of his to the beginning of the next)
var _hits = {}
var _acts_log: Array = []
var _great_log: Array = []
var _tale := {}
var _stuck := 0
var _stood_at := Vector2.INF
var _stood_t := 0.0
var _stood_all := 0.0
var _strokes := 0
var _in_them := 0
func _watch() -> void:
	# (WS_RK_NOGATE=1: set down in his hall past his gate, he waits behind it still, and never fights one who keeps away: the gate no longer his)
	if OS.get_environment("WS_RK_NOGATE") == "1" and M._monsters != null:
		for m in M._monsters.list:
			if is_instance_valid(m) and m.boss and m.waits and not m.dead:
				M.PortalRun.gateless = true
				m.waits = false
				m.wake_up()
	if _boss != null and is_instance_valid(_boss) and _boss.h2 != null and _boss.h2.get("hits") != null:
		_hits = _boss.h2.hits
		if _boss.h2.get("log_") != null:
			_acts_log = _boss.h2.log_
			_great_log = _boss.h2.blows_
			if _boss.h2.get("tale") != null:
				_tale = _boss.h2.tale
			if int(_boss.h2.stuck_) > _stuck:
				_stuck = _boss.h2.stuck_
				print("RKSTUCK he hung in a move: %s at %s" % [_acts_log[-1], _boss.world])
			# (no stroke of his lies through a bust that stands)
			for q in _boss.mgr.perils.list:
				if q.get("a1") == "cens:stroke" and not q.has("calm") and not q.has("looked") and q.get("src") == _boss and float(q["t"]) > 0.25 and CensBusts.here():
					q["looked"] = true
					_strokes += 1
					_in_them += CensBusts.live.along(Vector2(q["x"], q["y"]), Vector2(q["fx"], q["fy"]), float(q["a"]), float(q["w"])).filter(func(w): return not w[1]["great"]).size()
			# (and between two moves, far from the hero, he goes; he does not stand about)
			if _boss.h2.act == null and not _boss.h2.hid and not _boss.dead and _boss.state == "chase" and _boss.world.distance_to(h.world) > 3.4:
				if _boss.world.distance_to(_stood_at) > 0.35:
					_stood_at = _boss.world
					_stood_t = 0.0
				_stood_t += M.get_process_delta_time()
				if _stood_t > 0.7:
					_stood_all += M.get_process_delta_time()
			else:
				_stood_t = 0.0
	if _boss == null or not is_instance_valid(_boss) or _boss.dead:
		_last = null
		_since = -1.0
		return
	var a = _act(_boss)
	if a != null and not is_same(a, _last):
		if _since >= 0.0:
			_opens.append([_last_id, _since])
		_since = -1.0
	elif a == null and _last != null:
		_since = 0.0
	elif a == null and _since >= 0.0:
		_since += M.get_process_delta_time()
	if a != null:
		var again: bool = _boss.h2 != null and _boss.h2.get("_again") == true
		_last_id = _id_of(_boss, a).trim_prefix(kind + ":") + (" (second of a pair)" if again else "")
	_last = a


# --- THE CENSOR PAINTED ANEW (act2/censor_fight.gd): what the middling hand sees of his marks, and what he has worked out ---

const CensBusts := preload("res://scripts/act2/censor_busts.gd")
const CensSculp := preload("res://scripts/act2/censor_sculptures.gd")
const CensBodies := preload("res://scripts/act2/censor_bodies.gd")
const CensLight := preload("res://scripts/act2/censor_light.gd")
const CensMarks := preload("res://scripts/act2/censor_fight_marks.gd")


func _cens(boss) -> bool:
	return kind == "censor" and is_instance_valid(boss) and boss.h2 != null and boss.h2.get("light") != null


## (HIS FIGHT WITH THE SCULPTURES, `--censorbusts=1`: a head's lane, and the lane he rides)
func _sculp_danger(boss, p: Dictionary, t: float, dangers: Array, warned: Array) -> void:
	var o := Vector2(p["x"], p["y"])
	var f := Vector2(p["fx"], p["fy"])
	var warn := -float(p["t"])
	var u := maxf(0.0, (h.world - o).dot(f))
	match str(p["a1"]):
		"sculp:lane":
			var A = boss.h2.act
			if A != null and A.has("roll") and A["roll"].has("lanes") and not A["roll"]["lanes"].is_empty() and is_same(A["roll"]["lanes"][0], p):
				# (and his brush, round before him, for who stands near)
				_born(boss, {"shape": "sector", "at": boss.world, "face": A["roll"]["f"], "hand": 1, "r": 3.3 + PAD, "b0": -1.75, "b1": 1.75, "len": warn, "until": t + warn + 0.1, "label": "sweep"}, t, dangers, warned)
				# (that he saw as the brush went back)
				dangers[-1]["born"] = t - float(A["s"])
			_born(boss, {"shape": "lane", "at": o, "face": f, "hand": 1, "f0": -0.3, "f1": float(p["a"]) + 0.4, "l0": -0.62 - PAD, "l1": 0.62 + PAD, "len": warn + u / float(p.get("fast", CensSculp.ROLL["speed"])), "until": t + warn + 1.5, "label": "head"}, t, dangers, warned)
		"sculp:rolls":
			# (a colossal head: seen as he leans on it; where it leans it will go, all across the hall)
			_born(boss, {"shape": "fn", "fn": func(q: Vector2) -> bool:
				var g := Vector2(p["fx"], p["fy"])
				var d: Vector2 = q - o
				return d.dot(g) > float(p.get("front", 0.0)) - 0.5 and d.dot(g) < float(p["a"]) and absf(d.cross(g)) < float(p["w"]) + 0.26 + PAD,
				"len": warn + CensSculp.comes(u), "until": t + warn + 2.6, "label": "colossal head"}, t, dangers, warned)
		"sculp:ride":
			_born(boss, {"shape": "lane", "at": o, "face": f, "hand": 1, "f0": -0.6 - PAD, "f1": float(p["a"]) + 0.5, "l0": -float(p["w"]) - 0.25 - PAD, "l1": float(p["w"]) + 0.25 + PAD, "len": warn + u / float(CensSculp.RIDE["fast"]), "until": t + warn + float(p["a"]) / float(CensSculp.RIDE["fast"]) + 0.2, "label": "ride"}, t, dangers, warned)


## (one of his ink bodies near enough to be struck)
func _body_near(boss, by: float):
	var best = null
	for b in boss.mgr.list:
		if is_instance_valid(b) and not b.dead and b.h2 != null and b.h2.get("slot") != null and b.h2.reachable(b) and b.world.distance_to(h.world) < by:
			best = b
			by = b.world.distance_to(h.world)
	return best


func _mark_danger(boss, p: Dictionary, t: float, dangers: Array, warned: Array) -> void:
	if _cens(boss) and str(p.get("a1", "")).begins_with("sculp:"):
		_sculp_danger(boss, p, t, dangers, warned)
		return
	if not _cens(boss) or not str(p.get("a1", "")).begins_with("cens:"):
		super(boss, p, t, dangers, warned)
		return
	var o := Vector2(p["x"], p["y"])
	match str(p["a1"]):
		"cens:stroke":
			var f := Vector2(p["fx"], p["fy"])
			var warn := -float(p["t"])
			_born(boss, {"shape": "lane", "at": o, "face": f, "hand": 1, "f0": -0.5 - PAD, "f1": float(p["a"]) + 0.2 + PAD, "l0": -float(p["w"]) - 0.15 - PAD, "l1": float(p["w"]) + 0.15 + PAD,
				"len": warn, "until": t + warn + 0.1, "label": "stroke"}, t, dangers, warned)
			# (lying: out of it before it bites)
			_born(boss, {"shape": "fn", "fn": func(q: Vector2) -> bool:
				if p.has("soak") or CensMarks.dry_at(M._monsters.perils, p, q):
					return false
				var r := Vector2((q - o).dot(f), (q - o).cross(f))
				return r.x > 0.0 and r.x < float(p["a"]) and absf(r.y) < float(p["w"]),
				"show": warn, "len": 1.5, "until": t + warn + float(p["dur"]) - 0.5, "label": "lying ink", "quiet": true}, t, dangers, warned)
		"cens:thread":
			_born(boss, {"shape": "circle", "c": h.world, "r": 0.8, "len": 0.5, "until": t + 0.6, "label": "thread", "quiet": true}, t, dangers, warned)


func _act_danger(boss, act, t: float, dangers: Array, warned: Array) -> void:
	if not _cens(boss):
		super(boss, act, t, dangers, warned)
		return
	if str(boss.h2.acts()[act["i"]]["id"]) == "cens:flood":
		# (THE FLOOD: nowhere but in a face's look, or where the day is left)
		var c: Vector2 = boss.world
		var hall: Dictionary = {"src": boss}
		_born(boss, {"shape": "fn", "fn": func(q: Vector2) -> bool: return not CensMarks.dry_at(M._monsters.perils, hall, q),
			"len": 2.1 + h.world.distance_to(c) / CensMarks.FLOOD_RUNS, "until": t + 2.1 + 5.0, "label": "flood"}, t, dangers, warned)


func _target(boss) -> Dictionary:
	var T := _whom(boss)
	# (his hall is full of busts: the hand goes round what stands in its way, as anybody does; it hung before a group for a minute and a half)
	if _cens(boss) and boss.h2.get("log_") != null and CensBusts.here() and T.get("real", true):
		var at: Vector2 = T["at"]
		if h.world.distance_to(at) > 1.9:
			var via: Vector2 = CensBusts.live.way_round(h.world, at, 0.36)
			if via != at:
				return {"at": via, "r": -4.0, "real": false}
	return T


func _whom(boss) -> Dictionary:
	# (gone, nobody knows where he is: the one who never dodges strikes about him all the same)
	if _cens(boss) and _good_now:
		var b = _body_near(boss, 2.7 if not _far_now else 6.0)
		if b != null:
			return {"at": b.world, "r": 0.4, "real": true}
	if _cens(boss) and boss.h2.hid:
		return {"at": h.world, "r": 0.0, "real": not _good_now}
	if _cens(boss) and REACT < 9.0 and _good_now:
		if boss.h2.phase == 3 and boss.h2.light.beams.is_empty() and boss.h2.light.night:
			var g := Vector2(-99, -99)
			for q in CensLight.GROUPS:
				if not q[1].is_empty() and q[0].distance_to(h.world) < g.distance_to(h.world):
					g = q[0]
			# (he goes there if it is not far, or strikes at him)
			if g.distance_to(h.world) < 9.0:
				return {"at": g, "r": 0.5, "real": true}
	if _far_now and _cens(boss):
		return {"at": boss.world, "r": 1.5, "real": true}
	return super._target(boss)


## (THE ONE WHO KEEPS HIS DISTANCE, `--hands=far`: he shoots from six tiles, and gives way whenever he is nearer; dodges as the middling hand does)
func _escape(boss, dangers: Array, t: float) -> Dictionary:
	var e: Dictionary = super(boss, dangers, t)
	if not e.is_empty() or not _far_now or not _cens(boss) or fposmod(t, 1.0) > 0.55 or h.world.distance_to(boss.world) > 5.6:
		return e
	var best := Vector2.ZERO
	var bd := -INF
	for k in 16:
		var w := Vector2.from_angle(TAU * k / 16.0)
		var p: Vector2 = h.world + w * 1.6
		if boss.mgr.clear(p.x, p.y, 0.3) and boss.mgr.clear(h.world.x + w.x * 0.8, h.world.y + w.y * 0.8, 0.3) and p.distance_to(boss.world) > bd:
			bd = p.distance_to(boss.world)
			best = w
	return {"way": best, "dist": 1.0, "left": 9.0} if best != Vector2.ZERO else {}


var _far_now := false
var _good_now := false
func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	# (the Censor painted anew: how long his ink lies before it bites, `--inkbites=1.5`: act2/censor.gd BITES)
	if M._arg("inkbites") != "":
		CE.BITES = float(M._arg("inkbites"))
	# (and his life and his blows, to try them)
	if M._arg("censlife") != "":
		load("res://scripts/act2/censor_fight.gd").LIFE = float(M._arg("censlife"))
		load("res://scripts/act2/censor_sculptures.gd").MINE["life"] = float(M._arg("censlife"))
	if M._arg("censharm") != "":
		load("res://scripts/act2/censor_fight.gd").HARM = float(M._arg("censharm"))
		load("res://scripts/act2/censor_sculptures.gd").MINE["harm"] = float(M._arg("censharm"))
	kind = M._arg("boss") if M._arg("boss") != "" else "ratking"
	var floor_n: int = {"warden": 1, "fleshmancer": 5, "eye": 10, "wsboss": 20, "warchief": 9, "headsman": 2, "unfinished": 6, "mistwolf": 9, "stag": 9, "queen": 7, "cantor": 8, "crier": 11, "ratking": 12, "scraper": 13, "physician": 14, "censor": 15, "princess": 16, "prince": 17, "gqueen": 18, "gking": 19, "moth": 20}[kind]
	var classes: PackedStringArray = (OS.get_environment("WS_PROFILE_CLS") if OS.has_environment("WS_PROFILE_CLS") else "warrior brawler mage ranger warlock tinkerer").split(" ", false)
	var fights := int(OS.get_environment("WS_RK_FIGHTS")) if OS.has_environment("WS_RK_FIGHTS") else 2
	var all := ["warrior", "brawler", "mage", "ranger", "warlock", "tinkerer"]
	M.get_tree().process_frame.connect(_watch)
	for cls in classes:
		for hand in (M._arg("hands").split(",") if M._arg("hands") != "" else PackedStringArray(["middling", "never"])):
			for n in fights:
				seed(9000 + 31 * all.find(cls) + 1000 * (n + int(M._arg("from"))) + (5 if hand == "middling" else 0))
				# ("good": he sees it sooner)
				REACT = 0.3 if hand == "good" else 0.6
				_good_now = hand != "never"
				_far_now = hand == "far"
				only_rolls = hand == "roller"
				# ("far": the middling hand of one who keeps six tiles off and shoots)
				KEEP = 6.0 if hand == "far" else 0.0
				var Tally = load("res://scripts/act1/cantor_fight.gd")
				Tally.tally = {}
				_opens = []
				var r: Dictionary = await _fight(cls, floor_n, "careless" if hand == "never" else "good", float(OS.get_environment("WS_PROFILE_CAP")) if OS.has_environment("WS_PROFILE_CAP") else (260.0 if kind == "censor" else 150.0))
				var least := {}
				for w in r["warned"]:
					least[str(w[0])] = snappedf(minf(float(least.get(str(w[0]), 9.0)), float(w[1])), 0.01)
				var gaps := {}
				for o in _opens:
					gaps[o[0]] = snappedf(minf(float(gaps.get(o[0], 99.0)), float(o[1])), 0.01)
				# (each move of his: how often begun, and how many of those struck)
				var used := {}
				for id in r["begun_ids"]:
					var k := str(id).trim_prefix(kind + ":")
					used[k] = [int(used.get(k, [0, 0])[0]) + 1, 0]
				for b in r["blows"]:
					var k := str(b["mv"]).trim_prefix(kind + ":")
					if int(b["idx"]) == 1 and used.has(k):
						used[k][1] += 1
				var made := {}
				for b in r["begun_ids"]:
					made[str(b)] = int(made.get(str(b), 0)) + 1
				if not _acts_log.is_empty():
					print("RKLOG %s %s %s" % [cls, hand, JSON.stringify(_acts_log)])
					print("RKBLOWS %s %s %s" % [cls, hand, JSON.stringify(_great_log)])
					var g0 := 0.0
					var most := 0.0
					var long_: Array = []
					var was := "his first moment"
					for q in _great_log:
						most = maxf(most, float(q[0]) - g0)
						if float(q[0]) - g0 > 6.5:
							long_.append("%.1f s %s to %s" % [float(q[0]) - g0, was, q[1]])
						was = str(q[1])
						g0 = float(q[0])
					print("RKGREAT %s %s: %d great blows, the longest without one %.1f s, on the average %.1f s; over 6.5: %s" % [cls, hand, _great_log.size(), most, g0 / maxf(1.0, _great_log.size()), ", ".join(long_)])
					# (the longest from the end of one great move to the beginning of the next)
					var over := 0.0
					var idle := 0.0
					var all_ := 0.0
					var n_ := 0
					for q in _acts_log:
						if not str(q[1]) in ["cens:stroke", "cens:blind", "cens:paint"]:
							idle = maxf(idle, float(q[0]) - over)
							all_ += float(q[0]) - over
							n_ += 1
							over = float(q[5]) if q.size() > 5 else float(q[0])
					print("RKIDLE %s %s: from the end of a great move to the beginning of the next %.1f s on the average, %.1f at most" % [cls, hand, all_ / maxf(1.0, n_), idle])
					print("RKBODIES %s %s %s; he stood about, far from the hero, %.1f s; %d strokes fell, %d busts left standing in them" % [cls, hand, JSON.stringify(CensBodies.counted), _stood_all, _strokes, _in_them])
					_stood_all = 0.0
					_strokes = 0
					_in_them = 0
					_acts_log = []
				if not _tale.is_empty():
					# (the Censor: how often the light went out and came back, how often bodies stood up and how many: seconds of the fight)
					print("RKTALE %s %s %s" % [cls, hand, JSON.stringify(_tale)])
					_tale = {}
				print("RKDEADLY " + JSON.stringify({"used": used, "made": made, "hit": Tally.tally if kind == "cantor" else _hits, "cls": cls, "hand": hand, "n": n, "won": r["won"], "t": roundi(r["t"]), "life": r["life"], "left": snappedf(float(r["left"]), 0.01), "falls": r["falls"], "flasks": r["flasks"], "whole": r["whole"],
					"blows": r["blows"].map(func(b): return [str(b["mv"]).trim_prefix(kind + ":"), snappedf(float(b["share"]), 0.001), snappedf(float(b["top"]), 0.001)]), "warned": least, "stood": gaps,
					"mate": (r["mate"]["blows"] if r.has("mate") and r["mate"].has("blows") else []).map(func(b): return [str(b["mv"]), snappedf(float(b["share"]), 0.001), snappedf(float(b["top"]), 0.001)])}))
	print("RKDEADLY done")
