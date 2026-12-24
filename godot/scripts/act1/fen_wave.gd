## THE WATER THAT COMES BACK, SHOWN (floor 10, HE EATS THE FLOOR; under act1/fen_water.gd): a swell with a back, a steep face, a crest that leans over and a broken
## white front (`Wave`, fen_wave.gdshader), and the thin sheet it drives over the stone (fen_sheet.gdshader). ITS SHAPE IS THE SHAPE THAT HARMS: where its front is
## is told by the fight (eye_feast.gd `wave_v`), and all of the stone behind that is under water.
extends RefCounted

const ACROSS := 180
const UNIT := 640.0 / 17.0
static var _net: ArrayMesh = null


static func net() -> ArrayMesh:
	if _net != null:
		return _net
	# (what lies behind first: its back, its face, then the crest over both)
	var V := PackedVector2Array()
	var I := PackedInt32Array()
	for part in [[0.0, 0.55, 10], [0.55, 1.0, 14], [2.0, 3.0, 14], [4.0, 5.0, 2]]:
		var n: int = part[2]
		var o := V.size()
		for j in n + 1:
			for i in ACROSS + 1:
				V.append(Vector2(-1.0 + 2.0 * i / ACROSS, lerpf(part[0], part[1], float(j) / n)))
		for j in n:
			for i in ACROSS:
				var a := o + j * (ACROSS + 1) + i
				I.append_array(PackedInt32Array([a, a + 1, a + ACROSS + 2, a, a + ACROSS + 2, a + ACROSS + 1]))
	var A := []
	A.resize(Mesh.ARRAY_MAX)
	A[Mesh.ARRAY_VERTEX] = V
	A[Mesh.ARRAY_INDEX] = I
	_net = ArrayMesh.new()
	_net.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, A)
	return _net


class Wave extends Node2D:
	func _ready() -> void:
		material = ShaderMaterial.new()
		material.shader = load("res://scripts/act1/fen_wave.gdshader")
		RenderingServer.canvas_item_set_custom_rect(get_canvas_item(), true, Rect2(-2400, -1800, 4800, 3600))
	func _draw() -> void:
		draw_mesh(load("res://scripts/act1/fen_wave.gd").net(), null)
	## Where the foot of its face is (a place of the stone), how high (lengths), how far its crest leans.
	func tell(mid: Vector2, v: float, high: float, curl: float, seed_: float, t: float) -> void:
		var z := (v - 5.5) * UNIT
		visible = high > 3.0
		position = Vector2(mid.x, mid.y + z * 0.5 * 1.202).round()
		for q in [["mid", mid], ["front", z], ["high", high], ["curl", curl], ["seed", seed_], ["t", t], ["base", lerpf(-24.0, 0.0, smoothstep(-230.0, -190.0, z))]]:
			material.set_shader_parameter(q[0], q[1])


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
