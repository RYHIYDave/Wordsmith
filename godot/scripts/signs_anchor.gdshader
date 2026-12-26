// THE ANCHOR WILL COME DOWN HERE (shore/anchor_signs.gd, wet sand). The sand goes down under what is coming: one dark pool fills from the middle, and back to him where the chain comes down too; its water
// runs outward and stands at the rim as a lip of foam, which flares gold at the last. After the blow the pool draws in again. (The anchor's own shade is signs_iron.gdshader's.)
shader_type canvas_item;
render_mode unshaded;
#include "res://scripts/signs_slabs.gdshaderinc"
uniform sampler2D scr : hint_screen_texture, filter_nearest, repeat_disable;
// (the blow's middle; the way from him to it, and how far he stands from it, tiles)
uniform vec2 c = vec2(0.0);
uniform vec2 f = vec2(1.0, 0.0);
uniform float long_ = 4.0;
// (how much of the warning is over; how far the pool has filled; the lip, 0 none; the sky closed)
uniform float u = 0.0;
uniform float fill = 0.0;
uniform float light = 0.0;
uniform float dusk = 0.0;
uniform float clock = 0.0;
// (what the blow strikes: so far round its middle; so far before him, so far to each side, under 0 none: anchor_fight.gd)
uniform float r_ = 2.2;
uniform float before = 4.0;
uniform float under = 0.95;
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
// Below 0 in the pool.
float pool(vec2 q) {
	float torn = 0.36 * (vn(q * 1.3 + 3.0) - 0.5) + 0.16 * (vn(q * 4.3 + 9.0) - 0.5), far_ = length(q);
	float d = far_ - r_ - 0.08;
	vec2 b = abs(vec2(q.x + long_ - 0.5 * before + 0.1, q.y)) - vec2(0.5 * before + 0.12, under + 0.02);
	float lane = length(max(b, 0.0)) + min(max(b.x, b.y), 0.0);
	float h = clamp(0.5 + 0.5 * (lane - d) / 0.45, 0.0, 1.0);
	d = mix(lane, d, h) - 0.45 * h * (1.0 - h);
	float reach = far_ < r_ + 0.2 ? far_ / (r_ + 0.2) : 1.0 + 0.8 * (far_ - r_ - 0.2) / max(0.4, long_ + 0.5 - r_ - 0.2);
	return max(d + torn, (reach - 2.0 * fill) * 1.6 + torn);
}
void fragment() {
	vec2 g = floor(at / 2.0) * 2.0 + 1.0, w = to_w(g);
	if (!on_floor(w) || fill <= 0.0) { discard; }
	vec2 n = vec2(-f.y, f.x), d = w - c, q = vec2(dot(d, f), dot(d, n));
	float s = pool(q);
	vec3 was = texture(scr, SCREEN_UV).rgb, col = was;
	float night = mix(1.0, 0.52, dusk), sunward = dot(normalize(d + vec2(1e-4)), vec2(-1.0, 0.0));
	bool drawn = false;
	if (s < 0.0) {
		drawn = true;
		// (the water that comes up: two tones, the deeper one in the middle; the wall toward the light in its own shade)
		col = (s < -0.62 + 0.5 * (vn(q * 1.1 + 20.0) - 0.5) ? vec3(0.215, 0.235, 0.385) : vec3(0.265, 0.285, 0.435)) * night;
		if (s > -0.13 && sunward > 0.15) { col = vec3(0.165, 0.150, 0.290) * night; }
		// (and it runs outward, faster as the blow comes: broken crests from the middle to the rim)
		float run = clock * mix(0.8, 2.2, u);
		for (int i = 0; i < 3; i++) {
			float go = fract(run + float(i) / 3.0), rr = 0.25 + go * (r_ + 0.3), dd = length(q);
			vec2 way = q / max(dd, 1e-3);
			if (abs(dd - rr) < 0.045 && vn(way * 2.3 + float(i) * 9.0 + floor(run + float(i) / 3.0) * 5.0) > 0.38 + 0.25 * go) { col = mix(vec3(0.52, 0.57, 0.70), vec3(0.37, 0.40, 0.55), go) * night; }
		}
	}
	vec4 foam = lip(q, s);
	if (foam.a > 0.0) { drawn = true; col = foam.rgb; }
	if (!drawn) { discard; }
	COLOR = vec4(col, 1.0);
}
