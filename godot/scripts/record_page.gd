## THE RECORD STONE'S PAGE (28 Dec 2026: “I want each hero to have a best personal depth”; “Daily level would also have a leaderboard.  And within that
## leaderboard, if you haven't done the level, there's a button that takes you to it”): what the stone in the town's alcove opens (daily/day_stone.gd), the
## game held behind it. Two tabs:
##   MY HEROES    the twelve heroes, the deepest floor beaten with each (main.gd `deepest`), deepest first, in two columns of six; the hero in play lit in cyan; a new
##                best marked once (main.gd `deepest_new`)
##   DAILY FLOOR  today's floor and the hero it is played with; not beaten yet: PLAY TODAY'S FLOOR, which opens the day's panel (daily/daily_panel.gd); done: when the next
##                one comes. Beside it the player's own results: today's time, the best time, the last ten days as the stone wears them.
## `place` draws one line of a list from what it is told: name, hero's head, a number and what it is of, a rank if there is one: other players' lines as well. At
## the right of the line under the tabs stands, on both tabs, the switch between whose records are shown (`switch_room`): MINE, FRIENDS, WORLD. OFF with
## records/world_list.gd ON, which has the lists and says what is missing: then the player's own are shown, and one line says it.
##   FRIENDS  a friend to a line, deepest first: the hero's head, the friend's name, the hero, the whole names of the hero's three attacks, the floor; the daily floor: times
##   WORLD    the deepest six, and beside them the six round the player's own place, with how many there are; the daily floor: the fastest three and the three round the player
## The page stands in the tree under the daily panel's own name, `DailyPanel`, and answers as that does (`_hits` in game pixels, `press_at`, `close`, `at_end`): the back
## button, the finger's places, the map and the lessons know it by that.
extends Control

const S := preload("res://scripts/slate.gd")
const Pages := preload("res://scripts/pages_anew.gd")
const Daily := preload("res://scripts/daily/daily.gd")
const DailyPanel := preload("res://scripts/daily/daily_panel.gd")
const BakedHero := preload("res://scripts/baked_hero.gd")
const Ink := preload("res://scripts/ink.gd")
const Words := preload("res://scripts/words.gd")
const Six := preload("res://scripts/heroes/six.gd")
const SixCards := preload("res://scripts/heroes/six_cards.gd")
const WorldList := preload("res://scripts/records/world_list.gd")
const AttackNames := preload("res://scripts/attack_names.gd")
## (the twelve as the hero cards have them, side by side: check_record_stone.gd bakes the strip)
const HEADS := "res://assets/menus/heads"
const TABS := [["heroes", "MY HEROES"], ["daily", "DAILY FLOOR"]]
const GAP := 14.0
## (eight game pixels between the hero and the button)
const CLEAR := 16.0

static var _heads := {}
static var _strip: Texture2D

var main
var tab := "heroes"
## whose records: mine, friends, world; and the friend at the top of the friends' list, how many are under it
var whose := "mine"
var from := 0
var _under := 0
var _drag := Vector2.INF
var _drag_from := 0
var at_end := false
var _hits: Array = []
var _t := 0.0
var _hidden: Array = []
var _was_paused := false
## (the heroes whose best is new since the page was last open)
var _new := {}
## the day's hero as the hero cards have that hero: `figure`
var _fig := {}
var _fig_of := ""
var _seals: Texture2D
var _seal_at := {}


static func open(m) -> Control:
	var layer := CanvasLayer.new()
	layer.layer = 55
	layer.name = "DailyPanel"
	var p = load("res://scripts/record_page.gd").new()
	p.main = m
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
	for c in [main._hud, main._mini]:
		if c != null and c.visible:
			c.visible = false
			_hidden.append(c)
	var s: Dictionary = main.safe_insets()
	offset_left = s["l"] * 2.0
	offset_right = -s["r"] * 2.0
	offset_bottom = -s["b"] * 2.0
	_heads_up()
	_new = main.deepest_new.duplicate()
	if not _new.is_empty():
		main.deepest_new.clear()
		main.save_now()


static func _heads_up() -> void:
	if _heads.is_empty():
		_heads = JSON.parse_string(FileAccess.get_file_as_string(HEADS + ".json"))
		_strip = load(HEADS + ".png")


