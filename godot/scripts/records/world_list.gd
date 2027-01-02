## THE WORLD'S LIST AND FRIENDS (his words: “a leaderboard that has best global depth and your ranking within that.  Friends as well so you can see what they're playing and how deep
## they've gotten”; asked whose servers: “Apple's and Google's own”). What the record stone's page (record_page.gd) asks for the lists of other players, and what it is told.
##   ON: OFF until he has seen the page and said yes. `--worldlist=1` for a run.
## Nothing here runs before the page asks: no sign-in, no network, nothing at the start of the game.
##   list(tab, whose)   what there is now: {state: "there", ...} or {state: "asked" / "missing", says: the one line, button: what mends it, "" if nothing does}
##     heroes, friends: {rows}: every friend and the player, deepest first
##     heroes, world:   {top: the deepest six, near: the six round the player, me: the player's place (0: none), all: how many players there are}
##     daily:           the same, with times, fastest first
##     a row: {name, rank, cls, floor or ms, me: the player's own, attacks: [[the attack's name, words in front, words behind], three]}
extends RefCounted

static var ON := false
## (the checks' and the stills': {"heroes friends": a list, ...}, in place of the phone's own)
static var told := {}


static func list(tab: String, whose: String) -> Dictionary:
	return told.get(tab + " " + whose, {"state": "missing", "says": "THE WORLD'S LIST IS ONLY ON IPHONE AND ANDROID.", "button": ""})


static func ask(_tab: String, _whose: String) -> void:
	pass


static func connect_up(_tab: String, _whose: String) -> void:
	pass

