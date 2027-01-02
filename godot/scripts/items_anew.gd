## THE THINGS IN THE BAG PAINTED ANEW: every piece of gear, unique, coin and button's picture in the heroes' own paint (src/art/items_anew.ts and its
## neighbours; baked by tools/items_anew_bake.py). The owner on the page of it (docs/audit/2026-12-24/items/one_page.png), 24 Dec 2026: "Yes, all like this".
## OFF; `--itemsanew=1` turns it on for a run. Off, none of these files is opened and everything is drawn as before.
##   THE SHEETS  the same files' neighbours: icons_anew (loot.gd; the six heroes' arms and the talons are on it already, so that six_arms.gd and
##               demon_talons.gd lay nothing over it), hud_anew (hud.gd, inventory.gd, class_cards.gd), dot for dot as its
##               old one, so no place in it is another. THE RUNES are not among them: runes_carved.gd.
##   A SLOT      is 40 dots and a thing in it 39 with its rim, on a square of 40: one dot of it is one dot of the screen's (inventory.gd _icon, _icon_at).
##   THE LARGE   for the new menus' slots of 56 and 66: large(key) gives the sheet and the place: 54 dots a thing, 48 a button. Opened when first asked.
extends RefCounted

static var ON := false

static var _large_at := {}
static var _large: Texture2D


## The new neighbour of one of today's files, with the switch on; else the file itself.
static func file(path: String) -> String:
	return path.get_basename() + "_anew." + path.get_extension() if ON else path


## The size a picture of `src` is drawn at in a box of `box`: fitted as ever, but a thing painted anew is never squeezed by a few dots.
static func fit(src: Vector2, box: Vector2) -> float:
	var k := minf(box.x / src.x, box.y / src.y)
	return 1.0 if ON and k < 1.0 and k >= 0.75 else k


## [the sheet, its place on it] of a thing or a button ("ability:strike") in the new menus' size; [] if there is none.
static func large(key: String) -> Array:
	var own := preload("res://scripts/heroes/new_uniques.gd").large(key)
	if not own.is_empty():
		return own
	if _large == null:
		_large = load("res://assets/loot/items_large.png")
		_large_at = JSON.parse_string(FileAccess.get_file_as_string("res://assets/loot/items_large.json"))
	var a: Array = _large_at.get(key, [])
	return [] if a.is_empty() else [_large, Rect2(a[0], a[1], a[2], a[3])]
