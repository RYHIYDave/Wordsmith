## (And any other of the eight painted again, `--boss=<kind> --bossesanew=1`: anew.gd ROWS.)
## HOW DEADLY THE GIANT RAT KING IS: `--only=ratkingdeadly --boss=ratking --ratkinggiant=1 --shots=<ABS dir>` (tools/ratking_deadly.sh runs
## all six heroes). The fight of check_boss_profile.gd by the two hands of docs/audit/2026-12-23/one-life/how_deadly.md (its measure/make_players.py):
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
	h.loadout.front[0] = ["fire"]
	h.loadout.front[1] = ["power"]
	M.loot.derive()


## (from the end of one move of his to the beginning of the next)
func _watch() -> void:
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
		var again: bool = _boss.h2.get("_again") == true
		_last_id = _id_of(_boss, a).trim_prefix(kind + ":") + (" (second of a pair)" if again else "")
	_last = a


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	kind = M._arg("boss") if M._arg("boss") != "" else "ratking"
	var floor_n: int = {"cantor": 8, "crier": 11, "ratking": 12, "physician": 14, "princess": 16, "prince": 17, "gqueen": 18, "gking": 19}[kind]
	var classes: PackedStringArray = (OS.get_environment("WS_PROFILE_CLS") if OS.has_environment("WS_PROFILE_CLS") else "warrior brawler mage ranger warlock tinkerer").split(" ", false)
	var fights := int(OS.get_environment("WS_RK_FIGHTS")) if OS.has_environment("WS_RK_FIGHTS") else 2
	var all := ["warrior", "brawler", "mage", "ranger", "warlock", "tinkerer"]
	M.get_tree().process_frame.connect(_watch)
	for cls in classes:
		for hand in (OS.get_environment("WS_RK_HANDS") if OS.has_environment("WS_RK_HANDS") else "middling never").split(" ", false):
			for n in fights:
				seed(9000 + 31 * all.find(cls) + 1000 * n + (5 if hand == "middling" else 0))
				REACT = 0.6
				# ("far": the middling hand of one who keeps six tiles off and shoots)
				KEEP = 6.0 if hand == "far" else 0.0
				var Tally = load("res://scripts/act1/cantor_fight.gd")
				Tally.tally = {}
				_opens = []
				var r: Dictionary = await _fight(cls, floor_n, "careless" if hand == "never" else "good", 150.0)
				var least := {}
				for w in r["warned"]:
					least[str(w[0])] = snappedf(minf(float(least.get(str(w[0]), 9.0)), float(w[1])), 0.01)
				var gaps := {}
				for o in _opens:
					gaps[o[0]] = snappedf(minf(float(gaps.get(o[0], 99.0)), float(o[1])), 0.01)
				print("RKDEADLY " + JSON.stringify({"cls": cls, "hand": hand, "n": n, "won": r["won"], "t": roundi(r["t"]), "falls": r["falls"], "flasks": r["flasks"], "whole": r["whole"],
					"blows": r["blows"].map(func(b): return [str(b["mv"]).trim_prefix(kind + ":"), snappedf(float(b["share"]), 0.001), snappedf(float(b["top"]), 0.001)]), "warned": least, "stood": gaps, "moves": Tally.tally}))
	print("RKDEADLY his sand, microseconds a frame: most %d, mean %.0f" % [load("res://scripts/act1/cantor_fight_fx.gd").took[0], float(load("res://scripts/act1/cantor_fight_fx.gd").took[1]) / maxf(1.0, load("res://scripts/act1/cantor_fight_fx.gd").took[2])])
	print("RKDEADLY done")
