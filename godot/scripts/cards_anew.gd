## CHOOSE YOUR HERO PAINTED ANEW (class_cards.gd, MENUS_ANEW: slate.gd ON; the owner's yes to docs/audit/2026-12-24/menus/one_page.png): every
## hero whole on a slab of his own, his NAME under him in the colour of what he lives by, over him what he is to the player (UNLOCKED, his level, a
## lock); the one chosen stands large in his light at the right, running, with his name and his line; at the foot BACK, what one should know, and
## CONFIRM. What is pressed and what it does is class_cards.gd's, untouched: here is only where things are (`lay`) and how they look.
##   Lies in the screen's own dots; `lay` hands the places back in game pixels, two dots each, as class_cards.gd reads them.
extends RefCounted

const S := preload("res://scripts/slate.gd")
const First := preload("res://scripts/first/first.gd")
const EDGE := 40.0

var C  # class_cards.gd
var big := {}  # {clip, root, aura, body, lights}: the large one's layers


## Whether there is room for it (held sideways); else the cards as they are.
static func on(size: Vector2) -> bool:
	return S.ON and size.x >= 760.0 and size.x > size.y


func _init(cards) -> void:
	C = cards


## One more figure, large, over the page: the one chosen.
func layers() -> void:
	var clip := Control.new()
	clip.mouse_filter = Control.MOUSE_FILTER_IGNORE
	clip.clip_contents = true
	C.add_child(clip)
	var root := Node2D.new()
	clip.add_child(root)
	big = {"clip": clip, "root": root}
	for part in ["aura", "body", "lights"]:
		var n := Node2D.new()
		if part != "body":
			n.material = C.Glow.added()
		n.draw.connect(func():
			if C.chosen != "" and on(C.size):
				C._draw_fig(C.chosen, part, n))
		root.add_child(n)
		big[part] = n


func _gp(r: Rect2) -> Rect2:
	return Rect2(r.position / 2.0, r.size / 2.0)


func lay() -> Dictionary:
	var W: float = C.size.x
	var H: float = C.size.y
	S.fit_to(H)
	var ins: Dictionary = C._safe()
	var x0 := maxf(EDGE, float(ins["l"]) * 2.0 + 10.0)
	var x1 := W - maxf(EDGE, float(ins["r"]) * 2.0 + 10.0)
	var th := S.TALL
	var foot := H - maxf(10.0, float(ins["b"]) * 2.0) - 4.0 - th
	var ids: Array = C.K["order"]
	# (those who live by the same in one column: heroes/mixes.gd; six columns, or three where six would be narrower than the names)
	var seats: Dictionary = C.Mixes.seats(C.K, ids, ids.size() > 6 and x1 - x0 - 252.0 >= 6 * 116.0)
	var rows: int = seats["rows"]
	var across: int = seats["across"]
	var side := clampf(roundf((x1 - x0) * 0.285), 260.0, 420.0)
	# (a tile no narrower than the longest name)
	side = maxf(240.0, minf(side, x1 - x0 - 12.0 - across * 138.0))
	var y0 := 32.0 + 7.0 * S.HEAD
	var gap := 6.0
	var pitch := minf(floorf((x1 - side - 12.0 - x0) / across), 190.0)
	var high := minf(floorf((foot - 10.0 - y0 - (rows - 1) * gap) / rows), 250.0)
	var cards: Array = []
	# (a column as wide as its longest name asks, NECROMANCER's a little wider, the others share what is left)
	var wide: Array = []
	wide.resize(across)
	wide.fill(0.0)
	for c in ids:
		var q0: Vector2i = seats["at"][c]
		wide[q0.x] = maxf(wide[q0.x], S.width(str(C.K["classes"][c]["name"]).to_upper(), S.LOW) + 16.0)
	var more: Array = wide.filter(func(w): return w > pitch)
	var rest: float = pitch if more.is_empty() else floorf((pitch * across - more.reduce(func(a, b): return a + b, 0.0)) / maxf(1.0, across - more.size()))
	var at_x: Array = [x0]
	for x in across:
		at_x.append(at_x[x] + (wide[x] if wide[x] > pitch else rest))
	for i in ids.size():
		var q: Vector2i = seats["at"][ids[i]]
		cards.append(_gp(Rect2(at_x[q.x], y0 + q.y * (high + gap), at_x[q.x + 1] - at_x[q.x] - 4.0, high)))
	var right := Rect2(x0 + across * pitch + 8.0, 0, 0, foot)
	right.size.x = x1 - right.position.x
	# the foot: BACK at the left; from the right CONFIRM, START OVER, RESTORE, the MODE; between them what one should know
	var confirm_w := S.u(200.0)
	for c in ids:
		if C._locked(c):
			confirm_w = maxf(confirm_w, S.width(C._buy_label(c)) + 28.0)
	var back := Rect2(x0, foot, S.u(136.0), th)
	var at := x1 - confirm_w
	var confirm := Rect2(at, foot, confirm_w, th)
	var out := {"cards": cards, "cw": cards[0].size.x, "ch": cards[0].size.y, "rows": rows, "gap": gap / 2.0, "y0": y0 / 2.0, "end": (foot - 10.0) / 2.0,
		"back": _gp(back), "confirm": _gp(confirm), "mode": Rect2(-1000, -1000, 1, 1), "right": right}
	if not C.saves.is_empty():
		var ow := maxf(S.u(200.0), S.width("START OVER") + 24.0)
		at -= 14.0 + ow
		out["over"] = _gp(Rect2(at, foot, ow, th))
	if C._restorable():
		var rw := maxf(S.u(160.0), S.width("RESTORE") + 24.0)
		at -= 14.0 + rw
		out["restore"] = _gp(Rect2(at, foot, rw, th))
	if not C.no_mode:
		var mw := maxf(S.u(258.0), S.width("MODE: HARDCORE") + 24.0)
		at -= 14.0 + mw
		out["mode"] = _gp(Rect2(at, foot, mw, th))
	out["say"] = Rect2(back.end.x + 18.0, foot, at - back.end.x - 34.0, th)
	return out


