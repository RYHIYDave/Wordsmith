## THE TURNKEY STRUCK (turnkey_key.gd flash_k): white where the blade lands on him, torn at its edge, a third of him at most, over his own picture; the rest of him is as
## it was. Drawn after he is, from the picture he shows now.
extends Sprite2D

const CODE := """shader_type canvas_item;
uniform vec2 at;
uniform float r = 17.0;
uniform float k = 0.0;
varying vec2 p;
void vertex() { p = VERTEX; }
void fragment() {
	float on = step(0.002, texture(TEXTURE, UV).r);
	vec2 d = floor(p) - at;
	float a = atan(d.y, d.x);
	float edge = r * (0.72 + 0.28 * sin(a * 5.0 + at.x) * sin(a * 3.0 + at.y));
	COLOR = vec4(1.0, 0.98, 0.94, on * k * step(length(d * vec2(1.0, 0.8)), edge));
}"""
static var _shader: Shader = null

var m
var _was := 0.0


func _ready() -> void:
	centered = false
	process_priority = 210
	if _shader == null:
		_shader = Shader.new()
		_shader.code = CODE
	material = ShaderMaterial.new()
	material.shader = _shader
	z_index = 0
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST


func _process(_dt: float) -> void:
	var S: Sprite2D = m._sprite
	var f: float = m._flash
	visible = f > 0.0 and S.visible and not m.dead
	if f > _was and m.mgr.hero != null:
		# (where the blade is: on his side of him, about his breast, never twice the same)
		var h: Vector2 = m.mgr.hero.position - m.position
		var side := h.normalized() if h.length() > 1.0 else Vector2.RIGHT
		material.set_shader_parameter("at", (Vector2(side.x * 11.0, -34.0 + side.y * 9.0) + Vector2(randf_range(-5, 5), randf_range(-9, 9))).round())
		material.set_shader_parameter("r", randf_range(14.0, 18.0))
	_was = f
	if not visible:
		return
	texture = S.texture
	offset = S.offset
	position = S.position
	scale = S.scale
	material.set_shader_parameter("k", clampf(f / 0.08, 0.0, 1.0))
