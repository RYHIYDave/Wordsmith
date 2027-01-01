## WHAT A MELD GIVES OF ITS WORDS' NAMED EFFECTS (`--only=parteffects --shots=<dir> --paid=1 --shop=fake --classwords=1 --classmelds=1`): every number of a move with each word alone, and with
## each meld, front and behind, at no attributes, to <dir>/part_effects.json.
extends RefCounted


func run(main, _hero, dir: String) -> void:
	var W = main.Words
	var d: Dictionary = main.hero.stats.duplicate(true)
	for a in ["str", "dex", "int"]:
		d[a] = 0.0
	var out := {"": {"front": _nums(W.resolve("strike", [], [], d))}}
	for w in W.data()["words"]:
		if preload("res://scripts/door_words.gd").is_door(w):
			continue
		var q: Dictionary = W.word(w)
		out[w] = {"kind": q["kind"], "of": W.data()["melds"]["of"].get(w, []), "front": _nums(W.resolve("strike", [w], [], d)), "behind": _nums(W.resolve("strike", [], [w], d)),
			"frontText": q.get("frontText", ""), "behindText": q.get("behindText", "")}
	FileAccess.open(dir.path_join("part_effects.json"), FileAccess.WRITE).store_string(JSON.stringify(out))
	print("PARTEFFECTS %d" % out.size())


func _nums(r: Dictionary) -> Dictionary:
	var o := {}
	for k in r:
		if r[k] is float or r[k] is int or r[k] is bool:
			o[k] = float(r[k])
		elif r[k] is Dictionary:
			for j in r[k]:
				if r[k][j] is float or r[k][j] is int:
					o["%s.%s" % [k, j]] = float(r[k][j])
	return o