## Where the figure of the card `r` (game pixels) stands: his window in the slab, in dots.
func window(r: Rect2, c: String) -> Rect2:
	var d := 6.0 if C.chosen == c else 0.0
	return Rect2(r.position * 2.0 + Vector2(7, 9 + d), r.size * 2.0 - Vector2(14, 9 + 36 + d))


## (the Raven Queen as she stands on her card, from where she stands: before her, behind her, a hair more than she is; twice her dots, for the cards lay a dot as two by two)
const HER := [194.0, 200.0]
## The figure's place and size in its window (class_cards.gd _process); the Demon's pictures are laid one dot to a dot already.
func place(r: Rect2, c: String, Ly: Dictionary) -> void:
	var w := window(r, c)
	Ly["clip"].position = w.position
	Ly["clip"].size = w.size
	var k := 1.0 if w.size.y >= 176.0 else (0.75 if w.size.y >= 120.0 else 0.5)
	if c == "demon":
		k = 1.0 if w.size.y >= 120.0 else 0.6
	Ly["root"].position = Vector2(roundf(w.size.x / 2.0) + (-16.0 if c == "demon" else 0.0) + (30.0 if w.size.y < 120.0 else 0.0), w.size.y - (24.0 if c == "demon" else 14.0))
	if w.size.y < 90.0:
		# (a tablet's low tiles: his head and shoulders, not his legs)
		Ly["root"].position.y += 8.0 if c == "demon" else 24.0
	if c == "necromancer" and _broad():
		# (designed new she is broad, her scythe out before her: a step smaller, so that all of her is in it, and stands as tall as the others)
		k *= 2.0 / 3.0
		Ly["root"].position.x -= roundf(44.0 * k)
	if _first(c):
		# (THE HEROES FIRST, first/first.gd: drawn new one is a hundred dots high where the old ones are seventy-five: three quarters of theirs, so that all stand as tall, and hair, hat and staff are in the window)
		# (the Raven Queen, on top of the step above: a hair smaller)
		k *= 0.72 if c == "necromancer" else 0.75
		if c == "necromancer":
			# (ALL OF HER IN THE WINDOW: as she stands there she is HER[0] dots broad before her, to the point of the blade, and HER[1] behind her, to the end of her train)
			k = minf(k, (w.size.x - 4.0) / (HER[0] + HER[1]))
			Ly["root"].position.x = roundf(w.size.x / 2.0 + (HER[0] - HER[1]) / 2.0 * k)
		if c == "mage":
			Ly["root"].position.x += roundf(6.0 * k)
		# (and the Cannoneer's gun over his shoulder: boots and mouth of it in the window)
		if c == "cannoneer":
			Ly["root"].position.x += roundf(8.0 * k)
		if c == "gladiator":
			Ly["root"].position.x += 4.0
		# (the Demon drawn new looks the other way, his claws and his wings as broad as the window: his foot a little right of the middle)
		if c == "demon":
			Ly["root"].position.x += 16.0 + roundf(10.0 * k)
	Ly["root"].scale = Vector2.ONE * k


