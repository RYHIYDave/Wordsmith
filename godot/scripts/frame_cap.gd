## THE FRAME CAP (his note of 13 Dec 2026, on his Pixel: it “heats up badly”): nothing held the game's frames a second, so on a
## 90 or 120 Hz Android screen it may draw 90 or 120 a second. FRAME_CAP above 0 holds a phone to that many (Engine.max_fps, set
## once as the game starts); 0 is no cap. ON AT 60 SINCE 17 DEC 2026, his pick (16 Dec 2026, by pop-up, asked whether to hold
## Android to 60 in the next update): “Yes, 60 on Android (Recommended)”; the option read: "Every Android phone is held to 60
## frames a second from tomorrow evening's update, as the iPhone already is."
##   THE DEFAULT (FRAME_CAP) IS ANDROID'S ALONE: a real Android phone, or a run acting as one with `--android=1`. Never an iPhone
##   (he was told nothing changes there; it is held to 60 by its own screen's sync already), never a computer, and never a check
##   run with `--touch=1` alone (it would hold every such run to 60 real frames a second).
##   `--framecap=<n>` for a run, on any phone or a run acting as one (`--android=1` or `--touch=1`): n frames a second, 0 no cap.
## The game's speed does not change with it: its moves go by the time each frame took. The hidden page (diag_page.gd) says which is
## in force, and its FRAME CAP button steps it on any phone for that run. Checked by `--only=framecap`.
extends RefCounted

static var FRAME_CAP := 60
## (what was set as the game started: 0, none)
static var applied := 0


## The cap this run asks for: `--framecap=<n>` when given; else FRAME_CAP on Android alone; else none.
static func wanted(main) -> int:
	if main != null and main.has_method("_arg") and main._arg("framecap") != "":
		return maxi(0, int(main._arg("framecap")))
	return maxi(0, FRAME_CAP) if android(main) else 0


## Whether the game is on an Android phone (or acting as one in a check: `--android=1`).
static func android(main) -> bool:
	if OS.get_name() == "Android":
		return true
	return main != null and main.has_method("_arg") and main._arg("android") == "1"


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


## (set from the hidden page for this run only: nothing kept; the game starts next time as FRAME_CAP says on Android, uncapped elsewhere)
static var by_tap := false


## THE HIDDEN PAGE'S FRAME CAP button (diag_page.gd): from what is in force, 60 to 30, 30 to NO CAP, NO CAP to 60 (on Android,
## capped at 60 from the start: 30, NO CAP, 60 again), for this run only, on any phone; on a computer nothing. Engine.max_fps set at the tap, once.
static func step(main) -> void:
	if not phone(main):
		return
	set_for_run({0: 60, 60: 30}.get(applied, 0))


static func set_for_run(n: int) -> void:
	Engine.max_fps = maxi(0, n)
	applied = maxi(0, n)
	by_tap = true


## The hidden page's row: "NO CAP", "CAPPED AT 60", and, set there, "(THIS RUN, TAP FRAME CAP)".
static func said_page() -> String:
	var s := ("CAPPED AT %d" % applied) if applied > 0 else "NO CAP"
	return s + (" (THIS RUN, TAP FRAME CAP)" if by_tap else "")


## For the hidden page: "no cap" or "capped at 60".
static func said() -> String:
	return ("capped at %d" % applied) if applied > 0 else "no cap"
