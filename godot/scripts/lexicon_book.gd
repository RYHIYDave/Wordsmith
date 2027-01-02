## THE LEXICON, TWO PAGES (2 January 2027; the switch ON waits for the owner's yes to its pictures, `--lexmelds=1` turns it on for a run): WORDS, the start screen's Lexicon as it was
## (pages_anew.gd lex), and MELDS: every meld ever made (lexicon_melds.gd), each with its rune, its name, its two words and what it does in front of an attack, behind one and in gear,
## all three to be read at once. One count, MELDS FOUND; two ways to sort, NEWEST and NAME; no empty places. A tap on one of the two words opens that word on the WORDS page; MELDS goes
## back to the same meld. Opened from the start screen (title.gd), the RUNES panel of the bag (rune_bag_anew.gd) and the stash's Lexicon (services_anew.gd), over the whole screen.
##   Only what is in sight is drawn, and its rune read (runes_carved.gd keeps the last 120). Slate's look and measures: slate.gd.
## The page stands in the tree under the daily panel's own name, `DailyPanel`, and answers as that does (`_hits` in game pixels, `press_at`, `close`, `at_end`): the back button, the
## finger's places, the map and the lessons know it by that. It answers pages_anew.gd as the start screen does (`size`, `lx_sel`, `lx_tab`, `_found`, `_safe`, `_pointer` ...).
extends Control

const S := preload("res://scripts/slate.gd")
const Pages := preload("res://scripts/pages_anew.gd")
const Words := preload("res://scripts/words.gd")
const Made := preload("res://scripts/lexicon_melds.gd")

static var ON := false
static var _switch = null
const TABS := [["words", "WORDS"], ["melds", "MELDS"]]
const SORTS := ["NEWEST", "NAME"]
const ATTR := {"str": "GROWS WITH STRENGTH", "dex": "GROWS WITH DEXTERITY", "int": "GROWS WITH INTELLIGENCE"}
## (a meld's slab in the list, the room between two)
const TILE := 58.0
const GAP := 6.0
## (how far a finger goes, in dots, before it scrolls and no longer taps)
const SLIP := 10.0
## (kept from one opening to the next, as long as the game runs)
static var sort := "NEWEST"

var main
var page := "words"
var at_end := false
## (pages_anew.gd lex: the head is drawn here)
var own_head := true
var _hits: Array = []
## the start screen's own names, for pages_anew.gd
var H := {}
var lx_sel := ""
var lx_tab := -1
## the meld read, the list as it is sorted, how far each side is scrolled
var open_ := ""
var _list: Array = []
var _at := 0.0
var _text_at := 0.0
var _vel := 0.0
var _ptr := {}
## (where the list stood over the last tenth of a second, while a finger draws it: [when, how far])
var _t := 0.0
var _been: Array = []
var _was_paused := false
var _hidden: Array = []
## the two places that scroll, in dots, and how far each can
var _view := Rect2()
var _most := 0.0
var _read := Rect2()
var _read_most := 0.0


static func on() -> bool:
	if _switch == null:
		var a: String = preload("res://scripts/test_switches.gd").arg("lexmelds")
		_switch = a == "1" if a != "" else ON
	return bool(_switch) and S.ON


## Opened over whatever is up. `first`: "words" or "melds".
static func open(m, first := "words") -> Control:
	var layer := CanvasLayer.new()
	layer.layer = 55
	layer.name = "DailyPanel"
	var p = load("res://scripts/lexicon_book.gd").new()
	p.main = m
	p.page = first
	layer.add_child(p)
	m.add_child(layer)
	return p


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_STOP
	process_mode = Node.PROCESS_MODE_ALWAYS
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	H = main._inv._hud if main._inv != null else {"words": {}}
	_was_paused = get_tree().paused
	get_tree().paused = true
	for c in [main._hud, main._mini]:
		if c != null and c.visible:
			c.visible = false
			_hidden.append(c)
	sorted()


func close() -> void:
	for c in _hidden:
		if is_instance_valid(c):
			c.visible = true
	if not _was_paused:
		get_tree().paused = false
		main._drop_held_clicks()
	get_parent().name = "LexiconGone"
	get_parent().queue_free()


