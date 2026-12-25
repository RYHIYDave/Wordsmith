// WHAT IS IN HIS EYE COMES OUT, under pressure (floor 10, his end; eye_feast_draw.gd `_bursts`): sixteen thick ropes of goo side by side, as wide together as the wound,
// that spread as they fall; each round, twisting, drawn thin and torn off into clots; seen through where they are thin. Where they strike, a pool with rings.
shader_type canvas_item;
render_mode unshaded;
#include "res://scripts/act1/eye_amber.gdshaderinc"
uniform float t;
uniform float wide;     // the wound, half its width, dots
uniform float fall;     // how far down to where it lands
uniform float press;    // how hard it comes, 1 to 0
uniform float head;     // how far its first has fallen, its last: shares of the way
uniform float tail;
uniform vec2 mid;       // his stomach's middle from this place, dots
varying vec2 at;
float h1(float a) { return fract(sin(a * 127.1 + 4.7) * 43758.5453); }
void vertex() { at = VERTEX; }
void fragment() {
	vec2 q = floor(at) + 0.5;
	float u = q.y / fall;
	vec4 c = vec4(0.0);
	// THE POOL, under the ropes
	float land = smoothstep(0.96, 1.05, head) * (1.0 - smoothstep(0.6, 1.0, tail));
	if (land > 0.0 && q.y > fall * 0.35) {
		vec2 d = vec2(q.x, (q.y - fall) * 2.1);
		float r = length(d);
		vec2 g = d / max(1.0, r);
		float R = (wide + 104.0 * press + 26.0) * (0.70 + 0.36 * slow(g * 1.9 + 30.0) + 0.34 * slow(g * 5.0 + 11.0 + t * 0.6)) * land;
		if (r < R) {
			vec2 p = vec2((q.x - mid.x) * 0.5, q.y - mid.y), f = vec2(-mid.x * 0.5, fall - mid.y);
			float o;
			c = vec4(amber(p, (R - r) * 0.5, t, vec3(f, 0.4 + 1.1 * press), o), 1.0);
			c.a = R - r < 2.0 ? 0.5 : R - r < 8.0 ? 0.66 : 1.0;
			if (R - r < 2.0) c.rgb = AMBER[7];
		}
	}
	// THE ROPES
	if (u > -0.12 && u < 1.2) {
		float near = -9.0, s = max(0.0, u);
		// (between them the same goo, thin, one sees through it; it has holes)
		float W = wide * 0.84 + press * 58.0 * sqrt(s), xx = q.x / W, thin = slow(vec2(xx * 4.0 + 9.0, s * 2.2 - t * 4.4));
		if (abs(xx) < 0.98 && u > 0.0 && s < head * (0.80 + 0.35 * thin) && s > tail && s < 0.98 && thin > 0.30 + 0.20 * s + 0.10 * abs(xx)) {
			float o = texture(strokes, (floor(vec2(q.y - t * 300.0, xx * 70.0 + 200.0)) + 0.5) / vec2(1024.0, 512.0)).r * 2.0 - 1.0;
			c = vec4(mix(c.rgb, AMBER[clamp(int((0.40 + 0.30 * o + 0.25 * (thin - 0.5)) * 9.0), 0, 8)], c.a > 0.0 ? 0.88 : 1.0), max(c.a, 0.90 - 0.25 * smoothstep(0.35, 0.8, s)));
		}
		for (int i = 0; i < 18; i++) {
			float a = float(i), z = h1(a), z2 = h1(a + 31.0), z3 = h1(a + 77.0), b = (a - 8.5) / 8.5 + 0.34 * (z2 - 0.5);
			float len = min(head * (0.72 + 0.56 * z2), 0.95 + 0.17 * z3), top = tail * (0.7 + 0.5 * z);
			if (s > len || s < top) continue;
			// (each its own way down, over and under its neighbours; none beside its like)
			float x = wide * 0.74 * b + press * (34.0 + 66.0 * z) * b * pow(s, 0.45 + 0.4 * z3) + (2.0 + 9.0 * s) * sin(s * (2.5 + 5.0 * z2) + a * 2.4 - t * (5.0 + 3.0 * z));
			// (it is drawn out and gathers: clots slide down it, between them it is a thread, and tears)
			float run_ = slow(vec2(a * 3.7 + 2.0, s * 4.4 - t * (6.0 + 2.0 * z))), pinch = 0.24 + 1.45 * smoothstep(0.30, 0.74, run_);
			float r = (4.6 + 6.0 * z3) * (0.72 + 0.45 * press) * mix(1.25, pinch, smoothstep(0.04, 0.50, s));
			if (len < 0.95) r *= sqrt(clamp((len - s) / 0.07, 0.0, 1.0)) * (1.0 + 0.5 * smoothstep(0.16, 0.05, len - s));
			else r *= 1.0 - 0.75 * smoothstep(0.10, 0.0, len - s);
			if (u < 0.0) r *= sqrt(max(0.0, 1.0 + u / (0.03 + 0.07 * z)));
			if (r < 1.2) continue;
			float n = (q.x - x) / r;
			if (abs(n) >= 1.0) continue;
			float up = sqrt(1.0 - n * n), depth = z * 1.3 + up * 0.5;
			if (depth < near) continue;
			near = depth;
			// (round and wet: deep where one looks into its middle, the light gathered along its side away from the lamp, a hard small light on it)
			float o = texture(strokes, (floor(vec2(q.y * 0.7 - t * 330.0 + z * 700.0, asin(n) * r * 0.8 + q.y * 0.5 * (z2 - 0.5) + a * 37.0)) + 0.5) / vec2(1024.0, 512.0)).r * 2.0 - 1.0;
			float slope_ = (slow(vec2(a * 3.7 + 2.0, (s + 0.02) * 4.4 - t * (6.0 + 2.0 * z))) - run_) * 7.0;
			float k = 0.43 + 0.16 * (z3 - 0.5) - 0.26 * n + 0.18 * smoothstep(0.25, 0.85, n) - 0.36 * slope_ + 0.15 * o + (r < 4.0 ? 0.20 : 0.0) - (abs(n) > 0.88 && r > 4.0 ? 0.16 : 0.0);
			if (r > 4.0 && abs(n + 0.42 - 0.12 * slope_) < 0.15 * smoothstep(0.44, 0.62, run_) + 0.02 && run_ > 0.44) k = o > 0.05 ? 0.90 : o > -0.45 ? 0.74 : k;
			float see = r < 4.0 ? 0.72 : z2 > 0.62 ? 0.90 - 0.10 * smoothstep(0.5, 0.8, s) : 1.0;
			vec3 m = AMBER[clamp(int(k * 9.0), 0, 8)];
			c = vec4(mix(c.rgb, m, c.a > 0.0 ? see : 1.0), max(c.a, see));
		}
	}
	if (c.a <= 0.0) discard;
	COLOR = c;
}
