## HOW DEADLY THE GIANT AMALGAMATION IS: `--only=amalgamdeadly --boss=amalgam --amalgamgiant=1 --shots=<ABS dir>` (tools/amalgam_deadly.sh runs
## all six heroes). The fight of check_boss_profile.gd by the two hands of docs/audit/2026-12-23/one-life/how_deadly.md (its measure/make_players.py):
## "middling" dodges each marked move 0.6 s after its mark shows; "never dodges" is its careless player. Both with Flame on the first move and Power on
## the second, three flasks, each fight begun whole; WS_AM_FIGHTS fights each (2), seeded. A line a fight, and what was seen of him: how
## long he stood open after a pair, a roll and his burst; the least warning of each move.
extends "res://scripts/check_boss_profile.gd"

var _opens: Array = []
var _last = null
var _last_id := ""
var _since := -1.0
## (how often it began each move; WS_AM_HANDS: which hands play, of middling, never and FAR: he stays six tiles off, shooting, and steps out of nothing)
var _used := {}


class Far extends Node:
	var c
	var on := false
	func _process(_dt: float) -> void:
		var b = c._boss
		if not on or b == null or not is_instance_valid(b) or b.dead or not c.h.alive:
			return
		var off: Vector2 = c.h.world - b.world
		var best := Vector2.ZERO
		var most := -99.0
		for k in 17:
			var w := Vector2.RIGHT.rotated(TAU * k / 16.0) if k < 16 else Vector2.ZERO
			var p: Vector2 = c.h.world + w
			if k < 16 and not (b.mgr.clear(p.x, p.y, 0.35) and b.mgr.clear(c.h.world.x + w.x * 0.5, c.h.world.y + w.y * 0.5, 0.35)):
				continue
			var s := -absf(p.distance_to(b.world) - 6.0) + (0.25 if k == 16 else 0.0)
			if s > most:
				most = s
				best = w
		c.h.auto_dir = Vector2.ZERO if best == Vector2.ZERO else c.Iso.to_screen(best.x, best.y).normalized()
		c.h._turn(-off.normalized())
		c.h.auto_attack = best == Vector2.ZERO or absf(off.length() - 6.0) < 1.2
		c.h.auto_whirl = false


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
func _watch() -> void:
	if _boss == null or not is_instance_valid(_boss) or _boss.dead:
		_last = null
		_since = -1.0
		return
	if OS.has_environment("WS_AM_ONLY") and _boss.h2 != null and not _boss.h2.cds.is_empty():
		# (one move and no other, to measure it by itself: its place in ACTS)
		for k in _boss.h2.cds.size():
			_boss.h2.cds[k] = minf(_boss.h2.cds[k], 2.5) if k == int(OS.get_environment("WS_AM_ONLY")) else 9.0
	var a = _act(_boss)
	if a != null and not is_same(a, _last):
		_used[_id_of(_boss, a)] = int(_used.get(_id_of(_boss, a), 0)) + 1
		if _since >= 0.0:
			_opens.append([_last_id, _since])
		_since = -1.0
	elif a == null and _last != null:
		_since = 0.0
	elif a == null and _since >= 0.0:
		_since += M.get_process_delta_time()
	if a != null:
		var again: bool = _boss.h2.get("_again") == true
		_last_id = _id_of(_boss, a).trim_prefix("ratking:") + (" (second of a pair)" if again else "")
	_last = a


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	kind = "amalgam"
	var classes: PackedStringArray = (OS.get_environment("WS_PROFILE_CLS") if OS.has_environment("WS_PROFILE_CLS") else "warrior brawler mage ranger warlock tinkerer").split(" ", false)
	var fights := int(OS.get_environment("WS_AM_FIGHTS")) if OS.has_environment("WS_AM_FIGHTS") else 2
	var all := ["warrior", "brawler", "mage", "ranger", "warlock", "tinkerer"]
	M.get_tree().process_frame.connect(_watch)
	var far := Far.new()
	far.c = self
	far.process_priority = -4000
	M.add_child(far)
	var hands := (OS.get_environment("WS_AM_HANDS") if OS.has_environment("WS_AM_HANDS") else "middling never").split(" ", false)
	for cls in classes:
		for hand in hands:
			for n in fights:
				seed(9000 + 31 * all.find(cls) + 1000 * (n + int(M._arg("from"))) + (5 if hand == "middling" else 0))
				REACT = 0.6
				_opens = []
				_used = {}
				far.on = hand == "far"
				var r: Dictionary = await _fight(cls, 4, "good" if hand == "middling" else "careless", 150.0)
				var least := {}
				for w in r["warned"]:
					least[str(w[0])] = snappedf(minf(float(least.get(str(w[0]), 9.0)), float(w[1])), 0.01)
				var gaps := {}
				for o in _opens:
					gaps[o[0]] = snappedf(minf(float(gaps.get(o[0], 99.0)), float(o[1])), 0.01)
				print("AMDEADLY " + JSON.stringify({"cls": cls, "hand": hand, "n": n, "won": r["won"], "t": roundi(r["t"]), "used": _used.duplicate(), "life": r["life"], "left": snappedf(float(r["left"]), 0.01), "falls": r["falls"], "flasks": r["flasks"], "whole": r["whole"],
					"blows": r["blows"].map(func(b): return [str(b["mv"]).trim_prefix("ratking:"), snappedf(float(b["share"]), 0.001), snappedf(float(b["top"]), 0.001), snappedf(float(b["t"]), 0.1)]), "warned": least, "stood": gaps}))
	print("AMDEADLY done")
