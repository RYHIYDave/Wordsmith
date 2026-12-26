## THE RUNES, AS WELL PAINTED AS THE ITEMS (src/art/runes_carved.ts, laid out by tools/runes_carved_bake.py): one slab for every one of them, the word's sign carved into it
## and lit. A sheet for every size the menus ask for (36, 48, 60, 144), each painted for itself and shown dot for dot: nothing is blown up or squeezed.
## OFF; `--runescarved=1` turns it on for a run. Off, no sheet of it is opened. FOR NOW ONLY THE EIGHT RUNES OF THE FIRST PAGE ARE THERE: the others are drawn as before.
extends RefCounted

static var ON := false

static var _at := {}
static var _tex := {}


static func _place(w: String, side: int) -> Array:
	if not _tex.has(side):
		_tex[side] = load("res://assets/words/runes_carved_%d.png" % side)
		_at = JSON.parse_string(FileAccess.get_file_as_string("res://assets/words/runes_carved.json"))
	return _at.get(w, [])


## The rune of `w`, `s` across, its middle at `mid`; false if it is not painted (then the old one is drawn).
static func draw(ci: CanvasItem, w: String, mid: Vector2, s: float, mod := Color.WHITE) -> bool:
	if not ON or not int(s) in [36, 48, 60, 144]:
		return false
	var a := _place(w, int(s))
	if a.is_empty():
		return false
	var z := Vector2(s, s)
	ci.draw_texture_rect_region(_tex[int(s)], Rect2((mid - z / 2.0).round(), z), Rect2(Vector2(a[0], a[1]) * (s + 1.0), z), mod)
	return true
