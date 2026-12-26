## HOW DEADLY THE PRINCESS'S FIGHT ANEW IS, AND WHETHER HER MOVES HIT (HELPERS.md sections 9 and 16): `--only=princessdeadly --boss=princess --princessanew=1
## --princessfight=1 --shots=<ABS dir>`; the two hands of check_ratking_deadly.gd ("middling", 0.6 s to see a thing; "never" dodges). WS_PROFILE_CLS the heroes,
## WS_RK_FIGHTS fights each, WS_RK_HAND one hand only, WS_PF_FAR=6 a hero who keeps so far off. A line a fight: PFDEADLY {...}: how often each move was made and
## how often it struck, her birds put down, the seconds she could be reached.
extends "res://scripts/check_ratking_deadly.gd"

const PF := preload("res://scripts/act3/princess_fight.gd")
var _told := {}
var _tt := 0.0
var _ts := -1
var _open := 0.0
var _far := 0.0
var _downs := 0
var _was := {}


func _watch() -> void:
	super._watch()
	if _boss == null or not is_instance_valid(_boss) or _boss.dead or not _boss.h2 is PF:
		return
	var B = _boss.h2
	_tt += M.get_process_delta_time()
	if OS.has_environment("WS_PF_TRACE") and floori(_tt) != _ts:
		_ts = floori(_tt)
		print("PFDEADLY { trace %d s: life %d%%, %s %s, %d in the ring, %d dazed, he %.1f off, his %d+%d, mean %d, last hit words %s" % [_ts, roundi(100.0 * _boss.life / _boss.max_life), B.plan, B._id(), B.ready_birds().size(),
			B.birds().filter(func(q): return q.h2.doing == "dazed").size(), h.world.distance_to(_boss.world), h.life, h.barrier, B._mean, str(_boss.poison_t > 0.0) + str(_boss.burn_t > 0.0)])
	if B.ready_birds().size() < 7 and B.reachable(_boss):
		_open += M.get_process_delta_time()
	for s in B.birds():
		if s.h2.doing == "dazed" and _was.get(s.h2.slot, "") != "dazed":
			_downs += 1
		_was[s.h2.slot] = s.h2.doing


## A hero with a blade goes for the bird that stands in his way, and for her where none does; one who shoots, shoots at her: what flies meets the bird itself.
func _target(boss) -> Dictionary:
	if not boss.h2 is PF:
		return super._target(boss)
	var r := float(boss.r)
	if _far > 0.0:
		# (he keeps `_far` off: his reach made to end there)
		return {"at": boss.world, "r": _far - 4.5, "real": true}
	if str(h.cls) in ["warrior", "brawler", "necromancer", "assassin", "gladiator", "cleric"]:
		var best = null
		var bd := INF
		for s in boss.h2.birds():
			if not s.h2.doing in ["ring", "home"] or s.h2.high > 12.0:
				continue
			var q := Geometry2D.get_closest_point_to_segment(s.world, h.world, boss.world)
			var d: float = h.world.distance_to(s.world)
			if q.distance_to(s.world) < 0.95 and d < h.world.distance_to(boss.world) and d < bd:
				bd = d
				best = s
		if best != null:
			return {"at": best.world, "r": 0.3, "real": true}
	return {"at": boss.world, "r": r, "real": boss.h2.reachable(boss)}


func _add(dangers: Array, key: String, t: float, strike: float, fn: Callable) -> void:
	if _told.has(key):
		return
	_told[key] = true
	dangers.append({"shape": "fn", "fn": fn, "born": t, "seen": t, "strike": t + strike, "until": t + strike + 0.25, "label": key})


func _escape(boss, dangers: Array, t: float) -> Dictionary:
	if boss.h2 is PF:
		_see(boss, dangers, t)
	return super._escape(boss, dangers, t)


