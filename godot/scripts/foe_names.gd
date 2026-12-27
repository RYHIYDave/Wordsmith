## THE KEEPERS' NAMES (the owner, 27 Dec 2026: “Why are so many enemies named guardian?”, “I don't think there should be a single enemy named guardian.
## Maybe 1 somewhere”). The floors' files call every keeper of a treasure (champion) "Guardian", whatever creature it is. Here is what each is called, by its
## kind: the one place, asked as the files are read (main.gd _build) and as anyone comes into the world (monster.gd setup), so that a level saved in has it too.
## His own words for the red troll: “Troll enforcer, troll berserker, something like that”: the ENFORCER on floors 1 to 5, the BERSERKER on every later one and
## out in the wild (the trolls' city, the shore, the mooring); an endless level and a stronghold by the floor their place is made of.
## Its kind's key, its figure and its place in the files stay as they are.
extends RefCounted

const WAS := "Guardian"
const KEEPER := {
	"brute": "Troll Enforcer",
	"watch": "Watch Captain",
	"dredger": "Master Dredger",
	"carter": "Wagon Master",
	"orderly": "Head Orderly",
	"bookwarden": "High Keeper",
	"pguard": "Palace Marshal",
	"footman": "First Footman",
	"qguard": "Queen's Champion",
	"kknight": "Knight Commander",
	"rshadow": "Crowned Shadow",
}
const WILD := {"brute": "Troll Berserker"}
const WALLS_TO := 5


## Whether the place whose files these are ("floor3v4_n1", "mooring", "trollcity") is out in the wild: any but floors 1 to 5.
static func wild(files: String) -> bool:
	var n := files.substr(5).get_slice("_", 0).get_slice("v", 0).to_int() if files.begins_with("floor") else 0
	return n < 1 or n > WALLS_TO


## What the keeper of kind `kind` is called there ("" for a kind the table has not).
static func keeper(kind: String, files: String) -> String:
	return str(WILD[kind]) if WILD.has(kind) and wild(files) else str(KEEPER.get(kind, ""))


## `name` as one of kind `kind` bears it in the place of the files `files` (his words before it stay), `own` his kind's plain name for a kind the table has not.
static func of(kind: String, name: String, files: String, own := "") -> String:
	if name != WAS and not name.ends_with(" " + WAS):
		return name
	var k := keeper(kind, files)
	return name.trim_suffix(WAS) + (k if k != "" else (own if own != "" else kind.capitalize()))


## Everybody of a level's file, the place's files `files`.
static func read(data: Dictionary, files: String) -> void:
	var defs: Dictionary = data.get("defs", {})
	for m in data.get("monsters", []):
		if m is Dictionary and m.has("name"):
			m["name"] = of(str(m["kind"]), str(m["name"]), files, str((defs.get(m["kind"], {}) as Dictionary).get("name", "")))
