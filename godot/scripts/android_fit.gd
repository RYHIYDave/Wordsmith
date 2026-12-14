## ANDROID'S SCREEN FITTED (his words, 13 Dec 2026, on an Android phone: “Android screen is getting cut off in the corners and the
## inventory proportions are wrong”). Two things, on Android only, behind ANDROID_FIT (ON at his yes to its pictures:
## docs/mockups/android_screen/; `--androidfit=1` (or `0`) for a run, `--android=1` to act as Android in the checks):
##   THE CORNERS. With edge to edge and immersive mode the engine reports the camera's cut-out alone as unsafe (Godot 4.7.2,
##   GodotIO.getDisplaySafeArea: WindowInsetsCompat.Type.displayCutout() in immersive mode), never the screen's rounded corners,
##   and the cut-out on one side only: so the small map, the pause button, the swipe plate and the gear screen's DONE and RUNES sat
##   under the corners, and with the phone turned over the camera's side was the unguarded one. Fitted, both sides are kept in by
##   the same amount: the larger of the cut-out's and 0.55 of the corners' radius (a box 4 game pixels from the top or bottom is
##   then clear of a corner); top and bottom as before.
##   THE WIDTH. Where the game, less its kept-in sides, would be under 420 game pixels wide (an unfolded folding phone: 362), the gear screen's tabs, its
##   stats and its bag run off it; fitted, the next smaller whole scale is taken (the folding phone: 544 wide).
## The corners' radius: `--corner=<screen px>` in the checks; on a phone 0.1 of the screen's short side (the radius Android's
## RoundedCorner reports is not read: the engine does not pass it on).
## Off, or not Android (an iPhone, a computer): exactly as before. Checked by `--only=androidscreen` (check_android_screen.gd).
extends RefCounted

## (ON at his pick, 13 Dec 2026, by pop-up, shown its picture at his Pixel's shape: “Yes, put it in (Recommended)”)
static var ANDROID_FIT := true
## (the least game width the gear screen fits)
const MIN_W := 420.0
## (how far in from each side, as a share of the corners' radius)
const CORNER_IN := 0.55


static func on(main) -> bool:
	var sw := ANDROID_FIT
	if main != null and main.has_method("_arg") and main._arg("androidfit") != "":
		sw = main._arg("androidfit") == "1"
	var android: bool = OS.get_name() == "Android" or (main != null and main.has_method("_arg") and main._arg("android") == "1")
	return sw and android


## The scale (screen pixels to a picture pixel, two picture pixels to a game pixel) for a window `dw` wide: `k`, or smaller
## while the game would be under MIN_W game pixels wide.
static func scale(main, k: int, dw: float, dh: float = 0.0) -> int:
	if not on(main):
		return k
	# (the width left once both sides are kept in from the corners)
	var side := ceilf(_radius(main, dw, dh) * CORNER_IN)
	while k > 1 and (dw - 2.0 * side) / (2.0 * k) < MIN_W:
		k -= 1
	return k


static func _radius(main, w: float, h: float) -> float:
	if main != null and main.has_method("_arg") and main._arg("corner") != "":
		return float(main._arg("corner"))
	return 0.1 * minf(w, h) if h > 0.0 else 0.0


## The unsafe band at each edge, screen pixels [l, t, r, b]: as the phone reports it, or fitted.
static func cut(main, c: Array, win: Vector2i) -> Array:
	if not on(main):
		return c
	var radius := _radius(main, float(win.x), float(win.y))
	var side: float = maxf(maxf(float(c[0]), float(c[2])), ceilf(radius * CORNER_IN))
	return [side, c[1], side, c[3]]
