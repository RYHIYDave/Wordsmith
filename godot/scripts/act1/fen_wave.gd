## THE WATER ON THE STONE behind the wave that comes back (floor 10, HE EATS THE FLOOR; under act1/fen_water.gd): the thin sheet it drives over the paving (fen_sheet.gdshader).
## The wave itself is modelled (tools/eye3d/water.py) and put where the fight has it (eye_feast_draw.gd `_rolls`; eye_feast.gd `wave_v`).
extends RefCounted

const UNIT := 640.0 / 17.0


class Sheet extends Node2D:
	func _ready() -> void:
		material = ShaderMaterial.new()
		material.shader = load("res://scripts/act1/fen_sheet.gdshader")
	func _draw() -> void:
		draw_rect(Rect2(-390, -130, 780, 260), Color.WHITE)
	func tell(mid: Vector2, v: float, thick: float, wet: float, seed_: float, t: float, bites: PackedVector4Array, n: int) -> void:
		visible = thick > 0.0 or wet > 0.0
		position = mid
		for q in [["mid", mid], ["front", (v - 5.5) * UNIT], ["thick", thick], ["wet", wet], ["seed", seed_], ["t", t], ["bites", bites], ["bitten", n]]:
			material.set_shader_parameter(q[0], q[1])
