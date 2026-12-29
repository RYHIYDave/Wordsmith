## THE DAILY FLOOR'S PANELS (daily.gd), over the town, the start screen or the floor's end, the game held behind them:
##   the day's, before the try: its number, the floor, the hero as he stands, his words on his moves (moved about by hand: a word
##     tapped, then the place it goes to; a word already there comes away), what counts, GO DOWN, and when the next floor comes;
##   in the middle of it: his time so far, CARRY ON;
##   the day over: his time or his fall, when the next floor comes;
##   the end (`at_end`): his time, big; CLEAN, or what rising added; the day's seal; tomorrow's hero; TOWN. A hero of the day who has
##     to be bought and is not his: one line, last of all, never before the try or in it.
## Drawn as the game's panels are, with the HUD's own kit (hud.gd: its box, button, slot and pictures), in game pixels.
extends Control

const Daily := preload("res://scripts/daily/daily.gd")
const DailyRun := preload("res://scripts/daily/daily_run.gd")
const Words := preload("res://scripts/words.gd")
const BakedHero := preload("res://scripts/baked_hero.gd")
const Iso := preload("res://scripts/iso.gd")
const PF := preload("res://scripts/pixel_font.gd")
const Ink := preload("res://scripts/ink.gd")
## (THE MENUS PAINTED ANEW, slate.gd ON: its letters, slabs and boxes are theirs, in their sizes)
const S := preload("res://scripts/slate.gd")
const Pages := preload("res://scripts/pages_anew.gd")
const CYAN := Color("#7af8f0")
## (nothing tapped by accident as the end comes up)
const GUARD := 0.8

var main
var hud
var n := 0
var e := {}
var at_end := false
## "open", "half", "done"
var state := ""
var t := 0.0
## the word in hand: {w, from: [side, move, place] or [] for the pouch}
var hand := {}
var say := ""
var w := {}
var _hits: Array = []
var _hero = null
## (that hero the Demon: his pictures are his card's, half the size)
var _demon := false
## (how fast he stands: as in the world, hero.gd stand_rate)
var _rate := 30.0
var _was_paused := false
var _hidden: Array = []


## Opened over `m`'s game for day `day`.
static func open(m, day: int, end := false) -> Control:
	var layer := CanvasLayer.new()
	layer.layer = 55
	layer.name = "DailyPanel"
	var p = load("res://scripts/daily/daily_panel.gd").new()
	p.main = m
	p.hud = m._hud
	p.n = day
	p.e = Daily.entry(day)
	p.at_end = end
	p.state = "done" if end else Daily.state(day)
	layer.add_child(p)
	m.add_child(layer)
	return p


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_STOP
	process_mode = Node.PROCESS_MODE_ALWAYS
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	_was_paused = get_tree().paused
	get_tree().paused = true
	# (the screen's own writing put away under it; the start screen's buttons it covers)
	for c in [main._hud, main._mini]:
		if c != null and c.visible:
			c.visible = false
			_hidden.append(c)
	var s: Dictionary = main.safe_insets()
	offset_left = s["l"] * 2.0
	offset_right = -s["r"] * 2.0
	if state == "half":
		var r: Dictionary = Daily.held()
		w = {"front": r["front"], "behind": r["behind"], "words": r["words"]}
	else:
		w = Daily.laid(n).duplicate(true)
	var c := str(e["cls"] if not at_end else Daily.entry(n + 1)["cls"])
	var f := figure(main, c)
	_demon = f["demon"]
	_hero = f["hero"]
	_rate = f["rate"]


## Hero `c` as he stands on a panel: {hero: his pictures, demon: whether they are the Demon's card's, half the size, rate: how fast he stands}. (The Record Stone's page too: record_page.gd.)
static func figure(m, c: String) -> Dictionary:
	# (THE DEMON, his card's pictures: his others are coloured only as he is played; THE RANGER PAINTED ANEW, a group of her own)
	var demon := c == "demon"
	var h = BakedHero.new("res://assets/heroes", "demon-card", "card", c) if demon else BakedHero.new("res://assets/heroes", m.Hero.group_of(c))
	var clips: Dictionary = JSON.parse_string(preload("res://scripts/ink.gd").words("res://assets/heroes/clips.json"))
	return {"hero": h, "demon": demon, "rate": m.Hero.stand_rate(h, preload("res://scripts/heroes/demon.gd").CARD if demon else clips.get(c, {}))}


