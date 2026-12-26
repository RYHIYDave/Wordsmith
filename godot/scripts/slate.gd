## THE MENUS PAINTED ANEW, ALL THEIR PIECES (MENUS_ANEW, off; `--menusanew=1`; the owner's yes to docs/audit/2026-12-24/menus/one_page.png): one
## look for every menu, one letter everywhere. THE IDEA: the menus are cut from the deep blue night; whatever a finger can press is a SLAB of
## slate with one lit upper edge; chosen, it sinks and turns cyan. A slot is a hole in it; a point (a talent) an iron eye set in a weapon.
##   Everything here is in the screen's own dots, on whatever canvas item is given (its transform set to one dot a dot).
##   LETTERS: the game's own font, `n` dots to a dot of the font, its slanted strokes smoothed (tools/menus_anew/bake.py, assets/menus): a
##     capital is 7n high. BIG 6, HEAD 5, LINE 3 (21 dots: what one reads), LOW 2 (14: only where the brief allows it).
extends RefCounted

const Six := preload("res://scripts/heroes/six_pics.gd")
const Items := preload("res://scripts/items_anew.gd")
const Carved := preload("res://scripts/runes_carved.gd")
const DIR := "res://assets/menus/"

static var ON := false

const NIGHT := Color("#16143f")
const DEEP := Color("#0c0b2a")
const INK := Color("#0b0a20")
const HOLE := Color("#05041a")
const FOOT := Color("#0c0c2a")
const FACE := Color("#2a3070")
const FACE_HOT := Color("#36408c")
const LIT := Color("#8592e4")
const LIT2 := Color("#4d58ac")
const EDGE := Color("#3a3f86")
const RIM := Color("#2c3072")
const TEXT := Color("#f0e8ff")
const DIM := Color("#a6a2e4")
const FAINT := Color("#6d70a4")
const CYAN := Color("#7af8f0")
const SUNK := Color("#16395c")
const PINK := Color("#e0287a")
const PINK_HI := Color("#ff8ab4")
const PINK_LO := Color("#7a1048")
const GOLD := Color("#ffe070")
const BAD := Color("#ff6e80")
const RARITY := [Color("#c8c8c8"), Color("#6888f8"), Color("#f8d858"), Color("#f08030")]
## the least a finger is given: 44 points, on a phone seen 585 dots high; on a screen with more dots to it, more of them (fit_to)
static var THUMB := 66.0


static func fit_to(high: float) -> void:
	THUMB = roundf(66.0 * clampf(high / 585.0, 1.0, 1.3))


const BIG := 6
const HEAD := 5
const LINE := 3
const LOW := 2

static var _L := {}
static var _tex: Texture2D
static var _signs := {}


static func _up() -> void:
	if _L.is_empty():
		_L = JSON.parse_string(FileAccess.get_file_as_string(DIR + "kit.json"))
		_tex = load(DIR + "kit.png")


# --- the letters ---

static func _glyph(f: Dictionary, code: int) -> Array:
	var g = f["glyphs"].get(str(code))
	if g == null:
		g = f["glyphs"].get(str(int(_L["alike"].get(str(code), 63))))
	return g


static func width(s: String, n := LINE) -> float:
	_up()
	var f: Dictionary = _L["fonts"][str(n)]
	var w := 0.0
	for i in s.length():
		w += float(_glyph(f, s.unicode_at(i))[2]) + n
	return maxf(0.0, w - n + maxf(1.0, floorf(n / 3.0)))


## A line of letters, `at` the top left of a capital; `align` "l", "c" or "r". `ink`: a hard dark edge round them, for letters that stand on the
## game itself and not on a panel. Returns its width.
static func text(ci: CanvasItem, at: Vector2, s: String, c := TEXT, n := LINE, align := "l", ink := false) -> float:
	_up()
	var w := width(s, n)
	var x := roundf(at.x - (w if align == "r" else (w / 2.0 if align == "c" else 0.0)))
	var y := roundf(at.y)
	if ink:
		var d := 3.0 if n >= 3 else 2.0
		for o in [Vector2(-d, 0), Vector2(d, 0), Vector2(0, -d), Vector2(0, d), Vector2(-d, -d), Vector2(d, d), Vector2(-d, d), Vector2(d, -d)]:
			_run(ci, Vector2(x, y) + o, s, Color(INK, c.a), n)
	_run(ci, Vector2(x, y), s, c, n)
	return w


