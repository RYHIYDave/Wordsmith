## THE HEART'S LIGHT ON WHO STANDS IN THE HALL (flesh_onearm_last.gd, off): it falls on the side of each of them that is turned to it, and on no other: a band along that edge of him, brightest
## at the edge, three steps deep. Laid over his own picture, dot for dot: nothing of him is changed.
extends RefCounted

const LIT := """
shader_type canvas_item;
render_mode blend_add, unshaded;
uniform bool inked = false;
uniform sampler2D ink : filter_nearest, repeat_disable;
// (where the light is, on the picture; its colour, how strong; which piece of the sheet is his)
uniform vec2 at = vec2(0.0);
uniform vec3 col = vec3(1.0);
uniform float k = 0.0;
uniform vec4 part = vec4(0.0);
varying vec2 px;
void vertex() { px = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
bool his(sampler2D of, vec2 q, vec2 size) {
	if (q.x < part.x || q.y < part.y || q.x >= part.x + part.z || q.y >= part.y + part.w) return false;
	vec4 t = textureLod(of, q / size, 0.0);
	return inked ? t.r > 0.002 : t.a > 0.5;
}
void fragment() {
	vec2 size = 1.0 / TEXTURE_PIXEL_SIZE, q = floor(UV * size) + 0.5;
	if (!his(TEXTURE, q, size)) discard;
	vec2 to = at - floor(px);
	float far = length(to * vec2(1.0, 1.5));
	vec2 d = to / max(1.0, length(to));
	// (how deep in from the edge that is turned to it)
	float n = 12.0;
	for (int i = 1; i < 11; i++) { if (!his(TEXTURE, q + d * float(i), size)) { n = float(i); break; } }
	float e = n < 2.5 ? 1.0 : (n < 5.0 ? 0.6 : (n < 8.0 ? 0.32 : (n < 11.0 ? 0.13 : 0.0)));
	vec4 t = textureLod(TEXTURE, q / size, 0.0);
	vec3 own = inked ? texelFetch(ink, ivec2(int(t.r * 255.0 + 0.5), 0), 0).rgb : t.rgb;
	float l = dot(own, vec3(0.34, 0.48, 0.18));
	COLOR = vec4(col * e * k * (0.16 + 0.95 * l) / (1.0 + pow(far / 300.0, 2.0)), 1.0);
}
"""
static var _made: Shader = null
var _on := {}


## `L`: [his sprite, whether it is one byte a dot]; `at`: where the light is on the picture.
func show(L: Array, at: Vector2, k: float, col: Color) -> void:
	var seen := {}
	for q in L:
		var s: Sprite2D = q[0]
		if s == null or not is_instance_valid(s) or s.texture == null or not s.visible or k <= 0.01:
			continue
		seen[s] = true
		var o = _on.get(s)
		if o == null or not is_instance_valid(o):
			if _made == null:
				_made = Shader.new()
				_made.code = LIT
			o = Sprite2D.new()
			o.material = ShaderMaterial.new()
			o.material.shader = _made
			o.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
			s.add_child(o)
			_on[s] = o
		o.visible = true
		var tex: Texture2D = s.texture
		var on := s.region_rect if s.region_enabled else Rect2(Vector2.ZERO, tex.get_size())
		if tex is AtlasTexture:
			on = tex.region
			tex = tex.atlas
		o.texture = tex
		o.region_enabled = true
		o.region_rect = on
		o.centered = s.centered
		o.offset = s.offset
		o.flip_h = s.flip_h
		o.flip_v = s.flip_v
		var M: ShaderMaterial = o.material
		M.set_shader_parameter("part", Vector4(on.position.x, on.position.y, on.size.x, on.size.y))
		M.set_shader_parameter("at", at)
		M.set_shader_parameter("k", k)
		M.set_shader_parameter("col", Vector3(col.r, col.g, col.b))
		M.set_shader_parameter("inked", q[1])
		if q[1] and s.material is ShaderMaterial:
			M.set_shader_parameter("ink", s.material.get_shader_parameter("ink"))
	for s in _on.keys():
		if not seen.has(s):
			if is_instance_valid(_on[s]):
				_on[s].queue_free()
			_on.erase(s)


func over() -> void:
	show([], Vector2.ZERO, 0.0, Color.WHITE)
