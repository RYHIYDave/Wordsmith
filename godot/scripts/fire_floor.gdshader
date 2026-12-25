shader_type canvas_item;
render_mode unshaded;
// A FIRE'S LIGHT ON THE FLOOR (attack_kit.gd): what lies there already, warmed in flat steps, and the edges of its stones that look at the fire caught by it.
// BY DAY (pale stone under it, looked at round the fire's middle) fire hardly lights the floor: a fifth of that at most, in two steps, and by whole slabs: its edge is their joints.
// UV: from the fire's middle, 1 its reach. COLOR.r how strong, COLOR.g a number of its own (its rim is torn). The picture is copied for it once a frame, only while it burns.
uniform sampler2D floor_seen : hint_screen_texture, filter_nearest, repeat_disable;
// (its own colours: attack_materials.gd `light`)
uniform vec3 by_dark = vec3(2.5, 1.35, 0.62);
uniform vec3 by_pale = vec3(1.22, 0.86, 0.5);
uniform vec3 by_add = vec3(0.07, 0.025, 0.0);
uniform vec3 by_edge = vec3(1.0, 0.66, 0.24);
uniform vec3 by_day = vec3(1.22, 0.9, 0.58);
varying vec2 at;

void vertex() {
	at = VERTEX;
}

float lum(vec3 c) {
	return dot(c, vec3(0.3, 0.59, 0.11));
}

void fragment() {
	vec2 px = vec2(1.0 / dFdx(at.x), 1.0 / dFdy(at.y));
	vec2 off = floor(at) + 0.5 - at;
	vec2 uv = UV + dFdx(UV) * off.x * px.x + dFdy(UV) * off.y * px.y;
	// (how bright the floor is round the fire's middle: the same for every dot of it; COLOR.a a half: looked for outside its reach, where the blast's own fire is not taken for day)
	vec2 mid = SCREEN_UV - vec2(UV.x * dFdx(SCREEN_UV.x) / dFdx(UV.x), UV.y * dFdy(SCREEN_UV.y) / dFdy(UV.y));
	vec2 go = vec2(dFdx(SCREEN_UV.x) / dFdx(UV.x), dFdy(SCREEN_UV.y) / dFdy(UV.y));
	float pale = 0.0;
	for (int i = 0; i < 8; i++) {
		float w = float(i) * 0.785398 + 0.3;
		pale += lum(texture(floor_seen, mid + go * vec2(cos(w), sin(w)) * (i % 2 == 0 ? 0.55 : 0.85) * (COLOR.a < 0.75 ? 1.7 : 1.0)).rgb) * 0.125;
	}
	float day = COLOR.a < 0.75 ? smoothstep(0.52, 0.64, pale) : smoothstep(0.3, 0.45, pale);
	if (day > 0.5) {
		// (the slab this dot lies in: tiles, as iso.gd lays them; its middle says how far it is from the fire)
		vec2 dot_at = floor(at) + 0.5;
		vec2 tile = vec2(dot_at.x / 64.0 + dot_at.y / 32.0, dot_at.y / 32.0 - dot_at.x / 64.0);
		vec2 c2 = floor(tile) + 0.5;
		vec2 slab = vec2((c2.x - c2.y) * 32.0, (c2.x + c2.y) * 16.0) - dot_at;
		float e = length(uv + slab * vec2(1.0 / (COLOR.b * 512.0), 2.0 / (COLOR.b * 512.0))) / max(COLOR.r, 0.01);
		if (e > 0.85) {
			discard;
		}
		vec3 stone = texture(floor_seen, SCREEN_UV).rgb;
		COLOR = vec4(mix(stone, stone * by_day, e < 0.45 ? 0.2 : 0.1), 1.0);
	} else {
	float a = atan(uv.y, uv.x), s = COLOR.g * 40.0;
	float d = length(uv) * (1.0 + 0.13 * sin(a * 3.0 + s) + 0.08 * sin(a * 7.0 + s * 1.7)) / max(COLOR.r, 0.01);
	if (d > 1.0) {
		discard;
	}
	float k = d < 0.42 ? 1.0 : (d < 0.72 ? 0.62 : 0.3);
	vec3 c = texture(floor_seen, SCREEN_UV).rgb;
	// (the dots a little nearer the fire: a dark joint there, and this is the edge of a stone that looks at it)
	vec2 to = -normalize(uv * vec2(1.0, 0.5) + 0.0001);
	float l = lum(c);
	float near = min(lum(texture(floor_seen, SCREEN_UV + to * SCREEN_PIXEL_SIZE * abs(px) * 2.0).rgb), lum(texture(floor_seen, SCREEN_UV + to * SCREEN_PIXEL_SIZE * abs(px) * 3.5).rgb));
	vec3 warm = c * mix(by_dark, by_pale, smoothstep(0.15, 0.6, l)) + by_add * smoothstep(0.004, 0.03, l);
	vec3 lit = mix(c, warm, k);
	// (past the floor's end there is nothing to light)
	if (l < 0.004) {
		discard;
	}
	if (l - near > 0.035) {
		lit = mix(lit, by_edge, k * (l < 0.45 ? 0.8 : 0.4));
	}
	COLOR = vec4(lit, 1.0);
	}
}