## What a player sees coming, once each.
func _see(boss, dangers: Array, t: float) -> void:
	var B = boss.h2
	var n := str(B.made)
	var pad := 0.62 + 0.25
	match B._id():
		"princess:spear":
			var from: Vector2 = boss.world
			var to: Vector2 = h.world + (h.world - from).normalized() * 2.0
			_add(dangers, "spear" + n, t, 0.62, func(q: Vector2) -> bool: return Geometry2D.get_closest_point_to_segment(q, from, to).distance_to(q) < pad + 0.15)
		"princess:rise", "princess:gone":
			if B.spot != Vector2.INF:
				var at: Vector2 = B.spot
				_add(dangers, "hush" + n.left(60) + str(at), t, 0.9, func(q: Vector2) -> bool: return q.distance_to(at) < 2.3)
	if B.plan == "burst" and B.plan_t < 1.0:
		_add(dangers, "burst%d" % int(B.made.get("burst", 0)), t, 1.2, func(q: Vector2) -> bool:
			return is_instance_valid(boss) and boss.h2.birds().any(func(s):
				var w: Vector2 = (s.world - boss.world).normalized()
				return s.h2.doing in ["rear", "rush"] and Geometry2D.get_closest_point_to_segment(q, s.world, s.world + w * 4.4).distance_to(q) < pad))
	if B.plan == "arrow" and not B._arrow.is_empty():
		var o: Vector2 = B._arrow["o"]
		var w: Vector2 = B._arrow["way"]
		_add(dangers, "arrow%d" % int(B.made.get("arrow", 0)), t, 1.4, func(q: Vector2) -> bool:
			var v := absf((q - o).dot(w.orthogonal()))
			return v > 0.6 and v < 7.3)
	if B.plan == "carry" and B._carry.has("to"):
		var a: Vector2 = B._carry["from"]
		var b: Vector2 = B._carry["to"]
		_add(dangers, "carry%d_%d" % [int(B.made.get("carry", 0)), int(B._carry["n"])], t, 1.0, func(q: Vector2) -> bool: return Geometry2D.get_closest_point_to_segment(q, a, b).distance_to(q) < 1.25)


## (her moves are read above, but for the two the game had)
func _act_danger(boss, act, t: float, dangers: Array, warned: Array) -> void:
	if boss.h2 is PF:
		var id: String = boss.h2._id()
		if not id in ["princess:lash", "princess:leap"]:
			return
	super._act_danger(boss, act, t, dangers, warned)


static func _acts_of(_b) -> Array:
	return PF.ACTS2


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	kind = "princess"
	var classes: PackedStringArray = (OS.get_environment("WS_PROFILE_CLS") if OS.has_environment("WS_PROFILE_CLS") else "warrior brawler mage ranger warlock tinkerer").split(" ", false)
	var fights := int(OS.get_environment("WS_RK_FIGHTS")) if OS.has_environment("WS_RK_FIGHTS") else 2
	var hands: Array = [OS.get_environment("WS_RK_HAND")] if OS.has_environment("WS_RK_HAND") else ["middling", "never"]
	_far = float(OS.get_environment("WS_PF_FAR")) if OS.has_environment("WS_PF_FAR") else 0.0
	var all := ["warrior", "brawler", "mage", "ranger", "warlock", "tinkerer"]
	M.get_tree().process_frame.connect(_watch)
	for cls in classes:
		for hand in hands:
			for n in fights:
				seed(9000 + 31 * all.find(cls) + 1000 * (n + int(M._arg("from"))) + (5 if hand == "middling" else 0))
				REACT = 0.6
				_told = {}
				_open = 0.0
				_downs = 0
				_was = {}
				var keep := []
				before_fight = func() -> void:
					keep.clear()
					keep.append(_boss_of().h2)
				var r: Dictionary = await _fight(cls, 16, "good" if hand == "middling" else "careless", 150.0)
				var B = keep[0]
				var top := 0.0
				var by := {}
				for b in r["blows"]:
					top = maxf(top, float(b["top"]))
					var mv := str(b["mv"]).trim_prefix("princess:")
					by[mv] = by.get(mv, [])
					by[mv].append(roundi(float(b["share"]) * 100.0))
				print("PFDEADLY " + JSON.stringify({"cls": cls, "hand": hand, "n": n, "won": r["won"], "t": roundi(r["t"]), "life": r["life"], "left": snappedf(float(r["left"]), 0.01), "falls": r["falls"], "flasks": r["flasks"], "top": snappedf(top, 0.01),
					"made": B.made, "struck": B.struck, "open": roundi(_open), "downs": _downs, "shares": by}))
	print("PFDEADLY done")
