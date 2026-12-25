// THE CISTERN'S FLOOR UNDER THE RAT KING (act2/ratking_signs.gd): its slabs lie in rings about the hall's middle, and wet stands on them. Two things are done to it here:
//   the wet is flung round (`way` 1: outward, along the way his tails go) or draws in to him (`way` -1), a dark film with its light in broken strokes along the way it runs;
//   in the joints under what will strike, the enemy's light burns (`lane`, `spot`).
shader_type canvas_item;
render_mode unshaded;
#include "res://scripts/signs_slabs.gdshaderinc"
uniform sampler2D scr : hint_screen_texture, filter_nearest, repeat_disable;
uniform vec2 hall = vec2(0.0);
uniform vec2 c = vec2(0.0);
uniform float way = 0.0;
uniform float a0 = 0.0;
uniform float s = 1.0;
uniform float went = 0.0;
uniform float near = 1.4;
uniform float far = 6.4;
uniform float k = 0.0;
uniform float clock = 0.0;
uniform vec4 lane = vec4(0.0);      // from where, which way (its length: how far)
uniform float lane_half = 0.0;
uniform float heat = 0.0;
varying vec2 at;
void vertex() { at = VERTEX; }
float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(h1(i), h1(i + vec2(1, 0)), f.x), mix(h1(i + vec2(0, 1)), h1(i + vec2(1, 1)), f.x), f.y); }
const vec3 INK[6] = { vec3(0.031, 0.094, 0.106), vec3(0.055, 0.169, 0.173), vec3(0.106, 0.302, 0.267), vec3(0.200, 0.459, 0.365), vec3(0.373, 0.639, 0.475), vec3(0.78, 0.90, 0.66) };
// (the hall's slabs: src/art/undercity_anew.ts: how near a joint this is, and the slab's own number)
vec2 ringed(vec2 w) {
	vec2 d = w - hall;
	float r = length(d), an = atan(d.y, d.x) / TAU + 0.5, cw = 0.567, n = floor(r / cw), f = r - n * cw, m = max(4.0, floor(TAU * (n + 0.5) * cw / 0.8 + 0.5));
	return vec2(min(f, cw - f), h1(vec2(floor(an * m), n)));
}
void fragment() {
	vec2 p = floor(at / 2.0) * 2.0 + 1.0, w = to_w(p), d = w - c;
	if (!on_floor(w)) { discard; }
	vec3 col = texture(scr, SCREEN_UV).rgb, was = col;
	vec2 g = ringed(w);
	float r = length(d), an = atan(d.y, d.x), lum = dot(col, vec3(0.3, 0.55, 0.15));
	bool done = false;
	if (way != 0.0) {
		float ph = mod(s * (an - a0), TAU), back = way > 0.0 ? went - ph - 0.09 * r : 1.0;
		// (its outer edge: thrown drops and tongues, never a line)
		float edge = far - 0.95 * vn(vec2(an * 9.0, 3.0)) * (way > 0.0 ? 1.0 : 0.6) + 0.55 * vn(vec2(an * 31.0, floor(clock * 9.0))) + 0.25;
		if (back > 0.0 && r > near && r < edge) {
			float fresh = way > 0.0 ? exp(-back * 0.7) : 0.5 + 0.5 * k;
			// STONE BY STONE: this one stands under water, that one is only dark with it, one here and there is dry; the water lies in patches over many, and the joints are full.
			float lies = 0.62 * vn(w * 0.85 + 5.0) + 0.38 * g.y - (way > 0.0 ? 0.30 : 0.16) * smoothstep(edge - 1.2, edge, r) + (way > 0.0 ? 0.08 : 0.0);
			// (drawing in, the outer stones are left dry first, and it stands deeper about him)
			if (way < 0.0) { lies += 0.26 * smoothstep(far, near, r) + 0.02 + 0.10 * k * (1.0 - r / far) + 0.42 * (vn(vec2(an * 2.4, 2.0)) - 0.5); }
			float dry = 0.24;
			done = lies > dry || g.x < 0.036;
			// (it quivers: hardly, then hard)
			float shake = sin(clock * 47.0 + g.y * 50.0) * (way < 0.0 ? 1.0 + 3.0 * k : 2.0 * fresh);
			vec2 q = p + vec2(shake, 0.0);
			float line = floor(q.y / 4.0), dash = vn(vec2(q.x * 0.045 + line * 3.7 + (way > 0.0 ? 0.0 : clock * 1.5), line * 0.9 + g.y * 20.0));
			if (lies > 0.42 && g.x > 0.03) {
				col = mix(was * vec3(0.42, 0.64, 0.64), INK[2], lies > 0.56 ? 0.62 : 0.34);
				if (dash > 0.70) { col = INK[3]; }
				if (dash > 0.79 && mod(q.y, 4.0) < 2.1) { col = lies > 0.5 ? INK[4] : INK[3]; }
				if (dash > 0.86 && mod(q.y, 4.0) < 2.1) { col = heat > 0.2 && g.y < 0.25 + 0.6 * heat ? hot(clamp(heat * 0.95 + 0.1 * (g.y - 0.5), 0.0, 1.0)) : INK[5]; }
			} else if (done) {
				col = was * vec3(0.55, 0.66, 0.72);
			}
			if (g.x < 0.034) {
				col = lies > 0.42 ? INK[1] : was * 0.45;
			}
		} else if (back > -0.25 && r > near + 1.0 && r < far + 1.1 && h1(floor(p / 4.0) + floor(clock * 14.0)) < 0.035) {
			col = INK[4]; done = true;
		}
	}
	if (lane_half > 0.0 && heat > 0.0) {
		float long = length(lane.zw);
		vec2 f = lane.zw / max(long, 0.01), q = w - lane.xy;
		float along = dot(q, f), aside = abs(q.x * f.y - q.y * f.x);
		if (along > -0.4 && along < long && aside < lane_half * (0.9 + 0.25 * g.y) && g.x < 0.034) {
			float u = heat * (1.15 - 0.45 * along / long) * (0.75 + 0.25 * sin(clock * 16.0 + g.y * 40.0));
			if (u > 0.22 && h1(vec2(g.y * 31.0, 4.0)) < 0.5) { col = mix(col, hot(u - 0.12), 0.9); done = true; }
		}
	}
	if (!done) { discard; }
	COLOR = vec4(col, 1.0);
}
