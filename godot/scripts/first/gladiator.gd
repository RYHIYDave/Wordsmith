## THE GLADIATOR DRAWN ANEW (first.gd shows him): what his three blows leave on the air, painted with him (tools/first/gladiator_lists.ts, lists `air_tap1` ..: a picture for each of his from the
## landing on), laid over the fight: a lance of steel, the shield's red wall and its clap, the wheel of the blade. Where he himself is nearer to the eye it is cut out already.
extends "res://scripts/first/first.gd"

var _air: Sprite2D = null


func with(f: Dictionary, side: int, dt: float) -> void:
	super(f, side, dt)
	var q := _on_air() if f.has("first") and h._sprite.visible else {}
	if q.is_empty():
		if _air != null:
			_air.visible = false
		return
	if _air == null:
		_air = Sprite2D.new()
		_air.name = "FirstAir"
		_air.centered = false
		_air.z_index = 40
		h.add_child(_air)
	_air.visible = true
	Ink.wear(_air, q["tex"])
	_air.offset = q["offset"]
	_air.scale = h._sprite.scale
	_air.position = h._sprite.position


## The picture of the air that belongs to the one he is shown in; {} none.
func _on_air() -> Dictionary:
	if now.is_empty() or not lists.has("air_" + str(now["name"])):
		return {}
	var A: Dictionary = lists["air_" + str(now["name"])]
	var n := int(now["i"]) - int(now["L"]["hit"])
	return file.frame(int(A["at"][int(now["side"])][n])) if n >= 0 and n < int(A["n"]) else {}


func gone() -> void:
	super()
	if _air != null and is_instance_valid(_air):
		_air.queue_free()
	_air = null
