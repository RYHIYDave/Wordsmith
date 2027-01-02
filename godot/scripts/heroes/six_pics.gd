## THE SIX'S BUTTONS (HEROES6): a picture a move, tap, hold and big move, on a sheet of their own beside the bar's (assets/hud/six.png, painted by
## tools/heroes6_buttons.py: a row a hero, 32 by 32 dots, a dot between). hud.gd _pic and _pic_size, inventory.gd _hud_pic and class_cards.gd ask here for
## what the bar's own sheet does not hold; nobody else's moves have these names.
extends RefCounted

const SHEET := "res://assets/hud/six.png"
const NAMES := ["reap", "boneburst", "harvest", "stab", "lastone", "juggle", "cshot", "keg", "cbig", "thrust", "finish", "discus", "flail", "ward", "judge", "wandshot", "wandfan", "dance", "twincut", "twinfinish", "heads", "nova", "encore", "caught"]


## Its place on the sheet, as hud.json's pics say theirs; [] for a name that is not here.
static func at(key: String) -> Array:
	var i := NAMES.find(key.trim_prefix("ability:")) if key.begins_with("ability:") else -1
	return [] if i < 0 else [(i % 3) * 33, floori(i / 3.0) * 33, 32, 32, 16, 16]


## (kept: a picture nobody holds is let go as soon as it is drawn, and the button is a white square)
static var _tex: Texture2D
static func tex() -> Texture2D:
	if _tex == null:
		_tex = load(SHEET)
	return _tex
