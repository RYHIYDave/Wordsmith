shader_type canvas_item;
render_mode unshaded;
// THE WATER HE THROWS UP AS HE FALLS BACK, RUNNING OUT OVER THE STONE (act1/eye_feast_draw.gd `_runs_out`): a ring of the swamp's own water round the hole, UV.x from its front (0) to where
// it ends (1), UV.y round it. COLOR: r, g where on the stone (tiles, by its width and depth), b how much it comes toward us, a 1: the water, 0: the wet it leaves. Its front is a low dark
// roll with one torn line of light on it; behind it the water lies in the same long strokes as all round the stone, and tears open where the paving comes through; then the paving is wet,
// and dries in patches. Nowhere but on what is left of the stone.
const vec3 DUSK[8] = vec3[](vec3(0.094, 0.082, 0.184), vec3(0.114, 0.102, 0.216), vec3(0.145, 0.129, 0.259), vec3(0.180, 0.165, 0.306), vec3(0.227, 0.208, 0.361), vec3(0.282, 0.263, 0.420), vec3(0.447, 0.420, 0.580), vec3(0.655, 0.627, 0.784));
uniform sampler2D strokes : filter_nearest, repeat_enable;
uniform float t = 0.0;
uniform float seed = 0.0;
uniform float far = 3.0;       // how far its front is from his middle, tiles
uniform float wide = 2.0;      // from there to its end
uniform int bitten = 0;
uniform vec4 bites[4];
uniform vec4 isle = vec4(0.0);
#include "res://scripts/act1/eye_stone.gdshaderinc"
varying vec4 it;
void vertex() { it = COLOR; }
float h(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3.0 - 2.0 * f);
	return mix(mix(h(i), h(i + vec2(1.0, 0.0)), f.x), mix(h(i + vec2(0.0, 1.0)), h(i + vec2(1.0, 1.0)), f.x), f.y);
}
float out_of(vec4 b, vec2 p) {
	vec2 q = (p - b.xy) / b.zw;
	float f = (atan(q.y, q.x) / 6.2831853 + 0.5) * 11.0;
	return length(q) - 1.0 - 0.13 * (abs(fract(f) * 2.0 - 1.0) - 0.5);
}
void fragment() {
	vec2 g = it.rg * vec2(17.0, 11.0);
	if (g.x < 0.04 || g.y < 0.04 || g.x > 16.96 || g.y > 10.96 || !sett(g - vec2(8.5, 5.5))) discard;
	for (int i = 0; i < min(bitten, 4); i++) if (out_of(bites[i], g) < 0.02) discard;
	if (isle.z > 0.0 && out_of(isle, g) > 0.0) discard;
	float e = UV.x, a = UV.y * 6.2831853, back = e * wide, r = far - back;
	// (round it as many as its way round is long: torn alike near and far)
	vec2 round_ = vec2(cos(a), sin(a));
	float fine = n(round_ * r * 2.1 + seed), finer = n(g * vec2(7.0, 13.0) + seed);
	if (it.a < 0.5) {
		// (the wet: darker in its middle; it dries from its edges in patches)
		float k = 1.0 - smoothstep(1.0, 3.8, t), there = 1.15 - 0.9 * abs(e * 2.0 - 1.0) - 0.55 * (1.0 - n(g * vec2(1.1, 1.9) + seed)) - 1.35 * (1.0 - k) + 0.25 * (finer - 0.5);
		if (there < 0.0) discard;
		bool wink = h(floor(g * vec2(9.0, 26.0)) + seed) > 0.985 && there > 0.2;
		COLOR = wink ? vec4(0.46, 0.45, 0.62, 0.55 * k) : vec4(0.047, 0.043, 0.125, there > 0.26 ? 0.44 : 0.28);
	} else {
		// (the water itself: along its front a roll; then thinner and thinner)
		float old = smoothstep(0.30, 1.05, t);
		// (its foot is torn a little, no more: the ring itself comes ahead here and hangs back there; further in it lies as it will)
		float lie = back + 0.34 * (fine - 0.5) * smoothstep(0.10, 0.60, back);
		if (back < 0.045 * finer) discard;
		vec3 T = texture(strokes, vec2(g.x * 37.6 - round_.x * far * 30.0, g.y * 18.8 - round_.y * far * 15.0) / vec2(1024.0, 512.0) * 1.15 + seed * 0.13).rgb;
		float thin = lie / wide;
		float m = 0.96 - thin * (0.62 + 0.5 * old) - 1.05 * old + 0.62 * (T.r - 0.5) + 0.34 * (n(g * vec2(1.7, 3.1) - seed) - 0.5);
		if (m < 0.0) discard;
		int k;
		float roll = 0.30 * (1.0 - 0.6 * old);
		// (where it comes at us its foot is light, torn; where it goes from us the edge of its back)
		float crest = 0.075 * wide, dashes = n(vec2(a * 9.0 + seed, 3.0 + floor(t * 7.0) * 0.21));
		if (it.b > 0.12 ? back < 0.022 + 0.040 * dashes : (back > crest - 0.02 && back < crest + 0.05 + 0.10 * dashes)) k = dashes > 0.36 ? 7 : dashes > 0.20 ? 6 : 2;
		else if (it.b > 0.12 && back > crest - 0.03 && back < crest + 0.05 && dashes > 0.36) k = 5;
		else if (lie < roll) {
			// (its face, dark, drawn down in strokes)
			float down = n(vec2(a * 26.0 + seed, back * 7.0)) * 0.6 + T.r * 0.4;
			k = it.b > 0.12 ? (down > 0.62 ? 3 : down > 0.46 ? 2 : down > 0.30 ? 1 : 0) : (T.r > 0.45 ? 4 : 3);
		} else if (lie < roll + 0.16) k = it.b > 0.12 ? (T.r > 0.45 ? 4 : 3) : (T.r > 0.40 ? 5 : 4);
		else k = 2 + int(floor(clamp(T.r * 1.15 - 0.06, 0.0, 0.99) * 3.0));
		if (m < 0.05 && lie > roll) k = 6;
		COLOR = vec4(DUSK[k], 1.0);
	}
}