func close() -> void:
	for c in _hidden:
		if is_instance_valid(c):
			c.visible = true
	if not _was_paused:
		get_tree().paused = false
		main._drop_held_clicks()
	# (the name is free at once for the day's panel)
	get_parent().name = "RecordPageGone"
	get_parent().queue_free()


func _process(dt: float) -> void:
	_t += dt
	if Input.is_action_just_pressed("pause"):
		close()
		return
	queue_redraw()


func _input(ev: InputEvent) -> void:
	if ev is InputEventMouseButton and ev.button_index == MOUSE_BUTTON_LEFT:
		_drag = ev.position if ev.pressed and _under > 0 else Vector2.INF
		_drag_from = from
		if ev.pressed:
			press_at((ev.position - position) / 2.0)
		get_viewport().set_input_as_handled()
	elif ev is InputEventMouseMotion and _drag != Vector2.INF:
		from = clampi(_drag_from + roundi((_drag.y - ev.position.y) / 80.0), 0, _under)
	elif ev is InputEventKey:
		get_viewport().set_input_as_handled()


func press_at(p: Vector2) -> void:
	p = Pages.near(p, _hits.map(func(h): return h[0]))
	for h in _hits:
		if h[0].has_point(p):
			do(h[1])
			return


func do(what: String) -> void:
	main.sfx.play("click")
	match what:
		"close":
			close()
		"play":
			var m = main
			close()
			DailyPanel.open(m, Daily.shown())
		"mine", "friends", "world":
			whose = what
			from = 0
			if what != "mine":
				WorldList.ask(tab, what)
		"connect":
			WorldList.connect_up(tab, whose)
		_:
			tab = what
			from = 0
			if whose != "mine":
				WorldList.ask(tab, whose)


# --- what is shown ---

## The twelve, deepest first, those with nothing yet last, else as the hero cards have them: [{cls, name, n}].
func heroes() -> Array:
	var ids: Array = _heads["at"].keys()
	ids.sort_custom(func(a, b): return int(_heads["at"][a]) < int(_heads["at"][b]))
	var seat := {}
	for i in ids.size():
		seat[ids[i]] = i
	var out: Array = ids.map(func(c): return {"cls": c, "name": str(Words.data()["classes"][c]["name"]).to_upper(), "n": int(main.deepest.get(c, 0))})
	out.sort_custom(func(a, b): return a["n"] > b["n"] or a["n"] == b["n"] and seat[a["cls"]] < seat[b["cls"]])
	return out


## A time with its units: "7 MIN 31 S", "1 H 4 MIN 9 S".
static func time_of(ms: float) -> String:
	var s := floori(ms / 1000.0 + 0.0001)
	if s >= 3600:
		return "%d H %d MIN %d S" % [s / 3600, s / 60 % 60, s % 60]
	return "%d MIN %d S" % [s / 60, s % 60]


## The fastest of the player's daily floors, in thousandths of a second; -1: none beaten yet.
static func best_time() -> int:
	var best := -1
	for r in Daily.book()["days"].values():
		if r is Dictionary and r.get("home", false) and r.has("ms") and (best < 0 or int(r["ms"]) < best):
			best = int(r["ms"])
	return best


# --- drawn, in the screen's own dots ---

func _hot(r: Rect2) -> bool:
	return r.has_point(get_viewport().get_mouse_position() - position) if main._touch == null or not main._touch.on else false


func _btn(r: Rect2, label: String, what: String, down := false, kind := "slate", n := 0) -> void:
	S.button(self, r, label, down, kind, not down and _hot(r), n)
	_hits.append([Rect2(r.position / 2.0, r.size / 2.0), what])


## Where the page's things lie.
func lay() -> Dictionary:
	S.fit_to(get_viewport_rect().size.y)
	var x0 := 24.0 if offset_left < 20.0 else 8.0
	var x1 := size.x - (24.0 if offset_right > -20.0 else 8.0)
	var y1 := 10.0 + S.TALL + 10.0
	var y2 := y1 + S.TALL + 8.0
	var w := floorf((x1 - x0 - GAP) / 2.0)
	var end := size.y - 12.0
	return {"x0": x0, "x1": x1, "head": y1, "top": y2, "end": end, "w": w, "left": Rect2(x0, y2, w, end - y2), "right": Rect2(x1 - w, y2, w, end - y2)}