## The frame that figure shows at second `at`; {} none.
static func stands(f: Dictionary, at: float) -> Dictionary:
	var h = f["hero"]
	var side := 0 if h.sides() == 2 or f["demon"] else BakedHero.SIDES.find("toward")
	var c: int = h.count(side, 0 if f["demon"] else BakedHero.IDLE)
	return {} if c == 0 else h.frame(side, 0 if f["demon"] else BakedHero.IDLE, int(at * float(f["rate"])) % c)


## What the shop knows the day's hero by: the Demon by the Warlock's purchase (class_cards.gd SHOP_AS).
func _sold_as() -> String:
	return preload("res://scripts/class_cards.gd")._sold_as(str(e["cls"]))


func close() -> void:
	for c in _hidden:
		if is_instance_valid(c):
			c.visible = true
	if not _was_paused:
		get_tree().paused = false
		main._drop_held_clicks()
	get_parent().queue_free()


func _process(dt: float) -> void:
	t += dt
	if Input.is_action_just_pressed("pause") and not at_end:
		close()
		return
	queue_redraw()


func _input(ev: InputEvent) -> void:
	if ev is InputEventMouseButton and ev.button_index == MOUSE_BUTTON_LEFT:
		if ev.pressed:
			press_at((ev.position - position) / 2.0)
		get_viewport().set_input_as_handled()
	# (a finger comes as a press of the mouse: touch.gd, touch_grow.gd)
	elif ev is InputEventKey:
		get_viewport().set_input_as_handled()


func press_at(p: Vector2) -> void:
	p = Pages.near(p, _hits.map(func(h): return h[0]))
	for h in _hits:
		if h[0].has_point(p):
			do(h[1], h[2] if h.size() > 2 else null)
			return
	hand = {}
	say = ""


func do(what: String, arg = null) -> void:
	if at_end and t < GUARD:
		return
	main.sfx.play("click")
	match what:
		"go":
			if Daily.shown() != n:
				# (the day has turned while the panel stood open)
				var m = main
				var d := Daily.shown()
				close()
				open(m, d)
				return
			DailyRun.go(main, n)
		"close":
			close()
		"town":
			DailyRun.back(main)
		"buy":
			main.shop.buy(_sold_as())
		"word", "slot", "pouch":
			_move(what, arg)


# --- the words moved about ---

func _side(s: String, i: int) -> Array:
	return w[s][i]


## (a word of the pouch tapped; a place on a move tapped; the pouch itself tapped)
func _move(what: String, arg) -> void:
	say = ""
	if what == "word":
		hand = {} if hand.get("w", "") == arg and hand["from"].is_empty() else {"w": arg, "from": []}
		return
	if what == "pouch":
		if not hand.is_empty() and not hand["from"].is_empty():
			_take(hand)
			w["words"][hand["w"]] = int(w["words"].get(hand["w"], 0)) + 1
			_laid()
		hand = {}
		return
	var g := _side(arg[0], arg[1])
	var there = g[arg[2]]
	if hand.is_empty():
		if there != null:
			hand = {"w": there, "from": arg}
		return
	if hand["from"] == arg:
		hand = {}
		return
	# (put there; what lay there goes back where the word in hand came from, or, where it may not, to the pouch)
	var h := hand
	hand = {}
	var g_was := g.duplicate()
	var own: bool = not h["from"].is_empty() and h["from"][0] == arg[0] and h["from"][1] == arg[1]
	var after := g.duplicate()
	after[arg[2]] = null
	if own:
		after[h["from"][2]] = null
	var why := Words.socket_problem(after, h["w"])
	if why != "":
		say = why
		return
	_take(h)
	g[arg[2]] = h["w"]
	if there != null:
		var back := false
		if not h["from"].is_empty():
			var o := _side(h["from"][0], h["from"][1])
			if Words.socket_problem(o, there) == "":
				o[h["from"][2]] = there
				back = true
		if not back:
			w["words"][there] = int(w["words"].get(there, 0)) + 1
	if g != g_was:
		main.sfx.play("word")
	_laid()


