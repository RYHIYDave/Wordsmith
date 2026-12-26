## THE THINGS IN THE BAG A STEP PLAINER, THE RUNES REAL STONES: both at the dot of the hero on his stand (painted by src/art/items_plain.ts and runes_cut.ts, laid
## out by tools/items_plain_bake.py). Eighteen dots a picture; nothing is blown up to a dot of another size.
## OFF; `--itemsplain=1` turns it on for a run. Off, its sheet is never opened. FOR NOW ONLY THE PICTURES OF THE FIRST PAGE ARE THERE: what has no picture here is drawn
## as before.
extends RefCounted

static var ON := false

const DOTS := 18.0
## how many of the screen's dots the hero's is, on his stand in the menus (inventory.gd _draw_doll)
const DOT := 3.0

static var _at := {}
static var _tex: Texture2D


static func _place(key: String) -> Array:
	if _tex == null:
		_tex = load("res://assets/loot/items_plain.png")
		_at = JSON.parse_string(FileAccess.get_file_as_string("res://assets/loot/items_plain.json"))
	return _at.get(key, [])


## The picture `key` with its middle at `mid`; false if there is none (then the old one is drawn). `dot`: 3 in the menus, 2 where a socket is too small for that.
static func draw(ci: CanvasItem, key: String, mid: Vector2, mod := Color.WHITE, dot := DOT) -> bool:
	if not ON:
		return false
	var a := _place(key)
	if a.is_empty():
		return false
	var z := Vector2(DOTS, DOTS)
	ci.draw_texture_rect_region(_tex, Rect2((mid - z * dot / 2.0).round(), z * dot), Rect2(Vector2(a[0], a[1]), z), mod)
	return true
