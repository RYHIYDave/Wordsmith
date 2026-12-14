## THE HIDDEN DIAGNOSTICS PAGE, ITS CHECK (diag_page.gd, title.gd, main.gd go_to): `--only=diagpage --shots=<dir>`, `--ref=<png>`
## for the About page as release/14-dec drew it (its own check, --only=aboutpage, t_about_top.png). A line a thing, OK or WRONG,
## then DIAGPAGE.
##   1  OFF: the About page's every dot as the reference's; five quick taps on VERSION leave it on About;
##   2  ON: four quick taps do not open it, nor five slow ones (0.8 s apart); five quick ones do;
##   3  every row of parts 1 to 4 has a value (none empty, "null", "nan" or "-1"), all of them printed; the columns end above the
##      buttons; the three buttons are a finger's height (44 points);
##   4  the one-byte test runs and prints its numbers; COPY puts the page on the clipboard (if this machine has one);
##   5  BACK returns to About; Esc too.
## Pictured: d_about_off, d_open, d_after_test.
extends RefCounted

const DP := preload("res://scripts/diag_page.gd")
const About := preload("res://scripts/about_page.gd")
const TouchGrow := preload("res://scripts/touch_grow.gd")
var M
var n := 0
var bad := 0
var dir := ""


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad += 1
	print("DIAGPAGE %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


func _snap(name: String) -> Image:
	await _frames(2)
	if dir != "":
		await M._snap("%s/%s.png" % [dir, name])
	return M.get_viewport().get_texture().get_image()


func _press_item(ts, id: String) -> void:
	var items: Array = ts._items()
	var L: Dictionary = ts.layout()
	for i in items.size():
		if items[i][0] == id:
			ts.press_at((L["rects"][i] as Rect2).get_center())
			await _frames(3)
			return


func _version_point(ts) -> Vector2:
	var v: Rect2 = ts._about_layout()["view"]
	return Vector2(v.position.x + 20.0, v.position.y + 2.0)


func _taps(ts, k: int, gap: float) -> void:
	for i in k:
		ts.press_at(_version_point(ts))
		await _frames(2)
		if gap > 0.0 and i < k - 1:
			await M._wait(gap)


## A finger's tap through touch.gd (a trembling one: moved by `moves`, picture pixels), at a point of the pause panel (game px).
func _pause_tap(p: Vector2, moves: Array = []) -> void:
	var at: Vector2 = p * 2.0 + M._mini.global_position
	var e := InputEventScreenTouch.new()
	e.index = 7
	e.pressed = true
	e.position = at
	M._touch._input(e)
	await _frames(1)
	var last := at
	for m in moves:
		var dr := InputEventScreenDrag.new()
		dr.index = 7
		dr.position = at + m
		dr.relative = at + m - last
		last = at + m
		M._touch._input(dr)
		await _frames(1)
	var u := InputEventScreenTouch.new()
	u.index = 7
	u.pressed = false
	u.position = last
	M._touch._input(u)
	await _frames(2)


## THE SECOND WAY IN: the pause panel's heading, after a minute of play.
func _from_pause(refpause: String) -> void:
	var mini = M._mini
	# (off: the pause panel as release/14-dec's; five taps on its heading do nothing)
	DP.DIAG_PAGE = false
	mini.show_panel("pause")
	await M._wait(0.5)
	await _snap("p_pause_off")
	var head := Rect2(0, 0, 0, 0)
	# (where the heading stands: as the panel draws it, switch on, read without opening anything)
	DP.DIAG_PAGE = true
	await _frames(2)
	head = DP.pause_head
	DP.DIAG_PAGE = false
	await _frames(2)
	if refpause != "" and dir != "":
		# (the panel's own box, opaque, dot for dot; the game under its shade moves from run to run, so outside it only counted)
		var hr: Dictionary = {}
		for h in mini._hits:
			hr[h[1]] = h[0]
		var py: float = head.position.y + head.size.y / 2.0 - 9.0
		var box := Rect2((hr["resume"] as Rect2).position.x - 6.0, py, (hr["quit"] as Rect2).end.x + 6.0 - ((hr["resume"] as Rect2).position.x - 6.0), (hr["resume"] as Rect2).end.y + 5.0 - py)
		box.position += mini.global_position / 2.0
		var a := Image.load_from_file("%s/p_pause_off.png" % dir)
		var b := Image.load_from_file(refpause)
		var same: bool = a != null and b != null and a.get_size() == b.get_size()
		var diff := 0
		var behind := 0
		if same:
			b.convert(a.get_format())
			var sc: float = float(a.get_width()) / floorf(M.get_viewport().get_visible_rect().size.x / 2.0)
			for y in a.get_height():
				for x in a.get_width():
					if a.get_pixel(x, y) != b.get_pixel(x, y):
						var g := Vector2(x, y) / sc
						# (its four cut corners show the game behind)
						var corner: bool = (g.x < box.position.x + 1.0 or g.x >= box.end.x - 1.0) and (g.y < box.position.y + 1.0 or g.y >= box.end.y - 1.0)
						if box.has_point(g) and not corner:
							diff += 1
						else:
							behind += 1
		_line(same and diff == 0, "OFF: the pause panel %s dot for dot as release/14-dec's (%s): %s; %d dots of the game behind its shade and its cut corners differ" % [box, refpause.get_file(), ("%d dots differ" % diff) if same else "sizes differ", behind])
	for i in 5:
		await _pause_tap(head.get_center())
	_line(DP.host == null and mini.open == "pause", "OFF: five taps on the pause panel's heading do nothing (panel %s)" % mini.open)
	# (on: its heading a target of its own, a trembling finger's taps all its own, never given to RESUME or a neighbour)
	DP.DIAG_PAGE = true
	await M._wait(3.3)
	var TG := preload("res://scripts/touch_grow.gd")
	var given := 0
	for q in [Vector2(0, 0), Vector2(-25, 0), Vector2(25, 0), Vector2(0, -8), Vector2(0, 8)]:
		var at: Vector2 = (head.get_center() + q) * 2.0 + mini.global_position
		if TG.snap(M, at) != at:
			given += 1
	_line(given == 0, "ON: the heading's tap area %s (game px): no touch in it given to another button (%d were)" % [head, given])
	var trem := [[Vector2(1, 0), Vector2(2, 1)], [Vector2(-1, 1)], [], [Vector2(0, 2), Vector2(1, 2)], [Vector2(-2, 0)]]
	for i in 5:
		await _pause_tap(head.get_center() + Vector2(4 * i - 8, 1), trem[i])
	await _frames(3)
	_line(DP.host != null and mini.open == "pause" and M.get_tree().paused, "ON: five trembling taps on the heading open the page over the paused game (page %s, panel %s, paused %s)" % ["up" if DP.host != null else "none", mini.open, M.get_tree().paused])
	if DP.host == null:
		return
	await M._wait(0.6)
	var pr := _row("IN PLAY, LAST MINUTE")
	print("DIAGPAGE   FROM THE PAUSE PANEL, IN PLAY, LAST MINUTE: %s" % pr)
	_line(pr.begins_with("AVERAGE") and DP.speed_stats()[1][0] > 0 and float(DP.speed_stats()[1][1]) * float(DP.speed_stats()[1][0]) >= 59.0, "the in-play minute is whole when the page opens from pause (%.1f s of play)" % (float(DP.speed_stats()[1][1]) * float(DP.speed_stats()[1][0])))
	await _snap("p_from_the_pause_panel")
	# (BACK: the pause panel again; RESUME still resumes)
	var L: Dictionary = DP.layout(DP.host)
	var back_at: Vector2 = (L["back"] as Rect2).get_center()
	await _pause_tap(back_at - mini.global_position / 2.0)
	await _frames(3)
	_line(DP.host == null and mini.open == "pause", "BACK returns to the pause panel (page %s, panel %s)" % ["up" if DP.host != null else "none", mini.open])
	var res := Rect2()
	for h in mini._hits:
		if h[1] == "resume":
			res = h[0]
	await _pause_tap(res.get_center())
	await _frames(4)
	_line(mini.open == "" and not M.get_tree().paused, "RESUME still resumes (panel '%s', paused %s)" % [mini.open, M.get_tree().paused])


func _row(label: String) -> String:
	for part in DP.parts(M):
		for r in part:
			if str(r[0]) == label:
				return str(r[1])
	return ""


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
	var ref := ""
	var refpause := ""
	for a in OS.get_cmdline_user_args():
		if a.begins_with("--ref="):
			ref = a.substr(6)
		if a.begins_with("--refpause="):
			refpause = a.substr(11)
	# (the pause panel's picture alone, off, for a reference run on release/14-dec's minimap.gd and touch_grow.gd)
	if OS.get_cmdline_user_args().has("--pauseonly"):
		DP.DIAG_PAGE = false
		M = main
		dir = d
		await M._wait(61.0)
		M._mini.show_panel("pause")
		await M._wait(0.5)
		await _snap("p_pause_off")
		print("DIAGPAGE: the pause panel pictured")
		return
	print("DIAGPAGE switch as the game starts: %s" % ("ON" if DP.DIAG_PAGE else "OFF"))
	var was_on: bool = DP.DIAG_PAGE
	# --- 0 a minute of play, the sampler on (as main.gd _ready starts it when the game starts with the switch on) ---
	var has := false
	for c in M.get_children():
		if c is DP.Sampler:
			has = true
	if not has:
		M.add_child(DP.Sampler.new())
	print("DIAGPAGE a minute of play in %s (the hero standing)" % M.place)
	await M._wait(61.0)
	var pr := _row("IN PLAY, LAST MINUTE")
	print("DIAGPAGE   IN PLAY, LAST MINUTE: %s" % pr)
	print("DIAGPAGE   LAST 10 S: %s" % _row("LAST 10 S"))
	print("DIAGPAGE   FRAMES A SECOND (the engine's): %s" % _row("FRAMES A SECOND"))
	_line(DP.play_n > 0 and pr.begins_with("AVERAGE"), "a minute of play fed IN PLAY, LAST MINUTE (%d frames kept)" % DP.play_n)
	await _from_pause(refpause)
	# --- 1 OFF ---
	DP.DIAG_PAGE = false
	var ts = M.title_up(M.place)
	ts.pointer = Vector2(-50, -50)
	await M._wait(0.6)
	await _press_item(ts, "options")
	await _press_item(ts, "about")
	await M._wait(0.3)
	await _snap("d_about_off")
	if ref != "" and dir != "":
		var img := Image.load_from_file("%s/d_about_off.png" % dir)
		var r := Image.load_from_file(ref)
		var same: bool = r != null and r.get_size() == img.get_size()
		# (the page's own parts, its text column in its box and BACK, dot for dot; the picture behind moves with time (its sparks),
		# so outside them only counted. The same pictures dot for dot whole: release/14-dec's own --only=aboutpage run on each.)
		var v: Rect2 = ts._about_layout()["view"]
		var b: Rect2 = ts._about_layout()["back"]
		var parts := [Rect2(v.position - Vector2(3, 3), v.size + Vector2(6, 6)), b]
		var diff := 0
		var behind := 0
		if same:
			r.convert(img.get_format())
			var sc: float = float(img.get_width()) / ts._W()
			for y in img.get_height():
				for x in img.get_width():
					if r.get_pixel(x, y) != img.get_pixel(x, y):
						var gp := Vector2(x, y) / sc
						if parts.any(func(q): return (q as Rect2).has_point(gp)):
							diff += 1
						else:
							behind += 1
		_line(same and diff == 0, "OFF: the About page's column and BACK as release/14-dec's (%s), %s; %d dots of the moving sparks behind differ" % [ref.get_file(), ("%d dots differ" % diff) if same else "sizes differ", behind])
	else:
		print("DIAGPAGE (no --ref: the About page not compared)")
	await _taps(ts, 5, 0.0)
	await M._wait(0.2)
	_line(ts.page == "about", "OFF: five quick taps on VERSION leave it on About (page %s)" % ts.page)
	# --- 2 ON: the gesture ---
	DP.DIAG_PAGE = true
	DP.taps.clear()
	var play_before: int = DP.play_n
	await _taps(ts, 4, 0.0)
	await M._wait(0.2)
	_line(ts.page == "about", "ON: four quick taps do not open it (page %s)" % ts.page)
	await M._wait(3.3)
	await _taps(ts, 5, 0.8)
	await M._wait(0.2)
	_line(ts.page == "about", "ON: five slow taps (0.8 s apart) do not open it (page %s)" % ts.page)
	await M._wait(3.3)
	await _taps(ts, 5, 0.0)
	await M._wait(0.3)
	_line(ts.page == "diag", "ON: five quick taps on VERSION open it (page %s)" % ts.page)
	# (some frames and a second or two for the sampler)
	await M._wait(1.5)
	_line(DP.play_n == play_before, "the title screen feeds nothing into IN PLAY (%d frames kept before, %d now)" % [play_before, DP.play_n])
	# --- 3 the rows ---
	var empty: Array = []
	for part in DP.parts(M):
		for r in part:
			if str(r[0]) == "":
				print("DIAGPAGE   -- %s" % r[1])
				continue
			var v := str(r[1]).strip_edges()
			print("DIAGPAGE   %s: %s" % [r[0], v])
			if v == "" or v == "null" or v == "<null>" or v == "nan" or v == "-1" or v.contains(" -1") or v.contains("nan"):
				empty.append(r[0])
	_line(empty.is_empty(), "every row of parts 1 to 4 has a value%s" % ("" if empty.is_empty() else ": EMPTY " + ", ".join(empty)))
	await _snap("d_open")
	var L: Dictionary = DP.layout(ts)
	_line(DP.drawn_bottom <= float(L["foot"]) - 2.0, "parts 1 to 4 end above the buttons (lowest line ends at %.0f, the buttons begin at %.0f)" % [DP.drawn_bottom, L["foot"]])
	var pt: float = TouchGrow.points_per_game_px(M)
	var bh: float = (L["back"] as Rect2).size.y
	_line(bh * pt >= 44.0 - 0.01, "the buttons %.0f game px tall, %.1f points (a game pixel %.2f points here)" % [bh, bh * pt, pt])
	var inside := true
	for k in ["back", "test", "copy"]:
		var b: Rect2 = L[k]
		inside = inside and b.position.x >= 0.0 and b.end.x <= ts._W() and b.end.y <= ts._H()
	_line(inside, "the three buttons are on the screen, apart: BACK %s, TEST %s, COPY %s" % [L["back"], L["test"], L["copy"]])
	# --- 4 the one-byte test, COPY ---
	ts.press_at((L["test"] as Rect2).get_center())
	await _frames(3)
	var t0 := Time.get_ticks_msec()
	while DP.busy and Time.get_ticks_msec() - t0 < 60000:
		await _frames(5)
	var ran: bool = not DP.busy and DP.test_lines.size() >= 3
	for l in DP.test_lines:
		print("DIAGPAGE   TEST: %s" % l)
	_line(ran, "the one-byte test ran and printed its numbers (%d lines)" % DP.test_lines.size())
	await M._wait(0.3)
	await _snap("d_after_test")
	if DisplayServer.has_feature(DisplayServer.FEATURE_CLIPBOARD):
		DisplayServer.clipboard_set("")
		ts.press_at((L["copy"] as Rect2).get_center())
		await _frames(3)
		var c := DisplayServer.clipboard_get()
		_line(c.begins_with("WORDSMITH DIAGNOSTICS") and c.contains("ONE-BYTE") and c.contains("VERSION"), "COPY put the page on the clipboard (%d characters)" % c.length())
		print("DIAGPAGE --- the clipboard ---\n%s\nDIAGPAGE --- end ---" % c)
	else:
		print("DIAGPAGE (this machine has no clipboard: COPY not checked)")
	# --- 5 back ---
	ts.press_at((L["back"] as Rect2).get_center())
	await _frames(3)
	_line(ts.page == "about", "BACK returns to About (page %s)" % ts.page)
	await _taps(ts, 5, 0.0)
	await _frames(3)
	await _key(KEY_ESCAPE)
	_line(ts.page == "about", "Esc returns to About (page %s)" % ts.page)
	DP.DIAG_PAGE = was_on
	print("DIAGPAGE: %d checks, %d wrong" % [n, bad])
