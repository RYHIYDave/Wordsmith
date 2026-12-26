// THE CHAIN DRAGGED ROUND (chained_signs.gd): where it has gone over the paving the stone is scored along its way, pale dust in the scores, and in the fresh ones sparks still
// burn. It goes from `a0` round as far as `went`; ahead of it the floor lies as it lay.
shader_type canvas_item;
render_mode unshaded;
#include "res://scripts/signs_slabs.gdshaderinc"
uniform sampler2D scr : hint_screen_texture, filter_nearest, repeat_disable;
uniform vec2 c = vec2(0.0);
uniform float a0 = 0.0;
uniform float s = 1.0;
uniform float went = 0.0;
uniform float near = 1.2;
uniform float far = 8.0;
uniform float k = 0.0;
uniform float clock = 0.0;
uniform float gone = 0.0;
varying vec2 at;
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
void vertex() { at = VERTEX; }
void fragment() {
	vec2 p = floor(at / 2.0) * 2.0 + 1.0, w = to_w(p), d = w - c;
	if (!on_floor(w)) { discard; }
	vec3 b = slab(w);
	float r = length(d), ph = mod(s * (atan(d.y, d.x) - a0), TAU);
	// (the chain is not straight as it is dragged: the farther out, the later)
	float back = went - ph - 0.05 * r + 0.10 * (h1(vec2(floor(r * 3.0), 4.0)) - 0.5);
	if (back < 0.0 || r < near || r > far + 0.5 * (b.z - 0.5)) { discard; }
	vec3 was = texture(scr, SCREEN_UV).rgb, col = was;
	float fresh = exp(-back * 1.6), joint = from_joint(w);
	float hard = h1(b.xy * 1.7 + 11.0), lum = dot(col, vec3(0.3, 0.55, 0.15)), pow_ = vn(w * 1.7 + 3.0);
	if (laying == 3) {
		// WET SAND: a few broad furrows, one inside the other, never quite alike: their floor dark, the sand they threw up pale along their outer side; and the sea's water runs into them
		// after the chain and stands in them with the sky's light on it. Between them the links have combed the sand.
		float q = r - 0.24 * ph + 0.10 * sin(ph * 4.0 + r) + 0.16 * (vn(w * 1.6) - 0.5), lane = floor(q / 1.05), own = h1(vec2(lane, 5.0)), mid = (fract(q / 1.05) - 0.3 - 0.4 * own) * 1.05;
		float run = 0.6 + 1.3 * h1(vec2(lane, 6.0)), sg = floor((ph + 4.0 * own) / run), u = fract((ph + 4.0 * own) / run);
		float wide = 0.19 * smoothstep(0.0, 0.10, u) * smoothstep(1.0, 0.80, u) * (0.45 + 0.95 * vn(vec2(ph * r * 1.1, lane * 3.0))) * step(h1(vec2(lane, sg + 8.0)), 0.58);
		float comb = fract(q * 4.6 + 0.9 * vn(w * 2.2));
		float soft = vn(w * 1.3 + 30.0);
		float patch_ = smoothstep(0.52, 0.72, vn(w * 0.8 + 12.0));
		col = was * (comb < 0.26 * patch_ ? 0.78 : comb > 1.0 - 0.18 * patch_ ? 1.16 : vn(w * 2.0 + 50.0) > 0.52 ? 0.90 : 0.84);
		if (abs(mid) < wide) {
			float deep = 1.0 - abs(mid) / wide, in_ = smoothstep(0.35, 1.5, back) * 0.85;
			col = was * mix(0.66, 0.44, step(0.35, deep));
			if (deep > 1.0 - in_) {
				float s_ = vn(vec2(ph * r * 2.2 + s * clock * 1.6, lane * 7.0 + mid * 14.0));
				col = s_ > 0.66 ? vec3(0.66, 0.68, 0.76) : s_ > 0.46 ? vec3(0.38, 0.42, 0.53) : vec3(0.22, 0.25, 0.35);
			}
			float burn = fresh * (0.62 + 0.38 * k) + 0.09 * sin(clock * 19.0 + own * 40.0 + r * 3.0);
			if (abs(mid) < wide * (burn * 0.9 - 0.34)) { col = hot(clamp(burn * 1.05 - 0.10, 0.0, 1.0)); }
		} else if (mid > 0.0 && mid < wide + 0.10 * step(0.02, wide)) { col = was * 1.45 + vec3(0.03, 0.025, 0.02); }
		else if (mid < 0.0 && mid > -wide - 0.05 * step(0.02, wide)) { col = was * 0.70; }
		if (gone > grain(at)) { discard; }
		COLOR = vec4(col, 1.0);
	} else {
	// WHAT IT HAS GONE OVER IS RUBBED PALE, slab by slab, some much, some less, with the stone's own dust lying in drifts on it: by that one sees how far it has come
	float rub = joint < 0.022 ? 0.0 : (hard > 0.80 ? 0.95 : hard > 0.40 ? 0.62 : hard > 0.10 ? 0.40 : 0.12);
	col *= 1.0 + rub * (0.34 + 0.24 * fresh);
	col += vec3(0.040, 0.034, 0.034) * rub * (1.0 + fresh);
	if (pow_ > 0.60 && joint > 0.022 && (pow_ - 0.60) * 4.0 > grain(at)) { col = mix(col, vec3(0.86, 0.71, 0.58) * (0.42 + 0.9 * lum), 0.62); }
	// THE SCORES: a few, long, never the same way round as the next, a finger wide, broken where a slab lies lower
	float q = r - 0.20 * ph + 0.035 * sin(ph * 7.0 + r) + 0.05 * (b.z - 0.5), lane = floor(q / 0.86), own = h1(vec2(lane, 5.0));
	float mid = (fract(q / 0.86) - 0.25 - 0.5 * own) * 0.86, turn = 0.55 + 0.9 * h1(vec2(lane, 6.0)), sg = floor((ph + 4.0 * own) / turn), u = fract((ph + 4.0 * own) / turn), here = h1(vec2(lane, sg + 8.0));
	float wide = 0.072 * smoothstep(0.0, 0.16, u) * smoothstep(1.0, 0.70, u) * (0.70 + 0.55 * h1(vec2(floor(ph * r * 5.0), lane))) * (1.0 + 0.5 * fresh);
	if (here < 0.40 && hard > 0.14) {
		if (abs(mid) < wide) {
			col = mix(was * 0.52, vec3(0.20, 0.09, 0.12), 0.35);
			// (still burning where the chain has only just been)
			float burn = fresh * (0.62 + 0.38 * k) + 0.09 * sin(clock * 19.0 + own * 40.0 + r * 3.0);
			if (abs(mid) < wide * (burn * 1.5 - 0.28)) { col = hot(clamp(burn * 1.05 - 0.10, 0.0, 1.0)); }
		} else if (mid > 0.0 && mid < wide + 0.045) { col = mix(col, vec3(0.98, 0.84, 0.68), 0.45); }
	}
	if (gone > grain(at)) { discard; }
	COLOR = vec4(col, 1.0);
	}
}
