## THE MELDS OF THE SIX WORDS AND FINISHER (210; docs/audit/2026-12-27/hero_words/melds210.md): each does the work of both its words, as every meld, and what its own line says. The table,
## assets/words/hero_melds.json, is made by tools/hero_melds/make.py: words, names, texts, and each meld's line as RULES, data that one reader plays (hero_melds_rules.gd).
## With the six words' own switch (hero_words.gd); off, in a test alone, nothing here is read. Anyone who holds both words may meld them (Hexing's stay the Warlock's owner's: class_words.gd meld_refused).
extends RefCounted

const HeroWords := preload("res://scripts/hero_words.gd")
const FILE := "res://assets/words/hero_melds.json"
static var _t := {}
static var _pair := {}


static func on() -> bool:
	return HeroWords.on()


static func T() -> Dictionary:
	if _t.is_empty():
		_t = JSON.parse_string(FileAccess.get_file_as_string(FILE)) if FileAccess.file_exists(FILE) else {"order": [], "words": {}, "of": {}, "attr": {}, "page": {}, "color": {}, "rules": {}}
		for id in _t["order"]:
			_pair["%s+%s" % _t["of"][id]] = id
			_pair["%s+%s" % [_t["of"][id][1], _t["of"][id][0]]] = id
	return _t


## THE SWITCH OFF: whether `w` is one of these, held back. Their names alone are kept for it, not the table (4 MB in hand).
static var _asleep := {}


static func asleep(w: String) -> bool:
	if on() or not FileAccess.file_exists(FILE):
		return false
	if _asleep.is_empty():
		for id in JSON.parse_string(FileAccess.get_file_as_string(FILE))["order"]:
			_asleep[id] = true
	return _asleep.has(w)


static func is_meld(w) -> bool:
	return on() and w is String and T()["words"].has(w)


## The meld two words make, "" none.
static func makes(a: String, b: String) -> String:
	return str(_pair.get("%s+%s" % [a, b], "")) if on() and not T().is_empty() else ""


static func is_base(w: String) -> bool:
	return w == "finisher" or HeroWords.IDS.has(w)


## Whether `w` goes into the Meldstone's hollows for these melds: Finisher or one of the six.
static func lays(w: String) -> bool:
	return on() and is_base(w)


static func add_to(D: Dictionary) -> void:
	if not on():
		return
	var t := T()
	for id in t["order"]:
		D["words"][id] = t["words"][id]
		D["melds"]["attr"][id] = t["attr"][id]
		D["melds"]["of"][id] = t["of"][id]
		if D.has("page"):
			D["page"][id] = t["page"][id]


static func add_hud(H: Dictionary) -> void:
	if not on():
		return
	for id in T()["order"]:
		var wd: Dictionary = T()["words"][id]
		H["word_color"][id] = T()["color"][id]
		H["words"][id] = {"front": str(wd["front"]).to_upper(), "behind": str(wd["behind"]).trim_prefix("of the ").trim_prefix("of ").to_upper(),
			"name": wd["name"], "grows": "grows with " + {"str": "Strength", "dex": "Dexterity", "int": "Intelligence"}.get(str(wd["attr"]), "")}


static func add_loot(tab: Dictionary) -> void:
	if on():
		for id in T()["order"]:
			tab["color"][id] = T()["color"][id]


static func order() -> Array:
	return T()["order"] if on() else []


## Each one's own line on the move's card.
static func resolve(r: Dictionary, lines: Array) -> void:
	if not on():
		return
	for side in [["melds", "line"], ["melds_behind", "lineBehind"]]:
		for id in r.get(side[0], []):
			if is_meld(id):
				lines.append("%s: %s" % [T()["words"][id]["name"], T()["words"][id][side[1]]])
