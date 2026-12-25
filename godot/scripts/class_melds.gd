## THE CLASS MELDS: Smoking (the Tinkerer's word) and Charging (the Brawler's) melded with every word that melds today, and with
## each other (docs/design/class_melds.md). His words, 12 Dec 2026: “Gonna have to make melds for the new words”, then “Well made,
## good looking, proper melds”; asked who may get them, his pick: “Owners only (Recommended)”, as offered: "Only a player who bought
## the Tinkerer or Brawler can make them at the bench; they never drop for anyone else."
##   THE SET (assets/words/class_melds.json, made by tools/class_melds/make.py from tools/class_melds/design.py): 53 melds, Smoking
##     with each of the 26 words that meld, Charging with each, and Ambuscade (Smoking and Charging). Each does the work of both its
##     words (words.gd resolve, as every meld) and its own twist, in front, behind and on a monster (class_melds_rules.gd), with its
##     looks (fx_class_melds.gd) and its own stone (assets/words/class_melds.png).
##   OWNERS ONLY (`may`): a Smoking meld is made at the bench only by a player who owns the Tinkerer; a Charging meld only by an owner
##     of the Brawler; Ambuscade only by an owner of both (class_words.gd `bought`, the shop's purchases). Anyone else is refused
##     (`problem`). They never drop, sit in a shop or a chest, or come from any random roll: the only way one is made is the bench.
##   ON A MONSTER: as every meld, laid on an altar by one who holds it (foe_words.gd).
##   THE SWITCH: CLASS_MELDS, OFF until his yes to their films; `--classmelds=1` (or 0) for a run. It needs the class words on too
##     (class_words.gd). Off, nothing here is read: Smoking and Charging do not meld (words.gd NO_MELD), as before.
extends RefCounted

const ClassWords := preload("res://scripts/class_words.gd")
const FILE := "res://assets/words/class_melds.json"
const SHEET := "res://assets/words/class_melds.png"

## (ON at his yes to their films, docs/mockups/class_melds/, asked whether they go into tonight's update, 13 Dec 2026:
## “Yes, tonight (Recommended)”)
static var CLASS_MELDS := true
static var _on = null
static var _t := {}


## The switch, as this run has it (`--classmelds=1` or `0` over CLASS_MELDS), and the class words on.
static func on() -> bool:
	if _on == null:
		_on = CLASS_MELDS
		for a in preload("res://scripts/test_switches.gd").args():
			if a.begins_with("--classmelds="):
				_on = a.split("=", true, 1)[1] == "1"
	return bool(_on) and ClassWords.on()


## (the checks: the switch thrown while the game runs)
static func set_on(v: bool) -> void:
	_on = v


static func T() -> Dictionary:
	if _t.is_empty():
		# (PERCENT_WORDS: its texts' fraction words as percentages, the switch on: percent_words.gd)
		_t = preload("res://scripts/percent_words.gd").all(JSON.parse_string(FileAccess.get_file_as_string(FILE)))
	return _t


## Is it one of the class melds (the switch on)?
static func is_meld(w) -> bool:
	return on() and w is String and T()["words"].has(w)


## Is it Smoking or Charging, the words these are made of?
static func is_base(w) -> bool:
	return w is String and T()["owner"].has(w)


## The hero whose word `w` is (Smoking: the Tinkerer), or "".
static func owner_of(w: String) -> String:
	return str(T()["owner"].get(w, ""))


## Whether this player may make meld `id`: he owns the hero of each class word in it.
static func may(id: String) -> bool:
	if not is_meld(id):
		return false
	for w in T()["of"][id]:
		if is_base(w) and not ClassWords.bought.has(owner_of(str(w))):
			return false
	return true


## The class meld two words make, or "" (none, or not his to make).
static func makes(a: String, b: String) -> String:
	if not on() or a == b:
		return ""
	for id in T()["order"]:
		var of: Array = T()["of"][id]
		if (of[0] == a and of[1] == b) or (of[0] == b and of[1] == a):
			return id if may(id) else ""
	return ""


