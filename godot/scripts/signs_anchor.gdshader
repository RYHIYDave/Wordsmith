// THE ANCHOR WILL COME DOWN HERE (chained_signs.gd, on his shore: wet sand). Its own shade, crisp, the dark blue of every long shade on that beach, grows from small to true size as it falls. Under it
// the wet sand is pressed down: one dark pool with a torn rim fills from the middle, and back to him, who comes down with it at his whole length; thin rings run out over it. The enemy's light is
// a broken line of wet shine along the shade's edge and the pool's rim, nowhere else. After the blow the pool draws in again.
shader_type canvas_item;
render_mode unshaded;
#include "res://scripts/signs_slabs.gdshaderinc"
uniform sampler2D scr : hint_screen_texture, filter_nearest, repeat_disable;
// (the blow's middle; the way from him to it, and how far he stands from it, tiles)
uniform vec2 c = vec2(0.0);
uniform vec2 f = vec2(1.0, 0.0);
uniform float long_ = 4.0;
// (how much of the warning is over; how far the pool has filled; how large the shade is, 0 none; how hot the light, 0 none; the sky closed)
uniform float u = 0.0;
uniform float fill = 0.0;
uniform float big = 0.0;
uniform float light = 0.0;
uniform float dusk = 0.0;
uniform float clock = 0.0;
// (what the blow strikes: so far round its middle; so far before him, so far to each side: chained_fight.gd SLAM)
uniform float r_ = 2.2;
uniform float before = 4.0;
uniform float under = 0.95;
varying vec2 at;
void vertex() { at = VERTEX; }
float vn(vec2 p) { vec2 i = floor(p), g = fract(p); g = g * g * (3.0 - 2.0 * g); return mix(mix(h1(i), h1(i + vec2(1, 0)), g.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), g.x), g.y); }
float seg(vec2 p, vec2 a, vec2 b, float ra, float rb) { vec2 q = p - a, e = b - a; float t = clamp(dot(q, e) / dot(e, e), 0.0, 1.0); return length(q - e * t) - mix(ra, rb, t); }
float tri(vec2 p, vec2 a, vec2 b, vec2 d) {
	vec2 e0 = b - a, e1 = d - b, e2 = a - d, v0 = p - a, v1 = p - b, v2 = p - d;
	vec2 q0 = v0 - e0 * clamp(dot(v0, e0) / dot(e0, e0), 0.0, 1.0), q1 = v1 - e1 * clamp(dot(v1, e1) / dot(e1, e1), 0.0, 1.0), q2 = v2 - e2 * clamp(dot(v2, e2) / dot(e2, e2), 0.0, 1.0);
	float s = sign(e0.x * e2.y - e0.y * e2.x);
	vec2 o = min(min(vec2(dot(q0, q0), s * (v0.x * e0.y - v0.y * e0.x)), vec2(dot(q1, q1), s * (v1.x * e1.y - v1.y * e1.x))), vec2(dot(q2, q2), s * (v2.x * e2.y - v2.y * e2.x)));
	return -sqrt(o.x) * sign(o.y);
}
// The anchor from above as it will lie, `p` tiles on from its middle and to its side: crown outward, its ring to him.
float anchor(vec2 p) {
	p.y = abs(p.y);
	float d = abs(length(p - vec2(-2.34, 0.0)) - 0.25) - 0.085;
	d = min(d, seg(p, vec2(-2.05, 0.0), vec2(1.70, 0.0), 0.13, 0.21));
	d = min(d, seg(p, vec2(-1.55, 0.0), vec2(-1.55, 1.02), 0.15, 0.10));
	d = min(d, length(p - vec2(-1.55, 1.06)) - 0.18);
	// (its arms: a bow through the crown, thickest there; a palm at each end, its point back)
	vec2 q = p - vec2(0.177, 0.0);
	float w = atan(q.y, q.x);
	if (w < 1.265) { d = min(d, abs(length(q) - 1.573) - mix(0.24, 0.13, w / 1.265)); }
	d = min(d, tri(p, vec2(0.18, 1.65), vec2(1.06, 1.80), vec2(0.80, 1.02)) - 0.02);
	return d;
}
// The chain from its ring back to his fists: links by turns broad and on their edge.
float chain(vec2 q) {
	float a = -q.x - 2.62 * big, l = long_ - 0.9 - 2.62 * big;
	if (a < 0.0 || a > l) { return 9.0; }
	float n = floor(a / 0.36), m = (fract(a / 0.36) - 0.5) * 0.36;
	return mod(n, 2.0) < 0.5 ? max(abs(length(vec2(m * 0.62, q.y)) - 0.10) - 0.045, abs(m) - 0.19) : max(abs(q.y) - 0.05, abs(m) - 0.15);
}
// Below 0 in the pool.
float pool(vec2 q) {
	float torn = 0.30 * (vn(q * 1.5 + 3.0) - 0.5) + 0.16 * (vn(q * 4.3 + 9.0) - 0.5), far_ = length(q);
	float d = far_ - r_ - 0.04;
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
	// (the rim in steps of four dots)
	vec2 w4 = to_w(floor(at / 4.0) * 4.0 + 2.0) - c;
	float s = pool(vec2(dot(w4, f), dot(w4, n)));
	float a = big > 0.0 ? min(anchor(q / big) * big, chain(q)) : 9.0;
	vec3 was = texture(scr, SCREEN_UV).rgb, col = was;
	float night = mix(1.0, 0.52, dusk), sunward = dot(normalize(d + vec2(1e-4)), vec2(-1.0, 0.0));
	bool drawn = false;
	if (s < 0.0) {
		drawn = true;
		// (the water that comes up: two tones, the deeper one in the middle; the wall toward the light in its own shade)
		col = (s < -0.62 + 0.5 * (vn(q * 1.1 + 20.0) - 0.5) ? vec3(0.215, 0.235, 0.385) : vec3(0.265, 0.285, 0.435)) * night;
		if (s > -0.13 && sunward > 0.15) { col = vec3(0.165, 0.150, 0.290) * night; }
		// (three rings running out over it, broken)
		for (int i = 0; i < 3; i++) {
			float go = fract(clock * 0.75 + float(i) / 3.0), rr = 0.25 + go * 2.5, dd = length(q);
			vec2 way = q / max(dd, 1e-3);
			if (abs(dd - rr) < 0.038 && vn(way * 2.3 + float(i) * 9.0 + floor(clock * 0.75 + float(i) / 3.0) * 5.0) > 0.40 + 0.35 * go) { col = mix(vec3(0.52, 0.57, 0.70), vec3(0.37, 0.40, 0.55), go) * night; }
		}
	} else if (s < 0.09 && sunward < 0.25) {
		// (what it presses up on the other side takes the light)
		drawn = true;
		col = was * 1.32 + 0.02;
	}
	if (a < 0.0) {
		drawn = true;
		col = vec3(0.125, 0.112, 0.232) * night;
	}
	// THE ENEMY'S LIGHT
	if (light > 0.0) {
		vec2 j = q + 0.035 * light * vec2(sin(clock * 43.0 + q.y * 6.0), cos(clock * 37.0 + q.x * 6.0));
		float piece = vn(j * 2.1 + 40.0), edge = min(anchor(j / big) * big, 9.0);
		bool on = edge > 0.0 && edge < 0.062 && piece > 0.68 - 0.24 * light;
		on = on || abs(s) < 0.045 && vn(j * 1.7 + 70.0) > 0.74 - 0.26 * light;
		if (on) {
			drawn = true;
			col = vn(j * 1.3 + 90.0) < (u - 0.75) * 7.0 ? (piece > 0.6 ? vec3(1.0, 0.95, 0.72) : vec3(1.0, 0.80, 0.40)) : (piece > 0.62 ? vec3(1.0, 0.56, 0.72) : vec3(0.93, 0.27, 0.52));
		}
	}
	if (!drawn) { discard; }
	COLOR = vec4(col, 1.0);
}
