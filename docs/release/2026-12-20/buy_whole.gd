extends "res://scripts/check_buy_clear.gd"

var OUTP := ""


func _state(tag: String) -> Array:
	var r: Array = await super(tag)
	if tag == "ON":
		await M._snap(OUTP)
		print("PIC SAVED buy_clear.png")
	return r
