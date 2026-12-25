// WHAT STANDS IN THE AMBER STANDS IN IT (floor 10, his end; eye_feast_draw.gd `_shins`): laid over the foot of a thing, the same amber as all round it hides what of
// the thing is under it; a thin light line where it meets it.
shader_type canvas_item;
render_mode unshaded;
#include "res://scripts/act1/eye_amber.gdshaderinc"
uniform vec2 mid;       // his stomach's middle, where it is drawn
uniform vec4 foot;      // the thing's foot: its middle, half how wide, half how deep, dots
uniform float deep;     // how deep it stands in it, dots
uniform float square = 2.0;
uniform vec4 spilt;
uniform float t;
varying vec2 at;
void vertex() { at = (MODEL_MATRIX * vec4(VERTEX, 0.0, 1.0)).xy; }
void fragment() {
	vec2 q = floor(at - mid) + 0.5, p = vec2(q.x * 0.5, 2.0 * (spilt.w * 0.8660254 + q.y * 0.5));
	float e = flood(p, spilt, t);
	if (e <= 0.0) discard;
	vec2 d = floor(at - foot.xy) + 0.5;
	float x = d.x / foot.z;
	if (abs(x) >= 1.0) discard;
	float line = foot.w * pow(1.0 - pow(abs(x), square), 1.0 / square) - deep + 1.6 * sin(d.x * 0.09 + t * 1.3) + 0.8 * sin(d.x * 0.23 - t);
	float in_ = d.y - line;
	// (no lower than its own foot goes: beside it is the flood itself)
	if (in_ < 0.0 || in_ > deep + 4.0) discard;
	COLOR = vec4(in_ < 1.6 ? AMBER[8] : in_ < 3.4 ? AMBER[6] : in_ < 8.0 ? AMBER[2] : amber(p, e, t), 1.0);
}
