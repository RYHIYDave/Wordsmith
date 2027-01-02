## FOUR BUILDS OF EACH HERO (`--only=builds --heroesfirst=1 --herowords=1`, tools/builds.sh): are they really different? A test; nothing in the game goes by it.
##   --part=dump   the trees, the words, the melds and the uniques as this run has them, written to <shots>/dump.json
extends RefCounted

const Tal := preload("res://scripts/talents.gd")
const W := preload("res://scripts/words.gd")
const Six := preload("res://scripts/heroes/six.gd")

var M
var h
var dir := ""


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	if str(M._arg("part")) == "dump":
		_dump()
		return
	# (one thing at a time: what a talent, a word or a unique is worth)
	if str(M._arg("part")) == "vary":
		await load("res://scripts/check_builds_vary.gd").new().run(main, hero, d)
		return
	await load("res://scripts/check_builds_fight.gd").new().run(main, hero, d)


func _dump() -> void:
	var out := {"classes": W.data()["classes"], "skills": W.data()["skills"], "trees": {}, "words": {}, "uniques": {}}
	for c in W.data()["classes"]:
		var t: Dictionary = Tal.tree(c)
		if t.has("talents"):
			out["trees"][c] = t["talents"].map(func(x): return {"id": x["id"], "name": x["name"], "text": x["text"], "from": x["from"], "joined": x["joined"], "path": x["path"], "big": x["big"]})
	for w in W.data()["words"]:
		var d: Dictionary = W.word(w)
		out["words"][w] = {"d": d, "meld": W.is_meld(w), "rank": W.is_rank(w), "parts": W.parts_of(w)}
	out["uniques"] = M.loot._uniques["defs"]
	out["pieces"] = {}
	for id in M.loot._uniques["defs"]:
		var ps: Array = M.loot.unique_pieces(id)
		if not ps.is_empty():
			out["pieces"][id] = ps[ps.size() - 1]
	var f := FileAccess.open(dir + "/dump.json", FileAccess.WRITE)
	f.store_string(JSON.stringify(out))
	f.close()
	print("BUILDS DUMP ", dir)
