## WHAT A MELD'S TWO WORDS GIVE, MEASURED (`--only=meldsay --shots=<dir>`): every melded rune in front of Power Strike at no attributes, against the bare attack:
## damage, area, pace, and the shares its states have, written to <dir>/melds.json. The numbers the cards say are held to these: check_no_it.gd `--part=says`.
extends RefCounted


static func rows(main) -> Dictionary:
	var W = main.Words
	var d: Dictionary = main.hero.stats.duplicate(true)
	for a in ["str", "dex", "int"]:
		d[a] = 0.0
	var bare: Dictionary = W.resolve("strike", [], [], d)
	var out := {}
	for w in W.data()["words"]:
		var r: Dictionary = W.resolve("strike", [w], [], d)
		var b: Dictionary = W.resolve("strike", [], [w], d)
		out[w] = {"dmg": float(r["dmg_mult"]) / float(bare["dmg_mult"]), "size": float(r["size"]) / float(bare["size"]), "act": float(r.get("act_k", 1.0)), "el": r["element"], "el2": r["element2"],
			"rage": float(r.get("rage", 0.0)), "leech": r["leech"], "volatile": r["volatile"], "pull": r["pull"], "reap": r["reap"], "cull": r["cull"], "last": r["last"], "pace": r["pace"], "boost": r["boost"],
			"count": r["count"], "count_dmg": r["count_dmg"], "split": r["split"], "surge": r["surge"], "shield": r["shield"], "orb": b["orb_chance"], "blast": b["last"], "bboost": b["boost"], "vast": b["vast"], "echo": b["echo"], "shards": b["shards"], "lance": b["lance"], "mark": b["cull_mark"], "dodge_surge": b["dodge_surge"], "rate": float(r["rate"]) / maxf(0.001, float(bare["rate"])), "stun": r["stun"]}
	return out


## Whether some of the numbers `more` added, less one of `less` or none, come to `want` percent.
static func _comes_to(more: Array, less: Array, want: float) -> bool:
	for bits in 1 << more.size():
		var sum := 0.0
		for i in more.size():
			if bits & (1 << i):
				sum += more[i]
		for l in [0.0] + less:
			if absf(((1.0 + sum / 100.0) * (1.0 - l / 100.0) - 1.0) * 100.0 - want) <= 1.6:
				return true
	return false


static func _found(s: String, what: String) -> Array:
	var x := RegEx.create_from_string("(\\d+(?:\\.\\d+)?)% " + what)
	return x.search_all(s).map(func(m): return float(m.get_string(1)))


## EVERY MELD'S CARD SAYS WHAT THE GAME DEALS (its front, at no attributes): its damage and its area, by the numbers it names; two hits, and what rises as he is hurt, named.
func _cards(main, o: Dictionary) -> int:
	var wrong := 0
	var n := 0
	for w in o:
		var plain: bool = not main.Words.is_meld(w)
		if str(main.Words.word(w).get("frontText", "")) == "" or preload("res://scripts/door_words.gd").is_door(w):
			continue
		n += 1
		var t: String = str(main.Words.word(w)["frontText"])
		var r: Dictionary = o[w]
		var dmg: float = ((float(r["dmg"]) - 1.0) * 100.0)
		var area: float = (float(r["size"]) - 1.0) * 100.0
		var why := ""
		if absf(dmg) > 1.0 and not _comes_to(_found(t, "increased (?:\\w+ and )?\\w* ?damage"), _found(t, "reduced damage"), dmg):
			why += " the game deals %d%% damage more;" % roundi(dmg)
		if absf(area) > 1.0 and not _comes_to(_found(t, "increased AOE"), _found(t, "reduced AOE"), area):
			why += " its area is %d%% more;" % roundi(area)
		if not plain and int(r["count"]) > 1 and not t.contains("hit %d times for %d%% damage" % [int(r["count"]), roundi(float(r["count_dmg"]) * 100.0)]):
			why += " it hits %d times;" % int(r["count"])
		if float(r["rage"]) > 0.0 and not t.contains("p to %d%% increased damage, the lower your life" % roundi(float(r["rage"]) * 100.0)):
			why += " up to %d%% more as he is hurt;" % roundi(float(r["rage"]) * 100.0)
		if why != "":
			wrong += 1
			print("MELDSAY WRONG %s:%s its card: %s" % [w, why, t])
	print("MELDSAY CARDS %d words and melds, %d wrong" % [n, wrong])
	return wrong


func run(main, _hero, dir: String) -> void:
	var o := rows(main)
	FileAccess.open(dir.path_join("melds.json"), FileAccess.WRITE).store_string(JSON.stringify(o))
	_cards(main, o)
	print("MELDSAY %d words measured" % o.size())
