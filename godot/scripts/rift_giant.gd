## THE SAND GIANT AS A RIFT'S GUARDIAN (rift_play.gd PLACES "dunes"): the dunes' own (dunefolk/giant.gd), but he leaves no stones lying: he
## goes to ink with the rest (his stones' picture is a loose one, without the ink's colours).
extends "res://scripts/dunefolk/giant.gd"


func died(m) -> void:
	sound(m, "ledge_crumble", 1.0)