func _take(h: Dictionary) -> void:
	if h["from"].is_empty():
		w["words"][h["w"]] = int(w["words"][h["w"]]) - 1
		if int(w["words"][h["w"]]) <= 0:
			w["words"].erase(h["w"])
	else:
		_side(h["from"][0], h["from"][1])[h["from"][2]] = null


func _laid() -> void:
	Daily.book()["set"] = {"n": n, "front": w["front"], "behind": w["behind"], "words": w["words"]}
	Daily.write()


func may_move() -> bool:
	return Daily.WORDS_MAY_MOVE and state == "open"


# --- drawn ---

func _t(s: String, x: float, y: float, c: Color, opts := {}) -> float:
	if not S.ON:
		return PF.draw(self, s, x, y, c, opts)
	draw_set_transform(Vector2.ZERO)
	# (its places are laid for letters of 14 dots, on an iPhone SE too: they have been so large here from the first)
	var n: int = S.LOW if int(opts.get("scale", 1)) == 1 else (S.HEAD if int(opts["scale"]) == 2 else S.BIG)
	var wide := S.text(self, Vector2(x, y) * 2.0, s, c, n, {"center": "c", "right": "r"}.get(str(opts.get("align", "")), "l"), opts.has("shadow"))
	draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	return wide / 2.0


## (a line of `s` as wide as `wd` game pixels at most)
func _wrap(s: String, wd: float, font := "normal") -> Array:
	return S.wrap(s, wd * 2.0, S.LOW) if S.ON else PF.wrap(s, wd, font)


## A box of its own fill and edge; `what` "slot", "panel" or "" of the new kit.
func _box(x: float, y: float, wd: float, h: float, fill: Color, edge: Color, what := "") -> void:
	if not S.ON:
		hud._box(x, y, wd, h, fill, edge)
		return
	draw_set_transform(Vector2.ZERO)
	var r := Rect2(x * 2.0, y * 2.0, wd * 2.0, h * 2.0)
	if what == "slot":
		S.slot(self, r, S.RIM if edge == hud.T["edge"] or edge == hud.T["edgeHi"] else edge, S.INK if fill != hud.T["hot"] else S.SUNK)
	elif what == "panel":
		S.panel(self, r, false)
	else:
		S.cut(self, r, S.EDGE, 6.0)
		S.cut(self, r.grow(-2.0), Color("#1b1950") if fill != hud.T["ink"] else S.INK, 5.0)
		S.tell("panel", self, r)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))


func _hot(r: Rect2) -> bool:
	return main._touch == null or not main._touch.on if r.has_point((get_viewport().get_mouse_position() - position) / 2.0) else false


func _btn(r: Rect2, label: String, what: String, primary := false) -> void:
	var dead: bool = at_end and t < GUARD
	if S.ON:
		# (drawn smaller than the place that hears the finger, in its middle)
		draw_set_transform(Vector2.ZERO)
		var d := Rect2(r.position * 2.0, r.size * 2.0)
		var z := Vector2(minf(d.size.x, maxf(S.width(label) + 36.0, S.u(200.0))), S.TALL)
		S.button(self, Rect2((d.get_center() - z / 2.0).round(), z), label, false, "dead" if dead else ("pink" if primary else "slate"), not dead and _hot(r))
		draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	elif dead:
		hud._box(r.position.x, r.position.y, r.size.x, r.size.y, hud.T["bg2"], hud.T["edge"])
		_t(label, r.get_center().x, r.position.y + floorf((r.size.y - 8.0) / 2.0) + 1.0, hud.T["dim"], {"align": "center"})
	elif primary:
		# (the friend's cyan: the one to press)
		hud._box(r.position.x, r.position.y, r.size.x, r.size.y, hud.T["accentLo"] if _hot(r) else hud.T["accentBg"], hud.T["accent"])
		_t(label, r.get_center().x, r.position.y + floorf((r.size.y - 8.0) / 2.0) + 1.0, hud.P["white"], {"align": "center"})
	else:
		hud._button(r.position.x, r.position.y, r.size.x, r.size.y, label, false, false, _hot(r))
	_hits.append([r, what])


