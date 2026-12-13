## THE TITLE THEME LET GO OF FOR GOOD AS THE GAME BEGINS (main.gd _title_down, title.gd, music.gd title_music; the launch audit's
## sound part found it playing on under the game after a pick made outside the start screen's own frame). `--only=titletheme`.
## Each way of leaving the start screen, and 2 s after it every music player read: is music_title.ogg still playing?
##   a TAP on NEW GAME, a hero's card and CONFIRM (real mouse presses through Input.parse_input_event); a TAP on CONTINUE; the ENTER
##   key on CONTINUE (a real key event); a DIRECT EMIT of `resumed` from a script's coroutine; and last the start screen raised again:
##   its theme comes back. TITLETHEME lines, OK or WRONG, and a total.
extends RefCounted

var M
var n := 0
var bad := 0


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad += 1
	print("TITLETHEME %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


func _secs(s: float) -> void:
	var t := 0.0
	while t < s:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()


## The title theme's players still playing: [file, volume dB] each.
func _theme() -> Array:
	var out: Array = []
	for c in M.music.get_children():
		if c is AudioStreamPlayer and c.playing and c.stream != null and c.stream.resource_path.get_file() == "music_title.ogg":
			out.append("%s at %.1f dB" % [c.stream.resource_path.get_file(), c.volume_db])
	return out


## Every music player playing (for the lines).
func _all() -> Array:
	var out: Array = []
	for c in M.music.get_children():
		if c is AudioStreamPlayer and c.playing and c.stream != null:
			out.append("%s %.1f dB" % [c.stream.resource_path.get_file(), c.volume_db])
	return out


## (between the ways: every title theme player stopped, as a fresh start has none)
func _clear() -> void:
	M.music.title_music(false)
	for c in M.music.get_children():
		if c is AudioStreamPlayer and c.stream != null and c.stream.resource_path.get_file() == "music_title.ogg":
			c.stop()
			c.queue_free()
	await _frames(2)


## A real press: mouse down and up at game point `p` of control `node` (its canvas transform; game pixels are 2 of its own).
func _tap(node: Control, p: Vector2) -> void:
	var at: Vector2 = node.get_global_transform_with_canvas() * (p * 2.0)
	for down in [true, false]:
		var e := InputEventMouseButton.new()
		e.button_index = MOUSE_BUTTON_LEFT
		e.pressed = down
		e.position = at
		e.global_position = at
		Input.parse_input_event(e)
		await _frames(2)


func _key(k: Key) -> void:
	for down in [true, false]:
		var e := InputEventKey.new()
		e.keycode = k
		e.physical_keycode = k
		e.pressed = down
		Input.parse_input_event(e)
		await _frames(2)


func _item(ts, id: String):
	var items: Array = ts._items()
	var L: Dictionary = ts.layout()
	for i in items.size():
		if items[i][0] == id:
			return (L["rects"][i] as Rect2).get_center()
	return null


func _gone(secs: float) -> bool:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += 1.0 / 60.0
		if M._title == null:
			return true
	return false


func _after(way: String) -> void:
	var left: bool = await _gone(6.0)
	await _secs(2.0)
	var th := _theme()
	print("TITLETHEME %s: %s; music playing: %s" % [way, "THEME PLAYING" if not th.is_empty() else "THEME GONE", _all()])
	_line(left and th.is_empty(), "%s: the start screen %s; 2 s later the title theme %s" % [way, "gone" if left else "STILL UP", "gone" if th.is_empty() else "STILL PLAYING " + str(th)])


func run(main, _hero, _dir: String) -> void:
	M = main
	await _secs(1.0)
	var place: String = M.place
	# 1. A TAP: NEW GAME, a hero's card, CONFIRM
	await _clear()
	var ts = M.title_up(place)
	await _secs(1.5)
	await _tap(ts, _item(ts, "new"))
	await _secs(0.5)
	var cc = ts.cards
	if cc != null:
		var L: Dictionary = cc._layout()
		await _tap(cc, (L["cards"][(cc.K["order"] as Array).find("warrior")] as Rect2).get_center())
		await _secs(0.3)
		await _tap(cc, (cc._layout()["confirm"] as Rect2).get_center())
	await _after("TAP on NEW GAME, the Warrior's card, CONFIRM")
	# 2. A TAP on CONTINUE
	await _clear()
	ts = M.title_up(M.place)
	ts.resume = "Warrior, level 1, dungeon 1"
	ts.saved_cls = "warrior"
	await _secs(1.5)
	await _tap(ts, _item(ts, "resume"))
	await _after("TAP on CONTINUE")
	# 3. ENTER on CONTINUE
	await _clear()
	ts = M.title_up(M.place)
	ts.resume = "Warrior, level 1, dungeon 1"
	ts.saved_cls = "warrior"
	await _secs(1.5)
	await _key(KEY_ENTER)
	await _after("ENTER on CONTINUE")
	# 4. A DIRECT EMIT from a script's coroutine
	await _clear()
	ts = M.title_up(M.place)
	ts.resume = "Warrior, level 1, dungeon 1"
	ts.saved_cls = "warrior"
	await _secs(1.5)
	ts.resumed.emit()
	await _after("DIRECT EMIT of resumed from a coroutine")
	# 5. The start screen up again: its theme back
	await _clear()
	ts = M.title_up(M.place)
	await _secs(1.5)
	var back := _theme()
	_line(back.size() == 1, "the start screen raised again: its theme plays (%s)" % [back])
	M._title_down()
	await _secs(2.0)
	_line(_theme().is_empty(), "and let go of again: gone")
	print("TITLETHEME: %d checks, %d WRONG" % [n, bad])
