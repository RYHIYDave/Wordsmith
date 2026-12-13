## THE ABOUT PAGE, ITS CHECK (about_page.gd, title.gd; behind ABOUT_PAGE): `--only=aboutpage --shots=<dir>` (with `--about=1`
## for the page; without it, the switch is turned on and off by the check itself). A line a thing, OK or WRONG, then ABOUTPAGE.
##   1  the switch is there and ON as the game starts (his yes, 13 Dec 2026); OFF, OPTIONS holds what it held, no ABOUT (its picture's every dot hashed:
##      printed, to hold against a run of the game as it was);
##   2  ON: ABOUT on OPTIONS, before BACK; a tap on it opens the page;
##   3  the page's text: the version first, the engine's licence whole (its first and last lines), every third party's name and
##      licence, the three plugins' licences, and no support or privacy line while their texts are empty;
##   4  nothing runs off: every line as laid no wider than the column, the column within the screen;
##   5  it scrolls to its end by the keys (END) and its last line is then drawn inside the column; a finger's drag moves it;
##   6  it closes by a tap on BACK, by Esc, and by Android's back button (back_button.gd, dry): each back on OPTIONS.
## Pictured (`--shots`): t_options_off, t_options_on, t_about_top, t_about_licences, t_about_end.
extends RefCounted

