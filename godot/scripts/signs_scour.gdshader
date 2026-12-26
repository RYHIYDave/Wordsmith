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
// (on sand: how fast it goes round, radians a second; how long it has lain still; his ring of water)
uniform float spd = 8.4;
uniform float rest = 0.0;
uniform vec2 pool_mid = vec2(-99.0);
uniform float ring = 5.85;
// (how far the chain hangs back behind its own hand, radians: so much a tile, so much a tile a tile)
uniform vec2 lag = vec2(0.05, 0.0);
// (where the hero stands from him, radians; whether it is still to come)
uniform float to = 0.0;
uniform float hits = 0.0;
varying vec2 at;
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
void vertex() { at = VERTEX; }
void fragment() {
	vec2 p = floor(at / 2.0) * 2.0 + 1.0, w = to_w(p), d = w - c;
	if (!on_floor(w)) { discard; }
	vec3 b = slab(w);
	float r = length(d), ph = mod(s * (atan(d.y, d.x) - a0), TAU);
	// (the chain is not straight as it is dragged: the farther out, the later)
	float back = laying == 3 ? went - ph - lag.x * r - lag.y * r * r : went - ph - 0.05 * r + 0.10 * (h1(vec2(floor(r * 3.0), 4.0)) - 0.5);
	if (back < 0.0 || r < near || r > far + 0.5 * (b.z - 0.5)) { discard; }
	vec3 was = texture(scr, SCREEN_UV).rgb, col = was;
	float fresh = exp(-back * 1.6), joint = from_joint(w);
	float hard = h1(b.xy * 1.7 + 11.0), lum = dot(col, vec3(0.3, 0.55, 0.15)), pow_ = vn(w * 1.7 + 3.0);
	if (laying == 3) {
		// WET SAND: ONE FURROW THAT RUNS WITH THE CHAIN, broad and dug in, the wall behind it thrown up and lit along its edge; where the chain has passed the sand slumps shut in half a second.
		// Over the water in his ring the same as one wave: a trough, a crest with foam on it.
		float since = back / spd + rest, life = 1.0 - since / 0.5;
		if (life <= 0.0) { discard; }
		float x = back * r + 0.10 * (vn(w * 2.6) - 0.5), W = (0.52 + 0.035 * r) * smoothstep(0.0, 0.5, r - near), lump = vn(w * 1.5 + 7.0);
		bool pool = length(w - pool_mid) < ring;
		float end_ = far - r;
		W *= smoothstep(-0.1, 0.9, end_);
		if (x < W) {
			float deep = x / W;
			col = pool ? was * vec3(0.50, 0.56, 0.66) : was * (deep > 0.18 && deep < 0.72 ? 0.44 : 0.60);
		} else if (x < W + 0.21 * min(1.0, W * 3.0)) {
			// (pink and gold only in the one part that comes to him next)
			float next_ = smoothstep(0.55, 0.20, abs(mod(atan(d.y, d.x) - to + PI, TAU) - PI)) * step(0.0, spd) * hits;
			col = pool ? (vn(w * 5.0 + 3.0) > 0.36 ? vec3(0.88, 0.90, 0.86) : was * 1.4) : mix(was * 1.55 + vec3(0.06, 0.05, 0.05), vec3(0.94, 0.80, 0.70), 0.18 + 0.16 * k);
			if (next_ > 0.45) { col = x < W + 0.10 ? vec3(1.0, 0.84, 0.52) : vec3(0.98, 0.40, 0.60); }
		} else if (x < W + 0.38) {
			col = was * (pool ? 0.82 : 0.66);
		} else {
			// (what is still slumping: a low edge behind the wall, broken up and soon gone; nothing beyond it)
			float back_ = (x - W - 0.38) / 1.3;
			if (back_ > 1.0 || lump < 0.30 + 0.70 * back_) { discard; }
			col = was * (pool ? 1.10 : 0.86);
		}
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
