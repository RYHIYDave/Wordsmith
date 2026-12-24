## ANDROID'S BACK BUTTON (the launch audit, 13 Dec 2026, phone-ux H; his pick: “Yes, into tonight's update (Recommended)”).
## Before, the engine's own quit-on-back was on and the game only saved: a press of back closed the app from any screen, where a
## player means it to close the screen on top. Now (project.godot application/config/quit_on_go_back=false; main.gd
## _notification): back does what Esc does, which closes the topmost thing that has a way out (the gear screen with a shop, a
## town service, the Lexicon or a lesson on it, the large map, the audio options, the class cards, the title's Lexicon, options
## and level select, the Boss Door's list), else opens the pause panel, and in the pause panel goes on with the game. On the start
## screen's own menu, with nothing over it, it leaves the app, as Android expects, the save as it stands kept (main.gd save_now
## writes nothing while the start screen is up, as before). It never ends a run (Esc never presses "End run"; on a fallen hero's
## screen Esc does nothing). An iPhone has no back button; a mouse, keys and a controller are untouched. Checked by `--only=backbutton`
## (check_back_button.gd).
extends RefCounted

## (for the check: what back would do, without leaving the app)
static var dry := false


## Back pressed: "quit" (the start screen's menu: saved, the app left) or "escape" (as Esc).
static func pressed(main) -> String:
	# (THE DAILY FLOOR's panel over everything: it closes; the end's is left by its own button: daily/daily_panel.gd)
	if main.has_node("DailyPanel"):
		var dp = main.get_node("DailyPanel").get_child(0)
		if not dp.at_end:
			dp.close()
		return "daily"
	if main._title != null:
		var ts = main._title.get_child(0) if main._title.get_child_count() > 0 else null
		if ts != null and ts.get("cards") == null and not bool(ts.get("lex_open")) and str(ts.get("page")) == "menu":
			main.save_now()
			if not dry:
				main.get_tree().quit()
			return "quit"
	_tap_escape(main)
	return "escape"


## Esc pressed this frame and let go the next, as a key's (pad.gd _tap_key).
static func _tap_escape(main) -> void:
	_key(true)
	main.get_tree().process_frame.connect(func() -> void: _key(false), CONNECT_ONE_SHOT)


static func _key(down: bool) -> void:
	var e := InputEventKey.new()
	e.keycode = KEY_ESCAPE
	e.physical_keycode = KEY_ESCAPE
	e.pressed = down
	Input.parse_input_event(e)
