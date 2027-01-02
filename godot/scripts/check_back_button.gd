## ANDROID'S BACK BUTTON (back_button.gd): `--only=backbutton`. The back request sent as Android sends it (the notification the
## engine gives every node) in each state, and what came of it, a line each; first, whether the engine itself would quit the app
## on back (SceneTree quit_on_go_back, from project.godot). Then the sum, BACK.
extends RefCounted

var M
var h
var n := 0
var bad: Array = []


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("BACK %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _frames(k: int) -> void:
	for i in k:
		await M.get_tree().process_frame


func _back() -> void:
	M._notification(Node.NOTIFICATION_WM_GO_BACK_REQUEST)
	await _frames(6)


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	var BB = load("res://scripts/back_button.gd") if ResourceLoader.exists("res://scripts/back_button.gd") else null
	if BB != null:
		BB.dry = true
	M.go_to("floor1", "start")
	await M._wait(2.0)
	h.unhurt = true
	var mini = M._mini
	var inv = M._inv
	_line(not M.get_tree().quit_on_go_back, "the engine's own quit on back: %s (on, every press of back closes the app)" % ("on" if M.get_tree().quit_on_go_back else "off"))
	# IN A DUNGEON
	await _back()
	_line(mini.open == "pause", "in play, nothing open: back opens the pause panel (open '%s')" % mini.open)
	await _back()
	await _frames(4)
	_line(mini.open == "" and not M.get_tree().paused, "in the pause panel: back goes on with the game (open '%s', held %s)" % [mini.open, M.get_tree().paused])
	mini.show_panel("pause")
	await _frames(3)
	mini._press("sound")
	await _frames(3)
	await _back()
	_line(mini.open == "pause" and not mini.audio, "in the audio options: back to the pause panel (open '%s', audio %s)" % [mini.open, mini.audio])
	await _back()
	await _frames(4)
	inv.toggle()
	await _frames(4)
	await _back()
	_line(not inv.visible and mini.open == "", "the gear screen: back closes it (open %s, panel '%s')" % [inv.visible, mini.open])
	await _frames(4)
	mini.toggle_map()
	await _frames(4)
	var up: bool = mini.plain.large
	await _back()
	_line(up and not mini.plain.large and mini.open == "", "the large map: back closes it (was up %s, up now %s, panel '%s')" % [up, mini.plain.large, mini.open])
	await _frames(4)
	_line(M.get_tree().paused == false and h.alive and not M._beginning_again, "after all of it the run goes on: held %s, alive %s, begun again %s" % [M.get_tree().paused, h.alive, M._beginning_again])
	# IN TOWN
	M.go_to("town", "start")
	await M._wait(2.0)
	for sv in ["armourer", "stash", "stranger"]:
		if sv == "armourer":
			M.open_shop(sv)
		else:
			inv.open_service(sv)
		await _frames(6)
		var was: bool = inv.visible
		await _back()
		_line(was and not inv.visible and mini.open == "", "in town, the %s's screen: back closes it (was up %s, up now %s, panel '%s')" % [sv, was, inv.visible, mini.open])
		await _frames(4)
	# THE START SCREEN
	var ts = M.title_up(M.place)
	await M._wait(0.5)
	ts.page = "options"
	await _frames(3)
	await _back()
	_line(ts.page == "menu" and M._title != null, "the start screen's options: back to its menu (page '%s', still up %s)" % [ts.page, M._title != null])
	ts.open_lexicon()
	await _frames(3)
	var lx: bool = M.has_node("DailyPanel")
	await _back()
	_line(lx and not M.has_node("DailyPanel") and M._title != null, "the start screen's Lexicon: back closes it (open %s, now %s)" % [lx, M.has_node("DailyPanel")])
	ts.open_cards()
	await _frames(4)
	var cu: bool = ts.cards != null
	await _back()
	await _frames(4)
	_line(cu and ts.cards == null and M._title != null, "the class cards: back to the start screen (were up %s, up now %s)" % [cu, ts.cards != null])
	var said := ""
	if BB != null:
		said = BB.pressed(M)
	_line(said == "quit" and M.get_tree().quit_on_go_back == false, "the start screen's menu, nothing over it: back saves and leaves the app ('%s')" % said)
	M._title_down()
	M.get_tree().paused = false
	await _frames(4)
	# A FALLEN HERO'S SCREEN: back never ends a run
	M.go_to("floor1", "start")
	await M._wait(2.0)
	h.unhurt = false
	h.stays_down = true
	h.life = 0.0
	h._fall()
	var t := 0.0
	while t < 6.0 and mini.open != "death":
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	await _back()
	await _frames(10)
	_line(mini.open == "death" and not M._beginning_again, "a fallen hero's screen: back does nothing, the screen stays and nothing begins again (panel '%s', begun again %s)" % [mini.open, M._beginning_again])
	print("BACK: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])
