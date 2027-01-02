## THE GAME'S SCRIPTS READ IN GROUPS, NOT ALL AT ONCE (memory, 2 Jan 2027). Everything main.gd ties together was compiled in one go, and the engine holds all it has taken apart till the last of it is done:
## 695 MB at the worst moment for 262 that are kept. Three groups first, each let go of before the next, and the worst is 503; it costs about a second in ten. Run by the engine before the main scene is
## read (project.godot, [autoload]); gone again as the game begins. Left out, the game runs the same. Which groups: those that weigh most, found by reading every script by itself, the deepest first.
extends Node

const GROUPS := ["portal", "rabble", "act1/altar_rooms"]


func _init() -> void:
	for g in GROUPS:
		load("res://scripts/%s.gd" % g)


func _ready() -> void:
	queue_free()
