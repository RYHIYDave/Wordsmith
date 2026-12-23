## THE JUNGLE'S PLACES, ONE TABLE (as desert.gd has the desert's): main.gd asks only here. A place is there only while its own switch is on.
extends RefCounted

## THE WALKING HERD, the jungle's second floor. PICTURES FIRST: off until the yes (`--herd=1 --place=herd`).
static var HERD := false
## THE LOGGING CAMP'S PEOPLE, a test floor of the jungle's first floor (the floor itself is built elsewhere): off: `--camp=1 --place=logcamp`.
static var JUNGLE_CAMP := false

## By its folder in assets/: `n`, which of the jungle's floors; `script`, what lays it; `song`, music.json's (borrowed: the jungle has none of
## its own yet); `corners`, how dark the screen's corners; `hero`, the test hero its checks are walked by (the level select's, by floor);
## `next`, where its end leads (the mouth: louse.gd, there only while its own switch is on).
const PLACES := {
	"herd": {"n": 1, "name": "THE WALKING HERD", "script": "herd.gd", "song": "f10", "corners": 0.3, "hero": 9, "next": "louse"},
	"logcamp": {"n": 0, "name": "THE LOGGING CAMP", "script": "logcamp.gd", "song": "f7", "corners": 0.3, "hero": 9, "next": ""},
}


static func hang(arg: Callable) -> void:
	if arg.call("herd") != "":
		HERD = arg.call("herd") == "1"
	if arg.call("camp") != "":
		JUNGLE_CAMP = arg.call("camp") == "1"


static func has(where: String) -> bool:
	return JUNGLE_CAMP if where == "logcamp" else HERD and PLACES.has(where)


static func make(where: String):
	return load("res://scripts/jungle/" + PLACES[where]["script"]).new() if has(where) else null
