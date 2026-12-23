## THE DESERT'S DOOR'S LIST (desert_door.gd): the boss door's (boss_list.gd), its buttons the five places of desert.gd PLACES.
extends "res://scripts/boss_list.gd"

const Desert := preload("res://scripts/desert.gd")
## (what stands under a place's name: who waits at its end, so far)
const BOSS_NAMES := {"sandking": "THE BURIED CROWN", "flood": "THE DROWNED DROVER", "djinn": "THE FIRE DJINN", "pharaoh2": "THE PHARAOH", "saltworm": "THE THIRST"}


func _init() -> void:
	title = "THE DESERT"


func pick(kind: String) -> void:
	main.door_floor(int(kind))


func layout() -> Dictionary:
	var S := _safe()
	var x0: float = float(S["l"]) + 6.0
	var x1: float = _W() - float(S["r"]) - 6.0
	var top: float = float(S["t"]) + 4.0
	var bottom: float = _H() - float(S["b"]) - 4.0
	var y := top + 16.0
	var lines := PF.wrap("Five places to try, with a hero of your class made for each. Nothing is saved.", x1 - x0 - 16.0, "small")
	var lines_y := y
	y += 7.0 * lines.size() + 8.0
	var bh := clampf(floorf((bottom - 34.0 - y) / 5.0) - 4.0, 18.0, 34.0)
	var bw := minf(x1 - x0 - 12.0, 220.0)
	var buttons: Array = []
	for k in Desert.PLACES:
		var P: Dictionary = Desert.PLACES[k]
		if int(P["n"]) < 0 or not Desert.has(k):
			continue
		var sub := "FLOOR %d" % Desert.floor_of(k)
		if BOSS_NAMES.has(P["boss"]):
			sub += "   " + BOSS_NAMES[P["boss"]]
		buttons.append({"kind": str(Desert.floor_of(k)), "name": P["name"], "sub": sub, "r": Rect2(floorf((x0 + x1 - bw) / 2.0), y, bw, bh), "finale": false, "tuned": false})
		y += bh + 4.0
	return {"panel": Rect2(x0, top, x1 - x0, bottom - top), "titleY": top + 6.0, "lines": lines, "linesY": lines_y, "heads": [], "buttons": buttons,
		"back": Rect2(x0 + 6.0, bottom - 26.0, PF.width("BACK") + 24.0, 22.0)}
