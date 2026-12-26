## THE TEST SWITCHES, OPEN OR SHUT (the launch audit's `test-switches`): every switch the game reads from the command line
## (`--only=`, `--vendors=on`, `--androidfit=`, ...) or from the environment (`WS_...`) is read through here, and nowhere else in
## the game's own scripts. Open in the editor's binary (the checks, the pack started with it) and in a debug export; shut in a
## release export, the builds the stores and players get: there every switch reads as never given, and the game starts as a
## player's. (The checks' own scripts read theirs directly: they run only by a switch this shuts.)
## Both are worked out once, the first time they are asked, and kept: neither can change while the game runs, and main.gd _arg is
## asked every frame, so after the first no call goes to the OS.
extends RefCounted

static var _open = null
static var _args = null


## Whether the test switches are obeyed here.
static func open() -> bool:
	if _open == null:
		_open = OS.has_feature("editor") or OS.is_debug_build()
	return bool(_open)


## The command line's own arguments (after `--`), or none when shut (said once on the log, which a player never sees).
static func args() -> PackedStringArray:
	if _args == null:
		var given := OS.get_cmdline_user_args()
		if open():
			_args = given
		else:
			_args = PackedStringArray()
			if not given.is_empty():
				print("TEST SWITCHES SHUT (a release build): ignored %s" % " ".join(given))
		# (THE TEST PAGE, test_page.gd: what a tester has switched on there, after what is given here; nothing without its own gate)
		_args.append_array(preload("res://scripts/test_page.gd").flags())
		# (EVERYTHING IS ON, everything_on.gd: what was behind switches, as if it had been given here, last of all)
		_args.append_array(preload("res://scripts/everything_on.gd").flags(_args))
	return _args


## What is said of `name`, the first that says it; "" nothing. (Asked every frame: looked up, not looked through.)
static var _said = null
static func arg(name: String) -> String:
	if _said == null:
		_said = {}
		for a in args():
			if a.begins_with("--") and a.contains("="):
				var k := a.substr(2).get_slice("=", 0)
				if not _said.has(k):
					_said[k] = a.split("=", true, 1)[1]
	return _said.get(name, "")


## An environment variable's value, or "" when shut.
static func env(name: String) -> String:
	return OS.get_environment(name) if open() else ""


## Whether an environment variable is set, never when shut.
static func has_env(name: String) -> bool:
	return open() and OS.has_environment(name)
