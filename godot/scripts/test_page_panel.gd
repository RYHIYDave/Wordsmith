## THE TEST PAGE ITSELF (test_page.gd: what it is for, its rows, how one is added), over the practice room, the game held behind it: a row
## to a group, its name, a sentence, ON or OFF at its end, the whole row a button for a thumb; under them START WITH THESE, BRING A HERO
## OVER (its own short list: his real heroes, each a button that puts a COPY of him into the test saves), BACK. More rows than the glass
## has room for scroll under the finger (or the wheel); the buttons at the foot stay.
extends Control

const PF := preload("res://scripts/pixel_font.gd")
const TestPage := preload("res://scripts/test_page.gd")
const CYAN := Color("#7af8f0")

var main
var T := {}
var P := {}
## the rows chosen, by their ids; how far the list is scrolled; whether the heroes' list is up; the line at the foot; saved, and to be begun anew
## (THE MENUS PAINTED ANEW, slate.gd ON: pages_anew.gd)
const Pages := preload("res://scripts/pages_anew.gd")
var rows: Array = []
var scroll := 0.0
var heroes := false
var say := ""
var saved := false
var _real := {}
var _press = null
## (the check opens the game again itself)
var _start_only_writes := false


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_STOP
	process_mode = Node.PROCESS_MODE_ALWAYS
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	var H: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/hud/hud.json"))
	for k in H["theme"]:
		T[k] = Color(H["theme"][k])
	for k in H["palette"]:
		var v = H["palette"][k]
		if v is String and v.begins_with("#"):
			P[k] = Color(v)
	# (the list on a glass of its own, cut off at its edges)
	_list = Control.new()
	_list.clip_contents = true
	_list.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_list.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	add_child(_list)
	_list.draw.connect(_draw_list)
	rows = TestPage.kept()
	_real = TestPage.real_heroes()


## (the finger down: where, how far the list was scrolled then, and whether it has moved enough to be no press)
var _down = null
var _down_scroll := 0.0
var _dragged := false
var _list: Control


func press_at(p: Vector2) -> void:
	_press = p


func _gui_input(e: InputEvent) -> void:
	if e is InputEventMouseButton and e.button_index == MOUSE_BUTTON_LEFT:
		if e.pressed:
			_down = e.position / 2.0
			_down_scroll = scroll
			_dragged = false
		elif _down != null:
			if not _dragged:
				_press = _down
			_down = null
		accept_event()
	elif e is InputEventMouseMotion and _down != null:
		var by: float = (e.position / 2.0 - _down).y
		_dragged = _dragged or absf(by) > 5.0
		if _dragged and (layout()["list"] as Rect2).has_point(_down):
			scroll = _down_scroll - by
		accept_event()
	elif e is InputEventMouseButton and e.pressed and e.button_index in [MOUSE_BUTTON_WHEEL_UP, MOUSE_BUTTON_WHEEL_DOWN]:
		scroll += 30.0 if e.button_index == MOUSE_BUTTON_WHEEL_DOWN else -30.0
		accept_event()


func _unhandled_key_input(e: InputEvent) -> void:
	if e is InputEventKey and e.pressed and not e.echo and e.keycode == KEY_ESCAPE:
		do("back")
		get_viewport().set_input_as_handled()


func _process(_dt: float) -> void:
	scroll = clampf(scroll, 0.0, float(layout()["over"]))
	queue_redraw()
	_list.queue_redraw()
	var p = _press
	_press = null
	if p == null:
		return
	var P := preload("res://scripts/pages_anew.gd")
	if P.sideways(self):
		p = P.near(p, layout()["buttons"].map(func(b): return b["r"]))
	for b in layout()["buttons"]:
		if (b["r"] as Rect2).has_point(p) and (not b["do"] in ["row", "bring"] or (layout()["list"] as Rect2).has_point(p)):
			do(b["do"], b.get("id", ""))
			return


func do(what: String, id := "") -> void:
	main.sfx.play("click")
	match what:
		"row":
			var got: Array = TestPage.pressed(rows, id)
			rows = got[0]
			saved = false
			say = "" if got[1].is_empty() else "Also turned %s: %s." % ["on" if rows.has(id) else "off", ", ".join(got[1].map(TestPage.name_of))]
		"heroes":
			heroes = true
			scroll = 0.0
			say = "" if not _real.is_empty() else "There is no saved hero to bring over yet."
		"bring":
			say = ("%s is in the test game too, as a copy. Your real one is not touched." % _name(id)) if TestPage.bring(id) else "That did not work. Nothing was changed."
		"start":
			_start()
		"bosses":
			_bosses()
		"back":
			if heroes:
				heroes = false
				say = ""
			else:
				close()


func _name(c: String) -> String:
	return "Your " + str(preload("res://scripts/inventory.gd").CLASS_NAME.get(c, c.capitalize()))