## The meld two words would make, his or not ("" none).
static func would(a: String, b: String) -> String:
	if not on() or a == b:
		return ""
	for id in T()["order"]:
		var of: Array = T()["of"][id]
		if (of[0] == a and of[1] == b) or (of[0] == b and of[1] == a):
			return id
	return ""


## Why two words, one of them Smoking or Charging, cannot be melded here, or "" if they can.
static func problem(a: String, b: String) -> String:
	if a == b:
		return "This rune has no level 2"
	var id := would(a, b)
	if id == "":
		return "These do not meld"
	for w in T()["of"][id]:
		if is_base(w) and not ClassWords.bought.has(owner_of(str(w))):
			return "Only an owner of the %s melds %s" % [owner_of(str(w)).capitalize(), str(T().get("names", {}).get(w, str(w).capitalize()))]
	return ""


## Whether a word goes into the wordsmith's hollows for this player (inventory.gd _ws_problem): Smoking or Charging, his own.
static func lays(w: String) -> String:
	if not on() or not is_base(w):
		return "-"
	if not ClassWords.bought.has(owner_of(w)):
		return "Only an owner of the %s melds %s" % [owner_of(w).capitalize(), w.capitalize()]
	return ""


# --- into the game's tables, the switch on ---

## Into the words' tables (words.gd data): each meld as a melded word, its parts, its attribute, its Lexicon page.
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


## Into the HUD's tables (hud.json): each one's colour, its names on a move, what it grows with.
static func add_hud(H: Dictionary) -> void:
	if not on():
		return
	for id in T()["order"]:
		var wd: Dictionary = T()["words"][id]
		H["word_color"][id] = T()["color"][id]
		H["words"][id] = {"front": str(wd["front"]).to_upper(), "behind": str(wd["behind"]).trim_prefix("of the ").trim_prefix("of ").to_upper(),
			"name": wd["name"], "grows": "grows with " + {"str": "Strength", "dex": "Dexterity", "int": "Intelligence"}.get(str(wd["attr"]), "")}


## Into the loot's tables: each one's colour.
static func add_loot(words_tab: Dictionary) -> void:
	if not on():
		return
	for id in T()["order"]:
		words_tab["color"][id] = T()["color"][id]


## The melds, in order (for his pouch: loot.gd held).
static func order() -> Array:
	return T()["order"] if on() else []


## THEIR STONES under the sheet `tex` (two picture pixels to a game pixel): `put` called with each one's id and its place. Off: `tex`.
static func stones(tex: Texture2D, put: Callable) -> Texture2D:
	if not on() or tex == null:
		return tex
	var src: Image = tex.get_image()
	if src.is_compressed():
		src.decompress()
	src.convert(Image.FORMAT_RGBA8)
	var add: Image = (load(preload("res://scripts/items_anew.gd").file(SHEET)) as Texture2D).get_image()
	if add.is_compressed():
		add.decompress()
	add.convert(Image.FORMAT_RGBA8)
	var w := maxi(src.get_width(), add.get_width())
	var img := Image.create(w, src.get_height() + 1 + add.get_height(), false, Image.FORMAT_RGBA8)
	img.blit_rect(src, Rect2i(0, 0, src.get_width(), src.get_height()), Vector2i.ZERO)
	var y0: int = src.get_height() + 1
	img.blit_rect(add, Rect2i(0, 0, add.get_width(), add.get_height()), Vector2i(0, y0))
	var at: Dictionary = T()["stones"]
	for id in at:
		put.call(id, Rect2(float(at[id][0]), float(at[id][1] + y0), 24.0, 24.0))
	return ImageTexture.create_from_image(img)


## A move's lines for its class melds (words.gd resolve): each one's own, in front and behind.
static func resolve(r: Dictionary, lines: Array) -> void:
	if not on():
		return
	for f in r.get("melds", []):
		if is_meld(f):
			lines.append("%s: %s" % [T()["words"][f]["name"], T()["words"][f]["frontText"]])
	for b in r.get("melds_behind", []):
		if is_meld(b):
			lines.append("%s: %s" % [str(T()["words"][b]["behind"]).trim_prefix("of the ").trim_prefix("of ").capitalize(), T()["words"][b]["behindText"]])


## A twist's numbers.
static func tune(id: String) -> Dictionary:
	return T()["tune"].get(id, {})