## The same, its middle at `at`, for a name a little too long for its place: its letters nearer each other, by as much as it takes (never touching).
static func snug(ci: CanvasItem, at: Vector2, s: String, c: Color, n: int, w: float) -> void:
	var over := width(s, n) - w
	var less := clampf(ceilf(over / maxf(1.0, s.length() - 1.0)), 0.0, n - 1.0)
	_run(ci, Vector2(roundf(at.x - (width(s, n) - less * (s.length() - 1)) / 2.0), roundf(at.y)), s, c, n, less)


static func _run(ci: CanvasItem, at: Vector2, s: String, c: Color, n: int, less := 0.0) -> void:
	var f: Dictionary = _L["fonts"][str(n)]
	var h := float(f["h"])
	var top := float(f["y"])
	for i in s.length():
		var g := _glyph(f, s.unicode_at(i))
		if int(g[1]) > 0:
			ci.draw_texture_rect_region(_tex, Rect2(at, Vector2(g[1], h)), Rect2(g[0], top + float(g[3]), g[1], h), c)
		at.x += float(g[2]) + n - less


## Pieces [[text, colour], ...] written one after the other, a space between; returns the width (drawn only if `ci` is given).
static func pieces(ci: CanvasItem, at: Vector2, ps: Array, n := LINE, align := "l", ink := false) -> float:
	var gap := 4.0 * n
	var w := -gap
	for p in ps:
		w += width(str(p[0]), n) + gap
	if ci == null:
		return maxf(0.0, w)
	var x := at.x - (w if align == "r" else (w / 2.0 if align == "c" else 0.0))
	# (the dark edge of all of them first, so that none lies over its neighbour)
	if ink:
		var x1 := x
		for p in ps:
			x1 += text(ci, Vector2(x1, at.y), str(p[0]), Color(INK, (p[1] as Color).a), n, "l", true) + gap
	for p in ps:
		x += text(ci, Vector2(x, at.y), str(p[0]), p[1], n) + gap
	return w


static func wrap(s: String, w: float, n := LINE) -> Array:
	return lines_of(s, w, n)


static func lines_of(s: String, w: float, n := LINE) -> Array:
	var out: Array = []
	for para in s.split("\n"):
		var ln := ""
		for wd in para.split(" ", false):
			var t: String = wd if ln == "" else ln + " " + wd
			if ln != "" and width(t, n) > w:
				out.append(ln)
				ln = wd
			else:
				ln = t
		out.append(ln)
	return out


## The same, its lines about as long as each other: no word left alone on the last.
static func wrap_even(s: String, w: float, n := LINE) -> Array:
	var best: Array = lines_of(s, w, n)
	var many := best.size()
	while many > 1 and w > 60.0:
		w -= 12.0
		var t: Array = lines_of(s, w, n)
		if t.size() > many or t.any(func(l): return width(l, n) > w):
			break
		best = t
	return best


## The largest of the sizes `ns` at which `s` is no wider than `w` (the last if none is).
static func fit(s: String, w: float, ns: Array) -> int:
	for n in ns:
		if width(s, n) <= w:
			return n
	return ns[-1]


## Places for `names` in one row from `x0` to `x1`, each as wide as its name needs, all in one size: [[place, size], ...].
static func row_of(names: Array, x0: float, x1: float, y: float, h: float, gap := 4.0) -> Array:
	var n := LINE
	var sum := 0.0
	var room := x1 - x0 - gap * (names.size() - 1)
	for k in [LINE, LOW]:
		n = k
		sum = 0.0
		for s in names:
			sum += width(s, n)
		if sum + 12.0 * names.size() <= room:
			break
	var pad := (room - sum) / names.size()
	var out: Array = []
	var x := x0
	for s in names:
		var w := width(s, n) + pad
		out.append([Rect2(roundf(x), y, roundf(w), h), n])
		x += w + gap
	return out


# --- the pieces ---

## A shape with its corners cut by `k`.
static func cut(ci: CanvasItem, r: Rect2, c: Color, k := 4.0) -> void:
	var x := r.position.x
	var y := r.position.y
	var w := r.size.x
	var h := r.size.y
	var i := 0.0
	while i < k:
		var a := k - i
		ci.draw_rect(Rect2(x + a, y + i, w - 2.0 * a, 1), c)
		ci.draw_rect(Rect2(x + a, y + h - 1.0 - i, w - 2.0 * a, 1), c)
		i += 1.0
	ci.draw_rect(Rect2(x, y + k, w, h - 2.0 * k), c)


