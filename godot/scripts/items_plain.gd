## THE THINGS IN THE BAG A STEP PLAINER, THE RUNES REAL STONES, IN TWO CHOICES (painted by src/art/items_plain.ts and runes_cut.ts, laid out by
## tools/items_plain_bake.py): "a" twenty-seven dots a picture, shown at two of the screen's dots each; "b" eighteen, at three: the dot of the hero on his stand.
## Nothing is blown up: a socket too small for either (36 across) shows the eighteen dots at two, in both.
## OFF; `--itemsplain=a` or `b` turns one on for a run. Off, no sheet of it is opened. FOR NOW ONLY THE PICTURES OF THE FIRST PAGE ARE THERE: what has no picture
## here is drawn as before.
extends RefCounted

## "", "a" or "b"
static var CHOICE := ""

static var _at := {}
static var _tex := {}


static func _place(key: String, dots: int) -> Array:
	if not _tex.has(dots):
		_tex[dots] = load("res://assets/loot/items_plain_%d.png" % dots)
		_at[dots] = JSON.parse_string(FileAccess.get_file_as_string("res://assets/loot/items_plain_%d.json" % dots))
	return _at[dots].get(key, [])


## The picture `key` with its middle at `mid`; false if there is none (then the old one is drawn). `small`: for a socket of 36.
static func draw(ci: CanvasItem, key: String, mid: Vector2, mod := Color.WHITE, small := false) -> bool:
	if CHOICE == "":
		return false
	var dots := 27 if CHOICE == "a" and not small else 18
	var a := _place(key, dots)
	if a.is_empty():
		return false
	var z := Vector2(dots, dots)
	var d := z * (3.0 if CHOICE == "b" and not small else 2.0)
	ci.draw_texture_rect_region(_tex[dots], Rect2((mid - d / 2.0).round(), d), Rect2(Vector2(a[0], a[1]), z), mod)
	return true
