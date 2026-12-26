// THE HALL GOES TO DUSK over the Rat King's end (act2/ratking_dusk.gd): the lamps' light on stone and wall shrinks in hard steps, lamp after lamp, till only his jars shine, each
// with a small round of light of its own on the stones. Laid over all that is seen; what lies in a jar's round is seen as it is.
shader_type canvas_item;
render_mode unshaded;
uniform sampler2D scr : hint_screen_texture, filter_nearest;
uniform float went = 0.0;           // how far the unlit stones are gone to dusk, 0 to 1
uniform float clock = 0.0;          // seconds since the first lamp began to sink (as they come back it runs back)
uniform int lamps = 0;
uniform vec3 lamp[24];              // where on the picture; when it begins to sink
uniform int lights = 0;
uniform vec4 light[28];             // a jar: where on the picture, how big its round, -1; another: where, its half width, how much of it is seen
const float SINKS = 0.7;
varying vec2 at;
float h1(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void vertex() { at = VERTEX; }
void fragment() {
	vec2 p = floor(at / 2.0) * 2.0 + 1.0;
	vec3 c = texture(scr, SCREEN_UV).rgb;
	// (stone by stone: the joints break the rounds)
	vec2 w = vec2(p.x / 64.0 + p.y / 32.0, p.y / 32.0 - p.x / 64.0);
	float row = floor(w.y / 0.46), own = h1(vec2(floor(w.x / 0.92 + 0.5 * mod(row, 2.0)), row)) - 0.5, seen = 0.0, own_light = 0.0;
	float l = dot(c, vec3(0.30, 0.55, 0.15)), warm = clamp((c.r - c.b) * 2.0, 0.0, 1.0), k = went;
	if (warm > 0.06 && went < 1.0) {
		// (the lamp it has its light of: the nearest)
		float near = 1e9, from = 0.6;
		for (int i = 0; i < lamps; i++) { vec2 d = (p + own * vec2(110.0, 40.0) - lamp[i].xy) * vec2(1.0, 1.7); float q = dot(d, d); if (q < near) { near = q; from = lamp[i].z; } }
		float sunk = floor(clamp((clock - from) / SINKS, 0.0, 1.0) * 5.0) / 5.0;
		k = warm <= sunk ? 1.0 : 0.35 * sunk;
	}
	vec3 dusk = vec3(0.40, 0.41, 0.62) * pow(l, 0.7) / (1.0 + 1.1 * warm);
	for (int i = 0; i < lights; i++) {
		vec2 d = p - light[i].xy;
		if (light[i].w < 0.0) {
			float q = length(d * vec2(1.0, 2.0)) / max(light[i].z, 1.0) + 0.22 * own;
			seen = max(seen, q < 0.42 ? 1.0 : q < 0.72 ? 0.62 : q < 1.0 ? 0.30 : 0.0);
		} else {
			d /= vec2(light[i].z, light[i].z * 1.25);
			float q = dot(d, d);
			own_light = max(own_light, light[i].w * (q < 0.6 ? 1.0 : q < 1.0 ? 0.6 : 0.0));
		}
	}
	vec3 gold = min(c * mix(vec3(1.0), vec3(1.30, 1.06, 0.78), step(warm, 0.75)), vec3(1.0));
	// (what is seen by itself keeps its own colours)
	vec3 lit = mix(dusk, gold, seen);
	lit = mix(lit, c, own_light);
	COLOR = vec4(mix(c, lit, k), 1.0);
}