## The place kept free for the switch between whose records are shown: at the right of the line under the tabs.
func switch_room(L: Dictionary) -> Rect2:
	var w := S.u(520.0)
	return Rect2(float(L["x1"]) - w, L["head"], w, S.TALL)


func _draw() -> void:
	_hits = []
	draw_rect(Rect2(-offset_left, 0, size.x + offset_left - offset_right, size.y - offset_bottom), S.NIGHT)
	var L := lay()
	var x: float = L["x0"]
	x += S.text(self, Vector2(x, 10.0 + (S.TALL - 7.0 * S.HEAD) / 2.0), "RECORD STONE", S.CYAN, S.HEAD) + S.u(40.0)
	for t in TABS:
		# (with other players' lists the first tab is not of his heroes alone)
		var q: Array = ["heroes", "DEEPEST FLOOR"] if WorldList.ON and t[0] == "heroes" else t
		var w := S.width(q[1]) + S.u(56.0)
		_btn(Rect2(x, 10.0, w, S.TALL), q[1], q[0], tab == q[0], "slate", S.LINE)
		x += w + 8.0
	var cw := maxf(S.u(160.0), S.width("CLOSE") + 30.0)
	_btn(Rect2(float(L["x1"]) - cw, 10.0, cw, S.TALL), "CLOSE", "close", false, "slate", S.LINE)
	_under = 0
	# (whose list is shown: the one asked for once it is there, else the player's own, and a line that says why)
	var got: Dictionary = WorldList.list(tab, whose) if WorldList.ON and whose != "mine" else {}
	var there: bool = got.get("state", "") == "there"
	if WorldList.ON:
		_switch(L, whose if there else "mine")
	if got.get("state", "") not in ["", "there"]:
		_missing(L, got)
	elif tab == "heroes":
		_heading(L, "DEEPEST FLOOR BEATEN")
	else:
		_heading(L, "TODAY'S DAILY FLOOR")
	if tab == "heroes":
		match whose if there else "mine":
			"friends": _draw_friends(L, got)
			"world": _draw_world(L, got)
			_: _draw_heroes(L)
	else:
		_draw_today(L["left"])
		if there:
			_draw_times(L["right"], got)
		else:
			_draw_results(L["right"])


## MINE, FRIENDS, WORLD.
func _switch(L: Dictionary, on: String) -> void:
	var r := switch_room(L)
	var w := floorf((r.size.x - 16.0) / 3.0)
	for i in 3:
		var q: String = ["mine", "friends", "world"][i]
		_btn(Rect2(r.end.x - (3 - i) * w - (2 - i) * 8.0, r.position.y, w, r.size.y), q.to_upper(), q, on == q, "slate", S.LINE)


## The list asked for is not there: what is missing, in one line, and the button that mends it if one can.
func _missing(L: Dictionary, got: Dictionary) -> void:
	var x: float = L["x0"]
	var room := switch_room(L).position.x - x - 12.0
	if got.get("button", "") != "":
		var w := S.width(got["button"]) + S.u(56.0)
		_btn(Rect2(x, L["head"], w, S.TALL), got["button"], "connect", false, "pink", S.LINE)
		x += w + 12.0
		room -= w + 12.0
	var ls := S.wrap_even(got["says"], room, S.LINE)
	var y := float(L["head"]) + roundf((S.TALL - ls.size() * S.STEP + S.STEP - S.CAP) / 2.0)
	for l in ls:
		S.text(self, Vector2(x, y), l, S.TEXT, S.LINE)
		y += S.STEP


func _heading(L: Dictionary, s: String) -> void:
	S.text(self, Vector2(L["x0"], float(L["head"]) + (S.TALL - 7.0 * S.HEAD) / 2.0), s, S.TEXT, S.HEAD)