func sorted() -> void:
	_list = Made.list(main.loot, sort)
	if not _list.has(open_):
		open_ = _list[0] if not _list.is_empty() else ""
	_at = 0.0
	_vel = 0.0
	queue_redraw()


func _process(dt: float) -> void:
	if Input.is_action_just_pressed("pause"):
		main.sfx.play("click")
		close()
		return
	_t += dt
	if _ptr.get("how", "") == "scroll":
		_been.append([_t, _at])
		while _t - float(_been[0][0]) > 0.1:
			_been.pop_front()
	# (let go while it moved: it runs on and comes to rest)
	if _ptr.is_empty() and absf(_vel) > 20.0:
		_at = clampf(_at + _vel * dt, 0.0, _most)
		_vel *= pow(0.02, dt)
	queue_redraw()


# --- the finger and the mouse ---

func _input(ev: InputEvent) -> void:
	if ev is InputEventMouseButton:
		if ev.button_index == MOUSE_BUTTON_LEFT:
			if ev.pressed:
				_down(ev.position)
			else:
				_up(ev.position)
		elif ev.pressed and ev.button_index in [MOUSE_BUTTON_WHEEL_UP, MOUSE_BUTTON_WHEEL_DOWN]:
			var d := 48.0 if ev.button_index == MOUSE_BUTTON_WHEEL_DOWN else -48.0
			if _read.has_point(ev.position):
				_text_at = clampf(_text_at + d, 0.0, _read_most)
			else:
				_at = clampf(_at + d, 0.0, _most)
		get_viewport().set_input_as_handled()
	elif ev is InputEventMouseMotion:
		# (under a finger the mouse is put where the finger is, and tells of it late: only the finger's own word counts)
		if main._touch == null or not main._touch.on or ev.device == InputEvent.DEVICE_ID_EMULATION:
			_move(ev.position)
		get_viewport().set_input_as_handled()
	elif ev is InputEventKey:
		get_viewport().set_input_as_handled()


## (pages_anew.gd and the finger's places ask in game pixels)
func press_at(p: Vector2) -> void:
	_down(p * 2.0)
	_up(p * 2.0)


func _down(at: Vector2) -> void:
	_vel = 0.0
	var what = null
	var p := Pages.near(at / 2.0, _hits.map(func(h): return h[0]))
	for h in _hits:
		if h[0].has_point(p):
			what = h[1]
	_ptr = {"from": at, "what": what, "how": "tap", "side": "", "start": 0.0}
	_been = []
	if page == "melds":
		if _most > 0.0 and Rect2(_view.end.x - 4.0, _view.position.y, 30.0, _view.size.y).has_point(at):
			_ptr["how"] = "thumb"
			_thumb(at.y)
		elif _view.has_point(at):
			_ptr["side"] = "list"
			_ptr["start"] = _at
		elif _read.has_point(at):
			_ptr["side"] = "text"
			_ptr["start"] = _text_at


func _move(at: Vector2) -> void:
	if _ptr.is_empty():
		return
	if _ptr["how"] == "thumb":
		_thumb(at.y)
		return
	var d: float = at.y - (_ptr["from"] as Vector2).y
	if _ptr["how"] == "tap" and at.distance_to(_ptr["from"]) > SLIP:
		_ptr["how"] = "scroll"
	if _ptr["how"] != "scroll":
		return
	if _ptr["side"] == "list":
		_at = clampf(float(_ptr["start"]) - d, 0.0, _most)
	elif _ptr["side"] == "text":
		_text_at = clampf(float(_ptr["start"]) - d, 0.0, _read_most)


func _up(to: Vector2) -> void:
	_move(to)
	var p := _ptr
	_ptr = {}
	if p.is_empty():
		return
	# (let go as it moves: as fast as it went over the last tenth of a second; held still before: it stays where it is)
	if p["how"] == "scroll" and p["side"] == "list" and not _been.is_empty() and _t - float(_been[0][0]) > 0.02:
		_vel = clampf((_at - float(_been[0][1])) / (_t - float(_been[0][0])), -4000.0, 4000.0)
	if p["how"] == "tap" and p["what"] != null:
		do(str(p["what"]))


