## THE DESERT'S DOOR in the practice room, for testers, behind desert.gd DESERT (off: no door): the boss door's own (boss_door.gd), its word
## DESERT, over by the other wall. Used, a list of the five places (desert_list.gd); one picked, the game begins again there with the test
## hero the level select makes for that floor. Nothing is saved.
extends "res://scripts/boss_door.gd"


func _init() -> void:
	at = Vector2(7.0, 11.0)
	word = "DESERT"


func prompt() -> Array:
	return ["E: The desert", "bossdoor"] if here() else ["", ""]


func open_list():
	if main == null or main.door_list != null:
		return null
	var layer := CanvasLayer.new()
	layer.layer = 45
	var L = load("res://scripts/desert_list.gd").new()
	L.main = main
	layer.add_child(L)
	main.add_child(layer)
	main.door_list = layer
	main.sfx.play("click")
	main.get_tree().paused = true
	return L