func _draw() -> void:
	_hits = []
	if hud == null or hud.T.is_empty():
		return
	S.fit_to(size.y)
	draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	var ci = hud._ci
	hud._ci = self
	var W := floorf(size.x / 2.0)
	var H := floorf(size.y / 2.0)
	hud._rect(-60, 0, W + 120, H, Color(hud.P["black"], 0.82 if at_end else 0.72))
	if at_end:
		_draw_end(W, H)
	elif state == "done":
		_draw_done(W, H)
	else:
		_draw_day(W, H)
	hud._ci = ci


func _frame(W: float, H: float, pw: float, ph: float) -> Vector2:
	var p := Vector2(floorf((W - pw) / 2.0), maxf(3.0, floorf((H - ph) / 2.0)))
	if S.ON:
		_box(p.x, p.y, pw, ph, hud.T["bg"], hud.T["edge"], "panel")
		return p
	hud._block(p.x + 2, p.y + 2, pw, ph, Color(hud.P["black"], 0.55))
	hud._box(p.x, p.y, pw, ph, hud.T["bg"], hud.T["edge"])
	hud._rect(p.x + 2, p.y + 0.5, pw - 4, 0.5, hud.T["accentLo"])
	return p


## The hero as he stands, his feet at `at`, `k` game pixels to one of his.
func _stand(at: Vector2, k: float, a := 1.0) -> void:
	var f := stands({"hero": _hero, "demon": _demon, "rate": _rate}, t)
	if f.is_empty():
		return
	var p: Dictionary = f["part"]
	var tex: AtlasTexture = f["tex"]
	var u := k / (4.0 if _demon else 2.0)
	Ink.among(self, tex, &"daily")
	draw_texture_rect_region(tex.atlas, Rect2(at.x - float(p["ax"]) * u, at.y - float(p["ay"]) * u, float(p["w"]) * u, float(p["h"]) * u), tex.region, Color(1, 1, 1, a))


func _floor_line(y0: float, x: float, wide: float) -> void:
	_t(str(e["name"]).to_upper(), x, y0, hud.T["text"], {"align": "center", "scale": 2 if PF.width(str(e["name"]).to_upper()) * 2.0 <= wide else 1, "shadow": hud.T["ink"]})


func _draw_day(W: float, H: float) -> void:
	var T: Dictionary = hud.T
	var pw := minf(W - 8.0, 440.0)
	var ph := minf(H - 6.0, 268.0 if S.ON else 262.0)
	var p := _frame(W, H, pw, ph)
	var mid := p.x + floorf(pw / 2.0)
	_t(main.PortalRun.named_level("TODAY'S FLOOR"), p.x + 10, p.y + 8, T["accent"])
	_t("DAY %d" % n, p.x + pw - (40 if S.ON else 28), p.y + 8, T["accent"], {"align": "right"})
	_floor_line(p.y + 20, mid, pw - 20.0)
	_t(str(e["level_name"]), mid, p.y + 41, T["dim"], {"align": "center", "font": "small"})
	var x := Rect2(p.x + pw - 22, p.y + 4, 18, 16)
	if S.ON:
		x = Rect2(p.x + pw - 7.0 - S.TALL / 2.0, p.y + 7.0, S.TALL / 2.0, S.TALL / 2.0)
		draw_set_transform(Vector2.ZERO)
		var d := Rect2(x.position * 2.0, x.size * 2.0)
		S.slab(self, d)
		S.runes(self, d.get_center() - Vector2(0, 1), ["X.....X", ".X...X.", "..X.X..", "...X...", "..X.X..", ".X...X.", "X.....X"], S.TEXT, S.TEXT, 3.0 if S.LINE == 2 else 4.0)
		draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
		_hits.append([x, "close"])
	else:
		hud._button(x.position.x, x.position.y, x.size.x, x.size.y, "X")
		_hits.append([x.grow(4), "close"])
	# --- the hero, on the left, on a plate of his own
	var hx := p.x + 10.0
	var hy := p.y + 52.0
	var hw := 104.0
	var hh := ph - 52.0 - 44.0
	_box(hx, hy, hw, hh, T["ink"], T["edge"])
	_disc(Vector2(hx + hw / 2.0, hy + hh - 38.0), 26.0)
	_stand(Vector2(hx + hw / 2.0, hy + hh - 38.0), 4.0)
	_t(Daily.hero_name(e).to_upper(), hx + hw / 2.0, hy + hh - 21.0, T["text"], {"align": "center"})
	_t("HERO LEVEL %d" % int(e["level"]), hx + hw / 2.0, hy + hh - 10.0, T["accent"], {"align": "center", "font": "small"})
	_t(str(e["idea"]), hx + hw / 2.0, hy + 5.0, T["gold"], {"align": "center", "font": "small" if PF.width(str(e["idea"])) > hw - 6 else "normal"})
	# --- his words on his moves
	var rx := hx + hw + 8.0
	var rw := p.x + pw - 10.0 - rx
	_draw_moves(rx, hy, rw)
	# --- what counts, and down
	var by := p.y + ph - 38.0
	var half := state == "half"
	var line := "Your time so far: %s. The clock goes on when you return to the floor." % Daily.told(_time_kept()) if half else "One try. The clock starts with your first step."
	_t(line, p.x + 12, by + 5, T["text"])
	_t(main.PortalRun.named_level("Next floor in %s") % Daily.till_next(), p.x + 12, by + 19, T["dim"])
	_btn(Rect2(p.x + pw - 126, by, 116, 28), "CARRY ON" if half else "GO DOWN", "go", true)


