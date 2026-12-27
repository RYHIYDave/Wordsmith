## EVERYTHING IS ON: what was made behind switches is the game now, for whoever opens it (26 Dec 2026). ONE LIST, IN ONE PLACE: each switch keeps its own name and its own
## place, and is read here as if it had been given on the command line, after whatever really was (test_switches.gd args): so `--name=0` still turns any one of them off where
## the test switches are open, and a fault can be found by halves. `--everything=0`: none of this list, the game as it was before.
##   ONE MORE THING ON: its flag, a word here. One off again: its word out. A name nobody reads does nothing: it may stand here before its parts have come in.
extends RefCounted

const ON := {
	"the new way to play": ["run=1", "portalrun=1", "hordes=1"],
	"swipe, and swipe and hold": ["swipeholdall=1", "heroedge=1", "crowdblows=1"],
	"the six heroes one knew": ["warrioranew=1", "warriormoves=1", "paintedmoves=1", "rangeranew=1", "animalsanew=1", "mageanew=1", "brawleranew=1", "tinkereranew=1", "tinkturrets=1",
		"tinkdragons=1", "demonhero=1", "heroglowbehind=1", "swipetrue=1", "cardstrue=1", "talentstrue=1"],
	"the new heroes": ["heroes6=1", "necronew=1"],
	"words and melds": ["fireanew=1"],
	"the floors, the town": ["placesanew=all", "townanew=1"],
	"things, pages, the title": ["itemsanew=1", "titleanew=1", "menusanew=1"],
	# (the fights that are finished: anew.gd DONE)
	"the bosses": ["newfights=done", "roomsigns=1", "farsigns=1", "fromfar=1", "censorlight=1", "censorbusts=1"],
	"the small ones": ["deadanew=1", "cultanew=1", "mountainsmall=1", "golemhurl=1", "mountaintwo=1", "golemright=1", "dancersanew=1", "citysmall=1", "citytwo=1", "palacesmall=1",
		"palaceguards=1", "knightsweep=1", "smalltrolls=1"],
	"the new places": ["chiefjungle=1", "chainedshore=1", "lastmooring=1"],
	"red bars": ["redbars=1"],
	"the strongholds' doors, and the hint of the first one": ["strongdoor=1"],
}


## Its flags, as they would stand on the command line; `given`: what really stands there.
static func flags(given: PackedStringArray) -> PackedStringArray:
	var out := PackedStringArray()
	if given.has("--everything=0"):
		return out
	for k in ON:
		for f in ON[k]:
			out.append("--" + str(f))
	return out
