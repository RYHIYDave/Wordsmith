// THE SPIN (shore/anchor_signs.gd): where the anchor will fly, all round him: the wet sand goes dark in one broad ring with a torn rim, from where it sets out and on round, ahead of it; close in at
// his legs, and beyond its reach, the sand stays as it is. The enemy's light is a broken line along both rims.
shader_type canvas_item;
render_mode unshaded;
#include "res://scripts/signs_slabs.gdshaderinc"
uniform sampler2D scr : hint_screen_texture, filter_nearest, repeat_disable;
uniform vec2 c = vec2(0.0);
uniform float near_ = 1.6;
uniform float far_ = 7.0;
// (from where, how far round, radians; how hot the light; how much of the warning is over; how much of it is gone again)
uniform float a0 = 0.0;
uniform float went = 0.0;
uniform float light = 0.0;
uniform float u = 0.0;
uniform float gone = 0.0;
uniform float dusk = 0.0;
uniform float clock = 0.0;
varying vec2 at;
void vertex() { at = VERTEX; }
float vn(vec2 p) { vec2 i = floor(p), g = fract(p); g = g * g * (3.0 - 2.0 * g); return mix(mix(h1(i), h1(i + vec2(1, 0)), g.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), g.x), g.y); }
float ring(vec2 q) {
	float torn = 0.26 * (vn(q * 1.5 + 3.0) - 0.5) + 0.14 * (vn(q * 4.3 + 9.0) - 0.5), r = length(q), wide = 0.5 * (far_ - near_), mid = 0.5 * (far_ + near_);
	float d = abs(r - mid) - wide * (1.0 - gone);
	float p = mod(atan(q.y, q.x) - a0, 6.2831853);
	return max(d + torn, (p - went) * max(r, 1.0) * 0.8 + torn);
}
void fragment() {
	vec2 g = floor(at / 2.0) * 2.0 + 1.0, w = to_w(g);
	if (!on_floor(w) || went <= 0.0 || gone >= 1.0) { discard; }
	float s = ring(to_w(floor(at / 4.0) * 4.0 + 2.0) - c);
	vec3 was = texture(scr, SCREEN_UV).rgb, col = was;
	vec2 q = w - c;
	bool drawn = false;
	if (s < 0.0) { drawn = true; col = was * vec3(0.60, 0.60, 0.74); }
	if (light > 0.0 && abs(s) < 0.05 && vn(q * 1.7 + 70.0 + 0.03 * sin(clock * 40.0)) > 0.72 - 0.26 * light) {
		drawn = true;
		col = vn(q * 1.3 + 90.0) < (u - 0.75) * 7.0 ? vec3(1.0, 0.84, 0.48) : (vn(q * 2.1 + 40.0) > 0.62 ? vec3(1.0, 0.56, 0.72) : vec3(0.93, 0.27, 0.52));
	}
	if (!drawn) { discard; }
	COLOR = vec4(col, 1.0);
}
