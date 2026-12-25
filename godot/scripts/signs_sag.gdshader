// THE GREAT STONE WILL COME DOWN HERE (chained_signs.gd): its shade, square and rough, grows on the paving; the slabs under it give, each its own way, and in the joints that open
// the enemy's light burns, gold at the last. With it the shade of him who throws it: his back, his arms, the chain.
shader_type canvas_item;
render_mode unshaded;
#include "res://scripts/signs_slabs.gdshaderinc"
uniform sampler2D scr : hint_screen_texture, filter_nearest, repeat_disable;
uniform vec2 c = vec2(0.0);
uniform float k = 0.0;
uniform float side = 2.0;
uniform float turn = 0.0;
uniform float clock = 0.0;
uniform int caps = 0;
uniform vec4 cap[14];
uniform vec2 thick[14];
varying vec2 at;
void vertex() { at = VERTEX; }
float sunk(vec3 s) {
	float d = distance(s.xy, c) / (side * 1.12);
	float q = clamp(1.3 - d, 0.0, 1.0) * step(d, 1.1);
	float jump = sin(clock * 38.0 + s.z * 40.0) * 1.3 * step(0.55, k) * step(0.001, q);
	return floor(k * q * (7.0 + 8.0 * s.z) + jump + 0.5) * step(0.001, q);
}
void fragment() {
	vec2 per = vec2(dFdx(SCREEN_UV.x) / dFdx(at.x), dFdy(SCREEN_UV.y) / dFdy(at.y));
	vec2 p = floor(at) + 0.5, w = to_w(p);
	if (!on_floor(w)) { discard; }
	// (the slabs, sunk: a nearer one before a farther one)
	vec3 s = slab(w);
	float d0 = sunk(s), low = d0, riser = 0.0;
	if (d0 > 0.0 && slab(to_w(p - vec2(0.0, d0))).xy != s.xy) {
		vec3 b = slab(to_w(p - vec2(0.0, d0)));
		float d1 = sunk(b);
		if (slab(to_w(p - vec2(0.0, d1))).xy == b.xy) { low = d1; s = b; } else { riser = 1.0; }
	}
	vec3 col = texture(scr, SCREEN_UV - vec2(0.0, low) * per).rgb;
	vec2 on = to_w(p - vec2(0.0, low));
	col *= 1.0 + (s.z - 0.5) * 0.34 * step(0.5, low);
	// (its edge toward the light, where it has tipped)
	if (low > 1.5 && riser < 0.5 && from_joint(on) < 0.055 && slab(to_w(p - vec2(0.0, low + 3.0))).xy != s.xy) { col = mix(col, vec3(0.95, 0.78, 0.62), 0.42); }
	// THE SHADE
	vec2 g = floor(at / 2.0) * 2.0 + 1.0, r = to_w(g) - c;
	r = vec2(r.x * cos(turn) + r.y * sin(turn), r.y * cos(turn) - r.x * sin(turn));
	float half_ = side * mix(0.4, 1.0, k * (2.0 - k));
	bool wide = abs(r.x) > abs(r.y);
	float along = wide ? r.y : r.x, e = wide ? sign(r.x) : 2.0 * sign(r.y);
	float bite = (h1(vec2(floor(along * 3.1 + 7.0), e)) * 0.17 + h1(vec2(floor(along * 8.0), e + 9.0)) * 0.10);
	// (a corner knocked off it, another way each)
	float corner = max(0.0, abs(r.x) + abs(r.y) - half_ * (1.66 + 0.2 * h1(vec2(sign(r.x), sign(r.y)))));
	float dist = max(abs(r.x), abs(r.y)) + bite + corner - half_;
	float soft = mix(0.75, 0.07, k);
	float shade = clamp(0.5 - dist / soft, 0.0, 1.0);
	for (int i = 0; i < caps; i++) {
		vec2 a = cap[i].xy, b = cap[i].zw, q = to_w(g) - a, ba = b - a;
		float u = clamp(dot(q, ba) / max(dot(ba, ba), 1e-4), 0.0, 1.0);
		float dd = length(q - ba * u) - mix(thick[i].x, thick[i].y, u) + 0.1 * h1(floor(to_w(g) * 9.0));
		shade = max(shade, clamp(0.5 - dd / (soft * 0.6), 0.0, 1.0));
	}
	float dark = shade > 0.96 ? 1.0 : step(grain(at), shade);
	float deep = dark * mix(0.55, 0.80, k);
	col = mix(col, col * vec3(0.20, 0.17, 0.32), deep);
	// (the joints that open)
	float heat = clamp((k - 0.3) / 0.7, 0.0, 1.0);
	float lit = heat * clamp(1.25 - distance(on, c) / (side * 1.1), 0.0, 1.0) * (0.72 + 0.28 * sin(clock * 17.0 + s.z * 30.0));
	if (riser > 0.5) {
		// (it does not burn in every one: where the most weight will come)
		float in_ = lit - 0.34 * h1(s.xy + 2.0) - 0.10 * h1(floor(g / 6.0));
		col = in_ > 0.16 ? hot(in_ * 1.12) : vec3(0.035, 0.02, 0.055);
	} else if (from_joint(on) < 0.028 && low > 0.0) {
		col *= 0.40;
	}
	COLOR = vec4(col, 1.0);
	if (low < 0.5 && dark < 0.5 && riser < 0.5) { discard; }
}