## (one of the heroes first, in his new pictures: first/first.gd, first/card_art.gd)
const CardArt := preload("res://scripts/first/card_art.gd")
func _first(c: String) -> bool:
	return C._art.get(c) is First.Stands or C._art.get(c) is CardArt or c == "gladiator" and First.on(c)


## (the Necromancer designed new, a head taller than the others and twice as broad)
func _broad() -> bool:
	return preload("res://scripts/heroes/six_art.gd").NECRO_NEW


func step(L: Dictionary) -> void:
	var r: Rect2 = L["right"]
	big["clip"].visible = C.chosen != ""
	# (his large one over the slabs' edge, not over the tiles)
	big["clip"].position = r.position - Vector2(8, 0)
	big["clip"].size = Vector2(C.size.x - r.position.x + 8.0, _ground(r))+ Vector2(0, 60)
	big["root"].position = Vector2(roundf(r.size.x / 2.0) + 8.0, _ground(r))
	big["root"].scale = Vector2.ONE * 2.0
	if C.chosen == "necromancer" and _broad() and not _first(C.chosen):
		# (all of her under her name, her scythe and her horns too)
		big["root"].position.x -= 34.0
		big["root"].scale = Vector2.ONE * 1.3
	elif _first(C.chosen):
		big["root"].scale = Vector2.ONE * 1.5
		if C.chosen == "necromancer":
			# (drawn new: all of her under her name, the point of her blade and her train on the screen)
			var all: float = big["clip"].size.x
			var k := minf(1.1, (all - 10.0) / (HER[0] + HER[1]))
			big["root"].position.x = roundf(all / 2.0 + (HER[0] - HER[1]) / 2.0 * k)
			big["root"].scale = Vector2.ONE * k
	for part in ["aura", "body", "lights"]:
		big[part].queue_redraw()


func _ground(r: Rect2) -> float:
	# (three lines of words fit between his feet and the foot: `blurb`)
	return minf(minf(roundf(r.size.y * 0.77), r.size.y - 138.0), 560.0)


## The line of the hero `c` under him, whole over the buttons at the foot: {lines, n (their size), step, y (the first one's top), end (the last
## one's foot)}. Were there ever more of it than fits, it comes up nearer his feet, and only what would lie on him
## is written smaller. (26 Dec 2026, his words: “Their description is hidden behind the confirm button”: the third line lay under it.)
const CLEAR := 12.0
func blurb(L: Dictionary, c: String) -> Dictionary:
	var r: Rect2 = L["right"]
	var words := str(C.K["classes"][c]["blurb"])
	var g := _ground(r)
	var out := {}
	for n in [S.LINE, S.LOW]:
		var step_: float = 7.0 * n + 6.0
		var lines: Array = S.wrap_even(words, r.size.x, n)
		var high: float = (lines.size() - 1) * step_ + 7.0 * n
		var y := minf(g + 50.0, r.end.y - CLEAR - high)
		out = {"lines": lines, "n": n, "step": step_, "y": y, "end": y + high}
		if y >= g + 24.0:
			break
	return out


