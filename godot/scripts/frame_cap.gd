## THE FRAME CAP (his note of 13 Dec 2026, on his Pixel: it “heats up badly”): nothing held the game's frames a second, so on a
## 90 or 120 Hz Android screen it may draw 90 or 120 a second. FRAME_CAP above 0 holds a phone to that many (Engine.max_fps, set
## once as the game starts); 0 is no cap, as before. Never on a computer. OFF (0) till his word; `--framecap=<n>` for a run, and
## `--android=1` or `--touch=1` to act as a phone in the checks (as android_fit.gd). The game's speed does not change with it:
## its moves go by the time each frame took. The hidden page (diag_page.gd) says which is in force. Checked by `--only=framecap`.
extends RefCounted

static var FRAME_CAP := 0
## (what was set as the game started: 0, none)
static var applied := 0


## The cap this run asks for.
static func wanted(main) -> int:
	var n := FRAME_CAP
	if main != null and main.has_method("_arg") and main._arg("framecap") != "":
		n = int(main._arg("framecap"))
	return maxi(0, n)


## Whether the game is on a phone (or acting as one in a check).
static func phone(main) -> bool:
	if OS.has_feature("mobile"):
		return true
	return main != null and main.has_method("_arg") and (main._arg("android") == "1" or main._arg("touch") == "1")


## As the game starts (main.gd _ready): the cap set, on a phone only.
static func apply(main) -> void:
	var n := wanted(main)
	if n > 0 and phone(main):
		Engine.max_fps = n
		applied = n


## For the hidden page: "no cap" or "capped at 60".
static func said() -> String:
	return ("capped at %d" % applied) if applied > 0 else "no cap"