func _thumb(y: float) -> void:
	var h := _thumb_h()
	_at = clampf((y - _view.position.y - h / 2.0) / maxf(1.0, _view.size.y - h) * _most, 0.0, _most)


func _thumb_h() -> float:
	return maxf(40.0, _view.size.y * _view.size.y / (_view.size.y + _most))


func do(what: String) -> void:
	var q := what.split(":")
	main.sfx.play("click")
	match q[0]:
		"close":
			close()
		"page":
			page = q[1]
		"sort":
			sort = q[1]
			sorted()
		"meld":
			open_ = q[1]
			_text_at = 0.0
		"word":
			# (one of a meld's two words: its page)
			lx_sel = q[1]
			lx_tab = _page_of(q[1])
			page = "words"
		"tab":
			# (the first word found there is read)
			lx_tab = int(q[1])
			lx_sel = ""
			for w in _pages()[lx_tab]["words"]:
				if _found(w):
					lx_sel = w
					break
		"cell":
			lx_sel = q[1]
		"side":
			Pages.lex_side = q[1]


# --- what pages_anew.gd asks of the start screen ---

func _found(w: String) -> bool:
	return bool(main.loot.known.get(w, {}).get("found", false))


func _safe() -> Dictionary:
	return main.safe_insets()


func _pointer() -> Vector2:
	if main._touch != null and main._touch.on:
		return Vector2(-1, -1)
	return get_local_mouse_position() / 2.0


func _pages() -> Array:
	return preload("res://scripts/class_words.gd").lex_pages(_found)


func _page_of(w: String) -> int:
	var ps := _pages()
	for i in ps.size():
		if (ps[i]["words"] as Array).has(w):
			return i
	return 0


func _lex_layout() -> Dictionary:
	return Pages.lex_lay(self)


# --- drawn, in the screen's own dots ---

func _hot(r: Rect2) -> bool:
	return r.has_point(_pointer() * 2.0)


func _hit(r: Rect2, what: String) -> void:
	_hits.append([Rect2(r.position / 2.0, r.size / 2.0), what])


func _btn(r: Rect2, label: String, what: String, down := false, n := 0) -> void:
	S.button(self, r, label, down, "slate", not down and _hot(r), n)
	_hit(r, what)


func _draw() -> void:
	S.fit_to(size.y)
	_hits = []
	if page == "words":
		_words()
	else:
		_melds()


## THE HEAD OF BOTH PAGES: LEXICON, the two pages, what is counted, CLOSE. Drawn last: what is scrolled goes under it.
func _head(counted: String, c: Color) -> void:
	var e := Pages._edges(self)
	var y := 10.0 + (S.TALL - 7.0 * S.HEAD) / 2.0
	var x: float = e[0] + S.text(self, Vector2(e[0], y), "LEXICON", S.CYAN, S.HEAD) + S.u(36.0)
	var cw := maxf(S.u(160.0), S.width("CLOSE") + 30.0)
	var wide_: float = e[1] - e[0]
	var tw := (S.u(160.0) if wide_ > 900.0 else S.width("WORDS") + 26.0)
	for q in TABS:
		_btn(Rect2(x, 10.0, tw, S.TALL), q[1], "page:" + q[0], page == q[0], S.LINE)
		x += tw + 6.0
	_btn(Rect2(e[1] - cw, 10.0, cw, S.TALL), "CLOSE", "close", false, S.LINE)
	S.text(self, Vector2(x + 16.0, 10.0 + (S.TALL - S.CAP) / 2.0), counted, c, S.LINE)


func _words() -> void:
	var CW := preload("res://scripts/class_words.gd")
	Pages.lex(self, self)
	_head("WORDS FOUND: %d OF %d" % [CW.lex_found_count(_found), CW.lex_total(_found)], S.DIM)
	var L := _lex_layout()
	for i in L["tabs"].size():
		_hits.append([L["tabs"][i], "tab:%d" % i])
	for c in L["cells"]:
		if _found(c[1]):
			_hits.append([c[0], "cell:" + str(c[1])])
	for q in L["sides"]:
		_hits.append([q[0], "side:" + str(q[1])])