func _time_kept() -> float:
	var r := Daily.held()
	return float(r.get("clock", 0.0)) + (Daily.RISE_ADDS if str(r.get("risenOn", "")) != "" else 0.0)


## (a pool of cyan light under his feet)
func _disc(c: Vector2, r: float) -> void:
	var n := int(r / 2.0)
	for y in range(-n, n + 1):
		var half := r * sqrt(maxf(0.0, 1.0 - pow(y / (r / 2.0), 2.0)))
		draw_rect(Rect2(roundf(c.x - half), c.y + y, roundf(half * 2.0), 1), Color(0.16, 0.86, 0.94, 0.16))


func _draw_moves(x: float, y: float, wd: float) -> void:
	var T: Dictionary = hud.T
	var z := 24.0
	var row := 32.0
	var names := move_names()
	var mid := x + floorf(wd / 2.0)
	for i in 3:
		var yy := y + i * row
		_box(x, yy, wd, row - 4.0, T["bg2"], T["edge"])
		var name: String = names[i]
		_t(name, mid, yy + 5, T["text"], {"align": "center"})
		_t(["TAP", "HOLD", "SWIPE"][i], mid, yy + 17, T["dim"], {"align": "center", "font": "small"})
		for side in ["front", "behind"]:
			var g := _side(side, i)
			for k in g.size():
				var sx: float = x + 3.0 + k * (z + 2.0) if side == "front" else x + wd - 3.0 - (g.size() - k) * (z + 2.0) + 2.0
				_socket(Rect2(sx, yy + 2.0, z, z), g[k], [side, i, k])
	var py := y + 3 * row
	var words: Array = w["words"].keys()
	var taken: bool = not hand.is_empty()
	var card: String = str(hand["w"]) if taken else ""
	if may_move():
		var pr := Rect2(x, py, wd, 26.0)
		if not words.is_empty() or (taken and not hand["from"].is_empty()):
			_box(pr.position.x, pr.position.y, pr.size.x, pr.size.y, T["slot"], T["accent"] if taken and not hand["from"].is_empty() else T["edge"], "slot")
			_hits.append([pr, "pouch"])
			if words.is_empty():
				_t("Lay the word aside", mid, py + 10, T["dim"], {"align": "center"})
			for j in words.size():
				var r := Rect2(x + 1.0 + j * (z + 2.0), py + 1.0, z, z)
				_word_in(r, words[j], hand.get("w", "") == words[j] and hand["from"].is_empty())
				_hits.push_front([r, "word", words[j]])
			py += 29.0
	# (what the word in hand does, in front and behind; else how it is done)
	if card != "":
		var W0: Dictionary = Words.word(card)
		_t(str(W0["name"]).to_upper(), x, py + 2, hud_color(card))
		_t(say if say != "" else "Tap a slot for the word.", x + wd, py + 2, T["bad"] if say != "" else T["accent"], {"align": "right"})
		var yy := py + 13.0
		for q in [["IN FRONT", "frontText"], ["BEHIND", "behindText"]]:
			var room := 2
			_t(q[0], x, yy, T["dim"], {"font": "small"})
			var tab := 52.0 if S.ON else 40.0
			var lines: Array = _wrap(str(W0[q[1]]), wd - tab, "small")
			for l in mini(lines.size(), room):
				_t(str(lines[l]) + (".." if l == room - 1 and lines.size() > room else ""), x + tab, yy, T["text"], {"font": "small"})
				yy += 9.0 if S.ON else 6.0
			yy += 1.0
	else:
		if say != "":
			_t(say, mid, py + 4, T["bad"], {"align": "center"})
		elif may_move():
			_t("Tap a word, then the slot for the word.", mid, py + 4, T["accent"], {"align": "center"})
			var yy := py + 15.0
			for l in _wrap("A word in front changes the attack's hit. A word behind adds what follows the hit.", wd, "small"):
				_t(str(l), mid, yy, T["dim"], {"align": "center", "font": "small"})
				yy += 9.0 if S.ON else 6.0


