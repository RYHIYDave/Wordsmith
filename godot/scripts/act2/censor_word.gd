## THE WORD THE CENSOR TAKES (act2/censor_fight.gd; CENSOR_ANEW, off). WHICH: the one the hero used last, on his tap, his hold or his swipe: of the move he
## made last its first word in front, else its first behind; if it has none, of the next move that has one. IT IS A MASK (loadout.gd `struck`, hero.gd
## word_struck and word_home): nothing of the hero's is written.
extends RefCounted

const Words := preload("res://scripts/words.gd")
static var _colours := {}


## {skill, side, idx, w}; {}: he has no word set.
static func pick(hero, last: int) -> Dictionary:
	var order: Array = [last] if last >= 0 else []
	for i in 3:
		if not order.has(i):
			order.append(i)
	for i in order:
		for s in ["front", "behind"]:
			var g: Array = hero.loadout.slots(i, s)
			for k in g.size():
				if g[k] != null:
					return {"skill": i, "side": s, "idx": k, "w": str(g[k])}
	return {}


## "fire", "frost", "lightning", "poison", or "" for any other.
static func element(w: String) -> String:
	if w == "poison":
		return "poison"
	var e = Words.word(w).get("element")
	return str(e) if e != null and str(e) in ["fire", "frost", "lightning"] else ""


static func colour(w: String) -> Color:
	if _colours.is_empty():
		var d: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/hud/hud.json"))
		_colours = d["word_color"]
		_colours["#pics"] = d["pics"]
	return Color(_colours.get(w, "#d8d0f0"))


## Its sign, on hud.png: Rect2(), a word whose sign is made elsewhere (a melded one): then only its colour is shown.
static func sign_of(w: String) -> Rect2:
	colour(w)
	var p = _colours["#pics"].get("word:" + w)
	return Rect2(p[0], p[1], p[2], p[3]) if p != null else Rect2()