func _melds() -> void:
	draw_rect(Rect2(Vector2.ZERO, size), S.DEEP)
	var e := Pages._edges(self)
	var y := 10.0 + S.TALL + 10.0
	_view = Rect2()
	_read = Rect2()
	_most = 0.0
	if _list.is_empty():
		_none(Rect2(e[0], y, e[1] - e[0], e[2] - y))
		_head("MELDS FOUND: 0", S.TEXT)
		return
	var lw := floorf((e[1] - e[0]) * 0.46)
	# the list: two beside each other where a name has its room
	_view = Rect2(e[0], y + S.TALL + 10.0, lw - 16.0, e[2] - y - S.TALL - 10.0)
	var cols := 2 if _view.size.x >= 460.0 else 1
	var w := floorf((_view.size.x + GAP) / cols) - GAP
	var step := TILE + GAP
	_most = maxf(0.0, ceilf(_list.size() / float(cols)) * step - GAP - _view.size.y)
	_at = clampf(_at, 0.0, _most)
	for i in range(int(_at / step) * cols, _list.size()):
		var r := Rect2(_view.position.x + (i % cols) * (w + GAP), roundf(_view.position.y + floorf(i / float(cols)) * step - _at), w, TILE)
		if r.position.y >= _view.end.y:
			break
		_tile(r, _list[i])
	# (what runs on past the list's top and foot is covered again)
	for r in [Rect2(0, 0, e[0] + lw, _view.position.y), Rect2(0, _view.end.y, e[0] + lw, size.y - _view.end.y)]:
		draw_rect(r, S.DEEP)
		S.tell("cover", self, r)
	if _most > 0.0:
		var h := _thumb_h()
		draw_rect(Rect2(_view.end.x + 6.0, _view.position.y, 8, _view.size.y), S.INK)
		S.cut(self, Rect2(_view.end.x + 6.0, _view.position.y + (_view.size.y - h) * _at / _most, 8, h), S.CYAN if _ptr.get("how", "") == "thumb" else S.LIT, 2.0)
	# how it is sorted
	var sx: float = e[0] + S.text(self, Vector2(e[0], y + (S.TALL - S.CAP) / 2.0), "SORT BY", S.DIM) + 14.0
	var sw := minf(S.u(200.0), floorf((e[0] + lw - 2.0 - sx - 6.0) / 2.0))
	for q in SORTS:
		_btn(Rect2(sx, y, sw, S.TALL), q, "sort:" + q, sort == q, S.LINE)
		sx += sw + 6.0
	_meld(Rect2(e[0] + lw + 10.0, y, e[1] - e[0] - lw - 10.0, e[2] - y), open_)
	_head("MELDS FOUND: %d" % _list.size(), S.TEXT)


func _tile(r: Rect2, w: String) -> void:
	var on_: bool = w == open_
	var d := S.slab(self, r, on_, "slate", _view.has_point(_pointer() * 2.0) and _hot(r))
	var y := S.face(r, on_).get_center().y
	S.stone(self, Vector2(r.position.x + 32.0, y), w, 48.0)
	S.text(self, Vector2(r.position.x + 64.0, y - S.CAP / 2.0), str(Words.word(w)["name"]).to_upper(), S.CYAN if on_ else tone(w))
	var seen := r.intersection(_view)
	if seen.size.y > 12.0:
		_hit(seen, "meld:" + w)


## A word's own colour, made lighter where it would be too dark to read on a slab (Vast, Surging and the melds made with them).
func tone(w: String) -> Color:
	var c: Color = main.loot.word_color(w)
	while c.get_luminance() < 0.42:
		c = c.lerp(Color.WHITE, 0.08)
	return c


## What a meld does: [[where, what], ...], in the card's own words (words.json and its fellows).
static func says(w: String) -> Array:
	var wd: Dictionary = Words.word(w)
	var pg: Dictionary = Words.data()["page"].get(w, {})
	var gear: Array = (pg.get("gear", []) as Array).duplicate()
	if str(pg.get("note", "")) != "":
		gear.append(pg["note"])
	return [["IN FRONT OF AN ATTACK", str(wd["frontText"])], ["BEHIND AN ATTACK", str(wd["behindText"])], ["IN GEAR", "\n".join(gear)]].filter(func(q): return q[1] != "")