func hud_color(word: String) -> Color:
	return main.loot.word_color(word)


func _socket(r: Rect2, word, where: Array) -> void:
	var lit: bool = not hand.is_empty() and hand["from"] == where
	if word == null:
		_box(r.position.x, r.position.y, r.size.x, r.size.y, hud.T["slot"], hud.T["accent"] if not hand.is_empty() and int(t * 3.0) % 2 == 0 else hud.T["edgeHi"], "slot")
	else:
		_word_in(r, word, lit)
	if may_move():
		_hits.append([r, "slot", where])


func _word_in(r: Rect2, word: String, lit: bool) -> void:
	_box(r.position.x, r.position.y, r.size.x, r.size.y, hud.T["hot"] if lit else hud.T["slot"], hud.P["white"] if lit else hud_color(word), "slot")
	var k := 1.5
	var s: Vector2 = hud._pic_size("word:" + word) * k
	hud._pic("word:" + word, r.position.x + floorf((r.size.x - s.x) / 2.0), r.position.y + floorf((r.size.y - s.y) / 2.0), s.x, s.y)


## The names of the day's hero's three moves, a weapon's of his tree among them.
func move_names() -> Array:
	var ids: Array = Words.data()["classes"][str(e["cls"])]["moves"].duplicate()
	var W: Dictionary = preload("res://scripts/talents.gd").D.get("weapons", {})
	if str(e["cls"]) == "warrior" and W.has("kits"):
		for x in e["talents"]:
			if W["kits"].has(x):
				ids = W["kits"][x].duplicate()
	for k in e.get("picks", {}):
		if k in ["@tap", "@hold"]:
			ids[0 if k == "@tap" else 1] = e["picks"][k]
	return ids.map(func(id): return str(Words.skill(id)["name"]).to_upper() if Words.data()["skills"].has(id) else str(id).to_upper())


func _draw_done(W: float, H: float) -> void:
	var T: Dictionary = hud.T
	var pw := minf(W - 8.0, 270.0)
	var ph := 136.0
	var p := _frame(W, H, pw, ph)
	var mid := p.x + floorf(pw / 2.0)
	var r := Daily.result(n)
	_t(main.PortalRun.named_level("TODAY'S FLOOR"), mid, p.y + 9, T["accent"], {"align": "center"})
	_t(str(e["name"]).to_upper(), mid, p.y + 21, T["dim"], {"align": "center"})
	if r.get("home", false):
		DailyRun.draw_digits(self, Daily.told(float(r["ms"]) / 1000.0), Vector2(mid, p.y + 38), T["text"], 3)
		_t("CLEAN" if r["clean"] else "+ %s for rising again" % Daily.told(Daily.RISE_ADDS), mid, p.y + 70, CYAN if r["clean"] else T["gold"], {"align": "center"})
	else:
		var lines: Array = _wrap(end_line(r), pw - 24.0)
		for i in lines.size():
			_t(lines[i], mid, p.y + 46 + i * 11, T["text"], {"align": "center"})
	_t(main.PortalRun.named_level("Next floor in %s") % Daily.till_next(), mid, p.y + 88, T["dim"], {"align": "center"})
	_btn(Rect2(mid - 50, p.y + ph - 32, 100, 24), "CLOSE", "close", true)


