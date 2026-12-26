// THE SHADE OF THE ANCHOR WHILE IT IS IN THE AIR (shore/anchor_signs.gd): straight under it on the wet sand, a good way below it: small and soft while it is high, dark and sharp as it comes down; the
// chain's shade runs from under his fists to its ring. No light in it, no wet, nothing cut into the sand: a shade.
shader_type canvas_item;
render_mode unshaded;
#include "res://scripts/signs_slabs.gdshaderinc"
uniform sampler2D scr : hint_screen_texture, filter_nearest, repeat_disable;
// (under its middle; the way its crown points; how much of its length is seen from above; how large; how soft its edge, tiles; how dark)
uniform vec2 c = vec2(0.0);
uniform vec2 f = vec2(1.0, 0.0);
uniform float lies = 1.0;
uniform float size = 1.0;
uniform float soft = 0.05;
uniform float dark = 0.8;
// (under his fists)
uniform vec2 fists = vec2(0.0);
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
void fragment() {
	vec2 g = floor(at / 2.0) * 2.0 + 1.0, w = to_w(g);
	if (!on_floor(w)) { discard; }
	vec2 n = vec2(-f.y, f.x), d = w - c, q = vec2(dot(d, f), dot(d, n));
	float a = anchor(vec2(q.x / max(lies, 0.3), q.y) / size) * size;
	float k = 1.0 - smoothstep(-soft, soft, a);
	// (the chain's: thinner, and lighter still)
	float e = seg(w, fists, c - f * 2.4 * size * lies, 0.055, 0.075);
	k = max(k, 0.72 * (1.0 - smoothstep(-soft * 0.4, soft * 0.4 + 0.02, e)));
	// (in four steps, as everything here is)
	k = floor(k * 4.0 + 0.5) / 4.0 * dark;
	if (k < 0.05) { discard; }
	vec3 was = texture(scr, SCREEN_UV).rgb;
	COLOR = vec4(mix(was, was * vec3(0.20, 0.18, 0.34), k), 1.0);
}
