## THUMBS CLEAR (the launch audit of 13 Dec 2026, its finding `thumbs`: "The flask and LEVEL UP sit where thumbs land"; his pick, 15
## Dec 2026, by pop-up, that the helpers start the small fixes: “Yes, small fixes (Recommended)”). With fingers:
##   THE FLASK, out from under the left thumb's resting place (the bottom left corner, where the stick is put down), up to the top
##     left, beside the life globe it fills, right of the gold and the level: a thumb reaches it on purpose, never by resting; it is
##     out of the attack area (the right 60%) and far from where a thumb rests on either side, ONE HAND's too.
##   LEVEL UP AND NEW TALENT, out of the attack area (they stood at the bottom middle, where a tap meant as an attack opened the gear
##     screen in a fight), to the left column, under the INVENTORY button that opens the same screen; what has just happened is
##     written under them.
##   A THUMB PUT DOWN ON THE FLASK AND PUSHED WALKS (FLASK_STICK, below): a drag that begins on the flask is the stick's, a tap on it
##     drinks (on its lift, not on its touch), a thumb resting on it does nothing. No look of its own: it can stand alone.
## THUMBS_CLEAR ON since 15 Dec 2026: shown the before and the after with the thumbs' places drawn over them and asked whether it
## should go into that evening's update, his pick: “Yes, tonight (Recommended)” (`--thumbsclear=0/1` for a run, through
## main._arg). FLASK_STICK, its own switch, stays off (`--flaskstick=0/1`): it is on with THUMBS_CLEAR whatever it is.
extends RefCounted

static var THUMBS_CLEAR := true
static var FLASK_STICK := false


## Whether the flask and LEVEL UP stand clear of the thumbs.
static func clear(main) -> bool:
	if main != null and main.has_method("_arg") and main._arg("thumbsclear") != "":
		return main._arg("thumbsclear") == "1"
	return THUMBS_CLEAR


## Whether a drag that begins on the flask is the stick's (and a tap on it drinks on its lift).
static func flask_stick(main) -> bool:
	if clear(main):
		return true
	if main != null and main.has_method("_arg") and main._arg("flaskstick") != "":
		return main._arg("flaskstick") == "1"
	return FLASK_STICK
