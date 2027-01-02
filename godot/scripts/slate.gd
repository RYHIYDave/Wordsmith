## THE MENUS PAINTED ANEW, ALL THEIR PIECES (MENUS_ANEW, off; `--menusanew=1`; the owner's yes to docs/audit/2026-12-24/menus/one_page.png): one
## look for every menu, one letter everywhere. THE IDEA: the menus are cut from the deep blue night; whatever a finger can press is a SLAB of
## slate with one lit upper edge; chosen, it sinks and turns cyan. A slot is a hole in it; a point (a talent) an iron eye set in a weapon.
##   Everything here is in the screen's own dots, on whatever canvas item is given (its transform set to one dot a dot).
##   LETTERS: the game's own font, `n` dots to a dot of the font, its slanted strokes smoothed (tools/menus_anew/bake.py, assets/menus): a
##     capital is 7n high. ABOUT A THIRD SMALLER THAN THEY WERE PAINTED (the owner on his iPhone, 26 Dec 2026: “Disagree if you want, but I feel the font and the
##     buttons could be at least 30% smaller”): BIG 4, HEAD 3, LINE and LOW 2 (14 dots: 1.5 mm on his phone, the least one reads). What only explains is told
##     apart by its colour (DIM) and its place, not by its size. A screen with smaller dots (an iPhone SE's) shrinks less: fit_to.
##   BUTTONS are drawn TALL high, about 0.7 of a finger's THUMB; what hears the finger stays THUMB large: spot, apart, near.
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
## how high a button is drawn; a line of letters: a capital's height, from one line to the next; `u`: a distance as it was painted, in today's measure
static var TALL := 46.0
static var CAP := 14.0
static var STEP := 19.0
static var K := 0.7

static var BIG := 4
static var HEAD := 3
static var LINE := 2
static var LOW := 2


## (every phone's glass is about as high: how many dots there are to it says how small one is. 588 on an iPhone 16, 540 on a Pixel, 750 on an SE, where two dots a dot of
## the font would be 1.1 mm: there the letters stay three)
static func fit_to(high: float) -> void:
	THUMB = roundf(66.0 * clampf(high / 585.0, 1.0, 1.3))
	var fine := high >= 660.0
	K = 0.85 if fine else 0.7
	TALL = roundf(THUMB * K)
	BIG = 5 if fine else 4
	HEAD = 4 if fine else 3
	LINE = 3 if fine else 2
	LOW = 2
	CAP = 7.0 * LINE
	STEP = CAP + 5.0


static func u(x: float) -> float:
	return roundf(x * K)


# --- the finger: what it may hit is as large as ever, whatever is drawn ---

## The place that hears the finger for what is drawn at `r`: a THUMB each way at least, round the same middle.
static func spot(r: Rect2) -> Rect2:
	if not r.has_area():
		return r
	return r.grow_individual(maxf(0.0, (THUMB - r.size.x) / 2.0), maxf(0.0, (THUMB - r.size.y) / 2.0), maxf(0.0, (THUMB - r.size.x) / 2.0), maxf(0.0, (THUMB - r.size.y) / 2.0))


## The same for several beside or under one another: where two would overlap they meet in the middle of what lies between the two drawn.
static func apart(rs: Array) -> Array:
	var out: Array = rs.map(func(r): return spot(r))
	for i in rs.size():
		for j in rs.size():
			var a: Rect2 = rs[i]
			var b: Rect2 = rs[j]
			if i == j or not a.has_area() or not b.has_area() or not (out[i] as Rect2).intersects(out[j]):
				continue
			var o: Rect2 = out[i]
			if b.position.x >= a.end.x and b.position.x - a.end.x >= b.position.y - a.end.y:
				o.end.x = minf(o.end.x, floorf((a.end.x + b.position.x) / 2.0))
			elif b.position.y >= a.end.y:
				o.end.y = minf(o.end.y, floorf((a.end.y + b.position.y) / 2.0))
			if a.position.x >= b.end.x and a.position.x - b.end.x >= a.position.y - b.end.y:
				var x := maxf(o.position.x, floorf((b.end.x + a.position.x) / 2.0))
				o = Rect2(x, o.position.y, o.end.x - x, o.size.y)
			elif a.position.y >= b.end.y:
				var y := maxf(o.position.y, floorf((b.end.y + a.position.y) / 2.0))
				o = Rect2(o.position.x, y, o.size.x, o.end.y - y)
			out[i] = o
	return out


## A finger put down at `at` beside what is drawn: the nearest of `rs` whose place that hears it (`spot`) it lies in, as a point on that one; on one of them, or near none, `at` itself.
static func near(at: Vector2, rs: Array) -> Vector2:
	var best := at
	var least := INF
	for r in rs:
		if r.has_point(at):
			return at
		if spot(r).has_point(at):
			var q := Vector2(clampf(at.x, r.position.x + 1.0, r.end.x - 2.0), clampf(at.y, r.position.y + 1.0, r.end.y - 2.0))
			if q.distance_squared_to(at) < least:
				least = q.distance_squared_to(at)
				best = q
	return best

static var _L := {}
static var _tex: Texture2D