func back_of(ci: CanvasItem, L: Dictionary) -> void:
	ci.draw_set_transform(Vector2.ZERO)
	ci.draw_rect(Rect2(Vector2.ZERO, C.size), S.DEEP)
	# (his light, in two flat steps, and the patch of ground he stands on)
	var r: Rect2 = L["right"]
	var mid := r.position.x + roundf(r.size.x / 2.0)
	var y := _ground(r)
	for k in [1.0, 0.55]:
		var w := 168.0 * float(k)
		ci.draw_colored_polygon(PackedVector2Array([Vector2(mid - w - 70, 0), Vector2(mid + w * 0.35 - 70, 0), Vector2(mid + w, y), Vector2(mid - w, y)]),
			Color(0.48, 0.8, 1.0, 0.07))
	S.pic(ci, "ground2", Vector2(mid, y + 4.0), minf(1.0, r.size.x / 340.0))
	for i in C.K["order"].size():
		var c: String = C.K["order"][i]
		var card: Rect2 = L["cards"][i]
		var is_on: bool = C.chosen == c
		S.slab(ci, Rect2(card.position * 2.0, card.size * 2.0), is_on, "slate", card.has_point(C._pointer()) and not is_on)
		S.cut(ci, window(card, c), Color("#1d4a6c") if is_on else Color("#14153f"), 5.0)


func _color(c: String) -> Color:
	return C.Mixes.color(C.K, c).lerp(Color.WHITE, 0.12)


## What he is to the player, over his head: [the words, their colour], none for one of the free ones.
func _tag(c: String) -> Array:
	if C._unlocked.has(c):
		return ["UNLOCKED", S.CYAN]
	if C._locked(c):
		return []
	if C._saved(c):
		# (THE PORTAL RUN: the level he is on; his own is in the line at the foot)
		if C.main != null and C.main.PortalRun.on():
			return [str(C.saves[c]).get_slice(", ", 1).to_upper(), S.CYAN]
		return [str(C.saves[c]).get_slice(",", 0).to_upper(), S.CYAN]
	var sh = C._shop()
	if sh != null and bool(sh.get("on")) and (sh.owned as Dictionary).has(C._sold_as(c)):
		return ["UNLOCKED", S.CYAN]
	return []


func front_of(ci: CanvasItem, L: Dictionary) -> void:
	ci.draw_set_transform(Vector2.ZERO)
	var x0: float = L["back"].position.x * 2.0
	S.text(ci, Vector2(x0, 18), "CHOOSE YOUR HERO", S.TEXT, S.HEAD)
	# (their names all in one size)
	var least: float = L["cards"].reduce(func(a, q): return minf(a, (q as Rect2).size.x * 2.0), INF)
	var nn := S.fit_all(C.K["order"].map(func(c): return str(C.K["classes"][c]["name"]).to_upper()), least - 8.0, [S.LINE, S.LOW] if least > 200.0 else [S.LOW])
	for i in C.K["order"].size():
		var c: String = C.K["order"][i]
		var card: Rect2 = L["cards"][i]
		var r := Rect2(card.position * 2.0, card.size * 2.0)
		var w := window(card, c)
		var name_ := str(C.K["classes"][c]["name"]).to_upper()
		# (one longer than its tile all the same: its letters nearer each other)
		S.snug(ci, Vector2(r.get_center().x, w.end.y + 9.0), name_, _color(c), nn, r.size.x - 10.0)
		var tag := _tag(c)
		if not tag.is_empty():
			S.cut(ci, Rect2(w.position, Vector2(S.width(tag[0], S.LOW) + 14.0, 24)), S.INK, 4.0)
			S.text(ci, w.position + Vector2(7, 5), tag[0], tag[1], S.LOW)
		elif C._locked(c):
			S.cut(ci, Rect2(w.position, Vector2(32, 34)), S.INK, 4.0)
			lock(ci, w.position + Vector2(16, 17))
		if not C.entering.is_empty() and C.entering["cls"] != c:
			S.cut(ci, r, Color(S.DEEP, 0.7), 4.0)
	# the one chosen: his name over him, his line under him
	var side: Rect2 = L["right"]
	var mid := side.position.x + roundf(side.size.x / 2.0)
	var ch: String = C.chosen
	if ch != "":
		var cl: Dictionary = C.K["classes"][ch]
		var nm := str(cl["name"]).to_upper()
		var n := S.fit(nm, side.size.x, [S.BIG, S.HEAD, S.LINE])
		S.text(ci, Vector2(mid, 24), nm, _color(ch), n, "c", true)
		var B := blurb(L, ch)
		var y: float = B["y"]
		for l in B["lines"]:
			S.text(ci, Vector2(mid, y), l, S.TEXT, B["n"], "c", true)
			y += float(B["step"])
	_foot(ci, L, ch)