func _draw_heroes(L: Dictionary) -> void:
	var list := heroes()
	var rows := ceili(list.size() / 2.0)
	var gap := 6.0
	var h := minf(floorf((float(L["end"]) - float(L["top"]) + gap) / rows) - gap, 96.0)
	for i in list.size():
		var e: Dictionary = list[i]
		var col: Rect2 = L["left"] if i < rows else L["right"]
		var is_new: bool = _new.has(e["cls"]) and e["n"] > 0
		place(Rect2(col.position.x, col.position.y + (i % rows) * (h + gap), col.size.x, h),
			{"name": e["name"], "cls": e["cls"], "unit": "FLOOR" if e["n"] > 0 else "", "value": str(e["n"]) if e["n"] > 0 else "-", "lit": main.hero != null and str(main.hero.cls) == e["cls"],
			"tag": "NEW BEST" if is_new else "", "none": e["n"] <= 0})


## The friends, the player among them, as many as go on the page; more of them, and the list is drawn up and down by a finger. Long names of attacks make a line of it higher.
func _draw_friends(L: Dictionary, got: Dictionary) -> void:
	var list: Array = got["rows"]
	var high := float(L["end"]) - float(L["top"])
	var w := float(L["x1"]) - float(L["x0"]) - 14.0
	var least := minf(floorf((high + 6.0) / 5.0) - 6.0, 96.0)
	var wide := S.width(count(list.size()))
	var rows: Array = []
	var hs: Array = []
	for e in list:
		var q := _line_of(e, count(list.size()))
		q["lines"] = []
		for a in q["attacks"]:
			q["lines"].append_array(_wrapped(title(a), w - TITLES - wide - S.width("FLOOR 000") - 60.0))
		rows.append(q)
		hs.append(maxf(least, q["lines"].size() * S.STEP + 18.0))
	# (how far it can be drawn: till the last one's foot is on the page)
	var sum := 0.0
	_under = 0
	for i in range(list.size() - 1, -1, -1):
		sum += hs[i] + 6.0
		if sum - 6.0 > high:
			_under = mini(i + 1, list.size() - 1)
			break
	from = mini(from, _under)
	if _under > 0:
		var bar := Rect2(float(L["x1"]) - 6.0, L["top"], 6.0, high)
		draw_rect(bar, S.INK)
		var long := roundf(high * (list.size() - _under) / list.size())
		draw_rect(Rect2(bar.position.x, bar.position.y + roundf((high - long) * from / _under), 6.0, long), S.LIT2)
	var y := float(L["top"])
	for i in range(from, list.size()):
		if y + hs[i] > float(L["end"]) + 1.0:
			break
		place(Rect2(L["x0"], y, w, hs[i]), rows[i])
		y += hs[i] + 6.0


## (from a line's left edge, its place's number apart, to the names of the attacks)
const TITLES := 272.0


## The pieces of a name in lines no wider than `w`, those after the first set in.
func _wrapped(ps: Array, w: float) -> Array:
	var out: Array = [[0.0, []]]
	for i in ps.size():
		var with: Array = out[-1][1] + [ps[i]]
		# (OF and AND go with the word after them)
		var ahead: Array = with + [ps[i + 1]] if i + 1 < ps.size() and ps[i][0] in ["OF", "AND"] else with
		if not out[-1][1].is_empty() and out[-1][0] + S.pieces(null, Vector2.ZERO, ahead) > w:
			out.append([24.0, [ps[i]]])
		else:
			out[-1][1] = with
	return out


## The six deepest in the world; beside them those round the player's own place.
func _draw_world(L: Dictionary, got: Dictionary) -> void:
	_column(L["left"], "DEEPEST IN THE WORLD", got["top"], 6)
	_column(L["right"], "YOUR PLACE: %s OF %s" % [count(got["me"]), count(got["all"])] if int(got["me"]) > 0 else "NO PLACE YET: YOU HAVE BEATEN NO FLOOR", got["near"], 6)


