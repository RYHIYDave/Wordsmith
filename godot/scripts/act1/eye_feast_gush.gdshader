// WHAT IS IN HIS EYE COMES OUT, under pressure (floor 10, his end; eye_feast_draw.gd `_bursts`): at the wound as wide as the wound, it fans out as it falls; at both
// sides thin sheets the light comes through, torn, pale gold; dark amber only where it is thick; on the stone it breaks and runs off.
shader_type canvas_item;
render_mode unshaded;
#include "res://scripts/act1/eye_amber.gdshaderinc"
uniform float t;
uniform float wide;     // the wound, half its width, dots
uniform float fall;     // how far down to where it lands
uniform float press;    // how hard it comes, 1 to 0
uniform float head;     // how far its first has fallen, its last: shares of the way
uniform float tail;
varying vec2 at;
void vertex() { at = VERTEX; }
void fragment() {
	vec2 q = floor(at) + 0.5;
	float s = q.y / fall, k = -1.0, a = 1.0;
	// (landed, its thin edges run into what lies there)
	float land_ = smoothstep(0.96, 1.0, head);
	// (over the wound's lip it stands out a little: it is pressed)
	float arch = 9.0 * press * (1.0 - pow(min(1.0, abs(q.x) / wide), 2.0));
	if (s < 1.3 && q.y > -arch && s < head * 1.4 && s > tail) {
		float u = clamp(s, 0.0, 1.2), lean = q.x < 0.0 ? 1.0 : 0.72;
		// (it shoots out to both sides and falls: its sides are thrown water's)
		float w = wide + (104.0 * press * sqrt(max(0.0, u)) + 30.0 * (slow(vec2(u * 2.6 - t * 4.0, q.x < 0.0 ? 2.0 : 9.0)) - 0.5) * u) * lean;
		float x = q.x / w;
		if (abs(x) < 1.0) {
			// (it does not fall as one: clots and sheets of it, drawn out into strings, each at its own speed; between them one sees through)
			float bend_ = 0.16 * sin(u * 5.0 - t * 9.0 + x * 3.0);
			float ray = slow(vec2((x + bend_) * 2.6 + 20.0, u * 2.4 - t * 5.0)), fine = slow(vec2((x + bend_) * 6.5 + 3.0, u * 2.3 - t * 6.5));
			float core = exp(-pow((x + 0.12 + 0.10 * sin(t * 7.0)) / 0.42, 2.0));
			float T = (0.30 + 0.75 * core) * mix(1.12, 0.74, min(1.0, u)) + 1.35 * (ray - 0.5) * (0.35 + u) + 0.80 * (fine - 0.5) * (0.25 + u) - 0.42 * pow(abs(x), 4.0);
			if (s > head * (0.86 + 0.30 * ray)) T = 0.0;
			if (T < 0.17 + 0.12 * u + 0.40 * smoothstep(0.80, 1.05, u) * land_ || u > 0.95 + 0.5 * (ray - 0.4)) k = -1.0;
			else {
				k = T < 0.27 ? 8.0 : T < 0.37 ? 7.0 : T < 0.49 ? 6.0 : T < 0.64 ? 5.0 : T < 0.84 ? 4.0 : T < 1.05 ? 3.0 : 2.2;
				if (abs(ray - 0.50) < 0.030 && T > 0.42 && fine > 0.42) k += 2.2;
				a = T < 0.27 ? 0.62 : T < 0.37 ? 0.82 : 1.0;
			}
		}
	}
	// (where it strikes: a low sheet that leaps out in lobes, their edges light, thrown up at its rim; then it only runs)
	float land = smoothstep(0.96, 1.0, head) * (1.0 - smoothstep(0.55, 1.0, tail));
	if (land > 0.0) {
		vec2 d = vec2(q.x, (q.y - fall) * 2.3);
		float r = length(d);
		vec2 g = d / max(1.0, r);
		float R = (wide + 96.0 * press + 26.0) * (0.72 + 0.34 * slow(g * 1.9 + 30.0) + 0.42 * slow(g * 5.0 + 11.0 + t * 0.6)) * land;
		float up = 26.0 * gn(g * 6.0 + floor(t * 9.0) * 0.7) * press * land;
		if (r < R) {
			// (thin where it runs out: the light through it; thick under the fall)
			float e = (R - r) / R + 0.18 * (slow(vec2(g.x * 4.0 + g.y * 2.0, r * 0.03 - t * 2.4)) - 0.5);
			if (k < 0.0) { k = e < 0.05 ? 7.4 : e < 0.13 ? 6.2 : e < 0.26 ? 5.3 : e < 0.46 ? 4.3 : 3.3; a = e < 0.05 ? 0.8 : 1.0; }
		} else if (r < R + up && gn(vec2(q.x * 0.16, q.y * 0.13 + t * 7.0)) > 0.60) { k = 6.6; a = 1.0; }
	}
	if (k < 0.0) discard;
	COLOR = vec4(AMBER[clamp(int(k), 0, 8)], a);
}
