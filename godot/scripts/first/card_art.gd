## A HERO DRAWN NEW ON HIS CARD AND IN THE BAG (class_cards.gd, inventory.gd), while the heroes first are on (first.gd ON): his own file asked as they ask the old ones (baked_hero.gd): which of its lists
## stand for which number, and each picture with its place. His loose cloth is painted with him there: the lists `card_stand`, `card_run` and `doll` (tools/first/bake.ts).
extends RefCounted

const First := preload("res://scripts/first/first.gd")
var file
var tail_looks := {}
var _of := {}
var _cut := {}
var _sheets := {}
var _inks: Texture2D = null


## For hero `cls` with what he holds (`skin`: skins.gd `group`; `arms`), or null where he has no new pictures of that kind.
static func of(cls: String, arms := "", skin := "", bag := false):
	if not First.ON:
		return null
	var f = First._file(skin) if skin != "" else null
	if f == null:
		f = First._file(cls + ("-" + arms if arms != "" else ""))
	if f == null or not f.lists.has("doll" if bag else "card_stand"):
		return null
	var it = load("res://scripts/first/card_art.gd").new()
	it.file = f
	it._of = {0: "doll"} if bag else {0: "card_stand", 2: "card_run"}
	return it


func sides() -> int:
	return 8


func count(_side: int, list: int) -> int:
	return int(file.lists[_of[list]]["n"]) if _of.has(list) else 0


func frame(side: int, list: int, i: int) -> Dictionary:
	var n := int(file.lists[_of.get(list, _of[0])]["at"][side][i])
	if _cut.has(n):
		return _cut[n]
	var f: Dictionary = file.frame(n).duplicate()
	# (ON A FLOOR the one dot of light round him is laid with his scarf, apart from his pictures: first.gd File. Here it is in them: the same sheets, told of all his colours)
	if file.rim != null:
		var k := int(file.d["frames"][n * 7])
		if not _sheets.has(k):
			if _inks == null:
				var cols := PackedByteArray()
				for c in file.d["inks"]:
					var q := Color.html(str(c))
					cols.append_array(PackedByteArray([q.r8, q.g8, q.b8, q.a8]))
				_inks = First.File._list(cols)
			var own: Texture2D = file.sheets[k].duplicate()
			own.set_meta(&"ink_list", _inks)
			_sheets[k] = own
		var tex := AtlasTexture.new()
		tex.atlas = _sheets[k]
		tex.region = f["tex"].region
		f["tex"] = tex
	_cut[n] = f
	return f


## Which picture of his own he is in when the card's old ones are at `list`: he runs, or he stands.
func at(list: int, t: float) -> Array:
	var l := 2 if list == 2 and _of.has(2) else 0
	return [l, posmod(floori(t * fps(l)), count(0, l))]


func fps(list: int) -> float:
	return float(file.lists[_of[list]].get("fps", 30.0))


func named(_what: String) -> int:
	return -1


func trim() -> void:
	pass