## Today's times: the friends', or the fastest three in the world and the three round the player's own place.
func _draw_times(r: Rect2, got: Dictionary) -> void:
	if whose == "friends":
		_column(r, "FASTEST FRIENDS TODAY", got["rows"], 6)
		return
	var half := floorf((r.size.y - 12.0) / 2.0)
	_column(Rect2(r.position, Vector2(r.size.x, half)), "FASTEST IN THE WORLD TODAY", got["top"], 3)
	_column(Rect2(r.position.x, r.end.y - half, r.size.x, half), "YOUR PLACE: %s OF %s" % [count(got["me"]), count(got["all"])] if int(got["me"]) > 0 else "NO PLACE YET: TODAY'S FLOOR IS NOT BEATEN", got["near"], 3)


## A column of `rows` lines under its name.
func _column(r: Rect2, called: String, list: Array, rows: int) -> void:
	S.text(self, r.position + Vector2(2.0, 2.0), called, S.DIM, S.LINE)
	var y := r.position.y + S.CAP + 10.0
	var h := minf(floorf((r.end.y - y + 6.0) / rows) - 6.0, 96.0)
	var most := ""
	for e in list:
		most = count(e["rank"]) if count(e["rank"]).length() > most.length() else most
	for i in mini(rows, list.size()):
		place(Rect2(r.position.x, y + i * (h + 6.0), r.size.x, h), _line_of(list[i], most))


## What `place` is told of another player's record `e` (records/world_list.gd): its place no wider than `widest` is.
func _line_of(e: Dictionary, widest: String) -> Dictionary:
	var out := {"name": e["name"], "cls": e["cls"], "rank": e["rank"], "widest": widest, "lit": e.get("me", false), "under": str(Words.data()["classes"][e["cls"]]["name"]).to_upper(), "attacks": e.get("attacks", [])}
	if e.has("ms"):
		out.merge({"value": time_of(float(e["ms"])), "unit": "", "size": S.HEAD, "under": "", "cls": ""}, true)
	else:
		out.merge({"value": str(int(e["floor"])), "unit": "FLOOR"})
	return out


## A number with its thousands apart: 51,870.
static func count(n: int) -> String:
	var s := str(n)
	for i in range(s.length() - 3, 0, -3):
		s = s.insert(i, ",")
	return s


## The whole name of an attack with its words, each in its colour, as the bar writes it: [name, words in front, words behind].
func title(a: Array) -> Array:
	var out: Array = []
	var colors: Dictionary = main._hud._data["word_color"]
	# (the dark ones lighter, to be read on the page's dark)
	var of_word := func(w: String) -> Color:
		var c := Color(colors.get(w, S.TEXT))
		for i in 8:
			if c.get_luminance() >= 0.45:
				break
			c = c.lerp(Color.WHITE, 0.12)
		return c
	for w in AttackNames.in_order(a[1]):
		out.append([AttackNames.front(w, a[0]).to_upper(), of_word.call(w)])
	out.append([str(a[0]).to_upper(), S.TEXT])
	var of := "OF"
	for w in a[2]:
		if w != null:
			out.append([of, S.DIM])
			out.append([str(Words.word(w)["behind"]).trim_prefix("of ").to_upper(), of_word.call(w)])
			of = "AND"
	return out


