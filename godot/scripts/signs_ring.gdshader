// THE SPIN (shore/anchor_signs.gd): where the anchor will fly, all round him, the wet sand is pressed down in one broad dark band, from where it sets out and on round, ahead of it; its water runs to
// both its rims and stands there as a lip of foam, which flares gold at the last. Close in at his legs, and beyond its reach, the sand stays as it is.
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
// WATER THAT IS PRESSED OUT runs to the rim of the pool and stands there as a lip of foam: `s` tiles outside it. Uneven, alive, never a drawn line; as the blow comes it stands higher, and at the last it flares gold.
vec4 lip(vec2 q, float s) {
	float b = vn(q * 1.7 + vec2(clock * 0.8, -clock * 0.5)), w = (0.02 + 0.26 * b * b) * mix(0.8, 1.25, u);
	bool on = s > -0.03 && s < w && vn(q * 3.1 + 11.0 - clock * 0.6) > 0.24;
	// (beads of it thrown a little farther out)
	on = on || s >= w && s < w + 0.24 && vn(q * 7.0 + clock * 1.7) > 0.86 - 0.08 * u;
	if (!on || light <= 0.0) { return vec4(0.0); }
	vec3 o = s < w * 0.45 ? vec3(0.88, 0.92, 0.92) : vec3(0.60, 0.68, 0.78);
	if (vn(q * 1.3 + 90.0) < (u - 0.72) * 5.0) { o = s < w * 0.5 ? vec3(1.0, 0.94, 0.70) : vec3(1.0, 0.77, 0.36); }
	return vec4(o * mix(1.0, 0.7, dusk), 1.0);
}
float ring(vec2 q) {
	float torn = 0.46 * (vn(q * 1.1 + 3.0) - 0.5) + 0.16 * (vn(q * 4.3 + 9.0) - 0.5), r = length(q), wide = 0.5 * (far_ - near_), mid = 0.5 * (far_ + near_);
	float d = abs(r - mid) - wide * (1.0 - gone);
	if (went >= 6.2831853) { return d + torn; }
	// (both its ends while it is not yet all round, where it set out as where it goes on: torn, and foam stands along them)
	float p = mod(atan(q.y, q.x) - a0, 6.2831853), e = p < went ? -min(went - p, p) : min(p - went, 6.2831853 - p);
	return max(d + torn, e * max(r, 1.0) * 0.8 + torn);
}
void fragment() {
	vec2 g = floor(at / 2.0) * 2.0 + 1.0, w = to_w(g);
	if (!on_floor(w) || went <= 0.0 || gone >= 1.0) { discard; }
	vec2 q = w - c;
	float s = ring(q), r = length(q), mid = 0.5 * (far_ + near_), night = mix(1.0, 0.52, dusk);
	vec3 was = texture(scr, SCREEN_UV).rgb, col = was;
	bool drawn = false;
	if (s < 0.0) {
		drawn = true;
		col = was * vec3(0.60, 0.60, 0.74);
		// (what it is pressed out of runs from the middle of the band to both its rims: short crests)
		float run = clock * mix(0.7, 1.9, u), half_ = 0.5 * (far_ - near_), off = abs(r - mid) / half_, a = atan(q.y, q.x) * mid;
		for (int i = 0; i < 2; i++) {
			float go = fract(run + float(i) * 0.5);
			if (abs(off - go) * half_ < 0.05 && vn(vec2(a * 0.9 + (r > mid ? 40.0 : 0.0), floor(run + float(i) * 0.5) * 5.0 + float(i) * 9.0)) > 0.60 + 0.12 * go) { col = mix(vec3(0.44, 0.48, 0.64), vec3(0.33, 0.35, 0.52), go) * night; }
		}
	}
	vec4 foam = lip(q, s);
	if (foam.a > 0.0) { drawn = true; col = foam.rgb; }
	if (!drawn) { discard; }
	COLOR = vec4(col, 1.0);
}
