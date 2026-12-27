shader_type canvas_item;
render_mode unshaded;
// WHAT A COMET OF THE MAGE'S LEAVES IN THE FLOOR: one jagged crack along its way with short forks, white while it passes, then her violet, then a dark slit with one lit edge; it closes.
// It lies in the floor's own slant. Five tones or nothing.
uniform vec2 size = vec2(500.0, 340.0);
// (in the picture: where it begins; on the floor, in tiles: the way, how far it has come, how fast)
uniform vec2 foot = vec2(60.0, 170.0);
uniform vec2 way = vec2(1.0, 0.0);
uniform float gone = 4.0;
uniform float pace = 9.0;
// (seconds since it began)
uniform float t = 0.3;
uniform float stays = 1.5;
uniform float seed = 0.0;
uniform float big = 1.0;
uniform vec4 tones[5] : source_color;
uniform float over = 1.0;
const vec3 SLIT = vec3(0.055, 0.043, 0.13);

float hash(vec2 p) { p = fract(p * vec2(127.13, 311.71)); p += dot(p, p + 34.23); return fract(p.x * p.y); }
float bend(float u) { float i = floor(u), f = fract(u); return mix(hash(vec2(i, seed)), hash(vec2(i + 1.0, seed)), f) - 0.5; }
void fragment() {
	vec2 p = floor(UV * size) + 0.5 - foot;
	vec2 q = vec2(p.x / 64.0 + p.y / 32.0, p.y / 32.0 - p.x / 64.0);
	float u = dot(q, way), v = dot(q, vec2(-way.y, way.x));
	if (u < 0.0 || u > gone) { discard; }
	float age = t - u / pace;
	float shut = clamp(age / stays, 0.0, 1.0);
	// (the slit runs in straight pieces that turn sharply; widest where the comet was strongest)
	float line = bend(u * 3.1) * 0.34 + bend(u * 7.3 + 20.0) * 0.12;
	float wide = (0.030 + 0.045 * big * hash(vec2(floor(u * 5.0), seed + 2.0))) * (1.0 - shut) * (0.45 + 0.55 * smoothstep(0.0, 0.5, u)) * smoothstep(0.0, 0.35, gone - u + 0.05);
	float d = abs(v - line) - wide;
	// (forks: one in each stretch, out and forward, thinning)
	for (int k = -1; k <= 1; k++) {
		float c = floor(u * 1.7) + float(k), at = (c + 0.2 + 0.5 * hash(vec2(c, seed + 5.0))) / 1.7, sd = hash(vec2(c, seed + 6.0)) < 0.5 ? -1.0 : 1.0, far = 0.22 + 0.3 * hash(vec2(c, seed + 7.0));
		float along = u - at;
		if (along > 0.0 && along < far && at < gone) {
			float y = bend(at * 3.1) * 0.34 + bend(at * 7.3 + 20.0) * 0.12 + sd * (along * 1.1 + 0.05 * bend(along * 14.0 + c));
			d = min(d, abs(v - y) - wide * 0.8 * (1.0 - along / far));
		}
	}
	float dot1 = 0.018;
	if (d > dot1 * 1.6) {
		// (its light on the floor beside it, only while it is hot: one step)
		if (age < 0.16 && d < 0.16 + 0.1 * big) { COLOR = vec4(tones[2].rgb, 0.22 * over); }
		else { discard; }
	} else if (age < 0.10) { COLOR = vec4(tones[d < 0.0 ? 4 : 3].rgb, over); }
	else if (age < 0.26) { COLOR = vec4(tones[d < 0.0 ? 3 : 2].rgb, over); }
	else if (age < 0.5) { COLOR = vec4(tones[d < 0.0 ? 2 : 1].rgb, over); }
	else if (d < 0.0) { COLOR = vec4(SLIT, 0.85 * over * (1.0 - smoothstep(0.7, 1.0, shut))); }
	else { COLOR = vec4(v > line ? tones[1].rgb : vec3(0.62, 0.6, 0.74), (age < 0.8 ? 0.7 : 0.3) * over * (1.0 - smoothstep(0.6, 1.0, shut))); }
}
