## THE BOSS DOOR'S LIST (boss_door.gd): over the practice room, the game held behind it. "BOSS DOOR", what a fight here is, then a
## few rows, the new first (boss_door.gd rows), each boss a button: his name, his floor under it (floor 9's side bosses
## SIDE BOSS, floor 13's pair one button); THE FINALE last, the Warped Wordsmith, the one pink button. A boss whose fight here is by
## his tuned version, still waiting for a yes (boss_door.gd waiting_tuned), says TUNED under his name. A press on one begins his
## fight (main.gd door_fight); BACK, Escape, or a press outside the buttons' panel, closes it. Buttons a thumb can press: 26 game
## pixels tall and more on a phone held sideways.
extends Control

const PF := preload("res://scripts/pixel_font.gd")
const Door := preload("res://scripts/boss_door.gd")

var main
## (THE MENUS PAINTED ANEW, slate.gd ON: pages_anew.gd)
const Pages := preload("res://scripts/pages_anew.gd")
var T := {}
var P := {}
var _press = null
## (for the checks: a press at a point, game pixels)
var pointer = null
## THE HERO HE FIGHTS WITH, picked here: every hero this start of the game has (boss_door.gd heroes); the one of the practice room till another is pressed.
var cls := ""


func _ready() -> void:
	set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_STOP
	process_mode = Node.PROCESS_MODE_ALWAYS
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	var H: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://assets/hud/hud.json"))
	if cls == "" and main != null and main.get("hero") != null:
		cls = str(main.hero.cls)
	for k in H["theme"]:
		T[k] = Color(H["theme"][k])
	for k in H["palette"]:
		var v = H["palette"][k]
		if v is String and v.begins_with("#"):
			P[k] = Color(v)


func _W() -> float:
	return floorf(size.x / 2.0)


func _H() -> float:
	return floorf(size.y / 2.0)


func _safe() -> Dictionary:
	if main != null and main.has_method("safe_insets"):
		return main.safe_insets()
	return {"l": 0.0, "t": 0.0, "r": 0.0, "b": 0.0}


func _pointer() -> Vector2:
	if pointer != null:
		return pointer
	return get_local_mouse_position() / 2.0


## A press at (x, y), game pixels (the checks press through this).
func press_at(p: Vector2) -> void:
	_press = p


func _gui_input(e: InputEvent) -> void:
	if e is InputEventMouseButton and e.pressed and e.button_index == MOUSE_BUTTON_LEFT:
		_press = e.position / 2.0
		accept_event()


func _unhandled_key_input(e: InputEvent) -> void:
	if e is InputEventKey and e.pressed and not e.echo and e.keycode == KEY_ESCAPE:
		close()
		get_viewport().set_input_as_handled()


func _process(_dt: float) -> void:
	queue_redraw()
	var p = _press
	_press = null
	if p == null:
		return
	var L := layout()
	var P := preload("res://scripts/pages_anew.gd")
	if P.sideways(self):
		p = P.near(p, [L["back"]] + L["buttons"].map(func(b): return b["r"]) + L["heroes"].map(func(b): return b["r"]))
	if (L["back"] as Rect2).has_point(p):
		_click()
		close()
		return
	for b in L["buttons"]:
		if (b["r"] as Rect2).has_point(p):
			_click()
			main.door_fight(str(b["kind"]), cls)
			return
	for b in L["heroes"]:
		if (b["r"] as Rect2).has_point(p):
			_click()
			cls = str(b["cls"])
			return
	if not (L["panel"] as Rect2).has_point(p):
		close()


func _click() -> void:
	if main != null and main.sfx != null:
		main.sfx.play("click")


## Closed: the game goes on.
func close() -> void:
	if main == null:
		return
	var layer = main.door_list
	main.door_list = null
	# (opened over the start screen from its hidden page: the game stays held behind the start screen)
	main.get_tree().paused = main.get("_title") != null
	if main.has_method("_drop_held_clicks"):
		main._drop_held_clicks()
	if layer != null and is_instance_valid(layer):
		layer.queue_free()


