## THE PRISON ANEW, FLOORS 1 TO 5 AS ONE GAME: ONE SWITCH, PRISON_ANEW, OFF (`--prisonanew=1`). Off, nothing of it is ever made. On, it turns on the
## five places made solid (solid_place.gd: read its head).
extends Object

static var PRISON_ANEW := false

## Each floor's place: its script, whose HERE is its files' folder. One more place is one more line here.
const PLACES := {
	"floor1": preload("res://scripts/prison_anew.gd"),
	"floor2": preload("res://scripts/yard_anew.gd"),
	"floor3": preload("res://scripts/iron_anew.gd"),
	"floor4": preload("res://scripts/chapel_anew.gd"),
	"floor5": preload("res://scripts/lair_anew.gd"),
}


## The solid place that stands in for laying `name` of floor `where`, or null: today's look.
static func place(where: String, name: String):
	if not PRISON_ANEW or not PLACES.has(where) or not PLACES[where].made(PLACES[where].HERE, name):
		return null
	return PLACES[where].new()