## "Fell at the Unfinished, 7:31. A new floor tomorrow."
func end_line(r: Dictionary) -> String:
	if r.get("late", false):
		return main.PortalRun.named_level("The daily floor changed during your run. A new floor waits.")
	return main.PortalRun.named_level("Fell %s, %s. A new floor tomorrow.") % [str(r.get("at", "")), Daily.told(float(r.get("ms", 0)) / 1000.0)]


func _draw_end(W: float, H: float) -> void:
	var T: Dictionary = hud.T
	var r := Daily.result(n)
	var sale: bool = main.shop != null and main.shop.locked(_sold_as())
	var won: bool = r.get("home", false)
	var pw := minf(W - 8.0, 330.0)
	var ph := minf(H - 6.0, 246.0 if sale else 220.0)
	var p := _frame(W, H, pw, ph)
	var mid := p.x + floorf(pw / 2.0)
	_t("DAY %d" % n, mid, p.y + 8, T["accent"], {"align": "center"})
	_t(str(e["name"]).to_upper(), mid, p.y + 20, T["dim"], {"align": "center"})
	var y := p.y + 36.0
	if won:
		DailyRun.draw_digits(self, Daily.told(float(r["ms"]) / 1000.0), Vector2(mid, y), hud.P["white"], 5)
		y += 52.0
		if r["clean"]:
			_t("CLEAN", mid, y, CYAN, {"align": "center", "scale": 2, "shadow": hud.T["ink"]})
		else:
			_t("+ " + Daily.told(Daily.RISE_ADDS), mid, y, T["gold"], {"align": "center", "scale": 2, "shadow": hud.T["ink"]})
	else:
		_t("YOU FELL" if not r.get("late", false) else "TOO LATE", mid, y, T["bad"], {"align": "center", "scale": 3, "shadow": T["lifeLo"]})
		var lines: Array = _wrap(end_line(r), pw - 24.0)
		for i in lines.size():
			_t(lines[i], mid, y + 36.0 + i * 11.0, T["text"], {"align": "center"})
		y += 52.0
	y += 26.0
	# --- tomorrow's hero, small, with what is to come
	var e2 := Daily.entry(n + 1)
	var bh := p.y + ph - 32.0 - (24.0 if sale else 0.0) - y - 6.0
	_box(p.x + 12, y, pw - 24, bh, T["ink"], T["edge"])
	_disc(Vector2(p.x + 52, y + bh - 9.0), 18.0)
	_stand(Vector2(p.x + 52, y + bh - 9.0), 2.0)
	_t("TOMORROW", p.x + 92, y + floorf(bh / 2.0) - 16.0, T["dim"], {"font": "small"})
	_t(Daily.hero_name(e2).to_upper(), p.x + 92, y + floorf(bh / 2.0) - 7.0, T["text"])
	_t("In %s" % Daily.till_next(), p.x + 92, y + floorf(bh / 2.0) + 6.0, T["accent"])
	_btn(Rect2(mid - 60, p.y + ph - 30.0 - (24.0 if sale else 0.0), 120, 24), "TOWN", "town", true)
	if sale:
		var s := "The %s can be yours: %s" % [Daily.hero_name(e), main.shop.price(_sold_as())]
		var b := Rect2(p.x + 12, p.y + ph - 24, pw - 24, 18)
		_t(s if main.shop.busy == "" else "...", mid, b.position.y + 6, T["gold"], {"align": "center"})
		_hits.append([b, "buy"])
