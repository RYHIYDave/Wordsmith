shader_type canvas_item;
render_mode unshaded;
// VENOM ON A PAVED FLOOR (attack_pile.gd _draw_runs): it runs from the middle along the lattice of the stones in a few narrow strips, and in each strip it lies in the darkest row the floor has
// there, the joint: one thin line to a strip, never a patch.
// UV: how far from where the stretch begins, in dots: x across, y off the middle of the strip. COLOR: r how far it has run, g which way the stretch goes (down to the right or not, to the left or
// not), b how much is left as it dries from its end, a how far along the whole run.
uniform sampler2D floor_seen : hint_screen_texture, filter_nearest, repeat_disable;
varying vec2 at;

const int HALF = 5;

void vertex() {
	at = VERTEX;
}

float lum(vec2 uv) {
	return dot(texture(floor_seen, uv).rgb, vec3(0.3, 0.59, 0.11));
}
float dice(vec2 p) {
	return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void fragment() {
	float u = COLOR.a;
	if (u > COLOR.r || u > COLOR.b) {
		discard;
	}
	vec2 to_dot = floor(at / 2.0) * 2.0 + 1.0 - at;
	vec2 dot_uv = vec2(dFdx(SCREEN_UV.x) / dFdx(at.x), dFdy(SCREEN_UV.y) / dFdy(at.y)) * 2.0;
	vec2 here = SCREEN_UV + dot_uv * 0.5 * to_dot;
	float way = fract(COLOR.g * 2.0) > 0.25 ? 1.0 : -1.0;
	float side = COLOR.g > 0.49 ? -1.0 : 1.0;
	// (where the stretch begins: every dot of it asks the same places, so the whole of it lies in one joint)
	vec2 begins = SCREEN_UV - dot_uv * vec2(UV.x, UV.x * 0.5 * way + UV.y);
	int own = int(floor(UV.y + 0.5));
	float least = 9.0;
	int row = 0;
	for (int i = -HALF; i <= HALF; i++) {
		float l = 0.0;
		for (int k = 0; k < 6; k++) {
			float x = side * (1.5 + float(k) * 2.6);
			l += lum(begins + dot_uv * vec2(x, x * 0.5 * way + float(i)));
		}
		// (of two joints as dark, the nearer to the middle)
		l += abs(float(i)) * 0.01;
		if (l < least) {
			least = l;
			row = i;
		}
	}
	float bite = dice(floor((at + to_dot) / vec2(6.0, 4.0)));
	// (its ends are drops, not a line)
	if (u > 0.72 && dice(vec2(floor((at.x + to_dot.x) / 4.0), 3.0)) < (u - 0.6) * 2.0) {
		discard;
	}
	if (own == row || (own == row + 1 && bite > 0.1 + u * 1.3)) {
		COLOR = vec4(own == row && u < 0.6 ? vec3(0.18, 0.32, 0.08) : vec3(0.11, 0.21, 0.06), 1.0);
	} else if ((own == row + 2 || own == row - 1) && bite > 0.6) {
		// (the edge of the slab, bitten pale)
		COLOR = vec4(mix(texture(floor_seen, here).rgb, vec3(0.70, 0.74, 0.54), 0.4), 1.0);
	} else {
		discard;
	}
}