## A panel cut from the night; `rivet`, one iron rivet in its corner.
static func panel(ci: CanvasItem, r: Rect2, rivet := true, fill := NIGHT) -> void:
	cut(ci, r, EDGE, 10.0)
	cut(ci, r.grow(-2.0), fill, 9.0)
	if rivet and r.size.x > 60.0:
		var p := Vector2(r.end.x - 22.0, r.position.y + 10.0)
		cut(ci, Rect2(p, Vector2(12, 12)), Color("#0a0924"), 3.0)
		cut(ci, Rect2(p, Vector2(11, 10)), Color("#6b719c"), 3.0)
		ci.draw_rect(Rect2(p + Vector2(3, 1), Vector2(5, 2)), Color("#b9bede"))
		ci.draw_rect(Rect2(p + Vector2(3, 7), Vector2(6, 2)), Color("#3f4470"))


## WHAT ONE PRESSES. `down`: chosen, sunk; `kind` "slate", "pink" (the one that goes on) or "dead". Returns how far what lies on it moves down.
static func slab(ci: CanvasItem, r: Rect2, down := false, kind := "slate", hot := false) -> float:
	r = Rect2(r.position.round(), r.size.round())
	var x := r.position.x
	var y := r.position.y
	var w := r.size.x
	var h := r.size.y
	if down and kind != "pink":
		cut(ci, r, FOOT)
		cut(ci, Rect2(x + 2, y + 6, w - 4, h - 8), SUNK)
		ci.draw_rect(Rect2(x + 6, y + h - 4, w - 12, 2), CYAN)
		return 3.0
	var face := FACE_HOT if hot else FACE
	var hi := LIT
	var side := LIT2
	var foot := FOOT
	if kind == "pink":
		face = Color("#f04a92") if hot or down else PINK
		hi = PINK_HI
		side = Color("#f0508f")
		foot = PINK_LO
	elif kind == "dead":
		face = Color("#1c1e4c")
		hi = Color("#30356e")
		side = Color("#262a5e")
	cut(ci, r, foot)
	cut(ci, Rect2(x, y, w, h - 6), face)
	ci.draw_rect(Rect2(x + 4, y, w - 8, 3), hi)
	ci.draw_rect(Rect2(x, y + 4, 2, h - 14), side)
	# (one chip out of its lit edge: the touch of the world)
	if w >= 100.0:
		var q := x + w - 30.0 - float((int(w) * 7 + int(h)) % 13)
		ci.draw_rect(Rect2(q, y, 10, 3), foot)
		ci.draw_rect(Rect2(q - 1, y + 3, 12, 2), hi)
		ci.draw_rect(Rect2(q + 2, y + 5, 7, 2), side)
	return -3.0


## A slab with its name in the middle, as large as fits (LINE, then LOW).
static func button(ci: CanvasItem, r: Rect2, s: String, down := false, kind := "slate", hot := false, size := 0) -> void:
	var d := slab(ci, r, down, kind, hot)
	var n := size if size > 0 else fit(s, r.size.x - 10.0, [LINE, LOW])
	var c := CYAN if down and kind != "pink" else (FAINT if kind == "dead" else (Color.WHITE if kind == "pink" else TEXT))
	text(ci, Vector2(r.position.x + r.size.x / 2.0, r.position.y + (r.size.y - 7.0 * n) / 2.0 + d), s, c, n, "c")


## A SLOT: a hole, its far edge in shadow; `rim` how rare what lies in it is.
static func slot(ci: CanvasItem, r: Rect2, rim := RIM, fill := INK) -> void:
	cut(ci, r, rim, 4.0)
	cut(ci, r.grow(-2.0), fill, 3.0)
	ci.draw_rect(Rect2(r.position.x + 5, r.position.y + 2, r.size.x - 10, 3), HOLE)


static func plus(ci: CanvasItem, mid: Vector2, c := LIT2) -> void:
	mid = mid.round()
	ci.draw_rect(Rect2(mid.x - 9, mid.y - 2, 18, 4), c)
	ci.draw_rect(Rect2(mid.x - 2, mid.y - 9, 4, 18), c)