## ONE LINE OF A LIST of records: {name, cls: whose head; value, unit: the number and what is counted, at the right, `size` its letters; rank: in the list, 0 none, `widest` the widest
## in the list; lit; tag: a word under the name; under: the same, quiet; lines: the attacks' names, as `_wrapped` gives them; cls "": no head; none: nothing reached yet}.
func place(r: Rect2, e: Dictionary) -> void:
	var lit: bool = e.get("lit", false)
	S.cut(self, r, S.CYAN if lit else S.EDGE, 6.0)
	S.cut(self, r.grow(-2.0), S.SUNK if lit else S.INK, 5.0)
	S.tell("panel", self, r)
	var x := r.position.x + 6.0
	if int(e.get("rank", 0)) > 0:
		var rw := S.width(e.get("widest", "0000"))
		S.text(self, Vector2(x + rw, r.get_center().y - S.CAP / 2.0), count(e["rank"]), S.CYAN if lit else S.DIM, S.LINE, "r")
		x += rw + 12.0
	var tile := Vector2(_heads["w"], _heads["h"])
	var wh := minf(r.size.y - 8.0, tile.y + 16.0)
	var win := Rect2(x, r.position.y + floorf((r.size.y - wh) / 2.0), tile.x, wh)
	if e["cls"] != "":
		S.cut(self, win, Color("#1d4a6c") if lit else Color("#1b1c52"), 4.0)
		head(win, e["cls"], 0.45 if e.get("none", false) else 1.0)
		x = win.end.x + 14.0
	var c: Color = S.CYAN if lit else (S.DIM if e.get("none", false) else S.TEXT)
	var tag := str(e.get("tag", ""))
	var y := r.get_center().y - S.CAP / 2.0
	if tag != "":
		y -= S.CAP / 2.0 + 4.0
		S.text(self, Vector2(x, y + S.CAP + 8.0), tag, S.GOLD, S.LINE)
	elif e.get("under", "") != "":
		y -= S.CAP / 2.0 + 4.0
		S.text(self, Vector2(x, y + S.CAP + 8.0), e["under"], S.DIM, S.LINE)
	S.text(self, Vector2(x, y), e["name"], c, S.LINE)
	var lines: Array = e.get("lines", [])
	var ty := r.get_center().y - (lines.size() * S.STEP - S.STEP + S.CAP) / 2.0
	for i in lines.size():
		S.pieces(self, Vector2(r.position.x + S.width(e.get("widest", "")) + TITLES + lines[i][0], ty + i * S.STEP), lines[i][1], S.LINE)
	var x1 := r.end.x - 18.0
	var size_: int = e.get("size", S.BIG)
	var big: float = 7.0 * size_
	x1 -= S.text(self, Vector2(x1, r.get_center().y - big / 2.0), e["value"], c if lit or e.get("none", false) else Color.WHITE, size_, "r")
	if str(e.get("unit", "")) != "":
		S.text(self, Vector2(x1 - 12.0, r.get_center().y + big / 2.0 - S.CAP), e["unit"], S.CYAN if lit else S.DIM, S.LINE, "r")


## Hero `c`'s head and shoulders in the window `r`, whole dots, their foot on its lower edge.
func head(r: Rect2, c: String, a := 1.0) -> void:
	if not _heads["at"].has(c):
		return
	var h := minf(r.size.y, _heads["h"])
	draw_texture_rect_region(_strip, Rect2(r.position.x, r.end.y - h, _heads["w"], h), Rect2(_heads["at"][c], 0, _heads["w"], h), Color(1, 1, 1, a))


func _box(r: Rect2) -> void:
	S.cut(self, r, S.EDGE, 6.0)
	S.cut(self, r.grow(-2.0), S.INK, 5.0)
	S.tell("panel", self, r)


func _lines(at: Vector2, s: String, w: float, c: Color, n: int, align := "l") -> float:
	for l in S.wrap(s, w, n):
		S.text(self, at, l, c, n, align)
		at.y += 7.0 * n + 6.0
	return at.y


# --- the daily floor ---

func _draw_today(r: Rect2) -> void:
	_box(r)
	var n := Daily.shown()
	var e := Daily.entry(n)
	if e.is_empty():
		return
	var state := Daily.state(n)
	var w := r.size.x - 32.0
	var mid := r.get_center().x
	var y := _lines(Vector2(mid, r.position.y + 12.0), str(e["name"]).to_upper(), w, Color.WHITE, S.HEAD, "c") + 1.0
	var who := ["PLAYED WITH THE %s" % Daily.hero_name(e).to_upper(), "HERO LEVEL %d" % int(e["level"])]
	for l in ([", ".join(who)] if S.width(", ".join(who)) <= w else who):
		y = _lines(Vector2(mid, y), l, w, S.DIM, S.LINE, "c")
	# (the one thing to do, at the foot; the hero as large as fits between)
	#  (the hero stands clear of the button, in the same place on a day without one)
	var bh := S.THUMB
	var foot := r.end.y - 9.0 - bh
	_draw_hero(str(e["cls"]), Rect2(r.position.x + 16.0, y - 4.0, w, foot - CLEAR - y + 4.0))
	if state == "done":
		var s := "NEXT DAILY FLOOR IN %s" % Daily.till_next().to_upper()
		var ls := S.wrap_even(s, w, S.LINE)
		var top := foot + roundf((bh - ls.size() * S.STEP + 5.0) / 2.0)
		for i in ls.size():
			S.text(self, Vector2(mid, top + i * S.STEP), ls[i], S.CYAN, S.LINE, "c")
	else:
		var label := "PLAY TODAY'S FLOOR" if state == "open" else "CARRY ON WITH TODAY'S FLOOR"
		var bw := minf(w, maxf(S.width(label) + 60.0, S.u(460.0)))
		_btn(Rect2(roundf(mid - bw / 2.0), foot, bw, bh), label, "play", false, "pink", S.LINE)