## Where things are, game pixels: the panel, the heads, each boss's button {kind, name, sub, r, finale, tuned}, BACK.
func layout() -> Dictionary:
	if Pages.sideways(self):
		return Pages.bosses_lay(self)
	var W := _W()
	var Hh := _H()
	var S := _safe()
	var x0: float = float(S["l"]) + 6.0
	var x1: float = W - float(S["r"]) - 6.0
	var top: float = float(S["t"]) + 4.0
	var bottom: float = Hh - float(S["b"]) - 4.0
	var panel := Rect2(x0, top, x1 - x0, bottom - top)
	var y := top + 6.0
	var title_y := y
	y += 10.0
	var pitch := "Pick a hero, then a boss. After a win or a death, you return to the boss list. The game saves nothing from the fight."
	if Door.all().any(func(b): return Door.waiting_tuned(str(b[0]))):
		pitch += " TUNED: his newest tuning, not in the game yet."
	var lines := PF.wrap(pitch, x1 - x0 - 16.0, "small")
	var lines_y := y
	y += 7.0 * lines.size() + 3.0
	# (his hero: one row of them across the panel)
	var who := Door.heroes()
	var hw := floorf((x1 - x0 - 12.0 - (who.size() - 1) * 2.0) / who.size())
	var hero_buttons: Array = []
	for i in who.size():
		hero_buttons.append({"cls": who[i], "name": Door.hero_name(str(who[i])), "r": Rect2(x0 + 6.0 + i * (hw + 2.0), y, hw, 20.0)})
	y += 23.0
	var per := 0
	for r in Door.rows():
		per = maxi(per, (r[1] as Array).size())
	var gap := 4.0
	var head_h := 8.0
	var row_gap := 3.0
	var back_h := 22.0
	var finale_h := 0.0
	var room: float = bottom - 4.0 - back_h - 4.0 - y
	var rows := Door.rows().size() + 1
	var bh := floorf((room - rows * head_h - (rows - 1) * row_gap) / rows)
	bh = clampf(bh, 18.0, 34.0)
	var bw := floorf((x1 - x0 - 12.0 - (per - 1) * gap) / per)
	bw = minf(bw, 104.0)
	var heads: Array = []
	var buttons: Array = []
	for r in Door.rows():
		var list: Array = r[1]
		var f0 := int(list[0][1])
		var f1 := int(list[list.size() - 1][1])
		heads.append([("%s  %d-%d" % [r[0], f0, f1]).strip_edges(), y])
		y += head_h
		var n := list.size()
		var bx := floorf((x0 + x1) / 2.0 - (n * bw + (n - 1) * gap) / 2.0)
		for i in n:
			var b: Array = list[i]
			var sub := "FLOOR %d" % int(b[1])
			if Door.SIDE.has(b[0]):
				sub += ", SIDE BOSS"
			if Door.by_himself(b[0]):
				sub = "IN HIS JUNGLE"
			if Door.place_of(b[0]) == "wolf_lake":
				sub = "ON HIS LAKE"
			buttons.append({"kind": b[0], "name": b[2], "sub": sub, "r": Rect2(bx + i * (bw + gap), y, bw, bh), "finale": false, "tuned": Door.waiting_tuned(b[0])})
		y += bh + row_gap
	heads.append(["THE FINALE", y])
	y += head_h
	var fw := minf(x1 - x0 - 12.0, bw * 3.0 + gap * 2.0)
	var F: Array = Door.FINALE
	buttons.append({"kind": F[0], "name": F[2], "sub": "THE BOTTOM OF THE SHAFT" + (", NEW" if Door.is_new(F[0]) else ""), "r": Rect2(floorf((x0 + x1) / 2.0 - fw / 2.0), y, fw, bh), "finale": true, "tuned": Door.waiting_tuned(F[0]) and not Door.is_new(F[0])})
	return {"panel": panel, "titleY": title_y, "lines": lines, "linesY": lines_y, "heads": heads, "buttons": buttons, "heroes": hero_buttons,
		"back": Rect2(x0 + 6.0, bottom - 4.0 - back_h, PF.width("BACK") + 24.0, back_h)}


# --- drawing ------------------------------------------------------------------------------------------------------------------

func _rect(x: float, y: float, w: float, h: float, c: Color) -> void:
	if w > 0.0 and h > 0.0:
		draw_rect(Rect2(x, y, w, h), c)


func _block(x: float, y: float, w: float, h: float, c: Color) -> void:
	if w < 4 or h < 4:
		_rect(x, y, w, h, c)
		return
	_rect(x + 1, y, w - 2, h, c)
	_rect(x, y + 1, w, h - 2, c)
	_rect(x + 0.5, y + 0.5, w - 1, h - 1, c)


