## THE TEST SWITCHES, OPEN OR SHUT (the launch audit's `test-switches`): every switch the game reads from the command line
## (`--only=`, `--vendors=on`, `--androidfit=`, ...) or from the environment (`WS_...`) is read through here, and nowhere else in
## the game's own scripts. Open in the editor's binary (the checks, the pack started with it) and in a debug export; shut in a
## release export, the builds the stores and players get: there every switch reads as never given, and the game starts as a
## player's. (The checks' own scripts read theirs directly: they run only by a switch this shuts.)
extends RefCounted


## Whether the test switches are obeyed here.
static func open() -> bool:
	return OS.has_feature("editor") or OS.is_debug_build()


static var _told := false


## The command line's own arguments (after `--`), or none when shut (said once on the log, which a player never sees).
static func args() -> PackedStringArray:
	if open():
		return OS.get_cmdline_user_args()
	if not _told and not OS.get_cmdline_user_args().is_empty():
		_told = true
		print("TEST SWITCHES SHUT (a release build): ignored %s" % " ".join(OS.get_cmdline_user_args()))
	return PackedStringArray()


## An environment variable's value, or "" when shut.
static func env(name: String) -> String:
	return OS.get_environment(name) if open() else ""


## Whether an environment variable is set, never when shut.
static func has_env(name: String) -> bool:
	return open() and OS.has_environment(name)