static func _up() -> void:
	if _L.is_empty():
		_L = JSON.parse_string(FileAccess.get_file_as_string(DIR + "kit.json"))
		_tex = load(DIR + "kit.png")


# --- what is being drawn, told to whoever listens (check_text_room.gd: whether every word has its room); nobody does in the game ---

static var ear := Callable()
## (how far what is drawn now is moved on its canvas item beside the gear screen's own two halves: rune_bag_anew.gd)
static var shift := Vector2.ZERO


static func tell(kind: String, ci: CanvasItem, r: Rect2, s := "", n := 0, align := "", c := Color.WHITE) -> void:
	if ear.is_valid():
		ear.call(kind, ci, r, s, n, align, c, shift)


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
	tell("text", ci, Rect2(x, y, w, 7.0 * n), s, n, align, c)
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
	var long := width(s, n) - less * (s.length() - 1)
	tell("text", ci, Rect2(at.x - long / 2.0, at.y, long, 7.0 * n), s, n, "c", c)
	_run(ci, Vector2(roundf(at.x - (width(s, n) - less * (s.length() - 1)) / 2.0), roundf(at.y)), s, c, n, less)


## The same from the left at `at`.
static func snug_left(ci: CanvasItem, at: Vector2, s: String, c: Color, n: int, w: float) -> void:
	var over := width(s, n) - w
	if over <= 0.0:
		text(ci, at, s, c, n)
		return
	var less := clampf(ceilf(over / maxf(1.0, s.length() - 1.0)), 0.0, n - 1.0)
	tell("text", ci, Rect2(at.x, at.y, width(s, n) - less * (s.length() - 1), 7.0 * n), s, n, "l", c)
	_run(ci, at.round(), s, c, n, less)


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


## The largest of the sizes `ns` at which every one of `names` is no wider than `w`: like things side by side have one size.
static func fit_all(names: Array, w: float, ns := [LINE, LOW]) -> int:
	for n in ns:
		if names.all(func(s): return width(str(s), n) <= w):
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


## ONE SIZE FOR THE BUTTONS OF SOME ROWS: LINE where every row has room for its names so, each with air round it; else LOW for all of them.
static func one_size(rows: Array, room: float, gap := 8.0, air := 16.0) -> int:
	for names in rows:
		var sum: float = -gap
		for s in names:
			sum += width(s) + air + gap
		if sum > room:
			return LOW
	return LINE


## The widths of a row of buttons `room` wide together, their letters in size `n`: all alike while every name fits so, else each as wide as its name needs and an even share
## of what is left. `most`: no wider than this.
static func shares(names: Array, room: float, n: int, gap := 8.0, most := INF, air := 20.0) -> Array:
	var free := room - gap * (names.size() - 1)
	var each := minf(most, floorf(free / names.size()))
	var ws: Array = names.map(func(s): return width(s, n))
	if ws.all(func(w): return w + air <= each):
		return ws.map(func(_w): return each)
	var sum: float = ws.reduce(func(a, w): return a + w, 0.0)
	var more := minf((free - sum) / names.size(), maxf(air, most - ws.max()))
	return ws.map(func(w): return floorf(w + more))


# --- the pieces ---

## A shape with its corners cut by `k`.
static func cut(ci: CanvasItem, r: Rect2, c: Color, k := 4.0) -> void:
	var x := r.position.x
	var y := r.position.y
	var w := r.size.x
	var h := r.size.y
	tell("cut", ci, r, "", 0, "", c)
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
	tell("panel", ci, r)
	if rivet and r.size.x > 60.0:
		var p := Vector2(r.end.x - 22.0, r.position.y + 10.0)
		cut(ci, Rect2(p, Vector2(12, 12)), Color("#0a0924"), 3.0)
		cut(ci, Rect2(p, Vector2(11, 10)), Color("#6b719c"), 3.0)
		ci.draw_rect(Rect2(p + Vector2(3, 1), Vector2(5, 2)), Color("#b9bede"))
		ci.draw_rect(Rect2(p + Vector2(3, 7), Vector2(6, 2)), Color("#3f4470"))


## WHAT ONE PRESSES. `down`: chosen, sunk; `kind` "slate", "pink" (the one that goes on) or "dead". Returns how far what lies on it moves down.
static var _words := {}


## A WORD'S NAME IN ITS OWN COLOUR, to be read on a slab: the colour as it is where it stands out from the slab five to one; a darker one made lighter, its hue kept, till it does.
static func named(c: Color) -> Color:
	if not _words.has(c):
		var o := c
		for k in 20:
			if (_lum(o) + 0.05) / (_lum(FACE) + 0.05) >= 5.0:
				break
			o = c.lerp(Color(1, 1, 1, c.a), (k + 1) / 20.0)
		_words[c] = o
	return _words[c]


static func _lum(c: Color) -> float:
	var q := c.srgb_to_linear()
	return 0.2126 * q.r + 0.7152 * q.g + 0.0722 * q.b