const About := preload("res://scripts/about_page.gd")
const PF := preload("res://scripts/pixel_font.gd")
var M
var n := 0
var bad := 0
var dir := ""


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad += 1
	print("ABOUTPAGE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


func _snap(name: String) -> String:
	if dir == "":
		return ""
	await _frames(2)
	await M._snap("%s/%s.png" % [dir, name])
	var img: Image = M.get_viewport().get_texture().get_image()
	return str(Marshalls.raw_to_base64(img.get_data()).sha256_text()) if img != null else ""


func _rect_of(ts, id: String):
	var items: Array = ts._items()
	var L: Dictionary = ts.layout()
	for i in items.size():
		if items[i][0] == id:
			return (L["rects"][i] as Rect2).get_center()
	return null


func _press(ts, id: String) -> bool:
	var p = _rect_of(ts, id)
	if p == null:
		return false
	ts.press_at(p)
	await _frames(3)
	return true


func _key(k: int) -> void:
	for down in [true, false]:
		var e := InputEventKey.new()
		e.keycode = k
		e.physical_keycode = k
		e.pressed = down
		Input.parse_input_event(e)
		await _frames(2)


func run(main, _h, d: String) -> void:
	M = main
	dir = d
	var was_on: bool = About.ABOUT_PAGE
	About.ABOUT_PAGE = false
	var ts = M.title_up(M.place)
	ts.pointer = Vector2(-50, -50)
	await M._wait(0.6)
	await _press(ts, "options")
	var off_ids: Array = ts._items().map(func(m): return m[0])
	var off_hash := await _snap("t_options_off")
	# (ON at his yes, 13 Dec 2026: ON as the game starts, unless --about=0)
	_line("ABOUT_PAGE" in About and (was_on or "--about=0" in OS.get_cmdline_user_args()), "the switch ABOUT_PAGE there, ON as the game starts unless --about=0 (it was %s)" % was_on)
	_line(not off_ids.has("about") and off_ids.back() == "back", "OFF: OPTIONS %s, no ABOUT; its picture's dots hashed %s" % [off_ids, off_hash])
	# ON
	About.ABOUT_PAGE = true
	await _frames(2)
	var on_ids: Array = ts._items().map(func(m): return m[0])
	await _snap("t_options_on")
	_line(on_ids.size() == off_ids.size() + 1 and on_ids[-2] == "about" and on_ids.filter(func(x): return x != "about") == off_ids, "ON: OPTIONS %s, ABOUT before BACK, the rest as before" % [on_ids])
	await _press(ts, "about")
	_line(ts.page == "about", "a tap on ABOUT: the page '%s'" % ts.page)
	await _snap("t_about_top")
	# the text
	var rows: Array = About.rows()
	var texts: Array = rows.map(func(r): return str(r[0]))
	var all := "\n".join(texts)
	var eng := Engine.get_license_text().strip_edges().split("\n")
	var names_ok := true
	for c in Engine.get_copyright_info():
		if not all.contains(str(c["name"]).to_upper()):
			names_ok = false
	var lic_ok := true
	for k in Engine.get_license_info():
		if not texts.has(str(k)):
			lic_ok = false
	var plug_ok := true
	for pl in About.PLUGINS:
		if not all.contains(str(pl[0])) or not all.contains(str(pl[1]).split("\n")[-1].strip_edges()):
			plug_ok = false
	_line(texts[0] == "VERSION " + About.version() and all.contains(eng[0].strip_edges()) and all.contains(eng[-1].strip_edges()) and names_ok and lic_ok and plug_ok,
		"the text: '%s' first; the engine's licence from '%s' to '%s'; %d third parties named %s; %d licences given %s; the 3 plugins' %s (%d rows)" % [texts[0], eng[0], eng[-1], Engine.get_copyright_info().size(), names_ok, Engine.get_license_info().size(), lic_ok, plug_ok, rows.size()])
	_line(not all.contains("SUPPORT:") and not all.contains("PRIVACY POLICY:") and About.SUPPORT == "" and About.PRIVACY == "", "no support or privacy line while their texts are empty")
	# nothing runs off
	var L: Dictionary = ts._about_layout()
	var v: Rect2 = L["view"]
	var wide: Array = []
	for r in ts._ab_rows:
		if PF.width(str(r[0]), "normal" if r[1] == "head" else "small") > v.size.x:
			wide.append(str(r[0]))
	_line(wide.is_empty() and v.position.x >= 0.0 and v.end.x + 3.0 <= ts._W() and v.end.y <= (L["back"] as Rect2).position.y and v.size.y > 40.0,
		"nothing runs off: %d lines, none wider than the column %.0f (too wide %s); the column %s in a screen %.0f x %.0f" % [ts._ab_rows.size(), v.size.x, wide.slice(0, 3), v, ts._W(), ts._H()])
	# scrolling
	ts._about_scroll_by(float(L["most"]) * 0.35)
	await _snap("t_about_licences")
	var drag0: float = ts.ab_scroll
	var at := v.get_center()
	var press := InputEventMouseButton.new()
	press.button_index = MOUSE_BUTTON_LEFT
	press.pressed = true
	press.position = at * 2.0
	ts._gui_input(press)
	var mv := InputEventMouseMotion.new()
	mv.position = (at - Vector2(0, 30)) * 2.0
	mv.button_mask = MOUSE_BUTTON_MASK_LEFT
	ts._gui_input(mv)
	var up := InputEventMouseButton.new()
	up.button_index = MOUSE_BUTTON_LEFT
	up.pressed = false
	up.position = mv.position
	ts._gui_input(up)
	_line(absf(ts.ab_scroll - drag0 - 30.0) < 0.01, "a finger's drag 30 up: the text %.1f further on (from %.1f to %.1f)" % [ts.ab_scroll - drag0, drag0, ts.ab_scroll])
	await _key(KEY_END)
	var last: Array = ts._ab_rows[-1]
	var ly: float = v.position.y + float(last[2]) - ts.ab_scroll
	await _snap("t_about_end")
	_line(is_equal_approx(ts.ab_scroll, float(L["most"])) and ly >= v.position.y and ly + 6.0 <= v.end.y, "END: scrolled to its end (%.0f of %.0f), its last line '%s' drawn at %.0f, inside %.0f to %.0f" % [ts.ab_scroll, L["most"], last[0], ly, v.position.y, v.end.y])
	await _key(KEY_HOME)
	_line(ts.ab_scroll == 0.0, "HOME: back to its top (%.0f)" % ts.ab_scroll)
	# closing: BACK, Esc, Android's back
	ts.press_at((L["back"] as Rect2).get_center())
	await _frames(3)
	var by_tap: String = ts.page
	await _press(ts, "about")
	await _key(KEY_ESCAPE)
	var by_key: String = ts.page
	await _press(ts, "about")
	var BB = load("res://scripts/back_button.gd")
	BB.dry = true
	var said: String = BB.pressed(M)
	await _frames(4)
	var by_back: String = ts.page
	BB.dry = false
	_line(by_tap == "options" and by_key == "options" and by_back == "options" and said == "escape", "closed by a tap on BACK: %s; by Esc: %s; by Android's back (%s): %s" % [by_tap, by_key, said, by_back])
	About.ABOUT_PAGE = was_on
	print("ABOUTPAGE: %d lines, %d WRONG" % [n, bad])