## A TALENT'S POINT, `s` across: "took", "can", "open" or "shut"; `rows` its rune (talents_page.gd `_rune_of`).
static func point(ci: CanvasItem, mid: Vector2, s: float, how: String, rune: Dictionary, sel := false) -> void:
	mid = mid.round()
	var at := func(z: float) -> Rect2: return Rect2(mid - Vector2(z, z) / 2.0, Vector2(z, z))
	if sel:
		cut(ci, at.call(s + 14.0), CYAN, floorf((s + 14.0) / 4.0))
		cut(ci, at.call(s + 8.0), INK, floorf((s + 8.0) / 4.0))
	cut(ci, Rect2(mid - Vector2(s, s) / 2.0 + Vector2(0, 4), Vector2(s + 2, s)), Color("#07061a"), floorf(s / 4.0))
	var rim := CYAN if how == "took" else (Color("#aab2ee") if how == "can" else (Color("#7378ac") if how == "open" else Color("#5a5f8c")))
	var face := Color("#0f5a72") if how == "took" else (Color("#2c3278") if how == "can" else (Color("#20255c") if how == "open" else Color("#14163c")))
	cut(ci, at.call(s), rim, floorf(s / 4.0))
	cut(ci, at.call(s - 6.0), face, floorf((s - 6.0) / 4.0))
	ci.draw_rect(Rect2(mid.x - floorf(s / 4.0), mid.y - s / 2.0, floorf(s / 2.0), 3), Color.WHITE if how == "took" else Color(1, 1, 1, 0.22))
	var c: Color = Color("#d8fffa") if how == "took" else (rune["color"] if how == "can" else (Color(rune["color"]).lerp(face, 0.35) if how == "open" else Color("#6d70a4")))
	var glow: Color = Color.WHITE if how == "took" or how == "can" else Color("#8f92c0")
	runes(ci, mid, rune["rows"], c, glow, 5.0 if s >= 56.0 else 4.0)


static func runes(ci: CanvasItem, mid: Vector2, rows: Array, c: Color, glow: Color, m: float) -> void:
	var w := str(rows[0]).length()
	var from := (mid - Vector2(w, rows.size()) * m / 2.0).round()
	for y in rows.size():
		var row := str(rows[y])
		for x in w:
			if row[x] != ".":
				ci.draw_rect(Rect2(from + Vector2(x, y) * m, Vector2(m, m)), glow if row[x] == "o" else c)


## A picture of the kit's own sheet by its name, in the middle of `r` (or its size `k` times).
static func pic(ci: CanvasItem, key: String, mid: Vector2, k := 1.0, mod := Color.WHITE) -> void:
	_up()
	var p = _L["pics"].get(key)
	if p == null:
		return
	var z := Vector2(p[2], p[3]) * k
	ci.draw_texture_rect_region(_tex, Rect2((mid - z / 2.0).round(), z), Rect2(p[0], p[1], p[2], p[3]), mod)


static func has_pic(key: String) -> bool:
	_up()
	return _L["pics"].has(key)


# --- the words' stones: today's signs cut in the new stone ---

## What of a word's picture is stone and not sign: every colour that more than half of all the words' pictures share.
static var _grey := {}


static func _greys(img: Image, pics: Dictionary) -> void:
	var n := 0
	var seen := {}
	for k in pics:
		if not str(k).begins_with("word:") or n >= 60:
			continue
		n += 1
		var p: Array = pics[k]
		var mine := {}
		for y in int(p[3]):
			for x in int(p[2]):
				mine[img.get_pixel(int(p[0]) + x, int(p[1]) + y).to_rgba32()] = true
		for c in mine:
			seen[c] = int(seen.get(c, 0)) + 1
	for c in seen:
		if seen[c] > n * 0.3:
			_grey[c] = true