## ONE MELD READ: its rune, its name, what it grows with, its two words as buttons, and all it does.
func _meld(r: Rect2, w: String) -> void:
	S.panel(self, r)
	var wd: Dictionary = Words.word(w)
	var x := r.position.x + 16.0
	var z := 96.0
	S.stone(self, Vector2(x + z / 2.0, r.position.y + 14.0 + z / 2.0), w, z)
	var tx := x + z + 18.0
	var name_ := str(wd["name"]).to_upper()
	S.text(self, Vector2(tx, r.position.y + 14.0), name_, tone(w), S.fit(name_, r.end.x - 40.0 - tx, [S.HEAD, S.LINE]))
	var grows: String = ATTR.get(str(wd.get("attr", "")), "")
	var of: Array = Words.parts_of(w)
	var names: Array = of.map(func(p): return str(Words.word(p)["name"]).to_upper())
	var ws: Array = names.map(func(s): return 72.0 + S.width(s))
	var all: float = float(ws[0]) + float(ws[1]) + 34.0
	# (the two words beside the rune where they have their room there, else under it)
	var beside: bool = tx + all <= r.end.x - 14.0
	S.text(self, Vector2(tx, r.position.y + 14.0 + 7.0 * S.HEAD + 7.0), grows, S.DIM, S.LINE)
	var y := r.position.y + (14.0 + 7.0 * S.HEAD + 7.0 + S.CAP + 9.0 if beside else 12.0 + z + 8.0)
	var px := tx if beside else x
	for i in 2:
		if i == 1:
			S.plus(self, Vector2(px + 17.0, y + TILE / 2.0), S.DIM, S.LINE == 2)
			px += 34.0
		var br := Rect2(px, y, ws[i], TILE)
		S.slab(self, br, false, "slate", _hot(br))
		var fy := S.face(br).get_center().y
		S.stone(self, Vector2(px + 32.0, fy), of[i], 48.0)
		S.text(self, Vector2(px + 62.0, fy - S.CAP / 2.0), names[i], tone(of[i]))
		_hit(br, "word:" + str(of[i]))
		px += float(ws[i])
	y += TILE + 16.0
	# what it does; more than the panel holds scrolls under the finger
	var rows: Array = []
	var ly := 0.0
	for q in says(w):
		rows.append([ly, q[0], S.DIM])
		ly += S.STEP + 2.0
		for l in S.wrap(q[1], r.size.x - 44.0):
			rows.append([ly, l, S.TEXT])
			ly += S.STEP
		ly += 12.0
	ly -= 12.0 + S.STEP - S.CAP
	_read = Rect2(r.position.x + 2.0, y, r.size.x - 4.0, r.end.y - 12.0 - y)
	_read_most = maxf(0.0, ly - _read.size.y)
	_text_at = clampf(_text_at, 0.0, _read_most)
	for q in rows:
		var at: float = y + float(q[0]) - _text_at
		# (a line half out of it is not drawn)
		if at >= y - 1.0 and at + S.CAP <= _read.end.y + 1.0:
			S.text(self, Vector2(x + 2.0, at), q[1], q[2])
	if _read_most > 0.0:
		var h := maxf(30.0, _read.size.y * _read.size.y / ly)
		draw_rect(Rect2(r.end.x - 11.0, y, 5, _read.size.y), S.INK)
		draw_rect(Rect2(r.end.x - 11.0, y + (_read.size.y - h) * _text_at / _read_most, 5, h), S.LIT)


## No meld made yet: how one is.
func _none(r: Rect2) -> void:
	S.panel(self, r)
	var ls: Array = ["NO MELDS FOUND YET", ""]
	ls.append_array(S.wrap_even("The wordsmith in town melds two words into a single meld. First beat the boss of floor 3 and bring the MELDSTONE to the wordsmith. Every meld any of your heroes makes stays in the Lexicon.", minf(r.size.x - 80.0, 720.0)))
	var y := r.get_center().y - ls.size() * (S.STEP + 2.0) / 2.0
	for i in ls.size():
		S.text(self, Vector2(r.get_center().x, y), ls[i], S.TEXT if i == 0 else S.DIM, S.HEAD if i == 0 else S.LINE, "c")
		y += S.STEP + 2.0 + (6.0 if i == 0 else 0.0)
