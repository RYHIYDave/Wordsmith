// THE LOW WAVE that runs out over the wet sand from where the anchor was buried (shore/anchor_signs.gd): a wall of wet sand and water no higher than a hand, its head torn foam, its back steep and dark; it is
// fastest as it begins, thins, and lies down where the blow's reach ends.
shader_type canvas_item;
render_mode unshaded;
#include "res://scripts/signs_slabs.gdshaderinc"
uniform sampler2D scr : hint_screen_texture, filter_nearest, repeat_disable;
uniform vec2 c = vec2(0.0);
uniform float far_ = 2.4;
// (how much of its run is over)
uniform float u = 0.0;
uniform float clock = 0.0;
uniform float dusk = 0.0;
varying vec2 at;
void vertex() { at = VERTEX; }
float vn(vec2 p) { vec2 i = floor(p), g = fract(p); g = g * g * (3.0 - 2.0 * g); return mix(mix(h1(i), h1(i + vec2(1, 0)), g.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), g.x), g.y); }
void fragment() {
	vec2 g = floor(at / 2.0) * 2.0 + 1.0, w = to_w(g);
	if (!on_floor(w)) { discard; }
	vec2 q = w - c;
	float r = length(q), a = atan(q.y, q.x), run = 1.0 - (1.0 - u) * (1.0 - u) * (1.0 - u);
	vec2 way = q / max(r, 1e-3);
	float R = mix(0.7, far_, run) + 0.42 * (vn(way * 2.6 + 7.0) - 0.5) + 0.16 * (vn(way * 9.0 + clock * 2.0) - 0.5);
	float wide = mix(0.62, 0.22, u), s = r - R, night = mix(1.0, 0.6, dusk), left = 1.0 - smoothstep(0.62, 1.0, u);
	vec3 was = texture(scr, SCREEN_UV).rgb, col = was;
	bool drawn = false;
	// (behind it the sand is wet, and it is pale where the foam has lain)
	if (s < -wide && r > 0.6) { col = was * vec3(0.80, 0.82, 0.92); drawn = vn(w * 3.3 + 5.0) > 0.25 + 0.75 * u; if (vn(w * 6.0 + 40.0) > 0.70 + 0.28 * u) { col = vec3(0.60, 0.66, 0.74) * night; drawn = true; } }
	if (s >= -wide && s < 0.0) {
		// (its back, in three tones, from the trough up to the head)
		float k = (s + wide) / wide;
		col = (k < 0.34 ? vec3(0.17, 0.17, 0.30) : k < 0.72 ? vec3(0.30, 0.33, 0.47) : vec3(0.43, 0.49, 0.60)) * night;
		if (vn(vec2(a * r * 2.6, k * 1.6) + 3.0) > 0.66) { col = mix(col, vec3(0.62, 0.70, 0.76) * night, 0.8); }
		drawn = vn(w * 4.1 + 9.0) < 0.35 + left;
	}
	float head = (0.10 + 0.20 * vn(way * 13.0 + clock * 3.0)) * (0.5 + 0.5 * left);
	if (s >= 0.0 && s < head && vn(w * 5.0 + clock) < 0.45 + 0.6 * left) { col = (s < head * 0.55 ? vec3(0.93, 0.95, 0.94) : vec3(0.66, 0.74, 0.80)) * night; drawn = true; }
	// (beads thrown before it)
	if (s >= head && s < head + 0.34 && vn(q * 8.0 + clock * 4.0) > 0.84) { col = vec3(0.80, 0.86, 0.88) * night; drawn = true; }
	if (!drawn) { discard; }
	COLOR = vec4(col, 1.0);
}