## The word `w`'s stone, `s` across, in the middle at `mid`. `pics`, `sheet`: the HUD's pictures and their sheet (hud.gd, inventory.gd).
static func stone(ci: CanvasItem, mid: Vector2, w: String, pics: Dictionary, sheet: Texture2D, s := 48.0, mod := Color.WHITE, meld := false) -> void:
	_up()
	var p: Array = pics.get("word:" + w, [])
	if p.is_empty():
		return
	# (as well painted as the items, its sign carved into it: runes_carved.gd)
	if Carved.draw(ci, w, mid, s, mod):
		return
	var large := s > 72.0
	var low := s < 42.0
	pic(ci, ("meldstone" if meld else "stone") + ("6" if large else ("15" if low else "2")), mid, s / (144.0 if large else (36.0 if low else 48.0)), mod)
	if not _signs.has(w):
		var img := sheet.get_image()
		if img.is_compressed():
			img.decompress()
		if _grey.is_empty():
			_greys(img, pics)
		var o := Image.create(24, 24, false, Image.FORMAT_RGBA8)
		for y in mini(24, int(p[3])):
			for x in mini(24, int(p[2])):
				var c := img.get_pixel(int(p[0]) + x, int(p[1]) + y)
				if c.a > 0.5 and not _grey.has(c.to_rgba32()):
					o.set_pixel(x, y, c)
		_signs[w] = ImageTexture.create_from_image(o)
	var t: Texture2D = _signs[w]
	var r := Rect2((mid - Vector2(s, s) / 2.0).round(), Vector2(s, s))
	var e := maxf(1.0, roundf(s / 48.0))
	ci.draw_texture_rect(_edge(w, t), Rect2(r.position - Vector2(e, e), r.size), false, Color(Color("#1e182c"), mod.a))
	ci.draw_texture_rect(_edge(w, t), Rect2(r.position + Vector2(e, e), r.size), false, Color(Color("#8a7f96"), mod.a))
	ci.draw_texture_rect(t, r, false, mod)


## (the sign in white, for the lip it is cut in with)
static var _white := {}


static func _edge(w: String, t: Texture2D) -> Texture2D:
	if not _white.has(w):
		var img := t.get_image()
		for y in img.get_height():
			for x in img.get_width():
				if img.get_pixel(x, y).a > 0.5:
					img.set_pixel(x, y, Color.WHITE)
		_white[w] = ImageTexture.create_from_image(img)
	return _white[w]


## THE LIFE'S GLOBE (and the mana's), `f` full, its four flat tones laid in rows once and kept.
static var _globes := {}


static func globe(ci: CanvasItem, mid: Vector2, r: int, f: float, tones: Array, barrier := 0.0) -> void:
	for full in [false, true]:
		var key := "%d %s %s" % [r, full, str(tones[0])]
		if not _globes.has(key):
			var img := Image.create(r * 2, r * 2, false, Image.FORMAT_RGBA8)
			for y in range(-r, r, 2):
				for x in range(-r, r, 2):
					var q := Vector2(x + 1, y + 1).length()
					if q > r:
						continue
					var c := Color("#0a0818")
					if q > r - 6:
						c = Color("#aab2ee") if x + y < -r * 0.75 else (Color("#6b719c") if x + y < r * 0.5 else Color("#33366a"))
					elif q <= r - 9:
						var l := Vector2(x + r * 0.3, y + r * 0.32).length()
						c = (tones[0] if l < r * 0.24 else (tones[1] if l < r * 0.75 else (tones[2] if l < r * 1.05 else tones[3]))) if full else tones[4]
					img.fill_rect(Rect2i(x + r, y + r, 2, 2), c)
			_globes[key] = ImageTexture.create_from_image(img)
	var from := (mid - Vector2(r, r)).round()
	ci.draw_texture(_globes["%d false %s" % [r, str(tones[0])]], from)
	# (as high as it is full, inside its iron)
	var inner := float(r - 9)
	var top := roundf(r - inner + inner * 2.0 * (1.0 - clampf(f, 0.0, 1.0)))
	var src := Rect2(9, top, r * 2 - 18, r * 2 - 9 - top)
	if src.size.y > 0.0 and f > 0.0:
		ci.draw_texture_rect_region(_globes["%d true %s" % [r, str(tones[0])]], Rect2(from + src.position, src.size), src)
	if barrier > 0.0:
		ci.draw_arc(mid, r - 4.0, -PI / 2.0, -PI / 2.0 + TAU * clampf(barrier, 0.0, 1.0), 48, CYAN, 5.0)


const LIFE := [Color("#ff7a80"), Color("#e8344e"), Color("#b01c40"), Color("#7a1238"), Color("#2a0c28")]
const MANA := [Color("#c0e4ff"), Color("#58a8f0"), Color("#2c68c0"), Color("#1c3c88"), Color("#0c1838")]
