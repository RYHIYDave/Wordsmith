// THE SHADES ON HIS STONE (act1/eye_feast_draw.gd `_shades`): they fall on its paving, and nowhere else: not over what he bit out of it, not over the gaps in its edges.
shader_type canvas_item;
uniform int bitten = 0;
uniform vec4 bites[4];
uniform vec4 isle = vec4(0.0);
#include "res://scripts/act1/eye_stone.gdshaderinc"
varying vec2 at;
void vertex() { at = VERTEX; }
float out_of(vec4 b, vec2 p) {
	vec2 q = (p - b.xy) / b.zw;
	float f = (atan(q.y, q.x) / 6.2831853 + 0.5) * 11.0;
	return length(q) - 1.0 - 0.13 * (abs(fract(f) * 2.0 - 1.0) - 0.5);
}
void fragment() {
	vec2 p = at / vec2(45.2548, 22.6274);
	if (abs(p.x) > 8.5 || abs(p.y) > 5.5 || !sett(p)) discard;
	p += vec2(8.5, 5.5);
	for (int i = 0; i < min(bitten, 4); i++) if (out_of(bites[i], p) < 0.0) discard;
	if (isle.z > 0.0 && out_of(isle, p) > 0.0) discard;
}
