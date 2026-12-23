## FLOOR 15, FIRST PICTURES ONLY: what the library could become, stood in the game to be looked at (places_anew.gd ON has 15, off; which of the
## two thoughts: `--idea=faces` or `--idea=works`). Made solid by src/art/face_hall.ts and face_works.ts; its files are NOT in the repository:
##   npx tsx tools/godot_solid.ts faces deep floor15 --crop=49,111,72,134     (and `works`; his hall: faces, --crop=16,16,39,39)
## No traps, no waypoint, nothing that opens: pictures.
extends "res://scripts/solid_place.gd"

const PlacesAnew := preload("res://scripts/places_anew.gd")
static var idea := "faces"


static func here(where: String, name: String) -> bool:
	return PlacesAnew.ON.has(15) and where == "floor15" and made("res://assets/%s_look/" % idea, name)


func lay(place: Node2D, back: Node2D, floor_layer: Node2D) -> void:
	dir = "res://assets/%s_look/" % idea
	in_shade = Color(0.95, 0.95, 1.04) if idea == "faces" else Color(0.98, 0.9, 0.92)
	super(place, back, floor_layer)


## (no flames of its own: the furnace's fire is in its picture)
func _make_flames() -> void:
	pass