func _start() -> void:
	if not TestPage.keep(rows):
		say = "That could not be written down. Nothing was changed."
		return
	saved = true
	if TestPage.can_restart() and not _start_only_writes:
		TestPage.restart(main)
		return
	# (no phone lets a game open itself again)
	say = "Saved. Now close the game (swipe it away) and open it again."


## A BOSS FOUGHT AT ONCE (boss_list.gd, boss_fight.gd): any of them, in his own hall, with any hero; with what is on NOW, so what was only just pressed
## is started with first.
func _bosses() -> void:
	var now := TestPage.chosen()
	if rows.size() != now.size() or not rows.all(func(q): return now.has(q)):
		say = "START WITH THESE first: a boss is fought with what the game was started with."
		return
	close()
	preload("res://scripts/boss_door.gd").list_for(main)


func close() -> void:
	var layer = main.door_list
	main.door_list = null
	main.get_tree().paused = main.get("_title") != null
	main._drop_held_clicks()
	if layer != null and is_instance_valid(layer):
		layer.queue_free()


## Where things are, game pixels: the panel, the lines, the buttons {do, id, r, ...}.
func layout() -> Dictionary:
	if Pages.sideways(self):
		return Pages.test_lay(self)
	var W := floorf(size.x / 2.0)
	var Hh := floorf(size.y / 2.0)
	var S: Dictionary = main.safe_insets()
	var x0: float = float(S["l"]) + 6.0
	var x1: float = W - float(S["r"]) - 6.0
	if x1 - x0 > 440.0:
		var m := floorf((x0 + x1) / 2.0)
		x0 = m - 220.0
		x1 = m + 220.0
	var top: float = float(S["t"]) + 4.0
	var bottom: float = Hh - float(S["b"]) - 4.0
	var out := {"panel": Rect2(x0, top, x1 - x0, bottom - top), "title_y": top + 6.0, "say_y": bottom - 40.0, "buttons": [], "over": 0.0}
	var foot := bottom - 30.0
	# (a phone held upright: START WITH THESE on a line of its own over the others)
	var tall: bool = x1 - x0 < 400.0
	var top_of_foot := foot - (30.0 if tall and not heroes else 0.0)
	out["say_y"] = top_of_foot - 10.0
	var y0 := top + (34.0 if x1 - x0 < 400.0 else 28.0)
	var room := top_of_foot - 14.0 - y0
	var view := Rect2(x0 + 6.0, y0, x1 - x0 - 12.0, room)
	out["list"] = view
	if heroes:
		var ids: Array = _real.keys()
		var bw := floorf((x1 - x0 - 16.0) / 2.0)
		for i in ids.size():
			out["buttons"].append({"do": "bring", "id": ids[i], "r": Rect2(x0 + 6.0 + (i % 2) * (bw + 4.0), y0 + (i / 2) * 32.0 - scroll, bw, 28.0)})
		out["over"] = maxf(0.0, ceilf(ids.size() / 2.0) * 32.0 - 4.0 - room)
	else:
		var list := TestPage.rows()
		var rh := clampf(floorf(room / list.size()), 31.0, 34.0)
		out["over"] = maxf(0.0, list.size() * rh - 3.0 - room)
		# (narrower by the bar at its side, if there is more than is seen)
		var wide := view.size.x - (7.0 if out["over"] > 0.0 else 0.0)
		for i in list.size():
			out["buttons"].append({"do": "row", "id": list[i][0], "row": list[i], "r": Rect2(view.position.x, y0 + i * rh - scroll, wide, rh - 3.0)})
	var bx := x0 + 6.0
	for b in [["back", "BACK", 48.0]] + ([] if heroes else [["heroes", "BRING A HERO OVER", 122.0], ["bosses", "FIGHT A BOSS", 94.0]]):
		out["buttons"].append({"do": b[0], "label": b[1], "r": Rect2(bx, foot, b[2], 26.0)})
		bx += float(b[2]) + 5.0
	if not heroes:
		out["buttons"].append({"do": "start", "label": "START WITH THESE", "r": Rect2(x0 + 6.0, top_of_foot, x1 - x0 - 12.0, 26.0) if tall else Rect2(x1 - 6.0 - 140.0, foot, 140.0, 26.0)})
	return out


func _rect(x: float, y: float, w: float, h: float, c: Color, on: CanvasItem = self) -> void:
	on.draw_rect(Rect2(x, y, w, h), c)


func _box(r: Rect2, fill: Color, edge: Color, on: CanvasItem = self) -> void:
	_rect(r.position.x + 1, r.position.y, r.size.x - 2, r.size.y, edge, on)
	_rect(r.position.x, r.position.y + 1, r.size.x, r.size.y - 2, edge, on)
	_rect(r.position.x + 1, r.position.y + 1, r.size.x - 2, r.size.y - 2, fill, on)