func _box(x: float, y: float, w: float, h: float, fill: Color, edge: Color) -> void:
	_block(x, y, w, h, edge)
	_rect(x + 1, y + 0.5, w - 2, h - 1, fill)
	_rect(x + 0.5, y + 1, w - 1, h - 2, fill)


func _text(s: String, x: float, y: float, c: Color, opts := {}) -> float:
	return PF.draw(self, s, x, y, c, opts)


func _draw() -> void:
	if Pages.sideways(self):
		Pages.bosses(self)
		return
	draw_set_transform(Vector2.ZERO, 0.0, Vector2(2, 2))
	var W := _W()
	var Hh := _H()
	var L := layout()
	_rect(0, 0, W, Hh, Color(T["ink"], 0.72))
	var pr: Rect2 = L["panel"]
	_box(pr.position.x, pr.position.y, pr.size.x, pr.size.y, Color(T["bg"], 0.96), T["edgeHi"])
	var cx := floorf(pr.position.x + pr.size.x / 2.0)
	_text("BOSS DOOR", cx, L["titleY"], T["accent"], {"align": "center", "shadow": T["ink"]})
	var y: float = L["linesY"]
	for line in L["lines"]:
		_text(line, cx, y, T["dim"], {"align": "center", "font": "small"})
		y += 7.0
	for h in L["heads"]:
		_text(h[0], cx, h[1] + 1.0, T["text"] if h[0] != "THE FINALE" else T["callHi"], {"align": "center", "font": "small"})
	var mouse := _pointer()
	for b in L["heroes"]:
		var hr: Rect2 = b["r"]
		var his: bool = b["cls"] == cls
		_box(hr.position.x, hr.position.y, hr.size.x, hr.size.y, Color("#0f4a56") if his else T["bg2"], Color("#7af8f0") if his else T["edge"])
		_text(b["name"], floorf(hr.position.x + hr.size.x / 2.0), hr.position.y + 7.0, P["white"] if his else T["dim"], {"align": "center", "font": "small"})
	for b in L["buttons"]:
		var r: Rect2 = b["r"]
		var hot := r.has_point(mouse)
		if b["finale"]:
			_box(r.position.x, r.position.y, r.size.x, r.size.y, T["callHi"] if hot else T["call"], P["white"] if hot else T["callHi"])
		else:
			_box(r.position.x, r.position.y, r.size.x, r.size.y, T["hot"] if hot else T["bg2"], T["accent"] if hot else T["edgeHi"])
		# (each boss by his name without its "The"; the finale's whole)
		var name: String = str(b["name"]).to_upper()
		if not b["finale"]:
			name = name.trim_prefix("THE ").replace(" AND THE ", " AND ")
		var font := "normal" if PF.width(name) <= r.size.x - 6.0 else "small"
		var lines: Array = [name] if font == "normal" or PF.width(name, "small") <= r.size.x - 4.0 else PF.wrap(name, r.size.x - 4.0, "small")
		var lh := 9.0 if font == "normal" else 6.0
		var sub: String = str(b["sub"]) + (", TUNED" if b["tuned"] else "")
		if PF.width(sub, "small") > r.size.x - 4.0:
			sub = ("TUNED" if b["tuned"] else str(b["sub"]).split(",")[0])
		var block_h := lines.size() * lh + 7.0
		var ty := r.position.y + floorf((r.size.y - block_h) / 2.0) + 1.0
		var white: Color = P["white"] if b["finale"] else T["text"]
		for ln in lines:
			_text(ln, floorf(r.position.x + r.size.x / 2.0), ty, white, {"align": "center", "font": font})
			ty += lh
		var subc: Color = (T["accent"] if b["tuned"] else T["dim"]) if not b["finale"] else Color(P["white"], 0.85)
		_text(sub, floorf(r.position.x + r.size.x / 2.0), ty + 1.0, subc, {"align": "center", "font": "small"})
	var bk: Rect2 = L["back"]
	var hb := bk.has_point(mouse)
	_box(bk.position.x, bk.position.y, bk.size.x, bk.size.y, T["hot"] if hb else T["bg2"], T["accent"] if hb else T["edgeHi"])
	_text("BACK", floorf(bk.position.x + bk.size.x / 2.0), bk.position.y + floorf((bk.size.y - 8.0) / 2.0) + 1.0, T["text"], {"align": "center"})
	draw_set_transform(Vector2.ZERO, 0.0, Vector2.ONE)
