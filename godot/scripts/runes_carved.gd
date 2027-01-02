## THE RUNES, AS WELL PAINTED AS THE ITEMS (src/art/runes_carved.ts, laid out by tools/runes_carved_bake.py): one slab for every one of them, the word's sign carved into it
## and lit. Every place that shows a rune takes it from here, in a picture painted for that very size: nothing is blown up or squeezed.
##   THE SMALLEST, 24 dots (the ground, the marks over monsters, notices, doors): `stones` lays them all under a shared sheet (loot.gd, hud.gd).
##   THE OTHERS (36 a small socket, 48 the bag, 60 the lexicon's page, 72 and 96 the meld bench, 144 a rune's own card) are packed each by itself in one file, and only
##   what is shown is opened: `draw` in a menu's dots, `into` in a rect of whatever is being drawn.
extends RefCounted

const DIR := "res://assets/words/"
## where a rune on the ground stands on its spot, in its 24 dots
const FOOT := Vector2(12, 20)
## how many opened pictures are kept (a page of the RUNES panel shows some forty)
const KEPT := 120

static var _L := {}
static var _open := {}
static var _least: Texture2D
static var _file: FileAccess


static func _table() -> Dictionary:
	if _L.is_empty():
		_L = JSON.parse_string(FileAccess.get_file_as_string(DIR + "runes_carved.json"))
		# (with it, so that no fight waits for the first sign that flares in it)
		cells("")
	return _L


static func has(w: String) -> bool:
	return _table()["at"].has(w)


## The sign of `w` alone, in cells (sixteen rows of sixteen, "X", "o" its second light, "." nothing), for where it burns in the air and is no stone
## (tools/runes_signs_cells.ts); [] for a word without a rune.
static var _signs := {}


static func cells(w: String) -> Array:
	if _signs.is_empty():
		_signs = JSON.parse_string(FileAccess.get_file_as_string(DIR + "signs.json"))
	return Array(str(_signs[w]).split("/")) if _signs.has(w) else []


static func words() -> Array:
	return _table()["at"].keys()


## The rune of `w`, `side` dots across, or the next larger one there is (24 is not among them: it lies on the shared sheets); null for a word without a rune.
static func pic(w: String, side: int) -> Texture2D:
	var a: Array = _table()["at"].get(w, [])
	if a.is_empty():
		return null
	var sizes: Array = _L["sizes"]
	var i := 0
	while i < sizes.size() - 1 and int(sizes[i]) < side:
		i += 1
	var key := "%s %d" % [w, i]
	if _open.has(key):
		return _open[key]
	if _file == null:
		_file = FileAccess.open(DIR + "runes_carved.bin", FileAccess.READ)
	_file.seek(int(a[i * 2]))
	var n := int(sizes[i])
	var img := Image.create_from_data(n, n, false, Image.FORMAT_RGBA8, _file.get_buffer(int(a[i * 2 + 1])).decompress(n * n * 4, FileAccess.COMPRESSION_DEFLATE))
	if _open.size() >= KEPT:
		_open.erase(_open.keys()[0])
	_open[key] = ImageTexture.create_from_image(img)
	return _open[key]


## The rune of `w`, `s` of the screen's dots across, its middle at `mid` (a canvas drawn dot for dot).
static func draw(ci: CanvasItem, w: String, mid: Vector2, s: float, mod := Color.WHITE) -> void:
	into(ci, w, Rect2((mid - Vector2(s, s) / 2.0).round(), Vector2(s, s)), 1.0, mod)


## In `r`, where one of the canvas's units is `per` of the screen's dots.
static func into(ci: CanvasItem, w: String, r: Rect2, per := 1.0, mod := Color.WHITE) -> void:
	if roundi(r.size.x * per) <= 24:
		small(ci, w, r, mod)
		return
	var t := pic(w, roundi(r.size.x * per))
	if t != null:
		_hold(ci, t)
		ci.draw_texture_rect(t, r, false, mod)


## A picture let go while it is still on the screen turns into a white square: so what draws one keeps it until it draws again, whatever is opened meanwhile.
static func _hold(ci: CanvasItem, t: Texture2D) -> void:
	var now := Engine.get_process_frames()
	var held: Array = ci.get_meta("runes_held", [])
	if held.is_empty() or int(held[0]) != now:
		held = [now]
		ci.set_meta("runes_held", held)
	if not held.has(t):
		held.append(t)


## The smallest, 24 dots across, in `r`, where no shared sheet is at hand (class_cards.gd).
static func small(ci: CanvasItem, w: String, r: Rect2, mod := Color.WHITE) -> void:
	var a: Array = _table()["small"].get(w, [])
	if not a.is_empty():
		if _least == null:
			_least = load(DIR + "runes_carved_24.png")
		ci.draw_texture_rect_region(_least, r, Rect2(float(a[0]) * 25.0, float(a[1]) * 25.0, 24.0, 24.0), mod)


## ALL OF THEM, 24 dots across, under the sheet `tex`; `put` called with each one's word and its place there (Rect2). The words the paid heroes unlock only while they
## are in the game (class_words.gd, class_melds.gd).
static func stones(tex: Texture2D, put: Callable) -> Texture2D:
	if tex == null:
		return tex
	var ClassWords := preload("res://scripts/class_words.gd")
	var ClassMelds := preload("res://scripts/class_melds.gd")
	var HeroMelds := preload("res://scripts/hero_melds.gd")
	var src: Image = tex.get_image()
	var add: Image = (load(DIR + "runes_carved_24.png") as Texture2D).get_image()
	for i: Image in [src, add]:
		if i.is_compressed():
			i.decompress()
		i.convert(Image.FORMAT_RGBA8)
	# (the last rows are all melds of the six words: with these held back they are not laid at all)
	var at: Dictionary = _table()["small"]
	var rows := 0
	for w in at:
		if not HeroMelds.asleep(w):
			rows = maxi(rows, int(at[w][1]) + 1)
	if rows * 25 < add.get_height():
		add = add.get_region(Rect2i(0, 0, add.get_width(), rows * 25))
	var y0 := src.get_height() + 1
	var img := Image.create(maxi(src.get_width(), add.get_width()), y0 + add.get_height(), false, Image.FORMAT_RGBA8)
	img.blit_rect(src, Rect2i(Vector2i.ZERO, src.get_size()), Vector2i.ZERO)
	img.blit_rect(add, Rect2i(Vector2i.ZERO, add.get_size()), Vector2i(0, y0))
	for w in at:
		if (ClassWords.T()["words"].has(w) and not ClassWords.on()) or (ClassMelds.T()["words"].has(w) and not ClassMelds.on()) or HeroMelds.asleep(w):
			continue
		put.call(w, Rect2(float(at[w][0]) * 25.0, float(at[w][1]) * 25.0 + y0, 24.0, 24.0))
	return ImageTexture.create_from_image(img)