static func slab(ci: CanvasItem, r: Rect2, down := false, kind := "slate", hot := false) -> float:
	r = Rect2(r.position.round(), r.size.round())
	tell("slab", ci, r, "", 1 if down and kind != "pink" else 0)
	var x := r.position.x
	var y := r.position.y
	var w := r.size.x
	var h := r.size.y
	# (its lit edge and its foot as thick as it is high)
	var fine := h < 56.0
	var e := 2.0 if fine else 3.0
	var f := 4.0 if fine else 6.0
	if down and kind != "pink":
		cut(ci, r, FOOT, f - 1.0 if fine else 4.0)
		cut(ci, Rect2(x + 2, y + f, w - 4, h - f - 2), SUNK, 3.0 if fine else 4.0)
		ci.draw_rect(Rect2(x + 6, y + h - 4, w - 12, 2), CYAN)
		return 1.0 if fine else 3.0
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
	var k := 3.0 if fine else 4.0
	cut(ci, r, foot, k)
	cut(ci, Rect2(x, y, w, h - f), face, k)
	ci.draw_rect(Rect2(x + k, y, w - 2.0 * k, e), hi)
	ci.draw_rect(Rect2(x, y + k, 2, h - f - 2.0 * k), side)
	# (one chip out of its lit edge: the touch of the world)
	if w >= 100.0 or fine and w >= 70.0:
		var q := x + w - (22.0 if fine else 30.0) - float((int(w) * 7 + int(h)) % 13)
		ci.draw_rect(Rect2(q, y, 8 if fine else 10, e), foot)
		ci.draw_rect(Rect2(q - 1, y + e, 10 if fine else 12, 2), hi)
		ci.draw_rect(Rect2(q + 2, y + e + 2, 5 if fine else 7, 2), side)
	return -1.0 if fine else -3.0


## What of a slab is free to be written on: between its lit edge and its foot; sunk, under its shadow and over its line of light.
static func face(r: Rect2, down := false) -> Rect2:
	var f := 4.0 if r.size.y < 56.0 else 6.0
	var e := 2.0 if r.size.y < 56.0 else 3.0
	return Rect2(r.position.x, r.position.y + f, r.size.x, r.size.y - f - 5.0) if down else Rect2(r.position.x, r.position.y + e, r.size.x, r.size.y - e - f)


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
	tell("slot", ci, r)
	ci.draw_rect(Rect2(r.position.x + 5, r.position.y + 2, r.size.x - 10, 3), HOLE)


static func plus(ci: CanvasItem, mid: Vector2, c := LIT2, small := false) -> void:
	mid = mid.round()
	if small:
		ci.draw_rect(Rect2(mid.x - 6, mid.y - 1, 12, 2), c)
		ci.draw_rect(Rect2(mid.x - 1, mid.y - 6, 2, 12), c)
		return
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


# --- the words' stones ---

## The word `w`'s stone, `s` across, in the middle at `mid`: runes_carved.gd (36, 48, 60, 144).
static func stone(ci: CanvasItem, mid: Vector2, w: String, s := 48.0, mod := Color.WHITE) -> void:
	Carved.draw(ci, w, mid, s, mod)


## THE LIFE'S GLOBE (and the mana's), `f` full, its four flat tones laid in rows once and kept.
static var _globes := {}


static func globe(ci: CanvasItem, mid: Vector2, r: int, f: float, tones: Array, barrier := 0.0) -> void:
	# (its iron as thick as it is large)
	var iron := 6 if r >= 40 else 4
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
					if q > r - iron:
						c = Color("#aab2ee") if x + y < -r * 0.75 else (Color("#6b719c") if x + y < r * 0.5 else Color("#33366a"))
					elif q <= r - iron - 3:
						var l := Vector2(x + r * 0.3, y + r * 0.32).length()
						c = (tones[0] if l < r * 0.24 else (tones[1] if l < r * 0.75 else (tones[2] if l < r * 1.05 else tones[3]))) if full else tones[4]
					img.fill_rect(Rect2i(x + r, y + r, 2, 2), c)
			_globes[key] = ImageTexture.create_from_image(img)
	var from := (mid - Vector2(r, r)).round()
	ci.draw_texture(_globes["%d false %s" % [r, str(tones[0])]], from)
	# (as high as it is full, inside its iron)
	var inner := float(r - iron - 3)
	var top := roundf(r - inner + inner * 2.0 * (1.0 - clampf(f, 0.0, 1.0)))
	var src := Rect2(iron + 3, top, r * 2 - 2 * (iron + 3), r * 2 - iron - 3 - top)
	if src.size.y > 0.0 and f > 0.0:
		ci.draw_texture_rect_region(_globes["%d true %s" % [r, str(tones[0])]], Rect2(from + src.position, src.size), src)
	if barrier > 0.0:
		ci.draw_arc(mid, r - iron / 2.0 - 1.0, -PI / 2.0, -PI / 2.0 + TAU * clampf(barrier, 0.0, 1.0), 48, CYAN, iron - 1.0)


const LIFE := [Color("#ff7a80"), Color("#e8344e"), Color("#b01c40"), Color("#7a1238"), Color("#2a0c28")]
const MANA := [Color("#c0e4ff"), Color("#58a8f0"), Color("#2c68c0"), Color("#1c3c88"), Color("#0c1838")]