## Hero `c` as the hero cards have that hero standing (class_cards.gd): the pictures, and how many of them a second.
static func figure(c: String) -> Dictionary:
	# (THE HEROES FIRST: first/first.gd)
	var first = preload("res://scripts/first/first.gd").stands(c)
	if first != null:
		return {"art": first, "fps": 30.0}
	if Six.is_six(c):
		var a = SixCards.art(c)
		return {"art": a, "fps": float(a.lists.get("stand", {"fps": 30.0})["fps"]) if "lists" in a else 30.0}
	var g: String = "demon-card" if c == "demon" else ("ranger_anew-card" if c == "ranger" and preload("res://scripts/hero.gd").RANGER_ANEW else "cards")
	var clips: Dictionary = JSON.parse_string(Ink.words("res://assets/heroes/clips.json"))
	return {"art": BakedHero.new("res://assets/heroes", g, "card", c), "fps": float(preload("res://scripts/heroes/demon.gd").CARD["idleFps"] if c == "demon" else clips[c]["card"]["idleFps"])}


## Where each hero's two feet stand, from the figure's own place: [the middle between them, across and down, how far the shadow under both reaches], in the figure's game pixels.
const FEET := {"warrior": [1.7, 1.0, 11.0], "cannoneer": [2.0, 1.7, 12.5], "brawler": [1.3, 2.0, 11.0], "gladiator": [1.0, 1.5, 11.0], "ranger": [2.0, 1.5, 10.0], "assassin": [0.8, 2.5, 9.0],
	"tinkerer": [1.5, 1.2, 10.5], "spellslinger": [2.5, 1.5, 11.0], "mage": [0.6, 1.8, 9.0], "necromancer": [-3.0, 3.0, 16.0], "demon": [4.5, 0.6, 13.0], "cleric": [1.0, 3.0, 12.0]}


## The day's hero in `r`, as large as goes in, nothing of figure or shadow lower than its foot.
func _draw_hero(c: String, r: Rect2) -> void:
	if _fig_of != c:
		_fig_of = c
		_fig = figure(c)
	var art = _fig["art"]
	var f: Dictionary = art.frame(0, 0, int(_t * float(_fig["fps"])) % art.count(0, 0))
	var p: Dictionary = f["part"]
	var tex: AtlasTexture = f["tex"]
	var feet: Array = FEET.get(c, [0.0, 1.0, 11.0])
	var ry := float(feet[2]) * 0.4
	var under := maxf(float(p["h"]) - float(p["ay"]), float(feet[1]) + ry)
	# (dots to one of the figure's game pixels, two dots of the painting: whole dots)
	# (one size for every hero on one screen: the larger on a tablet's)
	var k := 8.0 if size.y >= 800.0 else 6.0
	while k > 2.0 and (float(p["ay"]) + under) * k > r.size.y:
		k -= 2.0
	var at := Vector2(roundf(r.get_center().x - float(feet[0]) * k), floorf(r.end.y - under * k))
	var mid := at + Vector2(float(feet[0]), float(feet[1])) * k
	var rows := int(ry * k / 2.0)
	for i in range(-rows, rows + 1):
		var half := float(feet[2]) * k * sqrt(maxf(0.0, 1.0 - pow(i / (rows + 0.5), 2.0)))
		draw_rect(Rect2(roundf(mid.x - half), floorf(mid.y) + i * 2.0, roundf(half * 2.0), 2.0), Color(0.16, 0.86, 0.94, 0.16))
	Ink.among(self, tex, &"daily")
	var q := Rect2((at - Vector2(float(p["ax"]), float(p["ay"])) * k).round(), Vector2(float(p["w"]), float(p["h"])) * k)
	draw_texture_rect_region(tex.atlas, q, tex.region)
	S.tell("hero", self, Rect2(q.position.x, q.position.y, q.size.x, maxf(q.end.y, mid.y + ry * k) - q.position.y))


