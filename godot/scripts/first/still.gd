## A HERO DRAWN NEW WHERE HE IS NOT ON A FLOOR: on his card at the start (heroes/six_cards.gd): he stands, and runs when he is chosen, in the pictures he has on a floor (first.gd). For the six whose
## pictures are six_art.gd's, and only for one who has no loose cloth of his own, which nobody hangs on him there.
extends "res://scripts/heroes/six_art.gd"

const First := preload("res://scripts/first/first.gd")
var file_ = null


## His new pictures for the card, null where he has none (or they are not on).
static func card(c: String):
	# (the Gladiator's are laid out for the six's own reader, his card with them: first.gd laid_as_six)
	var f = First._file(c) if First.on(c) and not First.laid_as_six(c) else null
	if f == null or f.d.has("cloth"):
		return null
	var it = new(dir_of(c), c + "_anew", "card")
	it.file_ = f
	it.lists = it.lists.duplicate()
	for n in ["stand", "run"]:
		it.lists[n] = {"n": f.lists[n]["n"], "fps": f.lists[n]["fps"], "hit": null, "loop": 0, "home": false}
	return it


func _new_list(list: int) -> Dictionary:
	return file_.lists.get(name_of(list), file_.lists["stand"])


func count(side: int, list: int) -> int:
	return super(side, list) if file_ == null else int(_new_list(list)["n"])


func frame(side: int, list: int, i: int) -> Dictionary:
	if file_ == null:
		return super(side, list, i)
	last = [side, list, i]
	# (straight at us: both wands before him, and all of him in the card's window)
	side = SIDES.find("toward")
	var L := _new_list(list)
	var f: Dictionary = file_.frame(int(L["at"][side][clampi(i, 0, int(L["n"]) - 1)]))
	last_scale = f["scale"]
	return f