func _foot(ci: CanvasItem, L: Dictionary, ch: String) -> void:
	var idle: bool = C.entering.is_empty()
	_button(ci, L["back"], "BACK")
	if ch != "" and C._locked(ch):
		_button(ci, L["confirm"], C._buy_label(ch), "pink" if C._shop().busy == "" else "dead")
	elif C._saved(ch):
		_button(ci, L["confirm"], "CONTINUE", "pink" if idle else "dead")
		_button(ci, L["over"], "START OVER", "slate" if idle else "dead")
	else:
		_button(ci, L["confirm"], "CONFIRM", "pink" if ch != "" and idle else "dead")
	if L.has("restore"):
		var rs = C._shop()
		_button(ci, L["restore"], C._restore_label(), "dead" if rs.restoring or rs.busy != "" else "slate")
	if not C.no_mode:
		_button(ci, L["mode"], "MODE: " + str(C.mode).to_upper())
	var said := _say(ch, L)
	var r: Rect2 = L["say"]
	# (START OVER's place stays empty beside a hero with no save: the line may use it)
	if L.has("over") and not C._saved(ch) and C.no_mode and not L.has("restore"):
		r.size.x = L["confirm"].position.x * 2.0 - 16.0 - r.position.x
	if said[0] == "" or r.size.x < 60.0:
		return
	var n := S.LINE
	var step_ := S.STEP
	var lines := S.wrap(said[0], r.size.x, n)
	if lines.size() * step_ > r.size.y + 8.0:
		n = S.LOW
		step_ = 18.0
		lines = S.wrap(said[0], r.size.x, n)
	var y := r.position.y + roundf((r.size.y - 6.0 - lines.size() * step_ + step_ - 7.0 * n) / 2.0)
	for l in lines:
		S.text(ci, Vector2(r.position.x, y), l, said[1], n)
		y += step_


## The one thing to know at the foot: a warning first, then the shop's word, what is for sale, his save, the mode.
func _say(ch: String, L: Dictionary) -> Array:
	if C.note != "":
		return [C.note, S.BAD]
	var sh = C._shop()
	if ch != "" and C._locked(ch):
		if str(sh.why) != "":
			return [str(sh.why), S.BAD]
		if sh.Release.on():
			return [C.ClassWords.comes_with(ch, str(C.saves.get(ch, ""))), S.CYAN]
		var nm := str(C.K["classes"][ch]["name"])
		var w: String = C.ClassWords.word_of(ch)
		return ["Unlock the %s%s. Unlocked for good, on every save." % [nm, "" if w == "" else " and the word " + str(C.Words.data()["words"][w]["name"])], S.CYAN]
	if sh != null and L.has("restore") and (str(sh.said) != "" or str(sh.why) != ""):
		return [str(sh.said), S.CYAN] if str(sh.said) != "" else [str(sh.why), S.BAD]
	if C._saved(ch):
		return ["Carry on with your %s (%s), or start over." % [str(C.K["classes"][ch]["name"]), str(C.saves[ch])], S.CYAN]
	# (what one life is, the wordsmith tells in town: town_talk.gd. 26 Dec 2026, his words: “I don’t like the line about one life.  Let the
	# wordsmith explain that in game”)
	if not C.no_mode:
		return [str(C.K["modeLine"][C.mode]), S.BAD if C.mode == "hardcore" else S.DIM]
	return ["", S.DIM]


func _button(ci: CanvasItem, r: Rect2, s: String, kind := "slate") -> void:
	S.button(ci, Rect2(r.position * 2.0, r.size * 2.0), s, false, kind, kind != "dead" and r.has_point(C._pointer()))


static func lock(ci: CanvasItem, mid: Vector2, m := 3.0) -> void:
	var from := mid - Vector2(3.5, 3.5) * m
	var rows := ["..XXX..", ".X...X.", ".X...X.", "XXXXXXX", "XXXoXXX", "XXXoXXX", "XXXXXXX"]
	for y in 7:
		for x in 7:
			if rows[y][x] != ".":
				ci.draw_rect(Rect2(from + Vector2(x, y) * m, Vector2(m, m)), S.DIM if rows[y][x] == "X" else S.INK)