func _seal(mid: Vector2, clean: bool, k: float) -> void:
	if _seals == null:
		_seal_at = JSON.parse_string(FileAccess.get_file_as_string("res://assets/daily/pics.json"))["pics"]
		_seals = load("res://assets/daily/pics.png")
	var p: Array = _seal_at["clean" if clean else "seal"]
	var z := Vector2(p[2], p[3]) * k
	draw_texture_rect_region(_seals, Rect2((mid - z / 2.0).round(), z), Rect2(p[0], p[1], p[2], p[3]))


func _draw_results(r: Rect2) -> void:
	_box(r)
	var n := Daily.shown()
	var done := Daily.state(n) == "done"
	var t := Daily.result(n)
	var x := r.position.x + 18.0
	var w := r.size.x - 36.0
	var y := r.position.y + 20.0
	S.text(self, Vector2(x, y), "TODAY'S TIME", S.DIM, S.LINE)
	y += S.STEP + 3.0
	var more := ""
	var said := "NOT PLAYED YET"
	if Daily.state(n) == "half":
		said = "NOT FINISHED YET"
	elif done and t.get("home", false):
		said = time_of(float(t["ms"]))
		more = "" if t.get("clean", false) else "%d MIN OF THIS TIME ADDED FOR DYING ONCE" % int(Daily.RISE_ADDS / 60.0)
	elif done:
		said = "FLOOR NOT BEATEN"
		more = "THE DAILY FLOOR CHANGED DURING THE RUN" if t.get("late", false) else "THE %s DIED AFTER %s" % [Daily.hero_name(Daily.entry(n)).to_upper(), time_of(float(t.get("ms", 0)))]
	S.text(self, Vector2(x, y), said, S.CYAN if done and t.get("home", false) else S.TEXT, S.HEAD)
	y += 7.0 * S.HEAD + 9.0
	if more != "":
		y = _lines(Vector2(x, y), more, w, S.DIM, S.LINE)
	y += 16.0
	S.text(self, Vector2(x, y), "BEST TIME IN ANY DAILY FLOOR", S.DIM, S.LINE)
	y += S.STEP + 3.0
	var best := best_time()
	S.text(self, Vector2(x, y), time_of(best) if best >= 0 else "NO FLOOR BEATEN YET", S.TEXT, S.HEAD)
	y += 7.0 * S.HEAD + 32.0
	S.text(self, Vector2(x, y), "THE LAST TEN DAYS", S.DIM, S.LINE)
	y += S.STEP + 5.0
	var ten := Daily.seals(10)
	var pitch := floorf((w + 6.0) / 10.0)
	var z := minf(pitch - 6.0, 56.0)
	for i in 10:
		var q := Rect2(x + i * pitch, y, z, z)
		S.slot(self, q, S.CYAN if i == 9 else S.RIM)
		if ten[i] > 0:
			_seal(q.get_center() + Vector2(0, 1), ten[i] == 2, 3.0)
	y += z + 8.0
	S.text(self, Vector2(x, y), "9 DAYS AGO", S.DIM, S.LOW)
	S.text(self, Vector2(x + 9.0 * pitch + z, y), "TODAY", S.CYAN, S.LOW, "r")
	y += 7.0 * S.LOW + 16.0
	for q in [[2, "DAILY FLOOR BEATEN WITHOUT DYING"], [1, "DAILY FLOOR BEATEN AFTER DYING ONCE"], [0, "DAILY FLOOR NOT BEATEN"]]:
		if q[0] == 0:
			S.slot(self, Rect2(x, y - 3.0, 20.0, 20.0))
		else:
			_seal(Vector2(x + 10.0, y + 7.0), q[0] == 2, 2.0)
		S.text(self, Vector2(x + 30.0, y), q[1], S.DIM, S.LOW)
		y += 7.0 * S.LOW + 12.0
