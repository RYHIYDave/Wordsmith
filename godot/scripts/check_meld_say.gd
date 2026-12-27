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


func run(main, _hero, dir: String) -> void:
	var o := rows(main)
	FileAccess.open(dir.path_join("melds.json"), FileAccess.WRITE).store_string(JSON.stringify(o))
	print("MELDSAY %d words measured" % o.size())
