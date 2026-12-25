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
void vertex() { at = VERTEX; }
void fragment() {
	vec2 p = floor(at / 2.0) * 2.0 + 1.0, w = to_w(p), d = w - c;
	vec3 b = slab(w);
	float r = length(d), ph = mod(s * (atan(d.y, d.x) - a0), TAU);
	// (the chain is not straight as it is dragged: the farther out, the later)
	float back = went - ph - 0.05 * r + 0.10 * (h1(vec2(floor(r * 3.0), 4.0)) - 0.5);
	if (back < 0.0 || r < near || r > far + 0.5 * (b.z - 0.5)) { discard; }
	vec3 col = texture(scr, SCREEN_UV).rgb;
	float fresh = exp(-back * 1.6), joint = from_joint(w);
	// (slab by slab: the links catch on some and jump others; on each a handful of scores, straight across it, the way the chain went there)
	vec2 m = b.xy - c, f = normalize(vec2(-m.y, m.x) * s + normalize(m) * (0.16 + 0.35 * (h1(b.xy + 3.0) - 0.5))), l = w - b.xy;
	float run = dot(l, f), over_ = l.x * f.y - l.y * f.x, hard = h1(b.xy * 1.7 + 11.0);
	// (two at the most on a slab, broad, torn at their sides, deep where the link bit first)
	float cut = -1.0, lip = -1.0, own = 0.0, u = 0.0;
	for (int i = 0; i < 2; i++) {
		float I = float(i), h = h1(b.xy + 31.0 * I), h2 = h1(b.xy * 2.3 + 17.0 * I);
		if (h2 > (i == 0 ? 0.52 : 0.20)) { continue; }
		float mid = (h - 0.5) * 0.42 + (I - 0.5) * 0.12, long = 0.42 + 0.42 * h1(b.xy + 5.0 * I), uu = (run + (h2 - 0.4) * 0.35) / long;
		if (abs(uu) > 1.0) { continue; }
		float wide = (0.050 + 0.055 * h1(b.xy * 3.1 + I)) * (1.0 - uu * uu) * (0.75 + 0.6 * h1(vec2(floor(run * 13.0), b.z * 50.0 + I))), e = over_ - mid - 0.03 * sin(uu * 3.0 + h * 9.0);
		if (abs(e) < wide) { cut = 1.0 - abs(e) / wide; own = h + I; u = uu; } else if (e > 0.0 && e < wide + 0.040 && lip < 0.0) { lip = 1.0; }
	}
	float lum = dot(col, vec3(0.3, 0.55, 0.15));
	// (a slab it has gone over is rubbed pale, some much, some hardly; its edges are chipped)
	float rub = joint < 0.022 ? 0.0 : (hard > 0.72 ? 0.52 : hard > 0.42 ? 0.32 : hard > 0.18 ? 0.16 : 0.0) * (0.62 + 0.38 * fresh);
	col = mix(col, vec3(0.90, 0.72, 0.57) * (0.34 + 1.0 * lum) + 0.05, rub);
	if (joint < 0.075 && joint > 0.0 && h1(floor(w * 9.0) + 2.0) < 0.34 * hard) { col = mix(col, vec3(0.98, 0.85, 0.70), 0.5); }
	if (joint > 0.018 && lip > 0.0) { col = mix(col, vec3(1.0, 0.88, 0.73), 0.70); }
	if (joint > 0.018 && cut > 0.0) {
		col = mix(col * 0.50, vec3(0.16, 0.08, 0.12), 0.25);
		// (still burning, from its middle out, where the chain has only just been)
		float burn = fresh * (0.55 + 0.45 * k) * (1.15 - 0.45 * abs(u)) + 0.10 * sin(clock * 19.0 + own * 40.0);
		if (cut > 1.05 - burn && fract(own * 7.3) < 0.75) { col = hot(clamp(burn * 0.80 + 0.35 * (cut - 0.5), 0.0, 1.0)); }
	}
	if (gone > grain(at)) { discard; }
	COLOR = vec4(col, 1.0);
}