func _draw() -> void:
	if Pages.sideways(self):
		Pages.test_back(self)
		return
	draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	var L := layout()
	_rect(0, 0, floorf(size.x / 2.0) + 1.0, floorf(size.y / 2.0) + 1.0, Color(T["ink"], 0.78))
	var pr: Rect2 = L["panel"]
	_box(pr, Color(T["bg"], 0.97), T["edgeHi"])
	var cx := floorf(pr.position.x + pr.size.x / 2.0)
	PF.draw(self, "BRING A HERO OVER" if heroes else "TRY THE NEW THINGS", cx, L["title_y"], CYAN, {"align": "center", "shadow": T["ink"]})
	var under := "A copy of him goes into the test game. The real one stays as he is." if heroes else "With anything on, the game plays with test heroes. Your real heroes wait, untouched."
	var uy := float(L["title_y"]) + 10.0
	for l in PF.wrap(under, pr.size.x - 12.0, "small"):
		PF.draw(self, l, cx, uy, T["dim"], {"align": "center", "font": "small"})
		uy += 6.0
	for b in L["buttons"]:
		if not b["do"] in ["row", "bring"]:
			_button(b, self)
	if say != "":
		var f := "normal" if PF.width(say) < pr.size.x - 10.0 else "small"
		var said: Array = PF.wrap(say, pr.size.x - 10.0, f)
		for i in said.size():
			PF.draw(self, said[i], cx, float(L["say_y"]) - 6.0 * (said.size() - 1 - i), T["gold"], {"align": "center", "font": f})
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)


## The list, scrolled, on its own glass.
func _draw_list() -> void:
	if Pages.sideways(self):
		Pages.test_list(self)
		return
	var L := layout()
	var v: Rect2 = L["list"]
	_list.position = v.position * 2.0
	_list.size = v.size * 2.0
	_list.draw_set_transform(-v.position * 2.0, 0.0, Vector2(2, 2))
	for b in L["buttons"]:
		if b["do"] in ["row", "bring"] and v.intersects(b["r"]):
			_button(b, _list)
	var over: float = L["over"]
	if over > 0.0:
		var h := maxf(14.0, floorf(v.size.y * v.size.y / (v.size.y + over)))
		_rect(v.end.x - 4.0, v.position.y, 4.0, v.size.y, T["slot"], _list)
		_rect(v.end.x - 4.0, v.position.y + (v.size.y - h) * scroll / over, 4.0, h, CYAN, _list)


func _button(b: Dictionary, on_glass: CanvasItem) -> void:
	var r: Rect2 = b["r"]
	var my := r.position.y + floorf((r.size.y - 8.0) / 2.0) + 1.0
	if b["do"] == "row":
		var on: bool = rows.has(b["id"])
		_box(r, T["bg2"], CYAN if on else T["edge"], on_glass)
		PF.draw(on_glass, str(b["row"][1]), r.position.x + 8.0, r.position.y + floorf(r.size.y / 2.0) - 11.0, P["white"] if on else T["text"], {})
		var small: bool = PF.width(str(b["row"][2])) >= r.size.x - 72.0
		var words: Array = PF.wrap(str(b["row"][2]), r.size.x - 72.0, "small") if small else [str(b["row"][2])]
		for i in words.size():
			PF.draw(on_glass, words[i], r.position.x + 8.0, r.position.y + floorf(r.size.y / 2.0) + 1.0 + i * 6.0, T["dim"], {"font": "small" if small else "normal"})
		var sw := Rect2(r.end.x - 58.0, r.position.y + 3.0, 55.0, r.size.y - 6.0)
		_box(sw, Color("#0f4a56") if on else T["slot"], CYAN if on else T["edgeHi"], on_glass)
		PF.draw(on_glass, "ON" if on else "OFF", sw.position.x + floorf(sw.size.x / 2.0), my, CYAN if on else T["dim"], {"align": "center"})
	elif b["do"] == "bring":
		_box(r, T["bg2"], T["edgeHi"], on_glass)
		PF.draw(on_glass, _name(b["id"]).trim_prefix("Your ").to_upper(), r.position.x + 8.0, r.position.y + 5.0, T["text"], {})
		PF.draw(on_glass, "LEVEL %d" % int(_real[b["id"]].get("level", 1)), r.position.x + 8.0, r.position.y + 17.0, T["dim"], {"font": "small"})
		PF.draw(on_glass, "COPY", r.end.x - 8.0, my, CYAN, {"align": "right"})
	else:
		var main_one: bool = b["do"] == "start"
		_box(r, T["call"] if main_one else T["bg2"], T["callHi"] if main_one else T["edgeHi"], on_glass)
		PF.draw(on_glass, str(b["label"]), r.position.x + floorf(r.size.x / 2.0), my, P["white"] if main_one else T["text"], {"align": "center"})
