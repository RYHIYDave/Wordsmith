## THE LANDS BEYOND THE TWENTY FLOORS that paint themselves: the battle that stopped (snow/battle.gd), the herd of walking beasts and the logging
## camp (jungle/). Each is a card of the portal's (portal_run.gd CARDS, `laying` its name) laid in the place of one of the twenty floors, whose number it
## borrows for its song, its strength and its kind of ground; the floor's own files are not touched, and without the card the floor is as it always was.
##   ONE LINE A LAND, here; its rows in portal_run.gd CARDS and who_lives.gd ROWS, PLACES. main.gd asks `called` as a floor is about to be laid,
##   `files` what its files are called, `make` for the land itself.
## FOR US: `--wildland=battle` lays it wherever its floor is asked for (`--place=floor7`), without the portal.
extends RefCounted

const LANDS := {
	"battle": {"floor": 7, "script": "res://scripts/snow/battle.gd", "boss": "drummer"},
}
## PICTURES FIRST: WHICH OF THEM ARE DEALT. One whose name does not stand here stays out of every hero's deck, out of the bosses' list and out of the
## game, until the owner has said yes to it: then its name goes in here, and that is all. `--lands=battle,herd` for a run.
static var DEALT: Array = []


static func dealt_now(name: String) -> bool:
	return DEALT.has(name)


## Whether a boss is of a land that is not dealt: no list names him (boss_door.gd).
static func hidden(boss: String) -> bool:
	return LANDS.keys().any(func(k): return str(LANDS[k].get("boss", "")) == boss and not DEALT.has(k))


## (the land that is asked for now: "" none)
static var asked := ""
## (whose fight alone is asked for: boss_door.gd lift)
static var alone := ""


static func called(main, dealt: bool, laying: String) -> void:
	asked = laying if dealt and LANDS.has(laying) else ""
	if not dealt and LANDS.has(main._arg("wildland")):
		asked = main._arg("wildland")
	# (THE BOSS DOOR and the list of the bosses: his own land: boss_door.gd)
	for k in LANDS:
		if not dealt and alone != "" and alone == str(LANDS[k].get("boss", "")):
			asked = k


## The name of the files of `where`, if it is one of these lands now; "" else.
static func files(where: String) -> String:
	return asked if asked != "" and where == "floor%d" % int(LANDS[asked]["floor"]) else ""


## The land itself, for a place that lays itself (not by look.gd); null else.
static func make(where: String):
	var f := files(where)
	return load(str(LANDS[f]["script"])).new() if f != "" and LANDS[f].has("script") else null


## (main.gd _build) Laid on the place's ground. A land has `main`, `hero`, `stands`, `map`; and `lay(ground, map)`.
static func lay(main, ground: Node2D, flats: Node2D, stands) -> void:
	var w = main.wild
	w.main = main
	w.hero = main.hero
	w.stands = stands
	if "flats" in w:
		w.flats = flats
	w.lay(ground, main.map)
	main._place.add_child(w)


## How far one sees there: `SEES` tiles all round him, if the land says so.
static func sight(w, sight_) -> void:
	sight_.all = false
	sight_.open_to = int(w.SEES) if "SEES" in w else 17


## (main.gd _build, its foes laid) Its own folk, its own light: `CORNERS`, how dark the screen's corners are.
static func begin(main, monsters) -> void:
	main.wild.monsters = monsters
	main.wild.begin()
	main._veil.material.set_shader_parameter("veil_a", 0.0)
	main._veil.material.set_shader_parameter("deep", float(main.wild.CORNERS) if "CORNERS" in main.wild else 0.26)
