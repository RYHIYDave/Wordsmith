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

const CensLight := preload("res://scripts/act2/censor_light.gd")
const CensMarks := preload("res://scripts/act2/censor_fight_marks.gd")


func _cens(boss) -> bool:
	return kind == "censor" and is_instance_valid(boss) and boss.h2 != null and boss.h2.get("light") != null


func _mark_danger(boss, p: Dictionary, t: float, dangers: Array, warned: Array) -> void:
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
	# (gone, nobody knows where he is: the one who never dodges strikes about him all the same)
	if _cens(boss) and boss.h2.hid:
		return {"at": h.world, "r": 0.0, "real": not _good_now}
	if _cens(boss) and REACT < 9.0 and _good_now:
		if boss.h2.phase == 3 and boss.h2.light.beams.is_empty():
			var g: Vector2 = CensLight.GROUPS[0][0]
			for q in CensLight.GROUPS:
				if q[0].distance_to(h.world) < g.distance_to(h.world):
					g = q[0]
			# (he goes there if it is not far, or strikes at him)
			if g.distance_to(h.world) < 9.0:
				return {"at": g, "r": 0.5, "real": true}
	if _far_now and _cens(boss):
		return {"at": boss.world, "r": 1.5, "real": true}
	return super(boss)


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
	if M._arg("censharm") != "":
		load("res://scripts/act2/censor_fight.gd").HARM = float(M._arg("censharm"))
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
				print("RKDEADLY " + JSON.stringify({"used": used, "made": made, "hit": Tally.tally if kind == "cantor" else _hits, "cls": cls, "hand": hand, "n": n, "won": r["won"], "t": roundi(r["t"]), "life": r["life"], "left": snappedf(float(r["left"]), 0.01), "falls": r["falls"], "flasks": r["flasks"], "whole": r["whole"],
					"blows": r["blows"].map(func(b): return [str(b["mv"]).trim_prefix(kind + ":"), snappedf(float(b["share"]), 0.001), snappedf(float(b["top"]), 0.001)]), "warned": least, "stood": gaps,
					"mate": (r["mate"]["blows"] if r.has("mate") and r["mate"].has("blows") else []).map(func(b): return [str(b["mv"]), snappedf(float(b["share"]), 0.001), snappedf(float(b["top"]), 0.001)])}))
	print("RKDEADLY done")
