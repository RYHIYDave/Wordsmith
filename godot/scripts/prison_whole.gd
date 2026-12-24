## THE PRISON ANEW, FLOORS 1 TO 5 AS ONE GAME. ITS SWITCH IS PLACES_ANEW (places_anew.gd ON, `--placesanew=1,2,3,4,5` or `all`; the old
## `--prisonanew=1` is the same five). PRISON_ANEW here says only that one of the five is on. Off, nothing of it is ever made. On, it turns on,
## together (`turn_on`):
##   THE FIVE PLACES made solid, each under one light of its own (solid_place.gd: read its head; how one is made: docs/audit/2026-12-23/prison/HOW.md)
##   THE DEAD painted anew (act1/dead2.gd DEAD_ANEW), THE CULT with its keybearers (cult_anew.gd CULT_ANEW), the edged words over them
##     (hud.gd HUD_WORDS_EDGED), and THE BOSSES PAINTED ANEW that are in (BOSSES).
## EACH OF THEM ALONE OFF, by its own flag, while the switch is on: `--floor1anew=0` to `--floor5anew=0`, `--deadanew=0`, `--cultanew=0`,
## `--hudwordsedged=0`, and each boss by his (`--wardenredraw=0`, `--headsmananew=0`, `--fleshanew=0`).
extends Object

const Places := preload("res://scripts/places_anew.gd")
static var PRISON_ANEW := false

## Each floor's place: its script, whose HERE is its files' folder. One more place is one more line here.
const PLACES := {
	"floor1": preload("res://scripts/prison_anew.gd"),
	"floor2": preload("res://scripts/yard_anew.gd"),
	"floor3": preload("res://scripts/iron_anew.gd"),
	"floor4": preload("res://scripts/chapel_anew.gd"),
	"floor5": preload("res://scripts/lair_anew.gd"),
}
## What else goes with it: its flag, the script its switch is in, the switch's name. One more boss painted anew is one more line here.
const ALONG := [
	["deadanew", "res://scripts/act1/dead2.gd", "DEAD_ANEW"],
	["cultanew", "res://scripts/cult_anew.gd", "CULT_ANEW"],
	["hudwordsedged", "res://scripts/hud.gd", "HUD_WORDS_EDGED"],
	["wardenredraw", "res://scripts/act1/warden2.gd", "WARDEN_REDRAW"],
	["headsmananew", "res://scripts/headsman_anew.gd", "HEADSMAN_ANEW"],
	["fleshanew", "res://scripts/fleshmancer_anew.gd", "FLESH_ANEW"],
]
## (the places kept as today, by a run's own flags)
static var _kept := {}


## The switch, as the run's own flags say (main.gd, once, after every other switch is read): on, all that goes with it goes on.
static func turn_on(main) -> void:
	Places.read(main)
	PRISON_ANEW = Places.ON.any(func(n): return n >= 1 and n <= 5)
	if not PRISON_ANEW:
		return
	for f in PLACES:
		if main._arg(f + "anew") == "0":
			_kept[f] = true
	for a in ALONG:
		if main._arg(a[0]) != "0":
			load(a[1]).set(a[2], true)


## (the floors whose place is on for the sake of the new fight in it alone, PRISON_ANEW off: anew.gd FIGHTS)
static var _fights := {}


static func for_fight(where: String, to: bool) -> void:
	if to:
		_fights[where] = true
	else:
		_fights.erase(where)


## The solid place that stands in for laying `name` of floor `where`, or null: today's look.
static func place(where: String, name: String):
	if not PLACES.has(where):
		return Places.place(where, name)
	if not (Places.ON.has(Places.number(where)) or _fights.has(where)) or _kept.has(where) or not PLACES[where].made(PLACES[where].HERE, name):
		return null
	return PLACES[where].new()
