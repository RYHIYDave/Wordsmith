// UNDER HIM, AS HE LIES (shore/anchor_signs.gd): the shade under the whole length of him, dark where he touches the sand and soft at its edge; and round it the wet sand he has struck into, pressed down,
// its water standing at the rim of it. While he is on his knee it is one round shade under him.
shader_type canvas_item;
render_mode unshaded;
#include "res://scripts/signs_slabs.gdshaderinc"
uniform sampler2D scr : hint_screen_texture, filter_nearest, repeat_disable;
// (from his feet to his head; his upper arm's elbow and hand, his lower arm's elbow and hand)
uniform vec2 p0 = vec2(0.0);
uniform vec2 p1 = vec2(0.0);
uniform vec2 p2 = vec2(0.0);
uniform vec2 p3 = vec2(0.0);
uniform vec2 p4 = vec2(0.0);
uniform vec2 p5 = vec2(0.0);
uniform vec2 p6 = vec2(0.0);
uniform vec2 p7 = vec2(0.0);
uniform vec2 p8 = vec2(0.0);
// (how thick all of it is; how much of his own print there is)
uniform float thick = 1.0;
uniform float print_ = 0.0;
varying vec2 at;
void vertex() { at = VERTEX; }
float vn(vec2 p) { vec2 i = floor(p), g = fract(p); g = g * g * (3.0 - 2.0 * g); return mix(mix(h1(i), h1(i + vec2(1, 0)), g.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), g.x), g.y); }
float seg(vec2 p, vec2 a, vec2 b, float ra, float rb) { vec2 q = p - a, e = b - a; float t = clamp(dot(q, e) / max(dot(e, e), 1e-4), 0.0, 1.0); return length(q - e * t) - mix(ra, rb, t); }
float him(vec2 w) {
	float d = seg(w, p0, p1, 0.24, 0.30);
	d = min(d, seg(w, p1, p2, 0.30, 0.42));
	d = min(d, seg(w, p2, p3, 0.42, 0.62));
	d = min(d, seg(w, p3, p4, 0.55, 0.40));
	d = min(d, seg(w, p3, p5, 0.40, 0.20));
	d = min(d, seg(w, p5, p6, 0.20, 0.22));
	d = min(d, seg(w, p3, p7, 0.40, 0.20));
	return min(d, seg(w, p7, p8, 0.20, 0.22));
}
void fragment() {
	vec2 g = floor(at / 2.0) * 2.0 + 1.0, w = to_w(g);
	if (!on_floor(w)) { discard; }
	// (the light comes from the upper left: his shade lies a little to the other side)
	float d = him(w), sh = him(w - vec2(0.16, 0.05)) + (1.0 - thick) * 0.3;
	float k = floor((1.0 - smoothstep(-0.16, 0.20, sh)) * 4.0 + 0.5) / 4.0 * 0.85 * thick;
	vec3 was = texture(scr, SCREEN_UV).rgb, col = was;
	bool drawn = false;
	if (print_ > 0.0) {
		float torn = 0.30 * (vn(w * 1.7 + 5.0) - 0.5) + 0.16 * (vn(w * 5.1) - 0.5), rim = d - 0.46 * print_ + torn;
		if (rim < 0.0) { col = was * vec3(0.74, 0.76, 0.88); drawn = true; }
		// (the wall of the print toward us catches the light; what is pressed out of it lies in crumbs beyond)
		float low = him(w + vec2(0.10, 0.10)) - 0.46 * print_ + torn;
		if (rim >= 0.0 && rim < 0.10 && low < rim && vn(w * 4.0 + 20.0) > 0.34) { col = mix(was, vec3(0.60, 0.62, 0.74), 0.62); drawn = true; }
		if (rim > 0.10 && rim < 0.42 && vn(w * 8.0 + 31.0) > 0.86) { col = was * vec3(0.72, 0.70, 0.80); drawn = true; }
	}
	if (k > 0.05) { col = mix(col, col * vec3(0.24, 0.21, 0.36), k); drawn = true; }
	if (!drawn) { discard; }
	COLOR = vec4(col, 1.0);
}
